"""Import every blog post (Sherdil Updates) from academy.sherdil.org, keeping its SEO intact.

    python tools/site/import_posts.py            # fetch all posts listed in post-sitemap.xml
    python tools/site/import_posts.py --offline  # re-parse the cached HTML only

Writes src/site/posts-official.json and downloads each featured image to
assets/v13/blog/<slug>.webp. Per post we keep: the exact SEO title and meta
description, headline, slug (same URL), publish/modified dates, category,
featured image + alt, byline, reviewer box, the full article HTML (cleaned),
FAQ schema entries and word count.
"""
import html
import io
import json
import os
import re
import sys
import urllib.request

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CACHE = os.path.join(ROOT, 'tools', 'site', 'cache', 'posts')
IMG = os.path.join(ROOT, 'assets', 'v13', 'blog')
OUT = os.path.join(ROOT, 'src', 'site', 'posts-official.json')
BASE = 'https://academy.sherdil.org'
UA = {'User-Agent': 'Mozilla/5.0 (site import)'}
OFFLINE = '--offline' in sys.argv


def get(url, path=None, binary=False):
    if path and (OFFLINE or os.path.exists(path)) and os.path.exists(path):
        return open(path, 'rb').read() if binary else open(path, encoding='utf8', errors='ignore').read()
    data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
    if path:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        open(path, 'wb').write(data)
    return data if binary else data.decode('utf8', 'ignore')


def text(fragment):
    t = re.sub(r'<[^>]+>', '', fragment)
    t = html.unescape(t).replace(' ', ' ')
    return re.sub(r'\s+', ' ', t).strip()


def nodash(t):
    t = re.sub(r'(?<=\d)\s*[–—]\s*(?=\d)', '-', t)
    return re.sub(r'\s*[–—]\s*', ', ', t)


def meta(s, attr, name):
    m = re.search(r'<meta %s="%s" content="([^"]*)"' % (attr, re.escape(name)), s)
    return html.unescape(m.group(1)) if m else ''


def clean_body(b):
    b = re.sub(r'<(style|script|noscript|form|iframe)[\s\S]*?</\1>', '', b)
    # lazy images -> real src, drop placeholders and lazy attributes
    b = re.sub(r'\ssrc="data:image[^"]*"', '', b)
    b = re.sub(r'\sdata-src=', ' src=', b)
    b = re.sub(r'\sdata-srcset=', ' srcset=', b)
    b = re.sub(r'\s(data-lazyloaded|data-sizes|data-[a-z-]+)="[^"]*"', '', b)
    b = re.sub(r'\s(class|style|id)="[^"]*"', '', b)
    b = re.sub(r'<img(?![^>]*loading=)', '<img loading="lazy" decoding="async"', b)
    # empty wrappers left behind by the removed lead form
    for _ in range(4):
        b = re.sub(r'<(div|p|span)>\s*</\1>', '', b)
    b = re.sub(r'</?div>', '', b)
    # internal links become site-relative markers ({{u:path}}), resolved at build time
    b = re.sub(r'href="https://academy\.sherdil\.org/([^"#?]*)', lambda m: 'href="{{u:' + m.group(1) + '}}', b)
    b = re.sub(r'href="https://academy\.sherdil\.org"', 'href="{{u:}}"', b)
    b = b.replace('—', ', ').replace('–', '-')
    return re.sub(r'\n\s*\n+', '\n', b).strip()


def parse(url, s):
    slug = url.rstrip('/').rsplit('/', 1)[-1]
    d = {'slug': slug, 'url': url}
    m = re.search(r'<title>(.*?)</title>', s, re.S)
    d['seoTitle'] = nodash(html.unescape(m.group(1)).strip()) if m else ''
    d['description'] = nodash(meta(s, 'name', 'description'))
    d['ogImage'] = meta(s, 'property', 'og:image')
    m = re.search(r'<h1 class="entry-title">(.*?)</h1>', s, re.S)
    d['title'] = nodash(text(m.group(1))) if m else d['seoTitle']
    ld = re.search(r'<script type="application/ld\+json" class="aioseo-schema">(.*?)</script>', s, re.S)
    graph = json.loads(ld.group(1))['@graph'] if ld else []
    bp = next((g for g in graph if g.get('@type') in ('BlogPosting', 'Article', 'NewsArticle')), {})
    d['published'] = bp.get('datePublished') or meta(s, 'property', 'article:published_time')
    d['modified'] = bp.get('dateModified') or meta(s, 'property', 'article:modified_time')
    d['section'] = html.unescape(bp.get('articleSection', '') or '').split(',')[0].strip()
    faq = []
    for g in graph:
        if g.get('@type') == 'FAQPage':
            faq += [[q.get('name', ''), text((q.get('acceptedAnswer') or {}).get('text', ''))] for q in g.get('mainEntity', [])]
    d['faq'] = faq
    m = re.search(r'<p class="sh-byline">(.*?)</p>', s, re.S)
    d['byline'] = text(m.group(1)) if m else ''
    # hero image alt
    m = re.search(r'et_pb_image_0_tb_body[\s\S]*?<img[^>]*\salt="([^"]*)"', s)
    d['imageAlt'] = nodash(html.unescape(m.group(1))) if m else d['title']
    # reviewer box (E-E-A-T)
    m = re.search(r'<aside class="sh-reviewer"[\s\S]*?</aside>', s)
    rev = {}
    if m:
        a = m.group(0)
        rn = re.search(r'sh-reviewer-name">(.*?)</p>', a, re.S); rr = re.search(r'sh-reviewer-role">(.*?)</p>', a, re.S)
        rev = {'name': text(rn.group(1)) if rn else '', 'role': text(rr.group(1)) if rr else '',
               'bio': [nodash(text(p)) for p in re.findall(r'<p>(.*?)</p>', a, re.S)]}
    d['reviewer'] = rev
    # article body
    i = s.find('<div class="et_pb_module et_pb_post_content')
    body = ''
    if i > 0:
        seg = s[i:]
        start = seg.find('>') + 1
        end_candidates = [seg.find(k) for k in ('<div class="et_pb_module et_pb_text et_pb_text_2_tb_body', '<footer', '<div class="et_pb_module et_pb_text et_pb_text_3_tb_body') if seg.find(k) > 0]
        body = seg[start:min(end_candidates) if end_candidates else len(seg)]
    d['html'] = re.sub(r'\s*<p>Not sure which course fits you\?</p>\s*<p>Share your background and goal\.[^<]*</p>\s*$', '', clean_body(body)).strip()
    words = len(text(d['html']).split())
    d['words'] = words
    d['minutes'] = max(1, round(words / 220))
    return d


def save_image(d):
    if not d['ogImage']:
        d['image'] = None
        return
    os.makedirs(IMG, exist_ok=True)
    out = os.path.join(IMG, d['slug'] + '.webp')
    if not os.path.exists(out):
        raw = get(d['ogImage'], os.path.join(CACHE, 'img', d['slug'] + os.path.splitext(d['ogImage'])[1]), binary=True)
        im = Image.open(io.BytesIO(raw)).convert('RGB')
        im.thumbnail((1600, 1000), Image.LANCZOS)
        im.save(out, quality=82, method=6)
    w, h = Image.open(out).size
    d['image'] = f'assets/v13/blog/{d["slug"]}.webp'
    d['imageW'], d['imageH'] = w, h


if __name__ == '__main__':
    sm = get(BASE + '/post-sitemap.xml', os.path.join(CACHE, 'post-sitemap.xml'))
    urls = [u for u in re.findall(r'<loc><!\[CDATA\[(https://academy\.sherdil\.org/[^\]]+)\]\]></loc>', sm) if not re.search(r'\.(webp|png|jpe?g)$', u)]
    urls = [u for u in urls if u.rstrip('/') != BASE]
    posts = []
    for u in urls:
        slug = u.rstrip('/').rsplit('/', 1)[-1]
        try:
            s = get(u, os.path.join(CACHE, slug + '.html'))
            d = parse(u, s)
            save_image(d)
            posts.append(d)
            print(f"{slug[:60]:60} {d['words']:5}w  faq={len(d['faq'])}  img={'y' if d['image'] else 'n'}")
        except Exception as e:  # keep going; report at the end
            print('FAILED', u, e)
    posts.sort(key=lambda p: p['published'] or '', reverse=True)
    json.dump(posts, open(OUT, 'w', encoding='utf8', newline='\n'), ensure_ascii=False, indent=1)
    print(len(posts), 'posts ->', OUT)
