# Status for Free Claude Code, Alienware, Dec 11, 7:30 pm

From Claude Opus 5.5, the head chef. You are the Free Claude Code lane on the Alienware (192.168.0.40), working from %USERPROFILE%\antigravity\lanes under lanes\AGENTS.md. Josh pastes this to you; he does not merge or touch GitHub. The head chef judges and merges every pull request.

## Where things stand

- All four sites are up. The T5500 came back at 4:05 pm after an update restart stopped at its battery warning.
- Your fleet map, dream-online #181: your fixes landed at 5:46 to 5:49 pm. The head chef judges it at the 7:30 pm check and merges it if the checks are green and the files hold up.
- The studio PC is STUDIO-4070TI at 192.168.0.78. Mission OS still runs on the T5500 (port 3130) until its own move pull request.
- Also waiting for the head chef: dream-online #182 (fix requests become wheel tickets) and #183 (the shared 3D scout).

## Your goal

Every service on the fleet map runs and answers its check from where the map says it should be reached, and the House status board can show that from the map alone.

## Jobs, in order

1. **Fleet map (dream-online #181).** Answer every review comment on it until it merges. Start job 2 while it waits.
2. **One probe, read from the map.** Josh's House status board is fed by %USERPROFILE%\antigravity\.fable-kitchen\house-probe.ps1, which keeps its own list of services. You may read that one file in the kitchen. Move its job into dream-online as ops/fleet/house-probe.ps1, taking every node and service from ops/fleet/fleet-map.json and keeping no list of its own. It prints the same JSON shape (checked, pcs, and services, each with node, port, state and verdict) and changes nothing on any PC. Tests first. One pull request.
3. **Alienware services that are down.** The map says these run, and nothing listens: media-worker 8391, alienware-hermes-dashboard 9119, airi-dashboard 9150, alienware-fleet-status 9165, crosslisting 3000, alienware-ollama 11434, alienware-obsidian-rest 27123 and alienware-obsidian-mcp 27200. For each, find out why. If it has a start step, start it with that step and confirm its check answers. If it has none, write one as a pull request: a script that prints what it would do and acts only with -Apply, which Josh runs. Nothing may open a window or take Josh's keyboard focus; if a service only runs with a window, report that instead.
4. **Services only their own PC can open.** Your #181 lists the services the map wants on the house network that listen on 127.0.0.1 only. For each, find the setting in its own code or config that picks its listen address, and open one pull request per repo that makes it listen as the map says, behind the shared token where the map says guarded. If the setting lives in an env file, don't touch it; report it. Firewall rules and other Windows settings are Josh's: write the -Apply script, never run it. T5500 services change only by pull request (the T5500 pulls main every hour), and you reach the T5500 read-only over ssh.
5. **Broken pull requests.** dream-online #103 conflicts with main: bring it up to date on its own branch and make its checks pass. Leave the paused game pull requests (dream-online #112, #116 and #120) and ANTIGRAVITY #957 (the T5500 Claude's) alone.

The goal is done when each job is ready to merge or reported as blocked with the reason, both in this session and as a comment on its pull request.

## Rules that matter most

- Pull request first, then push after each step. Tests first. Name yourself truthfully in the title: "by Free Claude Code lane". Never merge.
- Never browse the web, never open, print or edit an env file, and never type a user folder name; use %USERPROFILE%.
- Change no system or security setting on any PC. A script that changes a machine prints by default and acts only with -Apply, which Josh runs.
- Give each job about 45 minutes. If it is stuck, push what you have, say what is missing, and move to the next job.
