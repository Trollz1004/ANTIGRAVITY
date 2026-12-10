#!/usr/bin/env python3
"""Check routes on Mission OS (:3130) at the address ops/fleet/fleet-map.json gives it."""
import os
import sys
import urllib.error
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


def main() -> None:
    base = mission_os_base()
    print(f"Mission OS: {base}")
    headers = {"User-Agent": "Mozilla/5.0"}
    if _TOKEN:
        headers["X-Mission-OS-Token"] = _TOKEN
    try:
        req = urllib.request.Request(base + "/", headers=headers)
        with urllib.request.urlopen(req, timeout=5) as resp:
            print(f"Status: {resp.status}")
            print(f"Headers: {dict(resp.getheaders())}")
            print(f"Body: {resp.read(1000).decode('utf-8', errors='ignore')}")
    except Exception as e:
        print(f"Error: {e}")


if __name__ == "__main__":
    main()
