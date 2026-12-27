import glob, os
os.environ.setdefault('PROJEK', '/home/user/horor-tidur'); os.environ['DETIK'] = '134.8'
exec(open('/root/AI-Skills/ast-toon-world/scripts/audio_contoh/komedi/bunyi_alat.py').read().split('# ------------------------------------------------------------------ building blocks')[0])
exec("def klik(f=2400, d=.03, k=9): return nrm(bp(nz(d), f * .7, min(f * 1.5, 20000)) * ad(d, .0005, k))")
def muat(i, a=0, b=None, ch=1):
    f = i if os.path.exists(str(i)) else glob.glob(f'/tmp/fsd/wav/{i}*.wav')[0]
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
    return x[int(a * SR):int(b * SR) if b else None]
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def lev(x, db): return x * 10 ** (db / 20) / rms(x)                      # to a given rms (dBFS)
def pin(x, a=.03, b=.08):
    x = x.copy(); n, m = int(a * SR), int(b * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def ulang(x, d, xf=.6):                                                    # seamless loop
    n, k = int(d * SR), int(xf * SR); y = np.zeros(n + len(x)); i = 0; w = np.sqrt(np.linspace(0, 1, k)); z = x.copy(); z[:k] *= w; z[-k:] *= w[::-1]
    while i < n: y[i:i + len(z)] += z; i += len(z) - k
    return y[:n]
def cepat(x, r): n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def garis(pts, d=DUR): t = np.arange(int(d * SR)) / SR; return 10 ** (np.interp(t, [p[0] for p in pts], [p[1] for p in pts]) / 20)
def ear(x, sisi, tunda=.00055):                                            # very close to one ear: level + time + shadow
    n = int(tunda * SR); jauh = np.concatenate([np.zeros(n), lp(x, 1500)])[:len(x)] * .32; return np.stack([x, jauh] if sisi < 0 else [jauh, x], 1)
OFF = 89.72
# ---- voice
v = muat('work/v.wav'); v = np.pad(v, (0, max(0, N - len(v))))[:N]
v = hp(v, 75); v = v + .28 * bp(v, 110, 240) - .22 * bp(v, 300, 520) + .35 * hp(v, 3200)
a, b = int(96.18 * SR), int(100.35 * SR); e = np.zeros(N); e[a:b] = 1; e = np.convolve(e[::48], np.ones(60) / 60, 'same').repeat(48)[:N]
def rata(x, tgt, g0=-6, g1=12):                                            # slow ride so every sentence sits equally close
    h = int(.05 * SR); n = len(x) // h; r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)); on = r > 10 ** (-42 / 20); k = np.ones(40); p = np.convolve((r ** 2) * on, k, 'same') / np.maximum(np.convolve(on * 1., k, 'same'), 1); g = np.clip(tgt - 20 * np.log10(np.sqrt(p) + 1e-5), g0, g1); g = np.where(np.convolve(on * 1., np.ones(9), 'same') > 0, g, 0); g = np.convolve(g, np.ones(16) / 16, 'same'); return x * 10 ** (np.interp(np.arange(len(x)), np.arange(n) * h + h / 2, g) / 20)
v = rata(v, -18); normal = v * (1 - e); bis = v * e
bis = hp(bis, 220); bis = bis + .9 * hp(bis, 3500) + .10 * hp(nz(DUR), 3000) * np.convolve(np.abs(bis)[::48], np.ones(20) / 20, 'same').repeat(48)[:N]
gt = np.interp(np.arange(N) / SR, [0, 123.98, 124.25, 126.30, 126.32, 132.32, 132.6, DUR], [1, 1, 0, 0, 1, 1, 0, 0]); normal = normal * gt
V = np.zeros((N + SR * 4, 2)); q = ruang(normal, 1.1, .055, 3200, .022); V[:min(len(q), len(V))] += q[:len(V)]
sway = np.clip((np.arange(N) / SR - 96.2) / 3.6, 0, 1)[:, None]; W = ear(bis, -1) * np.sqrt(1 - sway) + ear(bis, 1) * np.sqrt(sway); V[:N] += W * 1.9 + np.roll(W[:, ::-1], int(.017 * SR), 0) * .10
# ---- beds: fan, room, clock
fan = ulang(lp(muat('350288'), 1100), DUR); fan = lev(fan, -20)
S(0, fan * garis([(0, -60), (.8, -21), (5.5, -20), (9, -24), (11.9, -17), (29, -18), (38, -22), (56, -26), (77, -30), (OFF, -34), (OFF + .015, -200), (100.6, -200), (103, -34), (112, -27), (115.5, -29), (117.5, -90), (120, -200), (DUR, -200)]), 0, -.25)
j = muat('403001'); tik, tok = pin(j[:int(.12 * SR)], .001, .04), None; k0 = int(.95 * SR); k1 = k0 + int(np.argmax(np.abs(j[k0:k0 + int(.3 * SR)]))) - 100; tok = pin(j[k1:k1 + int(.12 * SR)], .001, .04)
tik, tok = lev(tik, -20), lev(tok, -21)
for s in range(0, 128):
    t = .9 + s
    g = np.interp(t, [0, 9, 12, 28, 38, 56, 77.6, 77.7, 100.6, 100.7, 104, 113, 115.6, 117.6, 117.7], [-9, -11, -12, -14, -20, -22, -24, -200, -200, -26, -20, -16, -14, -14, -200])
    if g > -90: S(t, lp(tik if s % 2 == 0 else tok, 5200), g, .35, .5, 1.6)
# ---- S02 static that swells and is cut by the glitch
st = hp(nz(2.6), 700) * .4 + bp(nz(2.6), 1500, 3800); st = st * (.6 + .4 * np.abs(np.interp(np.arange(len(st)), np.arange(0, len(st), 700), R.random(len(st) // 700 + 1)))); S(8.85, lev(st, -20) * np.linspace(0, 1, len(st)) ** 2.2, -9)
for t0 in (11.28, 11.42): z = np.sign(np.sin(TAU * 73 * T(.07))) * .4 + nz(.07); S(t0, lev(pin(z, .002, .01), -20), -4)
# ---- cloth, fingers, clicks
def kain(d, n, seed):
    g = np.random.default_rng(seed); x = bp(nz(d), 350, 5200) * .6 + bp(nz(d), 120, 700); t = T(d); w = np.zeros(len(t))
    for _ in range(n): c = g.uniform(.1, d - .1); w += g.uniform(.3, 1) * np.exp(-((t - c) / g.uniform(.05, .16)) ** 2)
    return lev(pin(x * w, .05, .1), -24)
def ketuk(f=170): return nrm(np.sin(TAU * f * T(.09)) * ad(.09, .001, 9) + .5 * klik(1900, .09, 22))
for t0, d, n, g in ((12.2, 1.5, 6, -4), (14.6, 1.6, 6, -5), (20.4, 1.0, 4, -9), (24.3, 1.1, 5, -7)): S(t0, kain(d, n, int(t0 * 10)), g, -.1, .15, .5)
S(18.35, ketuk(), -20, .15, .1, .3); S(22.72, klik(3100, .03, 10), -19, .3, .2, .4); S(22.76, klik(1500, .03, 10), -23, .3, .2, .4)
for t0, g in ((27.75, -5), (28.2, -2)): S(t0, hp(kain(.55, 6, int(t0 * 7)), 900), g, .75)
S(28.55, ketuk(120), -13, .7); S(28.60, lp(nz(.35), 400) * ad(.35, .01, 6), -24, .5)
S(29.86, ketuk(210), -14)
for i, t0 in enumerate((33.6, 34.5, 35.4)): S(t0, dum := nrm(swp(110, 44, .9, .4) * ad(.9, .003, 5)), -15 + i * 1.5, 0, .3, 1.2); S(t0, lev(pin(bp(nz(.25), 900, 3000) * ad(.25, .002, 8)), -20), -10)
def mainkan(t0, g=0): S(t0, ketuk(190), -13 + g); S(t0 + .05, klik(2300, .04, 9), -16 + g)
mainkan(37.55); mainkan(40.3); mainkan(60.02)
# ---- S05 S06 the recording itself: phone microphone
lofi = lambda x: bp(np.tanh(bp(x, 260, 3300) * 3) / 3, 260, 3300)
rec = lev(lofi(ulang(muat('398820'), 16.2)), -26) + lev(bp(nz(16.2), 900, 3400), -46); S(40.35, pin(rec, .02, .3) * garis([(0, -9), (5.8, -9), (6.6, -9), (7.7, -3), (9.1, -6), (13, -10), (16.2, -16)], 16.2)[:len(rec)], 0)
dk = muat('432996'); x = lofi(lp(dk, 2500)); 
S(42.7, lev(pin(x[int(7.2 * SR):int(13.0 * SR)], .3, .6), -26), 0, 0)
S(48.7, lev(pin(x[int(13.4 * SR):int(20.4 * SR)], .3, .8), -30), -2, 0)
for i in range(11): S(46.95 + i * .1, klik(2600 + 60 * i, .018, 10), -30 + i * .7)
S(48.05, ketuk(150), -14)
# ---- S06 the second breath: wet, heavy, close, wandering between the ears
br = muat('434548'); br = cepat(br, .80); br = lp(hp(br, 140), 6500); wet = bp(nz(len(br) / SR + .01)[:len(br)], 2500, 6500); env = np.convolve(np.abs(br)[::48], np.ones(25) / 25, 'same').repeat(48)[:len(br)]; env = np.pad(env, (0, len(br) - len(env))); blip = np.interp(np.arange(len(br)), np.arange(0, len(br), 1300), (R.random(len(br) // 1300 + 1) > .72) * 1.)
br = br + wet * env * blip * 1.1; br = lev(br, -23)[:int(8.2 * SR)]; tt = np.arange(len(br)) / SR; s = (.5 + .5 * np.sin(TAU * tt / 5.4 - 1.2))[:, None]; B2 = ear(br, -1) * np.sqrt(1 - s) + ear(br, 1) * np.sqrt(s); B2 *= (np.interp(tt, [0, .4, 5.0, 7.2, 8.2], [0, .55, 1.0, 1.0, 0]))[:, None]; S(48.9, B2, 3.0)
# ---- S07
S(56.15, lev(pin(muat('394732', .3, 1.5)), -25), 0, .1, .1, .4)                       # breath in... and held
S(59.62, nrm(swp(900, 420, .10) * ad(.10, .001, 6)), -27, .2, .4, .8)                 # the drop
# ---- S08 nails on wood
kk, gg, ww = muat('10360'), muat('10362'), muat('104008')
for i, (t0, d) in enumerate(((63.38, .5), (64.16, .55), (65.9, .9), (67.0, .9), (68.2, 1.1))):
    src = (kk, gg)[i % 2]; x = pin(cepat(src[int((.25 + .3 * i) * SR):int((.25 + .3 * i + d * .7) * SR)], .7), .01, .18); n = len(x); r = np.zeros(n); g = np.random.default_rng(i); c = 0
    while c < n: r[c] = g.uniform(.5, 1); c += int(SR * g.uniform(.018, .034) * (1 + .7 * c / n))
    y = fftconvolve(r, bp(nz(.02), 500, 2600) * np.exp(-T(.02) * 260))[:n]                       # krek-krek: stick-slip clicks
    S(t0, lev(pin(x, .01, .15), -23) * .8 + lev(pin(y, .003, .12), -21), 1.5 + (i > 1), -.35 + .12 * i, .22, .8)
S(65.8, lev(pin(cepat(ww, .75), .05, .4), -30), -2, -.2, .3, 1.0)
# ---- S09 springs, then the throat that copies his
cr, c2 = muat('394673'), muat('104098')
S(70.72, lev(pin(cepat(cr[int(.7 * SR):int(2.3 * SR)], .78), .03, .3), -21), 1, .15, .25, .9); S(71.3, lev(pin(cepat(c2, .72), .05, .4), -24), 0, .1, .25, .9); S(70.75, lev(lp(nz(1.5), 120) * hump(1.5, .3), -22), 2)
S(75.1, lev(pin(cepat(cr[int(6.0 * SR):int(7.4 * SR)], .8), .03, .3), -23), 0, -.1, .25, .9)
co = muat('399624'); i0 = int(1.02 * SR); bt = pin(co[i0:i0 + int(.80 * SR)], .01, .1); bt = lp(cepat(bt, .74), 3400); bt = lev(bt, -20)
S(73.45, bt, -3.5, .25, .45, 1.8)
for i, (dt, g) in enumerate(((.31, -11), (.62, -16), (.93, -21))): S(73.45 + dt, lp(cepat(bt, 1 - .05 * (i + 1)), 2200 - 400 * i), g - 1, (-.7, .7, -.4)[i], .6, 2.2)
# ---- S10 S11 heart and panting
src = open('story/film.tsx').read(); print('detak', src[src.index('DETAK'):][:160].replace('\n', ' '))
q, iv = 77.7, .92; DT = []
while q < 89.55: DT.append(q); iv = max(.40, iv * .955); q += iv
def degup(k): return nrm(np.sin(TAU * np.cumsum(np.interp(T(.26), [0, .05, .26], [82, 52, 40])) / SR) * ad(.26, .004, 5) + .55 * np.sin(TAU * np.cumsum(np.interp(T(.26), [0, .04, .26], [230, 150, 110])) / SR) * ad(.26, .002, 11) + .4 * bp(nz(.26), 180, 700) * ad(.26, .002, 16)) * k
for t0 in DT:
    u = (t0 - 77.7) / 11.9; g = -13 + 6.5 * u
    if t0 + .2 < OFF: S(t0, degup(1), g); S(t0 + .16 + .06 * (1 - u), degup(.62) , g - 1.5)
pt = muat('434548')[int(1.6 * SR):int(9.5 * SR)]; pt = pin(hp(pt, 250), .3, .1); S(80.3, lev(pt, -30) * np.linspace(.4, 1, len(pt)), 0, .05, .06, .4)
mainkan(OFF - .03, 1)
# ---- music: drone + strings that never resolve
def dron(f, d, seed, bright=500):
    g = np.random.default_rng(seed); t = T(d); y = np.zeros((len(t), 2))
    for r, a in ((1, 1), (1.004, .8), (2.01, .35), (1.498, .28), (3.02, .14), (1.06, .22), (4.02, .34), (5.03, .22), (6.36, .26), (8.05, .14), (9.5, .10)):
        for c in range(2): y[:, c] += a * np.sin(TAU * f * r * (1 + .0008 * c) * t + g.uniform(0, 6) + .6 * np.sin(TAU * g.uniform(.05, .16) * t))
    n = np.stack([bp(nz(d), 60, bright, 1) for _ in range(2)], 1); y = np.tanh(y * .9) * 1.25; return y / 1.6 * (1 + .25 * np.sin(TAU * .11 * t))[:, None] + n * .30
def gesek(fs, d, seed, vib=5.1):                                           # thin cluster of bowed strings
    g = np.random.default_rng(seed); t = T(d); y = np.zeros((len(t), 2))
    for f in fs:
        for c in range(2):
            p = np.cumsum(f * (1 + .004 * np.sin(TAU * (vib + g.uniform(-.6, .6)) * t + g.uniform(0, 6)) + .002 * g.uniform(-1, 1))) / SR; y[:, c] += sum(np.sin(TAU * p * h) / h ** 1.35 for h in range(1, 9))
    y = np.stack([hp(lp(y[:, c], 5200), 300) for c in range(2)], 1); tr = 1 + .35 * np.sin(TAU * 7.3 * t + g.uniform(0, 6)); return y / np.abs(y).max() * tr[:, None]
D1 = dron(41.2, 60.2, 1); D1 *= garis([(0, -60), (3, -24), (18, -17), (26, -14), (33, -10), (42, -11), (48, -8), (59.9, -3), (60.0, -3), (60.2, -3)], 60.2)[:len(D1), None]; k = int((OFF - 29.6) * SR); M(29.6, D1[:k], -6)
A0 = dron(55, 29.6, 2, 300) * garis([(0, -50), (5, -30), (11.2, -21), (11.6, -34), (20, -24), (29.6, -20)], 29.6)[:int(29.6 * SR), None]; M(0, A0, -6)
G1 = gesek((622.3, 659.3, 698.5), OFF - 48.5, 3) * garis([(0, -70), (4, -36), (8, -27), (12, -29), (20, -24), (27, -19), (31, -21), (41.2, -10)], OFF - 48.5)[:int((OFF - 48.5) * SR), None]; M(48.5, G1, 0)
# silence at OFF, then a sub so low it is only felt
sb = np.sin(TAU * 38 * T(8.0)) * (1 + .3 * np.sin(TAU * .4 * T(8.0))); M(92.6, pin(sb, 2.0, .8), -17)
sp = np.stack([bp(nz(8), 180, 900) for _ in range(2)], 1); M(92.6, pin(sp[:, 0], 2.5, .8), -44, -.4)
# S13 dread up to the corner, air out when it is empty
M(101, gesek((233.1, 246.9), 8.0, 4) * (np.interp(T(8.0), [0, 5.5, 7.4, 8.0], [0, .8, 1, 0]) ** 1.6)[:, None], -20); M(101, dron(36.7, 13, 5) * np.interp(T(13), [0, 6, 7.4, 8, 13], [0, 1, 1, .15, 0])[:, None], -14)
S(111.45, lev(pin(muat('399641', 1.10, 1.95), .05, .15), -23), 1, .05, .1, .5)
S(116.6, klik(1300, .03, 9), -26); S(117.36, ketuk(110), -21)
# S14: something under the words while it rises; then nothing; then the glass
M(118.4, dron(34.6, 5.4, 6) * (np.interp(T(5.4), [0, 4.8, 5.4], [0, 1, 0]) ** 1.5)[:, None], -13); M(120.3, gesek((1244.5, 1318.5), 3.5, 7) * (np.interp(T(3.5), [0, 3.1, 3.5], [0, 1, 0]) ** 2)[:, None], -22)
d = 1.06; t = T(d); u = t / d; kaca = sum(np.sin(TAU * np.cumsum(f * (1 + .9 * u ** 2.2)) / SR + i) / (1 + .4 * i) for i, f in enumerate((1370, 2110, 2893, 3987, 5210))); kaca = nrm(kaca + 1.2 * hp(nz(d), 4000)[:len(t)] * u) * u ** 2.6; S(125.27, np.stack([kaca, np.roll(kaca, 21)], 1), -9)
# ---- S15 the sting, exactly on the words
X0 = 126.333; d = 2.4; t = T(d)
br_ = sum(np.sign(np.sin(TAU * np.cumsum(f * (1 - .10 * t / d)) / SR + i)) + .7 * saw(f, d) for i, f in enumerate((36.7, 55.2, 73.8, 77.9, 110.9))); br_ = np.tanh(lp(br_, 1500) * .5) * ad(d, .004, 5.5)
sub = np.sin(TAU * np.cumsum(np.interp(t, [0, .08, .5, d], [120, 52, 38, 30])) / SR) * ad(d, .001, 4.5)
sc_ = muat('391752', .5, 1.7); sc_ = hp(cepat(sc_, 1.35), 900); sc_ = nrm(sc_) * np.exp(-3.2 * np.arange(len(sc_)) / SR)
mt = logam(740, 1.3, 16, 7, 1.0, 5) * .6; hit = nz(.5) * ad(.5, .0005, 10); jr = gesek((1480, 1568, 1661, 1865, 1976, 2217), 1.3, 9, 8) * ad(1.3, .003, 3.6)[:, None]
S(X0, nrm(sub), -2.5); S(X0, nrm(br_), -6, 0, .3, 1.0); S(X0, sc_, -8, .25, .25, .8); S(X0, nrm(mt), -11, -.3, .3, .9); S(X0, nrm(hit), -9, 0, .2, .5); S(X0, jr, -6.5)
f = np.ones(len(S.b)); i = int(127.43 * SR); n = int(1.3 * SR); f[i:i + n] = np.linspace(1, 0, n) ** 2; f[i + n:int(132.7 * SR)] = 0; f[int(133.75 * SR):] = 0; f[int(132.7 * SR):int(133.75 * SR)] = 1; S.b *= f[:, None]
S(132.85, tok, -5, .3, .5, 1.2)
# ---- black silence after OFF: everything except the voice really stops
for B in (S, M): a, b = int((OFF + .10) * SR), int(92.5 * SR); w = int(.03 * SR); B.b[a:a + w] *= np.linspace(1, 0, w)[:, None]; B.b[a + w:b] = 0
a, b = int(123.95 * SR), int(125.25 * SR)
for B in (S, M): w = int(.12 * SR); B.b[a:a + w] *= np.linspace(1, 0, w)[:, None]; B.b[a + w:b] = 0
# ---- mix
for c in range(2): lo = sosfiltfilt(butter(2, 95, 'lowpass', fs=SR, output='sos'), M.b[:, c]); w = np.interp(np.arange(len(lo)) / SR, [0, 40, 60, 78, 90, 92, 101], [.2, .3, .5, .66, .66, .45, .45]); M.b[:, c] -= w * lo
h = np.convolve(np.abs(V[:N].mean(1))[::480], np.ones(20) / 20, 'same'); duck = 10 ** (-3.5 * np.clip(h / .03, 0, 1) / 20); duck = np.interp(np.arange(len(V)), np.arange(len(duck)) * 480, duck); duck[int(126.3 * SR):] = 1
sg, mg = float(os.environ.get('SG', '-3')), float(os.environ.get('MG', '-1.5'))
Y = V * 1.0 + S.b * 10 ** (sg / 20) * duck[:, None] + M.b * 10 ** (mg / 20) * duck[:, None]; Y = Y[:N]
np.save('/tmp/stems.npy', np.stack([V[:N], S.b[:N] * 10 ** (sg / 20), M.b[:N] * 10 ** (mg / 20)]).astype(np.float32))
wavfile.write('work/pra.wav', SR, (Y / max(1, np.abs(Y).max()) ).astype(np.float32)); print('puncak', np.abs(Y).max().round(2))
