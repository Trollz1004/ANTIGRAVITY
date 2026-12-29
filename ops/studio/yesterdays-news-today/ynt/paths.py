"""Paths as they may be shown: never with the name of the Windows user folder."""
from __future__ import annotations

import os
import re
from pathlib import Path


def shown(text: object, home: Path | str | None = None) -> str:
    """The text with the show's folder cut to its own name, and any other path in the user's folder
    starting with %USERPROFILE%. It also catches paths written with doubled or forward slashes."""
    out = str(text)
    home = home or os.environ.get("YNT_HOME")
    swaps = [(str(home), re.split(r"[\\/]+", str(home).rstrip("\\/"))[-1])] if home else []
    user = os.environ.get("USERPROFILE") or os.environ.get("HOME")
    if user:
        swaps.append((user, "%USERPROFILE%"))
    for path, name in swaps:
        parts = [re.escape(p) for p in re.split(r"[\\/]+", path.rstrip("\\/"))]
        if len([p for p in parts if p]) > 1:        # never a bare drive or the root
            out = re.sub(r"[\\/]+".join(parts) + r"(?![\w.-])", lambda _m, n=name: n, out, flags=re.I)
    return out
