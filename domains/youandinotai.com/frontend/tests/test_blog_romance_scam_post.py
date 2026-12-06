"""One post must teach the money ask that follows a real-looking chat.

Existing posts cover spotting bots, fake profiles, catfishing, scams in
general, and identity checks. None covers the moment a person who has been
chatting asks for money, gift cards, or crypto. This test fails until that
post exists, is wired into the blog index and the sitemap, and stays inside
the copy rules for a member-facing page.
"""

import os
import re
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
FRONTEND = os.path.dirname(HERE)
BLOG = os.path.join(FRONTEND, "public", "blog")
SLUG = "when-a-dating-app-match-asks-for-money"
POST = os.path.join(BLOG, SLUG + ".md")

BANNED = ("prompt", "beta", "waitlist", "launch")
ALLOWED_PRICES = ("$14.99", "$39.99", "$99.99", "$1")


class RomanceScamPostTests(unittest.TestCase):
    def setUp(self):
        with open(POST, encoding="utf-8") as fh:
            self.text = fh.read()

    def test_post_exists_with_front_matter(self):
        self.assertTrue(self.text.startswith("---\n"))
        for key in ("title:", "description:", "date:", "keyword:", "canonical:"):
            self.assertIn(key, self.text.split("---", 2)[1])
        self.assertIn("2026-12-06", self.text)
        self.assertIn("https://youandinotai.com/blog/" + SLUG, self.text)

    def test_body_covers_the_money_ask_and_reporting(self):
        body = self.text.split("---", 2)[2].lower()
        self.assertIn("gift card", body)
        self.assertIn("crypto", body)
        self.assertIn("reportfraud.ftc.gov", body)
        self.assertIn("https://youandinotai.com/join.html", self.text)

    def test_product_facts_only(self):
        body = self.text.split("---", 2)[2]
        for fact in (
            "messaging",
            "topic boards",
            "member events",
            "Verified Human",
            "discovery",
            "block and report",
            "30-day",
        ):
            self.assertIn(fact, body)
        for price in ALLOWED_PRICES:
            self.assertIn(price, body)

    def test_no_banned_words_or_hedge_words(self):
        low = self.text.lower()
        for word in BANNED:
            self.assertNotIn(word, low)
        for hedge in ("most", "many", "often"):
            self.assertIsNone(
                re.search(r"\b" + hedge + r"\b", low),
                "hedge word present: " + hedge,
            )

    def test_index_and_sitemap_include_the_post(self):
        with open(os.path.join(BLOG, "index.html"), encoding="utf-8") as fh:
            index = fh.read()
        self.assertIn('href="/blog/' + SLUG + '/"', index)
        with open(os.path.join(FRONTEND, "public", "sitemap.xml"), encoding="utf-8") as fh:
            sitemap = fh.read()
        self.assertIn("/blog/" + SLUG, sitemap)


if __name__ == "__main__":
    unittest.main()
