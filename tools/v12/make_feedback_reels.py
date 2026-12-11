"""PLACEHOLDER student feedback reels for design-v13 (until real student videos arrive).

For each testimonial card in design-v13.html this makes a 9:16 MP4 with a VOICE track:
  * picture: one of Sherdil's academy clips (assets/video/*.mp4), centre-cropped to 9:16
  * voice:   Windows text-to-speech reading that student's written feedback (David / Zira)
Output: assets/video/feedback/<slug>.mp4  and the cards' data-video attributes are updated.

Usage: python tools/v12/make_feedback_reels.py
Needs: PyAV (pip install av), Windows System.Speech (built in).
"""
import html
import os
import re
import subprocess
import tempfile
import wave

import av
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PAGE = os.path.join(ROOT, 'index.html')   # design-v13 is now the live index.html
OUT = os.path.join(ROOT, 'assets', 'video', 'feedback')
CLIPS = ['academy-highlights.mp4', 'hero-loop.mp4', 'hero-wide.mp4']
FEMALE = {'Umaima Tanveer'}  # names that get the female voice
W, H, FPS = 540, 960, 30


def tts(text, voice, path):
    ps = (
        "Add-Type -AssemblyName System.Speech;"
        "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer;"
        f"$s.SelectVoice('{voice}'); $s.Rate = 0;"
        f"$s.SetOutputToWaveFile('{path}');"
        "$s.Speak([Console]::In.ReadToEnd()); $s.Dispose()"
    )
    subprocess.run(['powershell', '-NoProfile', '-Command', ps], input=text, text=True, check=True)


def read_wav(path):
    with wave.open(path, 'rb') as w:
        rate, ch, width = w.getframerate(), w.getnchannels(), w.getsampwidth()
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16 if width == 2 else np.uint8)
    if ch > 1:
        data = data.reshape(-1, ch)[:, 0]
    return rate, data.astype(np.int16)


def frames_916(clip):
    """Yield 9:16 centre-cropped RGB frames forever (loops the clip)."""
    while True:
        with av.open(os.path.join(ROOT, 'assets', 'video', clip)) as src:
            for f in src.decode(video=0):
                img = f.to_ndarray(format='rgb24')
                h, w = img.shape[:2]
                cw = int(h * 9 / 16)
                x = (w - cw) // 2
                yield av.VideoFrame.from_ndarray(np.ascontiguousarray(img[:, x:x + cw]), format='rgb24')


def build(slug, text, voice, clip):
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, 'v.wav')
        tts(text, voice, wav)
        rate, pcm = read_wav(wav)
    lead = int(rate * 0.6)                              # short silence before the voice
    pcm = np.concatenate([np.zeros(lead, np.int16), pcm, np.zeros(int(rate * 0.8), np.int16)])
    seconds = len(pcm) / rate

    os.makedirs(OUT, exist_ok=True)
    dst = os.path.join(OUT, f'{slug}.mp4')
    with av.open(dst, 'w') as out:
        vs = out.add_stream('libx264', rate=FPS)
        vs.width, vs.height, vs.pix_fmt = W, H, 'yuv420p'
        vs.options = {'crf': '26', 'preset': 'medium', 'movflags': '+faststart'}
        aus = out.add_stream('aac', rate=rate)
        aus.layout = 'mono'

        n = int(seconds * FPS)
        for i, fr in enumerate(frames_916(clip)):
            if i >= n:
                break
            fr = fr.reformat(width=W, height=H, format='yuv420p')
            fr.pts = i
            for p in vs.encode(fr):
                out.mux(p)
        for p in vs.encode():
            out.mux(p)

        step = 1024
        for start in range(0, len(pcm), step):
            chunk = pcm[start:start + step].reshape(1, -1)
            af = av.AudioFrame.from_ndarray(chunk, format='s16', layout='mono')
            af.sample_rate = rate
            af.pts = start
            for p in aus.encode(af):
                out.mux(p)
        for p in aus.encode():
            out.mux(p)
    return dst, seconds


def main():
    page = open(PAGE, encoding='utf8').read()
    cards = re.findall(r'data-video="([^"]+)" data-name="([^"]+)" data-course="([^"]+)" data-initials="[^"]+" data-quote="([^"]+)"', page)
    for i, (old, name, course, quote) in enumerate(cards):
        slug = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
        text = f"Hi, I'm {name}. I studied {course} at Sherdil IT Academy. {html.unescape(quote)}"
        voice = 'Microsoft Zira Desktop' if name in FEMALE else 'Microsoft David Desktop'
        dst, secs = build(slug, text, voice, CLIPS[i % len(CLIPS)])
        rel = f'assets/video/feedback/{slug}.mp4'
        page = page.replace(f'data-video="{old}" data-name="{name}"', f'data-video="{rel}" data-name="{name}"', 1)
        page = page.replace(f'<video class="vreel__video" src="{old}"', f'<video class="vreel__video" src="{rel}"', 1)
        print(f'{rel}  {secs:.1f}s  {os.path.getsize(dst) // 1024} KB')
    open(PAGE, 'w', encoding='utf8').write(page)


if __name__ == '__main__':
    main()
