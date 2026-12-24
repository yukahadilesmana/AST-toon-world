# three TikTok covers for "Malu sama Haji Bolot" HD (plates: tokoh_bolot_hd.ts, 1400 px/m: feet at (1610, 3136), head centre ~1.09 m higher; b_angkat: feet at (1750, 3556)).
KX, KY = 1610, 1610
def orang(n, w, X, Y, rot=0, kx=KX, ky=KY, **k):
    """hero n with a head w px wide, head centre on (X, Y)"""
    return tokoh(n, w / 728, kx, ky, X, Y, rot, **k)
def benda(n, w, X, Y, rot=0, gaya='', bayang=18):
    a, b = uk(n); h = w * b / a; return f'<img class="abs" src="file://{H / (n + ".png")}" style="left:{X - w / 2:.0f}px;top:{Y - h / 2:.0f}px;width:{w}px;transform:rotate({rot}deg);filter:drop-shadow(0 {bayang}px {bayang}px rgba(2,6,18,.6));{gaya}">'
def latar(n, gaya='', z=1.0, x=0, y=0): return f'<div class="l" style="overflow:hidden"><img src="file://{H / (n + ".png")}" style="position:absolute;left:{540 - 540 * z + x:.0f}px;top:{960 - 960 * z + y:.0f}px;width:{1080 * z:.0f}px;{gaya}"></div>'
def tumpuk(seed, isi, y0=1500, y1=1990, d0=120, d1=250, cekung=60):
    """a heap of story objects over the whole width: back rows small, front rows big. isi = [(plate, relative size, max tilt)]"""
    r = random.Random(seed); o = []; y = y0; i = 0
    while y < y1:
        q = (y - y0) / (y1 - y0); d = d0 + (d1 - d0) * q; x = -30 + r.uniform(0, d * .5)
        while x < 1130:
            n, s, t = isi[i % len(isi)]; i += 1 + (r.random() < .25); o.append((y - cekung * (abs(x - 540) / 540) ** 2 + r.uniform(-14, 14), benda(n, round(d * s * r.uniform(.94, 1.06)), x, y - cekung * (abs(x - 540) / 540) ** 2 + r.uniform(-14, 14), r.uniform(-t, t), bayang=10))); x += d * r.uniform(.72, .9)
        y += d * .46
    return ''.join(h for _, h in o)
SENJA = lambda a, b, c: f'<div class="l" style="background:linear-gradient(180deg,{a} 0%,{b} 46%,{c} 100%);mix-blend-mode:multiply"></div>'
BAWAH = lambda y, k=.85: f'<div class="l" style="background:linear-gradient(180deg,rgba(6,6,22,0) {y / 19.2:.0f}%,rgba(6,6,22,{k}) {min(100, (y + 330) / 19.2):.0f}%)"></div>'

GEMA = lambda x, y, r, rot: f'<svg class="abs" style="left:{x - 160}px;top:{y - 160}px;transform:rotate({rot}deg);filter:drop-shadow(0 8px 8px rgba(2,6,18,.5))" width="320" height="320" viewBox="-160 -160 320 320" fill="none" stroke-linecap="round">' + ''.join(f'<path d="M{-q * .77:.0f} {-q * .64:.0f}A{q} {q} 0 0 0 {-q * .77:.0f} {q * .64:.0f}" stroke="{c}" stroke-width="{w}"/>' for q in r for c, w in (('#17102a', 30), ('#fff6d8', 15))) + '</svg>'

def poster_a():
    """MALU SAMA / BOLOT!: he hides in his hoodie, the 83-year-old lifts iron right behind him"""
    b = latar('bg_pagi', 'filter:saturate(1.12) contrast(1.05)') + SENJA('#b48af0', '#ffc9b0', '#7a3a86') + rays(540, 480, a=.6, col='255,206,110', hot='255,238,180')
    b += orang('b_angkat', 276, 540, 520, 0, kx=1750, ky=2030, rim='255,232,150', rimd=(0, -7))
    b += orang('p_lol', 244, 146, 884, -5, rim='255,220,130') + orang('a_lol', 250, 918, 878, 4, rim='255,220,130')
    b += orang('r_ngumpet', 404, 540, 962, 0, rim='255,226,150', rimd=(0, -7)) + keringat(304, 822, 82, 24) + keringat(772, 812, 76, -20) + keringat(794, 916, 54, -28) + bintang(64, 330, 50, 10) + bintang(1016, 322, 46, -8)
    b += BAWAH(1230) + tumpuk(4, [('hp_catat', .56, 34), ('weker', .82, 18), ('bola8', .8, 14), ('hp_catat', .56, 40), ('bola3', .8, 14), ('weker', .8, 20)], 1590, 2020, 170, 270) + title([('MALU SAMA', 206, 'white'), ('BOLOT!', 286, 'gold')], 1050, -3, cx=-30)
    return BASE, b + grade(540, 800, (960, 1180), k=.5)
def poster_b():
    """LEBIH PAGI / DARI AYAM!: he crows into the megaphone, the rooster flies off its fence (bg_subuh: its own moon painted out)"""
    b = latar('bg_subuh', 'filter:saturate(1.15) contrast(1.05) brightness(1.08)') + rays(600, 560, a=.42, col='190,160,255', hot='255,226,190') + benda('bulan', 250, 900, 410, 6, bayang=0)
    b += ''.join(benda(n, w, x, y, r, bayang=8) for n, w, x, y, r in (('bulu0', 120, 82, 330, -30), ('bulu2', 104, 520, 336, 40), ('bulu3', 100, 62, 700, 70), ('bulu1', 96, 560, 470, -20), ('bulu0', 86, 1010, 640, 30), ('bulu2', 80, 330, 720, 24)))
    b += GEMA(238, 846, (62, 108, 154), 24) + benda('jago', 420, 262, 500, -30) + orang('b_toa', 440, 612, 806, -3, rim='255,226,150', rimd=(-4, -6), mirror=True) + keringat(452, 352, 60, 20)
    b += BAWAH(1200) + tumpuk(6, [('weker', .88, 18), ('jago', 1.0, 10), ('weker', .84, 22), ('jago_b', 1.0, 10)], 1590, 2020, 180, 280) + title([('LEBIH PAGI', 214, 'white'), ('DARI AYAM!', 222, 'gold')], 1070, -3, cx=-30)
    return BASE, b + grade(540, 780, (960, 1180), cold=True, k=.45)
def poster_c():
    """17 JANUARI / ADA APA?!: the detective, the calendar and the old man who heard nothing"""
    b = latar('bg_detektif', 'filter:saturate(1.12) contrast(1.05)', z=1.14, y=130) + SENJA('#ffd9a0', '#ffc890', '#6a2a1a') + rays(560, 640, a=.4)
    b += benda('kal17', 350, 206, 512, -8) + orang('b_denger', 280, 838, 534, 4, rim='255,226,150', rimd=(3, -6)) + benda('q_merah', 112, 1012, 338, 16) + benda('q_kuning', 126, 556, 384, -10) + benda('q_biru', 132, 978, 868, 14)
    b += orang('r_ngumpet', 226, 150, 934, -5, rim='255,226,150') + keringat(262, 838, 54, 20) + orang('n_lup', 448, 566, 884, -2, rim='255,226,150', rimd=(0, -7))
    b += BAWAH(1210) + tumpuk(9, [('q_kuning', .7, 24), ('hp_catat', .56, 36), ('q_biru', .7, 24), ('q_merah', .7, 24), ('hp_catat', .56, 36), ('q_ungu', .7, 24)], 1590, 2020, 175, 275) + title([('17 JANUARI', 208, 'white'), ('ADA APA?!', 246, 'gold')], 1062, -3, cx=-30)
    return BASE, b + grade(540, 780, (960, 1180), k=.5)
