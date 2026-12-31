# backend-venv.ps1 - the date app API's packages: the live set, the next one made beside it, and the
# one before. Dot-sourced by openclaw-autopull.ps1, reinstall-backend-packages.ps1 and keepalive.ps1.
# A set can be moved because the API is started as "python.exe -m uvicorn", never through a launcher
# that remembers its folder.

function Get-BackendVenvPaths([string]$RepoRoot) {
    $dir = Join-Path $RepoRoot 'backend'
    return [pscustomobject]@{
        Live       = Join-Path $dir '.venv'
        LivePython = Join-Path $dir '.venv\Scripts\python.exe'
        Next       = Join-Path $dir '.venv-next'
        NextPython = Join-Path $dir '.venv-next\Scripts\python.exe'
        Previous   = Join-Path $dir '.venv-previous'
        Lock       = Join-Path $RepoRoot 'logs\autopull\venv-switch.lock'
    }
}

# The git id of the requirements.txt a set was made and checked for, or nothing.
function Get-BackendVenvPrepared([string]$VenvDir) {
    $mark = Join-Path $VenvDir 'prepared-for.txt'
    if (-not (Test-Path -LiteralPath $mark)) { return '' }
    return [IO.File]::ReadAllText($mark).Trim()
}

function Move-BackendVenv([string]$From, [string]$To) {
    for ($i = 1; ; $i++) {
        try { [IO.Directory]::Move($From, $To); return } catch { if ($i -ge 20) { throw }; Start-Sleep -Milliseconds 250 }
    }
}

# Held while sets are being moved, so the keepalive never "repairs" a swap that is still going on.
# Returns the open file, or nothing when another program holds it. Windows lets go of it when the
# holder ends, however it ends.
function Lock-BackendVenv([string]$RepoRoot) {
    $lock = (Get-BackendVenvPaths $RepoRoot).Lock
    try {
        [void][IO.Directory]::CreateDirectory((Split-Path $lock))
        return [IO.File]::Open($lock, [IO.FileMode]::OpenOrCreate, [IO.FileAccess]::ReadWrite, [IO.FileShare]::None)
    } catch { return $null }
}

# Puts the next set in place. Returns nothing when it worked. Otherwise it returns the reason, with
# the old set back where it was. The API must be stopped first.
function Switch-BackendVenv([string]$RepoRoot) {
    $v = Get-BackendVenvPaths $RepoRoot
    if (-not (Test-Path -LiteralPath $v.NextPython)) { return 'the new packages are not there' }
    $lock = Lock-BackendVenv $RepoRoot
    if (-not $lock) { return 'another program is changing the packages' }
    $moved = $false
    try {
        if (Test-Path -LiteralPath $v.Previous) { Remove-Item -LiteralPath $v.Previous -Recurse -Force -ErrorAction Stop }
        Move-BackendVenv $v.Live $v.Previous
        $moved = $true
        Move-BackendVenv $v.Next $v.Live
        return ''
    } catch {
        $why = $_.Exception.Message
        if ($moved -and -not (Test-Path -LiteralPath $v.Live)) { try { Move-BackendVenv $v.Previous $v.Live } catch {} }
        return $why
    } finally { $lock.Dispose() }
}

# Takes a swap back: the set before is live again and the new one waits beside it. Returns nothing
# when it worked, otherwise the reason. The API must be stopped first.
function Undo-BackendVenvSwitch([string]$RepoRoot) {
    $v = Get-BackendVenvPaths $RepoRoot
    if (-not (Test-Path -LiteralPath $v.Previous)) { return 'the earlier packages are not there' }
    $lock = Lock-BackendVenv $RepoRoot
    if (-not $lock) { return 'another program is changing the packages' }
    $moved = $false
    try {
        Move-BackendVenv $v.Live $v.Next
        $moved = $true
        Move-BackendVenv $v.Previous $v.Live
        return ''
    } catch {
        $why = $_.Exception.Message
        if ($moved -and -not (Test-Path -LiteralPath $v.Live)) { try { Move-BackendVenv $v.Next $v.Live } catch {} }
        return $why
    } finally { $lock.Dispose() }
}

# After a power cut between the two moves there is no live set, only the one before.
function Restore-BackendVenvLeftBehind([string]$RepoRoot) {
    $v = Get-BackendVenvPaths $RepoRoot
    if ((Test-Path -LiteralPath $v.Live) -or -not (Test-Path -LiteralPath $v.Previous)) { return }
    $lock = Lock-BackendVenv $RepoRoot
    if (-not $lock) { return }
    try {
        # Looked at again now that nobody else is moving anything.
        if (-not (Test-Path -LiteralPath $v.Live)) { Move-BackendVenv $v.Previous $v.Live }
    } catch {} finally { $lock.Dispose() }
}
