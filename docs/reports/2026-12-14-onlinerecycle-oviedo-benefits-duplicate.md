# OnlineRecycle Duplicate Check: The Benefits of Recycling Old Electronics in Oviedo

- Date: 2026-12-14
- Branch: `ai/inbox/idle-recycle-howto-20261214-1454`
- Result: Already covered; stopped per instruction 1 and wrote this single report file per kitchen rule 3a.

## Covering Post and Prior Consolidation

`domains/onlinerecycle.net/site/blog/towns-we-pick-up-from.html` ("Towns We Pick Up From in Central Florida") already covers electronics recycling in Oviedo, Florida for `onlinerecycle.net`, alongside `domains/onlinerecycle.net/site/blog/what-happens-to-data-when-you-recycle-old-electronics.html` ("What Happens to Data When You Recycle Old Electronics") and `domains/onlinerecycle.net/site/blog/how-booking-works-for-free-electronics-recycling.html` ("How Booking Works for Free Electronics Recycling").

I read all three live posts, the archived Oviedo post, `domains/onlinerecycle.net/site/index.html`, `domains/onlinerecycle.net/site/service-areas.html`, `domains/onlinerecycle.net/site/areas/seminole-county/index.html`, and `ops/domains-server/server.mjs` (lines 78-91) in full before stopping:

1. **Deliberate town-post consolidation (merged PR `#571`, commit `b8c00e6454`):** On 2026-11-26, `OnlineRecycle: fold the town posts into one service-area page` intentionally moved all eleven individual town posts, including `where-to-recycle-old-computers-in-oviedo-florida.html`, into `domains/onlinerecycle.net/archive/town-posts-2026-11-26/` using `git mv` and consolidated them into `domains/onlinerecycle.net/site/blog/towns-we-pick-up-from.html`.
2. **Active HTTP 301 redirect for Oviedo:** `ops/domains-server/server.mjs` (lines 85 and 91) explicitly redirects `/blog/where-to-recycle-old-computers-in-oviedo-florida.html` with HTTP `301` to `/blog/towns-we-pick-up-from.html`. Adding a new standalone Oviedo blog post would duplicate `towns-we-pick-up-from.html` and reverse merged PR `#571`.
3. **Full service coverage already published for Oviedo:** `towns-we-pick-up-from.html` explicitly lists **Oviedo (32765)** under **Seminole County** and states every service fact permitted by the home page: free drop-off in Sorrento, scheduled free route pickup across Lake, Orange, and Seminole Counties, accepted equipment categories, storage media separation at intake and wiping or destruction with reasonable effort before refurbishment or resale, tested working gear refurbished for resale, non-working boards, chassis steel, aluminum, and copper wiring entering commodity recovery, the four device count tiers, booking reference ID, downloadable `.ICS` calendar file, `(321) 396-2008`, and `/#book`.
4. **No unsupported "benefits" claims allowed:** Ticket instruction 3 forbids environmental or landfill lines and restricts claims strictly to what the home page states. Every permitted home page fact about booking windows, the three data handling choices, after-intake refurbishment and commodity recovery, and Oviedo Seminole County route pickup is already covered by `towns-we-pick-up-from.html`, `what-happens-to-data-when-you-recycle-old-electronics.html`, `how-booking-works-for-free-electronics-recycling.html`, `service-areas.html`, and `areas/seminole-county/index.html`.

## Repository and Open Pull Request Inventory

- Existing files under `domains/onlinerecycle.net/site/blog/` on `origin/main` (`3ba6b6f6e5`): `154` HTML files (`153` posts plus `index.html`).
- Open pull requests on `Trollz1004/ANTIGRAVITY`: `41` total.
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
- Open pull requests with OnlineRecycle duplicate-check reports (`5`): `#1053`, `#1051`, `#1047`, `#1043`, `#1041`. None adds an Oviedo post.

## Untouched Protected Files

- `domains/onlinerecycle.net/site/blog/` (untouched)
- `domains/onlinerecycle.net/site/sitemap.xml` (untouched)
- `tests/onlinerecycle-blog.test.mjs` (untouched)
