#!/usr/bin/env python3
"""mulai_kata.py VOICE.wav WORDS: finds words / caption cards that start BEFORE the voice does. Whisper puts a word after a pause 0.3-0.7 s too early, so captions, mouths and explosions run ahead of the voice.
WORDS = a json list of [text, start, end], or a timeline.ts (its WORDS line). Prints: old start -> real start. Fix those starts first, then time the staging and the sound effects."""
import json, re, subprocess, sys
import numpy as np
v, w = sys.argv[1], open(sys.argv[2], encoding='utf-8').read(); m = re.search(r'WORDS[^=]*= (\[.*?\]);\n', w); W = json.loads(m[1] if m else w)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-af', 'highpass=f=250,lowpass=f=4200', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.int16).astype(float) / 32768; H = 160; n = len(a) // H - 2; e = np.array([20 * np.log10(np.sqrt((a[i * H:i * H + 2 * H] ** 2).mean()) + 1e-6) for i in range(n)])   # 10 ms steps
bad = 0
for t, s, f, *_ in W:
    x = e[int(s * 100):max(int(s * 100) + 3, int(f * 100))]
    if not len(x): continue
    k = int(np.argmax(x > x.max() - 13)) / 100
    if k > 0.1: bad += 1; print(f'{s:7.2f} -> {s + k - 0.03:7.2f}   {t}')
print(f'{bad} of {len(W)} start too early')
