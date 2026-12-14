# OnlineRecycle Duplicate Check: Where to Drop Off Old Electronics in Sanford

- **Date:** 2026-12-14
- **Branch:** `ai/inbox/idle-recycle-howto-20261214-1555`
- **Role:** Lead: `marketing-content-creator` (Content Creator). Companions: `marketing-seo-specialist` (SEO Specialist), `testing-reality-checker` (Reality Checker).

## Result: Already Covered, No Post Written

`domains/onlinerecycle.net/site/blog/towns-we-pick-up-from.html` ("Towns We Pick Up From in Central Florida") and `domains/onlinerecycle.net/site/blog/what-happens-at-a-free-electronics-drop-off-in-sorrento.html` ("What Happens at a Free Electronics Drop-Off in Sorrento") already cover "Where to Drop Off Old Electronics in Sanford". Both posts were read in full, and work stopped without adding a duplicate blog post, per instruction 1 of the ticket.

## Evidence From the Repository

1. **`domains/onlinerecycle.net/site/blog/towns-we-pick-up-from.html` (read in full, 236 lines):**
   - Explicitly lists **Sanford (32771)** under **Seminole County** alongside free electronics drop-off in Sorrento and scheduled free route pickup across Lake, Orange, and Seminole Counties.
   - Covers accepted computing, server, mobile, office, entertainment, audio, and storage equipment, storage media separation and wiping or destruction with reasonable effort, the four device count tiers (1-5, 6-15, 16-50, and 50+ items), booking reference ID, downloadable `.ICS` calendar file, `(321) 396-2008`, and `/#book`.
2. **`domains/onlinerecycle.net/site/blog/what-happens-at-a-free-electronics-drop-off-in-sorrento.html` (read in full, 240 lines):**
   - Covers OnlineRecycle.net's only drop-off location in Sorrento, including nine daily 30-minute drop-off windows between 8:00 AM and 5:30 PM Monday through Sunday, the four intake tiers (`1-5 items`, `6-15 items`, `16-50 items`, `50+ items`), booking reference ID and calendar file, accepted equipment, storage handling, and the free route pickup alternative across Lake, Orange, and Seminole Counties (five daily 2-hour windows between 8:00 AM and 6:00 PM).
3. **Prior Town-Post Consolidation (PR `#571`, commit `b8c00e6454`):**
   - Merged PR `#571` (`[2026-11-26] OnlineRecycle: fold the town posts into one service-area page`) deliberately consolidated all eleven per-town posts into `towns-we-pick-up-from.html`.
   - That consolidation archived `domains/onlinerecycle.net/archive/town-posts-2026-11-26/where-to-recycle-old-computers-in-sanford-florida.html` (also read in full, 236 lines) and added an HTTP `301` redirect in `ops/domains-server/server.mjs` (lines 86 and 91) from `/blog/where-to-recycle-old-computers-in-sanford-florida.html` to `/blog/towns-we-pick-up-from.html`.
4. **Site Ground Truth (`domains/onlinerecycle.net/site/index.html`, `service-areas.html`, `areas/seminole-county/index.html`):**
   - `onlinerecycle.net` does not operate a drop-off location in Sanford. Its only drop-off location is in Sorrento, while Sanford (32771) is served through free scheduled Seminole County route pickup or Sorrento drop-off.
   - Adding a new Sanford post would duplicate `towns-we-pick-up-from.html` and `what-happens-at-a-free-electronics-drop-off-in-sorrento.html` and reverse merged PR `#571`.

## Inventory Checked

- **Existing blog folder (`domains/onlinerecycle.net/site/blog/`):** 154 HTML files total (153 posts plus `index.html`).
- **Open pull requests on `Trollz1004/ANTIGRAVITY`:** 47 open PRs audited.
  - 11 open PRs add a new OnlineRecycle blog post (`#1049`, `#1045`, `#1039`, `#1033`, `#1029`, `#1025`, `#1023`, `#1021`, `#1019`, `#1017`, `#1015`).
  - 12 open PRs are OnlineRecycle duplicate-check reports (`#1059`, `#1057`, `#1055`, `#1053`, `#1051`, `#1047`, `#1043`, `#1041`, `#1037`, `#1035`, `#1031`, `#1027`).
  - None of the open pull requests adds a Sanford blog post.

## Untouched Protected Files

- `domains/onlinerecycle.net/site/blog/` (no post added or edited)
- `domains/onlinerecycle.net/site/blog/index.html`
- `domains/onlinerecycle.net/site/sitemap.xml`
- `tests/onlinerecycle-blog.test.mjs`
