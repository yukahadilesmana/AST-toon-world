"""Three Hollywood-comedy-poster TikTok covers for "Mungkin Ronaldo begitu kehidupannya" (podcast grindboys, 1080x1920). Only big words
(a TikTok grid tile is ~1/9 of this width, so anything under ~90 px tall is unreadable there):
  a  RONALDO MODE HEMAT   the champion at home: golden cup in one hand, the scooter with the pink cat seat parked in the living room, the cat on it
  b  TULANG PUNGGUNG      the stadium of the final, the whole household on his back
  c  LISTRIK MAHAL!       caught at the fridge, one centimetre open, cold light; the four hosts losing it in front
Layers: engine renders only (bg plates + magenta-keyed heroes) + HTML/CSS/SVG type, shot with headless Chromium. Free and local.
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


def logo(w=300, y=52):
    """the user's own GRIND BOYS LIVE logo as the studio mark on top (all of it above y 240: the profile grid crops it away cleanly)"""
    h = w * 649 / 1153
    return f'<img class="abs" src="file://{W / "logo_gb.png"}" style="left:{540 - w / 2:.0f}px;top:{y}px;width:{w}px;height:{h:.0f}px;filter:drop-shadow(0 0 18px rgba(255,60,70,.45)) drop-shadow(0 6px 8px rgba(0,0,0,.7))">'


def salju_at(pts):
    """single crisp snowflakes at (x, y, size)"""
    return ''.join(flake(x, y, d, 17 * i + 9) for i, (x, y, d) in enumerate(pts))


def flake(x, y, d, rot):
    arm = '<path d="M0 0V-46M0 -20L-12 -33M0 -20L12 -33M0 -33L-9 -43M0 -33L9 -43"/>'; g = ''.join(f'<g transform="rotate({k * 60})">{arm}</g>' for k in range(6))
    return f'<svg class="abs" style="left:{x - d / 2:.0f}px;top:{y - d / 2:.0f}px;transform:rotate({rot}deg);filter:drop-shadow(0 3px 3px rgba(0,30,70,.5))" width="{d}" height="{d}" viewBox="-52 -52 104 104"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#0d3a6e" stroke-width="17">{g}</g><g stroke="#ffffff" stroke-width="8.5">{g}</g></g></svg>'


def beam(pts, a=.8, col='190,236,255'):
    """a hard-edged wedge of cold light (screen px polygon)"""
    p = ' '.join(f'{x},{y}' for x, y in pts); x0, x1 = pts[0][0], pts[2][0]; y0 = y1 = (pts[0][1] + pts[1][1]) / 2     # fades out sideways, no hard end
    return (f'<svg class="l" style="mix-blend-mode:screen;opacity:{a}" width="1080" height="1920"><defs><linearGradient id="bm" gradientUnits="userSpaceOnUse" x1="{x0}" y1="{y0}" x2="{x1}" y2="{y1}"><stop offset="0" stop-color="rgb({col})" stop-opacity="1"/><stop offset=".55" stop-color="rgb({col})" stop-opacity=".45"/><stop offset="1" stop-color="rgb({col})" stop-opacity="0"/></linearGradient></defs><polygon points="{p}" fill="url(#bm)"/></svg>')


# ---------------------------------------------------------------------------------------------------- A: RONALDO MODE HEMAT
def poster_a():
    return BASE, f"""
<img class="l" src="file://{HR / BG['a']}" style="object-fit:cover;filter:saturate(1.25) contrast(1.08) brightness(.86);transform:translate(168px,150px) scale(1.34);transform-origin:50% 60%">
{sky('30,8,40', '70,16,52', '18,8,40', .8)}{rays(470, 1010, .4)}
{bokeh(7, 40)}{ground(414, 1758, 600)}
{put('cr_piala.png', 1040, 408, 1772, extra=RIM)}
{ground(710, 1836, 860)}
{put('motor2.png', 640, 700, 1850, extra=RIM)}
{put('kucing.png', 390, 640, 1482, extra=RIM)}
{grade(520, 1090)}
{title([('RONALDO', 286, 'white'), ('MODE HEMAT', 206)], 270)}{logo()}
{stk('MEONG!', 878, 1118, 84, '#e3152b', 6)}
"""


# ---------------------------------------------------------------------------------------------------- B: TULANG PUNGGUNG
def poster_b():
    return BASE, f"""
<img class="l" src="file://{HR / BG['b']}" style="object-fit:cover;filter:saturate(1.2) contrast(1.12) brightness(.6);transform:translateY(120px) scale(1.16);transform-origin:50% 70%">
{sky('6,12,50', '16,24,84', '6,8,40', .8)}{rays(500, 1010, .46)}
{bokeh(11, 44)}{ground(640, 1846, 560)}
{grade(520, 1090)}
{title([('TULANG', 312, 'white'), ('PUNGGUNG', 250)], 278)}{logo()}
{put('beban.png', 1010, 424, 1812, extra=RIM, rot=9)}
{put('pemikul.png', 734, 746, 1862, extra=RIM)}
{stk('ENCOK!', 846, 962, 100, '#e3152b', 6)}
"""


# ---------------------------------------------------------------------------------------------------- C: LISTRIK MAHAL!
def poster_c(pose='cr_kaget.png', h=930, cx=400):
    top = 780                                       # everything starts right under the title
    return BASE, f"""
<img class="l" src="file://{HR / BG['c']}" style="object-fit:cover;filter:saturate(1.2) contrast(1.1) brightness(.56) hue-rotate(8deg);transform:translate(168px,90px) scale(1.34);transform-origin:50% 60%">
{sky('4,26,56', '6,48,84', '3,16,40', .8)}{rays(660, 1080, .3, '120,210,255', '220,246,255')}
{beam([(664, 1010), (664, 1640), (90, 1800), (90, 860)], .6)}
{put('kulkas.png', 1004, 838, 1788, extra=RIMB)}
{put(pose, h, cx, top + h, extra=RIMB)}
{salju_at([(612, 968, 58), (668, 1066, 44), (596, 1092, 42), (574, 862, 38)])}
{put('hA2.png', 590, 196, 1970, extra=RIM)}
{put('hD2.png', 585, 896, 1970, extra=RIM)}
{put('hB.png', 560, 420, 1976, extra=RIM)}
{put('hC.png', 590, 650, 1982, extra=RIM)}
{grade(520, 1090, True)}
{title([('LISTRIK', 272, 'ice'), ('MAHAL!', 282)], 276)}{logo()}
{stk('DIKIT AJA!', 812, 1284, 88, '#e3152b', -5)}
"""


BG = {'a': 'f04390.png', 'b': 'f04540.png', 'c': 'f04240.png'}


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
