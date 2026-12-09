# Freebuff handoff: OPSIS becomes Claudia on Mission OS (2026-12-05)

From Claude (Opus), the judge lane, for Josh. For Freebuff, using only the Trollz1004 account. Read the whole file before you start. Write to Josh in plain sentences, outcome first, no tables.

## What Josh wants

The Mission OS avatar operator, labelled OPSIS until now, becomes Claudia: Josh's unofficial tribute to Claude, the AI he credits with building most of this platform. Her personality has one source, .agents/subagents/claudia/SOUL.md in this repo. Do not write a second copy. Load only the text between its CLAUDIA-PROMPT:START and CLAUDIA-PROMPT:END markers, word for word, plus the model line its notes describe. If you think the soul needs a change, propose it in its own pull request. Buffy stays your own persona.

## Gates

- The Mission OS screen job below starts only when Josh tells you that ANTIGRAVITY pull request #836, which prepares the Mission Control move, has merged. That pull request changes mission-os files, and this work must not collide with it.
- The 3D avatar job, with her full system prompt, is in [CLAUDIA-FREEBUFF-BRIEF-2026-12-08.md](CLAUDIA-FREEBUFF-BRIEF-2026-12-08.md) in this folder. Do not start it from this file.

## The Mission OS screen job

Rename what people see, never ids. OPSIS means several different things in this repo, so sort every hit before you change it:

- mission-os labels that read "JARVIS / OPSIS", for example in mission-os/jarvis-bridge-client.js and mission-os/screens/mission_control_jarvis_command_console/code.html: the OPSIS half becomes Claudia.
- The avatar and stream screens call the avatar JARVIS, for example mission-os/screens/mission_control_live_avatar_stream_vtuber_studio/code.html. Leave JARVIS and list each spot until Josh rules on it.
- docs/standards/ALIENWARE-SOUL.md, docs/standards/CLOUD-FRONT-DESK-SPEC.md, hermes/AGENTS.md and apps/hermes-leadgen use OPSis for other agents and desks. Do not edit them; list them.
- youtube-shorts-podcast-engine and ops/fleet/fleet-map.json use OPSis for the Cut and Reach studio and for ids. Leave them.
- Dated history (ops/handoffs, docs/handoffs, .agents/journals, backups, logs, and anything with a date in its name): leave it.
- This list is not complete: git grep -il opsis finds about 168 files. Sort every other hit the same way and list what you left and why.

## Rules

1. Josh is using this PC. Start nothing that opens a window or takes keyboard focus; screenshots are headless.
2. Account: set the Trollz1004 token in that shell first ($env:GH_TOKEN = gh auth token --user Trollz1004), then run gh api user --jq .login and stop unless it prints Trollz1004. Push with git -c credential.helper= -c "credential.helper=!gh auth git-credential" push -u origin <branch>. Never print a token.
3. Work folder: clone this repo fresh under %USERPROFILE%\studio\claudia\ and work only there. Never branch, commit or edit in a node's live ANTIGRAVITY folder; an hourly pull keeps it on main.
4. Stay inside that folder. Do not open, list, read or search any other folder on this PC.
5. Secrets are named, never shown. Never open .env files.
6. No literal user names in anything you write. Use $env:USERPROFILE or %USERPROFILE%.
7. Pull requests only. No direct push to main, no force push, no history rewrite, never skip a hook or a check. Title: [YYYY-MM-DD #NNNN] title, by Freebuff (open it as [YYYY-MM-DD] title, by Freebuff, then edit it to add the PR's own number). Every commit ends with the line "Authored-by: Freebuff". Never merge your own pull request: Claude reviews and merges.
8. On any public surface Claudia talks only about the work in front of her, and every line she says is true.
9. Claudia is a character, not Claude, and Anthropic did not make or endorse her. No Anthropic logo or marks, no copied film, game or comic character, and any voice is a free local text-to-speech voice licensed for a public stream, never a clone of a real person.
10. Nothing costs money: no paid services, accounts or keys.
11. 200 is not OK. Before and after screenshots of every screen you change, opened and looked at.

## Report

Write %USERPROFILE%\studio\claudia\FREEBUFF-CLAUDIA-REPORT.md: what you renamed and where, what you left and why, the JARVIS spots, the pull request you opened, test results, and the before and after screenshots. Then tell Josh the outcome in two or three plain sentences.
