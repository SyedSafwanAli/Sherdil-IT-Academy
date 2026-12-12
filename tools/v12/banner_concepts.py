"""12 course featured-image concepts for approval (sample course: AWS 3-in-1, Batch #63).

    python tools/v12/banner_concepts.py   ->  _backup/banner-concepts/concept-XX.png + sheet.png + index.html

Facts used are the official ones for the batch. Once a concept is approved, its layout
goes into make_banners_simple.py and every course banner is regenerated.
"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, '_backup', 'banner-concepts')
PERSON = Image.open(os.path.join(ROOT, 'tools', 'v12', 'cutouts', 'usman-studio.png')).convert('RGBA')
LOGO = Image.open(os.path.join(ROOT, 'assets', 'img', 'live', 'academylogo-small.webp')).convert('RGBA')
W, H, S = 800, 450, 2
F = 'C:/Windows/Fonts/'

C = dict(title='AWS 3-in-1', chip='Weekend batch #63', sub='Solutions Architect · SysOps · Developer',
         date='Starts 6 Dec 2026', mode='Online', fee='PKR 90,000', dur='4 months', certs=['Solutions Architect', 'SysOps Admin', 'Developer'])
NAVY, BLUE, CYAN, AMBER, ORANGE, WHITE, INK = (7, 26, 51), (22, 125, 192), (34, 211, 238), (255, 176, 32), (255, 153, 0), (255, 255, 255), (11, 27, 48)


def font(name, size, var=None):
    f = ImageFont.truetype(F + name, int(size * S))
    if var:
        f.set_variation_by_name(var)
    return f


BAH = lambda s, v='Bold': font('bahnschrift.ttf', s, v)
SEG = lambda s: font('segoeui.ttf', s)
SEGB = lambda s: font('segoeuib.ttf', s)
BLK = lambda s: font('seguibl.ttf', s)
IMP = lambda s: font('impact.ttf', s)


def canvas(color):
    return Image.new('RGBA', (W * S, H * S), color + (255,) if len(color) == 3 else color)


def gradient(c1, c2, angle='h'):
    g = Image.new('RGBA', (W * S, H * S))
    d = ImageDraw.Draw(g)
    n = W * S if angle == 'h' else H * S
    for i in range(n):
        t = i / n
        col = tuple(int(c1[k] + (c2[k] - c1[k]) * t) for k in range(3)) + (255,)
        if angle == 'h':
            d.line([(i, 0), (i, H * S)], fill=col)
        else:
            d.line([(0, i), (W * S, i)], fill=col)
    return g


def glow(img, box, color, blur=70, alpha=170):
    m = Image.new('L', img.size, 0)
    ImageDraw.Draw(m).ellipse([v * S for v in box], fill=alpha)
    m = m.filter(ImageFilter.GaussianBlur(blur * S))
    img.alpha_composite(Image.composite(Image.new('RGBA', img.size, color + (255,)), Image.new('RGBA', img.size, (0, 0, 0, 0)), m))


def person(img, h=440, cx=640, bottom=450, gray=False, shadow=True):
    p = PERSON.copy()
    ph = int(h * S)
    p = p.resize((int(p.width * ph / p.height), ph), Image.LANCZOS)
    if gray:
        g = ImageOps.grayscale(p.convert('RGB')).convert('RGBA')
        g.putalpha(p.getchannel('A'))
        p = g
    x, y = int(cx * S - p.width / 2), int(bottom * S - ph)
    if shadow:
        sh = Image.new('RGBA', p.size, (0, 0, 0, 0))
        sh.putalpha(p.getchannel('A').point(lambda a: int(a * .45)))
        sh = sh.filter(ImageFilter.GaussianBlur(14 * S))
        img.alpha_composite(sh, (x + 10 * S, y + 6 * S))
    img.alpha_composite(p, (x, y))


def logo_pill(img, x=28, y=26, dark=False):
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([x * S, y * S, (x + 196) * S, (y + 40) * S], radius=20 * S, fill=(INK if dark else WHITE) + (255,))
    lg = LOGO.resize((32 * S, 32 * S), Image.LANCZOS)
    img.alpha_composite(lg, ((x + 5) * S, (y + 4) * S))
    d.text(((x + 44) * S, (y + 10) * S), 'Sherdil IT Academy', font=SEGB(14), fill=WHITE if dark else INK)


def chip(d, x, y, text, bg, fg, f=None, pad=12, r=14, h=30):
    f = f or SEGB(14)
    w = d.textlength(text, font=f) / S
    d.rounded_rectangle([x * S, y * S, (x + w + pad * 2) * S, (y + h) * S], radius=r * S, fill=bg)
    d.text(((x + pad) * S, (y + (h - 20) / 2 + 1) * S), text, font=f, fill=fg)
    return x + w + pad * 2


def text(d, xy, s, f, fill, anchor='la'):
    d.text((xy[0] * S, xy[1] * S), s, font=f, fill=fill, anchor=anchor)


def layer(img, draw_fn):
    """draw semi-transparent shapes on their own layer, then blend (ImageDraw alone does not blend alpha)"""
    ov = Image.new('RGBA', img.size, (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(ov))
    img.alpha_composite(ov)


def save(img, n, name):
    os.makedirs(OUT, exist_ok=True)
    img.convert('RGB').resize((W, H), Image.LANCZOS).save(os.path.join(OUT, f'concept-{n:02d}.png'))
    print(n, name)


# ---------------------------------------------------------------------------------------------
def c1():  # Split light: white left, blue panel right
    img = canvas(WHITE); d = ImageDraw.Draw(img)
    d.rounded_rectangle([470 * S, -40 * S, 840 * S, 490 * S], radius=60 * S, fill=BLUE + (255,))
    glow(img, (520, 60, 820, 360), CYAN, 60, 120)
    d = ImageDraw.Draw(img)
    layer(img, lambda o: o.ellipse([500 * S, 70 * S, 780 * S, 350 * S], outline=WHITE + (90,), width=3 * S))
    person(img, 430, 640)
    logo_pill(img, dark=True)
    d = ImageDraw.Draw(img)
    text(d, (30, 120), C['title'], BAH(66, 'Bold Condensed'), INK)
    chip(d, 32, 200, C['chip'], ORANGE + (255,), INK)
    text(d, (32, 248), C['sub'], SEG(16), (77, 93, 114))
    x = chip(d, 32, 300, C['date'], (230, 241, 251, 255), BLUE)
    chip(d, x + 8, 300, C['mode'], (230, 241, 251, 255), BLUE)
    save(img, 1, 'Split light')


def c2():  # Diagonal brand gradient + outlined giant word
    img = gradient((11, 98, 156), (34, 190, 230)); d = ImageDraw.Draw(img)
    layer(img, lambda o: o.text((-20 * S, 200 * S), 'AWS', font=BLK(260), fill=(255, 255, 255, 18), stroke_width=2 * S, stroke_fill=(255, 255, 255, 80)))
    person(img, 440, 650)
    logo_pill(img)
    d = ImageDraw.Draw(img)
    text(d, (30, 112), C['title'], BLK(58), WHITE)
    chip(d, 32, 196, C['chip'], AMBER + (255,), INK)
    text(d, (32, 246), C['sub'], SEGB(15), (225, 240, 252))
    layer(img, lambda o: o.rounded_rectangle([32 * S, 330 * S, 300 * S, 392 * S], radius=16 * S, fill=(255, 255, 255, 40), outline=(255, 255, 255, 90), width=S))
    d = ImageDraw.Draw(img)
    text(d, (48, 340), 'Course fee', SEG(12), (225, 240, 252)); text(d, (48, 356), C['fee'], BLK(22), WHITE)
    text(d, (180, 340), 'Starts', SEG(12), (225, 240, 252)); text(d, (180, 356), '6 Dec', BLK(22), WHITE)
    save(img, 2, 'Brand gradient + outline word')


def c3():  # Editorial light with orange rule
    img = canvas((246, 249, 252)); d = ImageDraw.Draw(img)
    d.rectangle([520 * S, 0, W * S, H * S], fill=(232, 240, 248, 255))
    for i in range(0, 300, 14):
        d.line([(540 * S, (40 + i) * S), (780 * S, (40 + i) * S)], fill=(210, 224, 238, 255), width=S)
    person(img, 440, 660, shadow=False)
    d = ImageDraw.Draw(img)
    text(d, (32, 34), 'SHERDIL IT ACADEMY  ·  COURSE', SEGB(12), BLUE)
    text(d, (30, 70), 'AWS', BLK(96), INK)
    text(d, (30, 176), '3-in-1', BLK(96), INK)
    d.rectangle([34 * S, 300 * S, 130 * S, 306 * S], fill=ORANGE + (255,))
    text(d, (32, 320), C['sub'], SEG(16), (77, 93, 114))
    text(d, (32, 352), f"{C['chip']}  ·  {C['date']}", SEGB(15), INK)
    save(img, 3, 'Editorial light')


def c4():  # Glassmorphism card over cloud-blue blur
    img = gradient((8, 40, 90), (20, 120, 200))
    glow(img, (-80, -60, 300, 300), CYAN, 70, 180); glow(img, (420, 180, 860, 520), AMBER, 90, 110)
    person(img, 440, 640)
    d = ImageDraw.Draw(img)
    card = Image.new('RGBA', img.size, (0, 0, 0, 0)); cd = ImageDraw.Draw(card)
    cd.rounded_rectangle([28 * S, 92 * S, 440 * S, 390 * S], radius=26 * S, fill=(255, 255, 255, 46), outline=(255, 255, 255, 110), width=2 * S)
    img.alpha_composite(card)
    logo_pill(img)
    d = ImageDraw.Draw(img)
    text(d, (52, 116), C['title'], BAH(58, 'Bold Condensed'), WHITE)
    chip(d, 54, 190, C['chip'], AMBER + (255,), INK)
    text(d, (54, 236), C['sub'], SEG(15), (230, 240, 250))
    for i, (k, v) in enumerate([('Starts', '6 Dec'), ('Mode', 'Online'), ('Fee', '90,000')]):
        x = 54 + i * 124
        text(d, (x, 300), k.upper(), SEGB(11), (190, 215, 240)); text(d, (x, 318), v, BLK(22), WHITE)
    save(img, 4, 'Glass card')


def c5():  # Provider colour full bleed (AWS orange)
    img = gradient((255, 168, 30), (255, 120, 0)); d = ImageDraw.Draw(img)
    d.ellipse([470 * S, 30 * S, 900 * S, 460 * S], fill=(255, 205, 120, 255))
    person(img, 440, 650)
    logo_pill(img, dark=True)
    d = ImageDraw.Draw(img)
    text(d, (30, 112), C['title'], BLK(60), INK)
    chip(d, 32, 196, C['chip'], INK + (255,), WHITE)
    text(d, (32, 246), C['sub'], SEGB(15), (70, 40, 0))
    chip(d, 32, 330, '3 AWS certifications in one batch', WHITE + (255,), INK, SEGB(15), 16, 18, 38)
    save(img, 5, 'Provider colour')


def c6():  # Dark with giant watermark number
    img = canvas((5, 15, 32)); d = ImageDraw.Draw(img)
    glow(img, (430, 40, 820, 430), ORANGE, 80, 120)
    d = ImageDraw.Draw(img)
    layer(img, lambda o: o.text((300 * S, -60 * S), '3', font=BLK(560), fill=(255, 255, 255, 16)))
    person(img, 440, 640)
    logo_pill(img)
    d = ImageDraw.Draw(img)
    text(d, (30, 108), 'AWS', BAH(40, 'SemiBold'), (255, 190, 90))
    text(d, (30, 148), '3-in-1', BLK(70), WHITE)
    text(d, (32, 252), C['sub'], SEG(16), (180, 200, 225))
    chip(d, 32, 300, C['chip'], (255, 153, 0, 255), INK)
    text(d, (32, 360), f"{C['date']}  ·  {C['fee']}", SEGB(15), WHITE)
    save(img, 6, 'Dark watermark')


def c7():  # Minimal centred with round avatar
    img = gradient((240, 247, 253), (214, 233, 250), 'v'); d = ImageDraw.Draw(img)
    logo_pill(img, 302, 24, dark=True)
    d = ImageDraw.Draw(img)
    text(d, (400, 96), C['title'], BLK(66), INK, 'ma')
    text(d, (400, 186), C['sub'], SEG(17), (77, 93, 114), 'ma')
    w = d.textlength(C['chip'], font=SEGB(15)) / S + 28
    chip(d, 400 - w / 2, 222, C['chip'], ORANGE + (255,), INK, SEGB(15))
    av = PERSON.crop((150, 40, 874, 764)).resize((130 * S, 130 * S), Image.LANCZOS)
    m = Image.new('L', av.size, 0); ImageDraw.Draw(m).ellipse([0, 0, av.width, av.height], fill=255)
    bg = Image.new('RGBA', av.size, BLUE + (255,)); bg.alpha_composite(av); bg.putalpha(m)
    d.ellipse([331 * S, 279 * S, 469 * S, 417 * S], fill=WHITE + (255,))
    img.alpha_composite(bg, (335 * S, 283 * S))
    text(d, (490, 330), 'Muhammad Usman Khan', SEGB(15), INK); text(d, (490, 352), 'Programme lead', SEG(13), (77, 93, 114))
    text(d, (310, 330), C['date'], SEGB(15), INK, 'ra'); text(d, (310, 352), C['mode'], SEG(13), (77, 93, 114), 'ra')
    save(img, 7, 'Minimal centred')


def c8():  # Ticket style with info row
    img = canvas(NAVY); d = ImageDraw.Draw(img)
    glow(img, (460, 20, 820, 380), BLUE, 70, 170)
    person(img, 380, 650, bottom=330)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 330 * S, W * S, H * S], fill=WHITE + (255,))
    for x in range(0, W, 18):
        d.ellipse([(x + 4) * S, 324 * S, (x + 14) * S, 336 * S], fill=NAVY + (255,))
    logo_pill(img)
    d = ImageDraw.Draw(img)
    text(d, (30, 100), C['title'], BAH(64, 'Bold Condensed'), WHITE)
    chip(d, 32, 182, C['chip'], ORANGE + (255,), INK)
    text(d, (32, 228), C['sub'], SEG(15), (180, 200, 225))
    for i, (k, v) in enumerate([('STARTS', '6 Dec 2026'), ('DURATION', '4 months'), ('MODE', 'Online'), ('FEE', 'PKR 90,000')]):
        x = 34 + i * 190
        text(d, (x, 358), k, SEGB(11), BLUE); text(d, (x, 378), v, BLK(20), INK)
        if i: d.line([((x - 16) * S, 356 * S), ((x - 16) * S, 410 * S)], fill=(225, 232, 240, 255), width=S)
    save(img, 8, 'Ticket')


def c9():  # Tech grid / circuit lines
    img = canvas((4, 18, 40)); d = ImageDraw.Draw(img)
    def grid(o):
        for x in range(0, W, 32):
            o.line([(x * S, 0), (x * S, H * S)], fill=(255, 255, 255, 14), width=S)
        for y in range(0, H, 32):
            o.line([(0, y * S), (W * S, y * S)], fill=(255, 255, 255, 14), width=S)
    layer(img, grid)
    for pts in [[(420, 60), (500, 60), (530, 90), (800, 90)], [(430, 400), (520, 400), (560, 360), (800, 360)], [(460, 230), (520, 230)]]:
        d.line([(x * S, y * S) for x, y in pts], fill=CYAN + (160,), width=2 * S)
        x, y = pts[0]; d.ellipse([(x - 5) * S, (y - 5) * S, (x + 5) * S, (y + 5) * S], fill=CYAN + (255,))
    glow(img, (500, 60, 800, 380), CYAN, 70, 110)
    person(img, 440, 650)
    logo_pill(img)
    d = ImageDraw.Draw(img)
    text(d, (30, 112), C['title'], BAH(64, 'Bold Condensed'), WHITE)
    chip(d, 32, 194, C['chip'], CYAN + (255,), INK)
    text(d, (32, 240), C['sub'], SEG(15), (170, 210, 235))
    text(d, (32, 330), '> ' + C['date'].lower() + '_', font('consola.ttf', 18) if os.path.exists(F + 'consola.ttf') else SEGB(18), CYAN)
    save(img, 9, 'Tech grid')


def c10():  # YouTube-thumbnail energy
    img = gradient((10, 30, 70), (25, 90, 170)); d = ImageDraw.Draw(img)
    glow(img, (380, -40, 860, 440), AMBER, 80, 120)
    person(img, 470, 600)
    d = ImageDraw.Draw(img)
    d.rectangle([24 * S, 120 * S, 420 * S, 210 * S], fill=AMBER + (255,))
    text(d, (36, 118), 'AWS 3-IN-1', IMP(84), INK)
    text(d, (30, 222), '3 CERTIFICATIONS', IMP(46), WHITE)
    text(d, (30, 276), 'IN ONE BATCH', IMP(46), (140, 210, 255))
    chip(d, 32, 352, C['chip'] + '  ·  ' + C['date'], WHITE + (255,), INK, SEGB(15), 14, 18, 36)
    logo_pill(img)
    save(img, 10, 'Thumbnail energy')


def c11():  # Certification badges row
    img = canvas(WHITE); d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W * S, 300 * S], fill=NAVY + (255,))
    glow(img, (480, -40, 840, 300), BLUE, 70, 160)
    person(img, 330, 650, bottom=300, shadow=False)
    logo_pill(img)
    d = ImageDraw.Draw(img)
    text(d, (30, 100), C['title'], BAH(62, 'Bold Condensed'), WHITE)
    chip(d, 32, 180, C['chip'], ORANGE + (255,), INK)
    text(d, (32, 228), f"{C['date']}  ·  {C['mode']}  ·  {C['fee']}", SEG(15), (180, 200, 225))
    for i, name in enumerate(C['certs']):
        x = 32 + i * 250
        d.rounded_rectangle([x * S, 322 * S, (x + 236) * S, 420 * S], radius=18 * S, fill=(243, 248, 253, 255), outline=(207, 228, 246, 255), width=S)
        d.ellipse([(x + 14) * S, 344 * S, (x + 66) * S, 396 * S], fill=ORANGE + (255,))
        text(d, (x + 40, 370), str(i + 1), BLK(22), INK, 'mm')
        text(d, (x + 78, 346), 'AWS CERTIFIED', SEGB(11), BLUE); text(d, (x + 78, 364), name, SEGB(15), INK)
    save(img, 11, 'Certification badges')


def c12():  # Soft card with framed photo (reference style)
    img = canvas((237, 242, 255)); d = ImageDraw.Draw(img)
    d.rounded_rectangle([450 * S, 30 * S, 770 * S, 420 * S], radius=28 * S, fill=WHITE + (255,))
    inner = Image.new('RGBA', (296 * S, 366 * S), BLUE + (255,))
    glow(inner, (40, 40, 260, 260), CYAN, 50, 150)
    p = PERSON.resize((int(PERSON.width * 380 * S / PERSON.height), 380 * S), Image.LANCZOS)
    inner.alpha_composite(p, ((296 * S - p.width) // 2, 366 * S - 380 * S + 20 * S))
    m = Image.new('L', inner.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, inner.width, inner.height], radius=20 * S, fill=255)
    inner.putalpha(m)
    img.alpha_composite(inner, (462 * S, 42 * S))
    logo_pill(img, dark=True)
    d = ImageDraw.Draw(img)
    text(d, (30, 108), C['title'], BLK(56), (30, 30, 70))
    text(d, (32, 186), C['sub'], SEG(16), (90, 100, 130))
    chip(d, 32, 226, C['chip'], (99, 102, 241, 255), WHITE)
    d.rounded_rectangle([32 * S, 300 * S, 410 * S, 390 * S], radius=18 * S, fill=WHITE + (255,))
    text(d, (52, 316), 'Course fee', SEG(13), (90, 100, 130)); text(d, (52, 336), C['fee'], BLK(26), (30, 30, 70))
    text(d, (250, 316), 'Starts', SEG(13), (90, 100, 130)); text(d, (250, 336), '6 Dec 2026', BLK(22), (30, 30, 70))
    save(img, 12, 'Soft card')


if __name__ == '__main__':
    fns = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12]
    names = ['Split light', 'Brand gradient + outline word', 'Editorial light', 'Glass card', 'Provider colour', 'Dark watermark',
             'Minimal centred', 'Ticket', 'Tech grid', 'Thumbnail energy', 'Certification badges', 'Soft card']
    for f in fns:
        f()
    # contact sheet + gallery page
    sheet = Image.new('RGB', (3 * 820 + 20, 4 * 520 + 20), (230, 236, 244))
    d = ImageDraw.Draw(sheet)
    for i in range(12):
        im = Image.open(os.path.join(OUT, f'concept-{i + 1:02d}.png'))
        x, y = 20 + (i % 3) * 820, 20 + (i // 3) * 520
        sheet.paste(im, (x, y))
        d.text((x, y + 458), f'{i + 1}. {names[i]}', font=ImageFont.truetype(F + 'segoeuib.ttf', 30), fill=(11, 27, 48))
    sheet.save(os.path.join(OUT, 'sheet.png'))
    with open(os.path.join(OUT, 'index.html'), 'w', encoding='utf8') as h:
        h.write('<!doctype html><meta charset="utf-8"><title>Course banner concepts</title><style>body{font-family:Segoe UI,sans-serif;background:#eef3f9;margin:30px}h1{margin:0 0 20px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:24px}figure{margin:0;background:#fff;border-radius:16px;padding:10px;box-shadow:0 10px 30px -18px #0b1b30}img{width:100%;border-radius:10px;display:block}figcaption{padding:10px 4px 2px;font-weight:700}</style><h1>Course featured image: 12 concepts (sample: AWS 3-in-1 #63)</h1><div class="g">')
        for i in range(12):
            h.write(f'<figure><img src="concept-{i + 1:02d}.png" alt=""><figcaption>{i + 1}. {names[i]}</figcaption></figure>')
        h.write('</div>')
    print('sheet + index.html in', OUT)
