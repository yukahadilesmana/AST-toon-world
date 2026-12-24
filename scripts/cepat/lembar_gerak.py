#!/usr/bin/env python3
"""lembar_gerak.py DIR OUT.jpg COLS WIDTH a-b[,a-b...] [STEP]: contact sheet of the frames made by pratinjau.mjs (f00000.jpg), frame number on each picture."""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont
d, out, cols, w = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); rs = [tuple(map(int, r.split('-'))) for r in sys.argv[5].split(',')]; step = int(sys.argv[6]) if len(sys.argv) > 6 else 1
fs = sorted(int(os.path.basename(p)[1:6]) for p in glob.glob(os.path.join(d, 'f*.jpg'))); fs = [f for a, b in rs for f in [x for x in fs if a <= x <= b][::step]]
im = [Image.open(os.path.join(d, f'f{f:05d}.jpg')).convert('RGB') for f in fs]; h = round(w * im[0].height / im[0].width); rows = -(-len(im) // cols)
S = Image.new('RGB', (cols * (w + 4), rows * (h + 4)), 'white'); ft = ImageFont.load_default(size=max(12, w // 14))
for i, (f, p) in enumerate(zip(fs, im)):
    x, y = i % cols * (w + 4), i // cols * (h + 4); S.paste(p.resize((w, h), Image.LANCZOS), (x, y)); g = ImageDraw.Draw(S); g.rectangle([x, y, x + w // 4, y + w // 11], fill='black'); g.text((x + 3, y), str(f), fill='#ffe14a', font=ft)
S.save(out, quality=88); print(out, S.size, len(im))
