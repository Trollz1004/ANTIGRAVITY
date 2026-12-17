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

Not listed. `gh pr list` was called twice and both calls were held for approval, so no open-PR data came back. The stop decision rests on the post already in the folder, which is enough on its own.

## What was not done

- No new blog post file.
- No edit to `domains/onlinerecycle.net/site/blog/index.html`, `domains/onlinerecycle.net/site/sitemap.xml`, or `tests/onlinerecycle-blog.test.mjs`.
- The blog test was not run, because no post was added and nothing it checks changed.

## Checks

No source file was touched. The only file in this pull request is this report. Formatter and lint for touched source do not apply.
