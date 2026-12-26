"""one-shot sounds copied from the earlier reels (numpy only, no samples)"""
import wave
import numpy as np
from helpers import *   # noqa
from extra import *     # noqa
import helpers as H
rng = H.rng
T_ = lambda n: np.arange(n) / SR
def pizz(n0, d=0.34): return mx(guitar(n0 + 12, d, 0.75), tiptoe(n0 + 12, 0.2) * 0.5)
def marimba(n0, d=0.5): t = T_(int(d * SR)); f = mid(n0); return np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 26) + 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 60)
def snap(): n = int(0.07 * SR); t = T_(n); return bandp(rng.standard_normal(n), 2100, 2.4) * np.exp(-t * 62) * 2.2
def clap(): n = int(0.13 * SR); t = T_(n); x = bandp(rng.standard_normal(n), 1250, 1.1); return x * (np.exp(-t * 90) + 0.7 * np.exp(-np.maximum(0, t - 0.012) * 90) * (t > 0.012) + 0.9 * np.exp(-np.maximum(0, t - 0.025) * 34) * (t > 0.025)) * 1.1
def cluster(ns, d, g=1.0): return sum(tone(mid(n), d, 'saw', 0.01, 9, 1, 0.12, vib=0.012, det=0.006) for n in ns) * (0.75 + 0.25 * np.sin(2 * np.pi * 13 * T_(int(d * SR)))) * g / len(ns)
def trem(n0, d, r=11): n = int(d * SR); t = T_(n); return lp(osc(mid(n0), n, 'saw') + 0.7 * osc(mid(n0) * 1.004, n, 'saw'), 0.09) * (0.55 + 0.45 * np.sin(2 * np.pi * r * t)) * env(n, 0.06, 9, 1, 0.08) * 0.7
def trombone(n0, d, to=None, wob=0.0):
    n = int(d * SR); t = T_(n); k = np.clip((t - d * 0.35) / (d * 0.65), 0, 1); f = mid(n0) * 2 ** (((to - n0) * k if to is not None else 0 * k) / 12) * (1 + wob * np.sin(2 * np.pi * 5.6 * t) * np.clip(t / 0.25, 0, 1)); x = osc(f, n, 'saw'); a = lp(x, 0.07); b = lp(x, 0.3); w = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.8; return (a * (1 - w) + b * w) * env(n, 0.03, 9, 1, 0.09)
def horn(d): n = int(d * SR); t = T_(n); f = 233 * (1 + 0.008 * np.sin(2 * np.pi * 6 * t) + 0.03 * np.exp(-t * 14)); x = sum(np.sin(2 * np.pi * np.cumsum(f * h) / SR) / h ** 0.75 for h in range(1, 12)); return x * env(n, 0.03, 9, 1, 0.1) * 0.24
def murmur(d): return lp(crowd(d), 0.12) * 0.9
def flute(n0, d): n = int(d * SR); t = T_(n); f = mid(n0) * (1 + 0.005 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 0.18, 0, 1)); return (osc(f, n) + 0.16 * osc(f * 2, n) + 0.05 * bandp(rng.standard_normal(n), mid(n0) * 2, 2.0)) * env(n, 0.05, 9, 1, 0.09) * 0.8
def koto(n0, d=0.7): n = int(d * SR); t = T_(n); f = mid(n0) * (1 + 0.012 * np.exp(-t * 40)); return sum(np.sin(2 * np.pi * np.cumsum(np.full(n, 1.0) * f * h) / SR) / h ** 1.05 * np.exp(-t * (4 + 2.4 * h)) for h in range(1, 9)) * 0.7
def surdo(hi=False): n = int(0.4 * SR); t = T_(n); return osc(np.geomspace(150 if hi else 108, 74 if hi else 54, n), n) * np.exp(-t * (12 if hi else 7)) * 1.2
def cuica(n0, n1, d=0.13): n = int(d * SR); return lp(osc(np.geomspace(mid(n0), mid(n1), n), n, 'saw'), 0.3) * env(n, 0.01, 9, 1, 0.03) * 0.5
def agogo(hi): n = int(0.16 * SR); t = T_(n); f = 1180 if hi else 830; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.51 * t) + 0.25 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 26) * 0.6
def taiko(): n = int(0.7 * SR); t = T_(n); return osc(np.geomspace(96, 50, n), n) * np.exp(-t * 6) * 1.3 + lp(rng.standard_normal(n), 0.12) * np.exp(-t * 46) * 1.4
def kain(d=0.34): n = int(d * SR); t = T_(n); return hp(lp(rng.standard_normal(n), 0.5), 0.1) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6 * (0.65 + 0.35 * np.sin(2 * np.pi * 23 * t + 3 * np.sin(2 * np.pi * 5 * t))) * 1.5
def kibas(d, r=2.9): n = int(d * SR); t = T_(n); return hp(lp(rng.standard_normal(n), 0.4), 0.06) * (0.25 + 0.75 * np.abs(np.sin(np.pi * r * t)) ** 2) * env(n, 0.05, 9, 1, 0.1) * 1.1   # a flag in the air
def poof(): n = int(0.5 * SR); t = T_(n); return mx(lp(rng.standard_normal(n), 0.12) * np.minimum(1, t / 0.008) * np.exp(-t * 11) * 2.6, pad0(hp(rng.standard_normal(n), 0.4) * np.exp(-t * 16) * 0.35, 0.02), thud()[:int(0.2 * SR)] * 0.5)
def slap(): n = int(0.12 * SR); t = T_(n); return bandp(rng.standard_normal(n), 1500, 0.9) * np.exp(-t * 60) * 2.6 + osc(np.geomspace(260, 120, n), n) * np.exp(-t * 40) * 0.8
def flutter(d=0.35): n = int(d * SR); t = T_(n); return hp(lp(rng.standard_normal(n), 0.4), 0.1) * np.abs(np.sin(2 * np.pi * 14 * t)) ** 2 * env(n, 0.02, 9, 1, 0.1) * 1.2
def applause(d, r=16): return mx(*(pad0(clap() * (0.35 + 0.65 * rng.random()), rng.random() * d) for _ in range(int(d * r))))
def tit(): n = int(0.11 * SR); t = T_(n); f = 2050 * (1 + 0.06 * np.exp(-t * 60)); return lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * 0.3, 0.7) * env(n, 0.003, 9, 1, 0.02)   # the car's lock chirp
def kunci(d=0.4): return mx(*(pad0(np.sin(2 * np.pi * f * T_(int(0.12 * SR))) * np.exp(-T_(int(0.12 * SR)) * 40) * 0.5, at) for at, f in zip(np.sort(rng.random(11)) * d, 3200 + 3600 * rng.random(11))))
def starter(d=0.62): n = int(d * SR); t = T_(n); return lp(osc(np.full(n, 62.0), n, 'saw') * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 5.2 * t))) + 0.5 * bandp(rng.standard_normal(n), 900, 1.2) * np.abs(np.sin(2 * np.pi * 5.2 * t)), 0.2) * env(n, 0.02, 9, 1, 0.03)
def mesin(d): n = int(d * SR); t = T_(n); f = 46 + 62 * np.exp(-np.maximum(0, t - 0.1) * 3.4) * np.clip(t / 0.1, 0, 1) + 2.5 * np.sin(2 * np.pi * 7 * t); return lp(osc(f, n, 'saw') + 0.7 * osc(f * 2.01, n, 'saw') + 0.3 * rng.standard_normal(n), 0.07) * (0.8 + 0.2 * np.sin(2 * np.pi * 23 * t)) * env(n, 0.02, 9, 1, 0.12) * 1.3
def kukur():   # ku-ku-ru-yuuuk
    out = np.zeros(int(1.0 * SR))
    for at, d, f0, f1, g in ((0.0, 0.1, 560, 760, 0.8), (0.13, 0.1, 640, 820, 0.85), (0.26, 0.12, 760, 980, 0.95), (0.41, 0.5, 1120, 620, 1.0)):
        n = int(d * SR); t = T_(n); f = np.geomspace(f0, f1, n) * (1 + 0.02 * np.sin(2 * np.pi * 31 * t)); x = osc(f, n, 'saw') + 0.25 * rng.standard_normal(n); x = bandp(x, 1250, 0.9) + 0.8 * bandp(x, 2700, 1.4); add(out, x * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.5, at, g)
    return out * 1.3
def ngorok(d=0.7): n = int(d * SR); t = T_(n); return bandp(rng.standard_normal(n), 420, 0.9) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 27 * t))) * np.sin(np.pi * t / d) ** 1.4 * 1.3
def tendang(): n = int(0.16 * SR); t = T_(n); return osc(np.geomspace(190, 60, n), n) * np.exp(-t * 26) * 1.5 + bandp(rng.standard_normal(n), 1700, 1.0) * np.exp(-t * 70) * 1.2
def jaring(d=0.4): n = int(d * SR); t = T_(n); return hp(rng.standard_normal(n), 0.32) * np.exp(-t * 12) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 21 * t))) * 0.9
def pintu(): return mx(*(pad0(thud()[:int(0.14 * SR)] * (0.8 - 0.12 * i), 0.085 * i) for i in range(4)), *(pad0(tick() * 0.6, 0.085 * i + 0.02) for i in range(4)))
def write(path, x, peak):
    x = x / max(1e-9, np.max(np.abs(x))) * peak; st_ = np.stack([x, x], 1); pcm = (np.clip(st_, -1, 1) * 32767).astype('<i2')
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
