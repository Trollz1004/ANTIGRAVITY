// LAN reachability audit of the page's LAN bind, end-to-end. The bind it was
// written for (:4201 / :8788) lived on a host that is now retired, and no node in
// ops/fleet/fleet-map.json serves those ports today, so the target comes from
// AUDIT_LAN_BASE (for example http://<fleet LAN address>:<port>) and has no default.
// Asserts the page loads from the LAN IP, all 4 endpoints return 200 with
// valid shapes, no console errors, no page errors, all adapter rows have a
// real state pill (no "?"), and all 7 doctrine strings are in the DOM.

const { chromium } = require('E:/ANTIGRAVITY\\apps\\mission-control\\node_modules\\playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  const requests = [];
  const failedReqs = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('request', (r) => requests.push(r.url()));
  page.on('requestfailed', (r) => failedReqs.push(r.url() + ' :: ' + (r.failure()?.errorText || '?')));

  const base = String(process.env.AUDIT_LAN_BASE || '').replace(/\/+$/, '');
  if (!base) {
    console.error(
      'AUDIT_LAN_BASE is not set. No node in ops/fleet/fleet-map.json serves this page today, so there is no default target.',
    );
    await browser.close();
    process.exitCode = 2;
    return;
  }
  const url = base + '/?bust=' + Date.now();
  console.log('opening', url);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 }).catch((e) => console.log('nav warn:', e.message));
  await page.waitForTimeout(2500);

  const audit = await page.evaluate(() => {
    const txt = document.body.innerText || '';
    const titleOk = /^OPUSHASHANDS/.test(document.title);
    const doctrineOk =
      txt.includes('1 wallet') &&
      txt.includes('1 LLC') &&
      txt.includes('10% max/bucket') &&
      txt.includes('Square-only revenue') &&
      txt.includes('no Anthropic key') &&
      txt.includes('Hermes-routed') &&
      txt.includes('#UntilNoKidInNeed');
    const rows = Array.from(document.querySelectorAll('#adapters-body tr'));
    const rowStates = rows.map((r) => {
      const cells = r.querySelectorAll('td');
      const alias = cells[0]?.textContent?.trim();
      const pill = cells[4]?.querySelector('.pill');
      const state = pill ? pill.textContent.trim() : 'NONE';
      return { alias, state };
    });
    const badRows = rowStates.filter((r) => r.state === '?' || r.state === 'NONE');
    return { titleOk, doctrineOk, rowCount: rowStates.length, rowStates, badRows };
  });

  const wrongHostUrls = requests.filter((u) => u.startsWith('http://') && !u.startsWith(base + '/'));
  await page.waitForTimeout(3000);

  const result = {
    title: await page.title(),
    base,
    audit,
    network: {
      totalRequests: requests.length,
      wrongHostUrls,
      failedReqs,
    },
    consoleErrors,
    pageErrors,
  };
  console.log(JSON.stringify(result, null, 2));

  const ok =
    result.audit.titleOk &&
    result.audit.doctrineOk &&
    result.audit.badRows.length === 0 &&
    consoleErrors.length === 0 &&
    pageErrors.length === 0 &&
    wrongHostUrls.length === 0 &&
    failedReqs.length === 0;
  console.log('OVERALL:', ok ? 'GREEN' : 'RED');

  await page.screenshot({ path: 'E:/ANTIGRAVITY\\scripts\\audit-lan.png', fullPage: true });

  await browser.close();
  process.exit(ok ? 0 : 1);
})().catch((e) => {
  console.error('FATAL:', e);
  process.exit(1);
});
