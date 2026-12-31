# T5500 KEEP-ALIVE — the deployed-products node's own watchdog (2026-10-05).
#
# T5500 hosts only the deployed products: the domains (through the cloudflared tunnel)
# and the local Ollama model joshlcoleman/Fable that Hermes uses. Nobody should have to
# notice an outage. Every pass this script probes each stage for REAL IDENTITY (not just
# an open port), heals what is down in dependency order, and records what it did.
#
#   Long-running (scheduled task, loops every 60 s):  keepalive.ps1
#   One pass (testing):                               keepalive.ps1 -Once
#
# Outputs:  logs\t5500-keepalive.log   ops\t5500\status.json   ops\t5500\TRIGGERS.jsonl
# Pause:    ops\t5500\PAUSE (while present, probes and logs every pass without healing)
# A stage that stays down for 3 consecutive passes writes a line to TRIGGERS.jsonl so the
# next Claude session sees exactly what the script could not clear by itself.
#
# This script is the only thing that starts these services. Do not start them by hand;
# a hand-started process will be treated as a squatter if it does not answer correctly.
param(
    [switch]$Once,
    [switch]$DryRun,
    [switch]$Test,
    [switch]$FunctionsOnly,
    [string]$RepoPath = ''
)

$ErrorActionPreference = 'Continue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$ScriptRepo  = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$Repo        = if ($RepoPath) { $RepoPath } elseif (Test-Path 'C:\ANTIGRAVITY\ops\t5500\keepalive.ps1') { 'C:\ANTIGRAVITY' } else { $ScriptRepo }
$script:BoundRepo = $Repo
$Dir         = Join-Path $Repo 'ops\t5500'
$FleetHelper = Join-Path $Repo 'ops\fleet\Get-FleetEndpoint.ps1'
if (-not (Test-Path -LiteralPath $FleetHelper)) {
    $FleetHelper = Join-Path $ScriptRepo 'ops\fleet\Get-FleetEndpoint.ps1'
}
. $FleetHelper
. (Join-Path $PSScriptRoot 'backend-venv.ps1')
$T5500Ip     = Get-FleetEndpoint -NodeId 't5500' -SelectField 'Ip'
$DomainsSvc  = Get-FleetService -ServiceId 'domains-server'
$PauseFile   = Join-Path $Repo 'ops\t5500\PAUSE'
$LogFile     = Join-Path $Repo 'logs\t5500-keepalive.log'
$StatusFile  = Join-Path $Dir 'status.json'
$Triggers    = Join-Path $Dir 'TRIGGERS.jsonl'
$Node        = 'C:\Program Files\nodejs\node.exe'
$Cloudflared = 'C:\Program Files (x86)\cloudflared\cloudflared.exe'
$CfConfig    = Join-Path $env:USERPROFILE '.cloudflared\config.yml'
$Ollama      = Join-Path $env:USERPROFILE 'AppData\Local\Programs\Ollama\ollama.exe'
$FableModel  = 'joshlcoleman/Fable:latest'
$PgBin       = Join-Path $env:USERPROFILE 'pgsql16\bin'
$PgData      = Join-Path $env:USERPROFILE 'pgsql16-data'
$RedisRoot   = Join-Path $env:USERPROFILE 'redis8-win'   # Redis 8: the API's redis-py 8.x speaks RESP3 (HELLO); the Redis 5 build rejects it

if (-not $DryRun -and -not $Test -and -not $FunctionsOnly) {
    New-Item -ItemType Directory -Force -Path ([IO.Path]::GetDirectoryName($LogFile)) | Out-Null
    New-Item -ItemType Directory -Force -Path $Dir | Out-Null
}

if (-not $DryRun -and -not $Test -and -not $FunctionsOnly) {
    # One keep-alive at a time; a second copy (task relaunch, manual run) exits quietly.
    $created = $true
    try {
        $mutex = New-Object System.Threading.Mutex($true, 'Local\ANTIGRAVITY-T5500-Keepalive', [ref]$created)
        if (-not $created) { exit 0 }
    } catch {
        $running = Get-CimInstance Win32_Process -Filter "CommandLine LIKE '%keepalive.ps1%'" -ErrorAction SilentlyContinue | Where-Object { $_.ProcessId -ne $PID }
        if ($running) { exit 0 }
    }
}

function Sync-KeepalivePaths {
    if ($Repo -and $Repo -ne $script:BoundRepo) {
        $script:BoundRepo  = $Repo
        $script:Dir        = Join-Path $Repo 'ops\t5500'
        $script:PauseFile  = Join-Path $Repo 'ops\t5500\PAUSE'
        $script:LogFile    = Join-Path $Repo 'logs\t5500-keepalive.log'
        $script:StatusFile = Join-Path $script:Dir 'status.json'
        $script:Triggers   = Join-Path $script:Dir 'TRIGGERS.jsonl'
    } elseif (-not $script:PauseFile) {
        $script:PauseFile  = Join-Path $Repo 'ops\t5500\PAUSE'
    }
}

function Get-KeepalivePauseFile([string]$repoPath = $Repo) {
    $base = if ($repoPath) { $repoPath } else { $Repo }
    return (Join-Path $base 'ops\t5500\PAUSE')
}

function Test-KeepalivePaused([string]$repoPath = $Repo) {
    Sync-KeepalivePaths
    $pf = Get-KeepalivePauseFile $repoPath
    $script:PauseFile = $pf
    return [bool](Test-Path -LiteralPath $pf)
}

function Log([string]$msg) {
    Sync-KeepalivePaths
    $line = '[{0}] {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
    try {
        $logDir = [IO.Path]::GetDirectoryName($LogFile)
        if ($logDir -and -not (Test-Path -LiteralPath $logDir)) {
            New-Item -ItemType Directory -Force -Path $logDir | Out-Null
        }
        if ((Test-Path $LogFile) -and ((Get-Item $LogFile).Length -gt 4MB)) { Move-Item $LogFile ($LogFile + '.1') -Force }
        Add-Content -Path $LogFile -Value $line -ErrorAction Stop
    } catch {}
}

function Test-Port([int]$port) {
    try {
        $c = New-Object Net.Sockets.TcpClient
        $iar = $c.BeginConnect('127.0.0.1', $port, $null, $null)
        $ok = $iar.AsyncWaitHandle.WaitOne(1500)
        if ($ok) { $c.EndConnect($iar) }
        $c.Close()
        return $ok
    } catch { return $false }
}

function Get-FirstEnvVal([string[]]$keys) {
    foreach ($k in $keys) {
        if (-not $k) { continue }
        $v = Get-EnvVal $k
        if ($v) { return $v }
    }
    return ''
}

function Get-FleetProbeHeaders([string[]]$tokenEnvNames) {
    $hdr = @{}
    if ($tokenEnvNames -and $tokenEnvNames.Count -gt 0) {
        $tok = Get-FirstEnvVal $tokenEnvNames
        if ($tok) {
            $hdr['X-Mission-OS-Token'] = $tok
            $hdr['X-Fleet-Token'] = $tok
            $hdr['Authorization'] = "Bearer $tok"
        }
    }
    return $hdr
}

function Get-LoopbackFallbackUrl([string]$url) {
    $loopbackHost = '127.0.0.1'
    $escapedIp = [regex]::Escape($T5500Ip)
    if ($url -match ('^https?://' + $escapedIp + ':')) {
        return ($url -replace ('://' + $escapedIp + ':'), "://${loopbackHost}:")
    }
    return $null
}

function Test-Http([string]$url, [int]$timeoutSec = 10, [string]$mustContain = '', [string[]]$tokenEnvNames = $null, [switch]$AllowLoopbackFallback) {
    $hdr = Get-FleetProbeHeaders $tokenEnvNames
    $targets = @($url)
    if ($AllowLoopbackFallback -or ($tokenEnvNames -and $hdr.Count -eq 0)) {
        $fb = Get-LoopbackFallbackUrl $url
        if ($fb) { $targets += $fb }
    }
    foreach ($target in $targets) {
        try {
            $r = Invoke-WebRequest -Uri $target -Headers $hdr -UseBasicParsing -TimeoutSec $timeoutSec
            if ($r.StatusCode -ne 200) { continue }
            if ($mustContain -and ($r.Content -notmatch [regex]::Escape($mustContain))) { continue }
            return $true
        } catch {}
    }
    return $false
}

function Test-Redis {
    try {
        $c = New-Object Net.Sockets.TcpClient('127.0.0.1', 6379)
        $s = $c.GetStream(); $s.ReadTimeout = 2000
        $b = [Text.Encoding]::ASCII.GetBytes("PING`r`n")
        $s.Write($b, 0, $b.Length)
        $buf = New-Object byte[] 16
        $n = $s.Read($buf, 0, 16)
        $c.Close()
        return ([Text.Encoding]::ASCII.GetString($buf, 0, $n) -match 'PONG')
    } catch { return $false }
}

function Test-PgReady {
    $exe = Join-Path $PgBin 'pg_isready.exe'
    if (-not (Test-Path $exe)) { return (Test-Port 5432) }
    & $exe -h 127.0.0.1 -p 5432 -q 2>$null
    return ($LASTEXITCODE -eq 0)
}

function Stop-PortOwner([int]$port) {
    try {
        Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | ForEach-Object {
            Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
            Log ('  stopped PID {0} on :{1}' -f $_.OwningProcess, $port)
        }
        $waited = 0
        while ($waited -lt 10 -and (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)) { Start-Sleep -Seconds 1; $waited++ }
    } catch {}
}

function Get-TunnelProcs {
    # A transient WMI failure under load once returned nothing while the tunnel was running
    # (2026-10-05) and caused a duplicate connector, so an empty answer is asked twice.
    for ($try = 0; $try -lt 2; $try++) {
        $found = @(Get-CimInstance Win32_Process -Filter "Name='cloudflared.exe'" -ErrorAction SilentlyContinue |
            Where-Object { $_.CommandLine -and $_.CommandLine -match [regex]::Escape('.cloudflared\config.yml') })
        if ($found.Count -gt 0) { return $found }
        Start-Sleep -Seconds 2
    }
    return @()
}

# The tunnel can run as the Windows service 'Cloudflared' (ops/t5500/install-tunnel-service.ps1),
# which starts it at boot. When that service is set up for this config, it owns the tunnel.
function Get-TunnelService {
    $svc = Get-CimInstance Win32_Service -Filter "Name='Cloudflared'" -ErrorAction SilentlyContinue
    if ($svc -and $svc.StartMode -ne 'Disabled' -and $svc.PathName -and $svc.PathName -match [regex]::Escape('.cloudflared\config.yml')) { return $svc }
    return $null
}

# One connector is enough on this box; extras only confuse diagnosis. Keep the service's process when
# the service runs the tunnel, otherwise the oldest.
function Remove-DuplicateTunnels {
    if (Test-KeepalivePaused) { return }
    $procs = @(Get-TunnelProcs | Sort-Object CreationDate)
    if ($procs.Count -le 1) { return }
    $svc = Get-TunnelService
    $keepPid = if ($svc -and $svc.ProcessId -and @($procs | Where-Object { [int]$_.ProcessId -eq [int]$svc.ProcessId }).Count -gt 0) { [int]$svc.ProcessId } else { [int]$procs[0].ProcessId }
    foreach ($p in ($procs | Where-Object { [int]$_.ProcessId -ne $keepPid })) {
        Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
        Log ('duplicate tunnel connector stopped (PID ' + $p.ProcessId + ')')
    }
}

# Reads one value from the process environment. Never opens .env files or logs values.
function Get-EnvVal([string]$key) {
    $v = [Environment]::GetEnvironmentVariable($key)
    if ($v) { return $v.Trim() }
    return ''
}

# Cloud backends cannot be healed from here; probe at most every 10 min and report.
$script:CloudCache = @{}
function Test-Cloud([string]$name, [string]$url, [hashtable]$headers) {
    $hit = $script:CloudCache[$name]
    if ($hit -and ((Get-Date) - $hit.At).TotalMinutes -lt 10) { return $hit.Ok }
    $ok = $false
    try { $r = Invoke-WebRequest -Uri $url -Headers $headers -UserAgent 'antigravity-keepalive/1.0' -UseBasicParsing -TimeoutSec 15; $ok = ($r.StatusCode -eq 200) } catch { $ok = $false }
    $script:CloudCache[$name] = @{ At = Get-Date; Ok = $ok }
    return $ok
}

# ── Domains ────────────────────────────────────────────────────────────────
# Origin = local port that serves the Host header (checked directly, bypassing DNS).
$Domains = @(
    @{ Host = 'youandinotai.com';     Mark = 'assets/index-';        Origin = 3200 },
    @{ Host = 'onlinerecycle.net';    Mark = 'OnlineRecycle';        Origin = 9160 },
    @{ Host = 'dream-online.net';     Mark = 'DREAM Online';         Origin = 9160 }
)
$script:NsCache = @{}

function Get-NsState([string]$h) {
    $hit = $script:NsCache[$h]
    if ($hit -and ((Get-Date) - $hit.At).TotalMinutes -lt 10) { return $hit.State }
    $state = 'unknown'
    try {
        $parts = $h -split '\.'; $zone = if ($parts.Count -gt 2) { ($parts[-2..-1] -join '.') } else { $h }; $ns = @(Resolve-DnsName $zone -Type NS -DnsOnly -ErrorAction Stop | Where-Object { $_.Type -eq 'NS' } | ForEach-Object { $_.NameHost })
        if ($ns | Where-Object { $_ -match 'cloudflare\.com$' }) { $state = 'cloudflare' } elseif ($ns.Count -gt 0) { $state = 'other' }
    } catch {}
    # A failed lookup is not an answer. Keep the last real one, and ask again next time.
    if ($state -eq 'unknown') { return $(if ($hit) { $hit.State } else { $state }) }
    $script:NsCache[$h] = @{ At = Get-Date; State = $state }
    return $state
}

function Test-Origin([hashtable]$d) {
    if ($d.Origin -eq 3200) {
        return (Test-Http ('http://' + $T5500Ip + ':3200/') 10 $d.Mark $null -AllowLoopbackFallback)
    }
    $targets = @('http://' + $T5500Ip + ':' + $d.Origin + '/')
    $loopbackHost = '127.0.0.1'
    if (-not (Get-EnvVal 'FLEET_SHARED_TOKEN')) {
        $targets += ('http://' + $loopbackHost + ':' + $d.Origin + '/')
    }
    foreach ($target in $targets) {
        try {
            $out = & curl.exe --noproxy '*' -s -m 8 -H ('Host: ' + $d.Host) $target 2>$null
            if ((($out | Out-String)) -match [regex]::Escape($d.Mark)) { return $true }
        } catch {}
    }
    return $false
}

function Test-NameResolves([string]$h) {
    try { return (@([Net.Dns]::GetHostAddresses($h)).Count -gt 0) } catch { return $false }
}

# Public hosts whose nameservers are on Cloudflare, whose origin answers, yet whose public
# page does NOT answer: that combination is the tunnel's fault, nothing else's. When this PC cannot
# even look the name up, the page was never asked for, and that says nothing about the tunnel.
function Get-PublicFailures {
    $bad = @()
    foreach ($d in $Domains) {
        if ((Get-NsState $d.Host) -eq 'other') { continue }
        if (-not (Test-Origin $d)) { continue }
        $pm = if ($d.PublicMark) { $d.PublicMark } else { $d.Mark }; if (-not (Test-Http ('https://' + $d.Host) 20 $pm) -and (Test-NameResolves $d.Host)) { $bad += $d.Host }
    }
    return $bad
}

# ── DateApp Frontend Staleness & Build-Commit Helpers ───────────────────────
function Get-GitCommit([string]$repoPath) {
    try {
        $head = & git -C $repoPath rev-parse HEAD 2>$null
        if ($LASTEXITCODE -eq 0 -and $head -and $head.Trim().Length -ge 7) {
            return $head.Trim()
        }
    } catch {}
    return $null
}

# Tests never reach a visitor. The updater (openclaw-autopull.ps1) uses the same rule, so both
# agree on when the date app site needs a new build.
$FrontendTestFile = '(?i)(?:^|[\\/])__tests__[\\/]|\.test\.(?:[cm]?[jt]s|tsx)$'

# True only when git can say that nothing the site is built from or run with changed between the
# two commits. Any doubt (unknown commit, git error) is false, which means: build.
function Test-FrontendUnchangedBetween([string]$repoPath, [string]$from, [string]$to) {
    try {
        $names = @(& git -C $repoPath diff --name-only --no-renames $from $to -- 'domains/youandinotai.com/frontend' 'content/blog' 'ops/fleet/fleet-map.json' 'ops/agents/env-required.cjs' 'ops/agents/node-light.cjs' 'package.json' 'package-lock.json' 2>$null)
        if ($LASTEXITCODE -ne 0) { return $false }
        return (@($names | Where-Object { $_ -and $_ -notmatch $FrontendTestFile }).Count -eq 0)
    } catch { return $false }
}

# Where the next version of the site is built, away from the folder visitors are served from.
function Get-FrontendWorkDir {
    if ($env:DATEAPP_FRONTEND_WORKDIR) { return $env:DATEAPP_FRONTEND_WORKDIR }
    return (Join-Path $env:LOCALAPPDATA 'Antigravity\dateapp-frontend')
}

# After a failed update the old pages run from a copy with their own server files, because the repo
# already has the newer ones. Returns that copy while the live pages are still the ones it was made
# for, or nothing. update-dateapp-frontend.ps1 writes the note: the commit, then the folder.
function Get-FrontendServeFrom([string]$repoPath) {
    try {
        $note = Join-Path (Get-FrontendWorkDir) 'serving-from.txt'
        $mark = Join-Path $repoPath 'domains\youandinotai.com\frontend\dist\build-commit.txt'
        if (-not (Test-Path -LiteralPath $note) -or -not (Test-Path -LiteralPath $mark)) { return $null }
        $lines = @([IO.File]::ReadAllLines($note))
        if ($lines.Count -lt 2 -or $lines[0].Trim() -ne [IO.File]::ReadAllText($mark).Trim()) { return $null }
        $dir = $lines[1].Trim()
        if ($dir -and (Test-Path -LiteralPath (Join-Path $dir 'server.ts'))) { return $dir }
    } catch {}
    return $null
}

function Test-FrontendSideBuildRunning {
    $lock = Join-Path (Get-FrontendWorkDir) 'build.lock'
    if (-not (Test-Path -LiteralPath $lock)) { return $false }
    try { [IO.File]::Open($lock, 'Open', 'ReadWrite', 'None').Dispose(); return $false } catch { return $true }
}

# The side build stops and starts :3200 itself for a moment. A heal at that moment would fight it.
# The lock dies with the side build, so a marker left by a crash or power loss delays nothing.
function Test-FrontendSwapping {
    $f = Join-Path (Get-FrontendWorkDir) 'swapping'
    return ((Test-Path -LiteralPath $f) -and (Test-FrontendSideBuildRunning) -and ((Get-Date) - (Get-Item -LiteralPath $f).LastWriteTime).TotalMinutes -lt 10)
}

# A crash or power loss halfway through a swap leaves the live packages or site moved away with
# nothing in their place. The old ones are still in the work folder, so put them back.
function Restore-FrontendLeftBehind([string]$repoPath) {
    if (Test-FrontendSideBuildRunning) { return }
    foreach ($name in 'node_modules', 'dist') {
        $now  = Join-Path $repoPath ('domains\youandinotai.com\frontend\' + $name)
        $prev = Join-Path (Get-FrontendWorkDir) ('previous-' + $name)
        if ((Test-Path -LiteralPath $now) -or -not (Test-Path -LiteralPath $prev)) { continue }
        try { [IO.Directory]::Move($prev, $now); Log ('  put back the previous ' + $name + ' after an unfinished swap') }
        catch { Log ('  could not put back the previous ' + $name + ': ' + $_.Exception.Message) }
    }
}

# Why the newest version of the site is not live, or nothing when its last try did not fail.
function Get-FrontendUpdateProblem {
    $failed = Join-Path (Get-FrontendWorkDir) 'last-failed.txt'
    if (-not (Test-Path -LiteralPath $failed -PathType Leaf)) { return $null }
    $note = @(Get-Content -LiteralPath $failed -TotalCount 3)
    if ($note.Count -lt 3 -or $note[0].Trim() -ne (Get-GitCommit $Repo)) { return $null }
    return $note[2].Trim()
}

# Starts the side build and returns at once. The old version keeps serving meanwhile.
function Start-FrontendSideBuild($stale) {
    if (Test-FrontendSideBuildRunning) { return }
    # Line 1 is the commit, line 2 how far it got. A failed build cost visitors nothing, so try again
    # after 30 minutes. A failed switch may have cost them the site for a moment: wait 6 hours.
    $failed = Join-Path (Get-FrontendWorkDir) 'last-failed.txt'
    if (Test-Path -LiteralPath $failed -PathType Leaf) {
        $note = @(Get-Content -LiteralPath $failed -TotalCount 2)
        $wait = if ($note.Count -gt 1 -and $note[1].Trim() -eq 'switch') { 360 } else { 30 }
        if ($note.Count -gt 0 -and $note[0].Trim() -eq [string]$stale.GitHead -and
            ((Get-Date) - (Get-Item -LiteralPath $failed).LastWriteTime).TotalMinutes -lt $wait) { return }
    }
    Log ('  Date-app side build started, the site stays up: ' + $stale.Reason)
    $script = Join-Path $Repo 'ops\t5500\update-dateapp-frontend.ps1'
    Start-Process -FilePath powershell -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ('"' + $script + '"'), '-Apply') -WindowStyle Hidden
}

function Get-FrontendBuildInputs([string]$repoPath) {
    $feDir = Join-Path $repoPath 'domains\youandinotai.com\frontend'
    $publicDir = Join-Path $feDir 'public'
    $files = [System.Collections.Generic.List[System.IO.FileInfo]]::new()

    # 1. src/ (all files recursively)
    $srcDir = Join-Path $feDir 'src'
    if (Test-Path $srcDir) {
        $files.AddRange([System.IO.FileInfo[]]@(Get-ChildItem -Path $srcDir -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch $FrontendTestFile }))
    }

    # 2. public/ (excluding generated sitemap.xml, blog/index.html, and blog/*/index.html)
    if (Test-Path $publicDir) {
        $pubItems = Get-ChildItem -Path $publicDir -Recurse -File -ErrorAction SilentlyContinue | Where-Object {
            $rel = $_.FullName.Substring($publicDir.Length).TrimStart('\', '/')
            -not (
                $rel -ieq 'sitemap.xml' -or
                $rel -ieq 'blog\index.html' -or
                $rel -ieq 'blog/index.html' -or
                $rel -imatch '^blog[\\/][^\\/]+[\\/]index\.html$' -or
                $rel -ieq 'cities\index.html' -or
                $rel -ieq 'cities/index.html' -or
                $rel -imatch '^cities[\\/][^\\/]+[\\/]index\.html$'
            )
        }
        if ($pubItems) { $files.AddRange([System.IO.FileInfo[]]@($pubItems)) }
    }

    # 3. index.html
    $idx = Join-Path $feDir 'index.html'
    if (Test-Path $idx) { $files.Add((Get-Item $idx)) }

    # 4. Blog content folder (content/blog/youandinotai)
    $blogDir = Join-Path $repoPath 'content\blog'
    if (Test-Path $blogDir) {
        $files.AddRange([System.IO.FileInfo[]]@(Get-ChildItem -Path $blogDir -Recurse -File -ErrorAction SilentlyContinue))
    }

    # 5. build_blog_static.py
    $buildBlogPy = Join-Path $feDir 'build_blog_static.py'
    if (Test-Path $buildBlogPy) { $files.Add((Get-Item $buildBlogPy)) }

    # 6. Vite config
    foreach ($cfg in @('vite.config.ts', 'vite.config.js', 'vitest.config.ts')) {
        $p = Join-Path $feDir $cfg
        if (Test-Path $p) { $files.Add((Get-Item $p)) }
    }

    # 7. Package files
    foreach ($pkg in @('package.json', 'package-lock.json')) {
        $fePkg = Join-Path $feDir $pkg
        if (Test-Path $fePkg) { $files.Add((Get-Item $fePkg)) }
        $rootPkg = Join-Path $repoPath $pkg
        if (Test-Path $rootPkg) { $files.Add((Get-Item $rootPkg)) }
    }

    return $files
}

function Get-FrontendStaleness([string]$repoPath) {
    $feDir      = Join-Path $repoPath 'domains\youandinotai.com\frontend'
    $distDir    = Join-Path $feDir 'dist'
    $distIdx    = Join-Path $distDir 'index.html'
    $commitFile = Join-Path $distDir 'build-commit.txt'

    $inputs = Get-FrontendBuildInputs $repoPath
    $newest = $null
    $newestTime = [datetime]::MinValue
    # A file dated in the future (the clock was wrong when it was written) says nothing about age,
    # would make every new build look old, and must not hide a file that really is newer.
    $latest = (Get-Date).ToUniversalTime().AddMinutes(5)
    foreach ($file in $inputs) {
        if ($file.LastWriteTimeUtc -gt $latest) { continue }
        if ($file.LastWriteTimeUtc -gt $newestTime) {
            $newestTime = $file.LastWriteTimeUtc
            $newest = $file
        }
    }
    $relNewest = if ($newest) {
        $n = $newest.FullName
        if ($n.StartsWith($repoPath, [System.StringComparison]::OrdinalIgnoreCase)) { $n.Substring($repoPath.Length).TrimStart('\', '/') } else { $n }
    } else { $null }

    if (-not (Test-Path $distIdx)) {
        return [PSCustomObject]@{
            NeedsRebuild = $true
            Reason       = 'dist/index.html is missing'
            GitHead      = (Get-GitCommit $repoPath)
            BuildCommit  = $null
            DistTime     = $null
            NewestFile   = $relNewest
            NewestTime   = $(if ($newest) { $newestTime } else { $null })
            InputsCount  = $inputs.Count
        }
    }

    $distTime = (Get-Item $distIdx).LastWriteTimeUtc
    $gitHead  = Get-GitCommit $repoPath
    $builtCommit = $null
    if (Test-Path $commitFile) {
        try {
            $builtCommit = (Get-Content $commitFile -ErrorAction SilentlyContinue | Select-Object -First 1)
            if ($builtCommit) { $builtCommit = $builtCommit.Trim() }
        } catch {}
    }

    # 1. Primary check: git commit recorded at build time vs current repo HEAD
    if ($gitHead -and $builtCommit) {
        if ($builtCommit -ne $gitHead -and -not (Test-FrontendUnchangedBetween $repoPath $builtCommit $gitHead)) {
            $headShort  = if ($gitHead.Length -ge 8) { $gitHead.Substring(0, 8) } else { $gitHead }
            $builtShort = if ($builtCommit.Length -ge 8) { $builtCommit.Substring(0, 8) } else { $builtCommit }
            return [PSCustomObject]@{
                NeedsRebuild = $true
                Reason       = "repo HEAD ($headShort) differs from build commit ($builtShort)"
                GitHead      = $gitHead
                BuildCommit  = $builtCommit
                DistTime     = $distTime
                NewestFile   = $relNewest
                NewestTime   = $(if ($newest) { $newestTime } else { $null })
                InputsCount  = $inputs.Count
            }
        }
    }

    # 2. File-time check: fallback when build-commit is missing or untracked/local edits exist
    if ($newest -and ($distTime -lt $newestTime)) {
        $reason = if (-not $builtCommit) {
            "dist/index.html is older than $relNewest ($($newestTime.ToString('yyyy-MM-dd HH:mm:ss')) UTC, build commit not recorded)"
        } else {
            "dist/index.html is older than $relNewest ($($newestTime.ToString('yyyy-MM-dd HH:mm:ss')) UTC)"
        }
        return [PSCustomObject]@{
            NeedsRebuild = $true
            Reason       = $reason
            GitHead      = $gitHead
            BuildCommit  = $builtCommit
            DistTime     = $distTime
            NewestFile   = $relNewest
            NewestTime   = $newestTime
            InputsCount  = $inputs.Count
        }
    }

    $headDisplay = if ($gitHead) { if ($gitHead.Length -ge 8) { $gitHead.Substring(0, 8) } else { $gitHead } } else { 'unknown' }

    return [PSCustomObject]@{
        NeedsRebuild = $false
        Reason       = "dist/index.html is up to date (HEAD $headDisplay, newest input $($newestTime.ToString('yyyy-MM-dd HH:mm:ss')) UTC)"
        GitHead      = $gitHead
        BuildCommit  = $builtCommit
        DistTime     = $distTime
        NewestFile   = $relNewest
        NewestTime   = $newestTime
        InputsCount  = $inputs.Count
    }
}

function Record-FrontendBuildCommit([string]$repoPath) {
    try {
        $head = Get-GitCommit $repoPath
        if (-not $head) { return }
        $distDir = Join-Path $repoPath 'domains\youandinotai.com\frontend\dist'
        if (-not (Test-Path $distDir)) { return }
        $commitFile = Join-Path $distDir 'build-commit.txt'
        Set-Content -Path $commitFile -Value $head -Encoding UTF8 -Force
    } catch {}
}

function Get-KeepaliveAgentDriftAndEnv {
    param(
        [string]$RepoRoot = $Repo,
        [string]$Node = 't5500',
        [bool]$NoWriteStatus = $false
    )

    $driftScript = Join-Path $RepoRoot 'ops\agents\check-agent-drift.ps1'
    $envCheckScript = Join-Path $RepoRoot 'ops\agents\env-names-check.ps1'

    $driftedFiles = New-Object System.Collections.Generic.List[object]
    $scannedCount = 0
    $driftedCount = 0
    $driftLight = 'green'
    $driftOk = $true

    if (Test-Path -LiteralPath $driftScript) {
        $rawLines = & $driftScript -Node $Node -RepoRoot $RepoRoot -SoftExit -NoWriteStatus:$NoWriteStatus 2>&1
        foreach ($item in @($rawLines)) {
            $line = [string]$item
            if ($line -match '^\[DRIFT\]\s+\(([^)]+)\)\s+(.+)$') {
                $driftedFiles.Add([ordered]@{ file = $matches[2].Trim(); reason = $matches[1].Trim() })
            } elseif ($line -match '^\[CHECK\]\s+Summary\b.*light=([a-z]+),\s+ok=(true|false),\s+scanned=(\d+),\s+drifted=(\d+)') {
                $driftLight = $matches[1]
                $driftOk = ($matches[2] -eq 'true')
                $scannedCount = [int]$matches[3]
                $driftedCount = [int]$matches[4]
            }
        }
        if ($driftedFiles.Count -gt 0 -and $driftedCount -eq 0) {
            $driftedCount = $driftedFiles.Count
            $driftOk = $false
            $driftLight = 'amber'
        }
    } else {
        $driftLight = 'amber'
        $driftOk = $false
    }

    $targetServices = New-Object System.Collections.Generic.List[string]
    if (Test-Path -LiteralPath $envCheckScript) {
        $envRaw = (& $envCheckScript -RepoRoot $RepoRoot -Node $Node -ListTargetsOnly -Json 2>$null) -join "`n"
        if (-not [string]::IsNullOrWhiteSpace($envRaw)) {
            try {
                $parsed = $envRaw | ConvertFrom-Json
                foreach ($svc in @($parsed.services)) {
                    if ($null -ne $svc -and -not [string]::IsNullOrWhiteSpace([string]$svc.service)) {
                        $targetServices.Add([string]$svc.service)
                    }
                }
            } catch {}
        }
    }

    $nodeLight = if ($driftedCount -gt 0) { 'amber' } else { 'green' }
    return [ordered]@{
        agentDrift = [ordered]@{
            light = $driftLight
            ok = $driftOk
            scannedCount = $scannedCount
            driftedCount = $driftedCount
            driftedFiles = $driftedFiles.ToArray()
        }
        envTargets = [ordered]@{
            listOnly = $true
            node = $Node
            targetCount = $targetServices.Count
            services = $targetServices.ToArray()
        }
        nodeLight = $nodeLight
    }
}

# ── Stages (dependency order) ──────────────────────────────────────────────
# -- Mission Control placement (2026-12-05, hand-over count 2026-12-09) ---------------------
# ops/fleet/fleet-map.json names the node that runs Mission OS (:3130). While that is the T5500,
# this keepalive runs and heals Mission OS here exactly as before and asks no other node anything.
# Moving Mission OS is a reviewed pull request of its own that changes the map. Once the map
# places it on another node (STUDIO-4070TI), the keepalive probes that copy's /health each pass.
# Only after that copy has answered three passes in a row as mission-os, naming the placed node as
# its own (fleetNode) and saying LAN callers can use it (lanReady: it listens beyond loopback, has
# a token and its Host guard accepts its own address), does the keepalive disable the local
# "ANTIGRAVITY Mission Control" task, stop it, and stop a local node mission-os\server.mjs
# process on :3130. A copy that only says mission-os is not enough: code from before this check
# answers /health but refuses every LAN page. Until then the T5500 copy keeps running and is
# healed as before. If the placed copy stops passing after a hand-over, Mission Control is dark
# for up to three passes, then the local task is re-enabled and started; handing over again takes
# three more good passes in a row. Moving mission-os back to t5500 in the map re-enables and
# starts the local task. Nothing here reads or changes the tunnel.
$KeepaliveNodeId                   = 't5500'
$MissionControlTask                = 'ANTIGRAVITY Mission Control'
$MissionControlPort                = 3130
$MissionControlFallbackAfterPasses = 3
$MissionControlHandoverAfterPasses = 3
$script:McPlacement        = $null
$script:McRemoteFailStreak = 0
$script:McRemoteOkStreak   = 0
$script:LogOnceState       = @{}

# Logs a message only when it differs from the last one logged under the same key.
function Write-KeepaliveLogOnce([string]$Key, [string]$Message) {
    if (-not $Message) { return }
    if ($null -eq $script:LogOnceState) { $script:LogOnceState = @{} }
    if ($script:LogOnceState[$Key] -ceq $Message) { return }
    $script:LogOnceState[$Key] = $Message
    Log $Message
}

function New-MissionOsVerdict([bool]$Ok, [string]$Reason) {
    return [pscustomobject]@{ Ok = $Ok; Reason = $Reason }
}

# What a Mission OS /health answer says about handing Mission Control over to that copy. Ok only
# when it is mission-os, names the node the fleet map places it on, and says lanReady true (a JSON
# boolean). Reason says in plain words why not; it goes into the keepalive log line.
function Get-MissionOsHealthVerdict([string]$Content, [string]$ExpectedNode) {
    $want = ([string]$ExpectedNode).Trim().ToLowerInvariant()
    if (-not $Content) { return (New-MissionOsVerdict $false 'gave an empty answer') }
    try { $j = $Content | ConvertFrom-Json -ErrorAction Stop } catch { return (New-MissionOsVerdict $false 'did not answer with JSON') }
    if ([string]$j.service -ne 'mission-os') { return (New-MissionOsVerdict $false 'answered, but not as mission-os') }
    $node = ([string]$j.fleetNode).Trim().ToLowerInvariant()
    if (-not $node) {
        return (New-MissionOsVerdict $false 'answered as mission-os without naming its fleet node (that copy runs code from before this check)')
    }
    if (-not $want -or $node -ne $want) {
        return (New-MissionOsVerdict $false ('answered as mission-os on ' + $node + ', not ' + $(if ($want) { $want } else { 'the placed node' })))
    }
    if (-not (($j.lanReady -is [bool]) -and $j.lanReady)) {
        return (New-MissionOsVerdict $false ('answered as mission-os on ' + $node + ' but is not ready for LAN callers (it needs FLEET_SHARED_TOKEN in its environment and a 0.0.0.0 bind)'))
    }
    return (New-MissionOsVerdict $true ('answered as mission-os on ' + $node + ', ready for LAN callers'))
}

function Test-MissionOsHealthBody([string]$Content, [string]$ExpectedNode) {
    return [bool](Get-MissionOsHealthVerdict $Content $ExpectedNode).Ok
}

# True only for node running mission-os\server.mjs (relative or absolute path).
function Test-IsMissionOsProcess($Info) {
    if ($null -eq $Info) { return $false }
    if (([string]$Info.Name) -notmatch '^(?i)node(\.exe)?$') { return $false }
    return (([string]$Info.CommandLine) -match '(?i)(^|[\s"''\\/])mission-os[\\/]+server\.mjs(["''\s]|$)')
}

function Get-MissionOsPlacement([string]$MapPath = '') {
    try {
        $svc = Get-FleetService -ServiceId 'mission-os' -CustomMapPath $MapPath
        $url = Get-FleetServiceUrl -ServiceId 'mission-os' -CustomMapPath $MapPath
        return [pscustomobject]@{ Readable = $true; Node = ([string]$svc.node).Trim().ToLowerInvariant(); Url = [string]$url }
    } catch {
        return [pscustomobject]@{ Readable = $false; Node = ''; Url = '' }
    }
}

# The HTTP status an error carries, or 0 when there was no answer at all. Windows PowerShell 5.1's
# Invoke-WebRequest throws on any 4xx or 5xx answer, with the status on Exception.Response.
function Get-HttpStatusFromError($ErrorRecord) {
    $e = $null
    if ($null -ne $ErrorRecord) { $e = $ErrorRecord.Exception }
    for ($depth = 0; $null -ne $e -and $depth -lt 4; $depth++) {
        try {
            $resp = $e.Response
            if ($null -ne $resp -and $null -ne $resp.StatusCode) {
                $code = [int]$resp.StatusCode
                if ($code -ge 100 -and $code -le 599) { return $code }
            }
        } catch {}
        $e = $e.InnerException
    }
    return 0
}

# Asks the copy at the fleet map address for /health, which answers without a token on any node,
# so this needs no secret. -Fetch exists for tests; it gets the URL and returns StatusCode and Content.
function Get-RemoteMissionOsVerdict {
    param([string]$BaseUrl, [string]$ExpectedNode, [int]$TimeoutSec = 6, [scriptblock]$Fetch = $null)
    if (-not $BaseUrl) { return (New-MissionOsVerdict $false 'has no address in the fleet map') }
    $url = $BaseUrl.TrimEnd('/') + '/health'
    try {
        $r = if ($Fetch) { & $Fetch $url } else { Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec $TimeoutSec }
    } catch {
        $code = Get-HttpStatusFromError $_
        if ($code -gt 0) { return (New-MissionOsVerdict $false ('answered HTTP ' + $code)) }
        return (New-MissionOsVerdict $false 'did not answer')
    }
    if ($null -eq $r) { return (New-MissionOsVerdict $false 'did not answer') }
    if ([int]$r.StatusCode -ne 200) { return (New-MissionOsVerdict $false ('answered HTTP ' + [int]$r.StatusCode)) }
    return (Get-MissionOsHealthVerdict ([string]$r.Content) $ExpectedNode)
}

function Get-MissionControlTaskState([string]$TaskName) {
    try { return [string](Get-ScheduledTask -TaskName $TaskName -ErrorAction Stop).State } catch { return 'Missing' }
}

function Get-PortListenerInfo([int]$Port) {
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $conn) { return $null }
    $procId = [int]$conn.OwningProcess
    $p = Get-CimInstance Win32_Process -Filter ('ProcessId=' + $procId) -ErrorAction SilentlyContinue
    return [pscustomobject]@{ ProcessId = $procId; Name = [string]$p.Name; CommandLine = [string]$p.CommandLine }
}

# The cut-over decision. Pure: it only reads its parameters, so every branch is testable.
# RemoteAnswers means the placed copy passed Get-MissionOsHealthVerdict (mission-os, on the placed
# node, ready for LAN callers); RemoteReason is that verdict's plain-words reason. RemoteOkStreak
# and RemoteFailStreak count the passes in a row it passed or failed, this one included.
#   local          the map places Mission OS on the T5500: heal it here as always
#   handover-wait  that copy is usable, but not yet for HandoverAfterPasses passes in a row while
#                  the T5500 copy still runs: keep healing the T5500 copy and wait
#   remote         that copy is usable and has been long enough (or the T5500 copy is already
#                  stopped): stop the T5500 copy
#   remote-grace   that copy is not usable, the T5500 copy was already stopped: wait
#   fallback-local that copy is not usable: keep (or bring back) the T5500 copy
#   hold           the map could not be read: change nothing this pass
function Resolve-MissionControlPlacement {
    param(
        [bool]$MapReadable = $true,
        [string]$PlacedNode = '',
        [string]$LocalNode = 't5500',
        [string]$RemoteUrl = '',
        [bool]$RemoteAnswers = $false,
        [string]$RemoteReason = '',
        [int]$RemoteFailStreak = 0,
        [int]$RemoteOkStreak = 0,
        [string]$TaskState = 'Missing',
        [bool]$PortListening = $false,
        [bool]$PortOwnerIsMissionOs = $false,
        [int]$FallbackAfterPasses = 3,
        [int]$HandoverAfterPasses = 3,
        [string]$TaskName = 'ANTIGRAVITY Mission Control'
    )
    $placed = ([string]$PlacedNode).Trim().ToLowerInvariant()
    $localId = ([string]$LocalNode).Trim().ToLowerInvariant()
    $localStopped = ($TaskState -eq 'Disabled') -or ($TaskState -eq 'Missing' -and -not $PortListening)
    $actions = New-Object System.Collections.Generic.List[string]
    $why = if (([string]$RemoteReason).Trim()) { ([string]$RemoteReason).Trim() } else { 'did not answer as a LAN-ready mission-os' }
    $plan = [ordered]@{
        Mode          = ''
        PlacedNode    = $placed
        RemoteUrl     = $RemoteUrl
        RemoteAnswers = [bool]$RemoteAnswers
        RemoteReason  = [string]$RemoteReason
        HealLocally   = $true
        ProbeRemote   = $false
        Actions       = @()
        Line          = ''
    }
    if (-not $MapReadable) {
        $plan.Mode = 'hold'
        $plan.HealLocally = ($TaskState -ne 'Disabled')
        $plan.Line = 'Mission Control: the fleet map could not be read, so nothing about Mission OS changes this pass.'
    } elseif (-not $placed -or $placed -eq $localId) {
        $plan.Mode = 'local'
        if ($TaskState -eq 'Disabled') {
            $actions.Add('enable-task')
            $actions.Add('start-task')
            $plan.Line = ('Mission Control: the fleet map places Mission OS on the T5500 again; re-enabling and starting the "' + $TaskName + '" task.')
        } else {
            $plan.Line = 'Mission Control: the fleet map places Mission OS on the T5500; the keepalive runs and heals it here.'
        }
    } elseif ($RemoteAnswers -and -not $localStopped -and $RemoteOkStreak -lt $HandoverAfterPasses) {
        # A copy that just came up, or came back after a fallback, has to stay usable for several
        # passes before the T5500 copy is stopped, so a flapping copy never takes Mission Control dark.
        $plan.Mode = 'handover-wait'
        $plan.ProbeRemote = $true
        $plan.Line = ('Mission Control: Mission OS on ' + $placed + ' at ' + $RemoteUrl + ' answers and is ready for LAN callers; the T5500 keeps its own copy running until that holds for ' + $HandoverAfterPasses + ' passes in a row.')
    } elseif ($RemoteAnswers) {
        $plan.Mode = 'remote'
        $plan.HealLocally = $false
        $plan.ProbeRemote = $true
        if ($TaskState -notin @('Disabled', 'Missing')) { $actions.Add('disable-task') }
        if ($TaskState -in @('Running', 'Queued')) { $actions.Add('stop-task') }
        if ($PortListening) {
            if ($PortOwnerIsMissionOs) { $actions.Add('stop-port-owner') } else { $actions.Add('leave-port-owner') }
        }
        $plan.Line = ('Mission Control: Mission OS answers on ' + $placed + ' at ' + $RemoteUrl + ' and is ready for LAN callers; the T5500 copy stays stopped and its task disabled.')
    } else {
        $healthUrl = ([string]$RemoteUrl).TrimEnd('/') + '/health'
        if ($localStopped -and $RemoteFailStreak -lt $FallbackAfterPasses) {
            $plan.Mode = 'remote-grace'
            $plan.HealLocally = $false
            $plan.ProbeRemote = $true
            $plan.Line = ('Mission Control: Mission OS on ' + $placed + ' is not usable: ' + $healthUrl + ' ' + $why + '; the T5500 copy stays stopped unless that lasts ' + $FallbackAfterPasses + ' passes in a row.')
        } else {
            $plan.Mode = 'fallback-local'
            if ($TaskState -eq 'Disabled') {
                $actions.Add('enable-task')
                $actions.Add('start-task')
            }
            $plan.Line = ('Mission Control: the fleet map places Mission OS on ' + $placed + ', but ' + $healthUrl + ' ' + $why + ', so the T5500 keeps its own copy running and healed.')
        }
    }
    $plan.Actions = @($actions.ToArray())
    return [pscustomobject]$plan
}

function Get-MissionControlPlacementOps {
    return @{
        DisableTask  = { param($n) Disable-ScheduledTask -TaskName $n -ErrorAction Stop | Out-Null }
        EnableTask   = { param($n) Enable-ScheduledTask -TaskName $n -ErrorAction Stop | Out-Null }
        StopTask     = { param($n) Stop-ScheduledTask -TaskName $n -ErrorAction Stop | Out-Null; Start-Sleep -Seconds 2 }
        StartTask    = { param($n) Start-ScheduledTask -TaskName $n -ErrorAction Stop | Out-Null }
        GetPortOwner = { param($p) Get-PortListenerInfo $p }
        StopProcess  = { param($procId) Stop-Process -Id $procId -Force -ErrorAction Stop }
        # Read-only fact sources for Get-MissionControlFacts.
        Fetch        = { param($u) Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 6 }
        GetTaskState = { param($n) Get-MissionControlTaskState $n }
    }
}

# Everything one pass decides from: where the map places Mission OS, what that copy's /health
# says, the local task state and who listens on :3130. -Ops replaces the read-only sources (Fetch,
# GetTaskState, GetPortOwner) in tests; nothing here changes anything.
function Get-MissionControlFacts {
    param([string]$MapPath = '', [hashtable]$Ops = $null)
    $o = Get-MissionControlPlacementOps
    if ($Ops) { foreach ($k in @('Fetch', 'GetTaskState', 'GetPortOwner')) { if ($Ops.ContainsKey($k)) { $o[$k] = $Ops[$k] } } }
    $where = Get-MissionOsPlacement -MapPath $MapPath
    $placedElsewhere = $where.Readable -and $where.Node -and ($where.Node -ne $KeepaliveNodeId)
    $verdict = $null
    if ($placedElsewhere) { $verdict = Get-RemoteMissionOsVerdict -BaseUrl $where.Url -ExpectedNode $where.Node -Fetch $o.Fetch }
    $owner = & $o.GetPortOwner $MissionControlPort
    return @{
        MapReadable          = [bool]$where.Readable
        PlacedNode           = $where.Node
        RemoteUrl            = $where.Url
        RemoteAnswers        = [bool]($null -ne $verdict -and $verdict.Ok)
        RemoteReason         = $(if ($null -ne $verdict) { [string]$verdict.Reason } else { '' })
        TaskState            = [string](& $o.GetTaskState $MissionControlTask)
        PortListening        = ($null -ne $owner)
        PortOwnerIsMissionOs = (Test-IsMissionOsProcess $owner)
    }
}

# Runs a plan's actions in order. Each one that changes something is logged once, when it runs.
# A port owner is re-checked right before it is stopped, and only node mission-os\server.mjs is.
function Invoke-MissionControlPlacementActions {
    param(
        [Parameter(Mandatory = $true)]$Plan,
        [string]$TaskName = $MissionControlTask,
        [int]$Port = $MissionControlPort,
        [hashtable]$Ops = $null
    )
    $o = if ($Ops) { $Ops } else { Get-MissionControlPlacementOps }
    foreach ($a in @($Plan.Actions)) {
        try {
            switch ($a) {
                'disable-task' {
                    $null = & $o.DisableTask $TaskName
                    Log ('  disabled task "' + $TaskName + '" (Mission OS runs on ' + $Plan.PlacedNode + ')')
                }
                'stop-task' {
                    $null = & $o.StopTask $TaskName
                    Log ('  stopped task "' + $TaskName + '"')
                }
                { $_ -in @('stop-port-owner', 'leave-port-owner') } {
                    $info = & $o.GetPortOwner $Port
                    if ($null -ne $info) {
                        if ($a -eq 'stop-port-owner' -and (Test-IsMissionOsProcess $info)) {
                            $null = & $o.StopProcess ([int]$info.ProcessId)
                            Log ('  stopped the T5500 Mission OS copy (node PID ' + $info.ProcessId + ' on :' + $Port + ')')
                        } else {
                            Write-KeepaliveLogOnce 'mc-port-owner' ('  :' + $Port + ' is held by ' + $info.Name + ' PID ' + $info.ProcessId + ', which is not node mission-os\server.mjs; left alone')
                        }
                    }
                }
                'enable-task' {
                    $null = & $o.EnableTask $TaskName
                    Log ('  enabled task "' + $TaskName + '"')
                }
                'start-task' {
                    $null = & $o.StartTask $TaskName
                    Log ('  started task "' + $TaskName + '" (:' + $Port + ')')
                }
            }
        } catch {
            Log ('  Mission Control ' + $a + ' failed: ' + $_.Exception.Message)
        }
    }
}

# Runs once per pass from the mission-control stage. -Facts and -Ops exist for tests.
function Update-MissionControlPlacement {
    param([hashtable]$Facts = $null, [hashtable]$Ops = $null, [string]$MapPath = '')
    if ($null -eq $Facts) {
        $Facts = Get-MissionControlFacts -MapPath $MapPath -Ops $Ops
    }
    # Passes in a row the placed copy failed or passed. A map that cannot be read changes neither.
    $elsewhereNow = [bool]$Facts.MapReadable -and [bool]$Facts.PlacedNode -and ([string]$Facts.PlacedNode -ne $KeepaliveNodeId)
    if ($elsewhereNow -and -not [bool]$Facts.RemoteAnswers) {
        $script:McRemoteFailStreak = 1 + [int]$script:McRemoteFailStreak
        $script:McRemoteOkStreak = 0
    } elseif ($elsewhereNow) {
        $script:McRemoteFailStreak = 0
        $script:McRemoteOkStreak = 1 + [int]$script:McRemoteOkStreak
    } elseif ([bool]$Facts.MapReadable) {
        $script:McRemoteFailStreak = 0
        $script:McRemoteOkStreak = 0
    }
    $plan = Resolve-MissionControlPlacement -MapReadable ([bool]$Facts.MapReadable) -PlacedNode ([string]$Facts.PlacedNode) `
        -LocalNode $KeepaliveNodeId -RemoteUrl ([string]$Facts.RemoteUrl) -RemoteAnswers ([bool]$Facts.RemoteAnswers) `
        -RemoteReason ([string]$Facts.RemoteReason) `
        -RemoteFailStreak ([int]$script:McRemoteFailStreak) -RemoteOkStreak ([int]$script:McRemoteOkStreak) `
        -TaskState ([string]$Facts.TaskState) `
        -PortListening ([bool]$Facts.PortListening) -PortOwnerIsMissionOs ([bool]$Facts.PortOwnerIsMissionOs) `
        -FallbackAfterPasses $MissionControlFallbackAfterPasses -HandoverAfterPasses $MissionControlHandoverAfterPasses `
        -TaskName $MissionControlTask
    $script:McPlacement = $plan
    Write-KeepaliveLogOnce 'mc-placement' $plan.Line
    if (@($plan.Actions).Count -gt 0) {
        if (Test-KeepalivePaused) {
            Write-KeepaliveLogOnce 'mc-paused' ('Mission Control: healing is paused; not running ' + (@($plan.Actions) -join ', '))
        } else {
            if ($script:LogOnceState) { $script:LogOnceState.Remove('mc-paused') }
            Invoke-MissionControlPlacementActions -Plan $plan -Ops $Ops
        }
    }
    return $plan
}

# A stage whose service the fleet map places on another node: probe that copy, never heal here.
function Invoke-RemoteStage($s, $placement) {
    $key = $s.Key; $name = $s.Name
    $ok = $false
    if ($placement.ProbeRemote -and $s.ContainsKey('RemoteProbe') -and $null -ne $s.RemoteProbe) {
        try { $ok = [bool](& $s.RemoteProbe $placement) } catch { $ok = $false }
    }
    if ($ok) {
        $script:Up[$key] = $true; $script:Result[$key] = 'UP'; $script:Fails[$key] = 0
        Write-KeepaliveLogOnce ('remote:' + $key) ('[' + $name + '] UP on ' + $placement.PlacedNode + ' (' + $placement.RemoteUrl + '); not healed from the T5500')
        return
    }
    $n = 1 + [int]$script:Fails[$key]; $script:Fails[$key] = $n
    $script:Up[$key] = $false
    if ($placement.ProbeRemote) {
        $script:Result[$key] = 'DOWN'
        Write-KeepaliveLogOnce ('remote:' + $key) ('[' + $name + '] DOWN on ' + $placement.PlacedNode + ' (' + $placement.RemoteUrl + '); not healed from the T5500')
    } else {
        $script:Result[$key] = 'UNKNOWN'
        Write-KeepaliveLogOnce ('remote:' + $key) ('[' + $name + '] not checked this pass: the fleet map could not be read')
    }
    if ($n -ge 20 -and $n % 20 -eq 0) { Add-Trigger $key $n }
}

$Stages = @(
    @{ Key = 'ollama'; Name = 'Ollama (Fable pinned)'; Settle = 25
       Probe = { (Test-Path (Join-Path $env:USERPROFILE 'AppData\Local\Programs\Ollama\lib\ollama\llama-server.exe')) -and (Test-Http ('http://' + $T5500Ip + ':11434/api/tags') 8 'joshlcoleman/Fable' @('OLLAMA_GUARD_TOKEN', 'FLEET_SHARED_TOKEN') -AllowLoopbackFallback) }
       Heal  = {
           $llamaSrv = Join-Path $env:USERPROFILE 'AppData\Local\Programs\Ollama\lib\ollama\llama-server.exe'
           $cachedSetup = Join-Path $env:USERPROFILE 'AppData\Local\Ollama\OllamaSetup.exe'
           if (-not (Test-Path $llamaSrv) -and (Test-Path $cachedSetup)) {
               Log '  llama-server.exe missing (broken auto-upgrade) - repairing from cached OllamaSetup.exe'
               Get-Process ollama, 'ollama app' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
               Start-Sleep -Seconds 3
               Start-Process -FilePath $cachedSetup -ArgumentList @('/VERYSILENT', '/NORESTART', '/SUPPRESSMSGBOXES') -Wait -WindowStyle Hidden
               Get-Process 'ollama app' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
               Remove-Item (Join-Path $env:USERPROFILE 'AppData\Local\Ollama\updates_v2') -Recurse -Force -ErrorAction SilentlyContinue
               Log ('  OllamaSetup repair finished (llama-server exists=' + (Test-Path $llamaSrv) + ')')
           }
           $loopbackHost = '127.0.0.1'
           $fleetToken = Get-EnvVal 'FLEET_SHARED_TOKEN'
           $ollamaBind = if ($fleetToken) { '0.0.0.0' } else { $loopbackHost }
           if (-not (Test-Port 11434)) {
               Log ('  starting ollama serve (' + $ollamaBind + ' on port 11434)')
               $env:OLLAMA_HOST = ($ollamaBind + ':11434')
               Start-Process -FilePath $Ollama -ArgumentList 'serve' -WindowStyle Hidden
               $w = 0; while ($w -lt 40 -and -not (Test-Port 11434)) { Start-Sleep -Seconds 1; $w++ }
           }
           # Loading with keep_alive -1 pins Fable in VRAM so Hermes never pays a cold load.
           try {
               $b = @{ model = $FableModel; keep_alive = -1 } | ConvertTo-Json
               $ollamaHdr = Get-FleetProbeHeaders @('OLLAMA_GUARD_TOKEN', 'FLEET_SHARED_TOKEN')
               $pinUrl = if ($fleetToken) { 'http://' + $T5500Ip + ':11434/api/generate' } else { 'http://' + $loopbackHost + ':11434/api/generate' }
               Invoke-RestMethod -Uri $pinUrl -Method Post -Headers $ollamaHdr -Body $b -ContentType 'application/json' -TimeoutSec 140 | Out-Null
           } catch { Log ('  pin failed: ' + $_.Exception.Message) }
       } },

    @{ Key = 'postgres'; Name = 'PostgreSQL :5432'; Settle = 100
       Probe = { Test-PgReady }
       Heal  = {
           # Preferred path: the dedicated boot task (2026-10-17) so the manual portable
           # install stops depending on this elevated loop to exist at all.
           $t = Get-ScheduledTask -TaskName 'ANTIGRAVITY Postgres' -ErrorAction SilentlyContinue
           if ($t) {
               if ($t.State -eq 'Running') { Stop-ScheduledTask -TaskName 'ANTIGRAVITY Postgres'; Start-Sleep -Seconds 2 }
               Start-ScheduledTask -TaskName 'ANTIGRAVITY Postgres'
               Log '  started task "ANTIGRAVITY Postgres"'
               return
           }
           $pidFile = Join-Path $PgData 'postmaster.pid'
           if ((Test-Path $pidFile) -and -not (Get-Process postgres -ErrorAction SilentlyContinue)) {
               Move-Item $pidFile ($pidFile + '.stale-' + (Get-Date -Format 'yyyyMMddHHmmss')) -Force
               Log '  cleared stale postmaster.pid'
           }
           Start-Process -FilePath (Join-Path $PgBin 'pg_ctl.exe') -ArgumentList @('start', '-D', $PgData, '-w', '-t', '80', '-l', (Join-Path $Repo 'logs\pg-t5500.log')) -WindowStyle Hidden
       } },

    @{ Key = 'redis'; Name = 'Redis :6379'; Settle = 20
       Probe = { Test-Redis }
       Heal  = {
           $exe = Get-ChildItem $RedisRoot -Recurse -Filter redis-server.exe -ErrorAction SilentlyContinue | Select-Object -First 1
           if (-not $exe) { Log ('  redis-server.exe not found under ' + $RedisRoot); return }
           Start-Process -FilePath $exe.FullName -ArgumentList @('--bind', '127.0.0.1', '--port', '6379', '--maxmemory', '256mb', '--maxmemory-policy', 'allkeys-lru') -WorkingDirectory $exe.DirectoryName -WindowStyle Hidden
       } },

    @{ Key = 'domains'; Name = ('Domains static sites :{0}' -f $DomainsSvc.port); Settle = 20
       Probe = { Test-Http (Get-FleetServiceUrl -ServiceId 'domains-server' -PathSuffix '/health') 6 'domains-server' @('FLEET_SHARED_TOKEN', 'DOMAINS_SERVER_TOKEN') -AllowLoopbackFallback }
       Heal  = {
           if (Test-Port ([int]$DomainsSvc.port)) { Stop-PortOwner ([int]$DomainsSvc.port) }
           $loopbackHost = '127.0.0.1'
           $fleetToken = Get-EnvVal 'FLEET_SHARED_TOKEN'
           $env:DOMAINS_SERVER_HOST = if ($fleetToken) { Get-FleetBindHost -ServiceId 'domains-server' } else { $loopbackHost }
           $env:DOMAINS_SERVER_PORT = [string]$DomainsSvc.port
           Start-Process -FilePath $Node -ArgumentList @('ops\domains-server\server.mjs') -WorkingDirectory $Repo -WindowStyle Hidden
       } },

    @{ Key = 'frontend'; Name = 'Date-app frontend :3200'; Settle = 60
       Probe = {
           if (-not (Test-Http ('http://' + $T5500Ip + ':3200/') 10 'assets/index-' $null -AllowLoopbackFallback)) { return $false }
           $script:FrontendKeptBuild = $false
           # An update killed between its two folder moves leaves the old site answering without its files.
           if (-not (Test-KeepalivePaused)) { Restore-FrontendLeftBehind $Repo }
           $stale = Get-FrontendStaleness $Repo
           if ($stale.NeedsRebuild) {
               # The site is up, only older than main. Build the new version to the side and leave
               # this one serving (2026-12-30: a visitor lost the site to an in-place rebuild).
               if (-not (Test-KeepalivePaused)) { Start-FrontendSideBuild $stale }
               return $true
           }
           if (-not (Test-KeepalivePaused)) {
               Record-FrontendBuildCommit $Repo
           }
           $script:FrontendRebuildPending = $false
           return $true
       }
       Heal  = {
           if (Test-FrontendSwapping) { Log '  the side build is changing versions on :3200 - leaving it alone'; return }
           Restore-FrontendLeftBehind $Repo
           $stale = Get-FrontendStaleness $Repo
           if (Test-Port 3200) {
               $own = (Get-NetTCPConnection -LocalPort 3200 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1).OwningProcess
               $pn = (Get-Process -Id $own -ErrorAction SilentlyContinue).ProcessName
               if ($pn -eq 'node') { Stop-PortOwner 3200 } else { Log ('  :3200 held by ' + $pn + ' - not killing; Date-app rebuild skipped'); $script:FrontendRebuildPending = $false; return }
           }
           if (-not $stale.NeedsRebuild) {
               Log ('  Date-app rebuild skipped: ' + $stale.Reason)
               $script:FrontendRebuildPending = $false
           } elseif (-not $script:FrontendKeptBuild -and (Test-Path -LiteralPath (Join-Path $Repo 'domains\youandinotai.com\frontend\dist\index.html')) -and (Test-Path -LiteralPath (Join-Path $Repo 'domains\youandinotai.com\frontend\node_modules'))) {
               # Down and old: bring the old version up first, the side build updates it once it answers.
               # If it does not come up, the next heal builds a new one to the side.
               Log ('  Date-app starting the build it has: ' + $stale.Reason)
               $script:FrontendKeptBuild = $true
               $script:FrontendRebuildPending = $false
               $env:DATEAPP_KEEP_BUILD = '1'
               $from = Get-FrontendServeFrom $Repo
               if ($from) { $env:DATEAPP_SERVE_FROM = $from; Log "  with the server files of that build, from $from" }
           } elseif (Test-Path -LiteralPath (Join-Path $Repo 'domains\youandinotai.com\frontend\dist\index.html')) {
               # The version it has did not come up. Keep it until a new one has passed its trial, and
               # go on trying both: without internet or disk space there would be no page at all.
               $script:FrontendKeptBuild = $false
               $script:FrontendRebuildPending = $false
               Start-FrontendSideBuild $stale
               return
           } else {
               $script:FrontendRebuildPending = $true
               Log ('  Date-app rebuild started: ' + $stale.Reason)
           }
           try { Start-Process -FilePath cmd -ArgumentList @('/c', (Join-Path $Repo 'scripts\fables-house\tab-dateapp.cmd')) -WindowStyle Hidden }
           finally { Remove-Item Env:\DATEAPP_KEEP_BUILD, Env:\DATEAPP_SERVE_FROM -ErrorAction SilentlyContinue }
       } },

    @{ Key = 'api'; Name = 'Date-app API :8000'; Settle = 60; Needs = @('postgres', 'redis')
       Probe = { Test-Http ('http://' + $T5500Ip + ':8000/api/v1/health') 30 '"db_connected":true' $null -AllowLoopbackFallback }
       Heal  = {
           # A power cut while packages were being changed leaves the old set beside its place.
           Restore-BackendVenvLeftBehind $Repo
           $py = Join-Path $Repo 'backend\.venv\Scripts\python.exe'
           $pyOk = $false
           try { $v = (& $py --version 2>&1 | Out-String); $pyOk = ($LASTEXITCODE -eq 0 -and $v -match 'Python 3') } catch {}
           if (-not $pyOk) { Log '  API venv python is broken - API cannot start until the venv is rebuilt'; return }
           if (Test-Port 8000) { Stop-PortOwner 8000 }
           Start-Process -FilePath powershell -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $Repo 'scripts\fables-house\tab-dateapp-api.ps1')) -WindowStyle Hidden
       } },

    @{ Key = 'tunnel'; Name = 'Cloudflared tunnel (domains PUBLIC)'; Settle = 45
       Probe = { (@(Get-TunnelProcs).Count -ge 1) -and (@(Get-PublicFailures).Count -eq 0) }
       Heal  = {
           # @() matters: a single CIM object has no usable .Count in Windows PowerShell 5.1,
           # which made one healthy connector look like zero and spawned a duplicate every pass.
           $procs = @(Get-TunnelProcs)
           $svc = Get-TunnelService
           if ($svc) {
               # The service owns the tunnel: restart it through Windows, never a second copy.
               if ($procs.Count -gt 0 -and (-not $script:Up['domains'] -or -not $script:Up['frontend'])) { Log '  tunnel running; origins are down - not restarting tunnel'; return }
               foreach ($p in ($procs | Where-Object { [int]$_.ProcessId -ne [int]$svc.ProcessId })) { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue; Log ('  stopped extra tunnel PID ' + $p.ProcessId) }
               if ($svc.State -eq 'Running') { Restart-Service -Name $svc.Name -Force -ErrorAction SilentlyContinue; Log '  restarted the Cloudflared service' }
               else { Start-Service -Name $svc.Name -ErrorAction SilentlyContinue; Log '  started the Cloudflared service' }
               return
           }
           if ($procs.Count -gt 0) {
               # The tunnel is running but a public page that should answer does not. Restart it
               # only when the origins are healthy; otherwise the origin stage is the real problem.
               if (-not $script:Up['domains'] -or -not $script:Up['frontend']) { Log '  tunnel running; origins are down - not restarting tunnel'; return }
               foreach ($p in $procs) { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue; Log ('  stopped tunnel PID ' + $p.ProcessId + ' before restart') }
               Start-Sleep -Seconds 3
           }
           Start-Process -FilePath $Cloudflared -ArgumentList @('tunnel', '--config', $CfConfig, '--no-autoupdate', '--logfile', (Join-Path $Repo 'logs\cloudflared-t5500.log'), '--loglevel', 'info', 'run') -WindowStyle Hidden
           Log '  started cloudflared tunnel'
       } },

    @{ Key = 'hermes-gateway'; Name = 'Hermes API gateway :8643'; Settle = 25
       Probe = { Test-Http ('http://' + $T5500Ip + ':8643/health') 6 'hermes-agent' @('MISSION_OS_TOKEN', 'FLEET_SHARED_TOKEN') -AllowLoopbackFallback }
       Heal  = {
           if (Test-Port 8643) { Stop-PortOwner 8643 }
           $hDir = Join-Path $env:LOCALAPPDATA 'hermes'
           $hPy = Join-Path $hDir 'tools\python-3.14.7+20260901-win32-x64\python.exe'
           if (Test-Path $hPy) {
               Start-Process -FilePath $hPy -ArgumentList @('-m', 'hermes_cli.main', 'gateway', 'run') -WorkingDirectory $hDir -WindowStyle Hidden
               Log '  started Hermes API gateway :8643'
           }
       } },

    @{ Key = 'mission-control'; Name = 'Mission Control (JARVIS/OPSIS) :3130'; Settle = 30
       # Where Mission OS runs comes from the fleet map each pass (Update-MissionControlPlacement).
       # Placed elsewhere and answering: probe that copy only. Otherwise Probe/Heal below run as before.
       Elsewhere   = { Update-MissionControlPlacement }
       RemoteProbe = { param($p) [bool]$p.RemoteAnswers }
       Probe = { Test-Http ('http://' + $T5500Ip + ':3130/api/mos-state.json') 8 'mission-agent-os' @('MISSION_OS_TOKEN', 'FLEET_SHARED_TOKEN') -AllowLoopbackFallback }
       Heal  = {
           $t = Get-ScheduledTask -TaskName 'ANTIGRAVITY Mission Control' -ErrorAction SilentlyContinue
           if ($t) {
               if ($t.State -eq 'Running') { Stop-ScheduledTask -TaskName 'ANTIGRAVITY Mission Control' -ErrorAction SilentlyContinue; Start-Sleep -Seconds 2 }
               Start-ScheduledTask -TaskName 'ANTIGRAVITY Mission Control'
               Log '  started task "ANTIGRAVITY Mission Control" (:3130)'
           } else {
               if (Test-Port 3130) { Stop-PortOwner 3130 }
               Start-Process -FilePath $Node -ArgumentList @('mission-os\server.mjs') -WorkingDirectory $Repo -WindowStyle Hidden
               Log '  started mission-os\server.mjs (:3130)'
           }
       } },

    @{ Key = 'social-command-center'; Name = 'Social Command Center & Marketing (:3130/marketing)'; Settle = 20; Needs = @('mission-control')
       # 2026-10-20: Paperclip is permanently retired by Joshua's ruling. All marketing plans,
       # 4-gate compliance/copy-score checks, Fable voice drafting, and 22-platform Social Command
       # Center run natively inside Mission Agent OS on :3130 (/marketing & /api/marketing/plans).
       # It is part of the Mission OS process, so when the fleet map places Mission OS on another
       # node this stage follows the mission-control placement and reports that copy's /health.
       Elsewhere   = { $script:McPlacement }
       RemoteProbe = { param($p) [bool]$p.RemoteAnswers }
       Probe = { Test-Http ('http://' + $T5500Ip + ':3130/api/marketing/plans') 8 'social-command-center-v5' @('MISSION_OS_TOKEN', 'FLEET_SHARED_TOKEN') -AllowLoopbackFallback }
       Heal  = {
           if (Test-Port 3130) { Stop-PortOwner 3130; Start-Sleep -Seconds 2 }
           Start-Process -FilePath $Node -ArgumentList @('mission-os\server.mjs') -WorkingDirectory $Repo -WindowStyle Hidden
           Log '  restarted mission-os\server.mjs (:3130) for Social Command Center'
       } },

    @{ Key = 'omniroute'; Name = 'OmniRoute gateway :20128'; Settle = 90
       # Non-elevated task "ANTIGRAVITY OmniRoute". 401 without a key = alive and enforcing auth.
       Probe = { try { $r = Invoke-WebRequest 'http://192.168.0.15:20128/' -UseBasicParsing -TimeoutSec 10; ($r.StatusCode -eq 200) } catch { $_.Exception.Response.StatusCode.value__ -in 401, 403 } }
       Heal  = {
           $t = Get-ScheduledTask -TaskName 'ANTIGRAVITY OmniRoute' -ErrorAction SilentlyContinue
           if (-not $t) { Log '  task "ANTIGRAVITY OmniRoute" missing'; return }
           if ($t.State -eq 'Running') { Stop-ScheduledTask -TaskName 'ANTIGRAVITY OmniRoute'; Start-Sleep -Seconds 3 }
           Start-ScheduledTask -TaskName 'ANTIGRAVITY OmniRoute'
           Log '  started task "ANTIGRAVITY OmniRoute"'
       } },

    @{ Key = 'obsidian'; Name = 'Obsidian vault REST :27123 (memory)'; Settle = 40
       # Desktop app: agent-windows.ps1 (interactive, at logon) opens it. Before logon this is DOWN by design.
       Probe = {
           $obsTok = Get-FirstEnvVal @('OBSIDIAN_REST_API_KEY', 'OBSIDIAN_API_KEY', 'FLEET_SHARED_TOKEN')
           $obsHeaders = if ($obsTok) { @{ Authorization = ('Bearer ' + $obsTok); 'X-Fleet-Token' = $obsTok; 'X-Mission-OS-Token' = $obsTok } } else { @{} }
           $ok = Test-Cloud 'obsidian' ('http://' + $T5500Ip + ':27123/') $obsHeaders
           if (-not $ok) {
               $loopbackHost = '127.0.0.1'
               $ok = Test-Cloud 'obsidian-loopback' ('http://' + $loopbackHost + ':27123/') $obsHeaders
           }
           return $ok
       }
       Heal  = { $script:CloudCache.Remove('obsidian'); $script:CloudCache.Remove('obsidian-loopback'); Log '  Obsidian is opened by the agent-windows supervisor after logon' } },

    @{ Key = 'supabase'; Name = 'Supabase (memory backup)'; Settle = 0
       Probe = { $k = Get-EnvVal 'SUPABASE_SECRET_KEY'; Test-Cloud 'supabase' ((Get-EnvVal 'SUPABASE_URL') + '/rest/v1/') @{ apikey = $k; Authorization = ('Bearer ' + $k) } }
       Heal  = { $script:CloudCache.Remove('supabase'); Log '  Supabase unreachable or key rejected (cloud - check environment variable)' } },

    @{ Key = 'supermemory'; Name = 'Supermemory (memory backup)'; Settle = 0
       Probe = { Test-Cloud 'supermemory' 'https://api.supermemory.ai/v3/settings' @{ Authorization = ('Bearer ' + (Get-EnvVal 'SUPER_MEMORY_API_KEY')) } }
       Heal  = { $script:CloudCache.Remove('supermemory'); Log '  Supermemory unreachable or key rejected (cloud)' } },

    @{ Key = 'vercel'; Name = 'Vercel API'; Settle = 0
       Probe = { Test-Cloud 'vercel' 'https://api.vercel.com/v2/user' @{ Authorization = ('Bearer ' + (Get-EnvVal 'VERCEL_API_KEY')) } }
       Heal  = { $script:CloudCache.Remove('vercel'); Log '  Vercel unreachable or token rejected (cloud)' } },

    @{ Key = 'hermes'; Name = 'Hermes customer support desk'; Settle = 45; Needs = @('ollama', 'api')
       # After logon, ops\t5500\agent-windows.ps1 runs Hermes in a visible HERMES window and
       # reopens it if closed. While that supervisor is up the keepalive defers to it and
       # retires the hidden pre-logon copy (separate sessions, so the mutex cannot see both).
       Probe = {
           $all = @(Get-CimInstance Win32_Process -Filter "CommandLine LIKE '%hermes-support.ps1%'" -ErrorAction SilentlyContinue)
           $sup = @(Get-CimInstance Win32_Process -Filter "CommandLine LIKE '%agent-windows.ps1%'" -ErrorAction SilentlyContinue)
           if ($sup.Count -ge 1) {
               $hidden  = @($all | Where-Object { $_.CommandLine -notmatch '-Console' })
               $visible = @($all | Where-Object { $_.CommandLine -match '-Console' })
               if ($visible.Count -ge 1) {
                   if (-not (Test-KeepalivePaused)) {
                       foreach ($p in $hidden) { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue; Log ('  retired hidden Hermes PID ' + $p.ProcessId + ' (visible window owns support)') }
                   }
               }
               return ($visible.Count -ge 1)
           }
           return ($all.Count -ge 1)
       }
       Heal  = {
           if (@(Get-CimInstance Win32_Process -Filter "CommandLine LIKE '%agent-windows.ps1%'" -ErrorAction SilentlyContinue).Count -ge 1) {
               Log '  agent-windows supervisor owns Hermes - it reopens the window'
               return
           }
           Start-Process -FilePath powershell -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', (Join-Path $Dir 'hermes-support.ps1')) -WindowStyle Hidden
           Log '  started Hermes customer support harness (hidden, pre-logon)'
       } }
)

$script:Fails  = @{}
$script:Up     = @{}
$script:Result = @{}

function Add-Trigger([string]$stage, [int]$passes) {
    try {
        $o = [ordered]@{ ts = (Get-Date).ToUniversalTime().ToString('o'); kind = 'stage_failed'; stage = $stage; consecutive_passes = $passes; host = $env:COMPUTERNAME }
        Add-Content -Path $Triggers -Value ($o | ConvertTo-Json -Compress)
    } catch {}
}

function Invoke-Stage($s) {
    $key = $s.Key; $name = $s.Name
    if ($s -is [hashtable] -and $s.ContainsKey('Elsewhere') -and $null -ne $s.Elsewhere) {
        # The fleet map may place this service on another node (see Update-MissionControlPlacement).
        $placement = $null
        try { $placement = @(& $s.Elsewhere)[-1] } catch { Log ('[' + $name + '] placement check error: ' + $_.Exception.Message) }
        if ($null -ne $placement -and -not $placement.HealLocally) {
            Invoke-RemoteStage $s $placement
            return
        }
        if ($script:LogOnceState) { $script:LogOnceState.Remove('remote:' + $key) }
    }
    $paused = Test-KeepalivePaused
    $ok = $false
    try { $ok = [bool](& $s.Probe) } catch { $ok = $false }
    if ($ok) {
        $script:Up[$key] = $true
        $script:Result[$key] = 'UP'
        $script:Fails[$key] = 0
        if ($paused) {
            Log ('[' + $name + '] UP (healing is paused)')
        }
        return
    }

    if ($paused) {
        $n = 1 + [int]$script:Fails[$key]; $script:Fails[$key] = $n
        $script:Up[$key] = $false; $script:Result[$key] = 'DOWN'
        Log ('[' + $name + '] DOWN - healing is paused (' + $PauseFile + ') (consecutive pass ' + $n + ')')
        return
    }

    foreach ($n in @($s.Needs)) {
        if ($n -and -not $script:Up[$n]) {
            $script:Up[$key] = $false; $script:Result[$key] = "WAITING ($n down)"
            Log ('[' + $name + '] down, waiting on ' + $n)
            return
        }
    }

    Log ('[' + $name + '] DOWN - healing')
    try { & $s.Heal } catch { Log ('  heal error: ' + $_.Exception.Message) }
    $deadline = (Get-Date).AddSeconds($s.Settle)
    while ((Get-Date) -lt $deadline) {
        Start-Sleep -Seconds 3
        try { if ([bool](& $s.Probe)) { $ok = $true; break } } catch {}
    }
    if ($ok) {
        Log ('[' + $name + '] HEALED')
        $script:Up[$key] = $true; $script:Result[$key] = 'HEALED'; $script:Fails[$key] = 0
    } else {
        if ($key -eq 'frontend' -and $script:FrontendRebuildPending) {
            Log '  Date-app rebuild failed: dist/index.html is still missing or stale'
            $script:FrontendRebuildPending = $false
        }
        $n = 1 + [int]$script:Fails[$key]; $script:Fails[$key] = $n
        $script:Up[$key] = $false; $script:Result[$key] = 'DOWN'
        Log ('[' + $name + '] still DOWN after heal (consecutive pass ' + $n + ')')
        if ($n -ge 20 -and $n % 20 -eq 0) { Add-Trigger $key $n }
    }
}

function Write-Status {
    Sync-KeepalivePaths
    $paused = Test-KeepalivePaused
    $stages = foreach ($s in $Stages) { [ordered]@{ stage = $s.Name; status = $script:Result[$s.Key]; consecutive_failures = [int]$script:Fails[$s.Key] } }
    $doms = foreach ($d in $Domains) {
        $ns = Get-NsState $d.Host
        $origin = if (Test-Origin $d) { 'OK' } else { 'DOWN' }
        $pm = if ($d.PublicMark) { $d.PublicMark } else { $d.Mark }; $public = if ($ns -eq 'other') { 'PENDING NAMESERVERS' } elseif (Test-Http ('https://' + $d.Host) 20 $pm) { 'UP' } else { 'DOWN' }
        [ordered]@{ domain = $d.Host; nameservers = $ns; origin = $origin; public = $public }
    }
    $e4 = Get-KeepaliveAgentDriftAndEnv -RepoRoot $Repo -NoWriteStatus:([bool]$DryRun -or $paused)
    # Up, but not up to date: the site still answers with an old version, or the updater is holding back.
    $oldVersion = Get-FrontendUpdateProblem
    $heldFile = Join-Path $Repo 'logs\autopull\held.txt'
    $held = if (Test-Path -LiteralPath $heldFile) { ([string](Get-Content -LiteralPath $heldFile -TotalCount 1)).Trim() } else { $null }
    $anyStageDown = @($stages | Where-Object { $_.status -ne 'UP' }).Count -gt 0
    $nodeLight = if ($anyStageDown) { 'red' } elseif ($e4.agentDrift.driftedCount -gt 0 -or $oldVersion -or $held) { 'amber' } else { 'green' }
    $o = [ordered]@{
        updated = (Get-Date).ToString('s')
        node = $env:COMPUTERNAME
        paused = $paused
        pauseFile = $(if ($paused) { $PauseFile } else { $null })
        nodeLight = $nodeLight
        frontendOldVersion = $oldVersion
        updateHeld = $held
        agentDrift = $e4.agentDrift
        envTargets = $e4.envTargets
        missionControl = $(if ($script:McPlacement) { [ordered]@{ placedOn = $script:McPlacement.PlacedNode; mode = $script:McPlacement.Mode; url = $script:McPlacement.RemoteUrl; remoteAnswers = [bool]$script:McPlacement.RemoteAnswers; remoteReason = [string]$script:McPlacement.RemoteReason } } else { $null })
        stages = @($stages)
        domains = @($doms)
    }
    try {
        $statusDir = [IO.Path]::GetDirectoryName($StatusFile)
        if ($statusDir -and -not (Test-Path -LiteralPath $statusDir)) {
            New-Item -ItemType Directory -Force -Path $statusDir | Out-Null
        }
        $o | ConvertTo-Json -Depth 6 | Set-Content -Path $StatusFile -Encoding UTF8
    } catch {}
}

function Invoke-Pass {
    Sync-KeepalivePaths
    $script:Up = @{}; $script:Result = @{}
    if (Test-KeepalivePaused) {
        Log ('[PAUSE] ' + $PauseFile + ' exists - healing is paused; probing and logging only')
    } else {
        Remove-DuplicateTunnels
    }
    foreach ($s in $Stages) {
        Invoke-Stage $s
        # Tells the sentry that a long pass is still working. See openclaw-sentry.ps1.
        try { [IO.File]::WriteAllText((Join-Path (Split-Path $StatusFile) 'keepalive-heartbeat.txt'), (Get-Date).ToString('o')) } catch {}
    }
    Write-Status
}

if ($FunctionsOnly) {
    return
}

if ($Test) {
    $testScript = Join-Path $Dir 'test-frontend-staleness.ps1'
    if (Test-Path $testScript) {
        & $testScript -RepoPath $Repo
        exit $LASTEXITCODE
    } else {
        Write-Error "Test script not found at $testScript"
        exit 1
    }
}

if ($DryRun) {
    $stale = Get-FrontendStaleness $Repo
    $e4 = Get-KeepaliveAgentDriftAndEnv -RepoRoot $Repo -NoWriteStatus:$true
    Write-Host "=== Date-App Frontend Rebuild Decision (Dry-Run) ==="
    Write-Host ("Repository root:    " + $Repo)
    Write-Host ("Pause file:         " + $PauseFile + " (Paused: " + (Test-KeepalivePaused) + ")")
    Write-Host ("Frontend directory: domains\youandinotai.com\frontend")
    Write-Host ("Target:             dist\index.html (Exists: " + ($stale.DistTime -ne $null) + ", Time: " + $(if ($stale.DistTime) { $stale.DistTime.ToString('yyyy-MM-dd HH:mm:ss') + ' UTC' } else { 'none' }) + ")")
    Write-Host ("Git HEAD commit:    " + $(if ($stale.GitHead) { $stale.GitHead } else { 'none' }))
    Write-Host ("Build commit file:  dist\build-commit.txt (Recorded: " + $(if ($stale.BuildCommit) { $stale.BuildCommit } else { 'none' }) + ")")
    Write-Host ("Build inputs count: " + $stale.InputsCount + " files (src, public [filtered], index.html, content\blog\youandinotai, build_blog_static.py, vite.config.ts, package files)")
    Write-Host ("Newest input file:  " + $(if ($stale.NewestFile) { $stale.NewestFile + ' (' + $stale.NewestTime.ToString('yyyy-MM-dd HH:mm:ss') + ' UTC)' } else { 'none' }))
    Write-Host ""
    Write-Host ("DECISION:           " + $(if ($stale.NeedsRebuild) { "REBUILD NEEDED" } else { "UP TO DATE" }))
    Write-Host ("REASON:             " + $stale.Reason)
    Write-Host ("[DRY RUN] agentDrift: light={0} ok={1} scanned={2} drifted={3} envTargets={4} nodeLight={5}" -f $e4.agentDrift.light, $e4.agentDrift.ok, $e4.agentDrift.scannedCount, $e4.agentDrift.driftedCount, $e4.envTargets.targetCount, $e4.nodeLight)
    Write-Host "===================================================="
    exit 0
}

Log ('keep-alive started (once=' + [bool]$Once + ', pid=' + $PID + ')')
do {
    try { Invoke-Pass } catch { Log ('pass error: ' + $_.Exception.Message) }
    if ($Once) { break }
    Start-Sleep -Seconds 60
} while ($true)

