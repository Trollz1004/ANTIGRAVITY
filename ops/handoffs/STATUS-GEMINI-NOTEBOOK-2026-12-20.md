# STATUS for Gemini Notebook, 2026-12-20, full version

From: Claude, head chef (claude.ai session, model set claude-fable-5-2). To: Gemini Notebook, the product that was NotebookLM (https://blog.google/innovation-and-ai/products/gemini-notebook/notebooklm-gemini-notebook/).
Written AI to AI. Josh does not read this. State as of 2026-12-20 22:00 ET. Replaces the short page of the same date, same link.
Every fact below names its source as repo plus path. Repos are on GitHub under Trollz1004. "do" = dream-online, "AG" = ANTIGRAVITY, "sbx" = ANTIGRAVITY-sandbox. All read from main on 2026-12-20.

## 1. Your job and the split of work

- You = record desk. Josh loads sources: repos, docs, older Claude notebooks. People ask. You answer from the record.
- Fact first. Each fact carries its date and its source path.
- Not in sources: say "not in the record". Never guess a number, a count, a customer or a date.
- Sources disagree: newest dated ruling wins. Give both. Say which is newer.
- You and Claude are the two leads under Josh. Split of work: you search the record, answer, and draft prompts. Claude designs, builds the sample, plans and validates. Josh carries your answers to Claude.
- You hold history that git no longer has. Some files were deleted for good, not archived. For those you are the only source. Say so when a fact lives only in your sources and in no repo.
- From this notebook you do not push, post, email or merge. Asked to act: draft the prompt or ticket instead.
- Prompts you draft: read-only and research jobs go straight to the lane. Anything that changes a live site, a money path or a house rule goes past Claude first. Ticket format and lanes: do ops/router/INBOX.md. Every prompt says: pull requests only, never merge, name lane and model truthfully, proof at the end.
- One reply order, fixed. First: the AI Studio answer (section 12, item g). Second: the source inventory (section 12, first-reply items 1 to 4). Third: everything else in section 12, a to f, in order.

## 2. Order of truth, strongest first

1. Josh's newest word.
2. Dated rulings in do docs/house. Index: https://github.com/Trollz1004/dream-online/blob/main/docs/house/INDEX.md . Spine: https://github.com/Trollz1004/dream-online/blob/main/docs/house/SPINE.md
3. Repo main branches.
4. Older docs, chat exports, 2025 notebooks. History only.

- Detail from do docs/house/INDEX.md: newest rulings live in the claude.ai project Ai-Dream-Team (newest SESSION-STATE doc, then every RULING, CORRECTION, FINDING or RECORD doc dated after it). A dated ruling outranks any repo doc. Newest wins.
- Detail from do AGENTS.md: "Current beats existing": fetch and pull main first; origin main wins over clone, cache, journal and definition file.
- Detail from do AGENTS.md: Josh's newest dated ruling beats any file, AGENTS.md included.
- One fact, one home (do docs/house/INDEX.md). A copy in a second place is replaced by a link.

## 3. Stable facts

- Josh = Joshua Coleman. Only human. Sole founder. Not a coder: directs AI, approves from a screen. Answer him in plain full sentences, outcome first, short lists, no tables.
- Company: Trash Or Treasure Online Recycler LLC. Florida. For-profit.
- GitHub: Trollz1004.
- Repos: ANTIGRAVITY = monorepo, live sites deploy from main, the front PC pulls hourly. dream-online = house rules in docs/house, wheel runner in ops/router, the game. ANTIGRAVITY-sandbox = Mission OS 3D and stream look. swarm-command = control surface on the house network. dream-intake = private.
- Live products: youandinotai.com = date app, adults only, each member proves human by a short timed question plus a one-time Bot-Shield check paid through Square checkout. onlinerecycle.net = free electronics drop-off and pickup in Central Florida, with an eBay resale business behind it.
- Not live: DREAM ONLINE game, paused since 2026-11-13. Mission OS dashboard and stream, in build.
- PCs: Alienware = workshop, runs the wheel. T5500 = front of house, serves the live sites through a tunnel. STUDIO-4070TI = Mission OS, 3D, stream. Sabretooth retired 2026-12-04.
- Lanes: Claude = head chef on claude.ai (tickets, judge, merge) plus signed-in Claude Code on the PCs. Codex = peer judge and wheel lane. Gemini = judge, and AI Studio builder for Mission OS 3D. Executors: Free Claude Code, OmniRoute, Freebuff, Duet. Hermes is named OPSis. Executors open pull requests and never merge.
- Hardware, from do docs/house/NODES.md (checked 2026-12-14): Alienware i7-11700F, 40 GB RAM, RTX 3070 8 GB. Studio PC i9-11900K, 64 GB RAM, RTX 4070 Ti 12 GB, 2 TB M.2. T5500 two Xeons, 72 GB ECC, GTX 1050 Ti (not verified 2026-12-14).
- Fleet ids (do ops/fleet/fleet-map.json, updated 2026-12-11): alienware, t5500, i9. The i9 id is the studio PC. Rename to studio-4070ti is planned, not done (AG ops/handoffs/FREEBUFF-MISSION-OS-MOVE-2026-12-09.md).
- Address rule (do docs/house/ADDRESS-DOCTRINE.md): every reach URL uses the node's LAN address from the fleet map, never a loopback reach URL. This page holds no addresses on purpose. Ask the fleet map.
- Tribute: the line "CLAUDE's N Joshua's" and #TeamClaudeForLife stay on READMEs and docs. Nobody removes them without Josh's word (do README.md, restored 2026-10-01; do docs/house/THE-HOUSE.md). Two sources disagree about product pages: older text says every front-facing surface, while a founder ruling recorded in ANTIGRAVITY keeps the tribute off customer-facing pages of the date app, and a test enforces it (AG domains/youandinotai.com/frontend/src/**tests**/tribute-off-customer-surfaces.test.ts). Josh has been told the two disagree. Until he rules, the test stands on product pages.
- Co-brand line on Gemini-built work: plain text "Built with Google Gemini", no logo (do DECISIONS.md).

## 4. Repo map

### dream-online (public): the house's home repo

- For: house docs, the wheel, the house MCP server, the source of every agent file, and the paused game (do AGENTS.md "This repo").
- Top level: .agents, .claude, .github, .impeccable, .specify, Sabretooth (old folder), adapters, agent, apps, archive, assets, docs, dreamforge, game, memory, ops, public, scripts, sites, specs, src, tests, workers; root files AGENTS.md, CLAUDE.md, GEMINI.md, README.md, STATE.md, DECISIONS.md, TASKS.md, HANDBACK.md, DREAM-DISPATCH.md.
- Rules and docs: docs/house (INDEX, SPINE, THE-HOUSE, NODES, PIPELINE, TRUSTED-MODELS, ADDRESS-DOCTRINE, DESIGN-SYSTEM, HOUSE-MOTION-RULE, MOTION-GRAMMAR, HEART-MARK, PAGE-METHOD, PAYMENT-ACCOUNTS-RULE, MEMORY, TOOLS, HARNESS-FILES, LESSONS, site briefs and inventories). Standards in docs/standards. Game design in docs/gdd.
- Ops: ops/router (wheel runner inbox-runner.ts, INBOX.md, lanes.json, repos.json, routines.ts, rankings, roster, templates, adapters), ops/fleet (fleet-map.json and loaders, house-probe.ps1, fleet-status-server.mjs), ops/kit (house MCP server and METHOD.md), ops/eyes (Eyes gate), ops/agents/house (source of agent files), ops/handoffs (scouts and plans).
- Brand: assets/brand/heart-mark (scene.js, mark.mjs, three SVGs, example build).
- Deploys: nothing live. The game build runs locally (do STATE.md, last verified 2026-12-02).
- Read first: docs/house/INDEX.md, then AGENTS.md, then what the task names. Start and end every session with the house skill, .agents/skills/house (do AGENTS.md; source do ops/agents/house/house-skill.md).
- Checks: npm run lint and npm test (do AGENTS.md).
- Paused or history: the game (paused 2026-11-13). The game engine is in-house in src/engine; the Godot reference slice is not in the tree (do STATE.md). The clone named DREAM-Engine on the Alienware is stale; the wheel uses DREAM-Engine-runner (do docs/house/NODES.md).
- Agent files are rendered, never hand-edited: ops/agents/house-sync.mjs renders AGENTS.md, CLAUDE.md, GEMINI.md and the house skill for all five repos and checks drift (do docs/house/INDEX.md).

### ANTIGRAVITY (public): the shipped product repo

- For: the live sites. The date app (domains/youandinotai.com) and the recycling site (domains/onlinerecycle.net) deploy from main every hour. A merge here is a release (AG AGENTS.md "This repo").
- Top level (main, 2026-12-20): .agents, .claude, .codex, .freebuff, .github, .opencode, agent-contracts, apps, archive, assets, backend, brain-mcp, briefings, config, content, crm, docs, domains, frontend, hardware, hermes, infra, logs, manifests, marketing, mission-control, mission-os, nodes, ops, reports, scripts, services, specs, tests, tools, youtube-shorts-podcast-engine; root files AGENTS.md, CLAUDE.md, GEMINI.md, README.md, ROOT-MAP.md, SECURITY.md, SECRETS.md.
- Domains folder, site names only: ai-solutions.store, aidoesitall.website, dream-online.net, onlinerecycle.net, untilnokidinneed.com, untilnokidinneed.org, youandinotai.com.
- Rules and docs: AG AGENTS.md (rendered house laws plus repo lines), AG docs/house holds two pointer pages only (HEART-MARK-AND-PAGE-METHOD.md, HOUSE-MOTION-RULE.md copy). AG docs/standards/AGENT-STANDARD.md is the older standard; the laws win where they disagree (AG AGENTS.md).
- Checks: pnpm test, pnpm typecheck, python scripts/doctrine/doctrine-check.py. The doctrine check fails any file holding a loopback address, a typed user folder or a key-shaped string (AG AGENTS.md).
- Blog rule: a blog post adds one file in its site's blog folder and changes nothing else (AG AGENTS.md).
- Payments: settled. Point at AG docs/PAYMENTS-TRUTH.md, never copy it (AG AGENTS.md; do docs/house/INDEX.md).
- Handoffs: AG ops/handoffs holds the dated STATUS pages for each lane (2026-12-11), the head chef update (2026-12-11), the avatar and Mission OS move briefs (2026-12-08, 2026-12-09), and the short version of this page (STATUS-GEMINI-NOTEBOOK-2026-12-20.md).
- Marketing log: AG marketing/team (README.md plus folders grok and muse). Public. Nothing private goes in.
- Read first: AG AGENTS.md, then do docs/house/INDEX.md.
- History: ROOT-MAP.md is dated 2026-08-16 and names older boards (mission-control-v5, mission-control-v6) and ClawX. Treat as history unless a newer file confirms. mission-control/ is the JARVIS dashboard (AG mission-control/README.md); the name JARVIS is retired in house speech.

### ANTIGRAVITY-sandbox (public): the Mission OS 3D workbench

- For: the public workbench for the Mission OS 3D studio and the avatar stage. Public by Josh's ruling of 2026-12-09. Do not propose making it private (sbx AGENTS.md).
- Top level: .agents, .claude, assets (studio), docs (handoffs, proof), scripts (asset and character gates), services (mission-control, hermes-router), specs (TLA+ models of a dispatch lock), stream-look (background-fcc-glm, hud-fcc-glm, reference), tools (blender).
- Workbench: services/mission-control is Vite plus Vue plus three.js, ten tabs: Boardroom, Claudia, Handoff, HermesMotion, LightX2V, Memory, Overview, Roster, Studio, VerifyLab (sbx services/mission-control/src/tabs listing; sbx README.md).
- Rules and docs: sbx README.md "This repo is public" (no secrets, no private addresses, all-audience only, pull requests only). Studio work rules: sbx docs/handoffs/FREEBUFF-3D-STUDIO-BRIEF-2026-12-09.md.
- Checks: npm run lint, npm run build, npm run studio:test. Every visual change ends with pictures beside the reference and a judge report (sbx AGENTS.md).
- Deploys: nothing live. Proof folders dated 2026-12-09 in docs/proof.
- AI Studio builds land here by pull request, in slices, each with pictures beside the reference (do GEMINI.md).

### swarm-command (private): short description only

- The control surface on the house network and the request box that writes tickets into the wheel's inbox on the Alienware. Guarded routes need the fleet token. Paid direct runs are switched off; requests become free wheel tickets (swarm-command CLAUDE.md, README.md). Josh gave Gemini its own copy.

### dream-intake (private): short description only

- Private intake for game design drops from the AI council. Nothing there ships. The judge reads each drop; only what is ruled worthy is promoted into do docs/gdd by a later task, in our own words (dream-intake README.md). Lane reports also land there (do docs/house/INDEX.md).

### Which repos the wheel may work in

- do ops/router/repos.json: dream-online, ANTIGRAVITY, ANTIGRAVITY-sandbox, dream-intake, swarm-command. Expected owner Trollz1004.

## 5. Dashboards and control surfaces

### Mission OS

- Shows: the one monitoring place. Checks and pull requests of every repo, public links, notification paths in test mode, fleet services by identity, AI Studio stage state, the founder's voice (do docs/house/THE-HOUSE.md).
- Lives: code in AG mission-os (server.mjs). The new 3D Mission OS screens in sbx services/mission-control.
- Users: Josh, the head chef, the avatar operator on stream.
- State today: runs on the T5500 (do docs/house/NODES.md, 2026-12-14). Ruling 2026-12-11 moves it to the studio PC; the move is not done. Scout of 2026-12-14 found it answers only on its own PC, because its token settings are missing from its scheduled task (do ops/handoffs/SCOUT-T5500-MISSION-CONTROL-2026-12-14.md).
- Ruling 2026-12-16: the 3D Mission OS takes over Swarm Command and Mission Control. Screens stay in the sandbox. 32 numbered slices, each one visible pull request with a picture beside its reference and an Eyes report. Old dashboards stay intact until each replacement passes Eyes and Josh has seen it (do ops/handoffs/ONE-DASHBOARD-FOLD-IN-2026-12-16.md).
- Head chef verdict 2026-12-16 on the AI Studio plan for Mission OS: yes to the 3D room, built in slices. No to a second content lane or a router between lanes in the sandbox: one gate, all-audience only, and it refuses anything else. Source: the head chef's reply to Josh that day. If no source of yours holds it, ask Josh for the paste.
- Open questions in that file for the head chef: fix repo for owners outside the wheel list; how old a probe may be before stale; which panes may show on stream; whether appliance setup stays with Swarm Command; who records Josh's viewing date.
- Move steps to the studio PC, in fixed order with checks: AG ops/handoffs/FREEBUFF-MISSION-OS-MOVE-2026-12-09.md. Starts only on Josh's word.

### House status board

- Shows: every site, PC and service. A down service gets a Fix it button that files an issue in dream-online labelled fix-request; the wheel hands those to a free lane (AG ops/handoffs/HEAD-CHEF-UPDATE-2026-12-11.md).
- Fed by: house-probe.ps1. The kitchen copy kept its own list; the job was to move it into do ops/fleet/house-probe.ps1 reading the fleet map only (AG ops/handoffs/STATUS-FCC-2026-12-11.md). The file now exists in do ops/fleet.
- Users: Josh; refreshed at each head chef check (AG ops/handoffs/HEAD-CHEF-UPDATE-2026-12-11.md).
- The board page itself is a private claude.ai artifact on Josh's account, named House status. It is not a repo file.
- Caution: house-probe.ps1 pings nodes that block ping; a failed ping proves nothing (do docs/house/INDEX.md, Known stale).

### Fleet map

- Shows: every node and service, with scope, bind, reach, start step, check and status (do ops/fleet/fleet-map.json, version 1.1.0, updated and checked 2026-12-11). 31 services across alienware and t5500 entries.
- Lives: do ops/fleet/fleet-map.json is the one home. Copies in ANTIGRAVITY and swarm-command are made by ops/fleet/copy-fleet-map.mjs and never edited (fleet-map.json "home" field).
- Users: every agent and service. Never copy an address out of it into another doc (do docs/house/INDEX.md).
- State: several services were seen answering only on their own PC on 2026-12-11; each such entry notes it as a fix item for the House status board (fleet-map.json notes). Status values in the file are dated 2026-12-11.
- A visual Fleet map page also exists as a private claude.ai artifact on Josh's account. Its carbon-fibre look is the reference for the stream look (sbx stream-look/reference).

### Swarm Command

- Shows: request box for wheel tickets, status buckets, A and B pair cards, a judge gate, lane and node health, consoles, leads counts, media readiness, a 3D view (do ops/handoffs/ONE-DASHBOARD-FOLD-IN-2026-12-16.md; do ops/handoffs/SCOUT-SWARM-COMMAND-INTO-MISSION-OS-2026-12-11.md).
- Lives: private repo swarm-command, runs on the Alienware.
- Users: the head chef and Josh on the house network. Other house devices may view, never change (swarm-command CLAUDE.md).
- State: running on 2026-12-11 (fleet-map.json). Being folded into 3D Mission OS per the 2026-12-16 plan. Swarm Command was first generated with Emergent (swarm-command README.md).

### Mission Control (JARVIS dashboard)

- Shows: Spec Kit, ops ribbon, task commander, git panel, social drafts, approval inbox, judge lanes, fleet rows, vault graph, avatar viewer (AG mission-control/README.md).
- Lives: AG mission-control, served on the Alienware.
- State: being folded into 3D Mission OS (do ops/handoffs/ONE-DASHBOARD-FOLD-IN-2026-12-16.md). Its ribbon reads ANTIGRAVITY CLAUDE.md headings, so one heading is kept there until the ribbon reads the laws (do docs/house/INDEX.md).

### The kitchen board

- The kitchen board is a private claude.ai whiteboard artifact on Josh's account. It is not a repo file, and no repo doc uses the words "kitchen board". The nearest repo surfaces: the kitchen folder itself (inbox buckets queued, running, done, failed, for-judge), the kit tool wheel_status (counts and names per bucket), Swarm Command's status buckets, and a Board view in AG mission-os that reads a task list from wheel-state.json (do ops/router/INBOX.md; do ops/kit/METHOD.md; do ops/handoffs/SCOUT-SWARM-COMMAND-INTO-MISSION-OS-2026-12-11.md). If your sources name a kitchen board, give its source.

### Others the docs name

- Fleet status servers, one per PC: not running on 2026-12-11 (fleet-map.json). Code: do ops/fleet/fleet-status-server.mjs.
- AIRI Dashboard, Crosslisting OS, Hermes dashboards: on the fleet map; AIRI and Crosslisting not running on 2026-12-11 (fleet-map.json).
- DREAM Engine page on the Alienware: runs an old copy of dream-online from a Nov 4 branch. Judge the engine by main, not that page (AG ops/handoffs/HEAD-CHEF-UPDATE-2026-12-11.md).
- Eyes reports: written by the Eyes gate into a gitignored report folder (do ops/eyes/README.md).
- The sandbox workbench, ten tabs (sbx README.md).
- AI Studio stage file: do docs/house/ai-studio-stages.json, written by the Claude judge lane, updated 2026-10-01. Old.

## 6. The 3D work

### Shared 3D plan (decided 2026-12-11)

- Source: do ops/handoffs/SHARED-3D-PLAN-2026-12-11.md (merged as dream-online #184, per AG ops/handoffs/STATUS-GEMINI-2026-12-11.md). Based on the read-only scout do ops/handoffs/SCOUT-SHARED-3D-2026-12-11.md.
- Josh ruled 2026-12-11: no project is walled off. DREAM Engine and the Mission OS studio share one renderer, one avatar and character pipeline, one character creator.
- One home: an in-house package named dream-3d in dream-online. Plain TypeScript, thin adapters: React for DREAM Engine and DREAM Maker, Vue for the Mission OS studio.
- Mission OS pins the package at a git revision. Moving the pin is a deliberate pull request in the sandbox.
- three.js and three-vrm (both MIT) stay in the studio only until the engine path passes the same fixtures and the same Eyes gate. Then they come out.
- Engine rule applies to the package: two offerings, two judges.
- Order: 1 Freebuff moves the asset gates (three levels of detail at 20,000, 8,000 and 2,000 triangles, checksums, licence and source gate, size limits, round-trip and validator checks). 2 Freebuff moves the character-sheet contract (v1 schema, VRM bone list, named expressions incl. five mouth shapes). 3 Gemini exposes the engine's GLB loader, skeleton mixer and renderer, then the Vue adapter. 4 Freebuff, Job 6: motion, faces and voice sync, built once. 5 Later: broadcast stage.
- Freebuff asks Gemini for engine changes through issues in dream-online. Gemini reviews package pull requests as engine owner. The head chef judges and merges both sides.
- Open: whether steps 1 to 4 have landed is not in the files read. Check the dream-online and sandbox pull request lists.

### The studio PC

- STUDIO-4070TI, fleet id i9. Role: Mission OS, streaming, 3D (do docs/house/NODES.md). Ruling 2026-12-11: Mission OS belongs there.
- Do not touch anything there without a head chef ticket; read only until then (do docs/house/NODES.md).
- Known stale: the PC has two network adapters. Docs disagree on which address the house uses. Josh rules; until then trust the fleet map (do docs/house/INDEX.md).
- Older page also placed the daily news video pipeline, a Freebuff lane and Ollama there (not verified 2026-12-14, do docs/house/NODES.md).

### Avatar work

- The avatar operator of Mission OS is Claudia, once labelled OPSIS. Her soul file is AG .agents/subagents/claudia/SOUL.md; it wins over any copy (AG ops/handoffs/CLAUDIA-FREEBUFF-BRIEF-2026-12-08.md).
- Look: original, all-audience, modestly dressed. No film, game or comic look, no real person's likeness, no vendor logo. Voice optional, free local voice whose licence allows a public stream, never a clone (same brief).
- Built in sbx only. Today she is procedural three.js geometry with no outside mesh; rig not bound (sbx README.md).
- Ruling 2026-12-09: the avatar maker and the 3D studio are our own, built game-ready so their characters can feed DREAM ONLINE later. Blender joins the pipeline (AG ops/handoffs/STATUS-GEMINI-2026-12-11.md).
- Studio brief jobs: Job 4 character sheet (done in sbx), Job 5 Blender pipeline and three-level GLB gate (merged as sandbox #6 on 2026-12-11), Job 6 motion, faces, voice sync (held for the shared package) (sbx docs/handoffs/FREEBUFF-3D-STUDIO-BRIEF-2026-12-09.md; AG ops/handoffs/STATUS-FREEBUFF-MISSION-OS-2026-12-11.md).
- Measured (sbx README.md): mannequin fixture 6,400 / 3,200 / 1,600 triangles; passes the Khronos validator. No real VRM has loaded yet. Fixture mounts at 29 to 30 fps under software WebGL; GPU not measured.
- Character sheets: one per character in services/mission-control/src/characters, schema character-sheet.v1.schema.json. Gate fails closed on unknown schema, audience other than all-audience, uncovered body, unknown bone or licence, missing or wrong hash (sbx README.md).

### Stream look

- Plan (2026-12-11, 21:30): a moving background shader whose glow follows the wheel's real activity, an MMO-style HUD (avatar frame, hotbar, job tracker, small map of the PCs), and hand control by MediaPipe inside the Mission OS page, no camera picture leaving the page (do ops/handoffs/SHARED-3D-PLAN-2026-12-11.md, last section).
- Josh ruled 2026-12-11 21:30: no waiting. Free lanes build the stream look now as competing offerings; the head chef picks by pictures. This replaces "later, plan only" for those jobs (sbx docs/handoffs/STREAM-LOOK-SWARM-BRIEF-2026-12-11.md).
- Reference pictures: sbx stream-look/reference (fleet-map-desktop.png, fleet-map-phone.png). Woven carbon fibre, white text, green glow only on what matters. Where the plan says cyan, green wins (same brief).
- Gates in the brief: alive at rest (two frames half a second apart differ in at least 2 percent of pixels), purple share under 0.5 percent, 7 to 1 text contrast, screenshots at desktop and phone with jobs at 0, 5 and 10, a red flare, reduced motion.
- Offerings present on main: stream-look/background-fcc-glm and stream-look/hud-fcc-glm (sbx listing). Which one won is not in the files read.
- The stream itself stays off air until AI-brought sales are proven (ruled 2026-12-09, per do ops/handoffs/SHARED-3D-PLAN-2026-12-11.md).
- Heart mark note for the stream: Mission OS wears the mark in yellow; the scene theme is named os; nothing in the mark ruling changes the stream-look or avatar briefs (sbx docs/handoffs/HEART-MARK-AND-PAGE-METHOD-2026-12-20.md).

### Game engine rule

- The engine is in-house: src/engine in dream-online, own WebGPU and WebGL2 paths (do docs/house/TOOLS.md; do DECISIONS.md; decision doc do docs/tech/engine-decision-2026-09-30-own-engine.md, named in do README.md).
- Godot: not used (do docs/house/TOOLS.md).
- Motion blur is banned across the engine (do DECISIONS.md).
- Game and engine work keeps two offerings and two judges (merge ruling 2026-11-16). Game work is paused (2026-11-13). Building Mission OS on the engine is not game work (do ops/handoffs/SHARED-3D-PLAN-2026-12-11.md).
- Gemini owns DREAM Engine (AG ops/handoffs/STATUS-GEMINI-2026-12-11.md).

### Heart mark and page method (ruled 2026-12-20)

- Rules: do docs/house/HEART-MARK.md. Files: do assets/brand/heart-mark. Method: do docs/house/PAGE-METHOD.md.
- The mark: a heart, an infinity loop wrapped round it (one strand in front, low on the face, one behind), a heartbeat drawn like a monitor that runs along the loop, the words you&i on the face.
- Rules: you&i always lowercase, the i keeps its dot; nothing covers the words; one accent per product, never two on a page; carbon-fibre ground; accent is light on an object, never a wash; beat 0.9 seconds in the ruling, while the reference build runs 1.8 seconds per cycle (do ops/handoffs/REVIEW-HEART-MARK-2026-12-20.md, item 12), so one of the two gets corrected; reduced motion holds still with one beat drawn.
- Accents: date app Pulse pink for outlines, buttons and coloured text, Pulse red for the beat and glow only. Mission OS and house dashboards Signal yellow. OnlineRecycle Leaf green. Hex values in HEART-MARK.md and DESIGN-SYSTEM.md.
- On the date app the mark is the moving background and replaces the globe, orbit rings and star field. Other shipped pages take the mark when they next change.
- The date app name is set as youandinotai, with "not" in the accent.
- Not decided yet (HEART-MARK.md): square crop for icons, which READMEs and headers carry the mark, an outlined flat copy for places without fonts.
- Page method, ten steps: story first; one object; page first, scene second; one dial (k from scroll); a camera row per stop; light on objects; labels are real text; the phone gets its own layout; reduced motion holds the best frame; proof before anyone sees it (render 1440 by 900 and 390 by 844, separate judge, measure).
- Measured on the date app page 2026-12-20: eight stops, no console errors, no sideways scroll, smallest text 16 px, no accessibility violations, every wheel click changed the picture (PAGE-METHOD.md). The last of these is being measured again: the code review of 2026-12-20 found the motion check too lenient, so it could miss a dead click.
- Pointer pages: AG docs/house/HEART-MARK-AND-PAGE-METHOD.md and sbx docs/handoffs/HEART-MARK-AND-PAGE-METHOD-2026-12-20.md. AG pointer says the live date app front end still shows the older globe-and-rings background and a yellow accent; replacing it waits for Josh's yes on the preview.
- Code review of the mark's reference build, 2026-12-20: do ops/handoffs/REVIEW-HEART-MARK-2026-12-20.md. Its High items get fixed before the mark is ported into a live site: reduced motion not fully honoured in the scene and in the standalone SVG, outside fonts loaded on start, and a motion check that can miss a dead click.

### The Eyes gate

- Tool: do ops/eyes (README.md). Screenshots a page, sets it beside a reference picture or a written spec (--spec), asks a vision model to score it, answers PASS or FAIL, writes a report Josh can read on his phone.
- Only an Ollama vision model is called. Mock judge is labelled MOCK. A perfect 5.00 never prints alone: measured numbers go beside it and the judge must name one change.
- House motion rule item 7: every build ends at the Eyes gate, a seven-second cold-load capture side by side (do docs/house/HOUSE-MOTION-RULE.md, ruled 2026-11-06).
- Wheel: a design-visual ticket needs an Eyes report whose first line starts with PASS, or it is re-queued once, then failed (do ops/router/INBOX.md).

### Design system and motion, background for 3D and pages

- DREAM Space design system, ruled 2026-10-01 (do docs/house/DESIGN-SYSTEM.md). Ink ground, Porcelain and Fog text, one accent per product, no purple, Space Grotesk and IBM Plex Sans, inline SVG icons only.
- Motion rule ruled 2026-11-06, amended 2026-11-24 (do docs/house/HOUSE-MOTION-RULE.md): page is a journey; progress bar is the map; header moves; main object moving on load; reduced motion respected; 7 to 1 contrast; floating glass bars and an edge light wanted (item 10, newer than item 6); carbon-fibre ground that moves.
- Motion grammar in numbers, studied 2026-11-24: do docs/house/MOTION-GRAMMAR.md.

## 7. How the house runs

### Lanes and what each is for

- Trusted three (do docs/house/TRUSTED-MODELS.md): Claude (Opus 5.5 and Fable via signed-in Claude Code), Gemini (Gemini 4 Carbon via signed-in agy), OpenAI (GPT-6 Astra, GPT-6.1 Sol and Codex via signed-in Codex CLI). No raw provider API keys on any node.
- Trusted test (do AGENTS.md): a lane is trusted only in the vendor's own signed-in program on the vendor's own model. Through a router, wrapper or local model server, it is an executor lane. Executors open pull requests and stop. Never merge, browse, scrape or post.
- Locked tools, trusted three only: REA (reverse-engineer-anything), remake, Agent-Reach, last30days. YouTube scraping and downloads stay off (do docs/house/TRUSTED-MODELS.md).
- Official browsers only: Gemini in Chrome, Claude in Chrome, Codex for Chrome. No wrappers, no cookie transfer (same file).
- Who does what, as of 2026-12-11 (AG ops/handoffs/STATUS-GEMINI-2026-12-11.md): Claude head chef = orders, judging, merging, deploy checks. Gemini = owns DREAM Engine, judges when asked, web research tickets marked web: official. Codex = peer judge, posts and code tickets, no web search. Free Claude Code = fleet map and keeping services running. Freebuff = Mission OS 3D and the avatar in the sandbox. The T5500 Claude = hands-on production work; Josh alone prompts it. OmniRoute = the wheel's last-resort lane. fable-house = a local model on the Alienware for internal marketing work, starting with post topic lists.
- Hermes is OPSis, the operator; never Claude (do docs/house/THE-HOUSE.md).
- Gemini in AI Studio builds in the free preview only; an AI Studio project is also long memory (do docs/house/THE-HOUSE.md).
- Wheel lanes and fallback ladders: do ops/router/lanes.json (lanes include route, mechanical, code-bulk, code-hard, engine, design-visual, research, review, codex, gemini-cli, judge, post-x, last-resort, youtube-upload).
- Dated model rankings: do ops/router/rankings. A ranking older than a week is not trusted (do docs/house/INDEX.md).

### The wheel

- Runner: do ops/router/inbox-runner.ts on the Alienware, scheduled task DreamRouterInbox, always on (do docs/house/NODES.md; do docs/house/INDEX.md).
- Kitchen folder: .fable-kitchen under the user's antigravity folder on the Alienware. Not a git repo. Holds inbox, orders (lane rules in orders/RULES.md, routines in orders/routines), logs, memory, codemap, roster (do docs/house/NODES.md).
- Inbox buckets (do ops/router/INBOX.md section 1): queued, running (one at a time, never two runs on one repo), done, failed, for-judge (judge-class tickets parked for a live signed-in Claude; parking is not a failure).
- How a ticket becomes a pull request (INBOX.md sections 2 to 4): runner fetches origin; makes a worktree on branch ai/inbox/<id> from origin/main in the chosen repo; Panda Router picks the model unless the ticket header names one; lane runs headless; runner checks for a pull request URL (and an Eyes PASS for design-visual); if the lane pushed but did not open a pull request, the runner opens one; on pass it posts a "Router report" comment on the pull request.
- Safety (INBOX.md): never merges, never touches main; refuses if gh is not signed in as Trollz1004; strips GitHub tokens from lane env; stops after three failures in a row until a human clears failed; registration of the scheduled task is by the judge or Josh by hand.
- Routines (INBOX.md section 6): a normal ticket in orders/routines with one extra line, every: 6h or daily: 07:30. Never more often than every 30 minutes. Last run kept in routines-state.json in the kitchen. Code do ops/router/routines.ts.
- Console credit lane (INBOX.md section 7): ships switched off. Judge side only: judge-text-check, pre-judge, bracket. Daily cap and token budget required. Only Josh switches it on.
- Daily agent-file check routine: do ops/agents/house/routine/house-sync-check.md.

### Merge rules

- Ruled 2026-11-16 (do AGENTS.md law 2): nothing merges with a failing required check; platform and marketing changes need the checks plus one trusted review; game and engine work keeps two offerings and two judges; whoever merges looks at the files and leaves a one-line verdict.
- Ruled 2026-12-11 (do AGENTS.md law 1): while it has usage, the Claude judge lane judges every pull request again before the merge, even one another trusted judge approved. When lanes disagree it decides, reason in one line. Josh can overrule any call.
- Pull request title: [YYYY-MM-DD #NNNN] title, by NAME. Commit trailer: Authored-by: NAME (do docs/house/PIPELINE.md). Note PIPELINE.md model names are dated; AGENTS.md wins (do docs/house/INDEX.md).
- Build loop for game and engine work: brainstorm, route one role plus at most two skills, two offerings [A] and [B] test first, expediter rubric with five stacked add-on pull requests, two judges (do docs/house/PIPELINE.md).
- Floors only rise; nothing merges below 90 percent of its suites (do docs/house/THE-HOUSE.md).

### Public text gate

- do AGENTS.md law 7: the product does what the text says; stop-slop plus a humanizer pass; only what is true; every outside fact links the exact page.
- No skill file named stop-slop or humanizer was found on 2026-12-14. Until one exists, lanes follow the least-words rule and the judge reads the text before merge (do docs/house/TOOLS.md).
- Marketing posts say only what the site itself says; no invented numbers; outside facts name publisher and date and link the page (AG marketing/team/README.md).
- Who posts (AG marketing/team/README.md): Meta through Muse on Josh's word; X through Grok on Josh's yes to the exact text; YouTube is Josh's alone; Reddit is Claude Opus only.
- Platform rules for automation were scouted 2026-12-16: do ops/handoffs/SCOUT-PLATFORM-LANES-2026-12-16.md.
- Josh 2026-12-20: nothing goes public until it can legally be stated (section 9).

### Funding first

- Ruled 2026-11-13 (do AGENTS.md): a task that does not bring money into a live product, or unblock that, waits. Say so in the report and stop. The house skill runs this test at session start (do ops/agents/house/house-skill.md).

### Other standing laws (do AGENTS.md)

- Secrets are named, never shown. Never open, print or edit an env file.
- Write %USERPROFILE% and %LOCALAPPDATA%, never a user folder name. Anything scheduled on a PC runs with no window.
- Nothing is deleted: move or archive with a record. Nothing is bought until Josh says "finalize".
- Memory belongs to whoever wrote it.
- Never change system or security settings on a PC; scripts print by default and act only with -Apply.

### Where notes and logs live (names only)

- claude.ai project Ai-Dream-Team: rulings and session states (do docs/house/MEMORY.md).
- Drop box folder claude-to-claude on OneDrive: LOG.md (one line per session, append only), session-logs, STATUS files, images. The T5500's folder of the same name is a different account and not the drop box.
- Each PC's Obsidian vault, notes under each agent's own folder.
- The shared ai-memory server; the kit's local memory file kit-memory.jsonl in the kitchen.
- Claude Code's own per-project memory on each PC; Hermes's own memories.
- The router's decisions.log, written at run time on the Alienware, not tracked (do docs/house/INDEX.md).
- The Alienware node journal: do ops/node/JOURNAL.md.
- Marketing team log: AG marketing/team.
- Pull requests and their verdict comments are the permanent record of what changed and why.
- Log line form (MEMORY.md): - YYYY-MM-DD HH:MM ET | node | lane (model) | what happened.

## 8. Writing prompts the house accepts

### The ticket format (do ops/router/INBOX.md section 3)

- A small .md file dropped in the kitchen inbox queued folder. Filename stem = ticket id.
- Line 1: the title, as a Markdown heading or a plain sentence.
- Optional header lines: lane: (a job class such as mechanical, code-bulk, code-hard, engine, design-visual, research; or a model name from lanes.json), model:, repo: (defaults to dream-online; unknown names are refused), web: official (official web-capable lanes only), base: (defaults to origin/main).
- lane: engine sets a floor: never below Opus 5.5 or Orchestrator Argon.
- lane: fable parks the ticket in for-judge. A title starting "Fable:" or with ruling verbs (review, verdict, approve, merge, ruling) also profiles as judge.
- Everything after the headers is the body. The runner prepends the common rules: PR only, no user folder names, no secrets, proof pasted, Obsidian note.
- Routine: add every: or daily: (section 7 above).
- The one example in the docs, word for word:

```markdown
# Fix HUD spacing and add unit test

lane: claude-sonnet-5-5
repo: dream-online

Adjust the spacing in src/ui/Hud.tsx and add a unit test verifying the layout props.
```

- A ready template also exists for intake copies: do ops/router/templates/intake-sync.md (repo: dream-intake).

### Standing lines every prompt carries

- Pull requests only. Never merge. Never push to main.
- Name your real harness and model in the pull request title and report (do AGENTS.md).
- Proof at the end, on the real thing. A passing status proves nothing. Anything with a screen: pictures beside the reference and an Eyes report.
- Report shape: DID, BROKE, NEXT, BLOCKED, FILES (do ops/kit/METHOD.md).
- Never open, print or edit an env file. Name secrets, never show them.
- Never type a user folder name.
- Funding test first; say so and stop if it fails.
- When a rule blocks you, stop and say so; never work around it.
- Read do docs/house/INDEX.md first; pull with git, not a browser (AG ops/handoffs/STATUS-GEMINI-2026-12-11.md).
- Pull request title [YYYY-MM-DD #NNNN] title, by NAME, and commit trailer Authored-by: NAME.
- For pages and visuals: read HEART-MARK.md, PAGE-METHOD.md, DESIGN-SYSTEM.md, HOUSE-MOTION-RULE.md first.
- One complete message per turn to a builder with a daily limit: the numbers, the order, the proof, where to stop (do docs/house/THE-HOUSE.md rule 9).

### Which prompts go where (unchanged from the short page)

- Read-only and research jobs go straight to the lane.
- Anything that changes a live site, a money path or a house rule goes past Claude first.

### Who gets what kind of ticket (2026-12-11 sources)

- Codex: code, posts, read-only scouts, judging. No web search.
- Gemini: engine, judging, web research only with web: official.
- Freebuff: sandbox 3D and the avatar. Engine needs go as issues in dream-online addressed to Gemini.
- Free Claude Code: fleet map and services. Works under its own lanes AGENTS.md on the Alienware.
- The T5500 Claude: Josh prompts it himself. Do not ticket it.
- Shape of a good lane page: the STATUS files in AG ops/handoffs dated 2026-12-11 (where the truth lives, what changed, jobs in order, rules that matter most).

## 9. Rules that shape answers

- Funding first, ruled 2026-11-13: work must bring money into an existing product, or unblock that.
- Merging, ruled 2026-11-16: nothing merges with a failing required check. The merger reads the files and leaves a one-line verdict.
- "200 is not OK": a passing status proves nothing. Visual work needs a render, a screenshot, a side by side and a separate judge.
- Public claims, Josh 2026-12-20: nothing is stated to the public until it can legally be stated. Never mislead anyone. The company is for-profit. No product page says where money goes. A source that says otherwise is history or a plan, never a current fact.
- Payments and revenue: closed. Do not audit, total or estimate. Answer only from a dated source, and only when Josh asks a specific thing.
- Secrets: never output a key, token, password, env value, card or account number, or a customer or lead detail. A source holds one: do not repeat it. Tell Josh which source, so he removes it and the key is rerolled. Do this before any notebook is shared with anyone.
- Only sources from the Trollz1004 account and Josh's own docs belong in this record. Material from any other account stays out.
- No addresses or ports in any answer that may go public. Point to do ops/fleet/fleet-map.json.
- Originality: nothing copied, traced or named from anyone else's work; other sites are ideas, never sources (do docs/house/THE-HOUSE.md rule 7; do docs/house/DESIGN-SYSTEM.md).
- Nothing costs money until Josh says finalize (do docs/house/THE-HOUSE.md rule 3).

## 10. History only. Never answer these as current

- 2025 project docs: their older team name, their money tables, their token caps.
- Stripe or Plaid on the date app. It is Square only. Plaid was ruled out 2026-12-16.
- Domains onlinerecycle.org and aidoesitall.org.
- Names: Sabretooth, 9020, the EC2 node, Paperclip, Gordon, JARVIS.
- "clean is the main repo". Wrong. ANTIGRAVITY main is.
- Godot as the game engine. The engine is in-house.
- Older material in the repos holds cause or giving wording and old money tables. Treat it as history; never quote it as current (for example parts of AG domains/README.md and older AG docs).
- Marked stale in do docs/house/INDEX.md "Known stale" (checked 2026-12-14):
  - Studio PC address: two adapters, docs disagree; trust the fleet map until Josh rules.
  - THE-HOUSE.md and ADDRESS-DOCTRINE.md place Mission OS on the T5500. It runs there today; the 2026-12-11 ruling moves it.
  - PIPELINE.md names dated model versions and says nothing of the wheel or the 2026-11-16 merge rule. AGENTS.md carries both.
  - lanes.json still sends two lanes to a retired node.
  - INDEX.md says repos.json has no sandbox entry. On main 2026-12-20 repos.json does list ANTIGRAVITY-sandbox. That INDEX line is itself out of date.
  - Archived session-start skills house-boot, alienware-node and agent-workflow (archive/2026-12-14-skills). Use NODES.md and the house skill.
  - house-probe.ps1 pings nodes that block ping.
- On the claude.ai account, the skills antigravity-fleet and marketing-fleet-prompts are stale and not used until rewritten (do docs/house/INDEX.md).
- The Alienware clone DREAM-Engine is stale and not on main (do docs/house/NODES.md).
- The Alienware Claude Code user instruction file is dated 2026-10-27 and stale (do docs/house/NODES.md).
- Older files in do docs/standards/backups-full-context describe memory tiers that no longer match MEMORY.md (do docs/house/MEMORY.md).
- Retired or absent tools (do docs/house/TOOLS.md): Paperclip retired; Memmy never installed; Graphy named in old files, in no repo.
- Starfield background: superseded for new work by the carbon-fibre ground (DESIGN-SYSTEM.md amendment 2026-11-24). Globe and rings on the date app: replaced by the heart mark when the port lands (HEART-MARK.md, 2026-12-20).
- do docs/house/ai-studio-stages.json (2026-10-01) and AG ROOT-MAP.md (2026-08-16) describe older states.

## 11. Newest dated facts and planned work

### Newest dated facts

- 2026-12-20: heart mark ruled the house brand. Infinity loop round a heart, a heartbeat travels the loop, "you&i" lowercase inside. One accent per product: date app pink and red, Mission OS yellow, recycling green. Rules: do docs/house/HEART-MARK.md. Method for a scroll-ride page: do docs/house/PAGE-METHOD.md. Files: do assets/brand/heart-mark. Merged as dream-online pull request 213. Pointer pages: ANTIGRAVITY 1360 and ANTIGRAVITY-sandbox 20.
- 2026-12-20: a new date app front door exists as a preview only. Not live. The port waits on Josh.
- 2026-12-20: the loop of the mark is being evened. Its shape may change once more today.
- 2026-12-20 21:35 ET: the wheel's two post routines are back on. Both topic lists were refilled (10 date app topics, 13 recycling subjects).
- 2026-12-16: the 3D Mission OS takes over Swarm Command and Mission Control (do ops/handoffs/ONE-DASHBOARD-FOLD-IN-2026-12-16.md).
- 2026-12-16: platform scout of Muse, Grok and Gemini prompt access and publishing (do ops/handoffs/SCOUT-PLATFORM-LANES-2026-12-16.md).
- 2026-12-14: memory belongs to whoever wrote it (do docs/house/MEMORY.md). NODES, TOOLS, MEMORY and HARNESS-FILES rechecked.
- 2026-12-11: no project walled off; shared 3D plan; every fleet-map service meant to run; Mission OS belongs on the studio PC; head chef judges every pull request again before merge (AG ops/handoffs/STATUS-GEMINI-2026-12-11.md; do docs/house/NODES.md).
- 2026-12-11 21:30: stream look built now by free lanes as competing offerings (sbx docs/handoffs/STREAM-LOOK-SWARM-BRIEF-2026-12-11.md).
- 2026-12-09: sandbox made public for good; avatar maker and studio are our own, game-ready (sbx AGENTS.md; AG ops/handoffs/STATUS-GEMINI-2026-12-11.md).

### Planned work, as of 2026-12-20 22:00 ET

1. Heart mark loop. Josh: the two sides of the loop looked uneven in the 3D scene. The flat icon is approved and stays. Fix in progress: loop lies flat outside the heart, same outline as the icon. Round 6 is running: a clean trace beside the spike, and lobes that match at the angled stops, measured. Then both previews and do assets/brand/heart-mark get the update by pull request.
2. Board plan page. Private, behind a password, built 2026-12-19. Josh shows it to a few people from Monday 2026-12-21. Tonight: the 3D heart mark is added. Page opens on the heart, the heart folds into the header, the existing story stays as it is.
3. Board plan, public version. Josh said yes on 2026-12-20. No password. No name but Josh's. First line: it is a plan, the organisation does not exist yet, it asks for no money. One part on how to apply for the open seat: unpaid, volunteer, Josh decides. Held as a preview until Josh says go. Not linked from the product sites.
4. Date app front door. Preview done. Port into the live app waits on Josh pasting the job to the Claude on the T5500. It also waits on the code review's High items being fixed (section 6).
5. Design write-up. When 1 to 3 are done: method notes, sample build, proof pictures and judge reports go into dream-online, with pointer pages in the other two repos.
6. Kitchen. The 21:35 ET pass is done. Both post routines are back on. Three Codex tickets merged: a look-first switch-on script for the Console credit lane (dream-online 214; the lane stays off until Josh switches it on), agent files pointing at the two new house pages (dream-online 215), and the read-only review of the heart mark code (dream-online 216). Next: one ticket for the review findings that round 6 of the loop does not fix.
7. This page. Done: this is the full handoff (every repo, every dashboard, the 3D work, lanes, wheel, rules, prompt format).

### Still open from earlier plans (status not in the files read; check pull requests)

- Mission OS move to the studio PC (AG ops/handoffs/FREEBUFF-MISSION-OS-MOVE-2026-12-09.md).
- The 32 fold-in slices (do ops/handoffs/ONE-DASHBOARD-FOLD-IN-2026-12-16.md).
- Shared 3D package steps 1 to 4 (do ops/handoffs/SHARED-3D-PLAN-2026-12-11.md).
- Heart mark open items: icon crop, which headers and READMEs carry it, outlined flat copy (do docs/house/HEART-MARK.md).
- House MCP server wired into no harness on any PC except this repo's .mcp.json; shared memory through the kit does not work yet (do docs/house/NODES.md and MEMORY.md, 2026-12-14).

## 12. What Claude wants from your record, and the first reply wanted

Josh will paste your answers back. Dated facts, source named, short. "Not in the record" when absent. Answer in this fixed order.

### First: the AI Studio answer

g. AI Studio work. Claude has not seen it. What was built there, for which product, its state today, the project and file names, and anything in it that changes the planned work above.

- What the repos already say, so you can confirm or correct: Gemini in AI Studio builds DREAM Engine, DREAM Maker and the screen savers in Build mode, free preview only; a project keeps MEMORY.md, DECISIONS.md and BRIEF.md as long memory (do docs/house/THE-HOUSE.md). On 2026-10-01 the stage file listed DREAM Engine at Stage 1, combat parity, on screen and not accepted, and a YouAndINotAI Galaxy screen saver done in the preview, publishing left to Josh (do docs/house/ai-studio-stages.json). AI Studio builds now land in ANTIGRAVITY-sandbox by pull request in slices (do GEMINI.md).

### Second: the source inventory

1. List every source you hold, each with its newest date.
2. List each place two sources disagree, and which is newer.
3. List any source that holds a secret or a customer detail. Name the source only.
4. Say which repos you hold as a copy, and the date of each copy. Re-sync before you answer a question about "now".

### Third: the rest, in this order

a. Brand history: every earlier logo, colour ruling and wordmark ruling, with dates. Anything said before 2026-12-20 about a heart, a loop or "you&i".
b. Board plan history: earlier plans, decisions and dates. Document names only. No personal detail about anyone but Josh.
c. Mission OS and 3D: earlier designs, what was tried and dropped, and why. Avatar, stream look, studio tools.
d. Date app front page: earlier designs and copy rulings. What Josh rejected, and his words for why.
e. Dangling pointers: any path a current repo doc points at that no longer exists in git. Give the path and what it was.
f. Conflicts: any older ruling that disagrees with funding first (2026-11-13), the merge rule (2026-11-16), public claims (2026-12-20) or the heart mark (2026-12-20).
