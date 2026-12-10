#!/usr/bin/env python3
"""Check what's actually running on various ports and endpoints.

Mission OS (:3130) is checked at the address ops/fleet/fleet-map.json gives it, wherever it runs.
"""
import socket
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "fleet"))
from fleet_map import get_reachable_service_url, get_service_url  # noqa: E402

MISSION_OS_BASE = get_service_url("mission-os")
LOCAL = "127.0.0.1"

ports_to_check = [
    (LOCAL, 3100, "/api/health"),
    (LOCAL, 4747, "/api/health"),
    (LOCAL, 20128, "/api/v1/models"),  # OmniRoute
    (LOCAL, 8643, "/api/health"),  # Hermes gateway
]


def mission_os_base() -> str:
    """Loopback on the node Mission OS runs on or when its fleet address does not answer."""
    return get_reachable_service_url("mission-os")


def main() -> None:
    print("=== PORT CHECK ===\n")

    mission_os = urllib.parse.urlsplit(mission_os_base())
    # Mission OS is checked where the fleet map places it, or on loopback when that is this machine.
    for host, port, endpoint in [*ports_to_check, (mission_os.hostname, mission_os.port, "/health")]:
        # Check if port is open
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(2)
        result = sock.connect_ex((host, port))
        if result == 0:
            print(f"Port {host}:{port}: OPEN")

            # Try HTTP request
            try:
                headers = {"User-Agent": "Mozilla/5.0"}
                req = urllib.request.Request(f"http://{host}:{port}{endpoint}", headers=headers)
                with urllib.request.urlopen(req, timeout=5) as resp:
                    data = resp.read(500).decode('utf-8')
                    print(f"  {endpoint}: {resp.status}")
                    print(f"  Response: {data[:200]}...")
            except Exception as e:
                print(f"  HTTP Error: {e}")
        else:
            print(f"Port {host}:{port}: CLOSED")
        sock.close()

    # Check for any process listening on these ports using netstat-like approach
    print("\n=== CHECKING SERVICE NAMES ===")

    try:
        result = subprocess.run(['netstat', '-ano'], capture_output=True, text=True, timeout=10)
        lines = result.stdout.split('\n')
        for line in lines:
            if '127.0.0.1:3' in line or '0.0.0.0:3' in line or ':::3' in line:
                print(f"  {line}")
    except Exception as e:
        print(f"  Netstat error: {e}")


if __name__ == "__main__":
    main()
