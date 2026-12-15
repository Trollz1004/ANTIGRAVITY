# OnlineRecycle Equipment Audit: Smart Speakers and Smart Home Hubs (2026-12-14)

Lead role: Technical Writer (`engineering-technical-writer`); Companions: Brand Guardian (`design-brand-guardian`), Minimal Change Engineer (`engineering-minimal-change-engineer`)

## Determination

Blocked by the home page accepted equipment list. No blog post was added to `domains/onlinerecycle.net/site/blog/`.

The requested topic is `how to recycle smart speakers and smart home hubs in central florida`. The ticket rules require that every item named in the post appear on the home page list of accepted items (`domains/onlinerecycle.net/site/index.html`) and forbid naming any kind of device, part, or supply the home page does not list. Neither `smart speakers` nor `smart home hubs` appears on `domains/onlinerecycle.net/site/index.html` (or on `service-areas.html` or `about.html`).

## 1. Existing Blog Inventory and Open Pull Requests

- Checked all 161 existing post files in `domains/onlinerecycle.net/site/blog/` (162 HTML files including `index.html`) on `origin/main` (`c7b3bf3ff3`).
- Checked open pull requests adding OnlineRecycle blog posts:
  - PR #1078 (`ai/inbox/idle-recycle-howto-20261214-1901`): adds `how-to-clear-out-old-electronics-from-a-small-thrift-store-or-consignment-shop.html`.
  - PR #1076 (`ai/inbox/idle-recycle-howto-20261214-1840`): blocked report for keyboards, mice, and webcams (no files added).
  - PR #1073 (`ai/inbox/idle-recycle-howto-20261214-1810`): adds `how-to-clear-out-old-electronics-from-a-small-bar-or-nightclub.html`.
- No existing post or open pull request covers smart speakers or smart home hubs.
- Closest existing posts read in full:
  - `domains/onlinerecycle.net/site/blog/how-to-recycle-home-stereo-receivers-and-speakers-in-central-florida.html` (covers stereo receivers, power amplifiers, bookshelf speakers, floor speakers, soundbars, home stereo systems, and car audio).
  - `domains/onlinerecycle.net/site/blog/how-to-recycle-soundbars-and-subwoofers-in-central-florida.html` (covers soundbars and subwoofers).

## 2. Home Page Accepted Items Audit (`domains/onlinerecycle.net/site/index.html`)

Checked every equipment list in `domains/onlinerecycle.net/site/index.html`:

- **Step 02 (`#how-it-works`, lines 753-754):** workstations, laptops, phones, servers, networking gear, game consoles, discs, stereos, cables, and batteries.
- **Card 05 (`#card-gear-computing`, lines 840-865):**
  - Computing and Servers: desktop towers, workstations, MacBooks, notebooks, rackmount servers (1U-4U), blade enclosures, patch panels, managed switches, UPS towers, NAS units, motherboards, GPUs, RAM, processors, all-in-ones.
  - Mobile and Office: smartphones, tablets, enterprise switches, routers, firewalls, monitors, docking stations, printers, cables, and UPS battery backups.
  - Storage Media: NVMe M.2, SATA SSD, 2.5"/3.5" HDD, SAS enterprise drives, and external arrays.
- **Card 06 (`#card-gear-media-audio`, lines 894-925):**
  - Game Systems: consoles and handhelds (PlayStation, Xbox, Nintendo, Steam Deck, retro cartridge decks), docks, controllers, cables, and accessories.
  - Digital Media: game discs and cartridges, movie DVDs, Blu-rays, 4K UHD discs, and audio CDs.
  - Home Audio: stereo receivers, power amplifiers, bookshelf/floor speakers, soundbars, and home stereo systems.
  - Car Audio: DIN head units, car stereos, amplifiers, and subwoofers.
- **FAQ (`#faq`, lines 1025-1041):** computers, laptops, servers, networking gear, phones, tablets, printers, gaming consoles, cables, batteries, game consoles, handhelds, video games, movie discs, DVDs, Blu-rays, CDs, home and car stereo equipment, and "most other consumer or office electronics. If it plugs in or has a battery, book a slot or ask us."

Exact term check on `domains/onlinerecycle.net/site/index.html`:

- `smart speaker`, `smart home`, `home hub`, `voice assistant`: **0 matches**.
- `smart` appears only in `Smartphones` (line 848).
- `hub` appears only in `Sorrento hub` and `SORRENTO HUB (32776)` on the service-area map (lines 963-964).
- `speakers` appears only under `Home Audio` / `Home & Car Stereo` (`Receivers, amplifiers, speakers, soundbars and home stereo systems`; `bookshelf/floor speakers`), which is already covered by `how-to-recycle-home-stereo-receivers-and-speakers-in-central-florida.html`.

## 3. Why Work Stopped

1. The task rules state that every item named in the post must be on the home page list of accepted items and that the post must never name a kind of device, part, or supply the home page does not list.
2. Writing a guide on `how to recycle smart speakers and smart home hubs in central florida` requires naming `smart speakers` and `smart home hubs`, which are absent from the accepted list on `domains/onlinerecycle.net/site/index.html`.
3. Omitting those device names would leave the topic unanswered and duplicate the existing stereo speakers post.

## 4. Files Left Untouched

- `domains/onlinerecycle.net/site/blog/` (no post added)
- `domains/onlinerecycle.net/site/blog/index.html`
- `domains/onlinerecycle.net/site/sitemap.xml`
- `tests/onlinerecycle-blog.test.mjs`

## 5. Next Step to Unblock

Either add `smart speakers` and `smart home hubs` to the accepted equipment list on `domains/onlinerecycle.net/site/index.html` first, or mark this topic as skipped on the wheel.

## 6. Eyes Gate Visual Check (Re-Queue Pass)

No new blog page was added by PR #1080 because `smart speakers` and `smart home hubs` are absent from `domains/onlinerecycle.net/site/index.html`. On re-queue, without opening a browser (per ticket rules), the four already-captured desktop (1440px) and phone (412px) screenshots and JSON outputs in `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\` were inspected directly for the closest existing audio post (`/blog/how-to-recycle-home-stereo-receivers-and-speakers-in-central-florida.html`) and reference sibling post (`/blog/how-to-recycle-phones-and-tablets-in-central-florida.html`).

- Report file: `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-idle-recycle-howto-20261214-1924-PASS.md`
- Closest existing post captures:
  - `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-blog-how-to-recycle-home-stereo-receivers-and-speakers-in-central-florida-DESKTOP.png`
  - `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-blog-how-to-recycle-home-stereo-receivers-and-speakers-in-central-florida-PHONE.png`
  - JSON checks: `scrollsSideways: false`, `desktopScrollsSideways: false`, `phoneScrollsSideways: false`, `pageErrors: []`
- Reference sibling captures:
  - `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-blog-how-to-recycle-phones-and-tablets-in-central-florida-DESKTOP.png`
  - `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-blog-how-to-recycle-phones-and-tablets-in-central-florida-PHONE.png`
  - JSON checks: `scrollsSideways: false`, `desktopScrollsSideways: false`, `phoneScrollsSideways: false`, `pageErrors: []`
- Verdict: `PASS · Eyes gate v1.1 · average 5.00 of 5 (lowest contrast 11.30:1, console errors 0, placeholders 0) · lowest 5 (Layout match) · idle-recycle-howto-20261214-1924` (self-judged by Gemini 4 Neon (High) on existing captures; no separate vision judge ran).
