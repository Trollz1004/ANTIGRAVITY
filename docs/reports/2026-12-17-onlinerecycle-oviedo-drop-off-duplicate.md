# OnlineRecycle How-To Duplicate Audit: Where to Drop Off Old Electronics in Oviedo

- Date: 2026-12-17
- Branch: `ai/inbox/idle-recycle-howto-20261217-1127`
- Topic: `where to drop off old electronics in oviedo`
- Outcome: **Stopped; no new blog post added.** The topic is already covered on `onlinerecycle.net`, town posts were consolidated in PR `#571`, and this topic is a town/location query rather than a specific kind of business.

## Existing Posts Covering This Topic (Read in Full)

1. `domains/onlinerecycle.net/site/blog/towns-we-pick-up-from.html` ("Towns We Pick Up From in Central Florida")
   - Explicitly lists **Oviedo (32765)** under **Seminole County**.
   - Covers free electronics drop-off in Sorrento, scheduled free route pickup across Lake, Orange, and Seminole Counties, accepted equipment, storage media separation and wiping or destruction with reasonable effort, the four device count tiers (`1 to 5`, `6 to 15`, `16 to 50`, `50+`), booking reference ID, downloadable `.ICS` calendar file, `(321) 396-2008`, and `/#book`.
2. `domains/onlinerecycle.net/site/blog/what-happens-at-a-free-electronics-drop-off-in-sorrento.html` ("What Happens at a Free Electronics Drop-Off in Sorrento")
   - Covers the sole drop-off location operated by OnlineRecycle.net (Sorrento, Florida), including the nine daily 30-minute Sorrento drop-off windows (8:00 AM to 5:30 PM, Mon-Sun), five daily 2-hour pickup windows across Lake, Orange, and Seminole Counties, the four item tiers, storage drive handling, and material processing.
3. `domains/onlinerecycle.net/site/blog/how-booking-works-for-free-electronics-recycling.html` ("How Booking Works for Free Electronics Recycling")
   - Covers choosing between free drop-off in Sorrento and free pickup across Lake, Orange, and Seminole Counties, booking windows, batch tiers, storage handling, booking reference ID, and calendar file.

## Supporting Site Pages and Consolidation Precedent

- **No Oviedo drop-off site exists on `onlinerecycle.net`**: `domains/onlinerecycle.net/site/index.html` offers free drop-off in Sorrento and free route pickup across Lake, Orange, and Seminole Counties.
- **Service-area pages**: `domains/onlinerecycle.net/site/service-areas.html` and `domains/onlinerecycle.net/site/areas/seminole-county/index.html` both explicitly list **Oviedo (32765)** under Seminole County alongside Sorrento drop-off.
- **PR `#571` consolidation (`[2026-11-26] OnlineRecycle: fold the town posts into one service-area page`)**: Intentionally archived all eleven per-town posts under `domains/onlinerecycle.net/archive/town-posts-2026-11-26/`, specifically including `where-to-recycle-old-computers-in-oviedo-florida.html`, folded them into `domains/onlinerecycle.net/site/blog/towns-we-pick-up-from.html`, and added a permanent HTTP `301` redirect in `ops/domains-server/server.mjs` (line 85) from `/blog/where-to-recycle-old-computers-in-oviedo-florida.html` to `/blog/towns-we-pick-up-from.html`.
- **Duplicate-stop precedent**: Closed PR `#1047` (Lake Mary drop-off) and closed PR `#1055` (Oviedo recycling benefits, closed by head chef on 2026-12-14) confirmed that per-town OnlineRecycle queries repeat `towns-we-pick-up-from.html` and should stop with a report only.
- **Business-specificity gate**: The ticket requires at least one third of the guide to be specific to a kind of business (which home-page-listed items it usually has, where they pile up, and when they get replaced) and directs to stop if that cannot be written. A town drop-off query ("where to drop off old electronics in oviedo") is a location query, not a kind of business.

## Inventory Checked (After Merging `origin/main` at `4be5479923`)

- Existing files under `domains/onlinerecycle.net/site/blog/`: **228** total files (**227** blog posts plus `index.html`).
- Open pull requests on `Trollz1004/ANTIGRAVITY`: **20** total open PRs, of which **10** touch OnlineRecycle blog or audit paths:
  - `#1258` (`docs/reports/2026-12-17-onlinerecycle-digital-cameras-and-camcorders-audit.md`)
  - `#1257` (`docs/reports/2026-12-17-onlinerecycle-apartment-condo-season-howto-duplicate.md`)
  - `#1255` (`domains/onlinerecycle.net/site/blog/how-to-clear-out-old-laptops-from-a-small-scrap-metal-yard-office.html`)
  - `#1253` (`domains/onlinerecycle.net/site/blog/how-to-clear-out-old-tablets-from-a-small-ice-manufacturing-plant.html`)
  - `#1251` (`domains/onlinerecycle.net/site/blog/how-to-clear-out-old-desktops-from-a-small-spice-and-tea-shop.html`)
  - `#1249` (`domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-small-seafood-market.html`)
  - `#1247` (`domains/onlinerecycle.net/site/blog/how-to-clear-out-old-phones-from-a-small-farmers-market-management-office.html`)
  - `#1245` (`domains/onlinerecycle.net/site/blog/how-to-clear-out-old-printers-from-a-small-billiards-hall.html`)
  - `#1243` (`domains/onlinerecycle.net/site/blog/how-to-clear-out-old-laptops-from-a-small-tennis-club.html`)
  - `#1241` (`domains/onlinerecycle.net/site/blog/how-to-clear-out-old-tablets-from-a-small-fencing-club.html`)
- None of the open PRs adds an Oviedo post.

## Recommendation

Close this pull request without merging (matching duplicate-stop precedent `#1055` and `#1047`) and mark the Oviedo drop-off topic line skipped in the topic queue so it does not re-queue.
