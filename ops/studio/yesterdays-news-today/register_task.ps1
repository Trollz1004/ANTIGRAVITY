<#
Yesterday's News Today: registers the daily task on the studio node (STUDIO-4070TI).

The task runs every morning, hidden, whether or not anyone is signed in. It uses an S4U logon, so
no password is stored and nothing appears on the desktop: no window, no focus change. It runs at
below-normal priority, never twice at once, and gives up after two hours.

  powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File register_task.ps1

Run it from an administrator session (an SSH session as an administrator is one). It replaces an
older task of the same name. To remove the task:

  Unregister-ScheduledTask -TaskName 'YesterdaysNewsToday-Daily' -Confirm:$false

The task runs exactly this, which is also the command to run by hand:

  "%USERPROFILE%\studio\yesterdays-news-today\venv\Scripts\pythonw.exe" "%USERPROFILE%\studio\yesterdays-news-today\repo\ops\studio\yesterdays-news-today\run_daily.py"
#>
[CmdletBinding()]
param(
    [string]$StudioHome = (Join-Path $env:USERPROFILE 'studio\yesterdays-news-today'),
    [string]$At = '05:00',
    [string]$TaskName = 'YesterdaysNewsToday-Daily'
)

$ErrorActionPreference = 'Stop'

$pythonw = Join-Path $StudioHome 'venv\Scripts\pythonw.exe'
$entry = Join-Path $StudioHome 'repo\ops\studio\yesterdays-news-today\run_daily.py'
foreach ($p in @($pythonw, $entry)) {
    if (-not (Test-Path $p)) { throw "missing $p : run setup_studio.ps1 and clone the repo into $StudioHome\repo first" }
}

$action = New-ScheduledTaskAction -Execute $pythonw -Argument ('"{0}"' -f $entry) -WorkingDirectory $StudioHome
$trigger = New-ScheduledTaskTrigger -Daily -At $At
$me = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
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
