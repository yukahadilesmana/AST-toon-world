"""helai.py: hair, brows, lashes, stubble as ribbons (one quad strip per strand, turned to the camera in the shader)"""
from orang import *
def pita(L, lebar, ao=None, ujung=.25):
    """L (n, k, 3) strand points, lebar (n,) half width in metres -> pack arrays with prefix-free names"""
    n, k, _ = L.shape; T = np.gradient(L, axis=1); T /= np.maximum(np.linalg.norm(T, axis=2, keepdims=True), 1e-9); t = np.linspace(0, 1, k); pr = np.where(t < 1 - 1e-6, np.minimum(1, (1 - t) / ujung) ** .6, .05)
    P = np.repeat(L, 2, 1).reshape(-1, 3); TT = np.concatenate([np.repeat(T, 2, 1), np.tile([[-1.], [1.]], (n, k, 1))], 2).reshape(-1, 4); W = np.repeat(lebar[:, None] * pr[None], 2, 1).reshape(-1); b = (np.arange(n)[:, None] * 2 * k + np.arange(k - 1)[None] * 2).reshape(-1); I = np.stack([b, b + 1, b + 2, b + 1, b + 3, b + 2], 1)
    a = np.repeat(ao if ao is not None else np.ones((n, k)), 2, 1).reshape(-1); return {'pos': P, 'tan': TT, 'lebar': W, 'ao': a, 'idx': I}
def tebar(V, T, bobot, n, seed=0):
    """n roots on the surface, density by vertex weight: triangle ids + barycentrics"""
    r = np.random.default_rng(seed); A = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) * bobot[T].mean(1); c = np.cumsum(A); t = np.searchsorted(c, r.random(n) * c[-1]); u = np.sqrt(r.random(n)); v = r.random(n); return t, np.stack([1 - u, u * (1 - v), u * v], 1)
def akar(V, N, T, t, b): return (V[T[t]] * b[..., None]).sum(1), (lambda q: q / np.linalg.norm(q, axis=1, keepdims=True))((N[T[t]] * b[..., None]).sum(1))
