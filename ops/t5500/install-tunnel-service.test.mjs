import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT_PATH = path.join(HERE, 'install-tunnel-service.ps1');
const KEEPALIVE_PATH = path.join(HERE, 'keepalive.ps1');
const FORBIDDEN_USERS = ['josh' + 'l', 'josh' + 'i'];
// A service name that cannot exist, so the print-only runs below look at nothing real.
const FAKE_SERVICE = 'AntigravityTunnelTest' + process.pid;

function runScript(args) {
  return spawnSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', SCRIPT_PATH, ...args],
    { encoding: 'utf8', timeout: 60000, windowsHide: true },
  );
}

function fakeInstall() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tunnel-service-'));
  const exe = path.join(dir, 'cloudflared.exe');
  const cfgDir = path.join(dir, '.cloudflared');
  fs.mkdirSync(cfgDir);
  fs.writeFileSync(exe, '');
  const cfg = path.join(cfgDir, 'config.yml');
  fs.writeFileSync(cfg, 'tunnel: not-a-real-tunnel\n');
  return { dir, exe, cfg };
}

test('install-tunnel-service.ps1 obeys the safety rules: prints by default, never opens env files, never prints config.yml, no user names, no windows or prompts', () => {
  const src = fs.readFileSync(SCRIPT_PATH, 'utf8');
  assert.match(src, /\[switch\]\$Apply/);
  assert.match(src, /if \(-not \$Apply\)/);
  assert.doesNotMatch(src, /Write-Host|Read-Host|Get-Credential|\.env\b/);
  assert.doesNotMatch(
    src,
    /Get-Content[^\n]*ConfigPath|Copy-Item|Set-Content -LiteralPath \$ConfigPath/,
    'config.yml is never read whole, copied or written',
  );
  assert.match(
    src,
    /Select-String -LiteralPath \$ConfigPath -Pattern [^\n]* -Quiet/,
    'only a yes or no comes out of config.yml',
  );
  for (const user of FORBIDDEN_USERS) {
    assert.ok(!src.toLowerCase().includes(`users\\${user}`), `no hardcoded user folder for ${user}`);
  }
  assert.match(src, /IsInRole\(\[Security\.Principal\.WindowsBuiltInRole\]::Administrator\)/);
  assert.match(src, /--no-autoupdate/);
  assert.match(
    src,
    /Set-Service -Name \$ServiceName -StartupType Disabled/,
    'a failed handover disables the service again',
  );
});

test('the service runs the same tunnel command the keepalive starts, so the keepalive recognises it', () => {
  const src = fs.readFileSync(SCRIPT_PATH, 'utf8');
  const keepalive = fs.readFileSync(KEEPALIVE_PATH, 'utf8');
  assert.match(
    keepalive,
    /'tunnel', '--config', \$CfConfig, '--no-autoupdate', '--logfile', \(Join-Path \$Repo 'logs\\cloudflared-t5500\.log'\), '--loglevel', 'info', 'run'/,
  );
  assert.match(src, /tunnel --config "\{1\}" --no-autoupdate --logfile "\{2\}" --loglevel info run/);
  assert.match(src, /Join-Path \$env:USERPROFILE '\.cloudflared\\config\.yml'/);
  assert.match(src, /Join-Path \$RepoPath 'logs\\cloudflared-t5500\.log'/);
});

test('without -Apply it prints the plan, changes nothing and shows no user folder', () => {
  const fx = fakeInstall();
  try {
    const res = runScript(['-ServiceName', FAKE_SERVICE, '-CloudflaredPath', fx.exe, '-ConfigPath', fx.cfg]);
    assert.equal(res.status, 0, res.stderr + res.stdout);
    assert.match(res.stdout, /Mode: DRY-RUN/);
    assert.match(res.stdout, /Service does not exist yet\./);
    assert.match(res.stdout, new RegExp(`Would create service '${FAKE_SERVICE}', start type Automatic`));
    assert.match(
      res.stdout,
      /tunnel --config ".*config\.yml" --no-autoupdate --logfile ".*cloudflared-t5500\.log" --loglevel info run/,
    );
    assert.match(res.stdout, /Would undo the service/);
    if (process.env.USERPROFILE) {
      assert.ok(
        !res.stdout.includes(process.env.USERPROFILE),
        'paths under the user folder print as %USERPROFILE% or %LOCALAPPDATA%',
      );
    }
    const probe = spawnSync('sc.exe', ['query', FAKE_SERVICE], { encoding: 'utf8', windowsHide: true });
    assert.notEqual(probe.status, 0, 'no service was created');
    assert.ok(!fs.existsSync(path.join(HERE, 'PAUSE')), 'the print-only run does not pause the keepalive');
  } finally {
    fs.rmSync(fx.dir, { recursive: true, force: true });
  }
});

test('-Remove without -Apply only says what it would remove', () => {
  const res = runScript(['-Remove', '-ServiceName', FAKE_SERVICE]);
  assert.equal(res.status, 0, res.stderr + res.stdout);
  assert.match(res.stdout, new RegExp(`Would stop and delete service '${FAKE_SERVICE}'`));
});

test('the keepalive heals through the Cloudflared service when it exists and keeps its process when trimming duplicates', () => {
  const src = fs.readFileSync(KEEPALIVE_PATH, 'utf8');
  const getSvc = src.match(/function Get-TunnelService \{[\s\S]*?\r?\n\}/);
  assert.ok(getSvc, 'Get-TunnelService exists');
  assert.match(getSvc[0], /Name='Cloudflared'/);
  assert.match(getSvc[0], /StartMode -ne 'Disabled'/);
  const dupes = src.match(/function Remove-DuplicateTunnels \{[\s\S]*?\r?\n\}/)[0];
  assert.match(dupes, /\$keepPid = if \(\$svc -and \$svc\.ProcessId/);
  const tunnelStage = src.match(/Key = 'tunnel'[\s\S]*?Key = 'hermes-gateway'/)[0];
  const svcBranch = tunnelStage.indexOf('if ($svc) {');
  const startProcess = tunnelStage.indexOf('Start-Process -FilePath $Cloudflared');
  assert.ok(svcBranch > 0 && startProcess > svcBranch, 'the service branch comes before the old Start-Process path');
  assert.match(tunnelStage, /Restart-Service -Name \$svc\.Name/);
  assert.match(tunnelStage, /Start-Service -Name \$svc\.Name/);
});
