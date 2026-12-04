import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOOKS_JSON = path.join(REPO_ROOT, '.codex', 'hooks.json');
const GUARD = path.join(REPO_ROOT, '.claude', 'hooks', 'guard-protected-paths.ps1');

// Made-up paths that only look like protected ones. No real file is touched.
const FAKE_ENV = 'D:\\made-up-guard-fixture\\project\\.env';

function runGuard(payload) {
  return spawnSync(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', GUARD],
    { input: JSON.stringify(payload), encoding: 'utf8', timeout: 60000 },
  );
}

function denied(result) {
  // Codex 0.164 blocks only on exit 0 with this JSON; exit 2 counts as a failed hook.
  let out = null;
  try {
    out = JSON.parse(`${result.stdout || ''}`).hookSpecificOutput;
  } catch {
    out = null;
  }
  return (
    result.status === 0 &&
    out !== null &&
    out.hookEventName === 'PreToolUse' &&
    out.permissionDecision === 'deny'
  );
}

test('hooks.json runs the guard from the session folder, which is the git root for lane runs', () => {
  const hooks = JSON.parse(fs.readFileSync(HOOKS_JSON, 'utf8'));
  const hook = hooks.hooks.PreToolUse[0].hooks[0];
  for (const command of [hook.command, hook.commandWindows]) {
    assert.equal(command.includes('C:\\ANTIGRAVITY'), false, command);
    assert.equal(command.includes('CODEX_PROJECT_DIR'), false, command);
    assert.match(command, /-File \.claude[\\/]hooks[\\/]guard-protected-paths\.ps1$/);
  }
  assert.match(hooks.hooks.PreToolUse[0].matcher, /apply_patch/);
});

test('a Claude-shaped payload naming a protected path is blocked', () => {
  const result = runGuard({ tool_input: { file_path: FAKE_ENV } });
  assert.equal(denied(result), true, JSON.stringify(result));
});

test('a Codex apply_patch payload naming a protected path is blocked', () => {
  const patch = [
    '*** Begin Patch',
    `*** Update File: ${FAKE_ENV}`,
    '*** End Patch',
  ].join('\n');
  const result = runGuard({ tool_name: 'apply_patch', tool_input: { command: patch } });
  assert.equal(denied(result), true, JSON.stringify(result));
});

test('a Bash payload is not blocked by this guard', () => {
  const result = runGuard({
    tool_name: 'Bash',
    tool_input: { command: `Set-Content -Path '${FAKE_ENV}' -Value x` },
  });
  assert.equal(result.status, 0, JSON.stringify(result));
  assert.equal(`${result.stdout || ''}`.trim(), '', JSON.stringify(result));
});
