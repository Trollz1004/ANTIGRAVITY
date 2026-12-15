# OnlineRecycle Equipment Audit: Streaming Boxes and Sticks (2026-12-14)

Lead role: Technical Writer (`engineering-technical-writer`); Companions: Brand Guardian (`design-brand-guardian`), Minimal Change Engineer (`engineering-minimal-change-engineer`)

## Determination

Blocked by the home page accepted equipment list. No blog post was added to `domains/onlinerecycle.net/site/blog/`.

The requested topic is `how to recycle streaming boxes and sticks in central florida`. Ticket rule 1 requires that every item named in the post appear on the home page list of accepted items (`domains/onlinerecycle.net/site/index.html`). Ticket rule 3 forbids naming any kind of device, part, or supply the home page does not list. Neither `streaming boxes` nor `streaming sticks` (nor `media player`, `media box`, `set-top`, `dongle`, `Roku`, `Fire TV`, `Apple TV`, or `Chromecast`) appears anywhere on `domains/onlinerecycle.net/site/index.html`, `domains/onlinerecycle.net/site/service-areas.html`, or `domains/onlinerecycle.net/site/about.html`.

Unlike a business-type or situation cleanout guide (such as the existing guide for a home podcast or streaming setup, which names only accepted computing, console, audio, and networking items from `index.html`), this topic names two specific device types directly. Writing the requested post would require naming devices absent from the home page accepted list, while omitting them would leave the topic unanswered.

## 1. Existing Blog Inventory and Open Pull Requests

- Checked all 161 existing post files in `domains/onlinerecycle.net/site/blog/` (162 HTML files including `index.html`) after fast-forwarding to `origin/main` (`c7b3bf3ff3`).
- Checked open pull requests related to OnlineRecycle blog posts:
  - PR #1086 (`ai/inbox/idle-recycle-howto-20261214-2027`): adds `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-small-jewelry-store.html`.
  - PR #1084 (`ai/inbox/idle-recycle-howto-20261214-2006`): blocked equipment audit for security cameras and DVR recorders (`docs/reports/2026-12-14-onlinerecycle-security-cameras-and-dvr-recorders-audit.md`).
  - PR #1082 (`ai/inbox/idle-recycle-howto-20261214-1945`): adds `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-small-pawn-shop.html`.
  - PR #1080 (`ai/inbox/idle-recycle-howto-20261214-1924`): blocked equipment audit for smart speakers and smart home hubs (`docs/reports/2026-12-14-onlinerecycle-smart-speakers-and-smart-home-hubs-audit.md`).
  - PR #1078 (`ai/inbox/idle-recycle-howto-20261214-1901`): adds `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-small-thrift-store-or-consignment-shop.html`.
  - PR #1076 (`ai/inbox/idle-recycle-howto-20261214-1840`): blocked report for keyboards, mice, and webcams (no files added).
  - PR #1073 (`ai/inbox/idle-recycle-howto-20261214-1810`): adds `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-small-bar-or-nightclub.html`.
- No existing post or open pull request covers recycling streaming boxes and sticks.
- Closest existing posts read in full:
  - `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-home-podcast-or-streaming-setup.html`: covers clearing out accepted desk hardware (computers, desktop towers, workstations, all-in-ones, laptops, MacBooks, notebooks, motherboards, GPUs, RAM, processors, monitors, docking stations, printers, cables, batteries, UPS battery backups, phones, tablets, game consoles, handhelds, controllers, discs, home and car audio, routers, firewalls, enterprise switches, rackmount servers, and NAS units). It never names streaming boxes or streaming sticks.
  - `domains/onlinerecycle.net/site/blog/how-to-recycle-blu-ray-and-dvd-players-in-central-florida.html`: covers Blu-ray players, DVD players, discs, and home stereo equipment.
  - `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-home-theater-or-game-room.html`: covers home audio, car audio, game consoles, handhelds, optical and cartridge media, and PC/networking gear. It never names streaming boxes or streaming sticks.

## 2. Home Page Accepted Items Audit (`domains/onlinerecycle.net/site/index.html`)

Checked every equipment list in `domains/onlinerecycle.net/site/index.html`:

- **Step 02 (`#how-it-works`, lines 753-754):** workstations, laptops, phones, servers, networking gear, game consoles, discs, stereos, cables, and batteries.
- **Card 05 (`#card-gear-computing`, lines 840-865):**
  - Computing and Servers: desktop towers, workstations, MacBooks, notebooks, rackmount servers (1U-4U), blade enclosures, patch panels, managed switches, UPS towers, NAS units, motherboards, GPUs, RAM, processors, all-in-ones, and engineering workstations.
  - Mobile and Office: smartphones, tablets, enterprise switches, routers, firewalls, monitors, docking stations, printers, cables, and UPS battery backups.
  - Storage Media: NVMe M.2, SATA SSD, 2.5"/3.5" HDD, SAS enterprise drives, and external arrays.
- **Card 06 (`#card-gear-media-audio`, lines 895-925):**
  - Game Systems: consoles and handhelds, controllers, cables, and accessories (PlayStation, Xbox, Nintendo, Steam Deck, retro cartridge decks, docks).
  - Digital Media: game discs and cartridges, movie DVDs, Blu-rays, 4K UHD discs, and audio CDs.
  - Home Audio: stereo receivers, power amplifiers, bookshelf/floor speakers, soundbars, and home stereo systems.
  - Car Audio: DIN head units, car stereos, amplifiers, and subwoofers.
- **FAQ (`#faq`, lines 1025-1042):** computers, laptops, servers, networking gear, phones, tablets, printers, gaming consoles, cables, batteries, game consoles, handhelds, video games, movie discs, DVDs, Blu-rays, CDs, and home and car stereo equipment, plus a general ask-us line ("most other consumer or office electronics. If it plugs in or has a battery, book a slot or ask us").

Exact term search across `domains/onlinerecycle.net/site/index.html`, `domains/onlinerecycle.net/site/service-areas.html`, and `domains/onlinerecycle.net/site/about.html`:

- `streaming`, `streaming box`, `streaming stick`, `roku`, `chromecast`, `fire tv`, `apple tv`, `set-top`, `dongle`, `media player`, `media box`: **0 matches**.
- `stream` appears only in `recycling streams` and `Material Streams`.
- `stick` appears only inside `Sticky Floating Header` HTML comments.

## 3. Why Work Stopped

1. Ticket rule 1 states: "what must be on the home page's list of accepted items is every item you name in the post."
2. Ticket rule 3 states: "Never name a kind of device, part or supply the home page does not list."
3. Additional ticket guidance states: "Never add an item, accessory, condition or handling step the home page does not name."
4. Kitchen rule 3a (`%USERPROFILE%\antigravity\.fable-kitchen\orders\RULES.md`) states: "Every ticket ends in a pull request, and its link is in your final answer. The wheel counts a ticket without one as failed. A ticket that only reads writes its report as one file in the pull request."

This matches prior blocked audits on the same boundary (`docs/reports/2026-11-26-onlinerecycle-dvd-bluray-players-and-discs-audit.md`, PR #1076, PR #1080, and PR #1084).

## 4. Files Left Untouched

- `domains/onlinerecycle.net/site/blog/` (no post added)
- `domains/onlinerecycle.net/site/blog/index.html`
- `domains/onlinerecycle.net/site/sitemap.xml`
- `tests/onlinerecycle-blog.test.mjs`

## 5. What Would Unblock This Post

If Josh wants OnlineRecycle.net to publish a guide for streaming boxes and sticks, add those device types to the accepted equipment list in `domains/onlinerecycle.net/site/index.html` (and `domains/onlinerecycle.net/site/service-areas.html`) first, then re-run this blog post ticket.

## 6. Re-Queue Visual Template Check (Eyes Gate)

- No new blog page was added by PR #1088, and no browser was opened per ticket instructions.
- On re-queue, inspected the four already-captured desktop (1440px) and phone (412px) screenshots and both JSON capture files in `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\` for two existing OnlineRecycle device posts (`/blog/how-to-recycle-computer-monitors-in-central-florida.html` and `/blog/how-to-recycle-phones-and-tablets-in-central-florida.html`).
- Both captures report `scrollsSideways: false`, `desktopScrollsSideways: false`, `phoneScrollsSideways: false`, and `pageErrors: []`. CSS tokens in `domains/onlinerecycle.net/site/styles.css` confirm `#f4f1ea` text on `#0a0b0d` background (~17.3:1) and `#ffd21e` accent on `#1a1e25` elevated panel (~11.30:1).
- Wrote the self-judged Eyes gate report with full limits documented to `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-idle-recycle-howto-20261214-2048-PASS.md`.
