# Date app blog: "move money through your bank account" topic check (2026-12-01)

Result: the topic is already covered. No new post was written, as the ticket says to stop in that case.

Topic for this run: what to do if a match asks you to move money through your bank account.

## What was checked

- The blog folder `domains/youandinotai.com/frontend/public/blog` on `origin/main` at commit `146a7923`: 104 files read by name.
- The open pull requests on 2026-12-01: 16 open, nine of them add one blog post each. None of the nine has this topic. Their file names are listed below.
- The text of the three closest posts, by line.

## Posts on `origin/main` that already cover it

All paths are under `domains/youandinotai.com/frontend/public/blog/`.

1. `what-to-do-if-a-match-asks-you-to-open-a-new-bank-account.md` (dated 2026-11-29).
   - Line 18: "The match asks you to receive deposits and forward funds through wire transfers or cryptocurrency."
   - Line 21: "The match offers to pay you a commission for transferring money on their behalf."
   - Line 29: "Moving funds for an unknown person can involve transferring stolen money as an illegal money mule."
   - Line 40: "Never deposit checks or receive electronic transfers on behalf of an online match."
2. `what-to-do-if-a-match-sends-you-money-and-then-asks-for-it-back.md` (dated 2026-11-30).
   - Line 20: "The match offers a reward if you forward a portion of the funds to another party."
   - Line 31: "Moving funds for an unknown person can involve you in illegal money mule operations."
   - Line 40: "Do not spend, transfer, or withdraw money that arrives unexpectedly in your account."
3. `what-to-do-if-a-dating-match-asks-you-to-cash-a-check.md` (dated 2026-11-30).
   - Line 23: "A legitimate romantic partner will not ask you to process checks through your personal account."

Related, not the same angle: `dating-app-wire-transfer-scams.md`, `how-to-protect-your-money-when-dating-online.md`, `what-to-do-if-you-already-sent-money-to-a-scammer.md`.

## Open pull requests that add a blog post (none cover the topic)

- The 16 open pull requests are #748 to #755 and #757 to #764. The nine that add a date app post add these files:
  - `how-to-protect-your-personal-information-when-you-leave-a-dating-app.md`
  - `how-to-tell-if-a-dating-profile-is-run-by-a-scam-team.md`
  - `what-to-do-if-a-match-asks-you-to-verify-yourself-on-another-website.md`
  - `how-to-keep-your-dating-app-account-secure-with-two-step-verification.md`
  - `how-to-spot-a-romance-scam-during-the-holiday-season.md`
  - `what-to-do-if-a-match-invites-you-to-a-group-chat-or-investment-club.md`
  - `how-to-set-the-privacy-settings-on-your-dating-profile.md`
  - `what-to-do-if-a-match-asks-you-to-pay-a-fee-to-unfreeze-their-account.md`
  - `how-to-tell-if-a-match-has-a-brand-new-social-media-account.md`
- The other seven add OnlineRecycle posts.

## Why a new post would be a duplicate

The first post above already names the money mule pattern (receive, then forward, for a commission) and tells the reader to refuse. The second covers forwarding money that a match sent. The third covers the check version. A fourth post with the same search intent would compete with them on the same site.

## What was not done

- No new post file was added.
- No outside page was opened, so no outside figure is cited in this report. Every quote above is from a file in this repository.
- This result rests on a name list and a text search of the blog folder (`git grep` for "money mule", "forward", "on their behalf" and similar), plus a read of three posts. A post that covers the topic in other words and was missed by both is possible.

## Next step for whoever picks this up

If Josh wants a different angle, a good one is a short post on what to tell your bank if you think your account was already used to move someone else's money. The existing posts only say "notify your bank" in one line. That needs the bank's or the FTC's own page read first, with its date, before any figure is quoted.

Agent files current: no agent file changed by this pull request.
