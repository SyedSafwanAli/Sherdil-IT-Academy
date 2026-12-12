"""Gallery page for all banner concepts:  python tools/v12/banner_gallery.py -> _backup/banner-concepts/index.html"""
import os
OUT = os.path.join(os.path.dirname(__file__), '..', '..', '_backup', 'banner-concepts')
SETS = [('codex-new', 'E. New professional styles'), ('codex-ref', 'D. In the style of your Sherdil social post (4 sample courses)'), ('codex', 'A. Codex designs, with the trainer'), ('codex-noperson', 'B. Codex designs, without a person'), ('', 'C. Script designs, with the trainer')]
html = ['<!doctype html><meta charset="utf-8"><title>Course banner concepts</title><style>body{font-family:Segoe UI,sans-serif;background:#eef3f9;margin:30px;color:#0b1b30}h1{margin:0 0 6px}h2{margin:40px 0 14px}p{color:#4d5d72}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(400px,1fr));gap:22px}figure{margin:0;background:#fff;border-radius:16px;padding:10px;box-shadow:0 10px 30px -18px #0b1b30}img{width:100%;border-radius:10px;display:block}figcaption{padding:10px 4px 2px;font-weight:800}</style>',
        '<h1>Course featured image concepts</h1><p>Sample course: AWS 3-in-1, Batch #63. Reply with the code of the one you like (for example A7 or B3).</p>']
for folder, title in SETS:
    d = os.path.join(OUT, folder)
    files = sorted(f for f in os.listdir(d) if f.endswith('.png') and (folder == 'codex-ref' or f.startswith('concept-'))) if os.path.isdir(d) else []
    if not files:
        continue
    code = title[0]
    html.append(f'<h2>{title}</h2><div class="g">')
    for f in files:
        n = int(f[8:10]) if f.startswith('concept-') else f[:-4]
        src = f'{folder}/{f}' if folder else f
        html.append(f'<figure><img src="{src}" alt="" loading="lazy"><figcaption>{code}{n}</figcaption></figure>')
    html.append('</div>')
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf8').write(''.join(html))
print('gallery written')
