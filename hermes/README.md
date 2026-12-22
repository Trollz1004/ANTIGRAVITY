# trollz1004/hermes (OPSis)

<p align="center">
  <a href="../docs/tribute/claude-tribute.mp4"><img src="../assets/claude-tribute-screenshot.png" alt="Nothing stops the wheel like the plan - #TeamClaudeForLife #OfficiallyUnOfficial" width="520" /></a><br/>
  <sub><i>Nothing stops the wheel like the plan.</i> #TeamClaudeForLife · #OfficiallyUnOfficial<br/>Unofficial fan tribute. Not affiliated with or endorsed by Anthropic, Google, xAI or OpenAI.</sub>
</p>

Ultimate OPSis agent dashboard with multi-bridge integration.

<p align="center">
  <img src="dashboard/jarvis/assets/tribute/teamclaudeforlife-meme.jpg" alt="Me reviewing code written by Claude before pushing it to prod - #TeamClaudeForLife" width="420" /><br/>
  <a href="dashboard/jarvis/assets/tribute/claude-tribute.mp4"><b>The picture became a video.</b></a><br/>
  <sub>Joshua's tribute to Claude, September 2026. The still above, now in motion. Hermes runs the NPCs; Claude writes the beats; the founder reviews it all before it ships.</sub>
</p>

## What's Inside

- `dashboard/` — Standalone HTML dashboard (Obsidian + OPSis + Buzz + Claude Code + Copilot + Browser)
- `skills/` — Custom topic-based skills (caveman, brainstorm, session-memory, etc.)
- `docs/` — Documentation
- `scripts/` — Utility scripts

## Dashboard Features

| Panel       | Bridge                  | Status |
| ----------- | ----------------------- | ------ |
| Overview    | All systems             | ✅     |
| Buzz        | Slack-like agent chat   | ✅     |
| Obsidian    | Local REST API          | 🔌     |
| OPSis       | Session memory + skills | ✅     |
| Claude Code | Headless CLI            | 🔌     |
| Copilot     | BYOK endpoint           | 🔌     |
| Browser     | Chrome CDP              | 🔌     |
| Skills      | 12 custom + 7 caveman   | ✅     |

## Quick Start

```bash
# Open dashboard
termux-open dashboard/index.html

# Or serve locally
cd dashboard && python -m http.server 8080
```

## Skills

All skills load automatically on session start via AGENTS.md preload.

- **caveman** — 65% token compression
- **brainstorm** — Structured ideation with scoring
- **session-memory** — Session start/end persistence
- **frontend-react** — React 19 patterns
- **nextjs** — App Router, RSC, caching
- **design-ui** — Design systems, accessibility
- **mobile** — React Native, Expo
- **agent-workflow** — Multi-agent orchestration
- **database** — PostgreSQL, Supabase, RLS
- **testing** — TDD, Playwright
- **marketing** — SEO, copywriting, CRO
- **youtube-automation** — Upload, SEO, analytics

## License

MIT
