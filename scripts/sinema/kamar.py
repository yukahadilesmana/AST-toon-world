"""kamar.py: the bedroom. World metres, y up. Room x -1.0..2.2, z -1.9..1.9, h 2.7; bed along the left wall, head at -z. Per material one merged mesh with uv in metres and baked occlusion"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from tokoh import *
G = {}
def tambah(mat, V, T, uv, N=None):
    T = np.asarray(T); G.setdefault(mat, []).append({'pos': np.asarray(V, float), 'nor': normal(V, T) if N is None else N, 'uv': np.asarray(uv, float), 'idx': T})
def kotak(mat, lo, hi, b=.004, seg=.05, serat=None, geser=(0, 0), skala=1.0, putar=None, pusat=None):
    """rounded box; serat = axis of the wood grain (0 1 2): texture v runs along it"""
    lo, hi = np.array(lo, float), np.array(hi, float); b = min(b, (hi - lo).min() / 2.01); L = []
    for ax in range(3):
        a1, a2 = (ax + 1) % 3, (ax + 2) % 3; g = lambda a: np.unique(np.r_[lo[a], lo[a] + b * .3, lo[a] + b * .65, np.linspace(lo[a] + b, hi[a] - b, max(2, int((hi[a] - lo[a]) / seg) + 1)), hi[a] - b * .65, hi[a] - b * .3, hi[a]]); u, v = g(a1), g(a2); U, W = np.meshgrid(u, v, indexing='ij'); n1, n2 = U.shape
        for s in (0, 1):
            P = np.zeros((n1 * n2, 3)); P[:, ax] = (lo, hi)[s][ax]; P[:, a1] = U.ravel(); P[:, a2] = W.ravel(); c = np.clip(P, lo + b, hi - b); d = P - c; q = np.linalg.norm(d, axis=1, keepdims=True); N = d / np.maximum(q, 1e-9); P = c + N * b
            i = (np.arange(n1 - 1)[:, None] * n2 + np.arange(n2 - 1)).ravel(); T = np.r_[np.c_[i, i + n2, i + n2 + 1], np.c_[i, i + n2 + 1, i + 1]]; T = T if s else T[:, ::-1]; e = [a1, a2]
            if serat == a1: e = [a2, a1]
            if serat == ax: e = [a1, a2]
            uv = np.stack([P[:, e[0]] + geser[0] + .37 * ax, P[:, e[1]] + geser[1]], 1) * skala; L.append({'pos': P, 'nor': N, 'uv': uv, 'idx': T})
    m = gabung(L)
    if putar is not None: c = np.array(pusat if pusat is not None else (lo + hi) / 2); m['pos'] = putar.apply(m['pos'] - c) + c; m['nor'] = putar.apply(m['nor'])
    G.setdefault(mat, []).append(m); return m
def tabung(mat, a, b, r, r2=None, n=32, seg=.03, uvs=1.):
    a, b = np.array(a, float), np.array(b, float); r2 = r if r2 is None else r2; d = b - a; L = np.linalg.norm(d); d /= L; u = np.cross(d, [0, 1, 0] if abs(d[1]) < .9 else [1, 0, 0]); u /= np.linalg.norm(u); w = np.cross(d, u); e = min(r, .003, L / 3); pr = [(0, 0), (0, r - e), (e * .3, r - e * .3), (e, r)] + [(t, r + (r2 - r) * t / L) for t in np.linspace(e, L - e, max(2, int(L / seg)))[1:]] + [(L - e * .3, r2 - e * .3), (L, r2 - e), (L, 0)]; th = np.linspace(0, 2 * np.pi, n + 1); P = np.concatenate([a + d * h + (np.outer(np.cos(th), u) + np.outer(np.sin(th), w)) * q for h, q in pr]); m = n + 1; i = (np.arange(len(pr) - 1)[:, None] * m + np.arange(n)).ravel(); T = np.r_[np.c_[i, i + 1, i + m + 1], np.c_[i, i + m + 1, i + m]]
    N = normal(P, T); c = a + np.outer((P - a) @ d, d)
    if ((P - c) * N).sum() < 0: T = T[:, ::-1]; N = -N
    tambah(mat, P, T, np.stack([np.tile(th * r, len(pr)), np.repeat([h for h, _ in pr], m)], 1) * uvs, N)
def bidang(mat, o, u, v, nu, nv, sk=1.0):
    o, u, v = (np.array(x, float) for x in (o, u, v)); a, b = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); P = o + a.reshape(-1, 1) * u + b.reshape(-1, 1) * v; i = (np.arange(nu - 1)[:, None] * nv + np.arange(nv - 1)).ravel(); T = np.r_[np.c_[i, i + nv, i + nv + 1], np.c_[i, i + nv + 1, i + 1]]; tambah(mat, P, T, np.stack([a.ravel() * np.linalg.norm(u), b.ravel() * np.linalg.norm(v)], 1) * sk)
X0, X1, Z0, Z1, HT = -1.0, 2.2, -1.9, 1.9, 2.7; BX = (-.94, .26); BZ = (-1.84, .22); YM = .53
def ruang():
    s = .025; n = lambda L: int(L / s) + 1; bidang('lantai', [X0, 0, Z1], [X1 - X0, 0, 0], [0, 0, Z0 - Z1], n(3.2), n(3.8)); bidang('tembok', [X0, HT, Z0], [X1 - X0, 0, 0], [0, 0, Z1 - Z0], n(3.2), n(3.8), .5)
    bidang('tembok', [X0, 0, Z0], [X1 - X0, 0, 0], [0, HT, 0], n(3.2), n(2.7), .5); bidang('tembok', [X1, 0, Z1], [X0 - X1, 0, 0], [0, HT, 0], n(3.2), n(2.7), .5); bidang('tembok', [X1, 0, Z0], [0, 0, Z1 - Z0], [0, HT, 0], n(3.8), n(2.7), .5)
    for z0, z1, y0, y1 in ((Z0, -.95, 0, HT), (.15, Z1, 0, HT), (-.95, .15, 0, 1.05), (-.95, .15, 2.15, HT)): bidang('tembok', [X0, y0, z1], [0, 0, z0 - z1], [0, y1 - y0, 0], n(z1 - z0), n(y1 - y0), .5)
    for a, b in (((X0, 0, Z0), (X1, .09, Z0 + .014)), ((X0, 0, Z1 - .014), (X1, .09, Z1)), ((X0, 0, Z0), (X0 + .014, .09, Z1)), ((X1 - .014, 0, Z0), (X1, .09, .38)), ((X1 - .014, 0, 1.42), (X1, .09, Z1))): kotak('papan', a, b, .004, .1, serat=0 if b[0] - a[0] > 1 else 2)
    for a, b in (((X0, HT - .05, Z0), (X1, HT, Z0 + .04)), ((X0, HT - .05, Z0), (X0 + .04, HT, Z1)), ((X1 - .04, HT - .05, Z0), (X1, HT, Z1))): kotak('cat', a, b, .014, .06)
    for a, b in (((X0 - .10, 1.02, -.99), (X0 + .03, 1.06, .19)), ((X0 - .10, 2.14, -.99), (X0 + .02, 2.19, .19)), ((X0 - .10, 1.05, -.99), (X0 + .02, 2.15, -.95)), ((X0 - .10, 1.05, .15), (X0 + .02, 2.15, .19)), ((X0 - .08, 1.05, -.42), (X0 - .05, 2.15, -.38))): kotak('papan', a, b, .004, .1, serat=2 if b[2] - a[2] > .5 else 1)
    for i in range(26): y = 1.075 + i * .0415; kotak('bilah', (X0 - .035, y, -.94), (X0 - .005, y + .0022, .14), .0008, .2, putar=Rot.from_rotvec([0, 0, -.30]))
def kasur():
    x0, x1 = BX; z0, z1 = BZ
    for x in ((x0 - .02, x0 + .02), (x1 - .02, x1 + .025)): kotak('ranjang', (x[0], .20, z0), (x[1], .37, z1 + .02), .006, .02, serat=2, skala=1.1)
    kotak('ranjang', (x0 - .03, 0, z0 - .045), (x1 + .035, 1.02, z0 - .005), .010, .03, serat=0, skala=1.1); kotak('ranjang', (x0 - .03, .0, z1 + .0), (x1 + .035, .50, z1 + .045), .010, .02, serat=0, skala=1.1)
    for x in (x0 - .035, x1 - .03): 
        for z in (z0 - .05, z1 - .005): kotak('ranjang', (x, 0, z), (x + .07, 1.08 if z < 0 else .56, z + .06), .010, .03, serat=1, skala=1.1)
    for i in range(11): z = z0 + .1 + i * .19; kotak('ranjang', (x0, .30, z), (x1, .32, z + .08), .003, .1, serat=0)
def matras():
    """mattress: superellipsoid-edged slab with piping + the sheet's small wrinkles"""
    x0, x1, z0, z1 = BX[0] + .025, BX[1] - .025, BZ[0] + .01, BZ[1] - .01; m = kotak('matras', (x0, .325, z0), (x1, YM, z1), .05, .012); V = m['pos']; W = fbm(512, 3, 26, 1.5, (1, .5), 81); W2 = fbm(512, 6, 60, 1.3, (.6, 1), 82); top = np.clip((V[:, 1] - .40) / .1, 0, 1)
    f = nd_map(W, V[:, 0] * 380, V[:, 2] * 200) ; f2 = nd_map(W2, V[:, 0] * 300 + V[:, 1] * 200, V[:, 2] * 300); V[:, 1] += top * (.0035 * f + .0016 * f2) * (m['nor'][:, 1] > .2); m['nor'] = normal(V, m['idx']); weld(m)
def weld(m):
    """same normal for coincident vertices"""
    k = np.unique(np.round(m['pos'] / 1e-4).astype(int), axis=0, return_inverse=True)[1].reshape(-1); n = np.zeros((k.max() + 1, 3)); np.add.at(n, k, m['nor']); m['nor'] = (n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9))[k]
def bantal(c, w=.62, d=.40, h=.15, ry=0., seed=3, mat='bantal'):
    n = 110; a, b = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n), indexing='ij'); r = np.random.default_rng(seed); e = (1 - np.abs(a) ** 3.2) * (1 - np.abs(b) ** 3.2); H = np.maximum(e, 0) ** .42; W = fbm(256, 2, 16, 1.5, (1, .6), 90 + seed); L = []; pull = 1 - .07 * (np.abs(b) ** 2) * (1 - np.abs(a)) - 0
    for s in (1, -1):
        f = nd_map(W, a * 100 + 128, b * 70 + 128); X = a * w / 2 * (1 - .05 * (1 - b ** 2)); Z = b * d / 2 * (1 - .06 * (1 - a ** 2)); Y = s * h / 2 * H * (1 if s > 0 else .5) + .0045 * f * H; dent = np.exp(-((X / .13) ** 2 + ((Z + .01) / .11) ** 2)) * (.050 if s > 0 else 0); P = np.stack([X, Y - dent, Z], -1).reshape(-1, 3); i = (np.arange(n - 1)[:, None] * n + np.arange(n - 1)).ravel(); T = np.r_[np.c_[i, i + n + 1, i + n], np.c_[i, i + 1, i + n + 1]]; T = T if s > 0 else T[:, ::-1]; L.append({'pos': P, 'nor': normal(P, T), 'uv': P[:, [0, 2]] * 1., 'idx': T})
    m = gabung(L); weld(m); R = Rot.from_euler('y', ry); m['pos'] = R.apply(m['pos']) + np.array(c) + [0, h * .25, 0]; m['nor'] = R.apply(m['nor']); G.setdefault(mat, []).append(m); return m
def nakas():
    x0, x1, z0, z1 = .36, .78, -1.82, -1.42; kotak('papan', (x0 - .015, .50, z0), (x1 + .015, .525, z1 + .015), .005, .02, serat=0); kotak('papan', (x0, .06, z0), (x1, .50, z1), .005, .03, serat=1)
    for y in (.10, .30): kotak('papan', (x0 + .02, y, z1 - .004), (x1 - .02, y + .18, z1 + .012), .005, .03, serat=0, geser=(.3 + y, 0)); tabung('besi', ((x0 + x1) / 2, y + .09, z1 + .012), ((x0 + x1) / 2, y + .09, z1 + .034), .011)
    for x in (x0 + .01, x1 - .05):
        for z in (z0 + .01, z1 - .05): kotak('papan', (x, 0, z), (x + .04, .07, z + .04), .003, .05, serat=1)
    # digital clock: face at z = -1.542, x .40-.56, screen quad drawn in the film
    kotak('plastik', (.40, .525, -1.63), (.565, .595, -1.545), .010, .01); g = [(.70, -1.60)]
    for x, z in g: tabung('kaca', (x, .525, z), (x, .640, z), .030, .034, 48, .01)
def pintu():
    x = X1; z0, z1, h = .46, 1.34, 2.06
    for a, b in (((x - .035, 0, z0 - .08), (x + .02, h + .08, z0)), ((x - .035, 0, z1), (x + .02, h + .08, z1 + .08)), ((x - .035, h, z0 - .08), (x + .02, h + .08, z1 + .08))): kotak('pintu', a, b, .006, .03, serat=1 if b[1] - a[1] > .5 else 2)
    kotak('pintu', (x - .014, 0.008, z0 + .003), (x + .02, h - .003, z1 - .003), .003, .025, serat=1); P = [(z0 + .10, z0 + .40, .18, .92), (z0 + .48, z1 - .10, .18, .92), (z0 + .10, z0 + .40, 1.12, 1.90), (z0 + .48, z1 - .10, 1.12, 1.90)]
    for a, b, y0, y1 in P:
        for lo, hi, se in (((y0, a), (y0 + .03, b), 2), ((y1 - .03, a), (y1, b), 2), ((y0, a), (y1, a + .03), 1), ((y0, b - .03), (y1, b), 1)): kotak('pintu', (x - .026, lo[0], lo[1]), (x - .010, hi[0], hi[1]), .007, .03, serat=se)
        kotak('pintu', (x - .022, y0 + .07, a + .07), (x - .012, y1 - .07, b - .07), .008, .03, serat=1, geser=(a, 0))
    # sliding bolt (locked: the rod sits in the keeper on the frame at z0)
    y, xs = 1.06, x - .037; kotak('pintu', (xs, y - .034, z0 + .006), (x - .012, y + .034, z0 + .160), .003, .02, serat=2); kotak('besi', (xs - .004, y - .024, z0 + .012), (xs, y + .024, z0 + .150), .0015, .006); kotak('besi', (xs - .025, y - .022, z0 - .046), (xs - .021, y + .022, z0 - .006), .0015, .006)
    for z in (z0 + .026, z0 + .078, z0 + .126): kotak('besi', (xs - .020, y - .0115, z), (xs - .002, y + .0115, z + .012), .003, .004)
    for q in (-1, 1): kotak('besi', (xs - .044, y + q * .016 - .004, z0 - .040), (xs - .020, y + q * .016 + .004, z0 - .012), .002, .004)
    kotak('besi', (xs - .046, y - .020, z0 - .040), (xs - .040, y + .020, z0 - .012), .002, .004); tabung('selot', (xs - .012, y, z0 - .036), (xs - .012, y, z0 + .140), .0068, None, 40, .004); tabung('selot', (xs - .012, y, z0 + .100), (xs - .040, y - .004, z0 + .100), .0045, .0055, 32, .004)
    for dy in (-.017, .017):
        for z in (z0 + .018, z0 + .144): tabung('besi', (xs - .003, y + dy, z), (xs - .0062, y + dy, z), .0036, .003, 24)
    tabung('besi', (x - .016, .96, z1 - .075), (x - .022, .96, z1 - .075), .026); tabung('besi', (x - .02, .96, z1 - .075), (x - .065, .96, z1 - .075), .010); tabung('besi', (x - .060, .96, z1 - .075), (x - .060, .955, z1 - .20), .010, .009)
def lemari(): kotak('papan', (1.55, 0, -1.88), (2.18, 1.95, -.75), .008, .04, serat=1); [kotak('papan', (1.532, .08, a), (1.553, 1.90, b), .005, .04, serat=1, geser=(a, .2)) for a, b in ((-1.86, -1.325), (-1.305, -.77))]; [tabung('besi', (1.515, .95, z), (1.515, 1.10, z), .005) for z in (-1.36, -1.27)]
def kipas():
    cx, cz, y = 1.55, 1.45, 1.05; tabung('plastik', (cx, 0, cz), (cx, .03, cz), .17, .15, 48); tabung('plastik', (cx, .03, cz), (cx, y - .06, cz), .014, .011); d = np.array([-.72, 0, -.69]); d /= np.linalg.norm(d); c = np.array([cx, y, cz]); tabung('plastik', c - d * .10, c + d * .02, .055, .065, 40); s = np.array([-d[2], 0, d[0]]); up = np.array([0, 1., 0])
    for k, (r, o) in enumerate([(.19, .06)] + [(.19 * np.cos(a), .06 + .055 * np.sin(a)) for a in np.linspace(.25, 1.35, 7)] + [(.19, .05)]):
        th = np.linspace(0, 2 * np.pi, 73); P = c + d * o + (np.outer(np.cos(th), s) + np.outer(np.sin(th), up)) * r; cincin('bilah', P, .0022 if k else .005)
    for a in np.linspace(0, 2 * np.pi, 41)[:-1]: q = np.linspace(.12, 1.5, 9); P = c + np.outer(.06 + .055 * np.sin(q), d) + np.outer(.19 * np.cos(q), np.cos(a) * s + np.sin(a) * up); cincin('bilah', P, .0014, 5)
    return c + d * .055, d
def cincin(mat, P, r, n=6):
    k = len(P); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); u = np.cross(t, [.13, .97, .2]); u /= np.linalg.norm(u, axis=1, keepdims=True); w = np.cross(t, u); th = np.linspace(0, 2 * np.pi, n + 1); V = (P[:, None] + (np.cos(th)[None, :, None] * u[:, None] + np.sin(th)[None, :, None] * w[:, None]) * r).reshape(-1, 3); m = n + 1; i = (np.arange(k - 1)[:, None] * m + np.arange(n)).ravel(); T = np.r_[np.c_[i, i + m + 1, i + 1], np.c_[i, i + m, i + m + 1]]; N = ((np.cos(th)[None, :, None] * u[:, None] + np.sin(th)[None, :, None] * w[:, None])).reshape(-1, 3); tambah(mat, V, T, V[:, :2] * 5, N)
def sarang():
    """cobweb in the ceiling corner over the pillow: (X0, HT, Z0)"""
    r = np.random.default_rng(4); c = np.array([X0 + .04, HT - .05, Z0 + .04]); L = []; A = []
    for i in range(9): a = i / 8 * np.pi / 2; d = np.array([np.sin(a) * .9 + .1, -.35 - .5 * np.sin(2 * a), np.cos(a) * .9 + .1]); d *= (.16 + .10 * r.random()) / np.linalg.norm(d); A.append(d)
    f = lambda a, b, s: a + (b - a) * np.linspace(0, 1, 14)[:, None] - np.array([0, 1., 0]) * (s * np.sin(np.linspace(0, np.pi, 14)))[:, None]
    for d in A: L.append(f(c, c + d * 1.25, .004))
    for q in np.r_[np.linspace(.15, 1.1, 13)]:
        for i in range(8):
            if r.random() < .93: L.append(f(c + A[i] * q * r.uniform(.96, 1.04), c + A[i + 1] * q * r.uniform(.96, 1.04), .012 * q))
    for i in range(14): a = c + A[r.integers(9)] * r.uniform(.5, 1.2); L.append(f(a, a + [r.normal() * .02, -r.uniform(.04, .16), r.normal() * .02], 0))
    L = np.array(L); return pita(L, r.uniform(.00022, .00045, len(L)))
def kain_sim(x0, x1, z0, z1, h, badan, n=(170, 160), it=200, gerak=None, seed=1, kaku=1, awal=None):
    """position based cloth dropped on the bed + body (vertices + normals of `badan`), returns the grid"""
    nx, nz = n; X, Z = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(z0, z1, nz), indexing='ij'); r = np.random.default_rng(seed); Y = np.full_like(X, h) + .02 * nd_map(fbm(256, 1, 6, 1.4, seed=seed), X * 90, Z * 90); P = np.stack([X, Y, Z], -1); V = np.zeros_like(P); dx, dz = (x1 - x0) / (nx - 1), (z1 - z0) / (nz - 1); BV, BN = badan; tree = cKDTree(BV); lx0, lx1, lz0, lz1 = BX[0] - .03, BX[1] + .03, BZ[0] - .04, BZ[1] + .045
    k1 = dx * 1.012, dz * 1.012
    if awal is not None: P = awal.copy(); V = np.zeros_like(P); n = nx, nz = P.shape[:2]; k1 = (np.linalg.norm(np.diff(P, axis=0), axis=-1, keepdims=True) * 1.03, np.linalg.norm(np.diff(P, axis=1), axis=-1, keepdims=True) * 1.03); return settle(P, k1, tree, BV, BN, lx0, lx1, lz1, it)
    def tabrak(Q):
        x, y, z = Q[..., 0], Q[..., 1], Q[..., 2]; on = (x > lx0) & (x < lx1) & (z > lz0) & (z < lz1); e = np.minimum(np.minimum(x - lx0, lx1 - x), lz1 - z); top = YM + .006 - .04 * np.clip(1 - e / .045, 0, 1) ** 2; hit = on & (y < top); ex = np.where(x - lx0 < lx1 - x, 0, 1); side = hit & (e < .035) & (y < top - .045); Q[..., 1] = np.where(hit & ~side, top, y); fz = side & (lz1 - z <= np.minimum(x - lx0, lx1 - x)); Q[..., 2] = np.where(fz, lz1, z); Q[..., 0] = np.where(side & ~fz, np.where(ex == 0, lx0, lx1), x)
        W = Q.reshape(-1, 3).copy(); dd, j = tree.query(W, distance_upper_bound=.14, workers=2); ok = np.isfinite(dd); pj = np.zeros(len(W)); pj[ok] = ((W[ok] - BV[j[ok]]) * BN[j[ok]]).sum(1); push = ok & (pj < .009); W[push] += BN[j[push]] * np.minimum(.009 - pj[push], .02)[:, None]; W = W.reshape(nx, nz, 3); W[..., 1] = np.maximum(W[..., 1], .012); W[..., 0] = np.maximum(W[..., 0], X0 + .008); Q[...] = W; return push.reshape(nx, nz), hit
    for s in range(it):
        V = V * .97; V[..., 1] -= .0011; Q = P + V; fr = np.zeros((nx, nz), bool)
        for c_ in range(12):
            for ax, st, L in ((0, 1, k1[0]), (1, 1, k1[1]), (0, 2, 2 * k1[0]), (1, 2, 2 * k1[1])):
                for par in range(2):
                    a = Q[:-st][par::2] if ax == 0 else Q[:, :-st][:, par::2]; b = Q[st:][par::2] if ax == 0 else Q[:, st:][:, par::2]
                    if st == 2: a, b = (Q[:-st], Q[st:]) if ax == 0 else (Q[:, :-st], Q[:, st:])
                    d = b - a; l = np.linalg.norm(d, axis=-1, keepdims=True); c = d * (1 - L / np.maximum(l, 1e-9)) * np.where(l > L, .5 if st == 1 else .2, .25 if st == 1 else .03 * kaku); a += c; b -= c
                    if st == 2: break
            if c_ % 4 == 3: p1, h1 = tabrak(Q); fr |= p1 | h1
        V = Q - P; q = np.linalg.norm(V, axis=-1, keepdims=True); V *= np.minimum(1, .02 / np.maximum(q, 1e-9)); V[fr] *= .4; P = Q.copy()
    return P
def settle(P, k1, tree, BV, BN, lx0, lx1, lz1, it):
    A = P.copy(); V = np.zeros_like(P)
    for s in range(it):
        V[..., 1] -= .0009; Q = P + V * .9
        for c_ in range(8):
            for par in (0, 1):
                for a, b, L in ((Q[:-1][par::2], Q[1:][par::2], k1[0][par::2]), (Q[:, :-1][:, par::2], Q[:, 1:][:, par::2], k1[1][:, par::2])): d = b - a; l = np.linalg.norm(d, axis=-1, keepdims=True); c = d * (1 - L / np.maximum(l, 1e-9)) * .45; a += c; b -= c
            if c_ % 3 == 2:
                W = Q.reshape(-1, 3).copy(); dd, j = tree.query(W, distance_upper_bound=.12, workers=2); ok = np.isfinite(dd); pj = np.full(len(W), 9.); pj[ok] = ((W[ok] - BV[j[ok]]) * BN[j[ok]]).sum(1); u = pj < .010; W[u] += BN[j[u]] * np.minimum(.010 - pj[u], .02)[:, None]; on = (W[:, 0] < lx1 - .01) & (W[:, 2] < lz1 - .01); W[on, 1] = np.maximum(W[on, 1], YM + .007); of = ~on & (W[:, 1] < YM - .03); W[of, 0] = np.where(W[of, 2] < lz1 - .02, np.maximum(W[of, 0], lx1 + .006), W[of, 0]); Q[...] = W.reshape(Q.shape)
        V = np.clip(Q - P, -.012, .012) * .8; P = Q + (A - Q) * .02
    return P
def angkat(P, V, tebal=.007):
    """after settling: lift the blanket wherever the body still pokes through (raise = smoothed gap to the body's height map)"""
    from scipy import ndimage as nd
    g = .008; gx, gz = np.arange(-1.1, 1.0, g), np.arange(-2.0, .7, g); H = np.full((len(gx), len(gz)), -9.); i, k = ((V[:, 0] + 1.1) / g).round().astype(int), ((V[:, 2] + 2.0) / g).round().astype(int); ok = (i >= 0) & (i < len(gx)) & (k >= 0) & (k < len(gz)); np.maximum.at(H, (i[ok], k[ok]), V[ok, 1]); H = nd.maximum_filter(H, 5)
    h = nd.map_coordinates(H, [(P[..., 0] + 1.1) / g, (P[..., 2] + 2.0) / g], order=0, mode='nearest'); d = np.maximum(h + tebal - P[..., 1], 0) * (P[..., 1] > YM - .02); d = np.maximum(d, nd.gaussian_filter(nd.maximum_filter(d, 7), 2.5)); P = P.copy(); P[..., 1] += d; return P
def selubung(x0, x1, z0, z1, V, n=(170, 160), miring=1.9, longgar=1.035, it=46, seed=5):
    """blanket = smooth tent over the body's height map, hanging over the free side and the foot, then settled for a moment with a little slack so real folds form"""
    from scipy import ndimage as nd
    g = .01; gx, gz = np.arange(-1.1, 1.0, g), np.arange(-2.0, .7, g); H = np.full((len(gx), len(gz)), YM + .008); i, k = ((V[:, 0] + 1.1) / g).round().astype(int), ((V[:, 2] + 2.0) / g).round().astype(int); ok = (i >= 0) & (i < len(gx)) & (k >= 0) & (k < len(gz)); np.maximum.at(H, (i[ok], k[ok]), V[ok, 1] + .012)
    for _ in range(60): H = np.maximum(H, np.maximum.reduce([np.roll(H, 1, 0), np.roll(H, -1, 0), np.roll(H, 1, 1), np.roll(H, -1, 1)]) - miring * g)
    H = np.maximum(nd.gaussian_filter(H, 1.6), H * 0 + YM + .008); nx, nz = n; r = np.random.default_rng(seed); X, Z = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(z0, z1, nz), indexing='ij'); lx, lz = BX[1] + .035, BZ[1] + .05; Y = nd.map_coordinates(H, [(np.minimum(X, lx - .01) + 1.1) / g, (np.minimum(Z, lz - .01) + 2.0) / g], order=1); ox, oz = np.maximum(X - lx, 0), np.maximum(Z - lz, 0); w = nd_map(fbm(256, 2, 12, 1.2, seed=seed), Z * 120, X * 20); w2 = nd_map(fbm(256, 2, 12, 1.2, seed=seed + 1), X * 120, Z * 20); P = np.stack([np.minimum(X, lx) + np.minimum(ox, .03) * .8 + .012 * w * np.clip(ox / .1, 0, 1), Y - np.maximum(ox, oz) + .004 * w, np.minimum(Z, lz) + np.minimum(oz, .03) * .8 + .012 * w2 * np.clip(oz / .1, 0, 1)], -1); P[..., 1] = np.maximum(P[..., 1], .02); return P
def jala_kain(P, tebal=.010, lv=1):
    nx, nz, _ = P.shape; i = (np.arange(nx - 1)[:, None] * nz + np.arange(nz - 1)).ravel(); F = np.c_[i, i + 1, i + nz + 1, i + nz]; S, Q = halus_n(F, nx * nz, lv); V = S @ P.reshape(-1, 3); T = tri(Q); a, b = np.meshgrid(np.arange(nx) / nx * 1.7, np.arange(nz) / nz * 1.9, indexing='ij'); uv = S @ np.stack([a.ravel(), b.ravel()], 1); N = normal(V, T)
    if N[:, 1].sum() < 0: T = T[:, ::-1]; N = -N
    return {'pos': V, 'nor': N, 'uv': uv, 'idx': T}
if __name__ == '__main__':
    ruang(); kasur(); matras(); nakas(); pintu(); lemari(); fc, fd = kipas(); bantal((-.34, YM - .01, -1.55), ry=.06); M = {k: gabung(v) for k, v in G.items()}; A = {}; al = [(m['pos'], m['idx']) for m in M.values()]
    from concurrent.futures import ThreadPoolExecutor as TP
    def hit(k): m = M[k]; q = [x for j, x in zip(M, al) if j != k]; a = ao(m['pos'] + m['nor'] * .001, m['nor'], m['idx'], q, 128, .9); b = ao(m['pos'] + m['nor'] * .0005, m['nor'], m['idx'], q, 64, .12); return k, a * .6 + b * .4
    for k, a in TP(4).map(hit, M): M[k]['ao'] = a
    for k, m in M.items(): A.update({f'{k}_{q}': v for q, v in m.items()})
    A.update({'sarang_' + k: v for k, v in sarang().items()}); A['kipas'] = np.r_[fc, fd]; simpan(OUT / 'kamar.bin', **A)
