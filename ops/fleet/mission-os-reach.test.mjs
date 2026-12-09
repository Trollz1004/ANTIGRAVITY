// Every live script and config in this repo that reaches Mission OS takes its address from
// ops/fleet/fleet-map.json (service "mission-os"), never a hard-coded T5500 or loopback :3130.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { getNodeIp, getService, getServiceUrl } from './fleet-map.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..', '..');
const MISSION_OS_URL = getServiceUrl('mission-os');
const MISSION_OS_HOST = new URL(MISSION_OS_URL).hostname;
const LOOPBACK = ['127', '0', '0', '1'].join('.');
const LOOPBACK_URL = `http://${LOOPBACK}:3130`;
const HARD_CODED_MISSION_OS = new RegExp(
  `(?:192\\.168\\.0\\.15|${LOOPBACK.replaceAll('.', '\\.')}|localhost):3130\\b`,
);

const PYTHON_REACHERS = [
  ['ops/check-3130.py', 'BASE'],
  ['ops/check-mission-control.py', 'API_BASE'],
  ['ops/check-mos.py', 'BASE'],
  ['ops/check-ports.py', 'MISSION_OS_BASE'],
  ['mission-os/test_live_dashboard.py', 'BASE'],
  ['ops/marketing-inbox/marketing_routine.py', 'JARVIS'],
];

// The scripts that call Mission OS from wherever they run. Each one picks its address at call
// time through mission_os_base(), which falls back to loopback on the node Mission OS runs on or
// when the fleet map address does not answer.
const FALLBACK_REACHERS = [
  'ops/check-3130.py',
  'ops/check-mission-control.py',
  'ops/check-mos.py',
  'ops/check-ports.py',
  'ops/marketing-inbox/marketing_routine.py',
];

// youtube-shorts-podcast-engine/opsis_worker.mjs is left alone on purpose: it runs on the i9
// (STUDIO-4070TI) itself and talks to the Mission OS copy on that machine.
// .claude/launch.json is static JSON that cannot read the map, so it is held to the map URL by
// its own test below instead of this pattern.
const OTHER_REACHERS = [
  'ops/t5500/verify-node.ps1',
  'apps/hermes-leadgen/main.js',
  'apps/hermes-leadgen/mission-os-url.js',
  'mission-os/marketing-engine.mjs',
];

function read(rel) {
  return fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
}

test('the Mission OS URL is the LAN address of the node the fleet map places it on', () => {
  const svc = getService('mission-os');
  assert.ok(['t5500', 'studio-4070ti'].includes(svc.node), `unexpected Mission OS node ${svc.node}`);
  assert.equal(MISSION_OS_HOST, getNodeIp(svc.node));
  assert.equal(MISSION_OS_URL, `http://${getNodeIp(svc.node)}:3130`);
});

// Runs every fallback reacher's mission_os_base() with the network replaced: answering lists the
// host:port pairs that accept a TCP connection, local lists the addresses this machine owns.
function reachedBases({ answering, local }) {
  const script = [
    'import json, runpy, sys',
    `sys.path.insert(0, ${JSON.stringify(HERE)})`,
    'import fleet_map',
    `answering = set(${JSON.stringify(answering)})`,
    `local = set(${JSON.stringify(local)})`,
    'asked = []',
    'def fake_accepts(host, port, timeout):',
    '    asked.append(f"{host}:{port}")',
    '    return f"{host}:{port}" in answering',
    'fleet_map._tcp_accepts = fake_accepts',
    'fleet_map._is_local_address = lambda host: host in local',
    'out = {}',
    `for rel in ${JSON.stringify(FALLBACK_REACHERS)}:`,
    `    g = runpy.run_path(${JSON.stringify(REPO_ROOT)} + "/" + rel, run_name="mission_os_reach_probe")`,
    '    asked.clear()',
    '    out[rel] = {"base": g["mission_os_base"](), "asked": list(asked)}',
    'print(json.dumps(out))',
  ].join('\n');
  const env = { ...process.env };
  delete env.MOS_TEST_URL;
  const raw = execFileSync('python', ['-c', script], { encoding: 'utf8', timeout: 30000, env }).trim();
  return JSON.parse(raw.split(/\r?\n/).pop());
}

test('fleet_map.py tells this machine\'s own addresses apart without binding a socket or sending a packet', () => {
  const script = [
    'import json, sys',
    `sys.path.insert(0, ${JSON.stringify(HERE)})`,
    'import fleet_map',
    `print(json.dumps([fleet_map._is_local_address(${JSON.stringify(LOOPBACK)}), fleet_map._is_local_address("192.0.2.1"), fleet_map._is_local_address(""), fleet_map._tcp_accepts("", 3130, 0.2)]))`,
  ].join('\n');
  const raw = execFileSync('python', ['-c', script], { encoding: 'utf8', timeout: 20000 }).trim();
  // Loopback is always this machine's; 192.0.2.1 is a documentation address no machine owns.
  assert.deepEqual(JSON.parse(raw.split(/\r?\n/).pop()), [true, false, false, false]);
  const src = fs.readFileSync(path.join(HERE, 'fleet_map.py'), 'utf8');
  assert.doesNotMatch(src, /\.bind\(/, 'fleet_map.py never binds a socket');
});

test('the Mission OS scripts use loopback on the node Mission OS runs on, and when its fleet address does not answer', () => {
  const placed = `${MISSION_OS_HOST}:3130`;
  const loop = `${LOOPBACK}:3130`;

  // On the node the map places Mission OS on, loopback comes first: Mission OS binds 127.0.0.1
  // there until it has a token, and loopback callers need no token.
  for (const [rel, r] of Object.entries(reachedBases({ answering: [loop, placed], local: [MISSION_OS_HOST] }))) {
    assert.equal(r.base, LOOPBACK_URL, rel);
    assert.deepEqual(r.asked, [loop], rel);
  }
  // There, a copy bound to the node address only is still found at that address.
  for (const [rel, r] of Object.entries(reachedBases({ answering: [placed], local: [MISSION_OS_HOST] }))) {
    assert.equal(r.base, MISSION_OS_URL, rel);
  }
  // On any other machine the fleet address comes first.
  for (const [rel, r] of Object.entries(reachedBases({ answering: [placed, loop], local: [] }))) {
    assert.equal(r.base, MISSION_OS_URL, rel);
    assert.deepEqual(r.asked, [placed], rel);
  }
  // When the fleet address does not answer, a copy on this machine's loopback is used.
  for (const [rel, r] of Object.entries(reachedBases({ answering: [loop], local: [] }))) {
    assert.equal(r.base, LOOPBACK_URL, rel);
    assert.deepEqual(r.asked, [placed, loop], rel);
  }
  // When nothing answers, the fleet address comes back, so errors name the real address.
  for (const [rel, r] of Object.entries(reachedBases({ answering: [], local: [] }))) {
    assert.equal(r.base, MISSION_OS_URL, rel);
  }
});

test('no live script or config that reaches Mission OS hard-codes a T5500 or loopback :3130 address', () => {
  for (const rel of [...PYTHON_REACHERS.map(([f]) => f), ...OTHER_REACHERS]) {
    assert.doesNotMatch(read(rel), HARD_CODED_MISSION_OS, `${rel} still hard-codes a Mission OS address`);
  }
});

test('the Python reachers resolve their Mission OS base URL from the fleet map without making any request', () => {
  for (const [rel, name] of PYTHON_REACHERS) {
    const env = { ...process.env };
    delete env.MOS_TEST_URL;
    const out = execFileSync(
      'python',
      [
        '-c',
        [
          'import runpy, sys',
          `g = runpy.run_path(${JSON.stringify(path.join(REPO_ROOT, rel))}, run_name="mission_os_reach_probe")`,
          `print(g[${JSON.stringify(name)}])`,
        ].join('\n'),
      ],
      { encoding: 'utf8', timeout: 20000, env },
    ).trim();
    assert.equal(out.split(/\r?\n/).pop(), MISSION_OS_URL, `${rel} ${name}`);
  }
});

test('verify-node.ps1 checks Mission Control at the fleet map address by its /health identity', () => {
  const src = read('ops/t5500/verify-node.ps1');
  assert.match(src, /Get-FleetServiceUrl -ServiceId 'mission-os' -PathSuffix '\/health'/);
  assert.match(src, /"service":"mission-os"/);
  assert.doesNotMatch(src, /Paperclip :4747/);
});

test('the lead-gen desk app reads the Mission OS address from the fleet map', () => {
  const require = createRequire(import.meta.url);
  const { missionOsBaseUrl } = require(path.join(REPO_ROOT, 'apps', 'hermes-leadgen', 'mission-os-url.js'));
  assert.equal(missionOsBaseUrl({}), MISSION_OS_URL);
  assert.equal(missionOsBaseUrl({ MISSION_OS_URL: 'http://192.168.0.40:3130/' }), 'http://192.168.0.40:3130');
  assert.match(read('apps/hermes-leadgen/main.js'), /missionOsBaseUrl\(\)/);
});

test('the Claude launch config opens Mission OS at the fleet map URL', () => {
  const launch = JSON.parse(read('.claude/launch.json'));
  assert.equal(launch.configurations.find((c) => c.name === 'mission-os').url, MISSION_OS_URL);
});
