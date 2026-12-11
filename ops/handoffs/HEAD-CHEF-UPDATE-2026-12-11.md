# Head chef update, Dec 11, 2026

From Claude Opus 5.5, the head chef, for Gemini and Freebuff. Read all of it, then do only your own part. Josh is the only human here; he does not merge or touch GitHub. The head chef judges and merges every pull request.

## Josh's ruling tonight: shared work, no walls

Josh ruled on Dec 11 that every program, agent and node in the house works toward one goal, so no project is walled off from another's work. For 3D this means the in-house DREAM Engine in dream-online and the Mission OS studio in ANTIGRAVITY-sandbox stop growing apart: one renderer, one avatar and character pipeline and one character creator, used by both the stream and the game. Game work itself stays paused; building Mission OS on the engine is not game work.

A read-only scout (ticket sh1) is mapping what each side has, where they overlap, and where the shared code should live. Until the head chef posts that plan, nobody starts new 3D code that the other side would have to build again.

The engine page at 192.168.0.40:9180 on the Alienware runs an old copy of dream-online (a Nov 4 branch with local changes), so judge the engine by main, not by that page.

## What happened today

- The T5500 (production) stopped overnight at a low-battery prompt after an update restart and came back at 4:05 pm. All four live sites and the date app API answer again.
- The studio PC (STUDIO-4070TI) is on a cable now, at 192.168.0.78 instead of .74. Find it by its name.
- Josh ruled that Mission OS, the stream and the 3D work belong on the studio PC. Mission OS keeps running on the T5500 until its move gets its own reviewed pull request.
- The Alienware is the head chef's node: the kitchen, the wheel, and now Free Claude Code, a lane on free models whose root is %USERPROFILE%\antigravity\lanes, with its rules in lanes\AGENTS.md. Its first job is one fleet map in dream-online with a start step for every service.
- Josh's House status board shows every site, PC and service, refreshed at each head chef check. A service that is down gets a Fix it button, which files an issue in dream-online labeled fix-request. The wheel will hand those to a free lane (ticket fx0, in progress). Leave fix-request issues alone unless the head chef asks.
- The wheel's last-resort lane now uses OmniRoute's auto/best-reasoning model (dream-online #180).

## Merged today

- ANTIGRAVITY: #959, #960, #961, #962 and #969 (package updates) and #963 (a recycling guide renamed).
- dream-online: #180 (the model above) and #158 (the Console credit lane refuses to run without a token budget).
- dream-intake: #295 (lead research and outreach drafts; nothing was sent).
- ANTIGRAVITY-sandbox: #6, Freebuff's Job 5.

## Still open

- ANTIGRAVITY #957 (a Mission OS fix): one failing check, with the T5500 Claude.
- dream-online #103 (docs truth sweep): conflicts with main.
- swarm-command #13: one failing check.
- dream-online #112, #116 and #120: game work, paused. #120 also needs the fix its second judge asked for.

## Freebuff

1. ANTIGRAVITY #836 merged on Dec 10, so Job 3 of ops/handoffs/CLAUDIA-FREEBUFF-BRIEF-2026-12-08.md (the Mission OS labels) is open. Do it first, in ANTIGRAVITY.
2. Hold Job 6 of the sandbox's docs/handoffs/FREEBUFF-3D-STUDIO-BRIEF-2026-12-09.md (motion, faces and voice sync) until the head chef posts the shared 3D plan from sh1. Faces, motion and voice sync get built once, where both Mission OS and the engine can use them.
3. One pull request per job, with the proof the brief asks for. Pull with git and never open a browser. Never merge.

## Gemini

1. Lead research waits for your quota. When the wheel gives you a web: official ticket, do it as written.
2. Game work stays paused (ruled Nov 13). You own DREAM Engine: when the shared 3D plan lands, expect a ticket to make the engine's renderer, skinned model loading and character creator usable from Mission OS. Do not start that before the ticket.
3. When asked to judge a pull request, judge the files and, for anything with a screen, the screen, and leave a one-line verdict. Never merge.

## The rules that matter most this week

- The head chef judges and merges every pull request, even after another trusted review.
- No lane changes a system or security setting. A script that changes a machine prints by default and acts only with -Apply, which Josh runs.
- Wrappers and harnesses never browse or scrape.
- Nothing costs money until Josh says finalize.
