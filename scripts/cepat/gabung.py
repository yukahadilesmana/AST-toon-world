#!/usr/bin/env python3
"""gabung.py DIR MIX.wav OUT.mp4 [CRF=17]: finished pieces pAAAAA_BBBBB.mp4 of render.mjs -> DIR/master.mp4 (joined without re-encoding, no sound; use it as MASTER of highlight.py)
-> OUT.mp4 (one x264 encode + sound). Stops when a frame is missing or double. Pieces in DIR/tambal (same naming, any range, any number) win over the old frames, the newest file wins among them. OUT is never overwritten."""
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
T = sorted(cari(D / 'tambal'), key=lambda q: q[2].stat().st_mtime); M = D / 'master.mp4'; l = D / 'daftar.txt'
WARNA = ['-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
AKHIR = ['-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', crf, '-r', FPS, '-g', '60', *WARNA, '-c:a', 'aac', '-b:a', '256k', '-t', f'{at / FPS:.4f}', '-movflags', '+faststart', OUT]
if not T:
    l.write_text(''.join(f"file '{f.resolve()}'\n" for _, _, f in P)); run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', l, '-c', 'copy', '-an', M)
    if hitung(M) != at: sys.exit(f'master has {hitung(M)} frames instead of {at}')
    run('ffmpeg', '-v', 'error', '-y', '-i', M, '-i', MIX, *AKHIR)
else:   # repairs: every frame comes from the newest piece that holds it; raw frames go through one pipe into one encoder that writes the master and the film together
    pilih = [None] * at
    for i, (a, b, _) in enumerate(P): pilih[a:b + 1] = [(i, a)] * (b - a + 1)
    for j, (a, b, f) in enumerate(T):
        if hitung(f) != b - a + 1 or b >= at: sys.exit(f'{f.name}: {hitung(f)} frames instead of {b - a + 1}')
        pilih[a:b + 1] = [(len(P) + j, a)] * (b - a + 1)
    seg = []
    for n, q in enumerate(pilih):
        if seg and seg[-1][0] == q: seg[-1][2] = n
        else: seg.append([q, n, n])
    F = [f for _, _, f in P + T]; W, H = run('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', F[0]).strip().strip(',').split(',')[:2]
    enc = subprocess.Popen([str(x) for x in ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-s', f'{W}x{H}', '-r', FPS, *WARNA, '-i', '-', '-i', MIX, '-map', '0:v', '-c:v', 'libx264', '-crf', '9', '-preset', 'veryfast', '-r', FPS, *WARNA, M, *AKHIR]], stdin=subprocess.PIPE)
    for (i, s), a, b in seg:
        subprocess.run(['ffmpeg', '-v', 'error', '-i', str(F[i]), '-vf', f'trim=start_frame={a - s}:end_frame={b - s + 1},setpts=PTS-STARTPTS', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], check=True, stdout=enc.stdin)
    enc.stdin.close()
    if enc.wait(): sys.exit('encoder failed')
    if hitung(M) != at: sys.exit(f'master has {hitung(M)} frames instead of {at}')
    print(f'{len(T)} repairs in {len(seg)} parts')
print(f'{OUT}: {hitung(OUT)} frames ({at / FPS:.2f} s), {OUT.stat().st_size / 1e6:.0f} MB; master {M}')
