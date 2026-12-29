"""Reads whatever a source's address answers with: a news feed (RSS or Atom), a JSON data service, or a
website, whose own feed is then looked up. When something is wrong it says so in words the owner can use.

A story always comes with a headline, a link, a date and words of its own. Nothing is filled in.
"""
from __future__ import annotations

import json
import re
import urllib.error
from datetime import date, datetime, timezone
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlunsplit

# The names most services use, in the order they are tried. "fields" in show.json picks others.
FIELDS = {
    "title": ("title", "headline", "name"),
    "link": ("url", "link", "html_url", "web_url", "permalink"),
    "date": ("published_at", "date_published", "published", "publishedAt", "pubDate", "publication_date",
             "date", "datetime", "created_at"),
    "summary": ("summary", "excerpt", "description", "abstract", "content_text"),
    "text": ("content_html", "content", "body_html", "body"),
}
FIELD_NAMES = ("list", *FIELDS)


class SourceProblem(Exception):
    """What is wrong with a source, in plain words."""


def _at(row, path: str):
    """row['a']['b'] for 'a.b'. WordPress keeps its text one level down, in 'rendered'."""
    for part in path.split("."):
        row = row.get(part) if isinstance(row, dict) else None
    return row.get("rendered") if isinstance(row, dict) else row


def _list(data, path: str | None) -> list:
    if path:
        found = data
        for part in path.split("."):
            found = found.get(part) if isinstance(found, dict) else None
        if not isinstance(found, list):
            raise SourceProblem(f'it answered, but has no list called "{path}". Check "list" in show.json')
        return found
    if isinstance(data, list):
        return data
    lists = [v for v in data.values() if isinstance(v, list)] if isinstance(data, dict) else []
    if not lists:
        raise SourceProblem('it answered, but has no list of stories. Set "list" in show.json')
    return max(lists, key=lambda v: sum(isinstance(x, dict) for x in v))


def _stamp(value) -> str:
    """A date as text. A plain number is seconds, or thousandths of a second, since 1970."""
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        try:
            return datetime.fromtimestamp(value / 1000 if value > 1e11 else value, timezone.utc).isoformat()
        except (ValueError, OverflowError, OSError):
            return ""
    return value if isinstance(value, str) else ""


def parse_json(raw: bytes, source: str, fields: dict | None = None) -> list[dict]:
    """The stories a JSON service answers with. Pure: no network."""
    from .hooks import paragraphs, parse_date
    from .text import clean_html, clean_summary
    fields = fields or {}
    try:
        data = json.loads(raw.decode("utf-8-sig"))
    except ValueError:
        raise SourceProblem("its answer could not be read") from None
    rows = [r for r in _list(data, fields.get("list")) if isinstance(r, dict)]
    names = {}
    for what, usual in FIELDS.items():
        tries = (fields[what],) if what in fields else usual
        names[what] = next((n for n in tries if any(_at(r, n) not in (None, "") for r in rows)), None)
    missing = [w for w in ("title", "link", "date") if names[w] is None]
    if rows and not (names["summary"] or names["text"]):
        missing.append("summary")
    if rows and missing:
        has = ", ".join(list(rows[0])[:12])
        raise SourceProblem(f"its stories have no {' or '.join(missing)} this program knows. They have: {has}. "
                            'Set "fields" in show.json')
    items = []
    for r in rows:
        got = {w: _at(r, n) if n else None for w, n in names.items()}
        text = got["text"] if isinstance(got["text"], str) else ""
        items.append({
            "source": source,
            "title": clean_html(got["title"]) if isinstance(got["title"], str) else "",
            "url": got["link"].strip() if isinstance(got["link"], str) else "",
            "published": parse_date(_stamp(got["date"])),
            "summary": clean_summary(got["summary"]) if isinstance(got["summary"], str) else "",
            "content": "\n".join(paragraphs(text)),
        })
    return items


def feed_links(page: str, url: str) -> list[str]:
    """The feeds a web page says are its own, on its own site only: the owner's permission is for that site."""
    from .hooks import _site
    out = []
    for tag in re.findall(r"<link\b[^>]*>", page, re.I):
        at = {k.lower(): v for k, v in re.findall(r"([\w-]+)\s*=\s*[\"']([^\"']*)[\"']", tag)}
        if "alternate" in at.get("rel", "").lower() and re.search(r"(?:rss|atom)\+xml", at.get("type", ""), re.I):
            link = urljoin(url, at.get("href", ""))
            if link.startswith("https://") and _site(link) == _site(url) and "comment" not in (link + at.get("title", "")).lower():
                out.append(link)
    return out


def read(feed, fetcher) -> list[dict]:
    """The stories of one source, or SourceProblem."""
    from .hooks import parse_feed
    raw, url = _get(feed.url, fetcher)
    if re.search(rb"<(?:!doctype\s+html|html)\b", raw[:2000], re.I):
        links = feed_links(raw.decode("utf-8", "replace"), url)
        if not links:
            raise SourceProblem("this address is a web page, and it names no news feed of its own. "
                                "Ask whoever runs the site for its feed address")
        raw, url = _get(links[0], fetcher)
    if raw.lstrip(b"\xef\xbb\xbf \t\r\n")[:1] in (b"{", b"["):
        items = parse_json(raw, feed.name, feed.fields)
    else:
        try:
            items = parse_feed(raw, feed.name)
        except SyntaxError:         # ElementTree's ParseError
            raise SourceProblem("its answer could not be read. The site may have moved its feed") from None
    if not items:
        raise SourceProblem("it answered, but there are no stories in it")
    for it in items:
        if not it["summary"] and it["content"]:
            it["summary"] = it["content"].split("\n")[0]
    return items


def _get(url: str, fetcher) -> tuple[bytes, str]:
    # Only the kind of error is repeated: an address can hold the owner's own key.
    try:
        _status, final, raw, _charset = fetcher(url)
        return raw, final
    except urllib.error.HTTPError as exc:
        raise SourceProblem(f"it did not answer (error {exc.code})") from None
    except (OSError, ValueError) as exc:
        raise SourceProblem(f"it could not be reached. Check the address and your internet connection") from None


# ---------- stories already used ----------

_TRACKING_RE = re.compile(r"^(?:utm(?:_\w+)?|fbclid|gclid|mc_cid|mc_eid)$", re.I)


def story_key(url: str) -> str:
    """One story's address without the marks that only say where a reader came from. The rest of the
    query stays: on many sites ?p=123 is what tells one story from another."""
    try:
        parts = urlsplit(url)
    except ValueError:      # a broken address in someone's feed; the story page check refuses it later
        return url.split("?")[0].rstrip("/")
    kept = [q for q in parts.query.split("&") if q and not _TRACKING_RE.match(q.split("=")[0])]
    return urlunsplit((parts.scheme, parts.netloc, parts.path.rstrip("/"), "&".join(kept), ""))


def used_before(home: Path, run_day: date) -> set[str]:
    """Links used in this show's videos on other days."""
    path = Path(home) / "used-stories.txt"
    lines = path.read_text(encoding="utf-8").splitlines() if path.exists() else []
    return {x.split(" ", 1)[1] for x in lines if " " in x and x.split(" ", 1)[0] != run_day.isoformat()}


def remember(home: Path, run_day: date, urls: list[str]) -> None:
    with open(Path(home) / "used-stories.txt", "a", encoding="utf-8") as f:
        f.writelines(f"{run_day.isoformat()} {story_key(u)}\n" for u in urls)
