"""tekstur.py: paints the monochrome HD textures (all seamless) into engine/public/kit_horor/: pori, kayu, tembok, kain, besi, ubin, iris"""
import numpy as np; from pathlib import Path; from PIL import Image; from scipy import ndimage as nd
OUT = Path(__file__).resolve().parents[2] / 'engine/public/kit_horor'; OUT.mkdir(parents=True, exist_ok=True); R = np.random.default_rng(7)
def fbm(n, a, b, p=1.0, ax=(1, 1), seed=0):
    """periodic noise with spatial frequency a..b cycles per tile, spectrum 1/f^p, stretched by ax"""
    r = np.random.default_rng(seed); k = np.fft.fftfreq(n) * n; kx, ky = np.meshgrid(k, k); q = np.hypot(kx * ax[0], ky * ax[1]); A = np.where((q >= a) & (q <= b), 1 / np.maximum(q, 1) ** p, 0); z = np.fft.ifft2(np.fft.fft2(r.standard_normal((n, n))) * A).real; return z / z.std()
def slope(h, s): gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * s; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * s; return np.clip(.5 + gx * .5, 0, 1), np.clip(.5 + gy * .5, 0, 1)
def sv(n, *c): a = np.stack([np.clip(x, 0, 1) for x in c], -1); Image.fromarray((a * 255 + .5).astype(np.uint8).squeeze(), {1: 'L', 3: 'RGB', 4: 'RGBA'}[len(c)]).save(OUT / n, optimize=True); print(n, a.shape, round((OUT / n).stat().st_size / 1e6, 2), 'MB')
def pori(n=1024):
    h = np.zeros((n, n)); g = 62; r = R
    d = np.full((n, n), 9.); P = (np.stack(np.meshgrid(np.arange(g), np.arange(g)), -1).reshape(-1, 2) + r.random((g * g, 2)) * .95) / g * n
    from scipy.spatial import cKDTree
    Q = np.concatenate([P + [i * n, j * n] for i in (-1, 0, 1) for j in (-1, 0, 1)]); sz = np.tile(r.random(len(P)), 9); y, x = np.mgrid[:n, :n]; D, I = cKDTree(Q).query(np.stack([x.ravel(), y.ravel()], 1), k=2); D = D.reshape(n, n, 2); I = I.reshape(n, n, 2)
    cell = np.clip((D[..., 1] - D[..., 0]) / 7, 0, 1); pit = np.exp(-(D[..., 0] / (1.6 + 2.2 * sz[I[..., 0]])) ** 2); h = .55 * nd.gaussian_filter(cell, 1, mode='wrap') - 1.0 * pit + .12 * fbm(n, 60, 400, .6, seed=1) + .15 * fbm(n, 4, 30, 1, seed=2)
    a, b = slope(h, 1.7); hh = (h - h.min()) / np.ptp(h); tone = .5 + .16 * fbm(n, 2, 60, 1.1, seed=3) + .05 * fbm(n, 60, 300, .5, seed=4); np.save('/tmp/h.npy', h)
    A = np.stack([a, b, .5 + (h - h.mean()) * .5, np.clip(tone, .02, 1)], -1); A = np.clip(A, 0, 1); Image.fromarray((np.maximum(A, 1 / 255) * 255).astype(np.uint8), 'RGBA').save(OUT / 'pori.png'); print('pori')
def kayu(n=2048):
    """planks run along v (y). 1 tile = 0.8 m wide x 1.6 m... four boards"""
    y, x = np.mgrid[:n, :n] / n; b = 4; k = np.floor(x * b); off = R.random(b)[k.astype(int)]; w = fbm(n, 1, 5, 1.2, (1, 4), 11) * .012 + fbm(n, 2, 12, 1.2, (1, 6), 12) * .004
    u = x * b + w * b; ring = np.sin((u * 9 + off * 30 + 1.8 * fbm(n, 1, 3, 1.4, (1, 3), 13) * .4) * 2 * np.pi); ring = .5 + .5 * ring; fib = fbm(n, 60, 900, .5, (1, 60), 14); fib2 = fbm(n, 20, 300, .8, (1, 40), 15)
    t = .50 + .15 * (ring ** 2 - .4) + .07 * fib + .07 * fib2 + .16 * (off - .5) + .05 * fbm(n, 1, 8, 1, seed=16); edge = np.minimum((x * b) % 1, 1 - (x * b) % 1) / b * n; gap = np.clip(edge / 3.0, 0, 1); scr = np.clip(fbm(n, 40, 500, .3, (.05, 1), 17) - 2.6, 0, 1)
    t = t * (.25 + .75 * gap) - .1 * scr; h = .5 + .12 * fib + .10 * fib2 - .12 * ring + .0 * t; h = h * gap - .1 * scr; sv('kayu.png', t); sv('kayu_b.png', h)
def polos(n=1024):
    """one plain board (no joints): furniture"""
    y, x = np.mgrid[:n, :n] / n; ring = .5 + .5 * np.sin((x * 14 + 1.1 * fbm(n, 1, 4, 1.3, (1, 5), 23)) * 2 * np.pi); fib = fbm(n, 60, 500, .4, (1, 50), 24); fib2 = fbm(n, 12, 200, .8, (1, 30), 25)
    sv('papan.png', .5 + .13 * (ring ** 2 - .4) + .08 * fib + .08 * fib2); sv('papan_b.png', .5 + .13 * fib + .12 * fib2 - .1 * ring)
def tembok(n=2048):
    s = fbm(n, 1, 12, 1.5, seed=31); st = fbm(n, 1, 60, 1.3, (1, .18), 32); cr = np.abs(fbm(n, 1, 24, 1.35, seed=33)); crack = np.clip(1 - cr / .018, 0, 1) * (fbm(n, 1, 6, 1.5, seed=34) > .9); g = fbm(n, 100, 900, .4, seed=35); bl = nd.gaussian_filter((fbm(n, 2, 40, 1.3, seed=36) > 1.55).astype(float), 1.2, mode='wrap')
    sv('tembok.png', .60 + .07 * s + .05 * st + .025 * g - .4 * crack - .18 * bl); sv('tembok_b.png', .55 + .06 * g + .05 * fbm(n, 20, 160, .9, seed=37) - .45 * crack - .14 * bl)
def kain(n=1024):
    y, x = np.mgrid[:n, :n] / n; k = 128; a = np.sin(x * k * np.pi * 2); b = np.sin(y * k * np.pi * 2); w = np.where(np.sin(x * k * np.pi) * np.sin(y * k * np.pi) > 0, np.abs(np.sin(y * k * np.pi * 2)), np.abs(np.sin(x * k * np.pi * 2))); f = fbm(n, 100, 450, .3, seed=41)
    sv('kain.png', .52 + .10 * (w - .6) + .05 * f + .05 * fbm(n, 1, 12, 1.2, seed=42)); sv('kain_b.png', .5 + .3 * (w - .6) + .07 * f)
def besi(n=1024):
    r = fbm(n, 2, 80, 1.2, seed=51); p = np.clip((r - .7) * 2, 0, 1); g = fbm(n, 80, 500, .4, seed=52); s = np.clip(fbm(n, 40, 450, .2, (.04, 1), 53) - 2.2, 0, 1)
    sv('besi.png', .62 - .32 * p + .04 * g + .25 * s); sv('besi_b.png', .6 - .25 * p + .1 * p * g + .02 * g - .12 * s); sv('besi_r.png', np.zeros_like(p), .38 + .5 * p + .05 * g, 1 - .85 * p)
def iris(n=1024):
    y, x = (np.mgrid[:n, :n] + .5) / n * 2 - 1; r = np.hypot(x, y); a = np.arctan2(y, x); s = np.zeros((n, n))
    for f, am, sd in ((60, .5, 1), (110, .4, 2), (190, .3, 3)): q = np.random.default_rng(sd); ph = nd.map_coordinates(fbm(512, 1, 20, 1, seed=60 + sd), [(r * 200) % 511, ((a / 2 / np.pi) % 1) * 511], order=1, mode='wrap'); s += am * np.sin(a * f + ph * 2.2)
    R_, pu = .50, .20; ir = (.20 + .11 * s) * (1 - .45 * np.clip((r - .30) / .2, 0, 1)) + .10 * np.exp(-((r - .27) / .035) ** 2); e = lambda q, w: np.clip((r - q) / w + .5, 0, 1); scl = .74 - .16 * np.clip((r - .6) / .4, 0, 1)
    v = np.zeros((n, n)); q = np.random.default_rng(9)
    for i in range(46):
        an, rr = q.random() * 6.283, 1.05; w = 1.6 + q.random() * 1.6
        for t in range(260):
            rr -= .0016; an += q.normal() * .011; X, Y = int((rr * np.cos(an) + 1) * n / 2), int((rr * np.sin(an) + 1) * n / 2)
            if rr < .56 + q.random() * .1: break
            if 1 < X < n - 2 and 1 < Y < n - 2: v[Y - 1:Y + 1, X - 1:X + 1] = max(.1, min(1, (rr - .5) * 2)) * .8
    v = nd.gaussian_filter(v, 1.0); c = ir * (1 - e(R_, .05)) + scl * e(R_, .05); c = c * e(pu, .02) + .004 * (1 - e(pu, .02)); c *= 1 - .5 * v * (r > .55); sv('iris.png', c)
def selimut(n=2048):
    """woven check blanket, 0.5 m per tile: crisp bands and thin lines, twill threads"""
    u = (np.arange(n) + .5) / n * 2 % 1; e = lambda a, b, w=.004: np.clip((u - a) / w + .5, 0, 1) * np.clip((b - u) / w + .5, 0, 1); g = 1 - .42 * e(.10, .46) + .75 * (e(.52, .535) + e(.965, .98)) + .5 * e(.27, .285); Y, X = np.mgrid[0:n, 0:n]; tw = ((X + Y) // 4 % 2).astype(float); w = np.where(tw > 0, g[None, :], g[:, None]); r = np.random.default_rng(3).random((n, n)); from scipy.ndimage import uniform_filter1d as uf; sv('selimut.png', np.clip(.40 * w * (.97 + .06 * tw) * (.95 + .10 * uf(r, 24, axis=0, mode='wrap')), 0, 1))
if __name__ == '__main__': selimut(); pori(); kayu(); polos(); tembok(); kain(); besi(); iris()
