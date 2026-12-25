"""Three Hollywood-comedy-poster TikTok covers for "Bedul balapan lawan Ferrari" (1080x1920). Only big words (a TikTok grid tile is ~1/9 of this width):
  a  RAHAYU VS FERRARI        race-movie poster: the old yellow hatch and the red hypercar nose to nose at golden hour, both drivers behind them
  b  MAU RESTU? BALAPAN DULU! the tycoon father looms over everything, his daughter begs, Bedul arrives in a car that loses its bumper
  c  MENANG GARA-GARA KNALPOT!  "cool guys don't look at explosions": Bedul walks away while the exhaust blows Rahayu to victory
Layers: 3D plates of the film's own circuit and cars (story/ of this project), heroes + effects drawn by the cast's own canvas code, HTML/CSS/SVG type. Free and local.
usage: python3 make_thumbs.py [a b c] [vN]  -> out/thumb_X_vN.png + out/thumb_X_vN_cek_tiktok.jpg"""
import random, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw

W = Path(__file__).resolve().parent
HR = W.parent / 'hr'
F = Path('/home/user/bedul-robot-thumb/work/thumb/fontpkg/node_modules/@fontsource')
F2 = Path('/home/user/bedul-wapres/work/poster/fontpkg/node_modules/@fontsource')
OUT = W / 'out'; OUT.mkdir(exist_ok=True)
NODE = '/opt/node22/bin/node'
SHOOT = '/home/user/bedul-wapres/work/poster/shoot.js'
args = sys.argv[1:]
ver = next((a for a in args if a.startswith('v')), 'v1')
which = [a for a in args if a in ('a', 'b', 'c')] or ['a', 'b', 'c']
INK = '#120a0c'

def size(name):
    return Image.open(W / name).size


def put(name, h, cx, bottom, cls='sh', extra='', flip=False, rot=0):
    """a keyed hero scaled to height h, centred on cx, feet on bottom"""
    w0, h0 = size(name); s = h / h0; w = w0 * s
    tf = (f'rotate({rot}deg) ' if rot else '') + ('scaleX(-1)' if flip else '')
    tf = f'transform:{tf};' if tf else ''
    return f'<img class="abs {cls}" src="file://{W / name}" style="left:{cx - w / 2:.0f}px;top:{bottom - h:.0f}px;width:{w:.0f}px;height:{h:.0f}px;{tf}{extra}">'


def font(fam, f, base=F):
    return f"@font-face{{font-family:'{fam}';src:url('file://{base / f}')}}"


GRAIN = ('<svg class="l" style="opacity:.10;mix-blend-mode:overlay" width="1080" height="1920"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/>'
         '<feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.4 0"/></filter><rect width="1080" height="1920" filter="url(#g)"/></svg>')
BASE = f"""
{font('Anton', 'anton/files/anton-latin-400-normal.woff2')}
{font('Luckiest', 'luckiest-guy/files/luckiest-guy-latin-400-normal.woff2')}
{font('Archivo', 'archivo-black/files/archivo-black-latin-400-normal.woff2')}
html,body{{margin:0;width:1080px;height:1920px;overflow:hidden;background:#000}}
.p{{position:relative;width:1080px;height:1920px;overflow:hidden}}
.l{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
.abs{{position:absolute}}
.t{{position:absolute;left:0;right:0;text-align:center;line-height:.9;white-space:nowrap}}
.sh{{filter:drop-shadow(0 0 2px rgba(0,0,0,.6)) drop-shadow(0 24px 28px rgba(0,0,0,.5))}}
/* the title: a dark outline layer under a gradient-filled layer */
.ol{{font-family:Anton;color:{INK};-webkit-text-stroke:28px {INK};text-shadow:0 16px 0 {INK},0 24px 30px rgba(0,0,0,.6)}}
.gold{{font-family:Anton;background:linear-gradient(180deg,#fff8d6 0%,#ffe27a 38%,#f5b731 62%,#c97a12 100%);-webkit-background-clip:text;background-clip:text;color:transparent}}
.white{{font-family:Anton;background:linear-gradient(180deg,#ffffff 0%,#fff6e4 60%,#ffd9a6 100%);-webkit-background-clip:text;background-clip:text;color:transparent}}
.frost{{font-family:Anton;background:linear-gradient(180deg,#ffffff 0%,#ffffff 52%,#cfeaff 100%);-webkit-background-clip:text;background-clip:text;color:transparent}}
.ice{{font-family:Anton;background:linear-gradient(180deg,#ffffff 0%,#dff4ff 38%,#8fd6ff 66%,#3d9be8 100%);-webkit-background-clip:text;background-clip:text;color:transparent}}
.stk{{position:absolute;white-space:nowrap;font-family:Luckiest;color:#fff;background:#e3152b;border:10px solid {INK};border-radius:20px;
  box-shadow:inset 0 0 0 7px rgba(255,255,255,.92),0 14px 0 rgba(0,0,0,.45);text-shadow:0 6px 0 rgba(20,9,10,.55);line-height:1}}
"""


def title(lines, top, cls='gold', rot=-2.0):
    """stacked big lines: [(text, px[, class])], each line an outline layer + a gradient layer at the same spot"""
    out, y = [], top
    for ln in lines:
        text, px = ln[0], ln[1]; lc = ln[2] if len(ln) > 2 else cls
        for c in ('ol', lc):
            out.append((c != 'ol', f'<div class="t {c}" style="top:{y}px;font-size:{px}px;transform:rotate({rot}deg)">{text}</div>'))
        y += int(px * 0.93)
    return BEVEL + ''.join(h for f, h in out if not f) + '<div class="l bev">' + ''.join(h for f, h in out if f) + '</div>'


BEVEL = ('<svg style="position:absolute;width:0;height:0"><filter id="bev" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">'
         '<feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="b"/>'
         '<feSpecularLighting in="b" surfaceScale="7" specularConstant="1.35" specularExponent="42" lighting-color="#ffffff" result="s"><feDistantLight azimuth="240" elevation="42"/></feSpecularLighting>'
         '<feComposite in="s" in2="SourceAlpha" operator="in" result="hi"/>'
         '<feOffset in="SourceAlpha" dx="-3" dy="-5" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feGaussianBlur in="e" stdDeviation="1.1" result="e2"/>'
         '<feFlood flood-color="#7a2c00" flood-opacity=".5"/><feComposite in2="e2" operator="in"/><feComposite in2="SourceAlpha" operator="in" result="lo"/>'
         '<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="lo"/><feMergeNode in="hi"/></feMerge></filter></svg>'
         '<style>.bev{filter:url(#bev)}</style>')


def stk2(l1, l2, x, y, px, bg='#e3152b', rot=-4):
    """a comic sticker with two lines"""
    return (f'<div class="stk" style="left:{x}px;top:{y}px;font-size:{px}px;background:{bg};padding:{px * .2:.0f}px {px * .34:.0f}px {px * .02:.0f}px;text-align:center;line-height:.98;transform:translate(-50%,-50%) rotate({rot}deg)">{l1}<br>{l2}</div>')


def stk(text, x, y, px, bg='#e3152b', rot=-4, col='#fff', dark=False):
    """a comic sticker centred on (x, y)"""
    ex = f'color:{col};text-shadow:none;box-shadow:inset 0 0 0 7px rgba(18,10,12,.9),0 14px 0 rgba(0,0,0,.45);' if dark else f'color:{col};'
    return f'<div class="stk" style="left:{x}px;top:{y}px;font-size:{px}px;background:{bg};padding:{px * .19:.0f}px {px * .38:.0f}px {px * .06:.0f}px;{ex}transform:translate(-50%,-50%) rotate({rot}deg)">{text}</div>'


def grade(cx=540, cy=960, cold=False, r=(980, 1260)):
    """cinematic teal shadows / warm highlights around (cx, cy), grain"""
    mid = 'rgba(120,200,255,.16)' if cold else 'rgba(255,150,60,.12)'
    return (f'<div class="l" style="background:linear-gradient(180deg,rgba(0,60,95,.55),{mid} 48%,rgba(0,50,85,.5));mix-blend-mode:soft-light"></div>'
            f'<div class="l" style="background:radial-gradient(ellipse {r[0]}px {r[1]}px at {cx}px {cy}px,rgba(0,0,0,0) 60%,rgba(3,12,26,.7) 100%)"></div>' + GRAIN)


def sky(c0='4,18,36', c1='8,34,52', c2='3,14,28', low=.88):
    """a deep colour behind the title and at the feet: the expensive dark/bright poster split"""
    return (f'<div class="l" style="background:linear-gradient(180deg,rgba({c0},.97) 0%,rgba({c0},.88) 20%,rgba({c1},.42) 36%,rgba(0,0,0,0) 48%,rgba(0,0,0,0) 70%,rgba({c2},{low}) 100%)"></div>')


def rays(x, y, a=.5, col='255,206,120', hot='255,226,160'):
    """soft light rays fanning out from (x, y) behind the heroes"""
    return (f'<div class="l" style="opacity:{a};mix-blend-mode:screen;filter:blur(7px);background:repeating-conic-gradient(from 4deg at {x}px {y}px,rgba({col},.55) 0deg 5deg,rgba({col},0) 9deg 17deg,rgba({hot},.35) 21deg 23deg,rgba({col},0) 27deg 31deg);'
            f'-webkit-mask-image:radial-gradient(circle 1050px at {x}px {y}px,#000 0,rgba(0,0,0,.5) 45%,transparent 100%)"></div>'
            f'<div class="l" style="mix-blend-mode:screen;background:radial-gradient(circle 560px at {x}px {y}px,rgba({hot},.85) 0,rgba({col},.38) 45%,rgba({col},0) 100%)"></div>')


def bokeh(seed, n=34, y0=640, y1=1880, col='255,214,130'):
    """floating dust (gold) or snow (white), out of focus"""
    r = random.Random(seed); o = []
    for _ in range(n):
        d = r.choice([6, 8, 10, 14, 20, 34]); a = r.uniform(.35, .85) if d < 18 else r.uniform(.14, .3)
        o.append(f'<div class="abs" style="left:{r.uniform(-10, 1070):.0f}px;top:{r.uniform(y0, y1):.0f}px;width:{d}px;height:{d}px;border-radius:50%;background:rgba({col},{a:.2f});filter:blur({1 if d < 18 else 4}px);mix-blend-mode:screen"></div>')
    return ''.join(o)


def ground(cx, y, w, a=.62):
    """a contact shadow under a hero's feet"""
    return f'<div class="abs" style="left:{cx - w / 2:.0f}px;top:{y - w * .08:.0f}px;width:{w}px;height:{w * .16:.0f}px;border-radius:50%;background:radial-gradient(ellipse,rgba(10,6,16,{a}) 0,rgba(10,6,16,{a * .6:.2f}) 45%,rgba(10,6,16,0) 72%)"></div>'


# heroes in the posters: a back-light edge (warm / cold) + a deep drop shadow
RIM = 'filter:drop-shadow(0 0 3px rgba(255,226,160,.95)) drop-shadow(5px -5px 7px rgba(255,190,96,.75)) drop-shadow(0 26px 26px rgba(2,8,20,.6));'
RIMB = 'filter:drop-shadow(0 0 3px rgba(190,226,255,.95)) drop-shadow(5px -5px 8px rgba(120,190,255,.8)) drop-shadow(0 26px 26px rgba(2,8,20,.6));'


RIMR = 'filter:drop-shadow(0 0 3px rgba(255,210,190,.95)) drop-shadow(5px -5px 8px rgba(255,90,70,.8)) drop-shadow(0 26px 26px rgba(8,2,20,.6));'



def bolt(x=540, w=16, y0=-60, y1=1960, seed=3):
    """the bolt of light that splits the face"""
    r = random.Random(seed); pts = [(x, y0)]; y = y0; side = 1
    while y < y1: y += r.uniform(80, 130); pts.append((x + side * r.uniform(16, 34), y)); side = -side
    p = ' '.join(f'{a:.0f},{b:.0f}' for a, b in pts)
    return pts, (f'<svg class="l" width="1080" height="1920"><g fill="none" stroke-linejoin="round" stroke-linecap="round"><polyline points="{p}" stroke="rgba(255,190,60,.35)" stroke-width="{w * 5}" style="filter:blur(16px)"/><polyline points="{p}" stroke="#120a0c" stroke-width="{w * 2.1:.0f}"/>'
                 f'<polyline points="{p}" stroke="#ffc93a" stroke-width="{w * 1.35:.0f}"/><polyline points="{p}" stroke="#ffffff" stroke-width="{w * .6:.0f}"/></g></svg>')


def beams(pts, col='255,244,214', a=.5):
    """floodlight cones from the top corners: [(x0, y0, x1, y1, width at the end)]"""
    o = ''
    for i, (x0, y0, x1, y1, w) in enumerate(pts):
        o += (f'<defs><linearGradient id="fl{i}" gradientUnits="userSpaceOnUse" x1="{x0}" y1="{y0}" x2="{x1}" y2="{y1}"><stop offset="0" stop-color="rgb({col})" stop-opacity=".95"/><stop offset=".4" stop-color="rgb({col})" stop-opacity=".34"/><stop offset="1" stop-color="rgb({col})" stop-opacity="0"/></linearGradient></defs>'
              f'<polygon points="{x0 - 26},{y0} {x0 + 26},{y0} {x1 + w / 2:.0f},{y1} {x1 - w / 2:.0f},{y1}" fill="url(#fl{i})" style="filter:blur(5px)"/>')
    return f'<svg class="l" style="mix-blend-mode:screen;opacity:{a}" width="1080" height="1920">{o}</svg>'


def lampu(x, y, s=1.0, col='255,240,200'):
    """a floodlight star"""
    return (f'<div class="abs" style="left:{x - 260 * s:.0f}px;top:{y - 260 * s:.0f}px;width:{520 * s:.0f}px;height:{520 * s:.0f}px;mix-blend-mode:screen;background:radial-gradient(circle,rgba(255,255,255,1) 0,rgba({col},.85) 9%,rgba({col},.28) 26%,rgba({col},0) 62%)"></div>'
            f'<div class="abs" style="left:{x - 430 * s:.0f}px;top:{y - 5 * s:.0f}px;width:{860 * s:.0f}px;height:{10 * s:.0f}px;mix-blend-mode:screen;background:radial-gradient(ellipse,rgba(255,255,255,.95),rgba({col},0) 70%)"></div>')


def konfeti(seed, n=46, y0=560, y1=1900, jauh=()):
    """sharp paper confetti in the team colours"""
    r = random.Random(seed); o = []
    for _ in range(n):
        w, h = r.uniform(12, 30), r.uniform(16, 40); c = r.choice(['#ff7a1c', '#2743d6', '#ffffff', '#ffc93a', '#ff4f8b']); x, y = r.uniform(-10, 1070), r.uniform(y0, y1)
        if any((x - a) ** 2 + (y - b) ** 2 < d * d for a, b, d in jauh): continue
        o.append(f'<div class="abs" style="left:{x:.0f}px;top:{y:.0f}px;width:{w:.0f}px;height:{h:.0f}px;background:linear-gradient(135deg,{c},{c} 55%,rgba(0,0,0,.25));border:2px solid rgba(18,10,12,.75);transform:rotate({r.uniform(0, 180):.0f}deg) skewX({r.uniform(-24, 24):.0f}deg)"></div>')
    return ''.join(o)


def bintang(x, y, d, rot=0, a=1):
    """a four-point sparkle"""
    return f'<svg class="abs" style="left:{x - d / 2:.0f}px;top:{y - d / 2:.0f}px;transform:rotate({rot}deg);opacity:{a};filter:drop-shadow(0 0 10px rgba(255,214,90,.9))" width="{d}" height="{d}" viewBox="-50 -50 100 100"><path d="M0-50C5-12 12-5 50 0C12 5 5 12 0 50C-5 12-12 5-50 0C-12-5-5-12 0-50Z" fill="#fff" stroke="#120a0c" stroke-width="3"/></svg>'



H = W / 'hero'
_uk = {}
def uk(n):
    if n not in _uk: _uk[n] = Image.open(H / f'{n}.png').size
    return _uk[n]


def tokoh(n, s, ax, ay, X, Y, rot=0, rim='255,206,120', rimd=(5, -5), sisi=None, bawah=None, gelap=0.0, dz=26, mirror=False):
    """hero n at scale s: its picture point (ax, ay) lands on (X, Y). sisi = ('kiri'|'kanan', rgba) shade on one side, bawah = y (poster) where it sinks into the dark, gelap = overall dim"""
    w, h = uk(n); l, t = X - ax * s, Y - ay * s; url = f'file://{H / (n + ".png")}'; mk = f'-webkit-mask-image:url({url});-webkit-mask-size:100% 100%;position:absolute;inset:0;'
    lay = ''
    if sisi: d = '90deg' if sisi[0] == 'kiri' else '270deg'; b0 = 100 * (ax * s - 300 * s / .56) / (w * s); lay += f'<div style="{mk}background:linear-gradient({d},{sisi[1]} {max(0, b0):.0f}%,rgba(0,0,0,0) {max(0, b0) + 26:.0f}%);mix-blend-mode:multiply"></div>'
    if gelap: lay += f'<div style="{mk}background:rgba(8,10,34,{gelap});mix-blend-mode:multiply"></div>'
    if bawah: y0, y1 = 100 * (bawah - t) / (h * s), 100 * (bawah + 420 - t) / (h * s); lay += f'<div style="{mk}background:linear-gradient(180deg,rgba(4,8,20,0) {y0:.0f}%,rgba(4,8,20,.92) {y1:.0f}%)"></div>'
    f = f'filter:drop-shadow(0 0 2px rgba({rim},.95)) drop-shadow({rimd[0]}px {rimd[1]}px 7px rgba({rim},.8)) drop-shadow(0 {dz}px {dz}px rgba(2,6,18,.62));'
    return (f'<div class="abs" style="left:{l:.1f}px;top:{t:.1f}px;width:{w * s:.1f}px;height:{h * s:.1f}px;transform-origin:{ax * s:.1f}px {ay * s:.1f}px;transform:rotate({rot}deg){" scaleX(-1)" if mirror else ""};{f}">'
            f'<div style="position:absolute;inset:0;isolation:isolate"><img src="{url}" style="position:absolute;inset:0;width:100%;height:100%">{lay}</div></div>')


SEG7 = {'0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g', ' ': ''}
def led(text, x, y, h, col='#ff2d2d', off='rgba(255,60,60,.09)', glow='255,40,40', sk=-5, tb=.125):
    """seven-segment LED digits, height h, centred on x, top at y; ':' and ' ' are narrow"""
    w = h * .56; t = h * tb; gap = h * .15; g = h * .012; xs = []; X = 0
    for c in text: q = h * .2 if c == ':' else w; xs.append((c, X, q)); X += q + gap
    tot = X - gap; P = []; m = h / 2
    def poly(pts, on): return f'<polygon points="{" ".join(f"{a:.1f},{b:.1f}" for a, b in pts)}" fill="{col if on else off}"/>'
    def hz(x0, yy, on): return poly([(x0 + g + t / 2, yy), (x0 + g + t, yy - t / 2), (x0 + w - g - t, yy - t / 2), (x0 + w - g - t / 2, yy), (x0 + w - g - t, yy + t / 2), (x0 + g + t, yy + t / 2)], on)
    def vt(xx, y0, y1, on): return poly([(xx, y0 + g), (xx + t / 2, y0 + g + t / 2), (xx + t / 2, y1 - g - t / 2), (xx, y1 - g), (xx - t / 2, y1 - g - t / 2), (xx - t / 2, y0 + g + t / 2)], on)
    on_, off_ = '', ''
    for c, x0, q in xs:
        if c == ':': on_ += ''.join(f'<rect x="{x0 + q / 2 - t * .56:.1f}" y="{yy - t * .56:.1f}" width="{t * 1.12:.1f}" height="{t * 1.12:.1f}" rx="{t * .2:.1f}" fill="{col}"/>' for yy in (h * .32, h * .68)); continue
        S = SEG7[c]; a, b, cc = t / 2, m, h - t / 2; L_, R_ = x0 + t / 2, x0 + w - t / 2
        for k, sh in (('a', lambda o: hz(x0, a, o)), ('g', lambda o: hz(x0, b, o)), ('d', lambda o: hz(x0, cc, o)), ('f', lambda o: vt(L_, a, b, o)), ('b', lambda o: vt(R_, a, b, o)), ('e', lambda o: vt(L_, b, cc, o)), ('c', lambda o: vt(R_, b, cc, o))):
            if k in S: on_ += sh(1)
            else: off_ += sh(0)
    pad = h * .5
    return (f'<svg class="abs" style="left:{x - tot / 2 - pad:.0f}px;top:{y - pad:.0f}px;overflow:visible" width="{tot + 2 * pad:.0f}" height="{h + 2 * pad:.0f}"><g transform="translate({pad:.0f} {pad:.0f}) skewX({sk})">{off_}'
            f'<g style="filter:drop-shadow(0 0 {h * .03:.0f}px rgba({glow},.95)) drop-shadow(0 0 {h * .1:.0f}px rgba({glow},.75)) drop-shadow(0 0 {h * .24:.0f}px rgba({glow},.5))">{on_}</g><g opacity=".5" style="mix-blend-mode:screen" transform="translate(0 0)">{on_.replace(col, "#ffb0a0")}</g></g></svg>')


def papan(x, y, w, h, isi, rot=0):
    """a black LED panel with a metal frame, centred on x, top y"""
    return (f'<div class="abs" style="left:{x - w / 2:.0f}px;top:{y}px;width:{w}px;height:{h}px;border-radius:22px;transform:rotate({rot}deg);background:linear-gradient(180deg,#5c6176,#262a3a 22%,#171a27 78%,#3c4054);box-shadow:0 0 0 5px {INK},0 22px 36px rgba(0,0,0,.6),0 0 60px rgba(255,40,40,.35)">'
            f'<div style="position:absolute;inset:13px;border-radius:12px;background:radial-gradient(circle at 3px 3px,rgba(255,80,80,.16) 1.6px,transparent 2px) 0 0/11px 11px,linear-gradient(180deg,#180508,#0a0306);box-shadow:inset 0 0 26px rgba(0,0,0,.9);overflow:hidden"></div>{isi}</div>')


def live(x, y, px, rot=-4):
    """the red LIVE badge"""
    return f'<div class="stk" style="left:{x}px;top:{y}px;font-family:Archivo;font-size:{px}px;letter-spacing:.02em;padding:{px * .24:.0f}px {px * .42:.0f}px {px * .24:.0f}px;transform:translate(-50%,-50%) rotate({rot}deg);display:flex;align-items:center;gap:{px * .26:.0f}px"><i style="width:{px * .52:.0f}px;height:{px * .52:.0f}px;border-radius:50%;background:#fff;display:block"></i>LIVE</div>'




def benda(n, x, y, h, rot=0, rim='255,226,170'):
    """a small object standing at (x, y), height h, with a rim light and a contact shadow"""
    w0, h0 = uk(n); w = w0 / h0 * h
    return (f'<div class="abs" style="left:{x - w * .62:.0f}px;top:{y - 12:.0f}px;width:{w * 1.24:.0f}px;height:22px;border-radius:50%;background:rgba(4,4,16,.6)"></div>'
            f'<img class="abs" src="file://{H / (n + ".png")}" style="left:{x - w / 2:.1f}px;top:{y - h:.1f}px;height:{h}px;transform:rotate({rot}deg);filter:drop-shadow(0 -3px 4px rgba({rim},.75)) drop-shadow(0 0 2px rgba({rim},.8))">')



P = W / 'plat'
MERAH = """.merah{font-family:Anton;background:linear-gradient(180deg,#ff9a7a 0%,#ff3b2f 34%,#d80f1e 64%,#8a0512 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.api{font-family:Anton;background:linear-gradient(180deg,#fff9d8 0%,#ffe04a 30%,#ff9a1c 60%,#ff3d12 84%,#c2160a 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.putihG{font-family:Anton;color:#fff;-webkit-text-stroke:40px #fff}"""


def gbr(n, css=''):
    """a full-bleed 3D plate"""
    return f'<img class="l" src="file://{P / n}" style="object-fit:cover;{css}">'


def judul(lines, rot=-2.0, tepi=26, garis=None, lebar=22):
    """title lines: [(text, px, class, x, y)] x = centre, y = top of the box; one dark outline layer (optional light keyline), one filled + bevelled layer"""
    def t(c, l, ex=''): return f'<div class="abs {c}" style="left:{l[3]}px;top:{l[4]}px;font-size:{l[1]}px;line-height:1;white-space:nowrap;transform:translateX(-50%) rotate({rot}deg);{ex}">{l[0]}</div>'
    o = ''
    if garis: o += ''.join(t('ol', l, f'-webkit-text-stroke:{tepi + lebar}px {garis};color:{garis};text-shadow:0 18px 34px rgba(0,0,0,.65);') for l in lines)
    o += ''.join(t('ol', l, f'-webkit-text-stroke:{tepi}px {INK};') for l in lines)
    return BEVEL + o + '<div class="l bev">' + ''.join(t(l[2], l) for l in lines) + '</div>'


def efek(n, x, y, h, rot=0, css='', flip=False, wf=1.0):
    """an effect drawing (smoke, fire, blast, bolt, banknote) centred on (x, y)"""
    w0, h0 = uk(n); w = w0 / h0 * h * wf
    return f'<img class="abs" src="file://{H / (n + ".png")}" style="left:{x - w / 2:.1f}px;top:{y - h / 2:.1f}px;width:{w:.1f}px;height:{h}px;transform:rotate({rot}deg){" scaleX(-1)" if flip else ""};{css}">'


def mobil(n, s=1.0, x=0, y=0, rot=0, css='', kotak=None):
    """a car cut-out (full 1080x1920 frame, same camera as its plate) scaled by s about its own box centre and moved by (x, y)"""
    ox, oy = kotak or (540, 960)
    return f'<img class="l" src="file://{P / n}" style="transform-origin:{ox}px {oy}px;transform:translate({x}px,{y}px) rotate({rot}deg) scale({s});{css}">'


def bara(seed, n=70, y0=300, y1=1800, x0=-10, x1=1090, col='255,170,60'):
    """glowing sparks flying up"""
    r = random.Random(seed); o = []
    for _ in range(n):
        L = r.uniform(10, 46); a = r.uniform(-60, 60); x, y = r.uniform(x0, x1), r.uniform(y0, y1); w = r.uniform(3, 6.5)
        o.append(f'<div class="abs" style="left:{x:.0f}px;top:{y:.0f}px;width:{w:.1f}px;height:{L:.0f}px;border-radius:4px;transform:rotate({a:.0f}deg);background:linear-gradient(180deg,#fff,rgb({col}) 45%,rgba({col},0));box-shadow:0 0 10px rgba({col},.8);mix-blend-mode:screen"></div>')
    return ''.join(o)


def lensa(x, y, s=1.0, col='255,240,205', w=1.0):
    """a headlight: hot core, halo, anamorphic streak"""
    return (f'<div class="abs" style="left:{x - 240 * s:.0f}px;top:{y - 240 * s:.0f}px;width:{480 * s:.0f}px;height:{480 * s:.0f}px;mix-blend-mode:screen;background:radial-gradient(circle,rgba(255,255,255,1) 0,rgba({col},.92) 8%,rgba({col},.3) 26%,rgba({col},0) 62%)"></div>'
            f'<div class="abs" style="left:{x - 520 * s * w:.0f}px;top:{y - 7 * s:.0f}px;width:{1040 * s * w:.0f}px;height:{14 * s:.0f}px;mix-blend-mode:screen;background:radial-gradient(ellipse,rgba(255,255,255,1),rgba({col},.5) 30%,rgba({col},0) 70%)"></div>')


HX, HY = 1425, 885      # the middle of a hero's face in its own picture


def sampai(y, isi):
    """what is inside is only drawn above y (people standing behind a car: no feet under it)"""
    return f'<div class="abs" style="left:0;top:0;width:1080px;height:{y}px;overflow:hidden">{isi}</div>'


# ---------------------------------------------------------------------------------------------------- A: RAHAYU VS FERRARI
def pudar(y0, y1, isi):
    """what is inside melts away between y0 and y1 (no ghost legs under a title)"""
    m = f'linear-gradient(180deg,#000 {y0}px,transparent {y1}px)'
    return f'<div class="abs" style="left:0;top:0;width:1080px;height:1920px;-webkit-mask-image:{m};mask-image:{m}">{isi}</div>'


def pantul(x, y, w, h, col, a=.5):
    """light of a lamp or a sign lying on the wet asphalt"""
    return f'<div class="abs" style="left:{x - w / 2:.0f}px;top:{y}px;width:{w}px;height:{h}px;mix-blend-mode:screen;opacity:{a};-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 34%);mask-image:linear-gradient(180deg,transparent 0,#000 34%);background:radial-gradient(ellipse 50% 100% at 50% 0,rgba({col},.95) 0,rgba({col},.35) 45%,rgba({col},0) 100%)"></div>'


MOB = 'filter:saturate(1.12) contrast(1.08) '
def poster_a():
    return BASE + MERAH, f"""
{gbr('a.png', 'filter:saturate(1.2) contrast(1.1)')}
<div class="l" style="background:linear-gradient(180deg,rgba(14,10,62,.96) 0%,rgba(46,20,92,.78) 18%,rgba(214,74,70,.32) 40%,rgba(255,170,80,0) 52%,rgba(0,0,0,0) 100%)"></div>
<div class="l" style="background:radial-gradient(700px 560px at 540px 880px,rgba(255,196,96,.85) 0,rgba(255,130,60,.4) 45%,rgba(255,110,60,0) 100%);mix-blend-mode:screen"></div>
{rays(540, 860, .55, '255,176,90', '255,226,160')}
<div class="l" style="background:linear-gradient(180deg,rgba(10,8,44,0) 65%,rgba(10,8,44,.62) 80%,rgba(6,5,28,.94) 100%)"></div>
{pantul(250, 1316, 560, 420, '255,190,70', .62)}{pantul(850, 1316, 560, 420, '255,60,50', .62)}
{judul([('RAHAYU', 300, 'gold', 540, 240)], rot=-1.4)}
{efek('petir', 540, 908, 470, 6, 'filter:drop-shadow(0 0 26px rgba(255,190,60,.95)) drop-shadow(0 0 80px rgba(255,140,40,.8));')}
{bara(4, 60, 540, 1500)}
{sampai(1190, tokoh('a_bedul', .455, HX, HY, 282, 862, rim='255,214,130', rimd=(6, -5), bawah=1040) + tokoh('a_pembalap', .455, HX, HY, 796, 864, rim='255,150,110', rimd=(-6, -5), bawah=1040))}
{gbr('a_mobil.png', MOB + 'drop-shadow(0 0 3px rgba(255,220,150,.9)) drop-shadow(0 -4px 6px rgba(255,180,90,.55))')}
{efek('asapP0', 6, 1236, 210, -6, 'filter:drop-shadow(0 10px 14px rgba(10,6,20,.45));')}{efek('asapP2', 1076, 1250, 220, 8, 'filter:drop-shadow(0 10px 14px rgba(10,6,20,.45));', True)}
{lensa(175, 1133, .62)}{lensa(474, 1133, .56)}{lensa(590, 1143, .3, '235,244,255')}{lensa(960, 1145, .42, '235,244,255')}
{grade(540, 980, r=(1010, 1340))}
{judul([('VS FERRARI', 216, 'merah', 512, 1262)], garis='#fff4e0', lebar=30)}
"""


# ---------------------------------------------------------------------------------------------------- B: MAU RESTU? BALAPAN DULU!
def poster_b():
    uang = ''.join(efek(f'uang{i % 3}', x, y, h, a, f'filter:drop-shadow(0 10px 10px rgba(0,0,0,.45)) brightness({b});') for i, (x, y, h, a, b) in enumerate([(96, 712, 96, -28, 1), (985, 672, 92, 24, 1), (52, 900, 104, 34, .95), (1022, 850, 84, -36, .95), (846, 640, 60, -14, .85)]))
    return BASE + MERAH, f"""
{gbr('kota.png', 'filter:saturate(1.2) contrast(1.12) brightness(.95)')}
<div class="l" style="background:linear-gradient(180deg,rgba(6,12,52,.97) 0%,rgba(10,22,84,.88) 24%,rgba(24,40,120,.34) 44%,rgba(0,0,0,0) 60%,rgba(4,8,34,.6) 100%)"></div>
{rays(540, 800, .6, '255,196,90', '255,232,170')}
{uang}
{bara(9, 40, 640, 1750, col='255,200,110')}
{sampai(1420, tokoh('b_ayah', .73, HX, HY, 516, 886, rim='255,206,120', rimd=(0, -7), bawah=1180))}
{sampai(1420, tokoh('b_pacar', .42, HX, HY, 840, 1030, rot=4, rim='255,214,150', rimd=(-5, -5), bawah=1300))}
<div class="l" style="background:linear-gradient(180deg,rgba(4,8,34,0) 54%,rgba(4,8,34,.72) 70%,rgba(4,8,34,.92) 100%)"></div>
{pantul(700, 1640, 760, 230, '255,196,80', .5)}
{efek('asapP2', 1010, 1500, 250, 8, 'opacity:.97;filter:drop-shadow(0 8px 12px rgba(4,8,30,.5));')}
{mobil('b_mobil.png', x=80, y=330, css=MOB + 'drop-shadow(0 0 3px rgba(255,226,160,.95)) drop-shadow(0 -5px 8px rgba(255,190,96,.6)) drop-shadow(0 30px 26px rgba(0,0,10,.7))')}
{lensa(787, 1443, .62)}
{efek('asapP3', 1040, 1640, 150, -8, 'filter:drop-shadow(0 8px 12px rgba(4,8,30,.5));')}
{tokoh('b_bedul2', .43, HX, HY, 232, 1190, rim='255,214,150', rimd=(5, -5), bawah=1600)}
{grade(540, 960, r=(1010, 1340))}
{judul([('MAU RESTU?', 194, 'white', 540, 254), ('BALAPAN DULU!', 167, 'gold', 540, 442)], rot=-1.6)}
"""


# ---------------------------------------------------------------------------------------------------- C: MENANG GARA-GARA KNALPOT!
def knalpot(x, y, s=1.0, rot=0):
    """a big chrome exhaust (old, a bit rusty, burnt-titanium tip), left end of the pipe at (x, y = its axis), pointing right; 880 units long"""
    r = random.Random(5); I = INK
    gores = ''.join(f'<path d="M{a:.0f} {b:.0f}h{r.uniform(18, 90):.0f}" stroke="{c}" stroke-width="{r.uniform(1, 2.6):.1f}" opacity="{r.uniform(.25, .7):.2f}"/>' for a, b, c in [(r.uniform(236, 580), r.uniform(72, 236), r.choice(['#fff', '#fff', '#2a2f42'])) for _ in range(46)])
    karat = ''.join(f'<ellipse cx="{r.uniform(8, 190):.0f}" cy="{r.uniform(128, 182):.0f}" rx="{r.uniform(3, 15):.1f}" ry="{r.uniform(2, 7):.1f}" fill="{r.choice(["#8a3f17", "#b1561f", "#6e2f12"])}" opacity="{r.uniform(.5, .9):.2f}"/>' for _ in range(30))
    karat += ''.join(f'<circle cx="{r.choice([r.uniform(236, 300), r.uniform(560, 622)]):.0f}" cy="{r.uniform(200, 238):.0f}" r="{r.uniform(1.5, 6):.1f}" fill="{r.choice(["#8a3f17", "#b1561f"])}" opacity=".8"/>' for _ in range(26))
    baut = ''.join(f'<g><circle cx="{a}" cy="{b}" r="7.5" fill="#d9e0ee" stroke="{I}" stroke-width="4"/><path d="M{a - 4} {b - 3}h7" stroke="#fff" stroke-width="2.4"/></g>' for a in (262, 598) for b in (84, 124, 176, 222))
    return (f'<svg class="abs" style="left:{x}px;top:{y - 153 * s:.0f}px;overflow:visible;transform-origin:0 {153 * s:.0f}px;transform:rotate({rot}deg);filter:drop-shadow(0 0 3px rgba(255,220,150,.95)) drop-shadow(0 -4px 8px rgba(255,150,60,.75)) drop-shadow(0 22px 20px rgba(0,0,0,.75))" width="{1000 * s:.0f}" height="{306 * s:.0f}" viewBox="0 0 1000 306"><defs>'
            '<linearGradient id="km" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#464d63"/><stop offset=".1" stop-color="#9aa4bb"/><stop offset=".22" stop-color="#ffffff"/><stop offset=".31" stop-color="#c9d2e2"/><stop offset=".47" stop-color="#6d768d"/><stop offset=".62" stop-color="#2c3144"/><stop offset=".7" stop-color="#3b3f55"/><stop offset=".84" stop-color="#d98a45"/><stop offset=".92" stop-color="#7a4425"/><stop offset="1" stop-color="#1c1a28"/></linearGradient>'
            '<linearGradient id="kt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb43a" stop-opacity="0"/><stop offset=".28" stop-color="#ffb43a" stop-opacity=".75"/><stop offset=".52" stop-color="#d04bd8" stop-opacity=".75"/><stop offset=".76" stop-color="#3a6bff" stop-opacity=".8"/><stop offset="1" stop-color="#37d2ff" stop-opacity=".75"/></linearGradient>'
            '<radialGradient id="kd"><stop offset="0" stop-color="#fffbe0"/><stop offset=".4" stop-color="#ffc93a"/><stop offset=".75" stop-color="#ff5a14"/><stop offset="1" stop-color="#4a0d08"/></radialGradient>'
            '<filter id="ks" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .55" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3.2 -1.5"/></filter>'
            '<clipPath id="kc"><rect x="220" y="60" width="420" height="186" rx="44"/></clipPath><clipPath id="kp"><path d="M0 118H214V188H0Z"/></clipPath></defs>'
            f'<g stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="M-40 118H214V188H-40Z" fill="url(#km)" stroke="{I}" stroke-width="10"/><g clip-path="url(#kp)">{karat}<path d="M0 132H214" stroke="#fff" stroke-width="5" opacity=".8"/></g>'
            f'<path d="M630 114H706L704 192H630Z" fill="url(#km)" stroke="{I}" stroke-width="10"/><rect x="220" y="60" width="420" height="186" rx="44" fill="url(#km)" stroke="{I}" stroke-width="11"/>'
            f'<g clip-path="url(#kc)"><rect x="220" y="60" width="420" height="186" filter="url(#ks)" opacity=".34" style="mix-blend-mode:overlay"/>{gores}<path d="M250 100C340 92 520 92 612 100" stroke="#fff" stroke-width="9" opacity=".95"/><path d="M262 116H470" stroke="#fff" stroke-width="3.5" opacity=".7"/></g>'
            f'<rect x="250" y="55" width="24" height="196" rx="8" fill="url(#km)" stroke="{I}" stroke-width="7"/><rect x="586" y="55" width="24" height="196" rx="8" fill="url(#km)" stroke="{I}" stroke-width="7"/>{baut}<rect x="198" y="98" width="26" height="110" rx="9" fill="url(#km)" stroke="{I}" stroke-width="8"/>'
            f'<path d="M694 104L878 84V222L694 202Z" fill="url(#km)" stroke="{I}" stroke-width="11"/><path d="M694 104L878 84V222L694 202Z" fill="url(#kt)" style="mix-blend-mode:hard-light"/><path d="M706 124L866 108" stroke="#fff" stroke-width="7" opacity=".95"/><rect x="684" y="94" width="22" height="118" rx="8" fill="url(#km)" stroke="{I}" stroke-width="7"/>'
            f'<ellipse cx="878" cy="153" rx="25" ry="72" fill="#c9d2e2" stroke="{I}" stroke-width="10"/><ellipse cx="880" cy="153" rx="16" ry="58" fill="url(#kd)" stroke="{I}" stroke-width="5"/></g></svg>')


def poster_c():
    asap = ''.join(efek(f'asapH{i % 4}', x, y, h, a, 'filter:brightness(.82) saturate(1.3) drop-shadow(0 0 2px #000);', i % 2 == 1) for i, (x, y, h, a) in enumerate([(-30, 620, 560, 0), (1120, 560, 600, 10), (30, 1000, 520, -8), (1080, 1010, 520, 14), (180, 330, 420, 0), (930, 300, 440, 0)]))
    return BASE + MERAH, f"""
<div class="l" style="background:radial-gradient(900px 1000px at 540px 760px,#fff2c0 0,#ffc84a 16%,#ff8a1e 34%,#d2340e 56%,#4a0c12 80%,#12060e 100%)"></div>
{rays(540, 760, .8, '255,190,80', '255,240,190')}{asap}
{efek('ledak', 540, 720, 1300, 8, 'filter:drop-shadow(0 0 60px rgba(255,160,40,.9));')}{efek('percik', 540, 700, 1560, 20)}
{efek('api2', 826, 700, 330, 118, 'filter:drop-shadow(0 0 5px #fff) drop-shadow(0 0 26px rgba(255,240,160,.95));')}
{mobil('c_mobil.png', x=36, y=48, css=MOB + 'drop-shadow(0 0 4px rgba(255,236,170,1)) drop-shadow(0 0 22px rgba(255,150,40,.9))')}
{bara(11, 90, 260, 1720)}
{pudar(1070, 1330, tokoh('c_ayah', .365, HX, HY, 176, 968, rot=-6, rim='255,190,90', rimd=(5, -5)) + tokoh('c_pembalap', .345, HX, HY, 906, 966, rot=6, rim='255,190,90', rimd=(-5, -5)))}
{pudar(1070, 1300, tokoh('c_jalan', .48, HX, HY, 540, 925, rim='255,206,110', rimd=(0, -8)))}
<div class="l" style="background:linear-gradient(180deg,rgba(14,4,8,0) 53%,rgba(14,4,8,.8) 64%,rgba(12,4,8,.95) 78%,rgba(10,3,8,1) 100%)"></div>
<div class="l" style="mix-blend-mode:screen;background:radial-gradient(620px 300px at 800px 1600px,rgba(255,130,40,.75) 0,rgba(255,80,20,.3) 45%,rgba(255,60,10,0) 100%)"></div>
<div class="l" style="mix-blend-mode:screen;background:radial-gradient(900px 260px at 540px 1920px,rgba(255,96,24,.42) 0,rgba(255,60,10,.14) 55%,rgba(255,60,10,0) 100%)"></div>
{grade(540, 900, r=(1040, 1340))}
{efek('api1', 880, 1579, 560, 88, 'filter:drop-shadow(0 0 4px #fff3c0) drop-shadow(0 0 34px rgba(255,150,40,.95));', wf=.74)}{efek('api3', 800, 1583, 380, 88, 'filter:brightness(1.12) drop-shadow(0 0 16px rgba(255,220,120,.9));', True, wf=.7)}
{knalpot(-24, 1614, .74, -2)}
{lensa(640, 1590, .34, '255,220,150')}
{judul([('MENANG GARA-GARA', 119, 'white', 512, 1098), ('KNALPOT!', 262, 'api', 512, 1210)])}
"""


def shoot(key, css, body):
    html = f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body><div class="p">{body}</div></body></html>'
    p = OUT / f'thumb_{key}_{ver}.html'; p.write_text(html)
    png = OUT / f'thumb_{key}_{ver}.png'
    subprocess.run([NODE, SHOOT, str(p), str(png)], check=True, cwd='/home/user/bedul-wapres/work/poster', capture_output=True)
    # TikTok check: profile grid = middle 3:4 (y 240..1680); the feed covers the bottom ~22 % and the right-edge buttons
    im = Image.open(png).convert('RGB'); d = ImageDraw.Draw(im, 'RGBA')
    d.rectangle([0, 0, 1080, 240], fill=(255, 0, 80, 90)); d.rectangle([0, 1500, 1080, 1920], fill=(255, 0, 80, 90))
    d.rectangle([960, 900, 1080, 1600], fill=(255, 160, 0, 80))
    d.rectangle([0, 240, 1079, 1680], outline=(0, 255, 120, 255), width=6)
    grid = Image.open(png).convert('RGB').crop((0, 240, 1080, 1680))
    tile = grid.resize((120, 160))   # roughly how big a profile-grid tile is on a phone
    sheet = Image.new('RGB', (1080 + 40 + 1080, 1920), 'white'); sheet.paste(im, (0, 0)); sheet.paste(grid, (1120, 240))
    tile.save(OUT / f'thumb_{key}_{ver}_tile.png')
    sheet.resize((1100, 960)).save(OUT / f'thumb_{key}_{ver}_cek_tiktok.jpg', quality=90)
    return png


pngs = []
for k in which:
    css, body = {'a': poster_a, 'b': poster_b, 'c': poster_c}[k]()
    pngs.append(shoot(k, css, body)); print('ok', pngs[-1])
if len(pngs) > 1:
    ims = [Image.open(p).convert('RGB').resize((540, 960)) for p in pngs]
    pv = Image.new('RGB', (540 * len(ims) + 20 * (len(ims) - 1), 960), 'white')
    for i, im in enumerate(ims): pv.paste(im, (i * 560, 0))
    pv.save(OUT / f'preview_{ver}.jpg', quality=90); print('preview', OUT / f'preview_{ver}.jpg')
