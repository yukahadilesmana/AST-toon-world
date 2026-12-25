// transparent hero plates for the three HD posters of wancoy_mc, drawn from the cast's own canvas code: crisp at any size.
// node scripts/thumbs_contoh/tokoh.mjs OUTDIR all scripts/thumbs_contoh/tokoh_wancoy_mc.ts wancoy_mc FONTPKG
import {drawToon} from '../../engine/src/engine/chars/sprite2d';
import {propTex, tempelTex} from '../../engine/src/engine/chars/charparts';
import {petiHD} from '../../engine/src/engine/kits/mc/draw2';
import {lemasTex} from '../../engine/src/engine/chars/topengmc';
import {micFestMC} from '../../engine/src/engine/chars/hdmc';
type G = CanvasRenderingContext2D;
const INK = '#17102a';
const cv = (w: number, h: number): [HTMLCanvasElement, G] => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext('2d')!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return [c, g]; };
const P = (p: any) => ({p: [0, 0, 0], lf: 60, turn: 0, look: 0, seed: 3, gaze: 'cam', pointUp: 1, talk: false, ...p});
const T = (who: string, act = 'idle', expr = 'happy', x: any = {}) => ({who, act, expr, ...x});
const org = (p: any, f = 44, view: any = 'front', dir: 1 | -1 = 1, ppm = 1400, w = 2.3, h = 2.3, ax = 1.15, ay = 2.24, belakang?: (g: G) => void, depan?: (g: G) => void) => () => { const [c, g] = cv(w * ppm, h * ppm); g.scale(ppm, ppm); g.translate(ax, ay); belakang?.(g); g.save(); drawToon(g, P(p) as any, f, view, dir); g.restore(); depan?.(g); return c; };
/** a picture of the cast's code (prop, limp mask) alone */
const lembar = (ambil: () => any, sk = 1) => () => { const s = ambil().tex.image as HTMLCanvasElement, [c, g] = cv(s.width * sk, s.height * sk); g.drawImage(s, 0, 0, c.width, c.height); return c; };
const KUM = {tempel: {kumis: 1}};
/** a suspect who really holds his number board: the two-handed carry pose; while the plate is drawn the road case's picture is swapped for the board, so the fists lie on its edges */
const tersangka = (who: string, expr: string, n: string, x: any = {}) => () => { const im = propTex('mcBoks' as any).tex.image as HTMLCanvasElement, g = im.getContext('2d')!, [s0, sg] = cv(im.width, im.height); sg.drawImage(im, 0, 0);
  const W = 0.53, H = 0.35, y0 = -0.37, rr = (d: number, r: number) => { g.beginPath(); g.roundRect(-W / 2 + d, y0 + d, W - d * 2, H - d * 2, r); };
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, im.width, im.height); g.scale(im.width / 0.8, im.height / 0.56); g.translate(0.4, 0.5); g.lineJoin = 'round'; rr(0, 0.026); g.lineWidth = 0.03; g.strokeStyle = INK; g.stroke(); const q = g.createLinearGradient(0, y0, 0, y0 + H); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#dfe3f2'); g.fillStyle = q; g.fill(); rr(0.02, 0.016); g.lineWidth = 0.008; g.strokeStyle = '#b9bfd6'; g.stroke();
  g.scale(0.001, 0.001); g.font = '290px "Archivo Black"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e3152b'; g.fillText(n, 0, (y0 + H / 2) * 1000 + 14); g.restore();
  const c = org(T(who, 'gotong', expr, {...KUM, prop: 'mcBoks', pointUp: 0.45, ...x}))(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, im.width, im.height); g.drawImage(s0, 0, 0); g.restore(); return c; };
/** a painted road case of the backstage, straight from the set's picture, with an ink edge and ball corners */
const peti = (t: string, c: string, w = 0.86, h = 0.6) => () => { const im = petiHD(t, w, h, c) as unknown as HTMLCanvasElement, k = 1500, [o, g] = cv((w + 0.08) * k, (h + 0.08) * k); g.scale(k, k); g.translate(0.04, 0.04); const P = () => { g.beginPath(); g.roundRect(0, 0, w, h, 0.03); }; P(); g.lineWidth = 0.036; g.strokeStyle = INK; g.stroke(); g.save(); P(); g.clip(); g.drawImage(im, 0, 0, w, h); g.restore(); return o; };
const mik = () => { const [c, g] = cv(700, 1500); g.scale(3600, 3600); g.translate(0.097, 0.235); micFestMC(g, INK); return c; };
export const LIST: Record<string, () => HTMLCanvasElement> = {
  // ---- a: the president in disguise
  j_tempel: org(T('mcJk', 'tempel', 'smirk', {prop: 'mcKumis', pointUp: 0.35, look: 0.5})), j_sst: org(T('mcJk', 'sst', 'wink', KUM)), j_bangga: org(T('mcJk', 'proud', 'smirk', {...KUM, look: 0.7})), j_boks: org(T('mcJk', 'gotong', 'smirk', {...KUM, prop: 'mcBoksK', pointUp: 0.6, look: 0.8})), j_lepas: org(T('mcJk', 'tempel', 'happy', {prop: 'mcKumis', pointUp: 0})),
  w_syok: org(T('mcWm', 'shock', 'fake', {mic: 'L', look: 0.8})), w_teriak: org(T('mcWm', 'pipi', 'teriak')), w_pipi: org(T('mcWm', 'pipi', 'cry')), w_mik: org(T('mcWm', 'facepalm', 'worried', {mic: 'L'})), w_shrug: org(T('mcWm', 'shrug', 'cry')),
  k_boks: org(T('mcK1', 'gotong', 'surprised', {prop: 'mcBoks', pointUp: 0.4, look: -0.8})), p_sst: org(T('mcP', 'sst', 'smug')), p_silang: org(T('mcP', 'cross', 'angry')),
  // ---- b: the mask comes off
  t40: org(T('mcAJ', 'kupas', 'smirk', {pointUp: 0.4, topeng: {who: 'mcJ', k: 0.4, expr: 'happy'}})), t55: org(T('mcAJ', 'kupas', 'smirk', {pointUp: 0.55, topeng: {who: 'mcJ', k: 0.55, expr: 'happy'}})), t66: org(T('mcAJ', 'kupas', 'happy', {pointUp: 0.66, topeng: {who: 'mcJ', k: 0.66, expr: 'happy'}})), t78: org(T('mcAJ', 'kupas', 'happy', {pointUp: 0.78, topeng: {who: 'mcJ', k: 0.78, expr: 'happy'}})),
  k3_syok: org(T('mcK3', 'shock', 'surprised')), g_lol: org(T('mcG', 'shock', 'surprised')),
  ...Object.fromEntries((['mcJ', 'mcA', 'mcS', 'mcW', 'mcB', 'mcG', 'mcK2', 'mcK3', 'mcF1', 'mcF4', 'mcF6'] as any[]).map((w, i) => ['m_' + w, lembar(() => lemasTex(w, ((i * 2) % 5 - 2) / 2))])),
  // ---- c: which one, bang?!
  s1: tersangka('mcK1', 'angry', '1'), s2: tersangka('mcJk', 'smirk', '2'), s3: tersangka('mcK2', 'neutral', '3'), s4: tersangka('mcK3', 'smug', '4'),
  a1: org(T('mcF1', 'point', 'angry', {pointUp: 0.5}), 44, 'side', 1), a2: org(T('mcF5', 'point', 'angry', {pointUp: 0.5}), 44, 'side', -1), a3: org(T('mcP', 'point', 'angry', {pointUp: 0.5}), 44, 'side', 1), a4: org(T('mcK3', 'point', 'angry', {pointUp: 0.5}), 44, 'side', -1),
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((i) => ['f' + i, org(T('mcF' + i, i % 2 ? 'cheer' : 'idle', 'happy', {seed: i}), 44 + i * 3, 'back')])),
  // ---- things
  boks: lembar(() => propTex('mcBoks' as any)), boksK: lembar(() => propTex('mcBoksK' as any)), kumis: lembar(() => propTex('mcKumis' as any), 2), ht: lembar(() => propTex('mcHT' as any)), mik,
  kumisC: lembar(() => tempelTex('kumis')), p_topeng: peti('TOPENG', '#e23a58'), p_kumis: peti('KUMIS', '#2a78d8'), p_lampu: peti('LAMPU', '#16a37c'), p_mic: peti('MIC', '#9a4ae0', 0.74, 0.54),
};
(window as any).LIST = LIST;
