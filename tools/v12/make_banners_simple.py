"""Simple, readable course banners for design-v13 (800x450).

Layout: clean navy background with a soft provider-coloured glow, Sherdil logo,
2-line course title, one subtitle, one chip — and Muhammad Usman Khan on the right.
No timeline bars, floating tiles or giant background words (the old banners were too busy).

Usage: python tools/v12/make_banners_simple.py   ->  assets/v13/courses/<id>.webp
"""
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'v13', 'courses')
PERSON = os.path.join(ROOT, 'tools', 'v12', 'cutouts', 'usman-studio.png')
LOGO = os.path.join(ROOT, 'assets', 'img', 'live', 'academylogo-small.webp')
W, H, S = 800, 450, 2          # draw at 2x, downsample for crisp text
BAHN = 'C:/Windows/Fonts/bahnschrift.ttf'


def font(size, style='Bold'):
    f = ImageFont.truetype(BAHN, size * S)
    f.set_variation_by_name(style)
    return f


ACCENT = {'alibaba': '#ff6a00', 'special': '#f472b6', 'aws': '#ff9900', 'azure': '#3aa0ff', 'gcp': '#34c47c', 'multi': '#22d3ee', 'devops': '#8b6cff', 'teens': '#ffb020'}

COURSES = [
    ('aws-63', 'AWS 3-in-1', 'Weekend batch #63', 'Solutions Architect · SysOps · Developer', 'aws'),
    ('aws-64', 'AWS 3-in-1', 'Weekday batch #64', 'Solutions Architect · SysOps · Developer', 'aws'),
    ('golden-19', 'Multi-Cloud', 'Golden · Batch #19', 'AWS · Azure · Google Cloud · Alibaba', 'multi'),
    ('golden-20', 'Multi-Cloud', 'Golden · Batch #20', 'AWS · Azure · Google Cloud · Alibaba', 'multi'),
    ('premium', 'Multi-Cloud', 'Premium · Batch #3', '1-on-1 mentorship for career switchers', 'multi'),
    ('teens', 'Cloud Bootcamp', 'For Teens', 'AWS labs · welcome kit · exam account', 'teens'),
    ('azure', 'Azure 2-in-1', 'Batch #25', 'AZ-104 Administrator + AZ-500 Security', 'azure'),
    ('devops', 'DevOps Engineer', 'Sherdil Certified', 'Linux · Docker · Kubernetes · CI/CD', 'devops'),
    ('gcp', 'Google Cloud 2-in-1', 'Associate + Professional', 'Two Google Cloud certifications', 'gcp'),
    # inner-page course banners (data in src/site/data.mjs)
    ('golden-17', 'Multi-Cloud', 'Golden · Batch #17', 'AWS · Google Cloud · Alibaba Cloud', 'multi'),
    ('golden-18', 'Multi-Cloud', 'Golden · Batch #18', 'AWS · Google Cloud · Alibaba Cloud', 'multi'),
    ('golden-az104', 'Multi-Cloud Golden', 'Free AZ-104 training', 'AWS · Google Cloud · Alibaba · Azure', 'multi'),
    ('aws-fundamentals', 'AWS Fundamentals', 'One-day training', 'VPC · S3 · Trusted Advisor · CloudTrail', 'aws'),
    ('mentorship', 'Multicloud Mentorship', 'Sherdil Program', 'Hands-on labs · real client tasks', 'multi'),
    ('alibaba', 'Alibaba Cloud 2-in-1', 'Authorised partner', 'Networking · ECS · OSS · RAM · Security', 'alibaba'),
    ('diploma', 'Multi-Cloud Diploma', '12-month professional diploma', 'AWS · GCP · Alibaba · Azure · DevOps', 'multi'),
    ('gcp-masterclass', 'Google Cloud Masterclass', '25 hours', 'IAM · VPC · Compute Engine · Load balancing', 'gcp'),
    ('freelancing', 'Freelancing Launchpad', 'Upwork & Fiverr', '6 practical sessions for beginners', 'special'),
    ('devops-bootcamp', 'DevOps Bootcamp', '1-day · 80% hands-on', 'Linux · Git · Jenkins · Docker · K8s', 'devops'),
]


def hexrgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def make(cid, title, chip, sub, acc):
    A = hexrgb(ACCENT[acc])
    img = Image.new('RGB', (W * S, H * S), (7, 26, 51))
    # soft accent glow behind the person + a faint second glow top-left
    glow = Image.new('L', img.size, 0)
    d = ImageDraw.Draw(glow)
    d.ellipse((470 * S, 40 * S, 860 * S, 430 * S), fill=170)
    d.ellipse((-160 * S, -200 * S, 260 * S, 180 * S), fill=60)
    glow = glow.filter(ImageFilter.GaussianBlur(70 * S))
    img = Image.composite(Image.new('RGB', img.size, tuple(int(c * .75) for c in A)), img, glow)
    d = ImageDraw.Draw(img)
    # thin accent ring behind the head
    d.ellipse((520 * S, 60 * S, 800 * S, 340 * S), outline=A + (255,), width=3 * S)

    # person
    p = Image.open(PERSON).convert('RGBA')
    ph = int(H * S * 0.96)
    p = p.resize((int(p.width * ph / p.height), ph), Image.LANCZOS)
    img.paste(p, (int(W * S * 0.80 - p.width / 2), H * S - ph + 10 * S), p)

    d = ImageDraw.Draw(img)
    # logo pill
    logo = Image.open(LOGO).convert('RGBA').resize((34 * S, 34 * S), Image.LANCZOS)
    d.rounded_rectangle((36 * S, 36 * S, 236 * S, 78 * S), radius=21 * S, fill=(255, 255, 255))
    img.paste(logo, (41 * S, 40 * S), logo)
    d.text((82 * S, 46 * S), 'Sherdil IT Academy', font=font(17, 'Bold'), fill=(13, 27, 46))

    # title (wraps to 2 lines if needed)
    f = font(58, 'Bold Condensed')
    words, lines, cur = title.split(), [], ''
    for w_ in words:
        t = (cur + ' ' + w_).strip()
        if d.textlength(t, font=f) > 430 * S and cur:
            lines.append(cur)
            cur = w_
        else:
            cur = t
    lines.append(cur)
    y = 150 * S if len(lines) == 1 else 118 * S
    for ln in lines:
        d.text((36 * S, y), ln, font=f, fill=(255, 255, 255))
        y += 62 * S
    # chip
    cf = font(19, 'Bold')
    cw = d.textlength(chip, font=cf)
    d.rounded_rectangle((36 * S, y + 14 * S, 36 * S + cw + 28 * S, y + 50 * S), radius=18 * S, fill=A)
    d.text((50 * S, y + 21 * S), chip, font=cf, fill=(10, 20, 40))
    # subtitle
    d.text((36 * S, y + 68 * S), sub, font=font(18, 'SemiBold SemiCondensed'), fill=(185, 205, 228))

    os.makedirs(OUT, exist_ok=True)
    img.resize((W, H), Image.LANCZOS).save(os.path.join(OUT, f'{cid}.webp'), quality=88, method=6)
    print('built', cid)


if __name__ == '__main__':
    import sys
    only = set(sys.argv[1:])
    for c in COURSES:
        if not only or c[0] in only:
            make(*c)
