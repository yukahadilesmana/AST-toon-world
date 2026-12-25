"""cek_bunyi.py VOICE.wav SFX.wav BED.wav timeline.ts: is every spoken word louder than the effects and the music under it?
Prints voice minus (sfx + bed) in the speech band (300-4000 Hz) for the weakest words. Under about 4 dB a quiet word is hard to follow: lift that word (up to 11 dB) and duck the effects in its window."""
import json, re, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
def baca(p):
    r, x = wavfile.read(p); x = x.astype(float) / (32768 if x.dtype.kind == 'i' else 1); return r, x.mean(1) if x.ndim == 2 else x
(r, v), (_, s), (_, b) = (baca(p) for p in sys.argv[1:4]); n = min(map(len, (v, s, b)))
sos = butter(3, [300, 4000], 'bandpass', fs=r, output='sos'); V, S, B = (sosfiltfilt(sos, x[:n]) for x in (v, s, b))
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
W = json.loads(re.search(r'WORDS: \[string, number, number\]\[\] = (.*);', open(sys.argv[4]).read())[1])
L = sorted((db(V[int(a * r):int(e * r)]) - db((S + B)[int(a * r):int(e * r)]), a, w) for w, a, e in W if e > a)
print('weakest words (dB over effects + music)'); [print(f'{q:6.1f}  {a:6.2f} s  {w}') for q, a, w in L[:14]]; print('median', round(float(np.median([q[0] for q in L])), 1))
