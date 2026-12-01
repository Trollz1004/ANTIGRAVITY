# OnlineRecycle: "how to clear out old electronics from a small church office" (2026-12-01)

Result: stop. A post already covers this topic, so no new post was written.

## What was checked

All of this was read from `origin/main` at commit `b0ff6892`.

1. The files under `domains/onlinerecycle.net/site/blog/`. There are 76 files, counting `index.html`.
2. A search of those file names for "church", "worship", "congregation" and "faith". One file matched.
3. The open pull requests on 2026-12-01. There are five. None of them adds an OnlineRecycle blog post. Two are dependency bumps, and three are date app pull requests.

## The post that covers it

File: `domains/onlinerecycle.net/site/blog/how-to-prepare-a-church-or-school-office-for-an-electronics-cleanout.html`

Lines that cover a church office:

- Line 88, the page heading: "How to Prepare a Church or School Office for an Electronics Cleanout".
- Line 90: "Church offices and school front desks often accumulate surplus computers, classroom tablets, and old audio equipment over time."
- Line 100: "Group Church and School Office Equipment by Category".
- Line 102: "When organizing an electronics cleanout for a church or school office in Central Florida, start by gathering all unused gear..."
- Line 119: "Churches and school music or media rooms can also include sound systems..."
- Line 130: "Church and school office machines often hold member directories, student records, and operational files."
- Line 149: "After your church or school equipment is staged and counted, reserve an intake slot that fits your office..."

The post names the church office in its title, its heading, its sorting step, its drive step and its booking step. A person in Central Florida who searches for how to clear out old electronics from a small church office lands on the same answer.

## What is left

Nothing for this ticket. If Josh wants a second church post, it needs a different angle from this one. The report does not pick one.

## Second pass (same day, re-queue)

The first pass left two gaps. Both are now closed.

1. The home page list. `domains/onlinerecycle.net/site/index.html` lists accepted gear by kind of device: computers, laptops, servers, networking gear, phones, tablets, printers, game consoles, cables and batteries. It has no church category. It does have a "Business / Organization" field and the item tiers "1-5", "6-15", "16-50" and "50+". So a church office is not a separate listed category, and the existing post already covers it as an office.
2. A search of the text, not only the file names. A case-insensitive search of every file under `domains/onlinerecycle.net/site/blog/` for church, parish, congregation, ministry and worship matched three files: the covering post (15 lines), `index.html` (8 lines, its link to the covering post) and `how-to-recycle-soundbars-and-subwoofers-in-central-florida.html` (one line, a passing mention). Only the covering post is about a church office.

Open pull requests on 2026-12-01 were listed again with `gh pr list`: 771 (this one), 769, 768, 767, 766 and 765. None adds an OnlineRecycle blog post.

## Eyes gate

The re-queue note says the judge found no Eyes gate PASS report for a design-visual task. This ticket is not a design-visual task. It is a how-to post request that ended in a stop report. No screen, page, style or image changed, and there is no reference capture to compare. The Eyes gate in `docs/house/HOUSE-MOTION-RULE.md` is a seven-second capture of a built page against a reference. There is nothing here to capture. No Eyes report was written, because a PASS report for a page that does not exist would be false.

## Limits of this check

- The overlap finding rests on the file list, the text search above and a read of the covering post's headings and church lines. It does not rest on a full read of all 76 files.
- No outside page was opened and no outside figure is used.
