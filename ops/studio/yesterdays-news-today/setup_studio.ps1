<#
Yesterday's News Today: one-time setup.
Safe to run again: it skips what is already in place and repairs what is missing.

  powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File setup_studio.ps1 -Apply

Without -Apply, checks inputs and prints the plan without changing the machine.

Everything lands under %USERPROFILE%\studio\yesterdays-news-today\ unless -StudioHome says otherwise:
  venv\           Python 3.12 virtual environment with the packages in requirements.txt
  models\         Kokoro-82M voice model (GitHub release of kokoro-onnx) and the faster-whisper small.en model
  assets\fonts\   Space Grotesk and IBM Plex Sans (SIL Open Font License, from the google/fonts repository)
  out\ work\ logs\

Needs Python 3.12 and ffmpeg. If one is missing it says how to get it and changes nothing.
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
function Find-Python312 {
    # The py launcher when it has 3.12, else the per-user install from python.org.
    if (Get-Command py -ErrorAction SilentlyContinue) {
        # Windows PowerShell turns a redirected error line into a stopping error under 'Stop'.
        $ErrorActionPreference = 'Continue'
        & py -3.12 -c "import sys" 2>$null | Out-Null
        if ($LASTEXITCODE -eq 0) { return @('py', '-3.12') }
    }
    $userPython = Join-Path $env:LOCALAPPDATA 'Programs\Python\Python312\python.exe'
    if (Test-Path -LiteralPath $userPython -PathType Leaf) { return @($userPython) }
    return @()
}

function Find-Tool([string]$name) {
    # The same places the pipeline looks: YNT_FFMPEG_DIR, PATH, then winget's Gyan.FFmpeg folder.
    if ($env:YNT_FFMPEG_DIR -and (Test-Path -LiteralPath (Join-Path $env:YNT_FFMPEG_DIR $name))) { return (Join-Path $env:YNT_FFMPEG_DIR $name) }
    $found = Get-Command $name -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($found) { return $found.Source }
    $hit = Get-ChildItem -Path (Join-Path $env:LOCALAPPDATA 'Microsoft\WinGet\Packages') -Filter $name -Recurse -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -like '*Gyan.FFmpeg*' } | Select-Object -First 1
    if ($hit) { return $hit.FullName }
    return $null
}

# Look for the free programs this needs before anything is downloaded, and name all that are missing at once.
$python = @(Find-Python312)
$ffmpeg = Find-Tool 'ffmpeg.exe'
$ffprobe = Find-Tool 'ffprobe.exe'
$missing = @()
# These options put 3.12 beside any other Python and leave the default Python, PATH and launcher alone.
$getPython = 'winget install --exact --id Python.Python.3.12 --override "/passive InstallAllUsers=0 PrependPath=0 Include_launcher=0 AssociateFiles=0 Shortcuts=0"'
if ($python.Count -eq 0 -and -not (Test-Path -LiteralPath $py -PathType Leaf)) {
    $missing += '  Python 3.12 (a newer Python does not replace it):', "    $getPython"
}
if (-not $ffmpeg -or -not $ffprobe) {
    $missing += '  ffmpeg:', '    winget install --exact --id Gyan.FFmpeg'
}
if ($missing.Count -gt 0) {
    Say 'Setup needs these free programs first. Nothing was changed.'
    $missing | ForEach-Object { Write-Output $_ }
    Write-Output '  Paste in each winget line above, wait for it to finish, then run setup again.'
    exit 1
}
# Release assets are immutable, so the voice model files are pinned by SHA-256.
# Fonts come from one fixed commit of google/fonts, and are pinned the same way.
$downloads = @(
    @{ url = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx'; path = 'models\kokoro-v1.0.onnx'; sha256 = '7D5DF8ECF7D4B1878015A32686053FD0EEBE2BC377234608764CC0EF3636A6C5' },
    @{ url = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin'; path = 'models\voices-v1.0.bin'; sha256 = 'BCA610B8308E8D99F32E6FE4197E7EC01679264EFED0CAC9140FE9C29F1FBF7D' },
    @{ url = 'https://raw.githubusercontent.com/google/fonts/d50d12f162efc7bde4ce60f64b03949c56c9f317/ofl/spacegrotesk/SpaceGrotesk%5Bwght%5D.ttf'; path = 'assets\fonts\SpaceGrotesk-Variable.ttf'; sha256 = 'ACAD6DE1FC93436F5C0F1F4137751EF04F1AEA3063E7036535970FFCFBD79F72' },
    @{ url = 'https://raw.githubusercontent.com/google/fonts/d50d12f162efc7bde4ce60f64b03949c56c9f317/ofl/spacegrotesk/OFL.txt'; path = 'assets\fonts\SpaceGrotesk-OFL.txt'; sha256 = '564CE565C371C5E5BBF286006565A7C9AA55A9F56E7CA58D56E05D649DD61A72' },
    @{ url = 'https://raw.githubusercontent.com/google/fonts/d50d12f162efc7bde4ce60f64b03949c56c9f317/ofl/ibmplexsans/IBMPlexSans%5Bwdth,wght%5D.ttf'; path = 'assets\fonts\IBMPlexSans-Variable.ttf'; sha256 = '3B031AA4216174205BD8471F88A49B91F093169E9E87BD5262242BC5967FE2E3' },
    @{ url = 'https://raw.githubusercontent.com/google/fonts/d50d12f162efc7bde4ce60f64b03949c56c9f317/ofl/ibmplexsans/OFL.txt'; path = 'assets\fonts\IBMPlexSans-OFL.txt'; sha256 = '7E6B2818EDBD8F6A01AE80641CC8F16A51080D08FB4E532BE3A0B6F74ADB07DA' }
)
if (-not $Apply) {
    foreach ($d in 'venv', 'models', 'models\whisper', 'assets\fonts', 'out', 'work', 'logs') { Say "create folder $(Join-Path $StudioHome $d) if needed" }
    Say "create Python 3.12 venv at $venv if missing"
    Say "upgrade pip and install packages from $requirements"
    foreach ($d in $downloads) {
        $hash = if ($d.sha256) { $d.sha256 } else { 'not pinned' }
        Say "download if needed $($d.url) -> $(Join-Path $StudioHome $d.path); SHA-256: $hash"
    }
    Say "download faster-whisper small.en to $(Join-Path $StudioHome 'models\whisper\small.en'); one fixed revision"
    Say 'load the voice and the transcriber once'
    return
}
try { (Get-Process -Id $PID).PriorityClass = 'BelowNormal' } catch { }

foreach ($d in 'venv', 'models', 'models\whisper', 'assets\fonts', 'out', 'work', 'logs') {
    New-Item -ItemType Directory -Force -Path (Join-Path $StudioHome $d) | Out-Null
}

if (-not (Test-Path $py)) {
    $base = $python[0]
    $baseArgs = @($python | Select-Object -Skip 1)
    Say "creating the Python 3.12 venv with $base"
    & $base @baseArgs -m venv $venv
    if ($LASTEXITCODE -ne 0) { throw "venv creation failed with $base" }
}

# A setup that was stopped halfway can leave a venv with no pip in it.
$ErrorActionPreference = 'Continue'
& $py -m pip --version 2>$null | Out-Null
$hasPip = $LASTEXITCODE -eq 0
$ErrorActionPreference = 'Stop'
if (-not $hasPip) {
    Say 'repairing the Python folder'
    & $py -m ensurepip --upgrade
    if ($LASTEXITCODE -ne 0) { throw "the Python folder could not be repaired. Delete $venv, then run setup again" }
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
$env:HF_HUB_DISABLE_SYMLINKS_WARNING = '1'
$whisperDir = Join-Path $StudioHome 'models\whisper\small.en'
& $py -c "import sys; from faster_whisper import download_model; download_model('small.en', output_dir=sys.argv[1], revision='d1d751a5f8271d482d14ca55d9e2deeebbae577f')" $whisperDir
if ($LASTEXITCODE -ne 0) { throw "whisper model download failed" }

Say "checking the voice and the transcriber load"
& $py -c "import sys, PIL; from kokoro_onnx import Kokoro; from faster_whisper import WhisperModel; Kokoro(sys.argv[1], sys.argv[2]).create('Ready.', voice='af_heart', lang='en-us'); WhisperModel(sys.argv[3], device='cpu', compute_type='int8'); print('both loaded')" (Join-Path $StudioHome 'models\kokoro-v1.0.onnx') (Join-Path $StudioHome 'models\voices-v1.0.bin') $whisperDir
if ($LASTEXITCODE -ne 0) { throw "the voice or the transcriber did not load. Run setup again; if it stops here again, send us the lines above" }

Say "ffmpeg: $ffmpeg"
Say "done: $StudioHome"
