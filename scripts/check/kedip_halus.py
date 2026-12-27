"""kedip_halus.py VIDEO|DIR_OF_PIECES [...] [LEVEL=5]: weak one-frame flicker of a still surface (light, wall, floor: two surfaces fighting for the same place). 40-px blocks: the mean colour at frame t differs
from t-1 AND t+1 by more than LEVEL while t-1 and t+1 are the same (within 15 %) and the block's own detail did not move. Prints first the places that tremble for many frames in a row (z-fighting: body shadow / rug / decal at the same height), then frame, blocks, change, box x0 y0 x1 y1 (1080 px): look at those frames.
Cure: a glow / decal plane needs 3-5 cm of air to the floor or wall behind it and must not ride on a shaking group (hidden trap: y = 0.012 + 0.012 * sin)."""
import re, subprocess, sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
A = sys.argv[1:]; LV = float(A.pop()) if re.fullmatch(r'[\d.]+', A[-1]) else 5.0; W, H, B = 216, 384, 8
def satu(p):
    p = Path(p); m = re.fullmatch(r'p(\d+)_(\d+)', p.stem); a0 = int(m[1]) if m else 0
    raw = subprocess.run(['nice', '-n', '10', 'ffmpeg', '-v', 'error', '-i', str(p), '-vf', f'scale={W}:{H}:flags=area', '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    px = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32); n = len(px); g = px.reshape(n, H // B, B, W // B, B, 3); a = g.mean((2, 4)); out = []
    d1, d2, d0 = a[1:-1] - a[:-2], a[1:-1] - a[2:], np.abs(a[2:] - a[:-2]).max(-1); k = (np.minimum(np.abs(d1), np.abs(d2)) * (np.sign(d1) == np.sign(d2))).max(-1)
    diam = np.stack([np.abs(g[t + 1] - g[t - 1]).mean((1, 3, 4)) for t in range(1, n - 1)])   # the block's own picture is the same before and after: nothing moved through it
    on = (k > LV) & (d0 < 0.15 * k) & (diam < 0.3 * k)
    for t in range(len(on)):
        if on[t].sum() >= 3: y, x = np.argwhere(on[t]).T; out.append((a0 + t + 1, int(on[t].sum()), round(float(k[t][on[t]].mean()), 1), int(x.min() * 40), int(y.min() * 40), int(x.max() * 40 + 40), int(y.max() * 40 + 40)))
    lagi = (np.minimum(np.abs(d1), np.abs(d2)) * (np.sign(d1) == np.sign(d2))).max(-1) > 2.5; lagi &= diam < 6; ulang = []   # the same place again and again within 30 frames: two planes at the same height
    for t in range(0, max(1, len(on) - 14), 15):
        c = lagi[t:t + 30].sum(0) >= 8
        if c.sum() >= 2: y, x = np.argwhere(c).T; ulang.append((a0 + t + 1, a0 + min(len(on), t + 30), int(c.sum()), int(x.min() * 40), int(y.min() * 40), int(x.max() * 40 + 40), int(y.max() * 40 + 40)))
    return out, ulang
if __name__ == '__main__':
    L = [f for q in A for f in (sorted(Path(q).glob('p?????_?????.mp4')) if Path(q).is_dir() else [Path(q)])]
    with Pool(min(2, len(L))) as P: Q = list(P.imap(satu, L))
    R = [q for r, _ in Q for q in r]; U = [q for _, u in Q for q in u]
    print(f'{len(U)} places that tremble again and again (two planes at the same height, look here first): frames, blocks, box'); [print('  ', *q) for q in U]
    print(f'{len(L)} files, {len(R)} frames with a weak flicker: frame, blocks, change, box'); [print(' ', *q) for q in R]
