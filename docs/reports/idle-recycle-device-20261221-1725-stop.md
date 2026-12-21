# Stop: 3D printers are not on the accepted list

Ticket: idle-recycle-device-20261221-1725
Date: 2026-12-21
Harness: OmniRoute last-resort lane (runtime model label auto/best-reasoning)
Branch: ai/inbox/idle-recycle-device-20261221-1725
Base checked: origin/main 75c38f2478309ad7add757568069bc6d70204e88

## Verdict
No post added. Ticket rule 1 says stop when the device is not on the home page's own accepted list, or when a post already covers it. The stop here is the accepted list.

## What the home page lists
`domains/onlinerecycle.net/site/index.html`, section `#accepted`, card `#card-gear-computing`:

- Computing chip: desktop towers, workstations, MacBooks, notebooks, rackmount servers, NAS units, motherboards, GPUs, RAM, and processors.
- Mobile and office chip: smartphones, tablets, enterprise switches, routers, firewalls, monitors, docking stations, printers, cables, and UPS battery backups.
- Flip checklist: laptops, desktops, all-in-ones, and engineering workstations; servers, racks, switches, UPS towers; storage media.
- FAQ "What electronics do you accept?": computers, laptops, servers, networking gear, phones, tablets, printers, gaming consoles, cables, batteries, and most other consumer or office electronics.

The word "printers" is on the list. The phrase "3D printer" is not. A 3D printer is not a desktop or office printer.

## Search
`git grep -n -i -E "3d printer|3-d printer" HEAD -- domains/onlinerecycle.net/site` returned exit 1. No match under the site.

No file under `domains/onlinerecycle.net/site/blog` covers 3D printers. Closest post is `how-to-recycle-printers-in-central-florida.html`, which names desktop inkjets, laser printers, office printers, and label printers. That post does not cover 3D printers, and this ticket does not edit it.

## Open pull requests
Checked with `gh pr list --state open --base main`:

- #1421 surge protectors and power strips stop
- #1420 office projectors stop
- #1419 mini PCs and thin clients stop
- #1418 keyboards, mice, and speakers stop
- #1417 USB and SD stop

None adds a 3D printers post.

## Funding
A post on the live site would count. The accepted-list stop overrides writing it.

## Re-queue
Judge check failed: missing Eyes gate PASS report for a design-visual task. Recropped `#card-gear-computing` to `docs/reports/eyes-idle-recycle-device-20261221-1725-DESKTOP.png` and `-PHONE.png`. Those files are in this pull request. No post was added.

## What was not done
No new post file. Blog index, sitemap, and blog test were not edited.
