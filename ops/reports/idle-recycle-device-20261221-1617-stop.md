# Stop: mini PCs and thin clients are not on the accepted list

Lead: Content Creator (marketing-content-creator). Companion: SEO Specialist (marketing-seo-specialist).

No post file added. Ticket rule 1 says to stop when the device is not on the home page's own accepted list, or when a post already covers it.

## What the home page lists

`domains/onlinerecycle.net/site/index.html`, section `#accepted` (STOP 04):

- Computing and servers: desktop towers, workstations, MacBooks, notebooks, rackmount servers, NAS units, motherboards, GPUs, RAM, processors.
- Intake checklist: 1U-4U rack servers, blade enclosures, patch panels, managed switches, UPS towers; all x86 and Apple Silicon laptops, desktops, all-in-ones, engineering workstations; NVMe M.2, SATA SSD, 2.5/3.5 HDD, SAS enterprise drives, external arrays.
- Mobile and office: smartphones, tablets, enterprise switches, routers, firewalls, monitors, docking stations, printers, cables, UPS battery backups.
- FAQ "What electronics do you accept?": computers, laptops, servers, networking gear, phones, tablets, printers, gaming consoles, cables, batteries, and most other consumer or office electronics.

The words "mini PC", "mini PCs", and "thin client" do not appear anywhere under `domains/onlinerecycle.net`. A thin client is not a laptop, a desktop tower, an all-in-one, or a workstation. A mini PC is not one of those named forms either. Ticket rule 3 also says never name a kind of device the home page does not list.

## Existing posts

No file under `domains/onlinerecycle.net/site/blog` names mini PCs or thin clients. Closest posts are desktop-clearout posts and `how-to-clear-out-an-old-home-server-rack.html`. None of them is this topic, so the stop is the accepted list, not a duplicate post.

## Open pull requests

`gh pr list` was blocked by the command approval gate in this session, so open pull requests that add a post were not listed. The local blog folder, which is this worktree's copy of the branch, has no mini PC or thin client post.

## What was not done

- No new post file.
- `domains/onlinerecycle.net/site/blog/index.html`, `domains/onlinerecycle.net/site/sitemap.xml`, and `tests/onlinerecycle-blog.test.mjs` were not edited.
- Blog test was not run, because no post was added.
- No Eyes gate pictures, because no page was added.

Agent files current: no agent file changed by this pull request.
