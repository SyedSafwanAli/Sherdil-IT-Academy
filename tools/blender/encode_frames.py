"""Encode a PNG frame folder to web MP4 (H.264) + WebM (VP9) + JPG poster.
    python tools/blender/encode_frames.py <frames_dir> <out_basename>
Requires: pip install av pillow numpy
"""
import glob
import os
import sys

import av
import numpy as np
from PIL import Image

src, base = sys.argv[1], sys.argv[2]
files = sorted(glob.glob(os.path.join(src, '*.png')))
first = Image.open(files[0]).convert('RGB')
W, H = first.size
for ext, codec, opts in (('mp4', 'libx264', {'crf': '28', 'preset': 'slow', 'profile': 'main'}),
                         ('webm', 'libvpx-vp9', {'crf': '38', 'b': '0', 'row-mt': '1'})):
    path = f'{base}.{ext}'
    box = av.open(path, 'w', options={'movflags': '+faststart'} if ext == 'mp4' else {})
    st = box.add_stream(codec, rate=30, options=opts)
    st.width, st.height, st.pix_fmt = W, H, 'yuv420p'
    for f in files:
        frame = av.VideoFrame.from_ndarray(np.asarray(Image.open(f).convert('RGB')), format='rgb24')
        for pkt in st.encode(frame):
            box.mux(pkt)
    for pkt in st.encode():
        box.mux(pkt)
    box.close()
    print(path, os.path.getsize(path) // 1024, 'KB (target < 3072)')
first.save(f'{base}-poster.jpg', quality=82, optimize=True, progressive=True)
