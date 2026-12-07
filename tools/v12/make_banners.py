"""Generate YouTube-thumbnail style course banners (1600x900) for the v12 course cards.

Style reference: iSkills "SEBT NEXT" thumbnail — giant condensed title behind a real trainer cut-out,
blurred app-tile icons, a big stat with highlighted label, and a timeline bar.
Adapted to Sherdil blue. ONLY real people (trainer portraits from assets/img/team-hd, cut out with
OpenCV GrabCut into tools/v12/cutouts) and ONLY verified facts are used.

Usage:  python tools/v12/make_banners.py
Output: assets/v12/img/courses/<id>.webp (1600x900) + <id>-800.webp
"""
import math
import os
import random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'v12', 'img', 'courses')
CUT = os.path.join(ROOT, 'tools', 'v12', 'cutouts')
LOGO = os.path.join(ROOT, 'assets', 'img', 'live', 'academylogo-small.webp')
W, H = 1600, 900

IMPACT = 'C:/Windows/Fonts/impact.ttf'
BAHN = 'C:/Windows/Fonts/bahnschrift.ttf'


def bahn(size, style='Bold Condensed'):
    f = ImageFont.truetype(BAHN, size)
    f.set_variation_by_name(style)
    return f


# Provider palettes: (deep background, glow, accent)
PAL = {
    'aws': ((7, 26, 56), (22, 125, 192), (255, 153, 0)),
    'azure': ((6, 26, 62), (0, 120, 212), (80, 190, 255)),
    'gcp': ((8, 30, 60), (22, 125, 192), (52, 168, 83)),
    'alibaba': ((10, 24, 52), (22, 125, 192), (255, 106, 0)),
    'multi': ((6, 28, 64), (22, 125, 192), (34, 211, 238)),
    'devops': ((14, 20, 58), (91, 72, 255), (124, 92, 255)),
    'career': ((8, 28, 60), (22, 125, 192), (245, 179, 1)),
}

# Floating app-style tiles (generic labels in provider colours — not official logos)
TILES = [('AWS', (255, 153, 0)), ('Az', (0, 120, 212)), ('GCP', (52, 168, 83)), ('ALI', (255, 106, 0)),
         ('K8s', (50, 108, 229)), ('CI', (36, 41, 47)), ('>_', (16, 185, 129)), ('IaC', (124, 92, 255))]

COURSES = [
    # id, title, kicker (second big word), subtitle lines, provider, person, stat, stat label, chips
    dict(id='aws-3in1', title='AWS', kicker='3-IN-1', sub=['THREE ASSOCIATE CERTIFICATIONS', 'IN ONE BATCH'], p='aws',
         person='usman-studio', stat='700+', label=['CERTIFIED', 'PROFESSIONALS'], chips=['SOLUTIONS ARCHITECT', 'SYSOPS', 'DEVELOPER']),
    dict(id='azure-2in1', title='AZURE', kicker='2-IN-1', sub=['ADMINISTRATOR + SECURITY', 'ENGINEER'], p='azure',
         person='usman-studio', stat='AZ-104', label=['+ AZ-500', 'IN ONE BATCH'], chips=['AZ-104', 'AZ-500']),
    dict(id='gcp-masterclass', title='GOOGLE', kicker='CLOUD', sub=['MASTERCLASS WITH', 'HANDS-ON LABS'], p='gcp',
         person='usman-studio', stat='GCP', label=["PAKISTAN'S EXCLUSIVE", 'GCP TRAINING'], chips=['MASTERCLASS']),
    dict(id='devops-engineer', title='DEVOPS', kicker='ENGINEER', sub=['SHERDIL CERTIFIED', 'DEVOPS ENGINEER'], p='devops',
         person='usman-studio', stat='K8S', label=['DOCKER · CI/CD', 'LINUX'], chips=['LINUX', 'DOCKER', 'KUBERNETES', 'CI/CD']),
    dict(id='multicloud-golden', title='MULTI', kicker='CLOUD', sub=['GOLDEN PROGRAMME', 'AWS · AZURE · GCP · ALIBABA'], p='multi',
         person='usman-studio', stat='4', label=['CLOUDS IN', 'ONE PROGRAMME'], chips=['AWS', 'AZURE', 'GCP', 'ALIBABA']),
    dict(id='multicloud-premium', title='PREMIUM', kicker='MULTI-CLOUD', sub=['WITH 1-ON-1', 'MENTORSHIP'], p='multi',
         person='usman-studio', stat='1:1', label=['PERSONAL', 'MENTORSHIP'], chips=['CAREER SWITCH']),
    dict(id='diploma', photo='anniv7-award.webp', title='DIPLOMA', kicker='MULTI-CLOUD', sub=['PROFESSIONAL DIPLOMA IN', 'MULTI-CLOUD ENGINEERING'], p='multi',
         person='usman-studio', stat='10,000+', label=['STUDENTS', 'TRAINED'], chips=['AWS', 'AZURE', 'GCP', 'ALIBABA']),
    dict(id='mentorship', photo='anniv6-meet.webp', title='MENTORSHIP', kicker='MULTI-CLOUD', sub=['SHERDIL MULTICLOUD', 'MENTORSHIP PROGRAM'], p='career',
         person='usman-studio', stat='24', label=['COUNTRIES', 'REACHED'], chips=['GUIDED PATH']),
    # No verified trainer photo for these: person-less layout with a big tile cluster.
    dict(id='aws-fundamentals', photo='training-10pearls-a.webp', title='AWS', kicker='FUNDAMENTALS', sub=['ONE-DAY', 'TRAINING'], p='aws',
         person='usman-studio', stat='1', label=['DAY TO START', 'YOUR CLOUD JOURNEY'], chips=['CORE AWS SERVICES']),
    dict(id='alibaba-2in1', photo='lab-2017-b.webp', title='ALIBABA', kicker='CLOUD 2-IN-1', sub=['FROM AN AUTHORISED', 'ALIBABA CLOUD PARTNER'], p='alibaba',
         person='usman-studio', stat='2', label=['CERTIFICATIONS', 'ONE COURSE'], chips=['AUTHORISED PARTNER']),
    dict(id='devops-bootcamp', photo='itcn-2024-b.webp', title='DEVOPS', kicker='1-DAY BOOTCAMP', sub=['THE DEVOPS TOOLCHAIN', 'HANDS-ON IN ONE DAY'], p='devops',
         person='usman-studio', stat='1', label=['DAY', 'HANDS-ON'], chips=['DOCKER', 'CI/CD']),
    dict(id='teens', photo='class-whiteboard-2017.webp', title='CLOUD', kicker='BOOTCAMP', sub=['FOR TEENS', 'AWS LABS · WELCOME KIT'], p='aws',
         person='usman-studio', stat='TEENS', label=['AWS LMS +', 'EXAM ACCOUNT'], chips=['AWS LABS', 'WELCOME KIT']),
    dict(id='freelancing', photo='meetup-2020.webp', title='FREELANCE', kicker='LAUNCHPAD', sub=['UPWORK & FIVERR', 'PRACTICAL TRAINING'], p='career',
         person='usman-studio', stat='2', label=['PLATFORMS', 'UPWORK · FIVERR'], chips=['UPWORK', 'FIVERR']),
    dict(id='aws-3in1-weekdays', title='AWS', kicker='3-IN-1', sub=['WEEKDAY BATCH', 'THREE ASSOCIATE CERTIFICATIONS'], p='aws',
         person='usman-studio', stat='700+', label=['CERTIFIED', 'PROFESSIONALS'], chips=[]),
    dict(id='multicloud-golden-az104', title='MULTI', kicker='CLOUD', sub=['GOLDEN + FREE AZ-104', 'AWS · GCP · ALIBABA · AZURE'], p='multi',
         person='usman-studio', stat='4', label=['CLOUDS IN', 'ONE PROGRAMME'], chips=[]),
    dict(id='gcp-2in1', title='GOOGLE', kicker='CLOUD 2-IN-1', sub=['ASSOCIATE + PROFESSIONAL', 'GOOGLE CLOUD CERTIFICATIONS'], p='gcp',
         person='usman-studio', stat='2', label=['CERTIFICATIONS', 'ONE COURSE'], chips=[]),
]


def rounded(draw, box, r, fill):
    draw.rounded_rectangle(box, radius=r, fill=fill)


def text_w(draw, text, font):
    b = draw.textbbox((0, 0), text, font=font)
    return b[2] - b[0], b[3] - b[1], b[1]


def background(p):
    deep, glow, _ = PAL[p]
    bg = Image.new('RGB', (W, H), deep)
    # radial glow behind the centre/person
    g = Image.new('L', (W, H), 0)
    gd = ImageDraw.Draw(g)
    for i in range(60, 0, -1):
        r = i * 13
        gd.ellipse((W * 0.55 - r, H * 0.55 - r, W * 0.55 + r, H * 0.55 + r), fill=int(255 * (1 - i / 60) ** 1.6))
    bg = Image.composite(Image.new('RGB', (W, H), glow), bg, g.filter(ImageFilter.GaussianBlur(40)))
    # faint grid
    d = ImageDraw.Draw(bg, 'RGBA')
    for x in range(0, W, 64):
        d.line([(x, 0), (x, H)], fill=(255, 255, 255, 10))
    for y in range(0, H, 64):
        d.line([(0, y), (W, y)], fill=(255, 255, 255, 10))
    return bg


def tile(label, color, size):
    t = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(t)
    d.rounded_rectangle((0, 0, size - 1, size - 1), radius=int(size * 0.24), fill=color + (255,))
    d.rounded_rectangle((3, 3, size - 4, size - 4), radius=int(size * 0.22), outline=(255, 255, 255, 60), width=3)
    f = bahn(int(size * (0.42 if len(label) <= 2 else 0.32)))
    w, h, top = text_w(d, label, f)
    d.text(((size - w) / 2, (size - h) / 2 - top), label, font=f, fill=(255, 255, 255))
    return t


def floating_tiles(img, rng, person):
    spots = [(70, 560, 120, 6), (1430, 120, 110, 5), (1480, 620, 130, 7), (980, 90, 90, 9), (560, 760, 100, 8), (1250, 760, 96, 6)]
    if person is None:
        spots += [(300, 120, 90, 7)]
    for (x, y, s, blur), (lab, col) in zip(spots, rng.sample(TILES, len(spots))):
        t = tile(lab, col, s).rotate(rng.uniform(-14, 14), expand=True, resample=Image.BICUBIC)
        t = t.filter(ImageFilter.GaussianBlur(blur))
        img.alpha_composite(t, (int(x), int(y)))


def silhouette(kind):
    """Dark 'teacher shade' used when the trainer has no photo (or the trainer is not published).
    kind 'm' = shape from a real male cut-out's outline; 'f' = drawn bust with a head-scarf outline."""
    if kind == 'm':
        a = Image.open(os.path.join(CUT, 'Muhammad-Saqib-DP.png')).split()[3]
    else:
        a = Image.new('L', (1122, 1402), 0)
        d = ImageDraw.Draw(a)
        cx = 561
        d.ellipse((cx - 330, 980, cx + 330, 1700), fill=255)        # shoulders
        d.rectangle((cx - 330, 1250, cx + 330, 1402), fill=255)
        d.ellipse((cx - 250, 170, cx + 250, 760), fill=255)          # scarf around head
        d.polygon([(cx - 250, 470), (cx + 250, 470), (cx + 300, 1080), (cx - 300, 1080)], fill=255)  # drape
        a = a.filter(ImageFilter.GaussianBlur(3))
    w, h = a.size
    # vertical dark gradient fill (navy -> near black) so it reads as a shaded person, not a hole
    grad = Image.new('RGB', (1, h))
    for y in range(h):
        t = y / h
        grad.putpixel((0, y), (int(14 - 8 * t), int(28 - 16 * t), int(52 - 30 * t)))
    body = grad.resize((w, h)).convert('RGBA')
    body.putalpha(a)
    return body


def person_layer(name):
    cut = silhouette(name[-1]) if name.startswith('silhouette') else Image.open(os.path.join(CUT, f'{name}.png')).convert('RGBA')
    scale = 860 / cut.height
    cut = cut.resize((int(cut.width * scale), 860), Image.LANCZOS)
    # soft white rim glow like the reference
    a = cut.split()[3]
    glow = Image.new('RGBA', cut.size, (255, 255, 255, 0))
    glow.putalpha(a.filter(ImageFilter.GaussianBlur(18)).point(lambda v: int(v * 0.55)))
    return cut, glow


def photo_card(img, photo):
    """Real Sherdil class/event photo in a tilted white frame (used when no trainer photo is verified)."""
    ph = Image.open(os.path.join(ROOT, 'assets', 'img', 'photos', photo)).convert('RGB')
    fw, fh = 540, 340
    s = max(fw / ph.width, fh / ph.height)
    ph = ph.resize((int(ph.width * s), int(ph.height * s)), Image.LANCZOS)
    ph = ph.crop(((ph.width - fw) // 2, (ph.height - fh) // 2, (ph.width - fw) // 2 + fw, (ph.height - fh) // 2 + fh))
    card = Image.new('RGBA', (fw + 28, fh + 28), (255, 255, 255, 255))
    m = Image.new('L', card.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, card.width - 1, card.height - 1), radius=26, fill=255)
    pm = Image.new('L', (fw, fh), 0)
    ImageDraw.Draw(pm).rounded_rectangle((0, 0, fw - 1, fh - 1), radius=16, fill=255)
    card.paste(ph, (14, 14), pm)
    card.putalpha(m)
    shadow = Image.new('RGBA', (card.width + 120, card.height + 120), (0, 0, 0, 0))
    sm = Image.new('L', shadow.size, 0)
    ImageDraw.Draw(sm).rounded_rectangle((60, 80, 60 + card.width, 80 + card.height), radius=26, fill=150)
    shadow.putalpha(sm.filter(ImageFilter.GaussianBlur(28)))
    shadow = shadow.rotate(-5, expand=True, resample=Image.BICUBIC)
    card = card.rotate(-5, expand=True, resample=Image.BICUBIC)
    cx, cy = 800, 528
    img.alpha_composite(shadow, (cx - shadow.width // 2, cy - shadow.height // 2))
    img.alpha_composite(card, (cx - card.width // 2, cy - card.height // 2))


def make(c):
    rng = random.Random(c['id'])
    deep, glow, accent = PAL[c['p']]
    img = background(c['p']).convert('RGBA')
    floating_tiles(img, rng, c['person'])
    d = ImageDraw.Draw(img)

    # --- giant title (behind the person) ---
    title = c['title']
    size = 400
    f = ImageFont.truetype(IMPACT, size)
    while text_w(d, title, f)[0] > W - 120 and size > 160:
        size -= 10
        f = ImageFont.truetype(IMPACT, size)
    tw, th, top = text_w(d, title, f)
    tx, ty = (W - tw) / 2, 30 - top
    # drop shadow
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((tx + 10, ty + 14), title, font=f, fill=(0, 0, 0, 110))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
    d.text((tx, ty), title, font=f, fill=(255, 255, 255))

    # --- person or tile cluster ---
    if c['person']:
        cut, rim = person_layer(c['person'])
        px = int(W * 0.54 - cut.width / 2)
        py = H - cut.height + 10
        img.alpha_composite(rim, (px, py))
        img.alpha_composite(cut, (px, py))
        if c.get('tag'):
            td = ImageDraw.Draw(img)
            tf = bahn(34, 'SemiBold SemiCondensed')
            tw_, th_, ttop = text_w(td, c['tag'], tf)
            tx_, ty_ = int(W * 0.54 - tw_ / 2), 640
            td.rounded_rectangle((tx_ - 22, ty_ - 12, tx_ + tw_ + 22, ty_ + th_ + 18), radius=30, fill=(255, 255, 255))
            td.text((tx_, ty_ - ttop), c['tag'], font=tf, fill=(13, 27, 46))
    else:
        photo_card(img, c['photo'])
    d = ImageDraw.Draw(img)
    # kicker (script-like accent word on top of the title, like "sixteen")
    kf = bahn(88)
    kw, kh, ktop = text_w(d, c['kicker'], kf)
    kx = min(W - kw - 60, tx + tw - kw * 0.9)
    ky = ty + top + th - 40
    pad = 16
    d.rounded_rectangle((kx - pad, ky + ktop - 8, kx + kw + pad, ky + ktop + kh + 14), radius=12, fill=accent)
    d.text((kx, ky), c['kicker'], font=kf, fill=(10, 20, 40) if c['p'] in ('aws', 'career', 'multi') else (255, 255, 255))


    # --- left: Sherdil badge + subtitle ---
    bx, by = 48, 470
    logo = Image.open(LOGO).convert('RGBA').resize((70, 70), Image.LANCZOS)
    d.rounded_rectangle((bx, by, bx + 480, by + 100), radius=6, fill=(255, 255, 255))
    d.rectangle((bx + 6, by + 100, bx + 486, by + 106), fill=(211, 38, 29))
    d.rectangle((bx + 480, by + 6, bx + 486, by + 106), fill=(211, 38, 29))
    img.alpha_composite(logo, (bx + 14, by + 15))
    d.text((bx + 98, by + 14), 'Sherdil IT Academy', font=bahn(34, 'Bold'), fill=(13, 27, 46))
    d.text((bx + 98, by + 56), "Pakistan's first multi-cloud academy", font=bahn(24, 'SemiBold SemiCondensed'), fill=(22, 125, 192))
    sf = bahn(54, 'SemiBold Condensed')
    y = by + 130
    for line in c['sub']:
        d.text((bx, y), line, font=sf, fill=(255, 255, 255))
        y += 58

    # --- right: big stat + highlighted label ---
    stf = bahn(150, 'Bold Condensed')
    sw, sh_, stop = text_w(d, c['stat'], stf)
    sx = W - 60 - max(sw, 330)
    sy = 430
    d.text((sx, sy - stop), c['stat'], font=stf, fill=(255, 255, 255))
    lf = bahn(50, 'Bold Condensed')
    ly = sy + sh_ + 14
    for line in c['label']:
        lw, lh, ltop = text_w(d, line, lf)
        d.rectangle((sx - 6, ly - 4, sx + lw + 10, ly + lh + 12), fill=(245, 179, 1))
        d.text((sx, ly - ltop + 2), line, font=lf, fill=(13, 27, 46))
        ly += lh + 22

    # --- bottom: 2017 → today progress bar (Sherdil timeline, verified dates only) ---
    years = ['2017', '2019', '2020', '2022', '2024', '2026']
    x0, x1, yb = 260, W - 260, H - 70
    yf = bahn(40, 'SemiBold Condensed')
    for i, yr in enumerate(years):
        x = x0 + (x1 - x0) * i / (len(years) - 1)
        yw = text_w(d, yr, yf)[0]
        d.text((x - yw / 2, yb - 96), yr, font=yf, fill=(255, 255, 255))
        d.line([(x, yb - 46), (x, yb - 10)], fill=(255, 255, 255), width=3)
    d.rounded_rectangle((x0 - 30, yb - 12, x1 + 30, yb + 40), radius=26, fill=(255, 255, 255))
    d.rounded_rectangle((x0 - 30, yb - 12, x0 + (x1 - x0) * 0.93, yb + 40), radius=26, fill=accent)

    img = img.convert('RGB')
    os.makedirs(OUT, exist_ok=True)
    img.save(os.path.join(OUT, f"{c['id']}.webp"), quality=84, method=6)
    img.resize((800, 450), Image.LANCZOS).save(os.path.join(OUT, f"{c['id']}-800.webp"), quality=84, method=6)
    print('built', c['id'])


if __name__ == '__main__':
    import sys
    only = sys.argv[1:]
    for c in COURSES:
        if not only or c['id'] in only:
            make(c)
