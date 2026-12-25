# three TikTok covers for the floor-sofa podcast (plates: tokoh_bhap.ts, 1400 px/m: adult head centre (1610, 1610), 728 px wide; baby head centre (1664, 2200), 690 px wide)
KX, KY = 1610, 1610
def orang(n, w, X, Y, rot=0, kx=KX, ky=KY, hw=728, **k):
    """hero n with a head w px wide, head centre on (X, Y)"""
    return tokoh(n, w / hw, kx, ky, X, Y, rot, **k)
def bayi(n, w, X, Y, rot=0, **k): return orang(n, w, X, Y, rot, kx=1664, ky=2200, hw=690, **k)
def benda(n, w, X, Y, rot=0, gaya='', bayang=18):
    a, b = uk(n); h = w * b / a; return f'<img class="abs" src="file://{H / (n + ".png")}" style="left:{X - w / 2:.0f}px;top:{Y - h / 2:.0f}px;width:{w}px;transform:rotate({rot}deg);filter:drop-shadow(0 {bayang}px {bayang}px rgba(2,6,18,.6));{gaya}">'
def latar(n, gaya='', z=1.0, x=0, y=0): return f'<div class="l" style="overflow:hidden"><img src="file://{H / (n + ".png")}" style="position:absolute;left:{540 - 540 * z + x:.0f}px;top:{960 - 960 * z + y:.0f}px;width:{1080 * z:.0f}px;{gaya}"></div>'
def tumpuk(seed, isi, y0=1500, y1=1990, d0=120, d1=250, cekung=60):
    """a heap of story objects over the whole width: back rows small, front rows big. isi = [(plate, relative size, max tilt)]"""
    r = random.Random(seed); o = []; y = y0; i = 0
    while y < y1:
        q = (y - y0) / (y1 - y0); d = d0 + (d1 - d0) * q; x = -30 + r.uniform(0, d * .5)
        while x < 1130:
            n, s, t = isi[i % len(isi)]; i += 1 + (r.random() < .25); yy = y - cekung * (abs(x - 540) / 540) ** 2 + r.uniform(-14, 14); o.append((yy, benda(n, round(d * s * r.uniform(.94, 1.06)), x, yy, r.uniform(-t, t), bayang=10))); x += d * r.uniform(.72, .9)
        y += d * .46
    return ''.join(h for _, h in o)
BIRU = '.biru{font-family:Anton;background:linear-gradient(180deg,#f2ffff 0%,#5ceaff 34%,#1f93ff 64%,#4a2ae0 100%);-webkit-background-clip:text;background-clip:text;color:transparent}'
BAWAH = lambda y, k=.85: f'<div class="l" style="background:linear-gradient(180deg,rgba(6,6,22,0) {y / 19.2:.0f}%,rgba(6,6,22,{k}) {min(100, (y + 330) / 19.2):.0f}%)"></div>'
def cincin(x, y, L, warna=(('#120a0c', 64), ('#ff5a1a', 46), ('#ffd21a', 22))):
    """comic zigzag shock rings around (x, y)"""
    o = ''
    for R, n, a, t in L:
        pts = ' '.join(f'{x + math.cos(math.pi * i / n + a) * (R + (t if i % 2 else -t)):.0f},{y + math.sin(math.pi * i / n + a) * (R + (t if i % 2 else -t)):.0f}' for i in range(2 * n))
        o += ''.join(f'<polygon points="{pts}" fill="none" stroke="{c}" stroke-width="{w * R / 420:.0f}" stroke-linejoin="miter"/>' for c, w in warna)
    return f'<svg class="l" width="1080" height="1920" style="filter:drop-shadow(0 14px 16px rgba(40,0,0,.45))">{o}</svg>'
def uap(x, y, s, rot, flip=1):
    """a hard-edged jet of steam (from an ear)"""
    c = [(0, 0, 26), (46, -10, 38), (100, -22, 52), (164, -34, 66), (150, 34, 48), (226, -18, 58), (232, -84, 46), (292, -48, 40)]
    return f'<svg class="abs" style="left:{x - 40}px;top:{y - 200}px;overflow:visible;filter:drop-shadow(0 10px 10px rgba(20,2,6,.4))" width="400" height="400"><g transform="translate(40 200) rotate({rot}) scale({s * flip} {s})">' + ''.join(f'<circle cx="{a}" cy="{b}" r="{r + 9}" fill="#120a0c"/>' for a, b, r in c) + ''.join(f'<circle cx="{a}" cy="{b}" r="{r}" fill="#ffffff"/>' for a, b, r in c) + ''.join(f'<path d="M{a - r * .5:.0f} {b + r * .45:.0f}A{r * .7:.0f} {r * .7:.0f} 0 0 0 {a + r * .62:.0f} {b + r * .2:.0f}" fill="none" stroke="#c9d2ee" stroke-width="9" stroke-linecap="round"/>' for a, b, r in c[2:]) + '</g></svg>'
def marah(x, y, d, rot=0):
    """the cartoon 'angry vein' mark"""
    q = ''.join(f'<path transform="rotate({a})" d="M-15 -47C-13 -26 -26 -13 -47 -15" fill="none" stroke-linecap="round" stroke="{c}" stroke-width="{w}"/>' for c, w in (('#120a0c', 30), ('#ff2a3a', 17), ('#ff9a86', 5)) for a in (0, 90, 180, 270))
    return f'<svg class="abs" style="left:{x - d / 2}px;top:{y - d / 2}px;overflow:visible;transform:rotate({rot}deg);filter:drop-shadow(0 8px 8px rgba(40,0,0,.45))" width="{d}" height="{d}" viewBox="-62 -62 124 124">{q}</svg>'
TITIK = lambda c, a=.2, d=26: f'<div class="l" style="opacity:{a};background-image:radial-gradient({c} 26%,transparent 28%);background-size:{d}px {d}px;-webkit-mask-image:linear-gradient(200deg,#000 0%,transparent 60%)"></div>'

def poster_a():
    """KELUARGA / BHAPPPPP!: the family portrait nobody can hang in the living room"""
    b = f'<div class="l" style="background:url(file://{H / "damask.png"}) 180px 40px/360px 480px"></div>' + '<div class="l" style="background:radial-gradient(ellipse 760px 900px at 540px 470px,rgba(255,226,150,.5) 0,rgba(255,190,90,.12) 52%,rgba(2,14,12,.78) 100%)"></div>'
    fx, fy, fw = 540, 742, 1010; fh = fw * 2420 / 1920; q = fw / 1920
    b += f'<div class="abs" style="left:{fx - 730 * q - 6:.0f}px;top:{fy - 980 * q - 6:.0f}px;width:{1460 * q + 12:.0f}px;height:{1960 * q + 12:.0f}px;background:radial-gradient(circle 620px at 50% 30%,#d8455a 0,#8f1630 46%,#38040f 100%)"></div>' + rays(540, 420, a=.42, col='255,190,120', hot='255,236,190', R=560)
    b += benda('bingkai', fw, fx, fy, 0, bayang=34)
    b += orang('tamu', 330, 540, 408, 0, rim='255,226,150', rimd=(0, -7)) + orang('topi_foto', 312, 204, 446, -6, rim='255,226,150', rimd=(-3, -6)) + orang('wanita_foto', 304, 874, 486, 6, rim='255,226,150', rimd=(3, -6))
    b += orang('suami_foto', 356, 262, 856, -3, rim='255,226,150', rimd=(-3, -6)) + orang('istri_bhap', 356, 814, 850, 3, rim='255,226,150', rimd=(3, -6)) + bayi('bayi_bhap', 262, 540, 886, 0, rim='255,226,150', rimd=(0, -7))
    b += keringat(92, 730, 70, 18) + keringat(438, 702, 60, -20) + bintang(956, 150, 64, 8) + bintang(118, 196, 54, -8) + bintang(700, 226, 40, 8)
    b += BAWAH(1240) + tumpuk(5, [('kb', .84, 12), ('kh', .84, 14), ('ka', .84, 12), ('kp', .84, 14), ('kp', .84, 12)], 1590, 2020, 180, 270) + rays(540, 1660, a=.5, R=330) + benda('piala', 236, 540, 1660, 6, bayang=22) + title([('KELUARGA', 238, 'white'), ('BHAPPPPP!', 230, 'gold')], 1064, -3, cx=-26)
    return BASE, b + grade(540, 760, (960, 1180), k=.45)
def poster_c():
    """LUPA BELI / POPOK?!: she knows"""
    b = '<div class="l" style="background:radial-gradient(circle 1250px at 560px 560px,#ffe25a 0,#ff9a1e 30%,#f0381e 62%,#8a0a24 100%)"></div>' + TITIK('#7a0418', .32) + rays(560, 560, a=.75, col='255,240,150', hot='255,250,200', R=1300)
    b += cincin(560, 590, ((760, 30, .0, 34), (520, 26, .1, 26)))
    b += orang('istri_gigil', 640, 556, 566, 0, rim='255,250,190', rimd=(0, -8), dz=34)
    b += f'<div class="abs" style="left:0;top:0">{benda("hp8", 214, 158, 384, -11)}{benda("n99", 150, 254, 226, 8, bayang=10)}</div>'
    b += orang('suami_teriak', 342, 226, 922, -7, rim='255,240,170', rimd=(-4, -6)) + bayi('bayi_kaget', 270, 874, 946, 6, rim='255,240,170', rimd=(4, -6)) + keringat(66, 806, 70, 18) + keringat(400, 800, 62, -22) + marah(866, 330, 150, 8)
    b += BAWAH(1240, .8) + tumpuk(4, [('dus0', .98, 13), ('dus1', .98, 15), ('dus2', .98, 13)], 1590, 2020, 190, 290) + title([('LUPA BELI', 232, 'white'), ('POPOK?!', 280, 'gold')], 1046, -3, cx=-26)
    return BASE, b + grade(540, 760, (960, 1180), k=.45)
def poster_b():
    """ISTRI KABUR / VHOOOMB!: the getaway car at sunset (bg_tol: 3D still, she drives), he screams behind it"""
    b = latar('bg_tol', 'filter:saturate(1.12) contrast(1.05)')
    b += orang('suami_kaget', 318, 196, 906, -9, rim='255,214,150', rimd=(4, -6), dz=30) + keringat(52, 786, 66, 24) + keringat(346, 764, 58, -24) + bintang(1000, 420, 70, 8) + bintang(720, 250, 54, -8) + bintang(958, 1010, 60, 12)
    b += BAWAH(1240, .82) + tumpuk(7, [('awan0', 1.25, 20), ('dus1', .8, 26), ('awan1', 1.25, 24), ('dus0', .8, 30), ('awan2', 1.2, 20), ('dus2', .8, 24)], 1620, 2030, 190, 300) + title([('ISTRI KABUR', 206, 'white'), ('VHOOOMB!', 234, 'biru')], 1112, -3, cx=-32)
    return BASE + BIRU, b + grade(540, 760, (960, 1180), k=.45)
