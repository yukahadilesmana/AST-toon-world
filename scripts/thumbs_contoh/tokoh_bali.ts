// transparent hero plates for the three HD posters of podcast_bali, drawn from the cast's own canvas code: crisp at any size.
// node scripts/thumbs_contoh/tokoh.mjs OUTDIR keys tokoh_bali.ts podcast_bali FONTPKG
import {drawToon} from '/root/AI-Skills/ast-toon-world/engine/src/engine/chars/sprite2d';
import {udangHD, jukungHD, cipratHD, kambojaHD} from '/root/AI-Skills/ast-toon-world/engine/src/engine/kits/bali/gambar';
import {tanyaBL, silangBL, lampuBL} from '/root/AI-Skills/ast-toon-world/engine/src/engine/kits/bali/gambar2';
import * as S from '/root/AI-Skills/ast-toon-world/engine/src/engine/kits/balapan/sirkuit_cat';
type G = CanvasRenderingContext2D;
const cv = (w: number, h: number): [HTMLCanvasElement, G] => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext('2d')!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return [c, g]; };
const P = (p: any) => ({p: [0, 0, 0], lf: 60, turn: 0, look: 0, seed: 3, gaze: 'cam', pointUp: 1, talk: false, ...p});
const T = (who: string, act = 'idle', expr = 'happy', x: any = {}) => ({who, act, expr, ...x});
const org = (p: any, f = 44, view: any = 'front', dir: 1 | -1 = 1, ppm = 1400, w = 2.3, h = 2.3, ax = 1.15, ay = 2.24) => () => { const [c, g] = cv(w * ppm, h * ppm); g.scale(ppm, ppm); g.translate(ax, ay); drawToon(g, P(p) as any, f, view, dir); return c; };
/** a giant face: run these alone (tokoh.mjs OUT r_besar,…), the textures are then drawn 2x finer */
const muka = (p: any, w = 1.5, h = 1.5, hc = 0.72, f = 44) => () => { (globalThis as any).TEXK = 2; return org(p, f, 'front', 1, 2600, w, h, w / 2, hc + 0.915)(); };
const kartu = (F: () => any) => () => F() as HTMLCanvasElement;
export const LIST: Record<string, () => HTMLCanvasElement> = {
  // ---- a: he forgot the name, his friends die laughing
  r_besar: muka(T('baR', 'baKaget', 'shock')), r_besarT: muka(T('baR', 'baKaget', 'teriak')), r_besarJ: muka(T('baR', 'baJidat', 'shock')), r_besarJT: muka(T('baR', 'baJidat', 'teriak')), r_besarS: muka(T('baR', 'baJidat', 'worried')),
  w_tunjuk: org(T('baW', 'baTunjuk', 'lol')), g_tunjuk: org(T('baG', 'baTunjuk', 'lol', {pointUp: -1})), w_ngakak: org(T('baW', 'baNgakak', 'lol')), g_ngakak: org(T('baG', 'baNgakak', 'lol')), w_mulut: org(T('baW', 'baMulut', 'lol')), g_dagu: org(T('baG', 'baDagu', 'smug')),
  // ---- b: the great opening of Plaza Bli
  bli_silang: org(T('baBli', 'cross', 'smug')), bli_pamer: org(T('baBli', 'baPamer', 'grin')), bli_jempol: org(T('baBli', 'baJempol', 'smug')),
  w_sorak: org(T('baW', 'baSorak', 'lol')), r_sorak: org(T('baR', 'baSorak', 'lol')), g_sorak: org(T('baG', 'baSorak', 'lol')), r_makan: org(T('baR', 'baMakan', 'lol', {prop: 'baSate'})), g_bawa: org(T('baG', 'baBawa', 'happy', {prop: 'baKantong'})), w_klp: org(T('baW', 'baBawa', 'happy', {prop: 'baKlp'})),
  // ---- c: the seafood finds them
  r_kaget: org(T('baR', 'baKaget', 'shock')), w_teriak: org(T('baW', 'baTeriak', 'shock')), g_kaget: org(T('baG', 'baKaget', 'shock')), g_tunjukS: org(T('baG', 'baTunjuk', 'shock')), w_kaget: org(T('baW', 'baKaget', 'shock')),
  ...Object.fromEntries([0, 1, 2, 3].map((v) => ['asap' + v, () => S.asap(v, ['#fff6e6', '#ffd9c0', '#d79ad0', '#6a4aa8']) as HTMLCanvasElement])),
  udang: kartu(udangHD), jukung: kartu(jukungHD), cip0: kartu(() => cipratHD(0)), cip1: kartu(() => cipratHD(1)), cip2: kartu(() => cipratHD(2)), kamboja: kartu(kambojaHD), tanya0: kartu(() => tanyaBL(0)), tanya1: kartu(() => tanyaBL(1)), tanya2: kartu(() => tanyaBL(2)), silang: kartu(silangBL), lampu: kartu(lampuBL),
};
(window as any).LIST = LIST;
