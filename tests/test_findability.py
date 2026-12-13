"""Acceptance tests for the machine-readable pages: sitemap.xml, robots.txt and the JSON-LD summary.
Run: python3 -m unittest discover -s tests -p 'test_*.py'
They build the whole site once into a temp directory, so they need `bundle exec jekyll` to work."""
import json
import re
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE_URL = "https://lanternrot.com"
LD_JSON = re.compile(r'<script type="application/ld\+json">(.*?)</script>', re.S)
FOOTER_LINK = re.compile(r'<a href="([^"]+)">([^<]+)</a>')
FOOTER_COLUMN = re.compile(r"<h2>([^<]+)</h2>\s*<ul>(.*?)</ul>", re.S)


def post_urls():
    """The /news/YYYY/MM/DD/slug/ URL of every file in _posts/."""
    urls = set()
    for post in (ROOT / "_posts").glob("*.md"):
        year, month, day, slug = re.match(r"(\d{4})-(\d\d)-(\d\d)-(.+)\.md$", post.name).groups()
        urls.add(f"{SITE_URL}/news/{year}/{month}/{day}/{slug}/")
    return urls


SITE = {}


def setUpModule():
    tmp = tempfile.TemporaryDirectory()
    subprocess.run(
        ["bundle", "exec", "jekyll", "build", "-d", tmp.name],
        cwd=ROOT, check=True, capture_output=True, text=True,
    )
    SITE["tmp"] = tmp
    SITE["dir"] = Path(tmp.name)


def tearDownModule():
    SITE["tmp"].cleanup()


class BuiltSite(unittest.TestCase):
    """Base for tests that read the one shared build."""

    @classmethod
    def setUpClass(cls):
        cls.site = SITE["dir"]
        cls.home = (cls.site / "index.html").read_text()
        cls.dorf_page = (cls.site / "dorf" / "index.html").read_text()

    def graph(self, html=None):
        blocks = LD_JSON.findall(html or self.home)
        self.assertEqual(len(blocks), 1, "expected exactly one JSON-LD block")
        return json.loads(blocks[0])["@graph"]

    def entity(self, kind, html=None):
        found = [e for e in self.graph(html) if e["@type"] == kind]
        self.assertEqual(len(found), 1, f"expected one {kind}")
        return found[0]

    def footer_profiles(self):
        footer = re.search(r"<nav aria-label=\"Elsewhere\">(.*?)</nav>", self.home, re.S).group(1)
        return FOOTER_LINK.findall(footer)

    def footer_columns(self):
        """{heading: [(href, text), ...]} for the footer's link columns."""
        footer = re.search(r"<footer>(.*?)</footer>", self.home, re.S).group(1)
        return {heading: FOOTER_LINK.findall(links) for heading, links in FOOTER_COLUMN.findall(footer)}


class TestSitemap(BuiltSite):
    def test_lists_every_page_and_every_post_and_nothing_else(self):
        sitemap = (self.site / "sitemap.xml").read_text()
        urls = set(re.findall(r"<loc>([^<]+)</loc>", sitemap))
        pages = {f"{SITE_URL}{path}" for path in ["/", "/dorf/", "/bar-the-door/", "/chat-games/", "/now-showing/", "/news/", "/made-with-ai/"]}
        self.assertEqual(urls, pages | post_urls())

    def test_robots_points_at_the_sitemap_and_blocks_nothing(self):
        robots = (self.site / "robots.txt").read_text()
        self.assertIn(f"Sitemap: {SITE_URL}/sitemap.xml", robots)
        self.assertNotRegex(robots, r"(?im)^\s*disallow:\s*\S")


class TestJsonLd(BuiltSite):
    def test_organization_website_and_dorf_are_linked_by_id(self):
        org = self.entity("Organization")
        site = self.entity("WebSite")
        dorf = self.entity("VideoGame", self.dorf_page)
        self.assertEqual(org["name"], "Lantern Rot Software")
        self.assertEqual(org["url"], SITE_URL)
        self.assertTrue(org["logo"].startswith(SITE_URL + "/assets/img/icon-512.png"))
        self.assertEqual(site["publisher"], {"@id": org["@id"]})
        self.assertEqual(dorf["author"], {"@id": org["@id"]})
        self.assertEqual(dorf["publisher"], {"@id": org["@id"]})
        self.assertEqual(dorf["alternateName"], "Domains of Relentless Fighting")
        self.assertEqual(dorf["url"], f"{SITE_URL}/dorf/")

    def test_same_as_matches_the_footer_profiles(self):
        profiles = [url for url, name in self.footer_profiles() if name != "RSS"]
        self.assertEqual(self.entity("Organization")["sameAs"], profiles)

    def test_footer_has_the_three_columns_and_the_elsewhere_links(self):
        self.assertEqual(
            self.footer_columns(),
            {
                "Games": [("/bar-the-door/", "Bar the Door"), ("/dorf/", "Dorf")],
                "For streamers": [
                    ("/now-showing/", "Now Showing"),
                    ("/chat-games/", "Chat games"),
                    ("/chat-games/#chat-game-request", "Ask for something"),
                ],
                "Studio": [
                    ("/news/", "News"),
                    ("/made-with-ai/", "How it's made"),
                    ("https://discord.gg/KeJKe2kZ7N", "Discord"),
                ],
            },
        )
        self.assertEqual(
            self.footer_profiles(),
            [
                ("https://www.twitch.tv/deltran", "Twitch"),
                ("https://www.youtube.com/@lanternrotsoftware", "YouTube"),
                ("https://bsky.app/profile/lanternrot.com", "Bluesky"),
                ("https://lanternrot.itch.io", "itch.io"),
                ("/feed.xml", "RSS"),
            ],
        )

    def test_footer_keeps_its_made_with_ai_line(self):
        self.assertRegex(self.home, r"Made by one person and a lot of AI\. <a href=\"/made-with-ai/\">How it's made →</a>")

    def test_dorf_is_only_described_on_the_dorf_page(self):
        news = (self.site / "news" / "index.html").read_text()
        for page in (self.home, news):
            self.assertEqual([e["@type"] for e in self.graph(page)], ["Organization", "WebSite"])
        self.assertEqual([e["@type"] for e in self.graph(self.dorf_page)], ["Organization", "WebSite", "VideoGame"])


if __name__ == "__main__":
    unittest.main()
