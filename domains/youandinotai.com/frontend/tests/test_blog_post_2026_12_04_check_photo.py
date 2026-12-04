"""One post about a match who asks you to photograph a check and deposit it by phone.

Fails until public/blog/what-to-do-if-a-match-asks-you-to-photograph-a-check-and-deposit-it.md
exists, the builder lists it on the blog index and in the sitemap, and the post
keeps the wording rules: plain advice, one sign-up link, no banned words, no
invented figures, and no citation of an outside page.
"""
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
FRONT = os.path.dirname(HERE)
BLOG = os.path.join(FRONT, "public", "blog")
SLUG = "what-to-do-if-a-match-asks-you-to-photograph-a-check-and-deposit-it"
POST = os.path.join(BLOG, SLUG + ".md")

BANNED = ("prompt", "beta", "waitlist", "launch")
# Figures this lane may not invent. The allowed prices are product facts.
ALLOWED_NUMBERS = {"1", "2", "14.99", "39.99", "99.99", "3", "12", "30", "18"}


def test_post_exists_and_keeps_the_wording_rules():
    assert os.path.exists(POST), POST
    text = open(POST, encoding="utf-8").read()
    low = text.lower()
    for word in BANNED:
        assert word not in low, word
    assert low.count("https://youandinotai.com/register") == 1
    assert "reportfraud.ftc.gov" in low
    # Advice only: the body links nowhere but the sign-up page and the fraud
    # reporting site. The canonical in the front matter is the post's own address.
    body_low = low.split("---", 2)[-1]
    for url in re.findall(r"https?://[^\s)]+", body_low):
        assert "youandinotai.com/register" in url or "reportfraud.ftc.gov" in url, url
    body = re.sub(r"(?m)^\d+\. ", "", text.split("---", 2)[-1])
    for number in re.findall(r"\d+\.\d+|\d+", body):
        assert number in ALLOWED_NUMBERS, number


def test_index_and_sitemap_list_the_post():
    subprocess.run(
        [sys.executable, os.path.join(FRONT, "build_blog_static.py")],
        check=True,
        cwd=FRONT,
    )
    index = open(os.path.join(BLOG, "index.html"), encoding="utf-8").read()
    sitemap = open(os.path.join(FRONT, "public", "sitemap.xml"), encoding="utf-8").read()
    assert 'href="/blog/%s/"' % SLUG in index
    assert "/blog/%s/" % SLUG in sitemap


if __name__ == "__main__":
    test_post_exists_and_keeps_the_wording_rules()
    test_index_and_sitemap_list_the_post()
    print("PASS")
