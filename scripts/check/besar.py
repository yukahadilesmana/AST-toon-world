"""one larger frame per shot: python3 besar.py VIDEO OUT.jpg name:frame,... (6 per picture)"""
import subprocess, sys, io
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
V, OUT, L = sys.argv[1], sys.argv[2], [x.split(':') for x in sys.argv[3].split(',')]
def g(it):
    n, f = it; r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{int(f) / 30 + 0.001:.4f}', '-i', V, '-frames:v', '1', '-vf', 'scale=428:-2:flags=lanczos', '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True).stdout; return n, f, Image.open(io.BytesIO(r)).convert('RGB')
with ThreadPoolExecutor(4) as ex: R = list(ex.map(g, L))
s = Image.new('RGB', (6 * 430, 762), 'white')
for i, (n, f, im) in enumerate(R): s.paste(im, (i * 430, 0)); d = ImageDraw.Draw(s); d.rectangle((i * 430, 742, i * 430 + 150, 762), fill='black'); d.text((i * 430 + 4, 745), f'{n} {int(f) / 30:.1f}s', fill='yellow')
s.save(OUT, quality=93); print(OUT, s.size)
