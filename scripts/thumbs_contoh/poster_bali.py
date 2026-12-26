# three TikTok covers for "Podcast Bali" HD (plates: tokoh_bali.ts, 1400 px/m: feet at (1610, 3136); giant face r_besar… 2600 px/m; empty sets: latar_kosong.sh with cams.json).
def orang(n, w, X, Y, rot=0, **k):
    """hero n with a head about w px wide (Rico's head = 728 px on the plate), head centre on (X, Y)"""
    return tokoh(n, w / 728, 1610, 1610, X, Y, rot, **k)
def muka(n, w, X, Y, rot=0, **k): return tokoh(n, w / 1346, 1930, 1443, X, Y, rot, **k)
def benda(n, w, X, Y, rot=0, gaya='', bayang=18):
    a, b = uk(n); h = w * b / a; return f'<img class="abs" src="file://{H / (n + ".png")}" style="left:{X - w / 2:.0f}px;top:{Y - h / 2:.0f}px;width:{w}px;transform:rotate({rot}deg);filter:drop-shadow(0 {bayang}px {bayang}px rgba(2,6,18,.6));{gaya}">'
def latar(n, gaya='', z=1.0, x=0, y=0): return f'<div class="l" style="overflow:hidden"><img src="file://{H / (n + ".png")}" style="position:absolute;left:{540 - 540 * z + x:.0f}px;top:{960 - 960 * z + y:.0f}px;width:{1080 * z:.0f}px;{gaya}"></div>'
SENJA = lambda a, b, c: f'<div class="l" style="background:linear-gradient(180deg,{a} 0%,{b} 46%,{c} 100%);mix-blend-mode:multiply"></div>'
BAWAH = lambda y, k=.85: f'<div class="l" style="background:linear-gradient(180deg,rgba(6,6,22,0) {y / 19.2:.0f}%,rgba(6,6,22,{k}) {min(100, (y + 330) / 19.2):.0f}%)"></div>'
def bara(seed, n=90, y0=200, y1=1800, warna=('#ffd76a', '#ff9a3a', '#ff5a2a'), jauh=()):
    """sharp glowing sparks with a short tail, never over the boxes in jauh [(x0, y0, x1, y1)]"""
    r = random.Random(seed); o = ''
    for _ in range(n):
        x, y, q, c = r.uniform(0, 1080), r.uniform(y0, y1), r.uniform(2.2, 7.5) * (1.5 if r.random() < .12 else 1), r.choice(warna)
        if any(a < x < c2 and b < y < d for a, b, c2, d in jauh): continue
        an = r.uniform(-.9, .9); L = q * r.uniform(2.2, 4.6); dx, dy = math.sin(an), math.cos(an); u, v = dy * q * .62, -dx * q * .62
        for k, f in ((1, c), (.55, '#fff6c8')): o += f'<polygon points="{x - dx * L * k:.1f},{y - dy * L * k:.1f} {x + u * k:.1f},{y + v * k:.1f} {x + dx * L * .8 * k:.1f},{y + dy * L * .8 * k:.1f} {x - u * k:.1f},{y - v * k:.1f}" fill="{f}"/>'
    return f'<svg class="l" width="1080" height="1920">{o}</svg>'
def tetes(seed, n, cx, cy, r0, r1, a0=-math.pi, a1=0, s=(10, 26)):
    """drops of sea water thrown out from (cx, cy): ink outline, blue body, white light"""
    r = random.Random(seed); o = ''
    for i in range(n):
        a, d, q = r.uniform(a0, a1), r.uniform(r0, r1), r.uniform(*s); x, y = cx + math.cos(a) * d, cy + math.sin(a) * d; g = math.degrees(a) + 90
        o += f'<g transform="translate({x:.0f} {y:.0f}) rotate({g:.0f}) scale({q / 10:.2f})"><path d="M0-13C5-5 8 0 8 5A8 8 0 0 1-8 5C-8 0-5-5 0-13Z" fill="#8fe6ff" stroke="{INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-3.6 5.5A4 4 0 0 1-3-1.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>'
    return f'<svg class="l" width="1080" height="1920">{o}</svg>'
def ombak(y, seed=3, h=60, warna=('#f6feff', '#6fd6e8', '#1f8fae', '#0d4f74')):
    """a crest of sea in front of everything below y: foam edge, three tones, ink outline"""
    r = random.Random(seed); o = ''
    for k, c in enumerate(warna):
        P = [(x, y + k * h * .42 + math.sin(x / (74 + 13 * k) + seed + k * 1.7) * h * .2 + r.uniform(-5, 5)) for x in range(-20, 1121, 38)]; d = f'M-20 1940L{P[0][0]} {P[0][1]:.0f}' + ''.join(f'Q{(P[i][0] + P[i - 1][0]) / 2:.0f} {min(P[i][1], P[i - 1][1]) - (16 if k == 0 else 7):.0f} {P[i][0]:.0f} {P[i][1]:.0f}' for i in range(1, len(P))) + 'L1120 1940Z'
        o += f'<path d="{d}" fill="{c}" stroke="{INK}" stroke-width="{10 if k == 0 else 0}" stroke-linejoin="round"/>'
    for i in range(46): x, yy, l = r.uniform(0, 1080), r.uniform(y + h * 1.7, 1900), r.uniform(40, 170); o += f'<path d="M{x:.0f} {yy:.0f}q{l / 2:.0f} {r.uniform(-12, -5):.0f} {l:.0f} 0" fill="none" stroke="{r.choice(("#3fb8d4", "#ffd28a", "#1a6f92", "#9fe9f4"))}" stroke-width="{r.uniform(3, 7):.0f}" stroke-linecap="round" stroke-opacity=".75"/>'
    return f'<svg class="l" width="1080" height="1920">{o}</svg>'
def poster_a():
    """LUPA / NAMANYA!: a giant Rico slaps his forehead, his two friends die laughing behind him, Bali at sunset"""
    b = latar('bg_pantai', 'filter:saturate(1.12) contrast(1.06)', z=1.06, y=-30) + SENJA('#8a6ad8', '#ffd6a8', '#8a4a86') + rays(540, 680, a=.62, col='255,170,70', hot='255,232,160')
    b += orang('w_ngakak', 300, 150, 706, -7, rim='255,214,130', rimd=(-4, -6)) + orang('g_ngakak', 300, 930, 690, 7, rim='255,214,130', rimd=(4, -6))
    b += muka('r_besarJT', 600, 536, 768, -2, rim='255,226,150', rimd=(0, -7))
    b += benda('tanya0', 164, 372, 366, -14) + benda('tanya1', 204, 548, 326, 4) + benda('tanya2', 158, 722, 372, 14) + BAWAH(1000, .93)
    b += bara(5, 80, y1=1500, warna=('#ffe9a8', '#ffc45a', '#ff8fb0'), jauh=((0, 460, 1080, 1510), (260, 240, 860, 480))) + title([('LUPA', 222, 'white'), ('NAMANYA!', 240, 'gold')], 1062, -3, cx=-24)
    return BASE, b + grade(540, 760, (960, 1180), k=.42)
def poster_b():
    """SEAFOOD / PLAZA BLI: the great opening, everybody brings something from the sea"""
    b = latar('bg_mal', 'filter:brightness(.78) saturate(1.16) contrast(1.1)', z=1.0) + SENJA('#6a58c4', '#c8b4ee', '#8a5aa8') + beams([(60, 1500, 420, -60, 420), (1020, 1500, 660, -60, 420), (-40, 1300, 120, -60, 300), (1120, 1300, 960, -60, 300)], a=.5) + rays(540, 620, a=.46, col='255,190,90', hot='255,236,170')
    b += orang('r_makan', 270, 262, 452, -5, rim='255,220,150') + orang('g_bawa', 262, 800, 452, 5, rim='255,220,150')
    b += ''.join(benda(f'asap{k % 4}', w, x, y, q, 'filter:drop-shadow(0 12px 14px rgba(20,4,40,.45));') for k, (x, y, w, q) in enumerate(((700, 960, 330, 20), (860, 1010, 380, -30), (1010, 980, 360, 60), (360, 1000, 340, -50), (560, 1030, 360, 10), (60, 1080, 380, 40), (770, 1090, 360, 80))))
    b += orang('w_klp', 270, 158, 806, -5, rim='255,220,150') + benda('udang', 452, 912, 846, 4, bayang=20)
    b += orang('bli_silang', 372, 532, 748, 0, rim='255,236,180', rimd=(0, -7)) + BAWAH(1080, .8)
    b += konfeti(12, 90, 200, 1100, jauh=((532, 700, 270), (262, 452, 190), (800, 452, 190), (158, 780, 200), (900, 800, 220), (390, 950, 170), (560, 980, 200))) + title([('SEAFOOD', 200, 'white'), ('PLAZA BLI', 246, 'gold')], 1082, -2, cx=-18)
    return BASE, b + grade(540, 720, (960, 1180), k=.46)
def poster_c():
    """SEAFOOD / MANA?!: they look for it everywhere, it stands right behind them"""
    b = latar('bg_laut', 'filter:saturate(1.1) contrast(1.1)', z=1.24, y=-190, x=-126) + SENJA('#4a3a9a', '#ff9a86', '#3a2a7a') + rays(560, 520, a=.62, col='255,120,60', hot='255,220,140')
    b += benda('udang', 1000, 590, 604, -4, bayang=26) + benda('cip1', 660, 190, 800, -4, bayang=10) + benda('cip2', 660, 900, 800, 4, bayang=10) + tetes(4, 15, 200, 760, 250, 430, -2.7, -1.75) + tetes(8, 15, 900, 760, 220, 420, -1.3, -.5)
    b += '<div class="l" style="transform:rotate(-3deg);transform-origin:540px 900px">' + orang('w_teriak', 214, 282, 742, -4, rim='255,190,120') + orang('g_tunjukS', 214, 806, 738, 4, rim='255,190,120') + orang('r_kaget', 214, 548, 726, 0, rim='255,190,120') + benda('perahu', 1050, 540, 700, 0, bayang=14) + '</div>'
    b += ombak(1000) + BAWAH(1200, .6)
    b += title([('SEAFOOD', 200, 'white'), ('MANA?!', 286, 'gold')], 1046, -3, cx=-22)
    return BASE, b + grade(540, 700, (960, 1180), k=.5)
