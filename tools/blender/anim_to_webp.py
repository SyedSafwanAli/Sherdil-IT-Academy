"""Pack Blender frame folders into looping animated WebP icons that line up exactly with the static set.

  python tools/blender/anim_to_webp.py _backup/icon-frames assets/v13/icons3d/duo assets/v13/icons3d/anim

For every icon, the crop that turned the static 512px render (<static>/<name>.png) into the 192px web icon
(<static>/web/<name>.webp) footprint is matched by the rest pose (frame 1) and applied to the animation frames, so swapping static -> animated
causes no jump in size or position.
"""
import os
import sys

from PIL import Image

frames_dir, static_dir, out_dir = sys.argv[1:4]
SIZE, FPS = 192, 18
os.makedirs(out_dir, exist_ok=True)


def bbox(im):
    return im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox()


def crop_rule(name, first):
    """Map the animation's rest pose (frame 1) onto the static web icon's footprint."""
    web = Image.open(os.path.join(static_dir, 'web', f'{name}.webp')).convert('RGBA')
    w, b = bbox(web), bbox(first)
    s = ((w[2] - w[0]) / (b[2] - b[0]) + (w[3] - w[1]) / (b[3] - b[1])) / 2   # web px per frame px
    cx_w, cy_w = (w[0] + w[2]) / 2, (w[1] + w[3]) / 2
    cx_b, cy_b = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
    side = SIZE / s
    x0, y0 = cx_b - cx_w / s, cy_b - cy_w / s
    W, H = first.size
    return x0 / W, y0 / H, side / W, side / H


def shadow_layer(name):
    """The soft contact shadow baked into the static icon (dark, semi-transparent pixels)."""
    web = Image.open(os.path.join(static_dir, 'web', f'{name}.webp')).convert('RGBA')
    px = web.load()
    sh = Image.new('RGBA', web.size, (0, 0, 0, 0))
    q = sh.load()
    for y in range(web.height):
        for x in range(web.width):
            r, g, b, a = px[x, y]
            if 0 < a < 250 and max(r, g, b) < 70:
                q[x, y] = (r, g, b, a)
    return sh


for name in sorted(os.listdir(frames_dir)):
    d = os.path.join(frames_dir, name)
    files = sorted(f for f in os.listdir(d) if f.endswith('.png'))
    if not files:
        continue
    fx, fy, fw, fh = crop_rule(name, Image.open(os.path.join(d, files[0])).convert('RGBA'))
    frames = []
    shadow = shadow_layer(name)
    for f in files:
        im = Image.open(os.path.join(d, f)).convert('RGBA')
        W, H = im.size
        box = (round(fx * W), round(fy * H), round((fx + fw) * W), round((fy + fh) * H))
        canvas = Image.new('RGBA', (box[2] - box[0], box[3] - box[1]), (0, 0, 0, 0))
        canvas.paste(im, (-box[0], -box[1]))               # handles crops that run past the render edge
        fr = shadow.copy()
        fr.alpha_composite(canvas.resize((SIZE, SIZE), Image.LANCZOS))
        frames.append(fr)
    out = os.path.join(out_dir, f'{name}.webp')
    frames[0].save(out, 'WEBP', save_all=True, append_images=frames[1:], duration=round(1000 / FPS),
                   loop=0, quality=72, method=6, minimize_size=True)
    print(f'{name}: {len(frames)} frames, {os.path.getsize(out) // 1024} KB')
