#!/usr/bin/env node
// Byte ranges for .mp4 files: iPhones do not play a video without them.
// Run: node ops/domains-server/tests/video-range.test.mjs
import assert from "node:assert/strict";
import { parseRange } from "../server.mjs";

assert.deepEqual(parseRange("bytes=0-1", 100), { start: 0, end: 1 });
assert.deepEqual(parseRange("bytes=10-", 100), { start: 10, end: 99 });
assert.deepEqual(parseRange("bytes=0-999", 100), { start: 0, end: 99 });
assert.deepEqual(parseRange("bytes=-20", 100), { start: 80, end: 99 });
assert.equal(parseRange("bytes=100-", 100), null);
assert.equal(parseRange("bytes=-0", 100), null);
for (const whole of [undefined, "", "bytes=-", "bytes=5-2", "bytes=0-1,4-5", "items=0-1"])
  assert.equal(parseRange(whole, 100), undefined, String(whole));
console.log("video-range.test.mjs: PASS");
process.exit(0);
