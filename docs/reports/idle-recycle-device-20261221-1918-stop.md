# Stop: portable Bluetooth speakers not on the accepted list

Ticket: idle-recycle-device-20261221-1918. Date: 2026-12-21.
Harness and model: OmniRoute last-resort lane. Runtime model label: auto/best-reasoning.
This lane opens the pull request and does not merge.

No blog post was written. Portable Bluetooth speakers are not on the home page accepted list. Ticket step 1 says stop in that case.

## What was checked

HEAD after merging origin/main: 75c38f247, `[2026-12-21] OnlineRecycle snowbird electronics guide, by Codex (GPT-6) (#1394)`. Fast-forward from a0e5c6aeb.

Search of the home page and the about page:

`git grep -n -i -E "bluetooth|portable speaker|boombox" -- domains/onlinerecycle.net/site/index.html domains/onlinerecycle.net/site/about.html`

No lines. Exit 1.

The word speakers appears only inside home stereo. Home page line 931: "Receivers, amplifiers, speakers, soundbars and home stereo systems." Home page line 946: "Stereo receivers, power amplifiers, bookshelf/floor speakers, soundbars, DIN head units, and subwoofers." The FAQ at line 1062 says "home and car stereo equipment." None of those lines names a portable Bluetooth speaker.

Posts already in the blog folder that cover audio:

- `domains/onlinerecycle.net/site/blog/how-to-recycle-home-stereo-receivers-and-speakers-in-central-florida.html`
- `domains/onlinerecycle.net/site/blog/how-to-recycle-car-audio-head-units-in-central-florida.html`

Neither is a portable Bluetooth speakers post. The home stereo post covers the speakers the accepted list does name.

Open pull requests checked with `gh pr list --search "bluetooth OR speaker"`: no open pull request adds a portable Bluetooth speakers post. Pull request 1418 stopped a keyboards, mice and computer speakers post for the same reason.

## Not done, and why

No post file. Ticket step 1: if the topic is not on the accepted list, stop. It is not.

No edit to `domains/onlinerecycle.net/site/blog/index.html`, `domains/onlinerecycle.net/site/sitemap.xml`, or `tests/onlinerecycle-blog.test.mjs`.

Blog test not run. The test step applies when a post is added. No post was added.

Eyes gate: cropped `#card-gear-media-audio` on the local home page. Desktop 1440x900 and phone 412x915. Files:

- `docs/reports/eyes-idle-recycle-device-20261221-1918-DESKTOP.png`
- `docs/reports/eyes-idle-recycle-device-20261221-1918-PHONE.png`

Both crops show Home Audio as receivers, amplifiers, speakers, soundbars and home stereo systems, and Car Audio as head units, amplifiers and subwoofers. Neither crop names portable Bluetooth speakers. Official full-page `shoot-page.mjs` was not used: it can miss this card. PASS. No post was added.

Funding: a post on the live site would count. The accepted-list stop overrides writing it.

Fleet memory search was not available. No memory facts stored.

## Files

One new file: `docs/reports/idle-recycle-device-20261221-1918-stop.md`.

Agent files current: no agent file changed by this pull request.
