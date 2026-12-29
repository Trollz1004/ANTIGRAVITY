"""Faults a buyer could meet: a show name, story addresses, odd dates and a second run at the same time."""
import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from datetime import date
from ipaddress import ip_address
from pathlib import Path
from unittest import mock

HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE))
from ynt import hooks, pipeline, script, show, sources  # noqa: E402

DAY = date(2026, 12, 28)
# This PC, a house network, a link-local address and the PC again in the newer form.
HOME = [str(ip_address(n)) for n in (0x7F000001, 0x0A000005, 0xA9FEA9FE)] + ["[::1]"]
FEED = {"name": "My Blog", "url": "https://example.com/feed/", "permission": True}


class ShowName(unittest.TestCase):
    def test_a_number_in_the_name_passes_the_gate(self):
        with tempfile.TemporaryDirectory() as home:
            Path(home, "show.json").write_text(json.dumps({"name": "Route 66 News", "feeds": [FEED]}), encoding="utf-8")
            code = ("from datetime import date\nfrom ynt import script\nd = date(2026, 12, 28)\n"
                    "s = {'labels': [], 'sentences': [{'story': 0, 'text': script.intro_line(2, d)}]}\n"
                    "print([p for p in script.gate_script(s, [{}, {}], d, None) if 'states numbers' in p])\n")
            r = subprocess.run([sys.executable, "-c", code], cwd=HERE, capture_output=True, text=True,
                               env={**os.environ, "YNT_HOME": home})
            self.assertEqual((r.returncode, r.stdout.strip()), (0, "[]"), r.stderr)

    def test_a_word_the_program_skips_is_refused_by_name(self):
        for bad, word in (({"name": "School Bus News"}, "School"), ({"name": "The Epic Minute"}, "epic"),
                          ({"feeds": [{**FEED, "name": "County Schools"}]}, "Schools")):
            with self.assertRaisesRegex(ValueError, word):
                show.parse({"name": "Lake County Minute", "feeds": [FEED], **bad})

    def test_curly_quotes_are_refused_and_an_apostrophe_is_not(self):
        with self.assertRaises(ValueError):
            show.parse({"name": "\u201cLake\u201d News", "feeds": [FEED]})
        self.assertEqual(show.parse({"name": "Pat\u2019s News", "feeds": [FEED]}).name, "Pat\u2019s News")


class Stories(unittest.TestCase):
    def test_stories_told_apart_by_their_query_stay_apart(self):
        key = sources.story_key
        self.assertNotEqual(key("https://example.com/?p=1"), key("https://example.com/?p=2"))
        for same in ("https://example.com/a/", "https://example.com/a?utm_source=rss&utm_medium=x",
                     "https://example.com/a/?fbclid=1", "https://example.com/a#top"):
            self.assertEqual(key(same), "https://example.com/a")
        self.assertEqual(key("https://example.com/?p=1&utm_source=rss"), key("https://example.com/?p=1"))

    def test_the_run_and_a_picked_script_use_the_same_key(self):
        for mod in (pipeline, hooks):
            self.assertNotIn('split("?")', Path(mod.__file__).read_text(encoding="utf-8"))

    def test_more_hard_news_is_skipped(self):
        for text in ("Man shot in Ocala", "Two stabbed downtown", "Homicide case opens", "Gunman flees", "Teen drowned",
                     "Funeral for a deputy", "Voters head out", "Ballots counted", "Measles outbreak grows", "Flu season"):
            self.assertRegex(text, hooks.AVOID_RE)
        for text in ("A shot of the Moon", "New shoots of sea grass", "The river is influential", "Council opens a park"):
            self.assertNotRegex(text, hooks.AVOID_RE)

    def test_when_no_draft_fits_it_says_what_each_story_had(self):
        thin = {"title": "New ramp opens on the lake", "source": "My Blog", "url": "https://example.com/a",
                "summary": "", "content": "", "source_text": "New ramp opens on the lake"}
        lines = script.why_no_draft([thin, {**thin, "title": "x" * 200}])
        self.assertIn("New ramp opens on the lake", lines)
        self.assertRegex(lines, r"\d+ words")
        self.assertIn("headline", lines)
        self.assertIn(str(script.MIN_WORDS), lines)


class Reading(unittest.TestCase):
    def test_a_broken_link_does_not_stop_the_run(self):
        self.assertEqual(sources.story_key("https://[site]/post/?a=1"), "https://[site]/post")
        self.assertEqual(hooks._host("https://[site]/post"), "")

    def test_a_publisher_keeps_its_own_name(self):
        feed = {"name": "Amazing Trails Club", "url": "https://example.com/feed", "permission": True}
        made = show.parse({"name": "Lake Minute", "hashtags": ["AmazingTrails"], "feeds": [feed]})
        self.assertEqual(made.feeds[0][0], "Amazing Trails Club")
        with self.assertRaises(ValueError):
            show.parse({"name": "Amazing Minute", "feeds": [feed]})

    def test_a_headline_the_show_skips_is_named_as_the_reason(self):
        story = {"title": "Amazing new ramp opens on the lake", "summary": "", "source_text": "Amazing new ramp opens on the lake"}
        self.assertIn("does not use", script.why_no_draft([story]))
        plain = {**story, "title": "New ramp opens on the lake"}
        self.assertNotIn("does not use", script.why_no_draft([plain]))

    def test_a_year_no_clock_can_hold_is_no_date(self):
        for odd in ("0001-01-01T00:00:00+00:00", "3001-06-01T00:00:00+00:00", "9999-12-31T23:59:59-11:00"):
            self.assertIsNone(hooks.parse_date(odd), odd)
        self.assertEqual(hooks.parse_date("2026-12-28").year, 2026)

    def test_an_apostrophe_does_not_cut_a_page_title(self):
        for page in ('<meta property="og:title" content="Pat\'s boat ramp opens">',
                     '<meta content="Pat\'s boat ramp opens" property="og:title">',
                     '<meta content="other" name="x"><meta content="Pat\'s boat ramp opens" property="og:title">'):
            self.assertEqual(hooks.page_facts(page)["title"], "Pat's boat ramp opens")

    def test_only_public_web_addresses_are_opened(self):
        with mock.patch.object(hooks, "build_opener", side_effect=AssertionError("opened"), create=True), \
                mock.patch.object(hooks, "urlopen", side_effect=AssertionError("opened"), create=True):
            for bad in ("file:///etc/hosts", "ftp://example.com/a", *(f"http://{h}/a" for h in HOME)):
                with self.assertRaises(ValueError, msg=bad):
                    hooks.fetch_bytes(bad)

    def test_a_redirect_to_a_private_address_is_refused(self):
        with self.assertRaises(ValueError):
            hooks.PublicRedirects().redirect_request(None, None, 302, "", {}, f"http://{HOME[0]}/a")


class Runs(unittest.TestCase):
    def test_only_one_run_at_a_time(self):
        with tempfile.TemporaryDirectory() as home:
            with pipeline.one_run(Path(home)) as first, pipeline.one_run(Path(home)) as second:
                self.assertEqual((first, second), (True, False))
            with pipeline.one_run(Path(home)) as again:
                self.assertTrue(again)

    def test_a_video_that_is_open_is_left_whole(self):
        with tempfile.TemporaryDirectory() as home:
            out = Path(home, "out", DAY.isoformat())
            out.mkdir(parents=True)
            (out / "READY.txt").write_text("ready", encoding="utf-8")
            with mock.patch.object(pipeline.os, "rename", side_effect=PermissionError("in use")):
                rc = pipeline.run(Path(home), DAY, DAY, None, Path(home, "run.log"), force=True)
            self.assertEqual(rc, 2)
            self.assertEqual([p.name for p in out.iterdir()], ["READY.txt"])
            self.assertIn("is open", Path(home, "run.log").read_text(encoding="utf-8"))


class Setup(unittest.TestCase):
    ps1 = (HERE / "setup_studio.ps1").read_text(encoding="utf-8-sig")

    def test_every_download_is_pinned(self):
        self.assertNotIn("fonts/main", self.ps1)
        self.assertEqual(len(re.findall(r"sha256 = '[0-9A-Fa-f]{64}'", self.ps1)), 6)
        self.assertRegex(self.ps1, r"revision='[0-9a-f]{40}'")

    def test_setup_repairs_pip_and_really_loads_both_models(self):
        self.assertIn("ensurepip", self.ps1)
        self.assertIn("Kokoro(", self.ps1)
        self.assertIn("WhisperModel(", self.ps1)


if __name__ == "__main__":
    unittest.main()
