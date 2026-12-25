# three TikTok covers for the taxi story (plates: scripts/thumbs_contoh/poster_taksi.ts, 1400 px/m; adult head centre (1610, 1610), 728 px wide; seated man with the peci: (1610, 1185), 728 px)
def orang(n, w, X, Y, rot=0, kx=1610, ky=1610, hw=728, **k): return tokoh(n, w / hw, kx, ky, X, Y, rot, **k)
def benda(n, w, X, Y, rot=0, gaya='', bayang=18):
    a, b = uk(n); h = w * b / a; return f'<img class="abs" src="file://{H / (n + ".png")}" style="left:{X - w / 2:.0f}px;top:{Y - h / 2:.0f}px;width:{w}px;transform:rotate({rot}deg);filter:drop-shadow(0 {bayang}px {bayang}px rgba(2,6,18,.6));{gaya}">'
def latar(n, gaya='', z=1.0, x=0, y=0, klip=''): return f'<div class="l" style="overflow:hidden;{klip}"><img src="file://{H / (n + ".png")}" style="position:absolute;left:{540 - 540 * z + x:.0f}px;top:{960 - 960 * z + y:.0f}px;width:{1080 * z:.0f}px;{gaya}"></div>'
BAWAH = lambda y, k=.85, c='6,6,22': f'<div class="l" style="background:linear-gradient(180deg,rgba({c},0) {y / 19.2:.0f}%,rgba({c},{k}) {min(100, (y + 330) / 19.2):.0f}%)"></div>'
TITIK = lambda c, a=.2, d=26: f'<div class="l" style="opacity:{a};background-image:radial-gradient({c} 26%,transparent 28%);background-size:{d}px {d}px;-webkit-mask-image:linear-gradient(200deg,#000 0%,transparent 60%)"></div>'
def hidung(x0, y0, x1, y1, w0, w1, n=7):
    """the liar's nose: a skin tube with rings from the face (x0, y0) to its tip (x1, y1), a twig with two leaves near the tip"""
    L = math.hypot(x1 - x0, y1 - y0); a = math.degrees(math.atan2(y1 - y0, x1 - x0)); d = f'M0 {-w0 / 2}L{L - w1 / 2:.0f} {-w1 / 2}A{w1 / 2} {w1 / 2} 0 0 1 {L - w1 / 2:.0f} {w1 / 2}L0 {w0 / 2}Z'
    ring = ''.join(f'<path d="M{L * i / n:.0f} {-(w0 + (w1 - w0) * i / n) / 2 + 3:.0f}Q{L * i / n + 20:.0f} 0 {L * i / n:.0f} {(w0 + (w1 - w0) * i / n) / 2 - 3:.0f}" fill="none" stroke="#2b1a2c" stroke-width="6" stroke-linecap="round"/><path d="M{L * i / n + 9:.0f} {-(w0 + (w1 - w0) * i / n) / 2 + 8:.0f}Q{L * i / n + 29:.0f} 0 {L * i / n + 9:.0f} {(w0 + (w1 - w0) * i / n) / 2 - 8:.0f}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>' for i in range(1, n))
    s = 1 if x1 > x0 else -1; daun = f'<g transform="translate({L - w1 * 1.9:.0f} {s * w1 / 2 - 4 * s:.0f}) rotate({-a:.1f})"><path d="M0 0C6 22 2 40 10 62" fill="none" stroke="#120a0c" stroke-width="22" stroke-linecap="round"/><path d="M0 0C6 22 2 40 10 62" fill="none" stroke="#9a5a24" stroke-width="11" stroke-linecap="round"/>' + ''.join(f'<g transform="translate({6} {52}) rotate({r})"><path d="M0 0C38 -34 92 -34 126 0C92 34 38 34 0 0Z" fill="#35c23f" stroke="#120a0c" stroke-width="9" stroke-linejoin="round"/><path d="M8 0L112 0M40 -1L56 -18M66 -1L82 -16M40 1L56 18M66 1L82 16" fill="none" stroke="#0e6a22" stroke-width="5" stroke-linecap="round"/><path d="M24 -14C46 -26 74 -26 96 -14" fill="none" stroke="#b6ff9a" stroke-width="6" stroke-linecap="round"/></g>' for r in (38, 138)) + '</g>'
    return f'<svg class="l" width="1080" height="1920" style="filter:drop-shadow(0 20px 16px rgba(40,4,10,.5))"><defs><linearGradient id="hd" x1="0" y1="{0 if s > 0 else 1}" x2="0" y2="{1 if s > 0 else 0}"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#fdf8f2"/><stop offset=".78" stop-color="#e6dcec"/><stop offset="1" stop-color="#c3b6d6"/></linearGradient></defs><g transform="translate({x0} {y0}) rotate({a:.1f})">{daun}<path d="{d}" fill="url(#hd)"/><path d="{d[:-1]}" fill="none" stroke="#2b1a2c" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/>{ring}</g></svg>'
def hujan(seed, n=70, klip=''):
    r = random.Random(seed); return f'<svg class="l" width="1080" height="1920" style="{klip}">' + ''.join((lambda x, y, l: f'<path d="M{x:.0f} {y:.0f}l{-l * .16:.0f} {l:.0f}" stroke="#dff4ff" stroke-width="{r.uniform(3, 6):.1f}" stroke-linecap="round" opacity="{r.uniform(.45, .9):.2f}"/>')(r.uniform(0, 1080), r.uniform(-40, 1700), r.uniform(50, 120)) for _ in range(n)) + '</svg>'

BULAN = lambda x, y, r: f'<svg class="abs" style="left:{x - r * 1.2:.0f}px;top:{y - r * 1.2:.0f}px;filter:drop-shadow(0 0 26px rgba(255,232,160,.75))" width="{r * 2.4:.0f}" height="{r * 2.4:.0f}" viewBox="-120 -120 240 240"><defs><radialGradient id="bl" cx=".38" cy=".36" r=".75"><stop offset="0" stop-color="#fffbe2"/><stop offset=".62" stop-color="#ffeeb4"/><stop offset="1" stop-color="#e8c878"/></radialGradient></defs><circle r="100" fill="url(#bl)" stroke="#171030" stroke-width="3.4"/>' + ''.join(f'<ellipse cx="{a}" cy="{b}" rx="{c}" ry="{c * .9:.1f}" fill="#e6c983"/><path d="M{a - c * .8:.1f} {b - c * .3:.1f}Q{a - c * .3:.1f} {b - c:.1f} {a + c * .5:.1f} {b - c * .72:.1f}" fill="none" stroke="#b9924a" stroke-width="3" stroke-linecap="round"/>' for a, b, c in ((-34, 14, 20), (30, 44, 14), (44, -6, 11), (-6, 66, 9), (-62, 50, 8), (72, 26, 6))) + '</svg>'
def poster_a():
    """KATA SIAPA / LU?!: the boss in front of his golden hotel, the two who pitied him cannot believe it"""
    b = latar('bg_hotel', 'filter:saturate(1.12) contrast(1.06) brightness(1.05)', 1.0, 0, -18) + BULAN(822, 98, 188) + '<div class="l" style="background:radial-gradient(ellipse 640px 620px at 540px 760px,rgba(255,220,120,.5) 0,rgba(255,180,60,.14) 55%,rgba(8,6,40,.34) 100%)"></div>' + rays(540, 800, a=.42, R=1100)
    b += benda('duit', 190, 122, 610, -24, bayang=12) + benda('duit', 180, 952, 580, 22, bayang=12) + benda('duit', 150, 214, 520, 16, bayang=10) + benda('duit', 140, 872, 690, -16, bayang=10)
    b += orang('bos', 500, 540, 800, 0, rim='255,226,140', rimd=(0, -9), dz=34) + bintang(356, 640, 84, -8) + bintang(738, 566, 64, 10)
    b += orang('rt', 330, 206, 940, -4, rim='255,214,120', rimd=(-4, -6)) + orang('vs', 330, 868, 936, 4, rim='255,214,120', rimd=(4, -6)) + keringat(34, 846, 66, 20) + keringat(1034, 850, 58, -20)
    b += BAWAH(1210, .9) + title([('KATA SIAPA', 226, 'white'), ('LU?!', 372, 'gold')], 1112, -3, lead=.95, cx=-10)
    return BASE, b + grade(540, 740, (960, 1180), k=.42)
def poster_b():
    """DIKIBULIN / 10 TAHUN!: a taxi drives up along the liar's nose"""
    b = '<div class="l" style="background:radial-gradient(circle 1300px at 460px 560px,#ffe25a 0,#ff9a1e 28%,#f0381e 60%,#7a0a2c 100%)"></div>' + TITIK('#7a0418', .32) + rays(380, 560, a=.8, col='255,240,150', hot='255,250,200', R=1350)
    for n, w, x, y, r in (('k0', 142, 664, 172, -12), ('k1', 146, 812, 186, 3), ('k3', 150, 962, 236, 13)): b += benda(n, w, x, y, r, bayang=14)
    X, Y = 316, 600; b += orang('gs2', 620, X, Y, 0, ky=1185, rim='255,250,190', rimd=(0, -8), dz=34)
    b += orang('rt', 390, 768, 940, 4, rim='255,240,170', rimd=(4, -6)) + keringat(1016, 884, 74, -20) + keringat(546, 946, 60, 20)
    b += hidung(X + 268, Y + 114, 1046, 604, 86, 70, 5) + benda('taksi_s', 420, 846, 548, -13, bayang=8)
    b += BAWAH(1230, .95, '34,3,22') + title([('DIKIBULIN', 252, 'white'), ('10 TAHUN!', 270, 'gold')], 1122, -3, cx=-14)
    return BASE, b + grade(540, 760, (960, 1180), k=.45)
def poster_c():
    """SUPIR TAKSI? / MANAGER!: one man, two halves"""
    zz = [(560, -10), (520, 300), (566, 390), (514, 610), (560, 730), (520, 950), (566, 1060), (530, 1270), (556, 1400), (540, 1930)]
    ki = 'clip-path:polygon(0 0,' + ','.join(f'{x}px {y}px' for x, y in zz) + ',0 1920px)'; ka = 'clip-path:polygon(1080px 0,' + ','.join(f'{x}px {y}px' for x, y in zz) + ',1080px 1920px)'
    b = latar('bg_jalan', 'filter:saturate(1.1) contrast(1.06)', 1.0, klip=ki) + latar('bg_lobi', 'filter:saturate(1.15) contrast(1.06) brightness(1.06)', 1.0, 60, klip=ka)
    b += hujan(7, 64, ki) + f'<div class="l" style="{ka}">{rays(700, 560, a=.6, R=900)}</div>'
    b += f'<div class="l" style="{ki}">{orang("supir_p", 740, 540, 690, 0, rim="150,220,255", rimd=(-6, -7), dz=34)}</div><div class="l" style="{ka}">{orang("bos", 740, 540, 690, 0, rim="255,226,140", rimd=(6, -7), dz=34)}</div>'
    p = ' '.join(f'{x},{y}' for x, y in zz); b += f'<svg class="l" width="1080" height="1920" style="filter:drop-shadow(0 0 18px rgba(255,230,140,.9))"><polyline points="{p}" fill="none" stroke="#120a0c" stroke-width="34" stroke-linejoin="miter"/><polyline points="{p}" fill="none" stroke="#ffd23a" stroke-width="19" stroke-linejoin="miter"/><polyline points="{p}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="miter"/></svg>'
    b += keringat(214, 640, 84, 14) + bintang(884, 470, 96, 10) + bintang(820, 890, 70, -8)
    b += benda('taksi_d', 530, 268, 1062, -3, bayang=14) + orang('hop', 214, 922, 1006, 3, rim='255,226,140', rimd=(4, -6))
    b += BAWAH(1220, .9) + title([('SUPIR TAKSI?', 192, 'white'), ('MANAGER!', 262, 'gold')], 1150, -3, cx=-14)
    return BASE, b + grade(540, 720, (960, 1180), k=.45)
