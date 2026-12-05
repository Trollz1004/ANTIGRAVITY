// Every live script and config in this repo that reaches Mission OS takes its address from
// ops/fleet/fleet-map.json (service "mission-os"), never a hard-coded T5500 or loopback :3130.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { getServiceUrl } from './fleet-map.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..', '..');
const MISSION_OS_URL = getServiceUrl('mission-os');
const LOOPBACK = ['127', '0', '0', '1'].join('.');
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

// youtube-shorts-podcast-engine/opsis_worker.mjs is left alone on purpose: it runs on the i9
// (STUDIO-4070TI) itself, the same node Mission OS now runs on.
const OTHER_REACHERS = [
  'ops/t5500/verify-node.ps1',
  'apps/hermes-leadgen/main.js',
  'apps/hermes-leadgen/mission-os-url.js',
  'mission-os/marketing-engine.mjs',
  '.claude/launch.json',
];

function read(rel) {
  return fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
}

test('the fleet map URL for Mission OS is STUDIO-4070TI', () => {
  assert.equal(MISSION_OS_URL, 'http://192.168.0.74:3130');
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
