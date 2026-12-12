<#
.SYNOPSIS
    Register (or remove) the ANTIGRAVITY ColdTierBackup scheduled task on T5500.

.PARAMETER Time
    24h HH:mm local trigger time. Default 03:30 per BACKUP-DESIGN.md.

.PARAMETER TaskName
    Default 'ANTIGRAVITY ColdTierBackup'.

.PARAMETER Unregister
    Remove the task instead of creating it.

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

    [switch] $Unregister
)

$ErrorActionPreference = 'Stop'
$runner = 'C:\ANTIGRAVITY\scripts\cold-tier\run-cold-tier.ps1'

if ($Unregister) {
    if (Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue) {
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

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    throw 'Registering the hidden (S4U) task needs PowerShell opened as administrator.'
}

$action = New-ScheduledTaskAction `
    -Execute 'powershell.exe' `
    -Argument "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$runner`"" `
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
    -Description 'Nightly cold-tier backup (03:30): git bundle create -> tar.zst day folders -> rclone copy to Google Drive (antigravity/bundles & antigravity/content) -> 14-day bundle prune.' `
    -Force | Out-Null

$task = Get-ScheduledTask -TaskName $TaskName
$info = Get-ScheduledTaskInfo -TaskName $TaskName

Write-Output "registered scheduled task: $TaskName"
Write-Output "  state:     $($task.State)"
Write-Output "  daily at:  $Time"
Write-Output "  next run:  $($info.NextRunTime)"
Write-Output "  runner:    $runner"
