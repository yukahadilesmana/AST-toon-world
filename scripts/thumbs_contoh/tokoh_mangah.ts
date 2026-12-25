// transparent hero plates for the three HD posters of podcast_mangah, drawn from the cast's own canvas code: crisp at any size.
// node scripts/thumbs_contoh/tokoh.mjs OUTDIR all scripts/thumbs_contoh/tokoh_mangah.ts podcast_mangah FONTPKG
import {drawToon} from '../../engine/src/engine/chars/sprite2d';
import {auraHD, uapHD, simbolHD, mataHD, uratHD} from '../../engine/src/engine/kits/mangah/gambar2';
import * as S from '../../engine/src/engine/kits/balapan/sirkuit_cat';
type G = CanvasRenderingContext2D;
const cv = (w: number, h: number): [HTMLCanvasElement, G] => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext('2d')!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return [c, g]; };
const P = (p: any) => ({p: [0, 0, 0], lf: 60, turn: 0, look: 0, seed: 3, gaze: 'cam', pointUp: 1, talk: false, ...p});
const T = (who: string, act = 'idle', expr = 'happy', x: any = {}) => ({who, act, expr, ...x});
const org = (p: any, f = 44, view: any = 'front', dir: 1 | -1 = 1, ppm = 1400, w = 2.3, h = 2.3, ax = 1.15, ay = 2.24) => () => { const [c, g] = cv(w * ppm, h * ppm); g.scale(ppm, ppm); g.translate(ax, ay); drawToon(g, P(p) as any, f, view, dir); return c; };
const JL = {tempel: {jelaga: 1}};
/** a giant face: run these alone (tokoh.mjs OUT m_besar,…), the textures are then drawn 2x finer */
const muka = (p: any, w = 1.1, h = 1.25, hc = 0.66) => () => { (globalThis as any).TEXK = 2; return org(p, 44, 'front', 1, 2600, w, h, w / 2, hc + 0.915)(); };
export const LIST: Record<string, () => HTMLCanvasElement> = {
  // ---- a: the boss of Birmingham and her four boys
  mb_teh: org(T('gmMb', 'teh', 'jutek', {prop: 'gmTeh'})), mb_silang: org(T('gmMb', 'cross', 'jutek')), mb_mangah: org(T('gmMb', 'cross', 'mangah')),
  a_silang: org(T('gmA', 'cross', 'smug', {look: 0.4})), w_silang: org(T('gmW', 'cross', 'smug', {look: 0.4})), r_silang: org(T('gmR', 'cross', 'smug', {look: -0.4})), g_silang: org(T('gmG', 'cross', 'smug', {look: -0.4})),
  // ---- b: he only wants to go to the bathroom
  s_jinjit: org(T('gmGs', 'jinjit', 'worried', {prop: 'gmGayung', pace: 1.3}), 50, 'side'), s_jinjit2: org(T('gmGs', 'jinjit', 'shock', {prop: 'gmGayung', pace: 1.3}), 62, 'side'), s_ngendap: org(T('gmGs', 'ngendap', 'worried', {prop: 'gmGayung', look: 0.6})), s_syok: org(T('gmGs', 'ngendap', 'shock', {prop: 'gmGayung'})),
  m_mangah: org(T('gmM', 'cross', 'mangah')), m_jutek: org(T('gmM', 'cross', 'jutek')), m_pangku: org(T('gmM', 'pangku', 'mangah', {sit: true})), m_mangahX: org(T('gmM', 'cross', 'mangahX')),
  m_besar: muka(T('gmM', 'cross', 'mangah')), m_besarJ: muka(T('gmM', 'cross', 'jutek')), m_besarL: muka(T('gmM', 'cross', 'mangah', {look: -0.75})),
  // ---- cards
  ...Object.fromEntries([0, 1, 2, 3].map((v) => ['asap' + v, () => S.asap(v, ['#a79fb4', '#6f6788', '#453d62', '#1f1936']) as HTMLCanvasElement])), api: () => auraHD(1), uap0: () => uapHD(0), uap1: () => uapHD(1), simbol: () => simbolHD(0), mata: () => mataHD(), urat: () => uratHD(),
  // ---- c: she pulls the pin
  t_gigit: org(T('gmMt', 'gigit', 'mangah', {prop: 'gmGranat', tempel: {pin: 1}, pointUp: 1})), t_gigit2: org(T('gmMt', 'gigit', 'mangahX', {prop: 'gmGranat', tempel: {pin: 1}, pointUp: 1})), t_gigitP: org(T('gmMt', 'gigit', 'mangah', {prop: 'gmGranatP', pointUp: 0.2})),
  a_gosong: org(T('gmA', 'shock', 'shock', JL)), w_gosong: org(T('gmW', 'pipi', 'shock', JL)), r_gosong: org(T('gmR', 'pipi', 'shock', {...JL, pointUp: 0.9})), g_gosong: org(T('gmG', 'pipi', 'shock', JL)),
  a_syok: org(T('gmA', 'shock', 'shock')), w_syok: org(T('gmW', 'pipi', 'shock')), r_syok: org(T('gmR', 'pipi', 'shock')), g_syok: org(T('gmG', 'pipi', 'shock')), g_melar: org(T('gmG', 'tarik', 'shock', {melar: 0.8})),
  a_lol: org(T('gmA', 'laugh', 'lol')), w_lol: org(T('gmW', 'ngakak', 'lol')), r_lol: org(T('gmR', 'tutup', 'lol')), g_lol: org(T('gmG', 'tepokp', 'lol')),
};
(window as any).LIST = LIST;
