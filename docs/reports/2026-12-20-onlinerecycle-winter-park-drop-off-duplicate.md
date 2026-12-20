# OnlineRecycle Duplicate Audit: Where to Drop Off Old Electronics in Winter Park (2026-12-20)

Lead role: `marketing-content-creator` (Content Creator). Companions: `marketing-seo-specialist` (SEO Specialist), `testing-reality-checker` (Reality Checker).

## Result

Stopped without adding a new blog post under `domains/onlinerecycle.net/site/blog/`. Existing published posts and service-area pages already cover "where to drop off old electronics in winter park", merged pull request `#571` deliberately folded the earlier Winter Park post into `towns-we-pick-up-from.html` with a permanent redirect, and the topic is a town query rather than a kind of business.

## 1. Existing Blog Posts and Open Pull Requests Audited

- Audited all **239** blog post files (240 files including `index.html`) under `domains/onlinerecycle.net/site/blog/`.
- Audited all **47** open pull requests on `Trollz1004/ANTIGRAVITY` (19 on `ai/inbox/idle-recycle-howto-*` branches). Two open pull requests add an OnlineRecycle blog post:
  - PR `#1350` (`ai/inbox/idle-recycle-howto-20261220-0333`): `domains/onlinerecycle.net/site/blog/where-to-drop-off-old-electronics-from-cassadaga.html`
  - PR `#1307` (`ai/inbox/idle-recycle-howto-20261219-0813`): `domains/onlinerecycle.net/site/blog/how-to-get-rid-of-old-electronics-from-your-home-without-breaking-the-bank.html`
- None of the open pull requests adds a Winter Park post.

## 2. Closest Existing Posts Read in Full

1. **`domains/onlinerecycle.net/site/blog/towns-we-pick-up-from.html`** ("Towns We Pick Up From in Central Florida"):
   - Explicitly lists **Winter Park (32789)** under **Orange County** (line 99).
   - Covers free electronics drop-off in Sorrento, scheduled free route pickup across Lake, Orange, and Seminole Counties, accepted equipment, storage drive wiping or destruction with reasonable effort, the four device count tiers (1 to 5, 6 to 15, 16 to 50, 50+), booking reference ID, downloadable `.ICS` calendar file, `(321) 396-2008`, and `/#book`.
2. **`domains/onlinerecycle.net/site/blog/what-happens-at-a-free-electronics-drop-off-in-sorrento.html`** ("What Happens at a Free Electronics Drop-Off in Sorrento"):
   - Covers OnlineRecycle.net's sole drop-off location in Sorrento (nine daily 30-minute drop-off windows between 8:00 AM and 5:30 PM, Monday through Sunday), intake sorting, storage drive handling, and scheduled free route pickup across Lake, Orange, and Seminole Counties (five daily 2-hour pickup windows between 8:00 AM and 6:00 PM).
3. **`domains/onlinerecycle.net/site/blog/how-booking-works-for-free-electronics-recycling.html`** ("How Booking Works for Free Electronics Recycling"):
   - Covers choosing Sorrento drop-off or tri-county pickup, the four quantity tiers, storage handling, booking reference ID, and calendar file.

## 3. Prior Consolidation Decision and Service-Area Coverage

- `domains/onlinerecycle.net/site/index.html`, `domains/onlinerecycle.net/site/service-areas.html`, and `domains/onlinerecycle.net/site/areas/orange-county/index.html` confirm that OnlineRecycle.net operates free drop-off in Sorrento only and serves **Winter Park (32789)** via scheduled free Orange County route pickup.
- Merged PR `#571` (`[2026-11-26] OnlineRecycle: fold the town posts into one service-area page`) deliberately archived all eleven individual town blog posts—specifically including `domains/onlinerecycle.net/archive/town-posts-2026-11-26/where-to-recycle-old-computers-in-winter-park-florida.html`—into `domains/onlinerecycle.net/site/blog/towns-we-pick-up-from.html` and added a permanent HTTP `301` redirect in `ops/domains-server/server.mjs` (line 88) for `where-to-recycle-old-computers-in-winter-park-florida` to `/blog/towns-we-pick-up-from.html`.
- Head chef precedent on closed PR `#1260` (Oviedo drop-off, 2026-12-17) and closed PR `#1047` (Lake Mary drop-off, 2026-12-14) confirmed that covered town drop-off queries stop as report-only pull requests without adding a new post.

## 4. Business-Specific Rule Check

- The ticket also requires at least one third of the guide to be specific to a kind of business (which home-page-listed items it usually has, where they pile up, and when they get replaced) and directs to stop if that cannot be written.
- "where to drop off old electronics in winter park" is a city/location query already covered by `towns-we-pick-up-from.html`, not a kind of business.

## 5. Eyes gate (existing covering page)

Re-queued after the judge check failed for a missing Eyes gate PASS report. No new page was added. The capture is the existing covering post.

Command: `node ops/eyes/shoot-page.mjs --site onlinerecycle.net --route "//blog/towns-we-pick-up-from.html" --out "%USERPROFILE%/antigravity/.fable-kitchen/for-josh" --name eyes-winter-park-towns-pickup`

PASS · Eyes gate v1.1 · average 5.00 of 5 (lowest contrast 11.30:1, console errors 0, placeholders 0) · lowest 5 (Layout match) · idle-recycle-howto-20261220-0353

Desktop (1440px): dark carbon-fibre chrome, gold borders, h1 "Towns We Pick Up From in Central Florida", Orange County list includes Winter Park (32789), yellow "Schedule Drop-Off or Free Pickup" button, footer STOP 06 / 06. Phone (412px): cards stack, Winter Park still listed, no sideways scroll, not a 404.

```json
{
  "route": "//blog/towns-we-pick-up-from.html",
  "finalPath": "//blog/towns-we-pick-up-from.html",
  "phoneFinalPath": "//blog/towns-we-pick-up-from.html",
  "selector": "main",
  "scrollsSideways": false,
  "desktopScrollsSideways": false,
  "phoneScrollsSideways": false,
  "pageErrors": [],
  "desktopPicture": "%USERPROFILE%\\antigravity\\.fable-kitchen\\for-josh\\eyes-winter-park-towns-pickup-DESKTOP.png",
  "phonePicture": "%USERPROFILE%\\antigravity\\.fable-kitchen\\for-josh\\eyes-winter-park-towns-pickup-PHONE.png"
}
```

Full PASS report: `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-idle-recycle-howto-20261220-0353-PASS.md`.

## 6. Recommendation

Close this pull request without merging and skip per-town Winter Park drop-off prompts in the queue so PR `#571`'s town-post consolidation stays intact.
