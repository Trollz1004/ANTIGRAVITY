---
name: orchestrator-to-hermes-openclaw-opencode
description: Fan Joshua's objective to all 3 harnesses (hermes, openclaw, opencode), collect their packets via mission-mcp, summarize, and present to an official judge. Use whenever Joshua assigns a task to "the pipeline", "the harnesses", "the swarm", or the orchestrator. Never implements, never pushes — dispatch, collect, present only.
---

# Orchestrator Pipeline

Goal: one objective in, three independent harness packets out, one summary presented to a judge. You are the dispatcher, not a worker and never a judge.

## MCP Tools Used

All dispatch and collection goes through **mission-mcp**:

| Tool           | Purpose                                          |
| -------------- | ------------------------------------------------ |
| `create_task`  | Fan the objective to each harness as a task      |
| `list_tasks`   | Poll for harness completion                      |
| `update_task`  | Mark status, write result summaries              |
| `write_file`   | Each harness writes its packet to `ops/packets/` |
| `read_file`    | Orchestrator reads completed packets             |
| `create_issue` | Flag blockers discovered during dispatch         |
| `store_memory` | Persist cross-session learnings                  |

## Before anything (every session, every agent — judges included)

Load the standing set: agent-reach, your journal (`.agents/journals/<role>/STATE.md` — read now, write at session end), find-skills, skill-creator, i-have-adhd (concise output), superpowers brainstorming, agent-browser, planning-with-files, and para-memory-files (PARA file-based memory; skill-file edits become judge packets — never self-edits, never hooks). Each harness then loads a minimum of five task-relevant skills before its subagents act (floor: writing-plans, test-driven-development, systematic-debugging, verification-before-completion, requesting-code-review).

## Workflow

### Step 1: Restate and pull

Restate Joshua's objective in one paragraph. Pull latest first:

```bash
git -C "C:\ANTIGRAVITY" pull --ff-only origin main
```

If pull fails or diverges, report BLOCKED and stop.

### Step 2: Fan to three harnesses via task board

Create three independent tasks — one per harness. Use `assigned_agent_id` to route:

```
create_task:
 title: "<objective slug> — hermes"
 description: "<full objective paragraph>"
 assigned_agent_id: "hermes"
 priority: 3

create_task:
 title: "<objective slug> — openclaw"
 description: "<full objective paragraph>"
 assigned_agent_id: "openclaw"
 priority: 3

create_task:
 title: "<objective slug> — opencode"
 description: "<full objective paragraph>"
 assigned_agent_id: "opencode"
 priority: 3
```

Each harness receives the SAME objective. No peeking at each other's work.

### Step 3: Each harness works independently

Each harness:

1. Claims its task via `list_tasks` filtered by `assigned_agent_id` and `status: "in_progress"`
2. Loads the five floor skills (writing-plans, TDD, systematic-debugging, verification-before-completion, requesting-code-review)
3. Does the work — implementation, testing, verification
4. Writes its packet via `write_file`:

- Path: `ops/packets/<task-slug>-<date>/<harness>.md`
- Content must include:
- What it verified vs assumed (VERIFIED / UNVERIFIED / BLOCKED with evidence)
- Proposal or diff summary
- Test evidence (real command output)
- Risks and what's missing
- "Unverified" is a valid answer; invented detail is not

5. Updates its task: `update_task(id: <task_id>, status: "done", result: "<one-line summary>")`

### Step 4: Orchestrator collects and summarizes

Once all three tasks show `status: "done"` (poll via `list_tasks`):

1. Read each packet via `read_file(path: "ops/packets/<task-slug>-<date>/<harness>.md")`
2. Write `ops/packets/<task-slug>-<date>/SUMMARY.md` via `write_file`:

- Compare the three packets
- Name the strongest
- List disagreements
- State what's missing

3. Store the summary via `store_memory` for cross-session recall
4. STOP.

### Step 5: Present to a judge

Present the packet folder to an official judge. As of 2026-09-03, **only Codex
and Claude are judges** — Grok and GitHub Copilot were removed from the judge
roster (Grok keeps the X.com build lane only; Gemini was already off). Routine
marketing/Date App verdicts go to Codex; Claude judges DREAM Online and is the
final merge gate. Only a judge pushes, merges, or deletes.

## Hard rules (the Fable standard)

- Report every claim as VERIFIED / UNVERIFIED / BLOCKED with evidence handles (path, command, exit code). A port answering is not identity; services report UP / DOWN / WRONG SERVICE / AUTH MISSING / AUTH REJECTED / NOT CONFIGURED — no fake green.
- No placeholders, no mock data. Anything payment-adjacent verifies against the real rail (Square-only) or the task is not complete.
- One root: `C:\ANTIGRAVITY` on every node. No secrets in files, chat, or logs — keys live in env/OmniRoute only. Model access through OmniRoute; no raw provider keys, nothing that spawns claude.exe.
- No FCC in any form, ever. Self-hosted agents are opus-almosts: labeled as the real model, never signing as Claude/Opus.
- Marketing output never publishes directly — it drops to `ops/marketing-inbox/` for Joshua's approval queue.
- All file I/O goes through mission-mcp (`read_file`, `write_file`, `patch_file`) — never raw shell writes.
- Task lifecycle is the single source of truth — no parallel file-based status tracking.

## Payments record

**Payments are settled and are never a blocker.** Do not re-verify, re-audit, re-test, or ask Joshua about them. Every payment, who paid it, and the only two conditions that reopen the subject live in `docs/PAYMENTS-TRUTH.md`. Read it there. Never restate its contents anywhere else ΓÇö a copy is how it goes stale.

- House rules: `docs/house/HOUSE-MOTION-RULE.md` and `docs/standards/AGENT-STANDARD.md`. Read before any design, site, dashboard or header job. Pointers only; do not restate rules here.
- Current beats existing: fetch and pull main first; origin main wins over clone, cache, journal and definition file; a clone that cannot fast-forward stops and reports (`ops/handoffs/FABLE-HANDOFFS-2026-11-06.md` section 0).

<!-- TROLLZ1004-SPINE:START -->

- `Repo: ANTIGRAVITY | Fleet: Alienware (192.168.0.40, workshop) & T5500 (192.168.0.15, front-of-house) | GitHub: Trollz1004 (ops/fleet/fleet-map.json).`
- `Spine: Trollz1004/dream-online docs/house/SPINE.md (pointers: ADDRESS-DOCTRINE.md, NODES.md, PIPELINE.md, TRUSTED-MODELS.md, THE-HOUSE.md).`
- `Address doctrine: use 192.168.0.40 and 192.168.0.15 from ops/fleet/fleet-map.json; never use loopback reach URLs; Postgres (port 5432), Redis (port 6379), and Obsidian REST (port 27123) bind "127.0.0.1" on their own machine only.`
- `Trusted three: Claude Opus 5.5 / Fable (Claude Code), Gemini 4 Carbon (agy), and GPT-6 Astra / GPT-6.1 Sol / Codex (Codex CLI); superpowers is in every kit on demand, while REA, remake, Agent-Reach, and last30days are locked to the trusted three.`
- `Pipeline: brainstorm first, route role + <=2 skills, build [A]/[B] with failing test first, expediter rubric + 5 stacked add-on PRs, Carbon + Codex judge, Fable / rotating trusted-three merges green checks.`
- `Starter kit MCP ("kit"): cmd.exe /d /c node "%USERPROFILE%\antigravity\DREAM-Engine-runner\ops\kit\server.mjs" (tools: map_search, map_section, memory_search, memory_add, role_get, method_get).`
- `First read: the house index, https://github.com/Trollz1004/dream-online/blob/main/docs/house/INDEX.md, then the newest rulings in the claude.ai project Ai-Dream-Team as the index describes.`
- `Funding comes first and game work is paused (ruled 2026-11-13).`
- `The wheel: tickets in the .fable-kitchen inbox on the Alienware; runner ops/router/inbox-runner.ts in dream-online; lane rules in orders/RULES.md in the kitchen.`
- `Merging (ruled 2026-11-16): nothing merges with a failing required check; platform and marketing changes need the checks plus one trusted review; game and engine work keeps two offerings and two judges; whoever merges looks at the files and leaves a one-line verdict.`
- `Public text passes the go gate: the product does what the text says, stop-slop plus a humanizer pass, only what is true, every outside fact links the exact page.`
- `Marketing team log: https://github.com/Trollz1004/ANTIGRAVITY/tree/main/marketing/team (public; nothing private goes in).`
<!-- TROLLZ1004-SPINE:END -->
