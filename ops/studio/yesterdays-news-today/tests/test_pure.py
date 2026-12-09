"""Tests for the pure logic: hook parsing and selection, word counts, the 60-second budget, the
script gates, caption phrases and timing. Standard library only:

    python -m unittest discover -s ops/studio/yesterdays-news-today/tests -v
"""
from __future__ import annotations

import json
import os
import sys
import tempfile
import unittest
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from unittest import mock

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
         "description": "Neighbours in the town of Elmford now meet every Saturday to repair radios, lamps and toasters that people would otherwise throw away.",
         "summary": "", "source_text": "Town Library Opens a Workshop for Fixing Old Radios. Neighbours in the town of Elmford now meet every Saturday to repair radios, lamps and toasters that people would otherwise throw away."},
        {"source": "Example Three", "title": "Small Satellite Maps Water Use on Farms", "url": "https://three.example/c",
         "description": "A small satellite team built a tool that lets water managers see how much water each field used, month by month, going back many years.",
         "summary": "", "source_text": "Small Satellite Maps Water Use on Farms. A small satellite team built a tool that lets water managers see how much water each field used, month by month, going back many years."},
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
        short = script.build_title({"labels": ["A seahorse returns to the Gulf of Naples"]}, DAY)
        self.assertEqual(short, "A seahorse returns to the Gulf of Naples | Yesterday's News Today, Dec 3, 2026")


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
        stories[1] = dict(stories[1], description="Neighbours from the town hospital now meet every Saturday to "
                                                  "repair radios, lamps and toasters that people would otherwise throw away.")
        stories[1]["source_text"] += " " + stories[1]["description"]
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
                     + sents[1:-1] + [{"story": 0, "text": "Links to every source are in the description."},
                                      {"story": 0, "text": "See you tomorrow."}])
        self.assertFalse([p for p in script.gate_script(split, used, DAY, None) if "show's own lines" in p])

    def test_model_reply_keeps_each_source_sentence_and_one_story_per_label(self):
        stories = _stories()
        reply = ('Here it is: {"sentences": [{"story": 0, "text": "Intro."}, '
                 '{"story": 1, "text": "Divers counted new shoots.", "source": "Divers in the bay counted about 1,000 new shoots."}, '
                 '{"story": 2, "text": "Neighbours fix radios.", "source": "Neighbours in the town of Elmford now meet."}, '
                 '{"story": 0, "text": "Outro."}], "labels": ["Sea grass returns", "Radios fixed"]}')
        got = script.parse_claude_reply(reply, stories, DAY)
        self.assertEqual(got["drafted_by"], "claude-cli")
        self.assertEqual(got["sentences"][1]["source"], "Divers in the bay counted about 1,000 new shoots.")
        self.assertEqual(got["story_urls"], [stories[0]["url"], stories[1]["url"]])
        self.assertIsNone(script.parse_claude_reply("no json", stories, DAY))

    def test_the_model_runs_with_no_tools_no_mcp_servers_and_no_saved_session(self):
        cmd = script.claude_command("claude.exe")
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
        self.assertEqual(rec["description"], "")
        self.assertNotIn("Example Institute", rec["source_text"])
        # A source whose pages may be read keeps the page's own paragraphs.
        nasa = dict(item, source="NASA", url="https://www.nasa.gov/sea-grass/")
        rec = hooks.check_story(nasa, DAY, fetcher=lambda url: (200, url, self.SD_PAGE))
        self.assertFalse(rec["feed_only"])
        self.assertIn("Example Institute", rec["source_text"])

    def test_the_model_never_gets_a_feed_only_story(self):
        stories = [dict(s, feed_only=(k == 0)) for k, s in enumerate(_stories())]
        self.assertEqual([s["url"] for s in script.stories_for_model(stories)],
                         [stories[1]["url"], stories[2]["url"]])
        logs = []
        with tempfile.TemporaryDirectory() as tmp:
            self.assertIsNone(script.draft_claude(stories, DAY, Path(tmp), log=logs.append))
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
            self.assertEqual(script.claude_cli(), exe)
            settings = Path(tmp) / ".claude" / "settings.json"
            for risky in ({"apiKeyHelper": "XXXX"}, {"env": {"ANTHROPIC_API_KEY": "XXXX"}},
                          {"env": {"ANTHROPIC_AUTH_TOKEN": "XXXX"}}, {"env": {"ANTHROPIC_BASE_URL": "XXXX"}},
                          {"env": {"CLAUDE_CODE_USE_BEDROCK": "1"}}):
                settings.write_text(json.dumps(risky), encoding="utf-8")
                self.assertIsNone(script.claude_cli(), risky)
            settings.write_text("{not json", encoding="utf-8")
            self.assertIsNone(script.claude_cli())          # a file it cannot read keeps it off too
            settings.write_text(json.dumps({"env": {"DISABLE_TELEMETRY": "1"}, "theme": "dark"}), encoding="utf-8")
            self.assertEqual(script.claude_cli(), exe)

    def test_a_moved_config_folder_is_the_one_checked(self):
        with tempfile.TemporaryDirectory() as tmp, mock.patch.dict(os.environ, {"USERPROFILE": tmp}):
            for name in self.PAID:
                os.environ.pop(name, None)
            exe = str(self._signed_in(Path(tmp)))
            moved = Path(tmp) / "moved-config"
            moved.mkdir()
            os.environ["CLAUDE_CONFIG_DIR"] = str(moved)
            self.assertIsNone(script.claude_cli())          # no sign-in in the folder the CLI would use
            (moved / ".credentials.json").write_text("{}", encoding="utf-8")
            self.assertEqual(script.claude_cli(), exe)
            (moved / "settings.json").write_text(json.dumps({"apiKeyHelper": "XXXX"}), encoding="utf-8")
            self.assertIsNone(script.claude_cli())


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


if __name__ == "__main__":
    unittest.main()
