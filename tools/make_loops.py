"""Build hero + highlights loops from REAL Sherdil photos (slow Ken Burns + crossfade).

Placeholder until real footage arrives (see MEDIA_TODO.md). Run from project root:
    python tools/make_loops.py
Needs: pip install av opencv-python pillow numpy
Outputs assets/video/{hero-loop,academy-highlights}.{webm,mp4} + poster .jpg
"""
import os
import av
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PH = os.path.join(ROOT, 'assets', 'img', 'photos')
OUT = os.path.join(ROOT, 'assets', 'video')
FPS = 30


def load(name):
    return np.asarray(Image.open(os.path.join(PH, name + '.webp')).convert('RGB'))[:, :, ::-1]


def frame(img, W, H, t, zoom_from, zoom_to, pan):
    """Crop a W:H window that slowly zooms/pans over img, t in [0,1]."""
    ih, iw = img.shape[:2]
    ar = W / H
    base_w, base_h = (iw, iw / ar) if iw / ih < ar else (ih * ar, ih)
    z = zoom_from + (zoom_to - zoom_from) * t
    cw, ch = base_w / z, base_h / z
    cx = iw / 2 + pan[0] * (iw - cw) / 2 * (2 * t - 1)
    cy = ih / 2 + pan[1] * (ih - ch) / 2 * (2 * t - 1)
    x0, y0 = int(max(0, min(iw - cw, cx - cw / 2))), int(max(0, min(ih - ch, cy - ch / 2)))
    crop = img[y0:y0 + int(ch), x0:x0 + int(cw)]
    return cv2.resize(crop, (W, H), interpolation=cv2.INTER_CUBIC)


def grade(f):
    """Gentle consistent grade: slight contrast, cool shadows, no glow."""
    f = f.astype(np.float32) / 255
    f = np.clip((f - .5) * 1.06 + .5, 0, 1)
    f[:, :, 0] = np.clip(f[:, :, 0] * 1.03, 0, 1)  # B channel (BGR)
    return (f * 255).astype(np.uint8)


def build(name, shots, W, H, hold=2.6, fade=0.8, crf=(30, 40)):
    imgs = [(load(s), z0, z1, pan) for s, z0, z1, pan in shots]
    seg = hold + fade
    total = int(round(seg * len(imgs) * FPS))
    frames = []
    for i in range(total):
        tt = i / FPS
        k = int(tt // seg) % len(imgs)
        local = (tt - k * seg)
        a = imgs[k]
        fa = frame(a[0], W, H, min(1, local / seg), a[1], a[2], a[3])
        if local > hold:  # crossfade into next (wraps to first -> seamless loop)
            b = imgs[(k + 1) % len(imgs)]
            alpha = (local - hold) / fade
            alpha = alpha * alpha * (3 - 2 * alpha)
            fb = frame(b[0], W, H, (local - hold) / seg, b[1], b[2], b[3])
            fa = cv2.addWeighted(fa, 1 - alpha, fb, alpha, 0)
        frames.append(grade(fa))
    # loop seam: first frames of shot 0 were rendered at t=0, the tail crossfades into shot 0 at t~fade/seg;
    # shift so the video starts mid-crossfade end to match the tail exactly.
    shift = int(round(fade * FPS))
    frames = frames[shift:] + frames[:shift]
    os.makedirs(OUT, exist_ok=True)
    # H.264 (MP4) + VP9 (WebM) via PyAV, sized to stay well under 3 MB
    for ext, codec, opts in (('mp4', 'libx264', {'crf': str(crf[0]), 'preset': 'slow', 'movflags': '+faststart', 'profile': 'main'}),
                             ('webm', 'libvpx-vp9', {'crf': str(crf[1]), 'b': '0', 'row-mt': '1', 'deadline': 'good', 'cpu-used': '2'})):
        p = os.path.join(OUT, f'{name}.{ext}')
        box = av.open(p, 'w', options={'movflags': '+faststart'} if ext == 'mp4' else {})
        st = box.add_stream(codec, rate=FPS, options={k: v for k, v in opts.items() if k != 'movflags'})
        st.width, st.height, st.pix_fmt = W, H, 'yuv420p'
        for f in frames:
            for pkt in st.encode(av.VideoFrame.from_ndarray(f[:, :, ::-1].copy(), format='rgb24')):
                box.mux(pkt)
        for pkt in st.encode():
            box.mux(pkt)
        box.close()
        print(p, os.path.getsize(p) // 1024, 'KB')
    Image.fromarray(frames[0][:, :, ::-1]).save(os.path.join(OUT, f'{name}-poster.jpg'), quality=82, optimize=True, progressive=True)


if __name__ == '__main__':
    import sys
    if 'hero-wide' in sys.argv:  # full-bleed hero background (sits under a dark overlay, so compress harder)
        build('hero-wide', [
            ('training-10pearls-a', 1.0, 1.1, (.2, .1)),
            ('lab-2017-a', 1.0, 1.12, (.3, 0)),
            ('training-10pearls-b', 1.05, 1.15, (-.3, .1)),
            ('class-whiteboard-2017', 1.0, 1.1, (.2, 0)),
            ('lab-2017-b', 1.0, 1.12, (-.3, 0)),
        ], 1600, 900, crf=(33, 44))
        sys.exit()
    build('hero-loop', [
        ('lab-2017-a', 1.0, 1.12, (.3, 0)),
        ('training-10pearls-b', 1.05, 1.18, (-.3, .1)),
        ('class-whiteboard-2017', 1.0, 1.1, (.2, 0)),
        ('training-10pearls-a', 1.1, 1.0, (0, .2)),
        ('lab-2017-b', 1.0, 1.12, (-.3, 0)),
    ], 960, 768)
    build('academy-highlights', [
        ('anniv7-group', 1.0, 1.1, (0, 0)),
        ('meetup-2020', 1.05, 1.15, (.3, 0)),
        ('itcn-2024-a', 1.0, 1.1, (-.2, 0)),
        ('gitex-2022-a', 1.0, 1.12, (.2, 0)),
        ('award-plaques', 1.1, 1.0, (0, 0)),
        ('aws-meetup-habib-2019', 1.0, 1.1, (-.2, 0)),
    ], 1280, 720, hold=2.4)
