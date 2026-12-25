# three TikTok covers for "Mangah" HD (plates: tokoh_mangah.ts, 1400 px/m: feet at (1610, 3136); giant face m_besar 2600 px/m; empty sets: kosong.sh of the project).
def orang(n, w, X, Y, rot=0, **k):
    """hero n with a head w px wide, head centre on (X, Y)"""
    return tokoh(n, w / 728, 1610, 1610, X, Y, rot, **k)
def nenek(n, w, X, Y, rot=0, **k):
    """the little grandma (scale .84): head w px wide, head centre on (X, Y)"""
    return tokoh(n, w / 611, 1610, 1855, X, Y, rot, **k)
def muka(n, w, X, Y, rot=0, **k): return tokoh(n, w / 1136, 1400, 1716, X, Y, rot, **k)
def benda(n, w, X, Y, rot=0, gaya='', bayang=18):
    a, b = uk(n); h = w * b / a; return f'<img class="abs" src="file://{H / (n + ".png")}" style="left:{X - w / 2:.0f}px;top:{Y - h / 2:.0f}px;width:{w}px;transform:rotate({rot}deg);filter:drop-shadow(0 {bayang}px {bayang}px rgba(2,6,18,.6));{gaya}">'
def latar(n, gaya='', z=1.0, x=0, y=0): return f'<div class="l" style="overflow:hidden"><img src="file://{H / (n + ".png")}" style="position:absolute;left:{540 - 540 * z + x:.0f}px;top:{960 - 960 * z + y:.0f}px;width:{1080 * z:.0f}px;{gaya}"></div>'
SENJA = lambda a, b, c: f'<div class="l" style="background:linear-gradient(180deg,{a} 0%,{b} 46%,{c} 100%);mix-blend-mode:multiply"></div>'
BAWAH = lambda y, k=.85: f'<div class="l" style="background:linear-gradient(180deg,rgba(6,6,22,0) {y / 19.2:.0f}%,rgba(6,6,22,{k}) {min(100, (y + 330) / 19.2):.0f}%)"></div>'
def bara(seed, n=90, y0=200, y1=1800, warna=('#ffd76a', '#ff9a3a', '#ff5a2a'), jauh=()):
    """sharp glowing embers with a short tail, never over the boxes in jauh [(x0, y0, x1, y1)]"""
    r = random.Random(seed); o = ''
    for _ in range(n):
        x, y, q, c = r.uniform(0, 1080), r.uniform(y0, y1), r.uniform(2.2, 7.5) * (1.5 if r.random() < .12 else 1), r.choice(warna)
        if any(a < x < c2 and b < y < d for a, b, c2, d in jauh): continue
        an = r.uniform(-.9, .9); L = q * r.uniform(2.2, 4.6); dx, dy = math.sin(an), math.cos(an); u, v = dy * q * .62, -dx * q * .62   # a spark = a slim diamond, hot in the middle
        for k, f in ((1, c), (.55, '#fff6c8')): o += f'<polygon points="{x - dx * L * k:.1f},{y - dy * L * k:.1f} {x + u * k:.1f},{y + v * k:.1f} {x + dx * L * .8 * k:.1f},{y + dy * L * .8 * k:.1f} {x - u * k:.1f},{y - v * k:.1f}" fill="{f}"/>'
    return f'<svg class="l" width="1080" height="1920">{o}</svg>'
def pecahan(seed, n, cx, cy, r0, r1, warna=('#7a4a2c', '#5a341e', '#94603a')):
    """clods of earth thrown out from (cx, cy), ink outline and a lit edge"""
    r = random.Random(seed); o = ''
    for i in range(n):
        a, d = i / n * 6.283 + r.uniform(-.2, .2), r.uniform(r0, r1); x, y, R = cx + math.cos(a) * d, cy + math.sin(a) * d * 1.05, r.uniform(16, 44); m = r.randint(6, 8); P = [(x + R * r.uniform(.72, 1.1) * math.cos(j / m * 6.283), y + R * r.uniform(.72, 1.1) * math.sin(j / m * 6.283)) for j in range(m)]; c = r.choice(warna); s = ' '.join(f'{u:.1f},{v:.1f}' for u, v in P)
        o += f'<polygon points="{s}" fill="{c}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/><polyline points="{P[m // 2][0] * .82 + x * .18:.1f},{P[m // 2][1] * .82 + y * .18:.1f} {P[m // 2 + 1][0] * .82 + x * .18:.1f},{P[m // 2 + 1][1] * .82 + y * .18:.1f} {P[(m // 2 + 2) % m][0] * .82 + x * .18:.1f},{P[(m // 2 + 2) % m][1] * .82 + y * .18:.1f}" fill="none" stroke="#ffc98a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    return f'<svg class="l" width="1080" height="1920">{o}</svg>'

def karung(rows, seed=2):
    """sandbags in front of everything: rows = [(y, height, bags, x offset)]: burlap weave, seam, ink outline"""
    r = random.Random(seed); o = '<defs><linearGradient id="kr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c184"/><stop offset=".45" stop-color="#c98848"/><stop offset="1" stop-color="#6e3d1e"/></linearGradient><pattern id="kw" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0H11M0 0V11" stroke="#5a2f14" stroke-opacity=".34" stroke-width="2.6"/></pattern></defs>'
    for y, h, n, dx in rows:
        w = 1080 / (n - .9)
        for i in range(n + 1):
            cx, cy, a, b, q = dx + (i - .1) * w, y + h / 2 + r.uniform(-10, 10), w * .53, h * .56 * r.uniform(.95, 1.05), r.uniform(-3.5, 3.5); N = 40; L = []
            for k in range(N):
                t = k / N * 6.2832; c, d = math.cos(t), math.sin(t); e = 1 + .022 * math.sin(3 * t + i * 2.1) + .016 * math.sin(7 * t + i); L.append((cx + a * e * math.copysign(abs(c) ** .62, c), cy + b * e * math.copysign(abs(d) ** .8, d)))
            P = 'M' + 'L'.join(f'{u:.1f} {v:.1f}' for u, v in L) + 'Z'; g = f'<g transform="rotate({q:.1f} {cx:.0f} {cy:.0f})">'
            g += ''.join(f'<path d="M{cx + s * a * .95:.0f} {cy - b * .34:.0f}l{s * 26} -20l{s * 4} 26z" fill="#c98848" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>' for s in (-1, 1)) + f'<path d="{P}" fill="url(#kr)" stroke="{INK}" stroke-width="11" stroke-linejoin="round"/><path d="{P}" fill="url(#kw)"/>'
            g += f'<path d="M{cx - a * .7:.0f} {cy - b * .62:.0f}Q{cx:.0f} {cy - b * .9:.0f} {cx + a * .66:.0f} {cy - b * .6:.0f}" fill="none" stroke="#fff0c8" stroke-opacity=".85" stroke-width="8" stroke-linecap="round"/><path d="M{cx - a * .86:.0f} {cy + b * .02:.0f}Q{cx:.0f} {cy + b * .24:.0f} {cx + a * .86:.0f} {cy:.0f}" fill="none" stroke="{INK}" stroke-opacity=".8" stroke-width="5" stroke-dasharray="15 11" stroke-linecap="round"/>'
            for s in (-1, 1): g += ''.join(f'<path d="M{cx + s * a * (.9 - .02 * m):.0f} {cy + b * (-.3 + .3 * m):.0f}q{-s * 24} {6 - 7 * m} {-s * (46 + 10 * (m % 2))} {4 - 6 * m}" fill="none" stroke="#4a240e" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>' for m in range(3))
            if (i + int(y)) % 3 == 0: g += f'<path d="M{cx - 34:.0f} {cy - b * .42:.0f}h58v44h-58z" fill="#a9683a" stroke="{INK}" stroke-width="5"/><path d="M{cx - 44:.0f} {cy - b * .42 + 10:.0f}h16M{cx - 44:.0f} {cy - b * .42 + 32:.0f}h16M{cx + 16:.0f} {cy - b * .42 + 10:.0f}h16M{cx + 16:.0f} {cy - b * .42 + 32:.0f}h16" stroke="#ffe9bd" stroke-width="5" stroke-linecap="round"/>'
            o += g + '</g>'
    return f'<svg class="l" width="1080" height="1920" style="filter:drop-shadow(0 -10px 16px rgba(10,4,8,.55))">{o}</svg>'
KABUT = 'filter:brightness(.46) sepia(.5) hue-rotate(215deg) saturate(1.7) drop-shadow(0 14px 14px rgba(6,4,24,.5));'
def poster_a():
    """NENEK PALING / BIRMINGHAM: the smallest one in the picture is the boss, her four boys stand behind her"""
    b = latar('bg_bham', 'filter:saturate(1.15) contrast(1.08)', z=1.12, y=-60) + SENJA('#9a86ee', '#ffd2a6', '#a07ac0') + rays(540, 700, a=.5, col='255,150,70', hot='255,216,140')
    b += orang('w_silang', 214, 360, 408, -1, rim='255,196,120') + orang('r_silang', 214, 722, 408, 1, rim='255,196,120') + orang('a_silang', 226, 136, 548, -2, rim='255,196,120') + orang('g_silang', 226, 942, 548, 2, rim='255,196,120')
    b += ''.join(benda(f'asap{k % 4}', w, x, y, r, 'filter:drop-shadow(0 12px 14px rgba(6,4,24,.55));') for k, (x, y, w, r) in enumerate(((362, 978, 260, 40), (728, 978, 260, -50), (250, 1010, 330, 20), (850, 1016, 340, -30), (60, 1080, 400, -12), (1030, 1086, 410, 24), (330, 1130, 330, 60), (760, 1140, 330, -70))))
    b += nenek('mb_teh', 420, 540, 806, 0, rim='255,220,150', rimd=(0, -7)) + bara(4, 110, jauh=((190, 250, 880, 1500), (0, 400, 280, 700), (800, 380, 1080, 700))) + BAWAH(1250, .5)
    b += title([('NENEK PALING', 146, 'white'), ('BIRMINGHAM', 208, 'gold')], 1160, -2, cx=0)
    return BASE, b + grade(540, 780, (960, 1180), k=.45)
def poster_b():
    """JANGAN / BASA-BASI!: he only wants to reach the bathroom, she is awake"""
    b = latar('bg_rumah', 'filter:brightness(.7) saturate(1.15) contrast(1.12)', z=1.2, y=-120) + SENJA('#2c3c9c', '#4a6ac0', '#4a5ab4') + rays(650, 960, a=.32, col='255,90,60', hot='255,150,90')
    b += muka('m_besarL', 716, 652, 1000, 0, rim='255,120,90', rimd=(0, -6))
    b += BAWAH(1150, .86) + '<div class="l" style="mix-blend-mode:screen;background:radial-gradient(ellipse 360px 84px at 262px 1676px,rgba(255,232,150,.98) 0,rgba(255,196,96,.62) 50%,rgba(255,170,60,0) 100%)"></div>' + beams([(262, 1000, 262, 1700, 640)], col='255,214,120', a=.0)
    b += orang('s_jinjit2', 244, 214, 1166, 0, rim='255,236,180', rimd=(5, -6)) + keringat(66, 1040, 62, -24) + keringat(98, 940, 48, -14)
    b += title([('JANGAN', 236, 'white'), ('BASA-BASI!', 218, 'gold')], 280, -3, cx=-10)
    return BASE, b + grade(560, 1000, (980, 1200), cold=True, k=.5)
def poster_c():
    """AWAS / MANGAH!: she has pulled the pin with her teeth"""
    b = latar('bg_parit', 'filter:saturate(1.12) contrast(1.06)', z=1.1, y=-60) + SENJA('#ffb49a', '#ffd9a0', '#7a3032') + rays(540, 640, a=.6, col='255,170,60', hot='255,240,170') + benda('api', 1080, 540, 520, bayang=0) + pecahan(6, 13, 540, 640, 480, 640)
    b += orang('a_gosong', 226, 124, 716, -5, rim='255,214,120') + orang('g_gosong', 226, 952, 560, 5, rim='255,214,120') + orang('w_gosong', 236, 152, 1046, -4, rim='255,214,120') + orang('r_gosong', 236, 936, 1050, 4, rim='255,214,120')
    b += nenek('t_gigit', 496, 520, 676, 0, rim='255,240,170', rimd=(0, -7)) + bara(9, 130, jauh=((200, 250, 860, 1540), (0, 560, 260, 880), (820, 380, 1080, 700), (0, 900, 300, 1220), (780, 900, 1080, 1220), (740, 620, 1010, 1010))) + BAWAH(1220, .45) + karung([(1520, 170, 4, -30), (1650, 184, 4, 120), (1794, 196, 4, -60)])
    b += title([('AWAS', 236, 'white'), ('MANGAH!', 288, 'gold')], 1034, -3, cx=-6)
    return BASE, b + grade(540, 780, (960, 1180), k=.45)
