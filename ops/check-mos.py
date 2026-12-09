#!/usr/bin/env python3
"""Check Mission Agent OS API endpoints at the address ops/fleet/fleet-map.json gives it."""
import json
import os
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "fleet"))
from fleet_map import get_reachable_service_url, get_service_url  # noqa: E402

BASE = get_service_url("mission-os")
# LAN callers need the Mission OS token; it is read from the process environment by name only.
_TOKEN = (os.environ.get("MISSION_OS_TOKEN") or os.environ.get("FLEET_SHARED_TOKEN") or "").strip()


def mission_os_base() -> str:
    """Loopback on the node Mission OS runs on or when BASE does not answer; otherwise BASE."""
    return get_reachable_service_url("mission-os")


def get_json(base, path):
    headers = {"Accept": "application/json"}
    if _TOKEN:
        headers["X-Mission-OS-Token"] = _TOKEN
    try:
        req = urllib.request.Request(f"{base}{path}", headers=headers)
        with urllib.request.urlopen(req, timeout=5) as resp:
            return resp.status, json.loads(resp.read().decode('utf-8'))
    except Exception as e:
        return None, {"error": str(e)}


def main() -> None:
    base = mission_os_base()
    print(f"=== MISSION AGENT OS STATE ({base}) ===")
    status, data = get_json(base, "/api/mos-state.json")
    print(f"Status: {status}")
    if status == 200:
        print(json.dumps(data, indent=2)[:800])

    print("\n=== LIVE AGENTS ===")
    status, data = get_json(base, "/api/live/agents")
    print(f"Status: {status}")
    if status == 200:
        print(json.dumps(data, indent=2)[:800])

    print("\n=== LIVE BOARD ===")
    status, data = get_json(base, "/api/live/board")
    print(f"Status: {status}")
    if status == 200:
        print(json.dumps(data, indent=2)[:800])


if __name__ == "__main__":
    main()
