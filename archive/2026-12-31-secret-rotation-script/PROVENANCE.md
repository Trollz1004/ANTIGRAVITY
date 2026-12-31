# Retired: secret rotation script

- Moved here on 2026-12-31 from `domains/youandinotai.com/backend` (`scripts/rotate_all_secrets.py` and `SECRETS_ROTATION_CHECKLIST.md`).
- Why: it wrote every new password and key in full to its log. It also points at `backend/fastapi-app`, a folder that left main on 2026-09-17, so in this repo it stops with "Config file not found".
- Changed on the way in: it no longer prints or logs any value. The version before that is in git at commit 16e5e60fb.
- Do not run it. It never saved the values it made, so it can't rotate anything.
- Still in use and untouched: `app/secrets_rotation.py`, which tracks rotation dates and logs names only.
