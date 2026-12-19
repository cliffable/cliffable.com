"""Prepare Open Graph metadata and sharing images in the staged site only, using the card artwork."""
import json
import re
import sys
from hashlib import sha256
from html import escape
from html.parser import HTMLParser
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageOps

from notes_index import ROOT, read_notes
from project_index import Page

SOCIAL_IMAGE_WIDTH = 1200
SOCIAL_IMAGE_HEIGHT = 627
SOCIAL_IMAGE_PADDING = 24
SOCIAL_IMAGE_BACKGROUND = "#FFFFFF"

ORIGIN = "https://cliffable.com"
HOME = {
    "src": "/assets/images/cliffable-preview.jpg",
    "alt": "Cliffable homepage showing Cliff Smith’s AWS certifications and featured projects",
}


def pages():
    yield "index.html", HOME
    overrides = json.loads((ROOT / ".github/project_cards.json").read_text())["overrides"]
    for path in sorted((ROOT / "projects").glob("*.html")):
        if path.name != "index.html":
            yield "projects/" + path.name, Page(path).fields | overrides.get(path.stem, {})
    for note in read_notes(ROOT):
        yield note["url"].lstrip("/"), note


class Metadata(HTMLParser):
    """Read the same SEO fields used by the project and note templates."""

    def __init__(self, head, name):
        super().__init__()
        self.in_title = False
        self.tags = {
            "type": "article" if name.startswith(("projects/", "engineering-notes/"))
                    and not name.endswith("/index.html") else "website",
            "site_name": "Cliffable",
            "locale": "en_GB",
            "title": "",
        }
        self.feed(head)
        self.close()
        for key in ("title", "description", "url"):
            value = " ".join(self.tags.get(key, "").split())
            if not value:
                raise ValueError(f"{name}: missing {key} for sharing")
            self.tags[key] = value

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if tag == "title":
            self.in_title = True
        elif tag == "meta" and fields.get("name") == "description":
            self.tags["description"] = fields.get("content", "")
        elif tag == "link" and fields.get("rel") == "canonical":
            self.tags["url"] = fields.get("href", "")

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.tags["title"] += data


def render(source):
    size = (SOCIAL_IMAGE_WIDTH, SOCIAL_IMAGE_HEIGHT)
    bounds = tuple(n - 2 * SOCIAL_IMAGE_PADDING for n in size)
    if SOCIAL_IMAGE_PADDING < 0 or min(bounds) < 1:
        raise ValueError("Invalid social preview padding or size")
    canvas = Image.new("RGB", size, SOCIAL_IMAGE_BACKGROUND)
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original).convert("RGBA")
        image.thumbnail(bounds, Image.Resampling.LANCZOS)
        offset = tuple((a - b) // 2 for a, b in zip(size, image.size))
        canvas.paste(image, offset, image)
    data = BytesIO()
    canvas.save(data, "JPEG", quality=94, subsampling=0, optimize=True)
    return data.getvalue()


def build(site):
    if site == ROOT:
        raise ValueError("Use a staged copy of the website")
    folder = site / "assets/images/social"
    folder.mkdir(parents=True, exist_ok=True)
    images = {}
    for name, fields in pages():
        if not fields.get("src"):
            fields = HOME
        source = (site / fields["src"].lstrip("/")).resolve()
        if not source.is_relative_to(site / "assets/images"):
            raise ValueError(f"Expected local artwork for {name}")
        data = render(source)
        digest = sha256(data).hexdigest()[:16]
        preview = folder / f"{Path(name).stem}-{digest}.jpg"
        preview.write_bytes(data)
        images[name] = {
            "image": ORIGIN + "/" + preview.relative_to(site).as_posix(),
            "image:type": "image/jpeg",
            "image:width": SOCIAL_IMAGE_WIDTH,
            "image:height": SOCIAL_IMAGE_HEIGHT,
            "image:alt": fields.get("alt") or fields.get("title", ""),
        }

    for page in sorted(site.rglob("*.html")):
        name = page.relative_to(site).as_posix()
        head, end, body = page.read_text(encoding="utf-8").partition("</head>")
        if not end:
            raise ValueError(f"Missing head in {page}")
        # Keep the homepage's bespoke sharing copy and reuse its image on general pages.
        tags = images.get(name, images["index.html"])
        if name != "index.html":
            tags = Metadata(head, name).tags | tags
        # Replace the generated fields on repeat builds without duplicating them.
        keys = "|".join(re.escape(key) for key in tags)
        head = re.sub(rf'(?im)^[ \t]*<meta\s+property="og:(?:{keys})"[^>]*>[ \t]*\n?', '', head)
        meta = "\n".join(f'  <meta property="og:{key}" content="{escape(str(value))}">'
                         for key, value in tags.items())
        page.write_text(head.rstrip() + "\n" + meta + "\n" + end + body, encoding="utf-8")
        print(f"{name} -> {tags['image']}")


if __name__ == "__main__":
    build(Path(sys.argv[1]).resolve())
