"""Render-fit test: every label the script gate allows (up to script.LABEL_MAX characters) fits the story
card, the intro and cover list, and the thumbnail, inside their design limits.

It needs Pillow and the two fonts, so it runs on the studio and is skipped where they are missing:

    venv\\Scripts\\python.exe -m unittest discover -s ops\\studio\\yesterdays-news-today\\tests -v

The fonts are read from YNT_FONTS, else from %USERPROFILE%\\studio\\yesterdays-news-today\\assets\\fonts.
On 2026-12-08 the same limits were measured on STUDIO-4070TI for all 140 headlines then in the five
feeds and their Title Case forms: everything up to 85 characters fit.
"""
from __future__ import annotations

import os
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from ynt import script  # noqa: E402

try:
    from ynt import render
except ImportError:  # no Pillow here
    render = None

FONT_DIR = Path(os.environ.get("YNT_FONTS") or
                Path(os.environ.get("USERPROFILE") or Path.home()) / "studio" / "yesterdays-news-today" / "assets" / "fonts")
HAVE_FONTS = all((FONT_DIR / f).exists() for f in ("SpaceGrotesk-Variable.ttf", "IBMPlexSans-Variable.ttf"))

# Real headlines from the feeds (quotes taken out, as the template does), 73 to 85 characters.
REAL = [
    "Nuclear fusion breakthrough could help unlock the power of the Sun on Earth",
    "Archaeologists discover 40,000-year-old masterpieces named find of the year",
    "Scientists discover how to destroy nearly indestructible forever chemicals",
    "MIT physicists push a surprisingly large object to the brink of the quantum world",
    "The same physics that holds matter together could be driving the universe apart",
    "Two quantum clues could crack the mystery of high-temperature superconductivity",
    "Avoider, competitor, compromiser? Know your conflict style this holiday season",
    "Princeton scientists build a computer with living brain cells that could transform AI",
]
_WIDE = ("Wombats Museum Workers Measure Mammoth Whiskers With Mirrors While Women Wander Westward "
         "Merrily Making Waves").split()


def _wide(n: int) -> str:
    """Title Case words full of wide letters, as long as possible without passing n characters."""
    out: list[str] = []
    for w in _WIDE * 3:
        if len(" ".join(out + [w])) > n:
            break
        out.append(w)
    return " ".join(out)


def _title_case(t: str) -> str:
    return " ".join(w[:1].upper() + w[1:] for w in t.split())


LABELS = REAL + [_title_case(x) for x in REAL] + [_wide(n) for n in range(70, script.LABEL_MAX + 1, 5)]


@unittest.skipUnless(render is not None and HAVE_FONTS, "needs Pillow and the studio fonts")
class LabelFitTests(unittest.TestCase):
    def setUp(self):
        self.fonts = render.Fonts(FONT_DIR)

    def test_the_labels_reach_the_cap(self):
        self.assertTrue(all(len(x) <= script.LABEL_MAX for x in LABELS))
        self.assertGreaterEqual(max(len(x) for x in LABELS), script.LABEL_MAX - 2)

    def test_story_card(self):
        for label in LABELS:
            font, lines, size = render.story_label_layout(self.fonts, label)
            self.assertLessEqual(len(lines), render.STORY_LABEL_LINES, label)
            self.assertTrue(all(font.getlength(x) <= render.TEXT_RIGHT - render.X0 for x in lines), label)
            els, _edge = render.story_card(self.fonts, 3, 3, label, "ScienceDaily", "sciencedaily.com")
            self.assertLessEqual(max(e.y + e.image.height for e in els), render.CAP_TOP - 40, label)

    def test_intro_and_cover_list(self):
        longest = sorted(LABELS, key=len)[-9:]
        for i in range(0, len(longest), 3):
            trio = longest[i:i + 3]
            font, size = render.list_item_layout(self.fonts, trio)
            for item in trio:
                self.assertLessEqual(len(render.wrap(font, item, render.LIST_ITEM_WIDTH)), render.LIST_ITEM_LINES, item)
            date_text = "Wednesday, September 30, 2026"
            # The intro drops its big heading when the list would reach the caption panel; either way it fits.
            els = render.list_card(self.fonts, date_text, ["Yesterday's", "News Today"], trio, None)
            if max(e.y + e.image.height for e in els) > render.CAP_TOP - 30:
                els = render.list_card(self.fonts, date_text, None, trio, None)
            self.assertLessEqual(max(e.y + e.image.height for e in els), render.CAP_TOP - 30, trio)
            cover = render.list_card(self.fonts, date_text, ["Yesterday's", "News Today"], trio, None)
            self.assertLessEqual(max(e.y + e.image.height for e in cover), render.H - 200, trio)

    def test_thumbnail(self):
        for label in LABELS:
            font, lines, size = render.thumb_layout(self.fonts, label)
            self.assertLessEqual(len(lines), render.THUMB_LINES, label)
            self.assertTrue(all(font.getlength(x) <= render.THUMB_TEXT_WIDTH for x in lines), label)
            bottom = render.THUMB_TOP + len(lines) * int(size * 1.06)
            # the "and two more stories" line sits 26 px under the headline and is never pushed onto it
            self.assertLessEqual(bottom + 26, 720 - 80, label)

    def test_stills_render_with_the_longest_labels(self):
        longest = sorted(LABELS, key=len)[-3:]
        with tempfile.TemporaryDirectory() as tmp:
            render.cover(self.fonts, "Wednesday, September 30, 2026", longest, Path(tmp) / "cover.png",
                         header_date="Sep 30, 2026")
            render.thumbnail(self.fonts, "Wednesday, September 30, 2026", longest[-1], 2, Path(tmp) / "thumb.png")
            from PIL import Image
            with Image.open(Path(tmp) / "cover.png") as im:
                self.assertEqual(im.size, (render.W, render.H))
            with Image.open(Path(tmp) / "thumb.png") as im:
                self.assertEqual(im.size, (1280, 720))
            out = (os.environ.get("YNT_RENDER_SAMPLES") or "").strip()
            if out:   # keep the stills for a person to look at
                import shutil
                Path(out).mkdir(parents=True, exist_ok=True)
                for name in ("cover.png", "thumb.png"):
                    shutil.copyfile(Path(tmp) / name, Path(out) / name)


if __name__ == "__main__":
    unittest.main()
