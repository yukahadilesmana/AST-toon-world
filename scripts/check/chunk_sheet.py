"""Contact sheet of one finished chunk, one picture every 0.5 s with the real video time on it: chunk_sheet.py CHUNK.mp4 OUT.jpg [step]"""
import subprocess, sys, re
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1:3]; step = int(sys.argv[3]) if len(sys.argv) > 3 else 15; a = int(re.search(r'[cp](\d+)(?:_\d+)?\.mp4', src).group(1)); W, H = 330, 587
raw = subprocess.run(['nice', '-n', '10', 'ffmpeg', '-v', 'error', '-i', src, '-vf', f"select='not(mod(n,{step}))',scale={W}:{H}", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
n = len(raw) // (W * H * 3); C = 8; s = Image.new('RGB', (C * W, H * ((n + C - 1) // C)))
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
except Exception: F = None
for i in range(n):
    im = Image.frombytes('RGB', (W, H), raw[i * W * H * 3:(i + 1) * W * H * 3]); d = ImageDraw.Draw(im); f = a + i * step; d.rectangle((0, 0, 104, 34), fill=(0, 0, 0)); d.text((6, 2), f'{f / 30:.1f}s', fill=(255, 240, 0), font=F); s.paste(im, ((i % C) * W, (i // C) * H))
s.save(out, quality=88); print(out, s.size, 'frames', n)
