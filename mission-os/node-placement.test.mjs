// Mission OS runs on whichever fleet node ops/fleet/fleet-map.json places it on: the T5500 today,
// STUDIO-4070TI after its own reviewed move. These tests pin the parts that used to assume the
// T5500; the ones about STUDIO-4070TI inject that node instead of reading the placement.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { getServiceUrl } from '../ops/fleet/fleet-map.mjs';
import * as ops from './ops-backend.mjs';
import {
  handleMissionRequest,
  missionOsStartupLine,
  readKeepaliveStatus,
  serviceProbeTarget,
  SERVICES,
} from './server.mjs';
import * as serverModule from './server.mjs';
import { createNodeWatchdog, defaultIncidentsPath, DEFAULT_INCIDENTS_PATH } from './node-watchdog.mjs';
import { STATE_FILE, buildCatalog, probeSingleEntry } from './bridge-registry.mjs';
import { SCC_24_APIS } from './marketing-engine.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const LOOPBACK = ['127', '0', '0', '1'].join('.');
const STUDIO_IP = '192.168.0.74';
const STUDIO_NODE = { id: 'studio-4070ti', name: 'STUDIO-4070TI', ip: STUDIO_IP, host: STUDIO_IP };
// The address the fleet map gives Mission OS, whichever node that is.
const MISSION_OS_HOST = new URL(getServiceUrl('mission-os')).hostname;

function insideRepo(p) {
  const rel = path.relative(REPO_ROOT, path.resolve(p));
  return !rel.startsWith('..') && !path.isAbsolute(rel);
}

function guardReq(headers, method = 'GET', remoteAddress = LOOPBACK, url = '/live') {
  return { headers, method, url, socket: { remoteAddress } };
}

function invoke({ url, host, remoteAddress = LOOPBACK, method = 'GET' }) {
  const req = Object.assign(Readable.from([]), {
    method,
    url,
    headers: { host },
    socket: { remoteAddress, localPort: 3130 },
  });
  let statusCode = 200;
  let body = '';
  const res = {
    headersSent: false,
    writeHead(code) {
      statusCode = code;
      this.headersSent = true;
    },
    end(payload = '') {
      body += String(payload || '');
    },
  };
  return handleMissionRequest(req, res).then(() => ({ statusCode, body }));
}

test('Host guard accepts loopback and every fleet node address from the fleet map, never a public hostname or wildcard', () => {
  assert.deepEqual(ops.allowedHostNames().sort(), [LOOPBACK, '192.168.0.15', '192.168.0.40', STUDIO_IP, 'localhost'].sort());

  // Addresses come from the map that is passed in.
  const customMap = { nodes: { t5500: { id: 't5500', ip: '10.9.0.15' }, lab: { id: 'lab', ip: '10.9.0.99' } }, services: [] };
  assert.deepEqual(ops.allowedHostNames({ fleetMap: customMap }).sort(), [LOOPBACK, '10.9.0.15', '10.9.0.99', 'localhost'].sort());

  // Mission OS answers to its own LAN address on STUDIO-4070TI.
  assert.equal(ops.guardRequest(guardReq({ host: `${STUDIO_IP}:3130` }), 3130, { env: {} }), 0);

  // The tunnel hostnames, a wildcard, the any-address and foreign hosts stay refused, even from loopback.
  for (const h of ['mcp.youandinotai.com', 'dashboard.aidoesitall.website', '*', '0.0.0.0', 'evil.example']) {
    assert.equal(ops.guardRequest(guardReq({ host: `${h}:3130` }), 3130, { env: {} }), 403, h);
    assert.equal(ops.guardRequest(guardReq({ host: h }), 3130, { env: {} }), 403, h);
  }
  assert.equal(ops.guardRequest(guardReq({ host: `${STUDIO_IP}:9999` }), 3130, { env: {} }), 403);
});

test('Home LAN callers to the STUDIO-4070TI address open pages with no token; outside callers still need it', () => {
  const tok = 'studio-lan-token-for-tests-only';
  const env = { FLEET_SHARED_TOKEN: tok };
  const at = (headers, remoteAddress = '192.168.0.15') =>
    guardReq({ host: `${STUDIO_IP}:3130`, ...headers }, 'GET', remoteAddress, '/live');
  // A page request from the home LAN (T5500 or Alienware) needs no token, with or without one configured.
  assert.equal(ops.guardRequest(at({}), 3130, { env: {} }), 0);
  assert.equal(ops.guardRequest(at({}), 3130, { env }), 0);
  assert.equal(ops.guardRequest(at({}, '192.168.0.40'), 3130, { env }), 0);
  // A supplied token header is still verified, and a foreign Origin is still refused.
  assert.equal(ops.guardRequest(at({ 'x-mission-os-token': 'wrong' }), 3130, { env }), 401);
  assert.equal(ops.guardRequest(at({ 'x-mission-os-token': tok }), 3130, { env }), 0);
  assert.equal(
    ops.guardRequest(at({ 'x-mission-os-token': tok, origin: 'https://evil.example' }), 3130, { env: { MISSION_OS_TOKEN: tok } }),
    403,
  );
  // Callers outside the home LAN still need the token.
  assert.equal(ops.guardRequest(at({}, '203.0.113.9'), 3130, { env }), 401);
  assert.equal(ops.guardRequest(at({ 'x-mission-os-token': tok }, '203.0.113.9'), 3130, { env }), 0);
});

test('the local /v1 bridge Host check accepts the STUDIO-4070TI address and refuses tunnel hostnames', async () => {
  const studio = await invoke({ url: '/v1/models', host: `${STUDIO_IP}:3130` });
  assert.equal(studio.statusCode, 200);
  assert.match(studio.body, /agy-google-ultra/);

  const tunnel = await invoke({ url: '/v1/models', host: 'mcp.youandinotai.com' });
  assert.equal(tunnel.statusCode, 403);
});

function invokeHealth(handler) {
  const req = Object.assign(Readable.from([]), {
    method: 'GET',
    url: '/health',
    headers: { host: `${STUDIO_IP}:3130` },
    socket: { remoteAddress: '192.168.0.15', localPort: 3130 },
  });
  let statusCode = 200;
  let body = '';
  const res = {
    headersSent: false,
    writeHead(code) {
      statusCode = code;
      this.headersSent = true;
    },
    end(payload = '') {
      body += String(payload || '');
    },
  };
  return Promise.resolve(handler(req, res)).then(() => ({ statusCode, body: JSON.parse(body) }));
}

// The T5500 keepalive stops its own copy only for a copy whose /health names the node the fleet
// map places Mission OS on and says LAN callers can use it (ops/t5500/keepalive.ps1).
test('/health names the fleet node this copy runs on and whether LAN callers can use it', async () => {
  assert.equal(typeof serverModule.missionOsLanReady, 'function', 'server.mjs must export missionOsLanReady');
  const tok = 'studio-lan-token-for-tests-only';
  const health = (opts) => invokeHealth(serverModule.createMissionHandler({ shellApi: {}, ...opts }));

  // Merged code on STUDIO-4070TI with the fleet token: it listens on 0.0.0.0 and accepts its own address.
  const ready = await health({ env: { FLEET_SHARED_TOKEN: tok }, bindHost: '0.0.0.0', localNode: STUDIO_NODE });
  assert.equal(ready.statusCode, 200);
  assert.equal(ready.body.service, 'mission-os');
  assert.equal(ready.body.fleetNode, 'studio-4070ti');
  assert.equal(ready.body.lanReady, true);
  assert.equal(JSON.stringify(ready.body).includes(tok), false, '/health never shows the token');

  // A token is not needed for the home LAN: 0.0.0.0 is LAN-ready with no token set.
  const noTokenLan = await health({ env: {}, bindHost: '0.0.0.0', localNode: STUDIO_NODE });
  assert.equal(noTokenLan.body.fleetNode, 'studio-4070ti');
  assert.equal(noTokenLan.body.lanReady, true);

  // An explicit loopback bind is still not LAN-ready, with or without a token.
  const loopbackBind = await health({ env: { MISSION_OS_TOKEN: tok }, bindHost: LOOPBACK, localNode: STUDIO_NODE });
  assert.equal(loopbackBind.body.lanReady, false);
  const loopbackNoToken = await health({ env: {}, bindHost: LOOPBACK, localNode: STUDIO_NODE });
  assert.equal(loopbackNoToken.body.fleetNode, 'studio-4070ti');
  assert.equal(loopbackNoToken.body.lanReady, false);

  // The T5500 names itself, so a fleet map that points back at it is never mistaken for STUDIO.
  const t5500Node = { id: 't5500', name: 'T5500', ip: '192.168.0.15', host: '192.168.0.15' };
  const t5500 = await health({ env: { FLEET_SHARED_TOKEN: tok }, bindHost: '0.0.0.0', localNode: t5500Node });
  assert.equal(t5500.body.fleetNode, 't5500');

  // A machine that is not a fleet node names no node and is never LAN-ready.
  const offFleet = await health({ env: { FLEET_SHARED_TOKEN: tok }, bindHost: '0.0.0.0', localNode: null });
  assert.equal(offFleet.body.fleetNode, null);
  assert.equal(offFleet.body.lanReady, false);
});

test('missionOsLanReady needs a LAN bind and a Host guard that accepts the node address; no token is required', () => {
  const { missionOsLanReady } = serverModule;
  assert.equal(typeof missionOsLanReady, 'function', 'server.mjs must export missionOsLanReady');
  const env = { FLEET_SHARED_TOKEN: 'tok' };
  assert.equal(missionOsLanReady({ bindHost: '0.0.0.0', env, localNode: STUDIO_NODE }), true);
  assert.equal(missionOsLanReady({ bindHost: '0.0.0.0', env: {}, localNode: STUDIO_NODE }), true, 'a home LAN bind needs no token');
  assert.equal(missionOsLanReady({ bindHost: STUDIO_IP, env, localNode: STUDIO_NODE }), true, 'its own node address serves the LAN too');
  assert.equal(missionOsLanReady({ bindHost: LOOPBACK, env, localNode: STUDIO_NODE }), false);
  assert.equal(missionOsLanReady({ bindHost: '0.0.0.0', env, localNode: null }), false);
  // A Host guard built from a fleet map without STUDIO-4070TI refuses 192.168.0.74, so that copy is not LAN-ready.
  const withoutStudio = [LOOPBACK, 'localhost', '192.168.0.15', '192.168.0.40'];
  assert.equal(missionOsLanReady({ bindHost: '0.0.0.0', env, localNode: STUDIO_NODE, allowedHosts: withoutStudio }), false);
});

test('the startup log names the node Mission OS actually runs on', () => {
  const onStudio = missionOsStartupLine({ host: '0.0.0.0', port: 3130, localNode: STUDIO_NODE });
  assert.match(onStudio, /^mission-agent-os on http:\/\/0\.0\.0\.0:3130 /);
  assert.match(onStudio, /node studio-4070ti \(STUDIO-4070TI\)/);
  assert.match(onStudio, /LAN http:\/\/192\.168\.0\.74:3130/);
  assert.doesNotMatch(onStudio, /192\.168\.0\.15/);

  const offFleet = missionOsStartupLine({ host: LOOPBACK, port: 3130, localNode: null });
  assert.match(offFleet, /not a fleet node/);
  assert.doesNotMatch(offFleet, /192\.168\.0\.15|T5500/);
});

test('off the T5500, Mission OS never presents a local copy of ops/t5500/status.json as live', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-keepalive-'));
  try {
    const statusPath = path.join(tmp, 'status.json');
    fs.writeFileSync(statusPath, JSON.stringify({ updated: '2026-12-01T00:00:00', stages: [{ stage: 'x', status: 'UP' }] }), 'utf8');

    const offT5500 = readKeepaliveStatus({ localNodeId: 'studio-4070ti', statusPath });
    assert.equal(offT5500.available, false);
    assert.equal(offT5500.stages, undefined);
    assert.match(offT5500.reason, /T5500 keepalive status is not available from this node \(studio-4070ti\)/);

    const onT5500 = readKeepaliveStatus({ localNodeId: 't5500', statusPath });
    assert.equal(onT5500.updated, '2026-12-01T00:00:00');
    assert.equal(onT5500.stages.length, 1);

    assert.equal(readKeepaliveStatus({ localNodeId: 't5500', statusPath: path.join(tmp, 'missing.json') }), null);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('Postgres, Redis and other T5500-only services are reported as local to the T5500, not down, from another node', () => {
  const byId = new Map(SERVICES.map((s) => [s.id, s]));
  for (const id of ['postgres', 'redis', 'obsidian']) {
    const plan = serviceProbeTarget(byId.get(id), 'studio-4070ti');
    assert.equal(plan.probe, false, id);
    assert.equal(plan.status, 'LOCAL TO T5500', id);
    assert.match(plan.reason, /only on the T5500/, id);

    const onT5500 = serviceProbeTarget(byId.get(id), 't5500');
    assert.deepEqual(onT5500, { probe: true, host: LOOPBACK }, id);
  }

  // Mission OS's own entries are probed at the fleet map address, wherever this process runs.
  for (const id of ['mission-control', 'social-command-center']) {
    assert.deepEqual(serviceProbeTarget(byId.get(id), 'studio-4070ti'), { probe: true, host: MISSION_OS_HOST }, id);
    assert.deepEqual(serviceProbeTarget(byId.get(id), 't5500'), { probe: true, host: MISSION_OS_HOST }, id);
  }
  // T5500 LAN services stay on the T5500 address.
  assert.deepEqual(serviceProbeTarget(byId.get('frontend'), 'studio-4070ti'), { probe: true, host: '192.168.0.15' });
});

test('the watchdog incidents file and bridge registry state default outside the repo tree', () => {
  const p = defaultIncidentsPath({ LOCALAPPDATA: path.join(os.tmpdir(), 'mos-data') });
  assert.equal(p, path.join(os.tmpdir(), 'mos-data', 'mission-os', 'watchdog-incidents.json'));
  assert.equal(defaultIncidentsPath({ MISSION_OS_INCIDENTS_PATH: 'D:/x/incidents.json' }), 'D:/x/incidents.json');
  assert.ok(!insideRepo(defaultIncidentsPath({})), 'default with no LOCALAPPDATA must still be outside the repo');
  if (!process.env.MISSION_OS_INCIDENTS_PATH) {
    assert.ok(!insideRepo(DEFAULT_INCIDENTS_PATH), `DEFAULT_INCIDENTS_PATH ${DEFAULT_INCIDENTS_PATH} is inside the repo`);
  }
  if (!process.env.MISSION_OS_BRIDGE_STATE_PATH) {
    assert.ok(!insideRepo(STATE_FILE), `STATE_FILE ${STATE_FILE} is inside the repo`);
    assert.doesNotMatch(STATE_FILE.replaceAll('\\', '/'), /ops\/t5500\//);
  }
});

test('the node watchdog says plainly when T5500 keepalive status is not available here', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-wd-'));
  try {
    const wd = createNodeWatchdog({
      fleetMap: { nodes: { t5500: { id: 't5500', ip: '192.168.0.15' }, alienware: { id: 'alienware', ip: '192.168.0.40' } }, services: [] },
      incidentsPath: path.join(tmp, 'incidents.json'),
      keepaliveStatusPath: null,
      keepaliveUnavailableReason: 'T5500 keepalive status is not available from this node (studio-4070ti).',
      localNodeId: 'studio-4070ti',
      disableTelegram: true,
      probeService: async () => ({ up: true, reason: 'Healthy' }),
    });
    const state = await wd.getWatchdogState({ refresh: true });
    assert.equal(state.keepalive.available, false);
    assert.match(state.keepalive.reason, /not available from this node \(studio-4070ti\)/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('the bridge registry builds the Mission OS URL from the fleet map', () => {
  const missionOs = getServiceUrl('mission-os');
  assert.equal(missionOs, `http://${MISSION_OS_HOST}:3130`);
  const agy = buildCatalog().find((e) => e.id === 't5500/agy');
  assert.equal(agy.address, `${missionOs}/v1`);
  assert.match(agy.identity_probe.target, new RegExp(`^GET ${missionOs.replaceAll('.', '\\.')}/v1/models `));
  // Every :3130 address in the catalog is the fleet map's Mission OS address, never another node's
  // (0.0.0.0 is the bind address, not an address anyone calls).
  const hosts = [...JSON.stringify(buildCatalog()).matchAll(/(\d{1,3}(?:\.\d{1,3}){3}):3130\b/g)]
    .map((m) => m[1])
    .filter((h) => h !== '0.0.0.0');
  assert.ok(hosts.length > 0);
  assert.deepEqual([...new Set(hosts)], [MISSION_OS_HOST]);
});

// On the T5500, Mission OS and the OpenClaw sentry's node watchdog share one incidents file,
// ops/t5500/watchdog-incidents.json (the sentry passes it as --incidents-file), so the dashboard
// keeps its incident history and the two never disagree. Anywhere else the file lives in the
// per-user data folder, outside the tree Mission OS runs from.
test('Mission OS keeps the sentry incidents file on the T5500 and the per-user file elsewhere', () => {
  const { missionOsIncidentsPath } = serverModule;
  assert.equal(typeof missionOsIncidentsPath, 'function', 'server.mjs must export missionOsIncidentsPath');
  const root = path.join(os.tmpdir(), 'mos-root');
  const data = path.join(os.tmpdir(), 'mos-data');
  assert.equal(
    missionOsIncidentsPath({ env: { LOCALAPPDATA: data }, localNodeId: 't5500', root }),
    path.join(root, 'ops', 't5500', 'watchdog-incidents.json'),
  );
  assert.equal(
    missionOsIncidentsPath({ env: { LOCALAPPDATA: data }, localNodeId: 'studio-4070ti', root }),
    path.join(data, 'mission-os', 'watchdog-incidents.json'),
  );
  assert.equal(
    missionOsIncidentsPath({ env: { LOCALAPPDATA: data }, localNodeId: null, root }),
    path.join(data, 'mission-os', 'watchdog-incidents.json'),
  );
  // MISSION_OS_INCIDENTS_PATH wins everywhere.
  for (const localNodeId of ['t5500', 'studio-4070ti', null]) {
    assert.equal(
      missionOsIncidentsPath({ env: { MISSION_OS_INCIDENTS_PATH: 'D:/x/incidents.json' }, localNodeId, root }),
      'D:/x/incidents.json',
    );
  }
  // The sentry passes that same T5500 file to the node watchdog.
  const sentry = fs.readFileSync(path.join(REPO_ROOT, 'ops', 't5500', 'openclaw-sentry.ps1'), 'utf8');
  assert.match(sentry, /\$IncidentsFile\s*=\s*Join-Path \$Repo 'ops\\t5500\\watchdog-incidents\.json'/);
  assert.match(sentry, /'--incidents-file', \$IncidentsFile/);
});

// The D1 node lights never show a service as UP that nobody probed. Services that listen on
// loopback only on another node are NOT CHECKED, and a node with nothing checked is grey.
test('the node lights show NOT CHECKED services as not checked and never count them as UP', () => {
  const { renderNodeLightsSection } = serverModule;
  assert.equal(typeof renderNodeLightsSection, 'function', 'server.mjs must export renderNodeLightsSection');
  const html = renderNodeLightsSection({
    checkedAt: '2026-12-09T00:00:00.000Z',
    nodes: [
      {
        id: 't5500',
        name: 'T5500',
        host: '192.168.0.15',
        light: 'green',
        up: true,
        flashing: false,
        services: [
          { id: 'domains-server', name: 'Domains', host: '192.168.0.15', port: 9160, up: true, checked: true, status: 'UP', reason: 'Healthy' },
          {
            id: 't5500-postgres',
            name: 'PostgreSQL',
            host: LOOPBACK,
            port: 5432,
            up: null,
            checked: false,
            status: 'NOT CHECKED',
            reason: 'Listens on this machine only on t5500; not probed from studio-4070ti',
          },
        ],
      },
      { id: 'studio-4070ti', name: 'STUDIO-4070TI', host: STUDIO_IP, light: 'grey', up: null, flashing: false, services: [] },
      {
        id: 'alienware',
        name: 'Alienware',
        host: '192.168.0.40',
        light: 'red',
        up: false,
        flashing: true,
        services: [
          { id: 'swarm-command', name: 'Swarm Command', host: '192.168.0.40', port: 8000, up: false, checked: true, status: 'DOWN', reason: 'Connection refused' },
          {
            id: 'alienware-obsidian-rest',
            name: 'Obsidian REST (Alienware)',
            host: LOOPBACK,
            port: 27123,
            up: null,
            checked: false,
            status: 'NOT CHECKED',
            reason: 'Listens on this machine only on alienware; not probed from t5500',
          },
        ],
      },
    ],
  });
  assert.match(html, /GREEN · 1\/1 checked UP · 1 NOT CHECKED/);
  assert.doesNotMatch(html, /2\/2 UP/);
  assert.match(html, /class="d1-lamp grey"/);
  assert.match(html, /NOT CHECKED · no fleet service is placed here/);
  assert.match(html, /RED · 1 of 1 checked DOWN · 1 NOT CHECKED/);
  // A NOT CHECKED service is never listed as failing.
  assert.doesNotMatch(html, /data-fix-service="alienware-obsidian-rest"/);
  assert.match(html, /data-fix-service="swarm-command"/);
  // The panel names what was not checked and why.
  assert.match(html, /Not checked from this node: PostgreSQL/);
});

test('off the T5500 the bridge registry does not read a T5500 status file or local CLIs as T5500 lanes', async () => {
  const catalog = buildCatalog();
  const fetchImpl = async () => ({ status: 200, text: async () => JSON.stringify({ models: [{ name: 'openclaw-sentry:latest' }] }) });
  for (const id of ['t5500/openclaw', 't5500/codex', 't5500/claude', 't5500/opencode']) {
    const entry = catalog.find((e) => e.id === id);
    const res = await probeSingleEntry(entry, { fetchImpl, localNodeId: 'studio-4070ti', nowIso: () => '2026-12-05T00:00:00.000Z' });
    assert.equal(res.status, 'UNVERIFIED', id);
    assert.match(res.error, /not available from this node \(studio-4070ti\)/, id);
  }
});

test('the Social Command Center lists the Gemini /v1 bridge at the fleet map Mission OS address', () => {
  const gemini = SCC_24_APIS.find((a) => a.id === 'gemini');
  assert.equal(gemini.url, getServiceUrl('mission-os', '/v1/models'));
});
