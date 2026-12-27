"""tangan.py: hands with solved grips. Everything is baked in PHONE space (metres; x right, y up, z out of the glass, origin = centre of the glass). Phone 74 x 158 x 8.4 mm"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from tokoh import *; from scipy.optimize import minimize
HP = np.array([.074, .158, .0084]); BOX = HP / 2
def sdf(p, b=BOX, c=(0, 0, -.0042), r=.004): q = np.abs(p - np.array(c)) - (b - r); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
class Tangan:
    def __init__(s, sisi, bentuk=None): s.o = Orang(bentuk or KORBAN); s.s = sisi; o = s.o; w, m = o.kepala('wrist.' + sisi), o.kepala('finger3-1.' + sisi); s.w = w; d = o.ekor('finger3-3.' + sisi) - m; d /= np.linalg.norm(d); u = o.kepala('finger2-1.' + sisi) - o.kepala('finger5-1.' + sisi); u -= d * (u @ d); u /= np.linalg.norm(u); n = np.cross(d, u) * (1 if sisi == 'L' else -1); s.d, s.u, s.n = d, u, n; s.pusat = w * .42 + m * .58
    def putar(s, X, Y, Z, pos):
        """hand frame -> phone frame: finger direction -> X, index side -> Y, palm normal -> Z; palm centre at pos (metres)"""
        A = np.stack([s.d, s.u, s.n], 1); B = np.stack([X, Y, Z], 1); s.R = Rot.from_matrix(B @ A.T); s.t = np.asarray(pos) * 10 - s.R.apply(s.pusat); return s
    def pose(s, a, wr=(0, 0, 0)):
        """a: 5 x (curl1, curl2, curl3, spread) degrees"""
        a = np.asarray(a).reshape(5, 4); r = s.o.jari(s.s, {i + 1: a[i, :3] for i in range(5)}, {i + 1: a[i, 3] for i in range(5)}); s.rot = r; return r
    def tulang(s, a):
        r = s.pose(a); o = s.o; out = []
        for i in range(1, 6):
            P = []; R = Rot.identity(); T = np.zeros(3)
            for k in (1, 2, 3): b = f'finger{i}-{k}.{s.s}'; h = o.kepala(b); q = Rot.from_rotvec(r[b]); R2 = R * q; T = R.apply(h) + T - R2.apply(h); R = R2; P.append(R.apply(h) + T)
            P.append(R.apply(o.ekor(b)) + T); out.append(np.array(P))
        return (s.R.apply(np.concatenate(out)) + s.t).reshape(5, 4, 3) * .1
    def cari(s, a0, sasaran, bebas, kotak=True, w=2e-5, jr=(.0095, .0078, .0076, .0074, .0066)):
        """solve finger angles: sasaran finger -> tip target (metres, phone space); bebas = fingers that may move"""
        a0 = np.asarray(a0, float); ix = [i * 4 + k for i in bebas for k in range(4)]; lo = np.tile([-12, -5, -4, -14], 5); hi = np.tile([85, 100, 70, 14], 5); lo[:4] = [-35, -10, -15, -30]; hi[:4] = [45, 60, 70, 40]
        def f(x):
            a = a0.ravel().copy(); a[ix] = x; J = s.tulang(a); c = sum(((J[i, 3] - np.array(t)) ** 2).sum() * 4e4 for i, t in sasaran.items()) + w * ((x - a0.ravel()[ix]) ** 2).sum()
            if kotak:
                for i in bebas: q = np.concatenate([J[i, k] + (J[i, k + 1] - J[i, k]) * np.linspace(0, 1, 5)[:, None] for k in range(3)]); c += (np.maximum(jr[i] - sdf(q), 0) ** 2).sum() * 3e5
            return c
        r = minimize(f, a0.ravel()[ix], method='L-BFGS-B', bounds=list(zip(lo[ix], hi[ix])), options={'maxiter': 60}); a = a0.ravel().copy(); a[ix] = r.x; print('grip', round(r.fun, 3), np.round(a.reshape(5, 4)).astype(int).tolist()); return a
    def jala(s, a, lv=3, lengan=2.2):
        P = s.o.pose(s.pose(a)); P = (s.R.apply(P * 10) + s.t) * .1; o = s.o; B = o.G['body']; W = o.W[:, [i for i, b in enumerate(o.urut) if b.endswith('.' + s.s) and any(k in b for k in ('finger', 'wrist', 'metacarpal', 'lowerarm'))]].sum(1); keep = B[W[o.F[B]].mean(1) > .5]; idx, F = ambil(o.F, keep); S, Q = halus_n(F, len(idx), lv); return S @ P[idx], tri(Q), S @ (o.V[idx] * .1), S, idx
def paket(t, a, morf, nama, lain=[]):
    X, T, R0, S, idx = t.jala(a); N = normal(X, T); A = {'pos': X, 'nor': N, 'rest': R0, 'idx': T, 'mask': np.zeros((len(X), 3))}
    for k, b in morf.items(): Y = t.jala(b)[0]; A['m_' + k] = Y - X; A['n_' + k] = normal(Y, T) - N
    A['ao'] = ao(X, N, T, lain, 96, .06); A['mask'][:, 2] = -kuku(t, R0); A['rnor'] = normal(R0, T); simpan(OUT / nama, **A); return A
def kuku(t, R0):
    """nail mask from the rest shape: back of the last joint"""
    m = np.zeros(len(R0))
    for i in range(1, 6):
        h, e = t.o.kepala(f'finger{i}-3.{t.s}') * .1, t.o.ekor(f'finger{i}-3.{t.s}') * .1; d = e - h; L = np.linalg.norm(d); d /= L; ax = t.o.sumbu_jari(i, 3, t.s); bk = -np.cross(ax, d); q = R0 - h; x = q @ d / L; y = q @ ax; z = q @ bk; m = np.maximum(m, np.clip((x - .42) / .08, 0, 1) * (z > .0028) * np.clip((.0062 - np.abs(y)) / .0015, 0, 1) * (np.linalg.norm(q, axis=1) < .05))
    return m
def kotak_hp():
    x, y, z = BOX; V = np.array([[a, b, c - z] for a in (-x, x) for b in (-y, y) for c in (-z, z)]); return V, np.array([[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]])
MIR, POS = 14, [-.024, -.034, -.0335]
def pegang():
    t = Tangan('L'); f = np.radians(52); d = np.array([np.sin(f), np.cos(f), .0]); u = np.array([-np.cos(f), np.sin(f), 0]); n = np.array([0, 0, 1.]); q = Rot.from_rotvec(d * np.radians(MIR)); u, n = q.apply(u), q.apply(n); t.putar(d, u, n, POS); x = BOX[0]
    a = t.cari([[10, 15, 10, 10], [25, 50, 25, 4], [25, 55, 25, 0], [25, 55, 25, -3], [25, 50, 25, -8]], {1: (x + .0055, .030, .001), 2: (x + .0055, .006, .002), 3: (x + .0050, -.017, .002), 4: (x + .0045, -.038, .000), 0: (-.020, .022, .013)}, [0, 1, 2, 3, 4])
    b = t.cari(a, {0: (-.004, .012, .0085)}, [0], w=1e-6); c = t.cari(a, {0: (-.004, .013, .015)}, [0], w=1e-6); V = t.jala(a, 1)[0]; pen = -sdf(V); print('tembus mm', round(pen.max() * 1000, 1), V[pen.argmax()].round(3), 'depan layar', V[(V[:, 2] > .001) & (V[:, 1] < -.02)][:, 0].max().round(3)); return paket(t, a, {'tekan': b, 'siap': c}, 'pegang.bin', [kotak_hp()])
def tunjuk():
    t = Tangan('R'); d = np.array([-.42, .72, -.55]); d /= np.linalg.norm(d); n = np.array([-.25, -.55, -.80]); n -= d * (n @ d); n /= np.linalg.norm(n); u = np.cross(d, n) ; t.putar(d, u, n, [.045, -.085, .055])
    a = np.array([[20, 25, 15, 5], [18, 24, 12, 0], [48, 70, 35, 0], [58, 78, 40, 0], [62, 78, 40, -4]], float); tip = t.tulang(a)[1, 3]; t.t -= (tip - np.array([0, 0, .0075])) * 10; b = a.copy(); b[1, :3] = [12, 16, 6]; return paket(t, a, {'angkat': b}, 'tunjuk.bin', [kotak_hp()])
def cubit():
    """right hand pinching an earbud: bud centre = origin, bud axis +x (into the ear of the person's right side is -x: turn the group in the film)"""
    t = Tangan('R'); d = np.array([.62, .66, .42]); d /= np.linalg.norm(d); n = np.array([.55, -.12, -.82]); n -= d * (n @ d); n /= np.linalg.norm(n); u = np.cross(n, d) * -1; t.putar(d, u, n, [0, 0, 0]); a = np.array([[18, 28, 22, 4], [48, 42, 18, 0], [38, 40, 22, 0], [30, 38, 22, -3], [24, 34, 20, -8]], float); J = t.tulang(a); t.t -= (J[1, 3] - np.array([.001, .0085, 0])) * 10
    a = t.cari(a, {0: (.000, -.0100, .001), 1: (.001, .0095, 0)}, [0, 1], kotak=False); J = t.tulang(a); print('ujung', J[0, 3].round(4), J[1, 3].round(4)); return paket(t, a, {}, 'cubit.bin')
def cakar():
    """the long thin hand that is only ever seen as a shadow (S08): spread, bony, long nails; fingers along -y, palm to -z"""
    t = Tangan('R', HANTU); d, n = np.array([0., -1, 0]), np.array([0., 0, -1]); t.putar(d, np.cross(n, d) * -1, n, [0, 0, 0]); a = np.array([[-10, 5, 10, 22], [6, 14, 18, 11], [2, 12, 20, 3], [4, 14, 20, -6], [8, 16, 18, -14]], float); b = a.copy(); b[1:, 0] += 16; b[1:, 1] += 18
    A = paket(t, a, {'garuk': b}, 'cakar.bin'); q = A['pos']
if __name__ == '__main__':
    for k in sys.argv[1:] or ['pegang', 'tunjuk', 'cubit', 'cakar']: globals()[k]()
