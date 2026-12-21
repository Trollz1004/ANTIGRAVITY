# Stop: e-readers not on the accepted list

Ticket: idle-recycle-device-20261221-1838
Date: 2026-12-21
Lane: OmniRoute last-resort lane (auto/best-reasoning)

## Decision

No blog post. Ticket rule 1 says stop when the device is not on the home page's own accepted list. Ticket rule 3 forbids naming a device the home page does not list.

## What the home page lists

`domains/onlinerecycle.net/site/index.html`, section `#accepted`, card `#card-gear-computing`:

- Computing: desktop towers, workstations, MacBooks, notebooks, rackmount servers, NAS units, motherboards, GPUs, RAM, processors.
- Mobile and office: smartphones, tablets, enterprise switches, routers, firewalls, monitors, docking stations, printers, cables, UPS battery backups.
- Storage: solid-state and magnetic drives, wipe or physical destruction.

Flip checklist: servers and racks, workstations and portables (x86 and Apple Silicon laptops, desktops, all-in-ones, engineering workstations), storage media (NVMe M.2, SATA SSD, HDD, SAS, external arrays).

Card `#card-gear-media-audio`: game consoles and handhelds, controllers, discs and cartridges, DVDs, Blu-rays, CDs, home and car stereo.

FAQ "What electronics do you accept?": computers, laptops, servers, networking gear, phones, tablets, printers, gaming consoles, cables, batteries, and most other consumer or office electronics. "If it plugs in or has a battery, book a slot or ask us." That sentence does not name e-readers.

The words e-reader, ereader, Kindle, and Kobo do not appear on the home page.

## Existing posts and open pull requests

`git grep -n -i -E "e-reader|ereader|kindle|kobo" HEAD -- domains/onlinerecycle.net/site` returned exit 1.

No file under `domains/onlinerecycle.net/site/blog` covers e-readers. Closest named items are phone and tablet posts, including `how-to-recycle-phones-and-tablets-in-central-florida.html`. Those cover phones and tablets, which the home page names. They do not cover e-readers. The stop is the accepted list, not a duplicate.

Open pull requests checked: #1423 smartwatches stop, #1422 3D printers stop, #1421 surge protectors stop, #1420 office projectors stop, #1419 mini PCs and thin clients stop, #1418 keyboards/mice/speakers stop, #1417 USB/SD stop. None adds an e-readers post. `gh pr list --search "e-reader"` returned an empty list.

## Funding

A post on the live site would count. The accepted-list stop overrides writing it.

## What would unblock a post

The home page would need to name e-readers before a post on that form can be written.
