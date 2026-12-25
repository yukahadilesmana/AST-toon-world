"""rows of consecutive frames: python3 runtun.py VIDEO OUT.jpg n1,n2,... [k]  (k frames each, starting one before n)"""
import subprocess, sys, io
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
V, OUT, N = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(',')]; K = int(sys.argv[4]) if len(sys.argv) > 4 else 4; W, H = 200, 356
def g(n): return subprocess.run(['nice', '-n', '10', 'ffmpeg', '-v', 'error', '-ss', f'{max(0, (n - 1) / 30 - 0.01):.4f}', '-i', V, '-frames:v', str(K), '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
with ThreadPoolExecutor(2) as ex: R = list(ex.map(g, N))
C = 3; s = Image.new('RGB', (C * (K * W + 10), -(-len(N) // C) * (H + 16)), 'white')
for i, (n, r) in enumerate(zip(N, R)):
    x, y = (i % C) * (K * W + 10), (i // C) * (H + 16); ImageDraw.Draw(s).text((x + 2, y + 2), f'{n - 1}..{n + K - 2}', fill=(200, 0, 0))
    for j in range(len(r) // (W * H * 3)): s.paste(Image.frombytes('RGB', (W, H), r[j * W * H * 3:(j + 1) * W * H * 3]), (x + j * W, y + 16))
s.save(OUT, quality=90); print(s.size)
