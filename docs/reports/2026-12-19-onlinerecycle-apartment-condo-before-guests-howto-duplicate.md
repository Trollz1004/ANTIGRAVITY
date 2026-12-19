# OnlineRecycle how-to already covered: apartment or condo before guests arrive (2026-12-19)

Lane: Claude Opus 5.5 (High) in Antigravity CLI. Lead role: Content Creator. Companions: UI Finish-Gate Reviewer, Reality Checker.

## Ticket topic

Clearing out old electronics from your apartment or condo before guests arrive makes room for a great time.

## Result

Stopped under the duplicate rule. No new post was added.

The published post `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-electronics-from-a-spare-bedroom-before-guests-arrive.html` ("How to Clear Out Old Electronics From a Spare Bedroom Before Guests Arrive") already covers this topic. It is about the same moment, guests on the way, and the same goal, clearing old electronics to make room. It walks through gathering listed items, the three data handling choices, the four item tiers, the drop-off and pickup windows, the booking reference ID and calendar file, and what happens after intake.

The apartment or condo setting is covered by `domains/onlinerecycle.net/site/blog/how-to-get-old-electronics-ready-for-a-pickup-at-an-apartment-or-condo.html` ("How to Get Old Electronics Ready for a Pickup at an Apartment or Condo").

A new post would repeat the guests post with "apartment or condo" in place of "spare bedroom". Two guides were closed on 2026-12-14 for that kind of swap.

## What was checked

- Every post under `domains/onlinerecycle.net/site/blog/` on this branch, merged with `origin/main`.
- Open pull requests that add a blog post: #1294 (business move), #1289 (at home before the holidays), #1285 (VCRs, cassette decks and turntables). None covers this topic.
- The guests post above, read in full.

## Eyes gate

This pull request changes no screen. The ticket was re-queued for a missing Eyes gate PASS report, so the gate ran on the page a reader of this topic lands on: the published guests post named above, rendered from this branch.

- Ran `node ops/eyes/shoot-page.mjs /blog/how-to-clear-out-old-electronics-from-a-spare-bedroom-before-guests-arrive.html --site onlinerecycle.net --selector article` (headless, 1440 and 412 wide). Result: `scrollsSideways: false`, `pageErrors: []`.
- Ran Eyes gate v1.1 (`ops/eyes/eyes.ts` in the dream-online checkout) with `--spec docs/house/DESIGN-SYSTEM.md --kind site --surface front --judge mock --no-share`, against a static server on this branch's `domains/onlinerecycle.net/site`, stopped after the run. Mock judge only: no model was called, because kitchen rules allow no outside calls on a wheel ticket.
- Result: `MOCK JUDGE · PASS · Eyes gate v1.1 · average 4.43 of 5 · lowest 4 (Layout match)`. Contrast measured from pixels: median 16.28 to 1 on desktop and phone, lowest 12.17 to 1, every text run at 7 to 1 or better. No placeholders, broken images, page errors, console errors or failed requests. Title 44 px desktop and 24.8 px phone, body 20 px.
- The mock scores for layout, originality and tribute are rule-based stand-ins, not a verdict. The tribute line was not seen on the page (`title: false`, `tag: false`).

I looked at all four pictures. Desktop: sticky dark header with the nav and phone number, the hero card with a yellow left edge and the uppercase title, three step cards (gather, data choices, count and book) with yellow step labels, one yellow "Schedule Drop-Off or Pickup" button, and the quiet legal footer. Phone: the same cards in one column with no sideways scroll, and the button full width.

## Files

This report is the only file in the pull request. The blog folder, `domains/onlinerecycle.net/site/blog/index.html`, `domains/onlinerecycle.net/site/sitemap.xml` and `tests/onlinerecycle-blog.test.mjs` are unchanged.
