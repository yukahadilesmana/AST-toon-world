"""kunci_bw.py BLACK.png WHITE.png BLACK_EMPTY.png WHITE_EMPTY.png OUT.png: cut-out of people + things rendered in front of a black and of a white wall (same camera; the empty walls measure the vignette).
Works for every colour on the people (a green stripe on a helmet, a red bike, white faces): no chroma key. Poster scenes: a copy of the story whose stage.ts returns the four frames with `set` = a big sphere (BackSide, MeshBasicMaterial, toneMapped false, fog false)."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
B, W, B0, W0 = (np.asarray(Image.open(p).convert('RGB')).astype(np.float32) for p in sys.argv[1:5])
a = 1 - (W - B).mean(2) / np.maximum((W0 - B0).mean(2), 1); a = np.clip((a - .05) / .78, 0, 1)
lab, n = nd.label(a > .4); s = nd.sum(a > .4, lab, range(n + 1)); a = np.where(nd.binary_dilation(lab == 1 + int(np.argmax(s[1:])), iterations=4), a, 0)
y0 = int(.8 * a.shape[0]); w = a[y0:]; w[w < .5] = 0   # soft shadow on the ground
C = np.where(a[..., None] > .02, (B - (1 - a[..., None]) * B0) / np.maximum(a[..., None], .02), 0).clip(0, 255)
im = Image.fromarray(np.dstack([C, a * 255]).astype(np.uint8), 'RGBA'); im = im.crop(im.getbbox()); im.save(sys.argv[5]); print(sys.argv[5], im.size)
