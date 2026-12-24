#!/usr/bin/env python3
"""gabung.py DIR MIX.wav OUT.mp4 [CRF=17]: finished pieces pAAAAA_BBBBB.mp4 of render.mjs -> DIR/master.mp4 (joined without re-encoding, no sound; use it as MASTER of highlight.py)
-> OUT.mp4 (one x264 encode + sound). Stops when a frame is missing or double. A newer piece in DIR/tambal (same naming, any range) wins over the old frames. OUT is never overwritten."""
import re, subprocess, sys
from pathlib import Path
D, MIX, OUT = (Path(x) for x in sys.argv[1:4]); crf = sys.argv[4] if len(sys.argv) > 4 else '17'; FPS = 30
if OUT.exists(): sys.exit(f'{OUT} exists: take the next version number')
run = lambda *a: subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True).stdout
cari = lambda d: sorted((int(m[1]), int(m[2]), f) for f in d.glob('p*.mp4') if (m := re.fullmatch(r'p(\d+)_(\d+)\.mp4', f.name)))
hitung = lambda f: int(run('ffprobe', '-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f).strip().strip(','))
P = cari(D); at = 0
for a, b, f in P:
    if a != at: sys.exit(f'frames {at}-{a - 1} missing or double before {f.name}')
    if hitung(f) != b - a + 1: sys.exit(f'{f.name}: {hitung(f)} frames instead of {b - a + 1}')
    at = b + 1
T = cari(D / 'tambal'); M = D / 'master.mp4'; l = D / 'daftar.txt'
if not T:
    l.write_text(''.join(f"file '{f.resolve()}'\n" for _, _, f in P)); run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', l, '-c', 'copy', '-an', M)
else:   # repairs: cut the old frames out by number, one near-lossless encode of the whole master
    pilih = [None] * at
    for i, (a, b, _) in enumerate(P): pilih[a:b + 1] = [(i, a)] * (b - a + 1)
    for j, (a, b, _) in enumerate(T): pilih[a:b + 1] = [(len(P) + j, a)] * (b - a + 1)
    seg = []
    for n, q in enumerate(pilih):
        if seg and seg[-1][0] == q: seg[-1][2] = n
        else: seg.append([q, n, n])
    F = [f for _, _, f in P + T]; inp, fc = [], ''
    for k, ((i, s), a, b) in enumerate(seg): inp += ['-i', F[i]]; fc += f'[{k}:v]trim=start_frame={a - s}:end_frame={b - s + 1},setpts=N/{FPS}/TB[v{k}];'
    fc += ''.join(f'[v{k}]' for k in range(len(seg))) + f'concat=n={len(seg)}:v=1:a=0[v]'; run('ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-map', '[v]', '-r', FPS, '-c:v', 'libx264', '-crf', '9', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', M)
    print('repaired:', ', '.join(f'{a}-{b}' for a, b, _ in T))
if hitung(M) != at: sys.exit(f'master has {hitung(M)} frames instead of {at}')
run('ffmpeg', '-v', 'error', '-y', '-i', M, '-i', MIX, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', crf, '-r', FPS, '-g', '60', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709',
    '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-t', f'{at / FPS:.4f}', '-movflags', '+faststart', OUT)
print(f'{OUT}: {hitung(OUT)} frames ({at / FPS:.2f} s), {OUT.stat().st_size / 1e6:.0f} MB; master {M}')
