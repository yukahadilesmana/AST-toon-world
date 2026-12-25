"""cek_potong.py DIR [step=6]: watch finished pieces pAAAAA_BBBBB.mp4. For every new piece: frame count, per-frame numbers (brightness, contrast, edge energy, flat share)
and frames that jump out against both neighbours (a crashed GPU gives white / black / textureless frames); one sheet per piece, picture time printed on it."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
D = Path(sys.argv[1]); step = int(sys.argv[2]) if len(sys.argv) > 2 else 6; S = D / 'cek'; S.mkdir(exist_ok=True); W, H = 270, 480
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
for p in sorted(D.glob('p?????_?????.mp4')):
    a, b = map(int, re.findall(r'\d+', p.stem)); js = S / f'{p.stem}.json'
    if js.exists() and js.stat().st_mtime > p.stat().st_mtime: continue
    raw = subprocess.run(['nice', '-n', '12', 'ffmpeg', '-v', 'error', '-i', str(p), '-vf', f'scale={W}:{H}:flags=area', '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    n = len(raw) // (W * H * 3); A = np.frombuffer(raw[:n * W * H * 3], np.uint8).reshape(n, H, W, 3)
    g = A.astype(np.float32).mean(3); m = g.mean((1, 2)); sd = g.std((1, 2)); e = np.abs(np.diff(g, axis=2)).mean((1, 2)) + np.abs(np.diff(g, axis=1)).mean((1, 2))
    wh = (A.min(3) > 245).mean((1, 2)); bl = (A.max(3) < 10).mean((1, 2)); d = np.r_[0, np.abs(np.diff(g, axis=0)).mean((1, 2))]
    odd = []
    for i in range(n):
        q = []
        if sd[i] < 22: q.append(f'flat sd {sd[i]:.0f}')
        if wh[i] > 0.45: q.append(f'white {wh[i]:.2f}')
        if bl[i] > 0.45: q.append(f'black {bl[i]:.2f}')
        if 0 < i < n - 1:
            nb = min(e[i - 1], e[i + 1])
            if e[i] < 0.72 * nb: q.append(f'edges {e[i]:.1f} vs {nb:.1f}')
            if d[i] > 14 and d[i + 1] > 14 and np.abs(g[i + 1] - g[i - 1]).mean() < 0.45 * min(d[i], d[i + 1]): q.append(f'single-frame jump {d[i]:.0f}/{d[i + 1]:.0f}')
        if q: odd.append((a + i, '; '.join(q)))
    pick = list(range(0, n, step)); C = 12; sh = Image.new('RGB', (C * W, H * ((len(pick) + C - 1) // C)))
    for k, i in enumerate(pick):
        im = Image.fromarray(A[i]); dr = ImageDraw.Draw(im); dr.rectangle((0, 0, 78, 28), fill=(0, 0, 0)); dr.text((4, 1), str(a + i), fill=(255, 240, 0), font=F); sh.paste(im, ((k % C) * W, (k // C) * H))
    sh.save(S / f'{p.stem}.jpg', quality=88); js.write_text(json.dumps({'a': a, 'b': b, 'n': n, 'ok': n == b - a + 1, 'odd': odd, 'mean': [round(float(x), 1) for x in m]}))
    print(p.name, f'{n} frames', 'OK' if n == b - a + 1 else f'WRONG, want {b - a + 1}', f'brightness {m.min():.0f}-{m.max():.0f}', 'odd: ' + (', '.join(f'{f} ({w})' for f, w in odd) if odd else 'none'), flush=True)
