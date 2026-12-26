"""poster_alat.py: TikTok covers in the style of a Hollywood comedy poster (1080x1920): engine renders (backgrounds + green-keyed people) + big type, shot with headless Chromium. Free and local.
FOLDER holds  hero/*.png   plates rendered at scale 2 (2160x3840; people on green, keyed with nyamar_key.py full spill)
              poster.py    poster_a(), poster_b(), poster_c(): each returns (BASE, body) built from the helpers below
              fontpkg/     npm i --ignore-scripts @fontsource/anton @fontsource/luckiest-guy @fontsource/archivo-black
Only big words: a TikTok grid tile is ~1/6 of this width. Words and faces inside y 240-1500, nothing important right of x 960 between y 900 and 1600.
Helpers: riak(call rings) debuP(comic dust) title stk grade rays beams bintang konfeti uang kopi tumpah tumpukan(koin|biji|hati) tokoh mahkota petir keringat
usage: python3 poster_alat.py FOLDER [a b c] [vN]  -> FOLDER/out/thumb_X_vN.png + thumb_X_vN_cek_tiktok.jpg + preview_vN.jpg"""
import math, random, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw
W = Path(sys.argv[1]).resolve(); H = W / 'hero'; OUT = W / 'out'; OUT.mkdir(exist_ok=True); F = W / 'fontpkg/node_modules/@fontsource'
args = sys.argv[2:]; ver = next((a for a in args if a.startswith('v')), 'v1'); which = [a for a in args if a in ('a', 'b', 'c')] or ['a', 'b', 'c']
INK = '#120a0c'
def font(fam, f): return f"@font-face{{font-family:'{fam}';src:url('file://{F / f}')}}"
GRAIN = ('<svg class="l" style="opacity:.09;mix-blend-mode:overlay" width="1080" height="1920"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/>'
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
.ol{{font-family:Anton;color:{INK};-webkit-text-stroke:28px {INK};text-shadow:0 16px 0 {INK},0 24px 30px rgba(0,0,0,.6)}}
.gold{{font-family:Anton;background:linear-gradient(180deg,#fff8d6 0%,#ffe27a 36%,#f5b731 62%,#c97a12 100%);-webkit-background-clip:text;background-clip:text;color:transparent}}
.white{{font-family:Anton;background:linear-gradient(180deg,#ffffff 0%,#fff8ec 58%,#ffdcae 100%);-webkit-background-clip:text;background-clip:text;color:transparent}}
.red{{font-family:Anton;background:linear-gradient(180deg,#ff9a86 0%,#ff4a3d 34%,#e3152b 66%,#9d0820 100%);-webkit-background-clip:text;background-clip:text;color:transparent}}
.stk{{position:absolute;white-space:nowrap;font-family:Luckiest;color:#fff;background:#e3152b;border:10px solid {INK};border-radius:20px;
  box-shadow:inset 0 0 0 7px rgba(255,255,255,.92),0 14px 0 rgba(0,0,0,.45);text-shadow:0 6px 0 rgba(20,9,10,.55);line-height:1}}
"""
BEVEL = ('<svg style="position:absolute;width:0;height:0"><filter id="bev" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">'
         '<feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="b"/>'
         '<feSpecularLighting in="b" surfaceScale="7" specularConstant="1.35" specularExponent="42" lighting-color="#ffffff" result="s"><feDistantLight azimuth="240" elevation="42"/></feSpecularLighting>'
         '<feComposite in="s" in2="SourceAlpha" operator="in" result="hi"/>'
         '<feOffset in="SourceAlpha" dx="-3" dy="-5" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feGaussianBlur in="e" stdDeviation="1.1" result="e2"/>'
         '<feFlood flood-color="#7a2c00" flood-opacity=".5"/><feComposite in2="e2" operator="in"/><feComposite in2="SourceAlpha" operator="in" result="lo"/>'
         '<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="lo"/><feMergeNode in="hi"/></feMerge></filter></svg><style>.bev{filter:url(#bev)}</style>')
def title(lines, top, rot=-2.0, lead=.93, cx=0):
    """stacked big lines: [(text, px, class)], each line an outline layer + a gradient layer at the same spot"""
    o, g, y = '', '', top
    for text, px, c in lines:
        st = f'top:{y}px;left:{cx}px;right:{-cx}px;font-size:{px}px;transform:rotate({rot}deg)'; o += f'<div class="t ol" style="{st}">{text}</div>'; g += f'<div class="t {c}" style="{st}">{text}</div>'; y += int(px * lead)
    return BEVEL + o + f'<div class="l bev">{g}</div>'
def stk(text, x, y, px, bg='#e3152b', rot=-4, col='#fff', dark=False):
    """a comic sticker centred on (x, y)"""
    ex = f'color:{col};text-shadow:none;box-shadow:inset 0 0 0 7px rgba(18,10,12,.9),0 14px 0 rgba(0,0,0,.45);' if dark else f'color:{col};'
    return f'<div class="stk" style="left:{x}px;top:{y}px;font-size:{px}px;background:{bg};padding:{px * .19:.0f}px {px * .38:.0f}px {px * .06:.0f}px;{ex}transform:translate(-50%,-50%) rotate({rot}deg)">{text}</div>'
def grade(cx=540, cy=960, r=(980, 1260), cold=False, k=.7):
    """cinematic teal shadows / warm highlights around (cx, cy), grain"""
    mid = 'rgba(120,200,255,.16)' if cold else 'rgba(255,150,60,.12)'
    return (f'<div class="l" style="background:linear-gradient(180deg,rgba(0,60,95,.55),{mid} 48%,rgba(0,50,85,.5));mix-blend-mode:soft-light"></div>'
            f'<div class="l" style="background:radial-gradient(ellipse {r[0]}px {r[1]}px at {cx}px {cy}px,rgba(0,0,0,0) 60%,rgba(3,8,22,{k}) 100%)"></div>' + GRAIN)
def rays(x, y, a=.5, col='255,206,120', hot='255,226,160', R=1050):
    """light rays fanning out from (x, y) behind the heroes"""
    return (f'<div class="l" style="opacity:{a};mix-blend-mode:screen;background:repeating-conic-gradient(from 4deg at {x}px {y}px,rgba({col},.55) 0deg 5deg,rgba({col},0) 9deg 17deg,rgba({hot},.35) 21deg 23deg,rgba({col},0) 27deg 31deg);'
            f'-webkit-mask-image:radial-gradient(circle {R}px at {x}px {y}px,#000 0,rgba(0,0,0,.5) 45%,transparent 100%)"></div>'
            f'<div class="l" style="mix-blend-mode:screen;opacity:{min(1, a * 1.5)};background:radial-gradient(circle 560px at {x}px {y}px,rgba({hot},.85) 0,rgba({col},.38) 45%,rgba({col},0) 100%)"></div>')
def beams(pts, col='255,244,214', a=.5):
    """spotlight cones: [(x0, y0, x1, y1, width at the end)]"""
    o = ''
    for i, (x0, y0, x1, y1, w) in enumerate(pts):
        o += (f'<defs><linearGradient id="fl{i}" gradientUnits="userSpaceOnUse" x1="{x0}" y1="{y0}" x2="{x1}" y2="{y1}"><stop offset="0" stop-color="rgb({col})" stop-opacity=".95"/><stop offset=".4" stop-color="rgb({col})" stop-opacity=".34"/><stop offset="1" stop-color="rgb({col})" stop-opacity="0"/></linearGradient></defs>'
              f'<polygon points="{x0 - 26},{y0} {x0 + 26},{y0} {x1 + w / 2:.0f},{y1} {x1 - w / 2:.0f},{y1}" fill="url(#fl{i})"/>')
    return f'<svg class="l" style="mix-blend-mode:screen;opacity:{a}" width="1080" height="1920">{o}</svg>'
def bintang(x, y, d, rot=0, a=1):
    """a four-point sparkle"""
    return f'<svg class="abs" style="left:{x - d / 2:.0f}px;top:{y - d / 2:.0f}px;transform:rotate({rot}deg);opacity:{a};filter:drop-shadow(0 0 10px rgba(255,214,90,.9))" width="{d}" height="{d}" viewBox="-50 -50 100 100"><path d="M0-50C5-12 12-5 50 0C12 5 5 12 0 50C-5 12-12 5-50 0C-12-5-5-12 0-50Z" fill="#fff" stroke="#120a0c" stroke-width="3"/></svg>'
def konfeti(seed, n=46, y0=240, y1=1900, jauh=(), warna=('#ffc93a', '#ffe27a', '#ff4f8b', '#ffffff', '#27c5d6')):
    """sharp paper confetti; jauh = [(x, y, r)] keep-out circles (faces, words)"""
    r = random.Random(seed); o = []
    for _ in range(n):
        w, h = r.uniform(12, 28), r.uniform(16, 40); c = r.choice(warna); x, y = r.uniform(-10, 1070), r.uniform(y0, y1); q = (r.uniform(0, 180), r.uniform(-24, 24))
        if any((x - a) ** 2 + (y - b) ** 2 < d * d for a, b, d in jauh): continue
        o.append(f'<div class="abs" style="left:{x:.0f}px;top:{y:.0f}px;width:{w:.0f}px;height:{h:.0f}px;background:linear-gradient(135deg,{c},{c} 55%,rgba(0,0,0,.25));border:2px solid rgba(18,10,12,.75);transform:rotate({q[0]:.0f}deg) skewX({q[1]:.0f}deg)"></div>')
    return ''.join(o)
def uang(seed, L, s=1.0):
    """gold coins with a star at [(x, y, d, tilt)]"""
    o = ''
    for i, (x, y, d, t) in enumerate(L):
        sx = abs(math.cos(math.radians(t))); d *= s
        o += (f'<svg class="abs" style="left:{x - d / 2:.0f}px;top:{y - d / 2:.0f}px;transform:rotate({(i * 47 + seed) % 60 - 30}deg) scaleX({max(.24, sx):.2f});filter:drop-shadow(0 10px 8px rgba(0,0,0,.45))" width="{d:.0f}" height="{d:.0f}" viewBox="-52 -52 104 104">'
              '<defs><linearGradient id="kn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#ffd23a"/><stop offset=".7" stop-color="#f0a018"/><stop offset="1" stop-color="#b86408"/></linearGradient></defs>'
              '<circle r="48" fill="url(#kn)" stroke="#120a0c" stroke-width="5"/><circle r="37" fill="none" stroke="#a85a08" stroke-width="4"/><circle r="37" fill="none" stroke="#fff0a0" stroke-width="2" transform="translate(-1.6 -1.6)"/>'
              '<path d="M0-25L7-8L25-7L11 4L16 22L0 12L-16 22L-11 4L-25-7L-7-8Z" fill="#fff0a0" stroke="#a85a08" stroke-width="3" stroke-linejoin="round"/></svg>')
    return o
SIM = {
 'koin': ('<g id="{i}"><ellipse cx="0" cy="7" rx="50" ry="50" fill="#7a3c04" stroke="#120a0c" stroke-width="5"/><circle r="49" fill="url(#g{i})" stroke="#120a0c" stroke-width="5"/><circle r="38" fill="none" stroke="#a85a08" stroke-width="4"/><path d="M0-26L7-9L26-7L11 5L16 23L0 12L-16 23L-11 5L-26-7L-7-9Z" fill="#fff0a0" stroke="#a85a08" stroke-width="3" stroke-linejoin="round"/><path d="M-34-26A43 43 0 0 1 -6-43" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/></g>',
          ('#fff6c4', '#ffd23a', '#f0a018', '#a85a08'), 60, (.42, .98), 1.0, (.62, .86), .36),
 'biji': ('<g id="{i}"><path d="M-50 2C-50-26-24-38 2-37C30-36 50-20 50 2C49 26 26 38-2 37C-28 36-50 26-50 2Z" fill="url(#g{i})" stroke="#120a0c" stroke-width="5.5"/><path d="M-45 8C-26-14-10-10 3 1C16 13 32 12 46-6" fill="none" stroke="#1c0a03" stroke-width="10" stroke-linecap="round"/><path d="M-42 2C-26-18-9-15 5-4C18 7 31 6 43-10" fill="none" stroke="#d69a62" stroke-width="3.5" stroke-linecap="round"/><path d="M-30-22C-18-29-4-31 10-30" fill="none" stroke="#ffe6c8" stroke-width="6" stroke-linecap="round" opacity=".9"/><path d="M-14 28C2 31 18 28 30 21" fill="none" stroke="#b87a46" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>',
          ('#dc9a60', '#aa6232', '#763a14', '#381806'), 180, (.8, 1.0), 1.12, (.66, .88), .4),
 'hati': ('<g id="{i}"><path d="M0 46C-60 6-58-44-27-44C-12-44-3-34 0-22C3-34 12-44 27-44C58-44 60 6 0 46Z" fill="#6a0418" stroke="#120a0c" stroke-width="5.5" transform="translate(0 5)"/><path d="M0 46C-60 6-58-44-27-44C-12-44-3-34 0-22C3-34 12-44 27-44C58-44 60 6 0 46Z" fill="url(#g{i})" stroke="#120a0c" stroke-width="5.5" stroke-linejoin="round"/><path d="M0-22L-9-6L8 5L-7 17L5 28L0 45" fill="none" stroke="#120a0c" stroke-width="6.5" stroke-linejoin="round"/><path d="M3-20L-5-6L12 5L-3 17L9 28" fill="none" stroke="#ff9db0" stroke-width="2.4" stroke-linejoin="round" opacity=".8"/><path d="M-42-16C-43-28-37-35-29-36" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".95"/></g>',
          ('#ff9db0', '#ff335c', '#dc1240', '#8a0626'), 24, (.96, 1.0), 1.7, (.88, 1.04), .7),
}
def tumpukan(seed, y0=1500, y1=1960, cx=540, cekung=70, sim='koin', depan=()):
    """a heap of coins / coffee beans / cracked hearts that fills the picture from y0 (in the middle; higher at the sides when cekung > 0) down to y1, back rows small, front rows big"""
    r = random.Random(seed); g, w, putar, (q0, q1), besar, (x0, x1), turun = SIM[sim]; i = 's' + sim
    o = [f'<svg class="l" width="1080" height="1920"><defs><linearGradient id="g{i}" x1="0" y1="0" x2="1" y2="1">' + ''.join(f'<stop offset="{a}" stop-color="{c}"/>' for a, c in zip((0, .35, .7, 1), w)) + '</linearGradient>' + g.replace('{i}', i) + '</defs>']
    y = y0; row = 0
    while y < y1:
        q = (y - y0) / (y1 - y0); d = (62 + 62 * q) * besar; x = -40 + r.uniform(0, d * .5)
        while x < 1120:
            yy = y - cekung * (abs(x - cx) / 540) ** 2 + r.uniform(-13, 13); o.append(f'<use href="#{i}" transform="translate({x:.0f} {yy:.0f}) rotate({r.uniform(-putar, putar):.0f}) scale({d / 100 * r.uniform(.92, 1.08):.2f} {d / 100 * r.uniform(q0, q1):.2f})"/>'); x += d * r.uniform(x0, x1)
        y += d * turun; row += 1
    o += [f'<use href="#{i}" transform="translate({x} {y}) rotate({a}) scale({d / 100:.2f})"/>' for x, y, d, a in depan]
    return ''.join(o) + '</svg>'
_uk = {}
def uk(n):
    if n not in _uk: _uk[n] = Image.open(H / f'{n}.png').size
    return _uk[n]
def tokoh(n, s, ax, ay, X, Y, rot=0, rim='255,206,120', rimd=(5, -5), sisi=None, bawah=None, gelap=0.0, dz=26, mirror=False, kabut=None):
    """hero n at scale s: its picture point (ax, ay) lands on (X, Y). sisi = ('kiri'|'kanan', rgba) shade on one side, bawah = y (poster) where it sinks into the dark, gelap = overall dim"""
    w, h = uk(n); l, t = X - ax * s, Y - ay * s; url = f'file://{H / (n + ".png")}'; mk = f'-webkit-mask-image:url({url});-webkit-mask-size:100% 100%;position:absolute;inset:0;'; lay = ''
    if sisi: d = '90deg' if sisi[0] == 'kiri' else '270deg'; lay += f'<div style="{mk}background:linear-gradient({d},{sisi[1]} {sisi[2] if len(sisi) > 2 else 22}%,rgba(0,0,0,0) {(sisi[2] if len(sisi) > 2 else 22) + 30}%);mix-blend-mode:multiply"></div>'
    if gelap: lay += f'<div style="{mk}background:rgba(8,10,34,{gelap});mix-blend-mode:multiply"></div>'
    if kabut: lay += f'<div style="{mk}background:{kabut}"></div>'
    if bawah: y0, y1 = 100 * (bawah - t) / (h * s), 100 * (bawah + 420 - t) / (h * s); lay += f'<div style="{mk}background:linear-gradient(180deg,rgba(4,8,20,0) {y0:.0f}%,rgba(4,8,20,.92) {y1:.0f}%)"></div>'
    f = f'filter:drop-shadow(0 0 2px rgba({rim},.95)) drop-shadow({rimd[0]}px {rimd[1]}px 6px rgba({rim},.8)) drop-shadow(0 {dz}px {dz}px rgba(2,6,18,.62));'
    return (f'<div class="abs" style="left:{l:.1f}px;top:{t:.1f}px;width:{w * s:.1f}px;height:{h * s:.1f}px;transform-origin:{ax * s:.1f}px {ay * s:.1f}px;transform:rotate({rot}deg){" scaleX(-1)" if mirror else ""};{f}">'
            f'<div style="position:absolute;inset:0;isolation:isolate"><img src="{url}" style="position:absolute;inset:0;width:100%;height:100%">{lay}</div></div>')
def mahkota(x, y, w, rot=0):
    """a gold crown with gems, its base centred on (x, y)"""
    return (f'<svg class="abs" style="left:{x - w / 2:.0f}px;top:{y - w * .72:.0f}px;transform-origin:50% 100%;transform:rotate({rot}deg);filter:drop-shadow(0 12px 10px rgba(0,0,0,.45)) drop-shadow(0 0 14px rgba(255,214,90,.75))" width="{w}" height="{w * .76:.0f}" viewBox="0 0 200 152">'
            '<defs><linearGradient id="mk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c4"/><stop offset=".4" stop-color="#ffd23a"/><stop offset=".75" stop-color="#f0a018"/><stop offset="1" stop-color="#b86408"/></linearGradient><linearGradient id="mk2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b86408"/><stop offset=".25" stop-color="#ffe98a"/><stop offset=".5" stop-color="#ffc22a"/><stop offset=".78" stop-color="#fff3b0"/><stop offset="1" stop-color="#b86408"/></linearGradient></defs>'
            '<path d="M22 122L8 42L56 82L100 14L144 82L192 42L178 122Z" fill="url(#mk)" stroke="#120a0c" stroke-width="8" stroke-linejoin="round"/><path d="M36 112L28 66L58 92L100 34L142 92L172 66L164 112Z" fill="none" stroke="#fff3b0" stroke-width="3" opacity=".8" stroke-linejoin="round"/>'
            '<path d="M20 116Q100 136 180 116L180 138Q100 158 20 138Z" fill="url(#mk2)" stroke="#120a0c" stroke-width="7" stroke-linejoin="round"/>'
            + ''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{c}" stroke="#120a0c" stroke-width="5"/><circle cx="{cx - r * .3:.1f}" cy="{cy - r * .35:.1f}" r="{r * .3:.1f}" fill="#fff"/>' for cx, cy, r, c in ((8, 40, 9, '#ff4f8b'), (100, 13, 11, '#ff2d55'), (192, 40, 9, '#ff4f8b'), (100, 96, 12, '#27c5d6'), (60, 104, 7, '#ff2d55'), (140, 104, 7, '#ff2d55'))) + '</svg>')
def petir(pts, w=12, a=1, cabang=()):
    """a lightning bolt through the points; cabang = thinner side branches [(points)]"""
    if cabang: return petir(pts, w, a) + ''.join(petir(q, w * .5, a * .9) for q in cabang)
    p = ' '.join(f'{x},{y}' for x, y in pts)
    return f'<svg class="l" style="opacity:{a};mix-blend-mode:screen" width="1080" height="1920"><g fill="none" stroke-linejoin="miter" stroke-linecap="round"><polyline points="{p}" stroke="rgba(150,120,255,.35)" stroke-width="{w * 5}"/><polyline points="{p}" stroke="rgba(190,170,255,.7)" stroke-width="{w * 2.2:.0f}"/><polyline points="{p}" stroke="#fff" stroke-width="{w}"/></g></svg>'
def keringat(x, y, h, rot=0):
    """a sweat drop"""
    return f'<svg class="abs" style="left:{x - h * .35:.0f}px;top:{y - h / 2:.0f}px;transform:rotate({rot}deg);filter:drop-shadow(0 6px 6px rgba(0,0,0,.35))" width="{h * .7:.0f}" height="{h}" viewBox="0 0 70 100"><path d="M35 5C48 34 64 48 64 67A29 29 0 0 1 6 67C6 48 22 34 35 5Z" fill="#4fc3ff" stroke="#120a0c" stroke-width="6"/><path d="M20 60A17 17 0 0 0 30 82" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>'

def kopi(L, seed=5):
    """flying coffee drops [(x, y, size, angle of flight, stretch)]: dark coffee, ink outline, hard white highlight"""
    o = ['<svg class="l" width="1080" height="1920" style="filter:drop-shadow(0 12px 10px rgba(20,4,0,.45))"><defs><linearGradient id="kp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4622a"/><stop offset=".45" stop-color="#7a3512"/><stop offset="1" stop-color="#3d1606"/></linearGradient></defs>']
    for x, y, d, a, k in L:
        o.append(f'<g transform="translate({x} {y}) rotate({a}) scale({d / 100:.3f})"><path d="M{-50 * k:.0f} 0C{-20 * k:.0f} -10 -6 -38 22 -38A38 38 0 0 1 22 38C-6 38 {-20 * k:.0f} 10 {-50 * k:.0f} 0Z" fill="url(#kp)" stroke="#120a0c" stroke-width="{min(11, 620 / d):.1f}" stroke-linejoin="round"/>'
                 f'<path d="M8 -23C18 -28 34 -24 41 -11" fill="none" stroke="#ffe9cf" stroke-width="8" stroke-linecap="round"/><circle cx="46" cy="4" r="4.5" fill="#ffe9cf"/><path d="M{-26 * k:.0f} -1L-2 -10" fill="none" stroke="#e79a55" stroke-width="5" stroke-linecap="round" opacity=".8"/></g>')
    return ''.join(o) + '</svg>'
def tumpah(cx, cy, w, h, seed=3, n=17):
    """a glossy splat of coffee behind words, centred on (cx, cy)"""
    r = random.Random(seed); P = []
    for i in range(n * 2):
        a = math.pi * i / n; q = 1 + (r.uniform(.10, .36) if i % 2 else -r.uniform(.02, .12)); P.append((cx + math.cos(a) * w / 2 * q, cy + math.sin(a) * h / 2 * q))
    m = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); s0 = m(P[-1], P[0]); d = f'M{s0[0]:.0f} {s0[1]:.0f}' + ''.join(f'Q{P[i][0]:.0f} {P[i][1]:.0f} {m(P[i], P[(i + 1) % len(P)])[0]:.0f} {m(P[i], P[(i + 1) % len(P)])[1]:.0f}' for i in range(len(P))) + 'Z'
    return (f'<svg class="l" width="1080" height="1920" style="filter:drop-shadow(0 16px 14px rgba(20,4,0,.55))"><defs><linearGradient id="tp" gradientUnits="userSpaceOnUse" x1="0" y1="{cy - h / 2:.0f}" x2="0" y2="{cy + h / 2:.0f}"><stop offset="0" stop-color="#8a3f16"/><stop offset=".4" stop-color="#5a2409"/><stop offset="1" stop-color="#2c0f04"/></linearGradient></defs>'
            f'<path d="{d}" fill="url(#tp)" stroke="#120a0c" stroke-width="12" stroke-linejoin="round"/><path d="{d}" transform="translate({cx * .05:.1f} {cy * .05:.1f}) scale(.95)" fill="none" stroke="#d98a48" stroke-width="7" stroke-dasharray="190 90 60 240" stroke-linecap="round" opacity=".85"/></svg>')
exec((W / 'poster.py').read_text())
def riak(x, y, r0, n, arah, col='255,92,200', a0=-38, a1=38, w=20):
    """rings of a call, to the left (arah -1) or right (1)"""
    o = ''
    for i in range(n):
        r = r0 + i * 58; p = [(x + arah * r * math.cos(math.radians(q)), y + r * math.sin(math.radians(q))) for q in (a0, a1)]; d = f'M{p[0][0]:.0f} {p[0][1]:.0f}A{r} {r} 0 0 {1 if arah > 0 else 0} {p[1][0]:.0f} {p[1][1]:.0f}'
        o += f'<path d="{d}" fill="none" stroke="#120a0c" stroke-width="{w + 14}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="rgb({col})" stroke-width="{w}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#ffe3f6" stroke-width="{w * .3:.0f}" stroke-linecap="round"/>'
    return f'<svg class="l" width="1080" height="1920">{o}</svg>'
def debuP(L):
    """comic dust: [(x, y, r)]"""
    o = ''
    for pas in (0, 1, 2):
        for x, y, r in L:
            for dx, dy, q in ((0, 0, 1), (-.75, .2, .72), (.78, .18, .7), (-.3, -.55, .62), (.42, -.5, .58)): o += f'<circle cx="{x + dx * r - (0 if pas < 2 else r * .12):.0f}" cy="{y + dy * r - (0 if pas < 2 else r * .16):.0f}" r="{r * q + (9 if pas == 0 else 0 if pas == 1 else -r * .16):.0f}" fill="{("#120a0c", "#f1c9a0", "#fff3df")[pas]}"/>'
    return f'<svg class="l" width="1080" height="1920">{o}</svg>'
def shoot(key, css, body):
    html = f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body><div class="p">{body}</div></body></html>'
    p = OUT / f'thumb_{key}_{ver}.html'; p.write_text(html); png = OUT / f'thumb_{key}_{ver}.png'
    subprocess.run(['node', str(Path(__file__).resolve().parent / 'poster_foto.mjs'), str(p), str(png)], check=True, cwd=W, capture_output=True)
    # TikTok check: profile grid = middle 3:4 (y 240..1680); the feed covers the bottom ~22 % and the right-edge buttons
    im = Image.open(png).convert('RGB'); d = ImageDraw.Draw(im, 'RGBA'); d.rectangle([0, 0, 1080, 240], fill=(255, 0, 80, 90)); d.rectangle([0, 1500, 1080, 1920], fill=(255, 0, 80, 90)); d.rectangle([960, 900, 1080, 1600], fill=(255, 160, 0, 80)); d.rectangle([0, 240, 1079, 1680], outline=(0, 255, 120, 255), width=6)
    grid = Image.open(png).convert('RGB').crop((0, 240, 1080, 1680)); tile = grid.resize((180, 240), Image.LANCZOS)
    sheet = Image.new('RGB', (1080 + 40 + 1080, 1920), 'white'); sheet.paste(im, (0, 0)); sheet.paste(grid, (1120, 240)); sheet.paste(tile, (1120, 1690)); sheet.resize((1100, 960), Image.LANCZOS).save(OUT / f'thumb_{key}_{ver}_cek_tiktok.jpg', quality=90); return png
pngs = []
for k in which:
    css, body = {'a': poster_a, 'b': poster_b, 'c': poster_c}[k](); pngs.append(shoot(k, css, body)); print('ok', pngs[-1])
ims = [Image.open(p).convert('RGB').resize((720, 1280), Image.LANCZOS) for p in pngs]; pv = Image.new('RGB', (740 * len(ims) - 20, 1280), 'white')
for i, im in enumerate(ims): pv.paste(im, (i * 740, 0))
pv.save(OUT / f'preview_{ver}.jpg', quality=90)
