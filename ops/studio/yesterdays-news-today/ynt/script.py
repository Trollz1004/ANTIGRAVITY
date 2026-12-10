"""The episode script: drafting, the gates every draft must pass, the 60-second budget,
and the title and description that go with it.

A script is a list of sentences, each tied to a story (0 is the show's own opening and closing
lines), plus one on-screen label per story: the story's own headline. Every number and name in a story
sentence must appear in that story's checked source text. A line drafted by a model must also rest on
one exact sentence of that source, quoted with it.
"""
from __future__ import annotations

import json
import math
import os
import re
import subprocess
from datetime import date
from itertools import combinations
from pathlib import Path

from .hooks import AVOID_RE, CLEARED_SOURCES, FEED_ONLY_SOURCES
from .tools import NO_WINDOW
from .text import (NUMBER_NAMES, grounding_problems, guard_hits, house_hits, hype_hits, script_numbers,
                   sentences_of, strip_double_quotes, title_similarity, untraceable, word_count)

SHOW = "Yesterday's News Today"
MIN_WORDS, MAX_WORDS = 100, 145      # the brief asks for about 120 to 140 spoken words
TARGET_WORDS = 120                   # a plain draft adds sentences until it reaches this
LABEL_MAX = 85                       # longest on-screen label; tests/test_render.py shows it fits every card
NEAR_REPEAT = 0.6                    # title_similarity at which two lines say the same thing
HARD_LIMIT_SECONDS = 60.0            # the finished video must stay under this
MAX_SECONDS = 58.5                   # the budget the narration plans to, leaving margin
# Kokoro af_heart at speed 1.0 reads a steady 13.7 to 13.8 letters and digits a second (STUDIO-4070TI:
# 587 in 42.7 s on 2026-12-04, 759 in 54.9 s on 2026-12-08), while words per second swung from 3.0 to
# 2.4 with long words. Length is planned by letters, a little slow on purpose.
CHARS_PER_SECOND = 13.0
# Asking Kokoro for speed s shortens its speech by only about s ** 0.45 (1.055 gave 2.4 percent there).
SPEED_EFFECT = 0.45
MAX_SPEED = 1.12                     # faster than this stops sounding natural
PLAN_SECONDS = 57.0                  # the plain draft plans to fit this at normal speed (about 54 s in fact)
LEAD_IN, TAIL = 0.6, 1.4             # seconds of quiet before the first word and after the last
GAP_SENTENCE, GAP_SEGMENT = 0.30, 0.70



# ---------- shape and timing (pure) ----------

def segments_of(sentences: list[dict]) -> list[list[int]]:
    """Consecutive sentences of one story form a segment; the opening and closing lines are their own."""
    segs: list[list[int]] = []
    for i, s in enumerate(sentences):
        if segs and sentences[segs[-1][-1]]["story"] == s["story"]:
            segs[-1].append(i)
        else:
            segs.append([i])
    return segs


def gap_after(sentences: list[dict], i: int) -> float:
    """Silence between sentence i and the next one."""
    if i >= len(sentences) - 1:
        return 0.0
    return GAP_SENTENCE if sentences[i]["story"] == sentences[i + 1]["story"] else GAP_SEGMENT


def fixed_seconds(sentences: list[dict]) -> float:
    return LEAD_IN + TAIL + sum(gap_after(sentences, i) for i in range(len(sentences)))


def total_words(sentences: list[dict]) -> int:
    return sum(word_count(s["text"]) for s in sentences)


def spoken_chars(text: str) -> int:
    """Letters and digits: what the voice's reading time follows."""
    return len(re.sub(r"[^A-Za-z0-9]", "", text or ""))


def estimate_seconds(sentences: list[dict], speed: float = 1.0) -> float:
    chars = sum(spoken_chars(s["text"]) for s in sentences)
    return fixed_seconds(sentences) + chars / (CHARS_PER_SECOND * speed ** SPEED_EFFECT)


def next_speed(tries: list[tuple[float, float]], fixed: float, limit: float = MAX_SECONDS) -> float | None:
    """The voice speed to read at next so the speech fits the budget, or None when it cannot fit
    naturally. tries holds each (speed, measured seconds of speech) so far, the latest last; from two
    of them the step learns how much faster this voice really gets."""
    speed, speech = tries[-1]
    if fixed + speech <= limit:
        return speed
    room = limit - fixed - 0.3            # aim a little under the limit
    if room <= 0:
        return None
    effect = SPEED_EFFECT
    if len(tries) >= 2:
        (s0, d0), (s1, d1) = tries[-2], tries[-1]
        if s1 > s0 and d0 > d1 > 0:
            effect = max(0.2, min(1.0, math.log(d0 / d1) / math.log(s1 / s0)))
    want = speed * (speech / room) ** (1.0 / effect)
    if want > MAX_SPEED:
        return MAX_SPEED if speed < MAX_SPEED else None
    return round(max(want, speed + 0.005), 3)


def spoken_date(d: date) -> str:
    return f"{d.strftime('%A')}, {d.strftime('%B')} {d.day}"


def count_word(n: int) -> str:
    return NUMBER_NAMES.get(n, str(n))


def intro_line(n: int, story_day: date) -> str:
    return f"This is {SHOW}. Here are {count_word(n)} stories from {spoken_date(story_day)}."


# No promise of a next episode: there is none on weekends and holidays.
OUTRO_LINE = "Links to every source are in the description."


def _norm_line(t: str) -> str:
    return re.sub(r"\s+", " ", (t or "").replace("’", "'")).strip()


def show_lines(n: int, story_day: date) -> set[str]:
    """The show's own opening and closing lines, whole or split into their sentences."""
    out: set[str] = set()
    for whole in (intro_line(n, story_day), OUTRO_LINE):
        out |= {_norm_line(x) for x in [whole] + sentences_of(whole)}
    return out


def headline_label(title: str) -> str:
    """A headline as an on-screen label: double quotes taken out, an exclamation mark that ends a
    phrase turned into a colon and any other one dropped, spaces folded."""
    t = strip_double_quotes(title)
    t = re.sub(r"!+(?=\s)", ":", t).replace("!", "")
    return re.sub(r"\s+", " ", t).strip()


# ---------- drafting ----------

# A byline, a picture credit or a section label run into the text ('Description', 'Summary', APOD's
# 'Explanation') is not news.
_NOT_NARRATION_RE = re.compile(
    r"^(?:(?:written|posted|reported|edited|compiled|photographed|illustrated) by\b|by\s+[A-Z]|"
    r"(?:photo|image|credit|source|via|editor'?s note|update|description|summary|explanation)\b)", re.I)
# A picture of the day is about the picture, and this show shows no pictures: such an item is not a story.
_PICTURE_FEATURE_RE = re.compile(r"^(?:APOD|Astronomy Picture of the Day|Image of the Day|Photo of the Day)\b", re.I)
# A publisher speaking as 'we' or to 'you' would put words in the show's mouth that are not true of it.
_PERSON_RE = re.compile(r"\b(?:I|we|We|our|Our|ours|us|my|My|me|Me|you|You|your|Your|yours)\b")
# So would the publisher telling its own reader what to do: 'Explore this collection', 'Zoom in'.
_IMPERATIVE_RE = re.compile(
    r"^(?:Use|View|Dive|Explore|Discover|Learn|Visit|Watch|Read|See|Find|Join|Follow|Check|Download|Sign|Subscribe|Share|"
    r"Submit|Tell|Zoom|Look|Enjoy|Click|Get|Try|Take|Meet|Listen|Stay|Keep|Imagine|Register|Apply|Email|"
    r"Contact|Call|Send|Tune|Save|Grab|Bring|Start|Guess|Identify|Remember|Consider|Note|Please|"
    r"Don['’]t|Let['’]s)\b")
# The show airs the day after its stories, so a publisher's 'today' or 'tomorrow' would be a day off.
_RELATIVE_DAY_RE = re.compile(r"\b(?:today|tonight|tomorrow|yesterday|this\s+(?:morning|afternoon|evening|week))\b",
                              re.I)
# A media contact (a phone number or an email address) closes a release; nothing after it is news.
_CONTACT_RE = re.compile(r"\S+@\S+\.[A-Za-z]{2,}|\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b")
# A sentence that leans on the one before it cannot open a story's lines, or a paragraph's.
_LEANS_BACK_RE = re.compile(r"^(?:This|These|That|Those|It|Its|They|Their|Them|He|She|His|Her|But|And|"
                            r"Also|However|Instead|Meanwhile|Still|Yet|So|Then|Such|Until then|Since then|"
                            r"By then|After that|Before that|At the time|Even so|Otherwise|Therefore|Thus|"
                            r"Likewise|Similarly|In addition|Additionally|Furthermore|Moreover|As a result|"
                            r"For example|For instance|In turn|Later|Previously|Fittingly)\b")
# A line that points at a picture, which this show never shows, or says who stands where in one: 'captured
# this mosaic', 'in this NASA/ESA Hubble Space Telescope image', 'in this Dec. 7, 2026, photo', 'The image
# was taken by', 'shown above', 'Isaacman, left, and', 'in the Landsat images above', 'its visitor center
# (above)', 'Above is one such spectrum', 'the center of the above region'.
_PICTURE_RE = re.compile(
    r"\b(?:this|these)\s+(?:[\w./\-’']+,?\s+){0,4}?(?:images?|photos?|photographs?|pictures?|mosaics?|"
    r"panoramas?|composites?|close-ups?|views?|videos?|animations?|illustrations?|graphics?|maps?|"
    r"visuali[sz]ations?|renderings?|figures?|snapshots?|selfies?|movies?|clips?|footage)\b"
    r"|\b(?:footage|movies?|clips?)\b|\([^()]{1,60}\b(?:above|below)\s*\)"
    r"|\bthe\s+(?:image|photo|photograph|picture|mosaic|panorama|composite|close-up|illustration|animation|"
    r"visuali[sz]ation|graphic)\b|\bthe\s+(?:map|chart|graph)\s+(?:shows?|above|below)\b|\bastronaut\s+photograph\b"
    r"|\b(?:shown|seen|pictured)\s+(?:here|above|below|at\s+(?:left|right))\b|\bpictured\b"
    r"|^[^,]{3,80},\s+(?:showing|seen|captured|taken|photographed)\b"
    r"|\b(?:appears?|is|are)\s+(?:above|below)\b|\bartist['’]?s\s+(?:concept|illustration|rendering|impression)\b"
    r"|\b(?:enhanced|natural|false)-colou?r\b|(?-i:\bFigure\s+[A-Z0-9]\b)"
    r"|,\s*(?:far\s+|second\s+from\s+)?(?:left|right|center|centre)\s*[,;)]"
    r"|\((?:far\s+)?(?:left|right|center|centre|top|bottom|above|below)\)|\bleft\s+to\s+right\b|\b(?:at|far)\s+(?:left|right)\b"
    r"|^\s*(?:above|below)\b|\bthe\s+above\b"
    r"|\b(?:images?|photos?|photographs?|pictures?|maps?|views?|panels?|regions?|charts?|graphs?|figures?|"
    r"illustrations?|diagrams?|mosaics?)\s+(?:above|below)\b",
    re.I)
# An image id (PIA26835, iss073e0123456, ISS075-E-267074) or a reading-time line ('2 Min Read') is not news.
_IMAGE_ID_RE = re.compile(r"\bPIA\d{4,6}\b|\b(?:iss|jsc|ksc|afrc|grc|arc|msfc|lrc|gsfc|jpl|hq)\d{2,4}-?e-?\d{4,7}\b",
                          re.I)
_MIN_READ_RE = re.compile(r"^\s*\d+\s*min(?:ute)?s?\.?\s+read\b", re.I)
# A picture credit: 'Credit: NASA', 'Credits: NASA/JPL-Caltech/ASU/MSSS/L. Mehall', or such a list alone.
_CREDIT_LINE_RE = re.compile(
    r"^(?:(?:image|photo|video|illustration|animation|graphic)\s+)?credits?\b"
    r"|^(?:[A-Za-z.’'\-]+\s+){0,6}?(?:images?|photos?|photographs?|illustrations?|animations?|videos?|graphics?|maps?)\s+by\s+(?-i:[A-Z])"
    r"|(?-i:^[A-Z][\w.\-’']*(?:\s[A-Z][\w.\-’']*)*(?:\s*/\s*[A-Z][\w.\-’']*(?:\s[A-Z][\w.\-’']*)*)+\.?$)", re.I)


def _speakable(sentence: str, story: dict, guard_re, min_words: int = 8) -> bool:
    """A sentence the plain draft may read as it stands: a whole sentence of news, with nothing the
    gates would refuse, nothing that points at a picture, and none of the topics the show leaves alone
    (hooks.AVOID_RE, checked here line by line because the full text goes past the summary)."""
    s = sentence.strip()
    return (min_words <= word_count(s) <= 32 and s.endswith(".") and not s.endswith("..")
            and "…" not in s and "[" not in s and "@" not in s and "#" not in s and not AVOID_RE.search(s)
            and not _NOT_NARRATION_RE.search(s) and not _PERSON_RE.search(s) and not _IMPERATIVE_RE.search(s)
            and not _CREDIT_LINE_RE.search(s)
            and not _PICTURE_RE.search(s) and not _IMAGE_ID_RE.search(s) and not _RELATIVE_DAY_RE.search(s)
            and not _CONTACT_RE.search(s)
            and not re.search(r"[\"“”!?]", s) and not re.search(r"https?://|www\.|<[a-zA-Z/]", s)
            and not hype_hits(s) and not guard_hits(guard_re, s) and not house_hits(s)
            and not untraceable(s, story.get("source_text", "")))


def _not_news(paragraph: str) -> bool:
    """A paragraph of the kind that comes before the news in a feed's full text: navigation, a byline, a
    reading-time line, an image id, a picture credit or caption, or a heading. Pure."""
    p = paragraph.strip()
    first = (sentences_of(p) or [""])[0]
    # A caption opens on the picture; a news paragraph may mention photos later on, and the sentence
    # rules then stop the reading there.
    if (not p or _MIN_READ_RE.search(p) or _IMAGE_ID_RE.search(p) or _CREDIT_LINE_RE.search(p)
            or _NOT_NARRATION_RE.search(p) or _PICTURE_RE.search(first)):
        return True
    if not re.search(r"[.!?][\"”’)]*$", p):          # a heading, a label or a run of links: no sentence end
        return True
    names = re.findall(r"[A-Za-z][A-Za-z’'\-]*", p)
    capitals = sum(1 for w in names if w[0].isupper())
    return len(names) >= 8 and capitals > 0.6 * len(names)     # navigation: link names, nearly all capitals


def news_paragraphs(content) -> list[str]:
    """The paragraphs of a feed's full text (one per line, or a list) from the first news paragraph on.
    Navigation, bylines, reading-time lines, image ids, picture credits and captions before it are
    passed over. Pure."""
    paras = content.split("\n") if isinstance(content, str) else list(content)
    paras = [p.strip() for p in paras if p and p.strip()]
    for i, p in enumerate(paras):
        if not _not_news(p):
            return paras[i:]
    return []


def _as_written(sentence: str, full_text: list[str]) -> str:
    """The release's own sentence when a summary sentence is that sentence with a heading run in before it;
    otherwise the sentence as it is. Pure."""
    flat = " ".join(sentence.split())
    ends = [x for x in full_text
            if word_count(x) >= 4 and len(x) < len(flat) and flat.endswith(" " + " ".join(x.split()))]
    return max(ends, key=len) if ends else sentence


def _may_read_feed_text(story: dict) -> bool:
    """The release's full text from the publisher's own feed is read only for a source that is cleared
    and not feed only (hooks.FEEDS); today that is NASA."""
    source = story.get("source")
    return source in CLEARED_SOURCES and source not in FEED_ONLY_SOURCES and not story.get("feed_only")


def _lead_sentences(story: dict, guard_re) -> list[str]:
    """Sentences a plain draft may read for a story, in their own order: the feed's summary, then, for a
    cleared source that is not feed only, the paragraphs of the release's full text as the publisher's own
    feed gives it (story['content']), from its first news paragraph on. Spoken words come only from the
    publisher's own feed: the story page, its paragraphs and its description alike, is a check and never
    a source of words.

    Each block (the summary, each paragraph) is read from its start and stops at its
    first sentence that may not be read, so a later sentence never loses the one it leans on; a block
    whose first sentence leans on an earlier one is passed over. A line that repeats one already kept is
    passed over. Reading stops at a media contact (a phone number or an email address).

    A feed's summary is cut from the release's text and can run a heading into its first sentence ('A
    Spacecraft Visit, a Meteor Shower, and a Supermoon Europa Clipper swings past Earth...'); when the
    release's own paragraphs hold the sentence alone, that is the one read."""
    blocks = [story.get("summary") or ""]
    full_text: list[str] = []
    if _may_read_feed_text(story):
        for p in news_paragraphs(story.get("content") or ""):
            if _CONTACT_RE.search(p):
                break
            blocks.append(p)
            full_text += [x.strip() for x in sentences_of(p)]
    pool: list[str] = []
    for block in blocks:
        for i, s in enumerate(sentences_of(block)):
            s = _as_written(s.strip(), full_text)
            if not _speakable(s, story, guard_re) or (i == 0 and _LEANS_BACK_RE.search(s)):
                break
            if any(title_similarity(s, p) >= NEAR_REPEAT for p in pool):
                continue
            pool.append(s)
    return pool


def _headline_sentence(label: str, story: dict, guard_re) -> str | None:
    s = label.rstrip(" .:;,-") + "."
    return s if _speakable(s, story, guard_re, min_words=4) else None


def draft_template(stories: list[dict], story_day: date, guard_re=None) -> dict | None:
    """Plain fallback draft: each story's headline, then the publisher's own sentences (_lead_sentences:
    the feed's summary and, for a cleared source that is not feed only, the release's full text from the
    publisher's own feed).

    Used when no signed-in drafter is available. Every line is the sources' own words, so nothing is
    invented. Headlines lose their double quotes; a story whose headline is longer than LABEL_MAX is
    left out, and so is a picture of the day; a headline that says the same as a summary line is not
    read twice. Stories with more lines to read come first. The draft that comes back has passed
    gate_script; when no set of stories gives one, the answer is None.
    """
    picked = []
    for st in stories:
        label = headline_label(st.get("title") or "")
        if (not label or len(label) > LABEL_MAX or _PICTURE_FEATURE_RE.search(label) or hype_hits(label)
                or guard_hits(guard_re, label) or house_hits(label) or untraceable(label, st.get("source_text", ""))):
            continue
        leads = _lead_sentences(st, guard_re)
        headline = _headline_sentence(label, st, guard_re)
        if headline and any(title_similarity(headline, x) >= NEAR_REPEAT for x in leads):
            headline = None      # the summary says the same thing in full
        if leads or headline:
            picked.append({"story": st, "label": label, "headline": headline, "leads": leads})
    # Stories with more to say come first (three lines is plenty), then the feed's own order, so a thin
    # item such as a monthly puzzle never pushes out a release.
    picked.sort(key=lambda p: -min(len(p["leads"]), 3))
    for count in (3, 2):
        for combo in list(combinations(range(len(picked)), count))[:20]:
            use = [picked[i] for i in combo]
            draft = _fit(use, story_day)
            if draft and not gate_script(draft, [p["story"] for p in use], story_day, guard_re):
                return draft
    return None


def _fit(use: list[dict], story_day: date) -> dict | None:
    """Lay the chosen stories into one script of MIN_WORDS to MAX_WORDS words, about TARGET_WORDS, that
    the voice can read within PLAN_SECONDS at normal speed."""
    plan = [[p["headline"]] + p["leads"][:1] for p in use]
    taken = [min(1, len(p["leads"])) for p in use]
    done = [False] * len(use)

    def now() -> list[dict]:
        return _assemble(len(use), plan, story_day)

    def fits() -> bool:
        sents = now()
        return total_words(sents) <= MAX_WORDS and estimate_seconds(sents) <= PLAN_SECONDS

    # Short: give the story with the fewest words its next summary sentence, while it still fits.
    while total_words(now()) < TARGET_WORDS and not all(done):
        i = min((j for j in range(len(use)) if not done[j]),
                key=lambda j: sum(word_count(x) for x in plan[j] if x))
        if taken[i] >= len(use[i]["leads"]):
            done[i] = True
            continue
        plan[i].append(use[i]["leads"][taken[i]])
        if fits():
            taken[i] += 1
        else:
            plan[i].pop()
            done[i] = True
    # Long: take lines away from the longest story, extra summary lines first, then a headline.
    while not fits() and _shorten(plan):
        pass
    sents = now()
    if not MIN_WORDS <= total_words(sents) <= MAX_WORDS or estimate_seconds(sents) > PLAN_SECONDS:
        return None
    return {
        "story_day": story_day.isoformat(),
        "drafted_by": "template",
        "labels": [p["label"] for p in use],
        "sentences": sents,
        "story_urls": [p["story"]["url"] for p in use],
    }


def _shorten(plan: list[list[str | None]]) -> bool:
    """Drop one line from the longest story that can spare one. False when none can."""
    order = sorted(range(len(plan)), key=lambda i: -sum(word_count(x) for x in plan[i] if x))
    for i in order:
        if len([x for x in plan[i][1:] if x]) > 1:
            plan[i].pop()
            return True
    for i in order:
        if plan[i][0] and any(plan[i][1:]):
            plan[i][0] = None
            return True
    return False


def _assemble(n: int, parts: list[list[str | None]], story_day: date) -> list[dict]:
    sents = [{"story": 0, "text": intro_line(n, story_day)}]
    for k, p in enumerate(parts, 1):
        for x in p:
            if x:
                sents.append({"story": k, "text": x})
    sents.append({"story": 0, "text": OUTRO_LINE})
    return sents


CLAUDE_INSTRUCTIONS = """You write the narration for one episode of Yesterday's News Today,
a vertical video of about 55 seconds read by a calm synthetic voice.

Rules:
- Use only facts stated in each story's SOURCE TEXT. No outside knowledge, no guesses, no opinion.
- Plain words and short sentences. No hype, no quotation marks, no exclamation marks, no links.
- Every story sentence rests on one sentence of that story's SOURCE TEXT. Copy that source sentence
  into "source" exactly as it is written there. Stay close to its wording: use its own words, numbers
  and names, keep every not, no, never or without it has, and never reverse or stretch what it says.
- Keep the stories in the order given. Two or three sentences per story, 30 to 38 words per story.
- The first sentence is story 0 and reads exactly: {intro}
- The last sentence is story 0 and reads exactly: {outro}
- 120 to 140 words in total.
- In "labels", give each story you cover its headline exactly as given, one per story, in order.
- Never write about children, young people, students, schools, hospitals, giving, volunteering or good causes.

Reply with JSON only, in this shape:
{{"sentences": [{{"story": 0, "text": "..."}}, {{"story": 1, "text": "...", "source": "..."}}], "labels": ["...", "..."]}}
"""
CLAUDE_PROMPT = "Follow the instructions on standard input. Reply with the JSON only."


def extract_json(text: str) -> dict | None:
    """The first JSON object in a model reply, with or without a code fence. Pure."""
    if not text:
        return None
    fence = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.S)
    candidates = [fence.group(1)] if fence else []
    a, b = text.find("{"), text.rfind("}")
    if a != -1 and b > a:
        candidates.append(text[a:b + 1])
    for c in candidates:
        try:
            data = json.loads(c)
        except ValueError:
            continue
        if isinstance(data, dict):
            return data
    return None


# Settings that would make the claude CLI use an API key, a cloud account or another endpoint instead of
# the official sign-in.
PAID_ENV = ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "ANTHROPIC_BASE_URL",
            "CLAUDE_CODE_USE_BEDROCK", "CLAUDE_CODE_USE_VERTEX")


def claude_config_dir() -> Path:
    """Where the claude CLI keeps its sign-in and settings: CLAUDE_CONFIG_DIR, else %USERPROFILE%\\.claude."""
    moved = os.environ.get("CLAUDE_CONFIG_DIR")
    return Path(moved) if moved else Path(os.environ.get("USERPROFILE", "")) / ".claude"


def settings_could_use_api(path: Path) -> bool:
    """True when a Claude Code settings file could give the CLI an API key of its own: an apiKeyHelper, or
    an env entry named in PAID_ENV. Only the names are checked; no value is logged or kept. A file that
    cannot be read counts as true, so the check fails closed."""
    if not path.exists():
        return False
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return True
    if not isinstance(data, dict):
        return True
    env = data.get("env") or {}
    return "apiKeyHelper" in data or not isinstance(env, dict) or any(k in env for k in PAID_ENV)


def claude_cli() -> str | None:
    """The claude CLI, only if it is signed in with the official login and nothing can give it an API key:
    no API-key variable here, and no apiKeyHelper or key entry in its own settings file."""
    for var in ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN"):
        if os.environ.get(var):
            return None
    exe = Path(os.environ.get("USERPROFILE", "")) / ".local" / "bin" / "claude.exe"
    config = claude_config_dir()
    if not exe.exists() or not (config / ".credentials.json").exists():
        return None
    if settings_could_use_api(config / "settings.json"):
        return None
    return str(exe)


def claude_brief(stories: list[dict], story_day: date) -> str:
    brief = CLAUDE_INSTRUCTIONS.format(intro=intro_line(len(stories), story_day), outro=OUTRO_LINE)
    for k, st in enumerate(stories, 1):
        brief += f"\n\nSTORY {k}: {st['title']} ({st['source']})\nSOURCE TEXT:\n{st['source_text'][:6000]}"
    return brief


def claude_command(exe: str) -> list[str]:
    """The claude CLI call. Its input carries text from web pages, so it runs with no tools, no MCP
    servers and no saved session: the model can only read and answer."""
    return [exe, "-p", CLAUDE_PROMPT, "--output-format", "text",
            "--tools", "", "--strict-mcp-config", "--no-session-persistence"]


def parse_claude_reply(text: str, stories: list[dict], story_day: date) -> dict | None:
    """The draft in a model reply, each story line with the source sentence it rests on. Pure.

    The draft covers one story per label the model gave, so every gate sees the same stories the draft
    speaks about. The model's own label words are never used: each label is the story's headline
    (headline_label), as in the plain template, so the on-screen labels, the thumbnail and the title say
    only what the publisher's headline says. Nothing else in the reply (a title or thumbnail text of its
    own) is kept."""
    data = extract_json(text)
    if not data or not isinstance(data.get("sentences"), list) or not isinstance(data.get("labels"), list):
        return None
    try:
        sents = []
        for s in data["sentences"]:
            line = {"story": int(s["story"]), "text": str(s["text"]).strip()}
            if s.get("source"):
                line["source"] = str(s["source"]).strip()
            sents.append(line)
    except (KeyError, TypeError, ValueError, AttributeError):
        return None
    count = min(len(data["labels"]), len(stories))
    if not count:
        return None
    labels = [headline_label(st.get("title") or "") for st in stories[:count]]
    return {
        "story_day": story_day.isoformat(),
        "drafted_by": "claude-cli",
        "labels": labels,
        "sentences": sents,
        "story_urls": [st["url"] for st in stories[:len(labels)]],
    }


def stories_for_model(stories: list[dict], count: int = 3) -> list[dict]:
    """The first stories a model may rewrite. A story from a feed-only source (hooks.FEED_ONLY_SOURCES)
    is read word for word by the plain template and is never sent to a model. Neither is a story whose
    headline is longer than LABEL_MAX, because a model draft's labels are always the headlines, nor a
    picture of the day."""
    out = []
    for st in stories:
        label = headline_label(st.get("title") or "")
        if st.get("feed_only") or not label or len(label) > LABEL_MAX or _PICTURE_FEATURE_RE.search(label):
            continue
        out.append(st)
    return out[:count]


# Anything in a CLI message that looks like a key is masked before it reaches the log.
_KEY_RE = re.compile(r"\bsk-[A-Za-z0-9_\-]{6,}|\b(?:bearer|token)\s+[A-Za-z0-9._\-]{8,}", re.I)


def _first_line(text: str | None) -> str:
    """The first line of a CLI message that has words in it, with anything key-like masked, for the log."""
    for line in (text or "").splitlines():
        line = line.strip()
        if line:
            return _KEY_RE.sub("XXXX", line)[:300]
    return ""


def draft_claude(stories: list[dict], story_day: date, workdir: Path, log=print) -> dict | None:
    if any(st.get("feed_only") for st in stories):
        log("drafter: a story from a feed-only source is never sent to the model; using the plain template")
        return None
    exe = claude_cli()
    if not exe:
        log("drafter: the claude CLI here is not signed in with the official login, or its settings could "
            "give it an API key; using the plain template")
        return None
    env = {k: v for k, v in os.environ.items() if k not in (
        "ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "ANTHROPIC_BASE_URL", "CLAUDE_CODE_OAUTH_TOKEN",
        "CLAUDE_CODE_USE_BEDROCK", "CLAUDE_CODE_USE_VERTEX")}
    try:
        proc = subprocess.run(claude_command(exe), input=claude_brief(stories, story_day), capture_output=True,
                              text=True, encoding="utf-8", timeout=300, cwd=str(workdir), env=env,
                              creationflags=NO_WINDOW)
    except (OSError, subprocess.TimeoutExpired) as exc:
        log(f"drafter: claude CLI did not answer ({exc}); using the plain template")
        return None
    # Why a drafter failed goes in the log: the first line of its error output, and its answer when that
    # is an API error. Nothing else the model wrote is logged.
    said = _first_line(proc.stdout)
    said = said if said.startswith("API Error") else ""
    if proc.returncode != 0:
        err = _first_line(proc.stderr)
        log(f"drafter: claude CLI stopped with exit {proc.returncode}"
            + (f"; it said: {err}" if err else "; its error output was empty")
            + (f"; its answer: {said}" if said else "") + "; using the plain template")
        return None
    if said:
        log(f"drafter: claude CLI answered with an error ({said}); using the plain template")
        return None
    draft = parse_claude_reply(proc.stdout, stories, story_day)
    if not draft:
        log("drafter: claude CLI reply was not usable (exit 0); using the plain template")
    return draft


# ---------- gates ----------

def _label_problems(name: str, lab: str, source_text: str, guard_re) -> list[str]:
    """What keeps an on-screen label (or the thumbnail's text) off the screen. Labels are public text too."""
    problems = []
    if not lab or len(lab) > LABEL_MAX:
        problems.append(f"{name} is empty or longer than {LABEL_MAX} characters")
    lab = lab or ""
    if re.search(r"[\"“”]", lab):
        problems.append(f"quotation marks in {name}: {lab}")
    if "!" in lab:
        problems.append(f"exclamation mark in {name}: {lab}")
    for h in hype_hits(lab):
        problems.append(f"filler or hype ({h}) in {name}: {lab}")
    for g in guard_hits(guard_re, lab):
        problems.append(f"house-banned wording ({g}) in {name}: {lab}")
    for w in house_hits(lab):
        problems.append(f"house rule wording ({w}) in {name}: {lab}")
    for p in untraceable(lab, source_text):
        problems.append(f"{name}: {p} is not in its source: {lab}")
    return problems


def gate_script(script: dict, stories: list[dict], story_day: date, guard_re) -> list[str]:
    """Every reason this script may not be voiced. Empty means it passes.

    A draft from the model (drafted_by claude-cli) must also show, for every story line, the exact
    source sentence it rests on, and the line must agree with it (text.grounding_problems). Its labels
    must be the stories' own headlines, and it may not bring a title or thumbnail text of its own."""
    problems: list[str] = []
    sents = script.get("sentences") or []
    labels = script.get("labels") or []
    n = len(stories)
    if not sents:
        return ["the script has no sentences"]
    model = script.get("drafted_by") == "claude-cli"
    words_total = total_words(sents)
    if not MIN_WORDS <= words_total <= MAX_WORDS:
        problems.append(f"{words_total} spoken words; a script needs {MIN_WORDS} to {MAX_WORDS}")
    if len(labels) != n:
        problems.append(f"{len(labels)} labels for {n} stories")
    if sents[0]["story"] != 0 or sents[-1]["story"] != 0:
        problems.append("the script must open and close with the show's own lines (story 0)")
    present = {s["story"] for s in sents}
    for k in range(1, n + 1):
        if k not in present:
            problems.append(f"story {k} has no sentence")
    tags = [s["story"] for s in sents]
    order = [k for i, k in enumerate(tags) if i == 0 or tags[i - 1] != k]
    if order != [0] + list(range(1, n + 1)) + [0]:
        problems.append(f"the stories must come once each, in order, between the opening and closing lines (got {order})")
    own_lines = show_lines(n, story_day)
    allowed_show_numbers = {str(story_day.day), str(story_day.year), str(n)}
    for s in sents:
        k, t = s["story"], s["text"]
        if not isinstance(k, int) or not 0 <= k <= n:
            problems.append(f"sentence tied to unknown story {k}: {t}")
            continue
        if re.search(r"https?://|www\.|<[a-zA-Z/]", t):
            problems.append(f"link or HTML in: {t}")
        if re.search(r"[\"“”]", t):
            problems.append(f"quotation marks in: {t}")
        if "!" in t:
            problems.append(f"exclamation mark in: {t}")
        for h in hype_hits(t):
            problems.append(f"filler or hype ({h}) in: {t}")
        for g in guard_hits(guard_re, t):
            problems.append(f"house-banned wording ({g}) in: {t}")
        for w in house_hits(t):
            problems.append(f"house rule wording ({w}) in: {t}")
        if k == 0:
            # Story 0 is only the show's own opening and closing words, never a claim of its own.
            if _norm_line(t) not in own_lines:
                problems.append(f"story 0 line is not one of the show's own lines: {t}")
            extra = script_numbers(t) - allowed_show_numbers
            if extra:
                problems.append(f"show line states numbers {sorted(extra)}: {t}")
        else:
            source_text = stories[k - 1].get("source_text", "")
            for p in untraceable(t, source_text):
                problems.append(f"story {k}: {p} is not in its source: {t}")
            if model or "source" in s:
                for p in grounding_problems(t, s.get("source", ""), source_text):
                    problems.append(f"story {k}: {p}: {t}")
    for k, lab in enumerate(labels[:n], 1):
        problems += _label_problems(f"label {k}", lab, stories[k - 1].get("source_text", ""), guard_re)
        if model and lab != headline_label(stories[k - 1].get("title") or ""):
            problems.append(f"label {k} of a model draft is not its story's own headline: {lab}")
    if model and (script.get("title") or script.get("thumb_text")):
        problems.append("a model draft may not bring a title or thumbnail text of its own")
    if script.get("thumb_text") and stories:
        problems += _label_problems("the thumbnail text", script["thumb_text"],
                                    stories[0].get("source_text", ""), guard_re)
    if estimate_seconds(sents, speed=MAX_SPEED) > MAX_SECONDS:
        problems.append("too long to fit under 60 seconds even at the fastest natural pace")
    return problems


# ---------- title, description, captions file ----------

def _trim(text: str, limit: int) -> str:
    if len(text) <= limit:
        return text
    cut = text[:limit - 1].rsplit(" ", 1)[0].rstrip(",;:-| ")
    return cut + "…"


def build_title(script: dict, story_day: date) -> str:
    """The first label and the show's name, within 100 characters. A long label keeps its words: the
    date goes first, then the show's name, and only a label that is too long alone is cut."""
    if script.get("title"):
        return _trim(script["title"].strip(), 100)
    label = script["labels"][0]
    for tail in (f" | {SHOW}, {story_day.strftime('%b')} {story_day.day}, {story_day.year}", f" | {SHOW}", ""):
        if len(label) + len(tail) <= 100:
            return label + tail
    return _trim(label, 100)


KOKORO_URL = "https://huggingface.co/hexgrad/Kokoro-82M"   # the model's own page: open-weight, Apache-2.0
FIXED_LINKS = {KOKORO_URL}


def narration_lines(voice_name: str | None) -> list[str]:
    """Say which voice really read this episode. Only the Kokoro voice gets the Kokoro line and link."""
    if voice_name and voice_name.startswith("Kokoro-82M"):
        return ["Narration: a synthetic voice made with Kokoro-82M, an open-weight text-to-speech model.",
                KOKORO_URL]
    return ["Narration: the synthetic speech voice that comes with Windows."]


def build_description(script: dict, stories: list[dict], story_day: date, voice_name: str | None = None) -> str:
    n = len(stories)
    lines = [
        f"{SHOW} for {story_day.strftime('%A')}, {story_day.strftime('%B')} {story_day.day}, {story_day.year}: "
        f"{count_word(n)} stories, each checked against its own page before it was voiced.",
        "",
    ]
    for k, st in enumerate(stories, 1):
        # The feed's own headline, then the source's name once, then the story's own link. The page's title
        # is not used: it doubles the name and keeps the site's suffix.
        lines += [f"{k}. {headline_label(st['title'])}", f"Source: {st['source']}", st["url"], ""]
    lines += narration_lines(voice_name)
    lines += [
        "Captions and visuals are drawn for this channel; no stock footage and no outside images.",
        "",
        "#YesterdaysNewsToday #GoodNews #DailyNews",
    ]
    return "\n".join(lines) + "\n"


def gate_public_text(title: str, description: str, stories: list[dict], guard_re) -> list[str]:
    problems = []
    for name, text in (("title", title), ("description", description)):
        for g in guard_hits(guard_re, text):
            problems.append(f"house-banned wording ({g}) in the {name}")
        for w in house_hits(text):
            problems.append(f"house rule wording ({w}) in the {name}")
    for h in hype_hits(title):
        problems.append(f"filler or hype ({h}) in the title")
    if len(title) > 100:
        problems.append("title is longer than 100 characters")
    for st in stories:
        if st["url"] not in description:
            problems.append(f"description is missing the source link {st['url']}")
    for url in re.findall(r"https?://\S+", description):
        if url not in {st["url"] for st in stories} | FIXED_LINKS:
            problems.append(f"description links a page that was not checked: {url}")
    if "Kokoro" in description and KOKORO_URL not in description:
        problems.append("description names the Kokoro voice without linking its model page")
    return problems


def load_script(path: Path) -> dict:
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    for key in ("sentences", "labels", "story_urls"):
        if not isinstance(data.get(key), list) or not data[key]:
            raise ValueError(f"script file {path} needs a non-empty '{key}' list")
    data["sentences"] = [{"story": int(s["story"]), "text": str(s["text"]).strip()} for s in data["sentences"]]
    data.setdefault("drafted_by", "hand")
    return data
