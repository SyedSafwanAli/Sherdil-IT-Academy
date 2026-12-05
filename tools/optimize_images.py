"""Convert Codex PNG sources to web-ready WebP.
    python tools/optimize_images.py
courses:  assets/courses/src/<slug>.png -> assets/courses/<slug>.webp (1600x900) + <slug>-800.webp, each < 150 KB
team:     assets/img/team-hd/<name>.png -> assets/img/team-hd/<name>.webp (800x1000, 4:5)
"""
import os
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def save_under(im, path, limit_kb=150, q=82):
    while True:
        im.save(path, 'WEBP', quality=q, method=6)
        if os.path.getsize(path) <= limit_kb * 1024 or q <= 50:
            return q
        q -= 4


src = os.path.join(ROOT, 'assets', 'courses', 'src-dark')  # v8 dark site; light originals stay in courses/src
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'):
        continue
    slug = f[:-4]
    im = ImageOps.fit(Image.open(os.path.join(src, f)).convert('RGB'), (1600, 900), Image.LANCZOS)
    q1 = save_under(im, os.path.join(ROOT, 'assets', 'courses', slug + '.webp'))
    q2 = save_under(im.resize((800, 450), Image.LANCZOS), os.path.join(ROOT, 'assets', 'courses', slug + '-800.webp'), 60)
    print('course', slug, q1, q2, os.path.getsize(os.path.join(ROOT, 'assets', 'courses', slug + '.webp')) // 1024, 'KB')

team = os.path.join(ROOT, 'assets', 'img', 'team-hd')
for f in sorted(os.listdir(team)):
    if not f.endswith('.png'):
        continue
    im = ImageOps.fit(Image.open(os.path.join(team, f)).convert('RGB'), (800, 1000), Image.LANCZOS, centering=(.5, .3))
    out = os.path.join(team, f[:-4] + '.webp')
    save_under(im, out, 120)
    print('team', f, os.path.getsize(out) // 1024, 'KB')
