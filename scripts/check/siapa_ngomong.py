#!/usr/bin/env python3
"""siapa_ngomong.py CLIP TIMELINE.ts OUT.jpg A B STEP COLS [--potong 0-8.26,48.92-138.2] [--crop W:H:X:Y] [--adegan name=sec,name=sec]
Who is talking? Pictures of the user's own podcast clip at seconds A..B of OUR video, with our caption (and scene name) printed under each one.
Look at it BEFORE building the story scenes: whose mouth moves on "gue" / "lu", and which role that person plays at that moment, decides who must be in the scene.
--potong = the parts of the clip that were kept, in order (default: the whole clip). --crop = the part of the picture that shows the people."""
import argparse, json, re, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
p = argparse.ArgumentParser(); [p.add_argument(x) for x in ('clip', 'timeline', 'out')]; [p.add_argument(x, type=float) for x in ('a', 'b', 'step')]; p.add_argument('cols', type=int); p.add_argument('--potong', default='0-99999'); p.add_argument('--crop'); p.add_argument('--adegan', default=''); q = p.parse_args()
W = json.loads(re.search(r'WORDS: .*?= (\[.*?\]);\n', open(q.timeline).read())[1]); K = [tuple(map(float, r.split('-'))) for r in q.potong.split(',')]; AD = [(n, float(v)) for n, v in (x.split('=') for x in q.adegan.split(',') if x)]
def asal(t):   # second of our video -> second of the clip
    for a, b in K:
        if t < b - a: return a + t
        t -= b - a
    return K[-1][1] - 0.05
cw, ch = map(int, q.crop.split(':')[:2]) if q.crop else map(int, subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', q.clip], capture_output=True, text=True).stdout.strip().split(',')[:2])
w = 300; h = round(w * ch / cw / 2) * 2; T = list(np.arange(q.a, q.b, q.step)); F = ImageFont.load_default(size=12); S = Image.new('RGB', (q.cols * (w + 4), -(-len(T) // q.cols) * (h + 36)), 'white'); g = ImageDraw.Draw(S)
for i, t in enumerate(T):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{asal(t):.3f}', '-i', q.clip, '-frames:v', '1', '-vf', (f'crop={q.crop},' if q.crop else '') + f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    x, y = i % q.cols * (w + 4), i // q.cols * (h + 36)
    if len(raw) == w * h * 3: S.paste(Image.fromarray(np.frombuffer(raw, np.uint8).reshape(h, w, 3)), (x, y))
    n = [k for k, v in AD if v <= t]; g.text((x + 3, y + h + 1), f'{t:.1f} s' + (f'  [{n[-1]}]' if n else ''), fill='#000', font=F); g.text((x + 3, y + h + 16), next((r[0] for r in W if r[1] <= t < r[2] + 0.05), '-'), fill='#c00', font=F)
S.save(q.out, quality=84); print(q.out, S.size, len(T), 'pictures')
