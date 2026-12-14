# OnlineRecycle Duplicate Check: What Happens to Data When You Recycle Old Electronics

- Date: 2026-12-14
- Branch: `ai/inbox/idle-recycle-howto-20261214-1535`
- Base: `origin/main` (`3ba6b6f6e5`)
- Result: Already covered. No new blog post was added.

## Reason for Stopping

Ticket instruction 1 states: "If a post already covers this topic under any wording, stop, say so in the pull request and name that post."

`domains/onlinerecycle.net/site/blog/what-happens-to-data-when-you-recycle-old-electronics.html` already exists on `origin/main` (added in commit `3b860ece23` on 2026-11-29 and refined in commit `730694b114`). I read all 240 lines in full.

- Title: `What Happens to Data When You Recycle Old Electronics | OnlineRecycle.net`
- Heading (`<h1>`): `What Happens to Data When You Recycle Old Electronics`
- Canonical URL: `https://onlinerecycle.net/blog/what-happens-to-data-when-you-recycle-old-electronics.html`
- Covered sections:
  - `Storage Media Is Separated at Intake`: free electronics drop-off in Sorrento and scheduled route pickup across Lake County, Orange County, and Seminole County; data-bearing drives separated at intake before refurbishment or parts recovery, from a single laptop to an office cleanout.
  - `Multi-Pass Erasure and Physical Destruction`: accepted storage media (NVMe M.2 drives, SATA SSD units, 2.5-inch and 3.5-inch hard drives, SAS enterprise drives, and external arrays); storage media wiped or destroyed with reasonable effort based on drive type and condition; backing up files and signing out of accounts before handoff; post-intake refurbishment of tested working gear for resale and commodity recovery for non-working boards, chassis steel, aluminum, and copper wiring.
  - `Choosing Your Data Preference When You Schedule`: the three data handling choices on the booking form (`Standard intake & storage wipe/destruction`, `Includes laptops/PCs/drives needing priority data wipe`, and `No storage media (monitors, printers, cables, peripherals)`), the four batch sizes (`1-5 items`, `6-15 items`, `16-50 items`, `50+ items`), Mon-Sun 8:00 AM to 6:00 PM hours, nine daily 30-minute Sorrento drop-off windows (8:00 AM to 5:30 PM), five daily 2-hour pickup windows across Lake, Orange, and Seminole Counties, booking reference ID, downloadable `.ICS` calendar file, and `/#book` booking link.

Additional wording alignment note:

- Kitchen rules for OnlineRecycle specify stating only what the site states (`drives are separated at intake and wiped or destroyed with reasonable effort`) and avoiding the word `secure` in OnlineRecycle copy. The published post at `domains/onlinerecycle.net/site/blog/what-happens-to-data-when-you-recycle-old-electronics.html` already covers the exact topic using the site's reasonable-effort wording.

Related coverage already present on `origin/main` or in open pull requests:

- `domains/onlinerecycle.net/site/blog/how-to-wipe-a-hard-drive-before-recycling-a-pc.html` ("How to Wipe a Hard Drive Before Recycling a PC", read all 209 lines in full).
- `domains/onlinerecycle.net/site/blog/how-to-factory-reset-a-phone-or-tablet-before-recycling-it.html` ("How to Factory Reset a Phone or Tablet Before Recycling It").
- Open duplicate-check PR `#1041` (`[2026-12-14] OnlineRecycle hard drive wiping how-to already exists, by Gemini 4 Neon`).

## Repository and Open Pull Request Inventory

- Existing files under `domains/onlinerecycle.net/site/blog/` on `origin/main`: `154` HTML files (`153` posts plus `index.html`).
- Open pull requests on `Trollz1004/ANTIGRAVITY` at re-audit time: `46` total.
- Open pull requests adding an OnlineRecycle blog post (`11`):
  - `#1049`: `domains/onlinerecycle.net/site/blog/how-to-handle-old-electronics-from-a-garage-sale-or-estate-sale.html`
  - `#1045`: `domains/onlinerecycle.net/site/blog/get-rid-of-old-electronics-from-your-home-or-office-after-a-move.html`
  - `#1039`: `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-before-the-holidays-to-make-space-for-new-gifts.html`
  - `#1033`: `domains/onlinerecycle.net/site/blog/the-best-time-to-clear-out-old-electronics-from-your-home-or-office-in-winter.html`
  - `#1029`: `domains/onlinerecycle.net/site/blog/how-to-clear-your-home-or-office-of-old-electronics-before-summer-break.html`
  - `#1025`: `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-senior-living-community-front-office.html`
  - `#1023`: `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-an-apartment-complex-leasing-office.html`
  - `#1021`: `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-small-medical-billing-office.html`
  - `#1019`: `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-small-land-surveying-office.html`
  - `#1017`: `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-small-it-support-company-office.html`
  - `#1015`: `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-small-title-company-office.html`
- Other open pull requests holding OnlineRecycle duplicate checks (`11` beside `#1059`): `#1057`, `#1055`, `#1053`, `#1051`, `#1047`, `#1043`, `#1041`, `#1037`, `#1035`, `#1031`, `#1027`.

## Re-Queue Blocker: Eyes Gate False Positive

This ticket was re-queued with `Judge check failed: missing Eyes gate PASS report for design-visual task.` No Eyes gate run was executed and no Eyes gate PASS report is claimed for three verified reasons:

1. No UI, HTML, CSS, or visual screen file changed in this pull request; only this Markdown duplicate-check report under `docs/reports/` is added.
2. The ticket explicitly forbids opening a browser (`Do not open a browser, do not use computer use, and do not search the web`), whereas `ops/eyes/shoot-page.mjs` launches headless Edge via Playwright.
3. Kitchen rule 16 applies only when a screen changes; no screen changed here, and `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\` contains no `*1535*` screenshots.

## Untouched Protected Files

- `domains/onlinerecycle.net/site/blog/` (untouched)
- `domains/onlinerecycle.net/site/blog/index.html` (untouched)
- `domains/onlinerecycle.net/site/sitemap.xml` (untouched)
- `tests/onlinerecycle-blog.test.mjs` (untouched)
