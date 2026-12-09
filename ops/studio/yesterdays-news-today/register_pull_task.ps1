<#
Yesterday's News Today: registers the T5500 task that brings finished days over from the studio.

Run it on the T5500 (192.168.0.15) from an administrator session. It registers a hidden task that runs
pull_to_t5500.ps1 from this folder every day at 06:00, an hour after the studio's 05:00 run, and again
at 12:00 to pick up a day that finished late. It runs as the current user with an S4U logon (no
password stored, no window), limited rights, below-normal priority, never twice at once, and stops
after an hour. It replaces an older task of the same name.

  powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File register_pull_task.ps1 -Apply

Without -Apply, checks inputs and prints the plan without changing the machine.

The task touches no tunnel, env file or service: it reads from the studio over SSH with this
machine's existing key and writes only to %USERPROFILE%\Videos\yesterdays-news-today\. To run it once
by hand and read what it did:

  Start-ScheduledTask -TaskName 'YesterdaysNewsToday-Pull'
  Get-Content "$env:USERPROFILE\Videos\yesterdays-news-today\pull-log.txt" -Tail 20

To remove it:

  Unregister-ScheduledTask -TaskName 'YesterdaysNewsToday-Pull' -Confirm:$false
#>
[CmdletBinding()]
param(
    [switch]$Apply,
    [string[]]$At = @('06:00', '12:00'),
    [string]$TaskName = 'YesterdaysNewsToday-Pull'
)

$ErrorActionPreference = 'Stop'

$script = Join-Path $PSScriptRoot 'pull_to_t5500.ps1'
if (-not (Test-Path $script)) { throw "missing $script" }
$powershell = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'
$me = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
if (-not $Apply) {
    if (-not $At.Count) { throw 'At must contain at least one time' }
    foreach ($time in $At) { try { [void][datetime]::Parse($time) } catch { throw "invalid daily time: $time" } }
    $arguments = '-NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -File "{0}"' -f $script
    Write-Output "Plan: task $TaskName; daily at $($At -join ', '); account $me; logon S4U; run level Limited"
    Write-Output 'Settings: StartWhenAvailable, AllowStartIfOnBatteries, DontStopIfGoingOnBatteries, 1 hour limit, IgnoreNew, priority 7, hidden; replace existing task'
    Write-Output "Action: `"$powershell`" $arguments; working directory: $PSScriptRoot"
    return
}
$action = New-ScheduledTaskAction -Execute $powershell -WorkingDirectory $PSScriptRoot `
    -Argument ('-NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -File "{0}"' -f $script)
$triggers = @($At | ForEach-Object { New-ScheduledTaskTrigger -Daily -At $_ })
$me = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$principal = New-ScheduledTaskPrincipal -UserId $me -LogonType S4U -RunLevel Limited
$settingsArgs = @{
    StartWhenAvailable         = $true
    AllowStartIfOnBatteries    = $true
    DontStopIfGoingOnBatteries = $true
    ExecutionTimeLimit         = (New-TimeSpan -Hours 1)
    MultipleInstances          = 'IgnoreNew'
    Priority                   = 7
    Hidden                     = $true
}
$settings = New-ScheduledTaskSettingsSet @settingsArgs
$registerArgs = @{
    TaskName    = $TaskName
    Action      = $action
    Trigger     = $triggers
    Principal   = $principal
    Settings    = $settings
    Description = "Yesterday's News Today: copies finished days from STUDIO-4070TI to %USERPROFILE%\Videos\yesterdays-news-today after checking each video's SHA-256. Reads only; never deletes or uploads."
    Force       = $true
}
Register-ScheduledTask @registerArgs | Out-Null

$task = Get-ScheduledTask -TaskName $TaskName
Write-Output ("registered {0}: {1}, daily at {2}, logon {3}" -f $task.TaskName, $task.State, ($At -join ' and '), $task.Principal.LogonType)
