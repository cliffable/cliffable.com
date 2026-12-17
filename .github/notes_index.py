"""Build both static Engineering Notes lists from the published note pages."""
import json
from datetime import datetime
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from textwrap import indent
from urllib.parse import urljoin

from card_images import card_image

ROOT = Path(__file__).resolve().parents[1]
START = "<!-- Generated Engineering Notes: start -->"
END = "<!-- Generated Engineering Notes: end -->"


class Note(HTMLParser):
    labels = {"engineering-note-date": "date", "engineering-note-intro": "summary",
              "engineering-note-article-meta": "topics"}

    def __init__(self, path):
        super().__init__()
        self.data = {"url": "/engineering-notes/" + path.name}
        self.capture = None
        self.tags = []
        self.in_tags = False
        self.feed(path.read_text(encoding="utf-8"))
        if self.tags and "topics" not in self.data:
            self.data["topics"] = " • ".join(self.tags)
        for key in self.data:
            self.data[key] = " ".join(self.data[key].split())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class", "").split()
        if "tags" in classes:
            self.in_tags = True
        if tag == "h1":
            self.capture = "title"
        elif tag == "p":
            self.capture = next((self.labels[c] for c in classes if c in self.labels), None)
        elif tag == "img" and "title" in self.data and attrs.get("src") and "src" not in self.data:
            self.data.update(src=urljoin(self.data["url"], attrs["src"]), alt=attrs.get("alt", ""))
        elif tag == "span" and self.in_tags and not self.capture:
            self.capture = "badge"
        elif tag == "h2":
            self.in_tags = False

    def handle_data(self, data):
        if self.capture:
            self.data[self.capture] = self.data.get(self.capture, "") + data

    def handle_endtag(self, tag):
        if tag == "span" and self.capture == "badge":
            badge = self.data.pop("badge", "").strip()
            if badge:
                self.tags.append(badge)
            self.capture = None
        elif tag in ("h1", "p"):
            self.capture = None


def read_notes(root):
    overrides = json.loads((root / ".github/note_cards.json").read_text(encoding="utf-8"))
    notes = []
    for path in sorted((root / "engineering-notes").glob("*.html")):
        if path.name == "index.html":
            continue
        data = Note(path).data
        extra = overrides.get(path.stem, {}).copy()
        if "month_only" in extra and data.get("date") == extra["month_only"]:
            data["date"] = extra["full_date"]
        data.update(extra)
        for field in ("title", "summary", "date"):
            if not data.get(field):
                raise ValueError(f"{path}: missing {field}")
        try:
            published = datetime.strptime(data["date"], "Published %d %B %Y")
        except ValueError as error:
            raise ValueError(f"{path}: use a full date such as Published 4 September 2026") from error
        notes.append((published, data))
    if not notes:
        raise ValueError("No Engineering Notes found")
    notes.sort(key=lambda pair: (pair[0], pair[1]["url"]), reverse=True)
    return [data for _, data in notes]


def card(note, homepage, lazy):
    n = {k: escape(v) for k, v in note.items()}
    url = n["url"]
    image = ""
    if n.get("src"):
        thumbnail = card_image(note["src"], note.get("alt", ""), lazy)
        image = f'<a href="{url}">{thumbnail}</a>'
    summary = n.get("home_summary", n["summary"]) if homepage else n["summary"]
    topics = f'<p class="engineering-note-meta">{n["topics"]}</p>' if n.get("topics") else ""
    return f'''<article class="engineering-note-card">
  <div class="engineering-note-thumbnail">
    {image}
    <p class="engineering-note-date">{n["date"]}</p>
  </div>
  <div class="engineering-note-content">
    {topics}
    <h2><a href="{url}">{n["title"]}</a></h2>
    <p class="engineering-note-summary">{summary}</p>
    <a href="{url}" class="engineering-note-link">Read note →</a>
  </div>
</article>'''


def build(root=ROOT):
    notes = read_notes(root)
    pages = {}
    for path, items, spaces in [(root / "index.html", notes[:4], 10),
                                (root / "engineering-notes/index.html", notes, 8)]:
        before, rest = path.read_text(encoding="utf-8").split(START)
        _, after = rest.split(END)
        cards = "\n\n".join(card(n, path.parent == root, lazy=path.parent == root or i > 0)
                              for i, n in enumerate(items))
        pages[path] = before + START + "\n" + indent(cards + "\n" + END, " " * spaces) + after
    for path, content in pages.items():
        path.write_text(content, encoding="utf-8")


if __name__ == "__main__":
    build()
