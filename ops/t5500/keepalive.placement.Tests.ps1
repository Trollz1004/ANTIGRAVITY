# Pester 3.4 tests for the Mission Control placement cut-over in keepalive.ps1.
# Run:  powershell -NoProfile -Command "Invoke-Pester -Script ops\t5500\keepalive.placement.Tests.ps1"
# Every side effect (scheduled tasks, processes, ports, network) is injected; nothing real is touched.
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$tmpRepo = Join-Path ([System.IO.Path]::GetTempPath()) ('keepalive-placement-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path (Join-Path $tmpRepo 'ops\t5500') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $tmpRepo 'logs') | Out-Null

. (Join-Path $here 'keepalive.ps1') -FunctionsOnly -RepoPath $tmpRepo

# An error that carries an HTTP answer, the way Invoke-WebRequest throws on a 4xx or 5xx under
# Windows PowerShell 5.1 (WebException.Response.StatusCode).
if (-not ('KeepaliveTestHttpException' -as [type])) {
    Add-Type -TypeDefinition @'
public class KeepaliveTestHttpResponse {
    public int StatusCode;
    public KeepaliveTestHttpResponse(int code) { StatusCode = code; }
}
public class KeepaliveTestHttpException : System.Exception {
    public KeepaliveTestHttpResponse Response;
    public KeepaliveTestHttpException(int code) : base("The remote server returned an error: (" + code + ").") {
        Response = new KeepaliveTestHttpResponse(code);
    }
}
'@
}

function New-PlacementPlan([hashtable]$p) {
    $defaults = @{
        MapReadable          = $true
        PlacedNode           = 'studio-4070ti'
        LocalNode            = 't5500'
        RemoteUrl            = 'http://192.168.0.74:3130'
        RemoteAnswers        = $false
        RemoteFailStreak     = 0
        RemoteOkStreak       = 0
        TaskState            = 'Ready'
        PortListening        = $false
        PortOwnerIsMissionOs = $false
        FallbackAfterPasses  = 3
        HandoverAfterPasses  = 3
    }
    foreach ($k in $p.Keys) { $defaults[$k] = $p[$k] }
    return (Resolve-MissionControlPlacement @defaults)
}

function New-RecordingOps([object]$PortOwner) {
    $calls = New-Object System.Collections.Generic.List[string]
    $owner = $PortOwner
    $ops = @{
        DisableTask  = { param($n) $calls.Add('DisableTask:' + $n) }.GetNewClosure()
        EnableTask   = { param($n) $calls.Add('EnableTask:' + $n) }.GetNewClosure()
        StopTask     = { param($n) $calls.Add('StopTask:' + $n) }.GetNewClosure()
        StartTask    = { param($n) $calls.Add('StartTask:' + $n) }.GetNewClosure()
        GetPortOwner = { param($p) $calls.Add('GetPortOwner:' + $p); $owner }.GetNewClosure()
        StopProcess  = { param($procId) $calls.Add('StopProcess:' + $procId) }.GetNewClosure()
    }
    return @{ Ops = $ops; Calls = $calls }
}

function Get-TestLogLines {
    if (Test-Path -LiteralPath $LogFile) { return @(Get-Content -LiteralPath $LogFile) }
    return @()
}

function Reset-PlacementState {
    $script:McPlacement = $null
    $script:McRemoteFailStreak = 0
    $script:McRemoteOkStreak = 0
    $script:LogOnceState = @{}
    Remove-Item -LiteralPath $LogFile -Force -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath (Join-Path $tmpRepo 'ops\t5500\PAUSE') -Force -ErrorAction SilentlyContinue
}

$missionOsNode = [pscustomobject]@{ ProcessId = 4242; Name = 'node.exe'; CommandLine = '"C:\Program Files\nodejs\node.exe" mission-os\server.mjs' }
$squatter = [pscustomobject]@{ ProcessId = 5151; Name = 'python.exe'; CommandLine = 'python -m http.server 3130' }

# The real /health answer the STUDIO-4070TI copy gave on 2026-12-08. It runs code from before this
# change: it says mission-os but names no fleet node and no lanReady, and it answers 403 to every page
# asked for with its own LAN address. The cut-over must never accept it.
$studioTonightBody = '{"ok":true,"status":"ok","service":"mission-os","identity":"mission-agent-os","port":3130,"missingEnvCount":1,"driftedCount":0,"agentDrift":{"present":false,"driftedCount":0},"nodeLight":"amber"}'
# What merged code answers on STUDIO-4070TI once it has the fleet token and listens on 0.0.0.0.
$studioReadyBody = '{"ok":true,"status":"ok","service":"mission-os","identity":"mission-agent-os","port":3130,"missingEnvCount":0,"driftedCount":0,"nodeLight":"green","fleetNode":"studio-4070ti","lanReady":true}'
# Merged code on STUDIO-4070TI without the token: it binds 127.0.0.1 and refuses LAN callers.
$studioNotLanBody = '{"ok":true,"status":"ok","service":"mission-os","identity":"mission-agent-os","port":3130,"fleetNode":"studio-4070ti","lanReady":false}'
# The T5500's own copy, as a fleet map that pointed back at the T5500 would reach it.
$t5500Body = '{"ok":true,"status":"ok","service":"mission-os","identity":"mission-agent-os","port":3130,"fleetNode":"t5500","lanReady":true}'

function New-TestFleetMap([string]$Node, [string]$HostIp) {
    $mapPath = Join-Path $tmpRepo ('fleet-map-' + [guid]::NewGuid().ToString('N') + '.json')
    $map = @{
        nodes    = @{ t5500 = @{ id = 't5500'; ip = '192.168.0.15' }; 'studio-4070ti' = @{ id = 'studio-4070ti'; ip = '192.168.0.74' } }
        services = @(@{ id = 'mission-os'; node = $Node; host = $HostIp; port = 3130; protocol = 'http'; scope = 'lan-guarded'; bind = '0.0.0.0' })
    }
    ($map | ConvertTo-Json -Depth 5) | Set-Content -LiteralPath $mapPath -Encoding UTF8
    return $mapPath
}

# Read-only fact sources for Get-MissionControlFacts: a canned /health answer, a task state and a port owner.
function New-FactReads([string]$Body, [string]$TaskState, [object]$PortOwner) {
    $asked = New-Object System.Collections.Generic.List[string]
    $answer = $Body
    $state = $TaskState
    $owner = $PortOwner
    $reads = @{
        Fetch        = { param($u) $asked.Add($u); [pscustomobject]@{ StatusCode = 200; Content = $answer } }.GetNewClosure()
        GetTaskState = { param($n) $state }.GetNewClosure()
        GetPortOwner = { param($p) $owner }.GetNewClosure()
    }
    return @{ Reads = $reads; Asked = $asked }
}

try {
    Describe 'Resolve-MissionControlPlacement: the fleet map places Mission OS on the T5500' {
        It 'keeps Mission OS local and heals it as today' {
            $plan = New-PlacementPlan @{ PlacedNode = 't5500'; TaskState = 'Running' }
            $plan.Mode | Should Be 'local'
            $plan.HealLocally | Should Be $true
            $plan.ProbeRemote | Should Be $false
            (@($plan.Actions) -join ',') | Should Be ''
        }
        It 're-enables and starts the local task when mission-os moves back to the T5500' {
            $plan = New-PlacementPlan @{ PlacedNode = 't5500'; TaskState = 'Disabled' }
            $plan.Mode | Should Be 'local'
            (@($plan.Actions) -join ',') | Should Be 'enable-task,start-task'
            $plan.Line | Should Match 're-enabling and starting'
        }
        It 'treats a map entry with no node as local' {
            (New-PlacementPlan @{ PlacedNode = '' }).Mode | Should Be 'local'
        }
    }

    Describe 'Resolve-MissionControlPlacement: placed on another node and that copy answers' {
        It 'disables, stops and kills the T5500 copy only when the port owner is node mission-os' {
            $plan = New-PlacementPlan @{ RemoteAnswers = $true; RemoteOkStreak = 3; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            $plan.Mode | Should Be 'remote'
            $plan.HealLocally | Should Be $false
            $plan.ProbeRemote | Should Be $true
            (@($plan.Actions) -join ',') | Should Be 'disable-task,stop-task,stop-port-owner'
            $plan.Line | Should Match 'answers on studio-4070ti at http://192\.168\.0\.74:3130'
        }
        It 'never kills a port owner that is not node running mission-os\server.mjs' {
            $plan = New-PlacementPlan @{ RemoteAnswers = $true; RemoteOkStreak = 3; TaskState = 'Ready'; PortListening = $true; PortOwnerIsMissionOs = $false }
            (@($plan.Actions) -join ',') | Should Be 'disable-task,leave-port-owner'
        }
        It 'disables a task that is not running without trying to stop it' {
            (@((New-PlacementPlan @{ RemoteAnswers = $true; RemoteOkStreak = 3; TaskState = 'Ready' }).Actions) -join ',') | Should Be 'disable-task'
        }
        It 'treats an Unknown task state as enabled' {
            (@((New-PlacementPlan @{ RemoteAnswers = $true; RemoteOkStreak = 3; TaskState = 'Unknown' }).Actions) -join ',') | Should Be 'disable-task'
        }
        It 'is idempotent once cut over: nothing left to do' {
            $plan = New-PlacementPlan @{ RemoteAnswers = $true; TaskState = 'Disabled'; PortListening = $false }
            $plan.Mode | Should Be 'remote'
            (@($plan.Actions) -join ',') | Should Be ''
        }
        It 'stops a stray Mission OS copy that something else started after the cut-over' {
            (@((New-PlacementPlan @{ RemoteAnswers = $true; TaskState = 'Disabled'; PortListening = $true; PortOwnerIsMissionOs = $true }).Actions) -join ',') | Should Be 'stop-port-owner'
        }
        It 'handles a missing task' {
            (@((New-PlacementPlan @{ RemoteAnswers = $true; RemoteOkStreak = 3; TaskState = 'Missing'; PortListening = $true; PortOwnerIsMissionOs = $true }).Actions) -join ',') | Should Be 'stop-port-owner'
        }
    }

    Describe 'Resolve-MissionControlPlacement: a ready copy must answer three passes in a row before the hand-over' {
        It 'keeps the T5500 copy running and healed while the placed copy has answered fewer than three passes in a row' {
            foreach ($streak in 0, 1, 2) {
                $plan = New-PlacementPlan @{ RemoteAnswers = $true; RemoteOkStreak = $streak; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
                $plan.Mode | Should Be 'handover-wait'
                $plan.HealLocally | Should Be $true
                (@($plan.Actions) -join ',') | Should Be ''
                $plan.Line | Should Match 'ready for LAN callers; the T5500 keeps its own copy running until that holds for 3 passes in a row'
            }
        }
        It 'hands over on the third good pass in a row' {
            (New-PlacementPlan @{ RemoteAnswers = $true; RemoteOkStreak = 3; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }).Mode | Should Be 'remote'
            (New-PlacementPlan @{ RemoteAnswers = $true; RemoteOkStreak = 7; TaskState = 'Ready' }).Mode | Should Be 'remote'
        }
        It 'needs no new count while the T5500 copy is already stopped' {
            (New-PlacementPlan @{ RemoteAnswers = $true; RemoteOkStreak = 1; TaskState = 'Disabled' }).Mode | Should Be 'remote'
            (New-PlacementPlan @{ RemoteAnswers = $true; RemoteOkStreak = 1; TaskState = 'Missing'; PortListening = $false }).Mode | Should Be 'remote'
        }
        It 'waits for the count when a copy still listens on the T5500, even with the task missing' {
            (New-PlacementPlan @{ RemoteAnswers = $true; RemoteOkStreak = 2; TaskState = 'Missing'; PortListening = $true; PortOwnerIsMissionOs = $true }).Mode | Should Be 'handover-wait'
        }
    }

    Describe 'Resolve-MissionControlPlacement: placed on another node and that copy does not answer' {
        It 'keeps the T5500 copy running and healed before any cut-over' {
            $plan = New-PlacementPlan @{ RemoteAnswers = $false; RemoteFailStreak = 1; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            $plan.Mode | Should Be 'fallback-local'
            $plan.HealLocally | Should Be $true
            (@($plan.Actions) -join ',') | Should Be ''
            $plan.Line | Should Match 'so the T5500 keeps its own copy running and healed'
        }
        It 'says in the log line why the remote copy was not accepted' {
            $plan = New-PlacementPlan @{ RemoteAnswers = $false; RemoteReason = 'did not answer'; RemoteFailStreak = 1; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            $plan.Line | Should Match 'http://192\.168\.0\.74:3130/health did not answer, so the T5500 keeps its own copy running and healed'
            $grace = New-PlacementPlan @{ RemoteAnswers = $false; RemoteReason = 'did not answer'; RemoteFailStreak = 1; TaskState = 'Disabled' }
            $grace.Mode | Should Be 'remote-grace'
            $grace.Line | Should Match 'http://192\.168\.0\.74:3130/health did not answer'
        }
        It 'falls back at once when the task is missing but a local copy still listens' {
            (New-PlacementPlan @{ RemoteAnswers = $false; RemoteFailStreak = 1; TaskState = 'Missing'; PortListening = $true }).Mode | Should Be 'fallback-local'
        }
        It 'waits before bringing back a T5500 copy that was already cut over' {
            $plan = New-PlacementPlan @{ RemoteAnswers = $false; RemoteFailStreak = 2; TaskState = 'Disabled' }
            $plan.Mode | Should Be 'remote-grace'
            $plan.HealLocally | Should Be $false
            $plan.ProbeRemote | Should Be $true
            (@($plan.Actions) -join ',') | Should Be ''
        }
        It 'treats a missing task with a free port as cut over' {
            (New-PlacementPlan @{ RemoteAnswers = $false; RemoteFailStreak = 1; TaskState = 'Missing'; PortListening = $false }).Mode | Should Be 'remote-grace'
        }
        It 'brings the T5500 copy back after the remote copy fails three passes in a row' {
            $plan = New-PlacementPlan @{ RemoteAnswers = $false; RemoteFailStreak = 3; TaskState = 'Disabled' }
            $plan.Mode | Should Be 'fallback-local'
            $plan.HealLocally | Should Be $true
            (@($plan.Actions) -join ',') | Should Be 'enable-task,start-task'
        }
    }

    Describe 'Resolve-MissionControlPlacement: the fleet map cannot be read' {
        It 'changes nothing and keeps healing an enabled local copy' {
            $plan = New-PlacementPlan @{ MapReadable = $false; PlacedNode = ''; TaskState = 'Ready' }
            $plan.Mode | Should Be 'hold'
            $plan.HealLocally | Should Be $true
            (@($plan.Actions) -join ',') | Should Be ''
        }
        It 'does not restart a cut-over copy on a bad read' {
            $plan = New-PlacementPlan @{ MapReadable = $false; PlacedNode = ''; TaskState = 'Disabled' }
            $plan.Mode | Should Be 'hold'
            $plan.HealLocally | Should Be $false
            (@($plan.Actions) -join ',') | Should Be ''
        }
    }

    Describe 'Test-IsMissionOsProcess' {
        It 'accepts node running mission-os\server.mjs by relative or absolute path' {
            Test-IsMissionOsProcess $missionOsNode | Should Be $true
            Test-IsMissionOsProcess ([pscustomobject]@{ Name = 'node.exe'; CommandLine = '"C:\Program Files\nodejs\node.exe" "C:\ANTIGRAVITY\mission-os\server.mjs"' }) | Should Be $true
            Test-IsMissionOsProcess ([pscustomobject]@{ Name = 'node'; CommandLine = 'node C:/ANTIGRAVITY/mission-os/server.mjs' }) | Should Be $true
        }
        It 'refuses anything else' {
            Test-IsMissionOsProcess $squatter | Should Be $false
            Test-IsMissionOsProcess ([pscustomobject]@{ Name = 'node.exe'; CommandLine = 'node mission-control\server.mjs' }) | Should Be $false
            Test-IsMissionOsProcess ([pscustomobject]@{ Name = 'node.exe'; CommandLine = 'node not-mission-os\server.mjs' }) | Should Be $false
            Test-IsMissionOsProcess ([pscustomobject]@{ Name = 'node.exe'; CommandLine = 'node mission-os\server.mjs.bak' }) | Should Be $false
            Test-IsMissionOsProcess ([pscustomobject]@{ Name = 'node.exe'; CommandLine = $null }) | Should Be $false
            Test-IsMissionOsProcess $null | Should Be $false
        }
    }

    Describe 'Test-MissionOsHealthBody: the cut-over gate' {
        It 'refuses the real STUDIO-4070TI answer from 2026-12-08: mission-os, but no fleetNode and no lanReady' {
            Test-MissionOsHealthBody $studioTonightBody 'studio-4070ti' | Should Be $false
            (Get-MissionOsHealthVerdict $studioTonightBody 'studio-4070ti').Reason | Should Match 'without naming its fleet node'
        }
        It 'refuses a copy that names another node, such as the T5500 itself' {
            Test-MissionOsHealthBody $t5500Body 'studio-4070ti' | Should Be $false
            (Get-MissionOsHealthVerdict $t5500Body 'studio-4070ti').Reason | Should Match 'on t5500, not studio-4070ti'
        }
        It 'refuses a copy that is not ready for LAN callers' {
            Test-MissionOsHealthBody $studioNotLanBody 'studio-4070ti' | Should Be $false
            Test-MissionOsHealthBody ($studioReadyBody -replace '"lanReady":true', '"lanReady":"true"') 'studio-4070ti' | Should Be $false
            Test-MissionOsHealthBody ($studioReadyBody -replace ',"lanReady":true', '') 'studio-4070ti' | Should Be $false
            (Get-MissionOsHealthVerdict $studioNotLanBody 'studio-4070ti').Reason | Should Match 'not ready for LAN callers'
        }
        It 'accepts mission-os on the placed node when it is ready for LAN callers' {
            Test-MissionOsHealthBody $studioReadyBody 'studio-4070ti' | Should Be $true
            Test-MissionOsHealthBody $studioReadyBody ' STUDIO-4070TI ' | Should Be $true
        }
        It 'refuses anything that is not Mission OS, and any answer when no node is placed' {
            Test-MissionOsHealthBody '{"ok":true,"service":"domains-server","fleetNode":"studio-4070ti","lanReady":true}' 'studio-4070ti' | Should Be $false
            Test-MissionOsHealthBody '<html>mission-os</html>' 'studio-4070ti' | Should Be $false
            Test-MissionOsHealthBody '' 'studio-4070ti' | Should Be $false
            Test-MissionOsHealthBody $studioReadyBody '' | Should Be $false
        }
    }

    Describe 'Get-RemoteMissionOsVerdict' {
        It 'asks the placed copy for /health and refuses the real STUDIO-4070TI answer from 2026-12-08' {
            $f = New-FactReads $studioTonightBody 'Ready' $null
            $v = Get-RemoteMissionOsVerdict -BaseUrl 'http://192.168.0.74:3130/' -ExpectedNode 'studio-4070ti' -Fetch $f.Reads.Fetch
            ($f.Asked -join '|') | Should Be 'http://192.168.0.74:3130/health'
            $v.Ok | Should Be $false
            $v.Reason | Should Match 'without naming its fleet node'
        }
        It 'says plainly when the copy does not answer' {
            $v = Get-RemoteMissionOsVerdict -BaseUrl 'http://192.168.0.74:3130' -ExpectedNode 'studio-4070ti' -Fetch { param($u) throw 'timed out' }
            $v.Ok | Should Be $false
            $v.Reason | Should Be 'did not answer'
        }
        It 'refuses an answer other than 200' {
            $v = Get-RemoteMissionOsVerdict -BaseUrl 'http://192.168.0.74:3130' -ExpectedNode 'studio-4070ti' -Fetch { param($u) [pscustomobject]@{ StatusCode = 204; Content = '' } }
            $v.Ok | Should Be $false
            $v.Reason | Should Match 'HTTP 204'
        }
        It 'names the HTTP status when the copy answers with an error, which Windows PowerShell 5.1 throws' {
            foreach ($code in 403, 500) {
                $v = Get-RemoteMissionOsVerdict -BaseUrl 'http://192.168.0.74:3130' -ExpectedNode 'studio-4070ti' -Fetch ({ param($u) throw (New-Object KeepaliveTestHttpException $code) }.GetNewClosure())
                $v.Ok | Should Be $false
                $v.Reason | Should Be ('answered HTTP ' + $code)
            }
            # An error without an answer is still "did not answer".
            (Get-RemoteMissionOsVerdict -BaseUrl 'http://192.168.0.74:3130' -ExpectedNode 'studio-4070ti' -Fetch { param($u) throw (New-Object System.Net.WebException 'Unable to connect to the remote server') }).Reason | Should Be 'did not answer'
        }
        It 'refuses when the fleet map gives no address' {
            (Get-RemoteMissionOsVerdict -BaseUrl '' -ExpectedNode 'studio-4070ti' -Fetch { param($u) throw 'must not be asked' }).Ok | Should Be $false
        }
        It 'accepts a copy on the placed node that is ready for LAN callers' {
            $f = New-FactReads $studioReadyBody 'Ready' $null
            (Get-RemoteMissionOsVerdict -BaseUrl 'http://192.168.0.74:3130' -ExpectedNode 'studio-4070ti' -Fetch $f.Reads.Fetch).Ok | Should Be $true
        }
    }

    Describe 'Get-MissionControlFacts and the plan built from them' {
        It 'never plans a cut-over to the real STUDIO-4070TI copy from 2026-12-08' {
            Reset-PlacementState
            $f = New-FactReads $studioTonightBody 'Running' $missionOsNode
            $facts = Get-MissionControlFacts -MapPath (New-TestFleetMap 'studio-4070ti' '192.168.0.74') -Ops $f.Reads
            ($f.Asked -join '|') | Should Be 'http://192.168.0.74:3130/health'
            $facts.PlacedNode | Should Be 'studio-4070ti'
            $facts.RemoteAnswers | Should Be $false
            $facts.RemoteReason | Should Match 'without naming its fleet node'
            $facts.TaskState | Should Be 'Running'
            $facts.PortOwnerIsMissionOs | Should Be $true
            $rec = New-RecordingOps $missionOsNode
            $plan = Update-MissionControlPlacement -Facts $facts -Ops $rec.Ops
            $plan.Mode | Should Be 'fallback-local'
            $plan.HealLocally | Should Be $true
            $rec.Calls.Count | Should Be 0
            @(Get-TestLogLines | Where-Object { $_ -match 'without naming its fleet node.*so the T5500 keeps its own copy running' }).Count | Should Be 1
        }
        It 'never stops the T5500 copy when the fleet map points back at the T5500' {
            Reset-PlacementState
            $f = New-FactReads $t5500Body 'Running' $missionOsNode
            $facts = Get-MissionControlFacts -MapPath (New-TestFleetMap 'studio-4070ti' '192.168.0.15') -Ops $f.Reads
            ($f.Asked -join '|') | Should Be 'http://192.168.0.15:3130/health'
            $facts.RemoteAnswers | Should Be $false
            $rec = New-RecordingOps $missionOsNode
            (Update-MissionControlPlacement -Facts $facts -Ops $rec.Ops).Mode | Should Be 'fallback-local'
            $rec.Calls.Count | Should Be 0
        }
        It 'keeps the T5500 copy while the STUDIO copy is not ready for LAN callers' {
            Reset-PlacementState
            $f = New-FactReads $studioNotLanBody 'Running' $missionOsNode
            $facts = Get-MissionControlFacts -MapPath (New-TestFleetMap 'studio-4070ti' '192.168.0.74') -Ops $f.Reads
            $facts.RemoteAnswers | Should Be $false
            $rec = New-RecordingOps $missionOsNode
            (Update-MissionControlPlacement -Facts $facts -Ops $rec.Ops).Mode | Should Be 'fallback-local'
            $rec.Calls.Count | Should Be 0
        }
        It 'cuts over once the placed copy is mission-os on that node and ready for LAN callers three passes in a row' {
            Reset-PlacementState
            $f = New-FactReads $studioReadyBody 'Running' $missionOsNode
            $mapPath = New-TestFleetMap 'studio-4070ti' '192.168.0.74'
            $rec = New-RecordingOps $missionOsNode
            foreach ($pass in 1, 2) {
                $facts = Get-MissionControlFacts -MapPath $mapPath -Ops $f.Reads
                $facts.RemoteAnswers | Should Be $true
                (Update-MissionControlPlacement -Facts $facts -Ops $rec.Ops).Mode | Should Be 'handover-wait'
                $rec.Calls.Count | Should Be 0
            }
            $plan = Update-MissionControlPlacement -Facts (Get-MissionControlFacts -MapPath $mapPath -Ops $f.Reads) -Ops $rec.Ops
            $plan.Mode | Should Be 'remote'
            ($rec.Calls -join '|') | Should Be 'DisableTask:ANTIGRAVITY Mission Control|StopTask:ANTIGRAVITY Mission Control|GetPortOwner:3130|StopProcess:4242'
        }
        It 'asks no other node when the fleet map places Mission OS on the T5500' {
            Reset-PlacementState
            $f = New-FactReads $studioReadyBody 'Ready' $missionOsNode
            $facts = Get-MissionControlFacts -MapPath (New-TestFleetMap 't5500' '192.168.0.15') -Ops $f.Reads
            $f.Asked.Count | Should Be 0
            $facts.RemoteAnswers | Should Be $false
            (Update-MissionControlPlacement -Facts $facts -Ops (New-RecordingOps $null).Ops).Mode | Should Be 'local'
        }
        It 'holds when the fleet map cannot be read' {
            $f = New-FactReads $studioReadyBody 'Ready' $null
            $facts = Get-MissionControlFacts -MapPath (Join-Path $tmpRepo 'missing.json') -Ops $f.Reads
            $facts.MapReadable | Should Be $false
            $f.Asked.Count | Should Be 0
        }
    }

    Describe 'Invoke-MissionControlPlacementActions' {
        It 'runs the cut-over in order and logs each action once' {
            Reset-PlacementState
            $rec = New-RecordingOps $missionOsNode
            $plan = New-PlacementPlan @{ RemoteAnswers = $true; RemoteOkStreak = 3; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            Invoke-MissionControlPlacementActions -Plan $plan -Ops $rec.Ops
            ($rec.Calls -join '|') | Should Be 'DisableTask:ANTIGRAVITY Mission Control|StopTask:ANTIGRAVITY Mission Control|GetPortOwner:3130|StopProcess:4242'
            $log = Get-TestLogLines
            @($log | Where-Object { $_ -match 'disabled task "ANTIGRAVITY Mission Control"' }).Count | Should Be 1
            @($log | Where-Object { $_ -match 'stopped task "ANTIGRAVITY Mission Control"' }).Count | Should Be 1
            @($log | Where-Object { $_ -match 'stopped the T5500 Mission OS copy \(node PID 4242' }).Count | Should Be 1
        }
        It 're-checks the port owner and leaves a non-Mission OS process alone' {
            Reset-PlacementState
            $rec = New-RecordingOps $squatter
            $plan = New-PlacementPlan @{ RemoteAnswers = $true; TaskState = 'Disabled'; PortListening = $true; PortOwnerIsMissionOs = $true }
            Invoke-MissionControlPlacementActions -Plan $plan -Ops $rec.Ops
            ($rec.Calls -join '|') | Should Be 'GetPortOwner:3130'
            @(Get-TestLogLines | Where-Object { $_ -match 'held by python\.exe PID 5151.*left alone' }).Count | Should Be 1
        }
        It 'brings the local copy back by enabling then starting the task' {
            Reset-PlacementState
            $rec = New-RecordingOps $null
            Invoke-MissionControlPlacementActions -Plan (New-PlacementPlan @{ PlacedNode = 't5500'; TaskState = 'Disabled' }) -Ops $rec.Ops
            ($rec.Calls -join '|') | Should Be 'EnableTask:ANTIGRAVITY Mission Control|StartTask:ANTIGRAVITY Mission Control'
        }
        It 'never references the tunnel or its config' {
            foreach ($fn in 'Resolve-MissionControlPlacement', 'Invoke-MissionControlPlacementActions', 'Update-MissionControlPlacement', 'Invoke-RemoteStage', 'Get-MissionControlFacts', 'Get-RemoteMissionOsVerdict', 'Get-MissionOsHealthVerdict') {
                $cmd = Get-Command $fn -CommandType Function -ErrorAction Stop
                $cmd.Definition | Should Not BeNullOrEmpty
                $cmd.Definition | Should Not Match '(?i)cloudflared|config\.yml|CfConfig'
            }
        }
    }

    Describe 'Update-MissionControlPlacement' {
        It 'acts once, on the third good pass in a row, then stays quiet across idempotent passes' {
            Reset-PlacementState
            $rec = New-RecordingOps $missionOsNode
            $facts = @{ MapReadable = $true; PlacedNode = 'studio-4070ti'; RemoteUrl = 'http://192.168.0.74:3130'; RemoteAnswers = $true; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            (Update-MissionControlPlacement -Facts $facts -Ops $rec.Ops).Mode | Should Be 'handover-wait'
            (Update-MissionControlPlacement -Facts $facts -Ops $rec.Ops).Mode | Should Be 'handover-wait'
            $rec.Calls.Count | Should Be 0
            $third = Update-MissionControlPlacement -Facts $facts -Ops $rec.Ops
            $third.Mode | Should Be 'remote'
            $rec.Calls.Count | Should Be 4

            $after = @{ MapReadable = $true; PlacedNode = 'studio-4070ti'; RemoteUrl = 'http://192.168.0.74:3130'; RemoteAnswers = $true; TaskState = 'Disabled'; PortListening = $false; PortOwnerIsMissionOs = $false }
            $null = Update-MissionControlPlacement -Facts $after -Ops $rec.Ops
            $null = Update-MissionControlPlacement -Facts $after -Ops $rec.Ops
            $rec.Calls.Count | Should Be 4
            $log = Get-TestLogLines
            @($log | Where-Object { $_ -match 'Mission Control: Mission OS answers on studio-4070ti' }).Count | Should Be 1
            @($log | Where-Object { $_ -match 'until that holds for 3 passes in a row' }).Count | Should Be 1
        }
        It 'starts the count again after a failed pass' {
            Reset-PlacementState
            $rec = New-RecordingOps $missionOsNode
            $ready = @{ MapReadable = $true; PlacedNode = 'studio-4070ti'; RemoteUrl = 'http://192.168.0.74:3130'; RemoteAnswers = $true; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            $down = $ready.Clone(); $down.RemoteAnswers = $false
            foreach ($f in $ready, $ready, $down, $ready, $ready) {
                $null = Update-MissionControlPlacement -Facts $f -Ops $rec.Ops
            }
            $script:McRemoteOkStreak | Should Be 2
            $rec.Calls.Count | Should Be 0
            (Update-MissionControlPlacement -Facts $ready -Ops $rec.Ops).Mode | Should Be 'remote'
            $rec.Calls.Count | Should Be 4
        }
        It 'after a fallback, hands over again only after three more good passes in a row' {
            Reset-PlacementState
            $rec = New-RecordingOps $null
            $cutOver = @{ MapReadable = $true; PlacedNode = 'studio-4070ti'; RemoteUrl = 'http://192.168.0.74:3130'; RemoteAnswers = $false; TaskState = 'Disabled'; PortListening = $false; PortOwnerIsMissionOs = $false }
            # The placed copy stops answering after the hand-over: Mission Control is dark for up to
            # three passes, then the T5500 copy comes back.
            (Update-MissionControlPlacement -Facts $cutOver -Ops $rec.Ops).Mode | Should Be 'remote-grace'
            (Update-MissionControlPlacement -Facts $cutOver -Ops $rec.Ops).Mode | Should Be 'remote-grace'
            (Update-MissionControlPlacement -Facts $cutOver -Ops $rec.Ops).Mode | Should Be 'fallback-local'
            ($rec.Calls -join '|') | Should Be 'EnableTask:ANTIGRAVITY Mission Control|StartTask:ANTIGRAVITY Mission Control'

            # The placed copy answers again while the T5500 copy runs: one good pass is not enough.
            $back = @{ MapReadable = $true; PlacedNode = 'studio-4070ti'; RemoteUrl = 'http://192.168.0.74:3130'; RemoteAnswers = $true; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            (Update-MissionControlPlacement -Facts $back -Ops $rec.Ops).Mode | Should Be 'handover-wait'
            (Update-MissionControlPlacement -Facts $back -Ops $rec.Ops).Mode | Should Be 'handover-wait'
            $rec.Calls.Count | Should Be 2
            (Update-MissionControlPlacement -Facts $back -Ops $rec.Ops).Mode | Should Be 'remote'
            ($rec.Calls -join '|') | Should Be 'EnableTask:ANTIGRAVITY Mission Control|StartTask:ANTIGRAVITY Mission Control|DisableTask:ANTIGRAVITY Mission Control|StopTask:ANTIGRAVITY Mission Control|GetPortOwner:3130'
        }
        It 'logs the fallback in one plain line and counts failed passes' {
            Reset-PlacementState
            $rec = New-RecordingOps $missionOsNode
            $down = @{ MapReadable = $true; PlacedNode = 'studio-4070ti'; RemoteUrl = 'http://192.168.0.74:3130'; RemoteAnswers = $false; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            $null = Update-MissionControlPlacement -Facts $down -Ops $rec.Ops
            $p2 = Update-MissionControlPlacement -Facts $down -Ops $rec.Ops
            $p2.Mode | Should Be 'fallback-local'
            $script:McRemoteFailStreak | Should Be 2
            $rec.Calls.Count | Should Be 0
            @(Get-TestLogLines | Where-Object { $_ -match 'so the T5500 keeps its own copy running and healed' }).Count | Should Be 1

            $up = $down.Clone(); $up.RemoteAnswers = $true
            $null = Update-MissionControlPlacement -Facts $up -Ops $rec.Ops
            $script:McRemoteFailStreak | Should Be 0
            $script:McRemoteOkStreak | Should Be 1
        }
        It 'runs no action while the keepalive PAUSE file exists' {
            Reset-PlacementState
            Set-Content -LiteralPath (Join-Path $tmpRepo 'ops\t5500\PAUSE') -Value 'paused for a test'
            $rec = New-RecordingOps $missionOsNode
            $facts = @{ MapReadable = $true; PlacedNode = 'studio-4070ti'; RemoteUrl = 'http://192.168.0.74:3130'; RemoteAnswers = $true; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            foreach ($pass in 1, 2, 3, 4) { $null = Update-MissionControlPlacement -Facts $facts -Ops $rec.Ops }
            $rec.Calls.Count | Should Be 0
            @(Get-TestLogLines | Where-Object { $_ -match 'healing is paused; not running disable-task, stop-task, stop-port-owner' }).Count | Should Be 1
            Remove-Item -LiteralPath (Join-Path $tmpRepo 'ops\t5500\PAUSE') -Force
        }
        It 'never probes another node and never acts while the fleet map places Mission OS on the T5500' {
            Reset-PlacementState
            $f = New-FactReads $studioReadyBody 'Running' $missionOsNode
            $mapPath = New-TestFleetMap 't5500' '192.168.0.15'
            $rec = New-RecordingOps $missionOsNode
            foreach ($pass in 1, 2, 3, 4) {
                (Update-MissionControlPlacement -Facts (Get-MissionControlFacts -MapPath $mapPath -Ops $f.Reads) -Ops $rec.Ops).Mode | Should Be 'local'
            }
            $f.Asked.Count | Should Be 0
            $rec.Calls.Count | Should Be 0
            $script:McRemoteOkStreak | Should Be 0
        }
        It 'reads the placement from a fleet map file' {
            $mapPath = Join-Path $tmpRepo 'fleet-map.json'
            $map = @{
                nodes    = @{ t5500 = @{ id = 't5500'; ip = '192.168.0.15' }; 'studio-4070ti' = @{ id = 'studio-4070ti'; ip = '192.168.0.74' } }
                services = @(@{ id = 'mission-os'; node = 'studio-4070ti'; host = '192.168.0.74'; port = 3130; protocol = 'http'; scope = 'lan-guarded'; bind = '0.0.0.0' })
            }
            ($map | ConvertTo-Json -Depth 5) | Set-Content -LiteralPath $mapPath -Encoding UTF8
            $where = Get-MissionOsPlacement -MapPath $mapPath
            $where.Readable | Should Be $true
            $where.Node | Should Be 'studio-4070ti'
            $where.Url | Should Be 'http://192.168.0.74:3130'
            (Get-MissionOsPlacement -MapPath (Join-Path $tmpRepo 'missing.json')).Readable | Should Be $false
        }
    }

    Describe 'Invoke-Stage with Mission OS placed on another node' {
        It 'probes the remote copy and never runs the local probe or heal' {
            Reset-PlacementState
            $script:Fails = @{}; $script:Up = @{}; $script:Result = @{}
            $script:Hits = @{ probe = 0; heal = 0 }
            $remotePlan = New-PlacementPlan @{ RemoteAnswers = $true; TaskState = 'Disabled' }
            $stage = @{ Key = 'mc-test'; Name = 'Mission Control test'; Settle = 0
                Elsewhere = { $remotePlan }.GetNewClosure()
                RemoteProbe = { param($p) [bool]$p.RemoteAnswers }
                Probe = { $script:Hits.probe++; $false }
                Heal = { $script:Hits.heal++ } }
            Invoke-Stage $stage
            $script:Result['mc-test'] | Should Be 'UP'
            $script:Hits.probe | Should Be 0
            $script:Hits.heal | Should Be 0

            $downPlan = New-PlacementPlan @{ RemoteAnswers = $false; RemoteFailStreak = 1; TaskState = 'Disabled' }
            $stage.Elsewhere = { $downPlan }.GetNewClosure()
            Invoke-Stage $stage
            $script:Result['mc-test'] | Should Be 'DOWN'
            $script:Fails['mc-test'] | Should Be 1
            $script:Hits.heal | Should Be 0
        }
        It 'falls through to the local probe and heal when the plan heals locally' {
            Reset-PlacementState
            $script:Fails = @{}; $script:Up = @{}; $script:Result = @{}
            $script:Hits = @{ probe = 0; heal = 0 }
            $localPlan = New-PlacementPlan @{ RemoteAnswers = $false; RemoteFailStreak = 1; TaskState = 'Running'; PortListening = $true }
            $stage = @{ Key = 'mc-local'; Name = 'Mission Control local test'; Settle = 0
                Elsewhere = { $localPlan }.GetNewClosure()
                RemoteProbe = { param($p) $true }
                Probe = { $script:Hits.probe++; $true }
                Heal = { $script:Hits.heal++ } }
            Invoke-Stage $stage
            $script:Result['mc-local'] | Should Be 'UP'
            $script:Hits.probe | Should Be 1
        }
    }
} finally {
    Remove-Item -LiteralPath $tmpRepo -Recurse -Force -ErrorAction SilentlyContinue
}
