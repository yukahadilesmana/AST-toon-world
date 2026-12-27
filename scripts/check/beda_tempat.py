# beda_tempat.py VIDEO_LAMA FOLDER_POTONGAN OUT.jpg f1,f2,…: the same frame in the old film and in the new pieces + where they differ (white = changed). Proves that a revision touched only what was asked.
import sys, os, re, subprocess, glob
import numpy as np
from PIL import Image
lama, d, out, fr = sys.argv[1:5]; F = [int(x) for x in fr.split(',')]; P = []
for p in glob.glob(d + '/p*.mp4'):
    a, b = map(int, re.findall(r'(\d{5})_(\d{5})', p)[0]); P.append((a, b, p))
def ambil(v, n):   # one exact frame (30 fps), small
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, n / 30 - 0.0005):.5f}', '-i', v, '-frames:v', '1', '-vf', 'scale=540:960', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(960, 540, 3).astype(int)
W = Image.new('RGB', (270 * 3 * min(3, len(F)), 480 * ((len(F) + 2) // 3)))
for i, n in enumerate(F):
    a, b, p = next(q for q in P if q[0] <= n <= q[1]); A, B = ambil(lama, n), ambil(p, n - a); D = np.abs(A - B).max(2); m = (D > 28)
    ys, xs = np.nonzero(m); print(n, f'berubah {100 * m.mean():.2f}%', 'kotak', (xs.min() * 2, ys.min() * 2, xs.max() * 2, ys.max() * 2) if len(xs) else '-')
    x, y = 810 * (i % 3), 480 * (i // 3)
    for k, M in enumerate((A, B, np.repeat((m * 255)[..., None], 3, 2))): W.paste(Image.fromarray(M.astype(np.uint8)).resize((270, 480), 3), (x + 270 * k, y))
W.save(out, quality=90)
