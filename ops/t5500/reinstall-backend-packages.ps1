# Install the pinned date app API packages on the T5500 without touching the set in use until the
# new one is proven.
#
# Default (no -Apply): prints the pinned packages and the steps, changes nothing.
# With -Apply: makes a fresh set in backend\.venv-next, runs pip check, loads the app with it, then
# stops the API, swaps the sets (the old one is kept as backend\.venv-previous), starts the API and
# waits for a process that started after the swap. If that one does not answer, the old set goes back.
# With -Apply -PrepareOnly: stops after the new set is made and checked. The hourly update uses this.
# -Commit takes requirements.txt and the app from that commit instead of the files on disk.
param(
    [switch]$Apply,
    [switch]$PrepareOnly,
    [string]$Commit = '',
    [string]$RepoPath = '',
    [string]$HealthUrl = 'http://192.168.0.15:8000/api/v1/health'
)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$Repo = if ($RepoPath) {
    $RepoPath
} elseif (Test-Path 'C:\ANTIGRAVITY\domains\youandinotai.com\backend\requirements.txt') {
    'C:\ANTIGRAVITY'
} else {
    (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
}

$RequirementsRel  = 'domains\youandinotai.com\backend\requirements.txt'
$RequirementsPath = Join-Path $Repo $RequirementsRel
. (Join-Path $PSScriptRoot 'backend-venv.ps1')
$Venv = Get-BackendVenvPaths $Repo

if (-not (Test-Path $RequirementsPath)) {
    Write-Error "requirements.txt not found at $RequirementsPath"
    exit 1
}

$rawLines    = @(Get-Content -Path $RequirementsPath -Encoding UTF8)
$activeSpecs = @($rawLines | ForEach-Object { $_.Trim() } | Where-Object { $_ -and -not $_.StartsWith('#') })
$exactPinned = @($activeSpecs | Where-Object { $_ -match '==' })
$rangePinned = @($activeSpecs | Where-Object { $_ -notmatch '==' })

$timestamp   = Get-Date -Format 'yyyyMMdd-HHmmss'

Write-Host "=================================================================="
Write-Host " T5500 date app API packages"
Write-Host "=================================================================="
Write-Host ("Mode:                " + $(if ($Apply) { 'APPLY (live T5500 execution)' } else { 'DRY-RUN (read-only plan; pass -Apply on T5500)' }))
Write-Host ("Repository Root:     " + $Repo)
Write-Host ("Target Venv Python:  " + $Venv.LivePython)
Write-Host ("Requirements File:   " + $RequirementsRel)
Write-Host ("Total Package Specs: " + $activeSpecs.Count + " (" + $exactPinned.Count + " exact == pins, " + $rangePinned.Count + " floor/unpinned specs)")
Write-Host ("Health Probe URL:    " + $HealthUrl)
Write-Host ""

if (-not $Apply) {
    Write-Host "-- ExactPinned Packages ($($exactPinned.Count)) --"
    foreach ($spec in $exactPinned) {
        Write-Host ("  " + $spec)
    }
    if ($rangePinned.Count -gt 0) {
        Write-Host ""
        Write-Host "-- Additional Requirement Specs ($($rangePinned.Count)) --"
        foreach ($spec in $rangePinned) {
            Write-Host ("  " + $spec)
        }
    }
    Write-Host ""
    Write-Host "-- What -Apply does --"
    Write-Host ("  1. Make a new package set in " + $Venv.Next)
    Write-Host "  2. pip install --no-input -r requirements.txt, then pip check, into the new set only"
    Write-Host "  3. Load the app once with the new set"
    if ($PrepareOnly) {
        Write-Host "  Then stop: -PrepareOnly leaves the API and its packages as they are"
    } else {
        Write-Host ("  4. Stop the API, swap the sets (the old one stays in " + $Venv.Previous + "), start the API")
        Write-Host ("  5. Wait for a newly started API at " + $HealthUrl + "; put the old set back if it does not answer")
    }
    Write-Host "=================================================================="
    exit 0
}

if (-not (Test-Path -LiteralPath $Venv.LivePython)) {
    Write-Error "The live packages were not found at $($Venv.LivePython)"
    exit 1
}

# Programs write notes to stderr, which Windows PowerShell turns into errors under Stop.
function Invoke-Tool([string]$What, [string]$Exe, [string[]]$ToolArgs) {
    $ErrorActionPreference = 'Continue'
    & $Exe @ToolArgs 2>&1 | ForEach-Object { Write-Host ('  ' + $_) }
    if ($LASTEXITCODE -ne 0) { throw "$What failed with exit code $LASTEXITCODE" }
}

# Held until this script ends, so two runs never make a set in the same folder.
$making = Lock-BackendVenv $Repo 'venv-prepare.lock'
if (-not $making) {
    Write-Host 'FAILED before anything live was touched: another run is already making a set.'
    exit 1
}

try {
    $logDir = Join-Path $Repo 'logs'
    $tryDir = Join-Path $logDir 'backend-try'
    New-Item -ItemType Directory -Force -Path $logDir | Out-Null
    $ref = if ($Commit) { $Commit } else { 'HEAD' }

    try {
        # One commit from here on, even when an update moves HEAD meanwhile.
        $ref = [string](& git -C $Repo rev-parse --verify "$ref^{commit}")
        if ($LASTEXITCODE -ne 0 -or -not $ref) { throw 'could not read the commit from git' }
        $ref = $ref.Trim()

        Write-Host "[1/5] Writing down the packages in use ..."
        & $Venv.LivePython -m pip freeze | Out-File -FilePath (Join-Path $logDir "backend-pip-freeze-$timestamp.txt") -Encoding utf8
        if ($LASTEXITCODE -ne 0) { throw "pip freeze failed with exit code $LASTEXITCODE" }

        Write-Host "[2/5] Taking requirements.txt and the app from $ref ..."
        if (Test-Path -LiteralPath $tryDir) { Remove-Item -LiteralPath $tryDir -Recurse -Force }
        New-Item -ItemType Directory -Force -Path $tryDir | Out-Null
        $tar = Join-Path $logDir 'backend-try.tar'
        Invoke-Tool 'git archive' 'git' @('-C', $Repo, 'archive', '--format=tar', '-o', $tar, $ref, 'domains/youandinotai.com/backend')
        Invoke-Tool 'unpacking' (Join-Path $env:SystemRoot 'System32\tar.exe') @('-xf', $tar, '-C', $tryDir)
        $tryApp = Join-Path $tryDir 'domains\youandinotai.com\backend'
        $wanted = [string](& git -C $Repo rev-parse "${ref}:domains/youandinotai.com/backend/requirements.txt")
        if ($LASTEXITCODE -ne 0 -or -not $wanted) { throw 'could not read requirements.txt from git' }

        Write-Host "[3/5] Making the new set in $($Venv.Next) ..."
        $inTheWay = Clear-BackendVenvNext $Repo
        if ($inTheWay) { throw $inTheWay }
        Invoke-Tool 'making the new set' $Venv.LivePython @('-m', 'venv', $Venv.Next)
        Invoke-Tool 'pip install' $Venv.NextPython @('-m', 'pip', 'install', '--no-input', '--disable-pip-version-check', '-r', (Join-Path $tryApp 'requirements.txt'))
        Invoke-Tool 'pip check' $Venv.NextPython @('-m', 'pip', 'check')

        Write-Host "[4/5] Loading the app once with the new set ..."
        # No live settings here: this only proves that every package the app needs is there.
        $savedEnv = $env:APP_ENV; $savedSign = $env:JWT_SECRET
        Push-Location $tryApp
        try {
            $env:APP_ENV = 'test'
            $env:JWT_SECRET = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')  # made up, for this one try
            Invoke-Tool 'loading the app' $Venv.NextPython @('-c', 'import app.main')
        } finally { Pop-Location; $env:APP_ENV = $savedEnv; $env:JWT_SECRET = $savedSign }
        [IO.File]::WriteAllText((Join-Path $Venv.Next 'prepared-for.txt'), $wanted.Trim())
    } catch {
        Write-Host ("FAILED before anything live was touched: " + $_.Exception.Message)
        exit 1
    }

    if ($PrepareOnly) {
        Write-Host "READY: the new set is made and checked. The API still runs on the old one."
        exit 0
    }

    function Get-ApiProcess {
        $conn = Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($conn) { return Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue }
    }

    function Stop-Api {
        Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object {
            Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
        }
        Start-Sleep -Seconds 2
    }

    # True only when a process that started after $since answers. The one from before proves nothing.
    function Start-Api([datetime]$since) {
        $launcher = Join-Path $Repo 'scripts\fables-house\tab-dateapp-api.ps1'
        Start-Process -FilePath powershell -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$launcher`"") -WindowStyle Hidden
        $end = (Get-Date).AddSeconds(90)
        while ((Get-Date) -lt $end) {
            Start-Sleep -Seconds 3
            $proc = Get-ApiProcess
            if (-not $proc -or $proc.StartTime -lt $since) { continue }
            try {
                $resp = Invoke-WebRequest -Uri $HealthUrl -UseBasicParsing -TimeoutSec 15
                if ($resp.StatusCode -eq 200 -and $resp.Content -match '"db_connected"\s*:\s*true') { return $true }
            } catch {}
        }
        return $false
    }

    # The set must still fit the code the API is about to start from.
    $current = [string](& git -C $Repo rev-parse 'HEAD:domains/youandinotai.com/backend/requirements.txt')
    if ($LASTEXITCODE -ne 0 -or $current.Trim() -ne $wanted.Trim()) {
        Write-Host 'FAILED before anything live was touched: the code here now asks for another version of the packages. Run this again.'
        exit 1
    }

    Write-Host "[5/5] Swapping the sets and starting the API ..."
    $since = Get-Date
    Stop-Api
    $problem = Switch-BackendVenv $Repo $wanted.Trim()
    if ($problem) {
        $back = Start-Api $since
        Write-Host ("FAILED: the new set could not be put in place ($problem). The old set stays; API answering: $back")
        exit 1
    }
    if (Start-Api $since) {
        Write-Host "SUCCESS: a newly started API answers with the new packages."
        exit 0
    }

    Write-Host "The API did not answer with the new set. Putting the old one back ..."
    $tried = $since
    $since = Get-Date
    Stop-Api
    Stop-BackendVenvStarted $Repo $tried
    $failed = Join-Path (Split-Path $Venv.Live) ('.venv-failed-' + $timestamp)
    $problem = Undo-BackendVenvSwitch $Repo $failed
    if ($problem) {
        # Not started again: it would run on the set that has just failed.
        Write-Host "FAILED: the old set could not be put back ($problem). It is still in $($Venv.Previous), and the API was not started again."
        exit 1
    }
    Write-Host ("FAILED: the new set is kept in $failed. API answering with the old set: " + (Start-Api $since))
    exit 1
} finally {
    # An open PowerShell window would hold on to it after this script has ended.
    $making.Dispose()
}
