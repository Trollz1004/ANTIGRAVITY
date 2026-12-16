# STOP: no new post for external storage arrays

Ticket idle-recycle-device-20261216-1449 asked for one new blog post for a person in Central Florida searching how to get rid of external storage arrays, and said to stop and say so in the pull request if the topic is not on the home page accepted list or a post already covers it.

## What the home page lists

`domains/onlinerecycle.net/site/index.html`, accepted gear card, storage media line:

> Storage Media: NVMe M.2, SATA SSD, 2.5"/3.5" HDD, SAS enterprise drives, and external arrays.

"External arrays" is on the accepted list. The home page does not use the words "external storage arrays" or "storage arrays" anywhere else.

## What already covers it

`domains/onlinerecycle.net/site/blog/how-to-recycle-nas-units-and-external-drives-in-central-florida.html`

- Title: "Where to Recycle NAS Units and External Drives in Central Florida"
- Meta description names "external arrays".
- h2 "Accepted NAS Hardware and External Storage Arrays" states "We accept desktop NAS units, multi-bay enclosure towers, external arrays, and rackmount storage shelves."
- Body also says "Organizations that routinely decommission storage arrays can depend on systematic drive separation for all accepted units."

That post is the device post for this search. A second post would repeat it.

## Open pull requests checked

`gh pr list --state open` on 2026-12-16. Eight open recycle posts, none about external storage arrays:

- #1165 furniture showroom laptops
- #1164 SAS enterprise drives
- #1162 shoe repair shop tablets
- #1161 3.5 inch hard disk drives
- #1159 bridal boutique desktops
- #1158 2.5 inch hard disk drives
- #1157 aquarium supply store electronics
- #1156 SATA solid state drives

## What was not done

No post file written. `blog/index.html`, `sitemap.xml`, and `tests/onlinerecycle-blog.test.mjs` left untouched, as the ticket requires. Blog test not run, because no post was added and the claims check had nothing new to judge.

## Eyes gate

Re-queued after judge check failed: missing Eyes gate PASS report for design-visual task. No new page was added, so the covering post was shot instead.

`node ops/eyes/shoot-page.mjs --site onlinerecycle.net --route "//blog/how-to-recycle-nas-units-and-external-drives-in-central-florida.html"`

```json
{
  "finalPath": "//blog/how-to-recycle-nas-units-and-external-drives-in-central-florida.html",
  "scrollsSideways": false,
  "desktopScrollsSideways": false,
  "phoneScrollsSideways": false,
  "pageErrors": [],
  "desktopPicture": "%USERPROFILE%\\antigravity\\.fable-kitchen\\for-josh\\eyes-blog-how-to-recycle-nas-units-and-external-drives-in-central-florida-DESKTOP.png",
  "phonePicture": "%USERPROFILE%\\antigravity\\.fable-kitchen\\for-josh\\eyes-blog-how-to-recycle-nas-units-and-external-drives-in-central-florida-PHONE.png"
}
```

PASS report: `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-idle-recycle-device-20261216-1449-PASS.md`

Desktop 1440px and phone 412px both show the existing covering post: sticky header, boxed yellow-accent hero (`WHERE TO RECYCLE NAS UNITS AND EXTERNAL DRIVES IN CENTRAL FLORIDA`), three step cards, one yellow booking button (`Schedule Drop-Off or Free Pickup`), quiet footer. No sideways scroll. Console errors 0.

## Roles

Lead: Content Creator (marketing-content-creator). Companion: SEO Specialist (marketing-seo-specialist).
