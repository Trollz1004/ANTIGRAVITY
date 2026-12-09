<#
Yesterday's News Today: registers the daily task on the studio node (STUDIO-4070TI).

The task runs every morning, hidden, whether or not anyone is signed in. It uses an S4U logon, so
no password is stored and nothing appears on the desktop: no window, no focus change. It runs at
below-normal priority, never twice at once, and gives up after two hours.

  powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File register_task.ps1 -Apply

Without -Apply, checks inputs and prints the plan without changing the machine.

Run it from an administrator session (an SSH session as an administrator is one). It replaces an
older task of the same name. To remove the task:

  Unregister-ScheduledTask -TaskName 'YesterdaysNewsToday-Daily' -Confirm:$false

The task runs exactly this, which is also the command to run by hand:

  "%USERPROFILE%\studio\yesterdays-news-today\venv\Scripts\pythonw.exe" "%USERPROFILE%\studio\yesterdays-news-today\repo\ops\studio\yesterdays-news-today\run_daily.py" --home "%USERPROFILE%\studio\yesterdays-news-today"

Proving the scheduled path before calling it live:

  powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File register_task.ps1 -TestRun -Apply

-TestRun does not register the daily task. It registers a one-off task with the same account, logon
type, rights and settings, adds --out-dir (a fresh folder under test-runs\) so the real out\<day>
folder is left alone, starts it with Start-ScheduledTask, waits for it, removes it again, and reads
its run log. It reports whether the feeds were fetched, which voice read the episode (it should be
'Kokoro-82M (af_heart), local', not the Windows fallback), and READY.txt or FAILED.txt. It exits 0
only when the day is READY and the Kokoro voice read it. Run it again any time to repeat the check.
#>
[CmdletBinding()]
param(
    [switch]$Apply,
    [string]$StudioHome = (Join-Path $env:USERPROFILE 'studio\yesterdays-news-today'),
    [string]$At = '05:00',
    [string]$TaskName = 'YesterdaysNewsToday-Daily',
    [switch]$TestRun,
    [int]$TestMinutes = 40
)

$ErrorActionPreference = 'Stop'

$pythonw = Join-Path $StudioHome 'venv\Scripts\pythonw.exe'
$entry = Join-Path $StudioHome 'repo\ops\studio\yesterdays-news-today\run_daily.py'
foreach ($p in @($pythonw, $entry)) {
    if (-not (Test-Path $p)) { throw "missing $p : run setup_studio.ps1 and clone the repo into $StudioHome\repo first" }
}

$me = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$baseArgs = '"{0}" --home "{1}"' -f $entry, $StudioHome
if (-not $Apply) {
    if ($TestMinutes -le 0) { throw 'TestMinutes must be positive' }
    if (-not $TestRun) { try { [void][datetime]::Parse($At) } catch { throw "invalid daily time: $At" } }
    $plannedName = if ($TestRun) { "$TaskName-TestRun" } else { $TaskName }
    Write-Output "Plan: task $plannedName; account $me; logon S4U; run level Limited"
    Write-Output 'Settings: StartWhenAvailable, AllowStartIfOnBatteries, DontStopIfGoingOnBatteries, 2 hour limit, IgnoreNew, priority 7, hidden; replace existing task'
    if ($TestRun) {
        $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
        $runDay = Get-Date -Format 'yyyy-MM-dd'
        $testOut = Join-Path $StudioHome "test-runs\$stamp\$runDay"
        $testLog = Join-Path $StudioHome "logs\testrun-$stamp.log"
        $testArgs = '{0} --out-dir "{1}" --log "{2}"' -f $baseArgs, $testOut, $testLog
        Write-Output "Trigger: none; register, start, wait up to $TestMinutes minutes, stop if still running, remove task and read $testLog"
        Write-Output "Action: `"$pythonw`" $testArgs; working directory: $StudioHome"
    } else {
        Write-Output "Trigger: daily at $At"
        Write-Output "Action: `"$pythonw`" $baseArgs; working directory: $StudioHome"
    }
    return
}
$principal = New-ScheduledTaskPrincipal -UserId $me -LogonType S4U -RunLevel Limited
$settingsArgs = @{
    StartWhenAvailable         = $true
    AllowStartIfOnBatteries    = $true
    DontStopIfGoingOnBatteries = $true
    ExecutionTimeLimit         = (New-TimeSpan -Hours 2)
    MultipleInstances          = 'IgnoreNew'
    Priority                   = 7
    Hidden                     = $true
}
$settings = New-ScheduledTaskSettingsSet @settingsArgs
$baseArgs = '"{0}" --home "{1}"' -f $entry, $StudioHome

if (-not $TestRun) {
    $action = New-ScheduledTaskAction -Execute $pythonw -Argument $baseArgs -WorkingDirectory $StudioHome
    $trigger = New-ScheduledTaskTrigger -Daily -At $At
    $registerArgs = @{
        TaskName    = $TaskName
        Action      = $action
        Trigger     = $trigger
        Principal   = $principal
        Settings    = $settings
        Description = "Yesterday's News Today: makes the day's vertical video from yesterday's checked stories into $StudioHome\out\<day>. Never uploads."
        Force       = $true
    }
    Register-ScheduledTask @registerArgs | Out-Null
    $task = Get-ScheduledTask -TaskName $TaskName
    Write-Output ("registered {0}: {1}, daily at {2}, logon {3}" -f $task.TaskName, $task.State, $At, $task.Principal.LogonType)
    return
}

# ---------- -TestRun: one run through the scheduler, into a test folder ----------
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$runDay = Get-Date -Format 'yyyy-MM-dd'
$testName = "$TaskName-TestRun"
$testOut = Join-Path $StudioHome "test-runs\$stamp\$runDay"
$testLog = Join-Path $StudioHome "logs\testrun-$stamp.log"
$testArgs = '{0} --out-dir "{1}" --log "{2}"' -f $baseArgs, $testOut, $testLog
$action = New-ScheduledTaskAction -Execute $pythonw -Argument $testArgs -WorkingDirectory $StudioHome
Register-ScheduledTask -TaskName $testName -Action $action -Principal $principal -Settings $settings -Force `
    -Description "Yesterday's News Today: one test run into $testOut. Removed when the run ends." | Out-Null
Write-Output "test run: started $testName at $(Get-Date -Format 'HH:mm:ss'); output $testOut"
$info = $null
try {
    Start-ScheduledTask -TaskName $testName
    $deadline = (Get-Date).AddMinutes($TestMinutes)
    Start-Sleep -Seconds 5
    while ((Get-Date) -lt $deadline -and @('Running', 'Queued') -contains [string](Get-ScheduledTask -TaskName $testName).State) {
        Start-Sleep -Seconds 10
    }
    if ([string](Get-ScheduledTask -TaskName $testName).State -eq 'Running') {
        Stop-ScheduledTask -TaskName $testName
        Write-Output "test run: still running after $TestMinutes minutes; stopped"
    }
    $info = Get-ScheduledTaskInfo -TaskName $testName
}
finally {
    Unregister-ScheduledTask -TaskName $testName -Confirm:$false
}

$lines = @()
if (Test-Path $testLog) { $lines = Get-Content -Path $testLog -Encoding UTF8 }
$feeds = @($lines | Where-Object { $_ -match 'INFO feed .+: HTTP \d+' })
$voice = @($lines | Where-Object { $_ -match 'INFO voice .+ at speed' }) | Select-Object -Last 1
$fallback = @($lines | Where-Object { $_ -match 'falling back to the installed Windows voice' })
Write-Output ("test run: task result {0} (0 is success), log {1}" -f $info.LastTaskResult, $testLog)
Write-Output ("feeds fetched: {0}" -f $feeds.Count)
$feeds | ForEach-Object { Write-Output ("  " + ($_ -replace '^.*INFO ', '')) }
if ($voice) { Write-Output ("voice: " + ($voice -replace '^.*INFO ', '')) } else { Write-Output 'voice: none recorded (the run stopped before the voice step)' }
if ($fallback) { Write-Output 'voice warning: Kokoro did not load and the Windows voice read it' }
$ready = Join-Path $testOut 'READY.txt'
$failed = Join-Path $testOut 'FAILED.txt'
if (Test-Path $ready) { Write-Output ("READY.txt: " + (Get-Content -Raw -Path $ready -Encoding UTF8).Trim()) }
elseif (Test-Path $failed) { Write-Output ("FAILED.txt: " + (Get-Content -Raw -Path $failed -Encoding UTF8).Trim()) }
else { Write-Output 'neither READY.txt nor FAILED.txt was written' }
$kokoro = $voice -and ($voice -match 'Kokoro-82M \(af_heart\), local') -and -not $fallback
if ((Test-Path $ready) -and $kokoro) { exit 0 }
exit 1
