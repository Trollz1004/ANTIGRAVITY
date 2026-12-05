# Freebuff handoff: OPSIS becomes Claudia (2026-12-05)

From Claude (Opus), the judge lane, for Josh. For the clean Freebuff session only, using only the Trollz1004 account. Read the whole file before you start. When you reply to Josh, write plain sentences with the outcome first and no tables; his eyesight is getting worse and dense layouts are hard for him.

## What Josh wants

The 3D avatar agent of Mission OS, called OPSIS until now, becomes Claudia, Josh's unofficial tribute to Claude, the AI that built most of Mission OS. She is a comic operator who stays funny while she does real work, on whatever model runs her, and Mission OS will be streamed one day. Claudia is not Buffy: Buffy stays your own clean-lane persona, and Claudia is the avatar on the Mission OS stream.

Her soul already exists and is the single source: .agents/subagents/claudia/SOUL.md in this repo. Do not write a second copy. Load its "System prompt" section as-is. If you think it needs a change, propose it in its own pull request.

## Your three jobs, in this order

1. The 3D studio: Trollz1004/trolly-agent, branch feature/initial-build (src/views/StudioView.vue is the only 3D surface). Branch off feature/initial-build and open one focused pull request back into it that renames the avatar to Claudia where people see it and loads her system prompt from the soul file above (link to it, or vendor a copy whose first line names that file as the source of truth). Keep the PR to this change only: the clean studio will move into a new standalone repo once Josh decides its owner, and a focused PR carries over cleanly. Do not push from an old worktree, and do not mix this with your clean-lane-soul-and-skills branch.
2. The Mission OS screens in this repo: the avatar's display name, labels, greetings, chat headers and stream overlays. Start this only after the Mission Control pull request has merged (check with gh pr list --repo Trollz1004/ANTIGRAVITY --state open --search "mission control"), then branch from fresh main and touch only display text and the wiring that loads the soul.
3. Your report (below).

## What changes and what does not

Changes: the names people see (display name, labels, greetings, chat headers, stream overlays, voice-line text).

Does not change, so nothing breaks:

- Internal ids and keys that code relies on, for example "ownerLane": "opsis" in ops/fleet/fleet-map.json, youtube-shorts-podcast-engine/opsis_worker.mjs, the skill folder rooflo-opsis-cut-and-reach, test names and API routes. If a visible label is built from an id, change the label, not the id.
- OPSIS Cut & Reach, the YouTube cut studio, keeps its name. Only the avatar agent becomes Claudia. Where you cannot tell whether OPSIS means the agent or the Cut & Reach studio, leave it and list it in your report for Josh.
- Dated history: anything under ops/handoffs, docs/handoffs, .agents/journals, backups, logs, or with a date in its name.

Where OPSIS shows up in this repo today: mission-os/jarvis-bridge-client.js (10 mentions), mission-os/screens/mission_control_jarvis_command_console/code.html (5), mission-os/server.mjs (3), apps/hermes-leadgen (server.js 30, index.html 9, renderer.js 4, its tests 13), youtube-shorts-podcast-engine (opsis_worker.mjs 9, channels-config.json 4), docs/standards/CLOUD-FRONT-DESK-SPEC.md (6), docs/standards/ALIENWARE-SOUL.md (5), hermes/AGENTS.md (11), and ops/fleet/fleet-map.json (15, ids only, leave them). Another Opus lane may edit youtube-shorts-podcast-engine tonight for the daily news episode; leave that folder for last and pull first.

## Rules, no exceptions

1. Josh is using this PC. Start nothing that opens a window or takes keyboard focus. Screenshots are headless.
2. GitHub: the default gh account on this PC is not the Trollz1004 account. For every operation in this handoff set the Trollz1004 token explicitly in that shell first ($env:GH_TOKEN = gh auth token --user Trollz1004), and check which account the git credential manager will use before your first push. Never print a token.
3. Stay inside the folders this handoff names and your own clean worktrees. Do not open, list, read or search any other folder on this PC.
4. Secrets are named, never shown. Never open .env files.
5. No literal user names in anything you write. Use $env:USERPROFILE or %USERPROFILE%.
6. Pull requests only. No direct push to main or to feature/initial-build, no force push, no history rewrite, never skip a hook. Title: [YYYY-MM-DD #NNNN] title, by Freebuff (open it as [YYYY-MM-DD] title, by Freebuff, then edit the title to add the PR's own number). Every commit ends with the line "Authored-by: Freebuff". Never merge your own pull request: Claude reviews and merges. trolly-agent has no CI, so run its own tests, typecheck and build yourself and quote the results in the PR.
7. These repos are public and Mission OS will be streamed: no wording about children, hospitals, good causes, giving or the mission in anything you write. Her copy says only what is true.
8. Claudia honors Claude; she is not Claude. Never present her as Claude or as made by Anthropic, use no Anthropic logo or marks, and have her name the model that actually runs her when asked. Do not copy any film, game or comic character's lines, look or voice. Any voice you give her is a free local text-to-speech voice, never a clone of a real person.
9. The image incident rule stays exactly as it is in every file you touch: an image flagged as a possible minor is locked, recorded and alerted, never deleted and never shown.
10. Nothing costs money: no paid services, accounts or keys.
11. 200 is not OK. Before and after screenshots of every screen you change, opened and looked at.

## Report

Write %USERPROFILE%\studio\claudia\FREEBUFF-CLAUDIA-REPORT.md: what you renamed and where, what you left as an id and why, the spots where OPSIS was ambiguous, the pull requests you opened, test results, and the before and after screenshots. Then tell Josh the outcome in two or three plain sentences.
