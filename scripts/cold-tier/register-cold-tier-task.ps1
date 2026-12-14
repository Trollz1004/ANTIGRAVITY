<#
.SYNOPSIS
    Register (or remove) the ANTIGRAVITY ColdTierBackup scheduled task on T5500.

.PARAMETER Time
    24h HH:mm local trigger time. Default 03:30 per BACKUP-DESIGN.md.

.PARAMETER TaskName
    Default 'ANTIGRAVITY ColdTierBackup'.

.PARAMETER Unregister
    Remove the task instead of creating it.

.PARAMETER Apply
    Without it (the default) the script changes nothing: it prints the task name, the trigger,
    the hidden PowerShell command line and the account the task would run as, then exits 0.
    With it, from PowerShell opened as administrator, it registers (or with -Unregister removes)
    the task.

.NOTES
    The task runs hidden and without a signed-in user (S4U, -WindowStyle Hidden, a hidden task),
    so it never opens a window and still runs at night when nobody is signed in. Registering an
    S4U task needs PowerShell opened as administrator. Until 2026-12-11 it ran as an interactive
    task: it opened a console window, and a run missed at night started when Josh signed in.
#>
[CmdletBinding()]
param(
    [ValidatePattern('^\d{1,2}:\d{2}$')]
    [string] $Time = '03:30',

    [string] $TaskName = 'ANTIGRAVITY ColdTierBackup',

    [switch] $Unregister,

    [switch] $Apply
)

$ErrorActionPreference = 'Stop'
$runner = 'C:\ANTIGRAVITY\scripts\cold-tier\run-cold-tier.ps1'

$taskArgument = "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$runner`""
# Shown by name, not expanded, so no user folder name is printed.
$principalLabel = '%USERDOMAIN%\%USERNAME% (S4U: runs without a signed-in user; run level Limited)'
$existing = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue

if (-not $Apply) {
    Write-Output 'Mode: DRY-RUN (prints only; pass -Apply in PowerShell opened as administrator to act)'
    Write-Output "  task:      $TaskName"
    Write-Output ("  exists:    {0}" -f $(if ($existing) { "yes, state $($existing.State)" } else { 'no' }))
    if ($Unregister) {
        if ($existing) {
            Write-Output "Would remove scheduled task: $TaskName"
        } else {
            Write-Output "Nothing to remove: no scheduled task named $TaskName"
        }
        exit 0
    }
    Write-Output "  trigger:   daily at $Time (starts when available if a run was missed)"
    Write-Output "  command:   powershell.exe $taskArgument"
    Write-Output "  principal: $principalLabel"
    Write-Output '  settings:  hidden task, 2-hour limit, one run at a time'
    Write-Output ("  runner:    {0}" -f $(if (Test-Path $runner) { 'found' } else { 'NOT FOUND' }))
    Write-Output ("Would {0} scheduled task: {1}" -f $(if ($existing) { 'replace' } else { 'register' }), $TaskName)
    exit 0
}

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    throw 'Registering or removing the hidden (S4U) task needs PowerShell opened as administrator.'
}

if ($Unregister) {
    if ($existing) {
        Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
        Write-Output "removed scheduled task: $TaskName"
    } else {
        Write-Output "no such scheduled task: $TaskName"
    }
    return
}

if (-not (Test-Path $runner)) {
    throw "runner not found: $runner"
}

$action = New-ScheduledTaskAction `
    -Execute 'powershell.exe' `
    -Argument $taskArgument `
    -WorkingDirectory 'C:\ANTIGRAVITY'

$trigger = New-ScheduledTaskTrigger -Daily -At $Time

$settings = New-ScheduledTaskSettingsSet `
    -Hidden `
    -StartWhenAvailable `
    -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries `
    -ExecutionTimeLimit (New-TimeSpan -Hours 2) `
    -MultipleInstances IgnoreNew

$principal = New-ScheduledTaskPrincipal `
    -UserId "$env:USERDOMAIN\$env:USERNAME" `
    -LogonType S4U `
    -RunLevel Limited

Register-ScheduledTask `
    -TaskName $TaskName `
    -Action $action `
    -Trigger $trigger `
    -Settings $settings `
    -Principal $principal `
    -Description "Nightly cold-tier backup ($Time): git bundle create -> tar.zst day folders -> rclone copy to Google Drive (antigravity/bundles & antigravity/content) -> 14-day bundle prune." `
    -Force | Out-Null

$task = Get-ScheduledTask -TaskName $TaskName
$info = Get-ScheduledTaskInfo -TaskName $TaskName

Write-Output "registered scheduled task: $TaskName"
Write-Output "  state:     $($task.State)"
Write-Output "  daily at:  $Time"
Write-Output "  next run:  $($info.NextRunTime)"
Write-Output "  runner:    $runner"
