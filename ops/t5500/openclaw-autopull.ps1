<#
.SYNOPSIS
One-pass T5500 OpenClaw autopull, targeted service restarter, post-pull verifier, and pause way-back.

.DESCRIPTION
Pulls merged main work onto the T5500 without human intervention using fast-forward pull only.
Follows ops/runbook/T5500-NODE-RUNBOOK.md section 3:
- Does nothing when ops\t5500\PAUSE-AUTOPULL exists, or ops\t5500\PAUSE (a paused keepalive would
  not start again what this script stops).
- Repairs a pull that a power cut or a full disk stopped halfway, before anything else. Files it
  replaces are kept in logs\autopull\interrupted-<time>.
- Finishes restarts an earlier pass could not prove, up to three times.
- When backend\requirements.txt changes, prepares the new packages beside the live ones first
  (reinstall-backend-packages.ps1 -PrepareOnly) and lets the update in on a later pass. Until then
  logs\autopull\held.txt says why, and the keepalive shows it in status.json.
- Does nothing when origin/main is not straight ahead of HEAD.
- Does nothing when a tracked local change touches a file the pull would change.
- Maps changed paths to services:
  * domains/youandinotai.com/backend -> port 8000 (public check: api.youandinotai.com/health)
  * ops/domains-server -> port 9160 (public check: onlinerecycle.net/health commit-specific fields or build stamp; picture: onlinerecycle.net)
  * domains/onlinerecycle.net, domains/dream-online.net alone -> port 9160 is checked, never stopped:
    the domains server reads site files from disk on every request and builds the blog index and
    sitemap per request, so new pages are live without a restart. Stopping it for each new blog post
    took onlinerecycle.net down once an hour for nothing.
  * mission-os -> scheduled task "ANTIGRAVITY Mission Control" (port 3130)
  * ops/t5500/keepalive.ps1 -> recorded only, never restarted: this script never stops or starts the
    scheduled task "ANTIGRAVITY T5500 Keepalive" (runbook section 3 rule 4), because ending that task
    ends the domains server, Mission OS and the cloudflared tunnel it started. The record carries
    status SKIPPED (not a failure, never pauses the autopull) and a note that the running keepalive
    keeps the copy it loaded until the T5500 restarts or Josh restarts the task by hand.
  * A mapped scheduled task that is disabled on this node is skipped: it is not restarted or
    waited on, and it never pauses the autopull. The keepalive disables "ANTIGRAVITY Mission
    Control" once ops/fleet/fleet-map.json places Mission OS on another node and that copy's
    /health has named that node and said it is ready for LAN callers three passes in a row.
  * domains/youandinotai.com/frontend -> no restart action (keepalive rebuilds port 3200; public check + picture: youandinotai.com)
- Without -Apply: prints what it would do.
- With -Apply:
  1. Records the port owner's process id and start time before the pull.
  2. Moves to exactly the commit it examined (git merge --ff-only), so nothing merged a moment later slips in unexamined.
  3. Stops the process owning each mapped port (or restarts the mapped scheduled task). If Stop-Process is refused, records 'restart refused: access denied' and marks the service FAILED-TO-RESTART (not LIVE) without pausing for that alone. The date app API is started again at once; the keepalive brings back the rest.
  4. Waits until one shared deadline, seven minutes (420s, see the WaitTimeoutSeconds comment) after the stops, for every mapped service to answer on its 192.168.0.15 port, then 127.0.0.1 on the same port, recording which address answered and the port owner's process id and start time after. A restart counts only when the id changed and the new start time is after the pull.
  5. Checks the public address by content (youandinotai.com, api.youandinotai.com/health containing 'status', onlinerecycle.net/health containing the commit-specific field list or a build stamp).
  6. Takes one headless picture of each changed public page with ops/eyes/shoot-page.mjs into logs\autopull beside the JSON record.
  7. Writes FAILED in the JSON record and creates ops\t5500\PAUSE-AUTOPULL only when both the local check and the public check fail, without rolling back code by itself.
  8. Names the pull request numbers merged between oldCommit and newCommit in the JSON record.
#>
[CmdletBinding()]
param(
    [switch]$Apply,
    [string]$RepoPath = '',
    [string]$Remote = 'origin',
    [string]$Branch = 'main',
    [string]$NodeHost = '192.168.0.15',
    [string]$FallbackHost = '127.0.0.1',
    [int]$BackendPort = 8000,
    [int]$DomainsPort = 9160,
    [int]$FrontendPort = 3200,
    [int]$MissionControlPort = 3130,
    [string]$MissionControlTask = 'ANTIGRAVITY Mission Control',
    [string]$KeepaliveTask = 'ANTIGRAVITY T5500 Keepalive',
    [string]$PublicWebUrl = 'https://youandinotai.com',
    [string]$PublicApiHealthUrl = 'https://api.youandinotai.com/health',
    [string]$PublicRecycleUrl = 'https://onlinerecycle.net',
    [string]$PublicRecycleHealthUrl = '',
    [string[]]$DomainsHealthRequiredFields = @(),
    # 420s, not 180s: on 2026-12-10 the keepalive pass that follows a pull was busy rebuilding the
    # date app frontend (it rebuilds whenever HEAD differs from the build commit), so it reached the
    # stopped domains server on 9160 about 250 seconds after the stop, 70 seconds after a 180 second
    # wait gave up and paused the autopull. 420s covers a rebuilding pass with margin. Tests shorten it.
    [int]$WaitTimeoutSeconds = 420,
    [int]$PollIntervalMs = 2000,
    [string]$ShootPageScript = '',
    [switch]$SkipFetch,
    [switch]$SkipProcessStop,
    [switch]$SimulateStopAccessDenied,
    # Tests only: treat every mapped scheduled task as being in this state (for example Disabled).
    # The scheduled task never passes it, so real runs always read each task's own state.
    [string]$TestTaskState = ''
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Continue'
$env:GIT_TERMINAL_PROMPT = '0'

if (-not $RepoPath) {
    $RepoPath = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
} elseif (Test-Path $RepoPath) {
    $RepoPath = (Resolve-Path $RepoPath).Path
}

function Write-AutopullSkip([string]$Message) {
    try {
        $skipDir = Join-Path $RepoPath 'logs\autopull'
        if (-not (Test-Path $skipDir)) {
            New-Item -ItemType Directory -Force -Path $skipDir | Out-Null
        }
        $skipLogPath = Join-Path $skipDir 'autopull-skips.log'
        $stampUtc = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
        $cleanMsg = (($Message -replace "`r?`n", ' ').Trim())
        if (-not $cleanMsg.StartsWith('SKIP:', [System.StringComparison]::OrdinalIgnoreCase)) {
            $cleanMsg = "SKIP: $cleanMsg"
        }
        $line = "$stampUtc $cleanMsg`n"
        [IO.File]::AppendAllText($skipLogPath, $line, (New-Object Text.UTF8Encoding $false))
    } catch {}
}

$PauseFile = Join-Path $RepoPath 'ops\t5500\PAUSE-AUTOPULL'
if (Test-Path $PauseFile) {
    $skipMsg = "SKIP: ops\t5500\PAUSE-AUTOPULL exists ($PauseFile) - autopull paused."
    Write-AutopullSkip -Message $skipMsg
    Write-Output $skipMsg
    exit 0
}

if (Test-Path (Join-Path $RepoPath 'ops\t5500\PAUSE')) {
    $skipMsg = 'SKIP: ops\t5500\PAUSE exists - the keepalive is paused, so nothing would start stopped services again.'
    Write-AutopullSkip -Message $skipMsg
    Write-Output $skipMsg
    exit 0
}

$StateDir     = Join-Path $RepoPath 'logs\autopull'
$PullMarker   = Join-Path $StateDir 'pull-in-progress.state'
$PendingFile  = Join-Path $StateDir 'pending-restart.state'
$HeldFile     = Join-Path $StateDir 'held.txt'
$MaxRestartTries = 3
$RequirementsPath = 'domains/youandinotai.com/backend/requirements.txt'
. (Join-Path $PSScriptRoot 'backend-venv.ps1')

# With -Required a note that cannot be written is an error for the caller. Without it the pass goes on.
function Write-AutopullState([string]$Path, $Value, [switch]$Required) {
    try {
        New-Item -ItemType Directory -Force -Path (Split-Path $Path) -ErrorAction Stop | Out-Null
        $text = if ($Value -is [string]) { $Value } else { $Value | ConvertTo-Json -Depth 4 }
        # Written beside and moved in, so a power cut never leaves half a file.
        [IO.File]::WriteAllText("$Path.tmp", $text + "`n", (New-Object Text.UTF8Encoding $false))
        Move-Item -LiteralPath "$Path.tmp" -Destination $Path -Force -ErrorAction Stop
    } catch {
        if ($Required) { throw }
        Write-Output ("Could not write {0}: {1}" -f $Path, $_.Exception.Message)
    }
}

function Read-AutopullState([string]$Path) {
    if (-not (Test-Path -LiteralPath $Path)) { return $null }
    try { return ([IO.File]::ReadAllText($Path) | ConvertFrom-Json) } catch { return $null }
}

function Invoke-Git([string[]]$GitArgs) {
    $out = & git -C $RepoPath @GitArgs 2>&1
    $code = $LASTEXITCODE
    $text = (($out | ForEach-Object { [string]$_ }) -join "`n").Trim()
    return [pscustomobject]@{
        ExitCode = $code
        Output   = $text
    }
}

function Get-AutopullProcessStartTime([int]$ProcessId) {
    if ($ProcessId -le 0) {
        return $null
    }
    try {
        $proc = Get-Process -Id $ProcessId -ErrorAction Stop
        if ($proc -and $proc.StartTime) {
            return ([datetime]$proc.StartTime).ToUniversalTime()
        }
    } catch {
        try {
            $cim = Get-CimInstance Win32_Process -Filter "ProcessId = $ProcessId" -ErrorAction SilentlyContinue
            if ($cim -and $cim.CreationDate) {
                return ([datetime]$cim.CreationDate).ToUniversalTime()
            }
        } catch {}
    }
    return $null
}

function Get-AutopullPortOwner([int]$Port) {
    if ($Port -le 0) {
        return [pscustomobject]@{
            ProcessId    = $null
            StartTimeUtc = $null
            StartTimeIso = $null
            Pids         = @()
        }
    }
    $pids = @()
    try {
        $conns = @(Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)
        $pids = @($conns | ForEach-Object { [int]$_.OwningProcess } | Where-Object { $_ -gt 0 -and $_ -ne $PID } | Select-Object -Unique)
    } catch {}
    $primaryPid = if ($pids.Count -gt 0) { [int]$pids[0] } else { $null }
    $startUtc = if ($null -ne $primaryPid) { Get-AutopullProcessStartTime -ProcessId $primaryPid } else { $null }
    $startIso = if ($null -ne $startUtc) { $startUtc.ToString('o') } else { $null }
    return [pscustomobject]@{
        ProcessId    = $primaryPid
        StartTimeUtc = $startUtc
        StartTimeIso = $startIso
        Pids         = $pids
    }
}

function Stop-AutopullPortOwner([int]$Port) {
    $before = Get-AutopullPortOwner -Port $Port
    $stoppedPids = @()
    $refusedPids = @()
    $accessDenied = $false
    $errorNote = ''
    if ($SkipProcessStop) {
        return [pscustomobject]@{
            BeforeOwner = $before
            StoppedPids = $stoppedPids
            RefusedPids = $refusedPids
            StopRefused = $false
            AccessDenied = $false
            RestartNote = ''
        }
    }
    $simulateDenied = [bool]$SimulateStopAccessDenied -or ([Environment]::GetEnvironmentVariable('AUTOPULL_SIMULATE_STOP_ACCESS_DENIED') -eq '1')
    try {
        foreach ($procId in $before.Pids) {
            try {
                if ($simulateDenied) {
                    throw [System.ComponentModel.Win32Exception]::new(5, 'Access is denied')
                }
                Stop-Process -Id $procId -Force -ErrorAction Stop
                $stoppedPids += $procId
            } catch {
                $stillRunning = [bool](Get-Process -Id $procId -ErrorAction SilentlyContinue)
                if ($stillRunning -or $simulateDenied) {
                    $refusedPids += $procId
                    $accessDenied = $true
                    $errorNote = 'restart refused: access denied'
                } else {
                    $stoppedPids += $procId
                }
            }
        }
        if ($stoppedPids.Count -gt 0 -and -not $accessDenied) {
            $waited = 0
            while (
                $waited -lt 50 -and
                @(
                    Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
                        Where-Object { $stoppedPids -contains [int]$_.OwningProcess }
                ).Count -gt 0
            ) {
                Start-Sleep -Milliseconds 100
                $waited++
            }
        }
    } catch {}
    return [pscustomobject]@{
        BeforeOwner  = $before
        StoppedPids  = $stoppedPids
        RefusedPids  = $refusedPids
        StopRefused  = $accessDenied
        AccessDenied = $accessDenied
        RestartNote  = $errorNote
    }
}

function Resolve-AutopullDomainsHealthUrl([string]$BaseOrHealthUrl, [string]$ExplicitHealthUrl) {
    if ($ExplicitHealthUrl -and $ExplicitHealthUrl.Trim()) {
        return $ExplicitHealthUrl.Trim()
    }
    $trimmed = ([string]$BaseOrHealthUrl).Trim()
    if (-not $trimmed) {
        return ''
    }
    if ($trimmed -match '/health/?$') {
        return $trimmed
    }
    return ($trimmed.TrimEnd('/') + '/health')
}

function Get-AutopullDomainsHealthRequiredFields([string]$RepoRoot, [string[]]$ExplicitFields) {
    if ($ExplicitFields -and $ExplicitFields.Count -gt 0) {
        return @($ExplicitFields | Where-Object { $_ -and $_.Trim() } | ForEach-Object { $_.Trim() })
    }
    $defaultFields = @('service', 'sites', 'nodeLight', 'bookingNotices', 'bookingNoticesStatus', 'unnotifiedBookings')
    $serverMjs = Join-Path $RepoRoot 'ops\domains-server\server.mjs'
    if (Test-Path $serverMjs) {
        try {
            $raw = [IO.File]::ReadAllText($serverMjs)
            $fnMatch = [regex]::Match($raw, 'function\s+buildDomainsHealthPayload[\s\S]*?return\s*\{([\s\S]*?)\};')
            if ($fnMatch.Success) {
                $objBody = $fnMatch.Groups[1].Value
                $extracted = @()
                $seen = @{}
                foreach ($line in ($objBody -split "`r?`n")) {
                    $clean = ($line -replace '//.*$', '').Trim().TrimEnd(',')
                    if (-not $clean -or $clean.StartsWith('...')) { continue }
                    if ($clean -match '^([A-Za-z_][A-Za-z0-9_]*)\s*:') {
                        $k = $Matches[1]
                        if (-not $seen.ContainsKey($k)) { $seen[$k] = $true; $extracted += $k }
                    } elseif ($clean -match '^([A-Za-z_][A-Za-z0-9_]*)$') {
                        $k = $Matches[1]
                        if (-not $seen.ContainsKey($k)) { $seen[$k] = $true; $extracted += $k }
                    }
                }
                if ($extracted.Count -ge 3) {
                    return $extracted
                }
            }
        } catch {}
    }
    return $defaultFields
}

function Get-AutopullTaskState([string]$TaskName) {
    if ($TestTaskState -and $TestTaskState.Trim()) {
        return $TestTaskState.Trim()
    }
    try {
        return [string](Get-ScheduledTask -TaskName $TaskName -ErrorAction Stop).State
    } catch {
        return 'Missing'
    }
}

function Restart-AutopullTask([string]$TaskName) {
    if ((Get-AutopullTaskState -TaskName $TaskName) -eq 'Disabled') {
        return 'task-disabled'
    }
    if ($SkipProcessStop) {
        return 'skipped'
    }
    try {
        $task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
        if (-not $task) {
            return 'task-not-registered'
        }
        if ($task.State -eq 'Running') {
            Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
            Start-Sleep -Seconds 2
        }
        Start-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
        return 'restarted'
    } catch {
        return ('error: ' + $_.Exception.Message)
    }
}

function Get-AutopullProbeHeaders {
    $hdr = @{}
    $tok = [Environment]::GetEnvironmentVariable('FLEET_SHARED_TOKEN')
    if ($tok -and $tok.Trim()) {
        $clean = $tok.Trim()
        $hdr['X-Mission-OS-Token'] = $clean
        $hdr['X-Fleet-Token'] = $clean
        $hdr['Authorization'] = "Bearer $clean"
    }
    return $hdr
}

function Get-AutopullMergedPullRequests([string]$FromCommit, [string]$ToCommit) {
    $prNums = @()
    $seen = @{}
    if (-not $FromCommit -or -not $ToCommit -or $FromCommit -eq $ToCommit) {
        return $prNums
    }
    $logRes = Invoke-Git @('log', '--reverse', '--format=%s', "$FromCommit..$ToCommit")
    if ($logRes.ExitCode -ne 0 -or -not $logRes.Output) {
        return $prNums
    }
    foreach ($line in ($logRes.Output -split "`r?`n")) {
        $subj = $line.Trim()
        if (-not $subj) { continue }
        $matchesList = [regex]::Matches($subj, '(?:\(#(\d+)\)|\bMerge pull request #(\d+)\b)')
        foreach ($m in $matchesList) {
            $rawNum = if ($m.Groups[1].Success) { $m.Groups[1].Value } elseif ($m.Groups[2].Success) { $m.Groups[2].Value } else { '' }
            $parsed = 0
            if ($rawNum -and [int]::TryParse($rawNum, [ref]$parsed) -and $parsed -gt 0) {
                if (-not $seen.ContainsKey($parsed)) {
                    $seen[$parsed] = $true
                    $prNums += $parsed
                }
            }
        }
    }
    return $prNums
}

function Wait-AutopullServicePort([string]$HostIp, [string]$SecondaryHostIp, [int]$Port, [string]$HealthPath, [int]$TimeoutSeconds, [int]$IntervalMs, [int]$BeforePid = 0, [bool]$WaitForNewOwner = $false) {
    $pathPart = if ($HealthPath -and $HealthPath.StartsWith('/')) { $HealthPath } elseif ($HealthPath) { "/$HealthPath" } else { '/' }
    $candidateHosts = @()
    if ($HostIp -and $HostIp.Trim()) {
        $candidateHosts += $HostIp.Trim()
    }
    if ($SecondaryHostIp -and $SecondaryHostIp.Trim() -and ($candidateHosts -notcontains $SecondaryHostIp.Trim())) {
        $candidateHosts += $SecondaryHostIp.Trim()
    }
    $hdr = Get-AutopullProbeHeaders
    $deadline = (Get-Date).AddSeconds([Math]::Max(0, $TimeoutSeconds))
    $attempt = 0
    $reqTimeoutSec = [Math]::Max(1, [Math]::Min(5, [Math]::Ceiling([Math]::Max(1, $TimeoutSeconds))))
    $lastUrl = ''
    $lastAnswered = $null

    do {
        $attempt++
        foreach ($candidateHost in $candidateHosts) {
            $probeUrl = "http://${candidateHost}:${Port}${pathPart}"
            $lastUrl = $probeUrl
            try {
                $resp = Invoke-WebRequest -Uri $probeUrl -Headers $hdr -UseBasicParsing -TimeoutSec $reqTimeoutSec -ErrorAction Stop
                if ([int]$resp.StatusCode -ge 200 -and [int]$resp.StatusCode -lt 400) {
                    $ans = [pscustomobject]@{
                        Answered        = $true
                        AnsweredHost    = $candidateHost
                        AnsweredAddress = "${candidateHost}:${Port}"
                        Url             = $probeUrl
                        StatusCode      = [int]$resp.StatusCode
                        TriedHosts      = $candidateHosts
                        Attempts        = $attempt
                    }
                    $lastAnswered = $ans
                    if ($WaitForNewOwner -and $BeforePid -gt 0 -and (Get-Date) -lt $deadline) {
                        $curOwner = Get-AutopullPortOwner -Port $Port
                        if ($null -eq $curOwner.ProcessId -or [int]$curOwner.ProcessId -eq $BeforePid) {
                            break
                        }
                    }
                    return $ans
                }
            } catch {}
        }

        if ((Get-Date) -lt $deadline) {
            Start-Sleep -Milliseconds ([Math]::Max(50, $IntervalMs))
        }
    } while ((Get-Date) -lt $deadline)

    if ($null -ne $lastAnswered) {
        return $lastAnswered
    }

    return [pscustomobject]@{
        Answered        = $false
        AnsweredHost    = ''
        AnsweredAddress = ''
        Url             = $lastUrl
        StatusCode      = 0
        TriedHosts      = $candidateHosts
        Attempts        = $attempt
    }
}

function Test-AutopullDomainsHealthContent([string]$Url, [string[]]$RequiredFields, [string]$ExpectedCommit, [int]$TimeoutSeconds, [int]$IntervalMs) {
    $deadline = (Get-Date).AddSeconds([Math]::Max(0, [Math]::Min($TimeoutSeconds, 30)))
    $lastStatus = 0
    $reqTimeoutSec = [Math]::Max(1, [Math]::Min(10, [Math]::Ceiling([Math]::Max(1, $TimeoutSeconds))))
    $lastMissingFields = @($RequiredFields)
    $lastBuildStamp = ''
    $shortExpected = if ($ExpectedCommit -and $ExpectedCommit.Length -ge 7) { $ExpectedCommit.Substring(0, 7) } else { $ExpectedCommit }

    do {
        try {
            $resp = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec $reqTimeoutSec -ErrorAction Stop
            $lastStatus = [int]$resp.StatusCode
            $body = ([string]$resp.Content).Trim()
            if ($lastStatus -eq 200 -and $body.StartsWith('{')) {
                $parsed = $body | ConvertFrom-Json -ErrorAction Stop
                if ($null -ne $parsed) {
                    $propNames = @($parsed.PSObject.Properties | ForEach-Object { [string]$_.Name })
                    $serviceOk = (-not ($propNames -contains 'service')) -or ([string]$parsed.service -eq 'domains-server')
                    if ($serviceOk -and $propNames.Count -gt 0) {
                        $stampVal = ''
                        foreach ($stampKey in @('buildStamp', 'build_stamp', 'commit', 'gitCommit', 'git_commit', 'buildCommit', 'build_commit', 'sha')) {
                            if ($propNames -contains $stampKey) {
                                $candidate = ([string]$parsed.$stampKey).Trim()
                                if ($candidate) {
                                    $stampVal = $candidate
                                    break
                                }
                            }
                        }
                        $lastBuildStamp = $stampVal
                        $stampMismatch = $false
                        $hasValidBuildStamp = $false
                        if ($stampVal -and $ExpectedCommit) {
                            $exactOrPrefix = ($stampVal -ieq $ExpectedCommit) -or
                                ($stampVal.Length -ge 7 -and $ExpectedCommit.StartsWith($stampVal, [System.StringComparison]::OrdinalIgnoreCase)) -or
                                ($shortExpected -and $stampVal.StartsWith($shortExpected, [System.StringComparison]::OrdinalIgnoreCase))
                            if ($exactOrPrefix) {
                                $hasValidBuildStamp = $true
                            } else {
                                $stampMismatch = $true
                            }
                        }

                        $missing = @($RequiredFields | Where-Object { $propNames -notcontains $_ })
                        $lastMissingFields = $missing
                        $hasAllFields = ($RequiredFields.Count -gt 0 -and $missing.Count -eq 0)

                        if ((-not $stampMismatch) -and ($hasAllFields -or $hasValidBuildStamp)) {
                            return [pscustomobject]@{
                                Passed         = $true
                                Url            = $Url
                                StatusCode     = $lastStatus
                                RequiredFields = $RequiredFields
                                MissingFields  = $missing
                                BuildStamp     = $stampVal
                                Pattern        = ($RequiredFields -join ',')
                            }
                        }
                    }
                }
            }
        } catch {}

        if ((Get-Date) -lt $deadline) {
            Start-Sleep -Milliseconds ([Math]::Max(50, $IntervalMs))
        }
    } while ((Get-Date) -lt $deadline)

    return [pscustomobject]@{
        Passed         = $false
        Url            = $Url
        StatusCode     = $lastStatus
        RequiredFields = $RequiredFields
        MissingFields  = $lastMissingFields
        BuildStamp     = $lastBuildStamp
        Pattern        = ($RequiredFields -join ',')
    }
}

function Test-AutopullPublicContent([string]$Url, [string]$ExpectedPattern, [int]$TimeoutSeconds, [int]$IntervalMs) {
    $deadline = (Get-Date).AddSeconds([Math]::Max(0, [Math]::Min($TimeoutSeconds, 30)))
    $lastStatus = 0
    $reqTimeoutSec = [Math]::Max(1, [Math]::Min(10, [Math]::Ceiling([Math]::Max(1, $TimeoutSeconds))))

    do {
        try {
            $resp = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec $reqTimeoutSec -ErrorAction Stop
            $lastStatus = [int]$resp.StatusCode
            $body = [string]$resp.Content
            if ($lastStatus -eq 200 -and (-not $ExpectedPattern -or ($body -match $ExpectedPattern))) {
                return [pscustomobject]@{
                    Passed     = $true
                    Url        = $Url
                    StatusCode = $lastStatus
                    Pattern    = $ExpectedPattern
                }
            }
        } catch {}

        if ((Get-Date) -lt $deadline) {
            Start-Sleep -Milliseconds ([Math]::Max(50, $IntervalMs))
        }
    } while ((Get-Date) -lt $deadline)

    return [pscustomobject]@{
        Passed     = $false
        Url        = $Url
        StatusCode = $lastStatus
        Pattern    = $ExpectedPattern
    }
}

function Invoke-AutopullShootPage([string]$PageAddress, [string]$PublicUrl, [string]$OutDir, [string]$StampPrefix) {
    $scriptCandidate = $ShootPageScript
    if (-not $scriptCandidate) {
        $inRepo = Join-Path $RepoPath 'ops\eyes\shoot-page.mjs'
        if (Test-Path $inRepo) {
            $scriptCandidate = $inRepo
        } else {
            $fallbackRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
            $scriptCandidate = Join-Path $fallbackRoot 'ops\eyes\shoot-page.mjs'
        }
    }

    if (-not (Test-Path $scriptCandidate)) {
        return [pscustomobject]@{
            Taken       = $false
            PicturePath = ''
            Output      = "shoot-page.mjs not found at $scriptCandidate"
        }
    }

    $safeSlug = ($PageAddress -replace '[^A-Za-z0-9._-]', '-')
    $picName = "${StampPrefix}-${safeSlug}"
    $out = & node $scriptCandidate --url $PublicUrl --route '/' --out $OutDir --name $picName --selector 'body' 2>&1
    $exitCode = $LASTEXITCODE
    $outText = (($out | ForEach-Object { [string]$_ }) -join "`n").Trim()

    $directPng = Join-Path $OutDir "${picName}.png"
    $desktopPng = Join-Path $OutDir "${picName}-DESKTOP.png"
    $resolvedPng = if (Test-Path $directPng) { $directPng } elseif (Test-Path $desktopPng) { $desktopPng } else { '' }

    return [pscustomobject]@{
        Taken       = ($exitCode -eq 0 -and [bool]$resolvedPng)
        PicturePath = $resolvedPng
        Output      = $outText
    }
}

# Puts the files of a pull that never finished back to HEAD. The pull only began because none of
# them had local edits, but whatever is there now is still copied aside first.
function Repair-AutopullUnfinishedPull($Marker) {
    $head = (Invoke-Git @('rev-parse', 'HEAD')).Output
    if ($head -ne [string]$Marker.oldCommit) { return '' }
    $gitDir = (Invoke-Git @('rev-parse', '--absolute-git-dir')).Output
    $keep = Join-Path $StateDir ('interrupted-' + (Get-Date).ToUniversalTime().ToString('yyyyMMdd-HHmmss'))
    New-Item -ItemType Directory -Force -Path $keep | Out-Null
    foreach ($name in 'index.lock', 'HEAD.lock', "refs\heads\$Branch.lock") {
        $lock = Join-Path $gitDir $name
        if (-not (Test-Path -LiteralPath $lock)) { continue }
        if ((Get-Item -LiteralPath $lock -Force).LastWriteTimeUtc -gt (Get-Date).ToUniversalTime().AddMinutes(-10)) {
            return "$name is only minutes old, git may still be working"
        }
        Move-Item -LiteralPath $lock -Destination (Join-Path $keep ($name -replace '\\', '-')) -Force
    }
    $aside = {
        param([string]$rel, [bool]$move)
        $from = Join-Path $RepoPath $rel
        if (-not (Test-Path -LiteralPath $from -PathType Leaf)) { return '' }
        $to = Join-Path $keep $rel
        try {
            New-Item -ItemType Directory -Force -Path (Split-Path $to) -ErrorAction Stop | Out-Null
            if ($move) { Move-Item -LiteralPath $from -Destination $to -Force -ErrorAction Stop } else { Copy-Item -LiteralPath $from -Destination $to -Force -ErrorAction Stop }
            return ''
        } catch { return ("could not copy ${rel} aside: " + $_.Exception.Message) }
    }
    $added = @($Marker.added | Where-Object { $_ })
    $touched = @($Marker.changed | Where-Object { $_ })
    # Only this pull's own files, a few at a time so the command line stays short enough.
    $ours = @($added + $touched)
    for ($i = 0; $i -lt $ours.Count; $i += 50) {
        $some = @($ours[$i..([Math]::Min($i + 49, $ours.Count - 1))])
        # What is staged can differ from the file on disk, so it is kept as a patch of its own.
        $patch = Join-Path $keep "staged-$i.patch"
        $saved = Invoke-Git (@('--literal-pathspecs', 'diff', '--cached', '--binary', '--no-ext-diff', '--no-textconv', "--output=$patch", 'HEAD', '--') + $some)
        if ($saved.ExitCode -ne 0) { return ('could not keep what was staged: ' + $saved.Output) }
        if ((Test-Path -LiteralPath $patch) -and (Get-Item -LiteralPath $patch).Length -eq 0) { Remove-Item -LiteralPath $patch -Force }
        $reset = Invoke-Git (@('--literal-pathspecs', 'reset', '-q', 'HEAD', '--') + $some)
        if ($reset.ExitCode -ne 0) { return ('git reset of the index failed: ' + $reset.Output) }
    }
    foreach ($rel in $added) {
        $problem = & $aside $rel $true
        if ($problem) { return $problem }
    }
    $diff = Invoke-Git @('-c', 'core.quotepath=false', 'diff', '--name-only', 'HEAD')
    if ($diff.ExitCode -ne 0) { return ('git diff failed: ' + $diff.Output) }
    $differs = @($diff.Output -split "`r?`n" | Where-Object { $_ -and $touched -contains $_ })
    foreach ($rel in $differs) {
        $problem = & $aside $rel $false
        if ($problem) { return $problem }
        $back = Invoke-Git @('--literal-pathspecs', 'checkout', '-q', 'HEAD', '--', $rel)
        if ($back.ExitCode -ne 0) { return ("could not put back ${rel}: " + $back.Output) }
    }
    return ''
}

function Start-AutopullBackend {
    $apiStartScript = Join-Path $RepoPath 'scripts\fables-house\tab-dateapp-api.ps1'
    if (Test-Path -LiteralPath $apiStartScript) {
        Start-Process -FilePath powershell.exe -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -File "{0}"' -f $apiStartScript) -WindowStyle Hidden
    }
}

# True when the packages of an update that never got in are live beside the old code. Without an
# earlier set there is nothing to go back to, and the update itself is the way out.
function Test-AutopullPackagesAhead($Marker) {
    if (-not $Marker.packages) { return $false }
    if ((Invoke-Git @('rev-parse', 'HEAD')).Output -ne [string]$Marker.oldCommit) { return $false }
    $venv = Get-BackendVenvPaths $RepoPath
    return ((Get-BackendVenvPrepared $venv.Live) -eq [string]$Marker.packages -and (Test-Path -LiteralPath $venv.Previous))
}

if ($Apply) {
    Restore-BackendVenvLeftBehind $RepoPath
    $venv = Get-BackendVenvPaths $RepoPath
    $asideNote = 'The live backend packages are set aside and could not be put back yet.'
    if ((Test-Path -LiteralPath $venv.Previous) -and -not (Test-Path -LiteralPath $venv.Live)) {
        # New code must not come in without packages, and the marker stays for the next pass.
        Write-AutopullState $HeldFile $asideNote
        $skipMsg = 'SKIP: the live backend packages are set aside and could not be put back yet, so nothing is updated.'
        Write-AutopullSkip -Message $skipMsg
        Write-Output $skipMsg
        exit 0
    }
    if ((Test-Path -LiteralPath $HeldFile) -and [IO.File]::ReadAllText($HeldFile).Trim() -eq $asideNote) { Remove-Item -LiteralPath $HeldFile -Force -ErrorAction SilentlyContinue }
}
$unfinished = Read-AutopullState $PullMarker
if ($unfinished -and $Apply) {
    $problem = Repair-AutopullUnfinishedPull $unfinished
    if ($problem) {
        $skipMsg = "SKIP: an earlier pull did not finish and could not be repaired yet: $problem"
        Write-AutopullSkip -Message $skipMsg
        Write-Output $skipMsg
        exit 0
    }
    if (Test-AutopullPackagesAhead $unfinished) {
        $stuckNote = 'The last update stopped halfway and the earlier backend packages could not be put back yet'
        # Before the fetch: old code must not stay on new packages because GitHub is out of reach.
        $apiStop = Stop-AutopullPortOwner -Port $BackendPort
        $undoProblem = if ($apiStop.StopRefused) { 'the running API could not be stopped' } else { Undo-BackendVenvSwitch $RepoPath }
        if (-not $undoProblem) { Remove-Item -LiteralPath $PullMarker -Force }
        if (-not $apiStop.StopRefused) { Start-AutopullBackend }
        if ($undoProblem) {
            Write-AutopullState $HeldFile "${stuckNote}: $undoProblem."
            $skipMsg = "SKIP: an earlier update stopped halfway and its packages could not be put back yet: $undoProblem"
        } else {
            # The API is starting on them now, so the update itself waits for the next pass.
            $skipMsg = 'SKIP: an earlier update stopped halfway. The earlier version and its packages are back; the update goes in on the next pass.'
            # Only the note of an earlier pass that could not put them back is out of date now.
            if ((Test-Path -LiteralPath $HeldFile) -and [IO.File]::ReadAllText($HeldFile).StartsWith($stuckNote)) {
                Write-AutopullState $HeldFile 'An update stopped halfway. The earlier version and its packages are back; the update goes in on the next pass.'
            }
        }
        Write-AutopullSkip -Message $skipMsg
        Write-Output $skipMsg
        exit 0
    }
    Remove-Item -LiteralPath $PullMarker -Force
    Write-Output 'Repaired a pull that had stopped halfway.'
} elseif ($unfinished) {
    Write-Output 'Would first repair a pull that stopped halfway.'
}

if (-not $SkipFetch) {
    $fetchRes = Invoke-Git @('fetch', $Remote, $Branch, '--quiet')
    if ($fetchRes.ExitCode -ne 0) {
        $skipMsg = ("SKIP: git fetch $Remote $Branch failed: " + $fetchRes.Output)
        Write-AutopullSkip -Message $skipMsg
        Write-Output $skipMsg
        exit 0
    }
}

$RemoteRef = "$Remote/$Branch"
$headRes = Invoke-Git @('rev-parse', 'HEAD')
$remoteRes = Invoke-Git @('rev-parse', $RemoteRef)

if ($headRes.ExitCode -ne 0 -or -not $headRes.Output -or $remoteRes.ExitCode -ne 0 -or -not $remoteRes.Output) {
    $skipMsg = "SKIP: unable to resolve HEAD or $RemoteRef."
    Write-AutopullSkip -Message $skipMsg
    Write-Output $skipMsg
    exit 0
}

$OldCommit = $headRes.Output.Trim()
$NewCommit = $remoteRes.Output.Trim()

# Restarts an earlier pass could not prove. They are tried again even when nothing new came in.
$pending = Read-AutopullState $PendingFile
$PendingServices = @(); $PendingTries = 0
if ($pending) {
    $PendingServices = @($pending.services | Where-Object { $_ })
    $PendingTries = [int]$pending.tries
}
$RetryOnly = ($OldCommit -eq $NewCommit -and $PendingServices.Count -gt 0 -and $PendingTries -lt $MaxRestartTries)

if ($OldCommit -eq $NewCommit -and -not $RetryOnly) {
    if ($Apply -and $PendingServices.Count -gt 0) {
        # Out of tries. Said here too, because the last try may have been cut off before its report.
        Write-AutopullState $HeldFile ('Could not prove a restart after ' + $PendingTries + ' tries: ' + ($PendingServices -join ', ') + '.')
    }
    $skipMsg = "SKIP: $RemoteRef is already at HEAD ($OldCommit) - nothing to do."
    Write-AutopullSkip -Message $skipMsg
    Write-Output $skipMsg
    exit 0
}

if (-not $RetryOnly) {
    $ancestorRes = Invoke-Git @('merge-base', '--is-ancestor', 'HEAD', $RemoteRef)
    if ($ancestorRes.ExitCode -ne 0) {
        $skipMsg = "SKIP: $RemoteRef ($NewCommit) is not straight ahead of HEAD ($OldCommit) - refusing non-fast-forward."
        Write-AutopullSkip -Message $skipMsg
        Write-Output $skipMsg
        exit 0
    }

    $aheadRes = Invoke-Git @('rev-list', '--count', "HEAD..$RemoteRef")
    $aheadCount = 0
    if ($aheadRes.ExitCode -eq 0 -and $aheadRes.Output) {
        [void][int]::TryParse($aheadRes.Output.Trim(), [ref]$aheadCount)
    }
    if ($aheadCount -le 0) {
        $skipMsg = "SKIP: $RemoteRef ($NewCommit) is not straight ahead of HEAD ($OldCommit)."
        Write-AutopullSkip -Message $skipMsg
        Write-Output $skipMsg
        exit 0
    }
}

$diffRes = Invoke-Git @('diff', '--name-only', "$OldCommit..$NewCommit")
$ChangedFiles = @()
if ($diffRes.Output) {
    $ChangedFiles = @(
        $diffRes.Output -split "`r?`n" |
            ForEach-Object { ($_.Trim() -replace '\\', '/') } |
            Where-Object { $_ -ne '' }
    )
}

$localUnstaged = Invoke-Git @('diff', '--name-only')
$localStaged = Invoke-Git @('diff', '--cached', '--name-only')
$localHead = Invoke-Git @('diff', '--name-only', 'HEAD')

$LocalTrackedFiles = @(
    @(
        ($localUnstaged.Output -split "`r?`n"),
        ($localStaged.Output -split "`r?`n"),
        ($localHead.Output -split "`r?`n")
    ) |
        ForEach-Object { $_ } |
        ForEach-Object { ($_.Trim() -replace '\\', '/') } |
        Where-Object { $_ -ne '' } |
        Select-Object -Unique
)

$pullLookup = @{}
foreach ($f in $ChangedFiles) {
    $pullLookup[$f.ToLowerInvariant()] = $f
}

$OverlappingFiles = @()
foreach ($lf in $LocalTrackedFiles) {
    $k = $lf.ToLowerInvariant()
    if ($pullLookup.ContainsKey($k)) {
        $OverlappingFiles += $pullLookup[$k]
    }
}

if ($OverlappingFiles.Count -gt 0) {
    $skipMsg = ('SKIP: tracked local change touches file(s) the pull would change: ' + ($OverlappingFiles -join ', '))
    Write-AutopullSkip -Message $skipMsg
    Write-Output $skipMsg
    exit 0
}

$needBackend8000 = $false
$needDomains9160 = $false
$domainsContentChanged = $false
$needMissionControl = $false
$needKeepaliveRestart = $false
$KeepaliveNote = "ops/t5500/keepalive.ps1 changed. The autopull never restarts scheduled task '$KeepaliveTask' (runbook section 3 rule 4: ending it ends the services it started, including the tunnel), so the running keepalive keeps the copy it loaded until the T5500 restarts or Josh restarts the task by hand."
$frontendChanged = $false

foreach ($file in $ChangedFiles) {
    # Tests and notes never run on the live site, so they are no reason to restart it. The frontend
    # rule matches $FrontendTestFile in keepalive.ps1, which decides the rebuild.
    if ($file -match '^domains/youandinotai\.com/backend/(?:tests/|[^/]+\.md$)') { continue }
    if ($file -match '^domains/youandinotai\.com/frontend/(?:.*/)?__tests__/' -or $file -match '^domains/youandinotai\.com/frontend/.*\.test\.(?:[cm]?[jt]s|tsx)$') { continue }
    if ($file -match '^domains/youandinotai\.com/backend(?:/|$)') {
        $needBackend8000 = $true
    } elseif ($file -match '^ops/domains-server(?:/|$)') {
        $needDomains9160 = $true
    } elseif ($file -match '^domains/(?:onlinerecycle\.net|dream-online\.net)(?:/|$)') {
        # Served from disk per request: check the site, do not stop the server.
        $domainsContentChanged = $true
    } elseif ($file -match '^mission-os(?:/|$)') {
        $needMissionControl = $true
    } elseif ($file -ieq 'ops/t5500/keepalive.ps1') {
        $needKeepaliveRestart = $true
    } elseif ($file -match '^domains/youandinotai\.com/frontend(?:/|$)') {
        $frontendChanged = $true
    }
}

if ($PendingServices -contains 'date-app-api') { $needBackend8000 = $true }
if ($PendingServices -contains 'domains-server') { $needDomains9160 = $true }
if ($PendingServices -contains 'mission-os') { $needMissionControl = $true }

$MappedServices = @()
if ($needBackend8000) {
    $MappedServices += [ordered]@{
        service         = 'date-app-api'
        kind            = 'port'
        port            = 8000
        stopPort        = $BackendPort
        checkPort       = $BackendPort
        healthPath      = '/health'
        publicAddress   = 'api.youandinotai.com/health'
        publicUrl       = $PublicApiHealthUrl
        expectedContent = 'status'
        isPublicPage    = $false
        target          = '8000'
        action          = 'stop-port:8000'
    }
}
if ($needDomains9160 -or $domainsContentChanged) {
    $domainsKind = if ($needDomains9160) { 'port' } else { 'content' }
    $domainsPublicHealthTarget = Resolve-AutopullDomainsHealthUrl -BaseOrHealthUrl $PublicRecycleUrl -ExplicitHealthUrl $PublicRecycleHealthUrl
    $previewDomainsFields = @(Get-AutopullDomainsHealthRequiredFields -RepoRoot $RepoPath -ExplicitFields $DomainsHealthRequiredFields)
    $MappedServices += [ordered]@{
        service         = 'domains-server'
        kind            = $domainsKind
        port            = 9160
        stopPort        = $DomainsPort
        checkPort       = $DomainsPort
        healthPath      = '/health'
        publicAddress   = 'onlinerecycle.net/health'
        pageAddress     = 'onlinerecycle.net'
        publicUrl       = $domainsPublicHealthTarget
        publicPageUrl   = $PublicRecycleUrl
        expectedContent = ($previewDomainsFields -join ',')
        isPublicPage    = $true
        target          = '9160'
        action          = if ($needDomains9160) { 'stop-port:9160' } else { 'content-only:9160' }
    }
}
if ($needMissionControl) {
    $MappedServices += [ordered]@{
        service         = 'mission-os'
        kind            = 'task'
        task            = $MissionControlTask
        port            = 3130
        checkPort       = $MissionControlPort
        healthPath      = '/live'
        publicAddress   = ''
        publicUrl       = ''
        expectedContent = ''
        isPublicPage    = $false
        target          = $MissionControlTask
        action          = "restart-task:$MissionControlTask"
    }
}
if ($needKeepaliveRestart) {
    # Never restarted here: see the header. Recorded so the change is visible in the JSON record.
    $MappedServices += [ordered]@{
        service         = 'keepalive'
        kind            = 'record-only'
        task            = $KeepaliveTask
        port            = 0
        checkPort       = 0
        healthPath      = ''
        publicAddress   = ''
        publicUrl       = ''
        expectedContent = ''
        isPublicPage    = $false
        target          = $KeepaliveTask
        action          = "record-only:keepalive.ps1"
    }
}

if (-not $Apply) {
    $previewPrs = @(Get-AutopullMergedPullRequests -FromCommit $OldCommit -ToCommit $NewCommit)
    Write-Output "Mode: DRY-RUN (pass -Apply to pull and restart changed services)"
    Write-Output "RepoPath: $RepoPath"
    Write-Output "OldCommit: $OldCommit"
    Write-Output "NewCommit: $NewCommit"
    Write-Output ("PullRequests: " + ($previewPrs -join ', '))
    if ($RetryOnly) {
        Write-Output ('Would try these restarts again: ' + ($PendingServices -join ', '))
    } else {
        Write-Output "Would run: git merge --ff-only $NewCommit"
    }
    if ($ChangedFiles -contains $RequirementsPath) {
        Write-Output 'Would first prepare the new backend packages beside the live ones, and update on a later pass.'
    }
    foreach ($svc in $MappedServices) {
        if ($svc.kind -eq 'port') {
            Write-Output ("Would stop process owning port {0} ({1})" -f $svc.port, $svc.action)
            Write-Output ("Would wait up to {0}s for {1}:{2}{3} (then {4}:{2}{3}) to answer" -f $WaitTimeoutSeconds, $NodeHost, $svc.checkPort, $svc.healthPath, $FallbackHost)
        } elseif ($svc.kind -eq 'content') {
            Write-Output ("Would not stop port {0} ({1}): only site files changed, and the domains server reads them from disk on every request" -f $svc.port, $svc.action)
            Write-Output ("Would wait up to {0}s for {1}:{2}{3} (then {4}:{2}{3}) to answer" -f $WaitTimeoutSeconds, $NodeHost, $svc.checkPort, $svc.healthPath, $FallbackHost)
        } elseif ($svc.kind -eq 'record-only') {
            Write-Output ("Would not restart scheduled task '{0}' ({1}): {2}" -f $svc.task, $svc.action, $KeepaliveNote)
        } elseif ((Get-AutopullTaskState -TaskName ([string]$svc.task)) -eq 'Disabled') {
            Write-Output ("Would skip scheduled task '{0}' because it is disabled on this node ({1})" -f $svc.task, $svc.action)
        } else {
            Write-Output ("Would restart scheduled task '{0}' ({1})" -f $svc.task, $svc.action)
            if ($svc.checkPort -gt 0) {
                Write-Output ("Would wait up to {0}s for {1}:{2}{3} (then {4}:{2}{3}) to answer" -f $WaitTimeoutSeconds, $NodeHost, $svc.checkPort, $svc.healthPath, $FallbackHost)
            }
        }
        if ($svc.publicAddress) {
            Write-Output ("Would check public address {0} ({1}) by content" -f $svc.publicAddress, $svc.publicUrl)
        }
        if ($svc.isPublicPage) {
            Write-Output ("Would take one headless picture of {0} with ops/eyes/shoot-page.mjs into logs\autopull" -f $svc.publicAddress)
        }
    }
    if ($frontendChanged) {
        Write-Output "Frontend changed (domains/youandinotai.com/frontend): no action needed because the keepalive rebuilds the site."
        Write-Output ("Would wait up to {0}s for {1}:{2}/ (then {4}:{2}/) to answer, check public address youandinotai.com ({3}) by content, and take one headless picture with ops/eyes/shoot-page.mjs into logs\autopull" -f $WaitTimeoutSeconds, $NodeHost, $FrontendPort, $PublicWebUrl, $FallbackHost)
    }
    if ($MappedServices.Count -eq 0 -and -not $frontendChanged) {
        Write-Output "No mapped service restarts needed."
    }
    exit 0
}

function Get-AutopullFrontendBuildCommit([string]$RepoRoot) {
    $commitFile = Join-Path $RepoRoot 'domains\youandinotai.com\frontend\dist\build-commit.txt'
    if (-not (Test-Path $commitFile)) {
        return ''
    }
    try {
        return ([IO.File]::ReadAllText($commitFile)).Trim()
    } catch {
        return ''
    }
}

function Test-AutopullFrontendBuildCommitMatch([string]$ActualBuildCommit, [string]$ExpectedCommit) {
    if (-not $ActualBuildCommit -or -not $ExpectedCommit) {
        return $false
    }
    $a = $ActualBuildCommit.Trim()
    $e = $ExpectedCommit.Trim()
    if ($a -ieq $e) {
        return $true
    }
    if ($a.Length -ge 7 -and $e.StartsWith($a, [System.StringComparison]::OrdinalIgnoreCase)) {
        return $true
    }
    if ($e.Length -ge 7 -and $a.StartsWith($e, [System.StringComparison]::OrdinalIgnoreCase)) {
        return $true
    }
    return $false
}

function Wait-AutopullFrontendRebuild([string]$RepoRoot, [string]$ExpectedCommit, [string]$HostIp, [string]$SecondaryHostIp, [int]$Port, [string]$HealthPath, [int]$TimeoutSeconds, [int]$IntervalMs, $BeforePid = $null) {
    $pathPart = if ($HealthPath -and $HealthPath.StartsWith('/')) { $HealthPath } elseif ($HealthPath) { "/$HealthPath" } else { '/' }
    $candidateHosts = @()
    if ($HostIp -and $HostIp.Trim()) {
        $candidateHosts += $HostIp.Trim()
    }
    if ($SecondaryHostIp -and $SecondaryHostIp.Trim() -and ($candidateHosts -notcontains $SecondaryHostIp.Trim())) {
        $candidateHosts += $SecondaryHostIp.Trim()
    }
    $hdr = Get-AutopullProbeHeaders
    $deadline = (Get-Date).AddSeconds([Math]::Max(0, $TimeoutSeconds))
    $attempt = 0
    $reqTimeoutSec = [Math]::Max(1, [Math]::Min(5, [Math]::Ceiling([Math]::Max(1, $TimeoutSeconds))))
    $lastUrl = ''
    $lastAnswered = $null
    $lastOwner = Get-AutopullPortOwner -Port $Port
    $lastBuildCommit = Get-AutopullFrontendBuildCommit -RepoRoot $RepoRoot
    $ownerChanged = $false
    $commitMatched = $false

    do {
        $attempt++
        $lastOwner = Get-AutopullPortOwner -Port $Port
        $ownerChanged = ($null -ne $lastOwner.ProcessId) -and ([int]$lastOwner.ProcessId -gt 0) -and ($lastOwner.ProcessId -ne $BeforePid)
        $lastBuildCommit = Get-AutopullFrontendBuildCommit -RepoRoot $RepoRoot
        $commitMatched = Test-AutopullFrontendBuildCommitMatch -ActualBuildCommit $lastBuildCommit -ExpectedCommit $ExpectedCommit

        $iterAnswered = $null
        foreach ($candidateHost in $candidateHosts) {
            $probeUrl = "http://${candidateHost}:${Port}${pathPart}"
            $lastUrl = $probeUrl
            try {
                $resp = Invoke-WebRequest -Uri $probeUrl -Headers $hdr -UseBasicParsing -TimeoutSec $reqTimeoutSec -ErrorAction Stop
                if ([int]$resp.StatusCode -ge 200 -and [int]$resp.StatusCode -lt 400) {
                    $iterAnswered = [pscustomobject]@{
                        Answered        = $true
                        AnsweredHost    = $candidateHost
                        AnsweredAddress = "${candidateHost}:${Port}"
                        Url             = $probeUrl
                        StatusCode      = [int]$resp.StatusCode
                        TriedHosts      = $candidateHosts
                        Attempts        = $attempt
                    }
                    $lastAnswered = $iterAnswered
                    break
                }
            } catch {}
        }

        if ($ownerChanged -and $commitMatched -and ($null -ne $iterAnswered)) {
            return [pscustomobject]@{
                Answered           = $true
                AnsweredHost       = $iterAnswered.AnsweredHost
                AnsweredAddress    = $iterAnswered.AnsweredAddress
                Url                = $iterAnswered.Url
                StatusCode         = $iterAnswered.StatusCode
                TriedHosts         = $candidateHosts
                Attempts           = $attempt
                AfterOwner         = $lastOwner
                OwnerChanged       = $true
                BuildCommit        = $lastBuildCommit
                BuildCommitMatched = $true
                RebuildReady       = $true
            }
        }

        if ((Get-Date) -lt $deadline) {
            Start-Sleep -Milliseconds ([Math]::Max(50, $IntervalMs))
        }
    } while ((Get-Date) -lt $deadline)

    $ansHost = if ($null -ne $lastAnswered) { $lastAnswered.AnsweredHost } else { '' }
    $ansAddr = if ($null -ne $lastAnswered) { $lastAnswered.AnsweredAddress } else { '' }
    $ansUrl = if ($null -ne $lastAnswered) { $lastAnswered.Url } else { $lastUrl }
    $ansCode = if ($null -ne $lastAnswered) { $lastAnswered.StatusCode } else { 0 }

    return [pscustomobject]@{
        Answered           = ($null -ne $lastAnswered)
        AnsweredHost       = $ansHost
        AnsweredAddress    = $ansAddr
        Url                = $ansUrl
        StatusCode         = $ansCode
        TriedHosts         = $candidateHosts
        Attempts           = $attempt
        AfterOwner         = $lastOwner
        OwnerChanged       = $ownerChanged
        BuildCommit        = $lastBuildCommit
        BuildCommitMatched = $commitMatched
        RebuildReady       = ($ownerChanged -and $commitMatched)
    }
}

Write-Output "Mode: APPLY"

# New backend packages are made ready beside the live ones first. That can take longer than this
# task may run, so the update itself waits for a later pass and the running API is not touched.
$SwapVenv = $false
if (($ChangedFiles -contains $RequirementsPath) -and (Test-Path -LiteralPath (Get-BackendVenvPaths $RepoPath).LivePython)) {
    $wantedPackages = (Invoke-Git @('rev-parse', "${NewCommit}:$RequirementsPath")).Output
    $venv = Get-BackendVenvPaths $RepoPath
    if ((Get-BackendVenvPrepared $venv.Live) -eq $wantedPackages) {
        Write-Output 'The new backend packages are already in place.'
    } elseif ((Get-BackendVenvPrepared $venv.Next) -ne $wantedPackages) {
        Write-AutopullState $HeldFile 'The next update is waiting for new backend packages to be made ready.'
        $prepLog = Join-Path $StateDir 'prepare-packages.log'
        $prep = Start-Process -FilePath powershell.exe -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -File "{0}" -Apply -PrepareOnly -Commit {1} -RepoPath "{2}"' -f (Join-Path $PSScriptRoot 'reinstall-backend-packages.ps1'), $NewCommit, $RepoPath) -WindowStyle Hidden -PassThru -RedirectStandardOutput $prepLog -RedirectStandardError "$prepLog.err"
        $null = $prep.Handle
        $done = $prep.WaitForExit(720000)
        if (-not $done) { & taskkill.exe /PID $prep.Id /T /F 2>$null | Out-Null }
        if ($done -and $prep.ExitCode -eq 0) {
            $skipMsg = 'SKIP: new backend packages are ready beside the live ones; the update goes in on the next pass.'
        } else {
            $skipMsg = 'SKIP: new backend packages could not be made ready, so the update stays out and the running API is untouched. See logs\autopull\prepare-packages.log.'
            Write-AutopullState $HeldFile 'The next update is held back: its backend packages could not be made ready.'
        }
        Write-AutopullSkip -Message $skipMsg
        Write-Output $skipMsg
        exit 0
    } else {
        $SwapVenv = $true
    }
}

$PrePullOwners = @{}
foreach ($svc in $MappedServices) {
    if ($svc.kind -eq 'port' -or $svc.kind -eq 'content') {
        $PrePullOwners[[string]$svc.service] = Get-AutopullPortOwner -Port ([int]$svc.stopPort)
    }
}
if ($frontendChanged) {
    $PrePullOwners['date-app-web'] = Get-AutopullPortOwner -Port $FrontendPort
}
$PullTimeUtc = (Get-Date).ToUniversalTime()
$PullIsoTime = $PullTimeUtc.ToString('o')

# Takes back the notes of a pull that did not start.
function Undo-AutopullNotes {
    Remove-Item -LiteralPath $PullMarker -Force -ErrorAction SilentlyContinue
    if ($pending) { Write-AutopullState $PendingFile $pending } else { Remove-Item -LiteralPath $PendingFile -Force -ErrorAction SilentlyContinue }
}

if ($SwapVenv) {
    # Asked before anything is stopped: would git take this update as the files are now?
    $null = Invoke-Git @('update-index', '-q', '--refresh')
    $tryRes = Invoke-Git @('read-tree', '-m', '-u', '-n', 'HEAD', $NewCommit)
    if ($tryRes.ExitCode -ne 0) {
        Write-AutopullState $HeldFile ('The next update is held back: git would refuse it. ' + $tryRes.Output)
        $skipMsg = 'SKIP: git would refuse this update, so the packages and the running API stay as they are: ' + $tryRes.Output
        Write-AutopullSkip -Message $skipMsg
        Write-Output $skipMsg
        exit 0
    }
}

# Everything below that has to be restarted is written down first and crossed off only when proven.
# This comes before the API is stopped: without the notes a power cut could not be repaired.
$RestartNames = @($MappedServices | Where-Object { $_.kind -eq 'port' -or $_.kind -eq 'task' } | ForEach-Object { [string]$_.service })
$ThisTry = if ($RetryOnly) { $PendingTries + 1 } else { 1 }
try {
    if ($RestartNames.Count -gt 0) {
        Write-AutopullState $PendingFile ([ordered]@{ services = $RestartNames; tries = $ThisTry }) -Required
    }
    if (-not $RetryOnly) {
        $statusLines = @((Invoke-Git @('-c', 'core.quotepath=false', 'diff', '--no-renames', '--name-status', "$OldCommit..$NewCommit")).Output -split "`r?`n" | Where-Object { $_ })
        $addedFiles = @($statusLines | Where-Object { $_ -match '^A\t' } | ForEach-Object { $_.Substring(2) } | Where-Object { -not (Test-Path -LiteralPath (Join-Path $RepoPath $_)) })
        $otherFiles = @($statusLines | Where-Object { $_ -notmatch '^A\t' } | ForEach-Object { $_.Substring(2) })
        Write-AutopullState $PullMarker ([ordered]@{ oldCommit = $OldCommit; newCommit = $NewCommit; packages = $(if ($SwapVenv) { $wantedPackages } else { '' }); added = $addedFiles; changed = $otherFiles }) -Required
    }
} catch {
    $skipMsg = 'SKIP: could not write down what this update is about to do, so nothing was changed: ' + $_.Exception.Message
    Undo-AutopullNotes
    Write-AutopullSkip -Message $skipMsg
    Write-Output $skipMsg
    exit 0
}

if ($SwapVenv) {
    # The API has to be stopped to change its packages, so this comes just before the new files.
    # If the change does not work the old packages are back in place and the update stays out.
    $apiStop = Stop-AutopullPortOwner -Port $BackendPort
    $swapProblem = if ($apiStop.StopRefused) { 'the running API could not be stopped' } else { Switch-BackendVenv $RepoPath $wantedPackages }
    if ($swapProblem) {
        Undo-AutopullNotes
        if (-not $apiStop.StopRefused) { Start-AutopullBackend }
        Write-AutopullState $HeldFile "The next update is held back: $swapProblem."
        $skipMsg = "SKIP: the new backend packages could not be put in place ($swapProblem); the old ones stay."
        Write-AutopullSkip -Message $skipMsg
        Write-Output $skipMsg
        exit 0
    }
    Write-Output 'Put the new backend packages in place.'
}

if (-not $RetryOnly) {
    # Exactly the commit examined above. Anything merged since then is seen by the next pass.
    $pullRes = Invoke-Git @('merge', '--ff-only', '--quiet', $NewCommit)
    if ($pullRes.ExitCode -ne 0) {
        # The marker stays: the next pass puts back whatever this one left half done.
        $failMsg = 'git merge --ff-only failed: ' + $pullRes.Output
        Write-AutopullSkip -Message $failMsg
        Write-Output ("ERROR: " + $failMsg)
        if ($SwapVenv) {
            # The API needs the old files and their own packages back before it can start again. If
            # either cannot be put back yet the marker stays and the next pass tries again.
            $filesProblem = Repair-AutopullUnfinishedPull (Read-AutopullState $PullMarker)
            if ($filesProblem) {
                Write-Output "ERROR: the files could not be put back yet: $filesProblem"
            } else {
                Write-Output 'Put the earlier files back.'
            }
            # The keepalive may have started the API again in the meantime.
            $apiStop = Stop-AutopullPortOwner -Port $BackendPort
            $undoProblem = if ($apiStop.StopRefused) { 'the running API could not be stopped' } else { Undo-BackendVenvSwitch $RepoPath }
            if ($undoProblem) {
                Write-Output "ERROR: the earlier backend packages could not be put back: $undoProblem"
                Write-AutopullState $HeldFile "The last update failed and the earlier backend packages could not be put back: $undoProblem."
            } else {
                if (-not $filesProblem) { Remove-Item -LiteralPath $PullMarker -Force -ErrorAction SilentlyContinue }
                Write-Output 'Put the earlier backend packages back.'
                Write-AutopullState $HeldFile 'The last update failed. The earlier version and its packages are back.'
            }
            if (-not $apiStop.StopRefused) { Start-AutopullBackend }
        }
        exit 1
    }
    Remove-Item -LiteralPath $PullMarker -Force
    Remove-Item -LiteralPath $HeldFile -Force -ErrorAction SilentlyContinue
}

$afterHeadRes = Invoke-Git @('rev-parse', 'HEAD')
$AppliedCommit = if ($afterHeadRes.ExitCode -eq 0 -and $afterHeadRes.Output) { $afterHeadRes.Output.Trim() } else { $NewCommit }
$MergedPrNumbers = @(Get-AutopullMergedPullRequests -FromCommit $OldCommit -ToCommit $AppliedCommit)
$DomainsRequiredFields = @(Get-AutopullDomainsHealthRequiredFields -RepoRoot $RepoPath -ExplicitFields $DomainsHealthRequiredFields)

$LogDir = Join-Path $RepoPath 'logs\autopull'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

$NowUtc = (Get-Date).ToUniversalTime()
$IsoTime = $NowUtc.ToString('o')
$Stamp = $NowUtc.ToString('yyyyMMdd-HHmmss-fff')
$ShortSha = if ($AppliedCommit.Length -ge 8) { $AppliedCommit.Substring(0, 8) } else { $AppliedCommit }
$StampPrefix = "autopull-{0}-{1}" -f $Stamp, $ShortSha
$RecordPath = Join-Path $LogDir ("{0}.json" -f $StampPrefix)

$RecordedServices = @()
foreach ($svc in $MappedServices) {
    if ($svc.kind -eq 'port') {
        $stopRes = Stop-AutopullPortOwner -Port ([int]$svc.stopPort)
        $beforeOwner = if ($PrePullOwners.ContainsKey([string]$svc.service) -and $null -ne $PrePullOwners[[string]$svc.service].ProcessId) {
            $PrePullOwners[[string]$svc.service]
        } else {
            $stopRes.BeforeOwner
        }
        $pids = @($stopRes.StoppedPids)
        # Start the API again at once, with the same script the keepalive uses. The keepalive only
        # reaches it at the end of its next pass, after the frontend rebuild: that left the API away
        # for up to four and a half minutes per update (2026-12-29, 502 at 8:01 AM). The keepalive
        # stays the fallback if this start fails.
        $startedHere = $false
        $apiStart = Join-Path $RepoPath 'scripts\fables-house\tab-dateapp-api.ps1'
        if ($svc.service -eq 'date-app-api' -and ($pids.Count -gt 0 -or $SwapVenv) -and -not $stopRes.StopRefused -and (Test-Path -LiteralPath $apiStart)) {
            try {
                Start-Process -FilePath powershell.exe -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -File "{0}"' -f $apiStart) -WindowStyle Hidden -ErrorAction Stop
                $startedHere = $true
                Write-Output 'Started the date app API again (tab-dateapp-api.ps1)'
            } catch {
                Write-Output ("Could not start the date app API here, the keepalive will: {0}" -f $_.Exception.Message)
            }
        }
        if ($stopRes.StopRefused) {
            Write-Output ("Service {0} on port {1} (runtimePort={2}, pid={3}): {4}" -f $svc.service, $svc.port, $svc.stopPort, $beforeOwner.ProcessId, $stopRes.RestartNote)
        } else {
            Write-Output ("Stopped port {0} owner (runtimePort={1}, pids={2}, beforePid={3}, beforeStartTime={4})" -f $svc.port, $svc.stopPort, ($pids -join ','), $beforeOwner.ProcessId, $beforeOwner.StartTimeIso)
        }
        $svcExpectedContent = if ($svc.service -eq 'domains-server') { ($DomainsRequiredFields -join ',') } else { $svc.expectedContent }
        $RecordedServices += [ordered]@{
            service         = $svc.service
            kind            = 'port'
            port            = $svc.port
            checkPort       = $svc.checkPort
            healthPath      = $svc.healthPath
            publicAddress   = $svc.publicAddress
            pageAddress     = if ($svc['pageAddress']) { $svc['pageAddress'] } else { $svc.publicAddress }
            publicUrl       = $svc.publicUrl
            publicPageUrl   = if ($svc['publicPageUrl']) { $svc['publicPageUrl'] } else { $svc.publicUrl }
            expectedContent = $svcExpectedContent
            isPublicPage    = $svc.isPublicPage
            target          = $svc.target
            action          = $svc.action
            beforePid       = $beforeOwner.ProcessId
            beforeStartTime = $beforeOwner.StartTimeIso
            afterPid        = $null
            afterStartTime  = $null
            pullTime        = $PullIsoTime
            restarted       = $false
            stopRefused     = [bool]$stopRes.StopRefused
            restartNote     = [string]$stopRes.RestartNote
            restartError    = [string]$stopRes.RestartNote
            stoppedPids     = $pids
            startedHere     = $startedHere
            status          = 'PENDING'
        }
    } elseif ($svc.kind -eq 'content') {
        $beforeOwner = $PrePullOwners[[string]$svc.service]
        Write-Output ("Not stopping port {0} owner (pid={1}): only site files changed, served from disk on every request" -f $svc.port, $beforeOwner.ProcessId)
        $RecordedServices += [ordered]@{
            service         = $svc.service
            kind            = 'content'
            port            = $svc.port
            checkPort       = $svc.checkPort
            healthPath      = $svc.healthPath
            publicAddress   = $svc.publicAddress
            pageAddress     = if ($svc['pageAddress']) { $svc['pageAddress'] } else { $svc.publicAddress }
            publicUrl       = $svc.publicUrl
            publicPageUrl   = if ($svc['publicPageUrl']) { $svc['publicPageUrl'] } else { $svc.publicUrl }
            expectedContent = ($DomainsRequiredFields -join ',')
            isPublicPage    = $svc.isPublicPage
            target          = $svc.target
            action          = $svc.action
            beforePid       = $beforeOwner.ProcessId
            beforeStartTime = $beforeOwner.StartTimeIso
            pullTime        = $PullIsoTime
            restarted       = $false
            note            = 'only site files changed; the domains server reads them from disk on every request, so it was not stopped'
            status          = 'PENDING'
        }
    } elseif ($svc.kind -eq 'record-only') {
        Write-Output ("Not restarting task '{0}' (status=not-restarted): {1}" -f $svc.task, $KeepaliveNote)
        $RecordedServices += [ordered]@{
            service         = $svc.service
            kind            = 'record-only'
            task            = $svc.task
            port            = $svc.port
            checkPort       = $svc.checkPort
            healthPath      = $svc.healthPath
            publicAddress   = $svc.publicAddress
            pageAddress     = $svc.publicAddress
            publicUrl       = $svc.publicUrl
            publicPageUrl   = $svc.publicUrl
            expectedContent = $svc.expectedContent
            isPublicPage    = $svc.isPublicPage
            target          = $svc.target
            action          = $svc.action
            taskStatus      = 'not-restarted'
            status          = 'SKIPPED'
            note            = $KeepaliveNote
        }
    } else {
        $taskStatus = Restart-AutopullTask -TaskName ([string]$svc.task)
        if ($taskStatus -eq 'task-disabled') {
            Write-Output ("Skipped task '{0}' because it is disabled on this node (status={1})" -f $svc.task, $taskStatus)
        } else {
            Write-Output ("Restarted task '{0}' (status={1})" -f $svc.task, $taskStatus)
        }
        $RecordedServices += [ordered]@{
            service         = $svc.service
            kind            = 'task'
            task            = $svc.task
            port            = $svc.port
            checkPort       = $svc.checkPort
            healthPath      = $svc.healthPath
            publicAddress   = $svc.publicAddress
            pageAddress     = $svc.publicAddress
            publicUrl       = $svc.publicUrl
            publicPageUrl   = $svc.publicUrl
            expectedContent = $svc.expectedContent
            isPublicPage    = $svc.isPublicPage
            target          = $svc.target
            action          = $svc.action
            taskStatus      = $taskStatus
            status          = 'PENDING'
        }
    }
}

if ($frontendChanged) {
    $feBeforeOwner = if ($PrePullOwners.ContainsKey('date-app-web')) {
        $PrePullOwners['date-app-web']
    } else {
        Get-AutopullPortOwner -Port $FrontendPort
    }
    Write-Output "Frontend changed (domains/youandinotai.com/frontend): no action needed because the keepalive rebuilds the site."
    $RecordedServices += [ordered]@{
        service            = 'date-app-web'
        kind               = 'frontend'
        port               = 3200
        checkPort          = $FrontendPort
        healthPath         = '/'
        publicAddress      = 'youandinotai.com'
        pageAddress        = 'youandinotai.com'
        publicUrl          = $PublicWebUrl
        publicPageUrl      = $PublicWebUrl
        expectedContent    = '(?:assets/index-|YouAndINotAI|<!DOCTYPE html>)'
        isPublicPage       = $true
        target             = '3200'
        action             = 'keepalive-rebuild:3200'
        beforePid          = $feBeforeOwner.ProcessId
        beforeStartTime    = $feBeforeOwner.StartTimeIso
        afterPid           = $null
        afterStartTime     = $null
        pullTime           = $PullIsoTime
        ownerChanged       = $false
        restarted          = $false
        buildCommit        = ''
        buildCommitMatched = $false
        rebuilt            = $false
        status             = 'PENDING'
    }
}

$PublicChecks = @()
$Pictures = @()
$FailedReasons = @()
$RestartFailedReasons = @()
$WaitingForRebuildReasons = @()

# One deadline for every service, counted from here. The keepalive brings every stopped service back
# in the same pass, so waiting for each one in turn only added the waits together. 420s, plus at most
# 30s of public check and one picture per service, stays inside the task's 15-minute time limit.
$WaitDeadline = (Get-Date).AddSeconds([Math]::Max(0, $WaitTimeoutSeconds))

foreach ($rec in $RecordedServices) {
    # Recorded but never acted on (keepalive.ps1): already SKIPPED, nothing to wait for or fail on.
    if ($rec.kind -eq 'record-only') {
        continue
    }

    if ([int]$rec.checkPort -le 0) {
        $rec.status = 'LIVE'
        continue
    }

    if ($rec.kind -eq 'task' -and $rec.taskStatus -eq 'task-not-registered') {
        $rec.status = 'LIVE'
        continue
    }

    # A disabled task is off on purpose on this node (for Mission OS: the fleet map places it on
    # another node). Nothing was restarted, so there is nothing to wait for or fail on here.
    if ($rec.kind -eq 'task' -and $rec.taskStatus -eq 'task-disabled') {
        $rec.status = 'SKIPPED'
        $rec['note'] = "scheduled task '$($rec.task)' is disabled on this node, so it was not restarted or checked here"
        continue
    }

    $isPortKind = ($rec.kind -eq 'port')
    $isFrontendKind = ($rec.kind -eq 'frontend')
    $stopWasRefused = ($isPortKind -and [bool]$rec.stopRefused)
    $waitForNewOwner = ($isPortKind -and (-not $SkipProcessStop) -and (-not $stopWasRefused) -and ($null -ne $rec.beforePid) -and ([int]$rec.beforePid -gt 0))
    $remainingWaitSec = [int][Math]::Ceiling(($WaitDeadline - (Get-Date)).TotalSeconds)
    $effectiveWaitSec = if ($stopWasRefused) { [Math]::Min($WaitTimeoutSeconds, 3) } else { [Math]::Max([Math]::Min($WaitTimeoutSeconds, 5), $remainingWaitSec) }
    $rec['waitLimitSeconds'] = $effectiveWaitSec
    $beforePidInt = if ($isPortKind -and $null -ne $rec.beforePid) { [int]$rec.beforePid } else { 0 }
    $frontendRebuildReady = $true

    if ($isFrontendKind) {
        $portCheck = Wait-AutopullFrontendRebuild -RepoRoot $RepoPath -ExpectedCommit $AppliedCommit -HostIp $NodeHost -SecondaryHostIp $FallbackHost -Port ([int]$rec.checkPort) -HealthPath ([string]$rec.healthPath) -TimeoutSeconds $effectiveWaitSec -IntervalMs $PollIntervalMs -BeforePid $rec.beforePid
        $frontendRebuildReady = [bool]$portCheck.RebuildReady
        $rec['afterPid'] = $portCheck.AfterOwner.ProcessId
        $rec['afterStartTime'] = $portCheck.AfterOwner.StartTimeIso
        $rec['ownerChanged'] = [bool]$portCheck.OwnerChanged
        $rec['restarted'] = [bool]$portCheck.OwnerChanged
        $rec['buildCommit'] = [string]$portCheck.BuildCommit
        $rec['buildCommitMatched'] = [bool]$portCheck.BuildCommitMatched
        $rec['rebuilt'] = $frontendRebuildReady
    } else {
        $portCheck = Wait-AutopullServicePort -HostIp $NodeHost -SecondaryHostIp $FallbackHost -Port ([int]$rec.checkPort) -HealthPath ([string]$rec.healthPath) -TimeoutSeconds $effectiveWaitSec -IntervalMs $PollIntervalMs -BeforePid $beforePidInt -WaitForNewOwner $waitForNewOwner
    }
    $localPassed = [bool]$portCheck.Answered
    $rec['portHost'] = [string]$portCheck.AnsweredHost
    $rec['answeredHost'] = [string]$portCheck.AnsweredHost
    $rec['answeredAddress'] = [string]$portCheck.AnsweredAddress
    $rec['localAnsweredOn'] = [string]$portCheck.AnsweredAddress
    $rec['triedHosts'] = @($portCheck.TriedHosts)
    $rec['portAnswered'] = $localPassed
    $rec['localCheckPassed'] = $localPassed
    $rec['portProbeUrl'] = [string]$portCheck.Url

    if ($isPortKind) {
        $afterOwner = Get-AutopullPortOwner -Port ([int]$rec.checkPort)
        $rec['afterPid'] = $afterOwner.ProcessId
        $rec['afterStartTime'] = $afterOwner.StartTimeIso
        $pidChanged = ($null -ne $afterOwner.ProcessId) -and ([int]$afterOwner.ProcessId -gt 0) -and ($afterOwner.ProcessId -ne $rec.beforePid)
        $startedAfterPull = ($null -ne $afterOwner.StartTimeUtc) -and ($afterOwner.StartTimeUtc -gt $PullTimeUtc)
        $restartProved = (-not $stopWasRefused) -and $pidChanged -and $startedAfterPull
        $rec['restarted'] = [bool]$restartProved
        if ((-not $restartProved) -and (-not $rec.restartNote) -and (-not $SkipProcessStop)) {
            $rec['restartNote'] = "restart not proven (beforePid=$($rec.beforePid), afterPid=$($afterOwner.ProcessId), afterStartTime=$($afterOwner.StartTimeIso), pullTime=$PullIsoTime)"
            $rec['restartError'] = $rec['restartNote']
        }
    }

    if ($localPassed) {
        Write-Output ("Verified {0} answered on {1}" -f $rec.service, $portCheck.AnsweredAddress)
    } else {
        Write-Output ("Local check did not answer for {0} on {1} port {2} within {3}s" -f $rec.service, ($portCheck.TriedHosts -join ' or '), $rec.checkPort, $effectiveWaitSec)
    }

    $hasPublicCheck = [bool]$rec.publicUrl
    $publicPassed = $false

    if ($hasPublicCheck) {
        $pubTimeoutSec = if ($isFrontendKind -and (-not $frontendRebuildReady)) { [Math]::Min($effectiveWaitSec, 5) } else { $effectiveWaitSec }
        if ($rec.service -eq 'domains-server') {
            $pubCheck = Test-AutopullDomainsHealthContent -Url ([string]$rec.publicUrl) -RequiredFields $DomainsRequiredFields -ExpectedCommit $AppliedCommit -TimeoutSeconds $pubTimeoutSec -IntervalMs $PollIntervalMs
            $rec['requiredHealthFields'] = @($pubCheck.RequiredFields)
            $rec['missingHealthFields'] = @($pubCheck.MissingFields)
            $rec['healthBuildStamp'] = [string]$pubCheck.BuildStamp
        } else {
            $pubCheck = Test-AutopullPublicContent -Url ([string]$rec.publicUrl) -ExpectedPattern ([string]$rec.expectedContent) -TimeoutSeconds $pubTimeoutSec -IntervalMs $PollIntervalMs
        }
        $publicPassed = [bool]$pubCheck.Passed
        $rec['publicCheckPassed'] = ($publicPassed -and ((-not $isFrontendKind) -or $frontendRebuildReady))
        $picPath = ''

        if ($publicPassed -and $rec.isPublicPage -and ((-not $isFrontendKind) -or $frontendRebuildReady)) {
            $shootAddr = if ($rec['pageAddress']) { [string]$rec['pageAddress'] } else { [string]$rec.publicAddress }
            $shootUrl = if ($rec['publicPageUrl']) { [string]$rec['publicPageUrl'] } else { [string]$rec.publicUrl }
            $shotRes = Invoke-AutopullShootPage -PageAddress $shootAddr -PublicUrl $shootUrl -OutDir $LogDir -StampPrefix $StampPrefix
            if ($shotRes.PicturePath) {
                $picPath = $shotRes.PicturePath
                $Pictures += $picPath
                $rec['picture'] = $picPath
                Write-Output ("Captured headless picture for {0}: {1}" -f $shootAddr, $picPath)
            }
        }

        $pubStatus = if ($isFrontendKind -and (-not $frontendRebuildReady)) {
            'WAITING-FOR-REBUILD'
        } elseif ($publicPassed) {
            'LIVE'
        } else {
            'FAILED'
        }

        $PublicChecks += [ordered]@{
            address         = $rec.publicAddress
            url             = $rec.publicUrl
            expectedContent = $rec.expectedContent
            passed          = ($publicPassed -and ((-not $isFrontendKind) -or $frontendRebuildReady))
            status          = $pubStatus
            picture         = $picPath
        }

        if ($isFrontendKind -and (-not $frontendRebuildReady)) {
            Write-Output ("Public content check deferred to WAITING-FOR-REBUILD for {0} ({1})" -f $rec.publicAddress, $rec.publicUrl)
        } elseif ($publicPassed) {
            Write-Output ("Verified public content for {0} ({1})" -f $rec.publicAddress, $rec.publicUrl)
        } else {
            Write-Output ("Public content check did not pass for {0} ({1})" -f $rec.publicAddress, $rec.publicUrl)
        }
    }

    if ($stopWasRefused) {
        $rec.status = 'FAILED-TO-RESTART'
        $RestartFailedReasons += "Service $($rec.service): restart refused: access denied (pid=$($rec.beforePid))"
        Write-Output ("FAILED-TO-RESTART: Service {0} - restart refused: access denied" -f $rec.service)
        continue
    }

    if ($isFrontendKind -and (-not $frontendRebuildReady)) {
        $rec.status = 'WAITING-FOR-REBUILD'
        $WaitingForRebuildReasons += "Service $($rec.service) waiting for rebuild on port $($rec.checkPort) (beforePid=$($rec.beforePid), afterPid=$($rec.afterPid), buildCommit=$($rec.buildCommit), expectedCommit=$AppliedCommit)"
        Write-Output ("WAITING-FOR-REBUILD: Service {0} waiting for port {1} owner change and dist/build-commit.txt ({2}) to match {3}" -f $rec.service, $rec.checkPort, $rec.buildCommit, $AppliedCommit)
        continue
    }

    $serviceFailed = if ($hasPublicCheck) { (-not $localPassed) -and (-not $publicPassed) } else { (-not $localPassed) }
    if ($serviceFailed) {
        $rec.status = 'FAILED'
        $reason = if ($hasPublicCheck) {
            "Service $($rec.service) failed both local check ($($portCheck.TriedHosts -join ' and ') port $($rec.checkPort)) and public content check ($($rec.publicUrl))"
        } else {
            "Service $($rec.service) did not answer on $($portCheck.TriedHosts -join ' or ') port $($rec.checkPort) within ${WaitTimeoutSeconds}s"
        }
        $FailedReasons += $reason
        Write-Output "FAILED: $reason"
        continue
    }

    if ($isPortKind -and (-not $SkipProcessStop) -and (-not [bool]$rec.restarted)) {
        $rec.status = 'FAILED-TO-RESTART'
        $RestartFailedReasons += "Service $($rec.service) did not prove restart (beforePid=$($rec.beforePid), afterPid=$($rec.afterPid), afterStartTime=$($rec.afterStartTime), pullTime=$PullIsoTime)"
        Write-Output ("FAILED-TO-RESTART: Service {0} did not change process id or start after pull" -f $rec.service)
        continue
    }

    $rec.status = 'LIVE'
}

$OverallStatus = if ($FailedReasons.Count -gt 0) { 'FAILED' } elseif ($RestartFailedReasons.Count -gt 0) { 'FAILED-TO-RESTART' } elseif ($WaitingForRebuildReasons.Count -gt 0) { 'WAITING-FOR-REBUILD' } else { 'LIVE' }
$PausedAutopull = $false

if ($OverallStatus -eq 'FAILED') {
    $pauseLines = @(
        "status: FAILED",
        "time: $IsoTime",
        "oldCommit: $OldCommit",
        "newCommit: $AppliedCommit",
        ("pullRequests: " + ($MergedPrNumbers -join ', ')),
        ("reasons: " + ($FailedReasons -join '; '))
    )
    $pauseText = ($pauseLines -join "`n") + "`n"
    $pauseDir = [IO.Path]::GetDirectoryName($PauseFile)
    if ($pauseDir -and -not (Test-Path $pauseDir)) {
        New-Item -ItemType Directory -Force -Path $pauseDir | Out-Null
    }
    [IO.File]::WriteAllText($PauseFile, $pauseText, (New-Object Text.UTF8Encoding $false))
    $PausedAutopull = $true
    Write-Output "FAILED: Created ops\t5500\PAUSE-AUTOPULL ($PauseFile) so the next pass does not make it worse."
}

# Cross off what is proven. A failed update pauses the autopull and is a person's to look at.
$stillPending = @($RecordedServices | Where-Object { $RestartNames -contains [string]$_.service -and $_.status -eq 'FAILED-TO-RESTART' } | ForEach-Object { [string]$_.service })
if ($OverallStatus -eq 'FAILED' -or $stillPending.Count -eq 0) {
    Remove-Item -LiteralPath $PendingFile -Force -ErrorAction SilentlyContinue
    if ($RetryOnly) { Remove-Item -LiteralPath $HeldFile -Force -ErrorAction SilentlyContinue }
} else {
    Write-AutopullState $PendingFile ([ordered]@{ services = $stillPending; tries = $ThisTry })
    if ($ThisTry -ge $MaxRestartTries) {
        Write-AutopullState $HeldFile ('Still running the old version after ' + $ThisTry + ' tries: ' + ($stillPending -join ', ') + '.')
    }
}

$RecordObj = [ordered]@{
    time               = $IsoTime
    status             = $OverallStatus
    result             = $OverallStatus
    live               = ($OverallStatus -eq 'LIVE')
    oldCommit          = $OldCommit
    newCommit          = $AppliedCommit
    pullRequests       = @($MergedPrNumbers)
    mergedPullRequests = @($MergedPrNumbers)
    prNumbers          = @($MergedPrNumbers)
    pull_requests      = @($MergedPrNumbers)
    changedServices    = @($RecordedServices)
    publicChecks       = @($PublicChecks)
    pictures           = @($Pictures)
    pausedAutopull     = $PausedAutopull
    failedReasons      = @($FailedReasons)
    old_commit         = $OldCommit
    new_commit         = $AppliedCommit
    changed_services   = @($RecordedServices)
    changedFiles       = @($ChangedFiles)
}

$JsonText = ($RecordObj | ConvertTo-Json -Depth 7) + "`n"
[IO.File]::WriteAllText($RecordPath, $JsonText, (New-Object Text.UTF8Encoding $false))

Write-Output "Pulled $OldCommit -> $AppliedCommit ($OverallStatus)"
Write-Output "Record: $RecordPath"
if ($OverallStatus -eq 'FAILED') {
    exit 1
}
exit 0
