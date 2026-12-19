"""Prepare sharing images in the staged site only, using the card artwork."""
import json
import re
import sys
from hashlib import sha256
from html import escape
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
        tags = {
            "image": ORIGIN + "/" + preview.relative_to(site).as_posix(),
            "image:type": "image/jpeg",
            "image:width": SOCIAL_IMAGE_WIDTH,
            "image:height": SOCIAL_IMAGE_HEIGHT,
            "image:alt": fields.get("alt") or fields.get("title", ""),
        }
        page = site / name
        head, end, body = page.read_text(encoding="utf-8").partition("</head>")
        if not end:
            raise ValueError(f"Missing head in {page}")
        head = re.sub(r'(?im)^[ \t]*<meta\s+property="og:image(?::[^"]+)?"[^>]*>[ \t]*\n?', '', head)
        meta = "\n".join(f'  <meta property="og:{key}" content="{escape(str(value))}">'
                         for key, value in tags.items())
        page.write_text(head.rstrip() + "\n" + meta + "\n" + end + body, encoding="utf-8")
        print(f"{name} -> {preview.name}")


if __name__ == "__main__":
    build(Path(sys.argv[1]).resolve())
