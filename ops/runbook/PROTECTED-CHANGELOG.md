# Protected files changelog

Ruled 2026-09-17: only official Claude, reached through `drift` on the
T5500 node, edits the protected paths (`scripts/fables-house/**`,
`scripts/drift.cmd`, `ops/runbook/**`, `ops/skills/t5500-node/**`,
`docs/PAYMENTS-TRUTH.md`, `docs/NODE-STATE-*.md`, `.github/**`, and the
drop box `C:\Users\joshi\OneDrive\claude-to-claude\`). Not Hermes, not
OpenClaw, not OpenCode, not a subagent acting on its own — and Joshua
himself has never edited a Claude file or memory and does not intend to.
Every edit to one of these paths gets a line here: date, time, file, what
changed, and the commit that landed it. `.github/CODEOWNERS` and the
`.claude/hooks/guard-protected-paths.ps1` reminder enforce this
mechanically; this file is the human-readable record. Newest entries first.

2026-12-11 UTC | ops/runbook/T5500-NODE-RUNBOOK.md | §3 items 3 and 4: the autopull waits against one 420-second deadline shared by every stopped service (a keepalive pass that is also rebuilding the date app can take about 250 seconds); a change to site files under domains/onlinerecycle.net or domains/dream-online.net no longer stops the Domains Server, which reads them from disk per request; the autopull never restarts the keepalive task and records a keepalive.ps1 change as SKIPPED with a note. Claude Opus 5.5 session, landed through a pull request. | this PR
2026-12-10 19:35 UTC | .github/CODEOWNERS | Sabretooth scrub: added `ops/skills/t5500-node/**`, the skill folder that exists, and kept the retired `ops/skills/sabretooth-node/**` line beside it so the old path stays guarded. The first round swapped one for the other; the fix round put the old line back. | f7c53fba and the fix round, pull request 940
2026-12-10 19:35 UTC | .github/workflows/ci-validate.yml | Sabretooth scrub: the secret scan's last exclusion named briefings/SABRETOOTH-OPUS-DRIFT-CLEANUP-PROMPT.md, a file deleted from the repo in e72420d6. The first round renamed it to a T5500 file name that never existed; the fix round removed the dead exclusion. No other line touched, and the step still reports no secrets. | f7c53fba and the fix round, pull request 940
2026-12-10 19:35 UTC | scripts/drift.cmd | Sabretooth scrub: the comments name the T5500 stack; HEALTH and the help text point at ops/heartbeat/t5500-health.ps1, the probe's current name; the Claude preload is /t5500-node, the repo's skill folder. `drift wall`, `drift mc` and `drift avatar` open http://192.168.0.40:9150/, because ops/fleet/fleet-map.json lists port 9150 on the Alienware only (the first round pointed them at the T5500, where nothing listens on 9150). Tracked copy only: the live %USERPROFILE%\.local\bin\drift.cmd was not synced and still preloads /sabretooth-node, the name of the user-level skill folder on the T5500. | f7c53fba and the fix round, pull request 940
2026-12-10 19:35 UTC | scripts/fables-house/tasks/ANTIGRAVITY Fables House Boot-Start.xml, scripts/fables-house/tasks/ANTIGRAVITY-T5500-Health.xml | Sabretooth scrub: the Boot-Start description says the T5500 House stack; the health task's URI is \ANTIGRAVITY-T5500-Health and it runs ops/heartbeat/t5500-health.ps1 (the old sabretooth-health.ps1 path no longer exists). A task already registered on a node keeps its old name until it is registered again from this file. | f7c53fba, pull request 940

2026-10-23 21:07 UTC | docs/PAYMENTS-TRUTH.md, ops/skills/date-app-hermes-operations/SKILL.md | Joshua's Square exports reconciled: one earlier outside $1.00 charge (receipt T14t, 2026-02-17 UTC, second location, buyer Joshua does not know) was missing; row added, totals now 15 completed / gross $46.99 / fees $5.87, claims that Heather was the first outside payment removed. Anchor re-computed: previous be908741..., new 01ba5ffe... | d7af012 (pull request 295)
2026-10-23 UTC | docs/PAYMENTS-TRUTH.md, ops/skills/t5500-node/SKILL.md | Joshua's instruction: remove every "zero paid / all tests" claim. PAYMENTS-TRUTH body now records Heather's two $1.00 Bot-Shield charges of 2026-09-18 (receipts b3FM, v1nS) as a friendly first customer, totals 14 completed / $35.99 net, and the anchor hash is re-computed (old c73e0cba..., new be908741...). The t5500-node payments bullet carries the same correction. | this PR
2026-10-05 UTC | AGENTS.md, CLAUDE.md, ops/skills/t5500-node/SKILL.md, ops/runbook/T5500-NODE-RUNBOOK.md, ops/ceo-harness/NODES.md, .agents/memory/shared/decisions.md | node map: T5500 192.168.0.15 is production, Alienware .40 dev + Mission Control, T5500 retired; OPSIS and Gemini handoffs added | node-sync-1005
2026-09-29 05:50 UTC | ops/runbook/T5500-NODE-RUNBOOK.md | §14: the MCP transport stated plainly (plain HTTP on the private LAN by design, TLS path through the tunnel behind Cloudflare Access needs a service token, Joshua's click), the skill cap 240, the follow-up fixes after pull request 262 (attestation date from the file's own Filed line, non-JSON 2xx is DOWN, base-of-pull-request branches LIVE, redacted backup-health route, MCP string results masked, backup runner refuses a non-URL connection string). Cloud judge session, landed through a pull request. | this commit
2026-09-29 03:05 UTC | ops/runbook/T5500-NODE-RUNBOOK.md | §14: the one map skill, the Board Room think tank (House, not ballot), the universal MCP (nine tools), spec 011. Joshua's Board Room rulings of the same evening in CLAUDE.md. Cloud judge session, landed through a pull request. | this commit
2026-09-29 02:30 UTC | ops/runbook/T5500-NODE-RUNBOOK.md, ops/runbook/BACKUPS-AND-DATA-TOOLS-2026-09-29.md (new), ops/skills/date-app-hermes-operations/SKILL.md | §13 backups and data tools; the audit page; Hermes cron row for the nightly backup. Supabase hygiene migrations applied live and recorded under ops/supabase/. Cloud judge session, landed through a pull request. | this commit
2026-09-29 01:05 UTC | ops/runbook/T5500-NODE-RUNBOOK.md | §2: display name Driftus (JARVIS stays the code name), cloud address dashboard.aidoesitall.website as the eye in the sky, Emergent and Gemini bridge rows, judge lane merges its own green pull requests (Joshua's rulings of 2026-09-29). Cloud judge session, landed through a pull request. | this commit

2026-09-28 18:05 UTC | ops/runbook/T5500-NODE-RUNBOOK.md | review fixes on PR 257: §12 domains server listens on loopback and 192.168.0.15 (never every interface, comma-separated DOMAINS_SERVER_HOST override); §5 gains the operator-cockpit paragraph (served by JARVIS at /cockpit/, reads only /api/nodes) and says LAN targets are 192.168.0.x while public targets keep their https URLs. | this commit

2026-09-28 17:40 UTC | ops/runbook/T5500-NODE-RUNBOOK.md | §1 item 1 and §6: the date app is not for sale (Joshua's decision of 2026-09-28; taking the Afternic, Dan and Atom listings down is still his click); it is marketed by the Emergent lane, affiliate program first; sale bullets kept as history. | this commit

2026-09-28 17:40 UTC | ops/skills/t5500-node/SKILL.md (tracked copy) | date-app bullet: not for sale, marketed by the Emergent lane; listings come down on Joshua's click. | this commit

2026-09-28 16:20 UTC | .github/workflows/policy-guard.yml | new job `cockpit-local-only`: fails when the string "Autopilot Cockpit" appears under domains/ (the design handoff's rule that the operator cockpit never reaches a public deploy path; the cockpit lives at tools/cockpit). No other job touched. | this commit

2026-09-28 16:05 UTC | ops/runbook/T5500-NODE-RUNBOOK.md | Joshua's 2026-09-28 rulings: §1 node allocation (192.168.0.40 Alienware = dev node, 192.168.0.15 T5500 = finished-product node, every other box OFF by ruling); §5 screenshot health cron (Hermes runs mission-control/scripts/screenshot-health.mjs every 30 min, JARVIS /api/screenshot-health, "a 200 is not a working page"); §6 date-app marketing lane moved from Hermes to Emergent; §10 Alienware line corrected to Godot 4.7.2 with Unreal parked; §12 domains server reachable at 192.168.0.15:9160 per Joshua's "endpoints always 192, not localhost" rule. Route: the Claude judge lane in a cloud session on Joshua's direct instruction, landed through pull request 257 with his review — the rule names the lane (official Claude), and the pull request is the review this route gets instead of drift's local session. | this commit

2026-09-28 16:05 UTC | ops/skills/t5500-node/SKILL.md (tracked copy only; the user copy at C:\Users\joshi\.claude\skills\t5500-node\SKILL.md is NOT synced from the cloud — the next drift session on the node copies it byte-identical) | three new bullets after Hardware: node allocation ruling, screenshot health rule, marketing lane moved to Emergent with Genspark as a helper lane | this commit

2026-09-20 16:35 EDT | ops/skills/t5500-node/SKILL.md (both copies), drop box PROMPT-FOR-HERMES-MARKETING-2026-09-20.md | date-app bullet now carries the 2026-09-19 marketing unfreeze and Joshua's approval delegation to the Fable lane; new Hermes marketing brief written to the drop box; same wording fix in CLAUDE.md and the Hermes date-app skill | this commit

2026-09-19 21:56 EDT | scripts/drift.cmd | added ONE new subcommand "reddit-setup" (specs/010-social-publish-pipeline, unit 4), dispatching to `node mission-control/scripts/reddit-setup.mjs`; copied byte-identical to C:\Users\joshi\.local\bin\drift.cmd (diff-verified) — no other line in this file touched | db5865b9

2026-09-18 02:50 EDT | ops/skills/t5500-node/SKILL.md | Alienware SSH access (key-only, 192.168.0.40), its layout, and the empty-OmniRoute note | 0d19ac94
2026-09-18 06:35 UTC | ops/skills/t5500-node/SKILL.md | Fable's Sentry consolidation: removed the ":9140" restart-set row and rewrote the "One Mission Control" bullet to say the probe engine is folded into JARVIS (mission-control/lib/sentry.mjs, /api/sentry, /api/sentry/summary) — no separate wall service. Tracked copy of the launch skill; the user copy at C:\Users\joshi\.claude\skills\t5500-node\SKILL.md was synced byte-identical. | 21603fd3

2026-09-18 06:35 UTC | ops/runbook/T5500-NODE-RUNBOOK.md | Fable's Sentry consolidation: removed the ":9140" row from the §3 restart-set table (renumbered the rest, folded in the Domains :9160 row that was missing), rewrote §2's "God's Eye" mapping line, and updated `drift audit`/`drift wall` in §4 to describe JARVIS's own /api/sentry instead of a separate service. | 21603fd3

2026-09-18 06:35 UTC | scripts/drift.cmd | Fable's Sentry consolidation: `drift wall` now opens JARVIS (http://192.168.0.15:9150/, God's Eye) instead of the retired :9140 page; updated the usage/help comments and the stack-summary comment block to match. Tracked copy; C:\Users\joshi\.local\bin\drift.cmd was synced byte-identical. | 21603fd3

2026-09-18 06:35 UTC | scripts/fables-house/FABLES-HOUSE.ps1 | Fable's Sentry consolidation (Joshua's ruling): removed the "FABLE'S SENTRY :9140 (wall display)" stage entirely — the probe engine is folded into JARVIS itself (mission-control/lib/sentry.mjs, already carried by the existing JARVIS stage), so there is nothing left on :9140 for the House to bring up or heal. Left an explanatory comment in its place; updated one stale comment ("MC5 and Sentry stages" -> "MC5 stage") elsewhere in the file. No other lines touched. | 21603fd3

2026-09-18 04:42 UTC | scripts/fables-house/FABLES-HOUSE.ps1 | Cloudflared tunnel stage bugfix: heal now identifies the real t5500-main process by command line (Win32_Process filter), not by `Get-Process cloudflared` name-match alone — an unrelated OmniRoute quick-tunnel is also named cloudflared.exe and was making the House believe t5500-main was up when it was down. Public identity probe (youandinotai.com / assets/index-) stays the source of truth for UP; command-line match now also drives the stop-before-restart step so the quick-tunnel is never touched. Command lines are never logged, only PID + "t5500-main" | cc319de3
2026-09-18 04:40 UTC | ops/runbook/T5500-NODE-RUNBOOK.md | added "## 12. Domains" section — vhost static server on :9160, tunnel ingress + DNS for the three landing sites and dashboard.aidoesitall.website, Cloudflare Access sign-in, pending IONOS registrar click, new health probes | 4c92ef74

2026-09-18 04:35 UTC | scripts/fables-house/FABLES-HOUSE.ps1 | added ONE new optional stage "Domains static sites :9160" (probe /health for domains-server identity, heal starts ops/domains-server/server.mjs) — Domains phase Unit 2, no other lines in this file touched | 2f326da4

Entries below cover 2026-09-17, backfilled from `git log` for
`ops/runbook/T5500-NODE-RUNBOOK.md` and `ops/skills/t5500-node/SKILL.md`,
plus the House and drift.cmd commits Joshua named directly. Commit hashes
are the current `main` hashes — the repo's 2026-09-17 history purge rewrote
the hashes these changes originally landed under.

2026-09-17 23:30 EDT | ops/skills/t5500-node/SKILL.md | game vault path corrected to C:DREAMdream-onlineDREAM-ONLINE (id 2289237e7c63ff36) | e2dd35f8
2026-09-17 21:45 EDT | .github ruleset main-quality-gate (id 23633706) | created active, then set to disabled (evaluate mode is Enterprise-only) because GitHub Actions is billing-locked on the account and no quality-gate check can run; re-enable when Actions runs (gh api -X PUT repos/Trollz1004/ANTIGRAVITY/rulesets/23633706 -f enforcement=active) | see git log
2026-09-17 21:40 EDT | docs/NODE-STATE-2026-09-17.md | signed node state record created, SHA-256 anchored (9ae2de3c), verify-and-countersign convention below the anchor | 388a4ef5
2026-09-17 21:40 EDT | ops/skills/t5500-node/SKILL.md | protected-files ruling, signed-artifact verify/countersign rule, landing rule, one-repo statement, drop box, hardware, Obsidian second-brain commands | 388a4ef5
2026-09-17 20:55 EDT | scripts/fables-house/tab-dateapp.cmd, scripts/fables-house/tab-dateapp-api.ps1 | date-app launch scripts moved to domains/youandinotai.com | 16e5e60f
2026-09-17 20:40 EDT | scripts/fables-house/FABLES-HOUSE.ps1 | MC5 (:3100) and Stack Health (:8787) stages removed | 732f2b24
2026-09-17 20:37 EDT | ops/runbook/T5500-NODE-RUNBOOK.md, ops/skills/t5500-node/SKILL.md, scripts/fables-house/FABLES-HOUSE.ps1 | folded ops/dashboard-jarvis into mission-control/, updated references | c2fe2b7b
2026-09-17 19:58 EDT | ops/skills/t5500-node/SKILL.md | launch skill switched to obsidian-second-brain commands; Obsidian survey note | c6c52440
2026-09-17 19:35 EDT | ops/skills/t5500-node/SKILL.md | Phase E dispatch (archify panel, copy score, review workstation), absorb survey, launch skill update (boot task, paused crons, drop box, vault notes, traps) | ac8aee50
2026-09-17 19:35 EDT | ops/runbook/T5500-NODE-RUNBOOK.md | git panel hermes path fixed to use homedir, not a hardcoded username (Phase B) | de50136f
2026-09-17 19:30 EDT | scripts/fables-house/FABLES-HOUSE.ps1 | House stale-heal fix: JARVIS heal restarts a stale-but-correct process instead of looping | e4a3a801
2026-09-17 19:27 EDT | ops/runbook/T5500-NODE-RUNBOOK.md, scripts/fables-house/FABLES-HOUSE.ps1 | House boot task + health S4U: boot-start task (S4U, no stored password), health probe runs pre-login | e3272088
2026-09-17 18:07 EDT | ops/skills/t5500-node/SKILL.md | Spec Kit installed, constitution, first spec, Spec Kit panel noted (Phase A) | 3ff79900
2026-09-17 15:31 EDT | ops/runbook/T5500-NODE-RUNBOOK.md, scripts/fables-house/FABLES-HOUSE.ps1 | House tunnel stage: optional VS Code tunnel keeps JARVIS remote access up after reboot | 0bbf1e78
2026-09-17 15:09 EDT | ops/runbook/T5500-NODE-RUNBOOK.md | noted auto-heal model step is opt-in and off by default, matching the script | 67023b94
2026-09-17 15:08 EDT | ops/runbook/T5500-NODE-RUNBOOK.md | tunnel-safe client documented — all sources proxied through :9150, relative URLs, remote-access runbook section | 76a4fa17
2026-09-17 14:57 EDT | scripts/drift.cmd, scripts/fables-house/FABLES-HOUSE.ps1 | House JARVIS stage + MC5 optional, and drift.cmd skill prompt + jarvis/health subcommands: JARVIS is the one Mission Control on :9150 (AIRI retired, MC5 optional), drift loads the t5500-node skill, 30-min deterministic health probe with triggers | 09ca78e6
2026-09-17 14:44 EDT | ops/runbook/T5500-NODE-RUNBOOK.md, ops/skills/t5500-node/SKILL.md | runbook created — one Mission Control ruling (JARVIS :9150), dashboard inventory, t5500-node launch skill | 6d3db346
