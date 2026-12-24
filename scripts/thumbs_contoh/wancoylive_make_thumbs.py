"""Three Hollywood-comedy-poster TikTok covers for "Wancoy live reaction" (podcast wancoylive, 1080x1920). Only big words
(a TikTok grid tile is ~1/9 of this width, so anything under ~90 px tall is unreadable there):
  a  GUE MAU PULANG!          Wancoy waves BOTH flags and cries, minute 80, still 0-0; Pican and Nggok cannot believe it
  b  WAKTU LO 16 MENIT LAGI!  thriller parody: the finger at the lens, a red LED clock, his two friends as bodyguards
  c  LIVE REACTION MOBIL NYALA!  the petrol-blue sedan, the car key; Pican and Nggok hold their heads behind it
Facts from the user: at the live reaction Wancoy sits with Pican and Nggok (no Ucup), in the podcast studio.
Layers: heroes drawn by the cast's own canvas code (pahlawan.ts, transparent), engine plate of the studio, HTML/CSS/SVG type. Free and local.
usage: python3 make_thumbs.py [a b c] [vN]  -> out/thumb_X_vN.png + out/thumb_X_vN_cek_tiktok.jpg + out/preview_vN.jpg"""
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


STU = next((p for p in (W / 'bg_studio.png', Path('/home/user/podcast-wancoylive/work/semuaA/f00858.png')) if p.exists()))


def meja(y, w=1116, dim=(.05, .42, .82)):
    """the studio's low table along the bottom edge: front boards from y down, red cat tops above it"""
    x0, p = 540 - w / 2, w / 3; t = 62
    d = ''.join(f'<img src="file://{H / f"depan{i}.png"}" style="position:absolute;left:{x0 + i * p:.1f}px;top:{y}px;width:{p + 1:.1f}px">' for i in range(3))
    a = ''.join(f'<img src="file://{H / f"atas{i}.png"}" style="position:absolute;left:{x0 + i * p:.1f}px;top:{y - t}px;width:{p + 1:.1f}px;height:{t}px">' for i in range(3))
    return (f'<div class="l"><div style="position:absolute;left:0;top:{y - t}px;width:1080px;height:{t}px;overflow:hidden;background:{INK}">{a.replace(f"top:{y - t}px", "top:0px")}</div>{d}'
            f'<div style="position:absolute;left:0;top:{y - t - 5}px;width:1080px;height:7px;background:{INK}"></div><div style="position:absolute;left:0;top:{y - 4}px;width:1080px;height:8px;background:{INK}"></div>'
            f'<div style="position:absolute;left:0;top:{y - t}px;width:1080px;height:{1920 - y + t}px;background:linear-gradient(180deg,rgba(4,10,26,{dim[0]}) 0%,rgba(4,10,26,{dim[1]}) 34%,rgba(4,8,20,{dim[2]}) 100%);mix-blend-mode:multiply"></div></div>')


def benda(n, x, y, h, rot=0, rim='255,226,170'):
    """a small object standing at (x, y), height h, with a rim light and a contact shadow"""
    w0, h0 = uk(n); w = w0 / h0 * h
    return (f'<div class="abs" style="left:{x - w * .62:.0f}px;top:{y - 12:.0f}px;width:{w * 1.24:.0f}px;height:22px;border-radius:50%;background:rgba(4,4,16,.6)"></div>'
            f'<img class="abs" src="file://{H / (n + ".png")}" style="left:{x - w / 2:.1f}px;top:{y - h:.1f}px;height:{h}px;transform:rotate({rot}deg);filter:drop-shadow(0 -3px 4px rgba({rim},.75)) drop-shadow(0 0 2px rgba({rim},.8))">')


# ---------------------------------------------------------------------------------------------------- A: GUE MAU PULANG!
def poster_a():
    hy = 826; s = .515; fl, fr = (540 + (676 - 1125) * s, hy + (640 - 765) * s), (540 + (1597 - 1125) * s, hy + (642 - 765) * s); k = .34
    return BASE, f"""
<img class="l" src="file://{STU}" style="object-fit:cover;filter:saturate(1.15) contrast(1.12) brightness(.86);transform:translateY(-40px) scale(1.1);transform-origin:50% 40%">
<div class="l" style="background:rgba(8,58,92,.62);mix-blend-mode:multiply"></div>
{sky('2,16,34', '4,40,66', '2,10,22', .97)}{beams([(540, -60, 540, 1500, 1250)], '255,232,180', .55)}{rays(540, 820, .5)}
{bokeh(5, 30, 300)}
{tokoh('a_spa', k, 1380, 1680, *fl, rot=11, sisi=None, rim='255,226,160')}{tokoh('a_por', k, 90, 1680, *fr, rot=-11, rim='255,226,160')}
{tokoh('a_pican', .4, 1125, 765, 168, 936, rot=-6, gelap=.05, bawah=1180, rimd=(6, -5))}{tokoh('a_nggok', .4, 1125, 765, 918, 936, rot=6, gelap=.05, bawah=1180, rimd=(-6, -5))}
{tokoh('a_wancoy', s, 1125, 765, 540, hy, bawah=1150)}
{papan(540, 250, 288, 214, led('80:00', 140, 28, 48) + led('0-0', 142, 94, 92))}{live(540, 494, 48, rot=-3)}
<div class="l" style="background:linear-gradient(180deg,rgba(2,10,22,0) 56.5%,rgba(2,10,22,.84) 68%,rgba(2,8,18,.95) 80%,rgba(2,8,18,1) 100%)"></div>
{grade(540, 900)}
{meja(1664, dim=(.08, .66, .95))}{''.join(benda(f'kal{k}', x, y, h, r) for k, x, y, h, r in ((1, 118, 1642, 124, 0), (2, 206, 1652, 128, 0), (0, 292, 1642, 124, 0), (3, 700, 1650, 128, 0), (4, 786, 1642, 124, 0), ('x', 0, 0, 0, 0)) if k != 'x')}{benda('bola', 930, 1660, 150, 12)}
{title([('GUE MAU', 186, 'white'), ('PULANG!', 304)], 1048)}
"""


# ---------------------------------------------------------------------------------------------------- B: WAKTU LO 16 MENIT LAGI!
def poster_b():
    return BASE, f"""
<img class="l" src="file://{STU}" style="object-fit:cover;filter:saturate(.55) contrast(1.25) brightness(.72);transform:translateY(80px) scale(1.16);transform-origin:50% 40%">
<div class="l" style="background:rgba(120,8,18,.78);mix-blend-mode:multiply"></div>
{sky('10,2,6', '40,4,10', '8,2,6', .95)}{rays(540, 1010, .42, '255,70,50', '255,140,90')}{beams([(-40, 420, 620, 1500, 900), (1120, 420, 460, 1500, 900)], '255,90,70', .35)}
{bokeh(9, 30, 640, 1860, '255,130,90')}
{tokoh('b_pican', .44, 1125, 765, 160, 1056, gelap=.06, bawah=None, rim='255,96,72', rimd=(6, -5), sisi=('kiri', 'rgba(60,0,16,.75)'))}{tokoh('b_nggok', .44, 1125, 765, 920, 1056, gelap=.06, bawah=None, rim='255,96,72', rimd=(-6, -5), sisi=('kanan', 'rgba(60,0,16,.75)'))}
{tokoh('b_wancoy', .6, 1125, 765, 540, 1056, bawah=None, rim='255,150,110', rimd=(0, -7))}
{meja(1650, dim=(.3, .5, .9))}<div class="l" style="background:linear-gradient(180deg,rgba(150,10,20,0) 82%,rgba(120,6,16,.55) 84%,rgba(60,2,10,.7) 100%);mix-blend-mode:multiply"></div>
{tokoh('b_tangan', .45, 520, 575, 520, 1386, rot=4, rim='255,214,180', rimd=(0, -6), dz=40)}
{grade(540, 1080)}
{BEVEL}<div class="t ol" style="top:252px;font-size:120px;transform:rotate(-1.5deg);-webkit-text-stroke-width:22px">WAKTU LO</div><div class="t ol" style="top:374px;left:396px;right:auto;font-size:240px;transform:rotate(-1.5deg)">MENIT</div><div class="t ol" style="top:600px;font-size:184px;transform:rotate(-1.5deg)">LAGI!</div>
{papan(256, 388, 240, 214, led('16', 120, 30, 154, tb=.17), rot=-1.5)}
<div class="l bev"><div class="t white" style="top:252px;font-size:120px;transform:rotate(-1.5deg)">WAKTU LO</div><div class="t white" style="top:374px;left:396px;right:auto;font-size:240px;transform:rotate(-1.5deg)">MENIT</div><div class="t gold" style="top:600px;font-size:184px;transform:rotate(-1.5deg)">LAGI!</div></div>
"""


# ---------------------------------------------------------------------------------------------------- C: LIVE REACTION MOBIL NYALA!
def poster_c():
    ms = .372; mx, my = -62, 962                                        # car: scale, left, top
    lp = lambda x, y: (mx + x * ms, my + y * ms); L1, L2, L3 = lp(1440, 1100), lp(2868, 965), lp(1320, 1705)
    return BASE, f"""
<div class="l" style="background:linear-gradient(180deg,#0a1a44 0%,#27346f 30%,#3a2c62 48%,#231f45 58%,#1b1a3c 100%)"></div>
<div class="abs" style="left:0;top:600px;width:1080px;height:560px;overflow:hidden;filter:saturate(1.15) contrast(1.12) brightness(.78)"><div style="position:absolute;left:0;top:0;width:698px;height:372px;overflow:hidden"><img src="file://{H / 'gedung.png'}" style="position:absolute;left:-1462px;top:0;width:2160px"></div><img src="file://{H / 'gedung.png'}" style="position:absolute;left:697px;top:0;width:2160px"></div>
<div class="abs" style="left:-700px;top:1050px;width:2480px;height:1500px;background:url(file://{H / 'aspal.png'}) 0 0/520px;transform:perspective(900px) rotateX(58deg);transform-origin:50% 0;filter:brightness(.62) contrast(1.15)"></div>
<div class="l" style="background:linear-gradient(180deg,rgba(20,40,120,.6) 0%,rgba(120,60,90,.45) 45%,rgba(255,150,80,.3) 56%,rgba(20,40,100,.6) 66%);mix-blend-mode:multiply"></div>
<div class="l" style="background:radial-gradient(640px 520px at 740px 905px,rgba(255,150,60,.85) 0,rgba(255,110,50,.5) 42%,rgba(255,90,60,0) 100%);mix-blend-mode:screen"></div>
{sky('3,12,38', '10,34,84', '2,8,24', .82)}{rays(740, 940, .85, '255,150,70', '255,214,140')}
{tokoh('c_pican', .385, 1125, 765, 612, 862, rot=-4, gelap=.05, rim='255,190,110', rimd=(5, -5))}{tokoh('c_nggok', .385, 1125, 765, 890, 944, rot=5, gelap=.05, rim='255,190,110', rimd=(5, -5))}
<div class="abs" style="left:{mx + 40}px;top:{my + 640}px;width:1140px;height:170px;border-radius:50%;background:radial-gradient(ellipse,rgba(2,4,16,.9) 0,rgba(2,4,16,.6) 50%,rgba(2,4,16,0) 72%)"></div>
{tokoh('mobil1', ms, 0, 0, mx, my, rim='150,220,255', rimd=(0, -5), dz=18)}
{lampu(*L1, .95, '190,226,255')}{lampu(*L2, .72, '190,226,255')}{lampu(*L3, .4, '255,226,170')}
{bokeh(3, 26, 640, 1860, '255,214,150')}
{tokoh('c_wancoy', .575, 1125, 765, 262, 1120, bawah=1800, rim='255,206,130', rimd=(6, -5))}
{tokoh('c_kunci', .2, 300, 640, 262 + 765 * .575, 1120 + 300 * .575, rot=14, rim='255,226,160')}
{grade(430, 1180, r=(1080, 1520))}
{title([('LIVE REACTION', 196, 'frost'), ('MOBIL NYALA!', 200)], 276)}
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
