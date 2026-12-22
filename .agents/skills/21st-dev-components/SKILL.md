---
name: 21st-dev-components
description: Sourcing and adapting React/Tailwind/shadcn components from 21st.dev registry. Use when building UI to avoid hand-rolling components that already exist in proven form.
risk: low
source: Claude Fable one-shot for ANTIGRAVITY (2026-07-01)
date_added: 2026-07-01
---

# 21st.dev Component Sourcing

21st.dev is an approved component registry (React + Tailwind + shadcn/ui patterns).
Prefer adapting a proven component over hand-rolling — ship faster, break less.

## Workflow

1. **Search first.** Before writing any non-trivial component (pricing tables,
   auth forms, dashboards, heroes, feature grids, testimonials), check 21st.dev
   for an existing implementation.
2. **Adapt, never paste raw.** Every pulled component gets:
   - Design tokens swapped to the surface's system (e.g.
     `_design-system/emergent-gold-terminal.css` vars — gold primary, 2px radii,
     JetBrains Mono / Cabinet Grotesk).
   - Dead props/variants stripped. Ship only what the surface uses.
   - `prefers-reduced-motion` + a11y pass (see motion-design +
     agency-accessibility-auditor skills).
3. **License + credit.** Verify the component's license permits commercial use;
   note source URL in the design spec (not in customer-facing output).
4. **Compliance pass.** Any demo copy inside pulled components gets replaced —
   never ship placeholder text, and never let sample copy leak banned terms onto
   a customer surface (canonical-7 check applies).
5. **One source of truth.** Adapted components land in the surface's components/
   dir with a header comment: source URL, date, what was changed.

## When NOT to use

- Trivial components (buttons, badges) — the design system already has them.
- Anything requiring novel interaction design (live-NPC UI, DREAM Online HUD) —
  that's original work; registries make it generic.

## Pairing

Load with: `ui-ux-pro-max` (always), `motion-design` (if animated),
`sleek-design-mobile-apps` (mobile surfaces).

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
