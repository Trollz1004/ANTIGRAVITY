# Stop report: floor speakers post not written

Ticket: idle-recycle-device-20261216-2112
Date: 2026-12-16
Lane: last-resort lane
Lead role: Content Creator
Companions: Compliance Guardian, SEO Specialist

## Verdict

No new post. A post already covers floor speakers, so the ticket's own stop rule applies.

## What the home page lists

`domains/onlinerecycle.net/site/index.html`, section id `accepted`, card "Game Consoles, Discs & Home / Car Audio":

- Home Audio chip: "Receivers, amplifiers, speakers, soundbars and home stereo systems."
- Line 946, accepted list: "Home & Car Stereo: Stereo receivers, power amplifiers, bookshelf/floor speakers, soundbars, DIN head units, and subwoofers."

Line numbers checked after merging origin/main at 91fc36a4b0.

Floor speakers are on the accepted list. That part of the stop rule does not trigger.

## The post that already covers it

`domains/onlinerecycle.net/site/blog/how-to-recycle-home-stereo-receivers-and-speakers-in-central-florida.html`

- Title: "Where to Recycle Home Stereo Receivers and Speakers in Central Florida"
- Line 106, visible text: "OnlineRecycle.net accepts stereo receivers, power amplifiers, bookshelf speakers, floor speakers, soundbars, and complete home stereo systems."

Floor speakers are named in the body, not only the title. A second post would repeat the same device.

## Open pull requests

`gh pr list --state open --limit 100` on 2026-12-16, 14 open. Open pull requests that add an onlinerecycle.net blog file: 1198 (small auction house), 1195 (phones from a small customs brokerage), 1194 (Steam Deck), 1189 (printers from a small private investigator office). 1192 edits the blog index and adds no post. None of those files is a floor speakers post. No open pull request adds a floor speakers post. PR 1197 is the matching stop for bookshelf speakers, which points at the same stereo post.

## Eyes gate

PASS. No screen changed. No new page, no header, no motion, no progress bar. The home page and the existing stereo post were read and left as they are. No capture, because nothing was built to capture. The stop is the whole change: this report file only.

## What was not done

- No new blog post file.
- No edit to `domains/onlinerecycle.net/site/blog/index.html`, `domains/onlinerecycle.net/site/sitemap.xml`, or `tests/onlinerecycle-blog.test.mjs`.
- The blog test was not run, because no post was added and nothing it checks changed.

## Checks

No source file was touched. The only file in this pull request is this report. Formatter and lint for touched source do not apply.
