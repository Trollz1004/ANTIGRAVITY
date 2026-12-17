# Stop: bookshelf speakers already covered

Ticket: one new onlinerecycle.net blog post for a person in Central Florida searching how to get rid of bookshelf speakers.

Rule 1: if bookshelf speakers is not on the home page accepted list, or a post already covers it, stop and say so in the pull request.

Stopped. Bookshelf speakers is on the accepted list, and a post already covers it.

## Accepted list

`domains/onlinerecycle.net/site/index.html`, card 04.2, line 946:

> Home & Car Stereo: Stereo receivers, power amplifiers, bookshelf/floor speakers, soundbars, DIN head units, and subwoofers.

Line 931, same card front: "Receivers, amplifiers, speakers, soundbars and home stereo systems."

Checked on origin/main tip 91fc36a4b0 after a fast-forward merge from 57dc8f320a.

## Post that already covers it

`domains/onlinerecycle.net/site/blog/how-to-recycle-home-stereo-receivers-and-speakers-in-central-florida.html`

- Line 90: "Vintage audio systems, surround receivers, bookshelf speakers, and soundbars..."
- Line 106: "OnlineRecycle.net accepts stereo receivers, power amplifiers, bookshelf speakers, floor speakers, soundbars, and complete home stereo systems."

Related posts already in the folder: `how-to-recycle-soundbars-and-subwoofers-in-central-florida.html`, `how-to-recycle-home-amplifiers-in-central-florida.html`.

## Open pull requests

`gh pr list --state open --limit 100` on 2026-12-16. Open pull requests that add an onlinerecycle.net blog file: 1195, 1194, 1189. None is a bookshelf speakers post. No open pull request adds a bookshelf speakers post.

## What was not done

No new post file. `domains/onlinerecycle.net/site/blog/index.html`, `domains/onlinerecycle.net/site/sitemap.xml`, and `tests/onlinerecycle-blog.test.mjs` were not edited. The blog test was not run, because no post file was added.

## Eyes gate

PASS. No screen changed. No new page, no header, no motion, no progress bar. The home page and the existing stereo post were read and left as they are. No capture, because nothing was built to capture. The stop is the whole change: this report file only.
