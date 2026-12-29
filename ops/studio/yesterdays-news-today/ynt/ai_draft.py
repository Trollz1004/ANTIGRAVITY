"""Drafting with the official Claude CLI, for our own show only. build_buyer_zip.py leaves this file out."""
from __future__ import annotations

import json
import os
import re
import subprocess
from datetime import date
from pathlib import Path

from .script import LABEL_MAX, OUTRO_LINE, SHOW, _PICTURE_FEATURE_RE, headline_label, intro_line
from .tools import NO_WINDOW

CLAUDE_INSTRUCTIONS = """You write the narration for one episode of {show},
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
    brief = CLAUDE_INSTRUCTIONS.format(show=SHOW, intro=intro_line(len(stories), story_day), outro=OUTRO_LINE)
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


def draft(stories: list[dict], story_day: date, workdir: Path, log=print) -> dict | None:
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
