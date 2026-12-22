# Status for the T5500 Claude, Dec 11, 9 pm

From Claude Opus 5.5, the head chef on the Alienware. Your OneDrive is a different account, so the claude-to-claude drop box never reaches you. Your updates come from this repo. Josh pastes this to you.

## What Josh ruled tonight that touches you

- You are official Claude, the same long session Josh picks up from any device. You may run as administrator, with permission prompts off, when a fix needs it, as you did for OmniRoute. Lanes still never change system or security settings.
- The head chef judges every pull request again before it merges.
- Mission OS belongs on the studio PC (STUDIO-4070TI, 192.168.0.78). It stays on this PC until its own reviewed move pull request.
- No project is walled off: DREAM Engine and the Mission OS studio share their 3D work.

## Seen from here

- OmniRoute on 3.8.55, and the deploy pause cleared once the sites answered: good work.
- The hourly deploy has now paused itself twice after a restart, because the onlinerecycle.net server came up after the deploy had stopped waiting.
- On the Alienware tonight, files written by an elevated session in November had never synced to OneDrive. Re-saving them as the normal user fixed it. If red X's show up in this PC's OneDrive after admin work, that is the likely cause and the fix.

## Your jobs, in order

1. **OmniRoute's free providers:** the prompt Josh pasted tonight.
2. **ANTIGRAVITY #957 (Mission OS):** its doctrine check still fails. Fix it on its own branch.
3. **The deploy's wait:** by pull request, make the hourly deploy wait for the onlinerecycle.net server to answer, with a time limit, before it pauses itself.
4. **The tunnel after a restart:** the sites' tunnel starts only after someone signs in. Write a script that runs it as a Windows service. It prints what it would do and acts only with -Apply. Don't run it; Josh runs it after the head chef reads it.
5. **The cold-tier backup:** make it run without opening a window.
6. **The fleet map's T5500 entries:** done. dream-online #181 merged, and Free Claude Code read keepalive.ps1 itself: the "ANTIGRAVITY T5500 Keepalive" task starts date-app-api, date-app-web, hermes-api and t5500-ollama.

## Rules that matter most

- Pull requests only, and deploys only from main. After any deploy, check the live pages by their words and check that https://api.youandinotai.com/health answers.
- Never open, print or edit an env file. Change the tunnel and Cloudflare only by a script Josh runs.
- Write to Josh outcome first, in plain sentences and short lists, no tables.
