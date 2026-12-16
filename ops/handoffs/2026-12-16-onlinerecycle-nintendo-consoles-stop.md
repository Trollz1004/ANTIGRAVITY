# OnlineRecycle Nintendo consoles post — stopped

Ticket: idle-recycle-device-20261216-1819
Date: 2026-12-16
Branch: ai/inbox/idle-recycle-device-20261216-1819

No blog post was written. The ticket says to stop if Nintendo consoles is not on the home page accepted list, or if a post already covers it. Nintendo is on the list, and a post already covers it.

## Accepted list

domains/onlinerecycle.net/site/index.html, section id="accepted", card 04.2, line 921:

Game Consoles & Handhelds: PlayStation, Xbox, Nintendo, Steam Deck, retro cartridge decks, docks, and controllers.

FAQ on the same page, line 1036: "Do you take game consoles, games, DVDs and stereos?" Answer says yes for game consoles and handhelds.

## Post that already covers it

domains/onlinerecycle.net/site/blog/how-to-recycle-game-consoles-in-central-florida.html

Title: Where to Recycle Game Consoles in Central Florida
Line 92 names older PlayStation, Xbox, and Nintendo systems, plus handheld consoles, controllers, and hookup cables.

Related posts already in the same folder, not a second Nintendo post:

- how-to-recycle-handheld-game-systems-in-central-florida.html
- how-to-recycle-game-controllers-and-accessories-in-central-florida.html
- how-to-recycle-game-discs-cartridges-and-dvds-in-central-florida.html

## Open pull requests

`gh pr list --state open --limit 50` on 2026-12-16. Open pull requests that add an onlinerecycle.net blog file: 1181, 1180, 1178, 1177, 1175, 1174, 1172, 1168, 1165, 1164, 1161. None of those files is a Nintendo post. 1180 adds how-to-recycle-xbox-consoles-in-central-florida.html. 1177 adds how-to-recycle-playstation-consoles-in-central-florida.html. No open pull request adds a Nintendo consoles post. The covering file is already on origin/main (f573c6742a); this branch contains that commit.

## Eyes gate

Judge re-queued this ticket: "missing Eyes gate PASS report for design-visual task." This ticket adds no page and changes no screen. docs/house/HOUSE-MOTION-RULE.md rule 7 is the Eyes gate: a seven-second cold-load capture of a built page, scored against the reference. There is no page to capture. ops/eyes/shoot-page.mjs renders a youandinotai.com frontend route, not an onlinerecycle.net blog file, and no blog file was added. Eyes gate: not applicable. No picture. Not a design-visual change.

## Not changed

No edit to domains/onlinerecycle.net/site/blog/index.html, domains/onlinerecycle.net/site/sitemap.xml, or tests/onlinerecycle-blog.test.mjs. Blog test was not run because no post was added.
