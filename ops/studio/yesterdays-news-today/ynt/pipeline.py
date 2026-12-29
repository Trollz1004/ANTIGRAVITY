"""One run of Yesterday's News Today: hooks, script, voice, captions, frames, encode, checks,
and the files the owner gets. Every run writes a log. Any failure writes FAILED.txt with a short plain
note in that day's output folder. Nothing is ever uploaded."""
from __future__ import annotations

import hashlib
import json
import logging
import math
import os
import shutil
import sys
import time
from contextlib import contextmanager
from datetime import date, datetime
from pathlib import Path
from urllib.parse import urlparse

from . import __version__
from . import hooks as hk
from .script import (MAX_SECONDS, build_description, build_title, days_text, draft_template,
                     fixed_seconds, gate_public_text, gate_script, load_script, next_speed, segments_of,
                     total_words, why_no_draft)
from .edition import BUYER
from .paths import shown
from .sources import remember, story_key, used_before
from .show import SHOW as CONFIG
from .text import load_guard_regex

SHOW_FILE = CONFIG.slug
log = logging.getLogger("ynt")


class StepFailed(Exception):
    def __init__(self, step: str, reason: str):
        super().__init__(f"{step}: {reason}")
        self.step, self.reason = step, reason


class _FileFormatter(logging.Formatter):
    """For the log file: with the error's full trace, and no user folder name."""

    def format(self, record: logging.LogRecord) -> str:
        return shown(super().format(record))


class _PlainFormatter(logging.Formatter):
    """For a person watching: the message alone. The error's full trace goes to the log file."""

    def format(self, record: logging.LogRecord) -> str:
        return shown(f"{self.formatTime(record, self.datefmt)} {record.getMessage()}")


def setup_logging(log_path: Path) -> None:
    log.setLevel(logging.INFO)
    log.handlers.clear()
    fh = logging.FileHandler(log_path, encoding="utf-8")
    fh.setFormatter(_FileFormatter("%(asctime)s %(levelname)s %(message)s", "%Y-%m-%d %H:%M:%S"))
    log.addHandler(fh)
    if sys.stderr is not None:
        sh = logging.StreamHandler(sys.stderr)
        sh.setFormatter(_PlainFormatter(datefmt="%H:%M:%S"))
        log.addHandler(sh)


def _write(path: Path, text: str) -> None:
    path.write_text(text, encoding="utf-8")


def file_sha256(path: Path) -> str:
    """SHA-256 of a file, lower-case hex. A copy can be checked against it."""
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def _loudnorm(src: Path, dst: Path) -> dict:
    from .tools import find_tool, run
    ff = find_tool("ffmpeg")
    target = "I=-14:TP=-1.5:LRA=11"
    err = run([ff, "-hide_banner", "-nostats", "-i", str(src), "-af", f"loudnorm={target}:print_format=json",
               "-f", "null", "-"], check=True).stderr.decode("utf-8", "replace")
    m = json.loads(err[err.rfind("{"):err.rfind("}") + 1])
    flt = (f"loudnorm={target}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
           f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    run([ff, "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-af", flt, "-ar", "48000", "-ac", "2",
         "-c:a", "pcm_s16le", str(dst)], check=True)
    return m


def _segments(sentences, spans, duration, fonts, stories, labels, story_day):
    from .render import CAP_TOP, Segment, list_card, story_card
    groups = segments_of(sentences)
    bounds = [0.0]
    for g_prev, g_next in zip(groups, groups[1:]):
        bounds.append((spans[g_prev[-1]][1] + spans[g_next[0]][0]) / 2)
    bounds.append(duration)
    n = len(stories)
    segs = []
    for gi, g in enumerate(groups):
        k = sentences[g[0]]["story"]
        start, end = bounds[gi], bounds[gi + 1]
        if k == 0 and gi == 0:
            els = list_card(fonts, days_text(story_day), CONFIG.heading, labels, None)
            if max(e.y + e.image.height for e in els) > CAP_TOP - 30:
                els = list_card(fonts, days_text(story_day), None, labels, None)
            segs.append(Segment("intro", start, end, els))
        elif k == 0:
            names = list(dict.fromkeys(st["source"] for st in stories))
            els = list_card(fonts, "Sources", None, names, "Every link is in the description.")
            segs.append(Segment("outro", start, end, els))
        else:
            st = stories[k - 1]
            host = (urlparse(st["url"]).hostname or "").removeprefix("www.")
            els, edge = story_card(fonts, k, n, labels[k - 1], st["source"], host)
            segs.append(Segment("story", start, end, els, edge))
    return segs


def _check_times(segs, cues=(), settle: float = 0.35, fps: int = 30) -> list[float]:
    """Times to grab check frames: two per story, one per card. A time whose frame lands just as a
    caption fades in moves a little later, so the frame shows the caption as viewers read it. The
    frame grabber takes the first frame at or after a time, so the test uses that frame's time."""
    times = []
    for s in segs:
        if s.kind == "story":
            times += [s.start + 1.8, (s.start + s.end) / 2 + 1.0]
        else:
            times.append(min(s.end - 0.6, s.start + 1.8))
    starts = sorted(c["start"] for c in cues)
    out = []
    for t in times:
        for c0 in starts:
            shown = math.ceil(t * fps - 1e-6) / fps
            if c0 <= shown < c0 + settle:
                t = c0 + settle
        out.append(round(t, 2))
    return out


def _model_draft(stories, story_day: date, work: Path, guard) -> dict | None:
    """Our own show's draft from a model, or None when the plain template should write it."""
    from .ai_draft import draft, stories_for_model
    # A feed-only source's stories never reach the model; the template reads them word for word.
    first = stories_for_model(stories)
    script = draft(first, story_day, work, log=log.info) if len(first) >= 2 else None
    if script:
        # The draft covers one story per label; every line must rest on its own source sentence.
        problems = gate_script(script, first[:len(script["labels"])], story_day, guard)
        if problems:
            log.info("drafter: the model's draft failed the gates (%s); using the plain template", "; ".join(problems[:4]))
            return None
    return script


@contextmanager
def one_run(home: Path):
    """True for the only run in this folder, False when another one is still going. The lock is the
    open file itself, so a run that crashes or is stopped lets go of it."""
    home.mkdir(parents=True, exist_ok=True)
    f = open(home / "running.lock", "a+b")
    try:
        f.seek(0)
        try:
            if os.name == "nt":
                import msvcrt
                msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl
                fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            yield False
        else:
            yield True
    finally:
        f.close()


def run(home: Path, run_day: date, story_day: date, guard_file: Path | None, log_path: Path,
        script_file: Path | None = None, force: bool = False, out_dir: Path | None = None) -> int:
    with one_run(home) as mine:
        if not mine:
            setup_logging(log_path)
            log.info("Another video is being made right now. Wait for it to finish, then try again.")
            return 2
        return _run(home, run_day, story_day, guard_file, log_path, script_file, force, out_dir)


def _run(home: Path, run_day: date, story_day: date, guard_file: Path | None, log_path: Path,
        script_file: Path | None = None, force: bool = False, out_dir: Path | None = None) -> int:
    out = out_dir or home / "out" / run_day.isoformat()
    work = (out_dir.parent / f"{out_dir.name}-work") if out_dir else home / "work" / run_day.isoformat()
    models = home / "models"
    if (out / "READY.txt").exists() and not force:
        setup_logging(log_path)
        log.info("The video for %s is already made. To make it again, add --force to the end of the command.", run_day)
        return 0
    if out.exists() and any(out.iterdir()):
        keep = work / f"replaced-{datetime.now():%H%M%S}"
        keep.parent.mkdir(parents=True, exist_ok=True)
        try:
            os.rename(out, keep)        # all of it or none of it
        except OSError as exc:
            setup_logging(log_path)
            log.info("The last video's folder is open in another program (%s). Close it, then try again. "
                     "Nothing was changed.", type(exc).__name__)
            return 2
    out.mkdir(parents=True, exist_ok=True)
    work.mkdir(parents=True, exist_ok=True)
    setup_logging(log_path)
    log.info("%s %s: run day %s, stories from %s, folder %s", CONFIG.name, __version__, run_day, story_day, home)
    step = "start"
    t0 = time.time()
    try:
        step = "wording guard"
        try:
            guard = load_guard_regex(guard_file) if guard_file else None
        except (OSError, ValueError) as exc:
            raise StepFailed(step, f"the house wording list could not be read ({exc}), so nothing is voiced")

        step = "hooks"
        hand = load_script(script_file) if script_file else None
        # Five checked stories: the drafters use three, and the plain template has spares when a
        # story's headline or summary is one it may not read.
        found: list[dict] = []
        checked, rejected = hk.gather(story_day, need=5, banned_re=guard, log=log.info,
                                      used=used_before(home, run_day), report=found,
                                      wanted_urls=hand["story_urls"] if hand else None)
        sources = [{k: r.get(k) for k in ("source", "title", "url", "published", "page_title", "page_dates",
                                          "checked", "checks", "notes")} for r in checked + rejected]
        _write(out / "sources.json", json.dumps(sources, indent=2))
        said = "\n".join(f"- {r['source']}: {r['line']}" for r in found)
        _write(out / "sources.txt", f"Where the stories came from, {days_text(story_day)}\n{said}\n")
        _write(work / "hooks-full.json", json.dumps(checked, indent=2))
        if hand and rejected:
            raise StepFailed(step, "a hand-picked story failed its source check: "
                             + "; ".join(f"{r['title']} ({', '.join(k for k, v in r['checks'].items() if not v)})" for r in rejected))
        if len(checked) < 2:
            raise StepFailed(step, f"it needs two good stories from {days_text(story_day)} and found "
                             f"{['none', 'one'][len(checked)]}. What each source said:\n{said}")
        stories = checked

        step = "script"
        if hand:
            script = hand
        else:
            # The buyer's copy uses no AI account, theirs or anyone's: always the plain template.
            script = None if BUYER else _model_draft(stories, story_day, work, guard)
            if not script:
                script = draft_template(stories, story_day, guard)
        if not script:
            raise StepFailed(step, why_no_draft(stories, guard))
        stories = [next(s for s in stories if story_key(s["url"]) == story_key(u)) for u in script["story_urls"]]
        problems = gate_script(script, stories, story_day, guard)
        if problems:
            raise StepFailed(step, "the script failed its gates: " + "; ".join(problems))
        sentences, labels = script["sentences"], script["labels"]
        _write(work / "script.json", json.dumps(script, indent=2))
        _write(out / "script.txt", "\n".join(s["text"] for s in sentences) + "\n")
        log.info("script by %s: %d sentences, %d words, %d stories", script.get("drafted_by"), len(sentences),
                 total_words(sentences), len(stories))

        step = "voice"
        from .voice import KokoroVoice, SR, WindowsVoice, assemble, narrate, speech_seconds, write_wav
        try:
            voice = KokoroVoice(models / "kokoro-v1.0.onnx", models / "voices-v1.0.bin", "af_heart")
        except Exception as exc:
            log.warning("Kokoro voice did not load (%s); falling back to the installed Windows voice", exc)
            voice = WindowsVoice(work)
        clips = narrate(voice, sentences, 1.0)
        fixed = fixed_seconds(sentences)
        speech = speech_seconds(clips)
        speed = 1.0
        tries = [(speed, speech)]
        # Too long: read again a little faster, learning from each reading how much faster the voice
        # really gets, never past MAX_SPEED and at most three more readings.
        while fixed + speech > MAX_SECONDS:
            nxt = next_speed(tries, fixed)
            if nxt is None or len(tries) > 3:
                raise StepFailed(step, f"the narration runs {fixed + speech:.1f} s even at speed {speed:.3f}, "
                                       f"too long for the 60-second budget")
            log.info("narration ran %.1f s at speed %.3f; reading again at speed %.3f", fixed + speech, speed, nxt)
            speed = nxt
            clips = narrate(voice, sentences, speed)
            speech = speech_seconds(clips)
            tries.append((speed, speech))
        audio, spans = assemble(clips, sentences)
        duration = len(audio) / SR
        if duration > MAX_SECONDS + 0.4:
            raise StepFailed(step, f"the narration runs {duration:.1f} s, over the budget")
        write_wav(work / "narration.wav", audio)
        log.info("voice %s at speed %.3f: %.2f s total", voice.name, speed, duration)

        step = "captions"
        from .captions import build_cues, fill_times, heard_times, to_srt
        tokens = [s["text"].split() for s in sentences]
        transcriber = None
        try:
            from .transcribe import Transcriber
            transcriber = Transcriber(models / "whisper" / "small.en")
            _, asr_words = transcriber.words(work / "narration.wav")
            heard = heard_times(tokens, asr_words, spans)
        except Exception as exc:
            log.warning("transcriber unavailable for caption timing (%s); timing words by length", exc)
            heard = [[None] * len(t) for t in tokens]
        hits = sum(1 for row in heard for x in row if x is not None)
        log.info("caption timing: %d of %d words placed from the voice itself", hits, sum(len(t) for t in tokens))
        times = [fill_times(heard[i], tokens[i], *spans[i]) for i in range(len(sentences))]
        cues = build_cues(sentences, spans, times)
        _write(out / "captions.srt", to_srt(cues))

        step = "loudness"
        measured = _loudnorm(work / "narration.wav", work / "narration-48k.wav")
        log.info("narration measured %s LUFS before normalising to -14", measured.get("input_i"))

        step = "render"
        from .render import FPS, Fonts, Scene, cover, encode, thumbnail
        fonts = Fonts(home / "assets" / "fonts")
        segs = _segments(sentences, spans, duration, fonts, stories, labels, story_day)
        short_date = days_text(story_day, month="%b") if CONFIG.days > 1 else (
            f"{story_day.strftime('%b')} {story_day.day}, {story_day.year}")
        scene = Scene(fonts, segs, cues, duration, short_date)
        video = out / f"{SHOW_FILE}-{run_day.isoformat()}.mp4"
        t_render = time.time()
        encode(scene, work / "narration-48k.wav", video, work / "ffmpeg.log",
               progress=lambda i, n: log.info("render: frame %d of %d", i, n))
        log.info("render: %d frames in %.0f s, fonts %s", scene.frame_count(), time.time() - t_render,
                 ", ".join(sorted(fonts.used)))
        cover(fonts, days_text(story_day), labels, out / "cover.png", header_date=short_date)
        thumbnail(fonts, days_text(story_day), script.get("thumb_text") or labels[0], len(stories) - 1,
                  out / "thumbnail.png")

        step = "title and description"
        title = build_title(script, story_day)
        description = build_description(script, stories, story_day, voice.name)
        problems = gate_public_text(title, description, stories, guard)
        if problems:
            raise StepFailed(step, "; ".join(problems))
        _write(out / "title.txt", title + "\n")
        _write(out / "description.txt", description)

        step = "checks"
        from . import checks as ck
        info = ck.probe(video)
        loud = ck.loudness(video)
        transcript, wer = "", None
        if transcriber is not None:
            transcript, _ = transcriber.words(video)
            wer = ck.transcript_wer(" ".join(s["text"] for s in sentences), transcript)
            _write(out / "transcript.txt", transcript + "\n")
        frame_paths = ck.frames(video, _check_times(segs, cues, fps=FPS), out / "frames")
        problems = ck.evaluate(info, loud, wer)
        report = {
            "run_day": run_day.isoformat(), "story_day": story_day.isoformat(), "version": __version__,
            "video": shown(video, home), "video_file": video.name, "sha256": file_sha256(video),
            "probe": info, "loudness": loud,
            "transcript_word_error_rate": wer, "frames": [shown(p, home) for p in frame_paths], "voice": voice.name, "speed": speed,
            "drafted_by": script.get("drafted_by"), "words": total_words(sentences),
            "caption_words_timed_from_voice": hits, "problems": problems, "uploaded": False,
            "seconds_taken": round(time.time() - t0, 1),
        }
        _write(out / "checks.json", json.dumps(report, indent=2))
        if problems:
            raise StepFailed(step, "; ".join(problems))
        _write(out / "READY.txt",
               f"Ready to watch: {video.name} ({info['duration']:.1f} s, {info['width']}x{info['height']}), "
               f"stories from {days_text(story_day)}. Checks passed. Nothing was uploaded: you post it yourself.\n"
               + "".join(f"Look at this source: {r['source']}: {r['line']}\n" for r in found if not r["ok"]))
        if out_dir is None:
            remember(home, run_day, [st["url"] for st in stories])
        log.info("READY: %s (%.1f s, %.1f LUFS, transcript differs by %.1f%%) in %.0f s", video,
                 info["duration"], loud["integrated_lufs"], (wer or 0) * 100, time.time() - t0)
        return 0
    except Exception as exc:
        reason = exc.reason if isinstance(exc, StepFailed) else f"{type(exc).__name__}: {exc}"
        log.exception("FAILED at %s: %s", step, reason)
        write_failed(out, run_day, step, reason, log_path)
        return 2
    finally:
        for h in log.handlers:
            h.flush()
        try:
            shutil.copyfile(log_path, out / "run.log")
        except OSError:
            pass


def write_failed(out: Path, run_day: date, step: str, reason: str, log_path: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)
    _write(out / "FAILED.txt",
           f"{CONFIG.name} for {run_day.isoformat()} did not finish.\n"
           f"Step: {step}\n"
           f"What went wrong: {shown(reason)}\n"
           f"Full log: {shown(log_path)}\n"
           f"Nothing was uploaded. This program never uploads; you post the videos yourself.\n")
