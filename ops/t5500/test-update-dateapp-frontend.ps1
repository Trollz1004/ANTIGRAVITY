# test-update-dateapp-frontend.ps1 - runs update-dateapp-frontend.ps1 for real against a small
# stand-in site on spare ports: real git, npm, folder moves and processes. Touches nothing live.
# The stand-in's "guard" package decides whether a version dies on the live port, so the rollback
# after a package change is proven with an old version that does still work.
$ErrorActionPreference = 'Stop'
$Script   = Join-Path $PSScriptRoot 'update-dateapp-frontend.ps1'
$Root     = Join-Path $env:TEMP ('dateapp-swap-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
$Repo2    = Join-Path $Root 'repo'
$Fe       = Join-Path $Repo2 'domains\youandinotai.com\frontend'
$WorkDir  = Join-Path $Root 'work'
$LivePort = 43200
$SparePort = 43299
$env:DATEAPP_FRONTEND_WORKDIR = $WorkDir
. (Join-Path $PSScriptRoot 'keepalive.ps1') -FunctionsOnly -RepoPath $Repo2
$ErrorActionPreference = 'Stop'

$script:pass = 0; $script:fail = 0
function Check([string]$name, [bool]$ok, [string]$detail = '') {
    if ($ok) { $script:pass++; Write-Host "  [PASS] $name" } else { $script:fail++; Write-Host "  [FAIL] $name $detail" }
}
function Put([string]$rel, [string]$text) {
    $full = Join-Path $Fe $rel
    New-Item -ItemType Directory -Force -Path (Split-Path $full) | Out-Null
    [IO.File]::WriteAllText($full, $text)
}
# Git and npm write notes to stderr, which Windows PowerShell turns into errors under Stop.
function Run([string]$dir, [string]$line) {
    $p = Start-Process -FilePath cmd.exe -ArgumentList ('/d /c "' + $line + ' > "' + (Join-Path $Root 'run.log') + '" 2>&1"') -WorkingDirectory $dir -WindowStyle Hidden -PassThru -Wait
    if ($p.ExitCode -ne 0) { throw "$line failed: $(Get-Content (Join-Path $Root 'run.log') -Raw)" }
}
function Save-Version([string]$version, [string]$guard = '') {
    Put 'version.txt' $version
    if ($guard) {
        Put 'vendor\guard\package.json' ('{"name":"guard","version":"' + $guard + '.0.0","type":"module","main":"index.js"}')
        $body = if ($guard -eq '2') { "if (port === $LivePort) { console.error('guard 2 refuses the live port'); process.exit(3); }" } else { '' }
        Put 'vendor\guard\index.js' "export const release = '$guard'; export function check(port) { $body }"
        # Made in an empty folder: next to the installed packages npm would repeat the old versions.
        $tmp = Join-Path $Root ('lock-' + $version)
        New-Item -ItemType Directory -Force -Path $tmp | Out-Null
        foreach ($n in 'package.json', '.npmrc', 'vendor') { Copy-Item -LiteralPath (Join-Path $Fe $n) -Destination $tmp -Recurse }
        Run $tmp 'npm install --package-lock-only --no-audit --no-fund'
        Copy-Item -LiteralPath (Join-Path $tmp 'package-lock.json') -Destination $Fe -Force
    }
    Run $Repo2 'git add -A'
    Run $Repo2 ('git -c user.name=Test -c user.email=test@example.com commit -q -m v' + $version)
}
function Get-Page {
    try { return [string](Invoke-WebRequest -Uri ('http://' + [Net.IPAddress]::Loopback + ":$LivePort/") -UseBasicParsing -TimeoutSec 3).Content } catch { return '' }
}
function Wait-Page([string]$want, [int]$seconds = 20) {
    $end = (Get-Date).AddSeconds($seconds)
    while ((Get-Date) -lt $end) { if ((Get-Page) -match [regex]::Escape($want)) { return $true }; Start-Sleep -Milliseconds 300 }
    return $false
}
function Update-Site {
    $out = Join-Path $Root 'update.log'
    $p = Start-Process -FilePath powershell -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$Script`"", '-Apply', '-RepoPath', "`"$Repo2`"", '-Port', $LivePort, '-TestPort', $SparePort) -WindowStyle Hidden -PassThru -RedirectStandardOutput $out -RedirectStandardError ($out + '.err')
    $null = $p.Handle
    if (-not $p.WaitForExit(300000)) { throw 'the updater hung' }
    $text = (Get-Content $out -Raw) + (Get-Content ($out + '.err') -Raw)
    Write-Host ($text -replace '(?m)^', '      | ')
    if ($p.ExitCode -ne 0) { Get-ChildItem $WorkDir -File -Filter '*.log*' | Where-Object { $_.Length -gt 0 } | ForEach-Object { Write-Host "      > $($_.Name): $((Get-Content $_.FullName -Tail 12) -join ' / ')" } }
    return [pscustomobject]@{ Code = $p.ExitCode; Text = $text }
}
function Stop-Site { Get-NetTCPConnection -LocalPort $LivePort, $SparePort -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }; Start-Sleep 1 }

try {
    New-Item -ItemType Directory -Force -Path $Fe | Out-Null
    foreach ($d in 'content\blog', 'ops\fleet', 'ops\agents') { New-Item -ItemType Directory -Force -Path (Join-Path $Repo2 $d) | Out-Null; [IO.File]::WriteAllText((Join-Path $Repo2 "$d\keep.txt"), 'x') }
    [IO.File]::WriteAllText((Join-Path $Repo2 '.gitignore'), "node_modules`n/domains/youandinotai.com/frontend/dist`n.env`nlogs`n")
    Put 'package.json' '{"name":"stand-in","private":true,"type":"module","scripts":{"build":"node build.mjs"},"dependencies":{"guard":"file:vendor/guard","tsx":"file:vendor/tsx"}}'
    Put '.npmrc' 'install-links=true'
    Put 'server.ts' '// the stand-in tsx runs server.mjs'
    Put 'vendor\tsx\package.json' '{"name":"tsx","version":"1.0.0"}'
    # Like the real one, it runs the server in a child process.
    Put 'vendor\tsx\dist\cli.mjs' "import { spawn } from 'node:child_process'; spawn(process.execPath, ['server.mjs'], { stdio: 'inherit' }).on('exit', c => process.exit(c ?? 1));"
    Put 'build.mjs' @'
import fs from 'node:fs';
import { execSync } from 'node:child_process';
const v = fs.readFileSync('version.txt', 'utf8').trim();
// Main moves while this version is being built.
if (process.env.TEST_MOVE_MAIN) execSync('git -c user.name=Test -c user.email=test@example.com commit -q -a -m moved', { cwd: process.env.TEST_MOVE_MAIN });
const env = fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8').trim() : 'none';
fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist/assets', { recursive: true });
fs.writeFileSync(`dist/assets/index-${v}.js`, v);
fs.writeFileSync('dist/index.html', `<script src="/assets/index-${v}.js"></script> setting=${env}`);
'@
    Put 'server.mjs' @'
import fs from 'node:fs';
import http from 'node:http';
import { check, release } from 'guard';
const port = Number(process.env.PORT);
const page = fs.readFileSync('dist/index.html', 'utf8') + ` guard=${release}`;
check(port);
const until = process.env.DATEAPP_WAIT_FOR_PORT === '1' ? Date.now() + 60000 : 0;
const server = http.createServer((q, s) => { s.setHeader('content-type', 'text/html'); s.end(page); });
let said = false;
server.on('error', e => {
  if (e.code !== 'EADDRINUSE' || Date.now() >= until) throw e;
  if (!said) { said = true; console.log(`Ready, waiting for port ${port}`); }
  setTimeout(() => server.listen(port, '0.0.0.0'), 100);
});
server.listen(port, '0.0.0.0');
'@
    Run $Repo2 'git init -q'
    Save-Version 'one' '1'
    Put '.env' 'kept'

    Write-Host '-- 1. Nothing running yet, no packages'
    $r = Update-Site
    Check 'first version goes live' ($r.Code -eq 0 -and (Wait-Page 'index-one.js'))
    Check 'the trial had the helper files the live server loads' (Test-Path (Join-Path $WorkDir 'src\ops\agents\keep.txt'))
    Check 'untracked settings file reaches the build' ((Get-Page) -match 'setting=kept') (Get-Page)

    Write-Host '-- 2. Normal update, polled throughout'
    Save-Version 'two'
    $url = 'http://' + [Net.IPAddress]::Loopback + ":$LivePort/"
    $stop = Join-Path $Root 'stop-polling'
    $poll = Start-Job -ArgumentList $url, $stop { param($u, $s) $n = 0; $bad = 0; while (-not (Test-Path $s)) { $n++; try { $null = Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 3 } catch { $bad++ }; Start-Sleep -Milliseconds 50 }; "$n $bad" }
    while ($poll.State -eq 'NotStarted') { Start-Sleep -Milliseconds 100 }
    Start-Sleep 2
    $r = Update-Site
    [IO.File]::WriteAllText($stop, 'x'); $counts = ([string](Receive-Job $poll -Wait)).Split(' ')
    Check 'second version is live' ($r.Code -eq 0 -and (Wait-Page 'index-two.js'))
    Check "no failed visit in $($counts[0]) checks" ([int]$counts[0] -gt 20 -and [int]$counts[1] -le 1) "failed=$($counts[1])"

    Write-Host '-- 3. Two at once'
    $held = [IO.File]::Open((Join-Path $WorkDir 'build.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
    $r = Update-Site; $held.Dispose()
    Check 'the second run steps aside' ($r.Code -eq 0 -and $r.Text -match 'another side build')

    Write-Host '-- 3b. The new server file itself dies on the live port'
    # The hourly pull has already put that file in the repo, so the old pages need their own one back.
    $goodServer = [IO.File]::ReadAllText((Join-Path $Fe 'server.mjs'))
    # It dies once it has the port, so after the old one was stopped.
    Put 'server.mjs' $goodServer.Replace("server.on('error'", "server.on('listening', () => { if (port === $LivePort) process.exit(4); });`nserver.on('error'")
    Save-Version 'bad-server'
    $r = Update-Site
    Check 'the old version is back with its own server file' ($r.Code -eq 1 -and $r.Text -match 'the old version is back' -and (Wait-Page 'index-two.js')) (Get-Page)
    $servedFrom = [string](Get-FrontendServeFrom $Repo2)
    Check 'it runs from a copy with the old server file, and that place is written down' ($servedFrom -and [IO.File]::ReadAllText((Join-Path $servedFrom 'server.mjs')) -notmatch 'process\.exit\(4\)') "from=$servedFrom"
    Check 'the live pages and packages are still in place' ((Test-Path (Join-Path $Fe 'dist\index.html')) -and (Test-Path (Join-Path $Fe 'node_modules\guard\index.js')))
    Put 'server.mjs' $goodServer

    Write-Host '-- 4. New packages die on the live port'
    Save-Version 'three' '2'
    # A folder where the failure note goes: writing it fails, as it would on a full disk.
    Remove-Item -LiteralPath (Join-Path $WorkDir 'last-failed.txt') -Force -ErrorAction SilentlyContinue
    New-Item -ItemType Directory -Path (Join-Path $WorkDir 'last-failed.txt') | Out-Null
    Check 'the failure note has a folder in its way' (Test-Path -LiteralPath (Join-Path $WorkDir 'last-failed.txt') -PathType Container)
    $r = Update-Site
    Check 'old version is back even when the failure note cannot be written' ($r.Text -match 'the old version is back' -and (Wait-Page 'index-two.js') -and (Get-Page) -match 'guard=1') (Get-Page)
    Remove-Item -Recurse -Force (Join-Path $WorkDir 'last-failed.txt')
    if (-not (Get-Page)) { Restore-FrontendLeftBehind $Repo2 }
    $r = Update-Site
    Check 'old version is back with its old packages' ($r.Code -eq 1 -and $r.Text -match 'the old version is back' -and (Wait-Page 'index-two.js') -and (Get-Page) -match 'guard=1') (Get-Page)
    $r = Update-Site
    Check 'failed copies do not pile up' (@(Get-ChildItem $WorkDir -Directory -Filter 'failed-*').Count -le 2) "found $(@(Get-ChildItem $WorkDir -Directory -Filter 'failed-*').Count)"
    $script:Starts = 0
    function Start-Process { $script:Starts++ }
    $stale = [pscustomobject]@{ GitHead = (Get-GitCommit $Repo2); Reason = 'test' }
    (Get-Item (Join-Path $WorkDir 'last-failed.txt')).LastWriteTime = (Get-Date).AddMinutes(-40)
    Start-FrontendSideBuild $stale
    Check 'a version that failed live is not tried again after 40 minutes' ($script:Starts -eq 0)
    (Get-Item (Join-Path $WorkDir 'last-failed.txt')).LastWriteTime = (Get-Date).AddHours(-7)
    Start-FrontendSideBuild $stale
    Check 'it is tried again after 7 hours' ($script:Starts -eq 1)
    Remove-Item function:Start-Process

    Write-Host '-- 4b. Main moves during the build'
    Save-Version 'three-b' '3'
    Put 'version.txt' 'three-c'
    $env:TEST_MOVE_MAIN = $Repo2
    $r = Update-Site
    $env:TEST_MOVE_MAIN = $null
    Check 'an untried server file is not started' ($r.Code -eq 1 -and $r.Text -match 'main moved during the build' -and (Get-Page) -match 'index-two.js') (Get-Page)

    Write-Host '-- 5. The live package folder cannot be moved'
    Save-Version 'four' '3'
    $busy = [IO.File]::Open((Join-Path $Fe 'node_modules\guard\index.js'), 'Open', 'Read', 'Read')
    $r = Update-Site
    Check 'old version is started again' ($r.Code -eq 1 -and $r.Text -match 'the old version is back' -and (Wait-Page 'index-two.js')) (Get-Page)
    $busy.Dispose()

    Write-Host '-- 6. Power lost halfway through a swap'
    Stop-Site
    Remove-Item -Recurse -Force (Join-Path $WorkDir 'previous-*')
    [IO.Directory]::Move((Join-Path $Fe 'node_modules'), (Join-Path $WorkDir 'previous-node_modules'))
    [IO.Directory]::Move((Join-Path $Fe 'dist'), (Join-Path $WorkDir 'previous-dist'))
    [IO.File]::WriteAllText((Join-Path $WorkDir 'swapping'), 'x')
    Check 'a marker nobody holds does not delay the repair' (-not (Test-FrontendSwapping))
    $held = [IO.File]::Open((Join-Path $WorkDir 'build.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
    (Get-Item (Join-Path $WorkDir 'swapping')).LastWriteTime = (Get-Date).AddMinutes(-3)
    Check 'a slow swap that is still running is left alone' (Test-FrontendSwapping)
    $held.Dispose()
    Restore-FrontendLeftBehind $Repo2
    Check 'packages and site are put back' ((Test-Path (Join-Path $Fe 'node_modules\guard\index.js')) -and (Test-Path (Join-Path $Fe 'dist\index.html')))

    Write-Host '-- 7. The next good version still gets through'
    $r = Update-Site
    Check 'new packages and site are live' ($r.Code -eq 0 -and (Wait-Page 'index-four.js') -and (Get-Page) -match 'guard=3') (Get-Page)
    Check 'the note about the put-back copy is gone' (-not (Test-Path -LiteralPath (Join-Path $WorkDir 'serving-from.txt')))
} catch {
    $script:fail++
    Write-Host "  [FAIL] stopped early: $($_.Exception.Message) $($_.ScriptStackTrace)"
} finally {
    Stop-Site
    Remove-Item -Recurse -Force $Root -ErrorAction SilentlyContinue
}
Write-Host "Results: $($script:pass) passed, $($script:fail) failed"
exit $(if ($script:fail) { 1 } else { 0 })
