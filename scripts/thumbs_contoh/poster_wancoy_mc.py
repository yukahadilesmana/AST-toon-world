# three TikTok covers for "Wancoy MC" HD (plates: tokoh_wancoy_mc.ts, 1400 px/m: feet at (1610, 3136), head centre ~1.09 m higher; empty sets: a temporary copy of the story without people).
KX, KY = 1610, 1610
def orang(n, w, X, Y, rot=0, kx=KX, ky=KY, **k):
    """hero n with a head w px wide, head centre on (X, Y)"""
    return tokoh(n, w / 728, kx, ky, X, Y, rot, **k)
def benda(n, w, X, Y, rot=0, gaya='', bayang=18):
    a, b = uk(n); h = w * b / a; return f'<img class="abs" src="file://{H / (n + ".png")}" style="left:{X - w / 2:.0f}px;top:{Y - h / 2:.0f}px;width:{w}px;transform:rotate({rot}deg);filter:drop-shadow(0 {bayang}px {bayang}px rgba(2,6,18,.6));{gaya}">'
def latar(n, gaya='', z=1.0, x=0, y=0): return f'<div class="l" style="overflow:hidden"><img src="file://{H / (n + ".png")}" style="position:absolute;left:{540 - 540 * z + x:.0f}px;top:{960 - 960 * z + y:.0f}px;width:{1080 * z:.0f}px;{gaya}"></div>'
def tumpuk(seed, isi, y0=1500, y1=1990, d0=120, d1=250, cekung=60, rapat=(.72, .9)):
    """a heap of story objects over the whole width: back rows small, front rows big. isi = [(plate, relative size, max tilt)]"""
    r = random.Random(seed); o = []; y = y0; i = 0
    while y < y1:
        q = (y - y0) / (y1 - y0); d = d0 + (d1 - d0) * q; x = -30 + r.uniform(0, d * .5)
        while x < 1130:
            n, s, t = isi[i % len(isi)]; i += 1 + (r.random() < .25); yy = y - cekung * (abs(x - 540) / 540) ** 2 + r.uniform(-14, 14); o.append((yy, benda(n, round(d * s * r.uniform(.94, 1.06)), x, yy, r.uniform(-t, t), bayang=10))); x += d * r.uniform(*rapat)
        y += d * .46
    return ''.join(h for _, h in o)
def undak(x, y, w, h, muka='#5a2ac8', tepi='#ffc93a'):
    """a stage riser: bright edge strip + painted front, ink lines"""
    return f'<div class="abs" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;box-sizing:border-box;border:7px solid {INK};background:linear-gradient(180deg,{tepi} 0 15px,{INK} 15px 21px,{muka} 21px,#2c1278 100%)"></div>'
SENJA = lambda a, b, c: f'<div class="l" style="background:linear-gradient(180deg,{a} 0%,{b} 46%,{c} 100%);mix-blend-mode:multiply"></div>'
BAWAH = lambda y, k=.85: f'<div class="l" style="background:linear-gradient(180deg,rgba(6,6,22,0) {y / 19.2:.0f}%,rgba(6,6,22,{k}) {min(100, (y + 330) / 19.2):.0f}%)"></div>'

def poster_a():
    """PRESIDEN / NYAMAR?!: the false moustache fools nobody, his two guards still stand behind him"""
    b = latar('bg_oranye', 'filter:saturate(1.12) contrast(1.05)', z=1.1, y=-40) + SENJA('#a88af0', '#ffd0b0', '#7a2a7a') + rays(540, 560, a=.55, col='255,206,110', hot='255,238,180')
    b += orang('p_silang', 220, 206, 534, -3, rim='255,220,130') + orang('p_silang', 220, 874, 534, 3, rim='255,220,130', mirror=True)
    b += orang('j_sst', 468, 540, 714, -2, rim='255,226,150', rimd=(0, -7))
    b += orang('w_syok', 262, 180, 902, -5, rim='255,226,150') + orang('k_boks', 246, 908, 898, 4, rim='255,226,150') + keringat(304, 796, 56, 24) + bintang(800, 372, 60, 10) + bintang(286, 330, 50, -8)
    b += BAWAH(1240, .7) + tumpuk(5, [('p_kumis', 1.1, 9), ('kumisC', .8, 24), ('mik', .4, 34), ('p_topeng', 1.1, 9), ('kumisC', .8, 24), ('p_mic', 1.02, 10), ('ht', .42, 20), ('p_lampu', 1.1, 9)], 1570, 2060, 200, 300, rapat=(.6, .78)) + title([('PRESIDEN', 254, 'white'), ('NYAMAR?!', 238, 'gold')], 1046, -3, cx=-24)
    return BASE, b + grade(540, 780, (960, 1180), k=.5)
def poster_b():
    """TOPENGNYA / DIBUKA!: the face comes off and there is another one below"""
    b = latar('bg_topeng', 'filter:saturate(1.1) contrast(1.05) brightness(.95)', z=1.3, x=-152, y=44) + SENJA('#5a6ae0', '#9ad8ff', '#1a2a7a') + beams([(180, -20, 520, 1150, 620), (900, -20, 560, 1150, 620)], a=.55) + rays(540, 640, a=.45, col='150,230,255', hot='255,244,200')
    b += benda('m_mcS', 150, 106, 560, -14) + benda('m_mcG', 156, 974, 560, 12) + benda('m_mcF4', 128, 186, 386, 10) + benda('m_mcB', 128, 894, 386, -9)
    b += orang('w_syok', 262, 168, 900, -5, rim='190,236,255') + orang('k3_syok', 250, 912, 900, 5, rim='190,236,255') + orang('t55', 470, 540, 792, 0, rim='255,236,170', rimd=(0, -7)) + keringat(294, 792, 54, 24) + bintang(318, 640, 56, 10) + bintang(780, 596, 64, -8)
    b += BAWAH(1130, .92) + tumpuk(7, [('m_mcJ', .8, 60), ('m_mcA', .78, 70), ('m_mcW', .8, 50), ('m_mcK3', .8, 66), ('m_mcS', .78, 60), ('m_mcF1', .78, 70), ('m_mcK2', .8, 56), ('m_mcF6', .78, 66)], 1600, 2060, 190, 290, rapat=(.6, .76)) + title([('TOPENGNYA', 208, 'white'), ('DIBUKA!', 288, 'gold')], 1062, -3, cx=-26)
    return BASE, b + grade(540, 780, (960, 1180), cold=True, k=.5)
def poster_c():
    """YANG MANA / BANG?!: four suspects with the same moustache, the MC gets all the blame"""
    b = latar('bg_tanya', 'filter:saturate(1.12) contrast(1.05)', z=1.1, y=-30) + SENJA('#c8a0ff', '#ffc0e0', '#4a1a8a') + rays(540, 700, a=.5, col='255,170,230', hot='255,236,190')
    b += undak(170, 868, 740, 150) + orang('s2', 206, 300, 450, -2, rim='255,220,150') + orang('s3', 206, 780, 450, 2, rim='255,220,150') + undak(-30, 986, 1140, 150) + orang('s1', 204, 122, 574, -3, rim='255,220,150') + orang('s4', 204, 958, 574, 3, rim='255,220,150')
    b += orang('a1', 226, 20, 962, 0, rim='255,226,150') + orang('a2', 226, 1060, 962, 0, rim='255,226,150') + orang('w_teriak', 404, 540, 872, 0, rim='255,226,150', rimd=(0, -7)) + keringat(316, 762, 76, 24) + keringat(772, 758, 72, -20)
    b += BAWAH(1240, .7) + ''.join(orang(n, w, x, y, r, rim='255,190,120', rimd=(0, -5)) for n, w, x, y, r in (('f2', 200, 60, 1660, -4), ('f4', 200, 300, 1640, 3), ('f5', 200, 540, 1650, 0), ('f7', 200, 780, 1640, -3), ('f8', 200, 1020, 1660, 4), ('f1', 270, 170, 1800, 4), ('f3', 280, 540, 1820, -2), ('f6', 270, 910, 1800, 2)))
    b += f'<div class="abs" style="left:452px;top:1058px;width:64px;height:186px;background:{INK};transform:rotate(-3deg)"></div>' + title([('YANG MANA', 214, 'white'), ('BANG?!', 300, 'gold')], 1050, -3, cx=-24)
    return BASE, b + grade(540, 780, (960, 1180), k=.5)
