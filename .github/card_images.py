"""Use checked-in thumbnails, falling back to the original if it changes.

To build new WebP previews locally, install Pillow and run each index
generator with --thumbnails. Commit the thumbnails and regenerated pages.
Normal builds, including deployment, need only the Python standard library.
"""
import sys
from hashlib import sha256
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PREVIEWS = ROOT / "assets/images/thumbnails"


def card_image(src, alt, lazy=True):
    path = (ROOT / src.lstrip("/")).resolve()
    dimensions = ""
    if path.is_relative_to(ROOT / "assets/images") and path.is_file():
        digest = sha256(path.read_bytes()).hexdigest()[:12]
        preview = PREVIEWS / f"{digest}.webp"
        if "--thumbnails" in sys.argv and not preview.exists() and path.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"):
            from PIL import Image, ImageOps
            PREVIEWS.mkdir(exist_ok=True)
            with Image.open(path) as original:
                image = ImageOps.exif_transpose(original)
                image.thumbnail((960, 600), Image.Resampling.LANCZOS)
                image.save(preview, quality=88, method=6)
        if preview.is_file():
            src = "/" + preview.relative_to(ROOT).as_posix()
            # Read the dimensions written by the local build, without Pillow in CI.
            with preview.open("rb") as file:
                header = file.read(30)
            if header[12:16] == b"VP8 ":
                width = int.from_bytes(header[26:28], "little")
                height = int.from_bytes(header[28:30], "little")
            elif header[12:16] == b"VP8X":
                width = 1 + int.from_bytes(header[24:27], "little")
                height = 1 + int.from_bytes(header[27:30], "little")
            else:
                raise ValueError(f"Unsupported thumbnail format: {preview}")
            dimensions = f' width="{width}" height="{height}"'
    loading = ' loading="lazy"' if lazy else ''
    return f'<img src="{escape(src)}" alt="{escape(alt)}"{dimensions}{loading}>'
