"""Captions: short phrases timed to the voice, and the .srt file. Pure.

Each sentence is read on its own, so its start and end on the timeline are exact. Inside a sentence
the word times come from the local transcriber when it heard the word, and from the length of the
words between two heard ones when it did not.
"""
from __future__ import annotations

import re
from difflib import SequenceMatcher

from .text import norm_tokens

FUNCTION_WORDS = {
    "a", "an", "the", "of", "to", "in", "on", "and", "or", "with", "for", "by", "at", "from",
    "that", "as", "its", "their", "his", "her", "our", "your", "is", "was", "are", "were", "be",
    "than", "into", "over", "about", "it", "this",
}
LEANING_WORDS = {"less", "more", "most", "nearly", "almost", "very", "some", "many"}


def _bare(tok: str) -> str:
    return tok.strip(".,;:!?\"'’“”()").lower()


def _is_number(tok: str) -> bool:
    return bool(re.fullmatch(r"\d[\d,.]*%?", _bare(tok)))


def _is_name(tokens: list[str], k: int) -> bool:
    """A capitalised word that is not just the first word of the sentence (acronyms count anywhere)."""
    core = tokens[k].strip(".,;:!?\"'’“”()")
    if not core or not core[0].isupper():
        return False
    return k > 0 or (len(core) > 1 and core.isupper())


def _phrase_cost(tokens: list[str], i: int, j: int, max_words: int, max_chars: int) -> float | None:
    """How bad tokens[i:j] is as one caption phrase, counting the break after it. None: does not fit."""
    n = len(tokens)
    chars = len(" ".join(tokens[i:j]))
    if j - i > 1 and (j - i > max_words or chars > max_chars):
        return None
    cost = 6.0 + ((chars - 22) / 5.0) ** 2        # a phrase costs a little; about 22 characters reads best
    if j - i == 1 and n > 1:
        cost += 30.0                               # one word alone reads like a stutter
    if j < n:
        last, nxt = tokens[j - 1], tokens[j]
        if last[-1:] in ",;:":
            cost -= 25.0                           # a comma is the natural place to break
        if _bare(last) in FUNCTION_WORDS:
            cost += 40.0                           # never end a phrase on 'the', 'of', 'a'
        elif _bare(last) in LEANING_WORDS:
            cost += 12.0                           # 'less fuel', 'nearly 15': better kept together
        if _is_number(last):
            cost += 45.0                           # keep '6.23 percent' and '15 feet' together
        if _is_name(tokens, j - 1) and (_is_name(tokens, j) or
                                        (_bare(nxt) == "of" and j + 1 < n and _is_name(tokens, j + 1))):
            cost += 35.0                           # keep names whole: 'Gulf of Naples', 'Ramat Gan Safari'
    return cost


def chunk_words(tokens: list[str], max_words: int = 6, max_chars: int = 32) -> list[tuple[int, int]]:
    """Break a sentence's words into caption phrases, choosing the breaks with the lowest total cost:
    phrases of about two dozen characters that break at commas, never end on 'the' or 'of', never
    split a number from its unit or a name in two, and never leave one word alone."""
    n = len(tokens)
    if n == 0:
        return []
    best = [0.0] + [float("inf")] * n
    back = [0] * (n + 1)
    for j in range(1, n + 1):
        for i in range(max(0, j - max_words), j):
            c = _phrase_cost(tokens, i, j, max_words, max_chars)
            if c is not None and best[i] + c < best[j]:
                best[j], back[j] = best[i] + c, i
    chunks: list[tuple[int, int]] = []
    j = n
    while j > 0:
        chunks.append((back[j], j))
        j = back[j]
    return chunks[::-1]


def _expand(words_with_times: list[tuple[str, float, float]]) -> list[tuple[str, float]]:
    out = []
    for w, s, e in words_with_times:
        toks = norm_tokens(w)
        for j, t in enumerate(toks):
            out.append((t, s + (e - s) * j / max(1, len(toks))))
    return out


def heard_times(sentence_tokens: list[list[str]], asr_words: list[tuple[str, float, float]],
                spans: list[tuple[float, float]], slack: float = 0.35) -> list[list[float | None]]:
    """Start time of each script word as the transcriber heard it, or None where it did not."""
    flat: list[tuple[int, int, str]] = []  # (sentence, token, normalised piece)
    for si, toks in enumerate(sentence_tokens):
        for ti, tok in enumerate(toks):
            for piece in norm_tokens(tok)[:1]:
                flat.append((si, ti, piece))
    heard = _expand(asr_words)
    sm = SequenceMatcher(None, [p for _, _, p in flat], [h for h, _ in heard], autojunk=False)
    out: list[list[float | None]] = [[None] * len(t) for t in sentence_tokens]
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            si, ti, _ = flat[blk.a + k]
            t = heard[blk.b + k][1]
            lo, hi = spans[si]
            if lo - slack <= t <= hi + slack:
                out[si][ti] = max(lo, min(hi, t))
    return out


def fill_times(times: list[float | None], tokens: list[str], start: float, end: float) -> list[float]:
    """Every word gets a start time: heard ones are kept, the rest are placed by word length."""
    n = len(tokens)
    if n == 0:
        return []
    cum = [0]
    for t in tokens:
        cum.append(cum[-1] + max(1, len(t)) + 1)
    anchors = [(0, start)]
    for i, t in enumerate(times):
        if t is not None and t >= anchors[-1][1] and i > 0:
            anchors.append((cum[i], t))
    anchors.append((cum[n], end))
    out = []
    for i in range(n):
        if times[i] is not None and i > 0 and any(a == cum[i] for a, _ in anchors):
            out.append(times[i])
            continue
        pos = cum[i]
        for (p0, t0), (p1, t1) in zip(anchors, anchors[1:]):
            if p0 <= pos <= p1:
                out.append(t0 + (t1 - t0) * ((pos - p0) / (p1 - p0) if p1 > p0 else 0.0))
                break
        else:
            out.append(end)
    for i in range(1, n):
        out[i] = min(end, max(out[i], out[i - 1] + 0.04))
    return out


def build_cues(sentences: list[dict], spans: list[tuple[float, float]],
               word_times: list[list[float]], hold: float = 0.35) -> list[dict]:
    """Caption phrases with start and end times. Within a story the last phrase of a sentence
    stays up until the next sentence starts, so the panel never blinks between sentences."""
    cues: list[dict] = []
    for si, s in enumerate(sentences):
        toks = s["text"].split()
        times = word_times[si]
        chunks = chunk_words(toks)
        for ci, (a, b) in enumerate(chunks):
            if ci + 1 < len(chunks):
                end = times[chunks[ci + 1][0]]
            elif si + 1 < len(sentences) and sentences[si + 1]["story"] == s["story"]:
                end = spans[si + 1][0]
            else:
                end = spans[si][1] + hold
            cues.append({
                "sentence": si,
                "story": s["story"],
                "start": round(times[a], 3),
                "end": round(max(end, times[a] + 0.3), 3),
                "words": toks[a:b],
                "word_starts": [round(x, 3) for x in times[a:b]],
            })
    for c, nxt in zip(cues, cues[1:]):
        c["end"] = min(c["end"], nxt["start"])
    return cues


def _ts(t: float) -> str:
    ms = int(round(max(0.0, t) * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def to_srt(cues: list[dict]) -> str:
    blocks = [f"{i}\n{_ts(c['start'])} --> {_ts(c['end'])}\n{' '.join(c['words'])}\n" for i, c in enumerate(cues, 1)]
    return "\n".join(blocks)
