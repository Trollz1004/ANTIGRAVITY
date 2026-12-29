"""The show's own name, hashtags and feeds (ynt/show.py)."""
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace

HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE))
from ynt import show  # noqa: E402

GOOD = {"name": "Lake County Minute", "feeds": [{"name": "My Blog", "url": "https://example.com/feed/", "permission": True}]}


class ShowTests(unittest.TestCase):
    def test_default_is_unchanged(self):
        s = show.load(None)
        self.assertEqual((s.name, s.heading, s.slug, s.feeds),
                         ("Yesterday's News Today", ["Yesterday's", "News Today"], "yesterdays-news-today", None))
        self.assertEqual(s.hashtags, "#YesterdaysNewsToday #GoodNews #DailyNews")

    def test_own_show(self):
        s = show.parse(GOOD)
        self.assertEqual((s.heading, s.slug, s.hashtags), (["Lake County", "Minute"], "lake-county-minute", "#LakeCountyMinute"))

    def test_bad_settings_are_refused(self):
        feed = GOOD["feeds"][0]
        for bad in ({}, [], {**GOOD, "name": ""}, {**GOOD, "name": "Wow!"}, {**GOOD, "feeds": []},
                    {**GOOD, "name": "An Extraordinarily Long Programme Name Here"},
                    {**GOOD, "hashtags": ["#x y"]},
                    {**GOOD, "feeds": [{**feed, "url": "http://example.com/feed"}]},
                    {**GOOD, "feeds": [{**feed, "permission": "yes"}]},
                    {**GOOD, "feeds": [{"name": "A", "url": "https://example.com/feed/"}]}):
            with self.assertRaises(ValueError, msg=str(bad)):
                show.parse(bad)

    def test_own_show_reaches_every_part(self):
        """In a fresh process: the owner's feeds replace the built-in ones, and no old name is left."""
        with tempfile.TemporaryDirectory() as home:
            Path(home, "show.json").write_text(json.dumps(GOOD), encoding="utf-8")
            code = ("from datetime import date\nfrom ynt import ai_draft, hooks, script\n"
                    "print([f.name for f in hooks.FEEDS], sorted(hooks.CLEARED_SOURCES))\n"
                    "print(script.intro_line(2, date(2026, 12, 28)))\n"
                    "st = [{'title': 'A', 'source': 'My Blog', 'url': 'https://example.com/a'}] * 2\n"
                    "print(script.build_description({}, st, date(2026, 12, 28)))\n"
                    "print(ai_draft.CLAUDE_INSTRUCTIONS.format(show=script.SHOW, intro='', outro=''))\n")
            r = subprocess.run([sys.executable, "-c", code], cwd=HERE, capture_output=True, text=True,
                               env={**os.environ, "YNT_HOME": home})
            self.assertEqual(r.returncode, 0, r.stderr)
            self.assertIn("['My Blog'] ['My Blog']", r.stdout)
            self.assertIn("This is Lake County Minute.", r.stdout)
            self.assertNotIn("Yesterday", r.stdout)

    def test_bad_file_ends_in_a_plain_note(self):
        with tempfile.TemporaryDirectory() as home:
            Path(home, "show.json").write_text("{oops", encoding="utf-8")
            r = subprocess.run([sys.executable, str(HERE / "run_daily.py"), "--home", home, "--date", "2026-12-29", "--no-update"],
                               capture_output=True, text=True)
            self.assertEqual(r.returncode, 2, r.stderr)
            self.assertIn("show settings", Path(home, "out", "2026-12-29", "FAILED.txt").read_text(encoding="utf-8"))

    def test_only_the_studio_show_updates_itself(self):
        import run_daily
        own, studio = show.parse(GOOD), show.load(None)

        def args(update=False, no_update=False):
            return SimpleNamespace(update=update, no_update=no_update)

        self.assertTrue(run_daily.wants_update(args(), studio))
        self.assertFalse(run_daily.wants_update(args(no_update=True), studio))
        self.assertFalse(run_daily.wants_update(args(), own))
        self.assertTrue(run_daily.wants_update(args(update=True), own))

    def test_no_note_to_a_buyer_names_the_maker(self):
        for path in [HERE / "run_daily.py", *sorted((HERE / "ynt").glob("*.py"))]:
            self.assertNotIn("Josh", path.read_text(encoding="utf-8"), path.name)

    def test_the_example_in_the_buyer_guide_works(self):
        guide = (HERE / "START-HERE.md").read_text(encoding="utf-8")
        example = guide.split("```json")[1].split("```")[0]
        self.assertEqual(show.parse(json.loads(example)).feeds, [("NASA", "https://www.nasa.gov/news-release/feed/")])
        for more in guide.split("```json")[2:]:
            got = show.parse(json.loads(more.split("```")[0]))
            self.assertTrue(got.feeds)


if __name__ == "__main__":
    unittest.main()
