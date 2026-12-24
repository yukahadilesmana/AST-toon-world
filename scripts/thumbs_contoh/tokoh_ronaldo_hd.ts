// ronaldo_tebet_hd: the people and props of the three covers, drawn by the cast's own canvas code (no 3D): crisp at any size, transparent, ~0.3 s each. Draw them with
//   node scripts/thumbs_contoh/tokoh.mjs FOLDER/hero all scripts/thumbs_contoh/tokoh_ronaldo_hd.ts ronaldo_tebet_hd FOLDER/fontpkg
// Every person: 1400 px/m on 2.3 x 2.3 m, feet at (1610, 3136), head about 728 px wide round (1610, 1610). Kids and hats sit lower / higher: measure the plate before the layout.
import {drawToon} from '../../engine/src/engine/chars/sprite2d';
import * as D from '../../engine/src/engine/kits/tebet/draw';
import * as E from '../../engine/src/engine/kits/tebet/draw2';
import {propRT, PROPRT} from '../../engine/src/engine/chars/hdtebet';
type G = CanvasRenderingContext2D;
const cv = (w: number, h: number): [HTMLCanvasElement, G] => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext('2d')!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return [c, g]; };
const org = (p: any, f = 44, view: any = 'front', dir: 1 | -1 = 1, ppm = 1400, w = 2.3, h = 2.3, ax = 1.15, ay = 2.24) => () => { const [c, g] = cv(w * ppm, h * ppm); g.scale(ppm, ppm); g.translate(ax, ay); drawToon(g, {p: [0, 0, 0], lf: 60, turn: 0, look: 0, seed: 3, gaze: 'cam', pointUp: 1, talk: false, ...p} as any, f, view, dir); return c; };
export const LIST: Record<string, () => HTMLCanvasElement> = {
  ro_teriak: org({who: 'bola7', act: 'pipi', expr: 'teriak', pointUp: 0.4}), ro_kaget: org({who: 'bola7', act: 'ears', expr: 'shock'}), ro_pusing: org({who: 'bola7', act: 'pusing', expr: 'grin'}), ro_angkat: org({who: 'bola7', act: 'shrug', expr: 'worried'}), ro_shock: org({who: 'bola7', act: 'shock', expr: 'surprised'}),
  j_toa: org({who: 'rtJ', act: 'toahd', expr: 'teriak', prop: 'toa', talk: true}), j_pluit: org({who: 'rtJ', act: 'pluit', expr: 'angry', tempel: {peluit: 1}}), j_stop: org({who: 'rtJ', act: 'stop', expr: 'angry'}),
  k1: org({who: 'rtK1', act: 'cheer', expr: 'lol'}), k2: org({who: 'rtK2', act: 'cheer', expr: 'lol', seed: 5}), k3: org({who: 'rtK3', act: 'bounce', expr: 'grin'}), k1w: org({who: 'rtK1', act: 'wave', expr: 'grin'}),
  c_toa: org({who: 'rtC', act: 'toahd', expr: 'teriak', prop: 'toa', talk: true}), c_wave: org({who: 'rtC', act: 'wave', expr: 'grin'}), b_bingung: org({who: 'rtB', act: 'shrug', expr: 'worried'}), b_kaget: org({who: 'rtB', act: 'shock', expr: 'teriak'}), b_smug: org({who: 'rtB', act: 'cross', expr: 'smug'}),
  s1: org({who: 'rtS1', act: 'cheer', expr: 'lol'}), w_merah: org({who: 'nyW', act: 'kartu_r1', expr: 'angry', prop: 'rtMerah'}), p8: org({who: 'rtP8', act: 'pipi', expr: 'teriak', pointUp: 0.4}),
  k2w: org({who: 'rtK2', act: 'tunjuk', expr: 'lol'}), k3c: org({who: 'rtK3', act: 'cheer', expr: 'lol', seed: 9}), s1b: org({who: 'rtS1', act: 'bounce', expr: 'lol', seed: 4}), ro_telinga: org({who: 'bola7', act: 'ears', expr: 'teriak'}), ro_ngeri: org({who: 'bola7', act: 'pusing', expr: 'worried'}),
  // props
  bola: () => { const [c, g] = cv(1100, 1100); g.scale(1000, 1000); D.bola2D(g, 0.55, 0.55, 0.46, 0.35); return c; },
  cup: () => { const [w, h, ax, ay] = PROPRT.rtPialaE, [c, g] = cv(w * 1600, h * 1600); g.scale(1600, 1600); g.translate(ax, ay); propRT(g, 'rtPialaE', '#17102a'); return c; },
  kartu: () => { const [w, h, ax, ay] = PROPRT.rtMerah, [c, g] = cv(w * 1800, h * 1800); g.scale(1800, 1800); g.translate(ax, ay); propRT(g, 'rtMerah', '#17102a'); return c; },
  piala_t: () => D.pialaTerbang(0), ayam: () => E.ayamHD(0), brosur: () => E.brosurHD(), petir: () => D.petirHD(),
  kerucut: () => { const [c, g] = cv(1000, 1100), I = '#17102a'; g.lineJoin = 'round'; const alas = () => { g.beginPath(); g.moveTo(90, 960); g.lineTo(200, 850); g.lineTo(800, 850); g.lineTo(910, 960); g.lineTo(890, 1040); g.lineTo(110, 1040); g.closePath(); }, badan = () => { g.beginPath(); g.moveTo(440, 90); g.quadraticCurveTo(500, 60, 560, 90); g.lineTo(740, 890); g.quadraticCurveTo(500, 960, 260, 890); g.closePath(); };
    alas(); g.lineWidth = 46; g.strokeStyle = I; g.stroke(); let q = g.createLinearGradient(0, 850, 0, 1040); q.addColorStop(0, '#ff7a2c'); q.addColorStop(0.5, '#ff5a1c'); q.addColorStop(1, '#b8320a'); g.fillStyle = q; g.fill(); badan(); g.lineWidth = 46; g.stroke(); q = g.createLinearGradient(260, 0, 740, 0); q.addColorStop(0, '#ff8a3a'); q.addColorStop(0.35, '#ff6a24'); q.addColorStop(0.7, '#ee4a10'); q.addColorStop(1, '#a82c06'); g.fillStyle = q; g.fill();
    g.save(); badan(); g.clip(); for (const [y0, y1] of [[300, 440], [590, 740]]) { const w = g.createLinearGradient(260, 0, 740, 0); w.addColorStop(0, '#ffffff'); w.addColorStop(0.6, '#eef0fa'); w.addColorStop(1, '#a9adc6'); g.fillStyle = w; g.beginPath(); g.moveTo(150, y0); g.quadraticCurveTo(500, y0 + 60, 850, y0); g.lineTo(850, y1); g.quadraticCurveTo(500, y1 + 70, 150, y1); g.closePath(); g.fill(); g.lineWidth = 12; g.strokeStyle = I; g.stroke(); g.strokeStyle = 'rgba(40,40,90,.14)'; g.lineWidth = 5; for (let x = 180; x < 850; x += 26) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 30, y1 + 60); g.stroke(); g.beginPath(); g.moveTo(x + 30, y0); g.lineTo(x, y1 + 60); g.stroke(); } }
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(452, 130); g.lineTo(478, 130); g.lineTo(372, 860); g.lineTo(330, 850); g.closePath(); g.fill(); for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? 'rgba(120,30,0,.25)' : 'rgba(255,220,190,.3)'; g.fillRect(270 + (i * 97) % 460, 100 + (i * 173) % 790, 7, 5); } g.restore(); return c; },
};
(window as any).LIST = LIST;
