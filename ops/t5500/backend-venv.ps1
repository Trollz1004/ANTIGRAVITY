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
# With another name it is a lock of its own: 'venv-prepare.lock' is held by whoever is making a set.
function Lock-BackendVenv([string]$RepoRoot, [string]$Name = 'venv-switch.lock') {
    $lock = Join-Path $RepoRoot "logs\autopull\$Name"
    try {
        [void][IO.Directory]::CreateDirectory((Split-Path $lock))
        return [IO.File]::Open($lock, [IO.FileMode]::OpenOrCreate, [IO.FileAccess]::ReadWrite, [IO.FileShare]::None)
    } catch { return $null }
}

# Takes the next set away so a new one can be made. Returns nothing when it worked, otherwise the
# reason. An update that is halfway may still need that set.
function Clear-BackendVenvNext([string]$RepoRoot) {
    $next = (Get-BackendVenvPaths $RepoRoot).Next
    $lock = Lock-BackendVenv $RepoRoot
    if (-not $lock) { return 'another program is changing the packages' }
    try {
        if (Test-Path -LiteralPath (Join-Path $RepoRoot 'logs\autopull\pull-in-progress.state')) { return 'an update is halfway through' }
        if (Test-Path -LiteralPath $next) { Remove-Item -LiteralPath $next -Recurse -Force -ErrorAction Stop }
        return ''
    } catch { return $_.Exception.Message } finally { $lock.Dispose() }
}

# Puts the next set in place. Returns nothing when it worked. Otherwise it returns the reason, with
# the old set back where it was. The API must be stopped first. $Wanted is the git id of the
# requirements.txt the set has to be made for.
function Switch-BackendVenv([string]$RepoRoot, [string]$Wanted = '') {
    $v = Get-BackendVenvPaths $RepoRoot
    if (-not (Test-Path -LiteralPath $v.NextPython)) { return 'the new packages are not there' }
    $lock = Lock-BackendVenv $RepoRoot
    if (-not $lock) { return 'another program is changing the packages' }
    $moved = $false
    try {
        # Asked again now that nobody else can change it.
        if ($Wanted -and (Get-BackendVenvPrepared $v.Next) -ne $Wanted) { return 'the new packages were made for another version' }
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

# Takes a swap back: the set before is live again and the new one waits beside it, or in $Aside when
# that is given. Returns nothing when it worked, otherwise the reason. The API must be stopped first.
function Undo-BackendVenvSwitch([string]$RepoRoot, [string]$Aside = '') {
    $v = Get-BackendVenvPaths $RepoRoot
    $newPlace = if ($Aside) { $Aside } else { $v.Next }
    if (-not (Test-Path -LiteralPath $v.Previous)) { return 'the earlier packages are not there' }
    $lock = Lock-BackendVenv $RepoRoot
    if (-not $lock) { return 'another program is changing the packages' }
    $moved = $false
    try {
        Move-BackendVenv $v.Live $newPlace
        $moved = $true
        Move-BackendVenv $v.Previous $v.Live
        return ''
    } catch {
        $why = $_.Exception.Message
        if ($moved -and -not (Test-Path -LiteralPath $v.Live)) { try { Move-BackendVenv $newPlace $v.Live } catch {} }
        return $why
    } finally { $lock.Dispose() }
}

# Stops what was started from the live set since then. An API that hangs before it opens its port still
# keeps the folder in use, and nobody finds it by its port.
function Stop-BackendVenvStarted([string]$RepoRoot, [datetime]$Since) {
    $inside = (Get-BackendVenvPaths $RepoRoot).Live + [IO.Path]::DirectorySeparatorChar
    Get-Process -ErrorAction SilentlyContinue | Where-Object {
        $_.Path -and $_.Path.StartsWith($inside, [StringComparison]::OrdinalIgnoreCase) -and $_.StartTime -ge $Since
    } | Stop-Process -Force -ErrorAction SilentlyContinue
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
