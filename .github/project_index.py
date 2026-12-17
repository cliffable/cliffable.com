"""Run python3 .github/project_index.py before previewing new projects locally."""
import calendar
import json
import re
from html import escape, unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin

from card_images import card_image

PROJECTS = Path(__file__).resolve().parents[1] / "projects"
START = "        <!-- Generated projects: start -->"
END = "        <!-- Generated projects: end -->"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.fields = {}
        self.capture = None
        self.main = False
        self.feed(path.read_text(encoding="utf-8"))
        self.fields["src"] = urljoin("/projects/" + path.name, self.fields["src"]) if "src" in self.fields else ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta" and a.get("name") == "description":
            self.fields["summary"] = a["content"]
        if tag == "h1":
            self.main = True
            self.capture = "title"
        if "project-date" in a.get("class", "").split():
            self.capture = "date"
        if self.main and tag == "img" and a.get("src") and "src" not in self.fields:
            self.fields.update(src=a["src"], alt=a.get("alt", ""))

    def handle_data(self, data):
        if self.capture:
            self.fields[self.capture] = self.fields.get(self.capture, "") + data

    def handle_endtag(self, tag):
        if tag in ("h1", "p"):
            self.capture = None


def card(slug, fields, lazy):
    if not fields.get("src"):
        raise ValueError(f"{slug}: add a project image or set a card image override")
    title, summary = (escape(fields[k].strip()) for k in ("title", "summary"))
    image = card_image(fields["src"], fields["alt"], lazy)
    return f'''          <a href="/projects/{escape(slug)}.html" class="project-card-link">
            <div class="project-card">
              <h3>{title}</h3>
              {image}
              <p>{summary}</p>
            </div>
          </a>'''


def refresh_home_images(sources):
    """Update only the images inside manually curated homepage project links."""
    home = PROJECTS.parent / "index.html"
    links = re.compile(
        r'<a\b(?=[^>]*\bclass="project-card-link")'
        r'(?=[^>]*\bhref="/projects/([^"/]+)\.html")[^>]*>.*?</a>', re.S
    )

    def update(link):
        def preview(match):
            return card_image(sources[link[1]], unescape(match[1]), lazy=False)

        return re.sub(r'<img\b[^>]*\balt="([^"]*)"[^>]*>', preview, link[0], count=1)

    html = home.read_text(encoding="utf-8")
    home.write_text(links.sub(update, html), encoding="utf-8")


def build():
    sources = {}
    config = json.loads(Path(__file__).with_name("project_cards.json").read_text(encoding="utf-8"))
    featured = config["featured"]
    if len(set(featured)) != 3 or len(featured) != 3:
        raise ValueError("Choose three distinct featured project filenames without .html")
    cards, dates = {}, {}
    for path in sorted(PROJECTS.glob("*.html")):
        if path.name == "index.html":
            continue
        fields = Page(path).fields
        slug = path.stem
        overrides = config["overrides"].get(slug, {})
        date = fields.get("date")
        if not date:
            continue
        match = re.match(r"Completed\s+([A-Za-z]+)\s+(\d{4})\b", date.strip())
        if not match or match[1] not in calendar.month_name:
            raise ValueError(f"{path}: expected Completed Month YYYY")
        dates[slug] = (int(match[2]), list(calendar.month_name).index(match[1]))
        fields.update(overrides)
        sources[slug] = fields.get("src")
        cards[slug] = card(slug, fields, lazy=slug not in featured)

    refresh_home_images(sources)
    others = sorted((s for s in cards if s not in featured), key=dates.get, reverse=True)
    # Keep complementary work after cloud projects, preserving date order within each group.
    others.sort(key=lambda slug: config["overrides"].get(slug, {}).get("list_last", False))
    groups = []
    for heading, slugs in [("Featured Projects", featured), ("All Projects", others)]:
        if slugs:
            body = "\n\n".join(cards[s] for s in slugs)
            grid = "projects-grid featured-cards" if slugs is featured else "projects-grid"
            groups.append(f'        <h2>{heading}</h2>\n        <div class="{grid}">\n{body}\n        </div>')
    index = PROJECTS / "index.html"
    before, rest = index.read_text(encoding="utf-8").split(START)
    _, after = rest.split(END)
    index.write_text(before + START + "\n" + "\n\n".join(groups) + "\n" + END + after, encoding="utf-8")


if __name__ == "__main__":
    build()
