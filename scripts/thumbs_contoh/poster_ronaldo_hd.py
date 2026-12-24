# three TikTok covers for "Ronaldo di Tebet" HD. Every hero plate is 1400 px/m: feet at (1610, 3136), head centre ~1.09 m higher.
KX, KY = 1610, 1610
def orang(n, w, X, Y, rot=0, **k):
    """hero n with a head w px wide, head centre on (X, Y)"""
    return tokoh(n, w / 728, KX, KY, X, Y, rot, **k)
def benda(n, w, X, Y, rot=0, gaya='', bayang=18):
    a, b = uk(n); h = w * b / a; return f'<img class="abs" src="file://{H / (n + ".png")}" style="left:{X - w / 2:.0f}px;top:{Y - h / 2:.0f}px;width:{w}px;transform:rotate({rot}deg);filter:drop-shadow(0 {bayang}px {bayang}px rgba(2,6,18,.6));{gaya}">'
def latar(n, gaya='', z=1.0, x=0, y=0): return f'<div class="l" style="overflow:hidden"><img src="file://{H / (n + ".png")}" style="position:absolute;left:{540 - 540 * z + x:.0f}px;top:{960 - 960 * z + y:.0f}px;width:{1080 * z:.0f}px;{gaya}"></div>'
def tumpuk(seed, isi, y0=1500, y1=1990, d0=120, d1=250, cekung=60):
    """a heap of story objects over the whole width: back rows small, front rows big. isi = [(plate, relative size, max tilt)]"""
    r = random.Random(seed); o = []; y = y0; i = 0
    while y < y1:
        q = (y - y0) / (y1 - y0); d = d0 + (d1 - d0) * q; x = -30 + r.uniform(0, d * .5)
        while x < 1130:
            n, s, t = isi[i % len(isi)]; i += 1 + (r.random() < .25); o.append((y - cekung * (abs(x - 540) / 540) ** 2 + r.uniform(-14, 14), benda(n, round(d * s * r.uniform(.94, 1.06)), x, y - cekung * (abs(x - 540) / 540) ** 2 + r.uniform(-14, 14), r.uniform(-t, t), bayang=10))); x += d * r.uniform(.62, .8)
        y += d * .46
    return ''.join(h for _, h in o)
SENJA = lambda a, b, c: f'<div class="l" style="background:linear-gradient(180deg,{a} 0%,{b} 46%,{c} 100%);mix-blend-mode:multiply"></div>'
BAWAH = lambda y, k=.85: f'<div class="l" style="background:linear-gradient(180deg,rgba(6,6,22,0) {y / 19.2:.0f}%,rgba(6,6,22,{k}) {min(100, (y + 330) / 19.2):.0f}%)"></div>'

def poster_a():
    """FINAL / DIBUBARIN!: he screams, the pitch keeper blows the final off, the cup flies away"""
    b = latar('bg_final', 'filter:saturate(1.12) contrast(1.05)') + SENJA('#5a63c8', '#8f86d8', '#3a3a86') + beams([(60, 40, 330, 1150, 420), (1020, 40, 750, 1150, 420), (330, 0, 470, 1000, 260), (750, 0, 610, 1000, 260)], a=.55)
    b += rays(540, 700, a=.42, col='255,196,110', hot='255,232,170') + konfeti(11, 30, 300, 1500, jauh=[(540, 640, 330), (150, 600, 210), (930, 640, 200), (905, 390, 190), (540, 1250, 470)])
    b += orang('j_pluit', 300, 165, 640, -5, rim='255,214,120', sisi=('kiri', 'rgba(30,20,80,.45)')) + orang('k1', 262, 922, 560, 6, rim='255,214,120', sisi=('kanan', 'rgba(30,20,80,.45)'))
    b += orang('ro_teriak', 505, 535, 828, -2, rim='255,226,150', rimd=(0, -7)) + benda('piala_t', 330, 880, 392, 10) + bintang(1010, 320, 60, 10) + bintang(756, 318, 44, -8) + keringat(250, 620, 84, 24) + keringat(806, 668, 74, -20)
    b += benda('bola', 150, 62, 1150, 20, bayang=10) + benda('kerucut', 190, 158, 1166, -5, bayang=10) + BAWAH(1180) + tumpuk(5, [('bola', .92, 180), ('cup', .9, 26), ('kerucut', .95, 24), ('bola', 1.0, 180), ('kartu', .62, 40)], 1575, 2010, 160, 270) + title([('FINAL', 292, 'white'), ('DIBUBARIN!', 228, 'red')], 1002, -3, cx=-26)
    return BASE, b + grade(540, 800, (960, 1180), k=.6)
def poster_b():
    """RONALDO / KE TEBET?!: the star among the PSPT kids, a hen on his head"""
    b = latar('bg_tebet', 'filter:saturate(1.1) contrast(1.05)') + SENJA('#ffb36a', '#ffd9a0', '#c87a50') + rays(540, 640, a=.5)
    b += orang('b_smug', 250, 165, 625, -4, rim='255,220,130', gelap=.08) + orang('k3c', 240, 925, 520, 5, rim='255,220,130', gelap=.08)
    b += orang('ro_kaget', 450, 540, 892, 0, rim='255,226,150', rimd=(0, -7)) + benda('ayam', 205, 566, 372, -3, bayang=8) + orang('k1w', 268, 128, 812, -5, rim='255,226,150') + orang('k2', 268, 950, 806, 6, rim='255,226,150') + keringat(296, 700, 84, 22) + keringat(782, 730, 70, -18)
    b += BAWAH(1200) + tumpuk(8, [('bola', .95, 180), ('ayam', .92, 9), ('kerucut', .92, 22), ('bola', .85, 180), ('bola', .9, 180)], 1580, 2010, 165, 270) + title([('RONALDO', 262, 'white'), ('KE TEBET?!', 232, 'gold')], 1034, -3, cx=-24)
    return BASE, b + grade(540, 820, (960, 1180), k=.5)
def poster_c():
    """TIBA-TIBA / KAMPANYE!: the megaphone right in his ear"""
    b = latar('bg_kampanye', 'filter:saturate(1.12) contrast(1.05)') + SENJA('#8a5ae0', '#c79af0', '#4a2a90') + rays(330, 620, a=.5, col='214,150,255', hot='255,226,160')
    b += ''.join(benda('brosur', w, x, y, r) for w, x, y, r in ((104, 560, 356, -14), (92, 700, 318, 20), (112, 1000, 372, 28), (84, 64, 300, -20), (86, 470, 268, 24)))
    b += orang('ro_telinga', 385, 806, 800, 6, rim='255,226,150', rimd=(4, -6)) + orang('c_toa', 440, 250, 640, -3, rim='255,220,130', rimd=(-3, -7)) + orang('s1', 228, 112, 938, -6, rim='255,220,130') + keringat(1012, 640, 80, 24)
    b += ''.join(benda('brosur', w, x, y, r) for w, x, y, r in ((96, 556, 900, -20), (84, 1030, 930, 16))) + BAWAH(1200)
    b += tumpuk(3, [('brosur', .72, 60), ('brosur', .66, 80), ('bola', .8, 180), ('brosur', .7, 70)], 1575, 2010, 170, 280) + title([('TIBA-TIBA', 252, 'white'), ('KAMPANYE!', 218, 'gold')], 1042, -3, cx=-24)
    return BASE, b + grade(540, 800, (960, 1180), k=.55)
