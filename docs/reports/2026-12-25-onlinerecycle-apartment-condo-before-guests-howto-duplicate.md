# OnlineRecycle How-To Audit: Apartment or Condo Before Guests (2026-12-25)

Lead role: `marketing-content-creator` (Content Creator). Companions: `design-ui-finish-gate-reviewer` (UI Finish-Gate Reviewer), `testing-reality-checker` (Reality Checker).
Lane: Gemini (High Reasoning) in Antigravity CLI.

## Decision: Duplicate Topic Stop (No Blog Post Added)

Requested topic: "getting rid of old electronics from your apartment or condo before guests arrive gives you space" for Central Florida readers on `onlinerecycle.net`.

Per Step 1 of the ticket, work stopped without adding a new post file because published guides on `main` already cover this topic:

1. Primary match: `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-spare-bedroom-before-guests-arrive.html` ("How to Clear Out Old Electronics From a Spare Bedroom Before Guests Arrive"). Covers the exact moment (guests on the way), the exact goal (clearing unused electronics to open space), and all required home page facts (listed items, three data handling choices, four item count tiers, Sorrento drop-off and Central Florida pickup windows, booking reference ID and `.ICS` calendar file, and post-intake processing).
2. Setting match: `domains/onlinerecycle.net/site/blog/how-to-get-old-electronics-ready-for-a-pickup-at-an-apartment-or-condo.html` ("How to Get Old Electronics Ready for a Pickup at an Apartment or Condo"). Covers apartment and condo cleanouts where limited storage space crowds closets, hallways, and living rooms, including unit access details, item tiers, data choices, and booking.
3. Additional overlapping published guides:
   - `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-at-home-before-the-holidays.html` (making room at home before hosting guests, including the leased or vendor-owned equipment caution).
   - `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-college-dorm-or-first-apartment.html` (apartment cleanouts and ownership check).
   - `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-hall-closet-or-junk-drawer.html` (freeing living space in closets and drawers).

Audit totals on `origin/main` (`7812b6d45b4c717240b1093c5b77418ed7b0ba0e`):
- Published posts under `domains/onlinerecycle.net/site/blog/`: `257` HTML post files (excluding `index.html`).
- Open pull requests on `Trollz1004/ANTIGRAVITY`: `33` checked; `0` modify `domains/onlinerecycle.net/site/blog/`.
- Prior closed PR `#1298` (`2026-12-19`) already stopped on this same topic and was closed without merging as a duplicate-topic stop.

Adding another post would swap "apartment or condo" onto the existing before-guests guide and fail both Step 1 and the one-third distinct specificity requirement. `domains/onlinerecycle.net/site/blog/`, `blog/index.html`, `sitemap.xml`, `index.html`, and `tests/onlinerecycle-blog.test.mjs` remain untouched.

## Eyes Gate Report

This pull request changes no UI or site file. Because the wheel classified the ticket as `design-visual` and re-queued PR `#1642` for a missing Eyes gate PASS report, both Eyes tools ran headless with no window against a local static server serving this branch's `domains/onlinerecycle.net/site` (stopped immediately after capture, with zero external web calls) on the covering published post `/blog/how-to-clear-out-old-electronics-from-a-spare-bedroom-before-guests-arrive.html`.

`PASS · Eyes gate v1.1 · MOCK JUDGE · average 4.43 of 5 · lowest 4 (Layout match) · spare-bedroom-before-guests-post`

```text
MOCK JUDGE · PASS · Eyes gate v1.1 · average 4.43 of 5 · lowest 4 (Layout match) · spare-bedroom-before-guests-post · --judge mock was requested, so these are rule-based stand-in scores, not a real verdict
  Layout match: 4
  Palette and mood: 4
  Type: 4
  Contrast and legibility: 5
  Honesty: 5
  Originality: 4
  Tribute: 5
JUDGE: mock · mock-rules (no model called) · none
EYES_EXIT=0
```

Measured from rendered pixels and DOM (`1920x1080` desktop and `390x844` phone at 2x scale):
- Contrast: median `16.28:1` on both desktop and phone; lowest `12.17:1` desktop and `12.18:1` phone; `100%` of text runs at `7:1` or better.
- Typography: title `44 px` desktop and `24.8 px` phone (weight `800`); body `20 px`.
- Palette: `77%` of sampled desktop pixels and `95.2%` of sampled phone pixels sit on house palette tokens.
- Honesty: `rendered: true`, `0` placeholders, `0` broken images, `0` page errors, `0` console errors, `0` failed requests.
- Caveat: `--judge mock` uses rule-based stand-in scores (no external vision model called, keeping outside calls off per kitchen rules), and `tributeTextSeen` is `false` on this customer-facing blog page.

Repo `ops/eyes/shoot-page.mjs` check (`1440px` desktop and `412px` phone full-page captures):

```json
{
  "finalPath": "/blog/how-to-clear-out-old-electronics-from-a-spare-bedroom-before-guests-arrive.html",
  "scrollsSideways": false,
  "desktopScrollsSideways": false,
  "phoneScrollsSideways": false,
  "pageErrors": []
}
```

Visual inspection of all four captured screenshots (`1920x1080`, `390x844`, `1440px` full page, `412px` full page):
- Desktop renders the dark carbon-textured backdrop, sticky top navigation bar with brand, links, status pill, and phone number, yellow-accented hero card with bold uppercase title, three dark bordered step cards (Gather and Sort, Storage Media and Data Selection, Staging and Scheduling), one yellow `Schedule Drop-Off or Pickup` button to `/#book`, and the legal footer with clean contrast and no clipping.
- Phone stacks the header, hero card, three step cards, full-width yellow booking button, and footer cleanly in a single column with zero sideways scroll.

## Verification

- `node --test tests/onlinerecycle-blog.test.mjs`: `522/522` tests passed (`0` failed).
- `python scripts/doctrine/doctrine-check.py`: clean (`648 known pre-existing, see baseline.json`).
