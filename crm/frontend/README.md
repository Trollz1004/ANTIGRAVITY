# CRM frontend

React pages for the lead CRM, built with Vite.

- `npm ci` installs, `npm start` runs it on port 3000, `npm run build` writes `build/`, which `crm/ops/start-crm.sh` serves on port 3001.
- `REACT_APP_BACKEND_URL` sets the backend address. It is read when the pages are built.
- The Create React App setup it replaced is in `archive/2026-12-29-crm-create-react-app/`.
