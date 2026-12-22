# Stop: office desk phones and VoIP handsets

Ticket: idle-recycle-device-20261221-1856
Date: 2026-12-21
Lead: Content Creator (marketing-content-creator)
Companions: SEO Specialist (marketing-seo-specialist), Brand Guardian (design-brand-guardian)
Lane: OmniRoute last-resort lane. Opens the pull request. Does not merge.

## Verdict

No blog post. The home page accepted list does not name office desk phones or VoIP handsets.

## Accepted list (read on this branch after merge of origin/main)

File: `domains/onlinerecycle.net/site/index.html`
Section: `#accepted`
Card: `#card-gear-computing`

Computing chip names desktop towers, workstations, MacBooks, notebooks, rackmount servers, NAS units, motherboards, GPUs, RAM, and processors.

Mobile chip names smartphones, tablets, enterprise switches, routers, firewalls, monitors, docking stations, printers, cables, and UPS battery backups.

Flip checklist names laptops, desktops, all-in-ones, and engineering workstations, plus servers, racks, and storage media.

FAQ "What electronics do you accept?" names computers, laptops, servers, networking gear, phones, tablets, printers, gaming consoles, cables, and batteries.

The word phone on that page means a smartphone or a contact phone number. It does not name a desk phone, a VoIP handset, or a PBX set.

## Search

`git grep -n -i -E "voip|desk phone|desk-phone" HEAD -- domains/onlinerecycle.net/site` returned exit 1.

The word handset appears only in two phone posts, both about mobile phones:

- `domains/onlinerecycle.net/site/blog/how-to-recycle-phones-and-tablets-in-central-florida.html` (smartphones and tablets)
- `domains/onlinerecycle.net/site/blog/how-to-clear-out-old-phones-from-a-small-paint-store.html` (a contractor text handset)

No file under `domains/onlinerecycle.net/site/blog` is about office desk phones or VoIP handsets. Closest posts cover smartphones. The stop is the accepted list, not a duplicate.

## Open pull requests

Checked 2026-12-21. Open recycle posts are stop tickets, not new posts: #1424 e-readers, #1423 smartwatches, #1422 3D printers, #1421 surge protectors, #1420 office projectors, #1419 mini PCs and thin clients, #1418 keyboards mice speakers, #1417 USB and SD. `gh pr list --search "voip"` returned an empty list. None adds a desk phone or VoIP post.

## Why stop

Ticket rule 1: if the device is not on the home page's own list, stop.
Ticket rule 3: never name a kind of device the home page does not list.
Kitchen rule on OnlineRecycle: say only what the site says.

A post would have to name desk phones or VoIP handsets. The site does not.

## Files

This report only. No blog file. No edit to `index.html`, `sitemap.xml`, or `tests/onlinerecycle-blog.test.mjs`.
