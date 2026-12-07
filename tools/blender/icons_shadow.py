"""Add a soft, realistic grounding shadow under rendered 3D icons and export web WebPs.

Two layers composited under each icon (both derived from the icon's own silhouette):
  1. contact shadow  - silhouette squashed flat at the icon's base, dark and tightly blurred
  2. ambient shadow  - same, wider and very soft, offset down-right like the key light
Usage: python tools/blender/icons_shadow.py assets/v13/icons3d/duo [more dirs...]
"""
import glob
import os
import sys

from PIL import Image, ImageFilter


def shadowed(src, size=192):
    im = Image.open(src).convert('RGBA')
    W, H = im.size
    a = im.split()[3]
    bb = a.getbbox()
    if not bb:
        return im.resize((size, size))
    x0, y0, x1, y1 = bb
    w, h = x1 - x0, y1 - y0
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))

    def layer(squash, blur, alpha, dx, dy, widen):
        sil = a.crop(bb).resize((int(w * widen), max(2, int(h * squash))), Image.LANCZOS)
        m = Image.new('L', (W, H), 0)
        m.paste(sil, (int(x0 + (w - w * widen) / 2 + dx), int(y1 - h * squash * 0.55 + dy)))
        m = m.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v * alpha))
        sh = Image.new('RGBA', (W, H), (11, 27, 48, 0))
        sh.putalpha(m)
        return sh

    canvas = Image.alpha_composite(canvas, layer(0.22, W * 0.045, 0.32, W * 0.02, W * 0.012, 1.08))  # ambient
    canvas = Image.alpha_composite(canvas, layer(0.10, W * 0.014, 0.55, 0, 0, 0.92))                  # contact
    canvas = Image.alpha_composite(canvas, im)
    # leave a little room for the shadow at the bottom: shift icon up slightly by cropping top margin
    return canvas.resize((size, size), Image.LANCZOS)


if __name__ == '__main__':
    for d in sys.argv[1:]:
        os.makedirs(os.path.join(d, 'web'), exist_ok=True)
        for f in glob.glob(os.path.join(d, '*.png')):
            shadowed(f).save(os.path.join(d, 'web', os.path.basename(f)[:-4] + '.webp'), quality=90, method=6)
        print('shadowed', d)
