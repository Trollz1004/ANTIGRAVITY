"""Narration: a local Kokoro-82M voice reads one sentence at a time; the sentences are laid on one
timeline with fixed pauses, so each sentence's start and end are known exactly.

Kokoro runs on this machine through ONNX Runtime (kokoro-onnx). No account, no key, no network.
The installed Windows voice is kept only as a last resort and is named in the run log when used.
"""
from __future__ import annotations

import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

from .script import LEAD_IN, TAIL, gap_after
from .text import spoken_form
from .tools import NO_WINDOW

SR = 24000


def read_wav(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as w:
        sr, ch, width = w.getframerate(), w.getnchannels(), w.getsampwidth()
        raw = w.readframes(w.getnframes())
    if width != 2:
        raise ValueError(f"{path}: expected 16-bit audio")
    a = np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0
    if ch > 1:
        a = a.reshape(-1, ch).mean(axis=1)
    return resample(a, sr, SR)


def write_wav(path: Path, audio: np.ndarray, sr: int = SR) -> None:
    pcm = (np.clip(audio, -1.0, 1.0) * 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def resample(a: np.ndarray, sr_in: int, sr_out: int) -> np.ndarray:
    if sr_in == sr_out or len(a) == 0:
        return a.astype(np.float32)
    n_out = int(round(len(a) * sr_out / sr_in))
    x_old = np.linspace(0.0, 1.0, num=len(a), endpoint=False)
    x_new = np.linspace(0.0, 1.0, num=n_out, endpoint=False)
    return np.interp(x_new, x_old, a).astype(np.float32)


def trim(a: np.ndarray, threshold: float = 0.008, pad: float = 0.05) -> np.ndarray:
    """Cut the quiet before the first and after the last sound, keeping a short pad."""
    idx = np.flatnonzero(np.abs(a) > threshold)
    if idx.size == 0:
        return a
    p = int(pad * SR)
    return a[max(0, idx[0] - p): min(len(a), idx[-1] + p)]


def fade(a: np.ndarray, ms: float = 6.0) -> np.ndarray:
    n = min(len(a) // 2, int(SR * ms / 1000))
    if n > 0:
        ramp = np.linspace(0.0, 1.0, n, dtype=np.float32)
        a = a.copy()
        a[:n] *= ramp
        a[-n:] *= ramp[::-1]
    return a


class KokoroVoice:
    def __init__(self, model_path: Path, voices_path: Path, voice: str = "af_heart"):
        from kokoro_onnx import Kokoro
        self._k = Kokoro(str(model_path), str(voices_path))
        self.voice = voice
        self.name = f"Kokoro-82M ({voice}), local"

    def say(self, text: str, speed: float = 1.0) -> np.ndarray:
        samples, sr = self._k.create(text, voice=self.voice, speed=speed, lang="en-us")
        return resample(np.asarray(samples, dtype=np.float32).reshape(-1), sr, SR)


_SAPI = r"""
param([string]$In, [string]$Out, [int]$Rate)
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$v = $s.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Gender -eq 'Female' -and $_.VoiceInfo.Culture.Name -like 'en-*' } | Select-Object -First 1
if ($v) { $s.SelectVoice($v.VoiceInfo.Name) }
$s.Rate = $Rate
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(24000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$s.SetOutputToWaveFile($Out, $fmt)
$s.Speak([IO.File]::ReadAllText($In))
$s.Dispose()
"""


class WindowsVoice:
    """Last resort only: the installed Windows female voice through System.Speech."""

    name = "installed Windows voice (last resort)"

    def __init__(self, workdir: Path):
        self.dir = Path(workdir)
        self.ps1 = self.dir / "sapi_say.ps1"
        self.ps1.write_text(_SAPI, encoding="utf-8")

    def say(self, text: str, speed: float = 1.0) -> np.ndarray:
        with tempfile.TemporaryDirectory(dir=self.dir) as tmp:
            src, out = Path(tmp) / "in.txt", Path(tmp) / "out.wav"
            src.write_text(text, encoding="utf-8")
            rate = max(-2, min(3, int(round((speed - 1.0) * 10))))
            subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass",
                            "-File", str(self.ps1), "-In", str(src), "-Out", str(out), "-Rate", str(rate)],
                           check=True, capture_output=True, timeout=120, creationflags=NO_WINDOW)
            return read_wav(out)


def narrate(voice, sentences: list[dict], speed: float) -> list[np.ndarray]:
    return [fade(trim(voice.say(spoken_form(s["text"]), speed=speed))) for s in sentences]


def assemble(clips: list[np.ndarray], sentences: list[dict]) -> tuple[np.ndarray, list[tuple[float, float]]]:
    """One narration track: lead-in, sentences with their pauses, tail. Returns the spans in seconds."""
    parts = [np.zeros(int(LEAD_IN * SR), dtype=np.float32)]
    spans = []
    pos = len(parts[0])
    for i, clip in enumerate(clips):
        spans.append((pos / SR, (pos + len(clip)) / SR))
        parts.append(clip)
        pos += len(clip)
        gap = np.zeros(int(gap_after(sentences, i) * SR), dtype=np.float32)
        parts.append(gap)
        pos += len(gap)
    parts.append(np.zeros(int(TAIL * SR), dtype=np.float32))
    return np.concatenate(parts), spans


def speech_seconds(clips: list[np.ndarray]) -> float:
    return sum(len(c) for c in clips) / SR

