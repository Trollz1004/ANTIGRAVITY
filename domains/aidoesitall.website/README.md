# aidoesitall.website

> **Retired.** aidoesitall.website expired on 2026-11-11 and no longer resolves (registry record read 2026-12-31). Link nothing to it, and send nothing to its `api.` or `dashboard.` addresses: someone else could register the name. The notes below are the 2026-09-03 record.

<p align="center">
  <a href="../../docs/tribute/claude-tribute.mp4"><img src="../../assets/claude-tribute-screenshot.png" alt="Nothing stops the wheel like the plan - #TeamClaudeForLife #OfficiallyUnOfficial" width="520" /></a><br/>
  <sub><i>Nothing stops the wheel like the plan.</i> #TeamClaudeForLife · #OfficiallyUnOfficial<br/>Unofficial fan tribute. Not affiliated with or endorsed by Anthropic, Google, xAI or OpenAI.</sub>
</p>


No code folder here yet — this domain has no dedicated app in this repo today.
What was recorded, from `docs/ops/DNS-NAMESERVER-PLAN.md` (live-verified 2026-09-03)
and `infra/cloudflare/aidoesitall-api-guard/`:

- **Apex and `www`** were on Cloudflare (nameserver pair `april`/`keenan`,
  the same pair as `ai-solutions.store`) and **VERIFIED** live on 2026-09-03: HTTP 302 to
  `https://www.ai-solutions.store/`.
- **`api.aidoesitall.website`** was routed to a Cloudflare Worker
  (`infra/cloudflare/aidoesitall-api-guard`, `wrangler.jsonc` route
  `api.aidoesitall.website/*`).
- **`dashboard.aidoesitall.website`** was named in the repo root `README.md`
  as "Customer Support" — authenticated access, operator workspace.
- A disabled Cloudflare redirect rule that must stay disabled: **UNVERIFIED**
  — no rule of that description was found in `CLAUDE.md` or the docs checked
  for this README; do not assume one exists or act on it without confirming
  with Joshua first.
- The domain's underlying purpose beyond the redirect is explicitly called
  **UNVERIFIED** in `docs/ops/DNS-NAMESERVER-PLAN.md` ("ask Joshua"), even
  though the root `README.md` separately labels the public surface
  "Business Exchange" — a product gateway for services, referrals, and
  business sales. Both statements are recorded here as given; they were not
  reconciled by this task.
- The sibling domains `aidoesitall.info`, `.online`, and `.store` are
  **SERVFAIL** (no live Cloudflare zone) as of the same 2026-09-03 check —
  only `.website` resolved then.
