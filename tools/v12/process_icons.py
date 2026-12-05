"""Turn Codex-generated icon PNGs (white background) into transparent, trimmed WebP icons.

Usage:  python tools/v12/process_icons.py
Input:  assets/v12/img/icons/src/*.png   (1024x1024, pure white background)
Output: assets/v12/img/icons/<name>.webp (256x256, transparent)
"""
import glob
import os

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets', 'v12', 'img', 'icons', 'src')
OUT = os.path.join(ROOT, 'assets', 'v12', 'img', 'icons')


def to_transparent(path):
    im = Image.open(path).convert('RGB')
    a = np.asarray(im).astype(np.int16)
    # "near white" = background candidate
    whiteish = (a.min(axis=2) > 236) & ((a.max(axis=2) - a.min(axis=2)) < 14)
    # only remove near-white regions connected to the border (keeps white fills inside outlines)
    lab, _ = ndimage.label(whiteish)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    # soften the edge 1px
    alpha = ndimage.uniform_filter(alpha.astype(float), size=3).astype(np.uint8)
    rgba = np.dstack([np.asarray(im), alpha])
    out = Image.fromarray(rgba, 'RGBA')
    bbox = out.getbbox()
    if bbox:
        out = out.crop(bbox)
    # square canvas with small padding
    side = int(max(out.size) * 1.06)
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    canvas.paste(out, ((side - out.width) // 2, (side - out.height) // 2), out)
    return canvas.resize((256, 256), Image.LANCZOS)


if __name__ == '__main__':
    for f in sorted(glob.glob(os.path.join(SRC, '*.png'))):
        name = os.path.splitext(os.path.basename(f))[0]
        to_transparent(f).save(os.path.join(OUT, f'{name}.webp'), quality=90, method=6)
        print('icon', name)
