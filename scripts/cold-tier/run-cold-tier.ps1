<#
.SYNOPSIS
    Nightly cold-tier backup for T5500 (C:\ANTIGRAVITY -> Google Drive via rclone).

.DESCRIPTION
    Executes in order per BACKUP-DESIGN.md and AGY-TASK-2.md:
      1. git bundle create the whole repo to ops/backups/cold-tier/bundles/repo-YYYY-MM-DD.bundle
      2. Tar+zstd any new day-folders under ops/hermes/out and content/yesterday-news
         (plus ops/packets/hermes-youtube-YYYYMMDD) to ops/backups/cold-tier/content/hermes-out-YYYY-MM-DD.tar.zst
      3. Lock every archive with the recovery certificate, then send only the locked files:
         to the signed-in OneDrive folder (newest 3 bundles), and with rclone copy
         to <Remote>:antigravity/bundles/ and <Remote>:antigravity/content/
         with --bwlimit 8M --fast-list --tpslimit 10 --drive-chunk-size 128M
      4. Prune bundles older than 14 days, locally and on Drive
      5. Exclude .claude, .codex, .gemini caches and Ollama models entirely

    Never points rclone at a live working tree; only locked archives under ops/backups/cold-tier/locked/ are uploaded.

    A bundle of the whole repo carries every old commit and every local-only ref, so it can hold files
    that were never meant to leave. Single files cannot be left out of a bundle, so nothing leaves the PC
    unlocked, and with no certificate nothing leaves at all. This PC can lock but not open: the key that
    opens a copy is kept by Josh, somewhere else. To open one:
      openssl cms -decrypt -binary -inform DER -inkey recovery.key -in FILE.locked -out FILE
#>
[CmdletBinding()]
param(
    [string] $Remote = 'gdrive',
    [string] $RepoPath = 'C:\ANTIGRAVITY',
    [int]    $RetentionDays = 14,
    [string] $OneDriveDir = (Join-Path $env:USERPROFILE 'OneDrive\code-backups'),
    [string] $RecoveryCert = (Join-Path $env:USERPROFILE '.antigravity-vault\backups\dateapp-db\recovery.crt'),
    [ValidateRange(1, 14)]
    [int]    $KeepLocked = 3,
    [switch] $SkipRemote
)

$ErrorActionPreference = 'Stop'

$repo       = $RepoPath
$stageRoot  = Join-Path $repo 'ops\backups\cold-tier'
$bundlesDir = Join-Path $stageRoot 'bundles'
$contentDir = Join-Path $stageRoot 'content'
$logDir     = Join-Path $stageRoot 'logs'

foreach ($d in @($bundlesDir, $contentDir, $logDir)) {
    if (-not (Test-Path $d)) {
        New-Item -ItemType Directory -Path $d -Force | Out-Null
    }
}

# Rebuild PATH from registry + WinGet Links so scheduled task finds git, tar, zstd, rclone
$machinePath = [System.Environment]::GetEnvironmentVariable('Path', 'Machine')
$userPath    = [System.Environment]::GetEnvironmentVariable('Path', 'User')
$wingetLinks = Join-Path $env:LOCALAPPDATA 'Microsoft\WinGet\Links'
$env:Path    = "$wingetLinks;$machinePath;$userPath"

$today = Get-Date -Format 'yyyy-MM-dd'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$logFile = Join-Path $logDir "cold-tier-$stamp.log"

function Write-Step([string]$msg) {
    $line = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') $msg"
    Write-Output $line
    $line | Out-File -FilePath $logFile -Append -Encoding utf8
}

# A failure is written to the log before the run ends, never only to a console nobody sees.
trap {
    Write-Step ("FAILED: " + $_.Exception.Message)
    exit 1
}

# Windows PowerShell 5.1 turns every line a native program writes to stderr into an error record, and
# with 'Stop' the first one ended the run without a word in the log. git's warnings and rclone's -v
# lines go to stderr, so from late October to 2026-12-11 no run got past the first rclone call, and
# the Dec 9 and Dec 10 runs died during git bundle. Native programs now run with 'Continue', their
# stderr lines are logged as text, and only their exit code (in $script:NativeExit) decides.
function Invoke-Native([string]$Label, [string]$Exe, [string[]]$Arguments) {
    $saved = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        & $Exe @Arguments 2>&1 | ForEach-Object { Write-Step ("  {0}: {1}" -f $Label, [string]$_) }
        $script:NativeExit = $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $saved
    }
}

Write-Step "=== cold-tier backup start (repo=$repo, remote=$Remote) ==="
Write-Step "[step 5] hard exclusions active: .claude, .codex, .gemini, .ollama/models excluded from all staging and rclone calls"

# --- Step 1: git bundle create the whole repo to a dated file ----------------
$bundleFile = Join-Path $bundlesDir "repo-$today.bundle"
$bundleTmp  = "$bundleFile.tmp"
# Half-written bundles from runs that ended early (about 450 MB each) are removed.
Get-ChildItem -Path $bundlesDir -Filter '*.bundle.tmp' -File -ErrorAction SilentlyContinue | ForEach-Object {
    Write-Step "[step 1] removing unfinished bundle from an earlier run: $($_.Name)"
    Remove-Item $_.FullName -Force
}

Write-Step "[step 1] creating git bundle: $bundleFile"
Invoke-Native 'git' 'git' @('-C', $repo, 'bundle', 'create', $bundleTmp, '--all')
if ($script:NativeExit -ne 0 -or -not (Test-Path $bundleTmp)) {
    throw "git bundle create failed with exit code $($script:NativeExit)"
}
Invoke-Native 'verify' 'git' @('-C', $repo, 'bundle', 'verify', $bundleTmp)
if ($script:NativeExit -ne 0) {
    throw "git bundle verify failed with exit code $($script:NativeExit)"
}
Move-Item -Path $bundleTmp -Destination $bundleFile -Force
$bundleSize = (Get-Item $bundleFile).Length
Write-Step "[step 1] bundle ready: $bundleFile ($bundleSize bytes)"

# --- Step 2: Tar any new day-folders under ops/hermes/out and content/yesterday-news ---
$daySet = [System.Collections.Generic.SortedSet[string]]::new()
foreach ($relRoot in @('ops\hermes\out', 'content\yesterday-news')) {
    $fullRoot = Join-Path $repo $relRoot
    if (Test-Path $fullRoot) {
        Get-ChildItem -Path $fullRoot -Directory | Where-Object { $_.Name -match '^\d{8}$' } | ForEach-Object {
            [void]$daySet.Add($_.Name)
        }
    }
}

$newArchives = 0
$skippedArchives = 0
foreach ($day in $daySet) {
    $ymd = "{0}-{1}-{2}" -f $day.Substring(0,4), $day.Substring(4,2), $day.Substring(6,2)
    $tarFile = Join-Path $contentDir "hermes-out-$ymd.tar.zst"
    if ((Test-Path $tarFile) -and ((Get-Item $tarFile).Length -gt 0)) {
        $skippedArchives++
        continue
    }
    $relTargets = @()
    foreach ($candidate in @(
        "ops/hermes/out/$day",
        "content/yesterday-news/$day",
        "ops/packets/hermes-youtube-$day"
    )) {
        if (Test-Path (Join-Path $repo $candidate)) {
            $relTargets += $candidate
        }
    }
    if ($relTargets.Count -eq 0) { continue }

    $tarTmp = "$tarFile.tmp"
    if (Test-Path $tarTmp) { Remove-Item $tarTmp -Force }
    $tarArgs = @('--zstd', '--exclude=.claude', '--exclude=.codex', '--exclude=.gemini', '--exclude=.ollama', '-cf', $tarTmp, '-C', $repo) + $relTargets
    Invoke-Native "tar ($ymd)" 'tar' $tarArgs
    if ($script:NativeExit -ne 0 -or -not (Test-Path $tarTmp)) {
        throw "tar --zstd failed for $day (exit $($script:NativeExit))"
    }
    Move-Item -Path $tarTmp -Destination $tarFile -Force
    $sz = (Get-Item $tarFile).Length
    Write-Step "[step 2] archived $day -> hermes-out-$ymd.tar.zst ($sz bytes)"
    $newArchives++
}
Write-Step "[step 2] day archives complete: $newArchives new, $skippedArchives already staged (total=$($daySet.Count))"

# --- Step 4a: Prune local bundles older than RetentionDays -------------------
$cutoff = (Get-Date).AddDays(-$RetentionDays)
$prunedLocal = 0
Get-ChildItem -Path $bundlesDir -Filter 'repo-*.bundle' -File | Where-Object { $_.LastWriteTime -lt $cutoff } | ForEach-Object {
    Write-Step "[step 4] pruning local bundle older than ${RetentionDays}d: $($_.Name)"
    Remove-Item $_.FullName -Force
    $prunedLocal++
}
Write-Step "[step 4] local prune complete ($prunedLocal removed)"

if ($SkipRemote) {
    Write-Step "=== SkipRemote set; skipping rclone upload and remote prune ==="
    exit 0
}

# --- Step 3: lock every archive; only locked files go to a cloud -------------
if (-not (Test-Path $RecoveryCert)) {
    throw "no recovery certificate at $RecoveryCert, so nothing was sent to any cloud"
}
$openssl = @(
    (Join-Path $env:ProgramFiles 'Git\mingw64\bin\openssl.exe'),
    (Join-Path $env:ProgramFiles 'Git\usr\bin\openssl.exe')
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $openssl) { throw 'openssl.exe was not found in the Git folder, so nothing was sent to any cloud' }

$lockedBundles = Join-Path $stageRoot 'locked\bundles'
$lockedContent = Join-Path $stageRoot 'locked\content'
foreach ($d in @($lockedBundles, $lockedContent)) {
    if (-not (Test-Path $d)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }
}

# A lock or copy that was cut off leaves a .tmp; the next run removes it, so it never piles up or uploads.
function Remove-Unfinished([string]$Dir) {
    Get-ChildItem -Path $Dir -File | Where-Object { $_.Name -match '^(repo|hermes-out)-\d{4}-\d\d-\d\d\..+\.locked\.tmp$' } | Remove-Item -Force
}
Remove-Unfinished $lockedBundles
Remove-Unfinished $lockedContent

function Protect-Archive([string]$Source, [string]$Target) {
    $tmp = "$Target.tmp"
    Invoke-Native 'lock' $openssl @('cms', '-encrypt', '-binary', '-stream', '-aes-256-gcm', '-outform', 'DER',
        '-in', $Source, '-out', $tmp, '-recip', $RecoveryCert, '-keyopt', 'rsa_padding_mode:oaep')
    if ($script:NativeExit -ne 0 -or -not (Test-Path $tmp) -or (Get-Item $tmp).Length -lt (Get-Item $Source).Length) {
        throw "locking $(Split-Path $Source -Leaf) failed with exit code $($script:NativeExit)"
    }
    Move-Item -Path $tmp -Destination $Target -Force
}

$lockedBundle = Join-Path $lockedBundles "$(Split-Path $bundleFile -Leaf).locked"
Protect-Archive $bundleFile $lockedBundle
Write-Step "[step 3] locked $(Split-Path $lockedBundle -Leaf)"
Get-ChildItem -Path $contentDir -Filter '*.tar.zst' -File | ForEach-Object {
    $target = Join-Path $lockedContent "$($_.Name).locked"
    if (-not (Test-Path $target)) {
        Protect-Archive $_.FullName $target
        Write-Step "[step 3] locked $($_.Name)"
    }
}

function Remove-OldLocked([string]$Dir) {
    # Only this job's own dated names are pruned, and never today's copy.
    Get-ChildItem -Path $Dir -File |
        Where-Object { $_.Name -match '^repo-\d{4}-\d\d-\d\d\.bundle\.locked$' -and $_.Name -ne (Split-Path $lockedBundle -Leaf) } |
        Sort-Object Name -Descending | Select-Object -Skip ($KeepLocked - 1) | ForEach-Object {
            Write-Step "[step 4] pruning locked bundle beyond newest ${KeepLocked}: $($_.FullName.Replace($env:USERPROFILE, '%USERPROFILE%'))"
            Remove-Item $_.FullName -Force
        }
}
Remove-OldLocked $lockedBundles

# --- Step 3a: copy the locked bundle into OneDrive ---------------------------
# Runs before Google Drive and does not stop it: one cloud failing must not cost the other its copy.
# This proves the file is in the OneDrive folder, not that OneDrive has finished uploading it.
$oneDriveFailed = $false
try {
    if (-not (Test-Path (Split-Path $OneDriveDir))) { throw 'no OneDrive folder on this PC' }
    if (-not (Test-Path $OneDriveDir)) { New-Item -ItemType Directory -Path $OneDriveDir | Out-Null }
    Remove-Unfinished $OneDriveDir
    $odFile = Join-Path $OneDriveDir (Split-Path $lockedBundle -Leaf)
    $odTmp  = "$odFile.tmp"
    Copy-Item -Path $lockedBundle -Destination $odTmp -Force
    if ((Get-FileHash $odTmp).Hash -ne (Get-FileHash $lockedBundle).Hash) { throw 'the copy does not match the locked bundle' }
    Move-Item -Path $odTmp -Destination $odFile -Force
    Write-Step "[step 3a] locked bundle copied to OneDrive: $(Split-Path $odFile -Leaf)"
    Remove-OldLocked $OneDriveDir
} catch {
    $oneDriveFailed = $true
    Write-Step "[step 3a] OneDrive copy FAILED: $($_.Exception.Message)"
}

# --- Step 3b: rclone copy the locked files to antigravity/bundles/ and antigravity/content/ ---
$rcloneCommon = @(
    '--bwlimit', '8M',
    '--fast-list',
    '--tpslimit', '10',
    '--drive-chunk-size', '128M',
    '--exclude', '.claude/**',
    '--exclude', '.codex/**',
    '--exclude', '.gemini/**',
    '--exclude', '.ollama/**',
    '--exclude', '**/models/**',
    '--stats-one-line',
    '-v'
)

Write-Step "[step 3] rclone copy bundles -> ${Remote}:antigravity/bundles/"
$bArgs = @('copy', $lockedBundles, "${Remote}:antigravity/bundles/") + $rcloneCommon
Invoke-Native 'rclone(bundles)' 'rclone' $bArgs
if ($script:NativeExit -ne 0) {
    throw "rclone copy bundles failed with exit code $($script:NativeExit)"
}

Write-Step "[step 3] rclone copy content -> ${Remote}:antigravity/content/"
$cArgs = @('copy', $lockedContent, "${Remote}:antigravity/content/") + $rcloneCommon
Invoke-Native 'rclone(content)' 'rclone' $cArgs
if ($script:NativeExit -ne 0) {
    throw "rclone copy content failed with exit code $($script:NativeExit)"
}

# --- Step 4b: Prune remote bundles older than RetentionDays ------------------
Write-Step "[step 4] rclone delete remote bundles older than ${RetentionDays}d on ${Remote}:antigravity/bundles/"
$pArgs = @(
    'delete', "${Remote}:antigravity/bundles/",
    '--min-age', "${RetentionDays}d",
    '--include', 'repo-[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9].bundle.locked',
    # Unlocked copies sent before 2027 still age out, as they always did.
    '--include', 'repo-[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9].bundle',
    '--fast-list',
    '--tpslimit', '10',
    '-v'
)
Invoke-Native 'rclone(prune)' 'rclone' $pArgs
if ($script:NativeExit -ne 0) {
    throw "rclone remote prune failed with exit code $($script:NativeExit)"
}

if ($oneDriveFailed) { throw 'Google Drive has the backup, but the OneDrive copy failed' }
Write-Step "=== cold-tier backup complete (exit 0) ==="
exit 0
