#!/usr/bin/env python3
"""semua_pose.py PROJECT VIDEO [OUTPREFIX]: one picture of EVERY pose in the story, 9 frames after it starts (or on the last frame of the shot), 32 to a sheet, labelled "frame pose".
Look for people without hands (a wide head hides the pose 'pusing'), arms through things, hands holding nothing. A few sheets instead of the whole film.
Works for stories with absolute seconds in story/stage.ts ([12.3, 'pose', 'face']). Shot starts come from fr(...) in story/kam.ts when there is one."""
import re, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
P, V = Path(sys.argv[1]), sys.argv[2]; O = sys.argv[3] if len(sys.argv) > 3 else str(P / 'work' / 'pose'); K = {}
for t, act in re.findall(r"\[(-?\d+(?:\.\d+)?), '(\w+)', '\w+'\]", (P / 'story/stage.ts').read_text(encoding='utf-8')): K.setdefault(int(np.ceil(max(0.0, float(t)) * 30)), set()).add(act)
k = P / 'story/kam.ts'; cuts = sorted({round(float(x) * 30) for x in re.findall(r"^\s*\['\w+', fr\((\d+(?:\.\d+)?)\)", k.read_text(encoding='utf-8'), re.M)}) if k.exists() else []
N = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', V], capture_output=True, text=True, check=True).stdout.strip(', \n')); fr = []
for f in sorted(K):
    q = min(f + 9, min([c for c in cuts if c > f] + [N]) - 1); a = '/'.join(sorted(K[f]))
    if q < f - 1 or q >= N: continue
    if fr and q - fr[-1][0] < 4: fr[-1][1] += ' ' + a
    else: fr.append([q, a])
w, h, y0, y1 = 236, 420, 60, 370; sel = '+'.join(f'eq(n,{f})' for f, _ in fr)
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', V, '-vf', f"select='{sel}',scale={w}:{h}:flags=lanczos", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout; n = len(r) // (w * h * 3)
if n != len(fr): sys.exit(f'{n} pictures read, {len(fr)} wanted: is this the whole film?')
for p in range(0, n, 32):
    S = Image.new('RGB', (8 * (w + 3), ((min(n, p + 32) - p - 1) // 8 + 1) * (y1 - y0 + 3)), 'white')
    for j in range(p, min(n, p + 32)):
        im = Image.fromarray(np.frombuffer(r[j * w * h * 3:(j + 1) * w * h * 3], np.uint8).reshape(h, w, 3)).crop((0, y0, w, y1)); d = ImageDraw.Draw(im); d.rectangle([0, 0, w, 14], fill='#000')
        d.text((3, 1), f'{fr[j][0]} {fr[j][1]}'[:38], '#ffe04a'); S.paste(im, ((j - p) % 8 * (w + 3), (j - p) // 8 * (y1 - y0 + 3)))
    S.save(f'{O}_{p // 32}.jpg', quality=86); print(f'{O}_{p // 32}.jpg', S.size)
print(f'{len(K)} pose keys, {n} pictures, {len(cuts)} shots')
