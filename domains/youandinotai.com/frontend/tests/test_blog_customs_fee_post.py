"""One post must cover a match who says a gift is stuck and needs a customs fee.

The package post mentions a customs fee in one sentence and then covers
receiving a parcel. No post tells the reader what to do when a match says a
gift, prize or parcel is held until the reader pays a customs, duty or
release fee. This test fails until that post exists and stays inside the copy
rules the blog test on main enforces: a description under 160 characters with
no raw URL, a canonical that ends in a slash, and links written as
[label](url).
"""

import os
import re
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
FRONTEND = os.path.dirname(HERE)
BLOG = os.path.join(FRONTEND, "public", "blog")
SLUG = "what-to-do-if-a-match-says-a-gift-is-stuck-in-customs-and-needs-a-fee"
POST = os.path.join(BLOG, SLUG + ".md")

BANNED = ("prompt", "beta", "waitlist", "launch")


def front_matter_and_body(text):
    parts = text.split("---", 2)
    return parts[1], parts[2]


class CustomsFeePostTests(unittest.TestCase):
    def setUp(self):
        with open(POST, encoding="utf-8") as fh:
            self.text = fh.read()
        self.meta, self.body = front_matter_and_body(self.text)

    def test_front_matter_matches_the_blog_rules(self):
        self.assertTrue(self.text.startswith("---\n"))
        for key in ("title:", "description:", "date:", "keyword:", "canonical:"):
            self.assertIn(key, self.meta)
        self.assertIn("2026-12-08", self.meta)
        canonical = "https://youandinotai.com/blog/" + SLUG + "/"
        self.assertIn(canonical, self.meta)
        described = re.search(r"description: ['\"](.+)['\"]", self.meta).group(1)
        self.assertLess(len(described), 160)
        self.assertNotRegex(described, r"https?://|youandinotai\.com")

    def test_body_covers_the_customs_fee_and_reporting(self):
        low = self.body.lower()
        self.assertIn("customs", low)
        self.assertIn("gift", low)
        self.assertIn("fee", low)
        self.assertIn(
            "[federal trade commission fraud reporting website](https://reportfraud.ftc.gov/)",
            low,
        )
        self.assertIn(
            "[youandinotai sign-up page](https://youandinotai.com/register)", low
        )

    def test_product_facts_only(self):
        for fact in (
            "messaging",
            "topic boards",
            "member events",
            "Verified Human",
            "discovery",
            "block and report",
            "30-day deletion",
            "$14.99",
            "$39.99",
            "$99.99",
            "one dollar",
        ):
            self.assertIn(fact, self.body)

    def test_no_banned_words_or_hedge_words(self):
        low = self.text.lower()
        for word in BANNED:
            self.assertNotIn(word, low)
        for hedge in ("most", "many", "often"):
            self.assertIsNone(re.search(r"\b" + hedge + r"\b", low), hedge)

    def test_no_raw_url_outside_a_labelled_link(self):
        stripped = re.sub(r"\[[^\]]+\]\(https?://[^)]+\)", "", self.body)
        self.assertNotRegex(stripped, r"https?://")


if __name__ == "__main__":
    unittest.main()
