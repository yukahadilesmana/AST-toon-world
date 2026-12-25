"""One-frame glitch finder: a frame that differs a lot from both neighbours while the neighbours look alike. usage: kedip.py a.mp4 [b.mp4 ...]"""
import subprocess, sys
import numpy as np
W, H = 108, 192
for v in sys.argv[1:]:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vf', f'scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32); n = len(a)
    # local (6x6 blocks) differences so a small flash is not averaged away
    def bl(x): return np.abs(x).reshape(len(x), H // 6, 6, W // 6, 6).mean((2, 4))
    d1, d2 = bl(a[1:] - a[:-1]), bl(a[2:] - a[:-2]); out = []
    for t in range(1, n - 1):
        s = np.minimum(d1[t - 1], d1[t]) - d2[t - 1]; k = s.max()
        if k > 14 and (s > 9).sum() >= 3: y, x = np.unravel_index(s.argmax(), s.shape); out.append((t, round(float(k), 1), int((s > 9).sum()), (int(x * 60 + 30), int(y * 60 + 30))))
    print(v.split('/')[-1], n, 'frames; suspicious:', out or 'none')
