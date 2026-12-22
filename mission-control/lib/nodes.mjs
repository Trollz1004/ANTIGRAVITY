/**
 * God's-eye data: the LAN nodes and the services that live on them, each probed
 * with an identity check (a 200 from the wrong process is not "up"). Pure module:
 * the caller injects fetch, so tests never touch the network.
 */
export const NODES = [
  {
    id: 'alienware',
    name: 'Alienware',
    ip: '192.168.0.40',
    role: 'WORKSHOP node · JARVIS :9150 (listed here only, ops/fleet/fleet-map.json) · DREAM Online build and test · Hermes game skills · Crosslisting OS · Ollama (RX 6800)',
  },
  {
    id: 't5500',
    name: 'T5500',
    ip: '192.168.0.15',
    role: 'PRODUCTION node · Mission OS :3130 · OmniRoute · date app · domains :9160 · Postgres and Redis (this machine only)',
  },
  { id: 'public-web', name: 'Public web', ip: 'internet', role: 'Landing pages · DNS should be Cloudflare' },
];

/**
 * Nodes that are OFF by ruling (Joshua, 2026-09-28). Alienware and T5500 run
 * services this dashboard probes (the studio PC has no probes here yet). These
 * are listed so God's Eye can say OFF BY RULING instead of DOWN, and so nobody
 * re-adds a probe for them.
 */
export const NODES_OFF = [
  { id: 'optiplex-9020', name: 'OptiPlex 9020', reason: 'off by ruling 2026-09-28' },
  { id: 'i7k', name: 'i7k (1050 Ti worker)', reason: 'off by ruling 2026-09-28' },
  { id: 'chromebook', name: 'Chromebook', reason: 'off by ruling 2026-09-28' },
  { id: 'mini-asus', name: 'Mini ASUS', reason: 'off by ruling 2026-09-28' },
];

import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';

// LAN addresses (Joshua, 2026-09-28: endpoints are always 192.168.0.x). Services
// are probed at the LAN address of the node ops/fleet/fleet-map.json says hosts
// them, never loopback: T5500 at 192.168.0.15, Alienware at 192.168.0.40.
// The one exception is the Obsidian Local REST plugin, which binds loopback
// only and cannot be reached any other way.
const A = '192.168.0.40';
const S = '192.168.0.15';
const LOOPBACK = '127.0.0.1';
const obj = (j) => j && typeof j === 'object' && !Array.isArray(j);

/**
 * TLS-tolerant transport for node-local probes of services with self-signed
 * certificates (the Obsidian Local REST plugin serves https with its own cert).
 * Same response shape as fetch: { status, text }. Honours an AbortSignal.
 */
export function insecureTransport(url, { signal } = {}) {
  return new Promise((resolve, reject) => {
    if (signal && signal.aborted) return reject(new Error('aborted'));
    const mod = url.startsWith('https:') ? httpsRequest : httpRequest;
    const req = mod(url, { rejectUnauthorized: false, timeout: 0 }, (r) => {
      const chunks = [];
      r.on('data', (c) => chunks.push(c));
      r.on('end', () =>
        resolve({ status: r.statusCode, text: () => Promise.resolve(Buffer.concat(chunks).toString('utf8')) }),
      );
    });
    req.on('timeout', () => req.destroy(new Error('socket timeout')));
    req.on('error', reject);
    if (signal) signal.addEventListener('abort', () => req.destroy(new Error('aborted')), { once: true });
    req.end();
  });
}

export const SERVICES = [
  // JARVIS (and Fable's Sentry inside it, below) answer on port 9150, which
  // ops/fleet/fleet-map.json lists on the Alienware only; nothing listens on 9150 on the T5500.
  {
    id: 'jarvis',
    label: 'JARVIS Mission Control',
    node: 'alienware',
    port: 9150,
    url: `http://${A}:9150/health`,
    identity: ({ json }) => obj(json) && json.service === 'jarvis-dashboard',
  },
  {
    id: 'hermes',
    label: 'Hermes dashboard',
    node: 't5500',
    port: 9119,
    url: `http://${S}:9119/api/health`,
    identity: ({ json }) => obj(json) && json.ok === true && 'version' in json,
  },
  {
    id: 'ollama',
    label: 'Ollama (fail-safe)',
    node: 't5500',
    port: 11434,
    url: `http://${S}:11434/api/tags`,
    identity: ({ json }) => obj(json) && Array.isArray(json.models),
  },
  {
    id: 'live-npc-lab',
    label: 'Dream Live NPC Lab',
    node: 'alienware',
    port: 9127,
    url: `http://${A}:9127/health`,
    identity: ({ status, json }) =>
      status === 200 &&
      obj(json) &&
      (json.ok === true || json.status === 'ok' || /npc/i.test(String(json.service || json.name || ''))),
  },
  {
    id: 'aw-ollama',
    label: 'Ollama (RX 6800, T0 NPCs)',
    node: 'alienware',
    port: 11434,
    url: `http://${A}:11434/api/tags`,
    identity: ({ json }) => obj(json) && Array.isArray(json.models),
  },
  {
    id: 'domains-server',
    label: 'Domains static sites',
    node: 't5500',
    port: 9160,
    url: `http://${S}:9160/health`,
    identity: ({ json }) => obj(json) && json.service === 'domains-server',
  },
  {
    id: 'dreamops',
    label: 'DreamOps Bridge',
    node: 'alienware',
    port: 9133,
    url: `http://${A}:9133/health`,
    identity: ({ status, json }) =>
      status === 200 &&
      obj(json) &&
      (json.ok === true || json.status === 'ok' || /dreamops/i.test(String(json.service || json.name || ''))),
  },
  {
    id: 'crosslisting',
    label: 'Crosslisting OS',
    node: 'alienware',
    port: 3000,
    url: `http://${A}:3000/api/trpc/system.health?input=%7B%22json%22%3A%7B%22timestamp%22%3A0%7D%7D`,
    identity: ({ status, json }) => status === 200 && obj(json) && json.result?.data?.json?.ok === true,
  },
  {
    id: 'obsidian',
    label: 'Obsidian Local REST',
    node: 't5500',
    port: 27124,
    url: `https://${LOOPBACK}:27124/`,
    insecure: true,
    identity: ({ text }) => /Obsidian Local REST API/.test(text),
  },
  {
    id: 'omniroute',
    label: 'OmniRoute',
    node: 't5500',
    port: 20128,
    url: `http://${S}:20128/v1/models`,
    identity: ({ status, json }) =>
      status === 401 || status === 403 || (status === 200 && obj(json) && Array.isArray(json.data)),
  },
  // Fable's Sentry stopped being a separate :9140 service 2026-09-18 (folded into
  // JARVIS, lib/sentry.mjs). This row now reads the SAME dashboard's own /api/sentry
  // route rather than an external port — port kept at 9150 (JARVIS itself) on purpose.
  {
    id: 'sentry',
    label: "Fable's Sentry",
    node: 'alienware',
    port: 9150,
    url: `http://${A}:9150/api/sentry`,
    identity: ({ status, json }) => status === 200 && obj(json) && Array.isArray(json.groups),
  },
  // Revenue stack on T5500 (Sentry watches these; the ports are HTTP so they probe honestly).
  // For third-party APIs we don't own, "an HTTP server answered with a non-5xx" is the honest identity —
  // guessing deeper health paths would render real services as WRONG SERVICE (seen live: Date App 404s /api/health).
  {
    id: 'date-app',
    label: 'Date App API',
    node: 't5500',
    port: 8000,
    url: `http://${S}:8000/api/health`,
    identity: ({ status }) => status > 0 && status < 500,
  },
  // Public domains: real landing pages, probed from the open internet.
  {
    id: 'dream-online-net',
    label: 'dream-online.net',
    node: 'public-web',
    port: 443,
    url: 'https://dream-online.net/',
    identity: ({ status }) => status > 0 && status < 500,
  },
  {
    id: 'youandinotai-com',
    label: 'youandinotai.com',
    node: 'public-web',
    port: 443,
    url: 'https://youandinotai.com/',
    identity: ({ status }) => status > 0 && status < 500,
  },
  {
    id: 'onlinerecycle-net',
    label: 'onlinerecycle.net',
    node: 'public-web',
    port: 443,
    url: 'https://onlinerecycle.net/',
    identity: ({ status }) => status > 0 && status < 500,
  },
  {
    id: 'joshlcoleman-io',
    label: 'joshlcoleman.io',
    node: 'public-web',
    port: 443,
    url: 'https://joshlcoleman.io/',
    identity: ({ status }) => status > 0 && status < 500,
  },
  // No mission-control entry: THIS dashboard is mission control (the board you are looking at).
];

export async function probeService(svc, { fetch, timeoutMs = 4000 } = {}) {
  const c = new AbortController();
  const timer = setTimeout(() => c.abort(), timeoutMs);
  const t0 = Date.now();
  const base = { id: svc.id, label: svc.label, node: svc.node, port: svc.port, url: svc.url };
  try {
    // Self-signed local services (obsidian) need the tls-tolerant transport when the
    // caller did not inject fetch (tests inject theirs so DI stays total).
    const fetchImpl = fetch || (svc.insecure ? insecureTransport : globalThis.fetch);
    const r = await fetchImpl(svc.url, {
      signal: c.signal,
      headers: { accept: 'application/json, text/html;q=0.9, */*;q=0.1' },
    });
    const text = await r.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {}
    const latencyMs = Date.now() - t0;
    if (r.status >= 500) return { ...base, up: false, state: 'DOWN', latencyMs, detail: 'HTTP ' + r.status };
    const ok = Boolean(svc.identity({ status: r.status, text: String(text || ''), json }));
    return {
      ...base,
      up: ok,
      state: ok ? 'UP' : 'WRONG SERVICE',
      latencyMs,
      detail: ok ? 'identity ok' : `HTTP ${r.status} answered but the identity check failed`,
    };
  } catch (e) {
    const latencyMs = Date.now() - t0;
    const detail = c.signal.aborted ? `timeout after ${timeoutMs} ms` : String((e && e.message) || e);
    return { ...base, up: false, state: 'DOWN', latencyMs, detail };
  } finally {
    clearTimeout(timer);
  }
}

export async function probeAll(opts = {}) {
  const { nameservers = true, fetch: fetchImpl = globalThis.fetch, ...rest } = opts;
  const results = await Promise.all(SERVICES.map((s) => probeService(s, { ...rest, fetch: fetchImpl })));
  const dns = nameservers ? await checkNameservers(PUBLIC_DOMAINS, { fetch: fetchImpl }) : null;
  const nodes = NODES.map((n) => {
    const services = results
      .filter((r) => r.node === n.id)
      .map((r) => {
        if (n.id !== 'public-web') return r;
        const info = dns && dns[new URL(r.url).hostname];
        return info ? { ...r, ns: info.provider } : r;
      });
    return { ...n, services, up: services.filter((s) => s.up).length, total: services.length };
  });
  return { nodes, nodesOff: NODES_OFF, services: results, dns, at: new Date().toISOString() };
}

/** Public domains whose DNS should live on Cloudflare. */
export const PUBLIC_DOMAINS = ['dream-online.net', 'youandinotai.com', 'onlinerecycle.net', 'joshlcoleman.io'];

/**
 * Live NS lookup per domain via DNS-over-HTTPS (Cloudflare's 1.1.1.1). Classifies
 * the registrar of record honestly: cloudflare | ionos | other | none | unknown.
 */
export async function checkNameservers(domains, { doh, fetch: fetchImpl = globalThis.fetch, timeoutMs = 4000 } = {}) {
  const ask =
    doh ||
    (async (name, { signal } = {}) => {
      const r = await fetchImpl(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=NS`, {
        signal,
        headers: { accept: 'application/dns-json' },
      });
      return r.json();
    });
  const out = {};
  await Promise.all(
    domains.map(async (d) => {
      const controller = new AbortController();
      let timer;
      try {
        const answer = Promise.resolve().then(() => ask(d, { signal: controller.signal }));
        const timeout = new Promise((_, reject) => {
          timer = setTimeout(() => {
            controller.abort();
            reject(new Error(`timeout after ${timeoutMs} ms`));
          }, timeoutMs);
        });
        const j = await Promise.race([answer, timeout]);
        const ns = (j.Answer || []).filter((a) => a.type === 2).map((a) => String(a.data || '').toLowerCase());
        if (!ns.length) out[d] = { provider: 'none', nameservers: [] };
        else if (ns.every((n) => n.includes('cloudflare'))) out[d] = { provider: 'cloudflare', nameservers: ns };
        else if (
          ns.some(
            (n) => n.includes('ui-dns') || n.includes('ionos') || n.includes('1and1') || n.includes('kundenserver'),
          )
        )
          out[d] = { provider: 'ionos', nameservers: ns };
        else out[d] = { provider: 'other', nameservers: ns };
      } catch (e) {
        out[d] = { provider: 'unknown', error: String((e && e.message) || e) };
      } finally {
        clearTimeout(timer);
      }
    }),
  );
  return out;
}
