"""Where stories come from: feeds, a website's own address, JSON services, and what is said when one fails."""
import json
import os
import subprocess
import sys
import tempfile
import unittest
import urllib.error
from datetime import date
from pathlib import Path
from unittest import mock

HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE))
from ynt import hooks, script, show, sources  # noqa: E402

DAY = date(2026, 12, 28)
LONG = "The town opened a new boat ramp on the east shore of the lake, and it is free to use all year."
RSS = f"""<rss><channel><item><title>New boat ramp opens on the lake</title><link>https://example.com/ramp</link>
<pubDate>Mon, 28 Dec 2026 10:00:00 -0500</pubDate><description>{LONG}</description></item></channel></rss>""".encode()
PAGE = b"""<html><head><link rel="alternate" type="application/rss+xml" title="Comments" href="/comments/feed/">
<link rel="alternate" type="application/rss+xml" title="News" href="/feed/"></head><body>Hi</body></html>"""


def api(*rows, **extra):
    return json.dumps({"count": len(rows), "results": list(rows), **extra}).encode()


ROW = {"title": "New boat ramp opens on the lake", "url": "https://example.com/ramp",
       "published_at": "2026-12-28T15:00:00Z", "summary": LONG}


def feed(url="https://example.com/x", **kw):
    return hooks.Feed("My Site", url, cleared=True, **kw)


def read(raw, fd=None, pages=None):
    """(items, report) from one source whose address answers with raw."""
    report = []
    got = hooks.load_feeds([fd or feed()], log=lambda *_: None, report=report,
                           feed_fetcher=lambda u: (200, u, (pages or {}).get(u, raw), "utf-8"))
    return got, report


class Kinds(unittest.TestCase):
    def test_a_feed_a_website_and_a_json_service_give_the_same_story(self):
        site = {"https://example.com/x": PAGE, "https://example.com/feed/": RSS}
        for name, args in (("feed", (RSS,)), ("json", (api(ROW),)), ("website", (None, None, site))):
            with self.subTest(name):
                items, report = read(*args)
                self.assertEqual([(i["title"], i["url"], i["summary"], i["source"]) for i in items],
                                 [(ROW["title"], ROW["url"], LONG, "My Site")])
                self.assertEqual(items[0]["published"].isoformat(), "2026-12-28T10:00:00-05:00" if name != "json"
                                 else "2026-12-28T15:00:00+00:00")
                self.assertTrue(report[0]["ok"], report)

    def test_a_wordpress_service_works_with_no_field_names(self):
        row = {"id": 1, "date": "2026-12-28T10:00:00", "link": "https://example.com/ramp",
               "title": {"rendered": "New boat ramp &#8216;opens&#8217;"}, "excerpt": {"rendered": f"<p>{LONG}</p>"},
               "content": {"rendered": f"<p>{LONG}</p><p>{LONG} It has two lanes.</p>"}}
        items, _ = read(json.dumps([row]).encode())
        self.assertEqual(items[0]["title"], "New boat ramp ‘opens’")
        self.assertEqual(items[0]["summary"], LONG)
        self.assertIn("two lanes", items[0]["content"])

    def test_own_field_names_win(self):
        raw = json.dumps({"data": {"rows": [{"head": "New ramp", "go": "https://example.com/r", "when": 1798470000,
                                             "words": LONG, "title": "wrong"}]}}).encode()
        fields = {"list": "data.rows", "title": "head", "link": "go", "date": "when", "summary": "words"}
        items, _ = read(raw, feed(fields=fields))
        self.assertEqual((items[0]["title"], items[0]["url"], items[0]["published"].date()),
                         ("New ramp", "https://example.com/r", DAY))

    def test_an_atom_story_with_only_full_text_gets_a_summary_from_it(self):
        raw = f"""<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Ramp</title><link href="https://example.com/r"/>
<published>2026-12-28T10:00:00Z</published><content type="html">&lt;p&gt;{LONG}&lt;/p&gt;</content></entry></feed>""".encode()
        self.assertEqual(read(raw)[0][0]["summary"], LONG)

    def test_a_website_that_points_at_another_sites_feed_is_not_followed(self):
        page = PAGE.replace(b'"/feed/"', b'"https://elsewhere.test/feed/"')
        items, report = read(page)
        self.assertEqual(items, [])
        self.assertIn("no news feed", report[0]["line"])


class PlainWords(unittest.TestCase):
    def line(self, raw, **kw):
        items, report = read(raw, feed(**kw))
        self.assertEqual(items, [])
        self.assertFalse(report[0]["ok"])
        return report[0]["line"]

    def test_what_is_wrong_is_said(self):
        self.assertIn("no stories in it", self.line(b"<rss><channel></channel></rss>"))
        self.assertIn("no news feed", self.line(b"<html><body>Page moved</body></html>"))
        self.assertIn("no news feed", self.line(b"<!-- a note --><!DOCTYPE html><html><body>Hi</body></html>"))
        self.assertIn("could not be read", self.line(b"<rss><channel><item>"))
        self.assertIn("could not be read", self.line(b""))
        self.assertIn("no stories in it", self.line(b'{"results": []}'))
        no_date = {k: v for k, v in ROW.items() if k != "published_at"}
        said = self.line(api({**no_date, "stamp": "x"}))
        self.assertIn("date", said)
        self.assertIn("stamp", said)         # the names it does have, so the owner can pick one
        self.assertIn('"rows"', self.line(api(ROW), fields={"list": "rows"}))

    def test_a_source_that_is_down_does_not_stop_the_others(self):
        def fetcher(url):
            if "down" in url:
                raise urllib.error.HTTPError(url + "?key=abc", 503, "Service Unavailable", {}, None)
            return 200, url, RSS, "utf-8"
        report, logs = [], []
        items = hooks.load_feeds([feed("https://down.test/f"), feed()], log=logs.append, feed_fetcher=fetcher, report=report)
        self.assertEqual(len(items), 1)
        self.assertEqual([r["ok"] for r in report], [False, True])
        self.assertIn("did not answer (error 503)", report[0]["line"])
        self.assertNotIn("abc", " ".join(logs) + report[0]["line"])

    def test_a_quiet_source_says_when_its_newest_story_was(self):
        report = []
        page = f"<title>{ROW['title']}</title><body>{LONG}</body>"
        checked, _ = hooks.gather(date(2026, 12, 31), feeds=[feed()], log=lambda *_: None, report=report,
                                  feed_fetcher=lambda u: (200, u, RSS, "utf-8"), fetcher=lambda u: (200, u, page))
        self.assertEqual(checked, [])
        self.assertIn("December 28", report[0]["line"])


class Days(unittest.TestCase):
    def test_settings(self):
        base = {"name": "Lake County Minute", "feeds": [{"name": "A", "url": "https://example.com", "permission": True}]}
        self.assertEqual(show.parse(base).days, 1)
        self.assertEqual(show.parse({**base, "days": 7}).days, 7)
        for bad in (0, 8, "7", True, 1.5):
            with self.assertRaises(ValueError, msg=str(bad)):
                show.parse({**base, "days": bad})
        for bad in ("x", {"titel": "a"}, {"title": 3}):
            with self.assertRaises(ValueError, msg=str(bad)):
                show.parse({**base, "feeds": [{**base["feeds"][0], "fields": bad}]})

    def test_a_week_is_named_as_a_week(self):
        self.assertEqual(script.days_text(DAY, 7), "December 22 to 28, 2026")
        self.assertEqual(script.days_text(date(2027, 1, 2), 7), "December 27, 2026 to January 2, 2027")
        self.assertEqual(script.days_text(date(2026, 12, 2), 7), "November 26 to December 2, 2026")
        self.assertEqual(script.days_text(DAY, 1), "Monday, December 28, 2026")

    def test_only_the_days_the_show_covers(self):
        old = hooks.parse_date("2026-12-23T12:00:00-05:00")
        self.assertFalse(hooks.in_days(hooks.on_story_day, old, DAY, days=1))
        self.assertTrue(hooks.in_days(hooks.on_story_day, old, DAY, days=7))
        self.assertFalse(hooks.in_days(hooks.on_story_day, old, DAY, days=5))

    def test_a_story_that_was_used_is_not_used_again(self):
        with tempfile.TemporaryDirectory() as home:
            sources.remember(Path(home), date(2026, 12, 28), ["https://example.com/ramp?utm=1"])
            self.assertEqual(sources.used_before(Path(home), date(2026, 12, 29)), {"https://example.com/ramp"})
            self.assertEqual(sources.used_before(Path(home), date(2026, 12, 28)), set())   # the same day made again

    def test_a_weekly_show_says_so_in_every_part(self):
        data = {"name": "Lake County Minute", "days": 7,
                "feeds": [{"name": "A", "url": "https://example.com", "permission": True}]}
        code = ("from datetime import date\nfrom ynt import script\nd = date(2026, 12, 28)\n"
                "st = [{'title': 'A', 'source': 'A', 'url': 'https://example.com/a'}] * 2\n"
                "print(script.intro_line(2, d)); print(script.build_title({'labels': ['Ramp']}, d))\n"
                "print(script.build_description({}, st, d))")
        with tempfile.TemporaryDirectory() as home:
            Path(home, "show.json").write_text(json.dumps(data), encoding="utf-8")
            r = subprocess.run([sys.executable, "-c", code], cwd=HERE, capture_output=True, text=True,
                               env={**os.environ, "YNT_HOME": home})
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn("Here are two stories from the last seven days.", r.stdout)
        self.assertIn("for December 22 to 28, 2026: two stories", r.stdout)
        self.assertNotIn("Monday", r.stdout)


class Mix(unittest.TestCase):
    def test_a_show_with_several_sources_uses_more_than_one(self):
        def story(source, thing, lines):
            say = [f"The {thing} project added {w} new parts along the north shore of the lake over the past season"
                   " and the crew says the work will go on until late in the spring." for w in ("seven", "nine", "twelve")]
            body = " ".join(say[:lines])
            title = f"The {thing} project adds new parts"
            return {"source": source, "title": title, "url": f"https://example.com/{thing}", "summary": body,
                    "source_text": f"{title}\n{body}", "content": ""}
        got = script.draft_template([story("A", "bridge", 3), story("A", "harbor", 3), story("A", "garden", 3),
                                     story("B", "tunnel", 1)], DAY)
        self.assertIn("https://example.com/tunnel", got["story_urls"])


class Openings(unittest.TestCase):
    def test_a_first_line_that_points_at_something_unheard_is_passed_over(self):
        rec = {"source": "My Site", "title": "New boat ramp opens on the lake", "summary": LONG}
        for lean in ("After all these achievements, the town crew is ready to open the ramp in spring.",
                     "With this work done, the town crew is ready to open the ramp in the spring."):
            self.assertEqual(script._lead_sentences({**rec, "summary": lean, "source_text": lean}, None), [])
        fine = "After a long winter, the town crew is ready to open the ramp in the spring."
        self.assertEqual(script._lead_sentences({**rec, "summary": fine, "source_text": fine}, None), [fine])


class Paths(unittest.TestCase):
    def test_a_show_folder_that_is_or_holds_the_user_folder_hides_the_name_too(self):
        from ynt.paths import shown
        for home in (r"C:\Users\Pat Lee", r"C:\Users"):
            with mock.patch.dict(os.environ, {"USERPROFILE": r"C:\Users\Pat Lee", "YNT_HOME": home}):
                self.assertEqual(shown(r"C:\Users\Pat Lee\out\a.mp4"), r"%USERPROFILE%\out\a.mp4")


if __name__ == "__main__":
    unittest.main()
