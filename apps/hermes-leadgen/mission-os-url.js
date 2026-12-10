'use strict';
// Mission OS (:3130) address for the lead-gen desk, read from ops/fleet/fleet-map.json so the
// desk follows Mission OS to whichever fleet node runs it. MISSION_OS_URL overrides it.
const fs = require('fs');
const path = require('path');

const FLEET_MAP_CANDIDATES = [
  path.resolve(__dirname, '..', '..', 'ops', 'fleet', 'fleet-map.json'),
  path.resolve(__dirname, '..', 'ops', 'fleet', 'fleet-map.json'),
];

function readMissionOsService() {
  for (const candidate of FLEET_MAP_CANDIDATES) {
    try {
      if (!fs.existsSync(candidate)) continue;
      const fmap = JSON.parse(fs.readFileSync(candidate, 'utf8').replace(/^﻿/, ''));
      const raw = fmap && fmap.services;
      const services = Array.isArray(raw) ? raw : Object.values(raw || {});
      const svc = services.find((s) => s && s.id === 'mission-os');
      if (svc && svc.host && svc.port) return svc;
    } catch (_) {
      // Try the next candidate.
    }
  }
  return null;
}

function missionOsBaseUrl(env = process.env) {
  const explicit = String((env && env.MISSION_OS_URL) || '').trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  const svc = readMissionOsService();
  if (!svc) return null;
  const scheme = svc.protocol === 'https' ? 'https' : 'http';
  return `${scheme}://${svc.host}:${svc.port}`;
}

module.exports = { missionOsBaseUrl };
