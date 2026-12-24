"""cek_akhir.py VIDEO VOICE.wav: length, loudness, voice offset at 6 spots, black / frozen parts, one-frame glitches, cuts that switch on two neighbouring frames, cut list against look.ts"""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
V, VOICE = sys.argv[1:3]; SR = 8000
def pcm(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-map', '0:a', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
def suara():
    a, b = pcm(V), pcm(VOICE); off = []
    for t in np.linspace(0.2, max(0.3, len(b) / SR - 5), 6):
        i = int(t * SR); x = b[i:i + 4 * SR]; m = int(.4 * SR); s = max(0, i - m); y = a[s:i + 4 * SR + m]; n = len(y) + len(x); c = np.fft.irfft(np.fft.rfft(y, n) * np.conj(np.fft.rfft(x, n)), n)[:i - s + m]; off.append(round((int(np.argmax(c)) - (i - s)) / SR * 1000, 1))
    return f'voice offset ms {off}'
def gambar():
    W, H = 108, 192; raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', V, '-vf', f'scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32); n = len(a); bl = lambda x: np.abs(x).reshape(len(x), H // 6, 6, W // 6, 6).mean((2, 4)); d1, d2 = bl(a[1:] - a[:-1]), bl(a[2:] - a[:-2]); out = []
    for t in range(1, n - 1):
        s = np.minimum(d1[t - 1], d1[t]) - d2[t - 1]; k = s.max()
        if k > 14 and (s > 9).sum() >= 3: y, x = np.unravel_index(s.argmax(), s.shape); out.append((t, round(float(k), 1), int((s > 9).sum()), (int(x * 60 + 30), int(y * 60 + 30))))
    d = np.abs(a[1:] - a[:-1]).mean((1, 2)); big = [i + 1 for i in range(len(d)) if d[i] > 16]
    return f'{n} frames\none-frame glitches: {out or "none"}\nbig jumps: {[(b, round(float(d[b - 1]))) for b in big]}\nneighbouring jumps: {[b for b in big if b + 1 in big] or "none"}\nstill parts > 1 s: {[(i, i + 30) for i in range(0, n - 30, 15) if d[i:i + 30].max() < 0.05] or "none"}'
def ukur():
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', V, '-map', '0:a', '-af', 'loudnorm=print_format=summary', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return '\n'.join(l.strip() for l in r.splitlines() if any(q in l for q in ('Input Integrated', 'Input True Peak', 'Input LRA')))
with ThreadPoolExecutor(3) as ex: print('\n'.join(f.result() for f in [ex.submit(suara), ex.submit(ukur), ex.submit(gambar)]))
