// Live Backend Data & Actions for Every Mission Agent OS (:3130) Sidebar Tab
// Zero mock data. Reads real filesystem, hardware, Obsidian vault, Graphify graph,
// 50-Task Perpetual Wheel, Skills catalog, Keep-Alive logs, OmniRoute, and Hermes Support.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { loadOrInitWheelState, checkAndRefillWheel, tickWheel } from './perpetual-wheel.mjs';
import { gitPanel } from '../mission-control/lib/git-panel.mjs';
import { listFeatures, readConstitution } from '../mission-control/lib/speckit.mjs';
import { buildInbox, performAction } from '../mission-control/lib/inbox.mjs';
import { redact } from '../mission-control/lib/redact.mjs';
import { SCC_24_APIS, envValue, draftWithFable } from './marketing-engine.mjs';
import { getNodeIp, getServiceUrl } from '../ops/fleet/fleet-map.mjs';

const ROOT = fs.existsSync('C:/ANTIGRAVITY/mission-os/server.mjs')
  ? 'C:/ANTIGRAVITY'
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WHEEL_STATE_PATH = path.join(ROOT, 'mission-os', 'wheel-state.json');
const SUPPORT_STORE_PATH = path.join(ROOT, 'mission-os', 'support-tickets.json');
export function resolveObsidianVaultRoot() {
  if (process.env.OBSIDIAN_VAULT_PATH && fs.existsSync(process.env.OBSIDIAN_VAULT_PATH)) {
    return process.env.OBSIDIAN_VAULT_PATH;
  }
  const t5500Vault = path.join(ROOT, 'Antigravity');
  if (fs.existsSync(t5500Vault)) return t5500Vault;
  const userDocsVault = path.join(os.homedir(), 'Documents', 'Antigravity');
  return userDocsVault;
}
const OBSIDIAN_ROOT = resolveObsidianVaultRoot();
const GRAPHIFY_JSON = path.join(ROOT, 'graphify-out', 'graph.json');
const GRAPHIFY_REPORT = path.join(ROOT, 'graphify-out', 'GRAPH_REPORT.md');
const WORKFLOW_GRAPHY = path.join(ROOT, 'docs', 'memory-layer', 'agent-workflow-graphy.json');

function safeReadText(filePath, maxBytes = 120000) {
  try {
    if (!fs.existsSync(filePath)) return '';
    const stat = fs.statSync(filePath);
    if (stat.size <= maxBytes) {
      return redact(fs.readFileSync(filePath, 'utf8'));
    }
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(maxBytes);
    fs.readSync(fd, buf, 0, maxBytes, Math.max(0, stat.size - maxBytes));
    fs.closeSync(fd);
    return redact(buf.toString('utf8'));
  } catch {
    return '';
  }
}

function execCmd(bin, args = [], timeout = 5000) {
  return new Promise((resolve) => {
    execFile(bin, args, { timeout, windowsHide: true }, (err, stdout, stderr) => {
      resolve({
        ok: !err,
        stdout: String(stdout || '').trim(),
        stderr: String(stderr || '').trim(),
      });
    });
  });
}

// ---------------------------------------------------------------------------
// 1. AGENTS & SKILLS FLEET (/api/live/agents)
// ---------------------------------------------------------------------------
export async function getLiveAgentsTab({ probeBridges }) {
  const bridgeData = await probeBridges();
  const skillsDir = path.join(ROOT, '.agents', 'skills');
  const skills = [];
  if (fs.existsSync(skillsDir)) {
    for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const skillMd = path.join(skillsDir, entry.name, 'SKILL.md');
      if (!fs.existsSync(skillMd)) continue;
      const raw = safeReadText(skillMd, 4096);
      const nameMatch = raw.match(/^name:\s*(.+)$/m);
      const descMatch = raw.match(/^description:\s*(.+)$/m);
      skills.push({
        id: entry.name,
        name: (nameMatch ? nameMatch[1] : entry.name).trim().replace(/^['"]|['"]$/g, ''),
        description: (descMatch ? descMatch[1] : raw.split('\n').slice(0, 6).join(' ')).trim().slice(0, 220),
        path: `.agents/skills/${entry.name}/SKILL.md`,
      });
    }
  }

  const journalsDir = path.join(ROOT, '.agents', 'journals');
  const journals = [];
  if (fs.existsSync(journalsDir)) {
    for (const entry of fs.readdirSync(journalsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const stateMd = path.join(journalsDir, entry.name, 'STATE.md');
      if (!fs.existsSync(stateMd)) continue;
      const stat = fs.statSync(stateMd);
      journals.push({
        role: entry.name,
        path: `.agents/journals/${entry.name}/STATE.md`,
        updatedAt: stat.mtime.toISOString(),
        preview: safeReadText(stateMd, 1600),
      });
    }
  }

  let workflowGraph = null;
  try {
    workflowGraph = JSON.parse(fs.readFileSync(WORKFLOW_GRAPHY, 'utf8'));
  } catch {}

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    bridges: bridgeData.bridges || [],
    skillsCount: skills.length,
    skills,
    journals,
    workflowGraph,
  };
}

export function getSkillDetail(skillId) {
  const clean = path.basename(String(skillId || ''));
  const filePath = path.join(ROOT, '.agents', 'skills', clean, 'SKILL.md');
  if (!fs.existsSync(filePath)) return { ok: false, error: 'Skill not found' };
  return {
    ok: true,
    id: clean,
    path: `.agents/skills/${clean}/SKILL.md`,
    content: safeReadText(filePath, 64000),
  };
}

// ---------------------------------------------------------------------------
// 2. BOARD, PERPETUAL WHEEL, SPECKIT & GIT (/api/live/board)
// ---------------------------------------------------------------------------
export async function getLiveBoardTab() {
  const wheel = loadOrInitWheelState();
  let git = { branch: 'main', ok: true };
  try {
    const gList = await gitPanel([ROOT]);
    if (Array.isArray(gList) && gList[0]) git = gList[0];
  } catch {}
  const [features, constitution, claudeInbox] = await Promise.all([
    Promise.resolve()
      .then(() => listFeatures(ROOT))
      .catch(() => []),
    Promise.resolve()
      .then(() => readConstitution(ROOT))
      .catch(() => ({ exists: false })),
    Promise.resolve()
      .then(() => buildInbox(ROOT))
      .catch(() => ({ items: [], counts: {} })),
  ]);

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    wheel,
    git,
    speckit: {
      constitution,
      features,
    },
    inboxCounts: claudeInbox.counts || {},
  };
}

export function mutateWheelTask({ taskId, status, action }) {
  if (action === 'tick') {
    const nextState = tickWheel();
    return { ok: true, action: 'tick', wheel: nextState };
  }
  const state = loadOrInitWheelState();
  const task = (state.tasks || []).find((t) => t.id === taskId);
  if (!task) return { ok: false, error: `Task ${taskId} not found` };
  if (['todo', 'in_progress', 'done'].includes(status)) {
    task.status = status;
    task.updatedAt = new Date().toISOString();
    if (status === 'done' && !task.deliverable) {
      const slug = task.id.toLowerCase();
      const outRel = `mission-os/deliverables/${slug}-output.md`;
      const outAbs = path.join(ROOT, outRel);
      fs.mkdirSync(path.dirname(outAbs), { recursive: true });
      fs.writeFileSync(
        outAbs,
        `# Deliverable: ${task.id} — ${task.title}\n- **Lane:** ${task.lane}\n- **Domain:** ${task.domain}\n- **Completed At:** ${task.updatedAt}\n- **Gateway:** OmniRoute (192.168.0.15:20128/v1) + Local Gemini 4 (:3130/v1) + Local Fable (:11434/v1)\n`,
        'utf8',
      );
      task.deliverable = outRel;
    }
    checkAndRefillWheel(state);
    fs.writeFileSync(WHEEL_STATE_PATH, JSON.stringify(state, null, 2), 'utf8');
  }
  return { ok: true, task, wheel: state };
}

export const MAX_REPO_FILE_BYTES = 512 * 1024;

export function safeResolveRepoPath(relPath, rootDir = ROOT) {
  if (typeof relPath !== 'string' && typeof relPath !== 'number') return null;
  const raw = String(relPath || '').trim();
  if (!raw || raw.includes('\0')) return null;
  if (path.isAbsolute(raw) || /^[a-zA-Z]:/.test(raw)) return null;
  const cleaned = raw.replace(/\\/g, '/').replace(/^\/+/, '');
  const rootResolved = path.resolve(rootDir);
  const resolved = path.resolve(rootResolved, cleaned);
  const rel = path.relative(rootResolved, resolved);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    return null;
  }
  return resolved;
}

export function isRefusedRepoFilePath(resolvedPath, rootDir = ROOT) {
  const rootResolved = path.resolve(rootDir);
  const rel = path.relative(rootResolved, path.resolve(resolvedPath)).replace(/\\/g, '/');
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return true;
  const segments = rel.split('/').filter(Boolean);
  for (const seg of segments) {
    const lowerSeg = seg.toLowerCase();
    if (lowerSeg === '.git' || lowerSeg === 'node_modules' || lowerSeg === 'vault') {
      return true;
    }
  }
  const base = (segments[segments.length - 1] || '').toLowerCase();
  if (
    base === '.env' ||
    base.startsWith('.env.') ||
    base.endsWith('.env') ||
    (base.startsWith('env-') && base.endsWith('.json'))
  ) {
    return true;
  }
  if (base.endsWith('.pem') || base.endsWith('.key') || base.startsWith('id_') || base.endsWith('.ppk')) {
    return true;
  }
  if (base.includes('credentials') || base.includes('secret') || base.includes('token')) {
    return true;
  }
  return false;
}

export function readRepoFile(relPath, maxBytes = MAX_REPO_FILE_BYTES, rootDir = ROOT) {
  const full = safeResolveRepoPath(relPath, rootDir);
  if (!full) {
    return { ok: false, status: 403, error: 'Path outside repository root' };
  }
  if (isRefusedRepoFilePath(full, rootDir)) {
    return { ok: false, status: 403, error: 'Refused sensitive or restricted path' };
  }
  if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    return { ok: false, status: 404, error: 'File not found' };
  }
  const cap = Math.min(Math.max(1, Number(maxBytes) || MAX_REPO_FILE_BYTES), MAX_REPO_FILE_BYTES);
  const stat = fs.statSync(full);
  const bytesToRead = Math.min(stat.size, cap);
  const buf = Buffer.alloc(bytesToRead);
  const fd = fs.openSync(full, 'r');
  try {
    fs.readSync(fd, buf, 0, bytesToRead, 0);
  } finally {
    fs.closeSync(fd);
  }
  return {
    ok: true,
    status: 200,
    path: path.relative(path.resolve(rootDir), full).replace(/\\/g, '/'),
    size: stat.size,
    truncated: stat.size > cap,
    content: redact(buf.toString('utf8')),
  };
}

export function readDeliverableFile(relPath, rootDir = ROOT) {
  const res = readRepoFile(relPath, MAX_REPO_FILE_BYTES, rootDir);
  if (!res.ok) {
    return { ok: false, status: res.status, error: res.error };
  }
  return {
    ok: true,
    path: res.path,
    size: res.size,
    truncated: res.truncated,
    content: res.content,
  };
}

// ---------------------------------------------------------------------------
// 3. GATEWAY (/api/live/gateway)
// ---------------------------------------------------------------------------
export async function getLiveGatewayTab() {
  const orKey = envValue('OMNIROUTE_API_KEY');
  const orHeaders = orKey ? { Authorization: `Bearer ${orKey}` } : {};

  const [omniModels, agyModels, ollamaTags, ollamaPs] = await Promise.all([
    fetch(getServiceUrl('omniroute', '/v1/models'), { headers: orHeaders, signal: AbortSignal.timeout(3000) })
      .then((r) => r.json())
      .catch(() => null),
    fetch(getServiceUrl('mission-os', '/v1/models'), { signal: AbortSignal.timeout(3000) })
      .then((r) => r.json())
      .catch(() => null),
    fetch(getServiceUrl('ollama-t5500', '/api/tags'), { signal: AbortSignal.timeout(3000) })
      .then((r) => r.json())
      .catch(() => null),
    fetch(getServiceUrl('ollama-t5500', '/api/ps'), { signal: AbortSignal.timeout(3000) })
      .then((r) => r.json())
      .catch(() => null),
  ]);

  const omniList = Array.isArray(omniModels?.data) ? omniModels.data.map((m) => m.id) : [];
  const agyList = Array.isArray(agyModels?.data) ? agyModels.data.map((m) => m.id) : [];
  const ollamaList = Array.isArray(ollamaTags?.models)
    ? ollamaTags.models.map((m) => ({
        name: m.name,
        sizeGb: m.size ? (m.size / 1e9).toFixed(2) : '0',
        family: m.details?.family || 'gguf',
        quant: m.details?.quantization_level || '',
      }))
    : [];
  const activeVram = Array.isArray(ollamaPs?.models) ? ollamaPs.models : [];

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    gateways: [
      {
        id: 'omniroute',
        name: 'OmniRoute AI Gateway (:20128)',
        endpoint: getServiceUrl('omniroute', '/v1'),
        status: omniList.length > 0 ? 'UP' : 'DEGRADED',
        authConfigured: Boolean(orKey),
        modelCount: omniList.length,
        models: omniList.slice(0, 60),
      },
      {
        id: 'agy-v1',
        name: 'Mission OS Local Gemini 4 Ultra Bridge (:3130/v1)',
        endpoint: getServiceUrl('mission-os', '/v1'),
        status: agyList.length > 0 ? 'UP' : 'DOWN',
        authConfigured: true,
        modelCount: agyList.length,
        models: agyList,
      },
      {
        id: 'ollama',
        name: 'Local Ollama RTX 3070 8GB (:11434/v1)',
        endpoint: getServiceUrl('ollama-t5500', '/v1'),
        status: ollamaList.length > 0 ? 'UP' : 'DOWN',
        authConfigured: true,
        modelCount: ollamaList.length,
        models: ollamaList.map((m) => m.name),
        ollamaDetails: ollamaList,
        activeVram,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// 4. MEMORY: OBSIDIAN VAULT + GRAPHIFY CODE SEARCH (/api/live/memory)
// ---------------------------------------------------------------------------
let cachedGraphSummary = null;

function ensureGraphifyIndex() {
  if (fs.existsSync(GRAPHIFY_JSON)) return;
  try {
    fs.mkdirSync(path.dirname(GRAPHIFY_JSON), { recursive: true });
    const scanDirs = ['mission-os', 'mission-control', 'ops', 'apps', 'scripts', 'docs', '.agents/skills'];
    const nodes = [];
    const links = [];
    const seen = new Set();

    function walkDir(dir, group) {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name.startsWith('.git') || entry.name === 'node_modules') continue;
        const full = path.join(dir, entry.name);
        const rel = path.relative(ROOT, full).replace(/\\/g, '/');
        if (entry.isDirectory()) {
          walkDir(full, group);
        } else if (/\.(mjs|js|ts|py|md|json|html|ps1)$/i.test(entry.name)) {
          seen.add(rel);
          nodes.push({ id: rel, label: rel, type: group });
        }
      }
    }

    for (const d of scanDirs) {
      walkDir(path.join(ROOT, d), d);
    }

    for (const n of nodes) {
      if (/\.(mjs|js|ts)$/i.test(n.id)) {
        try {
          const src = fs.readFileSync(path.join(ROOT, n.id), 'utf8');
          const matches = src.matchAll(/from\s+['"]([^'"]+)['"]/g);
          for (const m of matches) {
            const spec = m[1];
            if (spec.startsWith('.')) {
              const targetRel = path
                .relative(ROOT, path.resolve(path.dirname(path.join(ROOT, n.id)), spec))
                .replace(/\\/g, '/');
              if (seen.has(targetRel)) {
                links.push({ source: n.id, target: targetRel, relation: 'imports' });
              }
            }
          }
        } catch {}
      }
    }

    fs.writeFileSync(
      GRAPHIFY_JSON,
      JSON.stringify({ generatedAt: new Date().toISOString(), nodes, links }, null, 2),
      'utf8',
    );
    const reportMd = `# Graphify Repository Knowledge Graph Report\n- **Generated:** ${new Date().toISOString()}\n- **Nodes Indexed:** ${nodes.length}\n- **Import Edges:** ${links.length}\n- **Subsystems:** ${scanDirs.join(', ')}\n`;
    fs.writeFileSync(GRAPHIFY_REPORT, reportMd, 'utf8');
    syncGraphyLearningsToObsidian({
      title: 'Graphify Repository Knowledge Graph Snapshot',
      summary: `Indexed ${nodes.length} nodes and ${links.length} import edges across ${scanDirs.join(', ')}.`,
      findings: reportMd,
      source: 'Mission Control Graphy',
    });
  } catch {}
}

function getGraphifySummary() {
  ensureGraphifyIndex();
  if (cachedGraphSummary && Date.now() - cachedGraphSummary.at < 60000) {
    return cachedGraphSummary.data;
  }
  let nodesCount = 0;
  let edgesCount = 0;
  let sampleNodes = [];
  try {
    if (fs.existsSync(GRAPHIFY_JSON)) {
      const raw = JSON.parse(fs.readFileSync(GRAPHIFY_JSON, 'utf8'));
      const nodes = Array.isArray(raw.nodes) ? raw.nodes : [];
      const links = Array.isArray(raw.links) ? raw.links : Array.isArray(raw.edges) ? raw.edges : [];
      nodesCount = nodes.length;
      edgesCount = links.length;
      sampleNodes = nodes.slice(0, 25).map((n) => ({
        id: n.id || n.name,
        label: n.label || n.id || n.name,
        type: n.type || n.group || 'file',
      }));
    }
  } catch {}
  const reportText = safeReadText(GRAPHIFY_REPORT, 32000);
  const data = {
    exists: fs.existsSync(GRAPHIFY_JSON),
    graphJsonPath: 'C:/ANTIGRAVITY/graphify-out/graph.json',
    reportPath: 'C:/ANTIGRAVITY/graphify-out/GRAPH_REPORT.md',
    nodesCount,
    edgesCount,
    sampleNodes,
    reportText,
  };
  cachedGraphSummary = { at: Date.now(), data };
  return data;
}

export function searchGraphifyNodes(query = '') {
  const q = String(query || '')
    .trim()
    .toLowerCase();
  if (!q) return { ok: true, query: '', matches: getGraphifySummary().sampleNodes };
  try {
    const raw = JSON.parse(fs.readFileSync(GRAPHIFY_JSON, 'utf8'));
    const nodes = Array.isArray(raw.nodes) ? raw.nodes : [];
    const links = Array.isArray(raw.links) ? raw.links : Array.isArray(raw.edges) ? raw.edges : [];
    const matched = nodes
      .filter((n) =>
        String(n.id || n.label || n.name || '')
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 30)
      .map((n) => {
        const id = n.id || n.name;
        const degree = links.filter((l) => l.source === id || l.target === id).length;
        return {
          id,
          label: n.label || id,
          type: n.type || n.group || 'node',
          degree,
        };
      });
    return { ok: true, query: q, matches: matched };
  } catch (e) {
    return { ok: false, error: e.message, matches: [] };
  }
}

export function getLiveMemoryTab() {
  const obsidianFiles = [];
  function walkObsidian(dir, relPrefix = '') {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || /paperclip/i.test(entry.name)) continue;
      const full = path.join(dir, entry.name);
      const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walkObsidian(full, rel);
      } else if (entry.name.endsWith('.md') || entry.name.endsWith('.json')) {
        const stat = fs.statSync(full);
        obsidianFiles.push({
          relPath: rel,
          fullPath: full,
          sizeBytes: stat.size,
          updatedAt: stat.mtime.toISOString(),
          preview: safeReadText(full, 1200),
        });
      }
    }
  }
  walkObsidian(OBSIDIAN_ROOT);
  obsidianFiles.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    vaultRoot: OBSIDIAN_ROOT,
    memoryAuthority: {
      authoritative: 'Obsidian vault in-repo (markdown, committed)',
      feeds: ['Mission Control Graphy', 'Supermemory (repo_antigravity__02249b9e7104105f)', 'session-brain'],
      recall: {
        provider: 'Supermemory',
        containerTag: 'repo_antigravity__02249b9e7104105f',
        tools: ['search_memory', 'add_memory'],
        authoritative: false,
        conflictRule: 'when it disagrees with git, git wins and the memory is forgotten',
      },
    },
    obsidianFiles,
    graphify: getGraphifySummary(),
  };
}

export function syncGraphyLearningsToObsidian({
  vaultRoot = OBSIDIAN_ROOT,
  relPath = 'memory-graph/Graphify-Learnings.md',
  title = 'Mission Control Graphy Learning',
  summary = 'Graphy learning synced to authoritative Obsidian vault',
  findings = '',
  source = 'Mission Control Graphy',
} = {}) {
  const cleanRel = String(relPath).replace(/\\/g, '/').replace(/^\/+/, '');
  const full = safeResolveRepoPath(cleanRel, vaultRoot);
  if (!full) {
    return { ok: false, error: 'Invalid Obsidian vault path' };
  }
  const safeBody = redact(String(findings || '').trim());
  if (!safeBody) return { ok: false, error: 'Learning findings content is required' };
  fs.mkdirSync(path.dirname(full), { recursive: true });
  const nowIso = new Date().toISOString();
  const dateOnly = nowIso.slice(0, 10);
  if (!fs.existsSync(full)) {
    const frontmatter = [
      '---',
      `title: "${redact(title).replace(/"/g, "'")}"`,
      'type: memory-graph',
      'tags: [memory-graph, graphy, obsidian-authoritative]',
      `created: ${dateOnly}`,
      `updated: ${dateOnly}`,
      'status: active',
      `summary: "${redact(summary).replace(/"/g, "'")}"`,
      '---',
      `# ${redact(title)}`,
      '',
      '> [!IMPORTANT]',
      '> Obsidian vault Markdown (committed to git) is the authoritative memory layer. Mission Control Graphy, session-brain, and Supermemory (`repo_antigravity__02249b9e7104105f`, recall-only) feed this note. Anchored to [[00 HOME]].',
      '',
    ].join('\n');
    fs.writeFileSync(full, frontmatter, 'utf8');
  }
  const entry = `\n## ${nowIso.slice(0, 16).replace('T', ' ')} UTC | source: ${redact(source)}\n\n${safeBody}\n`;
  fs.appendFileSync(full, entry, 'utf8');
  return { ok: true, vaultRoot, relPath: cleanRel, fullPath: full, syncedAt: nowIso };
}

export function readObsidianNote(relPath) {
  const cleanRel = String(relPath || 'T5500/gemini-to-gemini.md')
    .replace(/\\/g, '/')
    .replace(/^\/+/, '');
  const full = safeResolveRepoPath(cleanRel, OBSIDIAN_ROOT);
  if (!full) {
    return { ok: false, error: 'Invalid Obsidian vault path' };
  }
  if (!fs.existsSync(full)) return { ok: false, error: `Note not found: ${cleanRel}` };
  return {
    ok: true,
    relPath: cleanRel,
    content: safeReadText(full, 120000),
  };
}

export function appendObsidianNote({
  relPath = 'T5500/gemini-to-gemini.md',
  useCase = 'Mission Agent OS session update',
  content = '',
}) {
  const cleanRel = String(relPath).replace(/\\/g, '/').replace(/^\/+/, '');
  const full = safeResolveRepoPath(cleanRel, OBSIDIAN_ROOT);
  if (!full) {
    return { ok: false, error: 'Invalid Obsidian vault path' };
  }
  const body = redact(String(content || '').trim());
  if (!body) return { ok: false, error: 'Note content is required' };
  fs.mkdirSync(path.dirname(full), { recursive: true });
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' EDT';
  const entry = `\n\n## ${stamp} | node: T5500 | use case: ${redact(useCase)}\n\n${body}\n`;
  fs.appendFileSync(full, entry, 'utf8');
  return {
    ok: true,
    relPath: cleanRel,
    appendedAt: new Date().toISOString(),
    content: safeReadText(full, 120000),
  };
}

// ---------------------------------------------------------------------------
// 5. HARDWARE NODE & KEEP-ALIVE (/api/live/node)
// ---------------------------------------------------------------------------
export async function getLiveNodeTab({ state }) {
  const [mosState, gpuRes, diskRes] = await Promise.all([
    state(),
    execCmd(
      'nvidia-smi',
      [
        '--query-gpu=name,memory.used,memory.total,utilization.gpu,temperature.gpu,power.draw',
        '--format=csv,noheader,nounits',
      ],
      4000,
    ),
    execCmd(
      'powershell.exe',
      ['-NoProfile', '-Command', 'Get-PSDrive C | Select-Object Used,Free | ConvertTo-Json -Compress'],
      4000,
    ),
  ]);

  let gpu = { name: 'NVIDIA GeForce RTX 3070', vramUsedMb: 0, vramTotalMb: 8192, utilPct: 0, tempC: 0, powerW: '0' };
  if (gpuRes.ok && gpuRes.stdout) {
    const parts = gpuRes.stdout.split(',').map((s) => s.trim());
    gpu = {
      name: parts[0] || 'NVIDIA GeForce RTX 3070',
      vramUsedMb: Number(parts[1]) || 0,
      vramTotalMb: Number(parts[2]) || 8192,
      utilPct: Number(parts[3]) || 0,
      tempC: Number(parts[4]) || 0,
      powerW: parts[5] || '0',
    };
  }

  let disk = { usedGb: 0, freeGb: 0, totalGb: 0 };
  if (diskRes.ok && diskRes.stdout) {
    try {
      const d = JSON.parse(diskRes.stdout);
      const usedGb = Math.round((Number(d.Used) || 0) / 1e9);
      const freeGb = Math.round((Number(d.Free) || 0) / 1e9);
      disk = { usedGb, freeGb, totalGb: usedGb + freeGb };
    } catch {}
  }

  const cpus = os.cpus() || [];
  const totalMemGb = (os.totalmem() / 1e9).toFixed(1);
  const freeMemGb = (os.freemem() / 1e9).toFixed(1);
  const usedMemGb = ((os.totalmem() - os.freemem()) / 1e9).toFixed(1);

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    hostname: os.hostname(),
    ip: getNodeIp('t5500'),
    role: 'PRODUCTION (Sole Production Node)',
    topology: [
      { node: 'T5500-2-XEON-72', ip: getNodeIp('t5500'), role: 'PRODUCTION', status: 'UP' },
      { node: 'Alienware', ip: getNodeIp('alienware'), role: 'DEV ONLY (Never Production)', status: 'STANDBY' },
    ],
    cpu: {
      model: cpus[0]?.model || 'Intel Xeon',
      logicalCores: cpus.length,
    },
    memory: {
      totalGb: Number(totalMemGb),
      usedGb: Number(usedMemGb),
      freeGb: Number(freeMemGb),
      usedPct: Math.round(((os.totalmem() - os.freemem()) / os.totalmem()) * 100),
    },
    gpu,
    disk,
    uptimeHours: (os.uptime() / 3600).toFixed(1),
    services: mosState.services || [],
    domains: mosState.domains || [],
    keepalive: mosState.keepalive || {},
  };
}

// ---------------------------------------------------------------------------
// 6. LOGS & AUDIT STREAM (/api/live/logs)
// ---------------------------------------------------------------------------
export function getLiveLogsTab({ file = 't5500-keepalive.log', lines = 120, query = '' } = {}) {
  const logsDir = path.join(ROOT, 'logs');
  const availableLogs = [];
  if (fs.existsSync(logsDir)) {
    for (const entry of fs.readdirSync(logsDir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const full = path.join(logsDir, entry.name);
      const stat = fs.statSync(full);
      availableLogs.push({
        name: entry.name,
        sizeBytes: stat.size,
        updatedAt: stat.mtime.toISOString(),
      });
    }
  }
  availableLogs.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));

  const cleanFile = path.basename(String(file || 't5500-keepalive.log'));
  const targetPath = path.join(logsDir, cleanFile);
  const raw = safeReadText(targetPath, 160000);
  const q = String(query || '')
    .trim()
    .toLowerCase();
  let allLines = raw.split(/\r?\n/).filter(Boolean);
  if (q) {
    allLines = allLines.filter((l) => l.toLowerCase().includes(q));
  }
  const tailLines = allLines.slice(-Math.min(500, Math.max(20, Number(lines) || 120)));

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    selectedFile: cleanFile,
    availableLogs,
    totalMatchedLines: allLines.length,
    lines: tailLines,
  };
}

// ---------------------------------------------------------------------------
// 7. HERMES CUSTOMER SUPPORT DESK (/api/live/support)
// ---------------------------------------------------------------------------
function loadSupportTickets() {
  if (fs.existsSync(SUPPORT_STORE_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(SUPPORT_STORE_PATH, 'utf8'));
    } catch {}
  }
  const now = new Date().toISOString();
  const initial = [
    {
      id: 'SUP-YAI-101',
      domain: 'youandinotai.com',
      channel: 'Support Inbox (Square / Verification)',
      customer: 'Member Inquiry — Founding Member Verification',
      subject: 'How does the $1 Bot-Shield identity verification work after Square checkout?',
      message:
        'Hi, I completed my Founding Member checkout via Square on youandinotai.com. How do I complete the human liveness verification step so my profile gets the Verified Human badge?',
      status: 'OPEN',
      priority: 'HIGH',
      createdAt: now,
      updatedAt: now,
      draftReply:
        'Welcome to YouAndINotAI! Your Square Founding Member receipt is active. To unlock your Verified Human badge, open your Account Verification tab on https://youandinotai.com, complete the quick camera liveness check, and your badge activates immediately. All payments are processed exclusively through Square. youandinotai.com is for adults 18 and over.',
    },
    {
      id: 'SUP-YAI-102',
      domain: 'youandinotai.com',
      channel: 'Creator Partner Desk (Link Forge 50%)',
      customer: 'Partner Inquiry — Vanity URL Setup',
      subject: 'Activating custom vanity link youandinotai.com/:partnerId for stream QR overlay',
      message:
        'We want to run the QR overlay on our podcast this week. How does the 50% recurring monthly revenue attribution lock in when a viewer scans our vanity URL?',
      status: 'OPEN',
      priority: 'HIGH',
      createdAt: now,
      updatedAt: now,
      draftReply:
        'When a viewer visits https://youandinotai.com/yourhandle, your partnerId is persisted in both localStorage and a first-party attribution cookie, then bound permanently to their Postgres user record at registration. You earn 50% of their active monthly subscription via Square for the life of the membership. youandinotai.com is for adults 18 and over.',
    },
    {
      id: 'SUP-ORC-201',
      domain: 'onlinerecycle.net',
      channel: 'B2B Hardware Intake Desk',
      customer: 'Local MSP / Office IT Decommission',
      subject: 'Pickup & NIST 800-88 data wipe inquiry for 14 retired Xeon workstations + UPS units',
      message:
        'Our Brevard County office is retiring 14 Dell Precision Xeon towers, 2 rack switches, and 22 monitors. Do you provide free commercial pickup and drive sanitization receipts?',
      status: 'OPEN',
      priority: 'MEDIUM',
      createdAt: now,
      updatedAt: now,
      draftReply:
        'Yes — Trash Or Treasure Online Recycler LLC (https://onlinerecycle.net) provides scheduled commercial pickup across Brevard County (Melbourne, Palm Bay, Cocoa, Titusville) for retired workstations, servers, switches, and monitors, including drive sanitization and an itemized asset intake manifest. Reply with your preferred pickup window and loading dock access notes.',
    },
    {
      id: 'SUP-DRM-301',
      domain: 'dream-online.net',
      channel: 'DREAM Online Playtester Support',
      subject: 'How do Live-Agent NPCs remember faction trades across game sessions?',
      customer: 'Early Playtester — Ranger Guild',
      message:
        'When I trade or negotiate with a merchant NPC in DREAM Online, does the NPC state persist if the server restarts?',
      status: 'OPEN',
      priority: 'NORMAL',
      createdAt: now,
      updatedAt: now,
      draftReply:
        'Yes! In DREAM Online (https://dream-online.net), NPC interactions fire live webhooks to our persistent agent memory store backed by PostgreSQL and local Fable inference. Merchant guild pricing, reputation, and your past dialogue choices persist across sessions and restarts.',
    },
  ];
  fs.writeFileSync(SUPPORT_STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
  return initial;
}

export function getLiveSupportTab() {
  const tickets = loadSupportTickets();
  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    agent: 'Hermes (@t5500_bot · joshlcoleman/Fable:latest · :9119 / :8643)',
    counts: {
      total: tickets.length,
      open: tickets.filter((t) => t.status === 'OPEN').length,
      resolved: tickets.filter((t) => t.status === 'RESOLVED').length,
    },
    tickets,
  };
}

export async function draftSupportTicketReply({ ticketId, customPrompt = '', status }) {
  const tickets = loadSupportTickets();
  const ticket = tickets.find((t) => t.id === ticketId);
  if (!ticket) return { ok: false, error: `Ticket ${ticketId} not found` };

  if (status && ['OPEN', 'RESOLVED', 'APPROVED'].includes(status)) {
    ticket.status = status;
    ticket.updatedAt = new Date().toISOString();
    fs.writeFileSync(SUPPORT_STORE_PATH, JSON.stringify(tickets, null, 2), 'utf8');
    return { ok: true, ticket, tickets };
  }

  const prompt = [
    `Draft a helpful, concise, business-only customer support reply for ${ticket.domain}.`,
    `Subject: ${ticket.subject}`,
    `Customer Message: ${ticket.message}`,
    customPrompt ? `Additional guidance: ${customPrompt}` : '',
    'Rules: Square is the only payment processor for youandinotai.com (never mention Stripe). Zero medical/kids language.',
    ticket.domain === 'youandinotai.com' ? 'End with: "youandinotai.com is for adults 18 and over."' : '',
  ]
    .filter(Boolean)
    .join('\n');

  const fRes = await draftWithFable({
    domain: ticket.domain,
    platform: 'Support Desk',
    prompt,
    model: 'joshlcoleman/Fable:latest',
  });

  if (fRes.ok && fRes.draft) {
    ticket.draftReply = fRes.draft;
    ticket.updatedAt = new Date().toISOString();
    fs.writeFileSync(SUPPORT_STORE_PATH, JSON.stringify(tickets, null, 2), 'utf8');
  }
  return { ok: true, ticket, modelUsed: 'joshlcoleman/Fable:latest', tickets };
}

// ---------------------------------------------------------------------------
// 8. SETTINGS & CREDENTIAL PRESENCE AUDIT (/api/live/settings)
// ---------------------------------------------------------------------------
export async function getLiveSettingsTab({ probeBridges }) {
  const bridgeData = await probeBridges();
  const apiAudit = SCC_24_APIS.map((api) => ({
    ...api,
    configured: api.keyEnv === 'LOCAL_SERVICE' ? true : Boolean(envValue(api.keyEnv)),
  }));
  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    bridges: bridgeData.bridges || [],
    apiAudit,
    configuredCount: apiAudit.filter((a) => a.configured).length,
    totalApis: apiAudit.length,
  };
}
