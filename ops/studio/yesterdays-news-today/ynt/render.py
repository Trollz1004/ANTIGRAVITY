"""Frames in the house look, drawn with Pillow and piped into ffmpeg, plus the thumbnail and cover.

Ink ground with a carbon weave that drifts and one soft light that travels across it. Porcelain
type, Signal yellow as the single accent (story tag, progress bar, edge light). Card lines rise
into place (expo-out, 0.8 s, 0.06 s apart) and leave upward faster (0.25 s). Caption words go
from dim to full as they are spoken. Nothing flashes and nothing pulses.

Everything on screen is drawn here: no stock images, no outlet logos, no faces.
"""
from __future__ import annotations

import math
import os
import subprocess
from dataclasses import dataclass, field
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from .show import SHOW as CONFIG
from .tools import BELOW_NORMAL, NO_WINDOW, find_tool

W, H, FPS = 1080, 1920, 30
INK = (10, 11, 13)
PORCELAIN = (244, 241, 234)
FOG = (201, 203, 206)
SLATE = (157, 163, 170)
HULL = (58, 63, 69)
YELLOW = (255, 210, 30)
DIM_WORD = (166, 166, 164)       # caption words still to be spoken; over 7:1 on the panel
X0, X1 = 72, 1008                # header and progress bar run edge to edge inside these
TEXT_RIGHT = 960                 # card text stays clear of the Shorts button column
CAP_W, CAP_TOP, CAP_H = 840, 1128, 252

# How each place lays out a story label: most lines, then (largest, smallest) type size. A label only
# gets smaller type when it would not fit otherwise. tests/test_render.py shows every label up to
# script.LABEL_MAX characters fits these; the smallest list and thumbnail sizes were 38 and 68 before
# 2026-12-08, when real headlines of 76 to 85 characters needed one more step down.
STORY_LABEL_LINES, STORY_LABEL_SIZES = 4, (96, 64)
LIST_ITEM_LINES, LIST_ITEM_SIZES = 2, (46, 36)
LIST_ITEM_WIDTH = TEXT_RIGHT - X0 - 70
THUMB_LINES, THUMB_SIZES = 3, (112, 62)
THUMB_TEXT_WIDTH, THUMB_TOP = 1280 - 96 - 110, 222


def clamp01(x: float) -> float:
    return 0.0 if x <= 0 else 1.0 if x >= 1 else x


def ease_out_expo(x: float) -> float:
    x = clamp01(x)
    return 1.0 if x >= 1 else 1 - 2 ** (-10 * x)


def ease_in_quad(x: float) -> float:
    x = clamp01(x)
    return x * x


def mix(a: tuple, b: tuple, k: float) -> tuple:
    return tuple(int(round(p + (q - p) * k)) for p, q in zip(a, b))


class Fonts:
    """Space Grotesk for display, IBM Plex Sans for text (both SIL OFL), Segoe UI if they are missing."""

    FALLBACK = {700: "segoeuib.ttf", 600: "seguisb.ttf", 500: "seguisb.ttf", 400: "segoeui.ttf"}

    def __init__(self, font_dir: Path):
        d = Path(font_dir)
        self.files = {"display": d / "SpaceGrotesk-Variable.ttf", "text": d / "IBMPlexSans-Variable.ttf"}
        self.cache: dict = {}
        self.used: set[str] = set()

    def get(self, family: str, weight: int, size: int) -> ImageFont.FreeTypeFont:
        key = (family, weight, size)
        if key in self.cache:
            return self.cache[key]
        font = None
        path = self.files[family]
        if path.exists():
            try:
                font = ImageFont.truetype(str(path), size)
                vals = []
                for ax in font.get_variation_axes():
                    name = ax.get("name")
                    name = name.decode() if isinstance(name, bytes) else str(name)
                    if name.lower().startswith("weight"):
                        vals.append(max(ax["minimum"], min(ax["maximum"], weight)))
                    else:
                        vals.append(ax["default"])
                font.set_variation_by_axes(vals)
                self.used.add(path.name)
            except Exception:
                font = None
        if font is None:
            fb = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts" / self.FALLBACK.get(weight, "segoeui.ttf")
            font = ImageFont.truetype(str(fb), size)
            self.used.add(fb.name)
        self.cache[key] = font
        return font


def tracked_len(font, text: str, tracking: float) -> float:
    return sum(font.getlength(ch) for ch in text) + tracking * max(0, len(text) - 1) if tracking else font.getlength(text)


def wrap(font, text: str, max_w: float) -> list[str]:
    lines, cur = [], ""
    for w in text.split():
        t = f"{cur} {w}".strip()
        if not cur or font.getlength(t) <= max_w:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def fit(fonts: Fonts, family: str, weight: int, text: str, max_w: float, max_lines: int,
        size: int, min_size: int) -> tuple[ImageFont.FreeTypeFont, list[str], int]:
    while True:
        f = fonts.get(family, weight, size)
        lines = wrap(f, text, max_w)
        if (len(lines) <= max_lines and all(f.getlength(x) <= max_w for x in lines)) or size <= min_size:
            if any(f.getlength(x) > max_w for x in lines):
                raise ValueError(f"text does not fit the frame even at {size}px: {text}")
            return f, lines, size
        size -= 2


def story_label_layout(fonts: Fonts, label: str):
    """Font, lines and size of a label on its story card."""
    return fit(fonts, "display", 700, label, TEXT_RIGHT - X0, STORY_LABEL_LINES, *STORY_LABEL_SIZES)


def list_item_layout(fonts: Fonts, items: list[str]):
    """One font and size for every item of the intro and cover list, so each item keeps to its lines."""
    size, min_size = LIST_ITEM_SIZES
    while True:
        font = fonts.get("text", 600, size)
        if size <= min_size or all(len(wrap(font, it, LIST_ITEM_WIDTH)) <= LIST_ITEM_LINES for it in items):
            return font, size
        size -= 2


def thumb_layout(fonts: Fonts, headline: str):
    """Font, lines and size of the headline on the thumbnail."""
    return fit(fonts, "display", 700, headline, THUMB_TEXT_WIDTH, THUMB_LINES, *THUMB_SIZES)


def text_image(font, text: str, fill: tuple, tracking: float = 0.0) -> Image.Image:
    asc, desc = font.getmetrics()
    w = int(math.ceil(tracked_len(font, text, tracking))) + 6
    im = Image.new("RGBA", (max(1, w), asc + desc + 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if tracking:
        x = 0.0
        for ch in text:
            d.text((x, 0), ch, font=font, fill=fill)
            x += font.getlength(ch) + tracking
    else:
        d.text((0, 0), text, font=font, fill=fill)
    return im


def paste(dst: Image.Image, src: Image.Image, x: float, y: float, crop: tuple | None = None) -> None:
    """Alpha-composite src onto dst at (x, y), clipping at the frame edges (and to crop, in src pixels)."""
    x, y = int(round(x)), int(round(y))
    cx0, cy0, cx1, cy1 = crop if crop else (0, 0, src.width, src.height)
    sx0, sy0 = cx0 + max(0, -x - cx0), cy0 + max(0, -y - cy0)
    dx0, dy0 = x + sx0, y + sy0
    w = min(cx1, src.width) - sx0
    h = min(cy1, src.height) - sy0
    w = min(w, dst.width - dx0)
    h = min(h, dst.height - dy0)
    if w <= 0 or h <= 0:
        return
    dst.alpha_composite(src, dest=(dx0, dy0), source=(sx0, sy0, sx0 + w, sy0 + h))


def faded(im: Image.Image, k: float) -> Image.Image:
    if k >= 0.999:
        return im
    out = im.copy()
    out.putalpha(im.getchannel("A").point(lambda v: int(v * k)))
    return out


# ---------- the ground ----------

def carbon(width: int, height: int, cell: int = 26) -> Image.Image:
    """A dark woven carbon-fibre texture, built from one repeating 2x2 cell."""
    tile = Image.new("L", (cell * 2, cell * 2))
    px = tile.load()
    for y in range(cell * 2):
        for x in range(cell * 2):
            u, v = (x % cell) / (cell - 1), (y % cell) / (cell - 1)
            across = ((x // cell) + (y // cell)) % 2 == 0
            s = math.cos(((v if across else u) - 0.5) * math.pi)
            px[x, y] = int(11 + 11 * s * s)
    big = Image.new("L", (width, height))
    for yy in range(0, height, cell * 2):
        for xx in range(0, width, cell * 2):
            big.paste(tile, (xx, yy))
    r = big.point(lambda v: v - 1)
    b = big.point(lambda v: v + 2)
    return Image.merge("RGBA", (r, big, b, Image.new("L", (width, height), 255)))


def light_sprite(size: int, peak: int, tint=(255, 247, 232)) -> Image.Image:
    g = Image.radial_gradient("L").resize((size, size), Image.Resampling.BICUBIC)
    alpha = g.point(lambda v: int(peak * max(0.0, 1.0 - v / 175.0) ** 2.2))
    sprite = Image.new("RGBA", (size, size), tint + (0,))
    sprite.putalpha(alpha)
    return sprite


def vignette(width: int, height: int, strength: int = 120) -> Image.Image:
    g = Image.radial_gradient("L").resize((width, height), Image.Resampling.BICUBIC)
    alpha = g.point(lambda v: int(strength * clamp01((v - 120) / 135.0) ** 1.6))
    im = Image.new("RGBA", (width, height), INK + (0,))
    im.putalpha(alpha)
    return im


class Ground:
    CELL = 26

    def __init__(self, width: int = W, height: int = H):
        self.w, self.h = width, height
        period = self.CELL * 2
        self.period = period
        self.tex = carbon(width + period, height + period, self.CELL)
        self.light = light_sprite(int(max(width, height) * 0.9), 46)
        self.light2 = light_sprite(int(max(width, height) * 0.6), 22, tint=(255, 228, 150))
        self.vig = vignette(width, height)

    def frame(self, t: float) -> Image.Image:
        ox = int(t * 7.0) % self.period
        oy = int(t * 11.0) % self.period
        im = self.tex.crop((ox, oy, ox + self.w, oy + self.h))
        L = self.light.width
        lx = self.w * (0.50 + 0.34 * math.sin(2 * math.pi * t / 23.0))
        ly = self.h * (0.40 + 0.22 * math.sin(2 * math.pi * t / 31.0 + 1.1))
        paste(im, self.light, lx - L / 2, ly - L / 2)
        L2 = self.light2.width
        lx2 = self.w * (0.62 + 0.25 * math.sin(2 * math.pi * t / 37.0 + 2.0))
        ly2 = self.h * (0.78 + 0.10 * math.sin(2 * math.pi * t / 29.0))
        paste(im, self.light2, lx2 - L2 / 2, ly2 - L2 / 2)
        im.alpha_composite(self.vig)
        return im


# ---------- cards ----------

@dataclass
class Element:
    image: Image.Image
    x: float
    y: float
    order: int
    mode: str = "rise"          # rise: masked rise from below; fade: opacity only


@dataclass
class Segment:
    kind: str                   # intro, story, outro
    start: float
    end: float
    elements: list = field(default_factory=list)
    edge: tuple | None = None   # (x, top, bottom) of the yellow edge light


def _tag(fonts: Fonts, text: str, x: float, y: float, order: int) -> Element:
    return Element(text_image(fonts.get("display", 700, 34), text.upper(), YELLOW, tracking=3.0), x, y, order, "fade")


def story_card(fonts: Fonts, k: int, n: int, label: str, source: str, host: str) -> tuple[list[Element], tuple]:
    els = [_tag(fonts, f"Story {k} of {n}", X0, 352, 0)]
    font, lines, size = story_label_layout(fonts, label)
    lh = int(size * 1.08)
    y = 420
    for i, line in enumerate(lines):
        els.append(Element(text_image(font, line, PORCELAIN), X0, y + i * lh, i + 1))
    bottom = y + len(lines) * lh
    src_font = fonts.get("text", 600, 34)
    els.append(Element(text_image(src_font, f"Source: {source}", FOG), X0, bottom + 34, len(lines) + 1, "fade"))
    els.append(Element(text_image(fonts.get("text", 500, 28), host, SLATE), X0, bottom + 84, len(lines) + 2, "fade"))
    return els, (X0 - 30, 352, bottom + 10)


def list_card(fonts: Fonts, tag: str, heading: list[str] | None, items: list[str], foot: str | None) -> list[Element]:
    els = [_tag(fonts, tag, X0, 352, 0)]
    order, y = 1, 418
    if heading:
        hf = fonts.get("display", 700, 118)
        for line in heading:
            els.append(Element(text_image(hf, line, PORCELAIN), X0, y, order))
            order += 1
            y += int(118 * 1.02)
        y += 46
    num_font = fonts.get("display", 700, 46)
    item_font, size = list_item_layout(fonts, items)
    for i, item in enumerate(items, 1):
        els.append(Element(text_image(num_font, str(i), YELLOW), X0, y, order))
        lines = wrap(item_font, item, LIST_ITEM_WIDTH)
        for j, line in enumerate(lines):
            els.append(Element(text_image(item_font, line, FOG), X0 + 70, y + j * int(size * 1.25), order))
            order += 1
        y += len(lines) * int(size * 1.25) + 30
    if foot:
        els.append(Element(text_image(fonts.get("text", 500, 34), foot, SLATE), X0, y + 18, order, "fade"))
    return els


def draw_card(frame: Image.Image, seg: Segment, t: float) -> None:
    local, remain = t - seg.start, seg.end - t
    for el in seg.elements:
        delay = 0.05 + 0.06 * el.order
        enter = clamp01((local - delay) / 0.8)
        leave_start = 0.40 - 0.02 * min(el.order, 6)
        leave = clamp01((leave_start - remain) / 0.25) if remain < leave_start else 0.0
        if el.mode == "fade":
            k = clamp01((local - delay) / 0.3) * (1.0 - clamp01((0.30 - remain) / 0.2))
            if k > 0:
                paste(frame, faded(el.image, k), el.x, el.y)
            continue
        h = el.image.height
        if enter <= 0 or leave >= 1:
            continue
        if leave > 0:
            top = int(round(ease_in_quad(leave) * 1.5 * h))
            if top < h:
                # the line slides up out of its own mask: rows above `top` are already gone
                paste(frame, el.image, el.x, el.y - top, crop=(0, top, el.image.width, h))
        else:
            dy = (1.0 - ease_out_expo(enter)) * 1.5 * h
            vis = int(round(h - dy))
            if vis > 0:
                paste(frame, el.image, el.x, el.y + dy, crop=(0, 0, el.image.width, vis))
    if seg.edge:
        x, top, bottom = seg.edge
        grow = ease_out_expo((local - 0.05) / 0.8) * (1.0 - ease_in_quad(clamp01((0.30 - remain) / 0.25)))
        if grow > 0.01:
            d = ImageDraw.Draw(frame)
            d.rectangle((x, top, x + 5, top + (bottom - top) * grow), fill=YELLOW + (255,))


# ---------- header, progress bar, captions ----------

def header_layer(fonts: Fonts, date_text: str) -> Image.Image:
    """Show name on the left, date on the right. The date shrinks to fit, and is left out rather
    than ever overlapping the show name."""
    im = Image.new("RGBA", (W, 190), (0, 0, 0, 0))
    name = text_image(fonts.get("display", 700, 34), CONFIG.name.upper(), PORCELAIN, tracking=3.0)
    paste(im, name, X0, 112)
    for size in (30, 26, 22):
        right = text_image(fonts.get("text", 600, size), date_text.upper(), SLATE, tracking=1.5)
        if X0 + name.width + 32 <= X1 - right.width:
            paste(im, right, X1 - right.width, 115 + (30 - size) // 2)
            break
    return im


def draw_progress(frame: Image.Image, segments: list[Segment], t: float, y: int = 196) -> None:
    d = ImageDraw.Draw(frame)
    n, gap = len(segments), 12
    seg_w = (X1 - X0 - gap * (n - 1)) / n
    for i, s in enumerate(segments):
        x = X0 + i * (seg_w + gap)
        d.rounded_rectangle((x, y, x + seg_w, y + 6), radius=3, fill=HULL + (255,))
        k = clamp01((t - s.start) / max(0.01, s.end - s.start))
        if k > 0:
            d.rounded_rectangle((x, y, x + max(6, seg_w * k), y + 6), radius=3, fill=YELLOW + (255,))


class Captions:
    def __init__(self, fonts: Fonts, cues: list[dict]):
        self.fonts = fonts
        self.cues = cues
        self.panel = Image.new("RGBA", (CAP_W, CAP_H), (0, 0, 0, 0))
        ImageDraw.Draw(self.panel).rounded_rectangle((0, 0, CAP_W - 1, CAP_H - 1), radius=14,
                                                   fill=INK + (196,), outline=HULL + (255,), width=2)
        self.layout = [self._layout(c) for c in cues]

    def _layout(self, cue: dict):
        text = " ".join(cue["words"])
        try:
            font, lines, size = fit(self.fonts, "display", 600, text, CAP_W - 80, 2, 74, 56)
        except ValueError:  # one very long word: smaller type rather than a failed day
            font, lines, size = fit(self.fonts, "display", 600, text, CAP_W - 80, 2, 54, 36)
        lh = int(size * 1.2)
        asc, desc = font.getmetrics()
        y0 = (CAP_H - lh * len(lines)) / 2 + (lh - asc - desc) / 2
        placed, wi = [], 0
        space = font.getlength(" ")
        for li, line in enumerate(lines):
            ws = line.split(" ")
            x = (CAP_W - font.getlength(line)) / 2
            for w in ws:
                placed.append((wi, w, x, y0 + li * lh))
                x += font.getlength(w) + space
                wi += 1
        return font, placed

    def draw(self, frame: Image.Image, t: float) -> None:
        idx = next((i for i, c in enumerate(self.cues) if c["start"] <= t < c["end"]), None)
        if idx is None:
            return
        cue = self.cues[idx]
        font, placed = self.layout[idx]
        layer = self.panel.copy()
        d = ImageDraw.Draw(layer)
        k_in = clamp01((t - cue["start"]) / 0.10)
        for wi, w, x, y in placed:
            lit = clamp01((t - cue["word_starts"][wi]) / 0.15)
            color = mix(DIM_WORD, PORCELAIN, lit)
            d.text((x, y), w, font=font, fill=color + (int(255 * k_in),))
        paste(frame, layer, (W - CAP_W) / 2, CAP_TOP)


# ---------- the whole video ----------

class Scene:
    def __init__(self, fonts: Fonts, segments: list[Segment], cues: list[dict], duration: float, date_text: str):
        self.fonts = fonts
        self.segments = segments
        self.duration = duration
        self.ground = Ground()
        self.header = header_layer(fonts, date_text)
        self.captions = Captions(fonts, cues)

    def frame(self, t: float, captions: bool = True) -> Image.Image:
        im = self.ground.frame(t)
        im.alpha_composite(self.header, dest=(0, 0))
        draw_progress(im, self.segments, t)
        for seg in self.segments:
            if seg.start - 0.01 <= t < seg.end + 0.01:
                draw_card(im, seg, t)
        if captions:
            self.captions.draw(im, t)
        return im

    def frame_count(self) -> int:
        return int(math.ceil(self.duration * FPS))


def encode(scene: Scene, audio_wav: Path, out_mp4: Path, log_path: Path, threads: int = 6, progress=None) -> None:
    cmd = [find_tool("ffmpeg"), "-hide_banner", "-loglevel", "error", "-y",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", str(audio_wav), "-map", "0:v:0", "-map", "1:a:0",
           "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
           "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-profile:v", "high", "-level:v", "4.2",
           "-threads", str(threads), "-colorspace", "bt709", "-color_primaries", "bt709",
           "-color_trc", "bt709", "-color_range", "tv",
           "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
           "-movflags", "+faststart", "-shortest", str(out_mp4)]
    n = scene.frame_count()
    with open(log_path, "ab") as errlog:
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=errlog,
                                creationflags=NO_WINDOW | BELOW_NORMAL)
        try:
            for i in range(n):
                proc.stdin.write(scene.frame(i / FPS).convert("RGB").tobytes())
                if progress and i % (FPS * 10) == 0:
                    progress(i, n)
            proc.stdin.close()
        except BrokenPipeError:
            pass
        rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"ffmpeg encode failed with exit {rc}; see {log_path}")


# ---------- stills ----------

def cover(fonts: Fonts, date_text: str, labels: list[str], out: Path, header_date: str | None = None) -> None:
    im = Ground().frame(4.0)
    im.alpha_composite(header_layer(fonts, header_date or date_text), dest=(0, 0))
    seg = Segment("intro", 0.0, 1000.0, list_card(fonts, date_text, CONFIG.heading, labels, None))
    draw_card(im, seg, 10.0)
    im.convert("RGB").save(out, "PNG")


def thumbnail(fonts: Fonts, date_text: str, headline: str, more: int, out: Path) -> None:
    tw, th = 1280, 720
    g = Ground(tw, th)
    im = g.frame(6.0)
    paste(im, text_image(fonts.get("display", 700, 34), CONFIG.name.upper(), YELLOW, tracking=3.0), 96, 92)
    paste(im, text_image(fonts.get("text", 600, 32), date_text, FOG), 96, 140)
    font, lines, size = thumb_layout(fonts, headline)
    lh = int(size * 1.06)
    y = THUMB_TOP
    for i, line in enumerate(lines):
        paste(im, text_image(font, line, PORCELAIN), 96, y + i * lh)
    bottom = y + len(lines) * lh
    ImageDraw.Draw(im).rectangle((62, 92, 67, bottom), fill=YELLOW + (255,))
    if more:
        word = {1: "one", 2: "two", 3: "three"}.get(more, str(more))
        paste(im, text_image(fonts.get("text", 600, 36), f"and {word} more {'story' if more == 1 else 'stories'}", FOG),
              96, min(th - 80, bottom + 26))
    im.convert("RGB").save(out, "PNG")
