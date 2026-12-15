# OnlineRecycle Equipment Audit: E-Readers and Smartwatches (2026-12-14)

Lead role: Technical Writer (`engineering-technical-writer`); Companions: Brand Guardian (`design-brand-guardian`), Minimal Change Engineer (`engineering-minimal-change-engineer`)

## Determination

Blocked by the home page accepted equipment list. No blog post was added to `domains/onlinerecycle.net/site/blog/`.

The requested topic is `how to recycle e-readers and smartwatches in central florida`. The ticket rules require every item named in the post to appear on the home page list of accepted items (`domains/onlinerecycle.net/site/index.html`) and forbid naming any kind of device, part, or supply the home page does not list. Neither `e-readers` nor `smartwatches` appears on `domains/onlinerecycle.net/site/index.html`, `domains/onlinerecycle.net/site/service-areas.html`, or `domains/onlinerecycle.net/site/about.html`.

## 1. Existing Blog Inventory and Open Pull Requests

- Merged `origin/main` (`c7b3bf3ff3`) before checking inventory.
- Checked all 161 existing post files in `domains/onlinerecycle.net/site/blog/` (162 HTML files including `index.html`).
- Checked open pull requests adding or auditing OnlineRecycle blog posts:
  - PR #1090 (`ai/inbox/idle-recycle-howto-20261214-2109`): adds `how-to-clear-out-old-electronics-from-a-small-farm-supply-or-feed-store.html`.
  - PR #1088 (`ai/inbox/idle-recycle-howto-20261214-2048`): blocked audit for streaming boxes and sticks (`docs/reports/2026-12-14-onlinerecycle-streaming-boxes-and-sticks-audit.md`).
  - PR #1086 (`ai/inbox/idle-recycle-howto-20261214-2027`): adds `how-to-clear-out-old-electronics-from-a-small-jewelry-store.html`.
  - PR #1084 (`ai/inbox/idle-recycle-howto-20261214-2006`): blocked audit for security cameras and DVR recorders (`docs/reports/2026-12-14-onlinerecycle-security-cameras-and-dvr-recorders-audit.md`).
  - PR #1082 (`ai/inbox/idle-recycle-howto-20261214-1945`): adds `how-to-clear-out-old-electronics-from-a-small-pawn-shop.html`.
  - PR #1080 (`ai/inbox/idle-recycle-howto-20261214-1924`): blocked audit for smart speakers and smart home hubs (`docs/reports/2026-12-14-onlinerecycle-smart-speakers-and-smart-home-hubs-audit.md`).
  - PR #1078 (`ai/inbox/idle-recycle-howto-20261214-1901`): adds `how-to-clear-out-old-electronics-from-a-small-thrift-store-or-consignment-shop.html`.
  - PR #1076 (`ai/inbox/idle-recycle-howto-20261214-1840`): blocked report for keyboards, mice, and webcams.
  - PR #1073 (`ai/inbox/idle-recycle-howto-20261214-1810`): adds `how-to-clear-out-old-electronics-from-a-small-bar-or-nightclub.html`.
- No existing post or open pull request covers e-readers or smartwatches.
- Closest existing posts read in full:
  - `domains/onlinerecycle.net/site/blog/how-to-recycle-phones-and-tablets-in-central-florida.html` (covers smartphones and tablets, charging cables, power adapters, and intake storage handling; never names e-readers or smartwatches).
  - `domains/onlinerecycle.net/site/blog/how-to-factory-reset-a-phone-or-tablet-before-recycling-it.html` (covers backing up, signing out, and resetting phones and tablets; never names e-readers or smartwatches).

## 2. Home Page Accepted Items Audit (`domains/onlinerecycle.net/site/index.html`)

Checked every equipment list in `domains/onlinerecycle.net/site/index.html`:

- **Step 02 (`#how-it-works`, lines 753-754):** workstations, laptops, phones, servers, networking gear, game consoles, discs, stereos, cables, and batteries.
- **Card 05 (`#card-gear-computing`, lines 840-865):**
  - Computing and Servers: desktop towers, workstations, MacBooks, notebooks, rackmount servers (1U-4U), blade enclosures, patch panels, managed switches, UPS towers, NAS units, motherboards, GPUs, RAM, processors, all-in-ones, and engineering workstations.
  - Mobile and Office: smartphones, tablets, enterprise switches, routers, firewalls, monitors, docking stations, printers, cables, and UPS battery backups.
  - Storage Media: NVMe M.2, SATA SSD, 2.5"/3.5" HDD, SAS enterprise drives, and external arrays.
- **Card 06 (`#card-gear-media-audio`, lines 895-925):**
  - Game Systems: consoles and handhelds (PlayStation, Xbox, Nintendo, Steam Deck, retro cartridge decks), docks, controllers, cables, and accessories.
  - Digital Media: game discs and cartridges, movie DVDs, Blu-rays, 4K UHD discs, and audio CDs.
  - Home Audio: stereo receivers, power amplifiers, bookshelf/floor speakers, soundbars, and home stereo systems.
  - Car Audio: DIN head units, car stereos, amplifiers, and subwoofers.
- **FAQ (`#faq`, lines 1025-1042):** computers, laptops, servers, networking gear, phones, tablets, printers, gaming consoles, cables, batteries, game consoles, handhelds, video games, movie discs, DVDs, Blu-rays, CDs, home and car stereo equipment, and a general ask-us line ("most other consumer or office electronics. If it plugs in or has a battery, book a slot or ask us").

Exact term search across `domains/onlinerecycle.net/site/index.html`, `domains/onlinerecycle.net/site/service-areas.html`, and `domains/onlinerecycle.net/site/about.html`:

- `e-reader`, `ereader`, `reader`, `kindle`, `nook`, `kobo`, `smartwatch`, `smart watch`, `watch`, `wearable`, `fitness`, `tracker`, `fitbit`, `garmin`: **0 matches**.
- `smart` appears only inside `Smartphones` (`index.html:848`, `service-areas.html:257`).

## 3. Why Work Stopped

1. Ticket rule 1 states: "what must be on the home page's list of accepted items is every item you name in the post."
2. Ticket rule 3 states: "Never name a kind of device, part or supply the home page does not list."
3. Additional ticket guidance states: "Never add an item, accessory, condition or handling step the home page does not name."
4. Writing a guide on `how to recycle e-readers and smartwatches in central florida` requires naming `e-readers` and `smartwatches`, which are not on `domains/onlinerecycle.net/site/index.html`. Omitting them would fail to answer the requested topic and duplicate `how-to-recycle-phones-and-tablets-in-central-florida.html`.
5. Kitchen rule 3a (`%USERPROFILE%\antigravity\.fable-kitchen\orders\RULES.md`) states: "Every ticket ends in a pull request, and its link is in your final answer. The wheel counts a ticket without one as failed. A ticket that only reads writes its report as one file in the pull request."

This matches prior blocked audits on the same boundary (`docs/reports/2026-11-26-onlinerecycle-dvd-bluray-players-and-discs-audit.md`, PR #1076, PR #1080, PR #1084, and PR #1088).

## 4. Files Left Untouched

- `domains/onlinerecycle.net/site/blog/` (no post added)
- `domains/onlinerecycle.net/site/blog/index.html`
- `domains/onlinerecycle.net/site/sitemap.xml`
- `tests/onlinerecycle-blog.test.mjs`

## 5. What Would Unblock This Post

If Josh wants OnlineRecycle.net to publish a guide for e-readers and smartwatches, add `e-readers` and `smartwatches` to the accepted equipment list in `domains/onlinerecycle.net/site/index.html` (and `domains/onlinerecycle.net/site/service-areas.html`) first, then re-run this blog post ticket.

## 6. Re-Queue Visual Template Check (Eyes Gate)

- No new blog page was added by PR #1092, and no browser was opened per ticket instructions.
- On re-queue, inspected the four already-captured desktop (1440px) and phone (412px) screenshots and both JSON capture files in `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\` for two existing OnlineRecycle device posts (`/blog/how-to-recycle-computer-monitors-in-central-florida.html` and `/blog/how-to-recycle-phones-and-tablets-in-central-florida.html`).
- Both captures report `scrollsSideways: false`, `desktopScrollsSideways: false`, `phoneScrollsSideways: false`, and `pageErrors: []`. CSS tokens in `domains/onlinerecycle.net/site/styles.css` confirm `#f4f1ea` text on `#0a0b0d` background (~17.3:1) and `#ffd21e` accent on `#1a1e25` elevated panel (~11.30:1).
- Wrote the self-judged Eyes gate report with full limits documented to `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-idle-recycle-howto-20261214-2131-PASS.md`.
