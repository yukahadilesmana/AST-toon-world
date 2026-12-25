"""Three Hollywood-comedy-poster TikTok covers for "Pemain nyamar jadi penonton" (podcast nyamar, 1080x1920). Only big words
(a TikTok grid tile is ~1/9 of this width, so anything under ~90 px tall is unreadable there):
  a  NYAMAR JADI PENONTON   the angry referee holds the yellow card up; the man he wants stands right behind him, finger on his lips
  b  PEMAIN? PENONTON?      one face, two lives: the number 10 on the left, the wig + moustache on the right, a bolt of light between them
  c  YANG MANA YA?          the police line-up: everybody has the same moustache; the referee with the card on his forehead gives up
Layers: engine renders only (bg plates + green-keyed heroes) + HTML/CSS/SVG type, shot with headless Chromium. Free and local.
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
            out.append(f'<div class="t {c}" style="top:{y}px;font-size:{px}px;transform:rotate({rot}deg)">{text}</div>')
        y += int(px * 0.93)
    return ''.join(out)


def stk2(l1, l2, x, y, px, bg='#e3152b', rot=-4):
    """a comic sticker with two lines"""
    return (f'<div class="stk" style="left:{x}px;top:{y}px;font-size:{px}px;background:{bg};padding:{px * .2:.0f}px {px * .34:.0f}px {px * .02:.0f}px;text-align:center;line-height:.98;transform:translate(-50%,-50%) rotate({rot}deg)">{l1}<br>{l2}</div>')


def stk(text, x, y, px, bg='#e3152b', rot=-4, col='#fff', dark=False):
    """a comic sticker centred on (x, y)"""
    ex = f'color:{col};text-shadow:none;box-shadow:inset 0 0 0 7px rgba(18,10,12,.9),0 14px 0 rgba(0,0,0,.45);' if dark else f'color:{col};'
    return f'<div class="stk" style="left:{x}px;top:{y}px;font-size:{px}px;background:{bg};padding:{px * .19:.0f}px {px * .38:.0f}px {px * .06:.0f}px;{ex}transform:translate(-50%,-50%) rotate({rot}deg)">{text}</div>'


def grade(cx=540, cy=960, cold=False):
    """cinematic teal shadows / warm highlights around (cx, cy), grain"""
    mid = 'rgba(120,200,255,.16)' if cold else 'rgba(255,150,60,.12)'
    return (f'<div class="l" style="background:linear-gradient(180deg,rgba(0,60,95,.55),{mid} 48%,rgba(0,50,85,.5));mix-blend-mode:soft-light"></div>'
            f'<div class="l" style="background:radial-gradient(ellipse 860px 1180px at {cx}px {cy}px,rgba(0,0,0,0) 60%,rgba(3,12,26,.7) 100%)"></div>' + GRAIN)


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


# ---------------------------------------------------------------------------------------------------- A: NYAMAR JADI PENONTON
def poster_a():
    return BASE, f"""
<img class="l" src="file://{HR / BG['a']}" style="object-fit:cover;filter:saturate(1.05) contrast(1.12) brightness(.62) hue-rotate(-6deg);transform:translateY(60px) scale(1.12);transform-origin:50% 60%">
<div class="l" style="background:rgba(16,30,110,.5);mix-blend-mode:multiply"></div>
{sky('5,9,38', '10,18,74', '4,6,30', .86)}{beams([(70, 70, 470, 1560, 800), (1010, 70, 700, 1560, 800)], a=.5)}{lampu(70, 96, .9)}{lampu(1010, 96, .9)}{rays(560, 1120, .4)}
{bokeh(5, 26)}
{put('he_sst.png', 1200, 724, 1960, extra=RIM)}
{konfeti(12, 40, 700, 1880, [(300, 1250, 260), (724, 1160, 330), (560, 850, 130)])}
{put('wasit_kartu.png', 1290, 362, 2060, extra=RIM)}
{lampu(594, 838, .6, '255,214,90')}{bintang(506, 786, 74, 12)}{bintang(642, 930, 46, -8)}
{grade(560, 1090)}
{title([('NYAMAR', 318, 'white'), ('JADI PENONTON', 176)], 272)}
"""


# ---------------------------------------------------------------------------------------------------- B: PEMAIN? PENONTON?
def poster_b():
    pts, garis = bolt(); L = ' '.join(f'{a:.0f}px {b:.0f}px,' for a, b in pts); s = .86; dy = 284     # plates 1512 x 2688, face centre x 754, eyes y 1150 / 1178
    kiri = f'clip-path:polygon(-20px 0px,540px 0px,{L}-20px 1960px)'; kanan = f'clip-path:polygon(1100px 0px,540px 0px,{L}1100px 1960px)'
    im = lambda n, up=0: f'<img src="file://{W / n}" style="position:absolute;left:{535 - 754 * s:.0f}px;top:{dy - up * s:.0f}px;width:{1512 * s:.0f}px;height:{2688 * s:.0f}px;{RIM}">'
    return BASE, f"""
<div class="l" style="{kiri}"><img class="l" src="file://{HR / BG['b']}" style="object-fit:cover;filter:saturate(1.2) contrast(1.1) brightness(.72);transform:translateY(180px) scale(1.2)">{sky('4,22,60', '6,48,110', '3,16,40', .7)}{rays(330, 1060, .4, '120,210,255', '220,246,255')}{im('belah_pemain.png')}</div>
<div class="l" style="{kanan}"><img class="l" src="file://{HR / BG['a']}" style="object-fit:cover;filter:saturate(1.1) contrast(1.1) brightness(.6);transform:translateY(60px) scale(1.12)"><div class="l" style="background:rgba(150,20,70,.55);mix-blend-mode:multiply"></div>{sky('48,6,34', '90,14,54', '34,6,30', .7)}{rays(760, 1060, .42)}{im('belah_nyamar.png', 28)}</div>
{garis}{konfeti(4, 40, 740, 1880, [(540, 1290, 440), (530, 860, 90)])}
{grade(540, 1080)}
{title([('PEMAIN?', 280, 'ice'), ('PENONTON?', 226)], 276)}
"""


# ---------------------------------------------------------------------------------------------------- C: YANG MANA YA?
def dinding(y0=760, y1=1500, n=7):
    """the height chart of a police line-up"""
    o = ''; h = (y1 - y0) / (n - 1)
    for i in range(n):
        y = y0 + i * h; o += f'<rect x="0" y="{y:.0f}" width="1080" height="{9 if i % 2 == 0 else 5}" fill="#fff0cf" opacity="{.8 if i % 2 == 0 else .34}"/>'
        if i % 2 == 0: o += f'<text x="26" y="{y - 14:.0f}" font-family="Archivo" font-size="54" fill="#fff0cf" opacity=".85">{190 - i * 10}</text><text x="1054" y="{y - 14:.0f}" text-anchor="end" font-family="Archivo" font-size="54" fill="#fff0cf" opacity=".85">{190 - i * 10}</text>'
    return f'<svg class="l" width="1080" height="1920">{o}</svg>'


def poster_c():
    return BASE, f"""
<div class="l" style="background:linear-gradient(180deg,#064a57 0%,#0b7a86 45%,#0a6672 72%,#052f3a 100%)"></div>
{GRAINW}{dinding(806, 1500)}
<div class="l" style="mix-blend-mode:screen;background:radial-gradient(ellipse 620px 760px at 560px 1020px,rgba(255,226,160,.62) 0,rgba(255,200,110,.2) 48%,rgba(255,190,90,0) 100%)"></div>
<div class="l" style="background:radial-gradient(ellipse 820px 1000px at 540px 1060px,rgba(0,0,0,0) 52%,rgba(2,16,26,.72) 100%)"></div>
{sky('2,22,32', '4,44,54', '2,16,24', .86)}{beams([(540, -30, 560, 1560, 1050)], a=.5)}
{put('f_kakek.png', 800, 142, 1664, extra=SH2)}
{put('f_bocah.png', 720, 956, 1664, extra=SH2)}
{put('f_hijab.png', 846, 356, 1680, extra=SH2)}
{put('he_datar.png', 880, 690, 1680, extra=SH2)}
{put('wasit_jidat.png', 1010, 500, 2208, extra=RIM)}
{grade(540, 1080)}
{title([('YANG MANA', 230, 'white'), ('YA?', 300)], 274)}
"""


SH2 = 'filter:drop-shadow(0 0 3px rgba(255,236,190,.9)) drop-shadow(4px -4px 6px rgba(255,210,130,.55)) drop-shadow(30px 20px 14px rgba(0,20,28,.55));'
GRAINW = ('<svg class="l" style="opacity:.32;mix-blend-mode:soft-light" width="1080" height="1920"><filter id="gw"><feTurbulence type="fractalNoise" baseFrequency=".035 .06" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  1.5 0 0 0 -.4"/></filter>'
          '<rect width="1080" height="1920" fill="#fff" filter="url(#gw)"/></svg>')

BG = {'a': 'f04090.png', 'b': 'f04240.png'}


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
