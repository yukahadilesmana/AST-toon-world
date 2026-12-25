// plates for the three covers of the taxi story (tokoh.mjs): bodies cut at the bottom by the title, all 1400 px per metre.
import {drawToon} from '../../engine/src/engine/chars/sprite2d';
type G = CanvasRenderingContext2D; type C = HTMLCanvasElement;
const cv = (w: number, h: number): [C, G] => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext('2d')!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.lineJoin = 'round'; g.lineCap = 'round'; return [c, g]; };
const P = (p: any) => ({p: [0, 0, 0], lf: 60, turn: 0, look: 0, seed: 3, gaze: 'cam', pointUp: 1, talk: false, ...p});
const org = (p: any, f = 44, view: any = 'front', dir: 1 | -1 = 1, ppm = 1400, w = 2.3, h = 2.3, ax = 1.15, ay = 2.24) => () => { const [c, g] = cv(w * ppm, h * ppm); g.scale(ppm, ppm); g.translate(ax, ay); drawToon(g, P(p) as any, f, view, dir); return c; };
const dd = (p: any, f = 44, ppm = 1400) => org({floor: true, ...p}, f, 'front', 1, ppm, 2.3, 2.3, 1.15, 1.7);
(window as any).LIST = {
  buka: org({who: 'txMb', act: 'buka', expr: 'smug', lf: 30}), buka2: org({who: 'txMb', act: 'buka', expr: 'smirk', lf: 36, turn: 0.1}),
  bos: org({who: 'txM', act: 'idle', expr: 'smug'}), bos_c: org({who: 'txM', act: 'cross', expr: 'smug'}), supir: org({who: 'txT', act: 'idle', expr: 'sad'}), supir_c: org({who: 'txT', act: 'cross', expr: 'sad'}),
  rs: org({who: 'txR', act: 'shock', expr: 'shock', lf: 40}), rt: org({who: 'txR', act: 'shout', expr: 'teriak', lf: 40}), ru: org({who: 'txR', act: 'sodor', expr: 'surprised', prop: 'txUang', lf: 40}), rp: org({who: 'txR', act: 'pusing', expr: 'shock', lf: 40}),
  gs: org({floor: true, who: 'txD', act: 'idle', expr: 'smirk'}, 44, 'side', 1, 1400, 2.3, 2.3, 1.15, 1.7), gs2: org({floor: true, who: 'txD', act: 'idle', expr: 'smug'}, 44, 'side', 1, 1400, 2.3, 2.3, 1.15, 1.7), gt: dd({who: 'txD', act: 'idle', expr: 'smirk', turn: 0.9, look: 0.6}),
  gf: dd({who: 'txD', act: 'idle', expr: 'smirk'}), gf2: dd({who: 'txD', act: 'cross', expr: 'smug'}), gf3: dd({who: 'txD', act: 'shrug', expr: 'grin', lf: 40}),
  hop: org({who: 'txH', act: 'salute', expr: 'happy', lf: 40}),
  vs: org({who: 'txV', act: 'pipi', expr: 'surprised', lf: 40}), vk: org({who: 'txV', act: 'shock', expr: 'shock', lf: 40}),
};
// flat things: calendar pages, banknote
import {lembarK, uangK} from '../../engine/src/engine/kits/taksi/gambarC';
Object.assign((window as any).LIST, {k0: () => lembarK(0), k1: () => lembarK(3), k2: () => lembarK(6), k3: () => lembarK(9), duit: () => uangK()});
