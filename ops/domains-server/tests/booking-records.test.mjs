import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { bookingAllowed, bookHits, buildNextDays, extractPickupZip, resolveFile } from '../server.mjs';

const SERVER_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'server.mjs');
const LOOPBACK = ['127', '0', '0', '1'].join('.');

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.on('error', reject);
    srv.listen(0, LOOPBACK, () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

function request(port, method, urlPath, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : '';
    const req = http.request(
      {
        host: LOOPBACK,
        port,
        method,
        path: urlPath,
        headers: {
          Host: 'onlinerecycle.net',
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        let text = '';
        res.on('data', (c) => (text += c));
        res.on('end', () => resolve({ status: res.statusCode, text }));
      },
    );
    req.on('error', reject);
    req.end(payload);
  });
}

async function withServer(existingLines, run) {
  const port = await getFreePort();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'orc-records-'));
  const file = path.join(dir, 'bookings.jsonl');
  if (existingLines.length) fs.writeFileSync(file, `${existingLines.join('\n')}\n`);
  const env = {
    ...process.env,
    DOMAINS_SERVER_PORT: String(port),
    DOMAINS_SERVER_HOST: LOOPBACK,
    ORC_BOOKINGS_DIR: dir,
    ORC_STATS_DIR: path.join(dir, 'stats'),
  };
  delete env.ORC_NOTIFY_TELEGRAM_TOKEN;
  delete env.ORC_NOTIFY_TELEGRAM_CHAT;
  const child = spawn(process.execPath, [SERVER_PATH], { env, stdio: 'ignore', windowsHide: true });
  try {
    for (let i = 0; ; i += 1) {
      try {
        await request(port, 'GET', '/health');
        break;
      } catch (err) {
        if (i > 60) throw err;
        await new Promise((r) => setTimeout(r, 100));
      }
    }
    await run({ port, file, dir });
  } finally {
    child.kill();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const booking = (over = {}) => ({
  serviceType: 'dropoff',
  fullName: 'Taylor Reed',
  phone: '321-555-0142',
  date: buildNextDays(4)[3].iso,
  slotCode: '09:00-09:30',
  deviceList: 'one laptop',
  ...over,
});

const saved = (id) => ({
  bookingId: id,
  serviceType: 'dropoff',
  status: 'SCHEDULED',
  date: buildNextDays(4)[2].iso,
  slotCode: '10:00-10:30',
  fullName: 'Morgan Lee',
  phone: '321-555-0177',
  deviceList: 'one phone',
});

test('saving a booking keeps every line that was already in the file', async () => {
  const partial = '{"bookingId":"OR-20261220-AB';
  const first = JSON.stringify(saved('OR-20261220-0123456789ABCDEF'));
  await withServer([first, partial], async ({ port, file, dir }) => {
    const res = await request(port, 'POST', '/api/book', booking());
    assert.equal(res.status, 200);
    const lines = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean);
    assert.equal(lines.length, 3);
    assert.equal(lines[0], first);
    assert.equal(lines[1], partial);
    assert.equal(JSON.parse(lines[2]).notified, false);
    assert.deepEqual(
      fs.readdirSync(dir).filter((n) => n.endsWith('.tmp')),
      [],
    );
  });
});

test('one-line fields stay on one line and the window label comes from the server', async () => {
  await withServer([], async ({ port, file, dir }) => {
    const res = await request(
      port,
      'POST',
      '/api/book',
      booking({ fullName: 'Taylor\r\nReed', organization: 'Reed\nCo', slotLabel: 'any text', notes: 'a\nb' }),
    );
    assert.equal(res.status, 200);
    const row = JSON.parse(fs.readFileSync(file, 'utf8').trim());
    assert.equal(row.fullName, 'Taylor Reed');
    assert.equal(row.organization, 'Reed Co');
    assert.equal(row.slotLabel, '9:00 AM – 9:30 AM');
    assert.equal(row.notes, 'a\nb');
    const note = fs.readFileSync(path.join(dir, 'inquiries', `${row.bookingId}.txt`), 'utf8');
    assert.match(note, /^Full Name: Taylor Reed$/m);
  });
});

test('the calendar file answers only for full-length booking IDs', async () => {
  const long = saved('OR-20261220-0123456789ABCDEF');
  const short = saved('OR-20261220-AB12');
  await withServer([JSON.stringify(long), JSON.stringify(short)], async ({ port }) => {
    assert.equal((await request(port, 'GET', `/api/calendar.ics?id=${long.bookingId}`)).status, 200);
    assert.equal((await request(port, 'GET', `/api/calendar.ics?id=${short.bookingId}`)).status, 404);
  });
});

test('booking limits count one IPv6 network as one visitor', () => {
  bookHits.clear();
  const now = Date.now();
  assert.equal(bookingAllowed('2001:db8:1:2::1', now), true);
  assert.equal(bookingAllowed('2001:db8:1:2:aaaa:bbbb:cccc:dddd', now), true);
  assert.equal(bookingAllowed('2001:0db8:0001:0002::3', now), false);
  assert.equal(bookingAllowed('2001:db8:1:3::1', now), true);
  assert.equal(bookingAllowed('mailin:2001:db8:1:2::1', now), true);
  assert.equal(bookingAllowed('::ffff:203.0.113.7', now), true);
  assert.equal(bookingAllowed('203.0.113.7', now), true);
  assert.equal(bookingAllowed('203.0.113.8', now), true);
  assert.equal(bookingAllowed('203.0.113.7', now), false);
  bookHits.clear();
});

test('files are served only from inside the site folder', async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'orc-root-'));
  try {
    fs.mkdirSync(path.join(base, 'site'));
    fs.mkdirSync(path.join(base, 'site-old'));
    fs.writeFileSync(path.join(base, 'site', 'index.html'), 'home');
    fs.writeFileSync(path.join(base, 'site-old', 'note.txt'), 'x');
    fs.writeFileSync(path.join(base, 'site.html'), 'x');
    const root = path.join(base, 'site');
    assert.equal(await resolveFile(root, '/'), path.join(root, 'index.html'));
    assert.equal(await resolveFile(root, '/%2e%2e%2fsite-old/note.txt'), null);
    assert.equal(await resolveFile(root, '/any-page'), path.join(root, 'index.html'));
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test('a five-digit house number is never the pickup ZIP code', () => {
  assert.equal(extractPickupZip('', 'Sorrento', '24500 Oak Street'), '');
  assert.equal(extractPickupZip('', 'Sorrento', '24500 Oak Street, Sorrento 32776'), '32776');
  assert.equal(extractPickupZip('', 'Sorrento 32776', '24500 Oak Street'), '32776');
});
