# idle-recycle-device-20261221-1804 stop

Lead: Content Creator (marketing-content-creator). Companions: SEO Specialist (marketing-seo-specialist), Brand Guardian (design-brand-guardian).

Harness: OmniRoute last-resort lane. Runtime model label: auto/best-reasoning. PR only. No merge.

## Stop
No blog post added. Ticket rule 1: if smartwatches and fitness trackers is not on the home page accepted list, stop.

Home page `domains/onlinerecycle.net/site/index.html` section `#accepted`, card `#card-gear-computing`:

- Computing: desktop towers, workstations, MacBooks, notebooks, rackmount servers, NAS units, motherboards, GPUs, RAM, processors.
- Mobile: smartphones, tablets, enterprise switches, routers, firewalls, monitors, docking stations, printers, cables, UPS battery backups.
- Storage: SSD / HDD wipe and destruction.
- Flip checklist: rack servers, laptops, desktops, all-in-ones, engineering workstations, NVMe, SATA SSD, HDD, SAS, external arrays.
- FAQ: computers, laptops, servers, networking gear, phones, tablets, printers, gaming consoles, cables, batteries.

The phrases smartwatch, fitness tracker, and wearable are not on that list. Ticket rule 3 forbids naming a device the home page does not list.

`git grep -n -i -E "smartwatch|fitness tracker|wearable" HEAD -- domains/onlinerecycle.net/site` returned exit 1.

No file under `domains/onlinerecycle.net/site/blog` covers smartwatches or fitness trackers. Closest named items are phone and tablet posts, and `how-to-clear-out-old-electronics-from-a-small-gym-or-fitness-studio.html` (gym office electronics, not wearables). The stop is the accepted list, not a duplicate.

Open PRs checked: #1422 3D printers stop; #1421 surge protectors stop; #1420 office projectors stop; #1419 mini PCs stop; #1418 keyboards/mice/speakers stop; #1417 USB/SD stop. None adds a smartwatches post.

Funding: a post on the live site would count. The accepted-list stop overrides writing it.

## Eyes
Crops of `#card-gear-computing` at `/#accepted`. See `docs/reports/eyes-idle-recycle-device-20261221-1804-PASS.md`.

## Tests
No new post. Doctrine on the report files only.
