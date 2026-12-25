"""Magenta-screen key for the thumbnail hero (the bike is green, so the screen is magenta): alpha from how much min(R, B) beats G,
then despill (R and B no higher than G + the pixel's own non-magenta part) and crop to the subject. usage: key.py in.png out.png"""
import sys
import numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
m = np.minimum(r, b) - g                         # magenta excess
LO, HI = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (60, 130)   # purple make-up needs a later start
a = 1 - np.clip((m - LO) / (HI - LO), 0, 1)    # <60: keep (pink mouth ~30), >130: gone
if len(sys.argv) > 5:                            # 'kabut': white daylight haze over the wall (R = B, G lifted) is wall too; a purple dress has R > B
    z = np.clip((g - 52) / 22, 0, 1) * np.clip((m - 26) / 22, 0, 1) * np.clip(1.6 - np.abs(r - b) / 12, 0, 1); a = np.minimum(a, 1 - z)
sp = np.clip(m, 0, None) * (1 - a)              # despill only in the soft edge
out = np.dstack([r - sp * 0.8, g, b - sp * 0.8, a * 255]).clip(0, 255).astype(np.uint8)
ys, xs = np.nonzero(a > 0.5); x0, y0, x1, y1 = xs.min() - 8, ys.min() - 8, xs.max() + 8, ys.max() + 8
Image.fromarray(out, 'RGBA').crop((x0, y0, x1, y1)).save(sys.argv[2]); print(sys.argv[2], 'crop', x0, y0, x1, y1, 'size', x1 - x0, y1 - y0)
