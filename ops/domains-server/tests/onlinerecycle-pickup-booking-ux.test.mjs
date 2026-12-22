#!/usr/bin/env node
// Tests for od1: OnlineRecycle pickup booking UX, live summary, short options,
// no drop-off text in pickup mode, mobile header wrapping, and 20px/16px eyes rules.
// Run: node --test ops/domains-server/tests/onlinerecycle-pickup-booking-ux.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, '..', '..', '..', 'domains', 'onlinerecycle.net', 'site');

const readIndex = () => fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
const readCss = () => fs.readFileSync(path.join(SITE, 'styles.css'), 'utf8');

function extractBookingScript(html) {
  const marker = '<!-- Booking Calendar & Direct Slot Logic -->';
  const idx = html.indexOf(marker);
  assert.ok(idx !== -1, 'booking script marker must exist in index.html');
  const tail = html.slice(idx);
  const match = tail.match(/<script>([\s\S]*?)<\/script>/i);
  assert.ok(match && match[1], 'booking inline script must exist');
  return match[1];
}

function makeFakeElement(id = '', tagName = 'div') {
  const listeners = new Map();
  const attrs = new Map();
  const classes = new Set();
  const el = {
    id,
    tagName: tagName.toUpperCase(),
    type: '',
    value: '',
    textContent: '',
    disabled: false,
    required: false,
    src: '',
    href: '',
    style: { display: '' },
    children: [],
    options: [],
    selectedIndex: 0,
    classList: {
      add(c) {
        classes.add(c);
      },
      remove(c) {
        classes.delete(c);
      },
      toggle(c, force) {
        const shouldAdd = force === undefined ? !classes.has(c) : Boolean(force);
        if (shouldAdd) classes.add(c);
        else classes.delete(c);
      },
      contains(c) {
        return classes.has(c);
      },
    },
    setAttribute(k, v) {
      attrs.set(k, String(v));
    },
    getAttribute(k) {
      return attrs.has(k) ? attrs.get(k) : null;
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatchEvent(type, ev = {}) {
      for (const fn of listeners.get(type) || []) {
        fn({ preventDefault() {}, target: el, ...ev });
      }
    },
    click() {
      if (this.disabled) return;
      this.dispatchEvent('click');
    },
    appendChild(child) {
      this.children.push(child);
      return child;
    },
    scrollIntoView() {},
    focus() {},
  };
  let rawInnerHtml = '';
  Object.defineProperty(el, 'innerHTML', {
    get() {
      return rawInnerHtml;
    },
    set(v) {
      rawInnerHtml = String(v || '');
      if (rawInnerHtml === '') this.children = [];
    },
  });
  return el;
}

function mountBooking(html) {
  const scriptSource = extractBookingScript(html);
  const elements = new Map();
  const getEl = (id) => {
    if (!elements.has(id)) elements.set(id, makeFakeElement(id));
    return elements.get(id);
  };

  getEl('bf-service-type').value = 'dropoff';
  getEl('bf-count').value = '1-5 items';
  getEl('bf-wipe').value = 'Standard intake & storage wipe/destruction';

  // Build hero buttons matching data-select-service attributes in index.html
  const heroMatch = html.match(/<div class="hero-first-screen">([\s\S]*?)<\/div>\s*<\/section>/i);
  const selectButtons = [];
  if (heroMatch) {
    for (const m of heroMatch[1].matchAll(/<a\b[^>]*data-select-service="(dropoff|pickup)"[^>]*>/gi)) {
      const btn = makeFakeElement('', 'a');
      btn.setAttribute('data-select-service', m[1]);
      selectButtons.push(btn);
    }
  }

  const documentObj = {
    getElementById: getEl,
    createElement: (tag) => makeFakeElement('', tag),
    querySelectorAll(sel) {
      if (sel === '[data-select-service]') return selectButtons;
      return [];
    },
    addEventListener() {},
  };

  const fetchMock = async () => ({
    ok: true,
    status: 200,
    async json() {
      return { ok: true, timezone: 'America/New_York', bookedSlots: [] };
    },
  });

  const windowObj = {
    document: documentObj,
    location: { search: '', hash: '' },
    addEventListener() {},
    fetch: fetchMock,
  };

  const context = vm.createContext({
    window: windowObj,
    document: documentObj,
    fetch: fetchMock,
    Date,
    Intl,
    URLSearchParams,
    Math,
    String,
    Number,
    Boolean,
    Array,
    Object,
    JSON,
    RegExp,
    Error,
    setTimeout,
    clearTimeout,
    console,
  });

  vm.runInContext(scriptSource, context, { filename: 'index.html#od1-booking' });
  return { getEl, selectButtons };
}

test('Step 2: home hero has both Sorrento Drop-Off and Central FL Pickup buttons and pickup button activates pickup mode', () => {
  const html = readIndex();
  const heroMatch = html.match(/<div class="hero-first-screen">([\s\S]*?)<\/div>\s*<\/section>/i);
  assert.ok(heroMatch, 'hero-first-screen must exist');
  const heroHtml = heroMatch[1];

  const dropoffBtn = heroHtml.match(/<a\b[^>]*data-select-service="dropoff"[^>]*>([\s\S]*?)<\/a>/i);
  const pickupBtn = heroHtml.match(/<a\b[^>]*data-select-service="pickup"[^>]*>([\s\S]*?)<\/a>/i);
  assert.ok(dropoffBtn, 'hero must keep a drop-off button with data-select-service="dropoff"');
  assert.ok(pickupBtn, 'hero must add a pickup button with data-select-service="pickup"');
  assert.match(
    dropoffBtn[1],
    /Sorrento Drop-Off/,
    'drop-off button must use the page service name "Sorrento Drop-Off"',
  );
  assert.match(pickupBtn[1], /Central FL Pickup/, 'pickup button must use the page service name "Central FL Pickup"');

  const { getEl, selectButtons } = mountBooking(html);
  const heroPickup = selectButtons.find((b) => b.getAttribute('data-select-service') === 'pickup');
  assert.ok(heroPickup, 'pickup hero button must be wired');
  heroPickup.click();

  assert.equal(getEl('bf-service-type').value, 'pickup');
  assert.equal(getEl('tab-pickup').getAttribute('aria-selected'), 'true');
  assert.equal(getEl('tab-dropoff').getAttribute('aria-selected'), 'false');
  assert.equal(getEl('slot-heading-text').textContent, '2. Select a 2-Hour Central Florida Pickup Window');
  assert.equal(getEl('pickup-address-field').style.display, 'flex');
  assert.equal(getEl('pickup-city-field').style.display, 'flex');
});

test('Step 3: live booking summary sits just above Confirm Appointment and updates on service, day, and time changes', () => {
  const html = readIndex();
  const formMatch = html.match(/<form id="booking-form"[\s\S]*?<\/form>/i);
  assert.ok(formMatch, '#booking-form must exist');
  const formHtml = formMatch[0];

  const summaryIdx = formHtml.indexOf('id="booking-selection-summary"');
  const submitIdx = formHtml.indexOf('id="bf-submit-btn"');
  assert.ok(summaryIdx !== -1, '#booking-selection-summary must exist inside #booking-form');
  assert.ok(summaryIdx < submitIdx, '#booking-selection-summary must sit above #bf-submit-btn');

  const summaryTag = formHtml.match(/<[^>]*id="booking-selection-summary"[^>]*>/i);
  assert.ok(summaryTag, 'summary element tag must exist');
  assert.match(summaryTag[0], /\brole="status"/i, 'summary must have role="status" for screen readers');
  assert.match(summaryTag[0], /\baria-live="polite"/i, 'summary must have aria-live="polite" for screen readers');

  const { getEl } = mountBooking(html);
  const summaryEl = getEl('booking-selection-summary');
  const initialSummary = summaryEl.textContent;
  assert.match(initialSummary, /Sorrento Drop-Off/);
  assert.ok(initialSummary.includes(getEl('selected-date-display').textContent), 'summary must include chosen day');
  assert.ok(
    initialSummary.includes(getEl('selected-slot-display').textContent),
    'summary must include chosen time window',
  );

  // Switching to pickup updates service and time window in summary
  getEl('tab-pickup').click();
  const pickupSummary = summaryEl.textContent;
  assert.match(pickupSummary, /Central FL Pickup/);
  assert.doesNotMatch(pickupSummary, /Drop-Off/i);
  assert.ok(
    pickupSummary.includes(getEl('selected-slot-display').textContent),
    'pickup summary must include 2-hour window',
  );

  // Picking another day updates day in summary
  const otherDayBtn = getEl('date-strip').children[3];
  assert.ok(otherDayBtn, 'day button must exist');
  otherDayBtn.click();
  assert.ok(
    summaryEl.textContent.includes(getEl('selected-date-display').textContent),
    'summary must update when day changes',
  );

  // Picking another slot updates time window in summary
  const otherSlotBtn = getEl('slot-strip').children.find(
    (b) => !b.disabled && b.textContent !== getEl('selected-slot-display').textContent,
  );
  assert.ok(otherSlotBtn, 'alternate open slot button must exist');
  otherSlotBtn.click();
  assert.ok(
    summaryEl.textContent.includes(getEl('selected-slot-display').textContent),
    'summary must update when time window changes',
  );
});

test('Step 4: select option labels are short, full explanations sit beneath each select, and pickup mode has zero drop-off wording', () => {
  const html = readIndex();

  const countSelect = html.match(/<select id="bf-count"[\s\S]*?<\/select>/i);
  assert.ok(countSelect, '#bf-count must exist');
  const countOptions = [...countSelect[0].matchAll(/<option value="([^"]+)">([\s\S]*?)<\/option>/gi)].map((m) => ({
    value: m[1],
    label: m[2].replace(/\s+/g, ' ').trim(),
  }));
  assert.deepEqual(
    countOptions.map((o) => o.value),
    ['1-5 items', '6-15 items', '16-50 items', '50+ items'],
    'bf-count option values must stay unchanged',
  );
  for (const opt of countOptions) {
    assert.ok(opt.label.length <= 16, `bf-count option "${opt.label}" must be short enough not to truncate at 390px`);
    assert.doesNotMatch(opt.label, /drop[\s-]?off/i, `bf-count option "${opt.label}" must not hardcode drop-off`);
  }
  assert.match(html, /id="bf-count-help"/, '#bf-count-help plain explanation text must exist');

  const wipeSelect = html.match(/<select id="bf-wipe"[\s\S]*?<\/select>/i);
  assert.ok(wipeSelect, '#bf-wipe must exist');
  const wipeOptions = [...wipeSelect[0].matchAll(/<option value="([^"]+)">([\s\S]*?)<\/option>/gi)].map((m) => ({
    value: m[1],
    label: m[2].replace(/\s+/g, ' ').trim(),
  }));
  assert.deepEqual(
    wipeOptions.map((o) => o.value),
    [
      'Standard intake & storage wipe/destruction',
      'Includes laptops/PCs/drives needing priority data wipe',
      'No storage media (monitors, printers, cables, peripherals)',
    ],
    'bf-wipe option values must stay unchanged',
  );
  for (const opt of wipeOptions) {
    assert.ok(opt.label.length <= 28, `bf-wipe option "${opt.label}" must be short enough not to truncate at 390px`);
  }
  assert.match(html, /id="bf-wipe-help"/, '#bf-wipe-help plain explanation text must exist');

  // Verify dynamic explanation text in drop-off vs pickup mode
  const { getEl } = mountBooking(html);
  assert.match(getEl('bf-count-help').textContent, /drop-off/i);
  assert.match(getEl('bf-wipe-help').textContent, /Standard intake/i);

  getEl('tab-pickup').click();
  assert.doesNotMatch(
    getEl('bf-count-help').textContent,
    /drop[\s-]?off/i,
    'pickup count explanation must not mention drop-off',
  );
  assert.match(getEl('bf-count-help').textContent, /pickup/i);
  assert.doesNotMatch(
    getEl('bf-devices-label').textContent,
    /drop[\s-]?off|dropping off/i,
    'pickup devices label must not mention drop-off',
  );

  getEl('bf-wipe').value = 'Includes laptops/PCs/drives needing priority data wipe';
  getEl('bf-wipe').dispatchEvent('change');
  assert.match(getEl('bf-wipe-help').textContent, /priority data wipe/i);
});

test('Step 5: mobile header puts Call / Text on its own line, body is 20px, no sub-16px key labels, and sticky header clearance is set', () => {
  const css = readCss();
  assert.match(css, /body\s*\{[^}]*font-size:\s*20px\b/s, 'body font-size must be 20px');
  assert.doesNotMatch(
    css,
    /\.date-pill\s+\.dow\s*\{[^}]*font-size:\s*0\.[0-9]+rem/s,
    'day labels must not be under 16px',
  );
  assert.doesNotMatch(css, /\.contact-info\s*\{[^}]*font-size:\s*0\.[0-9]+rem/s, 'contact-info must not be under 16px');
  assert.doesNotMatch(
    css,
    /\.contact-info\s+a\s*\{[^}]*font-size:\s*0\.[0-9]+rem/s,
    'contact-info link must not be under 16px',
  );

  const media1120Start = css.indexOf('@media (max-width: 1120px)');
  assert.ok(media1120Start !== -1, '@media (max-width: 1120px) must exist');
  const mediaTail = css.slice(media1120Start);
  assert.match(
    mediaTail,
    /\.header-inner\s*\{[^}]*flex-wrap:\s*wrap\b/s,
    'mobile header-inner must wrap onto a second line',
  );
  assert.match(
    mediaTail,
    /\.header-right\s*\{[^}]*(?:flex:\s*0\s+0\s+100%|width:\s*100%)/s,
    'mobile header-right must take its own full line',
  );
});

test('Eyes gate honesty: every data:image/svg+xml <img> in index.html decodes to valid XML with explicit width and height', () => {
  const html = readIndex();
  const svgSrcMatches = [...html.matchAll(/src="(data:image\/svg\+xml,[^"]+)"/gi)];
  assert.ok(svgSrcMatches.length >= 3, 'expected at least 3 inline SVG data-URI plates in index.html');
  const HTML_ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"' };
  for (const [, rawAttr] of svgSrcMatches) {
    // HTML attribute decoding turns &amp; into a literal & in a single pass before the browser reads the data URI.
    const attrDecoded = rawAttr.replace(/&(?:amp|lt|gt|quot);/g, (entity) => HTML_ENTITIES[entity]);
    const svgXml = decodeURIComponent(attrDecoded.slice('data:image/svg+xml,'.length));
    assert.doesNotMatch(
      svgXml,
      /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-f]+;)/i,
      `SVG data URI has unescaped ampersand that breaks XML parsing: ${svgXml.slice(0, 120)}`,
    );
    assert.match(svgXml, /<svg\b[^>]*\bwidth=['"]\d+['"]/i, 'SVG data URI must declare explicit width');
    assert.match(svgXml, /<svg\b[^>]*\bheight=['"]\d+['"]/i, 'SVG data URI must declare explicit height');
  }
});
