"""Green-screen key for the thumbnail heroes (the beach shirt is pink, so the screen is green). True coverage alpha at the ink edge: alpha = 1 - m / m(wall
nearby), with m = G - max(R, B), only in a thin band along the wall (the green leaves on the shirt stay solid), and the wall colour is un-mixed from the edge.
usage: key.py in.png out.png [full] [spill] [tutup]   (full = no crop: the split-face plates must stay in register; spill = nobody green on it: kill every green tint)"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); r, g, b = im[..., 0], im[..., 1], im[..., 2]; m = g - np.maximum(r, b)
bright = m > 95; lab, n = nd.label(bright); size = nd.sum(bright, lab, range(n + 1)); med = nd.mean(m, lab, range(n + 1))
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
wall = np.isin(lab, [i for i in range(1, n + 1) if i in edge or (size[i] > 30 and med[i] > 150)])          # the wall + the holes between arm and body
core = nd.binary_erosion(wall, iterations=3); w = core.astype(np.float32)                                 # clean wall, away from every edge
den = nd.gaussian_filter(w, 9); W = [nd.gaussian_filter(c * w, 9) / np.maximum(den, 1e-6) for c in (r, g, b)]
idx = nd.distance_transform_edt(den < 1e-3, return_distances=False, return_indices=True); W = [c[tuple(idx)] for c in W]   # the nearest wall colour everywhere
mw = np.maximum(W[1] - np.maximum(W[0], W[2]), 60); band = nd.binary_dilation(wall, iterations=3)
a = np.where(band, 1 - np.clip(m / mw, 0, 1), 1.0); a = np.clip((a - 0.04) / 0.92, 0, 1); a[core] = 0
q = np.clip(a, 0.18, 1); out = np.dstack([np.where(band, (c - (1 - q) * k) / q, c) for c, k in zip((r, g, b), W)] + [a * 255])
lim = np.maximum(out[..., 0], out[..., 2]); out[..., 1] = np.where(band | ('spill' in sys.argv), np.minimum(out[..., 1], lim), out[..., 1]); out = out.clip(0, 255).astype(np.uint8)
if 'tutup' in sys.argv:                                       # shaved temples: single hairs stick out of the head outline as crumbs -> close the outline, fill it with the hair colour
    A = out[..., 3] / 255.; R = 7; yy, xx = np.mgrid[-R:R + 1, -R:R + 1]; disk = xx ** 2 + yy ** 2 <= R * R
    solid = A > 0.5; shut = nd.binary_closing(solid, disk); shut = nd.binary_opening(shut, disk) | (solid & ~nd.binary_dilation(shut & ~solid, iterations=R * 2))
    zone = nd.binary_dilation(nd.binary_closing(solid, disk) & ~solid, iterations=9)                                   # only where there were crumbs
    ys0, ys1 = 0.33, 0.46; zone[:int(ys0 * im.shape[0])] = False; zone[int(ys1 * im.shape[0]):] = False                # only at the temples (y 890 - 1240 of 2688)
    soft = nd.gaussian_filter(shut.astype(np.float32), 0.9); src = solid & nd.binary_erosion(solid, iterations=2)
    ix = nd.distance_transform_edt(~src, return_distances=False, return_indices=True); fill = out[..., :3][tuple(ix)]
    kuat = nd.binary_opening(nd.binary_erosion(solid, iterations=1) & ~nd.binary_dilation(m > 25, iterations=2), disk)                                             # the clean head, without the crumbs
    soft2 = nd.gaussian_filter(kuat.astype(np.float32), 0.9)[..., None]; ink = np.array([37, 10, 46], np.float32)      # crumbs become the ink outline of the head
    out[..., :3][zone] = (out[..., :3] * soft2 + ink * (1 - soft2)).clip(0, 255).astype(np.uint8)[zone]; out[..., 3] = np.where(zone, np.maximum(soft, 0) * 255, out[..., 3]).astype(np.uint8)
if 'full' not in sys.argv:
    big, k = nd.label(a > 0.5); s = nd.sum(a > 0.5, big, range(k + 1)); ok = np.isin(big, [i for i in range(1, k + 1) if s[i] > 400]); out[..., 3] = np.where(nd.binary_dilation(ok, iterations=3), out[..., 3], 0)
    ys, xs = np.nonzero(ok); x0, y0, x1, y1 = max(0, xs.min() - 8), max(0, ys.min() - 8), min(im.shape[1], xs.max() + 8), min(im.shape[0], ys.max() + 8)
    Image.fromarray(out, 'RGBA').crop((x0, y0, x1, y1)).save(sys.argv[2]); print(sys.argv[2], 'crop', x0, y0, x1, y1, 'size', x1 - x0, y1 - y0)
else: Image.fromarray(out, 'RGBA').save(sys.argv[2]); print(sys.argv[2], 'full', im.shape)
