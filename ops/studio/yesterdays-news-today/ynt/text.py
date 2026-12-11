"""Pure text helpers: HTML cleanup, word counts, transcript comparison and the wording gates.

Standard library only, so the tests run anywhere.
"""
from __future__ import annotations

import html
import re
from difflib import SequenceMatcher
from pathlib import Path

_TAG_RE = re.compile(r"<[^>]+>")
_WS_RE = re.compile(r"\s+")
_SCRIPT_STYLE_RE = re.compile(r"(?is)<(script|style|noscript)[^>]*>.*?</\1>")
# WordPress feeds end an item with 'The post X appeared first on Y.' (some say 'first appeared on').
_POST_TAIL_RE = re.compile(r"\s*The post .{0,300}? (?:appeared first|first appeared) on .{0,160}?\.?\s*$", re.S)
_ELLIPSIS_TAIL_RE = re.compile(r"\s*\[(?:…|\.\.\.)\]\s*$")
_DOUBLE_QUOTES_RE = re.compile(r"[\"“”„‟]")

# The house rule for public copy: no wording about children and young people, schools, hospitals, good
# causes or giving. Whole words only, so Thanksgiving, forgiving, hospitality, kidney, canteen, fifteen,
# schooner, infantry and boycott stay allowed. A word that matches by mistake only skips a story.
HOUSE_RE = re.compile(
    r"(?<![A-Za-z])(?:"
    r"(?:grand|step|god)?child\w*|kids?|kiddos?|bab(?:y|ies)|babysit\w*|infants?|toddlers?|newborns?|"
    r"boys?|girls?|youth\w*|youngsters?|(?:young|little)\s+ones|young\s+(?:readers?|people|adults?|learners?|minds)|"
    r"teen\w*|adolescen\w*|juvenile\w*|orphan\w*|pa?ediatric\w*|"
    r"(?:home|pre-?)?school\w*|kindergarten\w*|classrooms?|pupils?|students?|"
    r"hospitals?|"
    r"giving|good\s+causes?|charit\w*|donat\w*|donors?|non-?profits?|fundrais\w*|philanthrop\w*|volunteer\w*"
    r")(?![A-Za-z])",
    re.I,
)
_BYLINE_RE = re.compile(r"^BY [A-Z][A-Z .'’-]{2,60}?(?=\s[A-Z][a-z])")

# One spoken word: letters or digits, joined by an apostrophe, a dot (6.23) or a hyphen.
_WORD_RE = re.compile(r"[A-Za-z0-9]+(?:[’'.\-][A-Za-z0-9]+)*%?")

NUMBER_WORDS = {
    "zero": "0", "one": "1", "two": "2", "three": "3", "four": "4", "five": "5",
    "six": "6", "seven": "7", "eight": "8", "nine": "9", "ten": "10", "eleven": "11",
    "twelve": "12", "thirteen": "13", "fourteen": "14", "fifteen": "15", "sixteen": "16",
    "seventeen": "17", "eighteen": "18", "nineteen": "19", "twenty": "20", "thirty": "30",
    "forty": "40", "fifty": "50", "sixty": "60", "seventy": "70", "eighty": "80",
    "ninety": "90", "hundred": "100", "thousand": "1000", "million": "1000000",
    "billion": "1000000000",
}
NUMBER_NAMES = {int(v): k for k, v in NUMBER_WORDS.items() if int(v) <= 20}

_ABBREVIATIONS = {
    "mr", "mrs", "ms", "dr", "st", "jr", "sr", "no", "vs", "inc", "ltd", "co", "corp", "prof",
    "jan", "feb", "mar", "apr", "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec",
    "u.s", "u.k", "e.g", "i.e", "etc", "approx", "dept", "gov", "gen", "sen", "rep",
    "a.m", "p.m",      # '10:47 a.m. EST Sunday' is one sentence
}

# Filler and hype that never goes in a script, title or description (the stop-slop list).
HYPE_PHRASES = [
    "game-changer", "game changer", "groundbreaking", "revolutionary", "mind-blowing",
    "you won't believe", "stay tuned", "buckle up", "let's dive", "dive in", "delve",
    "unprecedented", "incredible", "amazing", "jaw-dropping", "shocking", "breaking news",
    "must-see", "insane", "epic", "stunning", "in a world where", "the future is here",
    "here's the thing", "it's worth noting", "needless to say", "at the end of the day",
    "without further ado", "smash that", "like and subscribe", "don't miss",
    "you need to know", "changes everything",
]


def clean_html(text: str | None) -> str:
    """Strip tags, decode entities and fold whitespace."""
    if not text:
        return ""
    t = _SCRIPT_STYLE_RE.sub(" ", text)
    t = _TAG_RE.sub(" ", t)
    t = html.unescape(t).replace(" ", " ")
    return _WS_RE.sub(" ", t).strip()


def clean_summary(text: str | None) -> str:
    """Feed summary cleanup: HTML, the WordPress 'The post ... appeared first on' tail, '[...]', bylines."""
    t = clean_html(text)
    t = _POST_TAIL_RE.sub("", t)
    t = _ELLIPSIS_TAIL_RE.sub("", t)
    t = _BYLINE_RE.sub("", t).strip()
    return t


def strip_double_quotes(text: str | None) -> str:
    """Take out straight and curly double quotes and fold the spaces they leave."""
    return _WS_RE.sub(" ", _DOUBLE_QUOTES_RE.sub("", text or "")).strip()


def norm_title(t: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (t or "").lower()).strip()


def title_similarity(a: str, b: str) -> float:
    """1.0 when one text holds the other, else how alike their letters and digits are (0 to 1)."""
    na, nb = norm_title(a), norm_title(b)
    if not na or not nb:
        return 0.0
    if na in nb or nb in na:
        return 1.0
    return SequenceMatcher(None, na, nb).ratio()


_ROMAN_NUMBERS = {"I": 1, "II": 2, "III": 3, "IV": 4, "V": 5, "VI": 6, "VII": 7, "VIII": 8, "IX": 9, "X": 10,
                  "XI": 11, "XII": 12, "XIII": 13, "XIV": 14, "XV": 15, "XVI": 16, "XVII": 17, "XVIII": 18,
                  "XIX": 19, "XX": 20}
# A name followed by a Roman numeral of two or more letters ('Artemis III', 'Apollo XI'), or 'Artemis I'.
# A lone V or X, or an I after any other word, is too often a letter or a pronoun to be read as a number.
_ROMAN_AFTER_NAME_RE = re.compile(
    r"(?<![\w-])([A-Z][a-z]{2,})\s+(II|III|IV|VI|VII|VIII|IX|XI|XII|XIII|XIV|XV|XVI|XVII|XVIII|XIX|XX)(?![\w-])"
    r"|(?<![\w-])(Artemis)\s+(I)(?![\w-])")


def spoken_form(text: str) -> str:
    """The words as the voice should say them, for the voice only (captions and script keep what NASA
    wrote): a Roman numeral after a name is its number, so 'Artemis III' is not read 'Artemis Roman three'. Pure."""
    def number(m):
        name, roman = (m.group(1), m.group(2)) if m.group(1) else (m.group(3), m.group(4))
        return f"{name} {NUMBER_NAMES[_ROMAN_NUMBERS[roman]]}"
    return _ROMAN_AFTER_NAME_RE.sub(number, text or "")


def house_hits(text: str | None) -> list[str]:
    """Words the house rule keeps out of public copy: children and young people, schools, hospitals,
    good causes and giving (HOUSE_RE)."""
    return sorted({m.group(0) for m in HOUSE_RE.finditer(text or "")})


def words(text: str) -> list[str]:
    return _WORD_RE.findall(text or "")


def word_count(text: str) -> int:
    return len(words(text))


def sentences_of(text: str) -> list[str]:
    """Sentence breaker that keeps decimals (6.23), initials and common abbreviations together."""
    text = _WS_RE.sub(" ", (text or "").strip())
    if not text:
        return []
    out: list[str] = []
    start = 0
    for m in re.finditer(r"[.!?][\"”’)]?\s+(?=[\"“(]?[A-Z0-9])", text):
        cut = m.end()
        before = text[start:m.start() + 1]
        last = before.rsplit(" ", 1)[-1].rstrip(".!?").lower()
        if last in _ABBREVIATIONS or (len(last) == 1 and last.isalpha()):
            continue
        out.append(text[start:cut].strip())
        start = cut
    tail = text[start:].strip()
    if tail:
        out.append(tail)
    return out


def norm_tokens(text: str) -> list[str]:
    """Tokens for comparing a script with a transcript: lower case, digits for small number words."""
    t = (text or "").lower().replace("%", " percent ").replace("’", "'")
    out = []
    for tok in re.findall(r"[a-z0-9]+(?:[.'][a-z0-9]+)*", t):
        tok = re.sub(r"^(\d+)(st|nd|rd|th)$", r"\1", tok)
        tok = NUMBER_WORDS.get(tok, tok)
        out.append(tok.replace("'", ""))
    return out


def edit_distance(a: list[str], b: list[str]) -> int:
    prev = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        cur = [i] + [0] * len(b)
        for j, y in enumerate(b, 1):
            cur[j] = min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x != y))
        prev = cur
    return prev[-1]


def word_error_rate(reference: str, hypothesis: str) -> float:
    ref, hyp = norm_tokens(reference), norm_tokens(hypothesis)
    if not ref:
        return 0.0 if not hyp else 1.0
    return edit_distance(ref, hyp) / len(ref)


def hype_hits(text: str) -> list[str]:
    hits = []
    for phrase in HYPE_PHRASES:
        if re.search(r"(?<![A-Za-z])" + re.escape(phrase) + r"(?![A-Za-z])", text or "", re.I):
            hits.append(phrase)
    return hits


def load_guard_regex(guard_path: Path) -> re.Pattern:
    """Read the house wording guard (.githooks/pre-commit-canonical) and return one regex.

    The guard file is the single source of truth for words that never appear in house output.
    The list is read, never copied here. Fails closed: a missing file or list raises.
    """
    text = Path(guard_path).read_text(encoding="utf-8", errors="replace")
    parts = []
    for name in ("BANNED_WORDS", "BANNED_SPLITS"):
        m = re.search(r"^%s='([^']+)'" % name, text, re.M)
        if not m:
            raise ValueError(f"{name} list not found in {guard_path}")
        parts.append(m.group(1))
    return re.compile("|".join(f"(?:{p})" for p in parts), re.I)


def guard_hits(regex: re.Pattern | None, text: str) -> list[str]:
    if regex is None:
        return []
    return sorted({m.group(0) for m in regex.finditer(text or "")})


_NUMBER_RE = re.compile(r"\d+(?:[.,]\d+)*")


def numbers_in(text: str) -> set[str]:
    """Every number in a text, as digits; small number words count too ('twenty' -> '20')."""
    found = {n.replace(",", "") for n in _NUMBER_RE.findall(text or "")}
    for tok in re.findall(r"[A-Za-z]+", text or ""):
        v = NUMBER_WORDS.get(tok.lower())
        if v is not None:
            found.add(v)
    return found


def script_numbers(sentence: str) -> set[str]:
    """Numbers a sentence states. 'one' alone is skipped: it is usually a pronoun, not a count."""
    found = {n.replace(",", "") for n in _NUMBER_RE.findall(sentence or "")}
    for tok in re.findall(r"[A-Za-z]+", sentence or ""):
        low = tok.lower()
        if low != "one" and low in NUMBER_WORDS:
            found.add(NUMBER_WORDS[low])
    return found


def proper_nouns(sentence: str) -> list[str]:
    """Capitalised words a reader would check: names, places, organisations, acronyms.

    The first word is skipped unless it is an acronym, because every sentence starts upper case.
    """
    out = []
    toks = re.findall(r"[A-Za-z][A-Za-z’'\-.]*", sentence or "")
    for i, tok in enumerate(toks):
        core = re.sub(r"(?:['’]s)?\.?$", "", tok).strip(".-'’")
        if not core or not core[0].isupper():
            continue
        if i == 0 and not (len(core) > 1 and core.isupper()):
            continue
        if core in {"I", "Yesterday", "News", "Today", "Yesterday's"}:
            continue
        out.append(core)
    return out


def has_name(name: str, text: str) -> bool:
    """The whole name appears in the text: 'York' matches 'York,' and "York's" but not 'Yorkshire'."""
    return re.search(r"(?<![A-Za-z0-9])" + re.escape(name) + r"(?![A-Za-z0-9])", text or "") is not None


def untraceable(sentence: str, source_text: str) -> list[str]:
    """Numbers and names in a sentence that its source text does not contain."""
    problems = []
    src_numbers = numbers_in(source_text)
    for n in sorted(script_numbers(sentence)):
        if n not in src_numbers:
            problems.append(f"number {n}")
    for name in proper_nouns(sentence):
        if not has_name(name, source_text):
            problems.append(f"name {name}")
    return problems


# ---------- grounding: a drafted line against the one source sentence it rests on ----------

GROUNDING_SHARE = 0.85      # share of a line's longer words that must be in its source sentence
NEGATIONS = {"not", "no", "never", "without", "none", "nothing", "nobody", "neither", "nor"}


def _flat(text: str) -> str:
    """Text for a word-for-word comparison: plain quotes, apostrophes and dashes, single spaces, lower case."""
    t = (text or "").replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    t = t.replace("–", "-").replace("—", "-").replace(" ", " ")
    return _WS_RE.sub(" ", t).strip().lower()


def _stem(word: str) -> str:
    w = re.sub(r"['’]s$", "", word.lower())
    return w[:-1] if len(w) > 4 and w.endswith("s") else w


def content_words(text: str) -> list[str]:
    """Words of four letters or more, lower case, possessive and plural s set aside; '%' reads 'percent'."""
    t = (text or "").replace("%", " percent ")
    return [_stem(w) for w in words(t) if sum(c.isalpha() for c in w) >= 4]


def negation_words(text: str) -> set[str]:
    t = _flat(text).replace("cannot", "can not")
    t = re.sub(r"n't\b", " not", t)
    return {w for w in re.findall(r"[a-z]+", t) if w in NEGATIONS}


def grounding_problems(sentence: str, quote: str, source_text: str) -> list[str]:
    """Why a drafted line does not rest on the source sentence quoted for it. Empty means it does.

    The quote must be in the story's source text word for word. At least 85 percent of the line's
    longer words must be in the quote, every number and name in the line must be in the quote, and
    the line must carry the same negation words (not, no, never, without) as the quote, so a line
    cannot reverse its source while reusing the source's own names and numbers.
    """
    quote = (quote or "").strip()
    if not quote:
        return ["has no source sentence"]
    if _flat(quote) not in _flat(source_text):
        return ["its source sentence is not word for word in the source"]
    problems = []
    mine = content_words(sentence)
    theirs = set(content_words(quote))
    if mine:
        share = sum(1 for w in mine if w in theirs) / len(mine)
        if share < GROUNDING_SHARE:
            problems.append(f"only {share:.0%} of its longer words are in its source sentence")
    quoted_numbers = numbers_in(quote)
    for n in sorted(script_numbers(sentence)):
        if n not in quoted_numbers:
            problems.append(f"number {n} is not in its source sentence")
    for name in proper_nouns(sentence):
        if not has_name(name, quote):
            problems.append(f"name {name} is not in its source sentence")
    a, b = negation_words(sentence), negation_words(quote)
    if a != b:
        problems.append(f"negation words differ from its source sentence ({', '.join(sorted(a)) or 'none'} "
                        f"against {', '.join(sorted(b)) or 'none'})")
    return problems
