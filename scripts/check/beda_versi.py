#!/usr/bin/env python3
"""beda_versi.py OLD.mp4 NEW.mp4 [a-b,c-d]: which frames changed between two versions of the same length (after a revision: only the scenes the user asked for may differ).
Prints the changed ranges; with the expected ranges also OK / WRONG. About 20 s per 100 s of video."""
import subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
W, H = 180, 320
def baca(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout, np.uint8).reshape(-1, H, W, 3)
with ThreadPoolExecutor(2) as p: A, B = p.map(baca, sys.argv[1:3])
if len(A) != len(B): sys.exit(f'WRONG: {len(A)} frames against {len(B)}')
# biggest change of a 10x10 block: encoder noise stays below 3, a changed prop or person is far above
d = np.array([np.abs(a.astype(np.int16) - b).mean(2).reshape(H // 10, 10, W // 10, 10).mean((1, 3)).max() for a, b in zip(A, B)])
n = np.flatnonzero(d > 3); R = []
for i in n:
    if R and i <= R[-1][1] + 3: R[-1][1] = int(i)
    else: R.append([int(i), int(i)])
print('changed:', ', '.join(f'{a}-{b} ({a / 30:.2f}-{(b + 1) / 30:.2f} s)' for a, b in R) or 'nothing'); s = d[d <= 3]; print(f'unchanged frames: {len(s)} of {len(d)}, biggest block difference there {s.max():.2f} of 255')
if len(sys.argv) > 3:
    E = [tuple(map(int, r.split('-'))) for r in sys.argv[3].split(',')]; bad = [r for r in R if not any(a <= r[0] and r[1] <= b for a, b in E)]; mis = [e for e in E if not any(a <= r[1] and r[0] <= b for r in R for a, b in [e])]
    print('OK: only the expected scenes changed' if not bad and not mis else f'WRONG: outside {bad}, expected but unchanged {mis}')
