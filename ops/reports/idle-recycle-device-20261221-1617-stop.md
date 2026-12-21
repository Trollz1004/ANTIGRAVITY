# Stop: mini PCs and thin clients are not on the accepted list

Lead: Content Creator (marketing-content-creator). Companions: SEO Specialist (marketing-seo-specialist), Brand Guardian (design-brand-guardian).

No post file added. Ticket rule 1 says to stop when the device is not on the home page's own accepted list, or when a post already covers it.

## What the home page lists

`domains/onlinerecycle.net/site/index.html`, section `#accepted` (STOP 04), card `#card-gear-computing`:

- Computing and servers: desktop towers, workstations, MacBooks, notebooks, rackmount servers, NAS units, motherboards, GPUs, RAM, processors.
- Intake checklist: 1U-4U rack servers, blade enclosures, patch panels, managed switches, UPS towers; all x86 and Apple Silicon laptops, desktops, all-in-ones, engineering workstations; NVMe M.2, SATA SSD, 2.5/3.5 HDD, SAS enterprise drives, external arrays.
- Mobile and office: smartphones, tablets, enterprise switches, routers, firewalls, monitors, docking stations, printers, cables, UPS battery backups.
- FAQ "What electronics do you accept?": computers, laptops, servers, networking gear, phones, tablets, printers, gaming consoles, cables, batteries, and most other consumer or office electronics.

The words "mini PC", "mini PCs", and "thin client" do not appear anywhere under `domains/onlinerecycle.net`. A thin client is not a laptop, a desktop tower, an all-in-one, or a workstation. A mini PC is not one of those named forms either. Ticket rule 3 also says never name a kind of device the home page does not list.

Eyes pictures of that card confirm the same list. Desktop and phone crops show "PCs, Laptops & Rack Gear" with desktop towers, workstations, MacBooks, notebooks, rackmount servers, NAS units, motherboards, GPUs, RAM, and processors. No mini PC. No thin client.

## Existing posts

No file under `domains/onlinerecycle.net/site/blog` names mini PCs or thin clients. Closest posts:

- `how-to-recycle-desktop-towers-in-central-florida.html`
- `how-to-recycle-laptops-and-macbooks-in-central-florida.html`
- `how-to-recycle-workstations-in-central-florida.html`
- `how-to-clear-out-an-old-home-server-rack.html`

None of them is this topic, so the stop is the accepted list, not a duplicate post.

## Open pull requests

- #1419 this branch: stop, no post.
- #1418 keyboards, mice and speakers: stop, topic not on accepted list.
- #1417 USB and SD: stop, topic not on accepted list.

No open pull request adds a mini PC or thin client post.

## What was not done

- No new post file.
- `domains/onlinerecycle.net/site/blog/index.html`, `domains/onlinerecycle.net/site/sitemap.xml`, and `tests/onlinerecycle-blog.test.mjs` were not edited.
- Blog test not run: no post was added, and the ticket says the test includes the claims check for a post.

## Eyes gate

PASS report: `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-idle-recycle-device-20261221-1617-PASS.md`

Pictures of the existing accepted computing card, not a new post:

- `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-accepted-computing-20261221-DESKTOP.png`
- `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-accepted-computing-20261221-PHONE.png`
- `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-accepted-computing-20261221.json`

Agent files current: no agent file changed by this pull request.
