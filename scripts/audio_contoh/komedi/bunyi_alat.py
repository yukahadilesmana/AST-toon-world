#!/usr/bin/env python3
"""bunyi_alat.py: comic sound effects and a small music band, synthesised with numpy/scipy (no samples, no AI, no voices, no laughter). Shared tool kit; a story brings its own list of events.
   PROJEK=/path/to/project DETIK=96 python3 my_story_sound.py      with   exec(open(".../bunyi_alat.py").read())   on its first line, then
     S(t, sound, db, pan, room, rd)   an effect at second t          M(t, sound, db, pan, room, rd)   music
   Effects: dum buk klik pop kilau asap ledakan tembok koin jepret ting kertas petir stab ngiung jantung langkah jangkrik ploop teriakan hujan klakson seret denting plip ...
   Football ground: kerumun (a stand murmuring) sorai (cheer) keluh (thousands sigh "ooh") peluit tendang jaring rumput plakMassal (everybody slaps his forehead); bedug hembus api angin kicau bebek (small motorbike, rpm curve) velcro siul spidol panggil lari
   Music: nt pizz mrb uke bas kik sek senar trombon riff drum biola groove malam
   Stands: one bed `S(a, kerumun(b - a, seed), -30)` per shot, louder in wide shots, muffled with lp(..., 520) when somebody is dazed, gone for a punchline. Then mix the voice on top (scripts/cepat/campur.py) and check every word with scripts/check/cek_bunyi.py."""
import os, sys, subprocess, json, re
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter, butter, sosfilt, sosfiltfilt, fftconvolve

SR = 48000; DUR = float(os.environ.get('DETIK', '60')); N = int(SR * DUR); P = Path(os.environ.get('PROJEK', '.'))
R = np.random.default_rng(2026)
TAU = 2 * np.pi
def T(d): return np.arange(int(d * SR)) / SR
def nz(d): return R.standard_normal(int(d * SR))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, min(hi, SR * .49)], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'highpass', fs=SR, output='sos'), x)
def nrm(x): return x / (np.abs(x).max() + 1e-9)
def ad(d, a=.004, k=5.0):
    """attack a seconds, then exp decay (k = how many e-folds over d), faded to 0 at the end"""
    t = T(d); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-k * t / d); n = min(len(e), int(.01 * SR)); e[-n:] *= np.linspace(1, 0, n); return e
def hump(d, p=.5, s=2.0):
    """bell-shaped envelope with its top at share p"""
    u = np.linspace(0, 1, int(d * SR)); q = np.where(u < p, u / p, (1 - u) / (1 - p)); return np.clip(q, 0, 1) ** s
def swp(f0, f1, d, c=1.0):
    u = np.linspace(0, 1, int(d * SR)) ** c; f = f0 * (f1 / f0) ** u; return np.sin(TAU * np.cumsum(f) / SR)
def sapu(d, f0, f1, w=.55, c=1.0, seed=None):
    """noise through a moving band: centre f0 -> f1 (w = width in octaves), overlap-add in the frequency domain"""
    n = int(d * SR); F = 1024; H = 256; g = np.random.default_rng(seed) if seed is not None else R; x = g.standard_normal(n + 2 * F); y = np.zeros(n + 2 * F); win = np.hanning(F); fr = np.fft.rfftfreq(F, 1 / SR); lf = np.log2(np.maximum(fr, 20))
    for i in range(0, n + F, H):
        u = min(1, i / n) ** c; f = np.log2(f0) + (np.log2(f1) - np.log2(f0)) * u; G = np.exp(-.5 * ((lf - f) / w) ** 2); y[i:i + F] += np.fft.irfft(np.fft.rfft(x[i:i + F] * win) * G, F) * win
    return nrm(y[F // 2:F // 2 + n])
def bel(f, d, part=((1, 1, 1), (2.0, .5, 1.4), (2.76, .35, 1.8), (5.4, .22, 3.0), (8.93, .1, 4.5)), k=5.0, a=.001):
    t = T(d); y = 0
    for r, g, q in part: y = y + g * np.sin(TAU * f * r * t + R.random() * .5) * np.exp(-k * q * t / d) * (1 if f * r < SR * .45 else 0)
    n = int(a * SR) + 1; y[:n] *= np.linspace(0, 1, n); m = min(len(y), int(.02 * SR)); y[-m:] *= np.linspace(1, 0, m); return y
def logam(f, d, n=14, k=6.0, s=1.0, seed=1):
    """struck metal: many inharmonic partials"""
    g = np.random.default_rng(seed); t = T(d); y = np.zeros(len(t))
    for i in range(n): r = 1 + s * (i * .73 + .6 * g.random()); y += np.sin(TAU * f * r * t + g.random() * TAU) * np.exp(-k * (1 + .35 * i) * t / d) * (1 / (1 + .28 * i)) * (f * r < 20000)
    return nrm(y)
def petik(f, d, br=.5, dm=.996, seed=None):
    """plucked string (Karplus-Strong)"""
    n = int(d * SR); p = SR / f; L = int(p); fr = p - L; g = np.random.default_rng(seed) if seed is not None else R; ex = np.zeros(n); b = g.uniform(-1, 1, L); b = lfilter([br], [1, -(1 - br)], b); ex[:L] = b - b.mean()
    a = np.zeros(L + 3); a[0] = 1; w0 = (1 - fr) * .5; a[L] = -dm * w0; a[L + 1] = -dm * .5; a[L + 2] = -dm * (fr * .5); return nrm(lfilter([1.], a, ex)) * np.minimum(1, (n - np.arange(n)) / (.02 * SR))
def saw(f, d, h=40):
    t = T(d); y = np.zeros(len(t))
    for i in range(1, h + 1):
        if f * i > 16000: break
        y += np.sin(TAU * f * i * t) / i
    return y * .6
def ruang(x, d=.5, wet=.25, lpf=6000, pre=.012):
    """stereo room: decaying noise as impulse response; x mono or stereo -> stereo"""
    g = np.random.default_rng(9); n = int(d * SR * 1.2); t = np.arange(n) / SR; o = []
    X = np.stack([x, x], 1) if x.ndim == 1 else x
    for c in range(2): ir = lp(g.standard_normal(n) * np.exp(-6.9 * t / d), lpf); ir = np.concatenate([np.zeros(int(pre * SR)), ir]); ir /= np.sqrt((ir ** 2).sum()); o.append(fftconvolve(X[:, c], ir))
    W = np.stack(o, 1); W[:len(X)] += 0; Y = np.zeros_like(W); Y[:len(X)] = X; return Y * (1 - wet * .4) + W * wet
class Bus:
    def __init__(s): s.b = np.zeros((N + SR * 4, 2))
    def __call__(s, t, x, db=0.0, pan=0.0, room=0.0, rd=.5):
        """put mono/stereo x at second t with gain db, pan -1..1, reverb share"""
        if room: x = ruang(x, rd, room)
        if x.ndim == 1: a = (pan + 1) * np.pi / 4; x = np.stack([x * np.cos(a) * 1.414, x * np.sin(a) * 1.414], 1)
        i = int(t * SR)
        if i < 0: x = x[-i:]; i = 0
        n = min(len(x), len(s.b) - i); s.b[i:i + n] += x[:n] * 10 ** (db / 20)

S = Bus()   # sound effects
M = Bus()   # music bed

# ------------------------------------------------------------------ building blocks of the effects
def wus(d=.35, f0=400, f1=2600, p=.55, w=.7, seed=None): return sapu(d, f0, f1, w, seed=seed) * hump(d, p, 1.6)
def dum(f=70, d=.5, f0=None, k=6): return nrm(swp(f0 or f * 2.6, f, d, .35) * ad(d, .002, k))
def buk(d=.22, lo=60, hi=900): return nrm(dum(75, d) * .9 + bp(nz(d), lo, hi) * ad(d, .001, 9) * .5)
def klik(f=2400, d=.03, k=9): return nrm(bp(nz(d), f * .7, min(f * 1.5, 20000)) * ad(d, .0005, k))
def pop(f0=380, f1=1150, d=.09): return swp(f0, f1, d, .7) * hump(d, .22, .8)
def kilau(f=2093, n=7, d=.9, step=.045, up=True):
    y = np.zeros(int((d + n * step) * SR)); sc = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
    for i in range(n): b = bel(f * 2 ** (sc[i if up else n - 1 - i] / 12), d, ((1, 1, 1), (3.01, .25, 2), (6.2, .1, 4)), 6); j = int(i * step * SR); y[j:j + len(b)] += b * (.6 + .4 * R.random())
    return nrm(y)
def asap(d=.6): return sapu(d, 700, 260, .8) * ad(d, .02, 5)
def ledakan(d=1.6):
    x = np.tanh(3.0 * (dum(38, d, 150, 4.5) + .9 * lp(nz(d), 900) * ad(d, .002, 6) + .5 * bp(nz(d), 900, 5000) * ad(d, .001, 14))); return nrm(x)
def tembok(d=.7, seed=3): return nrm(.8 * logam(148, d, 16, 5.5, .9, seed) + .9 * np.pad(buk(.3), (0, max(0, int(d * SR) - int(.3 * SR)))) + .35 * bp(nz(d), 1500, 7000) * ad(d, .001, 16))
def koin(seed=1): g = np.random.default_rng(seed); return nrm(bel(3100 + 900 * g.random(), .45, ((1, 1, 1), (1.51, .6, 1.2), (2.32, .4, 1.7), (3.4, .2, 3)), 6))
def jepret(): a = klik(3200, .028); b = klik(2100, .04); y = np.zeros(int(.13 * SR)); y[:len(a)] += a; j = int(.055 * SR); y[j:j + len(b)] += b * .8; return y
def ting(f=1568, d=1.1): return nrm(bel(f, d, k=5))
def duaBel(f=1319, d=.55): a = bel(f, d, ((1, 1, 1), (2, .3, 2), (4, .15, 4)), 6); b = bel(f * 1.335, d, ((1, 1, 1), (2, .3, 2), (4, .15, 4)), 6); j = int(.085 * SR); y = np.zeros(len(a) + j); y[:len(a)] += a; y[j:] += b; return nrm(y)
def kertas(d=.4, seed=4):
    g = np.random.default_rng(seed); x = sapu(d, 1900, 5600, .9, seed=seed) * hump(d, .4, .8); m = np.repeat(g.uniform(.25, 1, int(d * 190) + 2), SR // 190 + 1)[:len(x)]; return nrm(x * lp(m, 400))
def petir(d=.55, seed=5):
    g = np.random.default_rng(seed); t = T(d); f = 110 * (1 + .5 * np.repeat(g.uniform(-1, 1, int(d * 90) + 2), SR // 90 + 1)[:len(t)]); x = np.sign(np.sin(TAU * np.cumsum(f) / SR)) * .5 + bp(g.standard_normal(len(t)), 1800, 9000) * .8; gt = (np.repeat(g.random(int(d * 60) + 2), SR // 60 + 1)[:len(t)] > .28) * 1.0; return nrm(hp(x * lp(gt, 900) * ad(d, .001, 5), 180))
def stab(ch, d=.55, cut=3200, k=5.5):
    """orchestra hit: detuned saws + timpani"""
    y = np.zeros(int(d * SR))
    for f in ch:
        for dt in (-.006, 0, .007): y += saw(f * (1 + dt), d, 26)
    e = ad(d, .006, k); return nrm(lp(y, cut) * e + .9 * len(ch) * dum(ch[0] / 2 if ch[0] > 90 else ch[0], d, None, 5) + .3 * bp(nz(d), 200, 4000) * ad(d, .001, 20) * len(ch))
def boing(f=170, d=.6, dp=.5): t = T(d); fr = f * (1 + 1.1 * t / d) * (1 + dp * np.exp(-3.2 * t / d) * np.sin(TAU * (11 + 9 * t / d) * t)); ph = TAU * np.cumsum(fr) / SR; return nrm((np.sin(ph) + .45 * np.sin(2 * ph) + .25 * np.sin(3.01 * ph)) * ad(d, .003, 4.2))
def ngiung(d=.4, f0=300, f1=900): return swp(f0, f1, d) * hump(d, .7, 1.2)
def jantung(): y = np.zeros(int(.42 * SR)); a = dum(52, .2, 105, 6); b = dum(46, .2, 90, 6); y[:len(a)] += a; j = int(.17 * SR); y[j:j + len(b)] += b * .75; return lp(y, 260)
def ketik(seed): g = np.random.default_rng(seed); return nrm(klik(1700 + 1500 * g.random(), .03, 8) + .5 * np.pad(buk(.02, 100, 700), (0, int(.03 * SR) - int(.02 * SR))))
def langkah(f=2300, seed=1): return nrm(np.pad(klik(f, .035, 9), (0, int(.045 * SR))) + .5 * buk(.08, 80, 500))

def gitar(fr, d, seed=0):
    y = sum(petik(f, d, .9, .9985, seed + i) for i, f in enumerate(fr)); y = np.tanh(6 * nrm(y)); y = lp(hp(y, 90), 4600); return nrm(y * ad(d, .001, 2.2))
def paduan(ch, d, a=.25):
    """soft choir 'aah'"""
    y = np.zeros(int(d * SR)); t = T(d)
    for f in ch:
        for dt in (-.004, .0, .005): fr = f * (1 + dt) * (1 + .004 * np.sin(TAU * 5.2 * t + f)); ph = TAU * np.cumsum(fr) / SR; y += sum(np.sin(i * ph) / i for i in range(1, 14) if f * i < 9000)
    z = 1.0 * bp(y, 640, 960) + .55 * bp(y, 1040, 1350) + .22 * bp(y, 2500, 3200) + .25 * lp(y, 500); e = np.minimum(1, t / a) * np.minimum(1, (d - t) / .45); return nrm(z * e)
def jangkrik(d, seed=1):
    y = np.zeros(int(d * SR)); u = 0.0; g = np.random.default_rng(seed)
    while u < d - .2:
        for j in range(3): b = np.sin(TAU * (4350 + 60 * g.random()) * T(.034)) * hump(.034, .35, .7); k = int((u + j * .046) * SR); y[k:k + len(b)] += b
        u += .36 + .05 * g.random()
    return y

# ------------------------------------------------------------------ the effects, second by second (see story/stage.ts)
def snr(): d = .15; return nrm(bp(nz(d), 900, 7500) * ad(d, .001, 7) + .5 * swp(260, 180, d) * ad(d, .001, 9))
KIBAS = lambda t, d=.26, a=500, b=2800, db=-20, pan=0.0: S(t, wus(d, a, b), db, pan)
def ploop(f=300, d=.12): return nrm(swp(f, f * 2.6, d, .8) * hump(d, .3, .8))
def mik(seed=1): g = np.random.default_rng(seed); return nrm(buk(.16, 80, 700) + .35 * np.pad(klik(1500 + 500 * g.random(), .03), (0, int(.16 * SR) - int(.03 * SR))))
def notif(f=1175): a = bel(f, .34, ((1, 1, 1), (2, .35, 2), (3, .12, 3)), 6); b = bel(f * 1.5, .4, ((1, 1, 1), (2, .3, 2)), 6); j = int(.07 * SR); y = np.zeros(len(b) + j); y[:len(a)] += a; y[j:] += b; return nrm(y)
def scan(f=2010, d=.13): t = T(d); return nrm((np.sin(TAU * f * t) + .35 * np.sin(TAU * f * 2 * t)) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .01))
def getar(d=.42): t = T(d); return nrm((np.sin(TAU * 152 * t) + .6 * np.sign(np.sin(TAU * 76 * t)) * .5 + .25 * bp(nz(d), 300, 1800)) * (np.sin(TAU * 13 * t) > -.35) * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .03))
def terompet(f, d):
    t = T(d); v = 1 + .006 * np.sin(TAU * 5.5 * t) * np.minimum(1, t / .25); ph = TAU * np.cumsum(f * v) / SR; b = np.minimum(1, t / .05); y = sum(np.sin(i * ph) / i ** (1.35 - .45 * b) for i in range(1, 15) if f * i < 14000); return nrm(y * np.minimum(1, t / .018) * np.minimum(1, (d - t) / .06) * (.8 + .2 * np.exp(-6 * t / d)))
def lonceng(f=392, d=2.2): return nrm(bel(f, d, ((.5, .5, .7), (1, 1, 1), (1.19, .5, 1.3), (1.5, .35, 1.5), (2.0, .6, 1.6), (2.74, .35, 2.2), (3.76, .2, 3), (5.4, .12, 4)), 5))
def tepuk(d, seed=1):
    g = np.random.default_rng(seed); y = np.zeros((int(d * SR), 2)); n = int(d * 95)
    for _ in range(n):
        k = nrm(bp(g.standard_normal(int(.035 * SR)), 700 + 900 * g.random(), 4200 + 2000 * g.random()) * ad(.035, .001, 6)); j = int(g.random() * (len(y) - len(k))); a = g.random(); y[j:j + len(k), 0] += k * a; y[j:j + len(k), 1] += k * (1 - a)
    e = hump(d, .3, .7)[:len(y)]; return y / (np.abs(y).max() + 1e-9) * e[:, None]
def teriakan(d=1.1, a=170, b=900, seed=7):
    """what a giant shout does to the room: roaring air + a falling sub, no voice"""
    x = sapu(d, a, b, 1.1, .5, seed) * ad(d, .012, 3.2) + .9 * swp(135, 34, d, .4) * ad(d, .004, 3.6) + .25 * bp(nz(d), 2000, 9000) * ad(d, .002, 9); return nrm(np.tanh(2.4 * x))
def huruf(t0, n, db=-19, d=.045, f=240):
    for i in range(n): S(t0 + i * d, nrm(buk(.13, 80, 1500) + .5 * np.pad(pop(f + 60 * i, 2 * f + 90 * i, .07), (0, int(.13 * SR) - int(.07 * SR)))), db, -.6 + 1.2 * i / max(1, n - 1), .12)
def mesin(d, rpm, seed=3):
    """big engine: rpm = [(share of d, firing frequency)], saw harmonics + growl"""
    t = T(d); f = np.interp(t / d, [a for a, _ in rpm], [b for _, b in rpm]); f *= 1 + .012 * lp(np.random.default_rng(seed).standard_normal(len(t)), 14) * 8; ph = TAU * np.cumsum(f) / SR
    y = sum(np.sin(i * ph + .6 * np.sin(ph * .5)) / i ** .85 for i in (.5, 1, 1.5, 2, 3, 4, 5, 6, 8)); y = np.tanh(1.5 * nrm(y)) + .3 * bp(nz(d), 200, 1600) * (.5 + .5 * np.sin(ph)); return nrm(lp(y, 3200))
def desis(d, seed=1, k=1.0):
    """frying: hiss with crackles"""
    g = np.random.default_rng(seed); n = int(d * SR); x = hp(g.standard_normal(n), 2600) * (.55 + .45 * np.interp(np.arange(n), np.arange(0, n + SR // 40, SR // 40), g.random(len(np.arange(0, n + SR // 40, SR // 40))))) * .32
    for _ in range(int(d * 46 * k)): c = klik(1800 + 5200 * g.random(), .012, 7) * (.25 + .75 * g.random()); j = int(g.random() * (n - len(c))); x[j:j + len(c)] += c
    e = np.minimum(1, np.arange(n) / (.12 * SR)) * np.minimum(1, (n - np.arange(n)) / (.2 * SR)); return nrm(x * e)
def hujan(d, seed=2):
    g = np.random.default_rng(seed); n = int(d * SR); x = bp(g.standard_normal(n), 900, 8500) * .34
    for _ in range(int(d * 70)): c = klik(1200 + 2600 * g.random(), .01, 8) * g.random() * .6; j = int(g.random() * (n - len(c))); x[j:j + len(c)] += c
    e = np.minimum(1, np.arange(n) / (.1 * SR)) * np.minimum(1, (n - np.arange(n)) / (.12 * SR)); return nrm(x * e)
def pecah(d=1.0, seed=3):
    """glass: burst + a shower of high pings"""
    g = np.random.default_rng(seed); n = int(d * SR); y = np.zeros((n, 2)); b = hp(g.standard_normal(int(.2 * SR)), 1800) * ad(.2, .0006, 7); y[:len(b)] += b[:, None] * 1.1
    for _ in range(46):
        q = bel(2300 + 6200 * g.random(), .14 + .2 * g.random(), ((1, 1, 1), (1.47, .6, 1.3), (2.09, .4, 1.8)), 7) * (.2 + .5 * g.random()); j = int(g.random() ** 1.7 * (n - len(q))); a = g.random(); y[j:j + len(q), 0] += q * a; y[j:j + len(q), 1] += q * (1 - a)
    return y / np.abs(y).max()
def tuing(f0, f1, d=.42): t = T(d); u = t / d; f = f0 * (f1 / f0) ** np.minimum(1, u * 1.7) * (1 + .1 * np.exp(-4 * u) * np.sin(TAU * 19 * t)); ph = TAU * np.cumsum(f) / SR; return nrm((np.sin(ph) + .5 * np.sin(2 * ph) + .28 * np.sin(3.02 * ph)) * ad(d, .004, 3.6))
def klakson(f=440, d=.13): t = T(d); y = sum(np.sign(np.sin(TAU * f * r * t)) for r in (1, 1.26)); return nrm(lp(y, 3400) * np.minimum(1, t / .006) * np.minimum(1, (d - t) / .02))
def decit(d=.45, f=1450, seed=6):
    """tyre squeal"""
    t = T(d); g = np.random.default_rng(seed); fr = f * (1 + .05 * np.sin(TAU * 31 * t) + .03 * lp(g.standard_normal(len(t)), 60) * 6) * (1 - .22 * t / d); ph = TAU * np.cumsum(fr) / SR; return nrm((np.sin(ph) + .5 * np.sin(2.01 * ph) + .3 * bp(g.standard_normal(len(t)), 1200, 5000)) * hump(d, .3, .7))
def seret(d=.32): t = T(d); return bp(np.sign(np.sin(TAU * np.cumsum(950 + 1000 * np.sin(TAU * 8 * t) - 1200 * t) / SR)) * .6 + .5 * nz(d), 500, 5200) * hump(d, .5, .7)
def denting(f=2300): return nrm(bel(f, .28, ((1, 1, 1), (2.31, .5, 1.6), (3.9, .3, 2.4)), 7))
def plip(f=900): return nrm(swp(f, f * 1.9, .07, .6) * hump(.07, .3, .8))

# ------------------------------------------------------------------ the music bed: small comic band, follows the story, silent when the joke needs silence
A4 = 440.0
def nt(s):
    m = re.match(r'([A-G])([#b]?)(-?\d)', s); k = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]] + 12 * (int(m[3]) + 1); return A4 * 2 ** ((k - 69) / 12)
def pizz(f, d=.42): return nrm(petik(f, d, .42, .988) * ad(d, .001, 5) + .22 * np.sin(TAU * f * T(d)) * ad(d, .002, 7))
def mrb(f, d=.5): return bel(f, d, ((1, 1, 1), (3.93, .28, 3.2), (9.2, .08, 6)), 6)
def uke(ch, d=.5): y = np.zeros(int((d + .06) * SR)); [y.__setitem__(slice(int(i * .011 * SR), int(i * .011 * SR) + int(d * SR)), y[int(i * .011 * SR):int(i * .011 * SR) + int(d * SR)] + petik(nt(c), d, .5, .991) * .8) for i, c in enumerate(ch)]; return nrm(y * np.concatenate([ad(d, .001, 3.5), np.zeros(len(y) - int(d * SR))]))
def bas(f, d=.32): return nrm(lp(saw(f, d, 14), 620) * ad(d, .004, 3.6) + .5 * np.sin(TAU * f * T(d)) * ad(d, .004, 3))
def kik(): return dum(50, .22, 150, 7)
def sek(d=.06): return bp(nz(d), 5200, 13000) * hump(d, .4, 1.2)
def tep(): d = .11; return nrm(bp(nz(d), 1000, 5200) * ad(d, .001, 7))
def senar(ch, d, a=.18, cut=2300, trem=0.0):
    y = np.zeros(int(d * SR)); t = T(d)
    for f in ch:
        for dt in (-.005, .004): y += saw(f * (1 + dt), d, 18)
    e = np.minimum(1, t / a) * np.minimum(1, (d - t) / .16); return nrm(lp(y, cut) * e * (1 - trem * (.5 + .5 * np.sin(TAU * 11 * t))))
def trombon(f0, f1, d):
    t = T(d); f = f0 * (f1 / f0) ** np.clip((t / d - .55) / .45, 0, 1) * (1 + .012 * np.sin(TAU * 5.6 * t) * np.minimum(1, t / .2)); ph = TAU * np.cumsum(f) / SR; y = sum(np.sin(i * ph) / i ** .9 for i in range(1, 12)); w = .5 + .5 * np.cos(TAU * np.minimum(1, t / d) * 1.0 + np.pi); z = lp(y, 700) * .8 + bp(y, 700, 1500) * w; return nrm(z * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .08))
def riff(a, b, bpm, pola, inst, db, pan=0.0, room=.12):
    """pola: list of (beat, note) repeated every bar of 4 beats from a to b"""
    q = 60 / bpm; bar = 0
    while a + bar * 4 * q < b - .02:
        for bt, no in pola[bar % len(pola)]:
            tt = a + (bar * 4 + bt) * q
            if tt < b - .04: M(tt, inst(no), db, pan, room, .45)
        bar += 1
def drum(a, b, bpm, k, s, h, db=-12, hs=.5):
    q = 60 / bpm; bar = 0
    while a + bar * 4 * q < b - .02:
        for L, fn, g, pn in ((k, kik, 0, 0), (s, tep, -5, .1), (h, sek, -13, .3)):
            for bt in L:
                tt = a + (bar * 4 + bt) * q
                if tt < b - .03: M(tt, fn(), db + g, pn, .08, .3)
        bar += 1
pz = lambda s: pizz(nt(s)); mb = lambda s: mrb(nt(s)); bs = lambda s: bas(nt(s)); uk = lambda s: uke(s.split())
E8 = [i * .5 for i in range(8)]

# 0.95-1.8 / 3.7-8.0 cheeky podcast groove
GB = [[(0, 'C3'), (1.5, 'G2'), (2, 'A2'), (3.5, 'E2')], [(0, 'F2'), (1.5, 'C3'), (2, 'G2'), (3.5, 'B2')]]
GU = [[(.5, 'C4 E4 G4'), (1.5, 'C4 E4 G4'), (2.5, 'A3 C4 E4'), (3.5, 'A3 C4 E4')], [(.5, 'A3 C4 F4'), (1.5, 'A3 C4 F4'), (2.5, 'G3 B3 D4'), (3.5, 'G3 B3 D4')]]
def groove(a, b, bpm=112, db=0.0, dr=True):
    riff(a, b, bpm, GB, bs, -11.5 + db); riff(a, b, bpm, GU, uk, -13.5 + db, .22)
    if dr: drum(a, b, bpm, [0, 2], [1, 3], E8, -14.5 + db)
def kendang(a, b, bpm, db=-13):
    """light street-stall beat: small hand drums"""
    def dung(): d = .2; return nrm(swp(230, 92, d, .5) * ad(d, .002, 6))
    def tak(): d = .07; return nrm(bp(nz(d), 900, 3400) * ad(d, .0008, 8) + .5 * swp(520, 380, d) * ad(d, .001, 8))
    q = 60 / bpm; bar = 0
    while a + bar * 2 * q < b - .04:
        for bt, k in ((0, 't'), (.5, 't'), (.75, 't'), (1, 'd'), (1.5, 't'), (1.75, 'd')):
            tt = a + (bar * 2 + bt) * q
            if tt < b - .04: M(tt, dung() if k == 'd' else tak(), db + (1 if k == 'd' else -5), .1 if k == 'd' else -.15, .1, .3)
        bar += 1
def biola(L, db=-19.5, dasar=None):
    """weepy violin: (start, length, from, to)"""
    for a, d, x, y in L:
        t_ = T(d); f_ = nt(x) * (nt(y) / nt(x)) ** np.clip((t_ / d - .7) / .3, 0, 1) * (1 + .012 * np.sin(TAU * 6 * t_) * np.minimum(1, t_ / .12)); M(a, lp(sum(np.sin(i * TAU * np.cumsum(f_) / SR) / i for i in range(1, 12)), 4200) * np.minimum(1, t_ / .05) * np.minimum(1, (d - t_) / .05) * .5, db, 0, .35, 1.0)
    if dasar: a, d, ch = dasar; M(a, senar([nt(n) for n in ch], d, .25, 1300), db + 5, 0, .3, 1.0)
# night drive
def malam(a, b, db=0.0, bn=('A2', 'A2', 'F2', 'G2')):
    for i in range(int((b - a) / .1304)): tt = a + i * .1304; b_ = bn[int(i / 4) % 4]; M(tt, lp(saw(nt(b_) * (2 if i % 4 == 2 else 1), .12, 16), 1100) * ad(.12, .003, 3), -12.5 + db)
    drum(a, b, 115, [0, 1, 2, 3], [1, 3], [.5, 1.5, 2.5, 3.5], -11.5 + db)
# ------------------------------------------------------------------ this story: crowd, football, rain, motorbike
def lembut(n, hz, seed):
    """slow random curve 0..1"""
    g = np.random.default_rng(seed); k = int(n / SR * hz) + 4; p = g.random(k); x = np.linspace(0, k - 1.001, n); i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f); return p[i] * (1 - f) + p[i + 1] * f
def kerumun(d, seed=1, terang=1.0):
    """a full stand murmuring: noise shaped by many slow, separate formant bands (no voices, no laughter) -> stereo"""
    n = int(d * SR); g = np.random.default_rng(seed); y = np.zeros((n, 2))
    for c in range(2):
        for i, (lo, hi, a) in enumerate(((180, 420, 1.0), (380, 760, 1.0), (640, 1100, .75), (1000, 1700, .42), (1600, 2900, .22 * terang), (2800, 5200, .08 * terang))):
            y[:, c] += nrm(bp(g.standard_normal(n), lo, hi)) * a * (.45 + .55 * lembut(n, 5.5, seed * 31 + i * 7 + c))
    return y / np.abs(y).max()
def sorai(d, p=.25, seed=5):
    """the stand jumps up: a bright roar that swells and falls"""
    n = int(d * SR); y = kerumun(d, seed, 2.4); g = np.random.default_rng(seed + 1)
    for c in range(2): y[:, c] += .55 * nrm(bp(g.standard_normal(n), 700, 2100)) * (.5 + .5 * lembut(n, 9, seed + 40 + c)) + .16 * nrm(bp(g.standard_normal(n), 2400, 6500))
    return y / np.abs(y).max() * hump(d, p, .8)[:, None]
def keluh(d=1.7, f0=196, f1=150, seed=3):
    """forty thousand people sag together: a soft falling 'oooh' made of detuned saws through o-formants"""
    n = int(d * SR); t = np.arange(n) / SR; g = np.random.default_rng(seed); y = np.zeros((n, 2)); u = np.linspace(0, 1, n)
    for i in range(34):
        r = 2 ** (g.uniform(-7, 7) / 12) * (2 if i % 3 == 0 else 1); st = g.uniform(0, .16); f = f0 * r * (f1 / f0) ** np.clip((u - .15) / .85, 0, 1) * (1 + .012 * np.sin(TAU * (4 + 2 * g.random()) * t + 6 * g.random())); ph = TAU * np.cumsum(f) / SR; s = sum(np.sin(k * ph) / k for k in range(1, 9)); a = g.random(); s = s * np.clip((t - st) / .12, 0, 1); y[:, 0] += s * a; y[:, 1] += s * (1 - a)
    y = np.stack([1.0 * bp(y[:, c], 330, 560) + .55 * bp(y[:, c], 700, 980) + .3 * lp(y[:, c], 300) for c in range(2)], 1); return y / np.abs(y).max() * (np.minimum(1, t / .1) * np.minimum(1, (d - t) / (.55 * d)))[:, None]
def peluit(d=.6, f=2850, seed=2):
    """referee's pea whistle"""
    t = T(d); g = np.random.default_rng(seed); tr = .62 + .38 * np.sign(np.sin(TAU * 47 * t)) * (1 - np.exp(-t * 30)); tr = lp(tr, 420); f_ = f * (1 + .012 * np.sin(TAU * 47 * t)); y = np.sin(TAU * np.cumsum(f_) / SR) + .55 * np.sin(TAU * np.cumsum(f_ * 1.071) / SR) + .22 * bp(g.standard_normal(len(t)), 2200, 5200); return nrm(y * tr * np.minimum(1, t / .012) * np.minimum(1, (d - t) / .05))
def tendang(k=1.0): return nrm(dum(92, .2, 230, 8) + .55 * np.pad(klik(1500, .035, 7), (0, int(.2 * SR) - int(.035 * SR))) + .4 * bp(nz(.2), 160, 900) * ad(.2, .001, 12))
def jaring(d=.5, seed=8): return nrm(sapu(d, 3200, 5200, .8, seed=seed) * hump(d, .16, 1.0) + .5 * sapu(d, 900, 500, .8, seed=seed + 1) * ad(d, .01, 6))
def rumput(seed=1): g = np.random.default_rng(seed); return nrm(.8 * buk(.09, 90, 420) + .6 * np.pad(lp(g.standard_normal(int(.05 * SR)), 3800) * ad(.05, .002, 5), (0, int(.09 * SR) - int(.05 * SR))))
def bedug(d=1.3): t = T(d); return nrm(swp(92, 58, d, .3) * ad(d, .002, 5) + .5 * swp(190, 120, d, .3) * ad(d, .001, 12) + .35 * lp(nz(d), 700) * ad(d, .001, 26))
def hembus(d, naik): return nrm(sapu(d, 700 if naik else 1500, 1700 if naik else 520, .7) * hump(d, .55 if naik else .3, 1.3))
def api(d=.7, seed=4): g = np.random.default_rng(seed); n = int(d * SR); return nrm((lp(g.standard_normal(n), 520) * 1.0 + .35 * bp(g.standard_normal(n), 700, 3600)) * (.5 + .5 * lembut(n, 26, seed)) * hump(d, .22, .8))
def angin(d, seed=6, f=520):
    n = int(d * SR); g = np.random.default_rng(seed); x = g.standard_normal(n); y = np.zeros(n); F = 2048; H = 512; win = np.hanning(F); fr = np.fft.rfftfreq(F, 1 / SR); lf = np.log2(np.maximum(fr, 20)); c = lembut(n + F, 1.1, seed)
    for i in range(0, n - F, H): f_ = np.log2(f * (.75 + .75 * c[i])); y[i:i + F] += np.fft.irfft(np.fft.rfft(x[i:i + F] * win) * (np.exp(-.5 * ((lf - f_) / .13) ** 2) + .16 * np.exp(-.5 * ((lf - f_ + .8) / .7) ** 2)), F) * win * (.35 + .65 * c[i])
    return nrm(y) * np.minimum(1, np.arange(n) / (.35 * SR)) * np.minimum(1, (n - np.arange(n)) / (.4 * SR))
def kicau(seed=1):
    g = np.random.default_rng(seed); y = np.zeros(int(.5 * SR)); u = 0.0
    for _ in range(g.integers(2, 5)): d = .05 + .05 * g.random(); f = 3400 + 1500 * g.random(); b = swp(f, f * (1.25 if g.random() > .5 else .8), d) * hump(d, .4, 1); k = int(u * SR); y[k:k + len(b)] += b; u += d + .03
    return y
def bebek(d, rpm, seed=3, asp=.35):
    """a 135 cc underbone: single cylinder, firing pulses through a pipe; rpm = [(share, revs)]"""
    t = T(d); g = np.random.default_rng(seed); r = np.interp(t / d, [a for a, _ in rpm], [b for _, b in rpm]) * (1 + .02 * (lembut(len(t), 16, seed) - .5)); ph = np.cumsum(r / 120) / SR; e = np.exp(-(ph % 1) * 5.5) * (.85 + .3 * lembut(len(t), 40, seed + 1)); y = e * (np.sin(TAU * 3.0 * ph * 1.0) + .8 * np.sin(TAU * np.cumsum(118 + r * .012) / SR) + .5 * np.sin(TAU * np.cumsum(240 + r * .02) / SR)) + asp * e * bp(g.standard_normal(len(t)), 300, 2600)
    return nrm(lp(hp(np.tanh(1.6 * nrm(y)), 60), 3600))
def plakMassal(d=1.9, n=170, seed=9):
    """everybody slaps his forehead on the same beat"""
    g = np.random.default_rng(seed); y = np.zeros((int(d * SR), 2))
    for i in range(n):
        q = nrm(bp(g.standard_normal(int(.07 * SR)), 500 + 700 * g.random(), 2600 + 2600 * g.random()) * ad(.07, .0007, 7)); j = int(abs(g.normal(0, .017)) * SR); a = g.random(); y[j:j + len(q), 0] += q * a; y[j:j + len(q), 1] += q * (1 - a)
    y /= np.abs(y).max(); b = nrm(buk(.3, 90, 1600)); y[:len(b)] += b[:, None] * .9; return y / np.abs(y).max()
def velcro(d=.5, seed=12): g = np.random.default_rng(seed); n = int(d * SR); m = np.repeat((g.random(int(d * 150) + 2) > .35) * g.uniform(.4, 1, int(d * 150) + 2), SR // 150 + 1)[:n]; return nrm(bp(g.standard_normal(n), 1200, 7000) * lp(m, 900) * hump(d, .6, .7))
def siul(L, db=-20.0):
    """a lonely whistled tune: (start, length, note)"""
    for a, d, no in L: t = T(d); f = nt(no) * (1 + .009 * np.sin(TAU * 5.4 * t) * np.minimum(1, t / .2)) * (1 - .05 * np.exp(-t * 30)); y = np.sin(TAU * np.cumsum(f) / SR) + .05 * bp(nz(d), nt(no) * .9, nt(no) * 1.1); M(a, nrm(y) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .08), db, .1, .45, 1.6)
def spidol(d, f=1500, seed=3): t = T(d); g = np.random.default_rng(seed); fr = f * (1 + .25 * lembut(len(t), 9, seed)); return nrm((np.sign(np.sin(TAU * np.cumsum(fr) / SR)) * .25 + bp(g.standard_normal(len(t)), 1500, 5200)) * (.4 + .6 * lembut(len(t), 24, seed + 2)) * hump(d, .4, .6))
def panggil(t, db=-22, pan=0.0, n=3, f=760, j=.16, room=.25):
    """the sound rings of somebody calling: soft bent tones, clearly not a voice"""
    for i in range(n): d = .24; u = T(d) / d; fr = f * (1 + .28 * np.sin(np.pi * u)) * (1 + .07 * i); S(t + i * j, nrm((np.sin(TAU * np.cumsum(fr) / SR) + .3 * np.sin(2 * TAU * np.cumsum(fr) / SR)) * hump(d, .35, 1.1)), db - 1.5 * i, pan, room, .8)
def lari(a, b, dt=.105, db=-20, pan=0.0, k=rumput, dp=0.0):
    i = 0; t = a
    while t < b: S(t, k(i % 7), db - (1.5 if i % 2 else 0), pan + dp * (t - a)); t += dt; i += 1

