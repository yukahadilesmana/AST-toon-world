// ENGINE chars/sprite2d (2026-12-23, made for the stadium crowd of "Pemain nyamar jadi penonton"): the same cut-out character as rig.tsx, but drawn
// into ONE 2D canvas (same textures, same poses, no WebGL). Use it for crowds (one plane per fan, instanced) and for quick previews of a cast.
import {SK, LOOKS, FACE, EXPR, HURUF, crLimbTex, crShinTex, crBandTex, crTapeTex, nikeTex, bodyTex, pinggangTex, headTex, hatTex, eyesTex, browsTex, mouthTex, accTex, hdLimbTex, hdSkinTex, hdSleeveTex, hdHandTex, hdShoeTex, propTex, tempelTex, wlSleeveTex, wlLegTex, silaTex, guitarTex, gitarTali, gitarTangan, type View, type PartTex, type InkFill} from './charparts';
import {computePose, DEPAN, DUA, PIALA, GTR, fretR, type PersonP} from './rig';
type G = CanvasRenderingContext2D;
const sm = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** draws person c (feet at the current origin, y UP in the rig = y down on the canvas) into g; units = metres (scale the context first). Only HD looks (jari) are supported */
export function drawToon(g: G, c: PersonP, f: number, view: View, dir: 1 | -1 = 1) {
  const L = LOOKS[c.who], CR = !!L.cr, PT = CR || !!L.por, mirT = dir < 0, S = L.scale ?? 1, hk = L.headK ?? 1, lc = L.limbs!, p = computePose(c, f, view, dir), side = view === 'side', back = view === 'back', sg = side ? 1 : -1;
  const img = (t: PartTex, x = 0, y = 0, sx = 1, sy = 1) => { g.save(); g.translate(x, -y); g.scale(sx, sy); g.drawImage(t.tex.image as HTMLCanvasElement, -t.ax, -t.ay, t.w, t.h); g.restore(); };
  const at = (x: number, y: number, r: number, fn: () => void) => { g.save(); g.translate(x, -y); g.rotate(-r); fn(); g.restore(); };
  const IF = (t: InkFill, sy = 1) => { img(t.ink, 0, 0, 1, sy); img(t.fill, 0, 0, 1, sy); };
  const bareA = lc.fa === FACE, slv = bareA && lc.ua !== FACE ? L.jsy ? wlSleeveTex(SK.UA, L.jsy) : hdSleeveTex(SK.UA, lc.ua, L.lengan, L.hdBody === 'nyp') : null, ua = PT ? crLimbTex('U', SK.UA) : bareA ? hdSkinTex('skU', SK.UA) : hdLimbTex('U', SK.UA, lc.ua, undefined, !!L.knit), fa = bareA || PT ? hdSkinTex('skF', SK.FA) : hdLimbTex('F', SK.FA, lc.fa, L.cuff, !!L.knit);
  const cel = !!L.jsy && lc.shin !== FACE, sila = !!c.floor && !!L.sila && view === 'front' && !c.noLegs, thigh = cel ? wlLegTex(false, SK.T, lc.thigh!) : lc.thigh === FACE ? hdSkinTex('skT', SK.T) : hdLimbTex('T', SK.T, lc.thigh!), shin = PT ? crShinTex(SK.S) : cel ? wlLegTex(true, SK.S, lc.shin!) : lc.shin === FACE ? hdSkinTex('skS', SK.S, lc.sock, L.sockY, L.second) : null, foot = hdShoeTex(side, L.sepatu && L.sepatu !== 'nike' ? L.sepatu : 'sneaker', L.shoe ?? '#2a1d1a', L.shoeB ?? '#ffffff');
  const drop = (l: number[]) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH, hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y, torso = -p.lean + p.tilt;
  const leg = (l: number[], s: number, x: number, far = false) => at(x, 0, s * l[0], () => { const kn = () => at(0, -SK.T * (1 - l[3]), s * l[1], () => { if (shin) IF(shin); else IF(hdLimbTex('F', SK.S, lc.shin!)); at(0, -SK.S, -s * (l[0] + l[1]) + s * l[2], () => IF(CR ? nikeTex(side, side ? far : s < 0, mirT) : foot)); }); kn(); IF(PT ? crLimbTex('T', SK.T, back ? 'polos' : (side ? !far : s < 0) !== (mirT && !side) ? 'crest' : CR ? 'tujuh' : 'polos', mirT) : thigh, 1 - l[3]); });
  const slF = PT ? crLimbTex('F', SK.FA) : null, arm = (a: number[], s: number, x: number, st: number, hand: any, prop?: any, far = false) => at(x, SK.SY * p.tsy + p.sh, s * a[0], () => { IF(ua, st); if (slv) IF(slv, st); if (CR && (side ? far : (s > 0) !== (back || mirT))) img(crBandTex(mirT), 0, -0.112 * st); at(0, -SK.UA * st, s * a[1], () => { IF(fa, st); if (slF) { IF(slF, st); if (CR && (side ? far : (s > 0) !== (back || mirT))) img(crTapeTex(), 0, -SK.FA * st + 0.024); } at(0, -SK.FA * st, s * a[2], () => { const comp = -(torso + s * (a[0] + a[1] + a[2])); if (prop) at(0, 0, comp + p.swing, () => img(propTex(prop))); if (hand !== 'none') { g.save(); if (!side && (s < 0) !== (hand === 'palm' || hand === 'petik_r1')) g.scale(-1, 1); IF(hdHandTex(hand)); g.restore(); } }); }); });
  const shx = side ? [-0.025, 0.02] : [-SK.SX, SK.SX], hipx = side ? [-0.012, 0.012] : [-SK.HX, SK.HX], ex = EXPR[p.expr], turn = side ? 1.15 : p.turn, act = c.act ?? '', dR = DEPAN.has(act) && !back, dL = (act === 'lepasbaju' || act === 'pasangwig' || act === 'piala') && !back, k01 = typeof c.pointUp === 'number' ? c.pointUp : 1;
  g.save(); g.scale(dir * S, S);
  at(0, hipY, -(c.roll ?? 0) * dir, () => {
    if (!c.noLegs && !sila) { leg(p.lL, sg, hipx[0], side); leg(p.lR, 1, hipx[1]); }
    at(p.x, 0, torso, () => {
      const aL = () => arm(p.aL, sg, shx[0], p.stL, p.hL, c.propL, side), aR = () => arm(p.aR, 1, shx[1], p.stR, p.hR, c.prop === 'tumbler' || PIALA(c.prop) || DUA.has(act) ? undefined : c.prop);
      if (side) aL(); if (back) { aL(); aR(); }
      img(bodyTex(c.who, view, dir < 0 && (!side || HURUF(L.hdBody)))); if (L.hdBody === 'nyd') img(pinggangTex(c.who, view, dir < 0 && !side));
      if (c.prop === 'popcorn' && act === 'popcorn' && !back) img(propTex('popcorn'), side ? 0.17 : 0, 0.2); if (c.prop === 'tas' && act === 'tasdepan') img(propTex('tas'), side ? 0.14 : 0, lerp(0.2, 0.42, k01));
      if (sila) { g.save(); g.rotate(torso); g.translate(-p.x, 0); img(silaTex(L.sila!, L.pants!), 0, 0.17 - hipY); g.restore(); }
      if (c.guitar && act === 'gitaris' && view === 'front') { img(gitarTali(), GTR.x, GTR.y); aR(); at(GTR.x, GTR.y, GTR.a, () => { img(gitarTangan('telapak'), fretR(f)); img(guitarTex(true), 0, 0, -1, 1); img(gitarTangan('jari'), fretR(f)); }); aL(); }   // BALAPAN v2
      else { if (!side && !back && !dL) aL(); if (!back && !dR) aR(); }
      at(0, SK.NECK * p.tsy + p.sh * 0.6 + p.hy, p.hd, () => { const cy = SK.HC * hk + (CR ? 0.036 : 0); img(headTex(c.who, view), 0, cy);
        if (!back) { g.save(); g.translate((side ? 0.12 : 0.16) * turn * hk, -(cy + p.lookY * hk)); g.scale(hk * (1 - 0.22 * Math.min(1, Math.abs(turn))), hk);
          img(eyesTex(ex.e, p.look * 2.2, !!LOOKS[c.who].cantik), p.look * 0.024, -0.004); img(browsTex(ex.b, CR, !!LOOKS[c.who].cantik), p.look * 0.014, (CR ? 0.057 : 0.066) + p.brow); img(mouthTex(ex.m, p.vis), p.look * 0.016 + (side ? 0.012 : 0), -0.112); img(accTex(c.who, side));
          const q = c.tempel; if (q) { if (q.janggut) img(tempelTex('janggut'), 0, -0.15, lerp(0.5, 0.78, q.janggut), q.janggut); if (q.lalat?.[0]) img(tempelTex('lalat1'), 0.128, -0.052, q.lalat[0], q.lalat[0]); if (q.lalat?.[1]) img(tempelTex('lalat2'), -0.082, -0.168, q.lalat[1], q.lalat[1]); if (q.kumis) at(0, -0.078 - (q.kumisY ?? 0), q.kumisR ?? 0, () => img(tempelTex('kumis'), 0, 0, q.kumis, q.kumis)); if (q.peluit) img(tempelTex('peluit'), 0, -0.112, q.peluit, q.peluit); if (q.kartu) at(0.01, 0.112, -0.14, () => img(tempelTex('kartu'), 0, 0, q.kartu, q.kartu)); }
          g.restore(); }
        const hat = hatTex(c.who, view); if (hat) img(hat, side ? 0.01 : 0, cy + p.hat); });
      if (c.prop === 'jersey' && act === 'lepasbaju') img(propTex('jersey'), 0, lerp(0.36, 1.23, sm(k01))); if (c.prop === 'wig' && act === 'pasangwig') img(propTex('wig'), 0, lerp(SK.NECK + SK.HC, 1.38, sm(k01)));
      if (dL) aL(); if (dR) aR(); }); });
  g.restore(); }
/** a cached sprite canvas: w x h metres, feet at (ax, ay) from the top-left corner */
export function toonSprite(c: PersonP, f: number, view: View, dir: 1 | -1, ppm: number, w = 1.5, h = 2.1, ax = 0.75, ay = 2.02): HTMLCanvasElement { const cv = document.createElement('canvas'); cv.width = Math.round(w * ppm); cv.height = Math.round(h * ppm); const g = cv.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.scale(ppm, ppm); g.translate(ax, ay); drawToon(g, c, f, view, dir); return cv; }
