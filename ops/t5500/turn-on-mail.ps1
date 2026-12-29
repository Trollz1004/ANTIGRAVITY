# Saves the mail key the date app sends with. Run turn-on-mail.cmd on the T5500.
# The key is typed by the owner, never shown, and kept in its own file outside
# the repo. No env file is read or changed. Without -Apply it only says what it
# would do.
param([switch]$Apply)

$ErrorActionPreference = 'Stop'
$folder = Join-Path $env:ProgramData 'Antigravity\secrets'
$file = Join-Path $folder 'resend-mail-key.txt'

if (-not $Apply) {
    Write-Host "Would ask for the Resend key and save it to $file"
    exit 0
}

Write-Host ''
Write-Host '  1. A web page opens. Sign in to Resend.' -ForegroundColor Yellow
Write-Host '  2. Click Create API Key. Pick Sending access. Copy the key.' -ForegroundColor Yellow
Write-Host '  3. Come back here. Right-click to paste, then press Enter.' -ForegroundColor Yellow
Write-Host '     Only stars show. That is normal.' -ForegroundColor Yellow
Write-Host ''
Start-Process 'https://resend.com/api-keys'

$secure = Read-Host -AsSecureString -Prompt '  Paste the key'
$key = (New-Object System.Management.Automation.PSCredential 'key', $secure).GetNetworkCredential().Password.Trim()
if (-not $key.StartsWith('re_')) {
    Write-Host '  That is not a Resend key. Nothing was saved. Run this again.' -ForegroundColor Red
    exit 1
}

New-Item -ItemType Directory -Force -Path $folder | Out-Null
# Lock an empty file first, then write the key, then swap it in. A failure
# leaves any older key as it was.
$new = Join-Path $folder ('mail-key-' + [Guid]::NewGuid().ToString('N') + '.tmp')
try {
    [IO.File]::WriteAllText($new, '')
    # Only this user, the system and administrators may read it.
    $me = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
    icacls.exe $new /inheritance:r /grant:r "*${me}:F" '*S-1-5-18:F' '*S-1-5-32-544:F' | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'the file could not be locked to your account' }
    [IO.File]::WriteAllText($new, $key)
    Move-Item -LiteralPath $new -Destination $file -Force
} catch {
    if (Test-Path -LiteralPath $new) { Remove-Item -LiteralPath $new -Force }
    Write-Host "  Not saved: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Write-Host '  Saved. Email turns on by itself in about 15 minutes.' -ForegroundColor Green
