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

## Re-Queue Blocker: Eyes Gate False Positive

This ticket was re-queued with `Judge check failed: missing Eyes gate PASS report for design-visual task.` No Eyes gate run was executed and no Eyes gate PASS report is fabricated or claimed for four verified reasons:

1. No UI, HTML, CSS, or visual screen file changed in PR `#1258`; only `docs/reports/2026-12-17-onlinerecycle-digital-cameras-and-camcorders-audit.md` is added.
2. The ticket explicitly forbids opening a browser (`Do not open a browser, do not use computer use, and do not search the web`).
3. `ops/eyes/README.md` documents that `ops/eyes/shoot-page.mjs` renders `domains/youandinotai.com/frontend` routes in headless Edge, not `onlinerecycle.net` static blog pages or Markdown audit reports.
4. `AGENTS.md` requires stopping and reporting honestly when a rule blocks a run rather than working around it or fabricating a gate report.

## Inventory Checked

1. Branch `ai/inbox/idle-recycle-howto-20261217-1106` verified current with `origin/main` (`4be5479923`).
2. Re-audited all 227 published blog posts (228 `.html` files including `index.html`) in `domains/onlinerecycle.net/site/blog/`. None covers recycling digital cameras or camcorders.
3. Re-audited open pull requests on `Trollz1004/ANTIGRAVITY` (including `#1258`, `#1257`, `#1255`, `#1253`, and earlier open PRs). None adds a post covering digital cameras or camcorders.
4. Read the closest existing posts in full:
   - `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-small-photography-studio.html` (lists only accepted studio computing, drive, monitor, printer, networking, audio, disc, and console hardware from `index.html`; never names cameras or lenses).
   - `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-small-video-production-or-editing-studio.html` (lists only accepted computing, workstation, monitor, printer, networking, drive, and cable hardware from `index.html`; never names cameras or camcorders).
   - `domains/onlinerecycle.net/site/blog/how-to-recycle-phones-and-tablets-in-central-florida.html` (device guide template reference).
5. Re-audited `domains/onlinerecycle.net/site/*.html` (`index.html`, `about.html`, `service-areas.html`, `terms.html`, `privacy.html`, `disclaimer.html`) for `camera`, `camcorder`, `dslr`, `mirrorless`, `lens`, `sd card`, `memory card`, `vhs`, `tape`, `tripod`, `film`, `photo`, and `video`:
   - Zero matches for `camera`, `camcorder`, `dslr`, `mirrorless`, `lens`, `sd card`, `memory card`, `vhs`, `tape`, `tripod`, or `film`.
   - `photo` appears only in `about.html` line 186 ("photographed") and `terms.html` line 160 ("photos").
   - `video` appears in `index.html` and `service-areas.html` only in "video game discs" and "video games".
   - The FAQ catch-all in `index.html` says "most other consumer or office electronics. If it plugs in or has a battery, book a slot or ask us," which does not list digital cameras or camcorders on the accepted items list required by ticket rules 1 and 3.
6. Matches prior blocked-by-accepted-list precedent in closed PRs `#1076`, `#1080`, `#1084`, and `#1088` and the honest Eyes-gate false-positive report precedent on PR `#1257`.

## Files Touched

- Added and updated `docs/reports/2026-12-17-onlinerecycle-digital-cameras-and-camcorders-audit.md` (single report file per kitchen rule 3a).
- Left `domains/onlinerecycle.net/site/blog/`, `domains/onlinerecycle.net/site/blog/index.html`, `domains/onlinerecycle.net/site/sitemap.xml`, `tests/onlinerecycle-blog.test.mjs`, and all agent files untouched.

## Next Step to Unblock

If Josh wants OnlineRecycle.net to publish a guide for digital cameras and camcorders, add those device types to the accepted equipment list in `domains/onlinerecycle.net/site/index.html` (and `domains/onlinerecycle.net/site/service-areas.html`) first, then re-queue this topic. Otherwise, close PR `#1258` without merging and retire the topic from the queue so the inbox runner does not keep re-queuing a Markdown-only blocked-topic audit against the `design-visual` Eyes gate.
