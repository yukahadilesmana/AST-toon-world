# three TikTok covers for "Podcast Duit" HD (plates: tokoh_duit.ts; people 1400 px/m: body centre x 1610, head centre y ~1610; giant Wancoy 2300 px/m: (2185, 1483); pocket kantongHD 760 px/m, 1976x2470, bag x 138..1838, lip y ~990).
def orang(n, w, X, Y, rot=0, **k):
    """hero n with a head about w px wide, head centre on (X, Y)"""
    return tokoh(n, w / 740, 1610, 1610, X, Y, rot, **k)
def besar(n, w, X, Y, rot=0, **k): return tokoh(n, w / 1290, 2185, 1483, X, Y, rot, **k)
def gbr(n, w, X, Y, rot=0, gaya='', bayang=18, z=''):
    a, b = uk(n); h = w * b / a; f = f'filter:drop-shadow(0 {bayang}px {bayang}px rgba(4,4,24,.6));' if bayang else ''; return f'<img class="abs" src="file://{H / (n + ".png")}" style="left:{X - w / 2:.0f}px;top:{Y - h / 2:.0f}px;width:{w:.0f}px;transform:rotate({rot}deg);{f}{gaya}">'
def latar(n, gaya='', z=1.0, x=0, y=0): return f'<div class="l" style="overflow:hidden"><img src="file://{H / (n + ".png")}" style="position:absolute;left:{540 - 540 * z + x:.0f}px;top:{960 - 960 * z + y:.0f}px;width:{1080 * z:.0f}px;{gaya}"></div>'
SENJA = lambda a, b, c: f'<div class="l" style="background:linear-gradient(180deg,{a} 0%,{b} 46%,{c} 100%);mix-blend-mode:multiply"></div>'
BAWAH = lambda y, k=.85: f'<div class="l" style="background:linear-gradient(180deg,rgba(6,6,22,0) {y / 19.2:.0f}%,rgba(6,6,22,{k}) {min(100, (y + 330) / 19.2):.0f}%)"></div>'
def kantong(v, w, X, Y, rot=0, isi='', rim='255,214,130', bayang=30):
    """the hungry pocket, bag w px wide, middle of its lip on (X, Y); isi = things between the mouth and the front of the pocket (they sink into it)"""
    s = w / 1700; L, T0, W_, H_ = X - 988 * s, Y - 1000 * s, 1976 * s, 2470 * s; im = lambda n, f='': f'<img src="file://{H / (n + ".png")}" style="position:absolute;left:{L:.1f}px;top:{T0:.1f}px;width:{W_:.1f}px;{f}">'
    g = f'filter:drop-shadow(0 0 2px rgba({rim},.95)) drop-shadow(0 -6px 8px rgba({rim},.75)) drop-shadow(0 {bayang}px {bayang}px rgba(4,4,24,.62));'
    return f'<div class="l" style="transform-origin:{X}px {Y}px;transform:rotate({rot}deg);{g}">{im(f"kt{v}b")}{isi}{im(f"kt{v}d")}</div>'
def duit(w, X, Y, rot=0, bend=0.0, bayang=16, seed=1, gelap=0.0):
    """a flying note, bent into a soft wave: vertical slices, each with its own height and light"""
    a, b = uk('duit'); h = w * b / a; n = 26; o = ''
    for i in range(n):
        u = (i + .5) / n; dy = math.sin(u * math.pi * 1.5 + seed) * bend * h; q = math.cos(u * math.pi * 1.5 + seed) * bend; sh = -q * .55; c = f'rgba(255,255,255,{min(.34, sh):.2f})' if sh > 0 else f'rgba(60,0,40,{min(.42, -sh):.2f})'
        x = i * w / n; o += f'<div style="position:absolute;left:{x:.2f}px;top:{dy:.1f}px;width:{w / n + .8:.2f}px;height:{h:.1f}px;transform:skewY({math.degrees(math.atan(q * math.pi * 1.5 * h / w)):.1f}deg);background:linear-gradient({c},{c}),url(file://{H / "duit.png"}) {-x:.2f}px 0/{w:.1f}px {h:.1f}px no-repeat"></div>'
    d = f'<div style="position:absolute;inset:0;background:rgba(10,4,40,{gelap})"></div>' if gelap else ''
    return f'<div class="abs" style="left:{X - w / 2:.0f}px;top:{Y - h / 2:.0f}px;width:{w:.0f}px;height:{h:.0f}px;transform:rotate({rot}deg);filter:drop-shadow(0 {bayang}px {bayang * .8:.0f}px rgba(4,4,24,.55)){f" brightness({1 - gelap:.2f})" if gelap else ""}">{o}</div>'
def bara(seed, n=90, y0=200, y1=1800, warna=('#ffd76a', '#ff9a3a', '#ff5a2a'), jauh=()):
    """sharp glowing sparks with a short tail, never over the boxes in jauh [(x0, y0, x1, y1)]"""
    r = random.Random(seed); o = ''
    for _ in range(n):
        x, y, q, c = r.uniform(0, 1080), r.uniform(y0, y1), r.uniform(2.2, 7.5) * (1.5 if r.random() < .12 else 1), r.choice(warna)
        if any(a < x < c2 and b < y < d for a, b, c2, d in jauh): continue
        an = r.uniform(-.9, .9); L = q * r.uniform(2.2, 4.6); dx, dy = math.sin(an), math.cos(an); u, v = dy * q * .62, -dx * q * .62
        for k, f in ((1, c), (.55, '#fff6c8')): o += f'<polygon points="{x - dx * L * k:.1f},{y - dy * L * k:.1f} {x + u * k:.1f},{y + v * k:.1f} {x + dx * L * .8 * k:.1f},{y + dy * L * .8 * k:.1f} {x - u * k:.1f},{y - v * k:.1f}" fill="{f}"/>'
    return f'<svg class="l" width="1080" height="1920">{o}</svg>'
KAIN = lambda c0='#3a56c4', cm='#1d2f86', c1='#0c1238', x=540, y=640: (f'<div class="l" style="background:radial-gradient(ellipse 900px 1000px at {x}px {y}px,{c0} 0%,{cm} 46%,{c1} 100%)"></div>'
    '<div class="l" style="background:repeating-linear-gradient(118deg,rgba(255,255,255,.075) 0 3px,rgba(0,0,24,.10) 3px 8px);mix-blend-mode:overlay"></div><div class="l" style="background:repeating-linear-gradient(118deg,rgba(190,210,255,.05) 0 2px,rgba(0,0,0,0) 2px 9px)"></div>')
def poster_a():
    """GUE NGGAK / MINTA!: his hand says no, his pocket says yes"""
    b = latar('bg_jalan', 'filter:saturate(1.12) contrast(1.06)', z=1.14, y=-40) + SENJA('#8a5ad0', '#ffc890', '#7a3a86') + rays(470, 560, a=.6, col='255,170,70', hot='255,232,160')
    b += duit(250, 940, 330, 14, .2, seed=3, gelap=.1) + duit(230, 640, 372, -16, .2, seed=1, gelap=.1)
    b += orang('r_sodorG', 300, 880, 590, 4, rim='255,220,140', rimd=(5, -5))
    b += besar('w_besarT', 460, 310, 570, -2, rim='255,226,150', rimd=(0, -7))
    b += kantong(2, 500, 566, 968, 2, isi=duit(250, 512, 924, -64, .16, seed=2, bayang=8) + duit(250, 622, 918, -112, .16, seed=4, bayang=8))
    b += BAWAH(1070, .94) + bara(5, 80, y1=1500, jauh=((60, 330, 560, 860), (560, 560, 760, 900), (700, 420, 1060, 760), (300, 760, 840, 1100), (0, 1080, 1080, 1510)))
    b += title([('GUE NGGAK', 214, 'white'), ('MINTA!', 264, 'gold')], 1054, -3, cx=-26)
    return BASE, b + grade(520, 700, (960, 1180), k=.42)
def poster_b():
    """ENTAR DULU!: alone on the lip against the biggest note in the world"""
    b = KAIN() + rays(540, 560, a=.6, col='255,190,90', hot='255,236,170')
    b += kantong(2, 1010, 540, 830, 0, isi=duit(820, 540, 330, -90, .05, seed=2, bayang=14) + orang('w_angkat', 262, 540, 652, 0, rim='255,236,180', rimd=(0, -6)))
    b += keringat(376, 520, 62, -34) + keringat(706, 512, 62, 34) + keringat(352, 612, 46, -58) + keringat(730, 606, 46, 58)
    b += BAWAH(1010, .92) + bara(9, 90, y1=1500, jauh=((0, 1040, 1080, 1510), (340, 440, 740, 960), (60, 400, 400, 740), (680, 400, 1020, 740)))
    b += title([('ENTAR', 268, 'white'), ('DULU!!', 312, 'gold')], 958, -3, cx=-12)
    return BASE, b + grade(540, 700, (960, 1180), k=.46)
def poster_c():
    """TAHAN!!: two friends against a hungry pocket"""
    b = KAIN('#ff8a3c', '#c22a5e', '#2a0a2e') + rays(540, 640, a=.7, col='255,190,80', hot='255,240,180')
    b += kantong(2, 1010, 540, 770, 0, isi=duit(660, 540, 610, -90, .05, seed=2, bayang=14))
    b += orang('r_tarik', 262, 218, 872, 0, rim='255,236,170', rimd=(-5, -5)) + orang('g_tarik', 262, 858, 862, 0, rim='255,236,170', rimd=(5, -5))
    b += keringat(368, 742, 50, 34) + keringat(716, 732, 50, -34) + BAWAH(1090, .92) + bara(12, 110, y1=1500, jauh=((0, 1100, 1080, 1510), (60, 330, 400, 1060), (680, 330, 1020, 1060), (400, 300, 690, 1060)))
    b += title([('TAHAN!!', 324, 'gold')], 1126, -3, cx=-24)
    return BASE, b + grade(540, 720, (960, 1180), k=.46)
