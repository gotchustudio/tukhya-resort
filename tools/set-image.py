#!/usr/bin/env python3
"""Replace a stock photo with your own everywhere it appears.
Usage (from the project folder):  python3 tools/set-image.py suite ~/Photos/suite.jpg
Needs Pillow:  pip install Pillow      Slot names are listed in assets/CREDITS.md."""
import pathlib, re, sys
from PIL import Image, ImageOps

if len(sys.argv) != 3:
    sys.exit(__doc__)
slot, source = sys.argv[1:]
root = pathlib.Path(__file__).resolve().parent.parent
pages = list(root.glob("*.html"))
tag = re.compile(r'<img data-slot="%s" [^>]*>' % re.escape(slot))
if not any(tag.search(p.read_text(encoding="utf-8")) for p in pages):
    sys.exit(f"No image slot called '{slot}'.")

photo = ImageOps.exif_transpose(Image.open(source)).convert("RGB")
made = {}
for width in (480, 800, 1200, 1800, 2400):
    w = min(width, photo.width)
    name = f"assets/images/{slot}-{w}.jpg"
    photo.resize((w, round(photo.height * w / photo.width))).save(root / name, quality=80, optimize=True, progressive=True)
    made[w] = name

big = made[max(made)]
srcset = ", ".join(f"{n} {w}w" for w, n in sorted(made.items()))

def rewrite(match):
    t = match.group(0)
    t = re.sub(r' src="[^"]*"', f' src="{made.get(1200, big)}"', t)
    t = re.sub(r' srcset="[^"]*"', f' srcset="{srcset}"', t)
    return re.sub(r' data-full="[^"]*"', f' data-full="{big}"', t)

for page in pages:
    old = page.read_text(encoding="utf-8")
    new = tag.sub(rewrite, old)
    if new != old:
        page.write_text(new, encoding="utf-8")
        print("updated", page.name)
print("Done. Check the alt text for this image and remove its 'Illustrative' label if it is a real photo of the resort.")
