"""Cut-out of a car from 2x plates (2160x3840): alpha = 1 - (blue wall - black wall) / wall, small flecks inside the car closed, then halved to 1080x1920 with premultiplied colours (smooth edges).
usage: kunci2.py hitam.png biru.png adegan.png|- out.png [ferrari|rahayu|dua]     last word = paint correction (the blue sky turns red paint purple and yellow paint grey)"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
B, U = (np.asarray(Image.open(p).convert('RGB')).astype(np.float32) for p in sys.argv[1:3])
d = U[..., 2] - B[..., 2]; murni = (B.max(axis=2) < 16) & (d > 0.75 * np.percentile(d, 99)); murni = nd.binary_erosion(murni, iterations=4)
sm = lambda x: nd.zoom(nd.gaussian_filter(x[::4, ::4], 12), 4, order=1)
w = murni.astype(np.float32); den = sm(w); num = sm(d * w); K = num / np.maximum(den, 1e-6); idx = nd.distance_transform_edt(den[::4, ::4] < 1e-3, return_distances=False, return_indices=True); k4 = K[::4, ::4][tuple(idx)]; K = np.maximum(np.kron(k4, np.ones((4, 4), np.float32)), 60)
a = np.clip((1 - d / K - 0.03) / 0.93, 0, 1); a[murni] = 0
lab, n = nd.label(a > 0.35); s = nd.sum(a > 0.35, lab, range(n + 1)); ok = np.isin(lab, [i for i in range(1, n + 1) if s[i] > 6000]); badan = nd.binary_fill_holes(nd.binary_dilation(ok, iterations=3)); a = np.where(badan, a, 0)
# flecks: thin or tiny clear spots inside the body are glints and ink lines, not windows
bening = a < 0.93; lab, n = nd.label(bening); s = nd.sum(bening, lab, range(n + 1)); luar = np.unique(lab[~badan]); jendela = np.zeros(n + 1, bool)
inti = nd.sum(nd.binary_erosion(bening, iterations=5), lab, range(n + 1)); jendela[(inti > 900)] = True; jendela[luar] = True; jendela[0] = True
a = np.where(bening & ~jendela[lab] & nd.binary_erosion(badan, iterations=6), 1, a)
if sys.argv[3] == '-': C = np.clip(B / np.clip(a, 0.12, 1)[..., None], 0, 255)
else: C = np.asarray(Image.open(sys.argv[3]).convert('RGB')).astype(np.float32)
def cat(C, mode):
    m = C.max(2); l = C.min(2); c = np.maximum(m - l, 1e-3); r, g, b = C[..., 0], C[..., 1], C[..., 2]
    h = np.where(m == r, ((g - b) / c) % 6, np.where(m == g, (b - r) / c + 2, (r - g) / c + 4)) * 60; sat = c / np.maximum(m, 1)
    X = np.arange(C.shape[1])[None, :].repeat(C.shape[0], 0); O = C.copy()
    if mode in ('ferrari', 'dua'):      # purple / pink reflections on the red paint -> deep red with a soft highlight
        k = np.clip((sat - .18) / .16, 0, 1) * (((h > 285) | (h < 14)) & (m > 40)); k = k * (X > C.shape[1] * .5) if mode == 'dua' else k
        v = m / 255; hi = np.clip((l / 255 - .36) / .4, 0, 1); R = np.clip(v * 1.18 + .06, 0, 1); T = np.stack([R * 255, (R * .07 + hi * .5) * 255, (R * .10 + hi * .46) * 255], -1); k = nd.gaussian_filter(k, 1.2)[..., None]; O = O * (1 - k) + T * k
    if mode in ('rahayu', 'dua'):       # grey-olive sky reflection on the yellow paint -> sunny yellow
        k = np.clip((sat - .27) / .14, 0, 1) * ((h > 24) & (h < 64) & (m > 70)); k = k * (X < C.shape[1] * .5) if mode == 'dua' else k
        v = m / 255; w_ = np.clip((l / 255 - .45) / .4, 0, 1); R = np.clip(v * 1.1 + .02, 0, 1); T = np.stack([R * 255, np.clip(R * (.42 + .36 * v) + w_ * .2, 0, 1) * 255, (R * .05 + w_ * .5) * 255], -1); k = .72 * nd.gaussian_filter(k, 1.2)[..., None]; O = O * (1 - k) + T * k
    return O
if len(sys.argv) > 5: C = cat(C, sys.argv[5])
H, W = a.shape; h2 = lambda x: x.reshape(H // 2, 2, W // 2, 2, *x.shape[2:]).mean(axis=(1, 3)); A = h2(a); P = h2(C * a[..., None]) / np.maximum(A, 1e-3)[..., None]
if sys.argv[3] != '-': q = h2(C); P = np.where(A[..., None] > .02, P, q)
Image.fromarray(np.dstack([P, A * 255]).clip(0, 255).round().astype(np.uint8), 'RGBA').save(sys.argv[4]); ys, xs = np.nonzero(A > .3); print(sys.argv[4], 'kotak', xs.min(), ys.min(), xs.max(), ys.max())
