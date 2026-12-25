// transparent plates of the cast of chars/hdtaksi (dark-studio podcast + the taxi lie), for checks and posters.
// node scripts/thumbs_contoh/tokoh.mjs OUTDIR all scripts/thumbs_contoh/tokoh_taksi.ts <slug> FONTPKG
import {drawToon} from '../../engine/src/engine/chars/sprite2d';
type G = CanvasRenderingContext2D; type C = HTMLCanvasElement;
const cv = (w: number, h: number): [C, G] => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext('2d')!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.lineJoin = 'round'; g.lineCap = 'round'; return [c, g]; };
const P = (p: any) => ({p: [0, 0, 0], lf: 60, turn: 0, look: 0, seed: 3, gaze: 'cam', pointUp: 1, talk: false, ...p});
const org = (p: any, f = 44, view: any = 'front', dir: 1 | -1 = 1, ppm = 1400, w = 2.3, h = 2.3, ax = 1.15, ay = 2.24) => () => { const [c, g] = cv(w * ppm, h * ppm); g.scale(ppm, ppm); g.translate(ax, ay); drawToon(g, P(p) as any, f, view, dir); return c; };
/** sitting on the sofa: hips on the seat, floor .3 lower */
const dd = (p: any, f = 44, ppm = 1400) => org({floor: true, ...p}, f, 'front', 1, ppm, 1.7, 1.75, 0.85, 1.36);
const L: Record<string, () => C> = {
  a: dd({who: 'txA', act: 'idle', expr: 'happy'}), b: dd({who: 'txB', act: 'idle', expr: 'happy'}), c: dd({who: 'txC', act: 'idle', expr: 'happy'}), d: dd({who: 'txD', act: 'idle', expr: 'happy'}),
  r: org({who: 'txR', act: 'idle', expr: 'happy'}), v: org({who: 'txV', act: 'idle', expr: 'happy'}), t: org({who: 'txT', act: 'idle', expr: 'sad'}), m: org({who: 'txM', act: 'idle', expr: 'happy'}), mj: org({who: 'txMj', act: 'idle', expr: 'neutral'}), mb: org({who: 'txMb', act: 'idle', expr: 'happy'}),
  n: org({who: 'txN', act: 'idle', expr: 'happy'}), h: org({who: 'txH', act: 'idle', expr: 'happy'}), hb: org({who: 'txHb', act: 'idle', expr: 'happy'}), p: org({who: 'txP', act: 'idle', expr: 'happy'}),
};
for (const k of ['a', 'b', 'c', 'd', 'r', 'v', 't', 'm', 'mb', 'n', 'h', 'p']) { const w = {a: 'txA', b: 'txB', c: 'txC', d: 'txD', r: 'txR', v: 'txV', t: 'txT', m: 'txM', mb: 'txMb', n: 'txN', h: 'txH', p: 'txP'}[k]; L[k + '_s'] = org({who: w, act: 'idle', expr: 'happy'}, 44, 'side'); L[k + '_b'] = org({who: w, act: 'idle', expr: 'happy'}, 44, 'back'); }
(window as any).LIST = L;
