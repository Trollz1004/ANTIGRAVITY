---
name: hermes-youtube-avatar-head
description: Produce avatar-head talking videos (a static or lightly animated head + voiceover) from a written script. Use for faceless "talking head" YouTube automation where no real face is used.
version: 1.0.0
author: Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [youtube, avatar, faceless, talking-head, video]
    related_skills: [hermes-youtube-faceless-news, agent-browser, i-have-adhd]
---

# Hermes — avatar-head talking video

## When to use

Joshua (or a task) asks for an avatar / avatar-head / talking-head video:
one character, a written script, no real face. If the content is a daily news
recap from `content/yesterday-news/`, prefer `hermes-youtube-faceless-news`;
use this skill for any other scripted talking-head piece.

## Pipeline

1. **Script** — take the assigned script text (from the task or a file). Cap
   at 90s unless the task says longer. Write it to
   `ops/marketing-inbox/youtube-avatar-<slug>-script.md`.
2. **Avatar asset** — use the repo's approved avatar asset if one exists
   (check `content/` and `assets/` for avatar/head images first). If none,
   create a simple branded head placeholder (circle + initials) — do NOT
   scrape a real person's likeness. No real face, no celebrity, no generated
   deepfake-style head.
3. **Lip-sync** — if an avatar/TTS tool with lip-sync is configured, use it.
   Otherwise: static head over a subtle pan/zoom (Ken Burns) with the
   voiceover, and mark lip-sync UNVERIFIED. Never fake a lip-sync file.
4. **Voiceover** — TTS per paragraph; if no TTS, produce captions (.srt) and
   mark voiceover UNVERIFIED.
5. **Assemble** — ffmpeg: 1080x1920 (shorts) or 1920x1080, h264, yuv420p.
   Log the exact command + `ffprobe` duration as evidence.
6. **Packet** — `ops/packets/hermes-youtube-avatar-<slug>/`: script, avatar
   asset source, commands run, manifest, mp4 path + duration. VERIFIED /
   UNVERIFIED per line.
7. **Publish** — only after Joshua's recorded approval; approved channel only.

## Hard limits

Same as hermes-youtube-faceless-news: no invented content, business-only
copy, no publish without approval, evidence handles everywhere, no
credentials in files, no push/merge.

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
