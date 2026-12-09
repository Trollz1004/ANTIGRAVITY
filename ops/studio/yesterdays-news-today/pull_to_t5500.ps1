<#
Yesterday's News Today: brings finished days from the studio node (STUDIO-4070TI) to this T5500.

Runs on the T5500. For each of the last few run days it asks the studio whether out\<day>\ holds
READY.txt or FAILED.txt, and once it does, copies that folder to
%USERPROFILE%\Videos\yesterdays-news-today\<day>\. A day with a video is put in place only after the
video's SHA-256 matches the sha256 the pipeline wrote into checks.json; a copy that does not match is
kept aside under _rejected\ and never shown as the day's folder. Every run and every pull is logged to
pull-log.txt in that folder.

It only reads from the studio. It never deletes or changes anything there, and it never uploads or
posts anything anywhere. It reaches the studio with this machine's existing SSH key for the 'studio'
host in BatchMode, so it never prompts: no new key, account or password.

  powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File pull_to_t5500.ps1
  ... -Day 2026-12-09        one run day only
  ... -Days 14               look further back than the default 7 days

register_pull_task.ps1 registers it as a hidden daily task on the T5500. Exit code: 0 when every
finished day is here and checks out, 1 when a copy failed or did not check out, 2 when the studio
could not be reached.
#>
[CmdletBinding()]
param(
    [string]$StudioHost = 'studio',
    [string]$RemoteOut = 'studio/yesterdays-news-today/out',
    [string]$Dest = (Join-Path $env:USERPROFILE 'Videos\yesterdays-news-today'),
    [int]$Days = 7,
    [string]$Day = ''
)

$ErrorActionPreference = 'Stop'
if ($StudioHost -notmatch '^[A-Za-z0-9_.-]+$') { throw 'StudioHost may hold only letters, digits and _ . -' }
if ($RemoteOut -notmatch '^[A-Za-z0-9_./-]+$') { throw 'RemoteOut may hold only letters, digits and _ . / -' }
if ($Day -and $Day -notmatch '^\d{4}-\d{2}-\d{2}$') { throw 'Day must look like 2026-12-09' }

$openssh = Join-Path $env:WINDIR 'System32\OpenSSH'
$sshExe = Join-Path $openssh 'ssh.exe'
$scpExe = Join-Path $openssh 'scp.exe'
if (-not (Test-Path $sshExe)) { $sshExe = 'ssh.exe' }
if (-not (Test-Path $scpExe)) { $scpExe = 'scp.exe' }

New-Item -ItemType Directory -Force -Path $Dest | Out-Null
$logFile = Join-Path $Dest 'pull-log.txt'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'

function Write-Log([string]$text) {
    $line = '{0} {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $text
    Add-Content -Path $logFile -Value $line -Encoding UTF8
    Write-Host $line
}

function Invoke-Quiet([string]$exe, [string]$argLine, [int]$seconds) {
    # A native command with no window, a time limit and both streams captured, the same way in
    # Windows PowerShell 5.1 and PowerShell 7.
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $exe
    $psi.Arguments = $argLine
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $p = [System.Diagnostics.Process]::Start($psi)
    $out = $p.StandardOutput.ReadToEndAsync()
    $err = $p.StandardError.ReadToEndAsync()
    if (-not $p.WaitForExit($seconds * 1000)) {
        try { $p.Kill() } catch { }
        return @{ Code = -1; Out = ''; Err = "no answer within $seconds seconds" }
    }
    $p.WaitForExit()
    return @{ Code = $p.ExitCode; Out = $out.Result; Err = $err.Result }
}

function Get-RemoteState([string]$runDay) {
    # READY, FAILED, RUNNING (folder but no marker yet), NONE, or UNREACHABLE.
    $w = ($RemoteOut -replace '/', '\') + '\' + $runDay
    $cmd = "if exist $w\READY.txt (echo READY) else (if exist $w\FAILED.txt (echo FAILED) else (if exist $w\ (echo RUNNING) else (echo NONE)))"
    $r = Invoke-Quiet $sshExe ('-n -o BatchMode=yes -o ConnectTimeout=20 {0} "{1}"' -f $StudioHost, $cmd) 90
    $state = ($r.Out -split "`r?`n" | Where-Object { $_ -match '^(READY|FAILED|RUNNING|NONE)\s*$' } | Select-Object -First 1)
    if ($r.Code -ne 0 -or -not $state) {
        $why = (($r.Err -split "`r?`n") | Where-Object { $_.Trim() } | Select-Object -First 1)
        return 'UNREACHABLE ' + $why
    }
    return $state.Trim()
}

function Get-LocalState([string]$dir) {
    if (Test-Path (Join-Path $dir 'READY.txt')) { return 'READY' }
    if (Test-Path (Join-Path $dir 'FAILED.txt')) { return 'FAILED' }
    if (Test-Path $dir) { return 'PARTIAL' }
    return 'NONE'
}

function Get-StudioHash([string]$runDay, [string]$name) {
    # The studio's own SHA-256 of a day's video, for days made before checks.json carried one.
    if ($name -notmatch '^[A-Za-z0-9_.-]+$') { return '' }
    $w = ($RemoteOut -replace '/', '\') + '\' + $runDay + '\' + $name
    $r = Invoke-Quiet $sshExe ('-n -o BatchMode=yes -o ConnectTimeout=20 {0} "certutil -hashfile {1} SHA256"' -f $StudioHost, $w) 180
    $hex = $r.Out -split "`r?`n" | ForEach-Object { $_ -replace '\s', '' } | Where-Object { $_ -match '^[0-9a-fA-F]{64}$' } | Select-Object -First 1
    return [string]$hex
}

function Test-Video([string]$dir, [string]$runDay) {
    # Why the day's video does not check out, or '' when it does (a failed day may have no video).
    # The SHA-256 to match is the one in checks.json; a day made before the pipeline recorded one is
    # matched against the studio's own SHA-256 of the same file instead.
    $ready = Test-Path (Join-Path $dir 'READY.txt')
    $checksFile = Join-Path $dir 'checks.json'
    if (-not (Test-Path $checksFile)) {
        if ($ready) { return 'checks.json is missing' }
        return ''
    }
    $checks = Get-Content -Raw -Path $checksFile -Encoding UTF8 | ConvertFrom-Json
    $name = [string]$checks.video_file
    if (-not $name) { $name = ([string]$checks.video -split '[\\/]')[-1] }
    $video = Join-Path $dir $name
    $want = [string]$checks.sha256
    $from = 'checks.json'
    if (-not $want) {
        if (-not $ready -and -not (Test-Path $video)) { return '' }
        $want = Get-StudioHash $runDay $name
        $from = "the studio's own SHA-256 (checks.json from before the hash was recorded)"
        if (-not $want) { return 'checks.json carries no sha256 and the studio did not give one' }
    }
    if (-not (Test-Path $video)) { return "the video $name is missing" }
    $have = (Get-FileHash -Algorithm SHA256 -Path $video).Hash
    if ($have -ne $want) { return "the video's SHA-256 is $have, but $from says $want" }
    return ''
}

if ($Day) { $runDays = @($Day) }
else { $runDays = @(0..([Math]::Max(1, $Days) - 1) | ForEach-Object { (Get-Date).Date.AddDays(-$_).ToString('yyyy-MM-dd') }) }

$pulled = 0; $here = 0; $waiting = 0; $problems = 0; $unreachable = $false
foreach ($d in $runDays) {
    $remote = Get-RemoteState $d
    if ($remote -like 'UNREACHABLE*') {
        Write-Log ("the studio did not answer ({0}); nothing copied this time" -f $remote.Substring(11).Trim())
        $unreachable = $true
        break
    }
    if ($remote -eq 'NONE') { continue }
    if ($remote -eq 'RUNNING') {
        Write-Log "${d}: not finished on the studio yet (no READY.txt or FAILED.txt); it will be copied once it is"
        $waiting++
        continue
    }
    $local = Join-Path $Dest $d
    if ((Get-LocalState $local) -eq $remote) {
        $why = Test-Video $local $d
        if (-not $why) { $here++; continue }
        Write-Log "${d}: the copy here does not check out ($why); copying it again"
    }
    $incoming = Join-Path $Dest "_incoming\$stamp"
    New-Item -ItemType Directory -Force -Path $incoming | Out-Null
    $r = Invoke-Quiet $scpExe ('-r -q -o BatchMode=yes -o ConnectTimeout=20 {0}:{1}/{2} "{3}"' -f $StudioHost, $RemoteOut, $d, $incoming) 1800
    $got = Join-Path $incoming $d
    if ($r.Code -ne 0 -or -not (Test-Path $got)) {
        Write-Log ("${d}: the copy from the studio failed ({0})" -f (($r.Err -split "`r?`n" | Where-Object { $_.Trim() } | Select-Object -First 1)))
        Remove-Item -Recurse -Force -Path $incoming -ErrorAction SilentlyContinue
        $problems++
        continue
    }
    $gotState = Get-LocalState $got
    if ($gotState -ne 'READY' -and $gotState -ne 'FAILED') {
        Write-Log "${d}: the copy held no READY.txt or FAILED.txt; leaving it for the next pull"
        Remove-Item -Recurse -Force -Path $incoming -ErrorAction SilentlyContinue
        $waiting++
        continue
    }
    $why = Test-Video $got $d
    if ($why) {
        $rejected = Join-Path $Dest "_rejected\$d-$stamp"
        New-Item -ItemType Directory -Force -Path (Split-Path -Parent $rejected) | Out-Null
        Move-Item -Path $got -Destination $rejected
        Remove-Item -Recurse -Force -Path $incoming -ErrorAction SilentlyContinue
        Write-Log "${d}: NOT put in place: $why. The copy is kept in $rejected"
        $problems++
        continue
    }
    if (Test-Path $local) {
        $older = Join-Path $Dest "_replaced\$d-$stamp"
        New-Item -ItemType Directory -Force -Path (Split-Path -Parent $older) | Out-Null
        Move-Item -Path $local -Destination $older
        Write-Log "${d}: the older copy here was moved to $older"
    }
    Move-Item -Path $got -Destination $local
    Remove-Item -Recurse -Force -Path $incoming -ErrorAction SilentlyContinue
    $detail = ''
    $checksFile = Join-Path $local 'checks.json'
    if (Test-Path $checksFile) {
        $checks = Get-Content -Raw -Path $checksFile -Encoding UTF8 | ConvertFrom-Json
        if ($checks.sha256) { $detail = ', video SHA-256 matches checks.json (' + ([string]$checks.sha256).Substring(0, 12) + '...)' }
        elseif ($gotState -eq 'READY') { $detail = ", video SHA-256 matches the studio's own" }
    }
    Write-Log "${d}: copied the $gotState day from the studio to $local$detail"
    $pulled++
}
$incomingRoot = Join-Path $Dest '_incoming'
if ((Test-Path $incomingRoot) -and -not (Get-ChildItem -Force -Path $incomingRoot)) { Remove-Item -Path $incomingRoot }
Write-Log ("pull run: {0} day(s) looked at, {1} copied, {2} already here, {3} not finished, {4} problem(s){5}" -f `
        $runDays.Count, $pulled, $here, $waiting, $problems, $(if ($unreachable) { ', studio not reachable' } else { '' }))
if ($unreachable) { exit 2 }
if ($problems) { exit 1 }
exit 0
