# guard-protected-paths.ps1 - PreToolUse guard for Edit/Write/MultiEdit and
# for Codex apply_patch.
#
# Blocks any agent (including me) from writing to files that, when corrupted,
# take the whole platform down. Every rule here exists because the failure
# actually happened on 2026-07-31:
#
#   - a dashboard wrote its own secret redaction back over a live API key,
#     so authentication failed silently while the config looked correct
#   - an agent reported a "full clone" of a profile whose memory database was
#     never copied, then asked to rm -rf the only copy
#   - work was written against C:\antigravity, a stale path that still exists
#     on disk, so files landed on the wrong drive and looked like they vanished
#
# Reads the tool-call JSON on stdin. A block is reported two ways, because the
# two hook runners differ: JSON on stdout with
# hookSpecificOutput.permissionDecision set to "deny" (what Codex reads), and
# exit code 2 with the reason on stderr (what Claude Code reads, and the
# fallback if the JSON is missed). Exit 0 = allow.
#
# A thrown error must never let a write through silently, and Codex fails open
# on a hook error, so every failure path ends in an explicit deny.

$ErrorActionPreference = 'Stop'

function Deny($why, $instead) {
  # Must write straight to stderr. Write-Error under ErrorActionPreference=
  # 'Stop' throws first and the process exits 1, which Claude Code treats as
  # "hook errored" and ALLOWS the write through.
  [Console]::Error.WriteLine("BLOCKED: $why")
  [Console]::Error.WriteLine($instead)
  [Console]::Error.Flush()
  $decision = @{
    hookSpecificOutput = @{
      permissionDecision = 'deny'
      permissionDecisionReason = "BLOCKED: $why"
    }
  } | ConvertTo-Json -Compress
  [Console]::Out.WriteLine($decision)
  [Console]::Out.Flush()
  exit 2
}

try { $payload = [Console]::In.ReadToEnd() | ConvertFrom-Json } catch {
  Deny 'the hook could not read its input, so the write is blocked rather than allowed through.' `
    'Re-run the edit; if this keeps happening the guard script itself is broken.'
}

# Claude sends the target as tool_input.file_path. Codex apply_patch sends the
# whole patch as tool_input.command and names each file on an "*** Add File:"
# or "*** Update File:" line. A Bash payload also uses tool_input.command, but
# as a shell command, so it is only read when the tool is apply_patch.
$toolName = "$($payload.tool_name)"
$candidates = @()
if ($payload.tool_input.file_path) { $candidates += "$($payload.tool_input.file_path)" }
if ($toolName -eq 'apply_patch' -and $payload.tool_input.command) {
  foreach ($line in "$($payload.tool_input.command)" -split "`n") {
    if ($line -match '^\*\*\* (Add|Update) File: (.+)$') { $candidates += $Matches[2].Trim() }
  }
}
if ($candidates.Count -eq 0) { exit 0 }

foreach ($path in $candidates) {
  $p = $path.ToLower() -replace '/', '\'

  # -- secrets: env files and vaults ------------------------------------------
  if ($p -match '\\\.env(\.|$)' -or $p -match '\\\.env$' -or $p -match 'personal vault') {
    Deny "$path holds live credentials." @"
Secrets are edited by Josh only. If a key needs changing, tell him which key
and why - do not write the file. Note: a value like sk-2d6...2541 is a UI
redaction, not a key; writing it back breaks authentication silently.
"@
  }

  # -- agent configs: one bad write takes down a lane -------------------------
  if ($p -match 'hermes\\config\.yaml' -or $p -match 'hermes\\profiles\\.*\\config\.yaml' -or
      $p -match '\.openclaw\\openclaw\.json' -or $p -match '\.omniroute\\\.env') {
    Deny "$path is a live agent config." @"
Back it up first, change one key at a time, then re-validate with:
  powershell -File .claude\hooks\verify-stack-integrity.ps1
If this edit is intended, run it as an explicit Bash command so it is visible
in the transcript rather than an invisible file write.
"@
  }

  # -- stale repo root --------------------------------------------------------
  # Match ANY drive but C:. Drive letters move when disks are added or swapped -
  # the old F:\ANTIGRAVITY became D:\ANTIGRAVITY on 2026-08-25 and a letter-
  # specific guard would have silently stopped guarding anything.
  if ($p -match '^(?!c:)[a-z]:\\antigravity\\') {
    $clone = ($p -split '\\')[0].ToUpper() + '\ANTIGRAVITY'
    Deny "$clone is an ARCHIVE clone (old disk), not the live repo." @"
The live root is C:\ANTIGRAVITY (canonical-path directive 2026-08-16, same on
every node). Anything written to $clone changes the archive, not the running
stack or git.
"@
  }

  # -- databases: never hand-edit, never overwrite ----------------------------
  if ($p -match '\.db$' -or $p -match '\.sqlite3?$' -or $p -match 'memory_store' -or $p -match 'state\.db') {
    Deny "$path is a live database." @"
Do not write databases as files - a plain copy misses the write-ahead log and
Windows refuses to rename an open handle. Use SQLite's backup API instead:
  src = sqlite3.connect(f'file:{path}?mode=ro', uri=True)
  src.backup(sqlite3.connect(dest))
"@
  }

  # -- protected files (ruled 2026-09-17): never blocked, always reminded -----
  # Only official Claude, reached through drift on the node, is meant to edit
  # these - the House, drift.cmd, the runbook, the launch skill, the two
  # signed state docs, .github/**, and the drop box. This session IS that
  # editor, so the guard must not block; it only prints a reminder to log the
  # edit. Mirrors .github/CODEOWNERS.
  $protectedPatterns = @(
    '\\scripts\\fables-house\\',
    '\\scripts\\drift\.cmd$',
    '\\ops\\runbook\\',
    '\\ops\\skills\\(t5500|[s]abretooth)-node\\',
    '\\docs\\payments-truth\.md$',
    '\\docs\\node-state-.*\.md$',
    '\\\.github\\',
    '^c:\sers\\[^\\]+\\onedrive\\claude-to-claude\\'
  )
  foreach ($pat in $protectedPatterns) {
    if ($p -match $pat) {
      [Console]::Error.WriteLine("protected path -- add a timestamped line to ops/runbook/PROTECTED-CHANGELOG.md")
      [Console]::Error.Flush()
      break
    }
  }
}

exit 0
