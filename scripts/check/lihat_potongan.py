"""lihat_potongan.py DIR OUT.jpg W COLS FRAMES: contact sheet straight from the finished pieces of render.mjs (pAAAAA_BBBBB.mp4, DIR/tambal wins), before or after joining, while the render is still running.
FRAMES = n1,n2,... or a-b:step (0-419:6 = one frame every 0.2 s). First look at everything with W 196, COLS 14; then zoom on doubtful frames with W 380, COLS 6."""
import glob, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
d, out, w, cols = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); q = sys.argv[5]; want = list(range(int(q.split('-')[0]), int(q.split('-')[1].split(':')[0]) + 1, int(q.split(':')[1]))) if ':' in q else [int(x) for x in q.split(',')]; h = round(w * 16 / 9)
P = {}
for q in (d, d + '/tambal'):
    for f in glob.glob(q + '/p*.mp4'):
        x, y = map(int, re.findall(r'p(\d+)_(\d+)', os.path.basename(f))[0])
        for n in range(x, y + 1): P[n] = (f, n - x)
want = [n for n in want if n in P]; im, by = {}, {}
for n in want: by.setdefault(P[n][0], []).append((P[n][1], n))
for f, L in by.items():
    sel = '+'.join(f'eq(n\\,{k})' for k, _ in L)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f"select='{sel}',scale={w}:{h}:flags=lanczos", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout; A = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    for (k, n), x in zip(sorted(L), A): im[n] = Image.fromarray(x)
S = Image.new('RGB', (cols * (w + 4), -(-len(want) // cols) * (h + 4)), 'white')
for i, n in enumerate(want): x, y = i % cols * (w + 4), i // cols * (h + 4); S.paste(im[n], (x, y)); g = ImageDraw.Draw(S); g.rectangle([x, y, x + 46, y + 15], fill='black'); g.text((x + 4, y + 2), str(n), fill='#ffe14a')
S.save(out, quality=88); print(S.size)
