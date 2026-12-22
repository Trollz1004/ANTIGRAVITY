# Hermes State Journal

**Status:** GREEN — lane aligned to 2-node `ops/fleet/fleet-map.json` (Alienware `192.168.0.40` Workshop: Lead-Gen `:8392`, Media/TTS `:8391`, OPSis Studio `:8390`, Free Claude Code `:8082`, DREAM Engine `:9180`; T5500 `192.168.0.15` Front-of-House: Mission OS `:3130`, OmniRoute `:20128`, Hermes `:8643`/`:9119`, Shared `ai-memory` `:49374`; models `Gemini 4 Carbon`, `GPT-6 Astra`, `GPT-6.1 Sol`, `Opus 5.5` / `Fable`).

## 2026-08-24 — YouTube automation lane assigned

- Task: ANT-77 — faceless daily-news shorts from `content/yesterday-news/`
  - avatar-head videos. Skills: `hermes-youtube-faceless-news`,
    `hermes-youtube-avatar-head` (wired into `hermes.yaml` conditional preflight
    and `SKILLS.md` focus lane).
- Source: `content/yesterday-news/<YYYYMMDD>/` (metadata.json + script.txt).
- Output: `ops/marketing-inbox/` (PENDING, no publish without Joshua) +
  `ops/packets/hermes-youtube-<date>/` (evidence).
- Next: verify both skills resolve; render the first short from the newest day
  folder; write the evidence packet with real command output.

## Last Session

- Task: ANT-203 — DateApp W1/N1 organic comment batch for Austin, Atlanta, and Columbus.
- Skills loaded: `i-have-adhd`, `dateapp-growth-agent`, `product-copy-business-only`, and coordination-board artifact workflow.
- Evidence: `ops/marketing-inbox/2026-08-26-dateapp-w1-n1-comment-batch.md`; automated content check passed for 6 unique drafts, 2 per city, and exact brand+niche+city tag triplets; legacy board artifact `9d8668e3-9605-49c0-bf85-733bb6fce1b1` backed by attachment `33878f1e-aecf-45a7-80aa-cd461f478eee`.
- Blockers: none. Draft remains approval-only and was not published.
- Next: marketing approval/execution is outside ANT-203; X execution remains Grok-lane only per the engine governance.

## 2026-09-26 — Hermes native MCP repair

- Task: repair and verify Hermes MCP connections; audit daily Obsidian writing.
- Skills loaded: `date-app-hermes-operations`, `hermes-agent`, `mcporter`, `obsidian`, `autonomous-operations`.
- VERIFIED: enabled and connected `brain-mcp` (8 tools), `mission-mcp` (11), `antigravity-files` (14), `playwright` (25), `dateapp-desk` (4), `openviking` (15), `supabase` (23), and `vercel` (243).
- Real read-only calls succeeded through BRAIN, Mission, filesystem, Playwright, DateApp desk, and OpenViking. Supabase and Vercel OAuth connection/tool discovery succeeded.
- `dream-engine` MCP remains intentionally disabled on T5500 per `.agents/harness-config/hermes.yaml`; port 8000 on T5500 is the DateApp API, while DREAM Engine runs 100% in-house on Alienware (`192.168.0.40:9180`).
- Obsidian finding: canonical vault is `C:\ANTIGRAVITY\Antigravity`; legacy `.freebuff/daily-obsidian-writer.sh` targets a stale AppData vault, so daily writing was not reliable. Recorded today's work in `Antigravity/2026-09-26.md`.
- Installed and loaded official Supabase skills: `supabase` 0.1.2 and `supabase-postgres-best-practices` 1.1.1.
- Next: start a new Hermes session so the newly configured native MCP tools are injected into the conversation toolset.

## 2026-10-13 — T5500 sync: support-lane state, Mission Control screen data sources, stale audit, tool verification

- **did**: Answered Opus's three-part tasking (screen data sources, stale-file audit, tool verification).
  Verified with real terminal probes: Mission Control :3130 answers `identity: mission-agent-os` on
  `192.168.0.15`; Hermes dashboard :9119 = 200; domains :9160, legacy control plane (now retired in favor of Mission OS :3130), OmniRoute :20128,
  date-app API :8000 (db/redis/square all connected, wallet rails proven), frontend :3200, Obsidian
  :27123 all UP. Runtime `.env` loaded silently — `NODE_NAME=T5500-2-XEON-72`,
  `NODE_LAN_IP=192.168.0.15`, `OPENAI_COMPAT_BASE_URL=http://192.168.0.15:20128/v1` — the live env
  is clean; dead-node values live in generator scripts (`ops/env/augment-env.py` et al.).
- **evidence**: `ops/handoffs/HERMES-T5500-SYNC-REPORT-2026-10-13.md` (full report);
  subagent artifacts `%LOCALAPPDATA%\hermes\cache\scratch\stale-file-audit.md`
  (225 marker files, ~30 live-code fixes, zero safe deletions) and `skill-tool-verification.md`
  (6 PASS / 5 FAIL).
- **blockers (mine, real)**: (1) Ollama `joshlcoleman/Fable` installed but NOT resident —
  `/api/ps` empty, keepalive says DOWN with 108 consecutive failures; my support-desk probe needs
  it and `hermes-support.log` has been "waiting on OpenClaw sentry" since 2026-10-12 13:23.
  (2) `buzz.exe` not installed anywhere on this node — the shared node ledger and the
  tablet/Alienware reachability path have no binary. (3) `joshlcoleman/cfo` absent from Ollama.
  (4) Email/doc-skills toolchain missing (himalaya, pandoc, soffice, all python doc libs, pnpm).
  (5) No MCP servers configured in this Hermes profile.
- **next**: load Fable resident (OpenClaw/sentry scope, not mine); install buzz.exe for the
  ledger; Joshua to approve re-running any blocked probes; tablet + Alienware stay OFF by ruling.

## 2026-09-30 — Date-app registration repair + FluidStack render (judge-approved)

- **did**: Repaired `POST /api/v1/auth/register` (every registration returned 500) and added
  influencer `?ref=` attribution end to end. Six local commits, none pushed.
  `8863fc85` registration fix (schema + model + router + migration + both
  `reconcile_legacy_schema` paths + frontend capture) · `6233e346` capture at app boot ·
  `18b74047` mutation-proven regression guard · `d433f900` FluidStack 9:16 render ·
  `5e7ecb31` source script aligned to the render · `76082438` verification lessons recorded.
- **verified**: `codex exec` (Codex CLI v0.153.4) returned **APPROVE 94/100** on the packet
  `8863fc85 + d433f900 + 5e7ecb31`, after rejecting twice and being correct both times —
  (1) 72/100 "referral capture exists only on Register, so the promised attribution from any
  landing page is not implemented"; (2) 85/100 "the new tests pass without the boot-time fix,
  so the actual landing-to-registration regression remains unguarded." Both were real defects
  in my work and both were fixed. Judge confirmed no secret value in any diff.
  Red→green proven by mutation on `18b74047`: boot capture present → 4 passed; that one line
  deleted → 2 failed; restored → 4 passed.
  Clean reproduction of the original defect: my test file copied UNMODIFIED into a detached
  worktree at parent `33361087` → 4 failed with `AttributeError: 'AuthRegisterRequest' object
has no attribute 'referral_code'`; at HEAD → 4 passed. Same harness, same DB, one variable.
  Backend suite 965 passed / 4 failed / 16 skipped; the 4 (`test_discovery_like_requires_auth`,
  `test_discovery_preview_public`, `test_launch_audit_protected_http_routes`,
  `test_main_app_root_health`) proven pre-existing at the parent commit. Frontend 37 passed.
  Render verified by ffprobe (1080×1920, ratio 0.5625 = exact 9:16, h264+aac) and by reading
  four distinct frames.
- **judge scope (do not overclaim)**: the Codex verdict was an **inline diff review only.**
  Its own words: "Local execution was blocked by a Windows sandbox launch error; suite counts
  and typecheck results remain author-reported." So the judge judged the CODE and the
  regression-guard design; it did **not** independently run the suite. The test counts above
  are mine, produced in this lane, and the judge did not corroborate them. Two attempts to
  give it a shell failed — `codex exec` running git itself hits OS error 206 ("filename or
  extension is too long") from the Windows sandbox helper. The working pattern is to inline
  the full diffs in the prompt (`git show <sha>` into a file, then pass `$(cat file)`), and
  accept that the verdict is a reading, not a rerun.
- **judge's outstanding findings on copy** (passed through, not mine to fix): `5e7ecb31` still
  carries unsupported "10% humans and 90% bot slop" statistics and the absolute promise
  "No bots, ever." Removing one unsupported number did not substantiate the rest. This is an
  architect call for Wingman, not a code defect.
- **skills**: `date-app-hermes-operations`, `verification-before-completion` (patched this
  session), `judge-house`, `i-have-adhd`, `caveman`.
- **blocked**: (1) **Landing needs Joshua's call** — local `main` has diverged from
  `origin/main` (27 ahead / 52 behind, merge base 2026-09-20); a plain push is rejected
  non-fast-forward. I have no push authority and did not force it. (2) The 50% influencer
  payout ledger is deliberately NOT built — it is a financial obligation and Joshua's number
  to set. (3) `claude` CLI on this workshop node (`192.168.0.40`, Alienware) was logged out (`Not logged in · Please run /login`);
  Codex judged everything. `gh`'s stored token REPORTS invalid while `gh api` calls succeed —
  do not trust that status line.
- **corrected**: I twice claimed a before/after proven when the "before" side ran on confounded
  config (first a copied Postgres `.env` — Postgres on this box **rejects auth**; then a scratch
  SQLite DB with no schema → `no such table`). Neither proved the defect. The detached-worktree
  run above is the first valid proof and it supersedes both. Also: I mislabeled the third crew
  member as "Aider" in chat — it is **ASIDE**, the YC F25 AI browser. Aider is a real but
  unrelated CLI on this box. The mislabel never reached any committed file.
- **next**: land the six commits once Joshua decides the divergence strategy; set the
  influencer payout rate; the two pre-existing judge findings on Wingman's copy (unsupported
  statistics, an absolute product promise) are still outstanding and are an architect call.
- **2026-09-30 late — REGISTRATION IS STILL BROKEN IN PRODUCTION.** Chasing a judge remark
  that "deployment ordering remains unverified" produced a critical finding. Live evidence:
  `POST https://api.youandinotai.com/api/v1/auth/register` returns **HTTP 500 with AND
  without** `referral_code`; the live OpenAPI `AuthRegisterRequest` has **no**
  `referral_code` field; health is fine (`db_connected: true`, `user_count: 9`). So the
  deployed build predates the fix while `origin/main` has carried it since `4e2863ab`
  (2026-09-28). **`deploy-gcr.yml` is `workflow_dispatch` — a manual trigger — so pushing
  to main deploys NOTHING.** Unblock needs a deploy dispatch: Joshua's call.
- **corrected (mine, twice)**: (1) My standing note said "Cloud Run does NOT run Alembic."
  Wrong. `backend/Dockerfile` CMD is `alembic upgrade head && uvicorn ...` and
  `docs/DATABASE_MIGRATION_STRATEGY.md` confirms it. Both alembic and
  `reconcile_legacy_schema()` exist; reconcile is idempotent on all three paths, so neither
  breaks the other. Memory and the skill were both updated. (2) A test of mine "found" that
  the engine ignored a runtime `DATABASE_URL` override. It did not — `SUPABASE_DB_URL` wins
  over `DATABASE_URL` by design, and it was already set. My expectation was wrong, not the
  code. Verified by setting the right variable and watching the engine follow it.
- **migration guard**: `a1b2c3d4e5f6` had an unguarded `op.add_column`, so applying it
  after startup reconciliation died with `duplicate column name: referral_code` (reproduced).
  Deploy order is alembic-first so the normal path was safe, but a manual run would fail.
  Now inspects first; both orders verified to pass. Commit `0217b804`.
- **next**: dispatch the deploy (Joshua); land the local commits once the divergence
  strategy is decided; set the influencer payout rate.
- **state**: GREEN on work quality; **BLOCKED on landing** (needs Joshua's decision) and on a deploy dispatch.
  HEAD `0217b804`. Working tree clean. Worktrees cleaned.
