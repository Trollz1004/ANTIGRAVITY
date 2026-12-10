#!/usr/bin/env python3
"""Access Mission Control (Mission OS :3130) at the address ops/fleet/fleet-map.json gives it."""
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "fleet"))
from fleet_map import get_reachable_service_url, get_service_url  # noqa: E402

API_BASE = get_service_url("mission-os")
COMPANY_HERMES = "88ebbf4a-a225-4bc5-abdb-cebdb59be57e"

headers = {
    "User-Agent": "Mozilla/5.0 (Hermes Agent Oversight)",
    "Accept": "application/json",
}
# LAN callers need the Mission OS token; it is read from the process environment by name only.
_TOKEN = (os.environ.get("MISSION_OS_TOKEN") or os.environ.get("FLEET_SHARED_TOKEN") or "").strip()
if _TOKEN:
    headers["X-Mission-OS-Token"] = _TOKEN


def mission_os_base() -> str:
    """Loopback on the node Mission OS runs on or when API_BASE does not answer; otherwise API_BASE."""
    return get_reachable_service_url("mission-os")


def api_get(base, endpoint):
    url = f"{base}{endpoint}"
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as resp:
            return resp.status, resp.read().decode('utf-8')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8')
    except Exception as e:
        return None, str(e)


def main() -> None:
    base = mission_os_base()
    print(f"=== ACCESSING MISSION CONTROL ({base}) ===\n")

    # Try different endpoints
    endpoints = [
        "/api/health",
        "/api/heartbeat-runs?limit=10",
        "/api/companies",
        f"/api/companies/{COMPANY_HERMES}",
        "/api/agents/me",
        f"/api/companies/{COMPANY_HERMES}/issues?limit=5",
        "/api/companies/{}/agents".format(COMPANY_HERMES),
    ]

    for ep in endpoints:
        print(f"GET {ep}:")
        status, data = api_get(base, ep)
        print(f"  Status: {status}")
        if status == 200:
            try:
                parsed = json.loads(data)
                print(f"  Data (truncated): {json.dumps(parsed, indent=2)[:500]}...")
            except ValueError:
                print(f"  Raw: {data[:200]}...")
        else:
            print(f"  Error: {data[:200] if data else 'None'}")
        print()


if __name__ == "__main__":
    main()
