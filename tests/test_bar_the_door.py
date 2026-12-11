"""Bar the Door's one action follows the page's itch_url front matter: before the itch.io page is public it reads
"Coming this Yule" as a plain line with one pill (Discord on its page, "About the game" on the home page); with itch_url set it reads "Get it on itch.io" with the price.
Run: python3 -m unittest discover -s tests -p 'test_*.py'"""
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ITCH = "https://example.itch.io/bar-the-door"
PRICE = "Pay what you want, $6.99 suggested"
DISCORD = "https://discord.gg/NxhQHGUPWp"


def build(extra_config=None):
    """Builds the site into a temp dir (with an extra config layered on top, if given) and returns (home, page) html."""
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / "site"
        config = "_config.yml"
        if extra_config:
            override = Path(tmp) / "override.yml"
            override.write_text(extra_config)
            config += f",{override}"
        subprocess.run(
            ["bundle", "exec", "jekyll", "build", "--config", config, "-d", str(out)],
            cwd=ROOT, check=True, capture_output=True, text=True,
        )
        return (out / "index.html").read_text(), (out / "bar-the-door" / "index.html").read_text()


class TestBarTheDoorAction(unittest.TestCase):
    def test_without_an_itch_page_it_is_coming_this_yule_with_discord(self):
        home, page = build()
        for html in (home, page):
            self.assertIn('<p class="soon">Coming this Yule</p>', html)
            self.assertNotIn("Get it on itch.io", html)
            self.assertNotIn(PRICE, html)
            self.assertNotIn("LAUNCH DATE", html)
        self.assertIn(f'<a class="pill" href="{DISCORD}">Hear about it first on Discord</a>', page)
        self.assertIn('<a class="pill" href="/bar-the-door/">About the game</a>', home)
        self.assertNotIn("Hear about it first on Discord", home)

    def test_with_an_itch_page_it_is_get_it_on_itch_with_the_price(self):
        override = f"defaults:\n  - scope:\n      path: bar-the-door/index.html\n    values:\n      itch_url: {ITCH}\n"
        home, page = build(override)
        for html in (home, page):
            self.assertIn(f'<a class="pill" href="{ITCH}">Get it on itch.io</a>', html)
            self.assertIn(PRICE, html)
            self.assertNotIn("Coming this Yule", html)
        self.assertIn('<a class="more" href="/bar-the-door/">About the game</a>', home)


if __name__ == "__main__":
    unittest.main()
