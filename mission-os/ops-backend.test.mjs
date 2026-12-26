import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as ops from './ops-backend.mjs';

test('origin and Host guards stay strict; home LAN callers skip the token on pages and /api/* while /api/v1, /v1 and outside callers still need it', () => {
  assert.equal(typeof ops.guardRequest, 'function');
  assert.equal(typeof ops.verifyMissionOsToken, 'function');
  assert.equal(typeof ops.isHomeLanAddress, 'function');
  for (const home of ['192.168.0.40', '192.168.0.74', '10.1.2.3', '172.16.0.5', '172.31.255.254', '::ffff:192.168.0.40']) {
    assert.equal(ops.isHomeLanAddress(home), true, home);
  }
  for (const other of ['8.8.8.8', '172.15.0.1', '172.32.0.1', '203.0.113.9', '192.168.0.999', 'not-an-ip', '']) {
    assert.equal(ops.isHomeLanAddress(other), false, other);
  }

  const req = (headers, method = 'POST', remoteAddress = '127.0.0.1', url = '/api/wheel') => ({
    headers,
    method,
    url,
    socket: { remoteAddress },
  });

  // Foreign Host or cross-origin POST rejected with 403
  assert.equal(
    ops.guardRequest(req({ host: '127.0.0.1:3130', origin: 'https://evil.example', 'content-type': 'application/json' }), 3130),
    403
  );
  assert.equal(ops.guardRequest(req({ host: 'evil.example:3130' }, 'GET'), 3130), 403);
  assert.equal(ops.guardRequest(req({ host: '127.0.0.1:3130', 'content-type': 'application/json' }), 3130), 403);

  // Same-origin permitted on loopback AND 192.168.0.15:3130 when caller is local
  assert.equal(
    ops.guardRequest(
      req({ host: '127.0.0.1:3130', origin: 'http://127.0.0.1:3130', 'content-type': 'application/json' }),
      3130
    ),
    0
  );
  assert.equal(
    ops.guardRequest(
      req({ host: '192.168.0.15:3130', origin: 'http://192.168.0.15:3130', 'content-type': 'application/json' }),
      3130
    ),
    0
  );

  // Disk .env files are never read: a caller outside the home LAN (even with an allowed Host) is
  // still refused when no token is configured.
  const tmpEnvDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-no-dotenv-'));
  try {
    fs.writeFileSync(path.join(tmpEnvDir, '.env'), 'MISSION_OS_TOKEN=from-disk-must-be-ignored\n', 'utf8');
    assert.equal(ops.readMissionOsToken({ env: {}, repoRoot: tmpEnvDir }), '');
    assert.equal(
      ops.guardRequest(
        req({ host: '192.168.0.15:3130', 'x-mission-os-token': 'from-disk-must-be-ignored' }, 'GET', '203.0.113.9'),
        3130,
        { env: {}, repoRoot: tmpEnvDir }
      ),
      503
    );
  } finally {
    fs.rmSync(tmpEnvDir, { recursive: true, force: true });
  }

  const tokenEnv = { MISSION_OS_TOKEN: 'super-secret-mission-os-token-2026' };
  // Home LAN callers (192.168.0.40, the same house network) open pages and /api/* with no token,
  // whether or not a token is configured.
  assert.equal(
    ops.guardRequest(req({ host: '192.168.0.15:3130' }, 'GET', '192.168.0.40'), 3130, { env: tokenEnv }),
    0
  );
  assert.equal(
    ops.guardRequest(
      req({ host: '192.168.0.15:3130' }, 'GET', '192.168.0.40', '/'),
      3130,
      { env: { MISSION_OS_TOKEN: '' } }
    ),
    0
  );
  // Same-origin JSON writes from the home LAN pass with no token; the write checks still hold.
  const lanWrite = (headers) =>
    req({ host: '192.168.0.15:3130', ...headers }, 'POST', '192.168.0.40', '/api/live/support/draft');
  assert.equal(
    ops.guardRequest(lanWrite({ origin: 'http://192.168.0.15:3130', 'content-type': 'application/json' }), 3130, { env: tokenEnv }),
    0
  );
  assert.equal(ops.guardRequest(lanWrite({ 'content-type': 'application/json' }), 3130, { env: tokenEnv }), 403);
  assert.equal(
    ops.guardRequest(lanWrite({ origin: 'https://evil.example', 'content-type': 'application/json' }), 3130, { env: tokenEnv }),
    403
  );
  assert.equal(
    ops.guardRequest(lanWrite({ origin: 'http://192.168.0.15:3130', 'content-type': 'text/plain' }), 3130, { env: tokenEnv }),
    415
  );
  assert.equal(
    ops.guardRequest(
      lanWrite({ 'sec-fetch-site': 'cross-site', origin: 'http://192.168.0.15:3130', 'content-type': 'application/json' }),
      3130,
      { env: tokenEnv }
    ),
    403
  );

  // Machine routes (/api/v1/*, /v1/*) still require the token header, even from the home LAN.
  const lanMachine = (headers, url = '/api/v1/status') =>
    req({ host: '192.168.0.15:3130', ...headers }, 'GET', '192.168.0.40', url);
  assert.equal(ops.guardRequest(lanMachine({}), 3130, { env: tokenEnv }), 401);
  assert.equal(ops.guardRequest(lanMachine({ 'x-mission-os-token': 'wrong-token' }), 3130, { env: tokenEnv }), 401);
  assert.equal(
    ops.guardRequest(lanMachine({ 'x-mission-os-token': 'super-secret-mission-os-token-2026' }), 3130, { env: tokenEnv }),
    0
  );
  assert.equal(ops.guardRequest(lanMachine({}, '/v1/models'), 3130, { env: tokenEnv, requireToken: true }), 401);
  assert.equal(ops.guardRequest(lanMachine({}, '/v1/models'), 3130, { env: {}, requireToken: true }), 503);

  // A supplied token header is still verified; a wrong one is refused.
  assert.equal(
    ops.guardRequest(
      req({ host: '192.168.0.15:3130', 'x-mission-os-token': 'wrong-token' }, 'GET', '192.168.0.40'),
      3130,
      { env: tokenEnv }
    ),
    401
  );
  assert.equal(
    ops.guardRequest(
      req({ host: '192.168.0.15:3130', 'x-mission-os-token': 'super-secret-mission-os-token-2026' }, 'GET', '192.168.0.40'),
      3130,
      { env: tokenEnv }
    ),
    0
  );
  assert.equal(
    ops.guardRequest(
      req({ host: '192.168.0.15:3130', 'x-mission-os-token': 'fleet-shared-tok' }, 'GET', '192.168.0.40'),
      3130,
      { env: { FLEET_SHARED_TOKEN: 'fleet-shared-tok' } }
    ),
    0
  );

  // Callers outside the home LAN (even with an allowed Host) still need the token.
  const outside = (headers) => req({ host: '192.168.0.15:3130', ...headers }, 'GET', '203.0.113.9');
  assert.equal(ops.guardRequest(outside({}), 3130, { env: tokenEnv }), 401);
  assert.equal(ops.guardRequest(outside({ 'x-mission-os-token': 'wrong-token' }), 3130, { env: tokenEnv }), 401);
  assert.equal(
    ops.guardRequest(outside({ 'x-mission-os-token': 'super-secret-mission-os-token-2026' }), 3130, { env: tokenEnv }),
    0
  );
  assert.equal(ops.guardRequest(outside({}), 3130, { env: {} }), 503);

  // Loopback callers on /api/v1/* and other routes succeed without 503/401 when no token is configured
  assert.equal(
    ops.guardRequest(req({ host: '127.0.0.1:3130' }, 'GET', '127.0.0.1', '/api/v1/status'), 3130, { env: {} }),
    0
  );
  assert.equal(
    ops.guardRequest(
      req({ host: '127.0.0.1:3130', origin: 'http://127.0.0.1:3130', 'content-type': 'application/json' }, 'POST', '127.0.0.1', '/api/v1/status'),
      3130,
      { env: {} }
    ),
    0
  );
  assert.equal(
    ops.guardRequest(
      req(
        {
          host: '192.168.0.15:3130',
          authorization: 'Bearer super-secret-mission-os-token-2026',
          'content-type': 'application/json',
        },
        'POST',
        '192.168.0.40'
      ),
      3130,
      { env: tokenEnv }
    ),
    0
  );

  // Even with valid token, foreign browser Origin is still refused with 403
  assert.equal(
    ops.guardRequest(
      req(
        {
          host: '192.168.0.15:3130',
          origin: 'https://evil.example',
          'x-mission-os-token': 'super-secret-mission-os-token-2026',
          'content-type': 'application/json',
        },
        'POST',
        '192.168.0.40'
      ),
      3130,
      { env: tokenEnv }
    ),
    403
  );
});

test('browser URL validator rejects executable schemes and credentials', () => {
  assert.equal(typeof ops.browserURL, 'function');
  for (const s of ['file:///C:/secret', 'javascript:alert(1)', 'http://u:p@example.com', 'data:text/html,x']) {
    assert.throws(() => ops.browserURL(s));
  }
  assert.equal(ops.browserURL('https://example.com/'), 'https://example.com/');
});

test('all read views return sourced envelopes with no invented activity', async () => {
  assert.equal(typeof ops.readOps, 'function');
  for (const view of [
    'board',
    'memory',
    'node',
    'logs',
    'support',
    'hermes',
    'settings',
    'browser',
    'video',
    'youtube',
    'marketing',
    'ecosystem',
  ]) {
    const v = await ops.readOps(view, {
      root: 'C:/ANTIGRAVITY',
      state: async () => ({ services: [] }),
      bridges: async () => ({ bridges: [] }),
    });
    assert.equal(typeof v.ok, 'boolean', view);
    assert.ok(v.generated, view);
    assert.ok(v.source, view);
    assert.ok(Array.isArray(v.items), view);
  }
});

test('browser session cookie is an HMAC of the token and gives an allowed-Host caller outside the home LAN page/UI access, never /api/v1, /v1 or cross-origin writes', () => {
  const env = { MISSION_OS_TOKEN: 'browser-session-token-for-tests' };
  const value = ops.lanSessionValue({ env });
  assert.equal(typeof value, 'string');
  assert.ok(value.length >= 32);
  assert.equal(value.includes('browser-session-token-for-tests'), false);
  assert.notEqual(ops.lanSessionValue({ env: { MISSION_OS_TOKEN: 'other-token' } }), value);
  assert.equal(ops.lanSessionValue({ env: {} }), '');

  const cookieHeader = `${ops.LAN_SESSION_COOKIE}=${value}`;
  const setCookie = ops.lanSessionSetCookie({ env });
  assert.match(setCookie, /^mos_lan_session=/);
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /SameSite=Strict/);
  assert.match(setCookie, /Path=\//);
  assert.equal(setCookie.includes('browser-session-token-for-tests'), false);
  assert.equal(ops.hasLanSession({ headers: { cookie: `a=b; ${cookieHeader}; c=d` } }, { env }), true);
  assert.equal(ops.hasLanSession({ headers: { cookie: `${ops.LAN_SESSION_COOKIE}=wrong` } }, { env }), false);
  assert.equal(ops.hasLanSession({ headers: { cookie: cookieHeader } }, { env: {} }), false);

  // A caller outside the home LAN (even with an allowed Host) needs the cookie or the token.
  const req = (headers, method = 'GET', remoteAddress = '203.0.113.9', url = '/') => ({
    headers,
    method,
    url,
    socket: { remoteAddress },
  });
  const lanHeaders = { host: '192.168.0.15:3130', cookie: cookieHeader };

  // With the cookie, page and UI requests pass without a token header.
  assert.equal(ops.guardRequest(req(lanHeaders), 3130, { env }), 0);
  // No cookie, a wrong cookie, or a rotated token stays refused.
  assert.equal(ops.guardRequest(req({ host: '192.168.0.15:3130' }), 3130, { env }), 401);
  assert.equal(ops.guardRequest(req({ host: '192.168.0.15:3130', cookie: `${ops.LAN_SESSION_COOKIE}=wrong` }), 3130, { env }), 401);
  assert.equal(ops.guardRequest(req(lanHeaders), 3130, { env: { MISSION_OS_TOKEN: 'rotated-token' } }), 401);
  // Machine routes still require the token header itself.
  assert.equal(ops.guardRequest(req(lanHeaders, 'GET', '203.0.113.9', '/api/v1/status'), 3130, { env }), 401);
  assert.equal(
    ops.guardRequest(
      req(
        { host: '192.168.0.15:3130', cookie: cookieHeader, 'x-mission-os-token': 'browser-session-token-for-tests' },
        'GET',
        '203.0.113.9',
        '/api/v1/status'
      ),
      3130,
      { env }
    ),
    0
  );
  assert.equal(ops.guardRequest(req(lanHeaders, 'GET', '203.0.113.9', '/v1/models'), 3130, { env, requireToken: true }), 401);
  // Same-origin JSON writes pass with the cookie; a missing or foreign Origin and non-JSON are refused.
  const write = (headers) => req({ ...lanHeaders, ...headers }, 'POST', '203.0.113.9', '/api/live/support/draft');
  assert.equal(ops.guardRequest(write({ origin: 'http://192.168.0.15:3130', 'content-type': 'application/json' }), 3130, { env }), 0);
  assert.equal(ops.guardRequest(write({ 'content-type': 'application/json' }), 3130, { env }), 403);
  assert.equal(ops.guardRequest(write({ origin: 'https://evil.example', 'content-type': 'application/json' }), 3130, { env }), 403);
  assert.equal(ops.guardRequest(write({ origin: 'http://192.168.0.15:3130', 'content-type': 'text/plain' }), 3130, { env }), 415);
  // No token configured: the cookie can never be minted or accepted.
  assert.equal(ops.guardRequest(req(lanHeaders), 3130, { env: {} }), 503);
  // Home LAN callers do not need the cookie at all.
  assert.equal(ops.guardRequest(req({ host: '192.168.0.15:3130' }, 'GET', '192.168.0.40'), 3130, { env }), 0);
});
