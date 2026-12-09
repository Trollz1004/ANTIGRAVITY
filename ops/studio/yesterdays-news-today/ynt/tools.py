"""Finding ffmpeg and running tools without a window, at below-normal priority."""
from __future__ import annotations

import glob
import os
import shutil
import subprocess
from pathlib import Path

NO_WINDOW = 0x08000000 if os.name == "nt" else 0
BELOW_NORMAL = 0x00004000 if os.name == "nt" else 0


def find_tool(name: str) -> str:
    """ffmpeg or ffprobe: YNT_FFMPEG_DIR, then PATH, then the WinGet Gyan.FFmpeg package folder."""
    exe = name + (".exe" if os.name == "nt" else "")
    env_dir = os.environ.get("YNT_FFMPEG_DIR")
    if env_dir and (Path(env_dir) / exe).exists():
        return str(Path(env_dir) / exe)
    found = shutil.which(name)
    if found:
        return found
    pattern = os.path.join(os.environ.get("LOCALAPPDATA", ""), "Microsoft", "WinGet", "Packages",
                           "Gyan.FFmpeg*", "*", "bin", exe)
    hits = sorted(glob.glob(pattern))
    if hits:
        return hits[-1]
    raise FileNotFoundError(f"{name} not found (set YNT_FFMPEG_DIR or install Gyan.FFmpeg with winget)")


def run(cmd: list[str], **kw) -> subprocess.CompletedProcess:
    kw.setdefault("capture_output", True)
    kw.setdefault("creationflags", NO_WINDOW | BELOW_NORMAL)
    return subprocess.run(cmd, **kw)


def lower_own_priority() -> None:
    """Make this process below normal so the person at the keyboard keeps the machine."""
    if os.name != "nt":
        return
    try:
        import ctypes
        handle = ctypes.windll.kernel32.GetCurrentProcess()
        ctypes.windll.kernel32.SetPriorityClass(handle, BELOW_NORMAL)
    except Exception:
        pass
