# CRM Create React App setup, retired 2026-12-29

- From `crm/frontend`: `craco.config.js` and `plugins/health-check/`. They only work with webpack; the pages now build with Vite.
- Why: `react-scripts` is no longer maintained and carried 52 known package advisories with no fix. A clean `npm ci` also failed on conflicting versions.
- The old `public/index.html` loaded a script from the original hosting company and turned on session recording to that company's analytics account. The CRM shows lead details, so both are gone and the page is not copied here. Git history has it: `git log -- crm/frontend/public/index.html`.
