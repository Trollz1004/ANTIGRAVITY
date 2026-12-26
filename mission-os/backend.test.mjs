import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { safeResolveRepoPath, readRepoFile, MAX_REPO_FILE_BYTES } from './live-tabs-backend.mjs';
import { HOST, PORT, handleMissionRequest, isLoopbackAddress, resolveMissionOsBind } from './server.mjs';

const source = fs.readFileSync(new URL('./server.mjs', import.meta.url), 'utf8');

function invokeMissionHandler({ method = 'GET', url = '/', remoteAddress = '127.0.0.1', headers = {}, body = null }) {
  const chunks = body ? [Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))] : [];
  const req = Object.assign(Readable.from(chunks), {
    method,
    url,
    headers: { host: '192.168.0.15:3130', ...headers },
    socket: { remoteAddress },
  });
  let statusCode = 200;
  let responseHeaders = {};
  let responseBody = '';
  const res = {
    headersSent: false,
    writeHead(code, hdrs = {}) {
      statusCode = code;
      responseHeaders = hdrs;
      this.headersSent = true;
    },
    end(payload = '') {
      responseBody += String(payload || '');
    },
  };
  return handleMissionRequest(req, res).then(() => {
    let parsed = null;
    try {
      parsed = responseBody ? JSON.parse(responseBody) : null;
    } catch {
      parsed = responseBody;
    }
    return {
      statusCode,
      headers: responseHeaders,
      body: parsed,
    };
  });
}

test('startup does not fabricate health or versions and contains zero hardcoded user paths or retired nodes', () => {
  assert.doesNotMatch(source, /listening: true|version: 'agy 1\.4\.0'|version: 'Claude Code 2\.1\.278'/);
  assert.doesNotMatch(source, /Users[\\/]+(?:joshl|joshi|NSFW_BOTS)/i);
  assert.doesNotMatch(source, /sabretooth/i);
});

test('dispatch never bypasses permissions or passes user input into cmd', () => {
  assert.doesNotMatch(source, /--dangerously-skip-permissions|--always-approve/);
  assert.doesNotMatch(source, /spawn\(isCmd \? 'cmd.exe'/);
});

test('resolveMissionOsBind binds 127.0.0.1 with warning when token is unset, fails closed on explicit LAN bind without token, and binds 0.0.0.0 with token', () => {
  const warnings = [];
  const noTokenHost = resolveMissionOsBind({ env: {}, port: 3130, warn: (msg) => warnings.push(msg) });
  assert.equal(noTokenHost, '127.0.0.1');
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /MISSION_OS_TOKEN/);
  assert.doesNotMatch(warnings[0], /127\.0\.0\.1:\d+/);

  assert.throws(() => resolveMissionOsBind({ env: { MISSION_OS_HOST: '0.0.0.0' }, port: 3130, warn: () => {} }));
  assert.throws(() => resolveMissionOsBind({ env: { MISSION_OS_HOST: '192.168.0.15' }, port: 3130, warn: () => {} }));
  assert.equal(resolveMissionOsBind({ env: { MISSION_OS_TOKEN: 'tok' }, port: 3130, warn: () => {} }), '0.0.0.0');
  assert.equal(resolveMissionOsBind({ env: { FLEET_SHARED_TOKEN: 'tok' }, port: 3130, warn: () => {} }), '0.0.0.0');

  assert.ok(['127.0.0.1', '0.0.0.0'].includes(HOST));
  assert.equal(PORT, 3130);
  assert.match(source, /guardRequest\(req/);
  assert.equal(isLoopbackAddress('127.0.0.1'), true);
  assert.equal(isLoopbackAddress('::1'), true);
  assert.equal(isLoopbackAddress('192.168.0.40'), false);
});

test('loopback requests to mission-os guarded routes succeed cleanly without 503 when MISSION_OS_TOKEN is unset', async () => {
  const prevToken = process.env.MISSION_OS_TOKEN;
  const prevFleet = process.env.FLEET_SHARED_TOKEN;
  delete process.env.MISSION_OS_TOKEN;
  delete process.env.FLEET_SHARED_TOKEN;
  try {
    const res = await invokeMissionHandler({
      method: 'GET',
      url: '/api/mos-state.json',
      remoteAddress: '127.0.0.1',
      headers: { host: '127.0.0.1:3130' },
    });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body?.identity, 'mission-agent-os');
  } finally {
    if (prevToken === undefined) delete process.env.MISSION_OS_TOKEN;
    else process.env.MISSION_OS_TOKEN = prevToken;
    if (prevFleet === undefined) delete process.env.FLEET_SHARED_TOKEN;
    else process.env.FLEET_SHARED_TOKEN = prevFleet;
  }
});

test('Finding 5: safeResolveRepoPath and readRepoFile refuse sibling traversal and sensitive files while allowing normal files', () => {
  const baseTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-sec5-'));
  const repoDir = path.join(baseTmp, 'repo');
  const siblingDir = path.join(baseTmp, 'repo-sibling');
  fs.mkdirSync(repoDir, { recursive: true });
  fs.mkdirSync(siblingDir, { recursive: true });

  try {
    fs.writeFileSync(path.join(siblingDir, 'escape.txt'), 'sibling secret', 'utf8');
    fs.writeFileSync(path.join(repoDir, '.env'), 'DUMMY_KEY=dummy', 'utf8');
    fs.writeFileSync(path.join(repoDir, '.env.local'), 'DUMMY_KEY=dummy', 'utf8');
    fs.writeFileSync(path.join(repoDir, 'app.env'), 'DUMMY_KEY=dummy', 'utf8');
    fs.writeFileSync(path.join(repoDir, 'env-prod.json'), '{}', 'utf8');
    fs.writeFileSync(path.join(repoDir, 'server.pem'), 'pem', 'utf8');
    fs.writeFileSync(path.join(repoDir, 'private.key'), 'key', 'utf8');
    fs.writeFileSync(path.join(repoDir, 'id_ed25519'), 'ssh', 'utf8');
    fs.writeFileSync(path.join(repoDir, 'putty.ppk'), 'ppk', 'utf8');
    fs.writeFileSync(path.join(repoDir, 'service-credentials.json'), '{}', 'utf8');
    fs.writeFileSync(path.join(repoDir, 'my-secret.txt'), 'sec', 'utf8');
    fs.writeFileSync(path.join(repoDir, 'auth-token.txt'), 'tok', 'utf8');
    fs.mkdirSync(path.join(repoDir, '.git'), { recursive: true });
    fs.writeFileSync(path.join(repoDir, '.git', 'config'), 'gitconfig', 'utf8');
    fs.mkdirSync(path.join(repoDir, 'node_modules', 'pkg'), { recursive: true });
    fs.writeFileSync(path.join(repoDir, 'node_modules', 'pkg', 'index.js'), 'mod', 'utf8');
    fs.mkdirSync(path.join(repoDir, 'vault'), { recursive: true });
    fs.writeFileSync(path.join(repoDir, 'vault', 'note.md'), 'vault note', 'utf8');
    fs.writeFileSync(path.join(repoDir, 'README.md'), 'Normal documentation content', 'utf8');

    assert.equal(safeResolveRepoPath('../repo-sibling/escape.txt', repoDir), null);
    const siblingRes = readRepoFile('../repo-sibling/escape.txt', MAX_REPO_FILE_BYTES, repoDir);
    assert.equal(siblingRes.ok, false);
    assert.equal(siblingRes.status, 403);

    for (const deniedRel of [
      '.env',
      '.env.local',
      'app.env',
      'env-prod.json',
      'server.pem',
      'private.key',
      'id_ed25519',
      'putty.ppk',
      'service-credentials.json',
      'my-secret.txt',
      'auth-token.txt',
      '.git/config',
      'node_modules/pkg/index.js',
      'vault/note.md',
    ]) {
      const deniedRes = readRepoFile(deniedRel, MAX_REPO_FILE_BYTES, repoDir);
      assert.equal(deniedRes.ok, false, `Expected ${deniedRel} to be refused`);
      assert.equal(deniedRes.status, 403, `Expected 403 for ${deniedRel}`);
    }

    assert.equal(MAX_REPO_FILE_BYTES, 512 * 1024);
    const normalRes = readRepoFile('README.md', MAX_REPO_FILE_BYTES, repoDir);
    assert.equal(normalRes.ok, true);
    assert.equal(normalRes.status, 200);
    assert.equal(normalRes.content, 'Normal documentation content');
  } finally {
    fs.rmSync(baseTmp, { recursive: true, force: true });
  }
});

test('Home LAN callers use pages, /api/*, /api/v1/* and /v1/* with no token; callers outside the home LAN still need the token; cross-origin POST is refused', async () => {
  const prevToken = process.env.MISSION_OS_TOKEN;
  process.env.MISSION_OS_TOKEN = 'test-mission-os-lan-token-999';
  try {
    for (const route of [
      '/api/wheel',
      '/api/marketing/plans',
      '/api/live/agents',
      '/api/mos-state.json',
      '/live',
      '/api/v1/status',
      '/v1/models',
    ]) {
      const open = await invokeMissionHandler({
        method: 'GET',
        url: route,
        remoteAddress: '192.168.0.40',
        headers: { accept: 'text/html' },
      });
      assert.equal(open.statusCode, 200, `Expected home LAN ${route} to open with no token`);
    }

    const authedHeader = await invokeMissionHandler({
      method: 'GET',
      url: '/api/mos-state.json',
      remoteAddress: '192.168.0.40',
      headers: {
        host: '192.168.0.15:3130',
        'x-mission-os-token': 'test-mission-os-lan-token-999',
      },
    });
    assert.equal(authedHeader.statusCode, 200);
    assert.equal(authedHeader.body?.identity, 'mission-agent-os');

    const authedBearer = await invokeMissionHandler({
      method: 'GET',
      url: '/api/mos-state.json',
      remoteAddress: '192.168.0.40',
      headers: {
        host: '192.168.0.15:3130',
        authorization: 'Bearer test-mission-os-lan-token-999',
      },
    });
    assert.equal(authedBearer.statusCode, 200);

    // A caller outside the home LAN is still closed out on every route, even with an allowed Host.
    for (const route of ['/api/mos-state.json', '/api/v1/status', '/v1/models', '/']) {
      const outside = await invokeMissionHandler({
        method: 'GET',
        url: route,
        remoteAddress: '203.0.113.9',
      });
      assert.equal(outside.statusCode, 401, `Expected outside caller ${route} to need the token`);
    }

    // Token unset: the home LAN stays open on every route, while outside callers fail closed with 503.
    process.env.MISSION_OS_TOKEN = '';
    for (const route of ['/api/mos-state.json', '/api/v1/status', '/v1/models']) {
      const openNoToken = await invokeMissionHandler({
        method: 'GET',
        url: route,
        remoteAddress: '192.168.0.40',
      });
      assert.equal(openNoToken.statusCode, 200, `Expected home LAN ${route} to stay open with no token set`);
    }
    const outsideNoToken = await invokeMissionHandler({
      method: 'GET',
      url: '/api/mos-state.json',
      remoteAddress: '203.0.113.9',
    });
    assert.equal(outsideNoToken.statusCode, 503);
  } finally {
    if (prevToken === undefined) delete process.env.MISSION_OS_TOKEN;
    else process.env.MISSION_OS_TOKEN = prevToken;
  }

  const crossOriginVerify = await invokeMissionHandler({
    method: 'POST',
    url: '/api/bridge/verify',
    remoteAddress: '127.0.0.1',
    headers: {
      host: '192.168.0.15:3130',
      origin: 'https://evil.example',
      'content-type': 'application/json',
    },
    body: { node: 't5500', lane: 'hermes' },
  });
  assert.equal(crossOriginVerify.statusCode, 403);
});

test('Stage E4 /health and /api/mos-state.json show only counts and nodeLight (stream-safe: no setting names, no file names, no secret values)', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mission-os-e4-'));
  const driftPath = path.join(tmpDir, 'agent-drift.json');
  const prevFleet = process.env.FLEET_SHARED_TOKEN;
  const prevMission = process.env.MISSION_OS_TOKEN;
  const prevDrift = process.env.AGENT_DRIFT_PATH;
  const fakeSecret = 'fake-never-expose-mos-token-7788';
  try {
    delete process.env.FLEET_SHARED_TOKEN;
    delete process.env.MISSION_OS_TOKEN;
    process.env.AGENT_DRIFT_PATH = driftPath;
    fs.writeFileSync(driftPath, JSON.stringify({ driftedFiles: [] }), 'utf8');

    const amberMissing = await invokeMissionHandler({ url: '/health' });
    assert.equal(amberMissing.statusCode, 200);
    assert.equal('missingEnv' in amberMissing.body, false);
    assert.equal(JSON.stringify(amberMissing.body).includes('FLEET_SHARED_TOKEN'), false);
    assert.equal(amberMissing.body.missingEnvCount, 1);
    assert.equal(amberMissing.body.nodeLight, 'amber');

    process.env.MISSION_OS_TOKEN = fakeSecret;
    const greenHealth = await invokeMissionHandler({ url: '/health' });
    assert.equal(greenHealth.statusCode, 200);
    assert.equal(greenHealth.body.missingEnvCount, 0);
    assert.equal(greenHealth.body.driftedCount, 0);
    assert.equal(greenHealth.body.nodeLight, 'green');
    assert.equal(JSON.stringify(greenHealth.body).includes(fakeSecret), false);

    fs.writeFileSync(
      driftPath,
      JSON.stringify({ driftedFiles: [{ file: 'CLAUDE.md', reason: 'stale' }] }),
      'utf8',
    );
    const mosState = await invokeMissionHandler({ url: '/api/mos-state.json' });
    assert.equal(mosState.statusCode, 200);
    assert.equal(mosState.body.nodeLight, 'amber');
    assert.equal(mosState.body.driftedCount, 1);
    assert.equal(mosState.body.agentDrift.present, true);
    assert.equal(JSON.stringify(mosState.body).includes('CLAUDE.md'), false);
    assert.equal('driftedFiles' in mosState.body, false);
    assert.equal(JSON.stringify(mosState.body).includes(fakeSecret), false);
  } finally {
    if (prevFleet === undefined) delete process.env.FLEET_SHARED_TOKEN;
    else process.env.FLEET_SHARED_TOKEN = prevFleet;
    if (prevMission === undefined) delete process.env.MISSION_OS_TOKEN;
    else process.env.MISSION_OS_TOKEN = prevMission;
    if (prevDrift === undefined) delete process.env.AGENT_DRIFT_PATH;
    else process.env.AGENT_DRIFT_PATH = prevDrift;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
test('GET /api/mos-state.json and GET /api/marketing/plans on loopback without token return 200 with watchdog identity strings mission-agent-os and social-command-center-v5', async () => {
  const prevMosToken = process.env.MISSION_OS_TOKEN;
  const prevFleetToken = process.env.FLEET_SHARED_TOKEN;
  delete process.env.MISSION_OS_TOKEN;
  delete process.env.FLEET_SHARED_TOKEN;
  try {
    const mosRes = await invokeMissionHandler({
      method: 'GET',
      url: '/api/mos-state.json',
      remoteAddress: '127.0.0.1',
      headers: { host: '127.0.0.1:3130' },
    });
    assert.equal(mosRes.statusCode, 200);
    assert.equal(mosRes.body?.identity, 'mission-agent-os');

    const plansRes = await invokeMissionHandler({
      method: 'GET',
      url: '/api/marketing/plans',
      remoteAddress: '127.0.0.1',
      headers: { host: '127.0.0.1:3130' },
    });
    assert.equal(plansRes.statusCode, 200);
    assert.equal(plansRes.body?.identity, 'social-command-center-v5');
  } finally {
    if (prevMosToken === undefined) delete process.env.MISSION_OS_TOKEN;
    else process.env.MISSION_OS_TOKEN = prevMosToken;
    if (prevFleetToken === undefined) delete process.env.FLEET_SHARED_TOKEN;
    else process.env.FLEET_SHARED_TOKEN = prevFleetToken;
  }
});

test('Outside callers with an allowed Host get the plain JSON 401 guard and no login form; the token header and Bearer both work', async () => {
  const prevToken = process.env.MISSION_OS_TOKEN;
  const prevFleet = process.env.FLEET_SHARED_TOKEN;
  const token = 'test-outside-caller-token-999';
  process.env.MISSION_OS_TOKEN = token;
  delete process.env.FLEET_SHARED_TOKEN;
  const outside = '203.0.113.9';
  try {
    // Browser page loads and API calls from outside the home LAN get the same JSON 401, never a form.
    for (const route of ['/', '/live', '/lan-login']) {
      const page = await invokeMissionHandler({ url: route, remoteAddress: outside, headers: { accept: 'text/html' } });
      assert.equal(page.statusCode, 401, route);
      assert.equal(page.body?.error, 'Unauthorized', route);
    }
    for (const route of ['/api/mos-state.json', '/api/v1/status', '/v1/models']) {
      const api = await invokeMissionHandler({ url: route, remoteAddress: outside });
      assert.equal(api.statusCode, 401, route);
    }

    // With the token header or Bearer, that caller gets pages and machine routes again.
    const pageWithHeader = await invokeMissionHandler({
      url: '/live',
      remoteAddress: outside,
      headers: { accept: 'text/html', 'x-mission-os-token': token },
    });
    assert.equal(pageWithHeader.statusCode, 200);
    assert.match(String(pageWithHeader.body), /Mission Control/);
    assert.equal(pageWithHeader.headers['Referrer-Policy'], 'no-referrer');
    const stateWithHeader = await invokeMissionHandler({
      url: '/api/mos-state.json',
      remoteAddress: outside,
      headers: { accept: 'application/json', 'x-mission-os-token': token },
    });
    assert.equal(stateWithHeader.statusCode, 200);
    assert.equal(stateWithHeader.body?.identity, 'mission-agent-os');
    const machineWithHeader = await invokeMissionHandler({
      url: '/api/v1/status',
      remoteAddress: outside,
      headers: { accept: 'application/json', 'x-mission-os-token': token },
    });
    assert.equal(machineWithHeader.statusCode, 200);
    const modelWithBearer = await invokeMissionHandler({
      url: '/v1/models',
      remoteAddress: outside,
      headers: { accept: 'application/json', authorization: `Bearer ${token}` },
    });
    assert.equal(modelWithBearer.statusCode, 200);
  } finally {
    if (prevToken === undefined) delete process.env.MISSION_OS_TOKEN;
    else process.env.MISSION_OS_TOKEN = prevToken;
    if (prevFleet === undefined) delete process.env.FLEET_SHARED_TOKEN;
    else process.env.FLEET_SHARED_TOKEN = prevFleet;
  }
});
