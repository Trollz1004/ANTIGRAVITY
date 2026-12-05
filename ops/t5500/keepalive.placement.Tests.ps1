# Pester 3.4 tests for the Mission Control placement cut-over in keepalive.ps1.
# Run:  powershell -NoProfile -Command "Invoke-Pester -Script ops\t5500\keepalive.placement.Tests.ps1"
# Every side effect (scheduled tasks, processes, ports, network) is injected; nothing real is touched.
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$tmpRepo = Join-Path ([System.IO.Path]::GetTempPath()) ('keepalive-placement-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path (Join-Path $tmpRepo 'ops\t5500') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $tmpRepo 'logs') | Out-Null

. (Join-Path $here 'keepalive.ps1') -FunctionsOnly -RepoPath $tmpRepo

function New-PlacementPlan([hashtable]$p) {
    $defaults = @{
        MapReadable          = $true
        PlacedNode           = 'studio-4070ti'
        LocalNode            = 't5500'
        RemoteUrl            = 'http://192.168.0.74:3130'
        RemoteAnswers        = $false
        RemoteFailStreak     = 0
        TaskState            = 'Ready'
        PortListening        = $false
        PortOwnerIsMissionOs = $false
        FallbackAfterPasses  = 3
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
    $script:LogOnceState = @{}
    Remove-Item -LiteralPath $LogFile -Force -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath (Join-Path $tmpRepo 'ops\t5500\PAUSE') -Force -ErrorAction SilentlyContinue
}

$missionOsNode = [pscustomobject]@{ ProcessId = 4242; Name = 'node.exe'; CommandLine = '"C:\Program Files\nodejs\node.exe" mission-os\server.mjs' }
$squatter = [pscustomobject]@{ ProcessId = 5151; Name = 'python.exe'; CommandLine = 'python -m http.server 3130' }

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
            $plan = New-PlacementPlan @{ RemoteAnswers = $true; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            $plan.Mode | Should Be 'remote'
            $plan.HealLocally | Should Be $false
            $plan.ProbeRemote | Should Be $true
            (@($plan.Actions) -join ',') | Should Be 'disable-task,stop-task,stop-port-owner'
            $plan.Line | Should Match 'answers on studio-4070ti at http://192\.168\.0\.74:3130'
        }
        It 'never kills a port owner that is not node running mission-os\server.mjs' {
            $plan = New-PlacementPlan @{ RemoteAnswers = $true; TaskState = 'Ready'; PortListening = $true; PortOwnerIsMissionOs = $false }
            (@($plan.Actions) -join ',') | Should Be 'disable-task,leave-port-owner'
        }
        It 'disables a task that is not running without trying to stop it' {
            (@((New-PlacementPlan @{ RemoteAnswers = $true; TaskState = 'Ready' }).Actions) -join ',') | Should Be 'disable-task'
        }
        It 'treats an Unknown task state as enabled' {
            (@((New-PlacementPlan @{ RemoteAnswers = $true; TaskState = 'Unknown' }).Actions) -join ',') | Should Be 'disable-task'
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
            (@((New-PlacementPlan @{ RemoteAnswers = $true; TaskState = 'Missing'; PortListening = $true; PortOwnerIsMissionOs = $true }).Actions) -join ',') | Should Be 'stop-port-owner'
        }
    }

    Describe 'Resolve-MissionControlPlacement: placed on another node and that copy does not answer' {
        It 'keeps the T5500 copy running and healed before any cut-over' {
            $plan = New-PlacementPlan @{ RemoteAnswers = $false; RemoteFailStreak = 1; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            $plan.Mode | Should Be 'fallback-local'
            $plan.HealLocally | Should Be $true
            (@($plan.Actions) -join ',') | Should Be ''
            $plan.Line | Should Match 'does not answer as mission-os, so the T5500 keeps its own copy running'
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

    Describe 'Test-MissionOsHealthBody' {
        It 'accepts the Mission OS /health identity and nothing else' {
            Test-MissionOsHealthBody '{"ok":true,"status":"ok","service":"mission-os","identity":"mission-agent-os","port":3130}' | Should Be $true
            Test-MissionOsHealthBody '{"ok":true,"service":"domains-server"}' | Should Be $false
            Test-MissionOsHealthBody '<html>mission-os</html>' | Should Be $false
            Test-MissionOsHealthBody '' | Should Be $false
        }
    }

    Describe 'Invoke-MissionControlPlacementActions' {
        It 'runs the cut-over in order and logs each action once' {
            Reset-PlacementState
            $rec = New-RecordingOps $missionOsNode
            $plan = New-PlacementPlan @{ RemoteAnswers = $true; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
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
            foreach ($fn in 'Resolve-MissionControlPlacement', 'Invoke-MissionControlPlacementActions', 'Update-MissionControlPlacement', 'Invoke-RemoteStage') {
                $cmd = Get-Command $fn -CommandType Function -ErrorAction Stop
                $cmd.Definition | Should Not BeNullOrEmpty
                $cmd.Definition | Should Not Match '(?i)cloudflared|config\.yml|CfConfig'
            }
        }
    }

    Describe 'Update-MissionControlPlacement' {
        It 'acts once, then stays quiet across idempotent passes' {
            Reset-PlacementState
            $rec = New-RecordingOps $missionOsNode
            $facts = @{ MapReadable = $true; PlacedNode = 'studio-4070ti'; RemoteUrl = 'http://192.168.0.74:3130'; RemoteAnswers = $true; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            $first = Update-MissionControlPlacement -Facts $facts -Ops $rec.Ops
            $first.Mode | Should Be 'remote'
            $rec.Calls.Count | Should Be 4

            $after = @{ MapReadable = $true; PlacedNode = 'studio-4070ti'; RemoteUrl = 'http://192.168.0.74:3130'; RemoteAnswers = $true; TaskState = 'Disabled'; PortListening = $false; PortOwnerIsMissionOs = $false }
            $null = Update-MissionControlPlacement -Facts $after -Ops $rec.Ops
            $null = Update-MissionControlPlacement -Facts $after -Ops $rec.Ops
            $rec.Calls.Count | Should Be 4
            @(Get-TestLogLines | Where-Object { $_ -match 'Mission Control: Mission OS answers on studio-4070ti' }).Count | Should Be 1
        }
        It 'logs the fallback in one plain line and counts failed passes' {
            Reset-PlacementState
            $rec = New-RecordingOps $missionOsNode
            $down = @{ MapReadable = $true; PlacedNode = 'studio-4070ti'; RemoteUrl = 'http://192.168.0.74:3130'; RemoteAnswers = $false; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            $p1 = Update-MissionControlPlacement -Facts $down -Ops $rec.Ops
            $p2 = Update-MissionControlPlacement -Facts $down -Ops $rec.Ops
            $p2.Mode | Should Be 'fallback-local'
            $script:McRemoteFailStreak | Should Be 2
            $rec.Calls.Count | Should Be 0
            @(Get-TestLogLines | Where-Object { $_ -match 'does not answer as mission-os' }).Count | Should Be 1

            $up = $down.Clone(); $up.RemoteAnswers = $true
            $null = Update-MissionControlPlacement -Facts $up -Ops $rec.Ops
            $script:McRemoteFailStreak | Should Be 0
        }
        It 'runs no action while the keepalive PAUSE file exists' {
            Reset-PlacementState
            Set-Content -LiteralPath (Join-Path $tmpRepo 'ops\t5500\PAUSE') -Value 'paused for a test'
            $rec = New-RecordingOps $missionOsNode
            $facts = @{ MapReadable = $true; PlacedNode = 'studio-4070ti'; RemoteUrl = 'http://192.168.0.74:3130'; RemoteAnswers = $true; TaskState = 'Running'; PortListening = $true; PortOwnerIsMissionOs = $true }
            $null = Update-MissionControlPlacement -Facts $facts -Ops $rec.Ops
            $null = Update-MissionControlPlacement -Facts $facts -Ops $rec.Ops
            $rec.Calls.Count | Should Be 0
            @(Get-TestLogLines | Where-Object { $_ -match 'healing is paused; not running disable-task, stop-task, stop-port-owner' }).Count | Should Be 1
            Remove-Item -LiteralPath (Join-Path $tmpRepo 'ops\t5500\PAUSE') -Force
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
