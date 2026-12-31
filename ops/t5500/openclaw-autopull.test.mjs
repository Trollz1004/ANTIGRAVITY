import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..', '..');
const SCRIPT_PATH = path.join(HERE, 'openclaw-autopull.ps1');
const INSTALL_SCRIPT_PATH = path.join(HERE, 'install-openclaw-autopull.ps1');
const LOCAL_BIND_HOST = ['127', '0', '0', '1'].join('.');
const ALT_LOOPBACK_HOST = ['127', '0', '0', '2'].join('.');

const FORBIDDEN_USERS = ['josh' + 'l', 'josh' + 'i', 'NSFW_' + 'BOTS'];
const HARDCODED_USER_PATH_RE = new RegExp(
  `(?:[A-Za-z]:\\\\+Users\\\\+|/Users/)(?:${FORBIDDEN_USERS.join('|')})\\b`,
  'i',
);

function git(cwd, args) {
  return execFileSync('git', ['-c', 'core.autocrlf=false', ...args], {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      GIT_TERMINAL_PROMPT: '0',
      GIT_AUTHOR_NAME: 'Test Author',
      GIT_AUTHOR_EMAIL: 'test@example.com',
      GIT_COMMITTER_NAME: 'Test Author',
      GIT_COMMITTER_EMAIL: 'test@example.com',
    },
  }).trim();
}

function writeRepoFile(repoDir, relPath, content) {
  const fullPath = path.join(repoDir, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
}

function createGitFixture(initialFiles = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'openclaw-autopull-'));
  const originDir = path.join(root, 'origin.git');
  const seedDir = path.join(root, 'seed');
  const cloneDir = path.join(root, 'clone');

  fs.mkdirSync(originDir, { recursive: true });
  git(originDir, ['init', '--bare', '-q']);

  fs.mkdirSync(seedDir, { recursive: true });
  git(seedDir, ['init', '-q']);
  git(seedDir, ['checkout', '-q', '-b', 'main']);

  const defaultFiles = {
    'README.md': '# fixture\n',
    'odysseus/note.txt': 'baseline\n',
    'domains/youandinotai.com/backend/app/main.py': 'print("v1")\n',
    'domains/youandinotai.com/frontend/src/App.tsx': 'export const App = () => "v1";\n',
    'ops/domains-server/server.mjs': 'export const v = 1;\n',
    'domains/onlinerecycle.net/index.html': '<html>v1</html>\n',
    'domains/dream-online.net/index.html': '<html>v1</html>\n',
    'mission-os/server.mjs': 'export const mos = 1;\n',
    'ops/t5500/keepalive.ps1': '# keepalive v1\n',
    ...initialFiles,
  };

  for (const [rel, body] of Object.entries(defaultFiles)) {
    writeRepoFile(seedDir, rel, body);
  }
  git(seedDir, ['add', '.']);
  git(seedDir, ['commit', '-q', '-m', 'initial commit']);
  git(seedDir, ['remote', 'add', 'origin', originDir]);
  git(seedDir, ['push', '-q', '-u', 'origin', 'main']);

  git(root, ['clone', '-q', '--branch', 'main', originDir, cloneDir]);

  return { root, originDir, seedDir, cloneDir };
}

function pushUpstreamCommit(seedDir, filesMap, message = 'upstream update') {
  for (const [rel, body] of Object.entries(filesMap)) {
    writeRepoFile(seedDir, rel, body);
  }
  git(seedDir, ['add', '.']);
  git(seedDir, ['commit', '-q', '-m', message]);
  git(seedDir, ['push', '-q', 'origin', 'main']);
  return git(seedDir, ['rev-parse', 'HEAD']);
}

function runAutopull(repoPath, extraArgs = [], extraEnv = {}) {
  return spawnSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-ExecutionPolicy',
      'Bypass',
      '-File',
      SCRIPT_PATH,
      '-RepoPath',
      repoPath,
      ...extraArgs,
    ],
    {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      timeout: 20000,
      windowsHide: true,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', ...extraEnv },
    },
  );
}

function runAutopullAsync(repoPath, extraArgs = [], extraEnv = {}) {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      'powershell.exe',
      [
        '-NoProfile',
        '-NonInteractive',
        '-ExecutionPolicy',
        'Bypass',
        '-File',
        SCRIPT_PATH,
        '-RepoPath',
        repoPath,
        ...extraArgs,
      ],
      {
        cwd: REPO_ROOT,
        windowsHide: true,
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0', ...extraEnv },
      },
    );
    let stdout = '';
    let stderr = '';
    proc.stdout.setEncoding('utf8');
    proc.stderr.setEncoding('utf8');
    proc.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    proc.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    proc.on('error', reject);
    proc.on('close', (status) => {
      resolve({ status, stdout, stderr });
    });
  });
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, LOCAL_BIND_HOST, () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close((err) => (err ? reject(err) : resolve(port)));
    });
    srv.on('error', reject);
  });
}

function waitForPortListen(port, timeoutMs = 8000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tryConnect = () => {
      const sock = net.connect({ host: LOCAL_BIND_HOST, port }, () => {
        sock.destroy();
        resolve();
      });
      sock.on('error', () => {
        sock.destroy();
        if (Date.now() - start >= timeoutMs) {
          reject(new Error(`Timed out waiting for listener on port ${port}`));
        } else {
          setTimeout(tryConnect, 100);
        }
      });
    };
    tryConnect();
  });
}

test('openclaw-autopull.ps1 exists and obeys static safety rules: pull-only, no Write-Host, no prompts, no hardcoded usernames, no .env reads, UTF-8 no-BOM writes', () => {
  assert.ok(fs.existsSync(SCRIPT_PATH), 'ops/t5500/openclaw-autopull.ps1 must exist');
  const rawBytes = fs.readFileSync(SCRIPT_PATH);
  assert.equal(
    rawBytes[0] === 0xef && rawBytes[1] === 0xbb && rawBytes[2] === 0xbf,
    false,
    'openclaw-autopull.ps1 must be UTF-8 without BOM',
  );

  const src = rawBytes.toString('utf8');
  assert.doesNotMatch(src, /\bWrite-Host\b/i, 'Script must never use Write-Host');
  assert.doesNotMatch(src, /\bRead-Host\b/i, 'Script must never prompt for interactive input');
  assert.doesNotMatch(src, /git\s+[^\r\n]*\b(?:commit|push)\b/i, 'Script must never git commit or git push');
  assert.doesNotMatch(src, /git\s+[^\r\n]*\breset\s+--hard\b/i, 'Script must never run git reset --hard');
  assert.doesNotMatch(src, /Set-Content[^\r\n]*-Encoding\s+UTF8/i, 'Script must not use Set-Content -Encoding UTF8');
  assert.match(src, /WriteAllText[\s\S]*?UTF8Encoding\s+\$false/, 'Script must write JSON with UTF8Encoding($false)');
  assert.doesNotMatch(src, HARDCODED_USER_PATH_RE, 'Script must not contain hardcoded user folder names');
  assert.doesNotMatch(
    src,
    /(?:Get-Content|Import-Csv|ReadAllText|ReadAllLines|Select-String|StreamReader)[^\r\n]*\.env\b/i,
    'Script must never open .env files',
  );
});

test(
  'openclaw-autopull.ps1 skips a disabled Mission Control task (Mission OS placed on another node): no restart, no wait, no PAUSE-AUTOPULL',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    const fxDry = createGitFixture();
    const deadPort = await getFreePort();
    const taskName = 'ANTIGRAVITY Test Mission Control';
    // -TestTaskState exists for tests only; the scheduled task never passes it.
    const disabled = ['-TestTaskState', 'Disabled'];
    try {
      const newHead = pushUpstreamCommit(fx.seedDir, { 'mission-os/server.mjs': 'export const mos = 2;\n' });
      pushUpstreamCommit(fxDry.seedDir, { 'mission-os/server.mjs': 'export const mos = 2;\n' });

      const started = Date.now();
      const res = await runAutopullAsync(
        fx.cloneDir,
        [
          '-Apply',
          '-SkipProcessStop',
          '-MissionControlTask',
          taskName,
          '-MissionControlPort',
          String(deadPort),
          '-NodeHost',
          LOCAL_BIND_HOST,
          '-FallbackHost',
          LOCAL_BIND_HOST,
          '-WaitTimeoutSeconds',
          '4',
          '-PollIntervalMs',
          '200',
          ...disabled,
        ],
      );
      assert.equal(res.status, 0, `apply failed: ${res.stderr}\n${res.stdout}`);
      assert.match(res.stdout, new RegExp(`Skipped task '${taskName}' because it is disabled on this node`));
      assert.doesNotMatch(res.stdout, /FAILED/);
      assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), newHead, 'the pull itself must still happen');
      assert.equal(fs.existsSync(path.join(fx.cloneDir, 'ops', 't5500', 'PAUSE-AUTOPULL')), false);
      assert.ok(Date.now() - started < 60000);

      const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
      const recFile = fs.readdirSync(logDir).filter((f) => f.endsWith('.json')).sort().pop();
      const record = JSON.parse(fs.readFileSync(path.join(logDir, recFile), 'utf8'));
      assert.equal(record.status, 'LIVE');
      const mos = record.changedServices.find((s) => s.service === 'mission-os');
      assert.equal(mos.taskStatus, 'task-disabled');
      assert.equal(mos.status, 'SKIPPED');
      assert.match(mos.note, /disabled on this node/);
      assert.equal(mos.portAnswered, undefined, 'a skipped task is never waited on');

      const dry = await runAutopullAsync(fxDry.cloneDir, ['-MissionControlTask', taskName, ...disabled]);
      assert.equal(dry.status, 0, `dry-run failed: ${dry.stderr}\n${dry.stdout}`);
      assert.match(dry.stdout, new RegExp(`Would skip scheduled task '${taskName}' because it is disabled on this node`));
      assert.doesNotMatch(dry.stdout, new RegExp(`Would restart scheduled task '${taskName}'`));
    } finally {
      fs.rmSync(fx.root, { recursive: true, force: true });
      fs.rmSync(fxDry.root, { recursive: true, force: true });
    }
  },
);

test(
  'openclaw-autopull.ps1 reads each task state from the task itself: no environment variable can make it skip a restart',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    const taskName = 'ANTIGRAVITY Test Unregistered Mission Control';
    try {
      pushUpstreamCommit(fx.seedDir, { 'mission-os/server.mjs': 'export const mos = 3;\n' });
      const dry = await runAutopullAsync(fx.cloneDir, ['-MissionControlTask', taskName], {
        AUTOPULL_SIMULATE_TASK_STATE: 'Disabled',
      });
      assert.equal(dry.status, 0, `dry-run failed: ${dry.stderr}\n${dry.stdout}`);
      assert.match(dry.stdout, new RegExp(`Would restart scheduled task '${taskName}'`));
      assert.doesNotMatch(dry.stdout, /Would skip scheduled task/);

      const src = fs.readFileSync(SCRIPT_PATH, 'utf8');
      assert.doesNotMatch(src, /AUTOPULL_SIMULATE_TASK_STATE/);
      assert.match(src, /\[string\]\$TestTaskState\s*=\s*''/, 'the test hook is a script parameter that defaults to off');
    } finally {
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  },
);

test('openclaw-autopull.ps1 does nothing when ops\\t5500\\PAUSE-AUTOPULL exists', { concurrency: true }, async () => {
  const fx = createGitFixture();
  try {
    const oldHead = git(fx.cloneDir, ['rev-parse', 'HEAD']);
    pushUpstreamCommit(fx.seedDir, {
      'domains/youandinotai.com/backend/app/main.py': 'print("v2")\n',
    });

    writeRepoFile(fx.cloneDir, 'ops/t5500/PAUSE-AUTOPULL', 'paused\n');

    const res = await runAutopullAsync(fx.cloneDir, ['-Apply', '-SkipProcessStop']);
    assert.equal(res.status, 0, `Expected exit 0 when paused, got ${res.status}: ${res.stderr}\n${res.stdout}`);
    assert.match(res.stdout, /PAUSE-AUTOPULL/i);

    const afterHead = git(fx.cloneDir, ['rev-parse', 'HEAD']);
    assert.equal(afterHead, oldHead, 'HEAD must not change when PAUSE-AUTOPULL exists');

    const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
    assert.equal(fs.existsSync(logDir), true, 'logs\\autopull must exist to record autopull-skips.log when paused');
    assert.equal(
      fs.readdirSync(logDir).filter((f) => f.endsWith('.json')).length,
      0,
      'No pull JSON record may be written when paused',
    );
    const skipLogPath = path.join(logDir, 'autopull-skips.log');
    assert.equal(fs.existsSync(skipLogPath), true, 'autopull-skips.log must be written when paused');
    const skipLines = fs.readFileSync(skipLogPath, 'utf8').trim().split(/\r?\n/);
    assert.equal(skipLines.length, 1);
    assert.match(skipLines[0], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z\s+SKIP:.*PAUSE-AUTOPULL/i);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test(
  'openclaw-autopull.ps1 does nothing when origin/main is not straight ahead of HEAD (equal, behind, or diverged)',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    try {
      const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
      const skipLogPath = path.join(logDir, 'autopull-skips.log');

      // 1. Equal: origin/main === HEAD
      const baseHead = git(fx.cloneDir, ['rev-parse', 'HEAD']);
      const equalRes = await runAutopullAsync(fx.cloneDir, ['-Apply', '-SkipProcessStop']);
      assert.equal(equalRes.status, 0, `Expected exit 0 when up-to-date: ${equalRes.stderr}\n${equalRes.stdout}`);
      assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), baseHead);
      assert.equal(fs.existsSync(skipLogPath), true, 'autopull-skips.log must be written when already at HEAD');
      assert.equal(fs.readdirSync(logDir).filter((f) => f.endsWith('.json')).length, 0);

      // 2. Ahead locally (origin/main is behind HEAD)
      writeRepoFile(fx.cloneDir, 'local-only.txt', 'local commit\n');
      git(fx.cloneDir, ['add', 'local-only.txt']);
      git(fx.cloneDir, ['commit', '-q', '-m', 'local ahead commit']);
      const localAheadHead = git(fx.cloneDir, ['rev-parse', 'HEAD']);

      const aheadRes = await runAutopullAsync(fx.cloneDir, ['-Apply', '-SkipProcessStop']);
      assert.equal(aheadRes.status, 0, `Expected exit 0 when local is ahead: ${aheadRes.stderr}\n${aheadRes.stdout}`);
      assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), localAheadHead);
      assert.equal(fs.readdirSync(logDir).filter((f) => f.endsWith('.json')).length, 0);

      // 3. Diverged: upstream also has a new commit while local has an unpushed commit
      pushUpstreamCommit(fx.seedDir, {
        'domains/youandinotai.com/backend/app/main.py': 'print("v2-upstream")\n',
      });
      const divergedRes = await runAutopullAsync(fx.cloneDir, ['-Apply', '-SkipProcessStop']);
      assert.equal(
        divergedRes.status,
        0,
        `Expected exit 0 when diverged: ${divergedRes.stderr}\n${divergedRes.stdout}`,
      );
      assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), localAheadHead, 'Diverged HEAD must remain untouched');
      assert.equal(fs.readdirSync(logDir).filter((f) => f.endsWith('.json')).length, 0);

      const skipLines = fs.readFileSync(skipLogPath, 'utf8').trim().split(/\r?\n/);
      assert.equal(skipLines.length, 3, 'Expected 3 timestamped SKIP lines in autopull-skips.log');
      assert.match(skipLines[0], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z\s+SKIP:.*already at HEAD/i);
      assert.match(skipLines[1], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z\s+SKIP:.*not straight ahead/i);
      assert.match(skipLines[2], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z\s+SKIP:.*not straight ahead/i);
    } finally {
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  },
);

test(
  'openclaw-autopull.ps1 does nothing when a tracked local change touches a file the pull would change, but allows unrelated tracked changes',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    try {
      const oldHead = git(fx.cloneDir, ['rev-parse', 'HEAD']);
      pushUpstreamCommit(fx.seedDir, {
        'domains/youandinotai.com/backend/app/main.py': 'print("v2-from-origin")\n',
      });

      // Dirty tracked file overlapping with incoming pull
      writeRepoFile(fx.cloneDir, 'domains/youandinotai.com/backend/app/main.py', 'print("dirty-local")\n');

      const conflictRes = await runAutopullAsync(fx.cloneDir, ['-Apply', '-SkipProcessStop']);
      assert.equal(
        conflictRes.status,
        0,
        `Expected exit 0 on overlapping local change: ${conflictRes.stderr}\n${conflictRes.stdout}`,
      );
      assert.match(conflictRes.stdout, /domains\/youandinotai\.com\/backend\/app\/main\.py/);
      assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), oldHead, 'HEAD must not move when tracked change overlaps');
      assert.equal(
        fs.readFileSync(path.join(fx.cloneDir, 'domains/youandinotai.com/backend/app/main.py'), 'utf8'),
        'print("dirty-local")\n',
        'Local tracked modification must not be overwritten or reset',
      );
      const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
      const skipLogPath = path.join(logDir, 'autopull-skips.log');
      assert.equal(fs.existsSync(skipLogPath), true, 'autopull-skips.log must be written on overlapping local change');
      assert.equal(fs.readdirSync(logDir).filter((f) => f.endsWith('.json')).length, 0);
      const skipLines = fs.readFileSync(skipLogPath, 'utf8').trim().split(/\r?\n/);
      assert.equal(skipLines.length, 1);
      assert.match(
        skipLines[0],
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z\s+SKIP:.*tracked local change touches file\(s\)/i,
      );

      // Restore overlapping file, dirty an unrelated tracked file (like odysseus/note.txt)
      git(fx.cloneDir, ['checkout', '--', 'domains/youandinotai.com/backend/app/main.py']);
      writeRepoFile(fx.cloneDir, 'odysseus/note.txt', 'unrelated local edit\n');

      const dryRes = await runAutopullAsync(fx.cloneDir);
      assert.equal(
        dryRes.status,
        0,
        `Expected dry-run exit 0 with unrelated tracked edit: ${dryRes.stderr}\n${dryRes.stdout}`,
      );
      assert.match(dryRes.stdout, /8000/);
      assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), oldHead, 'Dry-run without -Apply must not advance HEAD');
    } finally {
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  },
);

test(
  'openclaw-autopull.ps1 maps changed paths to services accurately and without -Apply only prints what it would do',
  { concurrency: true },
  async () => {
    // Case A: Frontend-only change -> needs no service restart action
    const fxFrontend = createGitFixture();
    try {
      const oldHead = git(fxFrontend.cloneDir, ['rev-parse', 'HEAD']);
      pushUpstreamCommit(fxFrontend.seedDir, {
        'domains/youandinotai.com/frontend/src/App.tsx': 'export const App = () => "v2";\n',
      });

      const dryFrontend = await runAutopullAsync(fxFrontend.cloneDir);
      assert.equal(dryFrontend.status, 0, `Frontend dry-run failed: ${dryFrontend.stderr}\n${dryFrontend.stdout}`);
      assert.match(dryFrontend.stdout, /DRY-RUN/i);
      assert.match(dryFrontend.stdout, /git merge --ff-only [0-9a-f]{40}/i);
      assert.match(dryFrontend.stdout, /keepalive rebuilds/i);
      assert.doesNotMatch(dryFrontend.stdout, /stop-port:8000|stop-port:9160|ANTIGRAVITY Mission Control/i);
      assert.equal(git(fxFrontend.cloneDir, ['rev-parse', 'HEAD']), oldHead);
    } finally {
      fs.rmSync(fxFrontend.root, { recursive: true, force: true });
    }

    // Case A2: Only tests and backend notes changed -> nothing restarts and nothing is rebuilt
    const fxTests = createGitFixture();
    try {
      pushUpstreamCommit(fxTests.seedDir, {
        'domains/youandinotai.com/backend/tests/test_more.py': 'def test_more():\n    pass\n',
        'domains/youandinotai.com/backend/NOTES.md': 'notes\n',
        'domains/youandinotai.com/frontend/src/__tests__/page.test.tsx': 'export {};\n',
        'domains/youandinotai.com/frontend/server.bind.test.mjs': 'export {};\n',
      });
      const dryTests = await runAutopullAsync(fxTests.cloneDir);
      assert.equal(dryTests.status, 0, `Tests-only dry-run failed: ${dryTests.stderr}\n${dryTests.stdout}`);
      assert.doesNotMatch(dryTests.stdout, /stop-port:8000|keepalive rebuilds/i);
    } finally {
      fs.rmSync(fxTests.root, { recursive: true, force: true });
    }

    // Case B: All mapped paths changed -> port 8000, port 9160 (deduped across 3 folders), ANTIGRAVITY Mission Control, ANTIGRAVITY T5500 Keepalive
    const fxAll = createGitFixture();
    try {
      const oldHead = git(fxAll.cloneDir, ['rev-parse', 'HEAD']);
      const newHead = pushUpstreamCommit(fxAll.seedDir, {
        'domains/youandinotai.com/backend/app/main.py': 'print("v2")\n',
        'ops/domains-server/server.mjs': 'export const v = 2;\n',
        'domains/onlinerecycle.net/index.html': '<html>v2</html>\n',
        'domains/dream-online.net/index.html': '<html>v2</html>\n',
        'mission-os/server.mjs': 'export const mos = 2;\n',
        'ops/t5500/keepalive.ps1': '# keepalive v2\n',
        'domains/youandinotai.com/frontend/src/App.tsx': 'export const App = () => "v2";\n',
      });

      const dryAll = await runAutopullAsync(fxAll.cloneDir);
      assert.equal(dryAll.status, 0, `All-services dry-run failed: ${dryAll.stderr}\n${dryAll.stdout}`);
      assert.match(dryAll.stdout, /DRY-RUN/i);
      assert.match(dryAll.stdout, /git merge --ff-only [0-9a-f]{40}/i);
      assert.match(dryAll.stdout, /8000/);
      assert.match(dryAll.stdout, /9160/);
      assert.match(dryAll.stdout, /ANTIGRAVITY Mission Control/);
      assert.match(dryAll.stdout, /ANTIGRAVITY T5500 Keepalive/);
      assert.match(dryAll.stdout, /192\.168\.0\.15/);
      assert.match(dryAll.stdout, /youandinotai\.com/);
      assert.match(dryAll.stdout, /api\.youandinotai\.com\/health/);
      assert.match(dryAll.stdout, /onlinerecycle\.net/);
      assert.match(dryAll.stdout, /shoot-page\.mjs/);
      assert.equal(git(fxAll.cloneDir, ['rev-parse', 'HEAD']), oldHead, 'Without -Apply must not pull');
      assert.notEqual(oldHead, newHead);
      assert.equal(fs.existsSync(path.join(fxAll.cloneDir, 'logs', 'autopull')), false);
    } finally {
      fs.rmSync(fxAll.root, { recursive: true, force: true });
    }
  },
);

test(
  'openclaw-autopull.ps1 with -Apply waits for restarted services on their port, checks public addresses by content, and takes one picture of each changed public page with ops/eyes/shoot-page.mjs into logs\\autopull beside the JSON record',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    const backendPort = await getFreePort();
    const domainsPort = await getFreePort();
    const frontendPort = await getFreePort();
    const publicPort = await getFreePort();

    // Stub ops/eyes/shoot-page.mjs in the clone so we verify openclaw-autopull invokes ops/eyes/shoot-page.mjs headlessly into logs\autopull
    const stubShootPage = [
      "import fs from 'node:fs';",
      "import path from 'node:path';",
      'const args = process.argv.slice(2);',
      'const flags = {};',
      'for (let i = 0; i < args.length; i += 1) {',
      "  if (args[i].startsWith('--')) {",
      '    const k = args[i].slice(2);',
      "    const v = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : 'true';",
      '    flags[k] = v;',
      '  }',
      '}',
      "const outDir = flags.out || flags.output || '.';",
      "const name = flags.name || flags.prefix || 'shot';",
      'fs.mkdirSync(outDir, { recursive: true });',
      'const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);',
      'const pngPath = path.join(outDir, `${name}.png`);',
      'fs.writeFileSync(pngPath, pngHeader);',
      'console.log(JSON.stringify({ picture: pngPath, url: flags.url || flags.route || "" }));',
    ].join('\n');
    writeRepoFile(fx.seedDir, 'ops/eyes/shoot-page.mjs', stubShootPage);
    git(fx.seedDir, ['add', '.']);
    git(fx.seedDir, ['commit', '-q', '-m', 'add shoot-page stub']);
    git(fx.seedDir, ['push', '-q', 'origin', 'main']);
    git(fx.cloneDir, ['pull', '-q', '--ff-only', 'origin', 'main']);

    // Start a real hidden Node child process owning backendPort so -Apply stops it
    const oldOwner = spawn(
      process.execPath,
      [
        '-e',
        `const net = require('node:net'); const s = net.createServer(); s.listen(${backendPort}, '${LOCAL_BIND_HOST}', () => {}); setInterval(() => {}, 1000);`,
      ],
      {
        stdio: 'ignore',
        windowsHide: true,
      },
    );

    const replacementServers = [];
    const publicServer = http.createServer((req, res) => {
      const u = req.url || '/';
      if (u.startsWith('/public/youandinotai')) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' });
        res.end(
          '<!DOCTYPE html><html><head><script src="/assets/index-live2.js"></script></head><body>YouAndINotAI</body></html>',
        );
        return;
      }
      if (u.startsWith('/public/api-health')) {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' });
        res.end(JSON.stringify({ status: 'ok', db_connected: true }));
        return;
      }
      if (u.startsWith('/public/onlinerecycle/health')) {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' });
        res.end(
          JSON.stringify({
            service: 'domains-server',
            sites: ['dream-online.net', 'untilnokidinneed.com', 'onlinerecycle.net'],
            nodeLight: 'green',
            missingEnvCount: 0,
            bookingNotices: 'on',
            bookingNoticesStatus: 'booking notices: on',
            unnotifiedBookings: 0,
          }),
        );
        return;
      }
      if (u.startsWith('/public/onlinerecycle')) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' });
        res.end('<!DOCTYPE html><html><body>OnlineRecycle electronics pickup</body></html>');
        return;
      }
      res.writeHead(404, { Connection: 'close' });
      res.end('not found');
    });

    await new Promise((resolve) => publicServer.listen(publicPort, LOCAL_BIND_HOST, resolve));

    const replacementChildren = [];
    // When oldOwner exits (killed by openclaw-autopull.ps1), simulate keepalive bringing backendPort, domainsPort, and frontendPort back after 250ms in new child processes
    oldOwner.on('exit', () => {
      setTimeout(() => {
        try {
          const headAfterPull = git(fx.cloneDir, ['rev-parse', 'HEAD']);
          writeRepoFile(fx.cloneDir, 'domains/youandinotai.com/frontend/dist/build-commit.txt', `${headAfterPull}\n`);
        } catch {}
        for (const [port, body] of [
          [backendPort, JSON.stringify({ status: 'ok', db_connected: true })],
          [domainsPort, JSON.stringify({ status: 'ok', service: 'domains-server' })],
          [frontendPort, '<!DOCTYPE html><html><script src="/assets/index-live2.js"></script></html>'],
        ]) {
          const child = spawn(
            process.execPath,
            [
              '-e',
              `const http = require('node:http'); const body = ${JSON.stringify(body)}; const srv = http.createServer((_req, res) => { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' }); res.end(body); }); srv.listen(${port}, '${LOCAL_BIND_HOST}'); setInterval(() => {}, 1000);`,
            ],
            { stdio: 'ignore', windowsHide: true },
          );
          replacementChildren.push(child);
        }
      }, 250);
    });

    try {
      await waitForPortListen(backendPort);

      const oldCommit = git(fx.cloneDir, ['rev-parse', 'HEAD']);
      const newCommit = pushUpstreamCommit(fx.seedDir, {
        'domains/youandinotai.com/backend/app/main.py': 'print("v2-live")\n',
        'domains/youandinotai.com/frontend/src/App.tsx': 'export const App = () => "v2-live";\n',
        'domains/onlinerecycle.net/index.html': '<html>OnlineRecycle v2-live</html>\n',
      });

      const publicBase = `http://${LOCAL_BIND_HOST}:${publicPort}`;
      const applyRes = await runAutopullAsync(fx.cloneDir, [
        '-Apply',
        '-NodeHost',
        LOCAL_BIND_HOST,
        '-BackendPort',
        String(backendPort),
        '-DomainsPort',
        String(domainsPort),
        '-FrontendPort',
        String(frontendPort),
        '-PublicWebUrl',
        `${publicBase}/public/youandinotai`,
        '-PublicApiHealthUrl',
        `${publicBase}/public/api-health`,
        '-PublicRecycleUrl',
        `${publicBase}/public/onlinerecycle`,
        '-WaitTimeoutSeconds',
        '10',
        '-PollIntervalMs',
        '150',
      ]);
      assert.equal(applyRes.status, 0, `-Apply failed (${applyRes.status}): ${applyRes.stderr}\n${applyRes.stdout}`);

      const currentHead = git(fx.cloneDir, ['rev-parse', 'HEAD']);
      assert.equal(currentHead, newCommit, 'HEAD must advance to origin/main after -Apply');

      // PAUSE-AUTOPULL must NOT exist when services came back and passed public content checks
      assert.equal(
        fs.existsSync(path.join(fx.cloneDir, 'ops', 't5500', 'PAUSE-AUTOPULL')),
        false,
        'PAUSE-AUTOPULL must not be created when all services and public checks pass',
      );

      const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
      assert.ok(fs.existsSync(logDir), 'logs\\autopull directory must exist after -Apply');
      const files = fs.readdirSync(logDir);
      const records = files.filter((f) => f.endsWith('.json'));
      const pictures = files.filter((f) => f.endsWith('.png'));

      assert.equal(records.length, 1, `Expected 1 JSON record under logs\\autopull, found ${JSON.stringify(records)}`);
      assert.equal(
        pictures.length,
        2,
        `Expected 2 PNG pictures (one for youandinotai.com, one for onlinerecycle.net) beside the JSON record, found ${JSON.stringify(pictures)}`,
      );

      const recordPath = path.join(logDir, records[0]);
      const rawBuf = fs.readFileSync(recordPath);
      assert.equal(
        rawBuf[0] === 0xef && rawBuf[1] === 0xbb && rawBuf[2] === 0xbf,
        false,
        'JSON record must be UTF-8 with no BOM',
      );

      const record = JSON.parse(rawBuf.toString('utf8'));
      assert.ok(record.time && !Number.isNaN(Date.parse(record.time)), `Expected valid ISO time, got ${record.time}`);
      assert.equal(record.oldCommit, oldCommit);
      assert.equal(record.newCommit, newCommit);
      assert.equal(record.status, 'LIVE');
      assert.ok(Array.isArray(record.changedServices), 'changedServices must be an array');
      assert.ok(Array.isArray(record.publicChecks), 'publicChecks must be an array');
      assert.equal(
        record.publicChecks.every((c) => c.passed === true),
        true,
        'All public content checks must pass',
      );
    } finally {
      try {
        oldOwner.kill('SIGKILL');
      } catch {}
      for (const c of replacementChildren) {
        try {
          c.kill('SIGKILL');
        } catch {}
      }
      for (const s of replacementServers) {
        try {
          s.closeAllConnections?.();
          s.close();
        } catch {}
      }
      try {
        publicServer.closeAllConnections?.();
        publicServer.close();
      } catch {}
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  },
);

test(
  'openclaw-autopull.ps1 writes FAILED in the record, creates ops\\t5500\\PAUSE-AUTOPULL, and does not roll back code when a service does not come back',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    const deadPort = await getFreePort();

    try {
      const oldCommit = git(fx.cloneDir, ['rev-parse', 'HEAD']);
      const newCommit = pushUpstreamCommit(fx.seedDir, {
        'domains/youandinotai.com/backend/app/main.py': 'print("v2-broken-startup")\n',
      });

      const applyRes = await runAutopullAsync(fx.cloneDir, [
        '-Apply',
        '-SkipProcessStop',
        '-NodeHost',
        LOCAL_BIND_HOST,
        '-BackendPort',
        String(deadPort),
        '-PublicApiHealthUrl',
        `http://${LOCAL_BIND_HOST}:${deadPort}/health`,
        '-WaitTimeoutSeconds',
        '1',
        '-PollIntervalMs',
        '200',
      ]);

      // Code must NOT be rolled back by itself
      const currentHead = git(fx.cloneDir, ['rev-parse', 'HEAD']);
      assert.equal(currentHead, newCommit, 'openclaw-autopull.ps1 must NOT roll back code by itself on failure');
      assert.notEqual(currentHead, oldCommit);

      // ops\t5500\PAUSE-AUTOPULL must be created so the next pass does not make it worse
      const pausePath = path.join(fx.cloneDir, 'ops', 't5500', 'PAUSE-AUTOPULL');
      assert.equal(
        fs.existsSync(pausePath),
        true,
        'ops\\t5500\\PAUSE-AUTOPULL must be created when a service fails to come back',
      );

      // Record in logs\autopull must contain FAILED
      const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
      assert.ok(fs.existsSync(logDir), 'logs\\autopull directory must exist after failed -Apply');
      const records = fs.readdirSync(logDir).filter((f) => f.endsWith('.json'));
      assert.equal(records.length, 1, `Expected 1 JSON record under logs\\autopull, found ${JSON.stringify(records)}`);

      const recordRaw = fs.readFileSync(path.join(logDir, records[0]), 'utf8');
      assert.match(recordRaw, /FAILED/, 'JSON record must contain FAILED');
      const record = JSON.parse(recordRaw);
      assert.equal(record.status, 'FAILED');
      assert.equal(record.oldCommit, oldCommit);
      assert.equal(record.newCommit, newCommit);
      assert.match(`${applyRes.stdout}\n${applyRes.stderr}`, /FAILED/i);
    } finally {
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  },
);

test(
  'install-openclaw-autopull.ps1 prints the hourly scheduled task "ANTIGRAVITY OpenClaw Autopull" by default and registers only with -Apply',
  { concurrency: true },
  () => {
    assert.ok(fs.existsSync(INSTALL_SCRIPT_PATH), 'ops/t5500/install-openclaw-autopull.ps1 must exist');
    const rawBytes = fs.readFileSync(INSTALL_SCRIPT_PATH);
    assert.equal(
      rawBytes[0] === 0xef && rawBytes[1] === 0xbb && rawBytes[2] === 0xbf,
      false,
      'install-openclaw-autopull.ps1 must be UTF-8 without BOM',
    );

    const src = rawBytes.toString('utf8');
    assert.doesNotMatch(src, /\bWrite-Host\b/i, 'Installer must never use Write-Host');
    assert.doesNotMatch(src, /\bRead-Host\b/i, 'Installer must never prompt for interactive input');
    assert.doesNotMatch(src, HARDCODED_USER_PATH_RE, 'Installer must not contain hardcoded user folder names');
    assert.match(src, /ANTIGRAVITY OpenClaw Autopull/, 'Installer must define task name ANTIGRAVITY OpenClaw Autopull');

    const dryRes = spawnSync(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', INSTALL_SCRIPT_PATH],
      {
        cwd: REPO_ROOT,
        encoding: 'utf8',
        timeout: 15000,
        windowsHide: true,
      },
    );
    assert.equal(dryRes.status, 0, `Installer dry-run failed (${dryRes.status}): ${dryRes.stderr}\n${dryRes.stdout}`);
    assert.match(dryRes.stdout, /ANTIGRAVITY OpenClaw Autopull/);
    assert.match(dryRes.stdout, /DRY-RUN/i);
    assert.match(dryRes.stdout, /openclaw-autopull\.ps1/);
    assert.match(dryRes.stdout, /New-TimeSpan\s+-Hours\s+1|hourly/i);
    assert.match(dryRes.stdout, /New-ScheduledTaskPrincipal/);
    assert.match(dryRes.stdout, /-RunLevel\s+Highest/);
    assert.match(dryRes.stdout, /ANTIGRAVITY T5500 Keepalive/);
    assert.match(dryRes.stdout, /Register-ScheduledTask[\s\S]*?-Principal/);
  },
);

test(
  'openclaw-autopull.ps1 tries NodeHost then 127.0.0.1 on the same port, records which address answered, checks api.youandinotai.com/health for status, and records merged pull request numbers between oldCommit and newCommit',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    const backendPort = await getFreePort();
    const publicPort = await getFreePort();

    // Listen ONLY on 127.0.0.1 (LOCAL_BIND_HOST), NOT on ALT_LOOPBACK_HOST (simulating a service bound only to 127.0.0.1 while NodeHost is 192.168.0.15)
    const localApiServer = http.createServer((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' });
      res.end(JSON.stringify({ status: 'listening-on-loopback-only' }));
    });
    const publicServer = http.createServer((req, res) => {
      if ((req.url || '').startsWith('/health')) {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' });
        // Contains 'status', intentionally omits 'ok' and 'db_connected' to prove expectedContent is 'status'
        res.end(JSON.stringify({ status: 'healthy' }));
        return;
      }
      res.writeHead(404, { Connection: 'close' });
      res.end('not found');
    });

    await new Promise((resolve) => localApiServer.listen(backendPort, LOCAL_BIND_HOST, resolve));
    await new Promise((resolve) => publicServer.listen(publicPort, LOCAL_BIND_HOST, resolve));

    try {
      const oldCommit = git(fx.cloneDir, ['rev-parse', 'HEAD']);
      pushUpstreamCommit(
        fx.seedDir,
        { 'domains/youandinotai.com/backend/app/main.py': 'print("v2-pr-481")\n' },
        '[2026-11-20] Date app API route update, by Gemini 4 Argon (High) (#481)',
      );
      const newCommit = pushUpstreamCommit(
        fx.seedDir,
        { 'domains/youandinotai.com/backend/app/main.py': 'print("v3-pr-482")\n' },
        'Merge pull request #482 from Trollz1004/ai/inbox/api-tune',
      );

      const applyRes = await runAutopullAsync(fx.cloneDir, [
        '-Apply',
        '-SkipProcessStop',
        '-NodeHost',
        ALT_LOOPBACK_HOST,
        '-BackendPort',
        String(backendPort),
        '-PublicApiHealthUrl',
        `http://${LOCAL_BIND_HOST}:${publicPort}/health`,
        '-WaitTimeoutSeconds',
        '2',
        '-PollIntervalMs',
        '100',
      ]);

      assert.equal(
        applyRes.status,
        0,
        `Expected exit 0 when 127.0.0.1 fallback and public health pass, got ${applyRes.status}: ${applyRes.stderr}\n${applyRes.stdout}`,
      );
      assert.equal(
        fs.existsSync(path.join(fx.cloneDir, 'ops', 't5500', 'PAUSE-AUTOPULL')),
        false,
        'PAUSE-AUTOPULL must not exist when fallback port and public check pass',
      );

      const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
      const records = fs.readdirSync(logDir).filter((f) => f.endsWith('.json'));
      assert.equal(records.length, 1);
      const record = JSON.parse(fs.readFileSync(path.join(logDir, records[0]), 'utf8'));

      assert.equal(record.status, 'LIVE');
      assert.equal(record.oldCommit, oldCommit);
      assert.equal(record.newCommit, newCommit);
      assert.deepEqual(
        record.pullRequests,
        [481, 482],
        'JSON record must list merged PR numbers between oldCommit and newCommit',
      );

      const apiSvc = record.changedServices.find((s) => s.service === 'date-app-api');
      assert.ok(apiSvc, 'date-app-api must be present in changedServices');
      assert.equal(apiSvc.portAnswered, true);
      assert.equal(
        apiSvc.portHost,
        LOCAL_BIND_HOST,
        'portHost must record the host that actually answered (127.0.0.1)',
      );
      assert.equal(apiSvc.answeredHost, LOCAL_BIND_HOST, 'answeredHost must record 127.0.0.1');
      assert.equal(
        apiSvc.answeredAddress,
        `${LOCAL_BIND_HOST}:${backendPort}`,
        'answeredAddress must record 127.0.0.1:<port>',
      );
      assert.equal(apiSvc.expectedContent, 'status', 'date-app-api public check expectedContent must be status');
      assert.equal(apiSvc.publicCheckPassed, true);
    } finally {
      try {
        localApiServer.closeAllConnections?.();
        localApiServer.close();
      } catch {}
      try {
        publicServer.closeAllConnections?.();
        publicServer.close();
      } catch {}
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  },
);

test(
  'openclaw-autopull.ps1 writes FAILED and PAUSE-AUTOPULL only when both the local check and the public check fail',
  { concurrency: true },
  async () => {
    // Case 1: Local check fails (neither NodeHost nor 127.0.0.1 answers), but public content check passes -> LIVE, no PAUSE-AUTOPULL
    const fxPublicOnly = createGitFixture();
    const deadLocalPort = await getFreePort();
    const publicPort = await getFreePort();
    const publicServer = http.createServer((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' });
      res.end(JSON.stringify({ status: 'ok' }));
    });
    await new Promise((resolve) => publicServer.listen(publicPort, LOCAL_BIND_HOST, resolve));

    try {
      pushUpstreamCommit(
        fxPublicOnly.seedDir,
        { 'domains/youandinotai.com/backend/app/main.py': 'print("v2-public-ok")\n' },
        'Fix API health (#490)',
      );

      const resPubOnly = await runAutopullAsync(fxPublicOnly.cloneDir, [
        '-Apply',
        '-SkipProcessStop',
        '-NodeHost',
        ALT_LOOPBACK_HOST,
        '-BackendPort',
        String(deadLocalPort),
        '-PublicApiHealthUrl',
        `http://${LOCAL_BIND_HOST}:${publicPort}/health`,
        '-WaitTimeoutSeconds',
        '1',
        '-PollIntervalMs',
        '150',
      ]);

      assert.equal(
        resPubOnly.status,
        0,
        `Expected LIVE (exit 0) when public check passes even if local check fails, got ${resPubOnly.status}: ${resPubOnly.stdout}`,
      );
      assert.equal(
        fs.existsSync(path.join(fxPublicOnly.cloneDir, 'ops', 't5500', 'PAUSE-AUTOPULL')),
        false,
        'PAUSE-AUTOPULL must not be written when public check passes',
      );
      const logDir1 = path.join(fxPublicOnly.cloneDir, 'logs', 'autopull');
      const rec1 = JSON.parse(
        fs.readFileSync(
          path.join(
            logDir1,
            fs.readdirSync(logDir1).find((f) => f.endsWith('.json')),
          ),
          'utf8',
        ),
      );
      assert.equal(rec1.status, 'LIVE');
      assert.equal(rec1.pausedAutopull, false);
      assert.deepEqual(rec1.pullRequests, [490]);
      assert.equal(rec1.changedServices[0].portAnswered, false);
      assert.equal(rec1.changedServices[0].publicCheckPassed, true);
      assert.equal(rec1.changedServices[0].status, 'LIVE');
    } finally {
      try {
        publicServer.closeAllConnections?.();
        publicServer.close();
      } catch {}
      fs.rmSync(fxPublicOnly.root, { recursive: true, force: true });
    }

    // Case 2: Local check passes (127.0.0.1 answers), but public check fails -> LIVE, no PAUSE-AUTOPULL
    const fxLocalOnly = createGitFixture();
    const liveLocalPort = await getFreePort();
    const deadPublicPort = await getFreePort();
    const localServer = http.createServer((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' });
      res.end(JSON.stringify({ status: 'ok' }));
    });
    await new Promise((resolve) => localServer.listen(liveLocalPort, LOCAL_BIND_HOST, resolve));

    try {
      pushUpstreamCommit(
        fxLocalOnly.seedDir,
        { 'domains/youandinotai.com/backend/app/main.py': 'print("v2-local-ok")\n' },
        'Fix API local (#491)',
      );

      const resLocalOnly = await runAutopullAsync(fxLocalOnly.cloneDir, [
        '-Apply',
        '-SkipProcessStop',
        '-NodeHost',
        ALT_LOOPBACK_HOST,
        '-BackendPort',
        String(liveLocalPort),
        '-PublicApiHealthUrl',
        `http://${LOCAL_BIND_HOST}:${deadPublicPort}/health`,
        '-WaitTimeoutSeconds',
        '1',
        '-PollIntervalMs',
        '150',
      ]);

      assert.equal(
        resLocalOnly.status,
        0,
        `Expected LIVE (exit 0) when local check passes even if public check fails, got ${resLocalOnly.status}: ${resLocalOnly.stdout}`,
      );
      assert.equal(
        fs.existsSync(path.join(fxLocalOnly.cloneDir, 'ops', 't5500', 'PAUSE-AUTOPULL')),
        false,
        'PAUSE-AUTOPULL must not be written when local check passes',
      );
      const logDir2 = path.join(fxLocalOnly.cloneDir, 'logs', 'autopull');
      const rec2 = JSON.parse(
        fs.readFileSync(
          path.join(
            logDir2,
            fs.readdirSync(logDir2).find((f) => f.endsWith('.json')),
          ),
          'utf8',
        ),
      );
      assert.equal(rec2.status, 'LIVE');
      assert.equal(rec2.pausedAutopull, false);
      assert.deepEqual(rec2.pullRequests, [491]);
      assert.equal(rec2.changedServices[0].portAnswered, true);
      assert.equal(rec2.changedServices[0].answeredHost, LOCAL_BIND_HOST);
      assert.equal(rec2.changedServices[0].publicCheckPassed, false);
      assert.equal(rec2.changedServices[0].status, 'LIVE');
    } finally {
      try {
        localServer.closeAllConnections?.();
        localServer.close();
      } catch {}
      fs.rmSync(fxLocalOnly.root, { recursive: true, force: true });
    }
  },
);

test(
  'openclaw-autopull.ps1 records port owner pid and start time before and after, and counts a restart only when the id changed and the new start time is after the pull',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    const domainsPort = await getFreePort();
    const publicPort = await getFreePort();

    const oldOwner = spawn(
      process.execPath,
      [
        '-e',
        `const http = require('node:http'); const srv = http.createServer((_req, res) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ service: 'domains-server' })); }); srv.listen(${domainsPort}, '${LOCAL_BIND_HOST}'); setInterval(() => {}, 1000);`,
      ],
      { stdio: 'ignore', windowsHide: true },
    );

    const publicServer = http.createServer((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' });
      res.end(
        JSON.stringify({
          service: 'domains-server',
          sites: ['dream-online.net', 'untilnokidinneed.com', 'onlinerecycle.net'],
          nodeLight: 'green',
          missingEnvCount: 0,
          bookingNotices: 'on',
          bookingNoticesStatus: 'booking notices: on',
          unnotifiedBookings: 0,
        }),
      );
    });
    await new Promise((resolve) => publicServer.listen(publicPort, LOCAL_BIND_HOST, resolve));

    let newOwner = null;
    oldOwner.on('exit', () => {
      setTimeout(() => {
        newOwner = spawn(
          process.execPath,
          [
            '-e',
            `const http = require('node:http'); const srv = http.createServer((_req, res) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ service: 'domains-server', restarted: true })); }); srv.listen(${domainsPort}, '${LOCAL_BIND_HOST}'); setInterval(() => {}, 1000);`,
          ],
          { stdio: 'ignore', windowsHide: true },
        );
      }, 200);
    });

    // Pre-spawn a process BEFORE the second pull that waits to bind domainsPort until newOwner exits,
    // proving that a PID change whose process start time is BEFORE the pull does NOT count as a restart.
    let prePullSpawnedOwner = null;

    try {
      await waitForPortListen(domainsPort);
      // Ensure oldOwner start time is clearly before the pull
      await new Promise((r) => setTimeout(r, 250));

      pushUpstreamCommit(
        fx.seedDir,
        { 'ops/domains-server/server.mjs': 'export const v = 2;\n' },
        'Update domains-server (#501)',
      );

      const res = await runAutopullAsync(fx.cloneDir, [
        '-Apply',
        '-NodeHost',
        LOCAL_BIND_HOST,
        '-DomainsPort',
        String(domainsPort),
        '-PublicRecycleUrl',
        `http://${LOCAL_BIND_HOST}:${publicPort}/public/onlinerecycle`,
        '-WaitTimeoutSeconds',
        '6',
        '-PollIntervalMs',
        '100',
      ]);

      assert.equal(res.status, 0, `Expected exit 0 on proven restart: ${res.stderr}\n${res.stdout}`);
      const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
      const recFile = fs.readdirSync(logDir).find((f) => f.endsWith('.json'));
      const record = JSON.parse(fs.readFileSync(path.join(logDir, recFile), 'utf8'));

      assert.equal(record.status, 'LIVE');
      const domSvc = record.changedServices.find((s) => s.service === 'domains-server');
      assert.ok(domSvc, 'domains-server must be in changedServices');
      assert.equal(domSvc.beforePid, oldOwner.pid, 'beforePid must record the pre-pull process id');
      assert.ok(
        domSvc.beforeStartTime && !Number.isNaN(Date.parse(domSvc.beforeStartTime)),
        `beforeStartTime must be a valid ISO timestamp, got ${domSvc.beforeStartTime}`,
      );
      assert.ok(newOwner && newOwner.pid, 'newOwner child process must have started');
      assert.equal(domSvc.afterPid, newOwner.pid, 'afterPid must record the post-pull process id');
      assert.notEqual(domSvc.afterPid, domSvc.beforePid, 'afterPid must differ from beforePid');
      assert.ok(
        domSvc.afterStartTime && !Number.isNaN(Date.parse(domSvc.afterStartTime)),
        `afterStartTime must be a valid ISO timestamp, got ${domSvc.afterStartTime}`,
      );
      assert.ok(
        Date.parse(domSvc.afterStartTime) > Date.parse(domSvc.beforeStartTime),
        `afterStartTime (${domSvc.afterStartTime}) must be after beforeStartTime (${domSvc.beforeStartTime})`,
      );
      assert.ok(
        domSvc.pullTime && Date.parse(domSvc.afterStartTime) > Date.parse(domSvc.pullTime),
        `afterStartTime (${domSvc.afterStartTime}) must be after pullTime (${domSvc.pullTime})`,
      );
      assert.equal(domSvc.restarted, true, 'restarted must be true when pid changed and start time is after pull');
      assert.equal(domSvc.status, 'LIVE');

      // Case 2: A process started BEFORE the pull takes over the port after newOwner is stopped ->
      // pid changed, but afterStartTime is before pullTime, so restarted must be false and status FAILED-TO-RESTART
      prePullSpawnedOwner = spawn(
        process.execPath,
        [
          '-e',
          `const http = require('node:http'); const srv = http.createServer((_req, res) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ service: 'domains-server' })); }); const tryListen = () => { srv.listen(${domainsPort}, '${LOCAL_BIND_HOST}'); }; srv.on('error', () => setTimeout(tryListen, 80)); setTimeout(tryListen, 80); setInterval(() => {}, 1000);`,
        ],
        { stdio: 'ignore', windowsHide: true },
      );
      await new Promise((r) => setTimeout(r, 300));

      pushUpstreamCommit(
        fx.seedDir,
        { 'ops/domains-server/server.mjs': 'export const v = 3;\n' },
        'Update domains-server pre-started (#505)',
      );

      const resPreStarted = await runAutopullAsync(fx.cloneDir, [
        '-Apply',
        '-NodeHost',
        LOCAL_BIND_HOST,
        '-DomainsPort',
        String(domainsPort),
        '-PublicRecycleUrl',
        `http://${LOCAL_BIND_HOST}:${publicPort}/public/onlinerecycle`,
        '-WaitTimeoutSeconds',
        '4',
        '-PollIntervalMs',
        '100',
      ]);

      assert.equal(resPreStarted.status, 0);
      assert.equal(fs.existsSync(path.join(fx.cloneDir, 'ops', 't5500', 'PAUSE-AUTOPULL')), false);
      const recordsAll = fs
        .readdirSync(logDir)
        .filter((f) => f.endsWith('.json'))
        .sort();
      const record2 = JSON.parse(fs.readFileSync(path.join(logDir, recordsAll[recordsAll.length - 1]), 'utf8'));
      const domSvc2 = record2.changedServices.find((s) => s.service === 'domains-server');
      assert.equal(domSvc2.beforePid, newOwner.pid);
      assert.equal(domSvc2.afterPid, prePullSpawnedOwner.pid);
      assert.notEqual(domSvc2.afterPid, domSvc2.beforePid, 'pid changed to prePullSpawnedOwner');
      assert.ok(
        Date.parse(domSvc2.afterStartTime) <= Date.parse(domSvc2.pullTime),
        `Expected pre-started owner afterStartTime (${domSvc2.afterStartTime}) <= pullTime (${domSvc2.pullTime})`,
      );
      assert.equal(domSvc2.restarted, false, 'restarted must be false when new owner started before the pull');
      assert.equal(domSvc2.status, 'FAILED-TO-RESTART');
      assert.equal(record2.status, 'FAILED-TO-RESTART');
    } finally {
      try {
        oldOwner.kill('SIGKILL');
      } catch {}
      try {
        newOwner?.kill('SIGKILL');
      } catch {}
      try {
        prePullSpawnedOwner?.kill('SIGKILL');
      } catch {}
      try {
        publicServer.closeAllConnections?.();
        publicServer.close();
      } catch {}
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  },
);

test(
  'openclaw-autopull.ps1 records "restart refused: access denied" and marks the service FAILED-TO-RESTART (not LIVE) without pausing when Stop-Process is refused',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    const domainsPort = await getFreePort();
    const publicPort = await getFreePort();

    const sessionZeroOwner = spawn(
      process.execPath,
      [
        '-e',
        `const http = require('node:http'); const srv = http.createServer((_req, res) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ service: 'domains-server', oldCode: true })); }); srv.listen(${domainsPort}, '${LOCAL_BIND_HOST}'); setInterval(() => {}, 1000);`,
      ],
      { stdio: 'ignore', windowsHide: true },
    );

    const publicServer = http.createServer((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' });
      res.end(
        JSON.stringify({
          service: 'domains-server',
          sites: ['dream-online.net', 'untilnokidinneed.com', 'onlinerecycle.net'],
          nodeLight: 'green',
          missingEnvCount: 0,
          bookingNotices: 'on',
          bookingNoticesStatus: 'booking notices: on',
          unnotifiedBookings: 0,
        }),
      );
    });
    await new Promise((resolve) => publicServer.listen(publicPort, LOCAL_BIND_HOST, resolve));

    try {
      await waitForPortListen(domainsPort);

      pushUpstreamCommit(
        fx.seedDir,
        { 'ops/domains-server/server.mjs': 'export const v = 3;\n' },
        'Update domains-server (#502)',
      );

      const res = await runAutopullAsync(fx.cloneDir, [
        '-Apply',
        '-SimulateStopAccessDenied',
        '-NodeHost',
        LOCAL_BIND_HOST,
        '-DomainsPort',
        String(domainsPort),
        '-PublicRecycleUrl',
        `http://${LOCAL_BIND_HOST}:${publicPort}/public/onlinerecycle`,
        '-WaitTimeoutSeconds',
        '3',
        '-PollIntervalMs',
        '150',
      ]);

      assert.match(res.stdout, /restart refused:\s*access denied/i);
      assert.equal(
        fs.existsSync(path.join(fx.cloneDir, 'ops', 't5500', 'PAUSE-AUTOPULL')),
        false,
        'PAUSE-AUTOPULL must NOT be created when Stop-Process is refused with access denied',
      );

      const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
      const recFile = fs.readdirSync(logDir).find((f) => f.endsWith('.json'));
      const record = JSON.parse(fs.readFileSync(path.join(logDir, recFile), 'utf8'));

      assert.equal(record.pausedAutopull, false, 'pausedAutopull must be false');
      assert.notEqual(record.status, 'LIVE', 'Overall status must not be LIVE when restart was refused');
      assert.equal(record.status, 'FAILED-TO-RESTART');

      const domSvc = record.changedServices.find((s) => s.service === 'domains-server');
      assert.ok(domSvc, 'domains-server must be in changedServices');
      assert.equal(domSvc.beforePid, sessionZeroOwner.pid, 'beforePid must match unstopped owner pid');
      assert.equal(domSvc.afterPid, sessionZeroOwner.pid, 'afterPid must still match unstopped owner pid');
      assert.ok(domSvc.beforeStartTime, 'beforeStartTime must be recorded');
      assert.ok(domSvc.afterStartTime, 'afterStartTime must be recorded');
      assert.equal(domSvc.restarted, false, 'restarted must be false');
      assert.match(String(domSvc.restartNote || domSvc.restartError || ''), /restart refused:\s*access denied/i);
      assert.equal(domSvc.status, 'FAILED-TO-RESTART', 'Service status must be FAILED-TO-RESTART, not LIVE');
    } finally {
      try {
        sessionZeroOwner.kill('SIGKILL');
      } catch {}
      try {
        publicServer.closeAllConnections?.();
        publicServer.close();
      } catch {}
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  },
);

test(
  'openclaw-autopull.ps1 public content check for domains-server reads /health and requires the commit-specific field list or a build stamp, rejecting plain HTML or stale /health payloads',
  { concurrency: true },
  async () => {
    // 1. Plain HTML or old pre-notices /health JSON must fail publicCheckPassed
    const fxStale = createGitFixture();
    const deadLocalPort = await getFreePort();
    const publicPort = await getFreePort();
    let healthMode = 'old-health';
    let currentTargetCommit = '';

    const publicServer = http.createServer((req, res) => {
      const u = req.url || '/';
      if (u.endsWith('/health')) {
        if (healthMode === 'html') {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' });
          res.end('<!DOCTYPE html><html><body>OnlineRecycle electronics pickup</body></html>');
          return;
        }
        if (healthMode === 'old-health') {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' });
          res.end(
            JSON.stringify({
              status: 'ok',
              service: 'domains-server',
              sites: ['dream-online.net', 'untilnokidinneed.com', 'onlinerecycle.net'],
            }),
          );
          return;
        }
        if (healthMode === 'build-stamp') {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' });
          res.end(
            JSON.stringify({
              service: 'domains-server',
              buildStamp: currentTargetCommit,
            }),
          );
          return;
        }
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' });
      res.end('<!DOCTYPE html><html><body>OnlineRecycle homepage only</body></html>');
    });
    await new Promise((resolve) => publicServer.listen(publicPort, LOCAL_BIND_HOST, resolve));

    try {
      pushUpstreamCommit(
        fxStale.seedDir,
        { 'domains/onlinerecycle.net/index.html': '<html>v2</html>\n' },
        'OnlineRecycle update (#503)',
      );

      const resOldHealth = await runAutopullAsync(fxStale.cloneDir, [
        '-Apply',
        '-SkipProcessStop',
        '-NodeHost',
        ALT_LOOPBACK_HOST,
        '-DomainsPort',
        String(deadLocalPort),
        '-PublicRecycleUrl',
        `http://${LOCAL_BIND_HOST}:${publicPort}/public/onlinerecycle`,
        '-WaitTimeoutSeconds',
        '1',
        '-PollIntervalMs',
        '150',
      ]);

      // Both local (deadLocalPort) and public (stale /health missing commit-specific fields and buildStamp) must fail
      assert.notEqual(
        resOldHealth.status,
        0,
        'Expected non-zero exit when both local and stale /health public check fail',
      );
      const logDir1 = path.join(fxStale.cloneDir, 'logs', 'autopull');
      const rec1 = JSON.parse(
        fs.readFileSync(
          path.join(
            logDir1,
            fs.readdirSync(logDir1).find((f) => f.endsWith('.json')),
          ),
          'utf8',
        ),
      );
      const domSvc1 = rec1.changedServices.find((s) => s.service === 'domains-server');
      assert.ok(domSvc1);
      assert.match(domSvc1.publicUrl, /\/health$/);
      assert.equal(domSvc1.publicCheckPassed, false, 'Stale /health payload missing commit-specific fields must fail');

      // 2. When /health returns a buildStamp matching newCommit, publicCheckPassed must pass
      fs.rmSync(path.join(fxStale.cloneDir, 'ops', 't5500', 'PAUSE-AUTOPULL'), { force: true });
      healthMode = 'build-stamp';
      currentTargetCommit = pushUpstreamCommit(
        fxStale.seedDir,
        { 'domains/onlinerecycle.net/index.html': '<html>v3</html>\n' },
        'OnlineRecycle build stamp (#504)',
      );

      const resStamp = await runAutopullAsync(fxStale.cloneDir, [
        '-Apply',
        '-SkipProcessStop',
        '-NodeHost',
        ALT_LOOPBACK_HOST,
        '-DomainsPort',
        String(deadLocalPort),
        '-PublicRecycleUrl',
        `http://${LOCAL_BIND_HOST}:${publicPort}/public/onlinerecycle`,
        '-WaitTimeoutSeconds',
        '2',
        '-PollIntervalMs',
        '150',
      ]);
      assert.equal(resStamp.status, 0, `Expected pass when /health has matching buildStamp: ${resStamp.stdout}`);
      const records2 = fs
        .readdirSync(logDir1)
        .filter((f) => f.endsWith('.json'))
        .sort();
      const rec2 = JSON.parse(fs.readFileSync(path.join(logDir1, records2[records2.length - 1]), 'utf8'));
      const domSvc2 = rec2.changedServices.find((s) => s.service === 'domains-server');
      assert.equal(domSvc2.publicCheckPassed, true, '/health with matching buildStamp must pass');
    } finally {
      try {
        publicServer.closeAllConnections?.();
        publicServer.close();
      } catch {}
      fs.rmSync(fxStale.root, { recursive: true, force: true });
    }
  },
);

test(
  'openclaw-autopull.ps1 appends one timestamped line to logs\\autopull\\autopull-skips.log before every SKIP exit and keeps the exits as they are',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    try {
      const skipLogPath = path.join(fx.cloneDir, 'logs', 'autopull', 'autopull-skips.log');

      // 1. SKIP when PAUSE-AUTOPULL exists
      writeRepoFile(fx.cloneDir, 'ops/t5500/PAUSE-AUTOPULL', 'manual pause\n');
      const r1 = await runAutopullAsync(fx.cloneDir, ['-Apply', '-SkipProcessStop']);
      assert.equal(r1.status, 0);
      assert.match(r1.stdout, /SKIP:.*PAUSE-AUTOPULL/i);
      fs.rmSync(path.join(fx.cloneDir, 'ops', 't5500', 'PAUSE-AUTOPULL'), { force: true });

      // 2. SKIP when git fetch fails (non-existent remote)
      const r2 = await runAutopullAsync(fx.cloneDir, ['-Apply', '-SkipProcessStop', '-Remote', 'no-such-remote']);
      assert.equal(r2.status, 0);
      assert.match(r2.stdout, /SKIP:.*git fetch no-such-remote main failed/i);

      // 3. SKIP when unable to resolve HEAD or RemoteRef (-SkipFetch with bogus branch)
      const r3 = await runAutopullAsync(fx.cloneDir, [
        '-Apply',
        '-SkipProcessStop',
        '-SkipFetch',
        '-Branch',
        'no-such-branch',
      ]);
      assert.equal(r3.status, 0);
      assert.match(r3.stdout, /SKIP:.*unable to resolve HEAD or origin\/no-such-branch/i);

      // 4. SKIP when origin/main is already at HEAD
      const r4 = await runAutopullAsync(fx.cloneDir, ['-Apply', '-SkipProcessStop']);
      assert.equal(r4.status, 0);
      assert.match(r4.stdout, /SKIP:.*already at HEAD/i);

      assert.equal(fs.existsSync(skipLogPath), true, 'logs\\autopull\\autopull-skips.log must exist');
      const rawBuf = fs.readFileSync(skipLogPath);
      assert.equal(
        rawBuf[0] === 0xef && rawBuf[1] === 0xbb && rawBuf[2] === 0xbf,
        false,
        'autopull-skips.log must be UTF-8 with no BOM',
      );
      const lines = rawBuf.toString('utf8').trim().split(/\r?\n/);
      assert.equal(lines.length, 4, `Expected 4 skip log lines, found ${lines.length}: ${JSON.stringify(lines)}`);
      assert.match(lines[0], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z\s+SKIP:.*PAUSE-AUTOPULL/i);
      assert.match(
        lines[1],
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z\s+SKIP:.*git fetch no-such-remote main failed/i,
      );
      assert.match(
        lines[2],
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z\s+SKIP:.*unable to resolve HEAD or origin\/no-such-branch/i,
      );
      assert.match(lines[3], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z\s+SKIP:.*already at HEAD/i);
    } finally {
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  },
);

test(
  'openclaw-autopull.ps1 waits for port 3200 owner to change and dist/build-commit.txt to match newCommit before marking date-app-web LIVE, and records WAITING-FOR-REBUILD if the wait runs out',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    const frontendPort = await getFreePort();
    const publicPort = await getFreePort();

    const oldFrontendOwner = spawn(
      process.execPath,
      [
        '-e',
        `const http = require('node:http'); const srv = http.createServer((_req, res) => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end('<!DOCTYPE html><html><script src="/assets/index-old.js"></script><body>YouAndINotAI</body></html>'); }); srv.listen(${frontendPort}, '${LOCAL_BIND_HOST}'); setInterval(() => {}, 1000);`,
      ],
      { stdio: 'ignore', windowsHide: true },
    );

    const publicServer = http.createServer((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' });
      res.end(
        '<!DOCTYPE html><html><head><script src="/assets/index-live.js"></script></head><body>YouAndINotAI</body></html>',
      );
    });
    await new Promise((resolve) => publicServer.listen(publicPort, LOCAL_BIND_HOST, resolve));

    let midFrontendOwner = null;
    let newFrontendOwner = null;

    try {
      await waitForPortListen(frontendPort);

      const commit0 = git(fx.cloneDir, ['rev-parse', 'HEAD']);
      writeRepoFile(fx.cloneDir, 'domains/youandinotai.com/frontend/dist/build-commit.txt', `${commit0}\n`);

      // Case 1: Port 3200 owner does NOT change and dist/build-commit.txt still has commit0 -> WAITING-FOR-REBUILD
      const commit1 = pushUpstreamCommit(
        fx.seedDir,
        { 'domains/youandinotai.com/frontend/src/App.tsx': 'export const App = () => "v2-waiting";\n' },
        'Date app frontend update 1 (#561)',
      );

      const resTimeout1 = await runAutopullAsync(fx.cloneDir, [
        '-Apply',
        '-NodeHost',
        LOCAL_BIND_HOST,
        '-FrontendPort',
        String(frontendPort),
        '-PublicWebUrl',
        `http://${LOCAL_BIND_HOST}:${publicPort}/public/youandinotai`,
        '-WaitTimeoutSeconds',
        '1',
        '-PollIntervalMs',
        '150',
      ]);

      assert.equal(resTimeout1.status, 0, `Expected exit 0 on WAITING-FOR-REBUILD: ${resTimeout1.stdout}`);
      assert.equal(
        fs.existsSync(path.join(fx.cloneDir, 'ops', 't5500', 'PAUSE-AUTOPULL')),
        false,
        'PAUSE-AUTOPULL must not be created on WAITING-FOR-REBUILD',
      );

      const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
      const recFiles1 = fs
        .readdirSync(logDir)
        .filter((f) => f.endsWith('.json'))
        .sort();
      assert.equal(recFiles1.length, 1);
      const rec1 = JSON.parse(fs.readFileSync(path.join(logDir, recFiles1[0]), 'utf8'));
      assert.equal(rec1.newCommit, commit1);
      assert.equal(rec1.status, 'WAITING-FOR-REBUILD', 'Overall status must be WAITING-FOR-REBUILD when wait runs out');
      assert.equal(rec1.live, false);
      const feSvc1 = rec1.changedServices.find((s) => s.service === 'date-app-web');
      assert.ok(feSvc1, 'date-app-web must be in changedServices');
      assert.equal(feSvc1.beforePid, oldFrontendOwner.pid);
      assert.equal(feSvc1.afterPid, oldFrontendOwner.pid);
      assert.equal(feSvc1.status, 'WAITING-FOR-REBUILD');
      assert.equal(rec1.publicChecks[0].status, 'WAITING-FOR-REBUILD');

      // Case 2: Port 3200 owner changes after pull completes, but dist/build-commit.txt still has old commit0 -> WAITING-FOR-REBUILD
      const commit2 = pushUpstreamCommit(
        fx.seedDir,
        { 'domains/youandinotai.com/frontend/src/App.tsx': 'export const App = () => "v3-stale-commit-file";\n' },
        'Date app frontend update 2 (#562)',
      );

      const watch2 = setInterval(() => {
        try {
          if (git(fx.cloneDir, ['rev-parse', 'HEAD']) === commit2) {
            clearInterval(watch2);
            try {
              oldFrontendOwner.kill('SIGKILL');
            } catch {}
            setTimeout(() => {
              midFrontendOwner = spawn(
                process.execPath,
                [
                  '-e',
                  `const http = require('node:http'); const srv = http.createServer((_req, res) => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end('<!DOCTYPE html><html><script src="/assets/index-mid.js"></script><body>YouAndINotAI</body></html>'); }); srv.listen(${frontendPort}, '${LOCAL_BIND_HOST}'); setInterval(() => {}, 1000);`,
                ],
                { stdio: 'ignore', windowsHide: true },
              );
            }, 100);
          }
        } catch {}
      }, 50);

      const resTimeout2 = await runAutopullAsync(fx.cloneDir, [
        '-Apply',
        '-NodeHost',
        LOCAL_BIND_HOST,
        '-FrontendPort',
        String(frontendPort),
        '-PublicWebUrl',
        `http://${LOCAL_BIND_HOST}:${publicPort}/public/youandinotai`,
        '-WaitTimeoutSeconds',
        '2',
        '-PollIntervalMs',
        '150',
      ]);
      clearInterval(watch2);

      assert.equal(resTimeout2.status, 0);
      const recFiles2 = fs
        .readdirSync(logDir)
        .filter((f) => f.endsWith('.json'))
        .sort();
      const rec2 = JSON.parse(fs.readFileSync(path.join(logDir, recFiles2[recFiles2.length - 1]), 'utf8'));
      assert.equal(rec2.newCommit, commit2);
      assert.equal(
        rec2.status,
        'WAITING-FOR-REBUILD',
        'Must remain WAITING-FOR-REBUILD when owner changed but dist/build-commit.txt does not match newCommit',
      );
      const feSvc2 = rec2.changedServices.find((s) => s.service === 'date-app-web');
      assert.equal(feSvc2.status, 'WAITING-FOR-REBUILD');

      // Case 3: Both port 3200 owner changes AND dist/build-commit.txt matches newCommit within timeout -> LIVE
      await waitForPortListen(frontendPort);
      const commit3 = pushUpstreamCommit(
        fx.seedDir,
        { 'domains/youandinotai.com/frontend/src/App.tsx': 'export const App = () => "v4-rebuilt-live";\n' },
        'Date app frontend update 3 (#563)',
      );

      const watch3 = setInterval(() => {
        try {
          if (git(fx.cloneDir, ['rev-parse', 'HEAD']) === commit3) {
            clearInterval(watch3);
            try {
              midFrontendOwner?.kill('SIGKILL');
            } catch {}
            setTimeout(() => {
              writeRepoFile(fx.cloneDir, 'domains/youandinotai.com/frontend/dist/build-commit.txt', `${commit3}\n`);
              newFrontendOwner = spawn(
                process.execPath,
                [
                  '-e',
                  `const http = require('node:http'); const srv = http.createServer((_req, res) => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end('<!DOCTYPE html><html><script src="/assets/index-new.js"></script><body>YouAndINotAI</body></html>'); }); srv.listen(${frontendPort}, '${LOCAL_BIND_HOST}'); setInterval(() => {}, 1000);`,
                ],
                { stdio: 'ignore', windowsHide: true },
              );
            }, 100);
          }
        } catch {}
      }, 50);

      const resLive = await runAutopullAsync(fx.cloneDir, [
        '-Apply',
        '-NodeHost',
        LOCAL_BIND_HOST,
        '-FrontendPort',
        String(frontendPort),
        '-PublicWebUrl',
        `http://${LOCAL_BIND_HOST}:${publicPort}/public/youandinotai`,
        '-WaitTimeoutSeconds',
        '8',
        '-PollIntervalMs',
        '150',
      ]);
      clearInterval(watch3);

      assert.equal(resLive.status, 0, `Expected exit 0 when rebuild completes: ${resLive.stdout}`);
      const recFiles3 = fs
        .readdirSync(logDir)
        .filter((f) => f.endsWith('.json'))
        .sort();
      const rec3 = JSON.parse(fs.readFileSync(path.join(logDir, recFiles3[recFiles3.length - 1]), 'utf8'));
      assert.equal(rec3.newCommit, commit3);
      assert.equal(
        rec3.status,
        'LIVE',
        'Status must be LIVE once owner changed and dist/build-commit.txt matches newCommit',
      );
      assert.equal(rec3.live, true);
      const feSvc3 = rec3.changedServices.find((s) => s.service === 'date-app-web');
      assert.equal(feSvc3.beforePid, midFrontendOwner.pid);
      assert.equal(feSvc3.afterPid, newFrontendOwner.pid);
      assert.notEqual(feSvc3.afterPid, feSvc3.beforePid);
      assert.equal(feSvc3.status, 'LIVE');
      assert.equal(rec3.publicChecks[0].status, 'LIVE');
      assert.equal(rec3.publicChecks[0].passed, true);
    } finally {
      try {
        oldFrontendOwner.kill('SIGKILL');
      } catch {}
      try {
        midFrontendOwner?.kill('SIGKILL');
      } catch {}
      try {
        newFrontendOwner?.kill('SIGKILL');
      } catch {}
      try {
        publicServer.closeAllConnections?.();
        publicServer.close();
      } catch {}
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  },
);

// Windows reads a .cmd file while it runs. An hourly pull can change this one under a running site,
// and cmd.exe then carries on from its old place in the new text. So nothing may follow the server's line.
test('tab-dateapp.cmd ends on the line that starts the server', () => {
  const text = fs.readFileSync(path.join(REPO_ROOT, 'scripts', 'fables-house', 'tab-dateapp.cmd'), 'utf8');
  assert.equal(text.trimEnd().split(/\r?\n/).at(-1), 'npx tsx server.ts & exit /b');
});

test('tab-dateapp.cmd starts the server once, even when the file grows while it runs', { skip: process.platform !== 'win32' && 'needs cmd.exe' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tab-dateapp-once-'));
  try {
    const src = fs.readFileSync(path.join(REPO_ROOT, 'scripts', 'fables-house', 'tab-dateapp.cmd'), 'utf8');
    const live = 'cd /d C:\\ANTIGRAVITY\\domains\\youandinotai.com\\frontend';
    assert.ok(src.includes(live));
    const tab = path.join(dir, 'tab.cmd');
    const starts = path.join(dir, 'starts.txt');
    fs.writeFileSync(tab, src.replace(live, `cd /d "${dir}"`).replace(/\r?\n/g, '\r\n'));
    fs.mkdirSync(path.join(dir, 'dist'));
    fs.writeFileSync(path.join(dir, 'dist', 'index.html'), 'x');
    // The stand-in server notes its start and, the first time, makes the running file longer.
    fs.writeFileSync(path.join(dir, 'server.cjs'), `const fs = require('fs');
fs.appendFileSync(${JSON.stringify(starts)}, 'start\\n');
if (fs.readFileSync(${JSON.stringify(starts)}, 'utf8') === 'start\\n') {
  const t = fs.readFileSync(${JSON.stringify(tab)}, 'utf8');
  fs.writeFileSync(${JSON.stringify(tab)}, t.replace('@echo off\\r\\n', '@echo off\\r\\n' + 'rem more words\\r\\n'.repeat(12)));
}
`);
    fs.writeFileSync(path.join(dir, 'npx.cmd'), `@"${process.execPath}" "${path.join(dir, 'server.cjs')}"\r\n`);
    const before = fs.statSync(tab).size;
    // Some shells tell Windows not to look in the current folder, so the stand-in goes first in PATH.
    const env = { ...process.env, DATEAPP_KEEP_BUILD: '1', DATEAPP_SERVE_FROM: '', NoDefaultCurrentDirectoryInExePath: '1' };
    const pathKey = Object.keys(env).find((k) => k.toUpperCase() === 'PATH') ?? 'PATH';
    env[pathKey] = `${dir};${env[pathKey] ?? ''}`;
    const run = spawnSync('cmd.exe', ['/d', '/c', tab], {
      cwd: dir,
      encoding: 'utf8',
      windowsHide: true,
      timeout: 60000,
      env,
    });
    assert.ok(fs.existsSync(starts), `the stand-in server never started: ${run.stdout}${run.stderr}`);
    assert.ok(fs.statSync(tab).size > before, 'the file must have grown while it ran');
    assert.equal(fs.readFileSync(starts, 'utf8'), 'start\n');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test(
  'scripts/fables-house/tab-dateapp.cmd triggers rebuild when any file under public/blog is newer than dist/index.html',
  { concurrency: true },
  () => {
    const tabDateappPath = path.join(REPO_ROOT, 'scripts', 'fables-house', 'tab-dateapp.cmd');
    assert.ok(fs.existsSync(tabDateappPath), 'scripts/fables-house/tab-dateapp.cmd must exist');
    const cmdText = fs.readFileSync(tabDateappPath, 'utf8');
    assert.doesNotMatch(
      cmdText,
      HARDCODED_USER_PATH_RE,
      'tab-dateapp.cmd must not contain hardcoded user folder names',
    );
    assert.match(
      cmdText,
      /public[\\/]blog/i,
      'tab-dateapp.cmd must check public/blog timestamps against dist/index.html',
    );

    const psLineMatch = cmdText.match(/powershell\s+-NoProfile\s+-Command\s+"([^"]+)"/i);
    assert.ok(psLineMatch, 'Expected powershell -NoProfile -Command "..." timestamp check in tab-dateapp.cmd');
    const psSnippet = psLineMatch[1];

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tab-dateapp-test-'));
    try {
      const distIndex = path.join(tmpDir, 'dist', 'index.html');
      const srcFile = path.join(tmpDir, 'src', 'App.tsx');
      const blogFile = path.join(tmpDir, 'public', 'blog', 'how-to-set-boundaries-early', 'index.html');

      fs.mkdirSync(path.dirname(distIndex), { recursive: true });
      fs.mkdirSync(path.dirname(srcFile), { recursive: true });
      fs.mkdirSync(path.dirname(blogFile), { recursive: true });

      fs.writeFileSync(distIndex, '<html>dist</html>', 'utf8');
      fs.writeFileSync(srcFile, 'export const App = 1;', 'utf8');
      fs.writeFileSync(blogFile, '<html><h1>How to set boundaries early</h1></html>', 'utf8');

      const tBase = new Date('2026-11-26T12:00:00Z');
      const tOlder = new Date('2026-11-26T11:00:00Z');
      const tNewer = new Date('2026-11-26T13:00:00Z');

      // 1. Both src and public/blog are older than dist/index.html -> exit 0 (no rebuild)
      fs.utimesSync(distIndex, tBase, tBase);
      fs.utimesSync(srcFile, tOlder, tOlder);
      fs.utimesSync(blogFile, tOlder, tOlder);

      const upToDateRes = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psSnippet], {
        cwd: tmpDir,
        encoding: 'utf8',
        windowsHide: true,
      });
      assert.equal(
        upToDateRes.status,
        0,
        'Expected exit 0 when both src and public/blog are older than dist/index.html',
      );

      // 2. src is older than dist/index.html, but a file under public/blog is newer -> exit 1 (rebuild needed)
      fs.utimesSync(blogFile, tNewer, tNewer);
      const blogNewerRes = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psSnippet], {
        cwd: tmpDir,
        encoding: 'utf8',
        windowsHide: true,
      });
      assert.equal(
        blogNewerRes.status,
        1,
        'Expected exit 1 (NEEDS_BUILD=1) when any file under public/blog is newer than dist/index.html',
      );

      // 3. public/blog is older than dist/index.html, but src is newer -> exit 1 (rebuild needed)
      fs.utimesSync(blogFile, tOlder, tOlder);
      fs.utimesSync(srcFile, tNewer, tNewer);
      const srcNewerRes = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psSnippet], {
        cwd: tmpDir,
        encoding: 'utf8',
        windowsHide: true,
      });
      assert.equal(
        srcNewerRes.status,
        1,
        'Expected exit 1 (NEEDS_BUILD=1) when any file under src is newer than dist/index.html',
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  },
);

test(
  'openclaw-autopull.ps1 never stops or starts the keepalive scheduled task: a keepalive.ps1 change is recorded as SKIPPED with a note, in the dry run and with -Apply, and never pauses the autopull',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    const fxDry = createGitFixture();
    // A made-up task name, and -SkipProcessStop, so nothing on the machine running the test can be touched.
    const taskName = 'ANTIGRAVITY Test Keepalive Never Restarted';
    try {
      const newHead = pushUpstreamCommit(fx.seedDir, { 'ops/t5500/keepalive.ps1': '# keepalive v2\n' });
      pushUpstreamCommit(fxDry.seedDir, { 'ops/t5500/keepalive.ps1': '# keepalive v2\n' });

      const dry = await runAutopullAsync(fxDry.cloneDir, ['-KeepaliveTask', taskName]);
      assert.equal(dry.status, 0, `dry-run failed: ${dry.stderr}\n${dry.stdout}`);
      assert.match(dry.stdout, new RegExp(`Would not restart scheduled task '${taskName}'`));
      assert.match(dry.stdout, /keeps the copy it loaded/);
      assert.match(dry.stdout, /runbook section 3 rule 4/);
      assert.doesNotMatch(dry.stdout, /Would restart scheduled task/);
      assert.doesNotMatch(dry.stdout, /Would wait/);

      const res = await runAutopullAsync(fx.cloneDir, ['-Apply', '-SkipProcessStop', '-KeepaliveTask', taskName]);
      assert.equal(res.status, 0, `apply failed: ${res.stderr}\n${res.stdout}`);
      assert.doesNotMatch(res.stdout, /Restarted task/);
      assert.doesNotMatch(res.stdout, /FAILED/);
      assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), newHead, 'the pull itself must still happen');
      assert.equal(fs.existsSync(path.join(fx.cloneDir, 'ops', 't5500', 'PAUSE-AUTOPULL')), false);

      const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
      const recFile = fs.readdirSync(logDir).filter((f) => f.endsWith('.json')).sort().pop();
      const record = JSON.parse(fs.readFileSync(path.join(logDir, recFile), 'utf8'));
      assert.equal(record.status, 'LIVE', 'a keepalive change alone is not a failure');
      assert.equal(record.pausedAutopull, false);
      const ka = record.changedServices.find((s) => s.service === 'keepalive');
      assert.equal(ka.status, 'SKIPPED');
      assert.equal(ka.taskStatus, 'not-restarted');
      assert.match(ka.note, /keeps the copy it loaded until the T5500 restarts or Josh restarts the task by hand/);
      assert.match(ka.note, /runbook section 3 rule 4/);
      assert.equal(ka.portAnswered, undefined, 'a recorded-only change is never waited on');
    } finally {
      fs.rmSync(fx.root, { recursive: true, force: true });
      fs.rmSync(fxDry.root, { recursive: true, force: true });
    }
  },
);

test('openclaw-autopull.ps1 source never passes the keepalive task to the restart helper', () => {
  const src = fs.readFileSync(SCRIPT_PATH, 'utf8');
  const block = src.match(/if \(\$needKeepaliveRestart\) \{[\s\S]*?\r?\n\}/)[0];
  assert.doesNotMatch(block, /kind\s*=\s*'task'/, 'the keepalive mapping must not be a restartable task');
  assert.doesNotMatch(block, /restart-task/);
  assert.equal((src.match(/Restart-AutopullTask -TaskName/g) || []).length, 1, 'only the mission-os branch may restart a task');
  assert.equal((src.match(/Stop-ScheduledTask/g) || []).length, 1, 'Stop-ScheduledTask only inside the one restart helper');
});

test('openclaw-autopull.ps1 waits 420 seconds by default for a stopped port service so a keepalive pass that is rebuilding the date app is covered', async () => {
  const src = fs.readFileSync(SCRIPT_PATH, 'utf8');
  assert.match(src, /\[int\]\$WaitTimeoutSeconds = 420\b/);
  assert.doesNotMatch(src, /=\s*180\b|\(180s\)|three minutes/, 'nothing may still assume a 180 second wait');
  assert.match(src, /2026-12-10/, 'the comment must say why with the date');

  const fx = createGitFixture();
  try {
    pushUpstreamCommit(fx.seedDir, { 'ops/domains-server/server.mjs': 'export const v = 2;\n' });
    const dry = await runAutopullAsync(fx.cloneDir);
    assert.equal(dry.status, 0, `dry-run failed: ${dry.stderr}\n${dry.stdout}`);
    assert.match(dry.stdout, /Would wait up to 420s for 192\.168\.0\.15:9160\/health/);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test(
  'openclaw-autopull.ps1 never stops the domains server when only site files changed: it checks the running server and the public /health, and goes LIVE without a restart',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    const domainsPort = await getFreePort();
    const publicPort = await getFreePort();
    const owner = spawn(
      process.execPath,
      [
        '-e',
        `const http = require('node:http'); const srv = http.createServer((_req, res) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ service: 'domains-server' })); }); srv.listen(${domainsPort}, '${LOCAL_BIND_HOST}'); setInterval(() => {}, 1000);`,
      ],
      { stdio: 'ignore', windowsHide: true },
    );
    const publicServer = http.createServer((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' });
      res.end(
        JSON.stringify({
          service: 'domains-server',
          sites: ['dream-online.net', 'untilnokidinneed.com', 'onlinerecycle.net'],
          nodeLight: 'green',
          missingEnvCount: 0,
          bookingNotices: 'on',
          bookingNoticesStatus: 'booking notices: on',
          unnotifiedBookings: 0,
        }),
      );
    });
    await new Promise((resolve) => publicServer.listen(publicPort, LOCAL_BIND_HOST, resolve));

    try {
      await waitForPortListen(domainsPort);
      pushUpstreamCommit(
        fx.seedDir,
        {
          'domains/onlinerecycle.net/site/blog/a-new-guide.html': '<html>new guide</html>\n',
          'domains/dream-online.net/index.html': '<html>v2</html>\n',
        },
        'New OnlineRecycle guide (#990)',
      );
      const args = [
        '-NodeHost',
        LOCAL_BIND_HOST,
        '-DomainsPort',
        String(domainsPort),
        '-PublicRecycleUrl',
        `http://${LOCAL_BIND_HOST}:${publicPort}/public/onlinerecycle`,
        '-WaitTimeoutSeconds',
        '6',
        '-PollIntervalMs',
        '100',
      ];

      const dry = await runAutopullAsync(fx.cloneDir, args);
      assert.equal(dry.status, 0, `dry-run failed: ${dry.stderr}\n${dry.stdout}`);
      assert.match(dry.stdout, /Would not stop port 9160 \(content-only:9160\)/);
      assert.doesNotMatch(dry.stdout, /Would stop process owning port 9160/);

      const res = await runAutopullAsync(fx.cloneDir, ['-Apply', ...args]);
      assert.equal(res.status, 0, `Expected exit 0: ${res.stderr}\n${res.stdout}`);
      assert.doesNotMatch(res.stdout, /Stopped port 9160/);
      assert.equal(owner.exitCode, null, 'the running domains server must not have been stopped');
      assert.doesNotThrow(() => process.kill(owner.pid, 0), 'the running domains server must still be alive');

      const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
      const record = JSON.parse(fs.readFileSync(path.join(logDir, fs.readdirSync(logDir).find((f) => f.endsWith('.json'))), 'utf8'));
      assert.equal(record.status, 'LIVE');
      const domSvc = record.changedServices.find((s) => s.service === 'domains-server');
      assert.ok(domSvc, 'domains-server must be in changedServices');
      assert.equal(domSvc.kind, 'content');
      assert.equal(domSvc.action, 'content-only:9160');
      assert.equal(domSvc.beforePid, owner.pid);
      assert.equal(domSvc.restarted, false);
      assert.equal(domSvc.localCheckPassed, true);
      assert.equal(domSvc.publicCheckPassed, true);
      assert.equal(domSvc.status, 'LIVE');
      assert.ok(!fs.existsSync(path.join(fx.cloneDir, 'ops', 't5500', 'PAUSE-AUTOPULL')), 'a LIVE run must not pause the autopull');
    } finally {
      try {
        owner.kill();
      } catch {}
      try {
        publicServer.closeAllConnections?.();
        publicServer.close();
      } catch {}
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  },
);

test(
  'openclaw-autopull.ps1 waits against one shared deadline, so two services that never come back cost one wait, not one wait each',
  { concurrency: true },
  async () => {
    const fx = createGitFixture();
    const deadBackend = await getFreePort();
    const deadDomains = await getFreePort();
    const deadPublic = await getFreePort();
    try {
      pushUpstreamCommit(
        fx.seedDir,
        {
          'domains/youandinotai.com/backend/app/main.py': 'print("v2")\n',
          'ops/domains-server/server.mjs': 'export const v = 2;\n',
        },
        'Backend and domains server change (#991)',
      );
      const waitSec = 24;
      const started = Date.now();
      const res = await runAutopullAsync(fx.cloneDir, [
        '-Apply',
        '-NodeHost',
        ALT_LOOPBACK_HOST,
        '-BackendPort',
        String(deadBackend),
        '-DomainsPort',
        String(deadDomains),
        '-PublicApiHealthUrl',
        `http://${LOCAL_BIND_HOST}:${deadPublic}/health`,
        '-PublicRecycleUrl',
        `http://${LOCAL_BIND_HOST}:${deadPublic}/public/onlinerecycle`,
        '-WaitTimeoutSeconds',
        String(waitSec),
        '-PollIntervalMs',
        '200',
      ]);
      const elapsedSec = (Date.now() - started) / 1000;
      assert.notEqual(res.status, 0, 'both services down must fail the run');
      // Waiting for each service in turn costs 2 x (24s local + 24s public) = 96s plus overhead. One
      // shared deadline costs 24 + 24 for the first and 5 + 5 for the second, about 58s plus the same
      // overhead (Windows takes about 2s to refuse each connection to a closed local port).
      assert.ok(elapsedSec < 95, `expected one shared wait, took ${elapsedSec.toFixed(1)}s`);
      const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
      const record = JSON.parse(fs.readFileSync(path.join(logDir, fs.readdirSync(logDir).find((f) => f.endsWith('.json'))), 'utf8'));
      assert.equal(record.status, 'FAILED');
      assert.equal(record.changedServices.filter((s) => s.status === 'FAILED').length, 2);
      const limits = record.changedServices.map((s) => s.waitLimitSeconds);
      assert.equal(limits[0], waitSec, 'the first service gets the whole wait');
      assert.equal(limits[1], 5, 'the second service only gets what is left, at least 5s');
    } finally {
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  },
);

test('openclaw-autopull.ps1 starts the date app API again itself right after stopping it, so an update does not leave it away until the next keepalive pass', async () => {
  const backendPort = await getFreePort();
  const server = `const http = require('node:http'); http.createServer((_q, r) => { r.writeHead(200, { Connection: 'close' }); r.end(JSON.stringify({ status: 'ok' })); }).listen(${backendPort}, '${LOCAL_BIND_HOST}'); setTimeout(() => process.exit(0), 40000);`;
  // Stands in for the real start script. Nothing else in this test brings the port back.
  const fx = createGitFixture({
    'scripts/fables-house/api-stub.cjs': server,
    'scripts/fables-house/tab-dateapp-api.ps1': `& '${process.execPath}' (Join-Path $PSScriptRoot 'api-stub.cjs')\n`,
  });
  const oldOwner = spawn(process.execPath, ['-e', server], { stdio: 'ignore', windowsHide: true });
  let newPid = 0;
  try {
    await waitForPortListen(backendPort);
    pushUpstreamCommit(fx.seedDir, { 'domains/youandinotai.com/backend/app/main.py': 'print("v2")\n' });
    const res = await runAutopullAsync(fx.cloneDir, [
      '-Apply',
      '-NodeHost',
      LOCAL_BIND_HOST,
      '-BackendPort',
      String(backendPort),
      '-PublicApiHealthUrl',
      `http://${LOCAL_BIND_HOST}:${backendPort}/health`,
      '-WaitTimeoutSeconds',
      '15',
      '-PollIntervalMs',
      '150',
    ]);
    assert.equal(res.status, 0, `-Apply failed: ${res.stderr}\n${res.stdout}`);
    const logDir = path.join(fx.cloneDir, 'logs', 'autopull');
    const file = fs.readdirSync(logDir).find((f) => f.endsWith('.json'));
    const record = JSON.parse(fs.readFileSync(path.join(logDir, file), 'utf8'));
    const api = record.changedServices.find((s) => s.service === 'date-app-api');
    newPid = Number(api.afterPid) || 0;
    assert.equal(api.status, 'LIVE', JSON.stringify(api));
    assert.equal(api.startedHere, true);
    assert.notEqual(newPid, oldOwner.pid);
  } finally {
    for (const pid of [oldOwner.pid, newPid]) {
      try {
        if (pid) process.kill(pid, 'SIGKILL');
      } catch {}
    }
    fs.rmSync(fx.root, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
});

const stateDirOf = (fx) => path.join(fx.cloneDir, 'logs', 'autopull');
const quietArgs = ['-Apply', '-SkipProcessStop', '-NodeHost', LOCAL_BIND_HOST, '-FallbackHost', LOCAL_BIND_HOST, '-WaitTimeoutSeconds', '2', '-PollIntervalMs', '150'];

test('openclaw-autopull.ps1 does nothing while the keepalive is paused with ops\\t5500\\PAUSE', { concurrency: true }, async () => {
  const fx = createGitFixture();
  try {
    const before = git(fx.cloneDir, ['rev-parse', 'HEAD']);
    pushUpstreamCommit(fx.seedDir, { 'odysseus/note.txt': 'v2\n' });
    writeRepoFile(fx.cloneDir, 'ops/t5500/PAUSE', 'paused\n');
    const res = await runAutopullAsync(fx.cloneDir, quietArgs);
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stdout, /SKIP: ops\\t5500\\PAUSE exists/);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), before);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('openclaw-autopull.ps1 repairs a pull that stopped halfway, keeps what it replaces, then updates', { concurrency: true }, async () => {
  const fx = createGitFixture();
  try {
    const before = git(fx.cloneDir, ['rev-parse', 'HEAD']);
    const next = pushUpstreamCommit(fx.seedDir, { 'odysseus/note.txt': 'v2\n', 'odysseus/new.txt': 'new\n' });
    // What a power cut leaves: one file changed, one added, an old lock and the marker.
    writeRepoFile(fx.cloneDir, 'odysseus/note.txt', 'half');
    writeRepoFile(fx.cloneDir, 'odysseus/new.txt', 'ha');
    writeRepoFile(fx.cloneDir, 'odysseus/mine.txt', 'not part of the update\n');
    const lock = path.join(fx.cloneDir, '.git', 'index.lock');
    fs.writeFileSync(lock, '');
    const old = new Date(Date.now() - 60 * 60 * 1000);
    fs.utimesSync(lock, old, old);
    fs.mkdirSync(stateDirOf(fx), { recursive: true });
    fs.writeFileSync(
      path.join(stateDirOf(fx), 'pull-in-progress.state'),
      JSON.stringify({ oldCommit: before, newCommit: next, added: ['odysseus/new.txt'], changed: ['odysseus/note.txt'] }),
    );
    const res = await runAutopullAsync(fx.cloneDir, quietArgs);
    assert.equal(res.status, 0, `${res.stderr}\n${res.stdout}`);
    assert.match(res.stdout, /Repaired a pull that had stopped halfway/);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), next);
    assert.equal(fs.readFileSync(path.join(fx.cloneDir, 'odysseus', 'new.txt'), 'utf8').trim(), 'new');
    assert.equal(fs.existsSync(path.join(fx.cloneDir, 'odysseus', 'mine.txt')), true);
    assert.equal(fs.existsSync(path.join(stateDirOf(fx), 'pull-in-progress.state')), false);
    const kept = fs.readdirSync(stateDirOf(fx)).find((f) => f.startsWith('interrupted-'));
    assert.equal(fs.readFileSync(path.join(stateDirOf(fx), kept, 'odysseus', 'note.txt'), 'utf8'), 'half');
    assert.equal(fs.readFileSync(path.join(stateDirOf(fx), kept, 'odysseus', 'new.txt'), 'utf8'), 'ha');
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('openclaw-autopull.ps1 leaves a halfway pull alone while a fresh git lock says git may still be working', { concurrency: true }, async () => {
  const fx = createGitFixture();
  try {
    const before = git(fx.cloneDir, ['rev-parse', 'HEAD']);
    const next = pushUpstreamCommit(fx.seedDir, { 'odysseus/note.txt': 'v2\n' });
    writeRepoFile(fx.cloneDir, 'odysseus/note.txt', 'half');
    fs.writeFileSync(path.join(fx.cloneDir, '.git', 'index.lock'), '');
    fs.mkdirSync(stateDirOf(fx), { recursive: true });
    fs.writeFileSync(path.join(stateDirOf(fx), 'pull-in-progress.state'), JSON.stringify({ oldCommit: before, newCommit: next, added: [], changed: ['odysseus/note.txt'] }));
    const res = await runAutopullAsync(fx.cloneDir, quietArgs);
    assert.match(res.stdout, /could not be repaired yet/);
    assert.equal(fs.readFileSync(path.join(fx.cloneDir, 'odysseus', 'note.txt'), 'utf8'), 'half');
    assert.equal(fs.existsSync(path.join(fx.cloneDir, '.git', 'index.lock')), true);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('openclaw-autopull.ps1 tries an unproven restart again when nothing new came in, and stops after three', { concurrency: true }, async () => {
  const fx = createGitFixture();
  try {
    const pending = path.join(stateDirOf(fx), 'pending-restart.state');
    fs.mkdirSync(stateDirOf(fx), { recursive: true });
    fs.writeFileSync(pending, JSON.stringify({ services: ['date-app-api'], tries: 1 }));
    const dry = await runAutopullAsync(fx.cloneDir, []);
    assert.match(dry.stdout, /Would try these restarts again: date-app-api/);
    fs.writeFileSync(pending, JSON.stringify({ services: ['date-app-api'], tries: 3 }));
    const done = await runAutopullAsync(fx.cloneDir, quietArgs);
    assert.equal(done.status, 0, done.stderr);
    assert.match(done.stdout, /already at HEAD/);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('openclaw-autopull.ps1 holds an update whose new backend packages cannot be made ready, and leaves the running files alone', { concurrency: true }, async () => {
  const fx = createGitFixture({ 'domains/youandinotai.com/backend/requirements.txt': 'a==1\n' });
  try {
    const before = git(fx.cloneDir, ['rev-parse', 'HEAD']);
    pushUpstreamCommit(fx.seedDir, { 'domains/youandinotai.com/backend/requirements.txt': 'a==2\n' });
    // Not a real Python, so making the new set fails at once.
    writeRepoFile(fx.cloneDir, 'backend/.venv/Scripts/python.exe', 'x');
    fs.appendFileSync(path.join(fx.cloneDir, '.git', 'info', 'exclude'), '.venv*/\n');
    const res = await runAutopullAsync(fx.cloneDir, quietArgs);
    assert.equal(res.status, 0, `${res.stderr}\n${res.stdout}`);
    assert.match(res.stdout, /could not be made ready/);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), before);
    assert.match(fs.readFileSync(path.join(stateDirOf(fx), 'held.txt'), 'utf8'), /held back/);
    assert.equal(fs.existsSync(path.join(fx.cloneDir, 'backend/.venv/Scripts/python.exe')), true);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('openclaw-autopull.ps1 swaps in packages made ready for exactly this requirements.txt, then updates', { concurrency: true }, async () => {
  const rel = 'domains/youandinotai.com/backend';
  const fx = createGitFixture({ [`${rel}/requirements.txt`]: 'a==1\n' });
  const port = await getFreePort();
  try {
    const next = pushUpstreamCommit(fx.seedDir, { [`${rel}/requirements.txt`]: 'a==2\n' });
    const blob = git(fx.seedDir, ['rev-parse', `HEAD:${rel}/requirements.txt`]);
    writeRepoFile(fx.cloneDir, 'backend/.venv/Scripts/python.exe', 'old');
    writeRepoFile(fx.cloneDir, 'backend/.venv-next/Scripts/python.exe', 'new');
    writeRepoFile(fx.cloneDir, 'backend/.venv-next/prepared-for.txt', blob);
    fs.appendFileSync(path.join(fx.cloneDir, '.git', 'info', 'exclude'), '.venv*/\n');
    const res = await runAutopullAsync(fx.cloneDir, [...quietArgs, '-BackendPort', String(port)]);
    assert.match(res.stdout, /Put the new backend packages in place/, `${res.stderr}\n${res.stdout}`);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), next);
    assert.equal(fs.readFileSync(path.join(fx.cloneDir, 'backend', '.venv/Scripts/python.exe'), 'utf8'), 'new');
    assert.equal(fs.readFileSync(path.join(fx.cloneDir, 'backend', '.venv-previous/Scripts/python.exe'), 'utf8'), 'old');
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

// A checkout whose new packages are ready, so the next pass puts them in place.
function createSwapFixture(extraUpstream = {}) {
  const rel = 'domains/youandinotai.com/backend';
  const fx = createGitFixture({ [`${rel}/requirements.txt`]: 'a==1\n' });
  const before = git(fx.cloneDir, ['rev-parse', 'HEAD']);
  const next = pushUpstreamCommit(fx.seedDir, { [`${rel}/requirements.txt`]: 'a==2\n', ...extraUpstream });
  writeRepoFile(fx.cloneDir, 'backend/.venv/Scripts/python.exe', 'old');
  writeRepoFile(fx.cloneDir, 'backend/.venv-next/Scripts/python.exe', 'new');
  writeRepoFile(fx.cloneDir, 'backend/.venv-next/prepared-for.txt', git(fx.seedDir, ['rev-parse', `HEAD:${rel}/requirements.txt`]));
  fs.appendFileSync(path.join(fx.cloneDir, '.git', 'info', 'exclude'), '.venv*/\n');
  const packages = (set) => {
    const file = path.join(fx.cloneDir, 'backend', set, 'Scripts', 'python.exe');
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  };
  return { ...fx, before, next, packages };
}

test('openclaw-autopull.ps1 leaves the packages alone when git would refuse the update', { concurrency: true }, async () => {
  const fx = createSwapFixture({ 'odysseus/new.txt': 'theirs\n' });
  try {
    writeRepoFile(fx.cloneDir, 'odysseus/new.txt', 'made here, never committed\n');
    const res = await runAutopullAsync(fx.cloneDir, [...quietArgs, '-BackendPort', String(await getFreePort())]);
    assert.equal(res.status, 0, `${res.stderr}\n${res.stdout}`);
    assert.match(res.stdout, /SKIP: git would refuse this update/);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), fx.before);
    assert.equal(fx.packages('.venv'), 'old');
    assert.equal(fx.packages('.venv-next'), 'new');
    assert.match(fs.readFileSync(path.join(stateDirOf(fx), 'held.txt'), 'utf8'), /held back/);
    assert.equal(fs.existsSync(path.join(stateDirOf(fx), 'pull-in-progress.state')), false);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('openclaw-autopull.ps1 puts the earlier packages back when the update fails after the swap, and gets it in next time', { concurrency: true }, async () => {
  const fx = createSwapFixture();
  try {
    // Lets git change the files, then refuses to move the branch.
    const hook = path.join(fx.cloneDir, '.git', 'hooks', 'reference-transaction');
    fs.mkdirSync(path.dirname(hook), { recursive: true });
    fs.writeFileSync(hook, '#!/bin/sh\nif [ "$1" = prepared ] && grep -q refs/heads/main; then exit 1; fi\nexit 0\n', { mode: 0o755 });
    const args = [...quietArgs, '-BackendPort', String(await getFreePort())];
    const res = await runAutopullAsync(fx.cloneDir, args);
    assert.equal(res.status, 1, `${res.stderr}\n${res.stdout}`);
    assert.match(res.stdout, /Put the earlier files back/);
    assert.match(res.stdout, /Put the earlier backend packages back/);
    assert.equal(fs.readFileSync(path.join(fx.cloneDir, 'domains/youandinotai.com/backend/requirements.txt'), 'utf8').trim(), 'a==1');
    assert.equal(fx.packages('.venv'), 'old');
    assert.equal(fx.packages('.venv-next'), 'new');
    fs.rmSync(hook);
    const again = await runAutopullAsync(fx.cloneDir, args);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), fx.next, `${again.stderr}\n${again.stdout}`);
    assert.equal(fx.packages('.venv'), 'new');
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

// What a power cut leaves between the package swap and the new files: new packages, old code, the marker.
function cutPowerAfterSwap(fx) {
  const dir = path.join(fx.cloneDir, 'backend');
  fs.renameSync(path.join(dir, '.venv'), path.join(dir, '.venv-previous'));
  fs.renameSync(path.join(dir, '.venv-next'), path.join(dir, '.venv'));
  const packages = fs.readFileSync(path.join(dir, '.venv', 'prepared-for.txt'), 'utf8').trim();
  fs.mkdirSync(stateDirOf(fx), { recursive: true });
  fs.writeFileSync(
    path.join(stateDirOf(fx), 'pull-in-progress.state'),
    JSON.stringify({ oldCommit: fx.before, newCommit: fx.next, packages, added: [], changed: ['domains/youandinotai.com/backend/requirements.txt'] }),
  );
}

test('openclaw-autopull.ps1 puts the earlier packages back after a power cut, even when GitHub cannot be reached', { concurrency: true }, async () => {
  const fx = createSwapFixture();
  try {
    cutPowerAfterSwap(fx);
    const note = path.join(stateDirOf(fx), 'held.txt');
    fs.writeFileSync(note, 'Held for another reason.\n');
    const url = git(fx.cloneDir, ['remote', 'get-url', 'origin']);
    git(fx.cloneDir, ['remote', 'set-url', 'origin', path.join(fx.root, 'not-there')]);
    const args = [...quietArgs, '-BackendPort', String(await getFreePort())];
    const res = await runAutopullAsync(fx.cloneDir, args);
    assert.equal(res.status, 0, `${res.stderr}\n${res.stdout}`);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), fx.before);
    assert.equal(fx.packages('.venv'), 'old', res.stdout);
    assert.equal(fx.packages('.venv-next'), 'new');
    assert.equal(fs.existsSync(path.join(stateDirOf(fx), 'pull-in-progress.state')), false);
    assert.equal(fs.readFileSync(note, 'utf8').trim(), 'Held for another reason.');
    git(fx.cloneDir, ['remote', 'set-url', 'origin', url]);
    const again = await runAutopullAsync(fx.cloneDir, args);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), fx.next, `${again.stderr}\n${again.stdout}`);
    assert.equal(fx.packages('.venv'), 'new');
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('openclaw-autopull.ps1 keeps the marker while the earlier packages cannot be put back, and tries again', { concurrency: true }, async () => {
  const fx = createSwapFixture();
  let held;
  try {
    cutPowerAfterSwap(fx);
    // A folder in the way of the lock file stands for another program holding it.
    held = path.join(fx.cloneDir, 'logs', 'autopull', 'venv-switch.lock');
    fs.mkdirSync(held, { recursive: true });
    const args = [...quietArgs, '-BackendPort', String(await getFreePort())];
    const res = await runAutopullAsync(fx.cloneDir, args);
    assert.match(res.stdout, /SKIP: an earlier update stopped halfway and its packages could not be put back yet/, `${res.stderr}\n${res.stdout}`);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), fx.before);
    assert.equal(fs.existsSync(path.join(stateDirOf(fx), 'pull-in-progress.state')), true);
    const note = path.join(stateDirOf(fx), 'held.txt');
    assert.match(fs.readFileSync(note, 'utf8'), /could not be put back yet/);
    fs.rmdirSync(held);
    const again = await runAutopullAsync(fx.cloneDir, args);
    assert.equal(fx.packages('.venv'), 'old', `${again.stderr}\n${again.stdout}`);
    assert.doesNotMatch(fs.readFileSync(note, 'utf8'), /could not be put back/);
    assert.match(fs.readFileSync(note, 'utf8'), /are back; the update goes in on the next pass/);
    assert.equal(fs.existsSync(path.join(stateDirOf(fx), 'pull-in-progress.state')), false);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('openclaw-autopull.ps1 changes nothing when it cannot write down what it is about to do', { concurrency: true }, async () => {
  const fx = createSwapFixture();
  try {
    // A folder where the note's file has to go.
    fs.mkdirSync(path.join(stateDirOf(fx), 'pull-in-progress.state.tmp'), { recursive: true });
    const res = await runAutopullAsync(fx.cloneDir, [...quietArgs, '-BackendPort', String(await getFreePort())]);
    assert.equal(res.status, 0, `${res.stderr}\n${res.stdout}`);
    assert.match(res.stdout, /SKIP: could not write down/);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), fx.before);
    assert.equal(fx.packages('.venv'), 'old');
    assert.equal(fs.existsSync(path.join(stateDirOf(fx), 'pending-restart.state')), false);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('openclaw-autopull.ps1 repairs a halfway pull without touching what someone staged elsewhere', { concurrency: true }, async () => {
  const fx = createGitFixture();
  try {
    const before = git(fx.cloneDir, ['rev-parse', 'HEAD']);
    const next = pushUpstreamCommit(fx.seedDir, { 'odysseus/note.txt': 'v2\n', 'odysseus/new.txt': 'new\n' });
    writeRepoFile(fx.cloneDir, 'odysseus/note.txt', 'half');
    writeRepoFile(fx.cloneDir, 'odysseus/new.txt', 'ha');
    writeRepoFile(fx.cloneDir, 'odysseus/mine.txt', 'staged by someone\n');
    git(fx.cloneDir, ['add', 'odysseus']);
    fs.mkdirSync(stateDirOf(fx), { recursive: true });
    fs.writeFileSync(
      path.join(stateDirOf(fx), 'pull-in-progress.state'),
      JSON.stringify({ oldCommit: before, newCommit: next, added: ['odysseus/new.txt'], changed: ['odysseus/note.txt'] }),
    );
    const res = await runAutopullAsync(fx.cloneDir, quietArgs);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), next, `${res.stderr}\n${res.stdout}`);
    assert.equal(git(fx.cloneDir, ['diff', '--cached', '--name-only']), 'odysseus/mine.txt');
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('openclaw-autopull.ps1 keeps a half-written file it could not copy aside', { concurrency: true, skip: process.platform !== 'win32' && 'needs Windows file locks' }, async () => {
  const fx = createGitFixture();
  const file = path.join(fx.cloneDir, 'odysseus', 'note.txt');
  let holder;
  try {
    const before = git(fx.cloneDir, ['rev-parse', 'HEAD']);
    const next = pushUpstreamCommit(fx.seedDir, { 'odysseus/note.txt': 'v2\n' });
    fs.writeFileSync(file, 'half');
    const marker = path.join(stateDirOf(fx), 'pull-in-progress.state');
    fs.mkdirSync(stateDirOf(fx), { recursive: true });
    fs.writeFileSync(marker, JSON.stringify({ oldCommit: before, newCommit: next, added: [], changed: ['odysseus/note.txt'] }));
    holder = spawn('powershell.exe', ['-NoProfile', '-Command', "$f = [IO.File]::Open($env:HOLD_FILE, 'Open', 'Read', 'None'); 'held'; [void][Console]::In.ReadLine(); $f.Close()"], {
      windowsHide: true,
      env: { ...process.env, HOLD_FILE: file },
    });
    await new Promise((resolve) => holder.stdout.once('data', resolve));
    const res = await runAutopullAsync(fx.cloneDir, quietArgs);
    assert.match(res.stdout, /could not be repaired yet/, `${res.stderr}\n${res.stdout}`);
    assert.equal(fs.existsSync(marker), true);
    const closed = new Promise((resolve) => holder.once('close', resolve));
    holder.stdin.end('\n');
    await closed;
    assert.equal(fs.readFileSync(file, 'utf8'), 'half');
  } finally {
    if (holder && holder.exitCode === null) holder.kill();
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('backend-venv.ps1 leaves a package swap alone while another program is in the middle of one', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'backend-venv-'));
  try {
    writeRepoFile(root, 'backend/.venv-previous/Scripts/python.exe', 'old');
    writeRepoFile(root, 'backend/.venv-next/Scripts/python.exe', 'new');
    const script = [
      '. $env:VENV_SCRIPT',
      '$lock = Lock-BackendVenv $env:VENV_ROOT',
      "'locked=' + [bool]$lock",
      'Restore-BackendVenvLeftBehind $env:VENV_ROOT',
      "'live while locked=' + (Test-Path -LiteralPath (Get-BackendVenvPaths $env:VENV_ROOT).Live)",
      "'swap while locked=' + (Switch-BackendVenv $env:VENV_ROOT)",
      '$lock.Dispose()',
      'Restore-BackendVenvLeftBehind $env:VENV_ROOT',
      "'live after=' + (Test-Path -LiteralPath (Get-BackendVenvPaths $env:VENV_ROOT).Live)",
      "'swap after=[' + (Switch-BackendVenv $env:VENV_ROOT) + ']'",
    ].join('\n');
    const res = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script], {
      encoding: 'utf8',
      windowsHide: true,
      env: { ...process.env, VENV_ROOT: root, VENV_SCRIPT: path.join(HERE, 'backend-venv.ps1') },
    });
    assert.deepEqual(res.stdout.trim().split(/\r?\n/), [
      'locked=True',
      'live while locked=False',
      'swap while locked=another program is changing the packages',
      'live after=True',
      'swap after=[]',
    ], res.stderr);
    assert.equal(fs.readFileSync(path.join(root, 'backend/.venv/Scripts/python.exe'), 'utf8'), 'new');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('reinstall-backend-packages.ps1 stops when the packages in use cannot be listed', async () => {
  const fx = createGitFixture({ 'domains/youandinotai.com/backend/requirements.txt': 'a==1\n' });
  try {
    // Runs, but ends with an error for "-m pip freeze".
    const python = path.join(fx.cloneDir, 'backend', '.venv', 'Scripts', 'python.exe');
    fs.mkdirSync(path.dirname(python), { recursive: true });
    fs.copyFileSync(process.execPath, python);
    const res = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(HERE, 'reinstall-backend-packages.ps1'), '-Apply', '-PrepareOnly', '-Commit', git(fx.cloneDir, ['rev-parse', 'HEAD']), '-RepoPath', fx.cloneDir], {
      encoding: 'utf8',
      windowsHide: true,
    });
    const said = `${res.stdout}\n${res.stderr}`;
    assert.match(said, /\[1\/5\]/, said);
    assert.match(said, /pip freeze failed with exit code/, said);
    assert.doesNotMatch(said, /\[2\/5\]/);
    assert.notEqual(res.status, 0);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('openclaw-autopull.ps1 brings in no new code while the live packages are still set aside', { concurrency: true }, async () => {
  const fx = createSwapFixture();
  try {
    // A power cut between the two moves of a swap, and another program holding the lock now.
    const dir = path.join(fx.cloneDir, 'backend');
    fs.renameSync(path.join(dir, '.venv'), path.join(dir, '.venv-previous'));
    const marker = path.join(stateDirOf(fx), 'pull-in-progress.state');
    const held = path.join(stateDirOf(fx), 'venv-switch.lock');
    fs.mkdirSync(held, { recursive: true });
    fs.writeFileSync(marker, JSON.stringify({ oldCommit: fx.before, newCommit: fx.next, packages: 'x', added: [], changed: [] }));
    const args = [...quietArgs, '-BackendPort', String(await getFreePort())];
    const res = await runAutopullAsync(fx.cloneDir, args);
    assert.match(res.stdout, /SKIP: the live backend packages are set aside/, `${res.stderr}\n${res.stdout}`);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), fx.before);
    assert.equal(fs.existsSync(marker), true);
    assert.match(fs.readFileSync(path.join(stateDirOf(fx), 'held.txt'), 'utf8'), /set aside/);
    fs.rmdirSync(held);
    const again = await runAutopullAsync(fx.cloneDir, args);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), fx.next, `${again.stderr}\n${again.stdout}`);
    assert.equal(fx.packages('.venv'), 'new');
    assert.equal(fx.packages('.venv-previous'), 'old');
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('openclaw-autopull.ps1 keeps a copy of what was staged in a file it puts back', { concurrency: true }, async () => {
  const fx = createGitFixture();
  try {
    const before = git(fx.cloneDir, ['rev-parse', 'HEAD']);
    const next = pushUpstreamCommit(fx.seedDir, { 'odysseus/note.txt': 'v2\n' });
    const note = path.join(fx.cloneDir, 'odysseus', 'note.txt');
    const original = fs.readFileSync(note);
    fs.writeFileSync(note, 'only in the index\n');
    git(fx.cloneDir, ['add', 'odysseus/note.txt']);
    fs.writeFileSync(note, original);
    fs.mkdirSync(stateDirOf(fx), { recursive: true });
    fs.writeFileSync(path.join(stateDirOf(fx), 'pull-in-progress.state'), JSON.stringify({ oldCommit: before, newCommit: next, added: [], changed: ['odysseus/note.txt'] }));
    const res = await runAutopullAsync(fx.cloneDir, quietArgs);
    assert.equal(git(fx.cloneDir, ['rev-parse', 'HEAD']), next, `${res.stderr}\n${res.stdout}`);
    const kept = path.join(stateDirOf(fx), fs.readdirSync(stateDirOf(fx)).find((f) => f.startsWith('interrupted-')));
    const patches = fs.readdirSync(kept).filter((f) => f.endsWith('.patch'));
    assert.equal(patches.length, 1);
    assert.match(fs.readFileSync(path.join(kept, patches[0]), 'utf8'), /^\+only in the index/m);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('openclaw-autopull.ps1 still reports restarts that ran out of tries when the last try was cut off', { concurrency: true }, async () => {
  const fx = createGitFixture();
  try {
    const held = path.join(stateDirOf(fx), 'held.txt');
    fs.mkdirSync(stateDirOf(fx), { recursive: true });
    fs.writeFileSync(path.join(stateDirOf(fx), 'pending-restart.state'), JSON.stringify({ services: ['date-app-api'], tries: 3 }));
    await runAutopullAsync(fx.cloneDir, []);
    assert.equal(fs.existsSync(held), false, 'a dry run writes nothing');
    const res = await runAutopullAsync(fx.cloneDir, quietArgs);
    assert.match(res.stdout, /already at HEAD/, `${res.stderr}\n${res.stdout}`);
    assert.match(fs.readFileSync(held, 'utf8'), /after 3 tries: date-app-api/);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('backend-venv.ps1 swaps in only the set it was asked for, and leaves the next set alone during an update', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'backend-venv-'));
  try {
    writeRepoFile(root, 'backend/.venv/Scripts/python.exe', 'old');
    writeRepoFile(root, 'backend/.venv-next/Scripts/python.exe', 'new');
    writeRepoFile(root, 'backend/.venv-next/prepared-for.txt', 'bbb\n');
    writeRepoFile(root, 'logs/autopull/pull-in-progress.state', '{}');
    const script = [
      '. $env:VENV_SCRIPT',
      '$next = (Get-BackendVenvPaths $env:VENV_ROOT).Next',
      "'other set=' + (Switch-BackendVenv $env:VENV_ROOT 'aaa')",
      "'clear in update=' + (Clear-BackendVenvNext $env:VENV_ROOT)",
      "'next kept=' + (Test-Path -LiteralPath $next)",
      "Remove-Item -LiteralPath (Join-Path $env:VENV_ROOT 'logs/autopull/pull-in-progress.state')",
      '$lock = Lock-BackendVenv $env:VENV_ROOT',
      "'clear while locked=' + (Clear-BackendVenvNext $env:VENV_ROOT)",
      '$lock.Dispose()',
      "'right set=[' + (Switch-BackendVenv $env:VENV_ROOT 'bbb') + ']'",
      '[void][IO.Directory]::CreateDirectory($next)',
      "'clear after=[' + (Clear-BackendVenvNext $env:VENV_ROOT) + ']'",
      "'next after=' + (Test-Path -LiteralPath $next)",
    ].join('\n');
    const res = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script], {
      encoding: 'utf8',
      windowsHide: true,
      env: { ...process.env, VENV_ROOT: root, VENV_SCRIPT: path.join(HERE, 'backend-venv.ps1') },
    });
    assert.deepEqual(res.stdout.trim().split(/\r?\n/), [
      'other set=the new packages were made for another version',
      'clear in update=an update is halfway through',
      'next kept=True',
      'clear while locked=another program is changing the packages',
      'right set=[]',
      'clear after=[]',
      'next after=False',
    ], res.stderr);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('reinstall-backend-packages.ps1 stops when another run is already making a set', () => {
  const fx = createGitFixture({ 'domains/youandinotai.com/backend/requirements.txt': 'a==1\n' });
  try {
    writeRepoFile(fx.cloneDir, 'backend/.venv/Scripts/python.exe', 'x');
    fs.mkdirSync(path.join(stateDirOf(fx), 'venv-prepare.lock'), { recursive: true });
    const res = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(HERE, 'reinstall-backend-packages.ps1'), '-Apply', '-PrepareOnly', '-RepoPath', fx.cloneDir], {
      encoding: 'utf8',
      windowsHide: true,
    });
    const said = `${res.stdout}\n${res.stderr}`;
    assert.match(said, /another run is already making a set/, said);
    assert.doesNotMatch(said, /\[1\/5\]/);
    assert.notEqual(res.status, 0);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

// Runs the whole of reinstall-backend-packages.ps1 -Apply with stand-ins for everything outside the
// test folder: Python, the port, the clock, and starting or stopping a program. Nothing live is touched.
function runReinstall(fx, { onLoad = '', onStart = '' } = {}) {
  writeRepoFile(fx.cloneDir, 'backend/.venv/Scripts/python.exe', 'old');
  const script = [
    "$ErrorActionPreference = 'Stop'",
    `function FakePython {
      $global:LASTEXITCODE = 0
      if ($args[1] -eq 'venv') { [void][IO.Directory]::CreateDirectory((Join-Path $args[2] 'Scripts')); [IO.File]::WriteAllText((Join-Path $args[2] 'Scripts/python.exe'), 'new') }
      if ($args[0] -eq '-c') { ${onLoad}; $global:LASTEXITCODE = 0 }
    }`,
    'function FakeTar { & tar @args }',
    `function Start-Process { Write-Host 'API STARTED'; ${onStart} }`,
    "function Stop-Process { Write-Host 'PROCESS STOPPED' }",
    "function Get-NetTCPConnection { Write-Host 'PORT LOOKED AT' }",
    'function Start-Sleep { }',
    '$global:Clock = [datetime]::Now',
    "function Get-Date([string]$Format) { if ($Format) { return $global:Clock.ToString($Format) }; $global:Clock = $global:Clock.AddSeconds(20); return $global:Clock }",
    '. $env:VENV_SCRIPT',
    '$v = Get-BackendVenvPaths $env:FX_CLONE',
    'Set-Alias $v.LivePython FakePython',
    'Set-Alias $v.NextPython FakePython',
    "if (-not $env:SystemRoot) { $env:SystemRoot = '/none'; Set-Alias (Join-Path $env:SystemRoot 'System32\\tar.exe') FakeTar }",
    '& $env:REINSTALL_SCRIPT -Apply -RepoPath $env:FX_CLONE',
    '$ended = $LASTEXITCODE',
    "$free = Lock-BackendVenv $env:FX_CLONE 'venv-prepare.lock'",
    "Write-Host ('LOCK FREE AFTERWARDS: ' + [bool]$free)",
    'exit $ended',
  ].join('\n');
  const res = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script], {
    encoding: 'utf8',
    windowsHide: true,
    env: {
      ...process.env,
      FX_CLONE: fx.cloneDir,
      VENV_SCRIPT: path.join(HERE, 'backend-venv.ps1'),
      REINSTALL_SCRIPT: path.join(HERE, 'reinstall-backend-packages.ps1'),
      GIT_AUTHOR_NAME: 'Test Author', GIT_AUTHOR_EMAIL: 'test@example.com',
      GIT_COMMITTER_NAME: 'Test Author', GIT_COMMITTER_EMAIL: 'test@example.com',
    },
  });
  const dir = path.join(fx.cloneDir, 'backend');
  const setIn = (name) => fs.readFileSync(path.join(dir, name, 'Scripts', 'python.exe'), 'utf8');
  return { status: res.status, said: `${res.stdout}\n${res.stderr}`, dir, setIn };
}
const reinstallFiles = { 'domains/youandinotai.com/backend/requirements.txt': 'a==1\n' };

test('reinstall-backend-packages.ps1 makes one commit its source from the start', () => {
  const fx = createGitFixture(reinstallFiles);
  try {
    const run = runReinstall(fx);
    assert.match(run.said, new RegExp(`the app from ${git(fx.cloneDir, ['rev-parse', 'HEAD'])}`), run.said);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('reinstall-backend-packages.ps1 changes nothing live when other packages were asked for meanwhile', () => {
  const fx = createGitFixture(reinstallFiles);
  try {
    const run = runReinstall(fx, {
      onLoad: "[IO.File]::WriteAllText((Join-Path $env:FX_CLONE 'domains/youandinotai.com/backend/requirements.txt'), 'a==2'); & git -C $env:FX_CLONE commit -q -a -m next",
    });
    assert.match(run.said, /FAILED before anything live was touched: .*another version/, run.said);
    assert.doesNotMatch(run.said, /PORT LOOKED AT|API STARTED|PROCESS STOPPED/);
    assert.equal(run.setIn('.venv'), 'old');
    assert.notEqual(run.status, 0);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('reinstall-backend-packages.ps1 puts the old set back and keeps the one that did not answer', () => {
  const fx = createGitFixture(reinstallFiles);
  try {
    const run = runReinstall(fx);
    assert.equal(run.setIn('.venv'), 'old', run.said);
    const kept = fs.readdirSync(run.dir).filter((f) => f.startsWith('.venv-failed-'));
    assert.equal(kept.length, 1);
    assert.equal(run.setIn(kept[0]), 'new');
    assert.equal(run.said.match(/API STARTED/g).length, 2);
    assert.match(run.said, /API answering with the old set/);
    assert.notEqual(run.status, 0);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

test('reinstall-backend-packages.ps1 starts nothing and says so when the old set cannot be put back', () => {
  const fx = createGitFixture(reinstallFiles);
  try {
    // Another program takes the lock while the new set is being tried.
    const run = runReinstall(fx, {
      onStart: "$l = Join-Path $env:FX_CLONE 'logs/autopull/venv-switch.lock'; if (Test-Path -LiteralPath $l -PathType Leaf) { [IO.File]::Delete($l) }; [void][IO.Directory]::CreateDirectory($l)",
    });
    assert.equal(run.setIn('.venv'), 'new', run.said);
    assert.equal(run.said.match(/API STARTED/g).length, 1, run.said);
    assert.doesNotMatch(run.said, /answering with the old set/);
    assert.match(run.said, /FAILED: the old set could not be put back \(another program is changing the packages\)/);
    assert.notEqual(run.status, 0);
  } finally {
    fs.rmSync(fx.root, { recursive: true, force: true });
  }
});

for (const [when, onLoad] of [['before the swap', "throw 'no'"], ['at its last line', '']]) {
  test(`reinstall-backend-packages.ps1 can be run again in the same window after it ends ${when}`, () => {
    const fx = createGitFixture(reinstallFiles);
    try {
      const run = runReinstall(fx, { onLoad });
      assert.notEqual(run.status, 0, run.said);
      assert.match(run.said, /LOCK FREE AFTERWARDS: True/, run.said);
    } finally {
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  });
}

test('backend-venv.ps1 stops only what was started from the live set since the given time', async () => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'backend-venv-')));
  const python = path.join(root, 'backend', '.venv', 'Scripts', 'python.exe');
  fs.mkdirSync(path.dirname(python), { recursive: true });
  fs.copyFileSync(process.execPath, python);
  const child = spawn(python, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore', windowsHide: true });
  const ended = new Promise((resolve) => child.once('exit', resolve));
  try {
    await new Promise((resolve, reject) => { child.once('spawn', resolve); child.once('error', reject); });
    const res = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', [
      '. $env:VENV_SCRIPT',
      'Stop-BackendVenvStarted $env:VENV_ROOT (Get-Date).AddHours(1)',
      "'before=' + [bool](Get-Process -Id $env:CHILD -ErrorAction SilentlyContinue)",
      'Stop-BackendVenvStarted $env:VENV_ROOT (Get-Date).AddHours(-1)',
    ].join('\n')], {
      encoding: 'utf8',
      windowsHide: true,
      env: { ...process.env, VENV_ROOT: root, CHILD: String(child.pid), VENV_SCRIPT: path.join(HERE, 'backend-venv.ps1') },
    });
    assert.match(res.stdout, /before=True/, res.stderr);
    assert.equal(res.stderr.trim(), '');
    const late = Symbol('still running');
    let timer;
    const how = await Promise.race([ended, new Promise((resolve) => { timer = setTimeout(resolve, 10000, late); })]);
    clearTimeout(timer);
    assert.notEqual(how, late);
  } finally {
    child.kill('SIGKILL');
    await ended;
    fs.rmSync(root, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
  }
});
