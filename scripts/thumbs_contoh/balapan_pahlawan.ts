// Transparent hero plates for the three "Bedul balapan" posters, drawn straight from the cast's own canvas code (no 3D render, no key): crisp edges at any size.
import {drawToon} from '/root/AI-Skills/ast-toon-world/engine/src/engine/chars/sprite2d';
import {INK} from '/root/AI-Skills/ast-toon-world/engine/src/engine/chars/charparts';
import * as C from '/root/AI-Skills/ast-toon-world/engine/src/engine/kits/balapan/sirkuit_cat';
import * as A from '/root/AI-Skills/ast-toon-world/engine/src/engine/kits/balapan/adegan_cat';
type G = CanvasRenderingContext2D;
const cv = (w: number, h: number): [HTMLCanvasElement, G] => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext('2d')!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return [c, g]; };
/** a person: px per metre, canvas in metres, feet at (ax, ay); after = extra drawing in the same metre space (y down, feet = 0,0) */
const org = (p: any, f: number, ppm: number, w: number, h: number, ax: number, ay: number, after?: (g: G) => void) => () => { const [c, g] = cv(w * ppm, h * ppm); g.scale(ppm, ppm); g.translate(ax, ay); drawToon(g, {p: [0, 0, 0], lf: 60, turn: 0, look: 0, seed: 3, gaze: 'cam', pointUp: 1, talk: false, ...p} as any, f, 'front', 1); after?.(g); return c; };
/** soot on a face: smudges and drips, clipped to what is already drawn there */
const coreng = (L: [number, number, number, number, number][]) => (g: G) => { g.save(); g.globalCompositeOperation = 'source-atop'; g.lineCap = 'round'; for (const [x, y, w, h, a] of L) { g.save(); g.translate(x, y); g.rotate(a); const N = 13, R = (k: number) => { const v = Math.sin(k * 127.1 + x * 311.7 + y * 74.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < N; i++) { const u = (i / (N - 1) - 0.5) * 2, half = w * Math.sqrt(Math.max(0.08, 1 - u * u * 0.9)), a0 = -half * (0.8 + 0.35 * R(i)), a1 = half * (0.75 + 0.55 * R(i + 40)), yy = u * h; g.beginPath(); g.moveTo(a0, yy); g.quadraticCurveTo((a0 + a1) / 2, yy + h * (0.25 * R(i + 9) - 0.32), a1, yy + h * 0.12 * (R(i + 21) - 0.5)); g.lineWidth = (h / N) * (2.1 + 1.5 * R(i + 60)); g.strokeStyle = `rgba(38,33,44,${0.62 + 0.3 * R(i + 80)})`; g.stroke(); }
  for (let i = 0; i < 5; i++) { const yy = (R(i + 100) - 0.5) * 1.5 * h, x0 = (R(i + 120) - 0.6) * w; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x0 + w * (0.35 + 0.4 * R(i + 140)), yy - h * 0.06); g.lineWidth = h * 0.07; g.strokeStyle = 'rgba(255,250,244,.4)'; g.stroke(); }
  for (let i = 0; i < 9; i++) { const t = R(i + 200) * 6.283, d = 1.15 + 0.5 * R(i + 220); g.beginPath(); g.arc(Math.cos(t) * w * d, Math.sin(t) * h * d * 1.5, 0.0022 + 0.004 * R(i + 240), 0, 7); g.fillStyle = 'rgba(38,33,44,.8)'; g.fill(); } g.restore(); } g.restore(); };
const keringat = (L: [number, number, number, number][]) => (g: G) => { for (const [x, y, r, a] of L) { g.save(); g.translate(x, y); g.rotate(a); const P = () => { g.beginPath(); g.moveTo(0, -r * 1.75); g.bezierCurveTo(r * 0.5, -r * 0.8, r, -r * 0.2, r, r * 0.2); g.arc(0, r * 0.2, r, 0, Math.PI); g.bezierCurveTo(-r, -r * 0.2, -r * 0.5, -r * 0.8, 0, -r * 1.75); g.closePath(); }; P(); g.lineJoin = 'round'; g.lineWidth = 0.017; g.strokeStyle = INK; g.stroke(); const v = g.createLinearGradient(0, -r * 1.6, 0, r); v.addColorStop(0, '#dff8ff'); v.addColorStop(1, '#3fb4f2'); g.fillStyle = v; g.fill(); g.beginPath(); g.ellipse(-r * 0.36, r * 0.18, r * 0.2, r * 0.36, 0.3, 0, 7); g.fillStyle = 'rgba(255,255,255,.95)'; g.fill(); g.restore(); } };
const S = 1500, N = [1.9, 1.76, 0.95, 1.64] as const;
export const LIST: Record<string, () => HTMLCanvasElement> = {
  // A: RAHAYU VS FERRARI
  a_bedul: org({who: 'blB', act: 'cross', expr: 'smug', turn: 0.1}, 44, S, ...N), a_pembalap: org({who: 'blR', act: 'cross', expr: 'angry', turn: -0.1}, 44, S, ...N),
  // B: MAU RESTU? BALAPAN DULU!
  b_ayah: org({who: 'blA', act: 'cross', expr: 'angry'}, 44, S, ...N), b_ayah2: org({who: 'blA', act: 'point', expr: 'rage'}, 44, S, ...N), b_pacar: org({who: 'blP', act: 'mohon', expr: 'worried', turn: -0.15}, 44, S, ...N, keringat([[0.33, -1.2, 0.036, 0.3]])), b_bedul: org({who: 'blB', act: 'shrug', expr: 'grin', turn: 0.15}, 44, S, ...N),
  // C: MENANG GARA-GARA KNALPOT!
  c_bedul: org({who: 'blB', act: 'cross', expr: 'smug'}, 44, S, ...N), c_jalan: org({who: 'blB', act: 'walk', expr: 'smug'}, 40, S, ...N), c_jalan2: org({who: 'blB', act: 'flaunt', expr: 'smug'}, 44, S, ...N),
  c_pembalap: org({who: 'blR', act: 'ears', expr: 'shock'}, 44, S, ...N, coreng([[-0.168, -0.995, 0.05, 0.026, 0.42], [0.182, -0.985, 0.052, 0.024, -0.5], [0.05, -0.912, 0.045, 0.014, 0.05]])), c_ayah: org({who: 'blA', act: 'ears', expr: 'shock'}, 44, S, ...N), c_pacar: org({who: 'blP', act: 'cheer', expr: 'juara'}, 44, S, ...N),
};
