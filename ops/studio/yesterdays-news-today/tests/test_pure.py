"""Tests for the pure logic: hook parsing and selection, word counts, the 60-second budget, the
script gates, caption phrases and timing. Standard library only:

    python -m unittest discover -s ops/studio/yesterdays-news-today/tests -v
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import unittest
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from ynt import ai_draft, captions, hooks, script, text  # noqa: E402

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
        picked = hooks.select_candidates(items, DAY, cleared={"A", "B", "C"})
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

    def test_an_evening_story_on_a_page_stamped_in_utc_belongs_to_the_local_day(self):
        eastern = timezone(timedelta(hours=-5))
        summary = "A study suggests dogs lean on consonants when they process human speech."

        def dated(stamp, feed="Fri, 04 Dec 2026 02:15:00 +0000"):
            page = ('<html><head><meta property="og:title" content="Dogs hear consonants first">'
                    f'<meta property="article:published_time" content="{stamp}"></head>'
                    f'<body><p>{summary}</p></body></html>')
            item = {"source": "Example", "title": "Dogs hear consonants first", "url": "https://example.org/dogs/",
                    "summary": summary, "published": hooks.parse_date(feed), "content": ""}
            return hooks.check_story(item, DAY, fetcher=lambda url: (200, url, page), tz=eastern)["checks"]["dated_story_day"]

        # 02:15 UTC on December 4 is 21:15 on December 3 in Florida.
        for stamp in ("2026-12-04T02:15:00+00:00", "2026-12-04T02:15:00Z", "2026-12-04T02:15:00+0000"):
            self.assertTrue(dated(stamp), stamp)
        # Still not the story day: already December 4 in Florida, or still December 2.
        self.assertFalse(dated("2026-12-04T05:30:00+00:00"))
        self.assertFalse(dated("2026-12-03T02:15:00+00:00"))
        # A stamp with no zone, or in the site's own zone, still means the day it says.
        self.assertFalse(dated("2026-12-04T02:15:00"))
        self.assertFalse(dated("2026-12-04T02:15:00+01:00"))
        self.assertFalse(dated("Fri, 04 Dec 2026 02:15:00 +0200 GMT"))
        # Midnight marked as UTC is a site's own midnight, so it stays December 4.
        self.assertFalse(dated("2026-12-04T00:00:14+00:00"))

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
        self.assertEqual(text.word_count("a spacecraft-monitoring payload aboard NASA's craft"), 6)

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
         "summary": "Divers in the bay counted about 1,000 new shoots this autumn and saw small fish and crabs move back into the growing meadow.", "source_text": "Sea Grass Meadow Returns to a Quiet Bay. Divers in the bay counted about 1,000 new shoots this autumn and saw small fish and crabs move back into the growing meadow."},
        {"source": "Example Two", "title": "Town Library Opens a Workshop for Fixing Old Radios", "url": "https://two.example/b",
         "summary": "Neighbours in the town of Elmford now meet every Saturday to repair radios, lamps and toasters that people would otherwise throw away.", "source_text": "Town Library Opens a Workshop for Fixing Old Radios. Neighbours in the town of Elmford now meet every Saturday to repair radios, lamps and toasters that people would otherwise throw away."},
        {"source": "Example Three", "title": "Small Satellite Maps Water Use on Farms", "url": "https://three.example/c",
         "summary": "A small satellite team built a tool that lets water managers see how much water each field used, month by month, going back many years.", "source_text": "Small Satellite Maps Water Use on Farms. A small satellite team built a tool that lets water managers see how much water each field used, month by month, going back many years."},
    ]


class ScriptTests(unittest.TestCase):
    def test_budget_math(self):
        sents = [{"story": 0, "text": "x"}, {"story": 1, "text": "y"}, {"story": 1, "text": "z"}, {"story": 0, "text": "w"}]
        self.assertAlmostEqual(script.fixed_seconds(sents),
                               script.LEAD_IN + script.TAIL + script.GAP_SEGMENT * 2 + script.GAP_SENTENCE)
        letters = [{"story": 1, "text": " ".join(["word"] * 130)}]     # 520 letters
        est = script.estimate_seconds(letters)
        self.assertAlmostEqual(est, script.LEAD_IN + script.TAIL + 520 / script.CHARS_PER_SECOND)
        self.assertLess(script.estimate_seconds(letters, speed=1.1), est)
        self.assertLess(est, script.HARD_LIMIT_SECONDS)

    def test_length_is_planned_by_letters_as_the_voice_reads_them(self):
        # Real narrations on STUDIO-4070TI: the first episode (129 words, 587 letters and digits) ran
        # 48.99 s; the 2026-12-08 test run (134 long words, 759) ran 60.9 s at normal speed. Words per
        # second swung from 3.0 to 2.4 while letters per second stayed at 13.7 to 13.8.
        first = [{"story": 0, "text": "x" * 6}] * 2 + [{"story": k, "text": "x"} for k in (1, 1, 2, 2, 3, 3)] + [{"story": 0, "text": "x"}] * 2
        first[2] = {"story": 1, "text": "y" * (587 - 6 * 2 - 7)}
        self.assertEqual(sum(script.spoken_chars(s["text"]) for s in first), 587)
        long_day = [{"story": 0, "text": "y"}] + [{"story": k, "text": "y"} for k in (1, 1, 1, 2, 2, 2, 3)] + [{"story": 0, "text": "y"}]
        long_day[1] = {"story": 1, "text": "y" * (759 - 8)}
        for sents, real in ((first, 48.99), (long_day, 60.9)):
            est = script.estimate_seconds(sents)
            self.assertGreaterEqual(est, real)            # plans a little slow, never fast
            self.assertLess(est, real * 1.08)
        self.assertEqual(script.spoken_chars("It burns 6.23% less fuel."), 18)

    def test_a_script_too_long_for_the_real_voice_fails_the_gate(self):
        stories = [{"url": f"https://x.example/{k}", "source": "X", "title": "t", "source_text": "y " * 2000} for k in (1, 2, 3)]
        sents = ([{"story": 0, "text": script.intro_line(3, DAY)}]
                 + [{"story": k, "text": " ".join(["yyyyyy"] * 18) + "."} for k in (1, 1, 2, 2, 3, 3)]
                 + [{"story": 0, "text": script.OUTRO_LINE}])
        draft = {"labels": ["t", "t", "t"], "sentences": sents, "story_urls": [s["url"] for s in stories]}
        self.assertLessEqual(script.total_words(sents), script.MAX_WORDS)
        self.assertTrue(any("too long" in p for p in script.gate_script(draft, stories, DAY, None)))

    def test_the_voice_is_read_again_faster_from_what_was_measured(self):
        # 2026-12-08 on the studio: 54.9 s of speech at speed 1.0 with 6.0 s of pauses; asking for 1.055
        # gave 53.6 s, only 2.4 percent shorter. The next try learns from that and asks for more.
        first = script.next_speed([(1.0, 54.9)], 6.0)
        self.assertGreater(first, 1.055)
        self.assertLessEqual(first, script.MAX_SPEED)
        second = script.next_speed([(1.0, 54.9), (1.055, 53.6)], 6.0)
        self.assertGreater(second, 1.1)
        self.assertLessEqual(second, script.MAX_SPEED)
        self.assertEqual(script.next_speed([(1.0, 50.0)], 6.0), 1.0)                  # fits: no change
        self.assertEqual(script.next_speed([(1.0, 62.0)], 5.0), script.MAX_SPEED)    # try the fastest once
        self.assertIsNone(script.next_speed([(1.0, 62.0), (script.MAX_SPEED, 59.0)], 5.0))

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
        self.assertEqual(ai_draft.extract_json('Sure.\n```json\n{"labels": ["a"]}\n```'), {"labels": ["a"]})
        self.assertEqual(ai_draft.extract_json('{"sentences": []}'), {"sentences": []})
        self.assertIsNone(ai_draft.extract_json("no json here"))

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


# The caption sentences below are NASA's own (its news releases of 2026-12-08 and its hybrid jet engine story).
ITALY = ("NASA Administrator Jared Isaacman and ASI Special Commissioner and Ambassador Mario Cospito signed the "
         "agreement during Italian Space Day hosted by the Embassy of Italy in Washington.")


class CaptionTests(unittest.TestCase):
    def test_chunks_cover_every_word_in_order(self):
        toks = ITALY.split()
        chunks = captions.chunk_words(toks)
        self.assertEqual([i for a, b in chunks for i in range(a, b)], list(range(len(toks))))
        for a, b in chunks:
            self.assertLessEqual(b - a, 7)
            if b - a > 2:
                self.assertNotIn(toks[b - 1].lower(), {"the", "of", "a", "in"})

    def test_comma_breaks_a_phrase(self):
        toks = ("Rocket Lab, selected by NASA for this orbital flight task, will host four NASA-provided science "
                "instruments and a spacecraft-monitoring payload aboard its Photon spacecraft.").split()
        self.assertEqual(captions.chunk_words(toks)[0], (0, 2))

    def test_phrases_keep_names_and_numbers_whole_and_leave_no_word_alone(self):
        def phrases(sentence):
            toks = sentence.split()
            return [" ".join(toks[a:b]) for a, b in captions.chunk_words(toks)]
        italy = phrases(ITALY)
        self.assertTrue(any("Embassy of Italy" in p for p in italy), italy)
        engine = phrases("A NASA model predicts an engine with the new technologies would burn 6.23 percent less fuel than current systems.")
        self.assertTrue(any("6.23 percent" in p for p in engine), engine)
        canyon = phrases("Located south of the rover’s current position outside the western rim of Jezero Crater, "
                         "Singing Canyon is one of Perseverance’s upcoming science stops.")
        self.assertTrue(any("Jezero Crater," in p for p in canyon), canyon)
        for ps in (italy, engine, canyon):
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


# ---------- real stories from the live feeds (judge review of PR #834, 2026-12-08) ----------

def _real(source, title, url, description, summary=""):
    return {"source": source, "title": title, "url": url, "description": description, "summary": summary or description,
            "source_text": "\n".join(x for x in (title, description, summary or description) if x)}


# Story day 2026-12-05: three ScienceDaily stories that passed their page checks. Headlines of 73 to 77
# characters, one with curly quotes. The PR head failed its own gates on this day.
DEC5 = date(2026, 12, 5)
REAL_DEC5 = [
    _real("ScienceDaily", "Nuclear fusion breakthrough could help unlock the power of the Sun on Earth",
          "https://www.sciencedaily.com/releases/2026/12/261202080914.htm",
          "Scientists at EPFL have developed a new theory that could help overcome one of the biggest challenges in "
          "nuclear fusion: keeping superheated plasma stable enough to produce energy efficiently. For more than four "
          "decades, researchers have known that heating plasma beyond a critical threshold dramatically reduces "
          "turbulence and prevents heat from escaping, but predicting that threshold has remained difficult. The new "
          "theory explains how plasma flows, magnetic fields, and particle interactions work together to trigger this "
          "remarkable transformation."),
    _real("ScienceDaily", "Archaeologists discover 40,000-year-old masterpieces named “find of the year”",
          "https://www.sciencedaily.com/releases/2026/12/261201010146.htm",
          "Two astonishingly detailed, 40,000-year-old bird sculptures carved from mammoth ivory have been discovered "
          "in a German cave. Measuring just two centimeters long, the figurines capture remarkably lifelike features "
          "and behaviors, showcasing the sophisticated artistic abilities of early modern humans."),
    _real("ScienceDaily", "Scientists finally crack the secret code of a 400-year-old shipwreck lock",
          "https://www.sciencedaily.com/releases/2026/12/261201005910.htm",
          "Scientists have used advanced CT scanning technology to crack the secret four-letter code of a combination "
          "lock recovered from a shipwreck more than 400 years old. The discovery solves a centuries-old mystery while "
          "raising intriguing new questions about the treasure the lock once protected and the meaning behind its code."),
]

# Story day 2026-12-07: headlines of 53, 76 and 81 characters, one with curly quotes, and story 3 whose
# headline says almost the same as its lead.
DEC7 = date(2026, 12, 7)
REAL_DEC7 = [
    _real("Reasons to be Cheerful", "Uzbekistan Is Writing a New Chapter for Young Readers",
          "https://reasonstobecheerful.world/translating-books-into-uzbek/",
          "Few major scientific and literary works have been translated into Uzbek. “A Thousand Books for Youth” is "
          "changing that, one book at a time.",
          "As a high school student in Uzbekistan, Komiljon Ibrokhimov was frustrated by his inability to access "
          "important books in his mother tongue. The 20-year-old aspiring economist wanted to read the great works of "
          "Adam Smith, Karl Marx and more. “I couldn’t find these books in Uzbek,” says Ibrokhimov, who lives..."),
    _real("ScienceDaily", "Scientists discover how to destroy nearly indestructible “forever chemicals”",
          "https://www.sciencedaily.com/releases/2026/12/261207182504.htm",
          "Scientists have developed an innovative technology that uses hydrogen and palladium nanoparticles to break "
          "apart notoriously persistent forever chemicals. The system removed more than 90% of six tested PFAS "
          "compounds while chemically dismantling much of their extraordinarily durable structure."),
    _real("ScienceDaily", "MIT physicists push a surprisingly large object to the brink of the quantum world",
          "https://www.sciencedaily.com/releases/2026/12/261207182454.htm",
          "MIT physicists have brought a surprisingly large object to the brink of the quantum world simply by "
          "measuring its movements. Using laser light and sophisticated data filtering, the researchers stripped away "
          "much of the ordinary vibrational noise in a mechanical beam about as long as the width of a human hair. The "
          "achievement pushes the boundaries of quantum physics and could help scientists finally determine whether "
          "gravity obeys quantum rules."),
]


def _in_draft_order(draft, stories):
    by_url = {s["url"]: s for s in stories}
    return [by_url[u] for u in draft["story_urls"]]


class TemplateOnRealHeadlinesTests(unittest.TestCase):
    def test_real_long_headlines_with_curly_quotes_pass_the_gates(self):
        # On December 7 the Young Readers story is left out by the house rule (judge review of PR #834,
        # 2026-12-08), so that day's draft covers the other two stories.
        for day, stories, count in ((DEC5, REAL_DEC5, 3), (DEC7, REAL_DEC7, 2)):
            self.assertTrue(any(len(s["title"]) >= 76 for s in stories))
            self.assertTrue(any("“" in s["title"] for s in stories))
            draft = script.draft_template(stories, day)
            self.assertIsNotNone(draft, day)
            used = _in_draft_order(draft, stories)
            self.assertEqual(script.gate_script(draft, used, day, None), [], day)
            self.assertEqual(len(used), count, day)
            self.assertFalse(any(text.house_hits(s["text"]) for s in draft["sentences"]), day)
            self.assertFalse(any(text.house_hits(lab) for lab in draft["labels"]), day)
            spoken = " ".join(s["text"] for s in draft["sentences"])
            for mark in "\"“”!":
                self.assertNotIn(mark, spoken)
                self.assertFalse(any(mark in lab for lab in draft["labels"]), draft["labels"])
            self.assertGreaterEqual(script.total_words(draft["sentences"]), script.MIN_WORDS)
            self.assertLessEqual(script.estimate_seconds(draft["sentences"]), script.PLAN_SECONDS)

    def test_the_draft_that_ran_long_on_the_studio_is_not_made_again(self):
        # On 2026-12-08 the template read all of this and the voice ran 60.9 s; the day failed.
        draft = script.draft_template(REAL_DEC7, DEC7)
        spoken = sum(script.spoken_chars(s["text"]) for s in draft["sentences"])
        self.assertLess(spoken, 759)
        self.assertLessEqual(script.estimate_seconds(draft["sentences"]), script.PLAN_SECONDS)

    def test_labels_are_the_headlines_without_their_double_quotes(self):
        draft = script.draft_template(REAL_DEC5, DEC5)
        self.assertIn("Archaeologists discover 40,000-year-old masterpieces named find of the year", draft["labels"])
        self.assertEqual(script.headline_label("Wow! Bees “count” to   five"), "Wow: Bees count to five")
        self.assertLessEqual(max(len(x) for x in draft["labels"]), script.LABEL_MAX)

    def test_a_headline_that_repeats_its_lead_is_not_read_twice(self):
        draft = script.draft_template(REAL_DEC7, DEC7)
        k = draft["story_urls"].index(REAL_DEC7[2]["url"]) + 1
        lines = [s["text"] for s in draft["sentences"] if s["story"] == k]
        self.assertNotIn("MIT physicists push a surprisingly large object to the brink of the quantum world.", lines)
        self.assertIn("MIT physicists have brought a surprisingly large object to the brink of the quantum world "
                      "simply by measuring its movements.", lines)
        for a in lines:
            for b in lines:
                if a is not b:
                    self.assertLess(hooks.title_similarity(a, b), 0.6, (a, b))

    def test_a_story_whose_headline_is_over_the_label_cap_is_skipped(self):
        long_title = "A " + " ".join(["very"] * 20) + " long headline about a quiet bay"
        self.assertGreater(len(long_title), script.LABEL_MAX)
        stories = [dict(_stories()[0], title=long_title, url="https://one.example/long",
                        source_text=long_title + ". " + _stories()[0]["source_text"])] + _stories()
        draft = script.draft_template(stories, DAY)
        self.assertIsNotNone(draft)
        self.assertNotIn("https://one.example/long", draft["story_urls"])
        self.assertEqual(script.gate_script(draft, _in_draft_order(draft, stories), DAY, None), [])

    def test_the_gate_holds_labels_to_the_cap_quotes_and_exclamation_marks(self):
        stories = _stories()
        draft = script.draft_template(stories, DAY)
        used = _in_draft_order(draft, stories)
        too_long = dict(draft, labels=["x" * (script.LABEL_MAX + 1)] + draft["labels"][1:])
        self.assertTrue(any("longer than" in p for p in script.gate_script(too_long, used, DAY, None)))
        quoted = dict(draft, labels=["A “quiet” bay"] + draft["labels"][1:])
        self.assertTrue(any("quotation marks in label" in p for p in script.gate_script(quoted, used, DAY, None)))
        shouted = dict(draft, labels=["A quiet bay!"] + draft["labels"][1:])
        self.assertTrue(any("exclamation mark in label" in p for p in script.gate_script(shouted, used, DAY, None)))

    def test_a_long_label_keeps_the_title_whole(self):
        draft = {"labels": ["Archaeologists discover 40,000-year-old masterpieces named find of the year"]}
        title = script.build_title(draft, DEC5)
        self.assertLessEqual(len(title), 100)
        self.assertTrue(title.startswith(draft["labels"][0]))
        self.assertNotIn("…", title)
        short = script.build_title({"labels": ["NASA Selects First Vendors for Space Weather Constellation"]}, DAY)
        self.assertEqual(short, "NASA Selects First Vendors for Space Weather Constellation | Yesterday's News Today, Dec 3, 2026")


class HouseRuleTests(unittest.TestCase):
    def test_house_words_are_found_and_lookalikes_are_not(self):
        self.assertEqual(text.house_hits("A children’s hospital and kids giving to good causes"),
                         ["children", "giving", "good causes", "hospital", "kids"])
        self.assertEqual(text.house_hits("A Childhood promise"), ["Childhood"])
        for clean in ("Thanksgiving dinner", "a forgiving judge", "hospitality jobs", "kidney stones",
                      "NASA sends a rover"):
            self.assertEqual(text.house_hits(clean), [], clean)

    def test_words_about_young_people_schools_and_giving_are_found(self):
        # Judge review of PR #834, 2026-12-08: the list missed all of these, so a template run titled its
        # episode "Uzbekistan Is Writing a New Chapter for Young Readers".
        self.assertEqual(text.house_hits("Uzbekistan Is Writing a New Chapter for Young Readers"), ["Young Readers"])
        self.assertEqual(text.house_hits("“A Thousand Books for Youth” is changing that"), ["Youth"])
        self.assertEqual(text.house_hits("As a high school student in Uzbekistan"), ["school", "student"])
        for found in ("youths", "young people", "young adults", "young ones", "youngsters", "teenagers", "teens",
                      "adolescents", "juveniles", "babies", "a baby", "infants", "toddlers", "a newborn", "boys",
                      "a girl", "pupils", "students", "schools", "schoolchildren", "preschool", "pre-school",
                      "kindergartens", "pediatricians", "paediatric", "orphaned", "grandchildren", "classrooms",
                      "charities", "donating", "donors", "fundraiser", "fundraising", "philanthropy",
                      "volunteers", "volunteering"):
            self.assertTrue(text.house_hits(found), found)
        for clean in ("canteen", "fifteen", "nineteen", "schooner", "infantry", "boycott", "a young star",
                      "Neil Young", "Babylon", "buoys"):
            self.assertEqual(text.house_hits(clean), [], clean)

    def test_the_young_readers_story_of_december_7_is_left_out(self):
        story = REAL_DEC7[0]
        item = {"source": story["source"], "title": story["title"], "url": story["url"],
                "summary": story["summary"], "published": at_noon(DEC7)}
        cleared = {story["source"]}     # so only the house rule can drop it
        self.assertEqual(hooks.select_candidates([item], DEC7, cleared=cleared), [])
        # The headline alone keeps it out: with a plain summary it is still dropped, and without
        # the words Young Readers the same item is picked.
        base = "A long enough summary sentence about something calm and useful that happened in a town."
        plain = dict(item, summary=base)
        self.assertEqual(hooks.select_candidates([plain], DEC7, cleared=cleared), [])
        control = dict(plain, title="Uzbekistan Is Writing a New Chapter for Readers")
        self.assertEqual(len(hooks.select_candidates([control], DEC7, cleared=cleared)), 1)
        # The page check refuses it too: its own title and description name young readers and youth.
        page = ('<html><head><meta property="og:title" content="' + story["title"] + '">'
                '<meta property="og:description" content="' + story["description"] + '">'
                '<meta property="article:published_time" content="2026-12-07T13:00:00+00:00"></head>'
                '<body><p>' + story["summary"] + '</p></body></html>')
        self.assertIn("A Thousand Books for Youth", page)
        rec = hooks.check_story(item, DEC7, fetcher=lambda url: (200, url, page))
        self.assertFalse(rec["checks"]["house_rule_clear"], rec)
        self.assertFalse(rec["checked"])
        self.assertTrue(any("Young Readers" in n and "Youth" in n for n in rec["notes"]), rec["notes"])
        # And the plain template never reads it.
        draft = script.draft_template(REAL_DEC7, DEC7)
        self.assertNotIn(story["url"], draft["story_urls"])

    def test_candidates_with_house_words_are_skipped(self):
        base = "A long enough summary sentence about something calm and useful that happened in a town."
        items = [
            {"source": "A", "title": "Kids build a robot", "url": "https://a.example/1", "published": at_noon(DAY), "summary": base},
            {"source": "A", "title": "New wing opens", "url": "https://a.example/2", "published": at_noon(DAY),
             "summary": base + " The hospital says it will open in May."},
            {"source": "B", "title": "Library adds evening hours", "url": "https://b.example/3", "published": at_noon(DAY), "summary": base},
        ]
        self.assertEqual([p["title"] for p in hooks.select_candidates(items, DAY, cleared={"A", "B"})],
                         ["Library adds evening hours"])

    def test_the_script_gate_catches_house_words(self):
        stories = _stories()
        draft = script.draft_template(stories, DAY)
        used = _in_draft_order(draft, stories)
        bad = dict(draft, sentences=list(draft["sentences"]))
        k = next(i for i, s in enumerate(bad["sentences"]) if s["story"] == 1)
        bad["sentences"][k] = {"story": 1, "text": "Divers in the bay counted new shoots with children from the town."}
        self.assertTrue(any("house rule" in p for p in script.gate_script(bad, used, DAY, None)))
        bad_label = dict(draft, labels=["Kids count sea grass"] + draft["labels"][1:])
        self.assertTrue(any("house rule" in p for p in script.gate_script(bad_label, used, DAY, None)))

    def test_public_text_gate_catches_house_words(self):
        stories = _stories()
        draft = script.draft_template(stories, DAY)
        used = _in_draft_order(draft, stories)
        desc = script.build_description(draft, used, DAY, "Kokoro-82M (af_heart), local")
        self.assertEqual(script.gate_public_text("A quiet bay | Yesterday's News Today", desc, used, None), [])
        problems = script.gate_public_text("A children's hospital opens | Yesterday's News Today", desc, used, None)
        self.assertTrue(any("house rule" in p and "title" in p for p in problems), problems)
        problems = script.gate_public_text("A quiet bay", desc + "Giving season.\n", used, None)
        self.assertTrue(any("house rule" in p and "description" in p for p in problems), problems)

    def test_template_never_reads_a_house_word(self):
        stories = _stories()
        stories[1] = dict(stories[1], summary="Neighbours from the town hospital now meet every Saturday to "
                                              "repair radios, lamps and toasters that people would otherwise throw away.")
        stories[1]["source_text"] += " " + stories[1]["summary"]
        draft = script.draft_template(stories, DAY)
        if draft:
            self.assertFalse(any(text.house_hits(s["text"]) for s in draft["sentences"]))

    def test_medical_claims_are_left_alone(self):
        for blob in ("Popular joint pain supplement glucosamine linked to faster Alzheimer's progression",
                     "A hidden switch that could fight osteoporosis",
                     "The body's hidden off switch for inflammation"):
            self.assertIsNotNone(hooks.AVOID_RE.search(blob), blob)
        self.assertIsNone(hooks.AVOID_RE.search("Scientists crack the secret code of a 400-year-old shipwreck lock"))


NASA_SOURCE = ("NASA hybrid jet engine project reaches its halfway point\n"
               "NASA said the first half of its hybrid jet engine project met its goals. "
               "A model predicts the engine would burn 6.23% less fuel than current systems.")
NASA_TRUE = "NASA said the first half of its hybrid jet engine project met its goals."


class GroundingTests(unittest.TestCase):
    def test_an_invented_line_built_from_source_names_and_numbers(self):
        invented = "NASA says the first half of its hybrid jet engine project missed its goals."
        # The old gate only looked for the line's numbers and names in the source, so this passed it.
        self.assertEqual(text.untraceable(invented, NASA_SOURCE), [])
        # Now the line must rest on an exact source sentence that says the same thing.
        self.assertTrue(text.grounding_problems(invented, "", NASA_SOURCE))
        made_up_quote = "NASA said the first half of its hybrid jet engine project missed its goals."
        self.assertTrue(any("not word for word" in p for p in text.grounding_problems(invented, made_up_quote, NASA_SOURCE)))
        self.assertTrue(any("words" in p for p in text.grounding_problems(invented, NASA_TRUE, NASA_SOURCE)))
        flipped = "NASA said the first half of its hybrid jet engine project has not met its goals."
        self.assertEqual(text.untraceable(flipped, NASA_SOURCE), [])
        self.assertTrue(any("negation" in p for p in text.grounding_problems(flipped, NASA_TRUE, NASA_SOURCE)))
        wrong_number = "A model predicts the engine would burn 7.23 percent less fuel than current systems."
        quote = "A model predicts the engine would burn 6.23% less fuel than current systems."
        self.assertTrue(any("7.23" in p for p in text.grounding_problems(wrong_number, quote, NASA_SOURCE)))

    def test_a_true_line_with_its_source_sentence_passes(self):
        self.assertEqual(text.grounding_problems(NASA_TRUE, NASA_TRUE, NASA_SOURCE), [])
        self.assertEqual(text.grounding_problems(
            "A model predicts the engine would burn 6.23 percent less fuel than current systems.",
            "A model predicts the engine would burn 6.23% less fuel than current systems.", NASA_SOURCE), [])
        self.assertEqual(text.grounding_problems(
            "NASA says the first half of its hybrid jet engine project met its goals.", NASA_TRUE, NASA_SOURCE), [])

    def _model_draft(self, story_line, quote):
        return {"drafted_by": "claude-cli", "labels": ["NASA hybrid jet engine project reaches its halfway point"],
                "story_urls": ["https://www.nasa.gov/x"],
                "sentences": [{"story": 0, "text": script.intro_line(1, DAY)},
                              {"story": 1, "text": story_line, "source": quote},
                              {"story": 0, "text": script.OUTRO_LINE}]}

    def test_the_script_gate_checks_model_lines_against_their_sources(self):
        story = {"source": "NASA", "title": "NASA hybrid jet engine project reaches its halfway point",
                 "url": "https://www.nasa.gov/x", "source_text": NASA_SOURCE}
        good = self._model_draft(NASA_TRUE, NASA_TRUE)
        self.assertFalse([p for p in script.gate_script(good, [story], DAY, None) if "source sentence" in p or "word for word" in p])
        bad = self._model_draft("NASA says the first half of its hybrid jet engine project missed its goals.", NASA_TRUE)
        self.assertTrue(any("story 1" in p for p in script.gate_script(bad, [story], DAY, None)
                            if "words" in p))
        no_quote = self._model_draft(NASA_TRUE, "")
        self.assertTrue(any("source sentence" in p for p in script.gate_script(no_quote, [story], DAY, None)))

    def test_story_zero_is_only_the_show_lines_and_stories_come_in_order(self):
        stories = _stories()
        draft = script.draft_template(stories, DAY)
        used = _in_draft_order(draft, stories)
        claim = dict(draft, sentences=[draft["sentences"][0], {"story": 0, "text": "Scientists found a new planet."}]
                     + draft["sentences"][1:])
        self.assertTrue(any("show's own lines" in p for p in script.gate_script(claim, used, DAY, None)))
        sents = draft["sentences"]
        firsts = {s["story"]: s for s in sents}
        shuffled = dict(draft, sentences=[sents[0], firsts[1], firsts[2], firsts[1], firsts[3], sents[-1]])
        self.assertTrue(any("in order" in p for p in script.gate_script(shuffled, used, DAY, None)))
        split = dict(draft, sentences=[{"story": 0, "text": "This is Yesterday's News Today."},
                                       {"story": 0, "text": "Here are three stories from Thursday, December 3."}]
                     + sents[1:-1] + [{"story": 0, "text": "Links to every source are in the description."}])
        self.assertFalse([p for p in script.gate_script(split, used, DAY, None) if "show's own lines" in p])

    def test_model_reply_keeps_each_source_sentence_and_one_story_per_label(self):
        stories = _stories()
        reply = ('Here it is: {"sentences": [{"story": 0, "text": "Intro."}, '
                 '{"story": 1, "text": "Divers counted new shoots.", "source": "Divers in the bay counted about 1,000 new shoots."}, '
                 '{"story": 2, "text": "Neighbours fix radios.", "source": "Neighbours in the town of Elmford now meet."}, '
                 '{"story": 0, "text": "Outro."}], "labels": ["Sea grass returns", "Radios fixed"]}')
        got = ai_draft.parse_claude_reply(reply, stories, DAY)
        self.assertEqual(got["drafted_by"], "claude-cli")
        self.assertEqual(got["sentences"][1]["source"], "Divers in the bay counted about 1,000 new shoots.")
        self.assertEqual(got["story_urls"], [stories[0]["url"], stories[1]["url"]])
        self.assertIsNone(ai_draft.parse_claude_reply("no json", stories, DAY))

    def test_the_model_runs_with_no_tools_no_mcp_servers_and_no_saved_session(self):
        cmd = ai_draft.claude_command("claude.exe")
        self.assertEqual(cmd[:2], ["claude.exe", "-p"])
        i = cmd.index("--tools")
        self.assertEqual(cmd[i + 1], "")
        self.assertIn("--strict-mcp-config", cmd)
        self.assertIn("--no-session-persistence", cmd)
        self.assertLess(cmd.index("-p") + 1, i)    # the prompt comes before the list option, never inside it

    def test_custom_thumbnail_text_is_gated(self):
        stories = _stories()
        draft = script.draft_template(stories, DAY)
        used = _in_draft_order(draft, stories)
        odd = dict(draft, thumb_text="999 new moons found")
        self.assertTrue(any("thumbnail" in p for p in script.gate_script(odd, used, DAY, None)))


class DateTests(unittest.TestCase):
    SCIENCEDAILY = ('<html><head><meta property="og:title" content="Scientists finally crack the secret code of a '
                    '400-year-old shipwreck lock"><title>x</title></head><body><dl><dt>Date:</dt>'
                    '<dd id="date_posted">December 5, 2026</dd><dt>Source:</dt><dd id="source">Museum Wales</dd></dl>'
                    '<p>Scientists have used advanced CT scanning technology to crack the secret four-letter code of a '
                    'combination lock recovered from a shipwreck more than 400 years old.</p></body></html>')

    def test_written_out_and_impossible_dates(self):
        self.assertEqual(hooks.parse_date("December 5, 2026").date(), date(2026, 12, 5))
        self.assertEqual(hooks.parse_date("Saturday, December 5, 2026").date(), date(2026, 12, 5))
        self.assertTrue(hooks.same_day(hooks.parse_date("December 5, 2026"), DEC5, timezone(timedelta(hours=-5))))
        for bad in ("2026-02-30", "2026-02-30T10:00:00Z", "February 30, 2026", "Mon, 31 Feb 2026 10:00:00 +0000"):
            self.assertIsNone(hooks.parse_date(bad), bad)

    def test_sciencedaily_page_date_is_read_and_preferred_over_the_feed(self):
        facts = hooks.page_facts(self.SCIENCEDAILY)
        self.assertEqual(facts["dates"][0], "December 5, 2026")
        item = {"source": "ScienceDaily", "title": "Scientists finally crack the secret code of a 400-year-old shipwreck lock",
                "url": "https://www.sciencedaily.com/releases/2026/12/261201005910.htm",
                "summary": "Scientists have used advanced CT scanning technology to crack the secret four-letter code of a "
                           "combination lock recovered from a shipwreck more than 400 years old.",
                "published": hooks.parse_date("Sat, 05 Dec 2026 11:49:51 -0500"), "content": ""}
        rec = hooks.check_story(item, DEC5, fetcher=lambda url: (200, url, self.SCIENCEDAILY))
        self.assertTrue(rec["checked"], rec)
        self.assertFalse(any("feed date" in n for n in rec["notes"]), rec["notes"])
        # The page wins over the feed: a page dated the day before is not this day's story.
        earlier = self.SCIENCEDAILY.replace("December 5, 2026", "December 4, 2026")
        rec = hooks.check_story(item, DEC5, fetcher=lambda url: (200, url, earlier))
        self.assertFalse(rec["checks"]["dated_story_day"])

    def test_a_story_is_picked_on_the_day_its_publisher_wrote(self):
        base = "A long enough summary sentence about something calm and useful that happened in a town."
        # The Optimist Daily stamps its feed with its own midnight marked as UTC, and its page says the same
        # moment in Pacific time. Both say December 8, so it is a December 8 story.
        optimist = {"source": "The Optimist Daily", "title": "Largest wildlife crossing opens over a freeway",
                    "url": "https://www.optimistdaily.com/2026/12/crossing/", "summary": base,
                    "published": hooks.parse_date("Tue, 08 Dec 2026 00:00:55 +0000")}
        # NASA stamps real UTC: 02:03 on December 9 is 21:03 on December 8 in Florida, and its page says December 8.
        nasa = {"source": "NASA", "title": "Perseverance views layered slopes", "url": "https://science.nasa.gov/x/",
                "summary": base, "published": hooks.parse_date("Wed, 09 Dec 2026 02:03:37 +0000")}
        dec8, eastern = date(2026, 12, 8), timezone(timedelta(hours=-5))
        picked = hooks.select_candidates([optimist, nasa], dec8, tz=eastern, cleared={"The Optimist Daily", "NASA"})
        self.assertEqual({p["source"] for p in picked}, {"The Optimist Daily", "NASA"})
        page = ('<html><head><meta property="og:title" content="Largest wildlife crossing opens over a freeway">'
                '<meta property="article:published_time" content="2026-12-08T00:00:55-08:00"></head>'
                '<body><p>' + base + '</p></body></html>')
        rec = hooks.check_story(optimist, dec8, fetcher=lambda url: (200, url, page), tz=eastern)
        self.assertTrue(rec["checks"]["dated_story_day"], rec)
        self.assertTrue(rec["checked"], rec)

    def test_wordpress_post_tail_variants_are_cleaned(self):
        raw = ("<p>For most of its 75 years, the pageant had a strict idea of who could compete. A winner had to "
               "stay unmarried […]</p><p>The post <a href='https://x.example'>A first</a> first appeared on "
               "<a href='https://x.example'>Example: Making News</a>.</p>")
        self.assertEqual(text.clean_summary(raw),
                         "For most of its 75 years, the pageant had a strict idea of who could compete. A winner had to stay unmarried")


class SourceTermsTests(unittest.TestCase):
    """The head chef's hold on PR #834 (2026-12-05): a source is used only after its terms were read and
    quoted on the pull request and Josh cleared it. Until then its feed is not fetched and its stories
    are never used. NASA is the only source the hold does not cover."""

    BASE = "A long enough summary sentence about something calm and useful that happened in a town."
    NOT_CLEARED = ("Reasons to be Cheerful", "The Optimist Daily", "Good News Network", "ScienceDaily")
    SD_URL = "https://www.sciencedaily.com/releases/2026/12/261203000000.htm"
    SD_PAGE = ('<html><head><meta property="og:title" content="Sea grass meadow returns to a quiet bay">'
               '<meta property="og:description" content="Divers counted 1,000 new shoots in a quiet bay this autumn.">'
               '</head><body><dl><dt>Date:</dt><dd id="date_posted">December 3, 2026</dd></dl>'
               '<p>Divers counted 1,000 new shoots in a quiet bay this autumn, the researchers report.</p>'
               '<p>The meadow lies off the coast of Elmford, where divers from the Example Institute planted it.</p>'
               '</body></html>')

    def test_only_nasa_is_cleared_until_josh_clears_another_source(self):
        self.assertEqual(hooks.CLEARED_SOURCES, frozenset({"NASA"}))
        self.assertEqual({f.name for f in hooks.FEEDS}, set(self.NOT_CLEARED) | {"NASA"})
        self.assertFalse(any(f.cleared for f in hooks.FEEDS if f.name in self.NOT_CLEARED))
        # ScienceDaily's terms allow only its feed's headline and summary, so it is marked feed only.
        self.assertEqual(hooks.FEED_ONLY_SOURCES, frozenset({"ScienceDaily"}))

    def test_candidates_from_sources_not_cleared_are_skipped(self):
        titles = ("Sea grass meadow returns to a quiet bay", "Town library opens a workshop for old radios",
                  "Rangers count more cranes on the marsh", "Solar ferry finishes its first winter season",
                  "Small satellite maps water use on farms")
        items = [{"source": s, "title": t, "url": f"https://s{i}.example/x", "published": at_noon(DAY), "summary": self.BASE}
                 for i, (s, t) in enumerate(zip(self.NOT_CLEARED + ("NASA",), titles))]
        self.assertEqual([p["source"] for p in hooks.select_candidates(items, DAY)], ["NASA"])
        picked = hooks.select_candidates(items, DAY, cleared={"NASA", "ScienceDaily"})
        self.assertEqual(sorted(p["source"] for p in picked), ["NASA", "ScienceDaily"])

    def test_feeds_not_cleared_are_never_fetched(self):
        fetched, logs = [], []

        def feed_fetcher(url):
            fetched.append(url)
            return 200, url, RSS, "utf-8"

        items = hooks.load_feeds(log=logs.append, feed_fetcher=feed_fetcher)
        self.assertEqual(fetched, ["https://www.nasa.gov/news-release/feed/"])
        self.assertTrue(items)
        self.assertEqual({it["source"] for it in items}, {"NASA"})
        for name in self.NOT_CLEARED:
            self.assertTrue(any(name in line and "not fetched" in line for line in logs), (name, logs))

    def test_a_hand_picked_story_from_a_source_not_cleared_is_refused(self):
        def no_page(url):
            raise AssertionError(f"a page was fetched: {url}")

        with self.assertRaisesRegex(RuntimeError, "ScienceDaily.*not cleared"):
            hooks.gather(DAY, wanted_urls=[self.SD_URL], log=lambda *_: None,
                         feed_fetcher=lambda url: (200, url, RSS, "utf-8"), fetcher=no_page)

    def test_a_feed_only_source_gives_only_its_feed_headline_and_summary(self):
        item = {"source": "ScienceDaily", "title": "Sea grass meadow returns to a quiet bay", "url": self.SD_URL,
                "summary": "Divers counted 1,000 new shoots in a quiet bay this autumn.",
                "published": hooks.parse_date("Thu, 03 Dec 2026 10:00:00 -0500"), "content": ""}
        rec = hooks.check_story(item, DAY, fetcher=lambda url: (200, url, self.SD_PAGE))
        self.assertTrue(rec["checked"], rec)
        self.assertTrue(rec["feed_only"])
        self.assertEqual(rec["source_text"], item["title"] + "\n" + item["summary"])
        self.assertNotIn("description", rec)
        self.assertNotIn("Example Institute", rec["source_text"])
        self.assertEqual(rec["content"], "")
        # A source that is not feed only keeps its own feed's full text, but never the page's paragraphs and
        # never the page's description: the page is a check only, spoken words come only from the publisher's
        # own feed (judge review of PR #834, 2026-12-09; round 6).
        feed_text = "Divers from the Example Institute planted the meadow off the coast of Elmford."
        nasa = dict(item, source="NASA", url="https://www.nasa.gov/sea-grass/", summary="Divers counted a number of new shoots in a quiet bay.")
        rec = hooks.check_story(nasa, DAY, fetcher=lambda url: (200, url, self.SD_PAGE))
        self.assertFalse(rec["feed_only"])
        self.assertTrue(rec["checked"], rec)
        self.assertNotIn("Example Institute", rec["source_text"])
        self.assertNotIn("off the coast of Elmford, where", rec["source_text"])
        self.assertNotIn("Divers counted 1,000 new shoots in a quiet bay this autumn.", rec["source_text"])
        self.assertNotIn("description", rec)
        self.assertIn("Divers counted a number of new shoots in a quiet bay.", rec["source_text"])
        rec = hooks.check_story(dict(nasa, content=feed_text), DAY, fetcher=lambda url: (200, url, self.SD_PAGE))
        self.assertEqual(rec["content"], feed_text)
        self.assertIn(feed_text, rec["source_text"])
        self.assertNotIn("off the coast of Elmford, where", rec["source_text"])

    def test_the_model_never_gets_a_feed_only_story(self):
        stories = [dict(s, feed_only=(k == 0)) for k, s in enumerate(_stories())]
        self.assertEqual([s["url"] for s in ai_draft.stories_for_model(stories)],
                         [stories[1]["url"], stories[2]["url"]])
        logs = []
        with tempfile.TemporaryDirectory() as tmp:
            self.assertIsNone(ai_draft.draft(stories, DAY, Path(tmp), log=logs.append))
        self.assertTrue(any("feed" in line for line in logs), logs)


class DrafterSignInTests(unittest.TestCase):
    """The model drafter runs only on the official sign-in. A Claude Code settings file can bring in an API
    key of its own (apiKeyHelper, or an env block), so such a file keeps the drafter off."""

    PAID = ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "ANTHROPIC_BASE_URL",
            "CLAUDE_CODE_USE_BEDROCK", "CLAUDE_CODE_USE_VERTEX", "CLAUDE_CONFIG_DIR")

    @staticmethod
    def _signed_in(folder: Path) -> Path:
        """A profile with the CLI installed and the official sign-in's credentials file (empty stand-ins)."""
        (folder / ".local" / "bin").mkdir(parents=True)
        (folder / ".local" / "bin" / "claude.exe").write_bytes(b"")
        (folder / ".claude").mkdir()
        (folder / ".claude" / ".credentials.json").write_text("{}", encoding="utf-8")
        return folder / ".local" / "bin" / "claude.exe"

    def test_a_settings_file_that_could_bring_an_api_key_keeps_the_drafter_off(self):
        with tempfile.TemporaryDirectory() as tmp, mock.patch.dict(os.environ, {"USERPROFILE": tmp}):
            for name in self.PAID:
                os.environ.pop(name, None)
            exe = str(self._signed_in(Path(tmp)))
            self.assertEqual(ai_draft.claude_cli(), exe)
            settings = Path(tmp) / ".claude" / "settings.json"
            for risky in ({"apiKeyHelper": "XXXX"}, {"env": {"ANTHROPIC_API_KEY": "XXXX"}},
                          {"env": {"ANTHROPIC_AUTH_TOKEN": "XXXX"}}, {"env": {"ANTHROPIC_BASE_URL": "XXXX"}},
                          {"env": {"CLAUDE_CODE_USE_BEDROCK": "1"}}):
                settings.write_text(json.dumps(risky), encoding="utf-8")
                self.assertIsNone(ai_draft.claude_cli(), risky)
            settings.write_text("{not json", encoding="utf-8")
            self.assertIsNone(ai_draft.claude_cli())          # a file it cannot read keeps it off too
            settings.write_text(json.dumps({"env": {"DISABLE_TELEMETRY": "1"}, "theme": "dark"}), encoding="utf-8")
            self.assertEqual(ai_draft.claude_cli(), exe)

    def test_a_moved_config_folder_is_the_one_checked(self):
        with tempfile.TemporaryDirectory() as tmp, mock.patch.dict(os.environ, {"USERPROFILE": tmp}):
            for name in self.PAID:
                os.environ.pop(name, None)
            exe = str(self._signed_in(Path(tmp)))
            moved = Path(tmp) / "moved-config"
            moved.mkdir()
            os.environ["CLAUDE_CONFIG_DIR"] = str(moved)
            self.assertIsNone(ai_draft.claude_cli())          # no sign-in in the folder the CLI would use
            (moved / ".credentials.json").write_text("{}", encoding="utf-8")
            self.assertEqual(ai_draft.claude_cli(), exe)
            (moved / "settings.json").write_text(json.dumps({"apiKeyHelper": "XXXX"}), encoding="utf-8")
            self.assertIsNone(ai_draft.claude_cli())


class HandOffTests(unittest.TestCase):
    def test_checks_report_carries_the_video_hash(self):
        import hashlib
        from ynt import pipeline
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "v.mp4"
            p.write_bytes(b"not really a video" * 1000)
            self.assertEqual(pipeline.file_sha256(p), hashlib.sha256(p.read_bytes()).hexdigest())

    def test_a_run_that_hits_the_time_limit_ends_in_failed(self):
        sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
        import run_daily
        with tempfile.TemporaryDirectory() as tmp:
            out, log_path = Path(tmp) / "out" / "2026-12-08", Path(tmp) / "run.log"
            child = [sys.executable, "-c", "import time; time.sleep(60)"]
            t0 = datetime.now()
            rc = run_daily.run_episode(child, out, date(2026, 12, 8), log_path, limit=2)
            self.assertLess((datetime.now() - t0).total_seconds(), 40)
            self.assertNotEqual(rc, 0)
            failed = (out / "FAILED.txt").read_text(encoding="utf-8")
            self.assertIn("time limit", failed)
            self.assertFalse((out / "READY.txt").exists())
            ok = run_daily.run_episode([sys.executable, "-c", "pass"], Path(tmp) / "out2", date(2026, 12, 8), log_path, limit=30)
            self.assertEqual(ok, 0)
            self.assertFalse((Path(tmp) / "out2" / "FAILED.txt").exists())


# ---------- NASA's own release text from its feed (judge review of PR #834, 2026-12-09) ----------
#
# tests/fixtures holds a trimmed copy of NASA's news release feed as it stood at 05:53 UTC on 2026-12-09:
# eight items from story day 2026-12-08, each with its feed summary and the <p> and <figcaption> elements
# of its content:encoded, media contacts left out. Nothing here fetches anything.

FIXTURES = Path(__file__).resolve().parent / "fixtures"
NASA_FEED = FIXTURES / "nasa-news-release-feed-2026-12-09T0553Z-trimmed.xml"
DEC8 = date(2026, 12, 8)
EASTERN = timezone(timedelta(hours=-5))
GUARD_FILE = Path(__file__).resolve().parents[4] / ".githooks" / "pre-commit-canonical"


def _guard():
    return text.load_guard_regex(GUARD_FILE) if GUARD_FILE.exists() else None


def _nasa_items():
    return hooks.parse_feed(NASA_FEED.read_bytes(), "NASA")


def _nasa_item(words):
    return next(it for it in _nasa_items() if words in it["title"])


def _feed_page(item):
    """A stand-in for a story page that holds only what the feed itself says: the headline, the time and
    the summary. No description and no paragraphs of its own, so a replay reads nothing but the feed."""
    import html as _html
    return ('<html><head><meta property="og:title" content="' + _html.escape(item["title"]) + '">'
            '<meta property="article:published_time" content="' + item["published"].isoformat() + '"></head>'
            '<body><p>' + _html.escape(item["summary"]) + '</p></body></html>')


def _nasa_record(words):
    item = _nasa_item(words)
    return hooks.check_story(item, DEC8, fetcher=lambda url: (200, url, _feed_page(item)), tz=EASTERN)


def _flat(t):
    return " ".join((t or "").split())


def _sentence(rec, start):
    """The sentence of a record's feed text that begins with these words."""
    return next(s for p in rec["content"].split("\n") for s in text.sentences_of(p) if s.startswith(start))


def _replay(day, items, guard, need=5):
    """The hooks step as the pipeline runs it, with each page standing in from the feed alone."""
    cands = hooks.select_candidates(items, day, banned_re=guard, tz=EASTERN)
    checked = []
    for it in cands:
        rec = hooks.check_story(it, day, fetcher=lambda url, it=it: (200, url, _feed_page(it)), tz=EASTERN)
        if rec["checked"]:
            checked.append(rec)
            if len(checked) >= need:
                break
    return cands, checked


JUNK_WORDS = ("Min Read", "PIA2", "Credit", "this mosaic", "this close-up", "The panorama", "The image", "left,",
              "Written by", "Mission Overview", "Photojournal", "please enable JavaScript", "Figure A")


class NasaFeedTextTests(unittest.TestCase):
    def test_feed_paragraphs_are_real_paragraphs_not_svg_paths(self):
        # The feed's markup has svg <path> elements before its navigation links. The old pattern read
        # '<path' as a paragraph and kept the links as text.
        blog = _nasa_item("Hoofbeats")
        self.assertNotIn("Mission Overview", blog["content"])
        self.assertNotIn("Ingenuity Mars Helicopter", blog["content"])
        self.assertTrue(blog["content"].startswith("Written by Hayley"), blog["content"][:80])
        sw = _nasa_item("Space Weather")
        self.assertTrue(sw["content"].startswith("The first vendors to work with NASA"), sw["content"][:80])
        self.assertNotIn("Credit: NASA", sw["content"])      # a figcaption, not a paragraph

    def test_the_story_record_carries_the_feed_text_the_template_needs(self):
        item = _nasa_item("Space Weather")
        rec = _nasa_record("Space Weather")
        self.assertTrue(rec["checked"], rec)
        self.assertEqual(rec["content"], item["content"])
        self.assertIn("GDC Sword, will fly one spacecraft", rec["source_text"])
        self.assertGreater(len(rec["content"]), 1900)

    def test_the_template_reads_nasas_release_text_after_the_summary(self):
        rec = _nasa_record("Space Weather")
        leads = script._lead_sentences(rec, _guard())
        self.assertIn("The first phase of the mission to launch, GDC Sword, will fly one spacecraft on an "
                      "accelerated timeline to gather initial data for the mission.", leads)
        # Every line it may read is one whole sentence of NASA's own feed text, in NASA's order.
        feed = _flat(rec["summary"] + " " + rec["content"])
        positions = []
        for s in leads:
            self.assertIn(_flat(s), feed, s)
            positions.append(_flat(rec["content"]).find(_flat(s)))
        later = [p for p in positions if p >= 0]
        self.assertEqual(later, sorted(later))
        self.assertGreaterEqual(sum(script.word_count(s) for s in leads), 60)
        # The summary's sentence that stops mid-way is never read; its whole form in the release is.
        self.assertFalse(any(s.endswith("harmful") for s in leads))
        for s in leads:
            for junk in JUNK_WORDS:
                self.assertNotIn(junk, s)

    def test_italian_space_agency_and_imap_releases_give_whole_sentences(self):
        italian, imap = _nasa_record("Italian Space Agency"), _nasa_record("IMAP")
        lead_it = script._lead_sentences(italian, _guard())
        self.assertIn("NASA and ASI share a long-standing partnership in human spaceflight, science, and "
                      "exploration.", lead_it)
        lead_imap = script._lead_sentences(imap, _guard())
        self.assertTrue(any(s.startswith("Launched in 2025, IMAP charts the heliosphere") for s in lead_imap), lead_imap)
        for leads in (lead_it, lead_imap):
            self.assertTrue(leads)
            for s in leads:
                self.assertTrue(s.endswith("."), s)
                self.assertNotRegex(s, r"[\"“”!?]")
                for junk in JUNK_WORDS:
                    self.assertNotIn(junk, s)

    def test_what_comes_before_the_news_is_skipped(self):
        # As NASA's feed text runs before the news: reading time, the headline again, the image id, the
        # picture credit and the photojournal's navigation, then two lines that describe the picture.
        canyon = _nasa_record("Singing Canyon")
        before = ["2 Min Read", "NASA’s Perseverance Views Layered Slopes of ‘Singing Canyon’", "PIA26835",
                  "Credits: NASA/JPL-Caltech/ASU/MSSS/L. Mehall", "NASA/JPL-Caltech/ASU/MSSS/L. Mehall",
                  "Photojournal Navigation Science Photojournal NASA’s Perseverance Views… Photojournal Home "
                  "Photojournal Search Latest Content Galleries Feedback RSS About Downloads"]
        news = script.news_paragraphs(before + canyon["content"].split("\n"))
        self.assertTrue(news[0].startswith("Located south of the rover"), news[:2])
        self.assertEqual(script.news_paragraphs(canyon["content"])[0], news[0])
        # The photo caption of the Italian Space Agency release names who stands left in the picture.
        italian = _nasa_record("Italian Space Agency")
        caption = ("NASA Administrator Jared Isaacman, left, and Italian Space Agency (ASI) Special Commissioner and "
                   "Ambassador Mario Cospito, shake hands after signing an agreement for the Multi-Purpose "
                   "Habitation module, while Artemis III NASA astronauts Randy Bresnik, commander; and Andre "
                   "Douglas, mission specialist; Italian Ambassador to the United States, Marco Peronacci; "
                   "Artemis III ESA (European Space Agency) astronaut Luca Parmitano, pilot; and Artemis III NASA "
                   "astronaut Frank Rubio, mission specialist look on, Tuesday, Dec. 8, 2026 at the Embassy of "
                   "Italy in Washington.")
        news = script.news_paragraphs([caption, "Credit: NASA/Aubrey Gemignani"] + italian["content"].split("\n"))
        self.assertTrue(news[0].startswith("Marking the first major partnership agreement"), news[:1])
        sw = _nasa_record("Space Weather")
        news = script.news_paragraphs(["Credit: NASA"] + sw["content"].split("\n"))
        self.assertTrue(news[0].startswith("The first vendors to work with NASA"), news[:1])
        # A blog post: the byline goes, the news stays; and so does the navigation the old pattern kept.
        blog = _nasa_item("Hoofbeats")
        nav = ("Mission Overview Rover Components Mars Rock Samples Where is Perseverance? Ingenuity Mars "
               "Helicopter")
        news = script.news_paragraphs([nav] + blog["content"].split("\n"))
        self.assertTrue(news[0].startswith("In March of this year, Perseverance discovered stripes"), news[:1])
        imap = _nasa_record("IMAP")
        self.assertEqual(script.news_paragraphs(imap["content"]), imap["content"].split("\n"))

    def test_lines_that_point_at_a_picture_are_never_read(self):
        canyon, breccia = _nasa_record("Singing Canyon"), _nasa_record("Mafotini")
        for rec in (canyon, breccia):
            for s in script._lead_sentences(rec, _guard()):
                for junk in JUNK_WORDS:
                    self.assertNotIn(junk, s)
        self.assertIn("Located south of the rover’s current position outside the western rim of Jezero Crater, "
                      "Singing Canyon is one of Perseverance’s upcoming science stops.",
                      script._lead_sentences(canyon, _guard()))

    def test_feed_text_is_read_only_for_a_cleared_source_that_is_not_feed_only(self):
        rec = _nasa_record("Space Weather")
        own = _flat(rec["summary"])
        for source, feed_only in (("ScienceDaily", True), ("Reasons to be Cheerful", False), ("NASA", True),
                                  ("Example One", False)):
            other = dict(rec, source=source, feed_only=feed_only)
            for s in script._lead_sentences(other, _guard()):
                self.assertIn(_flat(s), own, (source, s))

    def test_nothing_after_the_end_mark_or_in_a_contact_line_is_read(self):
        # NASA releases end with '-end-' and then media contacts: names, phones and emails. The saved feed's
        # contacts are left out of the fixture; this one is a stand-in with the same shape.
        contact = "Jane Roe Goddard Space Flight Center, Greenbelt, Md. 555-555-0100 jane.roe@example.org"
        sw = _nasa_item("Space Weather")
        paras = "".join(f"<p>{p}</p>" for p in sw["content"].split("\n")[:3])
        rss = ('<?xml version="1.0"?><rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">'
               '<channel><item><title>NASA Selects First Vendors for Space Weather Constellation</title>'
               '<link>https://www.nasa.gov/x/</link><pubDate>Tue, 08 Dec 2026 21:00:31 +0000</pubDate>'
               '<description>x</description><content:encoded><![CDATA[' + paras + '<p>For more information, visit:</p>'
               '<p>-end-</p><p>' + contact + '</p>]]></content:encoded></item></channel></rss>').encode("utf-8")
        item = hooks.parse_feed(rss, "NASA")[0]
        self.assertIn("GDC Sword", item["content"])
        self.assertNotIn("Jane Roe", item["content"])
        # Without the end mark the template still never reads a contact line.
        rec = dict(_nasa_record("Space Weather"))
        rec["content"] += "\n" + contact
        rec["source_text"] += "\n" + contact
        for s in script._lead_sentences(rec, _guard()):
            self.assertNotIn("Jane Roe", s)
            self.assertNotIn("Greenbelt, Md.", s)

    def test_a_next_day_show_never_says_today_or_tomorrow_for_the_story_day(self):
        leads = script._lead_sentences(_nasa_record("Italian Space Agency"), _guard())
        self.assertFalse([s for s in leads if s.startswith("Today, 78 nations")], leads)
        self.assertTrue(any(s.startswith("The United States and Italy were among") for s in leads), leads)

    def test_lines_that_lean_back_or_tell_the_viewer_what_to_do_are_not_read(self):
        puzzler = _nasa_record("Satellite Puzzler")
        leads = script._lead_sentences(puzzler, _guard())
        self.assertFalse([s for s in leads if "zoom in" in s], leads)
        # The link cards at the end of a NASA blog post in the saved feed.
        blog = dict(_nasa_record("Hoofbeats"), source_text="Mars images, videos, resources, PDFs, toolkits")
        blog["content"] = ("In March of this year, Perseverance discovered stripes on several tiny grains.\n"
                           "Explore this collection of Mars images, videos, resources, PDFs, and toolkits.")
        blog["summary"] = ""
        self.assertEqual(script._lead_sentences(dict(blog, content=blog["content"].split("\n")[1]), None), [])

    def test_more_lines_from_nasas_feed_that_point_at_a_picture(self):
        # From NASA's feed between 2026-11-24 and 2026-12-07, replayed for the README.
        for line in ("NASA’s James Webb Space Telescope reveals the hot dust that makes up Cassiopeia A (Cas A) in this "
                     "high-resolution, mid-infrared image released on Nov. 23, 2026.",
                     "An expanse of stars gleams in a rainbow of colors in these NASA Hubble Space Telescope images of "
                     "the Milky Way.",
                     "A brilliant galaxy with a distinct galactic bar called NGC 4394 takes center stage in this NASA/ESA "
                     "Hubble Space Telescope image released Nov. 24, 2026.",
                     "NASA administrator Jared Isaacman presents one of the first images from NASA’s Nancy Grace Roman "
                     "Space Telescope to the American Geophysical Union (AGU) audience in this Dec. 7, 2026, photo.",
                     "The visualization shows the evolution of several Kelvin waves between April and November starting "
                     "in the eastern Pacific Ocean.",
                     "Astronaut photograph ISS075-E-267074 was acquired on November 13, 2026, with an iPhone 17 Pro Max "
                     "back triple camera."):
            self.assertFalse(script._speakable(line, {"source": "NASA", "source_text": line}, None), line)
        for line in ("Roman launched Aug. 30, beginning a journey to explore the mysteries of dark energy, dark matter, "
                     "and other worlds at massive scale and speed.",
                     "The new ENA maps revealed a never-before-seen wispy structure in the heliosphere called the filament."):
            self.assertTrue(script._speakable(line, {"source": "NASA", "source_text": line}, None), line)

    def test_a_heading_glued_onto_the_summary_is_read_as_the_release_writes_it(self):
        # NASA's feed summary of 2026-12-01 runs the page's heading into its first sentence; the release's
        # own paragraph has the sentence alone.
        rec = {"source": "NASA", "feed_only": False,
               "title": "What’s Up: December 2026 Skywatching Tips from NASA",
               "summary": "A Spacecraft Visit, a Meteor Shower, and a Supermoon Europa Clipper swings past Earth, the "
                          "Geminids meteor shower peaks under dark skies, and a supermoon closes out the year. "
                          "Skywatching Highlights Transcript A spacecraft bound for Jupiter swings by Earth, one of the "
                          "year’s best meteor showers lights up the night, and a supermoon closes",
               "content": "Europa Clipper swings past Earth, the Geminids meteor shower peaks under dark skies, and a "
                          "supermoon closes out the year.\nA spacecraft bound for Jupiter swings by Earth, one of the "
                          "year’s best meteor showers lights up the night, and a supermoon closes out the year."}
        rec["source_text"] = "\n".join((rec["title"], rec["summary"], rec["content"]))
        leads = script._lead_sentences(rec, None)
        self.assertEqual(leads[0], "Europa Clipper swings past Earth, the Geminids meteor shower peaks under dark "
                                   "skies, and a supermoon closes out the year.")
        self.assertFalse([s for s in leads if s.startswith("A Spacecraft Visit")], leads)

    def test_listings_and_captions_written_as_sentences_are_not_read(self):
        for line in ("American Geophysical Union (AGU) 2026 Join NASA in the Exhibit Hall (Booth #525) for Hyperwall "
                     "Storytelling by NASA experts.",
                     "The Dark Sky Wheel, showing the constellation Orion at six different limiting magnitudes."):
            self.assertFalse(script._speakable(line, {"source": "NASA", "source_text": line}, None), line)

    def test_a_time_of_day_does_not_end_a_sentence(self):
        line = ("The spacecraft is scheduled to be captured at approximately 2:35 a.m. Tuesday, Dec. 1, using the "
                "station’s Canadarm2 robotic arm. NASA astronauts Jessica Watkins and Luke Delaney will operate the "
                "arm from aboard the station.")
        self.assertEqual(text.sentences_of(line)[0], "The spacecraft is scheduled to be captured at approximately "
                         "2:35 a.m. Tuesday, Dec. 1, using the station’s Canadarm2 robotic arm.")
        self.assertEqual(len(text.sentences_of("It launched at 10:47 a.m. EST Sunday. It flew at 5:03 p.m. Nepal "
                                               "Standard Time.")), 2)

    def test_an_astronomy_picture_of_the_day_is_not_a_story(self):
        apod = {"source": "NASA", "title": "APOD: 2026 November 26 – Eye in the Sky: The Milky Way over Lençóis",
                "url": "https://science.nasa.gov/image-article/apod-2026-november-26-eye-in-the-sky-the-milky-way-over-lencois/",
                "summary": "", "feed_only": False,
                "content": "Explanation: Beauty is in the eye of the beholder. And there is much to behold in today’s "
                           "featured image . The Milky Way shines bright in the sky of Brazil , over the white sand "
                           "dunes and dark lagoons of Lençóis Maranhenses National Park . We can see different parts of "
                           "the Milky Way as it apparently rotates in the sky every night and throughout the year."}
        apod["source_text"] = apod["title"] + "\n" + apod["content"]
        self.assertEqual(script._lead_sentences(apod, None), [])
        draft = script.draft_template([apod] + _stories(), DAY)
        self.assertNotIn(apod["url"], draft["story_urls"])
        self.assertNotIn(apod["url"], [s["url"] for s in ai_draft.stories_for_model([apod] + _stories())])

    def test_topics_the_show_leaves_alone_are_checked_line_by_line(self):
        # The headline and summary of a release can be clear while a line deep in its text is not.
        rec = dict(_nasa_record("Space Weather"))
        line = "The research could lead to new cancer treatments for astronauts and for people on Earth."
        rec["content"] = line + "\n" + rec["content"]
        rec["source_text"] += "\n" + line
        self.assertNotIn(line, script._lead_sentences(rec, _guard()))

    def test_stories_with_more_to_say_come_before_thin_ones(self):
        guard = _guard()
        _cands, checked = _replay(DEC8, _nasa_items(), guard)
        draft = script.draft_template(checked, DEC8, guard)
        self.assertNotIn("Satellite Puzzler", " ".join(draft["labels"]))
        self.assertIn("NASA Selects First Vendors for Space Weather Constellation", draft["labels"])

    def test_replay_of_story_day_december_8_from_nasas_feed_alone(self):
        guard = _guard()
        cands, checked = _replay(DEC8, _nasa_items(), guard)
        self.assertTrue(all(c["source"] == "NASA" for c in cands))
        self.assertGreaterEqual(len(checked), 3)
        draft = script.draft_template(checked, DEC8, guard)
        self.assertIsNotNone(draft)
        used = _in_draft_order(draft, checked)
        self.assertEqual(script.gate_script(draft, used, DEC8, guard), [])
        self.assertEqual(draft["drafted_by"], "template")
        self.assertGreaterEqual(script.total_words(draft["sentences"]), script.MIN_WORDS)
        self.assertLessEqual(script.estimate_seconds(draft["sentences"]), script.PLAN_SECONDS)
        for s in draft["sentences"][1:-1]:
            st = used[s["story"] - 1]
            headline = script.headline_label(st["title"]).rstrip(" .:;,-") + "."
            self.assertTrue(s["text"] == headline or _flat(s["text"]) in _flat(st["summary"] + " " + st["content"]),
                            s["text"])
            for junk in JUNK_WORDS:
                self.assertNotIn(junk, s["text"])
        self.assertEqual(draft["labels"], [script.headline_label(st["title"]) for st in used])


class ModelLabelTests(unittest.TestCase):
    """Judge review of PR #834, 2026-12-09: a model draft's labels were checked only for names and numbers,
    so labels that reverse the stories passed every gate and became the episode's title."""

    FALSE = ("NASA drops Rocket Lab from Space Weather Constellation", "Italian Space Agency quits NASA Moon Base")

    def _stories(self):
        return [_nasa_record("Space Weather"), _nasa_record("Italian Space Agency")]

    def _reply(self, stories, labels):
        sw, it = stories
        lines = [_sentence(sw, "The first vendors to work with"), _sentence(sw, "The first phase of the mission"),
                 _sentence(it, "NASA Administrator Jared Isaacman and ASI"),
                 _sentence(it, "Through the agreement for the Multi-Purpose")]
        sents = [{"story": 0, "text": script.intro_line(2, DEC8)}]
        sents += [{"story": k, "text": line, "source": line} for k, line in zip((1, 1, 2, 2), lines)]
        sents += [{"story": 0, "text": script.OUTRO_LINE}]
        return json.dumps({"sentences": sents, "labels": list(labels), "title": self.FALSE[0],
                           "thumb_text": self.FALSE[1]})

    def test_reversed_labels_never_reach_the_screen_or_the_title(self):
        stories = self._stories()
        draft = ai_draft.parse_claude_reply(self._reply(stories, self.FALSE), stories, DEC8)
        self.assertEqual(draft["labels"], [script.headline_label(st["title"]) for st in stories])
        self.assertEqual(script.gate_script(draft, stories, DEC8, _guard()), [])
        title = script.build_title(draft, DEC8)
        description = script.build_description(draft, stories, DEC8, "Kokoro-82M (af_heart), local")
        thumb = draft.get("thumb_text") or draft["labels"][0]
        self.assertTrue(title.startswith("NASA Selects First Vendors for Space Weather Constellation"), title)
        for false in self.FALSE:
            self.assertNotIn(false, draft["labels"])
            self.assertNotIn(false, title)
            self.assertNotIn(false, description)
            self.assertNotEqual(thumb, false)

    def test_the_gate_refuses_a_model_draft_whose_labels_are_not_the_headlines(self):
        stories = self._stories()
        draft = ai_draft.parse_claude_reply(self._reply(stories, self.FALSE), stories, DEC8)
        forged = dict(draft, labels=list(self.FALSE))
        problems = script.gate_script(forged, stories, DEC8, _guard())
        self.assertEqual(len([p for p in problems if "headline" in p]), 2, problems)

    def test_a_story_whose_headline_is_over_the_label_cap_never_goes_to_the_model(self):
        sw, it = self._stories()
        long = dict(sw, title="NASA " + " ".join(["very"] * 18) + " long headline about space weather",
                    url="https://www.nasa.gov/news-release/long/")
        self.assertGreater(len(script.headline_label(long["title"])), script.LABEL_MAX)
        self.assertEqual([s["url"] for s in ai_draft.stories_for_model([long, sw, it])], [sw["url"], it["url"]])


class DrafterLogTests(unittest.TestCase):
    """Judge review of PR #834, 2026-12-09: a drafter that failed left no reason in the log."""

    def _run(self, returncode, stdout, stderr):
        logs = []
        done = subprocess.CompletedProcess(args=["claude.exe"], returncode=returncode, stdout=stdout, stderr=stderr)
        stories = [_nasa_record("Space Weather"), _nasa_record("Italian Space Agency")]
        with tempfile.TemporaryDirectory() as tmp, \
                mock.patch.object(ai_draft, "claude_cli", return_value="claude.exe"), \
                mock.patch.object(ai_draft.subprocess, "run", return_value=done):
            draft = ai_draft.draft(stories, DEC8, Path(tmp), log=logs.append)
        return draft, "\n".join(logs)

    def test_a_cli_that_exits_non_zero_logs_its_first_error_line(self):
        draft, logged = self._run(1, "API Error: 401 authentication failed\nsecond line\n",
                                  "\n   \nInvalid API key · Please run /login\nmore detail\n")
        self.assertIsNone(draft)
        self.assertIn("Invalid API key · Please run /login", logged)
        self.assertIn("API Error: 401 authentication failed", logged)
        self.assertNotIn("more detail", logged)
        self.assertNotIn("second line", logged)
        self.assertIn("exit 1", logged)

    def test_other_output_of_a_failed_cli_is_not_logged_and_keys_are_masked(self):
        # A short stand-in shaped like a key, too short for the repo's secret scanner to mistake for one.
        draft, logged = self._run(2, '{"sentences": [], "labels": ["model words"]}',
                                  "error: key sk-test12345678 was refused\n")
        self.assertIsNone(draft)
        self.assertNotIn("model words", logged)
        self.assertNotIn("test12345678", logged)
        self.assertIn("error: key XXXX was refused", logged)


# ---------- round 6: the story's own NASA text, and only that (judge review of PR #834 head, 2026-12-09) ----------

RELATED_FIXTURE = FIXTURES / "nasa-news-release-feed-2026-12-09T0553Z-related-blocks.xml"
NOV30 = date(2026, 11, 30)
DEC1 = date(2026, 12, 1)


def _related_items():
    return hooks.parse_feed(RELATED_FIXTURE.read_bytes(), "NASA")


def _related_item(words):
    return next(it for it in _related_items() if words in it["title"])


def _other_articles_text(words):
    """The excerpts of OTHER articles that NASA's markup puts after the story, read from the fixture's raw
    content:encoded: every <p> after the related-content marker."""
    import xml.etree.ElementTree as ET
    root = ET.fromstring(RELATED_FIXTURE.read_bytes())
    for it in root.iter("item"):
        if words in it.findtext("title"):
            raw = it.findtext("{http://purl.org/rss/1.0/modules/content/}encoded")
            start = min(i for i in (raw.find("hds-content-lists"), raw.find("hds-related-articles")) if i >= 0)
            return [text.clean_html(x) for x in __import__("re").findall(r"<p\b[^>]*>(.*?)</p>", raw[start:], 16)
                    if len(text.clean_html(x)) > 30]
    raise AssertionError(words)


class OnlyTheStorysOwnTextTests(unittest.TestCase):
    def test_the_fixture_really_has_other_articles_after_the_story(self):
        for words, at_least in (("Alpenglow", 5), ("Shades of Autumn", 5), ("Medical Research", 1)):
            others = _other_articles_text(words)
            self.assertGreaterEqual(len(others), at_least, (words, others))

    def test_earth_observatory_items_stop_at_their_you_may_also_be_interested_in_list(self):
        for words in ("Alpenglow", "Shades of Autumn"):
            item = _related_item(words)
            for other in _other_articles_text(words):
                self.assertNotIn(other, item["content"], (words, other))
            self.assertNotIn("Stay up-to-date with the latest content from NASA", item["content"])
        # What the story itself says stays, credit line included.
        alp = _related_item("Alpenglow")
        self.assertIn("Astronaut photograph ISS075-E-267074 was acquired on November 13, 2026", alp["content"])
        self.assertIn("Story by Adam Voiland.", alp["content"])
        self.assertIn("NASA Earth Observatory image by Lauren Dauphin", _related_item("Shades of Autumn")["content"])
        self.assertGreaterEqual(len(alp["content"].split("\n")), 3)

    def test_items_that_end_with_an_explore_more_block_stop_there_too(self):
        item = _related_item("Medical Research")
        self.assertIn("BridgeRNA is the latest in a series", item["content"])
        for other in _other_articles_text("Medical Research"):
            self.assertNotIn(other, item["content"])
        self.assertNotIn("New Zealanders", item["content"])

    def test_every_block_nasa_uses_to_point_at_other_articles_ends_the_text(self):
        story = "<p>The first paragraph of the release says something whole and true.</p>"
        other = "<p>An excerpt of another article that is long enough to be a paragraph.</p>"
        blocks = {
            "content list div": '<div class="hds-content-lists margin-y-3"><h2>x</h2>' + other + "</div>",
            "content list wrapper": '<div id="" class="hds-content-lists-inner hds-module">' + other + "</div>",
            "related articles section": '<section class="hds-related-articles padding-x-0">' + other + "</section>",
            "heading you may also": "<h2 class='x'>You may also be interested in:</h2>" + other,
            "heading explore more": "<h2>Explore More</h2>" + other,
            "heading more stories": "<h3>More Stories</h3>" + other,
            "heading related articles": "<h3>Related Articles</h3>" + other,
            "heading latest news": "<h2>Latest News</h2>" + other,
        }
        for name, block in blocks.items():
            got = hooks.paragraphs(story + "\n" + block + "\n" + story.replace("first", "second"))
            self.assertEqual(got, ["The first paragraph of the release says something whole and true."], name)
        # No block, nothing cut; a word of the kind inside a story's own paragraph is not a block.
        plain = story + "<p>Read more about the related articles and more stories in the mission archive.</p>"
        self.assertEqual(len(hooks.paragraphs(plain)), 2)

    def test_november_30_no_longer_speaks_another_articles_sentence(self):
        items = _related_items()
        guard = _guard()
        cands, checked = _replay(NOV30, items, guard)
        self.assertTrue(any("Alpenglow" in c["title"] for c in cands), cands)
        rec = next(r for r in checked if "Alpenglow" in r["title"])
        leads = script._lead_sentences(rec, guard)
        self.assertTrue(leads)
        own = _flat(rec["summary"] + " " + rec["content"])
        others = " ".join(_flat(x) for x in _other_articles_text("Alpenglow") + _other_articles_text("Shades of Autumn")
                          + _other_articles_text("Medical Research"))
        for s in leads:
            self.assertIn(_flat(s), own, s)
            self.assertNotIn(_flat(s), others, s)
        # The sentences the first build read as the story's own, which are another article's excerpts.
        for borrowed in ("For many astronauts, the spectacular sight of lightning stands out",
                         "A bright lens of anorthosite", "The tilt in Earth’s axis of rotation"):
            self.assertFalse([s for s in leads if borrowed in s], leads)
            self.assertNotIn(borrowed, rec["source_text"])

    def test_the_model_brief_never_holds_another_articles_text(self):
        rec = _nasa_like_record("Alpenglow", NOV30)
        brief = ai_draft.claude_brief([rec], NOV30)
        for other in _other_articles_text("Alpenglow"):
            self.assertNotIn(other, brief)
        self.assertNotIn("For many astronauts, the spectacular sight of lightning", brief)

    def test_a_heading_inside_an_open_paragraph_is_a_break_not_part_of_the_next_sentence(self):
        # NASA's markup, as the feed gives it: a <p> left open, then the heading, then the paragraph.
        raw = ('<p class="wp-block-paragraph">Low-intensity fires creeping along the surface can fall below their detection '
               'thresholds. </p>\n<p class="wp-block-paragraph">\n<h3 class="wp-block-heading">Supplementing the Algorithm </h3>\n'
               '<p class="wp-block-paragraph">Thousands of miles away, at NASA\u2019s Goddard Space Flight Center in '
               'Maryland, scientists are hand-checking satellite data. </p>')
        got = hooks.paragraphs(raw)
        self.assertEqual(got[-1], "Thousands of miles away, at NASA\u2019s Goddard Space Flight Center in Maryland, "
                                  "scientists are hand-checking satellite data.")
        self.assertFalse([g for g in got if "Supplementing" in g], got)


def _nasa_like_record(words, day):
    item = _related_item(words)
    return hooks.check_story(item, day, fetcher=lambda url: (200, url, _feed_page(item)), tz=EASTERN)


class PageIsACheckOnlyTests(unittest.TestCase):
    PAGE_DESC = "Researchers at the example station recorded a rare event on the glacier in November."

    def _page(self, item, desc):
        import html as _html
        return ('<html><head><meta property="og:title" content="' + _html.escape(item["title"]) + '">'
                '<meta property="og:description" content="' + _html.escape(desc) + '">'
                '<meta property="article:published_time" content="' + item["published"].isoformat() + '"></head>'
                '<body><p>' + _html.escape(item["summary"]) + '</p></body></html>')

    def _record(self, desc=None):
        item = _nasa_item("Space Weather")
        rec = hooks.check_story(item, DEC8, fetcher=lambda url: (200, url, self._page(item, desc or self.PAGE_DESC)), tz=EASTERN)
        self.assertTrue(rec["checked"], rec)
        return rec

    def test_the_pages_description_is_not_in_the_record_or_the_source_text(self):
        rec = self._record()
        self.assertNotIn("description", rec)
        self.assertNotIn(self.PAGE_DESC, rec["source_text"])
        self.assertNotIn("glacier", rec["source_text"])

    def test_the_template_never_reads_the_pages_description(self):
        rec = self._record()
        # Even a record that still carried one (an older file, a hand-made dict) is not read from it.
        stale = dict(rec, description=self.PAGE_DESC, source_text=rec["source_text"] + "\n" + self.PAGE_DESC)
        for story in (rec, stale):
            self.assertFalse([s for s in script._lead_sentences(story, _guard()) if "glacier" in s])

    def test_the_model_is_never_sent_the_pages_description(self):
        rec = self._record()
        brief = ai_draft.claude_brief([rec], DEC8)
        self.assertNotIn("glacier", brief)
        self.assertIn("SOURCE TEXT", brief)

    def test_the_description_still_serves_the_house_rule_check(self):
        item = _nasa_item("Space Weather")
        rec = hooks.check_story(item, DEC8, fetcher=lambda url: (200, url, self._page(item, "A school for young readers opens its doors.")), tz=EASTERN)
        self.assertFalse(rec["checks"]["house_rule_clear"], rec)


class PictureLinesTests(unittest.TestCase):
    POINTS_AT_A_PICTURE = (
        "Snow covered the ridges of the Southern Alps in the Landsat images above, taken on two days.",
        "The park draws visitors to its visitor center (above) throughout the autumn season.",
        "Above is one such spectrum, recorded by the instrument during its first month of work.",
        "Below is the same stretch of river, seen a week after the water had reached its peak.",
        "Clouds covered much of the plain in the center of the above region during the pass.",
        "The tallest peaks stand along the northern edge of the lake (below) for many miles.",
        "The smoke plume drifted west over the photo below and out across the open sea.",
        "The fires burned across the region below for most of the week, the agency said.",
        "Crews cleared the roads across the map above before the storm reached the coast.",
        "Water filled the channels in the view above after several days of heavy rain.",
        "The deepest layers show up in the panel below as a band of darker material.",
        "Heavy rain fell on the image above during the first week of the month.",
    )
    NOT_A_PICTURE = (
        "Snow fell above 3,000 meters on the highest peaks of the range during the storm.",
        "Temperatures stayed below freezing across the plateau for most of the week in November.",
        "The rover climbed to a ridge above the crater floor and studied its layered rocks closely.",
    )

    def test_lines_that_point_at_a_picture_above_or_below_are_not_spoken(self):
        for line in self.POINTS_AT_A_PICTURE:
            self.assertTrue(script._PICTURE_RE.search(line), line)
            self.assertFalse(script._speakable(line, {"source_text": line}, None), line)

    def test_lines_that_only_use_above_or_below_as_a_measure_are_still_spoken(self):
        for line in self.NOT_A_PICTURE:
            self.assertFalse(script._PICTURE_RE.search(line), line)
            self.assertTrue(script._speakable(line, {"source_text": line}, None), line)

    def test_a_paragraph_that_opens_on_a_picture_above_is_not_news(self):
        self.assertTrue(script._not_news("Above is one such spectrum, recorded by the instrument in its first month."))


class MedicalAndHealthTests(unittest.TestCase):
    def test_medical_and_health_word_forms_are_avoided(self):
        for blob in ("NASA Launches Foundation Model to Support Medical Research", "improve health outcomes in space",
                     "Healthcare on the station", "a healthier crew", "the clinic opens", "physicians and doctors", "a nurse on board",
                     "biomedical research", "illness among the crew", "pharmaceutical tests", "wellness checks"):
            self.assertTrue(hooks.AVOID_RE.search(blob), blob)
        for blob in ("Sea grass shoots return to the bay", "A wealth of data from the stealth jet", "Satellites map water use"):
            self.assertIsNone(hooks.AVOID_RE.search(blob), blob)

    def test_the_december_1_medical_research_item_is_not_a_candidate(self):
        item = _related_item("Medical Research")
        self.assertEqual(item["title"], "NASA Launches Foundation Model to Support Medical Research")
        self.assertEqual(hooks.select_candidates([item], DEC1, banned_re=_guard(), tz=EASTERN), [])
        # The same item with its medical words taken out of the headline and summary is a candidate, so the
        # words are what skip it.
        plain = dict(item, title="NASA Launches a Foundation Model for Biology",
                     summary="Scientists at NASA have created BridgeRNA, an open-source machine learning model trained on biological data.")
        self.assertEqual(len(hooks.select_candidates([plain], DEC1, banned_re=_guard(), tz=EASTERN)), 1)

    def test_the_readme_promise_matches_the_code(self):
        readme = (Path(__file__).resolve().parents[1] / "README.md").read_text(encoding="utf-8")
        self.assertIn("medical and health claims", readme)


class ShowLinesAndDescriptionTests(unittest.TestCase):
    def test_the_outro_promises_no_episode_for_tomorrow(self):
        self.assertEqual(script.OUTRO_LINE, "Links to every source are in the description.")
        self.assertNotIn("tomorrow", script.OUTRO_LINE.lower())
        self.assertIn("Links to every source are in the description.", script.show_lines(3, DAY))
        self.assertNotIn("See you tomorrow.", script.show_lines(3, DAY))
        draft = script.draft_template(_stories(), DAY)
        self.assertEqual(draft["sentences"][-1], {"story": 0, "text": script.OUTRO_LINE})
        self.assertFalse(script.gate_script(draft, _in_draft_order(draft, _stories()), DAY, None))

    def test_the_old_outro_is_no_longer_a_show_line(self):
        draft = script.draft_template(_stories(), DAY)
        old = dict(draft, sentences=draft["sentences"][:-1] + [{"story": 0, "text": "Links to every source are in the description."},
                                                                {"story": 0, "text": "See you tomorrow."}])
        self.assertTrue(any("show's own lines" in p for p in script.gate_script(old, _in_draft_order(draft, _stories()), DAY, None)))

    def test_the_description_credits_nasa_with_the_feed_headline_and_the_story_link(self):
        rec = _nasa_like_record("Alpenglow", NOV30)
        rec["page_title"] = "Alpenglow Bathes Himalayas in Gold - NASA Science"
        script_ = {"labels": [script.headline_label(rec["title"])]}
        desc = script.build_description(script_, [rec], NOV30, "Kokoro-82M (af_heart), local")
        lines = desc.split("\n")
        i = lines.index("1. Alpenglow Bathes Himalayas in Gold")
        self.assertEqual(lines[i + 1], "Source: NASA")
        self.assertEqual(lines[i + 2], rec["url"])
        self.assertNotIn("NASA, ", desc)
        self.assertNotIn("NASA Science", desc)
        self.assertEqual(script.gate_public_text("Alpenglow Bathes Himalayas in Gold", desc, [rec], _guard()), [])

    def test_a_headline_with_an_exclamation_mark_or_quotes_is_the_label_in_the_description(self):
        story = {"source": "NASA", "title": 'Webb "Sees" It All!', "url": "https://www.nasa.gov/x/", "page_title": "Webb | NASA"}
        desc = script.build_description({"labels": ["x"]}, [story], DAY)
        self.assertIn("1. Webb Sees It All", desc)
        self.assertNotIn("Webb | NASA", desc)
        self.assertNotIn('"', desc.split("Source:")[0])


# ---------- round 7: blocks that point at other pages (judge review of PR #938, 2026-12-10) ----------

LINKS_FIXTURE = FIXTURES / "nasa-news-release-feed-saved-pages-related-links.xml"
DEC7 = date(2026, 12, 7)
NOV23 = date(2026, 11, 23)


def _links_item(words):
    return next(it for it in hooks.parse_feed(LINKS_FIXTURE.read_bytes(), "NASA") if words in it["title"])


def _links_record(words, day):
    item = _links_item(words)
    return hooks.check_story(item, day, fetcher=lambda url: (200, url, _feed_page(item)), tz=EASTERN)


def _paragraphs_after_the_story(words):
    """Every <p> and card heading in the fixture's raw markup from the first link block on: what NASA's
    markup puts after the story and what points at other pages."""
    import re as _re
    import xml.etree.ElementTree as ET
    for it in ET.fromstring(LINKS_FIXTURE.read_bytes()).iter("item"):
        if words in it.findtext("title"):
            raw = it.findtext("{http://purl.org/rss/1.0/modules/content/}encoded")
            start = _re.search(r"hds-featured-link-list", raw).start()
            return [text.clean_html(x) for x in _re.findall(r"<p\b[^>]*>(.*?)</p>", raw[start:], _re.S | _re.I)
                    if len(text.clean_html(x)) > 30]
    raise AssertionError(words)


class LinkBlocksAreNotTheStorysTextTests(unittest.TestCase):
    def test_the_fixture_really_has_text_that_points_at_other_pages(self):
        for words, at_least in (("Skywatching", 2), ("Orion Nebula", 5), ("Supernova Dust", 4)):
            self.assertGreaterEqual(len(_paragraphs_after_the_story(words)), at_least, words)

    def test_the_december_1_skywatching_item_has_no_night_sky_network_or_card_text(self):
        item = _links_item("Skywatching")
        for gone in ("Night Sky Network", "Expert skywatching tips", "nationwide coalition", "Learn More"):
            self.assertNotIn(gone, item["content"], gone)
        for other in _paragraphs_after_the_story("Skywatching"):
            self.assertNotIn(other, item["content"], other)
        self.assertIn("Geminids peak overnight between December 13th and 14th", item["content"])
        self.assertIn("Europa Clipper is scheduled to arrive at Jupiter in 2030", item["content"])

    def test_the_december_1_model_brief_holds_none_of_it(self):
        rec = _links_record("Skywatching", DEC1)
        self.assertTrue(rec["checked"], rec)
        brief = ai_draft.claude_brief([rec], DEC1)
        for gone in ("Night Sky Network", "Expert skywatching tips", "nationwide coalition"):
            self.assertNotIn(gone, rec["source_text"], gone)
            self.assertNotIn(gone, brief, gone)
        for other in _paragraphs_after_the_story("Skywatching"):
            self.assertNotIn(other, brief, other)

    def test_a_december_7_roman_item_has_no_related_multimedia_blurbs(self):
        item = _links_item("Orion Nebula")
        for other in _paragraphs_after_the_story("Orion Nebula"):
            self.assertNotIn(other, item["content"], other)
        for gone in ("previously uncatalogued spiral galaxy", "Herbig-Haro jets emanating", "Dive into Roman",
                     "HOPS 99", "Who is Nancy Grace Roman"):
            self.assertNotIn(gone, item["content"], gone)
        self.assertIn("Imaging the Orion Nebula", item["content"])
        rec = _links_record("Orion Nebula", DEC7)
        self.assertTrue(rec["checked"], rec)
        for s in script._lead_sentences(rec, _guard()):
            self.assertNotIn("uncatalogued", s)
            self.assertNotIn("Herbig-Haro", s)
        self.assertNotIn("uncatalogued", ai_draft.claude_brief([rec], DEC7))

    def test_the_november_23_webb_item_has_no_premier_observatory_card_or_read_more_links(self):
        item = _links_item("Supernova Dust")
        for gone in ("Webb is the premier observatory", "Read more:", "Explore more:", "More Webb:", "Related Links"):
            self.assertNotIn(gone, item["content"], gone)
        self.assertIn("Webb data supports a scenario", item["content"])
        rec = _links_record("Supernova Dust", NOV23)
        self.assertTrue(rec["checked"], rec)
        self.assertNotIn("premier observatory", rec["source_text"])
        self.assertNotIn("Read more", ai_draft.claude_brief([rec], NOV23))

    def test_every_other_block_nasa_uses_to_point_at_other_pages_ends_the_text(self):
        story = "<p>The first paragraph of the release says something whole and true.</p>"
        other = "<p>An excerpt of another page that is long enough to be a paragraph.</p>"
        blocks = {
            "featured link list": '<div id="" class="hds-featured-link-list bg-spacesuit-white hds-module wp-block-nasa-blocks-featured-link-list">' + other + "</div>",
            "featured link list by block class": '<div class="wp-block-nasa-blocks-featured-link-list">' + other + "</div>",
            "topic cards": '<div class="hds-topic-cards nasa-gb-align-full wp-block-nasa-blocks-topic-cards">' + other + "</div>",
            "topic cards by block class": '<div class="wp-block-nasa-blocks-topic-cards">' + other + "</div>",
            "related links heading": '<h2 id="h-related-information" class="wp-block-heading">Related Links</h2>' + other,
            "related multimedia heading": '<h2 class="heading-22">\n\t\t\t\tRelated Multimedia\t\t\t</h2>' + other,
            "related topics heading": "<h2>Related Topics</h2>" + other,
            "related links and documents": '<h2 class="heading-14">Related Links and Documents</h2>' + other,
            "learn more and get involved": '<h2 class="heading-22">\n\t\t\t\tLearn More and Get Involved\t\t\t</h2>' + other,
            "discover more topics": "<h2>Discover More Topics From NASA</h2>" + other,
            "discover more from": "<h2>Discover More from NASA Earth Science</h2>" + other,
            "details footer": '<h2 class="heading-14">Details</h2>' + other,
        }
        for name, block in blocks.items():
            got = hooks.paragraphs(story + "\n" + block + "\n" + story.replace("first", "second"))
            self.assertEqual(got, ["The first paragraph of the release says something whole and true."], name)
        # A word of the kind inside the story's own paragraph is not a block.
        plain = story + "<p>Learn more about the related links and discover more topics in the mission archive.</p>"
        self.assertEqual(len(hooks.paragraphs(plain)), 2)


class PictureLinesRoundSevenTests(unittest.TestCase):
    POINTS_AT_A_PICTURE = (
        "NASA's Perseverance Mars rover captured this movie showing the landscape where it set the record.",
        "The rover recorded a short clip of the dust devil crossing the plain near the crater rim.",
        "Footage from the camera shows the first stage falling away from the rocket over the ocean.",
        "Warm spots appear across the burned area (blue dots below) after the fires moved through.",
        "The hottest fires burned along the ridge (red dots above) on the night of the pass.",
    )
    CREDIT_LINES = (
        "NASA Earth Observatory images by Lauren Dauphin, using Landsat data from the U.S. Geological Survey.",
        "NASA Earth Observatory image by Wanmei Liang, using data from the Landsat Surface Reflectance product.",
    )
    COMMANDS = (
        "Use the interactive map to see where the fires burned across the Amazon basin this season.",
        "View deeply embedded stars with jets emanating from the dust of the nebula in this release.",
    )

    def test_a_movie_a_clip_or_footage_is_a_picture(self):
        for line in self.POINTS_AT_A_PICTURE[:3]:
            self.assertTrue(script._PICTURE_RE.search(line), line)
            self.assertFalse(script._speakable(line, {"source_text": line}, None), line)

    def test_a_parenthesis_that_ends_in_above_or_below_is_a_picture(self):
        for line in self.POINTS_AT_A_PICTURE[3:]:
            self.assertTrue(script._PICTURE_RE.search(line), line)
            self.assertFalse(script._speakable(line, {"source_text": line}, None), line)

    def test_images_by_a_name_is_a_credit_line(self):
        for line in self.CREDIT_LINES:
            self.assertTrue(script._CREDIT_LINE_RE.search(line), line)
            self.assertTrue(script._not_news(line), line)
            self.assertFalse(script._speakable(line, {"source_text": line}, None), line)

    def test_use_and_view_are_commands_to_the_reader(self):
        for line in self.COMMANDS:
            self.assertTrue(script._IMPERATIVE_RE.search(line), line)
            self.assertFalse(script._speakable(line, {"source_text": line}, None), line)

    def test_news_that_uses_those_words_in_a_sentence_is_still_spoken(self):
        for line in ("The agency will use the new sensor to measure the height of sea ice across the pole.",
                     "Researchers studied the video game industry and found that satellite images of fields helped farmers.",
                     "Engineers viewed the test with satellites that circle the planet every ninety minutes."):
            self.assertFalse(script._IMPERATIVE_RE.search(line), line)


class SpokenFormTests(unittest.TestCase):
    def test_a_roman_numeral_after_a_name_is_read_as_its_number(self):
        for written, spoken in (("NASA's Artemis III crew inspects Orion.", "NASA's Artemis three crew inspects Orion."),
                                ("Artemis II flew around the Moon.", "Artemis two flew around the Moon."),
                                ("The Artemis IV mission follows.", "The Artemis four mission follows."),
                                ("Apollo XI landed in 1969.", "Apollo eleven landed in 1969."),
                                ("Space Shuttle Mission STS-9 ended.", "Space Shuttle Mission STS-9 ended.")):
            self.assertEqual(text.spoken_form(written), spoken)

    def test_ordinary_words_and_numerals_alone_are_left_as_written(self):
        for line in ("Roman astronomers watched the sky.", "I think it is a mix of dust and gas.",
                     "The telescope is named for Nancy Grace Roman.", "Category V storms are rare.",
                     "Mix it with a III-V compound."):
            self.assertEqual(text.spoken_form(line), line)

    def test_the_voice_reads_the_spoken_form_while_the_script_keeps_nasas_words(self):
        calls = []

        class Fake:
            def say(self, t, speed=1.0):
                calls.append(t)
                return __import__("numpy").zeros(4800, dtype="float32")

        try:
            from ynt import voice
        except ImportError:
            self.skipTest("numpy is not installed")
        sentences = [{"story": 0, "text": "Artemis III Crew Inspects Orion."}]
        voice.narrate(Fake(), sentences, 1.0)
        self.assertEqual(calls, ["Artemis three Crew Inspects Orion."])
        self.assertEqual(sentences[0]["text"], "Artemis III Crew Inspects Orion.")


if __name__ == "__main__":
    unittest.main()
