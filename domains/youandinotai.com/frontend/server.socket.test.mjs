import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TSX_CLI = path.join(HERE, 'node_modules', 'tsx', 'dist', 'cli.mjs');
const HAS_FRONTEND_DEPS =
  fs.existsSync(path.join(HERE, 'node_modules', 'express')) &&
  fs.existsSync(TSX_CLI);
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

async function waitForHealth(port) {
  for (let i = 0; i < 100; i += 1) {
    try {
      const res = await fetch(`http://${LOOPBACK}:${port}/health`);
      if (res.ok) return await res.json();
    } catch {
      // not up yet
    }
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('frontend did not answer');
}

test(
  'the page server keeps running after an oversized or malformed socket message, and shares only well-formed ones',
  { skip: !HAS_FRONTEND_DEPS },
  async () => {
    const { WebSocket } = await import('ws');
    const port = await getFreePort();
    const child = spawn(process.execPath, [TSX_CLI, 'server.ts'], {
      cwd: HERE,
      env: {
        ...process.env,
        NODE_ENV: 'production',
        HOST: LOOPBACK,
        PORT: String(port),
      },
      stdio: 'ignore',
      windowsHide: true,
    });
    const connect = () =>
      new Promise((resolve, reject) => {
        const ws = new WebSocket(`ws://${LOOPBACK}:${port}/`);
        ws.seen = [];
        ws.on('message', m => ws.seen.push(JSON.parse(m.toString())));
        ws.on('open', () => resolve(ws));
        ws.on('error', reject);
      });
    const closed = ws => new Promise(r => ws.on('close', code => r(code)));
    try {
      await waitForHealth(port);

      const malformed = await connect();
      malformed.on('error', () => {});
      const malformedClosed = closed(malformed);
      malformed._socket.write(Buffer.from([0xff, 0xff, 0xff, 0xff]));
      await malformedClosed;

      const big = await connect();
      big.on('error', () => {});
      const bigClosed = closed(big);
      big.send('x'.repeat(200_000));
      assert.equal(await bigClosed, 1009);

      const sender = await connect();
      const watcher = await connect();
      sender.send(
        JSON.stringify({ type: 'cursor', position: { x: 'text', y: 0, z: 0 } })
      );
      sender.send(
        JSON.stringify({
          type: 'add_force',
          position: { x: 1, y: 2, z: 3 },
          forceType: 'attractor',
          color: '#FF3366',
          extra: 1,
        })
      );
      sender.send(
        JSON.stringify({
          type: 'add_force',
          position: { x: 1, y: 2, z: 3 },
          forceType: 'other',
          color: '#FF3366',
        })
      );
      sender.send(JSON.stringify(null));
      await new Promise(r => setTimeout(r, 400));
      const added = watcher.seen.filter(m => m.type === 'force_added');
      assert.equal(added.length, 1);
      assert.deepEqual(added[0].force.position, { x: 1, y: 2, z: 3 });
      const synced = watcher.seen.filter(m => m.type === 'sync').at(-1);
      assert.equal(synced.players.length, 0);
      sender.close();
      watcher.close();

      assert.equal((await waitForHealth(port)).status, 'ok');
      assert.equal(child.exitCode, null);
    } finally {
      child.kill();
    }
  }
);

test(
  'each visitor has their own page allowance, and one connection its share of force fields',
  { skip: !HAS_FRONTEND_DEPS },
  async () => {
    const { WebSocket } = await import('ws');
    const port = await getFreePort();
    const child = spawn(process.execPath, [TSX_CLI, 'server.ts'], {
      cwd: HERE,
      env: {
        ...process.env,
        NODE_ENV: 'production',
        HOST: LOOPBACK,
        PORT: String(port),
      },
      stdio: 'ignore',
      windowsHide: true,
    });
    const visit = ip =>
      fetch(`http://${LOOPBACK}:${port}/robots.txt`, {
        headers: { 'x-forwarded-for': ip },
      }).then(async r => {
        await r.arrayBuffer();
        return r.status;
      });
    try {
      await waitForHealth(port);
      let last = 0;
      for (let i = 0; i < 601; i += 1) last = await visit('203.0.113.7');
      assert.equal(last, 429);
      assert.notEqual(await visit('203.0.113.8'), 429);

      const ws = new WebSocket(`ws://${LOOPBACK}:${port}/`);
      let added = 0;
      ws.on('message', m => {
        if (JSON.parse(m.toString()).type === 'force_added') added += 1;
      });
      await new Promise((resolve, reject) => {
        ws.on('open', resolve);
        ws.on('error', reject);
      });
      for (let i = 0; i < 40; i += 1)
        ws.send(
          JSON.stringify({
            type: 'add_force',
            position: { x: 1, y: 2, z: 3 },
            forceType: 'attractor',
          })
        );
      await new Promise(r => setTimeout(r, 400));
      ws.close();
      assert.equal(added, 20);
    } finally {
      child.kill();
    }
  }
);

test(
  'a new version waits for a busy port and takes over as soon as it is free',
  { skip: !HAS_FRONTEND_DEPS },
  async () => {
    const port = await getFreePort();
    const old = net.createServer();
    await new Promise(r => old.listen(port, LOOPBACK, r));
    const child = spawn(process.execPath, [TSX_CLI, 'server.ts'], {
      cwd: HERE,
      env: {
        ...process.env,
        NODE_ENV: 'production',
        HOST: LOOPBACK,
        PORT: String(port),
        DATEAPP_WAIT_FOR_PORT: '1',
      },
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
    });
    try {
      await new Promise((resolve, reject) => {
        let out = '';
        child.stdout.on('data', d => {
          out += d;
          if (out.includes('Ready, waiting for port')) resolve();
        });
        child.on('exit', code => reject(new Error(`exited ${code}: ${out}`)));
      });
      await new Promise(r => old.close(r));
      await waitForHealth(port);
    } finally {
      child.kill();
      if (old.listening) old.close();
    }
  }
);
