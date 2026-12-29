"""Whose show this is. With no show.json it is Yesterday's News Today, exactly as before.

A show.json in the studio folder (the --home folder) gives the show its own name, hashtags and feeds:

  {"name": "Lake County Minute",
   "hashtags": ["LakeCountyMinute", "LocalNews"],
   "feeds": [{"name": "My Blog", "url": "https://example.com/feed/", "permission": true}]}

Each address may be a news feed, a website that has one, or a JSON data service (ynt/sources.py). For a
service with unusual names, "fields" says which is which: {"list": "data.rows", "title": "head"}.
"days": 7 takes stories from the last seven days, for a weekly show. Without it, only the day before.

"permission": true is the owner saying they read that source's terms, and that the terms allow its feed,
the automatic look at each story page, and use on their channel. A feed without it stops the run.
A bad show.json stops the run too: it never falls back to another show's name.
"""
from __future__ import annotations

import json
import os
import re
from pathlib import Path
from typing import NamedTuple

from .sources import FIELD_NAMES
from .text import house_hits, hype_hits

DEFAULT_NAME = "Yesterday's News Today"
DEFAULT_TAGS = ("YesterdaysNewsToday", "GoodNews", "DailyNews")
LINE_MAX = 15       # letters that fit on one line of the opening card


class Show(NamedTuple):
    name: str
    heading: list[str]
    hashtags: str
    feeds: list[tuple[str, str]] | None     # None: the built-in feeds
    fields: dict[str, dict] = {}            # source name: its own field names
    days: int = 1                           # how many days of stories, ending the day before the run

    @property
    def slug(self) -> str:
        """The start of the video's file name."""
        return re.sub(r"[^a-z0-9]+", "-", re.sub(r"['\u2019]", "", self.name.lower())).strip("-") or "show"


def heading_lines(name: str) -> list[str]:
    """The name on one or two lines of the opening card, as even as it can be."""
    words = name.split()
    splits = [[" ".join(words[:i]), " ".join(words[i:])] for i in range(1, len(words))]
    fits = [s for s in splits if max(map(len, s)) <= LINE_MAX]
    if fits:
        return min(fits, key=lambda s: max(map(len, s)))
    if len(name) <= LINE_MAX:
        return [name]
    raise ValueError(f"show.json: the name must fit on two lines of {LINE_MAX} letters: {name!r}")


def _refuse_skipped_words(what: str, text: str, hype: bool = False) -> None:
    """The program never prints these words, so a name that holds one could never make a video."""
    hits = house_hits(text) + (hype_hits(text) if hype else [])
    if hits:
        raise ValueError(f"show.json: the {what} has a word this program does not use ({', '.join(hits)}). Pick another: {text!r}")


def parse(data: dict) -> Show:
    if not isinstance(data, dict):
        raise ValueError("show.json must hold one JSON object")
    name = " ".join(str(data.get("name", "")).split())
    if not name or any(c in name for c in '"\u201c\u201d!<>{}'):
        raise ValueError("show.json needs a plain name, with no quotation or exclamation marks")
    _refuse_skipped_words("show's name", name, hype=True)
    tags = data.get("hashtags") or ["".join(c for c in name.title() if c.isalnum())]
    if not isinstance(tags, list) or not all(isinstance(t, str) and t.isalnum() for t in tags):
        raise ValueError("show.json: hashtags must be a list of plain words, without the # sign")
    for t in tags:
        _refuse_skipped_words("hashtag", t)
    feeds = data.get("feeds")
    if not isinstance(feeds, list) or not feeds:
        raise ValueError("show.json needs at least one feed")
    days = data.get("days", 1)
    if type(days) is not int or not 1 <= days <= 7:
        raise ValueError("show.json: days must be a number from 1 to 7")
    out, fields = [], {}
    for f in feeds:
        if not isinstance(f, dict) or not f.get("name") or not str(f.get("url", "")).startswith("https://"):
            raise ValueError("show.json: every feed needs a name and an https address")
        if f.get("permission") is not True:
            raise ValueError(f"show.json: set permission to true for {f['name']} once you have read its terms")
        _refuse_skipped_words("feed's name", str(f["name"]))
        own = f.get("fields", {})
        if not isinstance(own, dict) or not all(k in FIELD_NAMES and isinstance(v, str) and v for k, v in own.items()):
            raise ValueError(f"show.json: fields for {f['name']} may only name: {', '.join(FIELD_NAMES)}")
        out.append((str(f["name"]), str(f["url"])))
        if own:
            fields[str(f["name"])] = own
    return Show(name, heading_lines(name), " ".join("#" + t for t in tags), out, fields, days)


def load(home: str | None) -> Show:
    path = Path(home) / "show.json" if home else None
    if path and path.exists():
        return parse(json.loads(path.read_text(encoding="utf-8-sig")))
    return Show(DEFAULT_NAME, heading_lines(DEFAULT_NAME), " ".join("#" + t for t in DEFAULT_TAGS), None)


def need_own_show(home: Path) -> None:
    """The buyer's copy has no show of its own, so it never makes one under somebody else's name."""
    if not (Path(home) / "show.json").exists():
        raise ValueError(f"There is no show.json in {home}. Make it first: see step 3 in START-HERE.txt.")


SHOW = load(os.environ.get("YNT_HOME"))
