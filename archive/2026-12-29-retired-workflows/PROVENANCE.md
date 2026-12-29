# Retired workflows, 2026-12-29

Moved here from `.github/workflows/`. Each one checked a folder that is no longer in this repo, so it could only fail.

- `aggregator-env-audit.yml` checked `services/health-aggregator`. Every push run listed since 2026-08-16 failed.
- `mission-control-ci.yml` checked `apps/mission-control` and `services/mission-control-api`.
- `v5-test-gate.yml` checked `mission-control-v5`.

None of them is a required check. The current `mission-control` folder is not one they covered. To bring one back, restore the folder it checks, move the file back and give it `permissions: contents: read`.
