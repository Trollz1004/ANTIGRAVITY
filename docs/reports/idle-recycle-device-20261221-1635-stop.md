# Stop: office projectors are not on the accepted list

Ticket idle-recycle-device-20261221-1635 asked for one OnlineRecycle blog post on office projectors. No post was written.

After merging origin/main, HEAD is 75c38f247, "[2026-12-21] OnlineRecycle snowbird electronics guide, by Codex (GPT-6) (#1394)".

Search of domains/onlinerecycle.net/site for projector returned no line (git grep exit 1).

The home page section id="accepted" names desktop towers, workstations, MacBooks, notebooks, rackmount servers, NAS units, motherboards, GPUs, RAM, processors, smartphones, tablets, enterprise switches, routers, firewalls, monitors, docking stations, printers, cables, UPS battery backups, solid-state and magnetic drives, game consoles, discs, and home and car audio. It does not name projectors.

The FAQ "What electronics do you accept?" names computers, laptops, servers, networking gear, phones, tablets, printers, gaming consoles, cables, batteries, and most other consumer or office electronics. It does not name projectors.

tests/onlinerecycle-blog.test.mjs treats an item absent from index.html and about.html as a forbidden claim. about.html does not name projectors.

Blog filenames: no projector file. Open pull requests 1419, 1418 and 1417 are stop reports for other unnamed devices. None adds a projector post.

Ticket step 1 says stop when the topic is not on the accepted list. Ticket step 3 says never name a device the home page does not list.

Re-queued for a missing Eyes gate PASS. No post page exists, so the capture is the existing computing card. Report: docs/reports/eyes-idle-recycle-device-20261221-1635-PASS.md. Pictures live under %USERPROFILE%\antigravity\.fable-kitchen\for-josh\ and are not in git.
