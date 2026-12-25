"""poster_pisah.py SCENE.png PEOPLE.png OUT.png [TABLE_Y=1]: the same view rendered twice, as a full scene and with only the people on green (already keyed) -> the scene's own pixels where the people are visible
(what stands in front of them is left out), so a rim light can go behind them. Everything below TABLE_Y (0..1 of the height) is dropped. Hair that runs out of the picture stays closed at the border."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
s = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); p = np.asarray(Image.open(sys.argv[2])).astype(np.float32); y = float(sys.argv[4]) if len(sys.argv) > 4 else 1
d = np.abs(nd.uniform_filter(p[..., :3], (5, 5, 0)) - nd.uniform_filter(s, (5, 5, 0))).max(2); same = (d < 46) & (p[..., 3] > 128); same[int(y * same.shape[0]):] = False
same = nd.binary_closing(nd.binary_opening(same, iterations=2), iterations=7); lab, n = nd.label(same); size = nd.sum(same, lab, range(n + 1)); same = np.isin(lab, [i for i in range(1, n + 1) if size[i] > 30000])
big = nd.binary_fill_holes(nd.binary_closing(np.pad(same, 40), iterations=26))[40:-40, 40:-40]; same = nd.binary_dilation(big & (p[..., 3] > 128), iterations=3)
for k, sl in ((16, slice(0, 16)), (-17, slice(-16, None))):
    ys = np.where(same[:, k])[0]
    if len(ys): same[ys.min():ys.max() + 1, sl] = True; p[ys.min():ys.max() + 1, sl, 3] = 255
a = np.where(same, p[..., 3], 0); a = np.minimum(a, nd.gaussian_filter(same.astype(np.float32), 1.0) * 255 * 1.6).clip(0, 255); Image.fromarray(np.dstack([s, a]).astype(np.uint8), 'RGBA').save(sys.argv[3]); print(sys.argv[3], round(float((a > 128).mean()), 3))
