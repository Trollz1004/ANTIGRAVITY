# OnlineRecycle how-to check: The Importance of Wiping Hard Drives Before Recycling PCs (2026-12-14)

Role: Lead: `marketing-content-creator` (Content Creator). Companions: `marketing-seo-specialist` (SEO Specialist), `support-legal-compliance-checker` (Legal Compliance Checker).

## Result

No new post was written. The topic is already covered on main.

- Covering post: `domains/onlinerecycle.net/site/blog/how-to-wipe-a-hard-drive-before-recycling-a-pc.html` ("How to Wipe a Hard Drive Before Recycling a PC"). I read it in full. It says why a PC drive should be wiped before recycling, how to back up and wipe it, and how drives are handled at intake.
- Second post on the same subject: `domains/onlinerecycle.net/site/blog/what-happens-to-data-when-you-recycle-old-electronics.html` ("What Happens to Data When You Recycle Old Electronics").

The ticket says: if a post covers the topic under any wording, stop and name that post. A post titled "The Importance of Wiping Hard Drives Before Recycling PCs" would repeat the first post above.

## What was checked

- Every file under `domains/onlinerecycle.net/site/blog` on main at `3ba6b6f6e5`.
- Open pull requests on `Trollz1004/ANTIGRAVITY` that add an OnlineRecycle post. None of them adds a hard drive wiping post.

## Files

- This report is the only file in the pull request.
- No page, blog index, sitemap or test changed.

## Screenshot check (added on re-queue)

The judge re-queued this pull request because it found no screenshot gate report. This pull request changes no page, so there is no new screen to check. I checked the page that already covers this topic instead, so the report says how that page looks today.

First line of the kitchen report: `PASS · Eyes gate screenshot check, self-judged, no vision model · idle-recycle-howto-20261214-1220`.

What ran, from the repo root, headless, with a local static server the script starts and stops:

- `node ops/eyes/shoot-page.mjs --site onlinerecycle --selector main --route "/blog/how-to-wipe-a-hard-drive-before-recycling-a-pc.html"` (the covering post)
- the same command with `--route "/blog/what-happens-to-data-when-you-recycle-old-electronics.html"` (the reference)

Both runs printed `"scrollsSideways": false`, `"phoneScrollsSideways": false` and `"pageErrors": []`, and exited 0. The pictures stay outside the repo in `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-idle-recycle-howto-20261214-1220\`.

What is on the pictures: the site header and nav, the boxed title with a yellow left edge, four step panels with yellow step labels, one yellow booking button and the footer. The reference has the same parts with three panels. At 1440px and 412px wide nothing overlaps, nothing is cut off, and the button stays inside its panel.

Limits: I scored the pictures myself. The vision model judge in `ops/eyes/eyes.ts` did not run, because kitchen rule 12 allows outside calls to GitHub and package registries only. This is not the seven-second cold-load capture.

One thing the founder may want to know: the covering post on main says drives are pulled for multi-pass erasure or physical destruction. That describes how drives are destroyed, which this ticket says a new post must not do. I did not change it, because this ticket adds no page.
