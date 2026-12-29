#!/usr/bin/env python3
"""Builds the one file a buyer of the Daily News Video Maker gets, and checks it before it is kept.

  python build_buyer_zip.py --out <folder>            a test copy, while buyer/LICENSE.txt is a draft
  python build_buyer_zip.py --out <folder> --final    the copy to sell; refused while it is a draft

The zip holds only what FILES and ynt/ give it. It fails, and leaves no zip, if a private name is inside.
"""
from __future__ import annotations

import argparse
import re
import sys
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOP = "NewsVideo"
NAME = "DailyNewsVideoMaker.zip"
DRAFT = "DRAFT. NOT YET APPROVED."

FILES = {
    "START-HERE.md": "START-HERE.txt",
    "buyer/LICENSE.txt": "LICENSE.txt",
    "buyer/PARTS.txt": "PARTS.txt",
    "run_daily.py": "app/run_daily.py",
    "setup_studio.ps1": "app/setup.ps1",
    "register_task.ps1": "app/schedule.ps1",
    "requirements.lock.txt": "app/requirements.txt",     # the exact set that is known to work
}

# Only our own show uses these.
LEFT_OUT = {"ai_draft.py"}

# Our own show's names become the product's. Longest first.
SWAPS = [
    (r"studio\\yesterdays-news-today\\repo\\ops\\studio\\yesterdays-news-today", r"NewsVideo\\app"),
    (r"studio\yesterdays-news-today\repo\ops\studio\yesterdays-news-today", r"NewsVideo\app"),
    (r"studio\\yesterdays-news-today", "NewsVideo"),
    (r"studio\yesterdays-news-today", "NewsVideo"),
    ('"studio" / "yesterdays-news-today"', '"NewsVideo"'),
    ("ops/studio/yesterdays-news-today/", "app/"),
    ("YesterdaysNewsToday-Daily", "DailyNewsVideo"),
    ("YesterdaysNewsToday", "DailyNewsVideoMaker"),
    ("Yesterday's News Today", "Daily News Video Maker"),
    ("setup_studio.ps1", "setup.ps1"),
    ("register_task.ps1", "schedule.ps1"),
]

# Never in a buyer's copy: people, PCs, private addresses, sign-ins, user folders, AI companies' names.
PRIVATE = re.compile(
    r"josh|coleman|trollz|t5500|4070|alienware|antigravity|paperclip|head chef|opsis|kraken|fable|claude|anthropic"
    r"|\b(?:192\.168|10\.\d+|127\.0)\.\d+\.\d+|localhost|[a-z]:\\+users\\+\w|@gmail\.com"
    r"|yesterdays.?news.?today|yesterday's news today", re.I)


def plain_text(markdown: str) -> str:
    """START-HERE.md as a text file that reads well in Notepad: commands indented, marks removed."""
    out, code = [], False
    for line in markdown.splitlines():
        if line.startswith("```"):
            code = not code
        elif code:
            out.append("    " + line)
        elif line.startswith("#"):
            out.append(line.lstrip("# ").upper())
        else:
            out.append(line.replace("**", "").replace("`", ""))
    return "\n".join(out) + "\n"


def contents() -> dict[str, str]:
    sources = {**FILES, **{f"ynt/{p.name}": f"app/ynt/{p.name}" for p in sorted((HERE / "ynt").glob("*.py"))
                          if p.name not in LEFT_OUT}}
    out = {}
    for src, dst in sources.items():
        text = (HERE / src).read_text(encoding="utf-8")
        if src.endswith(".md"):
            text = plain_text(text)
        if dst == "app/ynt/edition.py":
            assert "BUYER = False" in text
            text = text.replace("BUYER = False", "BUYER = True")
        for old, new in SWAPS:
            text = text.replace(old, new)
        out[f"{TOP}/{dst}"] = text
    return out


def private_names(files: dict[str, str]) -> list[str]:
    return [f"{name}:{n}: {m.group(0)}" for name, text in files.items()
            for n, line in enumerate([name, *text.splitlines()]) for m in PRIVATE.finditer(line)]


def build(out: Path, final: bool = False) -> Path:
    files = contents()
    if final and DRAFT in files[f"{TOP}/LICENSE.txt"]:
        raise ValueError("buyer/LICENSE.txt is still a draft, so there is no copy to sell yet")
    found = private_names(files)
    if found:
        raise ValueError("private names inside, so no zip was made:\n  " + "\n  ".join(found))
    out.mkdir(parents=True, exist_ok=True)
    path = out / NAME
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for name, text in files.items():
            info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))     # the same files give the same zip
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, text.replace("\r\n", "\n").replace("\n", "\r\n").encode("utf-8"))
    return path


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--final", action="store_true")
    args = ap.parse_args()
    try:
        print(build(args.out, args.final))
    except ValueError as exc:
        sys.exit(str(exc))
