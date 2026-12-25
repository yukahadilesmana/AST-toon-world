#!/usr/bin/env python3
"""highlight.py MASTER.mp4 MIX.wav A B OUT.mp4 [NR=48] [CRF=20]: the best bit first -> tape rewind back to 0 -> PLAY -> the whole video, in one encode.
A, B = highlight frames [A, B) of MASTER (put both on camera cuts, and B on a pause of the voice). MIX = the sound of MASTER as wav (48 kHz, 16 bit, stereo).
Badges REWIND + counter and PLAY use words only (own drawing, no logo). OUT is never overwritten."""
import shutil, subprocess, sys, tempfile, wave
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
MASTER, MIX, OUT = (Path(x) for x in (sys.argv[1], sys.argv[2], sys.argv[5])); F0, F1 = int(sys.argv[3]), int(sys.argv[4]); NR = int(sys.argv[6]) if len(sys.argv) > 6 else 48; CRF = sys.argv[7] if len(sys.argv) > 7 else '20'   # HD sets: crf 17 = 25 Mbit/s (270 MB for 88 s), crf 20 looks the same on a phone and is a third smaller
FPS, SR, W, H = 30, 48000, 1080, 1920
FONT = next(f for f in ('/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') if Path(f).exists())
ease = lambda u: u ** 2.0
pos = lambda u: (F1 - 1) / FPS * (1 - ease(u))
probe = lambda *a: subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', *a, '-of', 'csv=p=0', str(MASTER)], capture_output=True, text=True, check=True).stdout.strip()

def badge(img, label, y, play=False, counter=None):
    d = ImageDraw.Draw(img); f = ImageFont.truetype(FONT, 84); x = 80; n = 1 if play else 2
    tw = f.getlength(label); w = 40 + n * 54 + 26 + tw + 40
    d.rounded_rectangle((x, y, x + w, y + 124), 26, fill=(14, 12, 24))
    for i in range(n):
        a = x + 40 + i * 54
        d.polygon([(a, y + 28), (a, y + 96), (a + 50, y + 62)] if play else [(a + 50, y + 28), (a + 50, y + 96), (a, y + 62)], fill=(255, 255, 255))
    d.text((x + 40 + n * 54 + 26, y + 62), label, font=f, fill=(255, 255, 255), anchor='lm')
    if counter is not None:
        f2 = ImageFont.truetype(FONT, 64); s = f'{counter // 60:02d}:{counter % 60:02d}'; w2 = f2.getlength(s) + 56
        d.rounded_rectangle((W - 80 - w2, y + 12, W - 80, y + 112), 22, fill=(14, 12, 24)); d.text((W - 80 - w2 / 2, y + 62), s, font=f2, fill=(255, 214, 51), anchor='mm')

def tape(a, k, i):
    rng = np.random.default_rng(100 + i); o = a.copy(); s = int(4 + 10 * k)
    o[:, :, 0] = np.roll(a[:, :, 0], s, axis=1); o[:, :, 2] = np.roll(a[:, :, 2], -s, axis=1)
    g = o.mean(axis=2, keepdims=True); o = g + (o - g) * (1 - 0.2 * k); o[::3] *= 1 - 0.2 * k
    for j in range(3):
        yb = int((i * 131 + j * 640 + rng.integers(0, 200)) % (H - 160)); hb = int(rng.integers(30, 120)); b = o[yb:yb + hb]
        o[yb:yb + hb] = np.roll(b, int(rng.integers(-80, 80) * k), axis=1) * 0.88 + 255 * 0.12
    o += rng.normal(0, 9 * k, o.shape[:2])[:, :, None]
    return np.clip(o, 0, 255).astype(np.uint8)

def one(q):
    i, src, tmp = q; t = max(0.0, pos(i / (NR - 1))); a = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
    img = Image.fromarray(tape(a, 0.55 if i < 2 or i >= NR - 3 else 1.0, i)); badge(img, 'REWIND', 330, counter=int(t)); img.save(tmp / f'r{i:03d}.png', compress_level=1)

def audio(tmp, total):
    with wave.open(str(MIX)) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (SR, 2, 2), 'MIX must be 48 kHz 16-bit stereo'
        A = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float64) / 32768
    n = lambda s: int(round(s * SR)); rng = np.random.default_rng(7); A = np.pad(A, ((0, max(0, n(total / FPS) - len(A))), (0, 0)))
    fade = lambda x, a, b: x * np.minimum(1, np.minimum((np.arange(len(x)) + 1) / n(a), (len(x) - np.arange(len(x))) / n(b)))[:, None]
    tr = fade(A[n(F0 / FPS):n(F1 / FPS)].copy(), 0.01, 0.03); m = n(NR / FPS); u = np.arange(m) / (m - 1); rp = np.clip(pos(u) * SR, 0, len(A) - 2); i0 = rp.astype(int); q = (rp - i0)[:, None]
    rev = (A[i0] * (1 - q) + A[i0 + 1] * q) * 0.4; f0 = 180 + 900 * ease(u) + 25 * np.sin(2 * np.pi * 9 * u); ph = np.cumsum(f0) / SR
    whirr = 0.07 * (2 * (ph % 1) - 1) + 0.04 * np.sin(4 * np.pi * ph) + 0.025 * rng.normal(0, 1, m); c = np.arange(n(0.09)) / SR; click = 0.45 * np.sin(2 * np.pi * 75 * c) * np.exp(-c / 0.02)
    whirr[:len(c)] += click; whirr[-len(c):] += click; x = np.concatenate([tr, fade(rev + whirr[:, None], 0.004, 0.012), A[:n(total / FPS)]])
    with wave.open(str(tmp / 'mix.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    print('sound', round(len(x) / SR, 3), 's; expected', round((F1 - F0 + NR + total) / FPS, 3))

if __name__ == '__main__':
    if OUT.exists(): sys.exit(f'{OUT} exists: take the next version number')
    total = int(probe('-count_packets', '-show_entries', 'stream=nb_read_packets').split(',')[0]); rng_, spc = (probe('-show_entries', 'stream=color_range,color_space').split(',') + [''])[:2]
    tmp = Path(tempfile.mkdtemp(prefix='highlight_', dir=OUT.parent.parent / 'work' if (OUT.parent.parent / 'work').is_dir() else None))
    try:
        audio(tmp, total); F = [int(round(max(0.0, pos(i / (NR - 1))) * FPS)) for i in range(NR)]; S = sorted(set(F))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(MASTER), '-vf', "select='" + '+'.join(f'eq(n,{n})' for n in S) + "'", '-vsync', '0', str(tmp / 's%04d.png')], check=True)
        with Pool(3) as p: p.map(one, [(i, tmp / f's{S.index(n) + 1:04d}.png', tmp) for i, n in enumerate(F)])
        pl = Image.new('RGBA', (W, H), (0, 0, 0, 0)); badge(pl, 'PLAY', 690, play=True); pl.save(tmp / 'play.png')
        c = 'format=yuv420p,setsar=1' if spc == 'bt709' and rng_ != 'pc' else f'scale=in_color_matrix={"bt709" if spc == "bt709" else "bt601"}:out_color_matrix=bt709:in_range={"pc" if rng_ == "pc" else "tv"}:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p,setsar=1'
        r = 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p,setsar=1'
        fc = (f"[0:v]split=2[x][y];[x]trim=start_frame={F0}:end_frame={F1},setpts=N/{FPS}/TB,{c}[a];[1:v]setpts=N/{FPS}/TB,{r}[b];"
              f"[y]setpts=N/{FPS}/TB,{c}[y1];[2:v]scale=out_color_matrix=bt709:out_range=tv,format=yuva420p[pl];[y1][pl]overlay=0:0:enable='lt(t,0.7)',format=yuv420p[d];[a][b][d]concat=n=3:v=1:a=0[v]")
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(MASTER), '-framerate', str(FPS), '-i', str(tmp / 'r%03d.png'), '-i', str(tmp / 'play.png'), '-i', str(tmp / 'mix.wav'),
                        '-filter_complex', fc, '-map', '[v]', '-map', '3:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', CRF, '-r', str(FPS), '-g', '60', '-colorspace', 'bt709',
                        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', str(OUT)], check=True)
        print(f'wrote {OUT}: highlight {F0}-{F1 - 1}, rewind {NR} frames, full video {total} frames')
    finally: shutil.rmtree(tmp, ignore_errors=True)
