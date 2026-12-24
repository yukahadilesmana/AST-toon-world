#!/usr/bin/env python3
"""campur.py VOICE.wav SFX.wav OUT.wav [SFX_DB=-6] [DIP_DB=8] [LUFS=-14] [WORDS.tsv]: voice + effects/music in one mix.
While somebody speaks, the speech band (260-4400 Hz) of the effects goes down by DIP_DB (smooth, 60 ms look-ahead); lows and highs stay, so hits keep their punch.
With WORDS.tsv (start, end, word) every single word also gets at least 11 dB over the effects in the speech band (quiet words under a loud crowd stay clear).
Then two-pass loudnorm to LUFS / -1 dBTP. Prints the loudness and how far the effects sit under the voice."""
import json, re, subprocess, sys
import numpy as np
KATA = sys.argv.pop() if sys.argv[-1].endswith('.tsv') else None; V, S, OUT = sys.argv[1:4]; sdb, dip, lufs = (float(x) for x in (sys.argv[4:] + ['-6', '8', '-14'][len(sys.argv) - 4:])[:3]); SR, N, H = 48000, 2048, 512
rd = lambda p: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
v, s = rd(V), rd(S); n = len(v); s = np.pad(s, ((0, max(0, n - len(s))), (0, 0)))[:n] * 10 ** (sdb / 20)
pad = lambda x: np.pad(x, ((N, N + (-(len(x)) % H)), (0, 0))); w = np.sqrt(np.hanning(N + 1)[:-1]); P = pad(s); T = (len(P) - N) // H + 1
Vm = pad(v).mean(1); e = np.array([np.sqrt(np.mean(Vm[i * H:i * H + N] ** 2)) for i in range(T)]); act = np.clip((20 * np.log10(e + 1e-9) + 42) / 14, 0, 1)
k = np.ones(13) / 13; act = np.convolve(np.maximum.reduce([np.roll(act, -j) for j in range(0, 7)]), k, 'same'); f = np.fft.rfftfreq(N, 1 / SR)
band = 1 / (1 + (260 / np.maximum(f, 1)) ** 6) / (1 + (f / 4400) ** 6); o = np.zeros_like(P); nm = np.zeros(len(P)); lagi = np.zeros(T); rendah = []
if KATA:
    F = np.fft.rfft(np.lib.stride_tricks.sliding_window_view(Vm, N)[::H][:T] * w, axis=1); G = np.fft.rfft(np.lib.stride_tricks.sliding_window_view(P.mean(1), N)[::H][:T] * w, axis=1); b2 = band ** 2
    ev, es = (np.abs(F) ** 2 @ b2), (np.abs(G) ** 2 @ b2) * 10 ** (-dip * act / 10)
    for l in open(KATA, encoding='utf8'):
        q = l.rstrip('\n').split('\t'); a, b = float(q[0]), float(q[1]); i0, i1 = (int((x * SR + N / 2) / H) for x in (a, b)); i1 = max(i1, i0 + 1); kurang = 11 - 10 * np.log10((ev[i0:i1].sum() + 1e-12) / (es[i0:i1].sum() + 1e-12))
        if kurang > 0: k2 = min(kurang, 22); lagi[max(0, i0 - 3):i1 + 4] = np.maximum(lagi[max(0, i0 - 3):i1 + 4], k2); rendah.append(f'{q[2]} {a:.1f}s -{k2:.0f}')
    lagi = np.convolve(lagi, np.hanning(9)[1:-1] / np.hanning(9)[1:-1].sum(), 'same'); print('words that needed more room:', ', '.join(rendah) or 'none')
for i in range(T):
    a = i * H; g = 10 ** (-(dip * act[i] + lagi[i]) * band / 20); o[a:a + N] += np.fft.irfft(np.fft.rfft(P[a:a + N] * w[:, None], axis=0) * g[:, None], axis=0) * w[:, None]; nm[a:a + N] += w * w
s2 = (o / np.maximum(nm, 1e-6)[:, None])[N:N + n]; m = v + s2; talk = np.repeat(act[N // H:], H)[:n] > 0.6; talk = np.pad(talk, (0, n - len(talk)))
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print(f'effects under the voice while speaking: {r(v[talk]) - r(s2[talk]):.1f} dB; peak before loudnorm {np.max(np.abs(m)):.2f}')
raw = ['ffmpeg', '-y', '-v', 'info', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-']; L = f'loudnorm=I={lufs}:TP=-1.2:LRA=11'
p = subprocess.run(raw + ['-af', L + ':print_format=json', '-f', 'null', '-'], input=m.astype(np.float32).tobytes(), capture_output=True); j = json.loads(re.findall(r'\{[^{}]*\}', p.stderr.decode())[-1])
A = f"{L}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(raw + ['-af', A, '-ar', str(SR), '-c:a', 'pcm_s16le', OUT], input=m.astype(np.float32).tobytes(), capture_output=True, check=True)
q = subprocess.run(['ffmpeg', '-hide_banner', '-i', OUT, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True).stderr.decode(); print(OUT, 'I', re.findall(r'I:\s+(-?[\d.]+) LUFS', q)[-1], 'LUFS, peak', re.findall(r'Peak:\s+(-?[\d.]+) dBFS', q)[-1], 'dBTP,', f'{n / SR:.2f} s')
