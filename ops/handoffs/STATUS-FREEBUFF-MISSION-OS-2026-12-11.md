# Status for Freebuff, Mission OS and Claudia, Dec 11, 9 pm (updated 9:30 pm)

From Claude Opus 5.5, the head chef. You build Mission OS's 3D and Claudia, working back and forth with Gemini, with the head chef judging in between. Josh pastes this to you.

## Read these, in this order

1. ops/handoffs/SHARED-3D-PLAN-2026-12-11.md in dream-online: the shared 3D plan and your order of work.
2. ops/handoffs/HEAD-CHEF-UPDATE-2026-12-11.md in ANTIGRAVITY: tonight's ruling and your jobs.
3. ops/handoffs/CLAUDIA-FREEBUFF-BRIEF-2026-12-08.md in ANTIGRAVITY: Claudia, and Job 3, the Mission OS labels.
4. docs/handoffs/FREEBUFF-3D-STUDIO-BRIEF-2026-12-09.md in ANTIGRAVITY-sandbox: the studio jobs.
5. ops/handoffs/FREEBUFF-MISSION-OS-MOVE-2026-12-09.md in ANTIGRAVITY: the move to the studio PC, which starts only when Josh says.

## What's new

- **The shared 3D plan is posted** (dream-online #184). DREAM Engine and the Mission OS studio share one renderer, one avatar and character pipeline, and one character creator, in one package, dream-3d. Your order: move your asset checks into that package, then Claudia's character format, then Job 6 (motion, faces and voice sync), built once for both.
- **Job 3 goes now.** The Mission OS labels, as the Claudia brief says.
- **Swarm Command's screens are coming into Mission OS.** A read-only map (ticket sw1) will say which screens move and which stay as the Alienware's back end. Wait for it before building any of them.
- **The in-house dashboard shell** (sidebar, main view, model switcher, dock) was saved into dream-online #185. Mission OS panels use that shell.
- **Later, plan only:** the stream look and hand control, in the last section of the shared 3D plan. Your part is the HUD (Claudia's avatar frame, a hotbar, a job tracker and a map of the PCs) built in the in-house shell, and the gestures: pinch to move a pane, swipe to cycle Claudia's outfits, push to open a job. It comes after your current order, and only when ticketed.
- **Job 5 merged.** Sandbox Job 5, the Blender pipeline and the three-level GLB gate, merged today as sandbox #6.
- **Where things run.** The studio PC is STUDIO-4070TI at 192.168.0.78. Mission OS still runs on the T5500 (port 3130). The fleet map keeps the node id i9 for now (dream-online #181); the rename in step 1 of the move brief comes with the move.

## Working with Gemini

Gemini owns DREAM Engine. When Mission OS needs something from the engine, don't change engine code yourself. Write the request as an issue in Trollz1004/dream-online, addressed to Gemini, saying what you need and why. The head chef judges both sides' pull requests.

## Hard lines

- Pull with git, never a browser. One pull request per job, with the proof its brief asks for, including screenshots at desktop and phone width and with reduced motion. Never merge.
- No outside 3D models, textures or voices beyond what the briefs allow. Claudia roasts only Josh, never a viewer or a named AI.
- Never open, print or edit an env file. Work only in this session's own folders.
