// hero plates for the three TikTok covers of podcast_duit, drawn from the cast's own canvas code (transparent, 1400 px/m; giant face 2600 px/m)
import {drawToon} from '/root/AI-Skills/ast-toon-world/engine/src/engine/chars/sprite2d';
import * as D from '/root/AI-Skills/ast-toon-world/engine/src/engine/kits/duit/gambar';
import {uangDT} from '/root/AI-Skills/ast-toon-world/engine/src/engine/chars/hdduit';
type G = CanvasRenderingContext2D;
const cv = (w: number, h: number): [HTMLCanvasElement, G] => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext('2d')!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return [c, g]; };
const P = (p: any) => ({p: [0, 0, 0], lf: 60, turn: 0, look: 0, seed: 3, gaze: 'cam', pointUp: 1, talk: false, ...p});
const T = (who: string, act = 'idle', expr = 'happy', x: any = {}) => ({who, act, expr, ...x});
const org = (p: any, f = 44, view: any = 'front', dir: 1 | -1 = 1, ppm = 1400, w = 2.3, h = 2.3, ax = 1.15, ay = 2.24) => () => { const [c, g] = cv(w * ppm, h * ppm); g.scale(ppm, ppm); g.translate(ax, ay); drawToon(g, P(p) as any, f, view, dir); return c; };
const muka = (p: any, w = 1.9, h = 1.7, hc = 0.82, f = 44) => () => { (globalThis as any).TEXK = 2; return org(p, f, 'front', 1, 2300, w, h, w / 2, hc + 0.915)(); };
const kartu = (F: () => any) => () => F() as HTMLCanvasElement;
export const LIST: Record<string, () => HTMLCanvasElement> = {
  // a: his mouth says no
  w_besarT: muka(T('dtW', 'dtTolak', 'closed', {pointUp: 1})), w_besarJ: muka(T('dtW', 'dtTolak', 'jutek', {pointUp: 1})), w_besarM: muka(T('dtW', 'dtTolak', 'smug', {pointUp: 1})), w_besarC: muka(T('dtW', 'baMulut', 'worried')),
  r_sodor: org(T('dtR', 'dtSodor', 'lol', {pointUp: -1, propL: 'dtDuit'})), r_sodorG: org(T('dtR', 'dtSodor', 'grin', {pointUp: -1, propL: 'dtDuit'})), g_sodor: org(T('dtG', 'dtSodor', 'lol', {pointUp: -1, propL: 'dtDuit'})), g_sodorK: org(T('dtG', 'dtSodor', 'grin', {pointUp: 1, prop: 'dtDuit'})),
  // b: on the plank over the mouth
  w_dorong: org(T('dtW', 'baTeriak', 'teriak')), w_kaget: org(T('dtW', 'baKaget', 'shock')), w_angkat: org(T('dtW', 'dtMarsal', 'teriak', {pointUp: 0.5})),
  // c: the tug
  r_tarik: org(T('dtR', 'dtTarik', 'teriak', {pointUp: 1.9})), g_tarik: org(T('dtG', 'dtTarik', 'ngedenX', {pointUp: -1.9})), r_tarikN: org(T('dtR', 'dtTarik', 'ngeden', {pointUp: 1.6})), w_panik: org(T('dtW', 'baJidat', 'cry')), w_ngumpet: org(T('dtW', 'baMulut', 'smug')),
  duit: kartu(D.uangHD), kt1b: kartu(() => D.kantongHD('belakang', 1)), kt1d: kartu(() => D.kantongHD('depan', 1)), kt2b: kartu(() => D.kantongHD('belakang', 2)), kt2d: kartu(() => D.kantongHD('depan', 2)), kt3b: kartu(() => D.kantongHD('belakang', 3)), kt3d: kartu(() => D.kantongHD('depan', 3)), peti: kartu(D.petiHD), awas: kartu(D.awasHD),
};
(window as any).LIST = LIST;
