"""Make white, transparent versions of client/partner logos for dark backgrounds.
    python tools/mono_logos.py   ->  assets/img/logos-mono/<name>.webp
Dark pixels become opaque white, white background becomes transparent.
"""
import os
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'img', 'logos')
OUT = os.path.join(ROOT, 'assets', 'img', 'logos-mono')
os.makedirs(OUT, exist_ok=True)
for f in sorted(os.listdir(SRC)):
    im = Image.open(os.path.join(SRC, f)).convert('L')
    alpha = ImageOps.autocontrast(ImageOps.invert(im), cutoff=1)
    alpha = alpha.point(lambda v: 0 if v < 28 else min(255, int(v * 1.25)))
    bbox = alpha.getbbox()
    if bbox:
        alpha = alpha.crop(bbox)
    # normalise height so logos sit evenly in a row
    h = 64
    alpha = alpha.resize((max(1, int(alpha.width * h / alpha.height)), h), Image.LANCZOS)
    out = Image.new('RGBA', alpha.size, (255, 255, 255, 0))
    out.putalpha(alpha)
    out.save(os.path.join(OUT, os.path.splitext(f)[0] + '.webp'), 'WEBP', quality=90, method=6)
    print(f, out.size)
