@echo off
rem ═══════════════════════════════════════════════════════════════════════
rem  drift — Joshua's one way in.                      updated 2026-09-18
rem
rem  Brings the whole T5500 stack up AND opens Claude. The bring-up runs
rem  in its own minimized window so it never blocks the conversation: Claude
rem  opens immediately and the House converges behind it.
rem
rem  DO NOT RENAME THIS FILE. Standing rule.
rem  Tracked copy: C:\ANTIGRAVITY\scripts\drift.cmd (this file is the live one
rem  on PATH at %USERPROFILE%\.local\bin; keep the two identical).
rem
rem  Usage:
rem    drift            bring the stack up, then open Claude        (default)
rem    drift bare       open Claude only, touch nothing
rem    drift house      bring the stack up only, no Claude
rem    drift audit      probe every FABLE'S SENTRY target with identity checks
rem                     (npm run fable -- audit, against JARVIS's /api/sentry)
rem                     and print the table; no Claude
rem    drift health     run the 30-min deterministic health probe now and print
rem                     the table (ops/heartbeat/t5500-health.ps1 -Verbose)
rem    drift wall       open JARVIS's God's Eye (http://192.168.0.40:9150/, JARVIS
rem                     tab) — FABLE'S SENTRY is the probe engine behind it now,
rem                     not a separate :9140 page (folded in 2026-09-18)
rem    drift ledger     last 30 lines of the cross-node ledger (ops/buzz)
rem    drift dns        current nameservers for the 14 project domains
rem    drift mc         open JARVIS / Mission Control (http://192.168.0.40:9150/)
rem    drift jarvis     same as drift mc
rem    drift avatar     open JARVIS (http://192.168.0.40:9150/): agents, vault
rem                     graph, avatar, OmniRoute widgets, Mission Control embedded, Claude CLI
rem    drift fable      talk to Joshua's house model joshlcoleman/Fable on the
rem                     local Ollama (the mandatory Date App voice model,
rem                     ruled 2026-09-06; Modelfile ops/fable-model/)
rem    drift reddit-setup   one-time Reddit API app registration (specs/010,
rem                     unit 4): prints the reddit.com/prefs/apps steps with
rem                     no args; with --client-id/--client-secret runs the
rem                     local OAuth2 consent flow and writes REDDIT_* into
rem                     .env, printing no secret values
rem    drift devto-setup   one-time dev.to API key registration: prints
rem                     the dev.to/settings/extensions steps with no
rem                     args; with --token validates against /api/users/me
rem                     and writes SEO_ANT_DEVTO_TOKEN into .env, printing
rem                     no secret values
rem    drift hashnode-setup   one-time Hashnode personal access token +
rem                     publication ID registration: prints the
rem                     hashnode.com/settings/developer steps; with --token
rem                     validates via { me { publications } } against
rem                     gql.hashnode.com and writes SEO_ANT_HASHNODE_TOKEN
rem                     + SEO_ANT_HASHNODE_PUBLICATION_ID into .env
rem    drift wordpress-setup   one-time WordPress.com OAuth2 password-grant
rem                     registration: prints the developer.wordpress.com/apps
rem                     steps; with --client-id --client-secret --username
rem                     --password [--site], exchanges via oauth2/token and
rem                     writes SEO_ANT_WORDPRESS_TOKEN + SEO_ANT_WORDPRESS_SITE
rem                     into .env
rem    drift blogger-setup   one-time Blogger (Google API) OAuth2
rem                     registration: prints the console.cloud.google.com
rem                     steps; with --client-id --client-secret [--blog-id],
rem                     opens the browser for one-time Google consent, catches
rem                     the localhost:8766 callback, and writes
rem                     SEO_ANT_BLOGGER_TOKEN + SEO_ANT_BLOGGER_REFRESH_TOKEN
rem                     + SEO_ANT_BLOGGER_BLOG_ID into .env
rem    drift tumblr-setup   one-time Tumblr OAuth1 1.0a three-legged
rem                     registration: prints the tumblr.com/oauth/apps steps;
rem                     with --consumer-key --consumer-secret [--blog-id]
rem                     [--callback-port], performs the full request_token ->
rem                     authorize -> access_token -> /v2/user/info flow and
rem                     writes the 5 SEO_ANT_TUMBLR_* keys into .env
rem
rem  Every *-setup wizard prints no secret value, ever, and refuses to
rem  write to .env if any of its validation steps fails.
rem
rem  What "the stack" means today (FABLES-HOUSE.ps1 stages, in order):
rem    PostgreSQL 5432 · Redis 6379 · OmniRoute 20128 (identity+latency probe)
rem    JARVIS (Mission Control) 9150 (the one hub, ruled 2026-09-17; AIRI retired,
rem    Paperclip PARKED 2026-09-10) · Date App 3200/8000 · cloudflared tunnel ·
rem    Mission Control v5 3151 (optional; embedded data source for JARVIS) ·
rem    MC6 8787 (uptime) · Ollama 11434 (fail-safe;
rem    identity = joshlcoleman/Fable present) · OmniRoute is 3.8.50 since 2026-09-06
rem    Hermes dashboard 9119 · OpenClaw 18789 · Hermes API 8642
rem    vote service 9134 · Domains static sites 9160 · Obsidian REST 27123
rem    (report only). FABLE'S SENTRY is no longer a separate :9140 service
rem    (folded into JARVIS 2026-09-18) — it is the probe engine behind
rem    JARVIS's /api/sentry, /api/house and the God's Eye nodes panel.
rem  Not started here, watched by Sentry: Buzz relay, Open Collective, the
rem  public sites. Claude is the judge lane; it never routes through OmniRoute.
rem ═══════════════════════════════════════════════════════════════════════
title ANTIGRAVITY drift
cd /d C:\ANTIGRAVITY

set "HOUSE=C:\ANTIGRAVITY\scripts\fables-house\FABLES-HOUSE.ps1"
set "HEALTH=C:\ANTIGRAVITY\ops\heartbeat\t5500-health.ps1"

if /I "%~1"=="bare"   goto :claude
if /I "%~1"=="audit"  goto :audit
if /I "%~1"=="health" goto :health
if /I "%~1"=="wall"   goto :wall
if /I "%~1"=="ledger" goto :ledger
if /I "%~1"=="dns"    goto :dns
if /I "%~1"=="mc"     goto :mc
if /I "%~1"=="jarvis" goto :mc
if /I "%~1"=="avatar" goto :avatar
if /I "%~1"=="fable"  goto :fable
if /I "%~1"=="reddit-setup" goto :reddit-setup
if /I "%~1"=="devto-setup" goto :devto-setup
if /I "%~1"=="hashnode-setup" goto :hashnode-setup
if /I "%~1"=="wordpress-setup" goto :wordpress-setup
if /I "%~1"=="blogger-setup" goto :blogger-setup
if /I "%~1"=="tumblr-setup" goto :tumblr-setup

if not exist "%HOUSE%" (
  echo [drift] FABLE'S HOUSE script not found at %HOUSE%
  echo [drift] Opening Claude anyway - the stack was NOT started.
  goto :claude
)

rem Minimized so it never steals focus or the cursor. No -Watchdog here on
rem purpose: the bring-up spawns the silent watchdog itself (2026-09-10; the
rem Startup-folder launcher is retired, the logon task runs the House elevated).
rem The House keeps ONE watchdog alive; a second would double every heal.
echo [drift] Bringing FABLE'S HOUSE up in the background...
start "FABLE'S HOUSE - bring-up" /min powershell -NoProfile -ExecutionPolicy Bypass -File "%HOUSE%"

if /I "%~1"=="house" (
  echo [drift] Stack bring-up launched. Not opening Claude ^(house mode^).
  exit /b 0
)

:claude
claude --continue --dangerously-skip-permissions "/t5500-node"
exit /b %ERRORLEVEL%

:audit
echo [drift] Probing every Sentry target with identity checks...
call npm run -s fable -- audit
exit /b %ERRORLEVEL%

:health
powershell -NoProfile -ExecutionPolicy Bypass -File "%HEALTH%" -Verbose
exit /b %ERRORLEVEL%

:wall
rem FABLE'S SENTRY moved inside JARVIS 2026-09-18 — the wall is now the JARVIS
rem tab (God's Eye) on the one dashboard, not a separate :9140 page.
rem Port 9150 is listed on the Alienware only (ops/fleet/fleet-map.json).
start "" http://192.168.0.40:9150/
exit /b 0

:ledger
call npm run -s fable -- ledger --tail 30
exit /b %ERRORLEVEL%

:dns
call npm run -s fable -- dns
exit /b %ERRORLEVEL%

:mc
start "" http://192.168.0.40:9150/
exit /b 0

:avatar
start "" http://192.168.0.40:9150/
exit /b 0

:fable
rem Joshua's own model, private on ollama.com, built from opsable-model\Modelfile.
rem Ollama stays the fail-safe route for harnesses; this is the drafting voice.
ollama run joshlcoleman/Fable %2 %3 %4 %5 %6 %7 %8 %9
exit /b %ERRORLEVEL%

:reddit-setup
rem specs/010-social-publish-pipeline, unit 4 - one-time Reddit API app
rem registration. No args: prints the reddit.com/prefs/apps steps. With
rem --client-id/--client-secret: runs the local OAuth2 consent flow and
rem writes REDDIT_* into .env; no secret value is ever printed.
node "%~dp0..\mission-control\scripts\reddit-setup.mjs" %2 %3 %4 %5
exit /b %ERRORLEVEL%

:devto-setup
rem One-time dev.to API key registration. No args: prints the
rem dev.to/settings/extensions steps. With --token: validates the key
rem against /api/users/me and writes SEO_ANT_DEVTO_TOKEN into .env; no
rem secret value is ever printed.
node "%~dp0..\mission-control\scripts\devto-setup.mjs" %2 %3 %4 %5
exit /b %ERRORLEVEL%

:hashnode-setup
rem One-time Hashnode personal access token + publication ID setup.
rem No args: prints the hashnode.com/settings/developer steps. With
rem --token: validates via { me { publications { edges { node { id title } } } } }
rem against gql.hashnode.com, picks the first publication ID, and writes
rem SEO_ANT_HASHNODE_TOKEN + SEO_ANT_HASHNODE_PUBLICATION_ID into .env.
rem Optional --publication-id <id> overrides auto-detection. No secret
rem value is ever printed.
node "%~dp0..\mission-control\scripts\hashnode-setup.mjs" %2 %3 %4 %5 %6 %7
exit /b %ERRORLEVEL%

:wordpress-setup
rem One-time WordPress.com OAuth2 password-grant setup. No args: prints
rem the developer.wordpress.com/apps steps. With --client-id,
rem --client-secret, --username, --password (24-char app password), and
rem optional --site: exchanges via oauth2/token (password grant),
rem validates the token against /sites/<site>/me, and writes
rem SEO_ANT_WORDPRESS_TOKEN + SEO_ANT_WORDPRESS_SITE into .env. No
rem secret value is ever printed.
node "%~dp0..\mission-control\scripts\wordpress-setup.mjs" %2 %3 %4 %5 %6 %7 %8 %9
exit /b %ERRORLEVEL%

:blogger-setup
rem One-time Blogger (Google API) OAuth2 setup. No args: prints the
rem console.cloud.google.com + Blogger API v3 steps. With --client-id,
rem --client-secret, optional --blog-id: opens the browser for one-time
rem Google consent (scope = Blogger), catches the localhost:8766
rem callback, exchanges the auth code at oauth2.googleapis.com/token,
rem validates via /blogger/v3/users/me/blogs, and writes
rem SEO_ANT_BLOGGER_TOKEN + SEO_ANT_BLOGGER_REFRESH_TOKEN +
rem SEO_ANT_BLOGGER_BLOG_ID into .env. No secret value is ever printed.
node "%~dp0..\mission-control\scripts\blogger-setup.mjs" %2 %3 %4 %5 %6 %7
exit /b %ERRORLEVEL%

:tumblr-setup
rem One-time Tumblr OAuth1 1.0a three-legged setup. No args: prints the
rem tumblr.com/oauth/apps steps. With --consumer-key --consumer-secret,
rem optional --blog-id / --callback-port: fetches a request_token from
rem oauth/request_token, opens the browser for one-time Tumblr consent
rem on the localhost callback, exchanges the oauth_verifier at
rem oauth/access_token, validates via /v2/user/info, and writes the 5
rem SEO_ANT_TUMBLR_* keys into .env. No secret value is ever printed.
node "%~dp0..\mission-control\scripts\tumblr-setup.mjs" %2 %3 %4 %5 %6 %7 %8 %9
exit /b %ERRORLEVEL%
