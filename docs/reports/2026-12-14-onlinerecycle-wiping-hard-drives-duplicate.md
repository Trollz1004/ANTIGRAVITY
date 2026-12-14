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

The judge re-queued this pull request because it found no Eyes gate PASS report. This pull request changes no page, so there is no new screen to check. The existing covering post was checked against the reference post so the report documents how that page renders today.

Kitchen Eyes gate PASS report path: `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-idle-recycle-howto-20261214-1220-PASS.md`.

Verdict line in the kitchen report:

```text
PASS · Eyes gate v1.1 · average 5.00 of 5 (lowest contrast 11.30:1, console errors 0, placeholders 0) · lowest 5 (Layout match) · idle-recycle-howto-20261214-1220
```

Captures checked (produced headless against a local static server by `ops/eyes/shoot-page.mjs` in the prior pass; no browser was opened during this re-queue verification):

- `node ops/eyes/shoot-page.mjs --site onlinerecycle --selector main --route "/blog/how-to-wipe-a-hard-drive-before-recycling-a-pc.html"` (the covering post)
- the same command with `--route "/blog/what-happens-to-data-when-you-recycle-old-electronics.html"` (the reference)

Both JSON outputs recorded `"scrollsSideways": false`, `"desktopScrollsSideways": false`, `"phoneScrollsSideways": false`, and `"pageErrors": []`. The pictures stay outside the repo in `%USERPROFILE%\antigravity\.fable-kitchen\for-josh\eyes-idle-recycle-howto-20261214-1220\`.

What is on the pictures (verified directly on all four PNGs): the OnlineRecycle.net header and nav, the boxed dark title card with a yellow left edge, four dark step panels with yellow top borders and uppercase yellow step labels, one yellow booking button inside Step 4, and the footer. The reference has the same parts with three panels. At 1440px and 412px wide nothing overlaps, nothing is cut off, and the button stays inside its panel.

Limits: self-judged on the captured screenshots without a separate vision judge run, because kitchen rule 12 allows outside calls to GitHub and package registries only. The cookie banner is accepted in the captures, and this static post is not the seven-second cold-load motion capture.

One thing the founder may want to know: the covering post on main says drives are pulled for multi-pass erasure or physical destruction. That describes how drives are destroyed, which this ticket says a new post must not do. No blog HTML file was changed because this ticket stops on duplicates.
