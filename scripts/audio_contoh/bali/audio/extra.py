"""extra instruments and effects (from the sentaur reel): horse, crowd, bells, brass, choir, timpani, wind..."""
import numpy as np
from helpers import *   # noqa: F401,F403
import helpers as H
rng = H.rng
def bandp(x, f, q):   # zero-phase resonant band pass in the spectrum (formants, wind)
    n = len(x); m = 1 << int(np.ceil(np.log2(n + SR // 8))); w = np.fft.rfftfreq(m, 1 / SR); g = 1 / (1 + ((w - f) / (f / q)) ** 2)
    return np.fft.irfft(np.fft.rfft(x, m) * g, m)[:n]
def whinny(d=1.0, g=1.0):   # a horse: a rising then long falling cry, fast deep tremolo, breath, two formants
    n = int(d * SR); t = np.arange(n) / SR; u = t / d
    f = np.interp(u, [0, 0.12, 0.3, 0.65, 1], [620, 1180, 1050, 760, 430]) * (1 + 0.085 * np.sin(2 * np.pi * (11.5 + 2 * u) * t))
    x = osc(f, n, 'saw') * 0.6 + osc(f * 2.01, n, 'saw') * 0.25 + rng.standard_normal(n) * 0.22
    x = bandp(x, 1100, 2.2) + 0.9 * bandp(x, 2300, 3) + 0.35 * bandp(x, 3600, 4)
    return x * (0.55 + 0.45 * np.sin(2 * np.pi * (11.5 + 2 * u) * t + 0.6)) * np.interp(u, [0, 0.05, 0.6, 1], [0, 1, 0.75, 0]) * 2.6 * g
def snort(d=0.42):   # lips flapping: noise chopped at ~26 Hz
    n = int(d * SR); t = np.arange(n) / SR; x = lp(rng.standard_normal(n), 0.16)
    return x * (0.25 + 0.75 * (np.sin(2 * np.pi * 26 * t) > -0.2)) * np.sin(np.pi * np.minimum(1, t / d)) ** 0.6 * 1.6
def hoof(k=1.0, soft=False):   # one hoof beat: a wooden clop on packed dirt
    n = int(0.12 * SR); t = np.arange(n) / SR; f = (430 if soft else 620) * k
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 60) + 0.5 * np.sin(2 * np.pi * f * 1.62 * t) * np.exp(-t * 80)) * 0.8 + lp(rng.standard_normal(n), 0.06) * np.exp(-t * 45) * 1.6
def gallop(d, rate=2.3, g=1.0):   # da-da-DUM ... at the stride rate of the animation
    out = np.zeros(int((d + 0.2) * SR)); t = 0.0
    while t < d:
        for ph, k, v in ((0.0, 0.92, 0.7), (0.16, 1.06, 0.8), (0.32, 0.84, 1.0)): add(out, hoof(k * (0.96 + 0.08 * rng.random())), t + ph / rate, v * g)
        t += 1 / rate
    return out
def crowd(d, g=1.0):   # a grandstand cheering: breathing vowel noise (no laughter)
    n = int(d * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = bandp(x, 620, 2.0) * 1.2 + bandp(x, 1150, 2.6) + 0.5 * bandp(x, 2500, 3)
    sw = 0.72 + 0.18 * np.sin(2 * np.pi * 0.9 * t) + 0.1 * np.sin(2 * np.pi * 2.3 * t + 1); return y * sw * env(n, 0.12, 9, 1, 0.25) * 3.2 * g
def tubular(n0, d=1.6):   # wedding bells
    f = mid(n0); k = int(d * SR); t = np.arange(k) / SR
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * z) for r, a, z in ((0.5, 0.35, 1.6), (1, 1, 1.9), (1.19, 0.35, 2.6), (1.5, 0.3, 3.0), (2.0, 0.6, 2.8), (2.74, 0.25, 4.5), (4.1, 0.1, 8))) * np.minimum(1, t / 0.002) * env(k, 0.001, 9, 1, 0.08) * 0.5
def brass(n0, d, g=1.0):   # one brass voice: the filter opens with the attack
    k = int(d * SR); t = np.arange(k) / SR; f = mid(n0) * (0.985 + 0.015 * np.minimum(1, t / 0.05)) * (1 + 0.004 * np.sin(2 * np.pi * 5.3 * t) * np.minimum(1, t / 0.5))
    x = osc(f, k, 'saw') + 0.6 * osc(f * 1.003, k, 'saw'); a = np.minimum(1, t / 0.06) * np.exp(-t * 0.5)
    return (lp(x, 0.05) * (1 - 0.6 * a) + lp(x, 0.22) * 0.75 * a) * env(k, 0.03, 9, 1, 0.22) * g
def choir(n0, d, g=1.0):   # "aah": detuned saws through vowel formants
    k = int(d * SR); t = np.arange(k) / SR; x = sum(osc(mid(n0) * (1 + dt) * (1 + 0.006 * np.sin(2 * np.pi * (4.7 + j * 0.4) * t + j)), k, 'saw') for j, dt in enumerate((-0.006, 0.0, 0.007)))
    return (bandp(x, 760, 5) + 0.8 * bandp(x, 1180, 7) + 0.35 * bandp(x, 2700, 9)) * env(k, 0.16, 9, 1, 0.5) * 0.9 * g
def timp(n0=38): n = int(1.3 * SR); t = np.arange(n) / SR; f = mid(n0) * (1 + 0.12 * np.exp(-t * 30)); return (osc(f, n) + 0.5 * osc(f * 1.5, n) * np.exp(-t * 6) + 0.3 * osc(f * 1.98, n) * np.exp(-t * 9)) * np.exp(-t * 3.6) * 1.2 + lp(rng.standard_normal(n), 0.12) * np.exp(-t * 60) * 0.6
def cymbal(d=1.6, g=1.0): n = int(d * SR); t = np.arange(n) / SR; return hp(rng.standard_normal(n), 0.5) * np.exp(-t * 3.2) * np.minimum(1, t / 0.004) * g
def slurp(d=0.9):   # noodles: a rising wet suck with bubbles, a lip smack at the end
    n = int(d * SR); t = np.arange(n) / SR; u = t / d; x = rng.standard_normal(n); out = np.zeros(n); nb = 12
    for j in range(nb): a, b = int(j * n / nb), int((j + 1) * n / nb + SR * 0.01); b = min(n, b); out[a:b] += bandp(x[a:b], 700 + 1500 * (j / nb) ** 1.3, 3.5) * np.hanning(b - a) ** 0.35
    y = out * (0.45 + 0.55 * np.abs(np.sin(2 * np.pi * (13 + 9 * u) * t))) * np.interp(u, [0, 0.08, 0.8, 1], [0, 1, 0.9, 0.2]) * 2.4
    y += osc(260 + 620 * u + 60 * np.sin(2 * np.pi * 17 * t), n) * 0.16 * np.interp(u, [0, 0.1, 0.9, 1], [0, 1, 1, 0]); return mx(y, pad0(pop() * 0.9, d - 0.03))
def crickets(d):
    n = int(d * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 58 * t) > 0) * ((t % 0.62) < 0.27); y = np.sin(2 * np.pi * 3750 * t) * (np.sin(2 * np.pi * 47 * t) > 0) * (((t + 0.3) % 0.83) < 0.3)
    return (x * 0.5 + y * 0.35) * env(n, 0.1, 9, 1, 0.2) * 0.4
def sizzle(d): n = int(d * SR); t = np.arange(n) / SR; return hp(rng.standard_normal(n), 0.45) * (0.6 + 0.4 * lp(rng.standard_normal(n), 0.02) * 6).clip(0.1, 1.4) * env(n, 0.08, 9, 1, 0.25) * 0.4
def buzzer(): n = int(0.5 * SR); return lp(osc(155, n, 'sq') + osc(207, n, 'sq') * 0.8, 0.2) * env(n, 0.004, 9, 1, 0.05) * 0.7
def wind(d, g=1.0):   # icy wind: two wandering whistles in noise
    n = int(d * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); out = np.zeros(n); hop = int(0.12 * SR); w = np.hanning(2 * hop)
    for j, a in enumerate(range(0, n, hop)):
        b = min(n, a + 2 * hop); s = x[a:b] * w[:b - a]; c = a / SR; out[a:b] += bandp(s, 520 + 260 * np.sin(c * 1.9) + 120 * np.sin(c * 5.1), 5) * 1.7 + bandp(s, 1250 + 420 * np.sin(c * 1.3 + 2), 9) * 0.9
    return (out + lp(x, 0.03) * 0.5) * env(n, 0.25, 9, 1, 0.3) * 1.6 * g
def chatter(d, rate=15):   # teeth: dry little clicks in bursts
    out = np.zeros(int((d + 0.1) * SR)); t = 0.0
    while t < d:
        if (t % 0.55) < 0.4: k = int(0.018 * SR); s = np.arange(k) / SR; add(out, (np.sin(2 * np.pi * 2500 * s) + 0.6 * np.sin(2 * np.pi * 3900 * s)) * np.exp(-s * 300), t, 0.6 + 0.4 * rng.random())
        t += 1 / rate * (0.9 + 0.2 * rng.random())
    return out
def icecrack(d=0.6):   # frost creeping over the lens: glassy ticks getting denser
    out = np.zeros(int((d + 0.6) * SR))
    for j in range(26): u = (j / 26) ** 0.7; k = int(0.05 * SR); s = np.arange(k) / SR; f = 2600 + 3800 * rng.random(); add(out, np.sin(2 * np.pi * f * s) * np.exp(-s * 120), u * d + 0.01 * rng.random(), 0.25 + 0.35 * rng.random())
    return mx(out, shimmer(d) * 0.35)
def acbeep(): return tone(2750, 0.16, 'sin', 0.003, 9, 1, 0.02) * 0.6
def drumroll(d):
    out = np.zeros(int((d + 0.3) * SR)); t = 0.0
    while t < d: add(out, snare(), t, 0.25 + 0.5 * t / d); t += 0.052
    return out
def trotblock(k): n = int(0.09 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * k * t) + 0.4 * np.sin(2 * np.pi * k * 2.41 * t)) * np.exp(-t * 48)
def whistler(n0, d, slide_to=None):   # a lazy cowboy whistle
    k = int(d * SR); t = np.arange(k) / SR; f = mid(n0) * np.ones(k)
    if slide_to: f = np.interp(t / d, [0, 0.55, 0.8, 1], [mid(n0), mid(n0), mid(slide_to), mid(slide_to)])
    f = f * (0.97 + 0.03 * np.minimum(1, t / 0.05)) * (1 + 0.009 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / 0.2)); return (osc(f, k) + 0.05 * hp(rng.standard_normal(k), 0.4)) * env(k, 0.03, 9, 1, 0.07) * 0.6
def banjo(n0, d=0.5): f = mid(n0); k = int(d * SR); t = np.arange(k) / SR; return sum((1 / h ** 0.7) * np.sin(2 * np.pi * f * h * t) * np.exp(-t * (6 + 1.6 * h)) for h in range(1, 10)) * np.minimum(1, t / 0.001) * env(k, 0.001, 9, 1, 0.03) * 0.5
def synthpluck(n0, d=0.3): k = int(d * SR); return lp(osc(mid(n0), k, 'saw') + osc(mid(n0) * 1.006, k, 'saw'), 0.25) * env(k, 0.003, 0.11) * 0.6
def saw(d=0.3): n = int(d * SR); t = np.arange(n) / SR; return bandp(rng.standard_normal(n), 2600, 1.6) * np.abs(np.sin(np.pi * t / d)) ** 0.5 * (0.5 + 0.5 * (np.sin(2 * np.pi * 70 * t) > 0)) * 1.5   # a hand saw stroke

