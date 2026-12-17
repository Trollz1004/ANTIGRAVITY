# OnlineRecycle Audit: Digital Cameras and Camcorders Guide Blocked by Accepted List

Date: 2026-12-17
Branch: `ai/inbox/idle-recycle-howto-20261217-1106`
Topic: `recycling old digital cameras and camcorders in central florida`
Lead role: `engineering-technical-writer` (Technical Writer)
Companions: `testing-reality-checker` (Reality Checker), `engineering-minimal-change-engineer` (Minimal Change Engineer)

## Result

Stopped without adding a blog post under `domains/onlinerecycle.net/site/blog/`. Neither `digital cameras` nor `camcorders` appears on the accepted equipment list in `domains/onlinerecycle.net/site/index.html` (or in `about.html` or `service-areas.html`).

Per ticket rules 1 and 3 ("what must be on the home page's list of accepted items is every item you name in the post", "Never name a kind of device, part or supply the home page does not list", "Never add an item, accessory, condition or handling step the home page does not name") and `AGENTS.md` ("When a rule blocks you, stop and say so in your pull request or report. Never work around it."), a guide about recycling old digital cameras and camcorders cannot be published until those items are listed on `domains/onlinerecycle.net/site/index.html`.

In addition, the ticket requires at least a third of the guide to describe a specific business type and its accepted items from `index.html`, and directs the lane to stop if it cannot write that much that is specific using only home page items. This topic is a device-type search query for two unlisted devices rather than a business type.

## Inventory Checked

1. Branch synced to `origin/main` via fast-forward (`a0e5c6aebd..4be5479923`).
2. Audited all 227 published blog posts (228 `.html` files including `index.html`) in `domains/onlinerecycle.net/site/blog/`. None covers recycling digital cameras or camcorders.
3. Audited all 18 open pull requests on `Trollz1004/ANTIGRAVITY` (`#1257`, `#1255`, `#1253`, `#1251`, `#1249`, `#1247`, `#1245`, `#1243`, `#1241` for OnlineRecycle, plus dateapp PRs and `#1003`). None covers digital cameras or camcorders.
4. Read the closest existing posts in full:
   - `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-small-photography-studio.html` (lists only accepted studio computing, drive, monitor, printer, networking, audio, disc, and console hardware from `index.html`; never names cameras or lenses).
   - `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-small-video-production-or-editing-studio.html` (lists only accepted computing, workstation, monitor, printer, networking, drive, and cable hardware from `index.html`; never names cameras or camcorders).
   - `domains/onlinerecycle.net/site/blog/how-to-recycle-phones-and-tablets-in-central-florida.html` (device guide template reference).
5. Audited `domains/onlinerecycle.net/site/index.html`, `domains/onlinerecycle.net/site/about.html`, and `domains/onlinerecycle.net/site/service-areas.html` for `camera`, `camcorder`, `dslr`, `mirrorless`, `lens`, `sd card`, `memory card`, `vhs`, `tape`, `tripod`, `film`, `photo`, and `video`:
   - Zero matches for `camera`, `camcorder`, `dslr`, `mirrorless`, `lens`, `sd card`, `memory card`, `vhs`, `tape`, `tripod`, or `film`.
   - `photo` appears once in `about.html` line 186 only as the verb "photographed" ("Devices are logged, photographed, and reviewed...").
   - `video` appears in `index.html` and `service-areas.html` only in "video game discs" and "video games".
   - The FAQ catch-all in `index.html` says "most other consumer or office electronics. If it plugs in or has a battery, book a slot or ask us," which does not list digital cameras or camcorders on the accepted items list required by ticket rules 1 and 3.
6. Matches prior blocked-by-accepted-list precedent in closed PRs `#1076`, `#1080`, `#1084`, and `#1088`.

## Files Touched

- Added `docs/reports/2026-12-17-onlinerecycle-digital-cameras-and-camcorders-audit.md` (single report file per kitchen rule 3a).
- Left `domains/onlinerecycle.net/site/blog/`, `domains/onlinerecycle.net/site/blog/index.html`, `domains/onlinerecycle.net/site/sitemap.xml`, `tests/onlinerecycle-blog.test.mjs`, and all agent files untouched.

## Next Step to Unblock

If Josh wants OnlineRecycle.net to publish a guide for digital cameras and camcorders, add those device types to the accepted equipment list in `domains/onlinerecycle.net/site/index.html` (and `domains/onlinerecycle.net/site/service-areas.html`) first, then re-queue this topic. Otherwise, close this PR without merging and retire the topic from the queue.
