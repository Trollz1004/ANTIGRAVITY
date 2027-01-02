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
  // A made-up OneDrive folder, so the test never writes into the real one.
  const oneDriveDir = path.join(root, 'OneDrive', 'code-backups');
  fs.mkdirSync(path.dirname(oneDriveDir));
  return { root, repo, rcloneConfig, oneDriveDir };
}

function runRunner(fx, args) {
  return spawnSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', RUNNER, '-RepoPath', fx.repo, '-OneDriveDir', fx.oneDriveDir, ...args],
    { encoding: 'utf8', timeout: 120000, windowsHide: true, env: { ...process.env, RCLONE_CONFIG: fx.rcloneConfig } },
  );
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

test('an rclone failure is logged with rclone\'s own words and a FAILED line, instead of ending the run on its first stderr line', { skip: !rcloneFound }, () => {
  const fx = fixtureRepo();
  try {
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

test('today\'s bundle reaches OneDrive even when Google Drive fails, and only the newest 3 stay there', { skip: !rcloneFound }, () => {
  const fx = fixtureRepo();
  try {
    fs.mkdirSync(fx.oneDriveDir);
    for (const d of ['01', '02', '03']) fs.writeFileSync(path.join(fx.oneDriveDir, `repo-2000-01-${d}.bundle`), 'old');
    fs.writeFileSync(path.join(fx.oneDriveDir, 'keep.txt'), 'not a bundle');
    fs.writeFileSync(path.join(fx.oneDriveDir, 'repo-mine.bundle'), 'not made by this job');
    fs.writeFileSync(path.join(fx.oneDriveDir, 'repo-2000-01-04.bundle.tmp'), 'half a copy');
    const res = runRunner(fx, ['-Remote', 'nosuchremote']);
    assert.equal(res.status, 1, res.stdout + res.stderr);
    const bundles = path.join(fx.repo, 'ops', 'backups', 'cold-tier', 'bundles');
    const [today] = fs.readdirSync(bundles);
    assert.deepEqual(
      fs.readdirSync(fx.oneDriveDir).sort(),
      ['keep.txt', 'repo-2000-01-02.bundle', 'repo-2000-01-03.bundle', 'repo-mine.bundle', today].sort(),
    );
    assert.ok(fs.readFileSync(path.join(bundles, today)).equals(fs.readFileSync(path.join(fx.oneDriveDir, today))));
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('bundles with later dates never push out the copy just made', { skip: !rcloneFound }, () => {
  const fx = fixtureRepo();
  try {
    fs.mkdirSync(fx.oneDriveDir);
    for (const d of ['01', '02', '03']) fs.writeFileSync(path.join(fx.oneDriveDir, `repo-2999-01-${d}.bundle`), 'later');
    runRunner(fx, ['-Remote', 'nosuchremote']);
    const [today] = fs.readdirSync(path.join(fx.repo, 'ops', 'backups', 'cold-tier', 'bundles'));
    assert.deepEqual(fs.readdirSync(fx.oneDriveDir).sort(), [today, 'repo-2999-01-02.bundle', 'repo-2999-01-03.bundle']);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('a missing OneDrive folder is logged and Google Drive is still tried', { skip: !rcloneFound }, () => {
  const fx = fixtureRepo();
  try {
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
