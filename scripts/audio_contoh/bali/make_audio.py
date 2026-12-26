"""Bali: a lazy one-drop beach groove with a bamboo rindik for the three on the rug; real gamelan colours (gangsa kotekan, kendang, ceng-ceng, gong) for every stall they make up; a soft suling at the sunset
restaurant; tuba steps on the 999 stairs; kecak-like clacks and hens for the chicken stall; drum roll, curtain and party horn for Plaza Bli.
Everything is synthesised here with numpy: no samples, no laughter, no voices.   usage: python3 make_audio.py -> ../assets/music.wav + ../assets/sfx.wav"""
import json, os, re, subprocess, sys, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, 'audio'))
from helpers import *   # noqa
from extra import *     # noqa
from lama import *      # noqa
from alat import *      # noqa
import helpers as H
P = os.path.dirname(HERE)
B0 = lambda t: round(t * 30) / 30; C1 = lambda t: (round(t * 30) + 1) / 30
SG = {k: eval(a, {'B0': B0, 'C1': C1}) for k, a in re.findall(r"(\w+): \[((?:B0|C1)\([\d.]+\)|0), '[SPTJMH]'\]", open(f'{P}/story/look.ts').read())}
KS = list(SG); END = 75.51; EN = {k: (SG[KS[i + 1]] if i + 1 < len(KS) else END) for i, k in enumerate(KS)}; assert len(KS) == 40, len(KS)
N = int((END + 0.5) * SR); fx, music = np.zeros(N), np.zeros(N); rng = H.rng
M = lambda x, at, g: add(music, x, at, g)
F = lambda x, at, g: add(fx, x, at, g)
T_ = lambda n: np.arange(n) / SR
s, e = SG, EN

# ======================= instruments of this reel =======================
def drive(x, k=3.0): return np.tanh(x * k) / np.tanh(k)
def gangsa(n0, d=0.6, damp=False):   # bronze keys in pairs, one tuned a little higher: they beat against each other (ombak)
    n = int(d * SR); t = T_(n); f = mid(n0); q = 14 if damp else 3.6
    x = sum(a * (np.sin(2 * np.pi * f * r * t) + 0.85 * np.sin(2 * np.pi * (f * r + 7.2) * t + i)) * np.exp(-t * (q + dq)) for i, (r, a, dq) in enumerate(((1, 1, 0), (2.76, 0.32, 5), (5.4, 0.16, 14), (8.9, 0.07, 26))))
    return (x * 0.5 + bandp(rng.standard_normal(n), 3600, 1.2) * np.exp(-t * 260) * 0.7) * np.minimum(1, t / 0.0008) * env(n, 0.0005, 9, 1, 0.03) * 0.8
def rindik(n0, d=0.34):   # split bamboo: short, woody, warm
    n = int(d * SR); t = T_(n); f = mid(n0); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 13) + 0.36 * np.sin(2 * np.pi * f * 2.02 * t) * np.exp(-t * 22) + 0.16 * np.sin(2 * np.pi * f * 5.1 * t) * np.exp(-t * 60) + bandp(rng.standard_normal(n), 1500, 1.4) * np.exp(-t * 190) * 0.8) * np.minimum(1, t / 0.0012) * 0.9
def gong(n0=33, d=3.2):   # the big one: a slow beat, the pitch settles downward
    n = int(d * SR); t = T_(n); f = mid(n0) * (1 + 0.012 * np.exp(-t * 3)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (sum(a * np.sin(ph * r + i) * np.exp(-t * q) for i, (r, a, q) in enumerate(((1, 1, 0.9), (1.006, 0.7, 0.9), (2.01, 0.5, 1.6), (2.72, 0.26, 2.4), (3.9, 0.16, 4), (5.3, 0.1, 7)))) + lp(rng.standard_normal(n), 0.1) * np.exp(-t * 26) * 1.2) * np.minimum(1, t / 0.004) * env(n, 0.001, 9, 1, 0.5) * 0.6
def kempur(n0=45, d=1.3): return gong(n0, d) * 0.9
def kendang(k=0):   # 0 = low dug, 1 = open tung, 2 = slap pak
    n = int(0.28 * SR); t = T_(n); f = (88, 176, 330)[k]; return osc(np.geomspace(f * 1.5, f, n), n) * np.exp(-t * (11, 17, 34)[k]) * (1.2, 1.0, 0.5)[k] + bandp(rng.standard_normal(n), (420, 900, 1900)[k], 1.0) * np.exp(-t * (50, 62, 80)[k]) * (0.6, 0.6, 1.8)[k]
def ceng(d=0.12): n = int(d * SR); t = T_(n); return hp(rng.standard_normal(n), 0.5) * np.exp(-t * 34) * 0.7 + sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * 28) for i, f in enumerate((3350, 4620, 6110))) * 0.14
def suling(n0, d, to=None):   # breathy bamboo flute that slides into its notes
    n = int(d * SR); t = T_(n); f = mid(n0) * 2 ** ((((to or n0) - n0) * np.clip(t / d, 0, 1) - 0.7 * np.exp(-t * 16)) / 12) * (1 + 0.01 * np.sin(2 * np.pi * 5.4 * t) * np.clip(t / 0.2, 0, 1)); return (osc(f, n) + 0.2 * osc(f * 2, n) + 0.08 * osc(f * 3, n) + bandp(rng.standard_normal(n), mid(n0) * 2, 2.0) * 0.5) * env(n, 0.04, 9, 1, 0.07) * 0.5
def cak(k=0): n = int(0.08 * SR); t = T_(n); x = rng.standard_normal(n); return (bandp(x, 1150 + 260 * (k % 3), 3.0) * 2.0 + bandp(x, 2500 + 200 * (k % 2), 3.0) * 1.0) * np.exp(-t * 46) * np.minimum(1, t / 0.002) * 1.5 + wblock(620 + 110 * (k % 4))[:n] * 0.4   # a dry wooden clack in the kecak rhythm (no voice)
def petok(k=0):   # a hen: short nasal clucks, the last one flies up
    f0 = (520, 560, 610)[k % 3]; out = []
    for j, (at, d, up) in enumerate(((0, 0.07, 1.25), (0.13, 0.07, 1.2), (0.26, 0.24, 1.9))): n = int(d * SR); t = T_(n); f = f0 * (1 + (up - 1) * np.sin(np.pi * t / d)); x = osc(f, n, 'saw'); out.append(pad0((bandp(x, 1250, 2.0) + 0.6 * bandp(x, 2700, 2.0)) * env(n, 0.008, 9, 1, 0.03) * 0.8, at))
    return mx(*out)
def kik(): n = int(0.24 * SR); t = T_(n); return osc(np.geomspace(130, 46, n), n) * np.exp(-t * 14) * 1.2 + lp(rng.standard_normal(n), 0.25) * np.exp(-t * 120) * 0.5
KIK = kik()
def rim(): n = int(0.09 * SR); t = T_(n); return bandp(rng.standard_normal(n), 1900, 2.2) * np.exp(-t * 75) * 1.9 + np.sin(2 * np.pi * 820 * t) * np.exp(-t * 60) * 0.4
def debuk(): n = int(0.3 * SR); t = T_(n); return osc(np.geomspace(120, 48, n), n) * np.exp(-t * 15) * 1.4 + lp(rng.standard_normal(n), 0.1) * np.exp(-t * 45) * 1.3
def gebrak(): return mx(debuk(), bandp(rng.standard_normal(int(0.1 * SR)), 1700, 1.0) * np.exp(-T_(int(0.1 * SR)) * 60) * 1.6)   # a sign slams in
def kilat(d=0.5): n = int(d * SR); t = T_(n); return sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * (6 + i)) for i, f in enumerate((3140, 4710, 6280, 7930))) * np.minimum(1, t / 0.004) * 0.3
def ketuk(hi=True): n = int(0.05 * SR); t = T_(n); return (np.sin(2 * np.pi * (2600 if hi else 1750) * t) * np.exp(-t * 130) + hp(rng.standard_normal(n), 0.5) * np.exp(-t * 260) * 0.5) * 0.9
def luncur(a, b, d): n = int(d * SR); return osc(np.geomspace(a, b, n), n) * env(n, 0.01, 9, 1, 0.03) * 0.5
def byur(d=1.0): n = int(d * SR); t = T_(n); x = rng.standard_normal(n); return (lp(x, 0.2) * 2.6 * np.exp(-t * 6) + hp(lp(x, 0.6), 0.1) * np.exp(-t * 4) * 0.9) * np.minimum(1, t / 0.012) + osc(np.geomspace(150, 50, n), n) * np.exp(-t * 11) * 0.8   # splash
def ombak(d, k=0.0): n = int(d * SR); t = T_(n); w = 0.35 + 0.65 * (0.5 - 0.5 * np.cos(2 * np.pi * (t / 3.7 + k))) ** 1.6; x = rng.standard_normal(n); return (lp(x, 0.07) * 1.6 + hp(lp(x, 0.45), 0.09) * 0.42 * w) * w * env(n, 0.18, 9, 1, 0.22)   # the sea
def camar(): return mx(*(pad0(osc(np.concatenate([np.linspace(1500, 2350, int(0.09 * SR)), np.linspace(2350, 1250, int(0.2 * SR))]), int(0.09 * SR) + int(0.2 * SR), 'saw') * env(int(0.09 * SR) + int(0.2 * SR), 0.02, 9, 1, 0.09) * 0.22 * g, at) for at, g in ((0, 1), (0.36, 0.8), (0.68, 0.55))))   # a gull far away
def kriuk(): return mx(*(pad0(bandp(rng.standard_normal(int(0.05 * SR)), 2300 + 500 * rng.random(), 1.1) * np.exp(-T_(int(0.05 * SR)) * 90) * (1.6 + rng.random()), at) for at in (0, 0.025, 0.05, 0.085, 0.13)))   # crunch
def terompet(d=0.55): n = int(d * SR); t = T_(n); f = 330 * (1 + 0.5 * np.clip(t / 0.09, 0, 1)) * (1 + 0.02 * np.sin(2 * np.pi * 21 * t)); return lp(drive(osc(f, n, 'saw') + 0.5 * osc(f * 1.01, n, 'sq'), 2), 0.35) * env(n, 0.01, 9, 1, 0.09) * 0.5   # party blower
def rel(d=0.4): return mx(kain(d), *(pad0(tick() * 0.5, j * d / 9) for j in range(9)))   # curtain on its rail
def hit(at, ns, d, g=1.0, tm=36): [M(brass(n, d), at, 0.2 * g) for n in ns]; M(timp(tm), at, 0.5 * g); M(cymbal(1.0), at, 0.18 * g)

# ======================= the score =======================
bt = 60 / 88; s8 = bt / 2; s16 = bt / 4   # the studio groove sits on one grid for the whole film, so it comes back in phase after a cutaway
BS = {0: 45, 3: 45, 4: 48, 6: 52, 10: 50, 11: 48, 14: 47, 16: 41, 19: 41, 20: 45, 22: 48, 26: 47, 27: 43, 30: 43}                       # bass in A minor / F, two bars of 16ths
RD = {0: 76, 2: 77, 3: 79, 6: 76, 8: 83, 11: 84, 12: 83, 14: 79, 18: 77, 19: 79, 22: 76, 24: 72, 27: 71, 28: 72, 30: 76}                # rindik: pelog on E (E F G B C)
def santai(a, b, g=1.0, mel=1.0, dr=1.0):   # one-drop: the kick falls on 3, the guitar skanks between the beats
    i = int(np.ceil(a / s16 - 1e-6))
    while i * s16 < b - 0.03:
        t = i * s16 + (0.012 if i % 2 else 0); k = i % 16; q = i % 32; ch = (57, 60, 64) if q < 16 else (57, 60, 65) if q < 24 else (55, 59, 62)
        if q in BS: M(ubass(BS[q] - 12, s16 * 3.0), t, 0.66 * g)
        if k == 8: M(KIK, t, 0.46 * g * dr); M(rim(), t, 0.3 * g * dr)
        if k % 4 == 2: [M(pizz(n, 0.2), t, 0.15 * g) for n in ch]; M(shaker(), t, 0.14 * g * dr)
        if k % 2 == 0: M(hat(), t, (0.1 if k % 4 == 0 else 0.06) * g * dr)
        if k in (5, 13): M(kendang(2), t, 0.1 * g * dr)
        if k in (6, 7, 15): M(kendang(1), t, 0.12 * g * dr)
        if q in RD and mel: M(rindik(RD[q]), t, 0.3 * g * mel); M(rindik(RD[q] - 12), t, 0.16 * g * mel)
        i += 1
PO = (76, 77, 79, 77, 76, 72, 71, 72); LG = (64, 71, 67, 72, 65, 71, 64, 60)
def gamelan(a, b, g=1.0, st=0.112, drum=True, gg=True, up=0, padat=True):   # kotekan: two hands that fill each other's gaps, a slow core melody, kendang and ceng-ceng
    i = 0
    if gg: M(gong(33, min(3.0, b - a + 1.2)), a, 0.46 * g)
    while a + i * st < b - 0.04:
        t = a + i * st; k = i % 8
        if k in (0, 1, 3, 4, 6, 7): M(gangsa(PO[(i * 3) % 8] + 12 + up, 0.24, True), t, 0.15 * g)
        if padat and k in (1, 2, 4, 5, 7): M(gangsa(PO[(i * 5 + 2) % 8] + 12 + up, 0.24, True), t, 0.12 * g)
        if k % 4 == 0: M(gangsa(LG[(i // 4) % 8] + up, 0.8), t, 0.2 * g)
        if k == 4 and gg: M(kempur(45 + up, 0.9), t, 0.2 * g)
        if drum: M(kendang((0, 2, 1, 1, 0, 1, 2, 1)[k]), t, (0.34, 0.12, 0.2, 0.16, 0.3, 0.18, 0.12, 0.2)[k] * g); M(ceng(), t, (0.1 if k % 2 else 0.05) * g)
        i += 1
def byar(at, g=1.0, up=0): [M(gangsa(n + up, 1.0), at, 0.16 * g) for n in (52, 64, 71, 76, 83, 88)]; M(gong(33 + up, 1.8), at, 0.42 * g); M(kendang(0), at, 0.5 * g); M(cymbal(0.7), at, 0.13 * g)   # the whole orchestra on one stroke

# "beda-beda, dia kan": the groove is already rolling
santai(0, s['view'] - 0.04, 0.95, 0.9)
# eat by the view: sunset, suling and a gong, the lid flies off; the bill stops the band
M(gong(33, 2.4), s['view'], 0.34); [M(ep(n, 1.9), s['view'] + 0.02 + j * 0.03, 0.14) for j, n in enumerate((57, 60, 64, 69))]; M(suling(76, 0.3, 77), 1.86, 0.16); M(suling(83, 0.62, 84), 2.18, 0.17); [M(rindik(n), 1.4 + j * s16, 0.26) for j, n in enumerate((76, 0, 79, 83, 0, 84, 83, 79, 76, 0)) if n]; M(gliss([64, 65, 67, 71, 72, 76, 77, 79, 83, 84], 0.34), 1.54, 0.22)
M(scratch(0.2), 3.08, 0.26); [M(trombone(n, d, to), at, 0.3) for at, n, d, to in ((3.3, 57, 0.22, 56), (3.56, 56, 0.24, 55), (3.84, 55, 0.5, 48))]
# "apa yang di bali": tiptoe, then along the beach
santai(s['tanya'], e['tanya'] - 0.02, 0.8, 0.5, 0.8); [M(rindik(n), s['cari1'] + 0.05 + j * s16, 0.3) for j, n in enumerate((76, 0, 77, 0, 79, 0, 83, 0, 84, 83, 0, 79, 0, 77, 0)) if n]; [M(ubass(n, 0.32), s['cari1'] + 0.05 + j * bt, 0.55) for j, n in enumerate((33, 36, 29, 31))]; [M(shaker(), s['cari1'] + 0.05 + j * s8, 0.13) for j in range(7)]; M(clar(58, 0.14), 7.4, 0.18); M(clar(57, 0.3), 7.62, 0.2)
santai(s['sabi'], e['sabi'] - 0.02, 0.92, 0.9); [M(pizz(n), 10.12 + j * 0.17, 0.34) for j, n in enumerate((64, 0, 65, 0, 67, 0, 71, 0, 70, 0)) if n]; [M(trem(n, 1.7, 7), s['aduh'], 0.05) for n in (45, 52)]; M(ubass(33, 1.2), s['aduh'], 0.5)
santai(s['yangdi'], e['yangdi'] - 0.03, 0.9, 0.7)
# 999 steps: a tuba that has to climb as well
[M(tuba(n, 0.2), s['naik'] + 0.04 + j * 0.24, 0.6) for j, n in enumerate((33, 35, 36, 38, 40, 41, 43, 45))]; [M(marimba(n), s['naik'] + 0.16 + j * 0.24, 0.24) for j, n in enumerate((57, 59, 60, 62, 64, 65, 67, 69))]; [M(snap(), s['naik'] + 0.16 + j * 0.24, 0.16) for j in range(8)]
# es kelapa: a tiny tropical postcard
[[M(pizz(n), s['esk'] + 0.04 + j * 0.17, 0.26) for n in ns] for j, ns in enumerate(((60, 64, 67), (), (60, 64, 67), (62, 65), (), (62, 65, 71), (60, 64, 72), (), (60, 64, 67)))]; [M(rindik(n), s['esk'] + 0.04 + j * 0.17, 0.32) for j, n in enumerate((84, 83, 79, 0, 76, 79, 84, 0, 88)) if n]; [M(ubass(n, 0.3), s['esk'] + 0.04 + j * 0.34, 0.5) for j, n in enumerate((36, 43, 38, 43, 36))]
# the prawn
[M(ubass(n, 0.2), 16.22 + j * 0.13, 0.5) for j, n in enumerate((33, 33, 34))]; M(sweep_up(0.34), 16.28, 0.14); byar(16.62, 1.1); hit(16.62, (45, 52, 57, 64), 0.26, 0.9, 33); gamelan(16.86, 17.98, 0.95, gg=False); M(gangsa(88, 0.7), 18.02, 0.2)
# warung made / bukan
gamelan(s['made'], 19.34, 1.1); byar(18.6, 1.1); santai(s['bukan1'] + 0.52, e['bukan1'] - 0.03, 0.9, 0.8)
# pak ketut / bukan / krisna
gamelan(s['ketut'], 22.06, 1.05, up=-3); [M(tuba(n, 0.2), at, 0.5) for at, n in ((22.14, 34), (22.36, 33))]
gamelan(s['krisna'], e['krisna'] - 0.02, 1.1, up=2); byar(22.86, 1.05, 2)
santai(s['nunduk'], e['nunduk'] - 0.03, 1.0, 1)
# pojok nyoman
gamelan(s['pojok'], 27.48, 1.05, up=0); byar(26.12, 0.8); M(brass(57, 0.12), 26.32, 0.2); M(brass(63, 0.12), 26.32, 0.2)
santai(s['ngakak'], 30.24, 1.05, 1)
# the shout: the band stops dead, the whole beach turns round
hit(30.42, (40, 46, 52, 58, 63), 0.5, 1.2, 33); M(gong(28, 2.6), 30.42, 0.4); [M(marimba(n), at, 0.5) for at, n in ((31.5, 64), (31.62, 67), (31.7, 70), (31.8, 75))]; M(tone(3520, 1.3, 'sin', 0.02, 0.7), 31.95, 0.018); [M(trombone(n, d, to), at, 0.3) for at, n, d, to in ((32.4, 53, 0.2, 52), (32.64, 52, 0.2, 51), (32.88, 51, 0.46, 45))]
santai(s['ngakak2'], e['ngakak2'] - 0.02, 1.0, 1); santai(s['hp0'], 37.5, 0.8, 0.5, 0.8)
# he asks the phone
[M(pizz(n), 37.6 + j * 0.17, 0.32) for j, n in enumerate((64, 0, 67, 0, 71, 0, 72, 71, 0)) if n]; [M(trem(n, 1.5, 9), 37.58, 0.05) for n in (45, 52, 57)]; M(sweep_up(0.3), 38.8, 0.1); [M(gangsa(n, 0.5), 39.14 + j * 0.09, 0.2) for j, n in enumerate((76, 79, 83, 88))]; [M(tuba(n, 0.15), 39.92 + j * 0.2, 0.5) for j, n in enumerate((40, 39, 38, 37))]; M(trombone(45, 0.42, 38), 40.72, 0.28)
[M(trem(n, 1.3, 6), s['cari2'], 0.05) for n in (45, 52)]; santai(41.9, e['cari2'] - 0.02, 0.75, 0.6, 0.8)
# "kalo nggak salah": thinking
[M(pizz(n), 44.46 + j * 0.17, 0.3) for j, n in enumerate((57, 0, 60, 0, 64, 65)) if n]; M(ubass(33, 0.8), 44.46, 0.5)
# the chicken stall: kecak rhythm
gamelan(s['ayam1'], e['ayam1'] - 0.02, 1.05, up=-1); byar(45.42, 1.0, -1)
KC = (1, 0, 1, 1, 0, 1, 1, 0); KD = (0, 1, 1, 0, 1, 1, 0, 1)
for j in range(int((e['ayam2'] - s['ayam2']) / 0.109)): t = s['ayam2'] + j * 0.109; k = j % 8; (KC[k] and M(cak(j), t, 0.34)); (KD[k] and M(cak(j + 1), t, 0.2)); (k == 0 and M(kendang(0), t, 0.5)); (k == 4 and M(kempur(44, 0.7), t, 0.22)); (j % 4 == 2 and M(ceng(), t, 0.14))
[byar(at, 0.62, -1) for at in (47.3, 47.74, 48.18, 48.6)]
# toko wijaya: money
gamelan(s['wijaya'], e['wijaya'] - 0.02, 0.95, 0.122, up=4); byar(49.14, 1.0, 4); M(gliss([68, 69, 71, 75, 76, 80, 81, 83, 87, 88], 0.4), 49.9, 0.24); [M(ep(n, 0.8), s['dia'] + j * 0.02, 0.14) for j, n in enumerate((56, 61, 64, 68))]; [M(glock(n, 0.6), 51.0 + j * 0.08, 0.2) for j, n in enumerate((88, 92, 95))]
# "apaan, gue mikir pantai"
M(scratch(0.22), 51.72, 0.3); M(gliss([64, 65, 67, 71, 72, 76, 77, 79, 83], 0.4), 52.02, 0.2); M(suling(76, 0.4, 77), 52.3, 0.13); M(suling(83, 0.55, 84), 52.72, 0.13); [M(ep(n, 1.3), 52.05, 0.1) for n in (57, 60, 64)]
# bagus center: curtain up, a brass band in bronze
def pawai(a, b, g=1.0):
    st = 0.142; mel = (69, 0, 72, 76, 0, 74, 72, 0, 71, 0, 74, 77, 0, 76, 74, 0); i = 0
    while a + i * st < b - 0.04:
        t = a + i * st; n = mel[i % 16]
        if n: M(trombone(n - 12, 0.15), t, 0.2 * g); M(gangsa(n + 7, 0.3), t, 0.13 * g); M(clar(n, 0.1), t, 0.14 * g)
        if i % 4 == 0: M(tuba((33, 28, 31, 28)[(i // 4) % 4] + 12, 0.18), t, 0.6 * g); M(KIK, t, 0.36 * g)
        if i % 4 == 2: M(snare(), t, 0.24 * g); [M(clar(n2, 0.07), t, 0.1 * g) for n2 in (60, 64)]
        M(ceng(), t, 0.07 * g); i += 1
M(drumroll(0.32), 53.56, 0.3); hit(53.9, (45, 52, 57, 61, 64), 0.3, 1.1, 33); byar(53.9, 0.7); pawai(54.1, e['bagus'] - 0.02, 0.9)
santai(s['tawa3'], e['tawa3'] - 0.03, 1.05, 1)
[M(trem(n, 0.2, 16), 57.54, 0.1) for n in (45, 52)]; hit(57.72, (45, 52, 57, 64, 69), 0.4, 1.2, 33); byar(57.72, 0.9); M(gliss([88, 84, 83, 79, 77, 76, 72], 0.3), 57.98, 0.18)
santai(s['lupa'], e['lupa'] - 0.02, 0.8, 0.4, 0.8); santai(s['muka'], e['muka'] - 0.3, 1.05, 1)
# "oh itu ... tau ...": the idea holds its breath
[M(trem(n, 1.9, 9), 62.95, 0.07) for n in (45, 52, 57, 60)]; M(ubass(33, 1.0), 62.92, 0.5); [M(gangsa(n, 0.7), 62.92 + j * 0.07, 0.17) for j, n in enumerate((76, 79, 83, 88))]; [M(timp(33 + j // 2), 63.5 + j * 0.34, 0.3) for j in range(4)]; M(sweep_up(0.9), 64.0, 0.1); M(drumroll(0.55), 64.66, 0.32)
# plaza bli: everything at once
hit(65.24, (45, 52, 57, 61, 64, 69), 0.5, 1.3, 33); byar(65.24, 1.0); pawai(65.42, e['plaza'] - 0.03, 1.05); gamelan(65.42, e['plaza'] - 0.03, 0.42, 0.142, drum=False, gg=False)
santai(s['ngakak3'], e['ngakak3'] - 0.03, 1.08, 1)
hit(71.0, (45, 52, 57, 64), 0.3, 1.1, 33); byar(71.0, 0.9); pawai(71.12, e['seaplaza'] - 0.03, 0.85)
santai(s['akhir'], 74.72, 1.08, 1); byar(74.78, 1.0); M(gong(33, 2.0), 74.78, 0.3)

# ======================= sound effects =======================
# no wipes any more (they made the user dizzy): the old calls stay with gain 0, so every other sound keeps its random numbers
SAPU = [(SG[k], v) for k, v in [('view', 0), ('tanya', 0), ('cari1', 0), ('sabi', 0), ('naik', 0), ('udang1', 0), ('made', 1), ('ketut', 1), ('nunduk', 1), ('pojok', 1), ('ngakak', 1), ('ngakak2', 0), ('ayam1', 1), ('wijaya', 1), ('apaan', 1), ('bagus', 2), ('tawa3', 2), ('lupa', 2), ('plaza', 2), ('ngakak3', 2), ('seaplaza', 2), ('akhir', 2)]]; TR = 0.0
for at, v in SAPU:
    if v == 0: F(whoosh(0.4), at - 0.2, 0.3 * TR); F(ombak(0.7, 0.2), at - 0.24, 0.24 * TR)
    elif v == 1: F(kain(0.4), at - 0.2, 0.42 * TR); F(whoosh(0.36), at - 0.18, 0.2 * TR)
    else: F(rel(0.4), at - 0.2, 0.34 * TR); F(kain(0.4), at - 0.2, 0.26 * TR)
for k in ('view', 'cari1', 'naik', 'esk', 'udang1', 'nengok'): F(ombak(e[k] - s[k] + 0.2, 0.13 * len(k)), s[k] - 0.05, 0.13)
kil = lambda ats, g=0.2: [F(kilat(0.45), a, g) for a in ats]
tny = lambda a, g=0.32: [F(luncur(420 + 130 * j, 700 + 190 * j, 0.11), a + j * 0.155, g) for j in range(3)]
[F(buzz(), a, 0.16) for a in (0.02, 0.1, 0.22, 0.34)]; kil((0.42, 0.58), 0.18)
F(pop(), 1.52, 0.7); F(poof(), 1.53, 0.42); kil((1.72, 1.88, 2.04)); F(swish(0.2), 2.98, 0.34); F(gebrak(), 3.12, 0.6); F(kaching(), 3.18, 0.5); F(drip(), 3.6, 0.24)
tny(4.95); tny(6.2); F(plak(), 7.3, 0.2); F(slap(), 10.14, 0.4); tny(10.6, 0.26); F(drip(), 11.3, 0.2)
[F(step(), s['naik'] + 0.1 + j * 0.24, 0.42) for j in range(8)]; [F(ketuk(j % 2 == 0), s['naik'] + 0.28 + j * 0.09, 0.16) for j in range(16)]; [F(luncur(900 + 160 * (j % 3), 1500 + 120 * (j % 2), 0.07), at, 0.2) for j, at in enumerate((13.0, 13.12, 13.46, 13.58, 13.98))]; F(drip(), 13.2, 0.18)
F(debuk(), 15.28, 0.3); F(ding(91), 15.4, 0.24); kil((15.42,), 0.16); F(drip(), 14.95, 0.24); F(drip(), 15.9, 0.16)
F(byur(1.1), 16.56, 0.62); F(boing(160, 420, 0.4), 16.62, 0.32); [F(drip(), 16.95 + j * 0.11, 0.2) for j in range(4)]; kil((17.15, 17.35))
def papan(at, gl): F(whoosh(0.2), at - 0.16, 0.3); F(gebrak(), at, 0.72); F(poof(), at + 0.03, 0.2); kil(gl)
papan(18.6, (18.8, 18.94)); F(buzzer(), 19.46, 0.4); F(gebrak(), 19.44, 0.3)
F(boing(200, 560, 0.34), 21.5, 0.42); F(poof(), 21.52, 0.24); F(buzzer(), 22.12, 0.4); F(gebrak(), 22.1, 0.3); F(luncur(900, 220, 0.24), 22.42, 0.34)
papan(22.86, (23.0, 23.14)); F(ding(93), 23.3, 0.18); F(debuk(), 23.95, 0.22)
F(pop(), 26.12, 0.5); F(creak(0.3, 160, 300), 26.16, 0.2); F(swish(0.18), 26.28, 0.3); F(bloop(), 26.74, 0.34)
F(whoosh(0.5), 30.32, 0.34); F(slam(0.7), 30.42, 0.34); [F(swish(0.16), at - 0.05, 0.26) for at in (31.5, 31.62, 31.7, 31.8)]; F(crickets(1.0), 32.1, 0.2); F(camar(), 32.2, 0.3)
F(swish(0.2), 35.9, 0.26); F(tit(), 36.1, 0.2); [F(ketuk(j % 2 == 0), 37.66 + (j + 0.5) * 0.68 / 12, 0.34) for j in range(12)]; F(ping(), 38.62, 0.24); [F(bloop(), 39.14 + j * 0.09, 0.2) for j in range(4)]
[(F(stamp(), 39.92 + j * 0.2, 0.6), F(buzz(), 39.94 + j * 0.2, 0.34)) for j in range(4)]; F(slap(), 42.38, 0.32)
papan(45.4, ()); F(sizzle(e['ayam2'] - 45.4), 45.4, 0.13); [F(petok(j), at, g) for j, (at, g) in enumerate(((45.95, 0.22), (46.55, 0.17), (47.36, 0.24), (47.82, 0.2), (48.24, 0.24), (48.66, 0.2)))]
papan(49.14, (49.4, 49.62, 49.84)); F(kaching(), 50.0, 0.42); kil((50.2, 51.25)); F(ding(96), 51.0, 0.3)
F(swish(0.2), 51.7, 0.3); F(bubblepop(), 52.02, 0.5); F(ombak(1.5, 0.25), 52.05, 0.2); F(camar(), 52.35, 0.26)
F(rel(0.5), 53.82, 0.42); kil((54.1, 54.26, 54.42)); F(gebrak(), 53.9, 0.3)
F(luncur(1500, 320, 0.2), 57.54, 0.3); F(slam(1.0), 57.72, 0.62); F(poof(), 57.76, 0.36); kil((57.84, 58.0)); F(slap(), 58.5, 0.34); tny(58.9, 0.26)
F(swish(0.16), 62.84, 0.28); F(ding(96), 62.92, 0.46); F(twinkle(), 62.98, 0.3)
F(rel(0.5), 65.18, 0.44); F(terompet(), 65.32, 0.34); F(terompet(0.4), 65.8, 0.24); [F(pop(), 65.3 + j * 0.07, 0.3) for j in range(5)]; F(crowd(1.9), 65.35, 0.14); F(applause(1.8), 65.4, 0.16); kil((65.5, 65.66, 65.82)); F(ding(95), 66.24, 0.26)
F(gebrak(), 71.0, 0.5); [F(boing(170, 380, 0.16), 71.08 + j * 0.449, 0.16) for j in range(4)]; kil((71.5, 71.66, 71.82)); F(kriuk(), 72.0, 0.7); F(kriuk(), 72.34, 0.46); F(terompet(0.4), 71.3, 0.18)
kil((74.4, 74.6)); F(shimmer(0.8), 74.78, 0.18)

WORDS = json.loads(re.search(r'export const WORDS: \[string, number, number\]\[\] = (\[.*?\]);', open(f'{P}/story/timeline.ts').read()).group(1))
def ride(v, music, fx, bed=-15.0, sfx=-9.0, want=6.5, cap=11.0):   # rides the effects (and a little the music) down under every spoken word, so each word stays clearly on top
    gf, gm = np.zeros(N), np.zeros(N); k = int(0.045 * SR); ker = np.hanning(2 * k + 1); ker /= ker.sum()
    for _ in range(3):
        F1 = 10 ** (np.convolve(gf, ker, 'same') / 20); M1 = 10 ** (np.convolve(gm, ker, 'same') / 20); bg = music * M1 * 10 ** ((bed - 5.0) / 20) + fx * F1 * 10 ** (sfx / 20)
        for w, a, b in list(WORDS):
            i, j = int(max(0, a - 0.02) * SR), int(min(END, max(b, a + 0.14)) * SR); goal = 4.0 if w == '~' else want; r = 20 * np.log10(np.sqrt(np.mean(v[i:j] ** 2)) + 1e-6) - 20 * np.log10(np.sqrt(np.mean(bg[i:j] ** 2)) + 1e-6)
            if r < goal: i, j = max(0, i - int(0.03 * SR)), min(N, j + int(0.03 * SR)); gf[i:j] = np.maximum(-cap, np.minimum(gf[i:j], gf[i:j].min() - (goal - r))); gm[i:j] = np.maximum(-cap * 0.5, np.minimum(gm[i:j], gm[i:j].min() - (goal - r) * 0.5))
    return music * 10 ** (np.convolve(gm, ker, 'same') / 20), fx * 10 ** (np.convolve(gf, ker, 'same') / 20)
fade = np.ones(N); k = int(0.42 * SR); z = int((END - 0.02) * SR); fade[z - k:z] = np.linspace(1, 0, k) ** 1.4; fade[z:] = 0
nm = lambda x, peak: x / max(1e-9, np.percentile(np.abs(x), 99.95)) * peak   # hard peaks are caught by the limiter of the mix
music, fx = drive(nm(glue(music), 0.72), 0.9) * fade, nm(fx, 0.72) * fade
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{P}/assets/voice.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float); v = np.concatenate([v, np.zeros(max(0, N - len(v)))])[:N]
music, fx = ride(v, music, fx); write(f'{P}/assets/music.wav', music, 0.82); write(f'{P}/assets/sfx.wav', fx, 0.9)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
for i in range(0, len(KS), 4): print('   '.join(f'{k:8s} {SG[k]:5.2f} m {rms(music[int(SG[k] * SR):int(EN[k] * SR)]):6.1f} s {rms(fx[int(SG[k] * SR):int(EN[k] * SR)]):6.1f} v {rms(v[int(SG[k] * SR):int(EN[k] * SR)]):6.1f}' for k in KS[i:i + 4]))
