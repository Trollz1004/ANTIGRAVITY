---
name: hermes-youtube-faceless-news
description: Turn a day folder in content/yesterday-news/ into a faceless YouTube short (script -> visuals -> voiceover -> render pipeline). Use for Hermes YouTube automation of daily news recaps.
version: 1.0.0
author: Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [youtube, faceless, news, automation, shorts, video]
    related_skills: [hermes-youtube-avatar-head, agent-browser, i-have-adhd]
---

# Hermes — YouTube faceless daily-news automation

## Source of truth

`content/yesterday-news/<YYYYMMDD>/` in `C:\ANTIGRAVITY`:

- `metadata.json` — title, tags, date, sources[] (title/source/url)
- `script.txt` — narration script (already written; do NOT invent stories)

Latest day = the newest dated folder. If the newest folder's date == today,
use the folder dated yesterday; otherwise use the newest folder.

## Pipeline (one video per cycle)

1. **Read** `metadata.json` + `script.txt` from the target day folder.
2. **Clean the script**: strip HTML tags (`<p>`, `[&#8230;]`, links), keep only
   the narration. Cap at 8 stories / ~60s of audio. Preserve the intro line
   "Welcome to Yesterday's News Today for <date>."
3. **Write the cleaned script** to
   `ops/marketing-inbox/youtube-<date>-script.md` (marketing-inbox = approval
   queue; nothing publishes without Joshua approval).
4. **Render plan** (faceless): one generated stock-style image per story
   (the repo has no stock library — use a deterministic 16:9 placeholder
   background + large caption text; do NOT download arbitrary web images
   without license checks), 3-5s per story, 1080x1920 (shorts) or 1920x1080.
5. **Voiceover**: generate TTS per story line. If no TTS tool is configured,
   produce a `.srt`-style caption file instead and mark voiceover
   UNVERIFIED — never fake an audio file.
6. **Assemble**: ffmpeg image+audio -> mp4 (shorts: -s 1080x1920, h264, yuv420p).
7. **Evidence**: write `ops/packets/hermes-youtube-<date>/` with the cleaned
   script, render commands used (real output), asset manifest, and the mp4
   path + duration from `ffprobe`. Report VERIFIED / UNVERIFIED per line.
8. **Upload**: only after Joshua records approval. Upload via the approved
   YouTube channel path only; never a personal/third-party channel.

## Hard limits

- No invented stories: content comes ONLY from the day folder.
- Business-only copy (`product-copy-business-only`). Zero restricted beneficiary or off-brand vocabulary (consult `.githooks/pre-commit-canonical`).
- Nothing publishes without Joshua's recorded approval (marketing-inbox).
- Report every claim with an evidence handle (file path, command output).
- Never touch .env or credentials; never push/merge (judge lane only).

## Output

The packet in step 7 + one JSON drop to `ops/marketing-inbox/` listing:
date, title, story count, script path, asset manifest, video path, duration,
and publish status (PENDING unless Joshua approves).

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
