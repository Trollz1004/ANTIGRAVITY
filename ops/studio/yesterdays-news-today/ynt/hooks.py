"""Story hooks: pull yesterday's items from public feeds, then check each one against its own page.

Only sources whose terms are cleared are read at all (see FEEDS). A story is used only after its own
page was opened and it passed every check: the page answers, stays on the same site, carries the same
headline, states the story day as its own date, shows no paywall, and contains the lead sentence the
feed gave. The page is a check only: neither its paragraphs nor its description ever become source text.
A story's text is its headline and what the publisher's own feed gives (summary and full text).
"""
from __future__ import annotations

import ipaddress
import re
import socket
from datetime import date, datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from typing import NamedTuple
from urllib.parse import urlparse
from urllib.request import HTTPRedirectHandler, Request, build_opener
import xml.etree.ElementTree as ET

from .show import SHOW as CONFIG
from .sources import SourceProblem, read, story_key
from .text import clean_html, clean_summary, guard_hits, house_hits, sentences_of, title_similarity, words

USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) YesterdaysNewsToday/1.0"


class Feed(NamedTuple):
    name: str
    url: str
    cleared: bool = False      # its terms were read, quoted on the pull request, and allow this use
    feed_only: bool = False    # its terms allow only the feed's own headline and summary, with a link
    fields: dict | None = None # a JSON service's own names for things (ynt/sources.py)


# Free to read, no sign-in. Order is priority: the first story of each feed comes before any second one.
# A source is used only after its terms were read and quoted on the pull request and they allow its feed,
# the automatic fetch of each story page and use on a channel that may earn money. Until then cleared stays
# False: the source's feed is not fetched and its stories are never used.
# NASA is cleared because its media guidelines (https://www.nasa.gov/nasa-brand-center/images-and-media/)
# say NASA content used in a factual manner that does not imply endorsement may be used without explicit
# permission, with NASA acknowledged as the source, and its robots.txt (https://www.nasa.gov/robots.txt)
# allows all agents. The show reads NASA's text and uses no NASA images or logos; every description credits
# NASA and links the story's own page.
# The other four stay off until their terms are read
# and cleared. ScienceDaily's terms (https://www.sciencedaily.com/terms.htm) allow only the headlines and
# summaries its feed gives, unedited and with a link, so it is feed_only: if it is ever cleared, nothing
# from its pages goes into a script and no model rewrites its text.
FEEDS = [
    Feed("Reasons to be Cheerful", "https://reasonstobecheerful.world/feed/"),
    Feed("The Optimist Daily", "https://www.optimistdaily.com/feed/"),
    Feed("Good News Network", "https://www.goodnewsnetwork.org/feed/"),
    Feed("NASA", "https://www.nasa.gov/news-release/feed/", cleared=True),
    Feed("ScienceDaily", "https://www.sciencedaily.com/rss/top/science.xml", feed_only=True),
]
if CONFIG.feeds is not None:     # a buyer's own show.json: only their feeds, each marked permitted by them
    FEEDS = [Feed(name, url, cleared=True, fields=CONFIG.fields.get(name)) for name, url in CONFIG.feeds]
CLEARED_SOURCES = frozenset(f.name for f in FEEDS if f.cleared)
FEED_ONLY_SOURCES = frozenset(f.name for f in FEEDS if f.feed_only)

PAYWALLED_HOSTS = (
    "wsj.com", "ft.com", "nytimes.com", "bloomberg.com", "economist.com",
    "washingtonpost.com", "thetimes.co.uk", "barrons.com", "dowjones.io",
)

# Topics an unattended good-news recap leaves alone: violence, death, medical and health claims, elections.
# "shoots" stays allowed: sea grass and seedlings have shoots. So does "a shot of" something: a picture.
# A list of words cannot catch everything, so the guide tells the owner to watch each video.
AVOID_RE = re.compile(
    r"\b(kill(?:ed|s|ing)?|dead|deadly|deaths?|dies|died|dying|fatal\w*|murder\w*|"
    r"homicid\w*|manslaughter|stabb\w*|shot(?!\s+of\b)|gunshots?|gunm[ae]n|gunfire|slain|massacre\w*|"
    r"drown\w*|funerals?|obituar\w*|wounded|hostages?|kidnap\w*|rap(?:e|ed|ist|ists)|sexual\w*|"
    r"voters?|ballots?|flu|influenza|measles|outbreaks?|virus\w*|"
    r"shoot(?:ing|ings|er|ers|outs?)?|war|wars|attack\w*|"
    r"bomb\w*|terror\w*|abuse\w*|assault\w*|suicide|overdose\w*|cancer\w*|tumou?r\w*|vaccin\w*|"
    r"leuk(?:a)?emia|patients?|clinical|drug trials?|elections?|lawsuits?|crash\w*|disasters?|"
    r"alzheimer\w*|dementia|parkinson\w*|osteoporosis|diabet\w*|obesity|diseases?|disorders?|"
    r"inflammat\w*|infections?|pandemic|epidemic|covid\w*|supplements?|medications?|medicines?|"
    r"therap(?:y|ies)|treatments?|diagnos\w*|symptoms?|surger(?:y|ies)|cures?|"
    r"medical\w*|health\w*|clinics?|clinicians?|physicians?|doctors?|nurses?|illness\w*|wellness|"
    r"biomedic\w*|pharma\w*)\b",
    re.I,
)

PAYWALL_RE = re.compile(
    r"(subscribe to (?:continue|read)|subscriber[- ]only|this (?:article|story) is (?:only )?for subscribers|"
    r"to continue reading|create a free account to (?:continue|read)|paywall-(?:wrapper|content)|piano-offer)",
    re.I,
)

_CONTENT = "{http://purl.org/rss/1.0/modules/content/}encoded"
_DC_DATE = "{http://purl.org/dc/elements/1.1/}date"
_ATOM = "{http://www.w3.org/2005/Atom}"


_MONTHS = ("january", "february", "march", "april", "may", "june", "july", "august", "september",
           "october", "november", "december")


def _month(name: str) -> int | None:
    n = name.lower().rstrip(".")
    for i, full in enumerate(_MONTHS, 1):
        if n == full or (len(n) >= 3 and full.startswith(n)):
            return i
    return None


def _written_day(text: str) -> datetime | None:
    """A date written out on a page: 'December 3, 2026', 'Thursday, December 3, 2026', '3 December 2026'."""
    m = re.fullmatch(r"(?:[A-Za-z]+,?\s+)?([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})", text)
    if m and _month(m.group(1)):
        return datetime(int(m.group(3)), _month(m.group(1)), int(m.group(2)))
    m = re.fullmatch(r"(?:[A-Za-z]+,?\s+)?(\d{1,2})\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})", text)
    if m and _month(m.group(2)):
        return datetime(int(m.group(3)), _month(m.group(2)), int(m.group(1)))
    return None


def parse_date(text: str | None) -> datetime | None:
    """RFC 822 (feeds), ISO 8601 (pages) or a date written out in words. Naive times are read as UTC.

    A stamp that cannot be read, or names a day that does not exist (February 30), is None and
    never an error, so one bad stamp cannot stop a feed or a run."""
    if not text:
        return None
    text = text.strip()
    try:
        dt = None
        try:
            dt = parsedate_to_datetime(text)
        except (TypeError, ValueError, IndexError):
            dt = None
        if dt is None:
            day_only = False
            try:
                dt = datetime.fromisoformat(text.replace("Z", "+00:00"))
                day_only = bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}", text))
            except ValueError:
                m = re.match(r"(\d{4}-\d{2}-\d{2})(?:$|[T ])", text)
                if m:
                    dt, day_only = datetime.fromisoformat(m.group(1)), True
                else:
                    dt, day_only = _written_day(text), True
            if dt is None:
                return None
            if day_only:
                # A bare date means that day. Midday UTC keeps it on that day in every zone from -11 to +11.
                dt = dt.replace(hour=12)
    except (ValueError, OverflowError):
        return None
    if not 1971 <= dt.year <= 2999:       # Windows can't move later days between time zones
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt


def local_date(dt: datetime, tz=None) -> date:
    """The calendar day of a moment on this machine's clock (the studio runs on Eastern time)."""
    return dt.astimezone(tz).date()


def on_story_day(dt: datetime, target: date, tz=None) -> bool:
    """A feed item counts as a candidate for the day its publisher wrote or the studio clock's day.

    The page check that follows is the strict one (see same_day). Feeds disagree about zones: The
    Optimist Daily stamps its own midnight as if it were UTC, so only the written day finds it, while
    NASA stamps real UTC, so an evening story there is found only by the studio clock's day."""
    return dt.date() == target or local_date(dt, tz) == target


def same_day(dt: datetime, target: date, tz=None) -> bool:
    """True when a stamp is on the target day both as the publisher wrote it and on the studio clock.

    A page stamped 00:00 on December 4 in its own zone is a December 4 story, even though that
    moment is still December 3 in Florida, so the day as written must match. The studio clock must
    match too, so a story is never called yesterday's when it was already today here.
    """
    return dt.date() == target and local_date(dt, tz) == target


def in_days(check, stamp, target: date, tz=None, days: int = CONFIG.days) -> bool:
    """check (on_story_day, same_day or page_on_day) for any of the show's days, the last of which is target."""
    return any(check(stamp, target - timedelta(days=back), tz) for back in range(days))


_UTC_STAMP_RE = re.compile(r"\d{1,2}:\d{2}[^\n]{0,20}(?:Z|[+-]00:?00|\bGMT|\bUTC)$")


def page_on_day(stamp: str, target: date, tz=None) -> bool:
    """same_day for a page's own stamp, which may be written in UTC instead of the site's own zone.

    Many sites write every page stamp in UTC, so a story from the evening of December 3 in Florida reads
    December 4. A stamp that names UTC says nothing about the publisher's day, so the studio clock's day
    decides. Midnight marked as UTC is the exception: that is a site writing its own midnight (see
    on_story_day), so there both days must still match. So must a stamp that names no zone at all."""
    dt = parse_date(stamp)
    if dt is None:
        return False
    names_utc = dt.utcoffset() == timedelta(0) and _UTC_STAMP_RE.search(stamp.strip()[-40:])
    if names_utc and (dt.hour, dt.minute) != (0, 0):
        return local_date(dt, tz) == target
    return same_day(dt, target, tz)


_END_MARK_RE = re.compile(r"^-+\s*end\s*-+$", re.I)
# Where a NASA release's own text stops and text about other pages begins. Every Earth Observatory item in
# the news release feed ends with a 'You may also be interested in:' list (a div of class hds-content-lists)
# whose entries are <p> excerpts of OTHER articles; other pages end with an 'Explore More' block (a section
# of class hds-related-articles). The release pages also carry link lists (class hds-featured-link-list,
# headed 'Related Multimedia' or 'Learn More and Get Involved'), 'Related Links' lists, 'Discover More
# Topics From NASA' cards (class hds-topic-cards) and a 'Details' footer: each blurb in them describes
# another page or picture. Nothing after the first such block is the story's own text. Matched by the
# block's class or by its heading, whichever comes first.
_RELATED_BLOCK_RE = re.compile(
    r"<(?:div|section|aside|nav|ul|ol)\b[^>]*\bclass=[\"'][^\"']*\b(?:hds-content-lists|hds-related-articles|"
    r"hds-related-\w+|related-(?:articles?|posts?|stories|content|reading)|more-(?:stories|articles|news)|"
    r"read-more-posts|hds-featured-link-list|hds-topic-cards|"
    r"wp-block-nasa-blocks-(?:featured-link-list|topic-cards))\b"
    r"|<h[1-6]\b[^>]*>\s*(?:You\s+may\s+also\s+(?:be\s+)?(?:interested|like)\b[^<]*|Explore\s+More|"
    r"More\s+(?:stories|news|articles)\b[^<]*|Related\s+[A-Za-z][A-Za-z ]{1,40}|Discover\s+More\b[^<]*|"
    r"Learn\s+More\s+and\s+Get\s+Involved|Details|"
    r"(?:Latest|Recent|Trending)\s+(?:news|stories|articles|posts))\s*:?\s*</h[1-6]\s*>",
    re.I)
_HEADING_RE = re.compile(r"<h([1-6])\b[^>]*>.*?</h\1\s*>", re.S | re.I)


def own_text(fragment: str | None) -> str:
    """A feed item's full text up to where other articles begin (see _RELATED_BLOCK_RE). Pure."""
    fragment = fragment or ""
    m = _RELATED_BLOCK_RE.search(fragment)
    return fragment[:m.start()] if m else fragment


def paragraphs(fragment: str | None, min_len: int = 40) -> list[str]:
    """The text of each <p> element of a feed item's full text, up to an '-end-' line and up to the
    related-articles block that closes many NASA items (own_text): the excerpts in it belong to other
    articles. Only <p> itself: an svg <path> or a <pre> is not a paragraph (NASA's feed markup puts <path>
    elements before its navigation links). A heading is a break between paragraphs: NASA's markup leaves
    a <p> open before a heading, which would run the heading into the next sentence ('Supplementing the
    Algorithm Thousands of miles away...'), so each heading closes the open paragraph and is not text.
    NASA ends a release with '-end-' and then its media contacts, names, phone numbers and emails, which
    are never news."""
    out = []
    body = _HEADING_RE.sub("</p>", own_text(fragment))
    for p in re.findall(r"<p\b[^>]*>(.*?)</p>", body, re.S | re.I):
        t = clean_html(p)
        if _END_MARK_RE.match(t):
            break
        if len(t) >= min_len and "appeared first on" not in t:
            out.append(t)
    return out


def parse_feed(xml_bytes: bytes, source: str) -> list[dict]:
    """RSS 2.0 or Atom to plain items. Pure: no network."""
    root = ET.fromstring(xml_bytes)
    items = []
    for it in root.iter("item"):
        content = it.findtext(_CONTENT) or ""
        items.append({
            "source": source,
            "title": clean_html(it.findtext("title")),
            "url": (it.findtext("link") or "").strip(),
            "published": parse_date(it.findtext("pubDate") or it.findtext(_DC_DATE)),
            "summary": clean_summary(it.findtext("description")),
            "content": "\n".join(paragraphs(content)),
        })
    for e in root.iter(_ATOM + "entry"):
        link = ""
        for ln in e.findall(_ATOM + "link"):
            if ln.get("rel", "alternate") == "alternate" and ln.get("href"):
                link = ln.get("href").strip()
                break
        content = e.findtext(_ATOM + "content") or ""
        items.append({
            "source": source,
            "title": clean_html(e.findtext(_ATOM + "title")),
            "url": link,
            "published": parse_date(e.findtext(_ATOM + "published") or e.findtext(_ATOM + "updated")),
            "summary": clean_summary(e.findtext(_ATOM + "summary")),
            "content": "\n".join(paragraphs(content)),
        })
    return items


def _host(url: str) -> str:
    try:
        return (urlparse(url).hostname or "").lower()
    except ValueError:
        return ""


def _site(url: str) -> str:
    parts = _host(url).split(".")
    return ".".join(parts[-2:]) if len(parts) >= 2 else _host(url)


def select_candidates(items: list[dict], target: date, banned_re=None, avoid_re=AVOID_RE,
                      limit: int = 12, tz=None, cleared=CLEARED_SOURCES) -> list[dict]:
    """Items from the story day and from cleared sources, cleaned of paywalls, house-banned wording,
    the house rule's words and avoided topics.

    Pure. Returns them interleaved by source so one feed cannot fill the episode.
    """
    by_source: dict[str, list[dict]] = {}
    seen_urls: set[str] = set()
    seen_titles: list[str] = []
    for it in items:
        if it.get("source") not in cleared:
            continue
        if not it.get("title") or not it.get("url") or not it.get("published"):
            continue
        if not in_days(on_story_day, it["published"], target, tz):
            continue
        host = _host(it["url"])
        if any(host == h or host.endswith("." + h) for h in PAYWALLED_HOSTS):
            continue
        blob = f"{it['title']} {it.get('summary', '')}"
        # The link is printed in the description too, so its words count for the house rule.
        if guard_hits(banned_re, blob) or house_hits(f"{blob} {it['url']}"):
            continue
        if avoid_re is not None and avoid_re.search(blob):
            continue
        if len(words(it.get("summary", ""))) < 12:
            continue
        key = story_key(it["url"])
        if key in seen_urls or any(title_similarity(it["title"], t) > 0.85 for t in seen_titles):
            continue
        seen_urls.add(key)
        seen_titles.append(it["title"])
        by_source.setdefault(it["source"], []).append(it)
    out: list[dict] = []
    while len(out) < limit and any(by_source.values()):
        for src in list(by_source):
            if by_source[src] and len(out) < limit:
                out.append(by_source[src].pop(0))
    return out


def _meta(page: str, prop: str) -> list[str]:
    vals = []
    p = re.escape(prop)
    for pat in (r'<meta[^>]+(?:property|name|itemprop)=["\']%s["\'][^>]*content=(["\'])((?:(?!\1).)*)\1' % p,
                r'<meta[^>]+content=(["\'])((?:(?!\1).)*)\1[^>]*(?:property|name|itemprop)=["\']%s["\']' % p):
        vals += [clean_html(v) for _quote, v in re.findall(pat, page, re.I | re.S)]
    return vals


def page_facts(page: str) -> dict:
    """What a story page says about itself, for the checks. Pure. Its paragraphs are not kept: the page's
    own text is used only to look for the feed's lead sentence, never as source text. Its description is
    used for the house-rule check alone and is never kept on the story's record."""
    title = (_meta(page, "og:title") or [""])[0]
    if not title:
        m = re.search(r"<title[^>]*>(.*?)</title>", page, re.S | re.I)
        title = clean_html(m.group(1)) if m else ""
    desc = (_meta(page, "og:description") or _meta(page, "description") or [""])[0]
    dates = []
    for prop in ("article:published_time", "og:published_time", "datePublished", "date",
                 "citation_publication_date", "dc.date"):
        dates += _meta(page, prop)
    dates += re.findall(r'"datePublished"\s*:\s*"([^"]+)"', page)
    # A date the page prints in a field of its own: ScienceDaily shows only
    # <dd id="date_posted">December 3, 2026</dd>, with no machine-readable stamp.
    dates += [clean_html(x) for x in re.findall(
        r'<(?:dd|span|div|p)\b[^>]*\bid=["\']date_posted["\'][^>]*>([^<]{6,40})<', page, re.I)]
    dates += re.findall(r'<time[^>]+datetime=["\']([^"\']+)["\']', page, re.I)[:3]
    body = page
    m = re.search(r"<body[^>]*>(.*)</body>", page, re.S | re.I)
    if m:
        body = m.group(1)
    return {
        "title": title,
        "description": desc,
        "dates": [d for d in dict.fromkeys(dates) if d],
        "text": clean_html(body),
        "paywall": bool(PAYWALL_RE.search(page)),
    }


def lead_overlap(sentence: str, page_text: str) -> float:
    """Share of the sentence's content words (4+ letters) that appear on the page."""
    content = [w.lower() for w in words(sentence) if len(w) >= 4]
    if not content:
        return 0.0
    low = page_text.lower()
    return sum(1 for w in content if w in low) / len(content)


# Python calls this range private too, but some internet filters answer with it for every public site.
_FILTER_NET = ipaddress.ip_network("198.18.0.0/15")


def _need_public(url: str) -> None:
    """A feed or a page may only send the program to the public web, never to this PC or the house network."""
    parts = urlparse(url)
    host = parts.hostname or ""
    if parts.scheme not in ("http", "https") or not host:
        raise ValueError("only http and https addresses are opened")
    try:
        found = [a[4][0] for a in socket.getaddrinfo(host, None)]
    except OSError:
        found = [host]          # no such name here: opening it says so
    for a in found:
        try:
            ip = ipaddress.ip_address(a.split("%")[0])
        except ValueError:
            continue
        ip = getattr(ip, "ipv4_mapped", None) or ip
        if ip.is_private and not (ip.version == 4 and ip in _FILTER_NET):
            raise ValueError("this address is not on the public web")


class PublicRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        _need_public(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch_bytes(url: str, timeout: int = 25, max_bytes: int = 6_000_000) -> tuple[int, str, bytes, str]:
    req = Request(url, headers={"User-Agent": USER_AGENT, "Accept": "text/html,application/xhtml+xml,application/xml,application/json;q=0.9,*/*;q=0.8"})
    _need_public(url)
    with build_opener(PublicRedirects).open(req, timeout=timeout) as r:
        status, final = r.status, r.geturl()
        raw = r.read(max_bytes)
        charset = r.headers.get_content_charset() or "utf-8"
    return status, final, raw, charset


def fetch(url: str, timeout: int = 25, max_bytes: int = 6_000_000) -> tuple[int, str, str]:
    status, final, raw, charset = fetch_bytes(url, timeout, max_bytes)
    return status, final, raw.decode(charset, "replace")


def check_story(item: dict, target: date, fetcher=fetch, tz=None) -> dict:
    """Open the story's own page and record every check. 'checked' is true only if all pass.

    The page is a check only. A story's source text is its headline, the feed's summary and the feed's
    full text (content:encoded, kept on the record as 'content' for the plain template); the page's own
    paragraphs and its description are never kept. For a feed-only source (FEED_ONLY_SOURCES) the source
    text is the feed's own headline and summary alone, and nothing else is kept for the script."""
    rec = {k: item.get(k) for k in ("source", "title", "url", "summary")}
    rec["published"] = item["published"].isoformat() if item.get("published") else None
    rec["feed_only"] = feed_only = item.get("source") in FEED_ONLY_SOURCES
    checks: dict[str, bool] = {}
    notes: list[str] = []
    try:
        status, final, page = fetcher(item["url"])
    except Exception as exc:  # network, HTTP error, timeout
        rec.update(checked=False, checks={"page_opened": False}, notes=[f"page did not open: {exc}"])
        return rec
    facts = page_facts(page)
    checks["page_opened"] = status == 200
    checks["same_site"] = _site(item["url"]) == _site(final)
    checks["headline_matches"] = title_similarity(item["title"], facts["title"]) >= 0.6
    page_dates = [x for x in facts["dates"] if parse_date(x)]
    if page_dates:
        # The first date is the most authoritative one (article:published_time before the rest).
        checks["dated_story_day"] = in_days(page_on_day, page_dates[0], target, tz)
        if not checks["dated_story_day"]:
            notes.append(f"page states {parse_date(page_dates[0]).isoformat()}, not {target.isoformat()}")
    else:
        checks["dated_story_day"] = bool(item.get("published")) and in_days(same_day, item["published"], target, tz)
        notes.append("page shows no date of its own; feed date used")
    checks["no_paywall"] = not facts["paywall"]
    # The page's own title and description are only checked against the house rule; none of it is spoken.
    checks["house_rule_clear"] = not house_hits(f"{facts['title']} {facts['description']}")
    if not checks["house_rule_clear"]:
        notes.append("the page's title or summary talks about " + ", ".join(
            house_hits(f"{facts['title']} {facts['description']}")))
    lead = (sentences_of(item.get("summary", "")) or [""])[0]
    checks["lead_on_page"] = lead_overlap(lead, facts["text"]) >= 0.6
    if feed_only:
        content = ""
        source_text = "\n".join(x for x in (item["title"], item.get("summary", "")) if x)
    else:
        content = item.get("content") or ""
        source_text = "\n".join(x for x in (item["title"], item.get("summary", ""), content) if x)[:20000]
    rec.update(
        checked=all(checks.values()),
        checks=checks,
        notes=notes,
        final_url=final,
        page_title=facts["title"],
        page_dates=facts["dates"][:4],
        content=content,
        source_text=source_text,
    )
    return rec


def load_feeds(feeds=FEEDS, log=print, feed_fetcher=fetch_bytes, report: list | None = None) -> list[dict]:
    """Items from every cleared source. A source that is not cleared is never fetched. One that fails never
    stops the others; report gets one line in plain words for each."""
    report = [] if report is None else report
    items: list[dict] = []
    for feed in feeds:
        if not feed.cleared:
            log(f"feed {feed.name}: not fetched; its terms are not cleared for this show")
            continue
        try:
            got = read(feed, feed_fetcher)
            items += got
            report.append({"source": feed.name, "ok": True, "line": f"{len(got)} stories read"})
        except SourceProblem as exc:
            report.append({"source": feed.name, "ok": False, "line": str(exc)})
        except Exception as exc:
            report.append({"source": feed.name, "ok": False, "line": "it could not be read. Check that the address is a news feed or a news page"})
        log(f"source {feed.name}: {report[-1]['line']}")
    return items


def feed_for(url: str, feeds=FEEDS) -> Feed | None:
    """The feed whose site a story page is on, if any."""
    return next((f for f in feeds if _site(f.url) == _site(url)), None)


def gather(target: date, need: int = 3, banned_re=None, feeds=FEEDS, log=print, fetcher=fetch,
           feed_fetcher=fetch_bytes, wanted_urls: list[str] | None = None, tz=None,
           used: set[str] = frozenset(), report: list | None = None) -> tuple[list[dict], list[dict]]:
    """Checked hooks for the story day, and the ones that failed with the reason.

    With wanted_urls (a hand-picked script), exactly those stories are checked, in that order. A
    hand-picked story from a source that is not cleared stops the run before anything is fetched.
    """
    for u in wanted_urls or []:
        feed = feed_for(u, feeds)
        if feed is not None and not feed.cleared:
            raise RuntimeError(f"story {u} is from {feed.name}, whose terms are not cleared for this show")
    report = [] if report is None else report
    items = load_feeds(feeds, log=log, feed_fetcher=feed_fetcher, report=report)
    if wanted_urls:
        by_url = {story_key(it["url"]): it for it in items}
        cands = []
        for u in wanted_urls:
            it = by_url.get(story_key(u))
            if it is None:
                raise RuntimeError(f"story {u} is not in today's feeds, so it cannot be checked")
            cands.append(it)
    else:
        cands = select_candidates([i for i in items if story_key(i["url"]) not in used], target, banned_re=banned_re, tz=tz,
                                  cleared=frozenset(f.name for f in feeds if f.cleared))
        first = target - timedelta(days=CONFIG.days - 1)
        span = target.isoformat() if CONFIG.days == 1 else f"{first.isoformat()} to {target.isoformat()}"
        log(f"{len(cands)} stories to check, dated {span}")
    checked, rejected = [], []
    for it in cands:
        rec = check_story(it, target, fetcher=fetcher, tz=tz)
        failed = [k for k, v in rec.get("checks", {}).items() if not v]
        log(f"check {'PASS' if rec['checked'] else 'FAIL'} {it['source']}: {it['title'][:80]}"
            + (f" (failed: {', '.join(failed)})" if failed else ""))
        (checked if rec["checked"] else rejected).append(rec)
        if not wanted_urls and len(checked) >= need:
            break
    for r in report:
        if r["ok"]:
            r["line"] = _source_line(r["source"], items, checked, rejected, cands, target, used, tz)
    return checked, rejected


def _source_line(name: str, items, checked, rejected, cands, target: date, used, tz) -> str:
    """What came of one source that answered, in plain words."""
    own = [i for i in items if i["source"] == name]
    good, bad = (sum(r["source"] == name for r in rs) for rs in (checked, rejected))
    if good:
        return f"{good} good {'story' if good == 1 else 'stories'}"
    fresh = [i for i in own if i.get("published") and in_days(on_story_day, i["published"], target, tz)]
    if not fresh:
        dated = [i["published"] for i in own if i.get("published")]
        newest = local_date(max(dated), tz) if dated else None
        return ("works, but none of its stories has a date" if newest is None else
                f"works, but has nothing new. Its newest story is from {newest.strftime('%B')} {newest.day}, {newest.year}")
    if bad:
        return f"{bad} new, but not used: the story's own page did not match. sources.json says why"
    if any(c["source"] == name for c in cands):
        return "has new stories that were not needed"
    if all(story_key(i["url"]) in used for i in fresh):
        return "works, but its new stories were already in an earlier video"
    return f"{len(fresh)} new, but not used: on a topic the show skips, or too short"
