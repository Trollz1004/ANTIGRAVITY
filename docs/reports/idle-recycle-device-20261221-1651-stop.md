# Stop: surge protectors and power strips

Ticket: idle-recycle-device-20261221-1651
Date: 2026-12-21
Lane: OmniRoute last-resort lane

## Decision
No post added. Ticket rule 1 says stop when the device is not on the home page's own accepted list.

`domains/onlinerecycle.net/site/index.html` section `#accepted`, card `#card-gear-computing`, lists desktop towers, workstations, MacBooks, notebooks, rackmount servers, NAS units, motherboards, GPUs, RAM, and processors. The mobile chip names smartphones, tablets, enterprise switches, routers, firewalls, monitors, docking stations, printers, cables, and UPS battery backups. The flip checklist names laptops, desktops, all-in-ones, and engineering workstations. The FAQ names computers, laptops, servers, networking gear, phones, tablets, printers, gaming consoles, cables, and batteries.

`git grep -n -i -E "surge protector|power strip" HEAD -- domains/onlinerecycle.net/site` exits 1. No line under the site names either device. Ticket rule 3 also forbids naming a device the home page does not list.

No file under `domains/onlinerecycle.net/site/blog` covers surge protectors or power strips. Closest posts name other items the accepted list does name: `how-to-recycle-old-power-cables-in-central-florida.html` (cables), `how-to-recycle-ups-battery-backups-in-central-florida.html` (UPS battery backups), `how-to-recycle-computer-power-supplies-in-central-florida.html` (computer power supplies). A surge protector is none of those. The stop is the accepted list, not a duplicate.

Open pull requests checked 2026-12-21: #1420 office projectors stop, #1419 mini PCs and thin clients stop, #1418 keyboards, mice and speakers stop, #1417 USB and SD stop. None adds a surge protector or power strip post.

Funding: a post on the live site would count. The accepted-list stop overrides writing it.

## Left
A post can be written only after the home page's accepted list names surge protectors and power strips.
