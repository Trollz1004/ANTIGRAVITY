"""Tests for the pure logic: hook parsing and selection, word counts, the 60-second budget, the
script gates, caption phrases and timing. Standard library only:

    python -m unittest discover -s ops/studio/yesterdays-news-today/tests -v
"""
from __future__ import annotations

import sys
import tempfile
import unittest
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from ynt import captions, hooks, script, text  # noqa: E402

DAY = date(2026, 12, 3)
LOCAL = datetime.now().astimezone().tzinfo


def at_noon(d: date) -> datetime:
    return datetime(d.year, d.month, d.day, 12, 0, tzinfo=LOCAL)


RSS = b"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel><title>Example</title>
<item>
  <title>Sea Grass Meadow Returns to a Quiet Bay</title>
  <link>https://example.org/sea-grass-meadow/</link>
  <pubDate>Thu, 03 Dec 2026 15:00:00 +0000</pubDate>
  <description><![CDATA[<p>Divers counted 1,000 new shoots in the bay &amp; saw fish return.</p>
  <p>The post <a href="https://example.org/x">Sea Grass</a> appeared first on <a href="https://example.org">Example</a>.</p>]]></description>
  <content:encoded><![CDATA[<p>Divers counted 1,000 new shoots in the bay and saw small fish return to the meadow.</p><p>short</p>]]></content:encoded>
</item>
<item>
  <title>Older Story</title>
  <link>https://example.org/older/</link>
  <pubDate>Mon, 30 Nov 2026 15:00:00 +0000</pubDate>
  <description>Something from earlier in the week that should not be picked for this day at all.</description>
</item>
</channel></rss>"""


class FeedTests(unittest.TestCase):
    def test_parse_rss_cleans_html_and_tail(self):
        items = hooks.parse_feed(RSS, "Example")
        self.assertEqual(len(items), 2)
        first = items[0]
        self.assertEqual(first["title"], "Sea Grass Meadow Returns to a Quiet Bay")
        self.assertEqual(first["summary"], "Divers counted 1,000 new shoots in the bay & saw fish return.")
        self.assertNotIn("<", first["summary"])
        self.assertIn("small fish return", first["content"])
        self.assertEqual(first["published"].utcoffset(), timedelta(0))

    def test_select_keeps_story_day_and_drops_paywall_topics_and_repeats(self):
        base = "A long enough summary sentence about something calm and useful that happened in a town."
        items = [
            {"source": "A", "title": "Bridge reopens after repairs", "url": "https://a.example/1", "published": at_noon(DAY), "summary": base},
            {"source": "A", "title": "Park gains two hundred trees", "url": "https://a.example/2", "published": at_noon(DAY), "summary": base},
            {"source": "B", "title": "Library adds evening hours", "url": "https://b.example/3", "published": at_noon(DAY), "summary": base},
            {"source": "B", "title": "Day before", "url": "https://b.example/4", "published": at_noon(DAY - timedelta(days=1)), "summary": base},
            {"source": "C", "title": "Paywalled", "url": "https://www.wsj.com/x", "published": at_noon(DAY), "summary": base},
            {"source": "C", "title": "Storm crash closes road", "url": "https://c.example/5", "published": at_noon(DAY), "summary": base},
            {"source": "C", "title": "Bridge reopens after repairs", "url": "https://c.example/6", "published": at_noon(DAY), "summary": base},
            {"source": "C", "title": "Too thin", "url": "https://c.example/7", "published": at_noon(DAY), "summary": "Short."},
        ]
        picked = hooks.select_candidates(items, DAY)
        self.assertEqual([p["title"] for p in picked], ["Bridge reopens after repairs", "Library adds evening hours", "Park gains two hundred trees"])

    def test_house_wording_list_is_read_from_the_guard_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            guard = Path(tmp) / "pre-commit-canonical"
            guard.write_text("#!/bin/sh\nBANNED_WORDS='alpha|beta'\nBANNED_SPLITS='gamma ?delta'\n", encoding="utf-8")
            rx = text.load_guard_regex(guard)
            self.assertEqual(text.guard_hits(rx, "An Alpha test with gammadelta"), ["Alpha", "gammadelta"])
            guard.write_text("nothing here\n", encoding="utf-8")
            with self.assertRaises(ValueError):
                text.load_guard_regex(guard)

    def test_avoid_list_skips_harm_but_not_sea_grass_shoots(self):
        self.assertIsNone(hooks.AVOID_RE.search("Divers were counting shoots and leaf bundles on the seabed"))
        self.assertIsNotNone(hooks.AVOID_RE.search("A shooting closed the road"))
        self.assertIsNotNone(hooks.AVOID_RE.search("deadly threats from above"))

    def test_story_day_is_the_day_the_page_itself_states(self):
        eastern = timezone(timedelta(hours=-5))
        # Midnight on December 4 in the page's own zone is a December 4 story, even though the
        # same moment is still December 3 on the studio clock. Both readings must agree.
        self.assertFalse(hooks.same_day(hooks.parse_date("2026-12-04T00:00:14-08:00"), DAY, eastern))
        self.assertFalse(hooks.same_day(hooks.parse_date("2026-12-04T00:00:14+00:00"), DAY, eastern))
        self.assertTrue(hooks.same_day(hooks.parse_date("2026-12-03T13:00:00-05:00"), DAY, eastern))
        self.assertTrue(hooks.same_day(hooks.parse_date("2026-12-03T08:00:37+00:00"), DAY, eastern))
        self.assertTrue(hooks.same_day(hooks.parse_date("Thu, 03 Dec 2026 23:21:49 -0500"), DAY, eastern))
        self.assertTrue(hooks.same_day(hooks.parse_date("2026-12-03"), DAY, eastern))
        self.assertTrue(hooks.same_day(hooks.parse_date("2026-12-03"), DAY, timezone(timedelta(hours=9))))

    def test_check_story_rejects_a_page_dated_the_next_day(self):
        page = ('<html><head><meta property="og:title" content="Dogs hear consonants first">'
                '<meta property="article:published_time" content="2026-12-04T00:00:14-08:00">'
                '<meta property="article:modified_time" content="2026-12-04T00:00:14+00:00"></head>'
                '<body><p>A study suggests dogs lean on consonants when they process human speech.</p></body></html>')
        item = {"source": "Example", "title": "Dogs hear consonants first", "url": "https://example.org/dogs/",
                "summary": "A study suggests dogs lean on consonants when they process human speech.",
                "published": hooks.parse_date("Fri, 04 Dec 2026 00:00:14 +0000"), "content": ""}
        rec = hooks.check_story(item, DAY, fetcher=lambda url: (200, url, page))
        self.assertFalse(rec["checks"]["dated_story_day"])
        self.assertFalse(rec["checked"])
        self.assertTrue(all(v for k, v in rec["checks"].items() if k != "dated_story_day"))

    def test_page_facts_and_title_match(self):
        page = ('<html><head><meta property="og:title" content="Sea Grass Meadow Returns to a Quiet Bay | Example">'
                '<meta property="article:published_time" content="2026-12-03T08:00:00+00:00"></head>'
                '<body><p>Divers counted 1,000 new shoots in the bay and saw small fish return to the meadow.</p></body></html>')
        facts = hooks.page_facts(page)
        self.assertGreaterEqual(hooks.title_similarity("Sea Grass Meadow Returns to a Quiet Bay", facts["title"]), 0.99)
        self.assertEqual(facts["dates"], ["2026-12-03T08:00:00+00:00"])
        self.assertFalse(facts["paywall"])
        self.assertGreater(hooks.lead_overlap("Divers counted new shoots in the bay.", facts["text"]), 0.9)


class TextTests(unittest.TestCase):
    def test_word_count(self):
        self.assertEqual(text.word_count("A NASA model predicts 6.23 percent less fuel."), 8)
        self.assertEqual(text.word_count("a long-snouted seahorse in Italy's gulf"), 6)

    def test_sentences_keep_decimals_and_titles(self):
        got = text.sentences_of("Dr. Ada Lane said the engine burns 6.23% less fuel. The test ends in May.")
        self.assertEqual(got, ["Dr. Ada Lane said the engine burns 6.23% less fuel.", "The test ends in May."])

    def test_transcript_comparison_normalises_numbers(self):
        self.assertEqual(text.word_error_rate("It burns 6.23 percent less fuel.", "It burns 6.23% less fuel"), 0.0)
        self.assertEqual(text.word_error_rate("Here are three stories.", "Here are 3 stories."), 0.0)
        self.assertAlmostEqual(text.word_error_rate("one two three four", "one two four"), 0.25)

    def test_traceability(self):
        src = "NASA said a model predicts an engine would burn 6.23% less fuel. Researchers fitted 20 dogs."
        self.assertEqual(text.untraceable("A NASA model predicts 6.23 percent less fuel.", src), [])
        self.assertEqual(text.untraceable("Researchers tracked twenty dogs.", src), [])
        self.assertEqual(text.untraceable("A NASA model predicts 7 percent less fuel.", src), ["number 7"])
        self.assertEqual(text.untraceable("Engineers at Boeing agree.", src), ["name Boeing"])

    def test_hype_list(self):
        self.assertEqual(text.hype_hits("A groundbreaking, amazing result"), ["groundbreaking", "amazing"])
        self.assertEqual(text.hype_hits("Seahorses live in the wild."), [])


def _stories():
    return [
        {"source": "Example One", "title": "Sea Grass Meadow Returns to a Quiet Bay", "url": "https://one.example/a",
         "description": "Divers in the bay counted about 1,000 new shoots this autumn and saw small fish and crabs move back into the growing meadow.",
         "summary": "", "source_text": "Sea Grass Meadow Returns to a Quiet Bay. Divers in the bay counted about 1,000 new shoots this autumn and saw small fish and crabs move back into the growing meadow."},
        {"source": "Example Two", "title": "Town Library Opens a Workshop for Fixing Old Radios", "url": "https://two.example/b",
         "description": "Volunteers in the town of Elmford now meet every Saturday to repair radios, lamps and toasters that people would otherwise throw away.",
         "summary": "", "source_text": "Town Library Opens a Workshop for Fixing Old Radios. Volunteers in the town of Elmford now meet every Saturday to repair radios, lamps and toasters that people would otherwise throw away."},
        {"source": "Example Three", "title": "Small Satellite Maps Water Use on Farms", "url": "https://three.example/c",
         "description": "A small satellite team built a tool that lets water managers see how much water each field used, month by month, going back many years.",
         "summary": "", "source_text": "Small Satellite Maps Water Use on Farms. A small satellite team built a tool that lets water managers see how much water each field used, month by month, going back many years."},
    ]


class ScriptTests(unittest.TestCase):
    def test_budget_math(self):
        sents = [{"story": 0, "text": "x"}, {"story": 1, "text": "y"}, {"story": 1, "text": "z"}, {"story": 0, "text": "w"}]
        self.assertAlmostEqual(script.fixed_seconds(sents),
                               script.LEAD_IN + script.TAIL + script.GAP_SEGMENT * 2 + script.GAP_SENTENCE)
        self.assertEqual(script.speed_for(50.0, 5.0), 1.0)
        self.assertAlmostEqual(script.speed_for(55.0, 5.0), round(55.0 / 53.5 + 0.01, 3))
        self.assertIsNone(script.speed_for(62.0, 5.0))
        words130 = [{"story": 1, "text": " ".join(["word"] * 130)}]
        est = script.estimate_seconds(words130)
        self.assertAlmostEqual(est, script.LEAD_IN + script.TAIL + 130 / script.WORDS_PER_SECOND)
        self.assertLess(est, script.HARD_LIMIT_SECONDS)

    def test_template_draft_passes_its_own_gates(self):
        stories = _stories()
        draft = script.draft_template(stories, DAY)
        self.assertIsNotNone(draft)
        self.assertEqual(draft["sentences"][0]["text"],
                         "This is Yesterday's News Today. Here are three stories from Thursday, December 3.")
        self.assertEqual(draft["sentences"][-1]["text"], script.OUTRO_LINE)
        self.assertEqual(script.gate_script(draft, stories, DAY, None), [])

    def test_gates_catch_invented_facts_quotes_and_hype(self):
        stories = _stories()
        draft = script.draft_template(stories, DAY)
        bad = dict(draft, sentences=list(draft["sentences"]))
        bad["sentences"][2] = {"story": 1, "text": "Divers found 4,000 shoots, an amazing \"comeback\" in Portugal."}
        problems = " | ".join(script.gate_script(bad, stories, DAY, None))
        self.assertIn("number 4000", problems)
        self.assertIn("name Portugal", problems)
        self.assertIn("quotation marks", problems)
        self.assertIn("amazing", problems)

    def test_extract_json_from_model_reply(self):
        self.assertEqual(script.extract_json('Sure.\n```json\n{"labels": ["a"]}\n```'), {"labels": ["a"]})
        self.assertEqual(script.extract_json('{"sentences": []}'), {"sentences": []})
        self.assertIsNone(script.extract_json("no json here"))

    def test_title_and_description_link_every_checked_page(self):
        stories = _stories()
        draft = script.draft_template(stories, DAY)
        title = script.build_title(draft, DAY)
        desc = script.build_description(draft, stories, DAY, "Kokoro-82M (af_heart), local")
        self.assertLessEqual(len(title), 100)
        self.assertEqual(script.gate_public_text(title, desc, stories, None), [])
        self.assertIn("https://two.example/b", desc)
        self.assertIn(script.KOKORO_URL, desc)

    def test_description_names_the_voice_that_really_read_it(self):
        stories = _stories()
        draft = script.draft_template(stories, DAY)
        title = script.build_title(draft, DAY)
        desc = script.build_description(draft, stories, DAY, "installed Windows voice (last resort)")
        self.assertNotIn("Kokoro", desc)
        self.assertIn("comes with Windows", desc)
        self.assertEqual(script.gate_public_text(title, desc, stories, None), [])
        unlinked = desc + "Narration by Kokoro.\n"
        self.assertTrue(any("Kokoro" in p for p in script.gate_public_text(title, unlinked, stories, None)))
        stray = desc + "https://elsewhere.example/page\n"
        self.assertTrue(any("not checked" in p for p in script.gate_public_text(title, stray, stories, None)))


class CaptionTests(unittest.TestCase):
    def test_chunks_cover_every_word_in_order(self):
        toks = "Researchers in Italy's Gulf of Naples spotted a long-snouted seahorse in replanted Neptune grass.".split()
        chunks = captions.chunk_words(toks)
        self.assertEqual([i for a, b in chunks for i in range(a, b)], list(range(len(toks))))
        for a, b in chunks:
            self.assertLessEqual(b - a, 7)
            if b - a > 2:
                self.assertNotIn(toks[b - 1].lower(), {"the", "of", "a", "in"})

    def test_comma_breaks_a_phrase(self):
        toks = "In Italy, researchers spotted a seahorse.".split()
        self.assertEqual(captions.chunk_words(toks)[0], (0, 2))

    def test_phrases_keep_names_and_numbers_whole_and_leave_no_word_alone(self):
        def phrases(sentence):
            toks = sentence.split()
            return [" ".join(toks[a:b]) for a, b in captions.chunk_words(toks)]
        seahorse = phrases("Last July, researchers in the Gulf of Naples, Italy, found a seahorse in seagrass they are helping to regrow.")
        self.assertTrue(any("Gulf of Naples" in p for p in seahorse), seahorse)
        engine = phrases("A NASA model predicts an engine with the new technologies would burn 6.23 percent less fuel than current systems.")
        self.assertTrue(any("6.23 percent" in p for p in engine), engine)
        gorillas = phrases("At the Ramat Gan Safari, two gorilla half-sisters were filmed forming a living ladder.")
        self.assertTrue(any("Ramat Gan Safari," in p for p in gorillas), gorillas)
        for ps in (seahorse, engine, gorillas):
            self.assertTrue(all(len(p.split()) > 1 for p in ps), ps)
            self.assertTrue(all(len(p) <= 32 for p in ps), ps)

    def test_word_times_from_voice_then_by_length(self):
        sents = ["One small step today.".split(), "A second line here.".split()]
        spans = [(0.5, 2.0), (2.5, 4.0)]
        asr = [("One", 0.55, 0.8), ("small", 0.8, 1.1), ("today.", 1.5, 1.9), ("second", 2.9, 3.3)]
        heard = captions.heard_times(sents, asr, spans)
        self.assertEqual(heard[0][:2], [0.55, 0.8])
        self.assertIsNone(heard[0][2])
        filled = captions.fill_times(heard[0], sents[0], *spans[0])
        self.assertTrue(all(b > a for a, b in zip(filled, filled[1:])))
        self.assertTrue(0.8 < filled[2] < 1.5)
        cues = captions.build_cues([{"story": 1, "text": "One small step today."}, {"story": 1, "text": "A second line here."}],
                                   spans, [filled, captions.fill_times(heard[1], sents[1], *spans[1])])
        self.assertEqual(cues[0]["end"], cues[1]["start"])
        self.assertIn("-->", captions.to_srt(cues))


class CheckFrameTests(unittest.TestCase):
    def test_check_frames_wait_for_a_caption_to_settle(self):
        from types import SimpleNamespace
        from ynt import pipeline
        segs = [SimpleNamespace(kind="intro", start=0.0, end=5.0),
                SimpleNamespace(kind="story", start=5.67, end=14.33)]
        cues = [{"start": 1.7}, {"start": 7.5}, {"start": 12.0}]
        # 1.8 sits on a fade-in; 7.47 grabs the frame at 7.50, the first frame of a cue; 11.0 is clear
        self.assertEqual(pipeline._check_times(segs, cues), [2.05, 7.85, 11.0])
        self.assertEqual(pipeline._check_times(segs), [1.8, 7.47, 11.0])


if __name__ == "__main__":
    unittest.main()
