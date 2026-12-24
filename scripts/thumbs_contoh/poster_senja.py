"""poster_senja.py IN.png OUT.png [HORIZON=0.585]: the blue engine sky becomes a sunset (violet -> magenta -> orange -> gold), clouds are tinted, buildings keep their own light"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
Y = float(sys.argv[3]) if len(sys.argv) > 3 else .585
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); h, w = im.shape[:2]
r, g, b = im[..., 0], im[..., 1], im[..., 2]; mx, mn = im.max(2), im.min(2); s = (mx - mn) / np.maximum(mx, 1)
hue = np.where(mx == b, 240 + 60 * (r - g) / np.maximum(mx - mn, 1), 0)
sky = (mx == b) & (hue > 196) & (hue < 232) & (s > .22) & (b > 95); lab, n = nd.label(sky); size = nd.sum(sky, lab, range(n + 1)); ok = np.isin(lab, [i for i in range(1, n + 1) if size[i] > 2500])
yy = np.arange(h)[:, None] / h; ok &= (yy < Y)
cl = (mx > 120) & (s < .34) & (b >= r - 4) & (yy < Y - .11); lab, n = nd.label(nd.binary_opening(cl, iterations=3)); size = nd.sum(cl, lab, range(n + 1)); near = set(np.unique(lab[nd.binary_dilation(ok, iterations=6)])) - {0}
cl = np.isin(lab, [i for i in near if size[i] > 30000]); 
S = [(0, (24, 16, 78)), (.14, (66, 28, 128)), (.27, (158, 44, 140)), (.38, (240, 92, 104)), (.48, (255, 152, 78)), (.58, (255, 214, 120))]
G = np.stack([np.interp(yy[:, 0], [q / .58 * Y for q, _ in S], [c[k] for _, c in S]) for k in range(3)], 1)[:, None, :]
L = (0.299 * r + 0.587 * g + 0.114 * b); m = nd.median_filter(L[::8, ::8], 9).mean(); out = im.copy()
k = nd.gaussian_filter(ok.astype(np.float32), 1.1)[..., None]; out = out * (1 - k) + np.broadcast_to(G, im.shape) * k
cl = nd.binary_fill_holes(nd.binary_closing(np.pad(cl, 40, mode='edge'), iterations=14))[40:-40, 40:-40] & ~ok
c = nd.gaussian_filter(cl.astype(np.float32), 1.1)[..., None]; t = (L / 255)[..., None]; cloud = np.clip(np.array([118, 40, 110]) * (1 - t) * 1.6 + np.array([255, 196, 150]) * t ** 1.5 * 1.12, 0, 255); out = out * (1 - c) + cloud * c
Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(sys.argv[2])
