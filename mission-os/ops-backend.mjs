// Local operational reads + fleet-aware Host/Origin/MISSION_OS_TOKEN guard.
// No shell execution, arbitrary file reads, or personal browser attachment.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile, spawn } from 'node:child_process';
import { getAllowedNodeHosts, getNodeIp, getServiceUrl } from '../ops/fleet/fleet-map.mjs';

const T5500_IP = getNodeIp('t5500');
const LOOPBACK_HOST_NAMES = Object.freeze(['127.0.0.1', 'localhost']);
const IPV4_LITERAL = /^(?:\d{1,3}\.){3}\d{1,3}$/;

/**
 * Host header names Mission OS answers to: loopback plus the LAN address of every node in
 * ops/fleet/fleet-map.json, so it works on whichever node the map places it. Only literal
 * IPv4 node addresses are taken from the map: never a wildcard, the any-address or a
 * public hostname (the tunnel hostnames stay refused).
 */
export function allowedHostNames({ fleetMap = null } = {}) {
  const fleetHosts = fleetMap ? getAllowedNodeHosts(fleetMap) : getAllowedNodeHosts();
  const out = [...LOOPBACK_HOST_NAMES];
  for (const raw of fleetHosts) {
    const h = String(raw || '')
      .trim()
      .toLowerCase();
    if (!IPV4_LITERAL.test(h) || h === '0.0.0.0' || h === '255.255.255.255') continue;
    if (!out.includes(h)) out.push(h);
  }
  return out;
}

export function isLoopbackAddress(remoteAddress) {
  const remote = String(remoteAddress || '').trim();
  return ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remote);
}

/**
 * True for private home-LAN IPv4 addresses (10/8, 172.16/12, 192.168/16). Mission OS treats
 * callers from these addresses as the operator's own home network: pages and /api/* routes
 * answer without a token header or login. Machine routes (/api/v1/*, /v1/*) still require the
 * token, and callers outside these ranges always need it.
 */
export function isHomeLanAddress(remoteAddress) {
  const remote = String(remoteAddress || '').trim();
  const v4 = remote.toLowerCase().startsWith('::ffff:') ? remote.slice(7) : remote;
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(v4);
  if (!m) return false;
  if ([m[1], m[2], m[3], m[4]].some((x) => Number(x) > 255)) return false;
  const a = Number(m[1]);
  const b = Number(m[2]);
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

function constantTimeEqualSecret(expected, candidate) {
  const a = Buffer.from(String(expected || ''), 'utf8');
  const b = Buffer.from(String(candidate || ''), 'utf8');
  const len = Math.max(a.length, b.length, 1);
  const padA = Buffer.alloc(len);
  const padB = Buffer.alloc(len);
  a.copy(padA);
  b.copy(padB);
  return crypto.timingSafeEqual(padA, padB) && a.length === b.length;
}

export function readMissionOsToken({ env = process.env } = {}) {
  if (!env) return '';
  return String(env.MISSION_OS_TOKEN || env.FLEET_SHARED_TOKEN || '').trim();
}

export function extractMissionOsToken(headers = {}) {
  const direct = headers['x-mission-os-token'] ?? headers['X-Mission-OS-Token'];
  if (typeof direct === 'string' && direct.trim()) {
    return direct.trim();
  }
  const auth = headers.authorization ?? headers.Authorization ?? '';
  const trimmed = String(auth || '').trim();
  const bearer = trimmed.slice(0, 7).toLowerCase() === 'bearer ' ? trimmed.slice(7).trim() : '';
  return bearer;
}

export function verifyMissionOsToken(req, opts = {}) {
  const expected = readMissionOsToken(opts);
  if (!expected) {
    return { ok: false, status: 503, error: 'MISSION_OS_TOKEN not configured' };
  }
  const candidate = extractMissionOsToken(req?.headers || {});
  if (!candidate || !constantTimeEqualSecret(expected, candidate)) {
    return { ok: false, status: 401, error: 'Unauthorized' };
  }
  return { ok: true, status: 0, error: null };
}

export const LAN_SESSION_COOKIE = 'mos_lan_session';
export const LAN_SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

/**
 * Browser session for LAN operators. After the operator enters the access token once at /lan-login,
 * the server sets this cookie. Its value is an HMAC of the configured token, so the cookie never
 * carries the token and a changed token invalidates every old cookie. It is accepted only for
 * same-origin page and UI requests; machine routes (/api/v1/*, /v1/*) still need the token header.
 */
export function lanSessionValue({ env = process.env } = {}) {
  const token = readMissionOsToken({ env });
  if (!token) return '';
  return crypto.createHmac('sha256', token).update('mission-os-lan-browser-session-v1').digest('base64url');
}

export function readCookie(headers = {}, name = LAN_SESSION_COOKIE) {
  const raw = String(headers?.cookie || '');
  for (const part of raw.split(';')) {
    const item = part.trim();
    const eq = item.indexOf('=');
    if (eq > 0 && item.slice(0, eq) === name) return item.slice(eq + 1).trim();
  }
  return '';
}

export function hasLanSession(req, opts = {}) {
  const expected = lanSessionValue(opts);
  if (!expected) return false;
  const candidate = readCookie(req?.headers || {});
  return Boolean(candidate) && constantTimeEqualSecret(expected, candidate);
}

export function lanSessionSetCookie({ env = process.env } = {}) {
  const value = lanSessionValue({ env });
  if (!value) return '';
  return `${LAN_SESSION_COOKIE}=${value}; Path=/; Max-Age=${LAN_SESSION_MAX_AGE_SECONDS}; HttpOnly; SameSite=Strict`;
}

export function guardRequest(req, port, opts = {}) {
  const headers = req?.headers || {};
  const host = String(headers.host || '')
    .trim()
    .toLowerCase();
  const allowedHosts = allowedHostNames({ fleetMap: opts.fleetMap || null }).map((h) => `${h}:${port}`);
  if (!allowedHosts.includes(host)) return 403;
  if (headers['sec-fetch-site'] === 'cross-site') return 403;

  const origin = typeof headers.origin === 'string' ? headers.origin.trim() : '';
  if (origin && origin.toLowerCase() !== `http://${host}`) return 403;

  const remoteAddress = req?.socket?.remoteAddress;
  const isNonLoopback = Boolean(remoteAddress) && !isLoopbackAddress(remoteAddress);
  const isHomeLan = isNonLoopback && isHomeLanAddress(remoteAddress);
  const hasTokenHeader = Boolean(extractMissionOsToken(headers));
  const rawPath = String(req?.url || '').split('?')[0];
  const isApiV1 = rawPath === '/api/v1' || rawPath.startsWith('/api/v1/');
  const expected = readMissionOsToken(opts);
  // The operator's own home LAN (private IPv4) uses the pages and /api/* routes with no token
  // header and no login. /api/v1/* machine routes, the /v1 model bridge (requireToken) and every
  // caller outside the home LAN keep requiring the token. A valid browser session cookie still
  // stands in for the token header on same-origin page and UI requests. Same-origin write checks
  // still run below for every caller.
  const browserSession = !opts.requireToken && !isApiV1 && hasLanSession(req, opts);
  const needsToken =
    (isNonLoopback && !isHomeLan && !browserSession) ||
    Boolean(opts.requireToken) ||
    (Boolean(expected) && (hasTokenHeader || isApiV1));

  const method = String(req?.method || 'GET').toUpperCase();
  if (needsToken) {
    const tokenRes = verifyMissionOsToken(req, opts);
    if (!tokenRes.ok) return tokenRes.status;
    if (!['GET', 'HEAD'].includes(method)) {
      if (!/^application\/json(?:;|$)/i.test(headers['content-type'] || '')) return 415;
    }
    return 0;
  }

  if (!['GET', 'HEAD'].includes(method)) {
    if (!origin || origin.toLowerCase() !== `http://${host}`) return 403;
    if (!/^application\/json(?:;|$)/i.test(headers['content-type'] || '')) return 415;
  }
  return 0;
}

export function browserURL(value) {
  if (typeof value !== 'string' || value.length > 4096 || /[\x00-\x20]/.test(value))
    throw new Error('A valid HTTP(S) URL is required');
  const u = new URL(value);
  if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password)
    throw new Error('Only HTTP(S) without credentials is allowed');
  return u.href;
}

export function envelope(source, data = {}) {
  return { ok: true, generated: new Date().toISOString(), source, items: [], ...data };
}

function metadata(file, root) {
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || stat.isSymbolicLink()) return null;
  return {
    name: path.relative(root, file).replaceAll('\\', '/'),
    bytes: stat.size,
    modified: stat.mtime.toISOString(),
    status: 'ON DISK',
    detail: `${stat.size} bytes · modified ${stat.mtime.toISOString()}`,
  };
}

function filesIn(root, relative, depth = 2, limit = 250) {
  const items = [];
  function visit(dir, d) {
    try {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (items.length >= limit) return;
        if (e.isSymbolicLink() || /(?:^\.|credential|secret|token|auth|cookie|session)/i.test(e.name)) continue;
        const file = path.join(dir, e.name);
        if (e.isDirectory() && d > 0) visit(file, d - 1);
        else if (e.isFile() && /\.(md|txt|log|json|mp4|webm|wav|png)$/i.test(e.name)) {
          const m = metadata(file, root);
          if (m) items.push(m);
        }
      }
    } catch {}
  }
  visit(path.join(root, relative), depth);
  return items.sort((a, b) => b.modified.localeCompare(a.modified));
}

function safeText(text) {
  return String(text)
    .split(/\r?\n/)
    .filter(
      (line) =>
        !/(?:api.?key|token|password|secret|authorization|bearer|cookie|BEGIN .*PRIVATE KEY|sk-[A-Za-z0-9]|gh[pousr]_[A-Za-z0-9])/i.test(
          line,
        ),
    )
    .join('\n')
    .replace(/https?:\/\/[^\s<>]+/g, (raw) => {
      try {
        const u = new URL(raw);
        u.username = '';
        u.password = '';
        u.search = '';
        u.hash = '';
        return u.href;
      } catch {
        return '[URL withheld]';
      }
    });
}

function readSmall(file, max = 65536) {
  const st = fs.lstatSync(file);
  if (!st.isFile() || st.isSymbolicLink() || st.size > max) throw new Error('Source unavailable or too large');
  return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
}

function journal(root) {
  const base = path.join(root, '.agents/journals');
  const items = [];
  try {
    for (const e of fs.readdirSync(base, { withFileTypes: true })) {
      if (!e.isDirectory() || e.isSymbolicLink()) continue;
      const file = path.join(base, e.name, 'STATE.md');
      try {
        const m = metadata(file, root);
        if (m) items.push({ ...m, name: e.name, status: 'RECORDED / NOT LIVE', detail: m.detail, source: m.name });
      } catch {}
    }
  } catch {}
  return items;
}

function run(bin, args) {
  return new Promise((resolve) =>
    execFile(bin, args, { timeout: 6000, maxBuffer: 128 * 1024, windowsHide: true, shell: false }, (error, stdout) =>
      resolve({ ok: !error, output: error ? '' : stdout.trim() }),
    ),
  );
}

async function hardware() {
  const cpu0 = os.cpus();
  await new Promise((r) => setTimeout(r, 120));
  const cpu1 = os.cpus();
  let idle = 0,
    total = 0;
  cpu1.forEach((c, i) => {
    for (const k of Object.keys(c.times)) {
      const delta = c.times[k] - (cpu0[i]?.times[k] || 0);
      total += delta;
      if (k === 'idle') idle += delta;
    }
  });
  const gpu = await run('nvidia-smi', [
    '--query-gpu=name,memory.total,memory.used,utilization.gpu,temperature.gpu',
    '--format=csv,noheader,nounits',
  ]);
  const gpus = gpu.ok
    ? gpu.output
        .split(/\r?\n/)
        .filter(Boolean)
        .map((line) => {
          const [name, totalMem, used, util, temp] = line.split(',').map((x) => x.trim());
          const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : null);
          return {
            name,
            memoryTotalMiB: num(totalMem),
            memoryUsedMiB: num(used),
            utilizationPercent: num(util),
            temperatureC: num(temp),
          };
        })
    : [];
  const memory = { totalBytes: os.totalmem(), freeBytes: os.freemem() };
  return envelope('node:os and nvidia-smi', {
    host: os.hostname(),
    platform: os.platform(),
    uptimeSeconds: os.uptime(),
    cpu: {
      model: cpu1[0]?.model,
      logicalCores: cpu1.length,
      utilizationPercent: total ? 100 * (1 - idle / total) : null,
    },
    memory,
    gpus,
    gpuStatus: gpu.ok ? 'MEASURED' : 'UNAVAILABLE',
    items: [
      {
        name: os.hostname(),
        status: 'MEASURED',
        detail: `${cpu1.length} logical CPUs; ${memory.freeBytes} bytes RAM free`,
      },
      ...gpus.map((g) => ({
        name: g.name,
        status: 'MEASURED',
        detail: `${g.memoryUsedMiB}/${g.memoryTotalMiB} MiB VRAM; ${g.utilizationPercent}% GPU; ${g.temperatureC} C`,
      })),
    ],
  });
}

async function jsonProbe(url, identify) {
  try {
    const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(2500) });
    if (r.status === 401 || r.status === 403) return { status: 'AUTH REQUIRED', detail: `HTTP ${r.status}`, ok: false };
    if (!r.ok) return { status: 'DOWN', detail: `HTTP ${r.status}`, ok: false };
    const data = await r.json();
    return identify(data)
      ? { status: 'UP', detail: 'Expected API identity response verified', ok: true }
      : { status: 'WRONG SERVICE', detail: 'API identity did not match', ok: false };
  } catch {
    return { status: 'UNAVAILABLE', detail: 'No valid identity response at configured endpoint', ok: false };
  }
}

async function video() {
  const services = await Promise.all(
    [
      {
        id: 'comfyui',
        name: 'ComfyUI',
        url: `http://${T5500_IP}:8188`,
        probe: '/system_stats',
        identify: (j) => Boolean(j.system && Array.isArray(j.devices)),
      },
      {
        id: 'lightx2v',
        name: 'LightX2V',
        url: `http://${T5500_IP}:8001`,
        probe: '/openapi.json',
        identify: (j) => /lightx2v/i.test(j.info?.title || ''),
      },
    ].map(async ({ probe, identify, ...s }) => ({ ...s, ...(await jsonProbe(s.url + probe, identify)) })),
  );
  return envelope('T5500 ComfyUI /system_stats and LightX2V /openapi.json identity probes', {
    ok: services.some((s) => s.ok),
    services,
    items: services,
    detail: 'Health only. No video generation or model readiness claimed. LightX2V endpoint defaults to port 8001.',
  });
}

const chromeCandidates = [
  `${process.env.PROGRAMFILES || 'C:/Program Files'}/Google/Chrome/Application/chrome.exe`,
  `${process.env['PROGRAMFILES(X86)'] || 'C:/Program Files (x86)'}/Google/Chrome/Application/chrome.exe`,
  path.join(os.homedir(), 'AppData/Local/Google/Chrome/Application/chrome.exe'),
];
const chromeProfile = path.join(os.homedir(), 'AppData/Local/mission-os/chrome-isolated');
const CDP_LOOPBACK = '127.0.0.1';
let chromeChild = null,
  chromeEndpoint = null,
  chromeStarting = null;

async function chromeStart() {
  if (chromeEndpoint && chromeChild && chromeChild.exitCode === null) return;
  if (chromeStarting) return chromeStarting;
  chromeStarting = (async () => {
    const binary = chromeCandidates.find((p) => fs.existsSync(p));
    if (!binary) throw new Error('Google Chrome not installed in a supported location');
    fs.mkdirSync(chromeProfile, { recursive: true });
    // Never attach an old or personal debugging endpoint. A running old isolated profile must be closed first.
    const active = path.join(chromeProfile, 'DevToolsActivePort');
    if (fs.existsSync(active))
      throw new Error(
        'Isolated Chrome profile already has a debugging marker. Close its Chrome instance before retrying; no existing browser was attached.',
      );
    chromeChild = spawn(
      binary,
      [
        `--user-data-dir=${chromeProfile}`,
        '--remote-debugging-port=0',
        '--remote-debugging-address=127.0.0.1',
        '--no-first-run',
        '--no-default-browser-check',
        'about:blank',
      ],
      { shell: false, stdio: 'ignore', windowsHide: false },
    );
    let launchError = null;
    chromeChild.on('error', (e) => {
      launchError = e;
    });
    chromeChild.on('exit', () => {
      chromeEndpoint = null;
    });
    for (let i = 0; i < 40; i++) {
      if (launchError) throw new Error('Chrome could not start');
      if (fs.existsSync(active)) {
        const [p, browserPath] = fs.readFileSync(active, 'utf8').trim().split(/\r?\n/);
        if (!/^\d+$/.test(p) || !browserPath?.startsWith('/devtools/browser/'))
          throw new Error('Invalid isolated Chrome endpoint');
        const endpoint = `http://${CDP_LOOPBACK}:${Number(p)}`;
        const response = await fetch(endpoint + '/json/version', { signal: AbortSignal.timeout(2000) });
        const v = await response.json();
        if (!v.webSocketDebuggerUrl?.endsWith(browserPath) || !/Chrome\//.test(v.Browser || ''))
          throw new Error('Chrome identity mismatch');
        chromeEndpoint = endpoint;
        return;
      }
      await new Promise((r) => setTimeout(r, 200));
    }
    throw new Error('Isolated Chrome did not provide a debugging endpoint');
  })();
  try {
    await chromeStarting;
  } finally {
    chromeStarting = null;
  }
}

async function browser() {
  if (!chromeEndpoint)
    return envelope('Mission Control isolated Chrome profile only', {
      ok: false,
      status: 'NOT STARTED',
      tabs: [],
      items: [],
      installed: chromeCandidates.some((p) => fs.existsSync(p)),
      detail: 'Open a URL to start isolated Chrome. Personal profiles are never read.',
    });
  try {
    const r = await fetch(chromeEndpoint + '/json/list', { signal: AbortSignal.timeout(2000) });
    const all = await r.json();
    const tabs = all
      .filter((t) => t.type === 'page' && /^https?:/.test(t.url))
      .map(({ id, title, url }) => ({ id, title: safeText(title), url: safeText(url) }));
    return envelope('Mission Control isolated Chrome /json/list', {
      tabs,
      status: 'CONNECTED',
      items: tabs.map((t) => ({ ...t, name: t.title, status: 'OPEN', detail: t.url })),
    });
  } catch {
    return envelope('Mission Control isolated Chrome profile only', {
      ok: false,
      status: 'UNAVAILABLE',
      tabs: [],
      items: [],
      detail: 'Isolated debugging connection unavailable',
    });
  }
}

export async function openBrowser(value) {
  let url;
  try {
    url = browserURL(value);
  } catch (e) {
    return envelope('URL validation', { ok: false, error: e.message });
  }
  try {
    await chromeStart();
    const r = await fetch(chromeEndpoint + '/json/new?' + encodeURIComponent(url), {
      method: 'PUT',
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) throw new Error('Chrome refused tab creation');
    const target = await r.json();
    const result = await browser();
    const verified = result.tabs.some((t) => t.id === target.id);
    return {
      ...result,
      ok: verified,
      openedId: target.id,
      ...(!verified ? { error: 'Tab creation not confirmed by read-back' } : {}),
    };
  } catch (e) {
    return envelope('Mission Control isolated Chrome', { ok: false, tabs: [], error: e.message });
  }
}

export async function readOps(view, { root, state, bridges }) {
  if (view === 'node') return hardware();
  if (view === 'browser') return browser();
  if (view === 'video') return video();
  if (view === 'board') {
    const journals = journal(root);
    let tasks = [],
      boardStatus = 'NOT FOUND';
    try {
      const j = JSON.parse(readSmall(path.join(root, 'mission-os/wheel-state.json'), 1048576));
      tasks = (Array.isArray(j.tasks) ? j.tasks : []).map((t) => ({
        id: String(t.id || ''),
        name: safeText(t.title || ''),
        status: safeText(t.status || 'RECORDED'),
        detail: safeText(t.assignee || ''),
        verified: false,
      }));
      boardStatus = 'RECORDED / NOT VERIFIED';
    } catch {}
    return envelope('.agents/journals/*/STATE.md and mission-os/wheel-state.json', {
      ok: journals.length > 0 || tasks.length > 0,
      items: [...tasks, ...journals],
      tasks,
      journals,
      boardStatus,
      detail: 'Journal and task claims are recorded data, not live completion verification.',
    });
  }
  if (view === 'memory') {
    const items = filesIn(root, '.agents/memory', 3);
    return envelope('.agents/memory (metadata only)', {
      ok: items.length > 0,
      items,
      files: items,
      limit: 250,
      detail: 'File metadata only; no credentials or memory contents exposed.',
    });
  }
  if (view === 'logs') {
    const items = filesIn(root, 'logs', 0, 100);
    // Do not expose raw application log lines: they may contain credentials or personal data.
    const log = path.join(root, 'logs/t5500-keepalive.log');
    let events = [];
    try {
      const fd = fs.openSync(log, 'r');
      try {
        const st = fs.fstatSync(fd);
        const b = Buffer.alloc(Math.min(16384, st.size));
        fs.readSync(fd, b, 0, b.length, Math.max(0, st.size - b.length));
        events = b
          .toString('utf8')
          .split(/\r?\n/)
          .slice(-60)
          .flatMap((line) => {
            const timestamp = line.match(/\d{4}-\d{2}-\d{2}[T ][\d:.+-]+/)?.[0];
            const status = line.match(/\b(UP|DOWN|HEAL|ERROR|WARN|OK|FAIL)\b/i)?.[0];
            return timestamp && status
              ? [
                  {
                    timestamp,
                    status: status.toUpperCase(),
                    detail: 'Raw message withheld for credential/privacy safety',
                  },
                ]
              : [];
          });
      } finally {
        fs.closeSync(fd);
      }
    } catch {}
    return envelope('logs file metadata; t5500-keepalive.log bounded status/timestamp extraction', {
      ok: items.length > 0,
      items,
      files: items,
      events,
      detail: 'Raw log text is not exposed.',
    });
  }
  if (view === 'settings') {
    const b = await bridges();
    return envelope('Local bridge executable/version probes', {
      items: b.bridges,
      bridges: b.bridges,
      detail: 'Installed does not mean authenticated or inference verified. No credential values are returned.',
    });
  }
  if (view === 'ecosystem') {
    const s = await state();
    return envelope('/api/mos-state.json', {
      items: s.services.map((v) => ({ ...v, name: v.id, detail: v.what })),
      services: s.services,
    });
  }
  if (view === 'hermes') {
    const items = journal(root).filter((j) => j.name === 'hermes');
    const health = await jsonProbe(
      getServiceUrl('hermes-gateway', '/health'),
      (j) => j.status === 'ok' && /hermes/i.test(JSON.stringify(j)),
    );
    return envelope('Hermes journal and T5500 :8643 health', {
      ok: items.length > 0 || health.ok,
      items,
      health,
      toolsAvailable: false,
      dispatchMode: 'model-proxy-only',
      detail: 'The legacy hermes dispatch is an OmniRoute model request, not a Hermes agent/tool session.',
    });
  }
  const locations = { support: 'ops/hermes', youtube: 'content/yesterday-news', marketing: 'ops/marketing-inbox' };
  if (locations[view]) {
    const items = filesIn(root, locations[view], 2);
    return envelope(locations[view] + ' (file metadata)', {
      ok: items.length > 0,
      items,
      files: items,
      detail:
        'Local artifact inventory only. No live inbox, publishing, revenue, or automation completion is inferred.',
    });
  }
  return envelope('No configured read source', { ok: false, error: 'Unknown operational view' });
}
