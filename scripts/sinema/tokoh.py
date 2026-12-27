"""tokoh.py [korban] [hantu]: bake the two heads (bust, close-up quality) with facial morphs into engine/public/kit_horor/*.bin"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from orang import *; from helai import *; from tekstur import fbm
OUT = Path(__file__).resolve().parents[2] / 'engine/public/kit_horor'
LR = lambda d: {k.replace('*', a): v for k, v in d.items() for a in (('l', 'r') if '*-' in k else ('Left', 'Right') if '*' in k else ('',))}
KORBAN = LR({'macrodetails/asian-male-young': 1, 'macrodetails/universal-male-young-averagemuscle-averageweight': .6, 'macrodetails/universal-male-young-averagemuscle-minweight': .4, 'head/head-fat-decr': .35, 'head/head-oval': .5, 'eyes/*-eye-bag-incr': .9, 'eyes/*-eye-bag-out': .4,
    'nose/nose-width1-decr': .3, 'nose/nose-hump-incr': .15, 'cheek/*-cheek-volume-decr': .45, 'mouth/mouth-scale-horiz-incr': .1, 'chin/chin-width-decr': .15, 'eyebrows/eyebrows-trans-down': .15})
HANTU = LR({'macrodetails/asian-female-old': .55, 'macrodetails/asian-male-old': .45, 'macrodetails/universal-female-old-minmuscle-minweight': 1, 'head/head-fat-decr': 1.2, 'cheek/*-cheek-volume-decr': 1.5, 'cheek/*-cheek-bones-incr': 1.0, 'cheek/*-cheek-inner-decr': 1.0, 'eyes/*-eye-scale-incr': 1.15,
    'eyes/*-eye-push1-in': 1.0, 'head/head-scale-vert-incr': .5, 'chin/chin-height-incr': .6, 'chin/chin-width-decr': .6, 'nose/nose-scale-depth-decr': .5, 'nose/nose-width2-decr': .8, 'nose/nose-point-width-decr': .8, 'mouth/mouth-scale-horiz-incr': 1.0, 'forehead/forehead-temple-decr': .8, 'neck/neck-scale-horiz-decr': .8, 'mouth/mouth-lowerlip-volume-decr': 1, 'mouth/mouth-upperlip-volume-decr': 1})

def bola(o, P, sisi):
    v = P[np.unique(o.F[o.G[f'helper-{sisi}-eye']])]; c = (v.min(0) + v.max(0)) / 2; return c, np.linalg.norm(v - c, axis=1).max()
def masker(o):
    """per base vertex: lip, dark circle under / around the eye, eyebrow, scalp"""
    V = o.V; n = len(V); W = o.W; u = o.urut; lip = W[:, [i for i, b in enumerate(u) if b.startswith('oris')]].sum(1)
    d = np.abs(target('expression/units/asian/mouth-eversion')).sum(1); lip = np.clip(d / (d.max() * .35), 0, 1)
    lk = np.zeros(n)
    for s in 'LR':
        c = o.kepala('eye.' + s); q = (V - c) * [1, 1.15, .8] + [0, .13, 0]; lk = np.maximum(lk, np.exp(-(np.linalg.norm(q, axis=1) / .30) ** 4) * (V[:, 2] > .6))
    return np.stack([lip, lk], 1)
def kepala(nama, bentuk, rot, dasar_muka, morf, ymin, lv=2, ubah=None, gigi=True, maxlengan=.8):
    o = Orang(bentuk); B = np.concatenate([o.G['body']]); c = o.V[o.F].mean(1); wk = [i for i, b in enumerate(o.urut) if 'arm' in b or 'finger' in b or 'wrist' in b]
    lengan = o.W[:, wk].sum(1)[o.F].mean(1); keep = B[(c[B, 1] > ymin) & (lengan[B] < maxlengan)]; idx, F = ambil(o.F, keep); S, Q = halus_n(F, len(idx), lv); T = tri(Q); M = masker(o)
    ub = ubah or (lambda o, P, k: P); P0 = ub(o, o.pose(rot, muka=dasar_muka), 'dasar'); X = S @ P0[idx]; N = normal(X, T); extra = []
    A = {'pos': X, 'nor': N, 'rest': S @ (o.V[idx] * .1), 'mask': S @ M[idx], 'idx': T}
    if gigi:
        for g, k in (('helper-upper-teeth', 'gigia'), ('helper-lower-teeth', 'gigib'), ('helper-tongue', 'lidah')):
            i2, F2 = ambil(o.F, o.G[g]); S2, Q2 = halus_n(F2, len(i2), 2); T2 = tri(Q2); Y = S2 @ P0[i2]; A[k + '_pos'], A[k + '_nor'], A[k + '_idx'] = Y, normal(Y, T2), T2; extra.append((Y, T2)); A[k + '_rest'] = S2 @ (o.V[i2] * .1)
    A['ao'] = ao(X, N, T, extra, 96, .12)
    eye = {}
    for s, h in (('l', 'L'), ('r', 'R')): e, r = bola(o, P0, s); eye[s] = [*e, r]
    A['mata'] = np.array([eye['l'], eye['r']]); sel = {}
    for k, (r2, m2) in morf.items():
        rr = dict(rot); [rr.__setitem__(b, np.asarray(rr.get(b, (0, 0, 0))) + v) for b, v in r2.items()]; mm = dict(dasar_muka); [mm.__setitem__(b, mm.get(b, 0) + v) for b, v in m2.items()]
        P = ub(o, o.pose(rr, muka=mm), k); Y = S @ P[idx]; A['m_' + k] = Y - X; A['n_' + k] = normal(Y, T) - N; sel[k] = P
        if gigi and k in ('buka', 'takut', 'seringai'):
            i2, F2 = ambil(o.F, o.G['helper-lower-teeth']); S2, _ = halus_n(F2, len(i2), 2); A['gigib_m_' + k] = S2 @ (P - P0)[i2]
    A['kepala'] = np.array([o.titik(o.kepala('head'), 'head'), o.titik(o.kepala('head') + [0, 1, 0], 'head'), o.titik(o.kepala('head') + [0, 0, 1], 'head')])
    return o, P0, A, (X, N, T, S, idx)
def gabung(L):
    o = {k: [] for k in L[0]}; n = 0
    for m in L:
        for k in o: o[k].append(m[k] + n if k == 'idx' else m[k])
        n += len(m['pos'])
    return {k: np.concatenate(v) for k, v in o.items()}
def gigi(o, P, atas, hantu=False, seed=3):
    """single teeth along the arch of the MakeHuman helper teeth. mask.x = towards the gum"""
    v = P[np.unique(o.F[o.G['helper-upper-teeth' if atas else 'helper-lower-teeth']])]; a, b = v.min(0), v.max(0); cx = (a[0] + b[0]) / 2; hw = (b[0] - a[0]) / 2 * ((1.0 if atas else .86) if hantu else .94 if atas else .84); zf, zb = b[2] - ((.0012 if atas else .0030) if hantu else 0 if atas else .002), a[2]; dep = zf - zb; r = np.random.default_rng(seed); T = []
    W = np.array([8.4, 6.6, 7.6, 7.0, 6.8, 9.5, 9]) if atas else np.array([5.4, 5.9, 6.8, 7, 7, 10, 9]); W = W / 1000; t = np.linspace(0, np.pi / 2 * .98, 400); C = np.stack([hw * np.sin(t) ** .85, zf - dep * (1 - np.cos(t) ** .9)], 1); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; W = W * (L[-1] / W.sum()); c = np.cumsum(W) - W / 2
    yg = (a[1] + .0128 if atas else b[1] - .0112) if hantu else (a[1] + .0112 if atas else b[1] - .0098); nu, nv = 25, 25; u, w = np.meshgrid(np.linspace(0, 2 * np.pi, nu), np.linspace(0, 1, nv)); j = np.arange((nv - 1) * nu).reshape(nv - 1, nu)[:, :-1].ravel(); I = np.r_[np.stack([j, j + 1, j + nu], 1), np.stack([j + 1, j + nu + 1, j + nu], 1)]
    for sx in (1, -1):
        for i in range(7 if not hantu else 6 if atas else 5):
            x = np.interp(c[i], L, C[:, 0]); z = np.interp(c[i], L, C[:, 1]); tx = np.interp(c[i] + .0005, L, C[:, 0]) - np.interp(c[i] - .0005, L, C[:, 0]); tz = np.interp(c[i] + .0005, L, C[:, 1]) - np.interp(c[i] - .0005, L, C[:, 1]); q = np.hypot(tx, tz); tx, tz = tx / q, tz / q
            H = ([10.6, 9.4, 10.6, 8.6, 8.2, 7.6, 7] if atas else [8.8, 9, 10.2, 8.6, 8, 7.4, 7])[i] / 1000 * (1.38 if hantu else 1) * (1 + (.12 if hantu else .02) * r.normal()); wd = W[i] * .5 * (.99 if not hantu else .84 + .08 * r.random()); th = (3.2 if i < 3 else 4.2) / 1000; e = 2.6 if i < 3 else 2.4
            prof = (.80 + .20 * np.sin(np.pi * np.clip(w * .62 + .30, 0, 1))) * np.clip(1 - np.clip((w - .86) / .14, 0, 1) ** 2.6, 0, 1) ** .5; tip = (1 - .5 * w ** 1.4) if i < 3 else (1 - .12 * w); cu, su = np.cos(u), np.sin(u); X = np.sign(cu) * np.abs(cu) ** (2 / e) * wd * prof * (1 - (.32 * w if i == 2 else .05 * (1 - w))); Z = np.sign(su) * np.abs(su) ** (2 / e) * th * prof * tip
            Y = -w * H * (1 if atas else -1); lean = (.10 * w * H) * (1 if atas else .6); an = r.normal() * (.10 if hantu else .02); X, Y = X * np.cos(an) - Y * np.sin(an), X * np.sin(an) + Y * np.cos(an); nx, nz = -tz, tx
            if nz < 0: nx, nz = -nx, -nz
            Z = Z + lean + r.normal() * (.0006 if hantu else .0001); px = x + X * tx + Z * nx; pz = z - .002 + X * tz + Z * nz; Q = np.stack([cx + sx * px, yg + Y, pz], -1).reshape(-1, 3); J = I if (sx > 0) == atas else I[:, ::-1]; n = normal(Q, J)
            if ((n * (Q - Q.mean(0))).sum()) < 0: J = J[:, ::-1]; n = -n
            T.append({'pos': Q, 'nor': n, 'mask': np.stack([1 - w, np.full_like(w, r.random())], -1).reshape(-1, 2), 'idx': J})
    m = gabung(T)
    # gum: a soft ridge behind the roots
    s = np.linspace(-1, 1, 81) * (.72 if hantu else 1); q = np.abs(s) * L[-1]; gx = np.sign(s) * np.interp(q, L, C[:, 0]); gz = np.interp(q, L, C[:, 1]); a2 = np.linspace(0, 2 * np.pi, 17); G = np.stack([cx + gx[:, None] * (1 + .05 * np.cos(a2)), yg + (.0035 * np.sin(a2) + .0016) * (1 if atas else -1) + 0 * gx[:, None], gz[:, None] - .003 + .0042 * np.cos(a2)], -1).reshape(-1, 3)
    j = (np.arange(80)[:, None] * 17 + np.arange(16)).ravel(); J = np.r_[np.stack([j, j + 17, j + 1], 1), np.stack([j + 1, j + 17, j + 18], 1)]; n = normal(G, J); cc = np.stack([cx + gx, np.full(81, yg), gz - .003], 1).repeat(17, 0)
    if ((G - cc) * n).sum() < 0: J = J[:, ::-1]; n = -n
    return gabung([m, {'pos': G, 'nor': n, 'mask': np.tile([[3., .5]], (len(G), 1)), 'idx': J}])
def bulu_mata(o, P, seed=5, pj=1.0):
    """lash strands from the helper lash strips: root edge (near the lid) -> tip edge"""
    r = np.random.default_rng(seed); body = cKDTree(o.V[np.unique(o.F[o.G['body']])]); L = []
    for s in 'lr':
        for k in (1, 2):
            F = o.F[o.G[f'helper-{s}-eyelashes-{k}']]; dv = body.query(o.V)[0]
            for f in F:
                f = [f[i] for i in range(4)]; e = [dv[f[i]] + dv[f[(i + 1) % 4]] for i in range(4)]; i = int(np.argmin(e)); A, B, C_, D_ = (P[f[(i + q) % 4]] for q in range(4)); n = 7 if k == 1 else 2
                for t in (np.arange(n) + r.random(n) * .8) / n: a, b = A + (B - A) * t, D_ + (C_ - D_) * t; b = a + (b - a) * pj * (.7 + .5 * r.random()); L.append(a + (b - a) * np.linspace(0, 1, 5)[:, None])
    return np.array(L)
def rambut_kepala(o, X, N, T, R0, panjang, arah, bobot, n, k, seed=1, gumpal=900, jarak=.0012, kaku=.5, berat=.3, acak=.35, sisir=.25, ombak=0, rapat=.55):
    """strands grown from the scalp: direction = mix(normal, arah(rest)), clumped, gravity, kept outside the skin"""
    r = np.random.default_rng(seed); t, b = tebar(X, T, bobot, n, seed); P, Nn = akar(X, N, T, t, b); q = (R0[T[t]] * b[..., None]).sum(1); L = panjang(q, r); d = arah(q); d /= np.linalg.norm(d, axis=1, keepdims=True); tree = cKDTree(X)
    g = r.integers(0, n, gumpal); gi = cKDTree(P[g]).query(P)[1]; gd = r.normal(size=(gumpal, 3)) * acak; D = Nn * kaku + d + gd[gi] + r.normal(size=(n, 3)) * .10; D /= np.linalg.norm(D, axis=1, keepdims=True); out = [P.copy()]; st = L / (k - 1); p = P.copy()
    for i in range(1, k):
        p = p + D * st[:, None]; c = P[g][gi] + (p - P); dd, j = tree.query(p); h = ((p - X[j]) * N[j]).sum(1); near = dd < .03; push = np.where(near & (h < jarak + .0015 * i / k), jarak + .0015 * i / k - h, 0); p = p + N[j] * push[:, None]; out.append(p.copy()); D = D + np.array([0, -berat, 0]) / k * 3 + d * sisir + gd[gi] * .12; D /= np.linalg.norm(D, axis=1, keepdims=True)
    O = np.stack(out, 1)
    if ombak: ph, fr = r.random((gumpal, 3)) * 6.283, 1.5 + 2.5 * r.random((gumpal, 3)); tt = np.linspace(0, 1, k); O = O + (np.sin(fr[gi][:, None] * tt[None, :, None] * 6.283 + ph[gi][:, None]) - np.sin(ph[gi])[:, None]) * (ombak * tt[None, :, None] ** .8) * [1, .2, 1]
    G = O[g][gi]; w = np.linspace(0, 1, k)[None, :, None] ** 1.2 * rapat; O = O * (1 - w) + G * w + (P - P[g][gi])[:, None] * w * .35; return O, P
def D(k, a): return LR({k: a})
def buang(A, d, extra=()):
    """drop the hidden skin (d < 0) from the pack"""
    k = (d[A['idx']] >= 0).any(1); u, inv = np.unique(A['idx'][k], return_inverse=True); n = len(d)
    for q in [q for q in A if q in ('pos', 'nor', 'rest', 'mask', 'ao') or q[:2] in ('m_', 'n_')]: A[q] = A[q][u]
    A['idx'] = inv.reshape(-1, 3)
def pinggir(q, depan, pelipis, telinga, tengkuk):
    """hairline: signed height above the line, by the angle around the head (rest metres)"""
    th = np.degrees(np.abs(np.arctan2(q[:, 0], q[:, 2] - .045))); y = np.interp(th, [0, 28, 48, 62, 78, 100, 130, 180], [depan, depan + .002, depan - .012, pelipis, telinga - .01, telinga, (telinga + tengkuk) / 2, tengkuk]); return q[:, 1] - y
def kuping(o): return np.clip(sum((lambda d: d / d.max())(np.abs(target(f'ears/{s}-ear-rot-forward')).sum(1)) for s in 'lr') * 1.6 - .5, 0, 1)
def alis(o, X, N, T, R0, S, idx, morf_X, n=520, tebal=1.0, seed=8):
    r = np.random.default_rng(seed); out, mo = [], {k: [] for k in morf_X}
    for sx, h in ((1, 'L'), (-1, 'R')):
        e = o.kepala('eye.' + h) * .1; q = (R0 - e) * [sx, 1, 1]; u = np.clip((q[:, 0] + .018) / .046, 0, 1); yc = .0205 + .0065 * np.sin(np.clip(u, 0, 1) * np.pi * .72) - .004 * np.clip(u - .7, 0, 1) / .3; wd = .0044 * (1 - .65 * np.clip((u - .35) / .65, 0, 1)) * tebal
        w = ((q[:, 0] > -.018) & (q[:, 0] < .030) & (R0[:, 2] > .08)) * np.exp(-((q[:, 1] - yc) / wd) ** 4); t, b = tebar(X, T, w + 1e-9, n, seed); P, Nn = akar(X, N, T, t, b); uu = (u[T[t]] * b).sum(1); d = np.stack([sx * (.25 + .95 * uu), .85 - 1.15 * uu, -.25 * uu], 1) + r.normal(size=(n, 3)) * .16; L = (.0055 + .004 * r.random(n)) * (1 - .25 * uu)
        s = np.linspace(0, 1, 5); A = P[:, None] + (d / np.linalg.norm(d, axis=1, keepdims=True))[:, None] * (L[:, None] * s)[..., None] + Nn[:, None] * (.0016 * np.sin(s * np.pi * .8) + .0002)[None, :, None]; out.append(A)
        for k, Y in morf_X.items(): mo[k].append(A + ((Y - X)[T[t]] * b[..., None]).sum(1)[:, None])
    return np.concatenate(out), {k: np.concatenate(v) for k, v in mo.items()}
def kaos(o, X, N, T, R0, garis, tebal=.006, seed=2):
    """tee over the bust: the skin below the neckline pushed out, folds, thick ribbed collar"""
    J, ln, X, N, q = potong(T, garis(R0), X, N, R0); F1 = fbm(256, 2, 14, 1.4, (1, .45), 71); F2 = fbm(256, 4, 22, 1.2, (.5, 1), 72); samp = lambda F, a, b: nd_map(F, a * 256 / .5, b * 256 / .5)
    f = samp(F1, q[:, 0] + q[:, 1] * .6, q[:, 1] + q[:, 2]) + .6 * samp(F2, q[:, 0] - q[:, 1] * .5, q[:, 1]); f = np.sign(f) * np.abs(f) ** 1.2; amp = np.clip(-ln / .05, 0, 1); rib = np.clip(1 + ln / .017, 0, 1)
    n0 = N; Y = X + n0 * (tebal + .0040 * (f + .6) * amp + .0012 * (ln > -.017))[:, None]; n = normal(Y, J); E = np.r_[J[:, [0, 1]], J[:, [1, 2]], J[:, [2, 0]]]; m = len(Y); B = E[~np.isin(E[:, 0] * m + E[:, 1], E[:, 1] * m + E[:, 0])]; bi = np.unique(B); mp = np.full(m, -1); mp[bi] = np.arange(len(bi)) + m; Yb = Y[bi] - n0[bi] * (tebal * .95); J = np.r_[J, np.c_[B[:, 1], B[:, 0], mp[B[:, 0]]], np.c_[B[:, 1], mp[B[:, 0]], mp[B[:, 1]]]]
    Y = np.r_[Y, Yb]; n = np.r_[n, n[bi]]; q = np.r_[q, q[bi]]; th = np.arctan2(q[:, 0], q[:, 2]) * .12; return {'pos': Y, 'nor': n, 'uv': np.stack([q[:, 0] + q[:, 2] * .5, q[:, 1]], 1) * 5, 'bump': np.r_[rib, rib[bi]] * 1., 'idx': J}
def nd_map(F, a, b):
    from scipy import ndimage as nd; return nd.map_coordinates(F, [a % 255, b % 255], order=1, mode='wrap')
def pasang(A, pre, L, w, ao=None, morf={}):
    q = pita(L, w, ao); A.update({pre + k: v for k, v in q.items()})
    for k, Y in morf.items(): A[pre + 'm_' + k] = pita(Y, w)['pos'] - q['pos']
MX = lambda A: {k[2:]: A['pos'] + A[k] for k in A if k.startswith('m_')}
def korban(rot={}, ymin=3.7, maxl=.8, nama='korban.bin', leher2=None):
    dasar = {**D('*InnerBrowUp', .3), **D('*UpperLidOpen', .25), 'JawDrop': .03}
    morf = {'tutup': ({}, {**D('*UpperLidClosed', 1.05), **D('*UpperLidOpen', -.25), **D('*LowerLidUp', .25)}), 'lebar': ({}, {**D('*UpperLidOpen', .95), **D('*InnerBrowUp', .7), **D('*OuterBrowUp', .45)}),
            'buka': ({}, {'JawDrop': .42, 'UpperLipUp': .15, 'lowerLipDown': .15}), 'takut': ({}, {**D('Mouth*PullSide', .35), **D('Mouth*Platysma', .5), **D('Mouth*PullDown', .3), 'JawDrop': .22, **D('*BrowDown', .25)})}
    o, P0, A, (X, N, T, S, idx) = kepala('korban', KORBAN, rot, dasar, morf, ymin, maxlengan=maxl); R0 = A['rest']; J = A['gigib_m_buka'].mean(0), A['gigib_m_takut'].mean(0)
    for k, at in (('gigia', True), ('gigib', False)):
        g = gigi(o, P0, at)
        for q in [q for q in A if q.startswith(k + '_')]: del A[q]
        A.update({f'{k}_{q}': v for q, v in g.items()})
    for q, d in zip(('buka', 'takut'), J): A['gigib_m_' + q] = np.tile(d, (len(A['gigib_pos']), 1))
    ku = S @ kuping(o)[idx]; h = pinggir(R0, .770, .735, .700, .640); w = np.clip(h / .006 + .3, 0, 1) * (ku < .15) * (R0[:, 1] > .6); A['mask'] = np.c_[A['mask'], np.clip(h / .012 + .5, 0, 1) * (ku < .15) * (R0[:, 1] > .6)]
    top = lambda q: np.clip((q[:, 1] - .755) / .04, 0, 1); pj = lambda q, r: (.012 + .040 * top(q) + .012 * np.clip((q[:, 2] - .08) / .05, 0, 1) * top(q)) * (.7 + .5 * r.random(len(q)))
    def ar(q): c = np.array([.012, .80, -.02]); d = q - c; d[:, 1] -= .035; d = d + np.array([.25, 0, .35]) * .1 * top(q)[:, None]; return d * 6
    H, _ = rambut_kepala(o, X, N, T, R0, pj, ar, w, 26000, 7, gumpal=1500, kaku=.75, berat=.45, acak=.42); pasang(A, 'r_', H, np.full(len(H), .00016) * np.random.default_rng(1).uniform(.8, 1.4, len(H)), np.tile(np.linspace(.25, 1, 7) ** .7, (len(H), 1)))
    B, Bm = alis(o, X, N, T, R0, S, idx, MX(A), 620, 1.15); m0 = bulu_mata(o, P0); mk = {}
    for k, (r2, m2) in morf.items(): mm = dict(dasar); [mm.__setitem__(b, mm.get(b, 0) + v) for b, v in m2.items()]; mk[k] = bulu_mata(o, o.pose(rot, muka=mm))
    pasang(A, 'a_', np.concatenate([B, m0]), np.r_[np.full(len(B), .00013), np.full(len(m0), .00009)], None, {k: np.concatenate([Bm[k], mk[k]]) for k in mk})
    leher = lambda q: q[:, 1] - (.590 - .050 * np.clip((q[:, 2] - .01) / .10, -1, 1)); lh = leher2(o, leher) if leher2 else leher; g = kaos(o, X, N, T, R0, lh); buang(A, lh(R0) + .03); A.update({'k_' + k: v for k, v in g.items()})
    A['rnor'] = S @ np.zeros((len(idx), 3)) if False else None; A.pop('rnor'); simpan(OUT / nama, **A); return o, P0, A
def hantu():
    """eyeless: sockets pushed in and black, grin torn wide, long wet strands"""
    dasar = {**D('*UpperLidOpen', 1.35), **D('*InnerBrowUp', .9), **D('Mouth*PullSide', .75), **D('Mouth*PullUp', .55), 'JawDrop': .30, 'UpperLipUp': .55, 'lowerLipDown': .35, 'NasolabialDeepener': .5}
    morf = {'seringai': ({}, {'JawDrop': .40, **D('Mouth*PullUp', .15), 'UpperLipUp': .1}), 'datar': ({}, {**D('Mouth*PullSide', -.7), **D('Mouth*PullUp', -.55), 'JawDrop': -.28, 'UpperLipUp': -.5, 'lowerLipDown': -.3})}
    def ub(o, P, k):
        P = P.copy(); q = o.V
        for s in 'LR':
            c = o.kepala('eye.' + s); d = np.linalg.norm((q - c) * [.95, 1.0, .75], axis=1); w = np.exp(-(d / .42) ** 4) * (q[:, 2] > .55); P[:, 2] -= .010 * w; P[:, 1] += .0035 * w * np.sign(q[:, 1] - c[1]) * np.clip(np.abs(q[:, 1] - c[1]) / .12, 0, 1)
        g = 0 if k == 'datar' else 1.25 if k == 'seringai' else 1; mc = o.V[np.unique(o.F[o.G['helper-upper-teeth']])]; my = mc[:, 1].min(); mz = mc[:, 2].max(); x = q[:, 0]; d = np.sqrt(((np.abs(x) - .30) / .34) ** 2 + ((q[:, 1] - my) / .42) ** 2 + ((q[:, 2] - mz + .15) / .55) ** 2); w = np.exp(-d ** 2.5) * np.clip(np.abs(x) / .16, 0, 1) ** 1.3 * g
        P[:, 0] += np.sign(x) * .0125 * w; P[:, 1] += .0085 * w; P[:, 2] -= .0075 * w
        return P
    o, P0, A, (X, N, T, S, idx) = kepala('hantu', HANTU, {}, dasar, morf, 3.7, ubah=ub); R0 = A['rest']; J = A['gigib_m_seringai'].mean(0); O0 = o.V * .1
    for k, at in (('gigia', True), ('gigib', False)):
        g = gigi(o, P0, at, True, 4 + at)
        for q in [q for q in A if q.startswith(k + '_')]: del A[q]
        A.update({f'{k}_{q}': v for q, v in g.items()})
    A['gigib_m_seringai'] = np.tile(J, (len(A['gigib_pos']), 1)); m2 = np.zeros(len(R0))
    for s in 'LR': c = o.kepala('eye.' + s) * .1; d = np.linalg.norm((R0 - c) * [.92, 1.05, .8] + [0, .001, 0], axis=1); m2 = np.maximum(m2, np.clip((.0285 - d) / .013, 0, 1) ** .8 * (R0[:, 2] > .05))
    A['mask'] = np.c_[A['mask'][:, 0], np.clip(A['mask'][:, 1] * 1.0, 0, 1), np.clip(m2 * 1.25, 0, 1.22)]
    ku = S @ kuping(o)[idx]; ey = o.kepala('eye.L')[1] * .1; tp = R0[:, 1].max() - ey; h = pinggir(R0, *[ey + tp * v for v in (.66, .38, .02, -.6)]); w = np.clip(h / .006 + .3, 0, 1) * (ku < .15) * (R0[:, 1] > .6); A['mask'][:, 2] = np.maximum(A['mask'][:, 2], np.clip(h / .012 + .5, 0, 1) * (ku < .15) * (R0[:, 1] > .6)); r0 = np.random.default_rng(5)
    def pj(q, r): return .42 + .16 * r.random(len(q))
    def ar(q): sx = np.where(q[:, 0] + .004 * np.sin(q[:, 2] * 200) > .004, 1., -1.); return np.stack([sx * 1.15, -.55 + 0 * sx, -.15 + .9 * np.clip(q[:, 2] / .1, -1, 1) * (1 - np.clip((np.abs(q[:, 0]) - .02) / .04, 0, 1)) * .4], 1)
    H, P = rambut_kepala(o, X, N, T, R0, pj, ar, w, 14000, 34, seed=3, gumpal=300, kaku=.35, berat=5.0, acak=.13, jarak=.0016, sisir=.0, ombak=.011, rapat=.86)
    pasang(A, 'r_', H, np.full(len(H), .00022) * r0.uniform(.7, 1.5, len(H)), np.tile(np.linspace(.3, 1, 34) ** .5, (len(H), 1)))
    simpan(OUT / 'hantu.bin', **A); return o, P0, A
if __name__ == '__main__':
    for k in sys.argv[1:] or ['korban', 'hantu']: globals()[k]()
