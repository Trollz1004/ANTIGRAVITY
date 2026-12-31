# update-dateapp-frontend.ps1 - put a new version of youandinotai.com live without taking it down.
#
# The keepalive starts this when the site is up but older than main. It:
#   1. copies the committed files to a work folder outside the repo,
#   2. installs the exact packages there, only when package-lock.json changed,
#   3. builds there, runs the result on a spare port and checks that it answers,
#   4. swaps the finished build in and hands port 3200 to the new version,
#   5. puts the old version back if the new one does not answer.
# Nothing visitors use is touched before step 4. When packages did not change, the new version is
# already loaded and waiting before the old one stops. When they did, the old one has to stop
# first, because Windows will not move a package folder that is in use.
#
# With no switch it prints what it would do. -Apply does it.
param(
    [switch]$Apply,
    [string]$RepoPath = '',
    [int]$Port = 3200,
    [int]$TestPort = 3299
)

$ErrorActionPreference = 'Stop'
$Repo = if ($RepoPath) { $RepoPath } else { (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path }
. (Join-Path $PSScriptRoot 'keepalive.ps1') -FunctionsOnly -RepoPath $Repo
$ErrorActionPreference = 'Stop'

$Live     = Join-Path $Repo 'domains\youandinotai.com\frontend'
$Work     = Get-FrontendWorkDir
$Side     = Join-Path $Work 'src'
$SideFe   = Join-Path $Side 'domains\youandinotai.com\frontend'
$PrevDist = Join-Path $Work 'previous-dist'
$PrevPkgs = Join-Path $Work 'previous-node_modules'
$Swapping = Join-Path $Work 'swapping'
$ServingFrom = Join-Path $Work 'serving-from.txt'
$Stamp    = '.dateapp-lock.sha256'
$Head     = Get-GitCommit $Repo
if (-not $Head) { throw 'no commit to build from' }
$Short    = $Head.Substring(0, 8)

function Say([string]$m) { Write-Output $m; if ($Apply) { Log ('  Date-app side build: ' + $m) } }

function Get-LockHash([string]$dir) {
    # Line endings differ between a checkout and an export, so they are left out of the hash.
    $text = [IO.File]::ReadAllText((Join-Path $dir 'package-lock.json')).Replace("`r", '')
    $sha = [Security.Cryptography.SHA256]::Create()
    try { return ([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($text))) -replace '-', '') } finally { $sha.Dispose() }
}

function Test-PackagesCurrent {
    $mark = Join-Path $Live ('node_modules\' + $Stamp)
    return ((Test-Path -LiteralPath $mark) -and ([IO.File]::ReadAllText($mark).Trim() -eq (Get-LockHash $Live)))
}

# Removes a folder this script made. A link inside it is removed as a link, never followed: the
# side copy's node_modules can be a link to the live one.
function Clear-WorkFolder([string]$path) {
    if (-not (Test-Path -LiteralPath $path)) { return }
    $full = [IO.Path]::GetFullPath($path)
    if (-not $full.StartsWith([IO.Path]::GetFullPath($Work) + '\', [StringComparison]::OrdinalIgnoreCase)) { throw "refusing to clear $full" }
    foreach ($name in 'node_modules', 'dist') {
        $link = Join-Path $full "domains\youandinotai.com\frontend\$name"
        if ((Test-Path -LiteralPath $link) -and ((Get-Item -LiteralPath $link -Force).Attributes -band [IO.FileAttributes]::ReparsePoint)) { [IO.Directory]::Delete($link) }
    }
    & cmd.exe /d /c rd /s /q "`"$full`"" 2>$null
    if (Test-Path -LiteralPath $full) { throw "could not clear $full" }
}

function Move-Folder([string]$from, [string]$to) {
    for ($i = 1; ; $i++) {
        try { [IO.Directory]::Move($from, $to); return } catch { if ($i -ge 20) { throw }; Start-Sleep -Milliseconds 250 }
    }
}

function Invoke-Step([string]$name, [string]$commandLine) {
    $out = Join-Path $Work ($name + '.log')
    # Everything it starts inherits the low priority, so a build never crowds out the live sites
    # or the tunnel. This script goes back to normal at once: the new version inherits from it.
    $self = Get-Process -Id $PID
    $self.PriorityClass = 'BelowNormal'
    try {
        $p = Start-Process -FilePath cmd.exe -ArgumentList ('/d /c "' + $commandLine + ' > "' + $out + '" 2>&1"') -WorkingDirectory $SideFe -WindowStyle Hidden -PassThru
    } finally { $self.PriorityClass = 'Normal' }
    $null = $p.Handle
    if (-not $p.WaitForExit(600000)) { & taskkill.exe /PID $p.Id /T /F | Out-Null; throw "$name took more than 10 minutes, see $out" }
    if ($p.ExitCode -ne 0) { throw "$name failed with exit $($p.ExitCode), see $out" }
}

# The same settings as scripts\fables-house\tab-dateapp.cmd.
function Start-Version([string]$dir, [int]$onPort, [string]$log, [switch]$Wait) {
    $saved = @{}
    $vars = @{ NODE_ENV = 'production'; HOST = '0.0.0.0'; PORT = [string]$onPort; DATEAPP_WAIT_FOR_PORT = $(if ($Wait) { '1' } else { $null }) }
    foreach ($k in $vars.Keys) { $saved[$k] = [Environment]::GetEnvironmentVariable($k); [Environment]::SetEnvironmentVariable($k, $vars[$k]) }
    try {
        return Start-Process -FilePath $Node -ArgumentList 'node_modules\tsx\dist\cli.mjs', 'server.ts' -WorkingDirectory $dir -WindowStyle Hidden -PassThru -RedirectStandardOutput $log -RedirectStandardError ($log + '.err')
    } finally { foreach ($k in $saved.Keys) { [Environment]::SetEnvironmentVariable($k, $saved[$k]) } }
}

function Stop-Version($process) {
    if ($process -and -not $process.HasExited) { & taskkill.exe /PID $process.Id /T /F 2>$null | Out-Null }
}

function Get-Owner([int]$onPort) {
    return [int](Get-NetTCPConnection -LocalPort $onPort -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1).OwningProcess
}

# True once the port answers with this exact build.
function Wait-Version([int]$onPort, [string]$asset, [int]$seconds, [int]$notPid = 0, $process = $null) {
    $end = (Get-Date).AddSeconds($seconds)
    while ((Get-Date) -lt $end) {
        if ($process -and $process.HasExited) { return $false }
        $own = Get-Owner $onPort
        if ($own -and $own -ne $notPid -and (Test-Http ('http://' + $T5500Ip + ':' + $onPort + '/') 5 $asset $null -AllowLoopbackFallback)) { return $true }
        Start-Sleep -Milliseconds 300
    }
    return $false
}

function Copy-Settings([string]$to) {
    # Git does not carry these. A link, so no second copy of a settings file exists.
    foreach ($name in '.env', '.env.local', '.env.production.local') {
        if (Test-Path -LiteralPath (Join-Path $Live $name)) { New-Item -ItemType HardLink -Path (Join-Path $to $name) -Target (Join-Path $Live $name) | Out-Null }
    }
}

function Export-Version([string]$commit, [string]$to) {
    New-Item -ItemType Directory -Force -Path $to | Out-Null
    $tar = Join-Path $Work 'src.tar'
    & git -C $Repo archive --format=tar -o $tar $commit 'domains/youandinotai.com/frontend' 'content/blog' 'ops/fleet' 'ops/agents'
    if ($LASTEXITCODE -ne 0) { throw 'git archive failed' }
    & (Join-Path $env:SystemRoot 'System32\tar.exe') -xf $tar -C $to
    if ($LASTEXITCODE -ne 0) { throw 'could not unpack the copy' }
}

# The hourly pull has already changed the server files in the repo, so the old pages and packages
# are started with the server files of their own commit. dist and node_modules stay the live ones.
function New-PutBackCopy {
    $mark = Join-Path $Live 'dist\build-commit.txt'
    if (-not (Test-Path -LiteralPath $mark)) { return $Live }
    $commit = [IO.File]::ReadAllText($mark).Trim()
    if ($commit -notmatch '^[0-9a-f]{7,40}$') { return $Live }
    $copy = Join-Path $Work ('put-back-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
    Export-Version $commit $copy
    $fe = Join-Path $copy 'domains\youandinotai.com\frontend'
    Copy-Settings $fe
    foreach ($name in 'node_modules', 'dist') {
        New-Item -ItemType Junction -Path (Join-Path $fe $name) -Target (Join-Path $Live $name) | Out-Null
    }
    return $fe
}

$NeedPackages = -not (Test-PackagesCurrent)
if (-not $Apply) {
    Say "would build $Short in $Work and swap it in on port $Port"
    Say $(if ($NeedPackages) { 'would install packages in the side copy first: package-lock.json changed or was never recorded' } else { 'packages are current' })
    Say 'nothing was changed. Run with -Apply to do it.'
    exit 0
}

New-Item -ItemType Directory -Force -Path $Work | Out-Null
try { $lock = [IO.File]::Open((Join-Path $Work 'build.lock'), 'OpenOrCreate', 'ReadWrite', 'None') } catch { Write-Output 'another side build is running'; exit 0 }

$new = $null; $trial = $null
$oldOwner = 0
$oldStopped = $false; $distMoved = $false; $pkgsMoved = $false
try {
    # 1. The committed files only, so local edits never go live.
    Clear-WorkFolder $Side
    Get-ChildItem -LiteralPath $Work -Directory -Filter 'failed-*' | Sort-Object Name -Descending | Select-Object -Skip 1 | ForEach-Object { Clear-WorkFolder $_.FullName }
    # The newest may still be running the site, and the one in the note is what a restart would use.
    $inUse = [string](Get-FrontendServeFrom $Repo)
    Get-ChildItem -LiteralPath $Work -Directory -Filter 'put-back-*' | Sort-Object Name -Descending | Select-Object -Skip 1 | Where-Object { -not $inUse.StartsWith($_.FullName + '\', [StringComparison]::OrdinalIgnoreCase) } | ForEach-Object { Clear-WorkFolder $_.FullName }
    if ((New-Object IO.DriveInfo ([IO.Path]::GetPathRoot($Work))).AvailableFreeSpace -lt 3GB) { throw 'less than 3 GB free on the disk' }
    Export-Version $Head $Side
    Copy-Settings $SideFe

    # 2. Packages.
    $sideModules = Join-Path $SideFe 'node_modules'
    if ($NeedPackages) {
        Say "installing packages for $Short"
        Invoke-Step 'packages' 'npm ci --no-audit --no-fund'
        [IO.File]::WriteAllText((Join-Path $sideModules $Stamp), (Get-LockHash $SideFe))
    } else {
        New-Item -ItemType Junction -Path $sideModules -Target (Join-Path $Live 'node_modules') | Out-Null
    }

    # 3. Build and try it out.
    Invoke-Step 'build' 'npm run build'
    $newDist = Join-Path $SideFe 'dist'
    $asset = [regex]::Match([IO.File]::ReadAllText((Join-Path $newDist 'index.html')), 'assets/index-[\w-]+\.js').Value
    if (-not $asset) { throw 'the build has no main script' }
    if (Get-Owner $TestPort) { throw "port $TestPort is in use" }
    $trial = Start-Version $SideFe $TestPort (Join-Path $Work 'trial.log')
    if (-not (Wait-Version $TestPort $asset 45 0 $trial)) { throw 'the new version did not answer on the spare port' }
    Stop-Version $trial; $trial = $null

    # Someone with the old page open still needs its files, so recent ones come along.
    $newAssets = Join-Path $newDist 'assets'
    Get-ChildItem -LiteralPath (Join-Path $Live 'dist\assets') -File -ErrorAction SilentlyContinue |
        Where-Object { $_.LastWriteTime -gt (Get-Date).AddDays(-7) -and -not (Test-Path -LiteralPath (Join-Path $newAssets $_.Name)) } |
        ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination $newAssets }
    [IO.File]::WriteAllText((Join-Path $newDist 'build-commit.txt'), $Head)

    # The live folder also holds server.ts, which the hourly pull changes. Never start one that was
    # not tried out above.
    if (-not (Test-FrontendUnchangedBetween $Repo $Head (Get-GitCommit $Repo))) { throw 'main moved during the build' }

    # 4. Swap.
    Clear-WorkFolder $PrevDist
    if ($NeedPackages) { Clear-WorkFolder $PrevPkgs }
    [IO.File]::WriteAllText($Swapping, $Head)
    $oldOwner = Get-Owner $Port
    if ($oldOwner -and (Get-Process -Id $oldOwner).ProcessName -ne 'node') { throw "port $Port is not held by node" }
    $began = Get-Date
    if ($NeedPackages) {
        if ($oldOwner) { $oldStopped = $true; Stop-Process -Id $oldOwner -Force; Start-Sleep -Milliseconds 300 }
        if (Test-Path -LiteralPath (Join-Path $Live 'node_modules')) { Move-Folder (Join-Path $Live 'node_modules') $PrevPkgs }
        $pkgsMoved = $true
        Move-Folder $sideModules (Join-Path $Live 'node_modules')
    }
    if (Test-Path -LiteralPath (Join-Path $Live 'dist')) { Move-Folder (Join-Path $Live 'dist') $PrevDist }
    $distMoved = $true
    Move-Folder $newDist (Join-Path $Live 'dist')

    $newLog = Join-Path $Work ('site-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.log')
    $new = Start-Version $Live $Port $newLog -Wait
    if ($oldOwner -and -not $NeedPackages) {
        $end = (Get-Date).AddSeconds(45)
        while (-not (Select-String -LiteralPath $newLog -SimpleMatch 'Ready, waiting for port' -Quiet -ErrorAction SilentlyContinue)) {
            if ($new.HasExited -or (Get-Date) -gt $end) { throw 'the new version did not get ready' }
            # The old one ended by itself and the new one took the port without waiting.
            if ((Get-Owner $Port) -notin 0, $oldOwner) { break }
            Start-Sleep -Milliseconds 200
        }
        $began = Get-Date
        $oldStopped = $true
        Stop-Process -Id $oldOwner -Force -ErrorAction SilentlyContinue
    }
    if (-not (Wait-Version $Port $asset 45 $oldOwner $new)) { throw 'the new version did not answer' }
    Say ('{0} is live, confirmed {1:n1}s after the switch' -f $Short, ((Get-Date) - $began).TotalSeconds)
    Remove-Item -LiteralPath (Join-Path $Work 'last-failed.txt'), $ServingFrom -ErrorAction SilentlyContinue
    Get-ChildItem -LiteralPath $Work -Filter 'site-*.log*' | Sort-Object LastWriteTime -Descending | Select-Object -Skip 10 | Remove-Item -ErrorAction SilentlyContinue
} catch {
    $why = $_.Exception.Message
    Stop-Version $trial
    Say "failed: $why"
    $switching = $oldStopped -or $distMoved -or $pkgsMoved
    if ($switching) {
        # 5. Put the old version back. Each step is tried even when the one before it failed.
        try {
            Stop-Version $new
            $own = Get-Owner $Port
            if ($own -and ($pkgsMoved -or $own -ne $oldOwner) -and (Get-Process -Id $own -ErrorAction SilentlyContinue).ProcessName -eq 'node') {
                Stop-Process -Id $own -Force -ErrorAction SilentlyContinue
                Start-Sleep -Milliseconds 300
            }
        } catch { Say ('could not stop the new version: ' + $_.Exception.Message) }
        $bad = Join-Path $Work ('failed-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
        foreach ($pair in @(@($distMoved, 'dist', $PrevDist), @($pkgsMoved, 'node_modules', $PrevPkgs))) {
            if (-not $pair[0] -or -not (Test-Path -LiteralPath $pair[2])) { continue }
            try {
                $now = Join-Path $Live $pair[1]
                if (Test-Path -LiteralPath $now) {
                    New-Item -ItemType Directory -Force -Path $bad | Out-Null
                    Move-Folder $now (Join-Path $bad $pair[1])
                }
                Move-Folder $pair[2] $now
            } catch { Say ('could not put back ' + $pair[1] + ': ' + $_.Exception.Message) }
        }
        try {
            if (-not (Get-Owner $Port)) {
                $from = $Live
                try { $from = New-PutBackCopy } catch { Say ('could not copy the old server files, using the ones in the repo: ' + $_.Exception.Message) }
                $null = Start-Version $from $Port (Join-Path $Work 'site-put-back.log')
                if ($from -ne $Live -and -not (Wait-Version $Port 'assets/index-' 45)) {
                    $own = Get-Owner $Port
                    if ($own) { Stop-Process -Id $own -Force -ErrorAction SilentlyContinue; Start-Sleep -Milliseconds 300 }
                    $null = Start-Version $Live $Port (Join-Path $Work 'site-put-back-2.log')
                    $from = $Live
                }
                # For the keepalive, in case the site has to be started again before the next update.
                Remove-Item -LiteralPath $ServingFrom -ErrorAction SilentlyContinue
                if ($from -ne $Live) {
                    try { [IO.File]::WriteAllText($ServingFrom, ([IO.File]::ReadAllText((Join-Path $Live 'dist\build-commit.txt')).Trim() + "`r`n$from`r`n")) } catch { Say ('could not write down where the old version runs: ' + $_.Exception.Message) }
                }
            }
            Say $(if (Wait-Version $Port 'assets/index-' 45) { 'the old version is back' } else { 'the old version did not answer, the keepalive takes over' })
        } catch { Say ('could not start the old version, the keepalive takes over: ' + $_.Exception.Message) }
    }
    # Last, because a full disk makes this fail and the old version matters more.
    try { [IO.File]::WriteAllText((Join-Path $Work 'last-failed.txt'), "$Head`r`n$(if ($switching) { 'switch' } else { 'build' })`r`n$why`r`n") } catch { Say 'could not write last-failed.txt' }
    exit 1
} finally {
    Remove-Item -LiteralPath $Swapping -ErrorAction SilentlyContinue
    $lock.Dispose()
}
