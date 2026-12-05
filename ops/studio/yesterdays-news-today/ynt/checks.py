"""Checks on the finished file: what ffprobe says, how loud it is, frames to look at, and what the
local transcriber hears compared with the script."""
from __future__ import annotations

import json
import re
from pathlib import Path

from .text import word_error_rate
from .tools import find_tool, run

MAX_DURATION = 59.5          # the brief says under 60 seconds; this keeps half a second of margin
LOUDNESS_RANGE = (-17.0, -11.0)
MAX_TRUE_PEAK = -1.0
MAX_WER = 0.12


def probe(video: Path) -> dict:
    out = run([find_tool("ffprobe"), "-v", "error", "-show_entries",
               "format=duration,size:stream=index,codec_type,codec_name,width,height,pix_fmt,r_frame_rate,"
               "sample_rate,channels,profile",
               "-of", "json", str(video)], check=True).stdout
    data = json.loads(out)
    streams = data.get("streams", [])
    v = next((s for s in streams if s.get("codec_type") == "video"), {})
    a = next((s for s in streams if s.get("codec_type") == "audio"), {})
    return {
        "duration": float(data.get("format", {}).get("duration", 0.0)),
        "size_bytes": int(data.get("format", {}).get("size", 0)),
        "video_codec": v.get("codec_name"), "width": v.get("width"), "height": v.get("height"),
        "pix_fmt": v.get("pix_fmt"), "frame_rate": v.get("r_frame_rate"), "profile": v.get("profile"),
        "audio_codec": a.get("codec_name"), "sample_rate": a.get("sample_rate"), "channels": a.get("channels"),
    }


def loudness(video: Path) -> dict:
    err = run([find_tool("ffmpeg"), "-hide_banner", "-nostats", "-i", str(video), "-map", "0:a:0",
               "-af", "ebur128=peak=true,volumedetect", "-f", "null", "-"], check=True).stderr.decode("utf-8", "replace")
    summary = err[err.rfind("Summary:"):] if "Summary:" in err else err

    def grab(pattern, text):
        m = re.search(pattern, text)
        return float(m.group(1)) if m else None

    return {
        "integrated_lufs": grab(r"I:\s+(-?[\d.]+) LUFS", summary),
        "loudness_range_lu": grab(r"LRA:\s+(-?[\d.]+) LU", summary),
        "true_peak_dbtp": grab(r"Peak:\s+(-?[\d.]+) dBFS", summary),
        "mean_volume_db": grab(r"mean_volume:\s+(-?[\d.]+) dB", err),
        "max_volume_db": grab(r"max_volume:\s+(-?[\d.]+) dB", err),
    }


def frames(video: Path, times: list[float], outdir: Path) -> list[str]:
    outdir.mkdir(parents=True, exist_ok=True)
    paths = []
    for i, t in enumerate(times, 1):
        p = outdir / f"frame-{i:02d}-{t:05.1f}s.png"
        run([find_tool("ffmpeg"), "-hide_banner", "-loglevel", "error", "-y", "-ss", f"{t:.3f}", "-i", str(video),
             "-frames:v", "1", str(p)], check=True)
        paths.append(str(p))
    return paths


def evaluate(info: dict, loud: dict, wer: float | None) -> list[str]:
    """Every reason the file is not ready for Josh. Empty means it passed."""
    problems = []
    if not info["duration"] or info["duration"] >= MAX_DURATION:
        problems.append(f"duration {info['duration']:.2f} s is not under {MAX_DURATION} s")
    if (info["width"], info["height"]) != (1080, 1920):
        problems.append(f"frame is {info['width']}x{info['height']}, not 1080x1920")
    if info["video_codec"] != "h264":
        problems.append(f"video codec is {info['video_codec']}, not h264")
    if info["audio_codec"] != "aac":
        problems.append(f"audio is {info['audio_codec']}, not aac")
    i = loud.get("integrated_lufs")
    if i is None or not LOUDNESS_RANGE[0] <= i <= LOUDNESS_RANGE[1]:
        problems.append(f"loudness {i} LUFS is outside {LOUDNESS_RANGE}")
    tp = loud.get("true_peak_dbtp")
    if tp is None or tp > MAX_TRUE_PEAK:
        problems.append(f"true peak {tp} dBTP is above {MAX_TRUE_PEAK}")
    if wer is None:
        problems.append("no transcript was made of the finished audio")
    elif wer > MAX_WER:
        problems.append(f"the transcript differs from the script by {wer:.0%} of words")
    return problems


def transcript_wer(script_text: str, transcript: str) -> float:
    return word_error_rate(script_text, transcript)
