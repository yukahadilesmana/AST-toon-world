"""orang.py: real human bodies for the cinematic (non-cartoon) look, from the MakeHuman base mesh (CC0 data): shape targets, bones, facial expressions, hands.
git clone --depth 1 https://github.com/makehumancommunity/makehuman ; export MH=.../makehuman/makehuman/data
Units: decimetres in, METRES out. y up, faces +z, +x = the person's LEFT side."""
import json, os, re
from functools import lru_cache
from pathlib import Path
import numpy as np
import scipy.sparse as sp
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Rot
MH = Path(os.environ.get('MH', '/home/user/makehumancommunity/makehuman/makehuman/data'))

@lru_cache(None)
def dasar():
    V, F, G, g = [], [], {}, None
    for l in open(MH / '3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): g = l.split()[1]
        elif l.startswith('f '): G.setdefault(g, []).append(len(F)); F.append([int(q.split('/')[0]) - 1 for q in l.split()[1:5]])
    return np.array(V), np.array(F), {k: np.array(v) for k, v in G.items()}
@lru_cache(None)
def target(nama):
    D = np.zeros_like(dasar()[0])
    for l in open(MH / 'targets' / (nama + '.target')):
        if l[0] in '#\n': continue
        p = l.split(); D[int(p[0])] = [float(x) for x in p[1:4]]
    return D
@lru_cache(None)
def rangka():
    d = json.load(open(MH / 'rigs/default.mhskel')); B = d['bones']; urut = []
    def go(n):
        if n in urut: return
        if B[n]['parent']: go(B[n]['parent'])
        urut.append(n)
    for n in B: go(n)
    W = json.load(open(MH / 'rigs/default_weights.mhw'))['weights']; n = len(dasar()[0]); M = np.zeros((n, len(urut)), np.float32)
    for b, L in W.items():
        for i, w in L: M[i, urut.index(b)] = w
    s = M.sum(1); M[s == 0, urut.index('head')] = 1; M /= M.sum(1, keepdims=True)
    return B, d['joints'], urut, M
@lru_cache(None)
def mimik():
    """face pose units: name -> {bone: rotation vector}"""
    nm = json.load(open(MH / 'poseunits/face-poseunits.json'))['framemapping']; J, C, data = [], [], []
    for l in open(MH / 'poseunits/face-poseunits.bvh'):
        p = l.split()
        if p and p[0] in ('ROOT', 'JOINT'): J.append(p[1])
        elif p and p[0] == 'CHANNELS': C.append(int(p[1]))
        elif p and re.fullmatch(r'-?[\d.]+(e-?\d+)?', p[0]) and len(p) > 100: data.append([float(x) for x in p])
    D, o = np.array(data), {}
    for k, n in enumerate(nm):
        q, c = {}, 0
        for b, m in zip(J, C):
            r = D[k, c + m - 3:c + m]; c += m
            if np.abs(r).max() > 1e-4 and b != 'root': q[b] = Rot.from_euler('XYZ', r, degrees=True).as_rotvec()
        o[n] = q
    return o
class Orang:
    def __init__(s, bentuk: dict):
        V, s.F, s.G = dasar(); s.V = V.copy()
        for k, w in bentuk.items(): s.V += w * target(k)
        s.B, J, s.urut, s.W = rangka(); s.sendi(J)
    def sendi(s, J=None):
        J = J or rangka()[1]; s.J = {k: s.V[v].mean(0) for k, v in J.items()}
    def kepala(s, b): return s.J[s.B[b]['head']]
    def ekor(s, b): return s.J[s.B[b]['tail']]
    def pose(s, rot: dict, V=None, muka: dict = {}, geser=(0, 0, 0), putar=None):
        """rot: bone -> rotation vector (radians, axes of the rest body). muka: face pose unit -> strength. returns all vertices in metres and the bone matrices"""
        V = s.V if V is None else V; loc = {b: Rot.from_rotvec(r) for b, r in rot.items()}
        for u, w in muka.items():
            for b, q in mimik()[u].items():
                loc[b] = Rot.from_rotvec(q * w) * loc.get(b, Rot.identity())
        R, T = {}, {}
        for b in s.urut:
            p = s.B[b]['parent']; h = s.kepala(b); r = loc.get(b, Rot.identity())
            if p: R[b] = R[p] * r; T[b] = R[p].apply(h) + T[p] - R[b].apply(h)
            else: R[b] = r; T[b] = h - r.apply(h)
        A = np.stack([np.c_[R[b].as_matrix(), T[b]] for b in s.urut]); M = np.tensordot(s.W, A, 1)
        P = np.einsum('nij,nj->ni', M[:, :, :3], V) + M[:, :, 3]
        if putar is not None: P = putar.apply(P)
        s.R, s.T, s.putar = R, T, putar; s.geser = np.array(geser) * 10
        return (P + s.geser) * 0.1
    def titik(s, p, b):
        """a rest-space point carried by bone b (after pose), metres"""
        q = s.R[b].apply(p) + s.T[b]; q = s.putar.apply(q) if s.putar is not None else q; return (q + s.geser) * 0.1
    def sumbu_jari(s, i, k, sisi):
        """curl axis of finger joint k (1..3) of finger i (1 thumb .. 5 little): right-hand rotation about it bends the finger towards the palm"""
        a, b, c = s.kepala(f'finger{i}-1.{sisi}'), s.kepala(f'finger{i}-3.{sisi}'), s.ekor(f'finger{i}-3.{sisi}'); d = c - a; d /= np.linalg.norm(d)
        w, m = s.kepala('wrist.' + sisi), s.kepala('finger3-1.' + sisi); u = s.kepala('finger2-1.' + sisi) - s.kepala('finger5-1.' + sisi)
        n = np.cross(m - w, u); n /= np.linalg.norm(n); n *= 1 if n[1] < 0 else -1     # palm normal (rest pose: palms look down)
        if i == 1: n = n * 0.45 + u / np.linalg.norm(u) * -0.9; n -= d * (n @ d); n /= np.linalg.norm(n)
        ax = np.cross(d, n); return ax / np.linalg.norm(ax)
    def arah(s, D: dict, dasar: dict = {}):
        """aim limbs: bone -> direction (body axes, x = own left, y up, z front). Keys like 'upperarm01.L': the segment runs to the next joint"""
        nx = {'upperarm01': 'lowerarm01', 'lowerarm01': 'wrist', 'upperleg01': 'lowerleg01', 'lowerleg01': 'foot', 'neck01': 'head', 'wrist': 'finger3-1'}; o = dict(dasar); W = {}
        for b in s.urut:
            p = s.B[b]['parent']; Rp = W[p] if p else Rot.identity(); loc = Rot.from_rotvec(o[b]) if b in o else Rot.identity()
            if b in D:
                k, sd = (b.split('.') + [''])[:2]; e = nx[k] + ('.' + sd if sd and nx[k] != 'head' else ''); a = s.kepala(e) - s.kepala(b); a /= np.linalg.norm(a); d = np.array(D[b], float); d /= np.linalg.norm(d); a = Rp.apply(a); ax = np.cross(a, d); q = np.linalg.norm(ax); R = Rot.from_rotvec(ax / max(q, 1e-9) * np.arctan2(q, a @ d)) * Rp; loc = Rp.inv() * R; o[b] = loc.as_rotvec()
            W[b] = Rp * loc
        return o
    def jari(s, sisi, tekuk: dict, sebar: dict = {}):
        """tekuk: finger -> (a1, a2, a3) curl in degrees; sebar: finger -> sideways degrees"""
        o = {}
        for i, L in tekuk.items():
            for k, a in enumerate(L, 1):
                r = Rot.from_rotvec(s.sumbu_jari(i, k, sisi) * np.radians(a))
                if k == 1 and i in sebar:
                    d = s.ekor(f'finger{i}-3.{sisi}') - s.kepala(f'finger{i}-1.{sisi}'); ax = np.cross(s.sumbu_jari(i, 1, sisi), d); ax /= np.linalg.norm(ax); r = Rot.from_rotvec(ax * np.radians(sebar[i])) * r
                o[f'finger{i}-{k}.{sisi}'] = r.as_rotvec()
        return o

def ambil(F, idx):
    """faces -> compact mesh: (used vertex ids, faces renumbered)"""
    u, inv = np.unique(F[idx], return_inverse=True); return u, inv.reshape(-1, 4)
def halus(F, n):
    """Catmull-Clark once: sparse matrix S (new = S @ old) and the new quads. Borders stay crisp curves"""
    m = len(F); e = np.stack([F, np.roll(F, -1, 1)], 2).reshape(-1, 2); es = np.sort(e, 1); E, inv, cnt = np.unique(es, axis=0, return_inverse=True, return_counts=True); inv = inv.reshape(-1); ne = len(E); fi = np.repeat(np.arange(m), 4)
    FP = sp.csr_matrix((np.full(4 * m, .25), (np.repeat(np.arange(m), 4), F.ravel())), (m, n)); EM = sp.csr_matrix((np.full(2 * ne, .5), (np.repeat(np.arange(ne), 2), E.ravel())), (ne, n))
    EF = sp.csr_matrix((np.ones(4 * m), (inv, fi)), (ne, m)); bor = cnt == 1; EF2 = sp.diags(np.where(bor, 0, 1 / np.maximum(cnt, 1))) @ EF
    EP = sp.diags(np.where(bor, 1., .5)) @ EM + sp.diags(np.where(bor, 0, .5)) @ EF2 @ FP
    val = np.bincount(E.ravel(), minlength=n).astype(float); bv = np.zeros(n, bool); bv[E[bor].ravel()] = True
    VF = sp.csr_matrix((np.ones(4 * m), (F.ravel(), fi)), (n, m)); nf = np.maximum(np.asarray(VF.sum(1)).ravel(), 1); VE = sp.csr_matrix((np.ones(2 * ne), (E.ravel(), np.repeat(np.arange(ne), 2))), (n, ne)); v = np.maximum(val, 1)
    inn = sp.diags(1 / (nf * v)) @ VF @ FP + sp.diags(2 / (v * v)) @ VE @ EM + sp.diags((v - 3) / v)
    Eb = E[bor]; VB = sp.csr_matrix((np.full(2 * len(Eb), 1 / 8), (np.r_[Eb[:, 0], Eb[:, 1]], np.r_[Eb[:, 1], Eb[:, 0]])), (n, n)) + sp.identity(n) * .75
    VP = sp.diags((~bv).astype(float)) @ inn + sp.diags(bv.astype(float)) @ VB
    S = sp.vstack([VP, EP, FP]).tocsr(); ei = inv.reshape(m, 4) + n; f = np.arange(m) + n + ne
    Q = np.stack([np.stack([F[:, k], ei[:, k], f, ei[:, k - 1]], 1) for k in range(4)], 1).reshape(-1, 4); return S, Q
def halus_n(F, n, k):
    S = sp.identity(n).tocsr()
    for _ in range(k): s1, F = halus(F, S.shape[0]); S = s1 @ S
    return S.tocsr(), F
def tri(Q): return np.r_[Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]
def normal(V, T):
    n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); o = np.zeros_like(V)
    for k in range(3): np.add.at(o, T[:, k], n)
    return o / np.maximum(np.linalg.norm(o, axis=1, keepdims=True), 1e-12)
def ao(V, N, T, lain=[], n=96, jauh=0.25, seed=0):
    """ambient occlusion per vertex, 1 = open. lain = other occluders [(V, T), ...]"""
    from embreex import rtcore_scene as rt; from embreex.mesh_construction import TriangleMesh
    VV, TT, k = [V], [T], len(V)
    for v, t in lain: VV.append(v); TT.append(t + k); k += len(v)
    I = rt.EmbreeScene(); TriangleMesh(I, np.concatenate(VV).astype(np.float32), np.concatenate(TT).astype(np.int32))
    r = np.random.default_rng(seed); u, p = (np.arange(n) + .5) / n, np.arange(n) * 2.399963; L = np.stack([np.sqrt(u) * np.cos(p), np.sqrt(u) * np.sin(p), np.sqrt(1 - u)], 1)
    a = np.where(np.abs(N[:, :1]) < .9, [[1., 0, 0]], [[0, 1., 0]]); X = np.cross(a, N); X /= np.maximum(np.linalg.norm(X, axis=1, keepdims=True), 1e-9); Y = np.cross(N, X); o = np.zeros(len(V)); O = (V + N * 4e-4).astype(np.float32)
    for d in L:
        h = I.run(O, (X * d[0] + Y * d[1] + N * d[2]).astype(np.float32), query='DISTANCE'); o += np.where(h < jauh, 1 - np.sqrt(np.minimum(h, jauh) / jauh), 0)
    return np.nan_to_num(np.clip(1 - o / n, 0, 1), nan=1.)

def potong(T, d, *A):
    """keep the part of the mesh where d < 0, cut exactly on d = 0. A = per-vertex arrays -> (T, d, *A) with the new edge vertices"""
    s = d < 0; k = s[T].sum(1); full = T[k == 3]; new, E, n = [], {}, len(d); src = []
    def mid(a, b):
        q = (min(a, b), max(a, b))
        if q not in E: E[q] = n + len(src); t = d[q[0]] / (d[q[0]] - d[q[1]]); src.append((q[0], q[1], t))
        return E[q]
    for t in T[(k == 1) | (k == 2)]:
        a = [int(x) for x in t]; i = next(i for i in range(3) if s[a[i]] == (k_ := s[a].sum() == 1) and s[a[(i + 1) % 3]] != s[a[i]] and s[a[(i + 2) % 3]] != s[a[i]]); p, q, r = a[i], a[(i + 1) % 3], a[(i + 2) % 3]; m1, m2 = mid(p, q), mid(p, r)
        if s[p]: new.append((p, m1, m2))
        else: new += [(m1, q, r), (m1, r, m2)]
    Tn = np.r_[full, np.array(new, dtype=T.dtype).reshape(-1, 3)]
    if src: i, j, t = np.array([x[0] for x in src]), np.array([x[1] for x in src]), np.array([x[2] for x in src]); ex = lambda a: np.r_[a, a[i] * (1 - t).reshape((-1,) + (1,) * (a.ndim - 1)) + a[j] * t.reshape((-1,) + (1,) * (a.ndim - 1))]
    else: ex = lambda a: a
    d2 = ex(d); A2 = [ex(a) for a in A]; d2[len(d):] = 0; u, inv = np.unique(Tn, return_inverse=True); return (inv.reshape(-1, 3), d2[u], *[a[u] for a in A2])

def simpan(path, **A):
    """pack arrays in one file: 4-byte length, json header, data (float32 / uint32), read by film/muat.ts"""
    h, buf, off = {}, [], 0
    for k, a in A.items():
        a = np.asarray(a); a = a.astype(np.uint32) if a.dtype.kind in 'iu' else a.astype(np.float32); h[k] = {'o': off, 'n': int(a.size), 't': 'u' if a.dtype == np.uint32 else 'f', 's': list(a.shape)}; buf.append(a.tobytes()); off += a.nbytes
    j = json.dumps(h).encode(); j += b' ' * (-(len(j) + 4) % 4); Path(path).parent.mkdir(parents=True, exist_ok=True); open(path, 'wb').write(len(j).to_bytes(4, 'little') + j + b''.join(buf)); print(Path(path).name, round((off + len(j)) / 1e6, 2), 'MB', {k: v['s'] for k, v in h.items()})
