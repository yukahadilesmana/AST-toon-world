"""kilat.py VIDEO|DIR_OF_PIECES [...]: real one-frame flashes, not motion. A pixel counts when its value lies outside everything seen within ~20 px of it in BOTH neighbour frames
(a waving hand or a nodding head was somewhere near a frame ago; a texture, lamp or body that blinks for one frame was not). Prints frame, share of the picture (%), centre x, y (1080 px).
Cuts are skipped. Big fast things (a burst card growing in 2 frames) can still show up: look at the frame."""
import re, subprocess, sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
W, H, R = 216, 384, 4
def ekstrem(a, fn):   # local min / max over (2R+1)^2
    for ax in (1, 2):
        p = np.pad(a, [(R, R) if i == ax else (0, 0) for i in range(3)], mode='edge'); a = fn.reduce([np.take(p, range(k, k + a.shape[ax]), axis=ax) for k in range(2 * R + 1)])
    return a
def satu(p):
    p = Path(p); m = re.fullmatch(r'p(\d+)_(\d+)', p.stem); a0 = int(m[1]) if m else 0; out = []
    pr = subprocess.Popen(['nice', '-n', '10', 'ffmpeg', '-v', 'error', '-i', str(p), '-vf', f'scale={W}:{H}:flags=area', '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE); sisa = None; n0 = 0
    while True:
        raw = pr.stdout.read(W * H * 3 * 60); k = len(raw) // (W * H * 3)
        if not k: break
        a = np.frombuffer(raw[:k * W * H * 3], np.uint8).reshape(k, H, W, 3).astype(np.int16); a = a if sisa is None else np.concatenate([sisa, a]); s0 = n0 if sisa is None else n0 - len(sisa); n0 += k; sisa = a[-2:]
        if len(a) < 3: continue
        pot = np.abs(a[1:] - a[:-1]).mean((1, 2, 3)); baru = np.zeros((len(a) - 2, H, W), bool)
        for c in range(3):
            lo, hi, x = ekstrem(a[..., c], np.minimum), ekstrem(a[..., c], np.maximum), a[1:-1, ..., c]
            baru |= ((x < lo[:-2] - 28) | (x > hi[:-2] + 28)) & ((x < lo[2:] - 28) | (x > hi[2:] + 28))
        for t in range(len(a) - 2):
            if max(pot[t], pot[t + 1]) > 30: continue
            b = baru[t].reshape(H // 8, 8, W // 8, 8).mean((1, 3)) > 0.4
            if b.sum() >= 2: y, x = np.argwhere(b).mean(0); out.append((a0 + s0 + t + 1, round(100 * float(baru[t].mean()), 2), int(x * 40 + 20), int(y * 40 + 20)))
    return out
if __name__ == '__main__':
    L = [f for q in sys.argv[1:] for f in (sorted(Path(q).glob('p?????_?????.mp4')) if Path(q).is_dir() else [Path(q)])]
    with Pool(min(2, len(L))) as P: H_ = [q for r in P.imap(satu, L) for q in r]
    print(f'{len(L)} files, {len(H_)} one-frame flashes: frame, % of the picture, x, y'); [print(' ', *q) for q in H_]
