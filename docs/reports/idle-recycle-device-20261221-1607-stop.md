# Stop: keyboards, mice and computer speakers are not on the accepted list

Ticket idle-recycle-device-20261221-1607 asked for one OnlineRecycle blog post on keyboards, mice and computer speakers. Step 1 says stop if that topic is not on the home page accepted list, or if a post already covers it. The topic is not on the list. No post was written.

## Check

- HEAD after merging origin/main: 75c38f247. Commit title: `[2026-12-21] OnlineRecycle snowbird electronics guide, by Codex (GPT-6) (#1394)`. Fast-forward from a0e5c6aeb.
- `git grep -n -i -E "keyboard|mouse|mice|computer speaker"` on `domains/onlinerecycle.net/site/index.html` and `domains/onlinerecycle.net/site/about.html` at that commit. Exit 1. No lines.
- Filename search: one speaker file, `how-to-recycle-home-stereo-receivers-and-speakers-in-central-florida.html`. That post is home stereo receivers and speakers, not computer speakers, keyboards or mice. No keyboard, mouse or mice filename.
- Text search of the blog folder for keyboard, mice, or computer speaker: no file.
- `tests/onlinerecycle-blog.test.mjs` line 217 forbids the word keyboards in a post. The test treats keyboards as an item absent from index.html and about.html.
- Open pull requests (`gh pr list --repo Trollz1004/ANTIGRAVITY --state open --limit 100 --json number,title`): 1417 (USB and SD stop), 1414 (litellm bump), 1359 (semver bump), 1003 (Mission OS labels). None adds a keyboards, mice or computer speakers post.

## Accepted list, section id="accepted"

Computing: desktop towers, workstations, MacBooks, notebooks, rackmount servers, NAS units, motherboards, GPUs, RAM, processors, smartphones, tablets, enterprise switches, routers, firewalls, monitors, docking stations, printers, cables, UPS battery backups, solid-state and magnetic drives, NVMe M.2, SATA SSD, 2.5 inch and 3.5 inch HDD, SAS enterprise drives, external arrays.

Entertainment: game consoles, handhelds, controllers, cables, accessories, game discs, cartridges, DVDs, Blu-rays, CDs, receivers, amplifiers, speakers, soundbars, home stereo systems, head units, car stereos, car amplifiers, subwoofers.

FAQ "What electronics do you accept?" names computers, laptops, servers, networking gear, phones, tablets, printers, gaming consoles, cables, batteries, and most other consumer or office electronics. It does not name keyboards, mice or computer speakers.

The word speakers on the home page is inside Home Audio and home stereo. The ticket names computer speakers as their own device. That name is not on the list. Step 1 stops the whole topic when any part is not on the list.

## Not done

No post file. No edit to the blog index, the sitemap, or the blog test. Blog test not run, because no post was added. Eyes gate not run, because no page was added. No PASS claimed.

Funding: a live-site post would count. The accepted-list stop overrides writing it.
