// ENGINE kit "podcast4": a dark slat-wall podcast studio for four friends on a low sofa (made for "Siro jadi kiper", 2026-12-15).
//   ROOM    back wall of wide basket-woven slats in deep slate (lit, never flat black), two honey-gold accent strips, grey wave-groove
//           acoustic foam on the back corners and side walls, a warm wood plank floor and a striped cream / taupe / rust rug
//   TABLE   a long low pine coffee table on a white frame: four black mugs, three small black bowls, a red can and a small red bottle
//   SOFA    a long low charcoal sofa behind the table; four people sit along it (SEATS4: uban, pirang, topi_r1, kacamata, left to right)
//   FX      P4Fx: camera-facing comic cards (anger mark, PRIIIT! whistle, football, GAK BOLEH! X, height chart, ? marks, 8 TAHUN badge,
//           STRIKER jersey, the kid-keeper dream cloud, the MAHAL! keeper glove, banknotes, PASSION, the DOKTER latex glove, LICIN!,
//           shine sparkles, WKWKWK / HAHAHA bursts, tears, sweat). HD: drawn on supersampled canvases (hi()); the depth-ignoring
//           ones go to the engine Overlay (always sharp, never blurred).
// Ground y = 0, back wall at z = -2.0, the camera side is +z. Every state is a pure function of the frame (set in the story's stage.ts).
// Generic studio: no real logo, sign or brand anywhere.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {Overlay} from '../../render/overlay';
import type {V3} from '../../core/clock';

// ---------- layout ----------
export const ROOM = {x0: -3.6, x1: 3.6, z0: -2.0, z1: 12, h: 4.4};   // tall: a 9:16 four-shot sees high up the wall
export const TABLE = {x0: -0.95, x1: 0.95, z0: -0.46, z1: 0.18, h: 0.5};
export type Seat4 = 'uban' | 'pirang' | 'topi_r1' | 'kacamata';
export const SEATS4: Record<Seat4, V3> = {uban: [-0.99, 0, -0.94], pirang: [-0.33, 0, -0.97], topi_r1: [0.33, 0, -0.97], kacamata: [0.99, 0, -0.94]};   // shoulder to shoulder: all four fit one 9:16 frame
/** sofa: seat top h, front edge zf (people sit on its front edge), depth d */
export const SOFA = {x0: -1.5, x1: 1.5, zf: -0.93, d: 0.6, h: 0.44};

export type FxId = 'marah' | 'priit' | 'bola' | 'nope' | 'tinggi' | 'q' | 'delapan' | 'jersey' | 'mimpi' | 'mahal' | 'uang' | 'passion'
  | 'dokter' | 'licin' | 'shine' | 'wkwk' | 'haha' | 'wk' | 'tear' | 'sweat';
/** base size (m) of every card: [w, h] */
export const FX_SIZE: Record<FxId, [number, number]> = {
  marah: [0.26, 0.26], priit: [0.9, 0.52], bola: [0.2, 0.2], nope: [0.84, 0.6], tinggi: [0.78, 0.86], q: [0.22, 0.22], delapan: [0.66, 0.7],
  jersey: [0.62, 0.66], mimpi: [1.1, 0.86], mahal: [0.9, 0.8], uang: [0.2, 0.11], passion: [0.88, 0.74], dokter: [0.92, 0.88], licin: [0.84, 0.35],
  shine: [0.18, 0.18], wkwk: [0.72, 0.42], haha: [0.72, 0.42], wk: [0.62, 0.2], tear: [0.06, 0.09], sweat: [0.06, 0.08],
};
export type FxItem = {id: FxId; p: V3; k: number; s?: number; rz?: number; ro?: number; behind?: boolean};
export type Pod4State = {fx: FxItem[]};
export const POD40 = (): Pod4State => ({fx: []});

// ---------- canvas helpers ----------
let SS = 1;
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.round(w * SS); c.height = Math.round(h * SS); const g = c.getContext('2d')!; if (SS !== 1) g.scale(SS, SS); return [c, g] as const; };
const hi = <T,>(s: number, draw: () => T): T => { const o = SS; SS = s; try { return draw(); } finally { SS = o; } };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 71; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
function rrect(g: G2, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function fit(g: G2, t: string, fs: number, maxW: number) { g.font = `${fs}px ${FONT}`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `${fs}px ${FONT}`; } return fs; }
function outlined(g: G2, t: string, x: number, y: number, fs: number, fill: string, stroke = INK, lw = 0.2, maxW = 9999) {
  fs = fit(g, t, fs, maxW); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (lw > 0) { g.lineWidth = fs * lw; g.strokeStyle = stroke; g.strokeText(t, x, y); } g.fillStyle = fill; g.fillText(t, x, y); }
function ink(g: G2, w: number, col = INK) { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'round'; g.stroke(); }
function line(g: G2, pts: [number, number][], w: number, col: string) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
function burst(g: G2, cx: number, cy: number, rx: number, ry: number, n: number, jag = 0.24) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const k = i % 2 ? 1 - jag - 0.08 * rnd() : 1 + 0.06 * rnd(), a = (i * Math.PI) / n; g.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } g.closePath(); }
function star(g: G2, cx: number, cy: number, r0: number, r1: number, n = 5, rot = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r1 : r0, a = rot + (i * Math.PI) / n; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
function heartPath(g: G2, cx: number, cy: number, s: number) { g.beginPath(); g.moveTo(cx, cy + s * 0.35); g.bezierCurveTo(cx - s * 0.9, cy - s * 0.25, cx - s * 0.45, cy - s * 0.95, cx, cy - s * 0.45); g.bezierCurveTo(cx + s * 0.45, cy - s * 0.95, cx + s * 0.9, cy - s * 0.25, cx, cy + s * 0.35); g.closePath(); }
/** a little toon kid (white ball head, dot eyes, coloured body tube, stick legs): feet at (x, y), height h px */
function kid(g: G2, x: number, y: number, h: number, body: string, o: {hair?: string; happy?: boolean; gloves?: string} = {}) {
  const hr = h * 0.2, by = y - h * 0.32, hy = y - h + hr;
  line(g, [[x - h * 0.06, by + h * 0.02], [x - h * 0.08, y]], h * 0.05, INK); line(g, [[x + h * 0.06, by + h * 0.02], [x + h * 0.08, y]], h * 0.05, INK);
  rrect(g, x - h * 0.15, hy + hr * 0.9, h * 0.3, by - hy - hr * 0.9 + h * 0.06, h * 0.08); g.fillStyle = body; g.fill(); ink(g, Math.max(3, h * 0.025));
  g.beginPath(); g.arc(x, hy, hr, 0, 7); g.fillStyle = '#fdf9f6'; g.fill(); ink(g, Math.max(3, h * 0.025));
  if (o.hair) { g.beginPath(); g.arc(x, hy, hr, Math.PI * 1.08, Math.PI * 1.92); g.quadraticCurveTo(x, hy - hr * 0.55, x - hr * 0.95, hy - hr * 0.32); g.closePath(); g.fillStyle = o.hair; g.fill(); }
  g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * hr * 0.36, hy + hr * 0.05, hr * 0.11, 0, 7); g.fill(); }
  g.beginPath(); if (o.happy) { g.arc(x, hy + hr * 0.3, hr * 0.28, 0.1, Math.PI - 0.1); g.closePath(); g.fillStyle = INK; g.fill(); } else { g.moveTo(x - hr * 0.2, hy + hr * 0.42); g.lineTo(x + hr * 0.2, hy + hr * 0.42); g.lineWidth = hr * 0.1; g.strokeStyle = INK; g.stroke(); }
  if (o.gloves) for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * h * 0.2, by - h * 0.14, h * 0.07, 0, 7); g.fillStyle = o.gloves; g.fill(); ink(g, 3); }
}
/** football: white ball with black pentagons, ink outline */
function ball(g: G2, cx: number, cy: number, r: number) {
  g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = '#ffffff'; g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip();
  const pent = (x: number, y: number, s: number, rot: number) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = rot + i * 1.2566; g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } g.closePath(); g.fillStyle = '#1c1a22'; g.fill(); };
  pent(cx, cy, r * 0.32, -Math.PI / 2);
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566 + 0.6283; pent(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92, r * 0.3, a + Math.PI); }
  g.lineWidth = r * 0.05; g.strokeStyle = '#1c1a22';
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.32, cy + Math.sin(a) * r * 0.32); g.lineTo(cx + Math.cos(a) * r * 0.66, cy + Math.sin(a) * r * 0.66); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(cx - r * 0.38, cy - r * 0.42, r * 0.2, r * 0.11, -0.7, 0, 7); g.fill();
  g.restore(); g.beginPath(); g.arc(cx, cy, r, 0, 7); ink(g, r * 0.1);
}
/** an open hand glove (palm toward the viewer): cx,cy = palm centre, s = scale (palm half-width px); colours: main, accent, cuff */
function glove(g: G2, cx: number, cy: number, s: number, main: string, dark: string, cuff: string, keeper: boolean) {
  const fing: [number, number, number, number][] = [[-0.62, -1.15, 0.27, -0.28], [-0.2, -1.38, 0.28, -0.08], [0.22, -1.34, 0.28, 0.08], [0.6, -1.1, 0.26, 0.26]];
  const draw = (fill: boolean) => {
    for (const [fx, fy, fw, rot] of fing) { g.save(); g.translate(cx + fx * s, cy + fy * s * 0.5); g.rotate(rot); rrect(g, -fw * s, -s * 0.95, fw * 2 * s, s * 1.25, fw * s); g.restore(); if (fill) { g.fillStyle = main; g.fill(); } ink(g, s * 0.07); }
    g.save(); g.translate(cx - s * 0.95, cy + s * 0.05); g.rotate(-0.9); rrect(g, -s * 0.27, -s * 0.75, s * 0.54, s * 1.05, s * 0.27); g.restore(); if (fill) { g.fillStyle = main; g.fill(); } ink(g, s * 0.07);
    rrect(g, cx - s * 0.95, cy - s * 0.55, s * 1.9, s * 1.45, s * 0.5); if (fill) { g.fillStyle = main; g.fill(); } ink(g, s * 0.07);
  };
  draw(true);
  if (keeper) { g.save(); rrect(g, cx - s * 0.95, cy - s * 0.55, s * 1.9, s * 1.45, s * 0.5); g.clip(); g.fillStyle = dark; g.fillRect(cx - s, cy + s * 0.05, s * 2, s * 0.22); g.fillStyle = '#ffffff'; g.fillRect(cx - s, cy - s * 0.1, s * 2, s * 0.12); g.restore(); }
  else { g.fillStyle = 'rgba(255,255,255,.55)'; for (const [fx, fy, , rot] of fing) { g.save(); g.translate(cx + fx * s, cy + fy * s * 0.5); g.rotate(rot); g.beginPath(); g.ellipse(-s * 0.08, -s * 0.45, s * 0.06, s * 0.28, 0, 0, 7); g.fill(); g.restore(); }
    g.beginPath(); g.ellipse(cx - s * 0.4, cy - s * 0.1, s * 0.1, s * 0.42, 0.3, 0, 7); g.fill(); }
  rrect(g, cx - s * 1.0, cy + s * 0.82, s * 2.0, s * 0.62, s * 0.16); g.fillStyle = cuff; g.fill(); ink(g, s * 0.07);
  if (keeper) { g.fillStyle = dark; g.fillRect(cx - s * 0.9, cy + s * 1.02, s * 1.8, s * 0.14); }
  else { g.lineWidth = s * 0.04; g.strokeStyle = 'rgba(30,60,110,.35)'; g.beginPath(); g.moveTo(cx - s * 0.95, cy + s * 0.98); g.lineTo(cx + s * 0.95, cy + s * 0.98); g.stroke(); }
}

// ---------- room textures ----------
/** basket-woven wide slats in deep slate with lit faces (reads dark, but stays readable) */
function drawWoven() { const [c, g] = cv(512, 512); g.fillStyle = '#20303a'; g.fillRect(0, 0, 512, 512);
  const S = 64, B = 128;
  const plank = (x: number, y: number, w: number, h: number, vert: boolean) => {
    const v = vert ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
    v.addColorStop(0, '#3a5260'); v.addColorStop(0.22, '#62808e'); v.addColorStop(0.55, '#7a98a6'); v.addColorStop(1, '#3c5462');
    g.fillStyle = v; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) { g.beginPath(); if (vert) { const xx = x + 6 + rnd() * (w - 12); g.moveTo(xx, y); g.bezierCurveTo(xx + 4, y + h * 0.3, xx - 4, y + h * 0.6, xx + 2, y + h); }
      else { const yy = y + 5 + rnd() * (h - 10); g.moveTo(x, yy); g.bezierCurveTo(x + w * 0.3, yy + 3, x + w * 0.6, yy - 3, x + w, yy + 1); } g.stroke(); }
  };
  for (let i = 0; i < 512 / S; i++) plank(i * S + 3, 0, S - 6, 512, true);
  for (let j = 0; j < 512 / B; j++) for (let i = 0; i < 512 / S; i++) if ((i + j) % 2 === 0) plank(i * S - 2, j * B + 40, S + 4, 48, false);
  for (let j = 0; j < 512 / B; j++) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, j * B + 88, 512, 4); }
  return c; }
/** grey acoustic foam with carved wave grooves */
function drawFoam() { const [c, g] = cv(256, 512); g.fillStyle = '#4e5262'; g.fillRect(0, 0, 256, 512);
  for (let y = 10; y < 512; y += 26) { g.beginPath(); for (let x = 0; x <= 256; x += 8) { const yy = y + 8 * Math.sin((x / 256) * Math.PI * 2 + y * 0.05); if (x) g.lineTo(x, yy); else g.moveTo(x, yy); }
    g.lineWidth = 9; g.strokeStyle = '#363a48'; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(200,210,235,.22)'; g.stroke(); }
  g.strokeStyle = '#22252f'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 504); return c; }
function drawPlanks() { const [c, g] = cv(512, 512); const cols = ['#c98a4a', '#b9783c', '#d49656', '#c2803f'];
  for (let r = 0; r < 8; r++) { const y = r * 64, off = (r * 173) % 512;
    for (let k = -2; k < 3; k++) { const x = off + k * 256; g.fillStyle = cols[(r + k + 4) % 4]; g.fillRect(x, y, 256, 64);
      g.strokeStyle = 'rgba(90,50,20,.25)'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const yy = y + 10 + rnd() * 44; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + 80, yy + 4, x + 170, yy - 4, x + 256, yy + 1); g.stroke(); }
      g.fillStyle = 'rgba(60,30,12,.55)'; g.fillRect(x, y, 3, 64); }
    g.fillStyle = 'rgba(60,30,12,.6)'; g.fillRect(0, y, 512, 3); }
  return c; }
/** striped rug: cream / taupe bands with thin rust and charcoal pinstripes, fringe at both ends */
function drawRug() { const [c, g] = cv(512, 384); g.fillStyle = '#efe2c4'; g.fillRect(0, 0, 512, 384);
  const bands: [number, number, string][] = [[20, 26, '#a8927a'], [58, 8, '#c8643a'], [74, 30, '#a8927a'], [116, 6, '#3a3640'], [130, 34, '#b89c80'], [176, 10, '#c8643a'], [198, 30, '#a8927a'], [240, 6, '#3a3640'], [254, 34, '#b89c80'], [300, 8, '#c8643a'], [320, 28, '#a8927a']];
  for (const [y, h, col] of bands) { g.fillStyle = col; g.fillRect(0, y + 10, 512, h); }
  g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 400; i++) g.fillRect(rnd() * 512, rnd() * 384, 3, 1);
  g.fillStyle = '#efe2c4'; for (let y = 6; y < 384; y += 14) { g.fillRect(0, y, 10, 5); g.fillRect(502, y, 10, 5); }
  return c; }
function drawPine() { const [c, g] = cv(512, 256); g.fillStyle = '#ecc68c'; g.fillRect(0, 0, 512, 256);
  for (let r = 0; r < 4; r++) { const y = r * 64; g.fillStyle = r % 2 ? 'rgba(200,140,70,.18)' : 'rgba(255,230,180,.2)'; g.fillRect(0, y, 512, 64);
    g.strokeStyle = 'rgba(160,100,40,.35)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { const yy = y + 6 + rnd() * 52; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(150, yy + 6, 330, yy - 6, 512, yy + 2); g.stroke(); }
    g.fillStyle = 'rgba(120,70,30,.5)'; g.fillRect(0, y, 512, 2);
    if (r === 1 || r === 3) { const kx = 80 + rnd() * 350, ky = y + 20 + rnd() * 24; g.beginPath(); g.ellipse(kx, ky, 12, 6, 0, 0, 7); g.fillStyle = 'rgba(130,70,30,.5)'; g.fill(); } }
  return c; }
function drawGold() { const [c, g] = cv(64, 512); const v = g.createLinearGradient(0, 0, 64, 0); v.addColorStop(0, '#b87a22'); v.addColorStop(0.35, '#f2c050'); v.addColorStop(0.7, '#e0a83a'); v.addColorStop(1, '#a86a1a');
  g.fillStyle = v; g.fillRect(0, 0, 64, 512); g.strokeStyle = 'rgba(120,70,20,.3)'; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const x = 6 + rnd() * 52; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 4, 170, x - 4, 340, x + 2, 512); g.stroke(); } return c; }
function drawGlow(col = '255,255,255') { const [c, g] = cv(128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, `rgba(${col},1)`); v.addColorStop(0.3, `rgba(${col},.42)`); v.addColorStop(1, `rgba(${col},0)`); g.fillStyle = v; g.fillRect(0, 0, 128, 128); return c; }
function drawCanLabel() { const [c, g] = cv(256, 128); g.fillStyle = '#e2312b'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#f6f2ea'; g.fillRect(0, 44, 256, 36); g.fillStyle = '#f2b234'; g.beginPath(); g.arc(128, 62, 14, 0, 7); g.fill(); return c; }

// ---------- FX cards ----------
function drawBurstText(t: string, bg: string, inner: string, fg: string, w: number, h: number, n: number, jag = 0.26, fs = 0.36) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  burst(g, w / 2, h / 2, w * 0.47, h * 0.45, n, jag); g.fillStyle = bg; g.fill(); ink(g, 12);
  burst(g, w / 2, h / 2, w * 0.36, h * 0.33, n, jag * 0.8); g.fillStyle = inner; g.fill();
  outlined(g, t, w / 2, h / 2 + 4, h * fs, fg, INK, 0.2, w * 0.74); return c; }
function drawText(t: string, fill: string, w = 760, h = 240) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  g.save(); g.translate(w / 2, h / 2); g.rotate(-0.06); outlined(g, t, 0, 0, h * 0.62, fill, INK, 0.24, w * 0.92); g.restore(); return c; }
/** the anger mark: four bulging red curls round an empty centre */
function drawMarah() { const [c, g] = cv(200, 200); g.clearRect(0, 0, 200, 200); g.translate(100, 100);
  for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * Math.PI / 2 + 0.2);
    const P = () => { g.beginPath(); g.moveTo(16, -72); g.quadraticCurveTo(22, -24, 70, -18); };
    P(); g.lineCap = 'round'; g.lineWidth = 40; g.strokeStyle = INK; g.stroke(); P(); g.lineWidth = 26; g.strokeStyle = '#ff2f3a'; g.stroke();
    P(); g.lineWidth = 7; g.strokeStyle = 'rgba(255,200,200,.7)'; g.stroke(); g.restore(); }
  return c; }
/** PRIIIT!: a burst with a silver whistle blowing lines into it */
function drawPriit() { const [c, g] = cv(760, 440); g.clearRect(0, 0, 760, 440);
  burst(g, 430, 220, 320, 196, 14, 0.24); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 12);
  burst(g, 430, 220, 244, 146, 14, 0.2); g.fillStyle = '#fff6b8'; g.fill();
  outlined(g, 'PRIIIT!', 440, 226, 120, '#e2312b', INK, 0.2, 400);
  g.save(); g.translate(120, 300); g.rotate(-0.35);
  rrect(g, -20, -40, 150, 60, 26); g.fillStyle = '#c8ccd8'; g.fill(); ink(g, 9);
  g.beginPath(); g.arc(10, 10, 52, 0, 7); g.fillStyle = '#dfe3ee'; g.fill(); ink(g, 9);
  g.beginPath(); g.arc(10, 10, 20, 0, 7); g.fillStyle = '#5a5e6e'; g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-12, -14, 16, 8, -0.6, 0, 7); g.fill();
  rrect(g, 116, -34, 30, 48, 8); g.fillStyle = '#e2312b'; g.fill(); ink(g, 7);
  g.restore();
  for (let i = 0; i < 3; i++) line(g, [[250 - i * 6, 200 - i * 40], [300, 180 - i * 46]], 9, INK);
  return c; }
function drawBola() { const [c, g] = cv(200, 200); g.clearRect(0, 0, 200, 200); ball(g, 100, 100, 88); return c; }
function drawNope() { const [c, g] = cv(640, 460); g.clearRect(0, 0, 640, 460);
  const X = (w: number, col: string) => { line(g, [[200, 50], [440, 290]], w, col); line(g, [[440, 50], [200, 290]], w, col); };
  X(84, INK); X(62, '#e2312b'); line(g, [[214, 70], [300, 156]], 12, 'rgba(255,255,255,.5)');
  g.save(); g.translate(320, 380); g.rotate(-0.05); rrect(g, -250, -52, 500, 104, 24); g.fillStyle = '#ffffff'; g.fill(); ink(g, 11);
  outlined(g, 'GAK BOLEH!', 0, 4, 70, '#e2312b', INK, 0.0, 440); g.restore(); return c; }
/** height chart: a ruler and four kids, the tallest one (in keeper green) with a star and an up arrow */
function drawTinggi() { const [c, g] = cv(620, 680); g.clearRect(0, 0, 620, 680);
  rrect(g, 14, 14, 592, 652, 34); g.fillStyle = '#dff4ff'; g.fill(); ink(g, 12);
  rrect(g, 40, 70, 64, 560, 10); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 7);
  for (let i = 0; i <= 20; i++) { const y = 620 - i * 26; line(g, [[42, y], [i % 5 === 0 ? 86 : 66, y]], 4, INK); }
  g.font = `28px ${FONT}`; g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  kid(g, 175, 620, 260, '#ff8a2a', {hair: '#3a2418'}); kid(g, 265, 620, 300, '#2f8fd0', {hair: '#17141c'}); kid(g, 355, 620, 240, '#ff5f96', {hair: '#5a2e1e'});
  kid(g, 480, 620, 470, '#3fd05a', {hair: '#17141c', happy: true, gloves: '#ff8a2a'});
  line(g, [[150, 352], [560, 140]], 5, 'rgba(36,23,38,.35)');
  star(g, 480, 104, 44, 18); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 7);
  line(g, [[570, 330], [570, 190]], 16, INK); line(g, [[570, 330], [570, 190]], 9, '#e2312b');
  g.beginPath(); g.moveTo(570, 160); g.lineTo(546, 200); g.lineTo(594, 200); g.closePath(); g.fillStyle = '#e2312b'; g.fill(); ink(g, 6);
  outlined(g, 'TINGGI!', 300, 64, 62, '#2f6fd0', INK, 0.16, 300);
  return c; }
function drawQ() { const [c, g] = cv(160, 160); g.clearRect(0, 0, 160, 160); g.beginPath(); g.arc(80, 80, 66, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 10);
  outlined(g, '?', 80, 86, 104, '#26232e', INK, 0.0); return c; }
/** 8 TAHUN: a round badge with candles */
function drawDelapan() { const [c, g] = cv(560, 600); g.clearRect(0, 0, 560, 600);
  for (const [x, col] of [[200, '#3fc8e0'], [280, '#ff5f96'], [360, '#ffd23a']] as [number, string][]) {
    rrect(g, x - 16, 40, 32, 110, 10); g.fillStyle = col; g.fill(); ink(g, 7);
    g.beginPath(); g.moveTo(x, -4 + 20); g.quadraticCurveTo(x + 22, 30, x, 46); g.quadraticCurveTo(x - 22, 30, x, 16); g.closePath(); g.fillStyle = '#ff8a2a'; g.fill(); ink(g, 5);
    g.beginPath(); g.ellipse(x, 34, 6, 9, 0, 0, 7); g.fillStyle = '#fff6a0'; g.fill(); }
  g.beginPath(); g.arc(280, 330, 200, 0, 7); g.fillStyle = '#ff5a3a'; g.fill(); ink(g, 13);
  g.beginPath(); g.arc(280, 330, 164, 0, 7); g.fillStyle = '#fff6e0'; g.fill(); ink(g, 8);
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; g.beginPath(); g.arc(280 + Math.cos(a) * 182, 330 + Math.sin(a) * 182, 7, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); }
  outlined(g, '8', 280, 312, 250, '#2f6fd0', INK, 0.12);
  g.save(); g.translate(280, 500); g.rotate(-0.04); rrect(g, -190, -46, 380, 92, 20); g.fillStyle = '#2f6fd0'; g.fill(); ink(g, 10);
  outlined(g, 'TAHUN', 0, 4, 66, '#ffffff', INK, 0.12, 330); g.restore(); return c; }
/** STRIKER jersey no. 9 */
function drawJersey() { const [c, g] = cv(560, 600); g.clearRect(0, 0, 560, 600);
  const P = () => { g.beginPath(); g.moveTo(190, 40); g.quadraticCurveTo(280, 90, 370, 40); g.lineTo(500, 110); g.lineTo(450, 230); g.lineTo(410, 210); g.lineTo(410, 500); g.lineTo(150, 500); g.lineTo(150, 210); g.lineTo(110, 230); g.lineTo(60, 110); g.closePath(); };
  P(); g.fillStyle = '#e2312b'; g.fill(); ink(g, 12);
  g.save(); P(); g.clip(); g.fillStyle = '#ffffff'; g.fillRect(60, 280, 440, 16); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(150, 40, 60, 470); g.restore();
  g.beginPath(); g.moveTo(190, 40); g.quadraticCurveTo(280, 120, 370, 40); g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.stroke(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  outlined(g, '9', 280, 380, 190, '#ffffff', INK, 0.12);
  g.save(); g.translate(280, 548); g.rotate(-0.04); rrect(g, -200, -40, 400, 80, 18); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 10);
  outlined(g, 'STRIKER', 0, 4, 60, INK, '#ffd23a', 0.0, 350); g.restore(); return c; }
/** the dream cloud: little Siro in keeper green diving for the ball */
function drawMimpi() { const [c, g] = cv(900, 700); g.clearRect(0, 0, 900, 700);
  const P = () => { g.beginPath(); for (const [x, y, r] of [[230, 300, 150], [380, 210, 160], [560, 210, 170], [700, 310, 150], [600, 430, 150], [400, 450, 160], [250, 420, 120]] as [number, number, number][]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } };
  P(); g.lineWidth = 26; g.strokeStyle = INK; g.stroke(); P(); g.fillStyle = '#ffffff'; g.fill();
  for (const [x, y, r] of [[150, 600, 36], [90, 664, 22]] as [number, number, number][]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#ffffff'; g.fill(); ink(g, 9); }
  // grass + goal net behind
  g.save(); P(); g.clip();
  g.fillStyle = '#7fe08a'; g.fillRect(0, 470, 900, 230);
  g.strokeStyle = 'rgba(36,23,38,.25)'; g.lineWidth = 3; for (let x = 120; x < 820; x += 34) { g.beginPath(); g.moveTo(x, 120); g.lineTo(x, 480); g.stroke(); } for (let y = 120; y < 480; y += 34) { g.beginPath(); g.moveTo(100, y); g.lineTo(820, y); g.stroke(); }
  g.restore();
  // diving kid (horizontal), body to the left, gloves reaching right toward the ball
  g.save(); g.translate(430, 330); g.rotate(-0.35);
  line(g, [[-150, 10], [-230, -20]], 16, INK); line(g, [[-150, 34], [-236, 44]], 16, INK);
  rrect(g, -160, -38, 170, 92, 40); g.fillStyle = '#3fd05a'; g.fill(); ink(g, 9);
  outlined(g, '1', -78, 8, 64, '#ffffff', INK, 0.14);
  line(g, [[0, -10], [120, -40]], 14, INK); line(g, [[0, 30], [124, 20]], 14, INK);
  g.beginPath(); g.arc(70, -70, 60, 0, 7); g.fillStyle = '#fdf9f6'; g.fill(); ink(g, 9);
  g.beginPath(); g.arc(70, -70, 60, Math.PI * 1.05, Math.PI * 1.95); g.quadraticCurveTo(70, -110, 12, -92); g.closePath(); g.fillStyle = '#17141c'; g.fill();
  g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(70 + s * 22, -66, 7, 0, 7); g.fill(); }
  g.beginPath(); g.ellipse(74, -40, 14, 10, 0, 0, 7); g.fillStyle = INK; g.fill();
  for (const [x, y] of [[138, -46], [142, 24]] as [number, number][]) { g.beginPath(); g.arc(x, y, 30, 0, 7); g.fillStyle = '#ff8a2a'; g.fill(); ink(g, 8); g.fillStyle = '#ffffff'; g.fillRect(x - 24, y - 4, 48, 8); }
  g.restore();
  ball(g, 690, 250, 56);
  for (let i = 0; i < 3; i++) line(g, [[230, 210 + i * 40], [170, 220 + i * 40]], 10, '#9aa8c8');
  outlined(g, 'KIPER!', 460, 112, 96, '#e2312b', INK, 0.2, 420);
  return c; }
/** MAHAL!: a big keeper glove with a price tag on a string */
function drawMahal() { const [c, g] = cv(760, 680); g.clearRect(0, 0, 760, 680);
  glove(g, 300, 330, 150, '#ff8a2a', '#1c1a22', '#ffffff', true);
  line(g, [[420, 520], [520, 470]], 7, INK);
  g.save(); g.translate(600, 420); g.rotate(0.22);
  g.beginPath(); g.moveTo(-110, -60); g.lineTo(90, -60); g.lineTo(140, 0); g.lineTo(90, 60); g.lineTo(-110, 60); g.closePath(); g.fillStyle = '#fff1c8'; g.fill(); ink(g, 9);
  g.beginPath(); g.arc(100, 0, 12, 0, 7); g.fillStyle = '#ffffff'; g.fill(); ink(g, 5);
  outlined(g, 'Rp', -10, 2, 84, '#2faa5a', INK, 0.12, 180); g.restore();
  g.save(); g.translate(380, 610); g.rotate(-0.1); rrect(g, -230, -54, 460, 108, 24); g.fillStyle = 'rgba(255,255,255,.95)'; g.fill(); g.lineWidth = 14; g.strokeStyle = '#e2312b'; g.stroke();
  outlined(g, 'MAHAL!', 0, 6, 86, '#e2312b', '#ffffff', 0.0, 400); g.restore();
  return c; }
function drawUang() { const [c, g] = cv(220, 120); g.clearRect(0, 0, 220, 120);
  rrect(g, 8, 8, 204, 104, 10); g.fillStyle = '#f0646e'; g.fill(); ink(g, 6);
  rrect(g, 20, 20, 180, 80, 8); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.stroke();
  g.beginPath(); g.ellipse(110, 60, 26, 26, 0, 0, 7); g.fillStyle = '#ffd0b0'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#a8303a'; g.stroke();
  outlined(g, '100', 48, 38, 26, '#ffffff', '#a8303a', 0.18); outlined(g, '100', 172, 84, 26, '#ffffff', '#a8303a', 0.18); return c; }
/** PASSION: a flame with a heart inside, sparkles round it */
function drawPassion() { const [c, g] = cv(760, 640); g.clearRect(0, 0, 760, 640);
  const flame = (s: number, col: string) => { g.beginPath(); g.moveTo(380, 520 - 0 * s); g.bezierCurveTo(380 - 230 * s, 500, 380 - 220 * s, 300, 380 - 90 * s, 200 + (1 - s) * 120); g.bezierCurveTo(380 - 80 * s, 290, 380 - 30 * s, 270, 380 - 20 * s, 90 + (1 - s) * 200);
    g.bezierCurveTo(380 + 90 * s, 170, 380 + 140 * s, 240, 380 + 120 * s, 300 + (1 - s) * 40); g.bezierCurveTo(380 + 170 * s, 270, 380 + 180 * s, 230, 380 + 175 * s, 210 + (1 - s) * 120); g.bezierCurveTo(380 + 260 * s, 330, 380 + 220 * s, 500, 380, 520); g.closePath(); g.fillStyle = col; g.fill(); };
  flame(1, '#ff4a2a'); ink(g, 12); flame(0.74, '#ff9a2a'); flame(0.48, '#ffd23a');
  heartPath(g, 380, 420, 120); g.fillStyle = '#ff2f6a'; g.fill(); ink(g, 10);
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(340, 380, 18, 10, -0.6, 0, 7); g.fill();
  for (const [x, y, r] of [[120, 160, 34], [640, 140, 30], [660, 420, 24], [100, 430, 26]] as [number, number, number][]) { star(g, x, y, r, r * 0.36, 4, 0); g.fillStyle = '#fff6a0'; g.fill(); ink(g, 5); }
  g.save(); g.translate(380, 580); g.rotate(-0.05); rrect(g, -250, -46, 500, 92, 22); g.fillStyle = '#7a3bd0'; g.fill(); ink(g, 10);
  outlined(g, 'PASSION', 0, 4, 66, '#ffffff', INK, 0.14, 440); g.restore(); return c; }
/** the punchline: a pale-blue latex doctor's glove with a red-cross badge */
function drawDokter() { const [c, g] = cv(760, 720); g.clearRect(0, 0, 760, 720);
  glove(g, 340, 330, 150, '#9fd8ff', '#5a9ad8', '#cdeaff', false);
  g.beginPath(); g.arc(590, 150, 76, 0, 7); g.fillStyle = '#ffffff'; g.fill(); ink(g, 10);
  g.fillStyle = '#e2312b'; g.fillRect(570, 104, 40, 92); g.fillRect(544, 130, 92, 40);
  g.save(); g.translate(380, 650); g.rotate(-0.05); rrect(g, -240, -50, 480, 100, 24); g.fillStyle = '#ffffff'; g.fill(); ink(g, 11);
  outlined(g, 'DOKTER', 0, 5, 76, '#2f6fd0', INK, 0.0, 420); g.restore();
  for (const [x, y, r] of [[120, 120, 30], [660, 360, 26]] as [number, number, number][]) { star(g, x, y, r, r * 0.34, 4, 0); g.fillStyle = '#ffffff'; g.fill(); ink(g, 5); }
  return c; }
function drawLicin() { const [c, g] = cv(720, 300); g.clearRect(0, 0, 720, 300);
  g.save(); g.translate(360, 150); g.transform(1, 0, -0.22, 1, 0, 0); outlined(g, 'LICIN!', 0, 0, 150, '#3fe0ff', INK, 0.2, 560);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-200, -44, 380, 10); g.restore();
  for (const [x, y] of [[90, 240], [640, 70], [660, 230]] as [number, number][]) { g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x + 22, y, x, y + 18); g.quadraticCurveTo(x - 22, y, x, y - 30); g.closePath(); g.fillStyle = '#9fe8ff'; g.fill(); ink(g, 5); }
  return c; }
function drawShine() { const [c, g] = cv(160, 160); g.clearRect(0, 0, 160, 160); star(g, 80, 80, 74, 16, 4, 0); g.fillStyle = '#ffffff'; g.fill(); ink(g, 5); star(g, 80, 80, 36, 10, 4, Math.PI / 4); g.fillStyle = '#c8f4ff'; g.fill(); return c; }
function drawTear() { const [c, g] = cv(64, 96); g.clearRect(0, 0, 64, 96); g.beginPath(); g.moveTo(32, 6); g.quadraticCurveTo(58, 52, 50, 72); g.quadraticCurveTo(32, 92, 14, 72); g.quadraticCurveTo(6, 52, 32, 6); g.closePath();
  g.fillStyle = '#7fd0ff'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(24, 62, 5, 9, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); return c; }
function drawSweat() { const [c, g] = cv(64, 88); g.clearRect(0, 0, 64, 88); g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(58, 48, 50, 64); g.quadraticCurveTo(32, 84, 14, 64); g.quadraticCurveTo(6, 48, 32, 4); g.closePath();
  g.fillStyle = '#c8f0ff'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); return c; }

export type Pod4Mats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const fxm = (c: HTMLCanvasElement, top = true) => basic({map: clamp(c), transparent: true, depthWrite: false, depthTest: !top, side: THREE.DoubleSide});
  const card = (s: number, draw: () => HTMLCanvasElement, top = true) => fxm(hi(s, draw), top);
  const glowT = tx(drawGlow());
  const add = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({color: c, map: glowT, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const fx: Record<FxId, THREE.Material> = {
    marah: card(3, drawMarah), priit: card(3, drawPriit), bola: card(3, drawBola), nope: card(3, drawNope), tinggi: card(3, drawTinggi), q: card(4, drawQ),
    delapan: card(3, drawDelapan), jersey: card(3, drawJersey), mimpi: card(2.5, drawMimpi), mahal: card(3, drawMahal), uang: card(3, drawUang),
    passion: card(3, drawPassion), dokter: card(3, drawDokter), licin: card(3, drawLicin), shine: card(3, drawShine),
    wkwk: card(3, () => drawBurstText('WKWKWK', '#ff5f96', '#ffd0e0', '#ffffff', 720, 420, 14)), haha: card(3, () => drawBurstText('HAHAHA', '#7a5ae0', '#d8ccff', '#ffd23a', 720, 420, 14)),
    wk: card(3, () => drawText('WKWK', '#3fe0c8', 620, 200)), tear: card(3, drawTear), sweat: card(3, drawSweat),
  };
  return {
    fx,
    woven: toon({map: tx(drawWoven(), 5, 2.05)}), foam: toon({map: tx(drawFoam(), 8, 1)}), foamBack: toon({map: tx(drawFoam(), 1, 1)}),
    gold: toon({map: tx(drawGold())}), floor: toon({map: tx(drawPlanks(), 3, 4)}), rug: toon({map: clamp(drawRug())}),
    ceiling: toon({color: '#2a2e3c'}), skirting: toon({color: '#16161c'}), frame: toon({color: '#2c303e'}),
    pine: toon({map: clamp(drawPine())}), white: toon({color: '#f4f2ee'}),
    mug: toon({color: '#232128'}), mugIn: toon({color: '#4a2a1a'}), bowl: toon({color: '#1e1c22'}), butt: toon({color: '#efe6d6'}),
    can: toon({map: clamp(drawCanLabel())}), canTop: toon({color: '#c8ccd6'}), bottle: toon({color: '#e8402a'}), cap: toon({color: '#ffd23a'}),
    sofa: toon({color: '#3a3a46'}), sofaSeat: toon({color: '#4a4a58'}), sofaArm: toon({color: '#32323e'}), pillow: [toon({color: '#c8643a'}), toon({color: '#2f8a8a'})],
    warmGlow: add('#ffcf8a', 0.48), coolGlow: add('#7fb8ff', 0.22),
  };
}
export const usePod4Mats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number}> = ({p, r, h, m, rr, r3, seg = 20}) => (
  <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rr ?? r, r, h, seg]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number}> = ({p, s, m, r, ro}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow renderOrder={ro}><planeGeometry args={s} /></mesh>);
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);
const Bill: React.FC<{p: V3; m: THREE.Material; w: number; h: number; cam: THREE.Vector3; k?: number; ro?: number; rz?: number}> = ({p, m, w, h, cam, k = 1, ro = 30, rz = 0}) =>
  k <= 0.002 ? null : <mesh position={p} rotation={[0, yawTo(cam, p), rz]} scale={[w * k, h * k, 1]} material={m} renderOrder={ro}><planeGeometry args={[1, 1]} /></mesh>;

const Mug: React.FC<{m: Pod4Mats; p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl p={[0, 0.065, 0]} r={0.056} h={0.13} m={m.mug} />
  <Cyl p={[0, 0.128, 0]} r={0.046} h={0.006} m={m.mugIn} />
  <mesh position={[0.066, 0.068, 0]} rotation={[0, 0, Math.PI / 2]} material={m.mug} castShadow><torusGeometry args={[0.03, 0.01, 8, 16, Math.PI]} /></mesh></group>);
const Bowl: React.FC<{m: Pod4Mats; p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl p={[0, 0.022, 0]} r={0.085} rr={0.06} h={0.044} m={m.bowl} />
  <Box p={[0.02, 0.046, 0.01]} s={[0.05, 0.01, 0.012]} r={[0, 0.6, 0]} m={m.butt} cast={false} /></group>);

export const Pod4Set: React.FC<{m: Pod4Mats; f: number; st: Pod4State; cam: THREE.Vector3}> = ({m}) => {
  const W = ROOM.x1 - ROOM.x0, H = ROOM.h, ty = TABLE.h, tx0 = (TABLE.x0 + TABLE.x1) / 2, tz0 = (TABLE.z0 + TABLE.z1) / 2, tw = TABLE.x1 - TABLE.x0, td = TABLE.z1 - TABLE.z0;
  const sw = SOFA.x1 - SOFA.x0, sz = SOFA.zf - SOFA.d / 2;
  return (<>
    {/* ===== room ===== */}
    <Plane p={[0, 0, (ROOM.z0 + ROOM.z1) / 2]} s={[W + 6, ROOM.z1 - ROOM.z0 + 4]} m={m.floor} r={FLOOR} />
    <Plane p={[0, 0.006, -0.35]} s={[5.4, 3.6]} m={m.rug} r={FLOOR} ro={1} />
    <Box p={[0, H / 2, ROOM.z0 - 0.06]} s={[W, H, 0.12]} m={m.woven} cast={false} />
    <Box p={[0, 0.06, ROOM.z0 + 0.02]} s={[W, 0.12, 0.06]} m={m.skirting} cast={false} />
    {/* honey-gold accent strips in the slat wall */}
    {[-1.5, 0.98].map((x) => <Box key={x} p={[x, H / 2, ROOM.z0 + 0.03]} s={[0.22, H, 0.06]} m={m.gold} cast={false} />)}
    {/* grey wave foam: back corners + side walls */}
    <Box p={[ROOM.x0 - 0.06, H / 2, (ROOM.z0 + ROOM.z1) / 2]} s={[0.12, H, ROOM.z1 - ROOM.z0]} m={m.foam} cast={false} />
    <Box p={[ROOM.x1 + 0.06, H / 2, (ROOM.z0 + ROOM.z1) / 2]} s={[0.12, H, ROOM.z1 - ROOM.z0]} m={m.foam} cast={false} />
    <Box p={[ROOM.x0 + 0.55, 1.6, ROOM.z0 + 0.05]} s={[1.0, 2.4, 0.1]} m={m.foamBack} cast={false} />
    <Box p={[ROOM.x1 - 0.55, 1.6, ROOM.z0 + 0.05]} s={[1.0, 2.4, 0.1]} m={m.foamBack} cast={false} />
    <Box p={[-2.6, 2.62, ROOM.z0 + 0.06]} s={[1.0, 0.7, 0.1]} m={m.foamBack} cast={false} />
    <Box p={[2.6, 2.62, ROOM.z0 + 0.06]} s={[1.0, 0.7, 0.1]} m={m.foamBack} cast={false} />
    <Box p={[0, H + 0.05, (ROOM.z0 + ROOM.z1) / 2]} s={[W + 0.4, 0.1, ROOM.z1 - ROOM.z0]} m={m.ceiling} cast={false} />
    <Box p={[0, H - 0.07, ROOM.z0 + 0.1]} s={[W, 0.14, 0.16]} m={m.frame} cast={false} />
    {/* warm light pool on the wall behind the four, a cool rim at the top */}
    <mesh position={[0, 1.25, ROOM.z0 + 0.12]} material={m.warmGlow} scale={[5.2, 2.4, 1]}><planeGeometry args={[1, 1]} /></mesh>
    <mesh position={[0, 2.55, ROOM.z0 + 0.13]} material={m.coolGlow} scale={[6.4, 0.9, 1]}><planeGeometry args={[1, 1]} /></mesh>

    {/* ===== sofa ===== */}
    <Box p={[0, SOFA.h / 2 - 0.03, sz]} s={[sw, SOFA.h - 0.06, SOFA.d]} m={m.sofa} />
    <Box p={[0, SOFA.h - 0.03, sz + 0.02]} s={[sw - 0.24, 0.07, SOFA.d - 0.06]} m={m.sofaSeat} />
    <Box p={[0, 0.66, SOFA.zf - SOFA.d + 0.08]} s={[sw, 0.5, 0.16]} m={m.sofa} />
    {[SOFA.x0 + 0.08, SOFA.x1 - 0.08].map((x) => <Box key={x} p={[x, 0.32, sz]} s={[0.16, 0.64, SOFA.d]} m={m.sofaArm} />)}
    <Box p={[-1.32, 0.66, SOFA.zf - SOFA.d + 0.22]} s={[0.3, 0.3, 0.1]} r={[-0.2, 0.25, 0.1]} m={m.pillow[0]} />
    <Box p={[1.32, 0.66, SOFA.zf - SOFA.d + 0.22]} s={[0.3, 0.3, 0.1]} r={[-0.2, -0.25, -0.1]} m={m.pillow[1]} />

    {/* ===== table ===== */}
    <group position={[tx0, 0, tz0]}>
      <Box p={[0, ty - 0.03, 0]} s={[tw, 0.06, td]} m={m.pine} />
      <Box p={[0, ty - 0.1, 0]} s={[tw - 0.08, 0.08, td - 0.08]} m={m.white} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz2], i) => <Box key={i} p={[sx * (tw / 2 - 0.06), (ty - 0.12) / 2, sz2 * (td / 2 - 0.06)]} s={[0.06, ty - 0.12, 0.06]} m={m.white} />)}
      <Box p={[0, 0.08, 0]} s={[tw - 0.12, 0.04, 0.04]} m={m.white} />
      <Mug m={m} p={[-0.78, ty, -0.1]} /><Mug m={m} p={[-0.28, ty, -0.16]} /><Mug m={m} p={[0.26, ty, -0.14]} /><Mug m={m} p={[0.74, ty, -0.08]} />
      <Bowl m={m} p={[-0.52, ty, 0.08]} /><Bowl m={m} p={[0.02, ty, 0.06]} /><Bowl m={m} p={[0.5, ty, 0.1]} />
      <Cyl p={[0.84, ty + 0.065, 0.12]} r={0.036} h={0.13} m={m.can} /><Cyl p={[0.84, ty + 0.135, 0.12]} r={0.026} h={0.012} m={m.canTop} />
      <Cyl p={[-0.08, ty + 0.06, -0.2]} r={0.03} h={0.12} m={m.bottle} /><Cyl p={[-0.08, ty + 0.13, -0.2]} r={0.02} h={0.025} m={m.cap} />
    </group>
  </>);
};

/** camera-facing comic cards. Depth-ignoring ones go to the engine Overlay (drawn after the lens blur, always sharp) */
export const P4Fx: React.FC<{m: Pod4Mats; cam: THREE.Vector3; fx: FxItem[]}> = ({m, cam, fx}) => {
  const top = (e: FxItem) => !e.behind && (m.fx[e.id] as THREE.MeshBasicMaterial).depthTest === false;
  const bill = (e: FxItem, i: number) => { const [w, h] = FX_SIZE[e.id], s = e.s ?? 1;
    return <Bill key={'fx' + i} p={e.p} m={m.fx[e.id]} w={w * s} h={h * s} cam={cam} k={e.k} rz={e.rz ?? 0} ro={e.behind ? -1 : (e.ro ?? 40 + i)} />; };
  return (<>
    <Overlay>{fx.map((e, i) => top(e) ? bill(e, i) : null)}</Overlay>
    {fx.map((e, i) => top(e) ? null : bill(e, i))}
  </>);
};

type B = [number, number, number, number, number, number, string];
/** checker boxes: walls and the low table (the sofa is where people sit, so it is not a solid) */
export function pod4Solids(): B[] {
  return [
    [ROOM.x0 - 0.2, ROOM.x1 + 0.2, 0, ROOM.h, ROOM.z0 - 0.2, ROOM.z0, 'studio back wall'],
    [ROOM.x0 - 0.2, ROOM.x0, 0, ROOM.h, ROOM.z0, ROOM.z1, 'studio wall left'], [ROOM.x1, ROOM.x1 + 0.2, 0, ROOM.h, ROOM.z0, ROOM.z1, 'studio wall right'],
    [TABLE.x0, TABLE.x1, 0, TABLE.h, TABLE.z0, TABLE.z1, 'coffee table'],
  ];
}
export const pod4LogicSolids = (): B[] => pod4Solids();
