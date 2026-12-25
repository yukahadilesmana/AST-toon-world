"""sheet of t-1, t, t+1 for a list of frames. usage: tiga.py OUT.jpg chunk.mp4:t[,t..] ..."""
import subprocess, sys, io
from PIL import Image, ImageDraw
out, items = sys.argv[1], sys.argv[2:]; rows = []
for it in items:
    v, ts = it.rsplit(':', 1)
    for t in map(int, ts.split(',')):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vf', f"select=between(n\\,{t-1}\\,{t+1}),scale=300:-2", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        h = len(raw) // (300 * 3 * 3) ; rows.append((v.split('/')[-1][:-4], t, [Image.frombytes('RGB', (300, h), raw[i * 300 * 3 * h:(i + 1) * 300 * 3 * h]) for i in range(3)], h))
C = 2; h = rows[0][3]; R = (len(rows) + C - 1) // C; s = Image.new('RGB', (C * 920, R * (h + 26)), 'white'); d = ImageDraw.Draw(s)
for k, (n, t, im, _) in enumerate(rows):
    x, y = (k % C) * 920, (k // C) * (h + 26); d.text((x + 4, y + 6), f'{n} t={t-1},{t},{t+1}', fill='black')
    for i, m in enumerate(im): s.paste(m, (x + i * 303, y + 22))
s.save(out, quality=86)
