"""tidur.py: the sleeper (side pose, whole upper body), the two blankets (cloth simulation) -> korban_tidur.bin, selimut.bin"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from kamar import *
MIRING = Rot.from_matrix(np.array([[0, 0, 1.], [-1, 0, 0], [0, -1, 0]])); MIRING = Rot.from_rotvec([0, 0, np.radians(20)]) * MIRING; P1 = np.array([-.44, .715, -.86])   # body -> world (lying on the left side, face to +x, rolled a little up)
TELENTANG = Rot.from_matrix(np.array([[1., 0, 0], [0, 0, 1], [0, -1, 0]])); P2 = np.array([-.34, .635, -.86])
def dunia(X, R, p): return R.apply(X) + p
def pose_miring(o): return o.arah({'upperarm01.L': (.0, -.45, .89), 'lowerarm01.L': (.18, .98, .02), 'wrist.L': (.25, .95, -.15), 'upperarm01.R': (.02, -.72, .70), 'lowerarm01.R': (.45, -.10, .89), 'wrist.R': (.75, -.05, .66), 'upperleg01.L': (.02, -.66, .75), 'lowerleg01.L': (.02, -.74, -.67), 'upperleg01.R': (.10, -.52, .85), 'lowerleg01.R': (.12, -.80, -.58)}, {**o.jari('L', {i: (18, 22, 14) for i in range(2, 6)} | {1: (0, 10, 10)}), **o.jari('R', {i: (16 + 4 * i, 26 + 3 * i, 16) for i in range(2, 6)} | {1: (4, 14, 10)})})
def pose_lurus(o): return o.arah({'upperarm01.L': (.45, -.86, .05), 'lowerarm01.L': (.05, -.95, .25), 'upperarm01.R': (-.45, -.86, .05), 'lowerarm01.R': (-.05, -.95, .25), 'upperleg01.L': (.10, -1, .02), 'lowerleg01.L': (.06, -1, -.02), 'upperleg01.R': (-.12, -1, .06), 'lowerleg01.R': (-.06, -1, -.06)}, {'foot.L': np.array([-.35, 0, 0]), 'foot.R': np.array([-.30, 0, 0])})
def badan(o, rot, R, p):
    P = o.pose(rot); idx, F = ambil(o.F, o.G['body']); S, Q = halus_n(F, len(idx), 1); V = dunia(S @ P[idx], R, p); T = tri(Q); return V, normal(V, T)
if __name__ == '__main__':
    q = sys.argv[1:] or ['badan', 'miring', 'lurus']; o = Orang(KORBAN)
    if 'badan' in q:
        wa = [i for i, b in enumerate(o.urut) if b.startswith(('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'))]; lb = [o.urut.index(f'upperarm01.{s}') for s in 'LR']
        def leher2(o, leher):
            sh = {s: (o.kepala('upperarm01.' + s) * .1, o.kepala('lowerarm01.' + s) * .1) for s in 'LR'}
            def f(R0):
                d = leher(R0)
                for a, b in sh.values(): e = b - a; L = np.linalg.norm(e); e /= L; t = (R0 - a) @ e; side = np.sign(a[0]) * R0[:, 0] > .13; d = np.where(side, np.maximum(d, t - L * .62), d)
                return d
            return f
        korban(pose_miring(o), -.4, 9, 'korban_tidur.bin', leher2)
    if 'miring' in q or 'lurus' in q:
        from concurrent.futures import ProcessPoolExecutor
        R = {}
        for k, pose, M, p, z0 in (('miring', pose_miring, MIRING, P1, -1.16), ('lurus', pose_lurus, TELENTANG, P2, -1.10)):
            if k not in q: continue
            BV = list(badan(o, pose(o), M, p)); f = np.clip((BV[0][:, 2] + .42) / .2, 0, 1) * (k == 'lurus'); BV[0] = BV[0].copy(); BV[0][:, 1] -= f * .42 * np.maximum(BV[0][:, 1] - .56, 0); P = kain_sim(0, 1, 0, 1, 1, BV, awal=selubung(-.965, .46, z0, .50, BV[0], miring=1.9 if k == 'miring' else .95), it=40); P = angkat(P, BV[0]); np.save(OUT / f'sel_{k}.npy', P)
    if 'pak' in q:
        k0 = {}; A = {}; m = lambda: None; ruang_ = None
        kasur(); matras(); bantal((-.34, YM - .01, -1.55), ry=.06); M = [gabung(v) for v in G.values()]; lain = [(x['pos'], x['idx']) for x in M]
        for k, pose, R, p in (('miring', pose_miring, MIRING, P1), ('lurus', pose_lurus, TELENTANG, P2)):
            j = jala_kain(np.load(OUT / f'sel_{k}.npy')); j['ao'] = ao(j['pos'] + j['nor'] * .002, j['nor'], j['idx'], lain, 160, .35); e = np.vstack([j['idx'][:, [0, 1]], j['idx'][:, [1, 2]], j['idx'][:, [2, 0]]]); dg = np.bincount(e.ravel(), minlength=len(j['pos']));
            for _ in range(14): a_ = j['ao']; j['ao'] = .4 * a_ + .6 * (np.bincount(e[:, 0], a_[e[:, 1]], len(dg)) + np.bincount(e[:, 1], a_[e[:, 0]], len(dg))) / dg      # no speckle
            j['ao'] = j['ao'].astype(np.float32); A.update({f'{k}_{a}': v for a, v in j.items()})
        simpan(OUT / 'selimut.bin', **A)
