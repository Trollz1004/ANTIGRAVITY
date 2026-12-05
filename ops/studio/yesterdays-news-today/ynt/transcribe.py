"""Local transcriber (faster-whisper small.en on the CPU): word times for the captions and the
transcript check on the finished video. The audio is decoded by ffmpeg and handed over as samples."""
from __future__ import annotations

from pathlib import Path

import numpy as np

from .tools import find_tool, run


def load_16k(path: Path) -> np.ndarray:
    cmd = [find_tool("ffmpeg"), "-v", "error", "-i", str(path), "-map", "0:a:0", "-ac", "1", "-ar", "16000",
           "-f", "s16le", "-"]
    raw = run(cmd, check=True).stdout
    return np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0


class Transcriber:
    def __init__(self, model_dir: Path, threads: int = 4):
        from faster_whisper import WhisperModel
        self._m = WhisperModel(str(model_dir), device="cpu", compute_type="int8", cpu_threads=threads)
        self.name = f"faster-whisper {Path(model_dir).name} (local, CPU)"

    def words(self, path: Path) -> tuple[str, list[tuple[str, float, float]]]:
        audio = load_16k(path)
        segs, _info = self._m.transcribe(audio, language="en", beam_size=5, word_timestamps=True,
                                         condition_on_previous_text=False, vad_filter=False)
        segs = list(segs)
        text = " ".join(s.text.strip() for s in segs).strip()
        words = [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in (s.words or [])]
        return text, words
