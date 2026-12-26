"""more one-shot sounds from the Tendean reel"""
import numpy as np
from helpers import *   # noqa
from extra import *     # noqa
from alat import *      # noqa
import helpers as H
rng = H.rng
def tweet(): n = int(0.11 * SR); t = np.arange(n) / SR; return osc(3200 + 1600 * np.sin(np.pi * t / t[-1]), n) * env(n, 0.005, 9, 1, 0.02) * 0.35
def tamb(): n = int(0.09 * SR); t = np.arange(n) / SR; return hp(rng.standard_normal(n), 0.5) * np.exp(-t * 35) * 0.35 + ring([(5800, 0.08, 40), (7200, 0.06, 45)], 0.09)[:n]
def ring(parts, d):
    n = int(d * SR); t = np.arange(n) / SR; return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in parts)
def sweep_up(d=0.45): n = int(d * SR); return osc(np.geomspace(300, 1800, n), n) * env(n, 0.02, 9, 1, 0.05) * 0.4 + hp(lp(rng.standard_normal(n), 0.2), 0.05) * np.linspace(0, 1, n) * 0.4


def static(d=0.65):   # radio "kresek"
    n = int(d * SR); x = hp(rng.standard_normal(n), 0.15); g = np.repeat(rng.random(n // 220 + 1) * (rng.random(n // 220 + 1) > 0.3), 220)[:n]
    crk = np.zeros(n)
    for i in rng.integers(0, n - 40, int(d * 140)): crk[i:i + 30] += rng.standard_normal(30) * 0.8
    return (x * g * 0.9 + crk) * env(n, 0.004, 9, 1, 0.08)
def stamp(): return mx(thunk() * 1.2, pad0(hp(noise(0.06, 0.0005, 0.02), 0.3) * 0.5, 0.0))
def thunk(): n = int(0.3 * SR); t = np.arange(n) / SR; return osc(np.linspace(130, 60, n), n) * np.exp(-t * 18) * 1.3 + lp(rng.standard_normal(n), 0.12) * np.exp(-t * 40)
def slam(big=1.0):   # BRAK: thump + crack + metal ring + rattle
    n = int(0.9 * SR); t = np.arange(n) / SR
    out = osc(np.linspace(110, 45, n), n) * np.exp(-t * 12) * 1.6 + lp(rng.standard_normal(n), 0.2) * np.exp(-t * 30) * 1.4
    out += ring([(523, 0.35, 7), (1307, 0.25, 10), (2079, 0.18, 14), (3311, 0.1, 18)], 0.9)
    for k in range(int(6 * big)): add(out, hp(noise(0.03, 0.0005, 0.01), 0.3) * 0.5, 0.08 + k * 0.045 + 0.02 * rng.random(), 1 - k * 0.12)
    return out * big
def rattle(d):   # the gift box shaking
    out = np.zeros(int((d + 0.2) * SR)); k = 0
    while k * 0.06 < d: add(out, mx(thunk() * 0.35, ring([(1900 + 300 * rng.random(), 0.15, 40)], 0.1)), k * 0.06, 0.5 + 0.4 * rng.random()); k += 1
    return out
def powerup(d=0.55):   # inner power: rising charge
    n = int(d * SR); t = np.arange(n) / SR; f = np.geomspace(180, 1400, n)
    x = lp(osc(f, n, 'saw') * 0.25 + osc(f * 1.5, n) * 0.2, 0.25) * np.minimum(1, t / 0.05) * (0.4 + 0.6 * t / d)
    return x + hp(lp(rng.standard_normal(n), 0.25), 0.05) * (t / d) ** 2 * 0.8
def plink(): n = int(0.12 * SR); t = np.arange(n) / SR; return osc(np.linspace(1100, 1900, n), n) * np.exp(-t * 30) * 0.6   # a sweat drop
def plak(): n = int(0.07 * SR); t = np.arange(n) / SR; return (hp(rng.standard_normal(n), 0.2) * 0.9 + osc(np.linspace(900, 500, n), n) * 0.3) * np.exp(-t * 80)   # flip-flop slap
def organ(n, dur, g=1.0):   # dangdut keyboard stab (square + octave, darkened)
    k = int(dur * SR); x = lp(osc(mid(n), k, 'sq') * 0.6 + osc(mid(n + 12), k, 'tri') * 0.4, 0.12); return x * env(k, 0.004, 0.09, 0.35, 0.03) * g
def newsjingle():   # "breaking news" brass: three notes + a timpani hit
    out = np.zeros(int(1.4 * SR))
    for j, (nn, d) in enumerate(((62, 0.14), (62, 0.14), (69, 0.6))): add(out, lp(tone(mid(nn), d, 'saw', 0.01, 9, 1, 0.05, vib=0.004), 0.12), j * 0.16, 1.2)
    add(out, thunk(), 0.32, 0.8); return out
def kaching(): return mx(hp(noise(0.03, 0.0005, 0.012), 0.3) * 0.7, pad0(ring([(2637, 0.5, 4), (3951, 0.3, 5), (5274, 0.15, 8)], 0.9), 0.09))
def clink(): return ring([(3200, 0.4, 25), (4150, 0.3, 30)], 0.2)
def clang(): return ring([(784, 0.3, 3), (1568, 0.25, 4), (2350, 0.15, 6), (3951, 0.08, 9)], 1.4)
def chalk(d=0.35):   # chalk writing: squeaky scratchy strokes
    n = int(d * SR); t = np.arange(n) / SR; am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 11 * t + 1))
    x = hp(lp(rng.standard_normal(n), 0.55), 0.25) * am * 0.6 + osc(2400 + 300 * np.sin(2 * np.pi * 7 * t), n) * am * 0.08
    return x * env(n, 0.01, 9, 1, 0.04)
def breeze(d=1.6):   # cartoon wind: rushing air + a soft whistle
    n = int(d * SR); t = np.arange(n) / SR; x = rng.standard_normal(n)
    body = hp(lp(x, 0.08), 0.01) * (0.5 + 0.5 * np.sin(np.pi * t / d)) * 2.0
    return (body + osc(900 + 300 * np.sin(2 * np.pi * 0.7 * t), n) * 0.1) * env(n, 0.25, 9, 1, 0.4)
