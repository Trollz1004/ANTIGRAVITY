<#
Yesterday's News Today: one-time studio setup on the render node (STUDIO-4070TI).
Safe to run again: it skips what is already in place and repairs what is missing.

  powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File setup_studio.ps1 -Apply

Without -Apply, checks inputs and prints the plan without changing the machine.

Everything lands under %USERPROFILE%\studio\yesterdays-news-today\ unless -StudioHome says otherwise:
  venv\           Python 3.12 virtual environment with the packages in requirements.txt
  models\         Kokoro-82M voice model (GitHub release of kokoro-onnx) and the faster-whisper small.en model
  assets\fonts\   Space Grotesk and IBM Plex Sans (SIL Open Font License, from the google/fonts repository)
  out\ work\ logs\

Only free, public, open-source downloads. No account, no key, nothing paid. Opens no window.
#>
[CmdletBinding()]
param(
    [string]$StudioHome = (Join-Path $env:USERPROFILE 'studio\yesterdays-news-today'),
    [switch]$Apply
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
function Say([string]$m) { Write-Output ("[setup] " + (Get-Date -Format 'HH:mm:ss') + " " + $m) }

$venv = Join-Path $StudioHome 'venv'
$py = Join-Path $venv 'Scripts\python.exe'
$requirements = Join-Path $here 'requirements.txt'
if (-not (Test-Path -LiteralPath $requirements -PathType Leaf)) { throw "missing $requirements" }
if (-not (Test-Path -LiteralPath $py -PathType Leaf)) {
    $hasPy312 = $false
    if (Get-Command py -ErrorAction SilentlyContinue) {
        $ErrorActionPreference = 'Continue'
        & py -3.12 -c "import sys" 2>$null | Out-Null
        $hasPy312 = ($LASTEXITCODE -eq 0)
        $ErrorActionPreference = 'Stop'
    }
    if (-not $hasPy312 -and -not (Test-Path -LiteralPath (Join-Path $env:LOCALAPPDATA 'Programs\Python\Python312\python.exe') -PathType Leaf)) {
        throw 'Python 3.12 was not found. Install it before setup.'
    }
}
# Release assets are immutable, so the voice model files are pinned by SHA-256.
# Fonts come from the google/fonts main branch and are checked by the renderer when it loads them.
$downloads = @(
    @{ url = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx'; path = 'models\kokoro-v1.0.onnx'; sha256 = '7D5DF8ECF7D4B1878015A32686053FD0EEBE2BC377234608764CC0EF3636A6C5' },
    @{ url = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin'; path = 'models\voices-v1.0.bin'; sha256 = 'BCA610B8308E8D99F32E6FE4197E7EC01679264EFED0CAC9140FE9C29F1FBF7D' },
    @{ url = 'https://raw.githubusercontent.com/google/fonts/main/ofl/spacegrotesk/SpaceGrotesk%5Bwght%5D.ttf'; path = 'assets\fonts\SpaceGrotesk-Variable.ttf'; sha256 = '' },
    @{ url = 'https://raw.githubusercontent.com/google/fonts/main/ofl/spacegrotesk/OFL.txt'; path = 'assets\fonts\SpaceGrotesk-OFL.txt'; sha256 = '' },
    @{ url = 'https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsans/IBMPlexSans%5Bwdth,wght%5D.ttf'; path = 'assets\fonts\IBMPlexSans-Variable.ttf'; sha256 = '' },
    @{ url = 'https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsans/OFL.txt'; path = 'assets\fonts\IBMPlexSans-OFL.txt'; sha256 = '' }
)
if (-not $Apply) {
    foreach ($d in 'venv', 'models', 'models\whisper', 'assets\fonts', 'out', 'work', 'logs') { Say "create folder $(Join-Path $StudioHome $d) if needed" }
    Say "create Python 3.12 venv at $venv if missing"
    Say "upgrade pip and install packages from $requirements"
    foreach ($d in $downloads) {
        $hash = if ($d.sha256) { $d.sha256 } else { 'not pinned' }
        Say "download if needed $($d.url) -> $(Join-Path $StudioHome $d.path); SHA-256: $hash"
    }
    Say "download faster-whisper small.en to $(Join-Path $StudioHome 'models\whisper\small.en'); SHA-256: not pinned by setup"
    Say 'check package imports and locate ffmpeg (no install)'
    return
}
try { (Get-Process -Id $PID).PriorityClass = 'BelowNormal' } catch { }

foreach ($d in 'venv', 'models', 'models\whisper', 'assets\fonts', 'out', 'work', 'logs') {
    New-Item -ItemType Directory -Force -Path (Join-Path $StudioHome $d) | Out-Null
}

$venv = Join-Path $StudioHome 'venv'
$py = Join-Path $venv 'Scripts\python.exe'
if (-not (Test-Path $py)) {
    # Python 3.12: the py launcher when it has 3.12, else the per-user install from python.org.
    $base = $null
    $baseArgs = @()
    if (Get-Command py -ErrorAction SilentlyContinue) {
        # Windows PowerShell turns a redirected error line into a stopping error under 'Stop'.
        $ErrorActionPreference = 'Continue'
        & py -3.12 -c "import sys" 2>$null | Out-Null
        $hasPy312 = ($LASTEXITCODE -eq 0)
        $ErrorActionPreference = 'Stop'
        if ($hasPy312) { $base = 'py'; $baseArgs = @('-3.12') }
    }
    if (-not $base) {
        $userPython = Join-Path $env:LOCALAPPDATA 'Programs\Python\Python312\python.exe'
        if (Test-Path $userPython) { $base = $userPython }
    }
    if (-not $base) {
        throw "Python 3.12 was not found. Install Python 3.12 from python.org for this user (it goes to %LOCALAPPDATA%\Programs\Python\Python312), then run this again."
    }
    Say "creating the Python 3.12 venv with $base"
    & $base @baseArgs -m venv $venv
    if ($LASTEXITCODE -ne 0) { throw "venv creation failed with $base" }
}

Say "installing packages from requirements.txt"
& $py -m pip install --disable-pip-version-check --quiet --upgrade pip
if ($LASTEXITCODE -ne 0) { throw "pip upgrade failed" }
& $py -m pip install --disable-pip-version-check --quiet -r (Join-Path $here 'requirements.txt')
if ($LASTEXITCODE -ne 0) { throw "pip install failed" }

foreach ($d in $downloads) {
    $dest = Join-Path $StudioHome $d.path
    $want = $d.sha256
    $pinned = $want -and ($want -notmatch '_SHA256$')
    $have = $false
    if (Test-Path $dest) {
        if ($pinned) { $have = ((Get-FileHash $dest -Algorithm SHA256).Hash -eq $want) } else { $have = $true }
    }
    if ($have) { Say "have $($d.path)"; continue }
    Say "downloading $($d.path)"
    $tmp = "$dest.part"
    Invoke-WebRequest -Uri $d.url -OutFile $tmp -UseBasicParsing -UserAgent 'YesterdaysNewsToday-setup/1.0'
    $hash = (Get-FileHash $tmp -Algorithm SHA256).Hash
    if ($pinned -and $hash -ne $want) {
        Remove-Item -Force $tmp
        throw "checksum mismatch for $($d.path): expected $want, got $hash"
    }
    Move-Item -Force $tmp $dest
    Say "  sha256 $hash"
}

Say "fetching the faster-whisper small.en model"
$whisperDir = Join-Path $StudioHome 'models\whisper\small.en'
& $py -c "import sys; from faster_whisper import download_model; download_model('small.en', output_dir=sys.argv[1])" $whisperDir
if ($LASTEXITCODE -ne 0) { throw "whisper model download failed" }

Say "checking the voice and the transcriber load"
& $py -c "import kokoro_onnx, faster_whisper, PIL, numpy; print('imports ok', kokoro_onnx.__name__, PIL.__version__, numpy.__version__)"
if ($LASTEXITCODE -ne 0) { throw "package import check failed" }

# ffmpeg and ffprobe are not installed here: the pipeline finds them in YNT_FFMPEG_DIR, on PATH, or in
# the folder winget uses for the Gyan.FFmpeg package.
$ffmpeg = $null
if ($env:YNT_FFMPEG_DIR -and (Test-Path (Join-Path $env:YNT_FFMPEG_DIR 'ffmpeg.exe'))) { $ffmpeg = Join-Path $env:YNT_FFMPEG_DIR 'ffmpeg.exe' }
if (-not $ffmpeg) { $found = Get-Command ffmpeg -ErrorAction SilentlyContinue; if ($found) { $ffmpeg = $found.Source } }
if (-not $ffmpeg) {
    $wingetFfmpeg = Get-ChildItem -Path (Join-Path $env:LOCALAPPDATA 'Microsoft\WinGet\Packages') -Filter ffmpeg.exe -Recurse -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -like '*Gyan.FFmpeg*\bin\ffmpeg.exe' } | Select-Object -First 1
    if ($wingetFfmpeg) { $ffmpeg = $wingetFfmpeg.FullName }
}
if ($ffmpeg) { Say "ffmpeg: $ffmpeg" }
else { Say "ffmpeg is missing: install it with 'winget install Gyan.FFmpeg' (free), or set YNT_FFMPEG_DIR to a folder holding ffmpeg.exe and ffprobe.exe. No episode can be made without it." }
Say "done: $StudioHome"
