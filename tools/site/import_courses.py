"""Import the full course details from the old WordPress site (academy.sherdil.org).

    python tools/site/import_courses.py            # fetch all course pages
    python tools/site/import_courses.py --offline  # re-parse the cached HTML only

Writes src/site/courses-official.json: for every course, its sections in page order
(heading + bullet items / paragraphs), the "Course Includes" fee & schedule table,
downloadable outlines, preview video and meta description. data.mjs merges this in,
so the course pages show exactly what the official site shows.
"""
import html
import json
import os
import re
import sys
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CACHE = os.path.join(ROOT, 'tools', 'site', 'cache')
OUT = os.path.join(ROOT, 'src', 'site', 'courses-official.json')
SLUGS = [
    'aws-3in1-course-outline', 'aws-gcp-alibaba-weekday', 'aws-fundamentals', 'cloud-computing-bootcamp-for-teens',
    'aws-gcp-alibaba', 'aws-3in1-weekdays', 'multicloud-premium-course', 'azure-2-in-1-course-outline',
    'sherdil-multicloud-mentorship-program', 'alibaba-2-in-1-course-outline', 'professional-diploma-in-multicloud',
    'google-cloud-masterclass', 'aws-gcp-alibaba-azure-weekday', 'professional-freelancing', 'devops-engineer', 'devops-bootcamp',
]


def clean(fragment):
    t = re.sub(r'<br\s*/?>', ' · ', fragment)
    t = re.sub(r'<[^>]+>', '', t)
    t = html.unescape(t).replace(' ', ' ')
    t = re.sub(r'\s+', ' ', t).strip(' ·')
    t = re.sub(r'(?<=\d)\s*[–—]\s*(?=\d)', '-', t)   # 12–19 -> 12-19 (no long dashes on the site)
    t = re.sub(r'\s*[–—]\s*', ' - ', t)
    return t.strip()


def fetch(slug):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, slug + '.html')
    if '--offline' not in sys.argv or not os.path.exists(path):
        req = urllib.request.Request(f'https://academy.sherdil.org/courses/{slug}/', headers={'User-Agent': 'Mozilla/5.0 (site import)'})
        with urllib.request.urlopen(req, timeout=60) as r:
            open(path, 'wb').write(r.read())
    return open(path, encoding='utf8', errors='ignore').read()


def parse(slug, s):
    d = {'slug': slug}
    m = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S)
    d['h1'] = clean(m.group(1)) if m else ''
    m = re.search(r'<meta name="description" content="([^"]*)"', s)
    d['meta'] = re.sub(r'\s*[\u2013\u2014]\s*', ', ', html.unescape(m.group(1))) if m else ''
    m = re.search(r'property="og:image" content="([^"]*)"', s)
    d['ogImage'] = m.group(1) if m else ''
    m = re.search(r'youtube\.com/embed/([A-Za-z0-9_-]{6,})', s)
    d['video'] = m.group(1) if m else None
    d['downloads'] = [
        {'name': clean(a), 'size': clean(b), 'url': c}
        for a, b, c in re.findall(r'<tr>\s*<td>(.*?)</td>\s*<td>(.*?)</td>\s*<td>.*?</td>\s*<td><a href="([^"]+\.pdf)"', s, re.S)
    ]
    d['includes'] = [
        [clean(a).rstrip(':'), clean(b)]
        for a, b in re.findall(r'<span class="feature-label">(.*?)</span>\s*<span class="feature-value">(.*?)</span>', s, re.S)
    ]

    # main content: from the <h1> to the footer, minus the downloads table and the fee box
    a = s.find('<h1')
    e = s.find('<footer', a)
    body = s[a:e if e > a else len(s)]
    body = re.sub(r'<(script|style|noscript|svg)[\s\S]*?</\1>', '', body)
    body = re.sub(r'<table class="custom-course-downloads-table"[\s\S]*?</table>', '', body)
    body = re.sub(r'<div class="course-details">[\s\S]*?</ul>', '', body)
    body = re.sub(r'<form[\s\S]*?</form>', '', body)
    body = re.sub(r'<h1[^>]*>.*?</h1>', '', body, flags=re.S)
    # headings nested inside list items become real section headings
    body = re.sub(r'<li(?:\s[^>]*)?>(\s*<h[2-5])', r'\1', body)
    sections, cur = [], None
    for m in re.finditer(r'<(h[2-5])(?:\s[^>]*)?>(.*?)</\1>|<li(?:\s[^>]*)?>((?:(?!<(?:li|ul|h[1-6]|section)[\s>]).)*?)</li>|<p(?:\s[^>]*)?>((?:(?!</?(?:p|li|ul|h[1-6]|div|section)[\s>]).)*)', body, re.S):
        if m.group(1):
            text = clean(m.group(2))
            if not text:
                continue
            cur = {'h': text, 'items': [], 'paras': []}
            sections.append(cur)
        else:
            text = clean(m.group(3) if m.group(3) is not None else m.group(4))
            if not text or text.startswith('Read More') or text in ('Questions about this course?', 'Leave your WhatsApp number. An advisor will reply within one working day.'):
                continue
            if cur is None:
                cur = {'h': '', 'items': [], 'paras': []}
                sections.append(cur)
            (cur['items'] if m.group(3) is not None else cur['paras']).append(text)
    d['sections'] = [x for x in sections if x['items'] or x['paras'] or x['h']]
    return d


if __name__ == '__main__':
    data = []
    for slug in SLUGS:
        d = parse(slug, fetch(slug))
        print(f"{slug}: {len(d['sections'])} sections, {len(d['includes'])} includes, video={bool(d['video'])}, pdf={len(d['downloads'])}")
        data.append(d)
    json.dump(data, open(OUT, 'w', encoding='utf8', newline='\n'), ensure_ascii=False, indent=1)
    print('wrote', OUT)
