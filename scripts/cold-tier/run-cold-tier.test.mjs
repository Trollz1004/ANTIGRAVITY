import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RUNNER = path.join(HERE, 'run-cold-tier.ps1');
const REGISTER = path.join(HERE, 'register-cold-tier-task.ps1');
const onWindows = process.platform === 'win32';
const wingetLinks = process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Links') : '';
const rcloneFound =
  onWindows &&
  spawnSync('rclone', ['version'], { env: { ...process.env, PATH: `${wingetLinks};${process.env.PATH}` }, windowsHide: true }).status === 0;

const OPENSSL = ['mingw64', 'usr']
  .map((d) => path.join(process.env.ProgramFiles ?? '', 'Git', d, 'bin', 'openssl.exe'))
  .find((f) => fs.existsSync(f));
const canLock = rcloneFound && Boolean(OPENSSL);

function fixtureRepo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cold-tier-'));
  const repo = path.join(root, 'repo');
  fs.mkdirSync(repo);
  const git = (...args) => spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', windowsHide: true });
  git('init', '-q');
  fs.writeFileSync(path.join(repo, 'README.md'), '# fixture\n');
  git('add', '.');
  git('-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-q', '-m', 'one');
  // An empty rclone config, so the test never reads the real one.
  const rcloneConfig = path.join(root, 'rclone.conf');
  fs.writeFileSync(rcloneConfig, '');
  // A made-up OneDrive folder, certificate and cloud, so the test never touches the real ones.
  const oneDriveDir = path.join(root, 'OneDrive', 'code-backups');
  fs.mkdirSync(path.dirname(oneDriveDir));
  const cert = path.join(root, 'recovery.crt');
  const key = path.join(root, 'recovery.key');
  const cloud = path.join(root, 'cloud');
  return { root, repo, rcloneConfig, oneDriveDir, cert, key, cloud };
}

function runRunner(fx, args) {
  return spawnSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', RUNNER, '-RepoPath', fx.repo, '-OneDriveDir', fx.oneDriveDir, '-RecoveryCert', fx.cert, ...args],
    { encoding: 'utf8', timeout: 120000, windowsHide: true, env: { ...process.env, RCLONE_CONFIG: fx.rcloneConfig } },
  );
}

function makeCert(fx) {
  const made = spawnSync(
    OPENSSL,
    ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', fx.key, '-out', fx.cert, '-subj', '/CN=test', '-days', '2'],
    { encoding: 'utf8', windowsHide: true },
  );
  assert.equal(made.status, 0, made.stderr);
}

// Every file under a folder, as paths relative to it.
function filesIn(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { recursive: true }).filter((f) => fs.statSync(path.join(dir, f)).isFile()).sort();
}

function lastLog(fx) {
  const dir = path.join(fx.repo, 'ops', 'backups', 'cold-tier', 'logs');
  const name = fs.readdirSync(dir).filter((f) => f.endsWith('.log')).sort().pop();
  return fs.readFileSync(path.join(dir, name), 'utf8');
}

test('the nightly task is registered hidden and without a signed-in user, so it never opens a window', () => {
  const src = fs.readFileSync(REGISTER, 'utf8');
  assert.match(src, /-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File/);
  assert.match(src, /New-ScheduledTaskSettingsSet `\r?\n\s+-Hidden `/);
  assert.match(src, /-LogonType S4U/);
  assert.doesNotMatch(src, /-LogonType Interactive/);
});

// A task name that cannot exist, so the print-only runs below look at nothing real.
const FAKE_TASK = 'AntigravityColdTierTest' + process.pid;

function runRegister(args) {
  return spawnSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', REGISTER, '-TaskName', FAKE_TASK, ...args],
    { encoding: 'utf8', timeout: 60000, windowsHide: true },
  );
}

test('the register script changes the machine only with -Apply, and checks for administrator before it does', () => {
  const src = fs.readFileSync(REGISTER, 'utf8');
  assert.match(src, /\[switch\] \$Apply/);
  const gate = src.indexOf('if (-not $Apply) {');
  assert.ok(gate > 0, 'a print-only branch exists');
  for (const call of ['Register-ScheduledTask', 'Unregister-ScheduledTask', 'IsInRole(']) {
    assert.ok(src.indexOf(call) > gate, `${call} comes after the print-only branch`);
  }
  const printOnly = src.slice(gate, src.indexOf('IsInRole('));
  assert.doesNotMatch(printOnly, /\$env:USERNAME/, 'the print-only run names the account, never expands it');
});

test('without -Apply the register script prints the task it would make and creates nothing', { skip: !onWindows }, () => {
  const res = runRegister(['-Time', '02:30']);
  assert.equal(res.status, 0, res.stdout + res.stderr);
  assert.match(res.stdout, /Mode: DRY-RUN/);
  assert.match(res.stdout, new RegExp(`task:\\s+${FAKE_TASK}`));
  assert.match(res.stdout, /trigger:\s+daily at 02:30/);
  assert.match(res.stdout, /command:\s+powershell\.exe -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File ".*run-cold-tier\.ps1"/);
  assert.match(res.stdout, /principal:\s+%USERDOMAIN%\\%USERNAME% \(S4U/);
  assert.match(res.stdout, new RegExp(`Would register scheduled task: ${FAKE_TASK}`));
  if (process.env.USERNAME) {
    assert.ok(!res.stdout.toLowerCase().includes(`\\${process.env.USERNAME.toLowerCase()}`), 'no account or user folder name is printed');
  }
  const probe = spawnSync('schtasks.exe', ['/Query', '/TN', FAKE_TASK], { encoding: 'utf8', windowsHide: true });
  assert.notEqual(probe.status, 0, 'no scheduled task was created');
});

test('-Unregister without -Apply only says what it would remove', { skip: !onWindows }, () => {
  const res = runRegister(['-Unregister']);
  assert.equal(res.status, 0, res.stdout + res.stderr);
  assert.match(res.stdout, /Mode: DRY-RUN/);
  assert.match(res.stdout, new RegExp(`Nothing to remove: no scheduled task named ${FAKE_TASK}`));
});

test('native programs never end the run through stderr: every git, tar and rclone call goes through Invoke-Native', () => {
  const src = fs.readFileSync(RUNNER, 'utf8');
  assert.doesNotMatch(src, /^\s*& (?:git|tar|rclone)\b/m, 'no direct native call left under ErrorActionPreference Stop');
  assert.match(src, /function Invoke-Native/);
  assert.match(src, /\$ErrorActionPreference = 'Continue'/);
  assert.match(src, /trap \{\r?\n\s+Write-Step \("FAILED: "/);
});

test('with -SkipRemote a small repo is bundled, verified and logged to the end, and an unfinished bundle from an earlier run is removed', { skip: !onWindows }, () => {
  const fx = fixtureRepo();
  try {
    const bundles = path.join(fx.repo, 'ops', 'backups', 'cold-tier', 'bundles');
    fs.mkdirSync(bundles, { recursive: true });
    fs.writeFileSync(path.join(bundles, 'repo-2000-01-01.bundle.tmp'), 'half written');
    const res = runRunner(fx, ['-SkipRemote']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const log = lastLog(fx);
    assert.match(log, /removing unfinished bundle from an earlier run: repo-2000-01-01\.bundle\.tmp/);
    assert.match(log, /verify: .*okay|verify: The bundle contains/);
    assert.match(log, /\[step 1\] bundle ready/);
    assert.match(log, /SkipRemote set/);
    assert.ok(!fs.existsSync(path.join(bundles, 'repo-2000-01-01.bundle.tmp')));
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('an rclone failure is logged with rclone\'s own words and a FAILED line, instead of ending the run on its first stderr line', { skip: !canLock }, () => {
  const fx = fixtureRepo();
  try {
    makeCert(fx);
    const res = runRunner(fx, ['-Remote', 'nosuchremote']);
    assert.equal(res.status, 1, res.stdout + res.stderr);
    const log = lastLog(fx);
    assert.match(log, /\[step 3\] rclone copy bundles -> nosuchremote:antigravity\/bundles\//);
    assert.match(log, /rclone\(bundles\): .+/, 'rclone\'s stderr lines are in the log');
    assert.match(log, /FAILED: rclone copy bundles failed with exit code [1-9]/);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('without a recovery certificate nothing is sent to any cloud', { skip: !canLock }, () => {
  const fx = fixtureRepo();
  try {
    fs.writeFileSync(fx.rcloneConfig, `[fake]\ntype = alias\nremote = ${fx.cloud}\n`);
    const res = runRunner(fx, ['-Remote', 'fake']);
    assert.equal(res.status, 1, res.stdout + res.stderr);
    assert.match(lastLog(fx), /FAILED: no recovery certificate/);
    assert.deepEqual(filesIn(path.dirname(fx.oneDriveDir)), []);
    assert.deepEqual(filesIn(fx.cloud), []);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('both clouds get locked files only, and the key opens them to the same bundle', { skip: !canLock }, () => {
  const fx = fixtureRepo();
  try {
    makeCert(fx);
    fs.writeFileSync(fx.rcloneConfig, `[fake]\ntype = alias\nremote = ${fx.cloud}\n`);
    const day = path.join(fx.repo, 'ops', 'hermes', 'out', '20000101');
    fs.mkdirSync(day, { recursive: true });
    fs.writeFileSync(path.join(day, 'a.txt'), 'day folder');
    const res = runRunner(fx, ['-Remote', 'fake']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const cloud = filesIn(fx.cloud);
    const oneDrive = filesIn(fx.oneDriveDir);
    assert.equal(cloud.length, 2, cloud.join());
    assert.equal(oneDrive.length, 1, oneDrive.join());
    for (const f of [...cloud, ...oneDrive]) assert.match(f, /\.locked$/);
    const bundle = oneDrive[0].replace(/\.locked$/, '');
    const original = fs.readFileSync(path.join(fx.repo, 'ops', 'backups', 'cold-tier', 'bundles', bundle));
    for (const locked of [path.join(fx.oneDriveDir, oneDrive[0]), path.join(fx.cloud, 'antigravity', 'bundles', oneDrive[0])]) {
      assert.ok(!fs.readFileSync(locked).includes('git bundle'), 'the locked file is not readable');
      const out = path.join(fx.root, 'opened');
      const opened = spawnSync(OPENSSL, ['cms', '-decrypt', '-binary', '-inform', 'DER', '-inkey', fx.key, '-in', locked, '-out', out], { windowsHide: true });
      assert.equal(opened.status, 0);
      assert.ok(fs.readFileSync(out).equals(original));
    }
    const dayFile = 'hermes-out-2000-01-01.tar.zst';
    const dayOut = path.join(fx.root, 'opened-day');
    const dayLocked = path.join(fx.cloud, 'antigravity', 'content', `${dayFile}.locked`);
    const openedDay = spawnSync(OPENSSL, ['cms', '-decrypt', '-binary', '-inform', 'DER', '-inkey', fx.key, '-in', dayLocked, '-out', dayOut], { windowsHide: true });
    assert.equal(openedDay.status, 0);
    assert.ok(fs.readFileSync(dayOut).equals(fs.readFileSync(path.join(fx.repo, 'ops', 'backups', 'cold-tier', 'content', dayFile))));
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('OneDrive gets its copy even when Google Drive fails, and only the newest 3 bundles stay there', { skip: !canLock }, () => {
  const fx = fixtureRepo();
  try {
    makeCert(fx);
    fs.mkdirSync(fx.oneDriveDir);
    for (const d of ['01', '02', '03']) fs.writeFileSync(path.join(fx.oneDriveDir, `repo-2000-01-${d}.bundle.locked`), 'old');
    fs.writeFileSync(path.join(fx.oneDriveDir, 'keep.txt'), 'not a bundle');
    fs.writeFileSync(path.join(fx.oneDriveDir, 'repo-mine.bundle.locked'), 'not made by this job');
    fs.writeFileSync(path.join(fx.oneDriveDir, 'repo-2000-01-04.bundle.locked.tmp'), 'half a copy');
    const res = runRunner(fx, ['-Remote', 'nosuchremote']);
    assert.equal(res.status, 1, res.stdout + res.stderr);
    const [today] = filesIn(path.join(fx.repo, 'ops', 'backups', 'cold-tier', 'locked', 'bundles'));
    assert.deepEqual(
      filesIn(fx.oneDriveDir),
      ['keep.txt', 'repo-2000-01-02.bundle.locked', 'repo-2000-01-03.bundle.locked', 'repo-mine.bundle.locked', today].sort(),
    );
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('bundles with later dates never push out today\'s copy', { skip: !canLock }, () => {
  const fx = fixtureRepo();
  try {
    makeCert(fx);
    fs.mkdirSync(fx.oneDriveDir);
    for (const d of ['01', '02', '03']) fs.writeFileSync(path.join(fx.oneDriveDir, `repo-2999-01-${d}.bundle.locked`), 'later');
    runRunner(fx, ['-Remote', 'nosuchremote']);
    const [today] = filesIn(path.join(fx.repo, 'ops', 'backups', 'cold-tier', 'locked', 'bundles'));
    assert.deepEqual(filesIn(fx.oneDriveDir), [today, 'repo-2999-01-02.bundle.locked', 'repo-2999-01-03.bundle.locked']);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('on Google Drive, bundles past 14 days go, locked or not, and everything else stays', { skip: !canLock }, () => {
  const fx = fixtureRepo();
  try {
    makeCert(fx);
    fs.writeFileSync(fx.rcloneConfig, `[fake]\ntype = alias\nremote = ${fx.cloud}\n`);
    const dir = path.join(fx.cloud, 'antigravity', 'bundles');
    fs.mkdirSync(dir, { recursive: true });
    const old = new Date(Date.now() - 20 * 86400000);
    for (const f of ['repo-2000-01-01.bundle', 'repo-2000-01-02.bundle.locked', 'keep.txt', 'repo-mine.bundle.locked']) {
      fs.writeFileSync(path.join(dir, f), 'old');
      fs.utimesSync(path.join(dir, f), old, old);
    }
    const res = runRunner(fx, ['-Remote', 'fake']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const [today] = filesIn(path.join(fx.repo, 'ops', 'backups', 'cold-tier', 'locked', 'bundles'));
    assert.deepEqual(filesIn(dir), ['keep.txt', 'repo-mine.bundle.locked', today].sort());
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('a missing OneDrive folder is logged and Google Drive is still tried', { skip: !canLock }, () => {
  const fx = fixtureRepo();
  try {
    makeCert(fx);
    fs.rmdirSync(path.dirname(fx.oneDriveDir));
    const res = runRunner(fx, ['-Remote', 'nosuchremote']);
    assert.equal(res.status, 1, res.stdout + res.stderr);
    const log = lastLog(fx);
    assert.match(log, /\[step 3a\] OneDrive copy FAILED: no OneDrive folder/);
    assert.match(log, /\[step 3\] rclone copy bundles/);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});
