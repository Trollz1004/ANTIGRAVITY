<#
.SYNOPSIS
Prints, or with -Apply makes, the Windows service "Cloudflared" that runs the T5500's sites tunnel
from boot, before anyone signs in.

.DESCRIPTION
Today the tunnel is started by the "ANTIGRAVITY T5500 Keepalive" task, which brings it up only after
its earlier stages (databases, the domains server, the date app rebuild, its API). After the
2026-12-11 16:05 restart the tunnel came back at 16:10, so the public sites were dark for five
minutes. A Windows service starts the tunnel as soon as Windows does, and Windows restarts it if it
stops.

Without -Apply (the default) this script changes nothing and only prints what it would do.

With -Apply, run from PowerShell opened as administrator, it:
  1. Checks that cloudflared.exe and the tunnel's config.yml exist, that config.yml names its
     credentials file by a full path (the service runs as the system account, whose home folder is
     not yours), and that "cloudflared tunnel ingress validate" accepts the config. Nothing in
     config.yml or the credentials file is printed, copied or changed.
  2. Creates the service "Cloudflared" (start type Automatic) whose command line is the one the
     keepalive uses today: tunnel --config <config.yml> --no-autoupdate --logfile
     <repo>\logs\cloudflared-t5500.log --loglevel info run
  3. Tells Windows to restart it 10, 30 and 60 seconds after a failure.
  4. Pauses the keepalive's healing (ops\t5500\PAUSE) for the handover only, stops the tunnel
     process the keepalive started, starts the service, and waits up to 90 seconds for the service
     to run and for onlinerecycle.net/health and youandinotai.com to answer by content.
  5. If that fails, it stops the service, sets it to Disabled, and lifts the pause, so the keepalive
     starts its own tunnel again on its next pass, as before.

With -Remove (and -Apply), it stops and deletes the service and lifts nothing else: the keepalive
starts its own tunnel again on its next pass.

The keepalive copy that knows about this service loads at the next restart of the T5500. Restart the
T5500 once after -Apply: the sites should answer within a minute or two of Windows starting.

It never opens, prints or edits an env file, and it never changes Cloudflare settings, DNS or the
tunnel's config.
#>
[CmdletBinding()]
param(
    [switch]$Apply,
    [switch]$Remove,
    [string]$RepoPath = '',
    [string]$ServiceName = 'Cloudflared',
    [string]$CloudflaredPath = 'C:\Program Files (x86)\cloudflared\cloudflared.exe',
    [string]$ConfigPath = '',
    [string]$PublicRecycleHealthUrl = 'https://onlinerecycle.net/health',
    [string]$PublicWebUrl = 'https://youandinotai.com',
    [int]$HandoverTimeoutSeconds = 90
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if (-not $RepoPath) {
    $RepoPath = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
}
if (-not $ConfigPath) {
    $ConfigPath = Join-Path $env:USERPROFILE '.cloudflared\config.yml'
}
$LogFile = Join-Path $RepoPath 'logs\cloudflared-t5500.log'
$PauseFile = Join-Path $RepoPath 'ops\t5500\PAUSE'

function Format-SafePath([string]$RawPath) {
    $out = [string]$RawPath
    if ($env:LOCALAPPDATA) { $out = $out.Replace($env:LOCALAPPDATA, '%LOCALAPPDATA%') }
    if ($env:USERPROFILE) { $out = $out.Replace($env:USERPROFILE, '%USERPROFILE%') }
    return $out
}

function Say([string]$Message) {
    Write-Output ('{0} {1}' -f (Get-Date -Format 'HH:mm:ss'), (Format-SafePath $Message))
}

# The same arguments the keepalive passes today, so its tunnel probe (which looks for
# '.cloudflared\config.yml' on the command line) recognises the service's process as the tunnel.
$BinaryPath = '"{0}" tunnel --config "{1}" --no-autoupdate --logfile "{2}" --loglevel info run' -f $CloudflaredPath, $ConfigPath, $LogFile

function Get-TunnelService {
    return Get-CimInstance Win32_Service -Filter ("Name='{0}'" -f $ServiceName) -ErrorAction SilentlyContinue
}

# Tunnel processes started from this config that are not the service's own process.
function Get-OtherTunnelProcesses([int]$ServicePid) {
    return @(Get-CimInstance Win32_Process -Filter "Name='cloudflared.exe'" -ErrorAction SilentlyContinue |
        Where-Object { $_.CommandLine -and $_.CommandLine -match [regex]::Escape('.cloudflared\config.yml') -and [int]$_.ProcessId -ne $ServicePid })
}

function Test-PageHas([string]$Url, [string]$Pattern) {
    try {
        $resp = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 10 -ErrorAction Stop
        return ([int]$resp.StatusCode -eq 200 -and ([string]$resp.Content) -match $Pattern)
    } catch {
        return $false
    }
}

function Test-SitesAnswer {
    return (Test-PageHas -Url $PublicRecycleHealthUrl -Pattern '"service"\s*:\s*"domains-server"') -and
        (Test-PageHas -Url $PublicWebUrl -Pattern '(?:YouAndINotAI|assets/index-)')
}

$existing = Get-TunnelService
$modeLabel = if ($Apply) { 'APPLY' } else { 'DRY-RUN (prints only; pass -Apply in PowerShell opened as administrator to act)' }
Say "Mode: $modeLabel"
Say "Service: $ServiceName"
Say "cloudflared: $CloudflaredPath"
Say "Config: $ConfigPath"
Say "Log file: $LogFile"
if ($existing) {
    Say ("Service already exists: state {0}, start mode {1}, command line {2}" -f $existing.State, $existing.StartMode, $existing.PathName)
} else {
    Say 'Service does not exist yet.'
}

if ($Remove) {
    if (-not $Apply) {
        Say "Would stop and delete service '$ServiceName'. The keepalive would start its own tunnel again on its next pass."
        exit 0
    }
} elseif (-not $Apply) {
    Say 'Would check that cloudflared.exe and config.yml exist, that config.yml names its credentials file by a full path, and that "cloudflared tunnel ingress validate" passes.'
    Say "Would create service '$ServiceName', start type Automatic, command line:"
    Say "  $BinaryPath"
    Say 'Would set Windows to restart it 10, 30 and 60 seconds after a failure.'
    Say 'Would pause the keepalive''s healing for the handover, stop the tunnel process the keepalive started, start the service,'
    Say ("and wait up to {0}s for the service to run and for {1} and {2} to answer by content." -f $HandoverTimeoutSeconds, $PublicRecycleHealthUrl, $PublicWebUrl)
    Say 'Would undo the service (stop it, set it to Disabled) and lift the pause if that wait fails, so the keepalive starts its own tunnel again.'
    exit 0
}

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Say 'Please run this in PowerShell opened as administrator.'
    exit 1
}

if ($Remove) {
    if (-not $existing) {
        Say 'Nothing to remove.'
        exit 0
    }
    Stop-Service -Name $ServiceName -Force -ErrorAction SilentlyContinue
    & sc.exe delete $ServiceName | Out-Null
    Say "Service '$ServiceName' stopped and deleted. The keepalive starts its own tunnel again on its next pass (about a minute)."
    exit 0
}

# 1. Checks. Only yes or no comes out of config.yml.
if (-not (Test-Path -LiteralPath $CloudflaredPath -PathType Leaf)) { Say 'Stopped: cloudflared.exe was not found.'; exit 1 }
if (-not (Test-Path -LiteralPath $ConfigPath -PathType Leaf)) { Say 'Stopped: config.yml was not found.'; exit 1 }
$hasFullCredentialsPath = [bool](Select-String -LiteralPath $ConfigPath -Pattern '^\s*credentials-file:\s*["'']?[A-Za-z]:[\\/]' -Quiet)
if (-not $hasFullCredentialsPath) {
    Say 'Stopped: config.yml does not name its credentials file by a full path (for example C:\...\<tunnel id>.json).'
    Say 'The service runs as the system account, which would look for it in a different home folder. Nothing was changed.'
    exit 1
}
# Windows PowerShell 5.1 turns a native program's stderr into errors, and 'Stop' would end the script.
$ErrorActionPreference = 'Continue'
& $CloudflaredPath tunnel --config $ConfigPath ingress validate 2>&1 | Out-Null
$validateExit = $LASTEXITCODE
$ErrorActionPreference = 'Stop'
if ($validateExit -ne 0) {
    Say 'Stopped: "cloudflared tunnel ingress validate" did not accept the config. Nothing was changed.'
    exit 1
}
Say 'Checks passed: cloudflared.exe and config.yml exist, the credentials file is named by a full path, and the ingress rules validate.'

# 2 and 3. The service.
if ($existing) {
    if ([string]$existing.PathName -ne $BinaryPath) {
        Say "Stopped: a service named '$ServiceName' already exists with a different command line. Nothing was changed; remove it with -Remove -Apply first if it is not needed."
        exit 1
    }
    Set-Service -Name $ServiceName -StartupType Automatic
    Say "Service '$ServiceName' already has this command line; start type set to Automatic."
} else {
    New-Service -Name $ServiceName -BinaryPathName $BinaryPath -DisplayName 'Cloudflared tunnel (T5500 sites)' -Description 'Runs the T5500 sites tunnel from boot. Made by ops/t5500/install-tunnel-service.ps1.' -StartupType Automatic | Out-Null
    Say "Service '$ServiceName' created."
}
& sc.exe failure $ServiceName reset= 86400 actions= restart/10000/restart/30000/restart/60000 | Out-Null
& sc.exe failureflag $ServiceName 1 | Out-Null
Say 'Windows will restart it 10, 30 and 60 seconds after a failure.'

# 4. Handover, with the keepalive's healing paused so it does not start a second tunnel meanwhile.
$madePause = $false
if (-not (Test-Path -LiteralPath $PauseFile)) {
    "Tunnel handover to the '$ServiceName' service, $(Get-Date -Format s). Remove this file if it is still here after 15 minutes." | Set-Content -LiteralPath $PauseFile -Encoding ascii
    $madePause = $true
}
$ok = $false
try {
    $current = Get-TunnelService
    $currentPid = if ($current -and $current.ProcessId) { [int]$current.ProcessId } else { 0 }
    foreach ($p in (Get-OtherTunnelProcesses -ServicePid $currentPid)) {
        Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
        Say ("Stopped the keepalive's tunnel process {0}." -f $p.ProcessId)
    }
    Start-Service -Name $ServiceName
    $deadline = (Get-Date).AddSeconds([Math]::Max(10, $HandoverTimeoutSeconds))
    do {
        Start-Sleep -Seconds 3
        $svc = Get-TunnelService
        $running = ($svc -and $svc.State -eq 'Running')
        if ($running -and (Test-SitesAnswer)) { $ok = $true; break }
    } while ((Get-Date) -lt $deadline)
} finally {
    if (-not $ok) {
        Stop-Service -Name $ServiceName -Force -ErrorAction SilentlyContinue
        Set-Service -Name $ServiceName -StartupType Disabled -ErrorAction SilentlyContinue
        Say "The service did not bring the sites back within ${HandoverTimeoutSeconds}s, so it is stopped and Disabled."
        Say 'The keepalive starts its own tunnel again on its next pass (about a minute). The tunnel log is logs\cloudflared-t5500.log.'
    }
    if ($madePause -and (Test-Path -LiteralPath $PauseFile)) { Remove-Item -LiteralPath $PauseFile -Force }
}
if (-not $ok) { exit 1 }

$svc = Get-TunnelService
Say ("Done: service '{0}' is running (process {1}), and onlinerecycle.net/health and youandinotai.com answer through it." -f $ServiceName, $svc.ProcessId)
Say 'Restart the T5500 once so the keepalive loads the copy that knows about the service; the sites should answer within a minute or two of Windows starting.'
exit 0
