"""The episode script: drafting, the gates every draft must pass, the 60-second budget,
and the title and description that go with it.

A script is a list of sentences, each tied to a story (0 is the show's own opening and closing
lines), plus one short on-screen label per story. Every number and name in a story sentence
must appear in that story's checked source text.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
from datetime import date
from pathlib import Path

from .tools import NO_WINDOW
from .text import (NUMBER_NAMES, guard_hits, hype_hits, script_numbers, sentences_of,
                   untraceable, word_count)

SHOW = "Yesterday's News Today"
MIN_WORDS, MAX_WORDS = 100, 145      # the brief asks for about 120 to 140 spoken words
HARD_LIMIT_SECONDS = 60.0            # the finished video must stay under this
MAX_SECONDS = 58.5                   # the budget the narration plans to, leaving margin
WORDS_PER_SECOND = 2.55              # Kokoro af_heart at speed 1.0, measured on STUDIO-4070TI 2026-12-04
MAX_SPEED = 1.12                     # faster than this stops sounding natural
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


def estimate_seconds(sentences: list[dict], speed: float = 1.0) -> float:
    return fixed_seconds(sentences) + total_words(sentences) / (WORDS_PER_SECOND * speed)


def speed_for(speech_seconds: float, fixed: float, limit: float = MAX_SECONDS) -> float | None:
    """Voice speed that fits measured speech into the budget; None if it cannot fit naturally."""
    room = limit - fixed
    if room <= 0:
        return None
    need = speech_seconds / room
    if need <= 1.0:
        return 1.0
    if need + 0.01 <= MAX_SPEED:
        return round(need + 0.01, 3)
    return None


def spoken_date(d: date) -> str:
    return f"{d.strftime('%A')}, {d.strftime('%B')} {d.day}"


def count_word(n: int) -> str:
    return NUMBER_NAMES.get(n, str(n))


def intro_line(n: int, story_day: date) -> str:
    return f"This is {SHOW}. Here are {count_word(n)} stories from {spoken_date(story_day)}."


OUTRO_LINE = "Links to every source are in the description. See you tomorrow."


# ---------- drafting ----------

def _lead_options(story: dict) -> list[str]:
    opts = []
    for text in (story.get("description") or "", story.get("summary") or ""):
        first = (sentences_of(text) or [""])[0].strip()
        if first and first not in opts:
            opts.append(first)
    return opts


def _usable(sentence: str, story: dict, guard_re) -> bool:
    n = word_count(sentence)
    return (8 <= n <= 32 and not hype_hits(sentence) and not guard_hits(guard_re, sentence)
            and not re.search(r"[\"“”!]", sentence)
            and not untraceable(sentence, story.get("source_text", "")))


def draft_template(stories: list[dict], story_day: date, guard_re=None) -> dict | None:
    """Plain fallback draft: each story's headline and the publisher's own one-line summary.

    Used when no signed-in drafter is available. The words are the sources' own, so nothing is invented.
    """
    picked = []
    for st in stories:
        lead = next((s for s in _lead_options(st) if _usable(s, st, guard_re)), None)
        headline = re.sub(r"\s+", " ", st["title"]).strip().rstrip(".!?:") + "."
        if hype_hits(headline) or guard_hits(guard_re, headline):
            headline = None
        if not lead and not headline:
            continue
        picked.append((st, headline, lead))
    if len(picked) < 2:
        return None
    for count in (min(3, len(picked)), 2):
        use = picked[:count]
        parts = [[h, l] for _, h, l in use]
        sents = _assemble(use, parts, story_day)
        # Too long: drop headline sentences from the longest stories first.
        while total_words(sents) > 140:
            lens = [sum(word_count(x) for x in p if x) if (p[0] and p[1]) else -1 for p in parts]
            if max(lens) < 0:
                break
            parts[lens.index(max(lens))][0] = None
            sents = _assemble(use, parts, story_day)
        if MIN_WORDS <= total_words(sents) <= MAX_WORDS:
            return {
                "story_day": story_day.isoformat(),
                "drafted_by": "template",
                "labels": [re.sub(r"\s+", " ", st["title"]).strip() for st, _, _ in use],
                "sentences": sents,
                "story_urls": [st["url"] for st, _, _ in use],
            }
    return None


def _assemble(use, parts, story_day):
    sents = [{"story": 0, "text": intro_line(len(use), story_day)}]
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
- Every number and every name you write must appear in that story's source text.
- Keep the stories in the order given. Two or three sentences per story, 30 to 38 words per story.
- The first sentence is story 0 and reads exactly: {intro}
- The last sentence is story 0 and reads exactly: {outro}
- 120 to 140 words in total.
- Give each story a short on-screen label of 4 to 8 words that is true to its source.

Reply with JSON only, in this shape:
{{"sentences": [{{"story": 0, "text": "..."}}, {{"story": 1, "text": "..."}}], "labels": ["...", "..."]}}
"""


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


def claude_cli() -> str | None:
    """The claude CLI, only if it is signed in with the official login and no API key is set."""
    for var in ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN"):
        if os.environ.get(var):
            return None
    exe = Path(os.environ.get("USERPROFILE", "")) / ".local" / "bin" / "claude.exe"
    creds = Path(os.environ.get("USERPROFILE", "")) / ".claude" / ".credentials.json"
    if exe.exists() and creds.exists():
        return str(exe)
    return None


def draft_claude(stories: list[dict], story_day: date, workdir: Path, log=print) -> dict | None:
    exe = claude_cli()
    if not exe:
        log("drafter: claude CLI is not signed in on this node; using the plain template")
        return None
    env = {k: v for k, v in os.environ.items() if k not in (
        "ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "ANTHROPIC_BASE_URL", "CLAUDE_CODE_OAUTH_TOKEN",
        "CLAUDE_CODE_USE_BEDROCK", "CLAUDE_CODE_USE_VERTEX")}
    brief = CLAUDE_INSTRUCTIONS.format(intro=intro_line(len(stories), story_day), outro=OUTRO_LINE)
    for k, st in enumerate(stories, 1):
        brief += f"\n\nSTORY {k}: {st['title']} ({st['source']})\nSOURCE TEXT:\n{st['source_text'][:6000]}"
    try:
        proc = subprocess.run(
            [exe, "-p", "Follow the instructions on standard input. Reply with the JSON only.", "--output-format", "text"],
            input=brief, capture_output=True, text=True, encoding="utf-8", timeout=300,
            cwd=str(workdir), env=env, creationflags=NO_WINDOW)
    except (OSError, subprocess.TimeoutExpired) as exc:
        log(f"drafter: claude CLI did not answer ({exc}); using the plain template")
        return None
    data = extract_json(proc.stdout)
    if not data or not isinstance(data.get("sentences"), list) or not isinstance(data.get("labels"), list):
        log(f"drafter: claude CLI reply was not usable (exit {proc.returncode}); using the plain template")
        return None
    try:
        sents = [{"story": int(s["story"]), "text": str(s["text"]).strip()} for s in data["sentences"]]
    except (KeyError, TypeError, ValueError):
        return None
    return {
        "story_day": story_day.isoformat(),
        "drafted_by": "claude-cli",
        "labels": [str(x).strip() for x in data["labels"]][:len(stories)],
        "sentences": sents,
        "story_urls": [st["url"] for st in stories],
    }


# ---------- gates ----------

def gate_script(script: dict, stories: list[dict], story_day: date, guard_re) -> list[str]:
    """Every reason this script may not be voiced. Empty means it passes."""
    problems: list[str] = []
    sents = script.get("sentences") or []
    labels = script.get("labels") or []
    n = len(stories)
    if not sents:
        return ["the script has no sentences"]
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
        if k == 0:
            extra = script_numbers(t) - allowed_show_numbers
            if extra:
                problems.append(f"show line states numbers {sorted(extra)}: {t}")
        else:
            for p in untraceable(t, stories[k - 1].get("source_text", "")):
                problems.append(f"story {k}: {p} is not in its source: {t}")
    for k, lab in enumerate(labels[:n], 1):
        if not lab or len(lab) > 70:
            problems.append(f"label {k} is empty or longer than 70 characters")
        for h in hype_hits(lab):
            problems.append(f"filler or hype ({h}) in label {k}: {lab}")
        for g in guard_hits(guard_re, lab):
            problems.append(f"house-banned wording ({g}) in label {k}: {lab}")
        for p in untraceable(lab, stories[k - 1].get("source_text", "")):
            problems.append(f"label {k}: {p} is not in its source: {lab}")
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
    if script.get("title"):
        return _trim(script["title"].strip(), 100)
    tail = f" | {SHOW}, {story_day.strftime('%b')} {story_day.day}, {story_day.year}"
    return _trim(script["labels"][0], 100 - len(tail)) + tail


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
    for k, (st, label) in enumerate(zip(stories, script["labels"]), 1):
        lines += [f"{k}. {label}", f"Source: {st['source']}, {st.get('page_title') or st['title']}", st["url"], ""]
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
