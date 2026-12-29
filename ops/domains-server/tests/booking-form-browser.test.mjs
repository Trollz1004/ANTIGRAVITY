// Drives the real booking page in a real browser. Skipped where Playwright is
// not installed.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SERVER_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'server.mjs');
const LOOPBACK = ['127', '0', '0', '1'].join('.');
const SITE = 'onlinerecycle.net';

let chromium = null;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  // not installed here
}
const skip = !chromium;

let child;
let browser;
let dir;
let port;

before(async () => {
  if (skip) return;
  port = await new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.on('error', reject);
    srv.listen(0, LOOPBACK, () => {
      const { port: p } = srv.address();
      srv.close(() => resolve(p));
    });
  });
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'orc-page-'));
  const env = {
    ...process.env,
    DOMAINS_SERVER_PORT: String(port),
    DOMAINS_SERVER_HOST: LOOPBACK,
    ORC_BOOKINGS_DIR: dir,
    ORC_STATS_DIR: path.join(dir, 'stats'),
  };
  delete env.ORC_NOTIFY_TELEGRAM_TOKEN;
  delete env.ORC_NOTIFY_TELEGRAM_CHAT;
  child = spawn(process.execPath, [SERVER_PATH], { env, stdio: 'ignore', windowsHide: true });
  browser = await chromium.launch({ args: [`--host-resolver-rules=MAP ${SITE} ${LOOPBACK}`] });
});

after(async () => {
  await browser?.close();
  child?.kill();
  if (dir) fs.rmSync(dir, { recursive: true, force: true });
});

async function openPage(query = '', prepare = async () => {}) {
  const page = await browser.newPage();
  await page.route(
    (url) => url.hostname !== SITE,
    (route) => route.abort(),
  );
  await prepare(page);
  for (let i = 0; ; i += 1) {
    try {
      await page.goto(`http://${SITE}:${port}/${query}`, { waitUntil: 'load' });
      break;
    } catch (err) {
      if (i > 40) throw err;
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  await page.waitForFunction(() => document.querySelectorAll('#slot-strip button').length > 0);
  return page;
}

const service = (page) => page.inputValue('input[name="serviceType"]');
const press = (page, selector) => page.locator(selector).evaluate((el) => el.click());

async function fillForm(page, over = {}) {
  const values = {
    'bf-name': 'Taylor Reed',
    'bf-phone': '321-555-0142',
    'bf-devices': 'one laptop',
    ...over,
  };
  for (const [id, value] of Object.entries(values)) {
    await page.locator(`#${id}`).evaluate((el, v) => {
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  }
}

test('a pickup link opens pickup even when a drop-off draft was saved', { skip }, async () => {
  const page = await openPage();
  await fillForm(page);
  await page.goto(`http://${SITE}:${port}/?service=pickup#book`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelectorAll('#slot-strip button').length > 0);
  assert.equal(await service(page), 'pickup');
  assert.equal(await page.inputValue('#bf-name'), 'Taylor Reed');
  await press(page, '#tab-dropoff');
  await page.evaluate(() => {
    window.location.hash = '#faq';
  });
  await page.waitForTimeout(100);
  assert.equal(await service(page), 'dropoff');
  await page.close();
});

test('a house number is not taken for the ZIP code, and the reason is announced', { skip }, async () => {
  const page = await openPage('?service=pickup');
  await fillForm(page, { 'bf-address': '24500 Oak Street', 'bf-city': 'Sorrento' });
  await press(page, '#bf-submit-btn');
  const box = page.locator('#booking-error');
  assert.equal(await box.getAttribute('role'), 'alert');
  assert.match(await box.textContent(), /5-digit Central Florida ZIP/);
  await page.close();
});

test('choosing a time keeps the keyboard focus on it and says it is chosen', { skip }, async () => {
  const page = await openPage();
  const button = page.locator('#slot-strip button:not([disabled]):not(.selected)').first();
  const label = await button.textContent();
  await button.evaluate((el) => {
    el.focus({ preventScroll: true });
    el.click();
  });
  const focused = await page.evaluate(() => [
    document.activeElement.textContent,
    document.activeElement.getAttribute('aria-pressed'),
  ]);
  assert.deepEqual(focused, [label, 'true']);
  await page.close();
});

test('a finished booking puts the form away until another window is wanted', { skip }, async () => {
  const page = await openPage();
  await fillForm(page);
  let release;
  const gate = new Promise((r) => (release = r));
  await page.route('**/api/book', async (route) => {
    await gate;
    await route.continue();
  });
  await press(page, '#bf-submit-btn');
  await press(page, '#slot-strip button:not([disabled]):not(.selected) >> nth=0');
  assert.equal(await page.locator('#bf-submit-btn').isDisabled(), true);
  release();
  await page.waitForFunction(() => document.getElementById('booking-confirm-box').style.display === 'block');
  assert.equal(await page.locator('#booking-form').evaluate((el) => getComputedStyle(el).display), 'none');
  await press(page, '#schedule-another-btn');
  assert.notEqual(await page.locator('#booking-form').evaluate((el) => getComputedStyle(el).display), 'none');
  await page.close();
});

test('a page left open overnight loads the new days', { skip }, async () => {
  const start = new Date('2027-03-02T23:00:00-05:00');
  const page = await openPage('', async (p) => {
    await p.clock.install({ time: start });
    await p.route('**/api/booking-config', (route) => route.abort());
  });
  await page.unroute('**/api/booking-config');
  let calls = 0;
  await page.route('**/api/booking-config', (route) => {
    calls += 1;
    return route.fulfill({
      json: { ok: true, upcomingDays: [{ iso: '2027-03-03', dow: 'Today', dom: 'Mar 3' }], bookedSlots: [] },
    });
  });
  await page.clock.setFixedTime(new Date('2027-03-03T08:30:00-05:00'));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForTimeout(200).catch(() => {});
  assert.equal(calls, 1);
  assert.match(await page.locator('#date-strip').textContent(), /TodayMar 3/);
  await page.close();
});
