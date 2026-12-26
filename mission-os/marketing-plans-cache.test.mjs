import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { createMarketingPlansCache } from './marketing-plans-cache.mjs';
import { createMissionHandler } from './server.mjs';
import { redactJsonBody, redactStreamJson } from './stream-redact.mjs';

// ---- the cache on its own -------------------------------------------------------------------

function manualClock(start = 1_000_000) {
  let t = start;
  return { now: () => t, advance: (ms) => (t += ms) };
}

// Runs the scheduled background rebuild by hand, so a test decides when it happens.
function manualScheduler() {
  const queue = [];
  return {
    schedule: (fn) => queue.push(fn),
    flush: async () => {
      while (queue.length) queue.shift()();
      await new Promise((resolve) => setImmediate(resolve));
    },
    pending: () => queue.length,
  };
}

test('cache: the second call inside the ttl is answered from memory with the same body and no new build', async () => {
  let builds = 0;
  const clock = manualClock();
  const cache = createMarketingPlansCache({ build: () => `body-${++builds}`, ttlMs: 1000, now: clock.now });
  const first = await cache.get();
  clock.advance(500);
  const second = await cache.get();
  assert.equal(builds, 1);
  assert.equal(first.body, 'body-1');
  assert.equal(second.body, first.body);
  assert.equal(second.builtAt, first.builtAt);
  assert.equal(second.stale, false);
});

test('cache: an answer older than the ttl is served at once and rebuilt in the background', async () => {
  let builds = 0;
  const clock = manualClock();
  const sched = manualScheduler();
  const cache = createMarketingPlansCache({
    build: () => `body-${++builds}`,
    ttlMs: 1000,
    now: clock.now,
    schedule: sched.schedule,
  });
  await cache.get();
  clock.advance(5000);
  const stale = await cache.get();
  assert.equal(stale.body, 'body-1', 'the caller is not made to wait for the rebuild');
  assert.equal(stale.stale, true);
  assert.equal(builds, 1, 'the rebuild has not run yet when the caller already has its answer');
  assert.equal(sched.pending(), 1);
  await sched.flush();
  assert.equal(builds, 2);
  const fresh = await cache.get();
  assert.equal(fresh.body, 'body-2');
  assert.equal(fresh.stale, false);
});

test('cache: concurrent callers share one build, first call and background refresh alike', async () => {
  let builds = 0;
  const clock = manualClock();
  const sched = manualScheduler();
  const cache = createMarketingPlansCache({
    build: () => `body-${++builds}`,
    ttlMs: 1000,
    now: clock.now,
    schedule: sched.schedule,
  });
  const firstBatch = await Promise.all([cache.get(), cache.get(), cache.get(), cache.get()]);
  assert.equal(builds, 1);
  assert.deepEqual(new Set(firstBatch.map((r) => r.body)), new Set(['body-1']));

  clock.advance(5000);
  const secondBatch = await Promise.all([cache.get(), cache.get(), cache.get()]);
  assert.equal(sched.pending(), 1, 'three stale callers start one rebuild');
  assert.deepEqual(new Set(secondBatch.map((r) => r.body)), new Set(['body-1']));
  await sched.flush();
  assert.equal(builds, 2);
});

test('cache: a rebuild that throws keeps serving the last good answer and logs the error', async () => {
  const clock = manualClock();
  const sched = manualScheduler();
  const errors = [];
  let fail = false;
  let builds = 0;
  const cache = createMarketingPlansCache({
    build: () => {
      builds += 1;
      if (fail) throw new Error('disk went away');
      return 'good';
    },
    ttlMs: 1000,
    now: clock.now,
    schedule: sched.schedule,
    onError: (err) => errors.push(err.message),
  });
  assert.equal((await cache.get()).body, 'good');
  fail = true;
  clock.advance(5000);
  assert.equal((await cache.get()).body, 'good');
  await sched.flush();
  assert.deepEqual(errors, ['disk went away']);
  // Still answers, and tries again on a later call rather than giving up for good.
  assert.equal((await cache.get()).body, 'good');
  await sched.flush();
  assert.equal(builds, 3);
  assert.equal(errors.length, 2);
  fail = false;
  clock.advance(5000);
  await cache.get();
  await sched.flush();
  assert.equal((await cache.get()).body, 'good');
});

test('cache: with no answer yet a failing build rejects, and the next call tries again', async () => {
  let n = 0;
  const cache = createMarketingPlansCache({
    build: () => {
      if (++n === 1) throw new Error('first build failed');
      return 'ok';
    },
    onError: () => {},
  });
  await assert.rejects(cache.get(), /first build failed/);
  assert.equal((await cache.get()).body, 'ok');
});

test('cache: invalidate makes the next caller wait for a fresh build, and falls back if it throws', async () => {
  let builds = 0;
  let fail = false;
  const cache = createMarketingPlansCache({
    build: () => {
      builds += 1;
      if (fail) throw new Error('boom');
      return `body-${builds}`;
    },
    ttlMs: 60_000,
    onError: () => {},
  });
  assert.equal((await cache.get()).body, 'body-1');
  cache.invalidate();
  assert.equal((await cache.get()).body, 'body-2');
  fail = true;
  cache.invalidate();
  assert.equal((await cache.get()).body, 'body-2', 'last good answer when the rebuild throws');
});

test('cache: a changed key (a rotated secret) is not served from the old answer', async () => {
  let key = 'a';
  let builds = 0;
  const cache = createMarketingPlansCache({ build: () => `body-${++builds}`, keyOf: () => key, ttlMs: 60_000 });
  assert.equal((await cache.get()).body, 'body-1');
  assert.equal((await cache.get()).body, 'body-1');
  key = 'b';
  assert.equal((await cache.get()).body, 'body-2');
});

// ---- the redaction speed that made the endpoint slow ------------------------------------------

function manySecretsEnv(count = 150) {
  const env = {};
  for (let i = 0; i < count; i += 1) {
    env[`FAKE_SERVICE_${i}_TOKEN`] = `fake-secret-value-${i}-${'x'.repeat(30)}`;
  }
  return env;
}

function manyStringsPayload(count = 3000) {
  return {
    ok: true,
    items: Array.from({ length: count }, (_, i) => ({
      id: `ITEM-${i}`,
      title: `Post number ${i} about recycling old power cables in Central Florida`,
      body: `Free pickup for retired hardware, item ${i}. Contact support@example.org or call 555-010-${String(i % 10000).padStart(4, '0')}.`,
    })),
  };
}

test('redaction: a 3000-string answer is redacted in well under a second even with 150 secrets in the environment', () => {
  const env = manySecretsEnv();
  const payload = manyStringsPayload();
  payload.items[7].body = `leaked ${env.FAKE_SERVICE_3_TOKEN} here`;
  const started = performance.now();
  const out = redactStreamJson(payload, { env });
  const ms = performance.now() - started;
  assert.ok(ms < 1500, `redaction took ${Math.round(ms)} ms`);
  assert.equal(out.items[7].body, 'leaked [REDACTED_SECRET] here', 'a live secret value is still removed');
  assert.match(out.items[8].body, /\[REDACTED_EMAIL\]/);
});

// ---- the endpoint ----------------------------------------------------------------------------

function invoke(handler, { method = 'GET', url = '/api/marketing/plans', remoteAddress = '127.0.0.1', headers = {}, body = null } = {}) {
  const chunks = body ? [Buffer.from(JSON.stringify(body))] : [];
  const req = Object.assign(Readable.from(chunks), {
    method,
    url,
    headers: { host: '192.168.0.15:3130', ...headers },
    socket: { remoteAddress },
  });
  let statusCode = 200;
  let text = '';
  const res = {
    headersSent: false,
    writeHead(code) {
      statusCode = code;
      this.headersSent = true;
    },
    end(payload = '') {
      text += String(payload || '');
    },
  };
  return handler(req, res).then(() => ({ statusCode, text }));
}

function plansHandler(overrides = {}, env = {}) {
  let builds = 0;
  const opts = {
    env,
    shellApi: {},
    marketingPlans: {
      build: () => {
        builds += 1;
        return JSON.stringify({ ok: true, identity: 'social-command-center-v5', generatedAt: `build-${builds}` });
      },
      ...overrides,
    },
  };
  return { handler: createMissionHandler(opts), builds: () => builds };
}

test('endpoint: the second GET returns the same body from memory without building again', async () => {
  const { handler, builds } = plansHandler();
  const first = await invoke(handler);
  const second = await invoke(handler);
  assert.equal(first.statusCode, 200);
  assert.equal(second.text, first.text);
  assert.equal(JSON.parse(second.text).identity, 'social-command-center-v5');
  assert.equal(builds(), 1);
});

test('endpoint: concurrent GETs share one build', async () => {
  const { handler, builds } = plansHandler();
  const all = await Promise.all([invoke(handler), invoke(handler), invoke(handler), invoke(handler)]);
  assert.equal(builds(), 1);
  assert.equal(new Set(all.map((r) => r.text)).size, 1);
});

test('endpoint: a failed rebuild keeps serving the last good body and the server stays up', async () => {
  const clock = manualClock();
  const sched = manualScheduler();
  const errors = [];
  let fail = false;
  const { handler } = plansHandler(
    {
      build: () => {
        if (fail) throw new Error('rebuild exploded');
        return JSON.stringify({ ok: true, identity: 'social-command-center-v5', generatedAt: 'good' });
      },
      ttlMs: 1000,
      now: clock.now,
      schedule: sched.schedule,
      onError: (err) => errors.push(err.message),
    },
  );
  const good = await invoke(handler);
  fail = true;
  clock.advance(5000);
  const during = await invoke(handler);
  await sched.flush();
  const after = await invoke(handler);
  assert.equal(during.statusCode, 200);
  assert.equal(during.text, good.text);
  assert.equal(after.statusCode, 200);
  assert.equal(after.text, good.text);
  assert.ok(errors.includes('rebuild exploded'));
});

test('endpoint: outside callers still need the token, home LAN callers do not, and a write invalidates the cached answer', async () => {
  const { handler, builds } = plansHandler({}, { MISSION_OS_TOKEN: 'a-token-long-enough-1234' });
  const denied = await invoke(handler, { remoteAddress: '203.0.113.9', headers: { host: '192.168.0.15:3130' } });
  assert.equal(denied.statusCode, 401);
  assert.equal(builds(), 0, 'a refused caller never triggers a build');
  const homeLan = await invoke(handler, { remoteAddress: '192.168.0.99', headers: { host: '192.168.0.15:3130' } });
  assert.equal(homeLan.statusCode, 200);
  assert.equal(builds(), 1);
  const allowed = await invoke(handler, {
    remoteAddress: '192.168.0.99',
    headers: { host: '192.168.0.15:3130', 'x-mission-os-token': 'a-token-long-enough-1234' },
  });
  assert.equal(allowed.statusCode, 200);
  assert.equal(builds(), 1);
  const write = await invoke(handler, {
    method: 'POST',
    url: '/api/marketing/status',
    body: { id: 'NO-SUCH-CAMPAIGN', status: 'APPROVED' },
    headers: { 'x-mission-os-token': 'a-token-long-enough-1234', 'content-type': 'application/json' },
  });
  assert.equal(write.statusCode, 200);
  await invoke(handler);
  assert.equal(builds(), 2, 'after a write the next GET rebuilds');
});

test('endpoint: the cached body is redacted exactly like a freshly written one', async () => {
  const env = { FAKE_SERVICE_TOKEN: 'fake-secret-value-0123456789' };
  const raw = JSON.stringify({ ok: true, identity: 'social-command-center-v5', note: `x ${env.FAKE_SERVICE_TOKEN} y`, mail: 'a@example.org' }, null, 2);
  const { handler } = plansHandler({ build: () => redactJsonBody(raw, { env }) }, env);
  const res = await invoke(handler);
  assert.equal(res.text, redactJsonBody(raw, { env }));
  assert.doesNotMatch(res.text, /fake-secret-value/);
  assert.match(res.text, /REDACTED_SECRET/);
});

test('endpoint: with the real build and 150 secrets set, the second GET is fast and returns the same body', async () => {
  const env = manySecretsEnv();
  const handler = createMissionHandler({ env, shellApi: {} });
  await invoke(handler);
  const started = performance.now();
  const second = await invoke(handler);
  const ms = performance.now() - started;
  assert.equal(second.statusCode, 200);
  assert.ok(ms < 500, `second GET took ${Math.round(ms)} ms`);
  const parsed = JSON.parse(second.text);
  assert.equal(parsed.identity, 'social-command-center-v5');
  assert.ok(Array.isArray(parsed.campaigns));
  assert.equal((await invoke(handler)).text, second.text);
});
