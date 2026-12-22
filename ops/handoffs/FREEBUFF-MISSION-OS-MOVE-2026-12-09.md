# Freebuff handoff: moving Mission Control to STUDIO-4070TI (2026-12-09)

From Claude (Opus), for Josh and for Freebuff. Nothing here starts until Josh says so in his own words. Read the whole file first. Write to Josh in plain sentences, outcome first, no tables.

## Where things stand

Mission Control (Mission OS, port 3130) runs on the T5500 and stays there until a separate, reviewed pull request moves it. ANTIGRAVITY pull request #836 makes the move possible and safe, but it does not make it: the fleet map (ops/fleet/fleet-map.json) still places mission-os on the T5500. While it does, the T5500 keepalive never asks STUDIO anything, so nothing you do on STUDIO can stop or change the T5500 copy.

The move itself is a small pull request that changes three things: the node and host of the mission-os entry in ops/fleet/fleet-map.json (studio-4070ti, 192.168.0.74), CANONICAL_SHA256 in ops/fleet/fleet-map.test.mjs, and the mission-os url in .claude/launch.json. It is opened only after every check in step 7 passes, and Claude judges it like any other pull request.

On 2026-12-09, the STUDIO copy (task "STUDIO Mission Control") runs code from before #836. Its /health names no fleet node, it has no token, it listens on 127.0.0.1 only, and it answers 403 when asked by its own LAN address. The T5500 cannot reach 192.168.0.74:3130 at all.

## Gates

- Start only when Josh tells you, and only after #836 has merged.
- These steps work in STUDIO's Mission OS runtime, %USERPROFILE%\studio\mission-control\, and its "STUDIO Mission Control" task. The Claudia brief keeps that folder closed to you; it opens for this job only when Josh says so.
- Never touch %USERPROFILE%\parked-adult\ or %USERPROFILE%\studio\yesterdays-news-today\, the T5500's tunnel or Cloudflare settings, or any env file. Secrets are named, never shown.
- Steps 1, 4 and 5 belong to Claude and Josh, not to you. Wait for each one before the step after it.

## The steps, in this order

1. The dream-online rename (Claude). dream-online's fleet map calls 192.168.0.74 "i9". It is renamed to studio-4070ti, with only name, CPU, RAM and LAN address, in its own pull request. The firewall rule in step 6 carries the node id in its name, so the name is settled first.

2. Pull merged main into the STUDIO runtime tree, fast-forward only, and restart the "STUDIO Mission Control" task. Check on STUDIO that its own /health (http://127.0.0.1:3130/health) now shows "fleetNode":"studio-4070ti". It still says "lanReady":false; that is right until step 6.

3. Copy the Mission OS working state from the T5500's C:\ANTIGRAVITY into the same paths in the STUDIO tree. None of it is in git, so a pull never brings it:
   - mission-os/marketing-plans.json
   - mission-os/scc-comments.json
   - ops/marketing-inbox, every untracked file in it, approved/ and processed/ included (121 untracked files on 2026-12-08; approved/ held 64 and processed/ held 6)
   - mission-control/data/proposals (7 files on 2026-12-08)
   - ops/dateapp-marketing-engine/state/rotation.json, the tag-city rotation
   - ops/heartbeat/TRIGGERS.jsonl
     Check that the file counts match on both machines. The T5500 copy keeps working while you do this, so this copy is a first pass; the last copy happens right before the move pull request merges.

4. Re-point the T5500-side writers (Claude). The date-app desk (services/dateapp-desk-mcp/server.mjs) writes drafts straight into ops/marketing-inbox under ANTIGRAVITY_ROOT, which is C:/ANTIGRAVITY on the T5500. After the move, Mission OS reads the inbox in STUDIO's tree, so those drafts would sit on the T5500 where nobody sees them. The desk gets its own pull request that posts drafts through the Mission OS API at the fleet map address instead.

5. Give the T5500 callers the fleet token (Josh). On 2026-12-09, neither FLEET_SHARED_TOKEN nor MISSION_OS_TOKEN is set in the T5500's user or machine environment, and the date-app desk reports MISSION_OS_TOKEN missing. Every T5500 caller that will call STUDIO's guarded pages needs the same FLEET_SHARED_TOKEN value the other nodes use: the date-app desk first, and the OpenClaw sentry's node watchdog if its STUDIO light should check pages rather than only see the guard answer. Only Josh sets secrets.

6. Token and firewall on STUDIO. Put FLEET_SHARED_TOKEN, with that same value, into the environment of the "STUDIO Mission Control" task and restart it. Look at the firewall rule that already mentions 3130 on STUDIO; nobody has checked its direction or scope. Then allow inbound TCP 3130 from the three fleet nodes only. This is the rule ops/fleet/firewall-allowlist.ps1 -Node studio-4070ti prints once the map places Mission OS on STUDIO:
   New-NetFirewallRule -Name 'ANTIGRAVITY-Fleet-studio-4070ti-mission-os-TCP-3130' -DisplayName 'ANTIGRAVITY Fleet [studio-4070ti] Mission OS (TCP 3130, lan-guarded, token=FLEET_SHARED_TOKEN)' -Group 'ANTIGRAVITY-Fleet' -Direction Inbound -Action Allow -Protocol TCP -LocalPort 3130 -RemoteAddress 192.168.0.15,192.168.0.40,192.168.0.74 -Profile Private -Enabled True
   While the map still says t5500, this changes nothing on the T5500.

7. Checks, run from the T5500 or the Alienware, never from STUDIO itself. Quote each answer body in the move pull request:
   - http://192.168.0.74:3130/health answers "service":"mission-os", "fleetNode":"studio-4070ti" and "lanReady":true.
   - http://192.168.0.74:3130/api/mos-state.json answers 200 with "identity":"mission-agent-os" when the request carries the fleet token in the X-Mission-OS-Token header, and 401 without it. A 200 on /health alone is not proof.
   - The state counts from step 3 still match, after a last copy.
   - The date-app desk's pull request from step 4 has merged, and the desk reports its token present.

8. The move pull request (Claude or Freebuff opens it; Claude judges it). It changes only the three things named at the top. Once the hourly pull brings it to the T5500, the keepalive reads the new placement on its next pass. It hands over only after STUDIO has passed its check three passes in a row, about ten minutes, and only then disables and stops the T5500 copy. Until then the T5500 copy keeps running and healed.

## If something goes wrong after the move

If STUDIO's copy stops passing its check after the hand-over, Mission Control is dark for up to three keepalive passes, about ten minutes, and then the T5500 copy comes back by itself. It hands over again only after three more good passes in a row. To undo the move for good, revert the move pull request: on the first pass after the pull, the keepalive re-enables and starts the T5500 task. The keepalive's PAUSE file blocks every hand-over action while it exists.

## Report

Tell Josh after each step you did, in two or three plain sentences, with the answer bodies from your checks. Write nothing about tokens except their names.
