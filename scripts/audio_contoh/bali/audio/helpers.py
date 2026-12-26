"""instruments + sound effects synthesised with numpy (no samples), shared with the earlier podcast reels"""
import numpy as np
SR = 44100
rng = np.random.default_rng(53)
mid = lambda n: 440 * 2 ** ((n - 69) / 12)

def env(n, a=0.005, d=0.2, s=0.0, r=0.05):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4))
    e = np.where(t > a, s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)), e)
    rel = np.clip((n / SR - t) / max(r, 1e-4), 0, 1); return e * rel
def lp(x, k):   # one-pole low pass (zero padded FFT); smaller k = darker (fc ~ k * 7 kHz)
    n = len(x); m = 1 << int(np.ceil(np.log2(n + SR // 4)))
    w = 2 * np.pi * np.fft.rfftfreq(m); H = k / (1 - (1 - k) * np.exp(-1j * w))
    return np.fft.irfft(np.fft.rfft(x, m) * H, m)[:n]
def hp(x, k): return x - lp(x, k)
def osc(fr, n, kind='sin'):
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(fr, (n,))) / SR
    if kind == 'sin': return np.sin(ph)
    if kind == 'saw': return 2 * ((ph / (2 * np.pi)) % 1) - 1
    if kind == 'sq': return np.sign(np.sin(ph))
    return 2 * np.abs(2 * ((ph / (2 * np.pi)) % 1) - 1) - 1
def tone(f, dur, kind='tri', a=0.005, d=0.3, s=0.0, r=0.05, vib=0.0, det=0.0):
    n = int(dur * SR); t = np.arange(n) / SR; fr = np.full(n, f) * (1 + vib * np.sin(2 * np.pi * 5.2 * t))
    w = osc(fr, n, kind) if not det else (osc(fr * (1 + det), n, kind) + osc(fr * (1 - det), n, kind)) * 0.5
    return w * env(n, a, d, s, r)
def noise(dur, a=0.002, d=0.1, s=0.0, r=0.02): n = int(dur * SR); return rng.standard_normal(n) * env(n, a, d, s, r)
def mx(*xs):
    n = max(len(x) for x in xs); out = np.zeros(n)
    for x in xs: out[:len(x)] += x
    return out
def add(buf, x, at, g=1.0):
    i = int(round(at * SR)); j = min(len(buf), i + len(x))
    if i < 0: x = x[-i:]; i = 0; j = min(len(buf), len(x))
    if 0 <= i < len(buf) and j > i: buf[i:j] += g * x[:j - i]
def pad0(x, lead): return np.concatenate([np.zeros(int(lead * SR)), x])
def guitar(n, dur=1.8, g=1.0):   # nylon pluck: harmonics that die faster the higher they are
    f = mid(n); k = int(dur * SR); t = np.arange(k) / SR; out = np.zeros(k)
    for h in range(1, 9):
        if f * h > 8000: break
        out += (1 / h ** 1.15) * np.sin(2 * np.pi * f * h * t + 0.7 * h) * np.exp(-t * (1.7 + 0.32 * h * h))
    pk = int(0.006 * SR); out[:pk] += rng.standard_normal(pk) * np.linspace(0.25, 0, pk)
    return out * np.minimum(1, t / 0.003) * env(k, 0.001, 9, 1, 0.05) * 0.55 * g
def ep(n, dur, g=1.0):   # electric piano (FM tine)
    f = mid(n); k = int(dur * SR); t = np.arange(k) / SR; I = 1.6 * np.exp(-t * 3.0)
    x = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * t)) * np.exp(-t * 1.1) + 0.2 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 5)
    return x * env(k, 0.003, 9, 1, 0.08) * g
def glock(n, dur=1.0, g=1.0):
    f = mid(n); k = int(dur * SR); t = np.arange(k) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.2) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9) + 0.12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 16)
    return x * np.minimum(1, t / 0.002) * env(k, 0.001, 9, 1, 0.04) * g
def pad(n, dur): return lp(tone(mid(n), dur, 'saw', 0.6, 9, 0.9, 0.7, vib=0.005, det=0.007), 0.05)
def ubass(n, dur=0.9):   # soft upright bass
    f = mid(n); k = int(dur * SR); t = np.arange(k) / SR
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6)) * np.exp(-t * 2.2) * np.minimum(1, t / 0.008) * env(k, 0.001, 9, 1, 0.05)
def kick(): n = int(0.3 * SR); return osc(np.linspace(95, 45, n), n) * env(n, 0.001, 0.1) * 1.2
def brush(): return hp(lp(noise(0.22, 0.012, 0.09), 0.45), 0.12) * 0.9
def shaker(): return hp(noise(0.07, 0.004, 0.025), 0.35) * 0.7
def tuba(n, dur=0.3):   # comic brass "oom": a little blat up into the note
    f = mid(n); k = int(dur * SR); t = np.arange(k) / SR; fr = f * (0.96 + 0.04 * np.minimum(1, t / 0.03))
    return lp(osc(fr, k, 'saw') + 0.4 * osc(fr * 2, k, 'saw'), 0.05) * env(k, 0.015, 0.22, 0.35, 0.06) * 2.6
def clar(n, dur=0.2):   # staccato clarinet (odd harmonics)
    f = mid(n); k = int(dur * SR); return lp(osc(f, k, 'sq'), 0.14) * env(k, 0.01, 0.12, 0.3, 0.04)
def wblock(f=950): n = int(0.08 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.3 * t)) * np.exp(-t * 55)
def gliss(notes, span=0.45, g=1.0):   # harp run
    out = np.zeros(int((span + 1.6) * SR))
    for j, n in enumerate(notes): add(out, guitar(n, 1.4), j * span / len(notes), g * (0.7 + 0.3 * j / len(notes)))
    return out
def snare(): n = int(0.22 * SR); t = np.arange(n) / SR; return (hp(lp(rng.standard_normal(n), 0.5), 0.08) * np.exp(-t * 22) * 0.8 + np.sin(2 * np.pi * 185 * t) * np.exp(-t * 30) * 0.5)
def hat(o=False): n = int((0.25 if o else 0.06) * SR); t = np.arange(n) / SR; return hp(rng.standard_normal(n), 0.55) * np.exp(-t * (9 if o else 60)) * 0.5
def lkick(): n = int(0.32 * SR); t = np.arange(n) / SR; return osc(np.geomspace(110, 42, n), n) * np.exp(-t * 9) * 1.1 + lp(rng.standard_normal(n), 0.1) * np.exp(-t * 80) * 0.3
def sbass(n, dur):   # round sub bass with a soft attack
    f = mid(n); k = int(dur * SR); t = np.arange(k) / SR
    return (np.sin(2 * np.pi * f * t) + 0.18 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / 0.012) * np.exp(-t * 1.4) * env(k, 0.001, 9, 1, 0.06)
def crackle(d):   # vinyl dust: sparse clicks over a faint hiss
    n = int(d * SR); x = lp(rng.standard_normal(n), 0.3) * 0.02
    for i in rng.integers(0, n - 30, int(d * 9)): x[i:i + 20] += rng.standard_normal(20) * (0.1 + 0.25 * rng.random()) * np.exp(-np.arange(20) / 5)
    return x
def bloop(): n = int(0.1 * SR); return mx(osc(np.linspace(480, 1050, n), n) * env(n, 0.002, 0.05) * 0.8, pad0(glock(96, 0.5), 0.05) * 0.25)   # a heart pops
def twinkle():
    out = np.zeros(int(1.2 * SR))
    for j, n in enumerate((88, 91, 96, 100)): add(out, glock(n, 0.8), j * 0.055, 0.5)
    return out
def shimmer(d=0.9):
    out = np.zeros(int((d + 0.8) * SR))
    for _ in range(int(d * 22)): add(out, glock(int(rng.choice([84, 88, 91, 96, 100, 103])), 0.6), rng.random() * d, 0.25 + 0.2 * rng.random())
    return out
def whoosh(dur=0.4):
    n = int(dur * SR); x = rng.standard_normal(n); return (lp(x, 0.05) * 0.7 + hp(lp(lp(x, 0.14), 0.14), 0.05) * 0.8) * np.sin(np.pi * np.arange(n) / n) ** 2 * 2.2
def pop(): n = int(0.08 * SR); return osc(np.linspace(300, 900, n), n) * env(n, 0.001, 0.03)
def ping(): return mx(tone(1318.5, 0.35, 'sin', 0.002, 0.12), pad0(tone(1760, 0.5, 'sin', 0.002, 0.18), 0.11)) * 0.8   # chat notification
def step(): n = int(0.09 * SR); t = np.arange(n) / SR; return (lp(rng.standard_normal(n), 0.06) * 2 + np.sin(2 * np.pi * 90 * t) * 0.5) * np.exp(-t * 45)
def heel(): n = int(0.06 * SR); t = np.arange(n) / SR; return (hp(rng.standard_normal(n), 0.35) * 0.7 + np.sin(2 * np.pi * 1800 * t) * 0.25) * np.exp(-t * 70)
def buzz(): n = int(0.07 * SR); t = np.arange(n) / SR; return (osc(120, n, 'saw') * 0.5 + hp(rng.standard_normal(n), 0.3) * 0.4) * np.exp(-t * 30)   # the carport bulb flickers
def tada(): return mx(lp(tone(mid(67), 0.14, 'saw', 0.01, 9, 1, 0.03), 0.12), pad0(lp(tone(mid(72), 0.6, 'saw', 0.01, 0.4, 0.4, 0.15, vib=0.01), 0.12), 0.15)) * 1.4
def whistle(dur=0.32):   # the guard's pea whistle
    n = int(dur * SR); t = np.arange(n) / SR; f = 2900 * (1 + 0.05 * np.sign(np.sin(2 * np.pi * 26 * t)))
    return (osc(f, n) + hp(rng.standard_normal(n), 0.4) * 0.1) * env(n, 0.01, 9, 1, 0.05)
def creak(d=0.45, f0=110, f1=240):   # hinge: stick-slip saw through a band pass
    n = int(d * SR); t = np.arange(n) / SR
    f = f0 + (f1 - f0) * np.sin(0.5 * np.pi * t / d) * (1 + 0.15 * np.sin(2 * np.pi * 13 * t))
    x = osc(f, n, 'saw') * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 7 * t)))
    return hp(lp(x, 0.3), 0.05) * env(n, 0.02, 9, 1, 0.06) * 1.2
def hum(d): n = int(d * SR); return lp(rng.standard_normal(n), 0.01) * env(n, 0.1, 9, 1, 0.2) * 6
def vroom(d=0.8): n = int(d * SR); f = np.geomspace(85, 260, n); return lp(osc(f, n, 'saw') + 0.5 * osc(f * 2, n, 'saw'), 0.08) * env(n, 0.05, 9, 1, 0.2) * 1.5
def scratch(d=0.32):   # record scratch: the dream is over
    n = int(d * SR); t = np.arange(n) / SR; m = np.abs(np.sin(2 * np.pi * t / d * 1.5))
    return lp(osc(400 + 900 * m, n, 'saw') * 0.4 + hp(rng.standard_normal(n), 0.1) * 0.6 * m, 0.3) * env(n, 0.005, 9, 1, 0.03) * 1.3
def deflate(): n = int(0.45 * SR); return mx(osc(np.geomspace(1200, 250, n), n) * env(n, 0.01, 9, 1, 0.08) * 0.5, hp(noise(0.18, 0.002, 0.07), 0.2) * 0.6)
def nxt(k): return ([R[j] for j in R if R[j] > R[k]] + [VEND])[0]
def tick(): n = int(0.03 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 2200 * t) + 0.4 * np.sin(2 * np.pi * 1100 * t)) * np.exp(-t * 160)
def thud(): n = int(0.4 * SR); t = np.arange(n) / SR; return osc(np.geomspace(120, 48, n), n) * np.exp(-t * 10) * 1.2 + lp(rng.standard_normal(n), 0.05) * np.exp(-t * 30) * 0.6
def bubblepop(): return mx(pop() * 0.7, pad0(glock(91, 0.6), 0.03) * 0.3)
def stab(n0, g=1.0):   # soft low string stab
    out = np.zeros(int(1.6 * SR))
    for k in (0, 7, 12): add(out, lp(tone(mid(n0 + k), 1.5, 'saw', 0.02, 0.6, 0.25, 0.4, det=0.004), 0.06), 0, 0.5)
    return out * g
def bell2(dur):   # twin-bell alarm: a hammer flicking between two inharmonic bells ~22 Hz
    n = int(dur * SR); t = np.arange(n) / SR; g = (np.sin(2 * np.pi * 22 * t) > 0).astype(float)
    b1 = np.sin(2 * np.pi * 2350 * t) + 0.5 * np.sin(2 * np.pi * 5600 * t); b2 = np.sin(2 * np.pi * 2780 * t) + 0.5 * np.sin(2 * np.pi * 6300 * t)
    return (b1 * g + b2 * (1 - g)) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 44 * t))) * env(n, 0.005, 9, 1, 0.05) * 0.5
def boing(f0=180, f1=520, d=0.35):
    n = int(d * SR); t = np.arange(n) / SR; f = f0 + (f1 - f0) * (1 - np.exp(-t * 14)) + 30 * np.sin(2 * np.pi * 18 * t) * np.exp(-t * 6)
    return osc(f, n, 'tri') * env(n, 0.002, 0.18) * 1.1
def slide(f0=600, f1=1500, d=0.4, down=False):   # slide whistle
    n = int(d * SR); t = np.arange(n) / SR; u = t / d; f = (f0 + (f1 - f0) * (1 - u if down else u)) * (1 + 0.02 * np.sin(2 * np.pi * 6 * t))
    return osc(f, n) * env(n, 0.02, 9, 1, 0.06) * 0.6
def fireup():   # WUSSS: a rising airy roar
    n = int(0.7 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n)
    return (lp(x, 0.06) * 1.8 + hp(lp(x, 0.25), 0.04) * 0.8) * np.sin(np.pi * np.minimum(1, t / 0.7)) ** 0.7 * 1.4
def chirp():   # a small bird
    n = int(0.14 * SR); t = np.arange(n) / SR; f = 3200 + 1800 * np.sin(np.pi * t / 0.14)
    return osc(f, n) * env(n, 0.005, 0.06) * 0.5
def stampthud(): return mx(thud() * 1.1, pad0(hp(noise(0.08, 0.001, 0.03), 0.2) * 0.9, 0.0))
def ding(n0=96): return mx(glock(n0, 0.9) * 0.6, glock(n0 + 7, 0.9) * 0.3)
def swish(d=0.22):   # an axe cutting the air: a short bright whoosh
    n = int(d * SR); x = rng.standard_normal(n); u = np.arange(n) / n
    return hp(lp(x, 0.35), 0.08) * np.sin(np.pi * u) ** 3 * 1.6
def doorbell(): return mx(glock(91, 0.7) * 0.5, pad0(glock(86, 0.8) * 0.45, 0.16))   # the shop-door chime
def drip(): n = int(0.12 * SR); return osc(np.geomspace(700, 1700, n), n) * env(n, 0.002, 0.04) * 0.7   # a sweat drop
def tiptoe(n0, dur=0.16): return lp(tone(mid(n0), dur, 'tri', 0.004, 0.08), 0.2) * 1.2   # pizzicato
def thumpstep(): n = int(0.14 * SR); t = np.arange(n) / SR; return (lp(rng.standard_normal(n), 0.04) * 2.4 + np.sin(2 * np.pi * 70 * t) * 0.9) * np.exp(-t * 30)   # the kuli's heavy step
def traffic(d):   # distant afternoon road: a low hum with slow swells + a far moped now and then
    n = int(d * SR); t = np.arange(n) / SR; x = lp(rng.standard_normal(n), 0.008) * 5 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.13 * t))
    for at in np.arange(0.8, d - 2, 4.3):
        k = int(2.2 * SR); i = int(at * SR); u = np.arange(k) / k
        if i + k < n: x[i:i + k] += lp(osc(np.full(k, 95 + 25 * u), k, 'saw'), 0.03) * np.sin(np.pi * u) ** 2 * 0.25
    return x * env(n, 0.3, 9, 1, 0.3)
def shing(): n = int(0.5 * SR); t = np.arange(n) / SR; return (hp(rng.standard_normal(n), 0.4) * np.exp(-t * 30) * 0.6 + (np.sin(2 * np.pi * 3400 * t) + 0.5 * np.sin(2 * np.pi * 5100 * t)) * np.exp(-t * 7) * 0.35)   # the axe blade glints
def glue(x, thr_db=-14.0, ratio=3.0, att=0.015, rel=0.3, blk=441):
    nb = len(x) // blk + 1; xp = np.pad(x, (0, nb * blk - len(x)))
    r = np.sqrt(np.mean(xp.reshape(nb, blk) ** 2, 1)) + 1e-9; lv = 20 * np.log10(r / np.max(r))
    e = lv[0]; ka_ = np.exp(-blk / SR / att); kr = np.exp(-blk / SR / rel); ev = np.zeros(nb)
    for i in range(nb): k = ka_ if lv[i] > e else kr; e = k * e + (1 - k) * lv[i]; ev[i] = e
    gdb = np.where(ev > thr_db, (thr_db - ev) * (1 - 1 / ratio), 0.0)
    return x * 10 ** (np.interp(np.arange(len(x)), np.arange(nb) * blk + blk / 2, gdb) / 20)
