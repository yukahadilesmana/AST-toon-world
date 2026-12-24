// ENGINE kit "konter": a kampung street with Bang Iwan's phone-credit shop (konter pulsa) and its crocodile, a city highway under a
// flyover, and a house terrace (made for "Konter Pulsa Buaya Bang Iwan BI", 2026-12-15).
//   STREET  x -28..30: asphalt kampung road along x (z -1.2..3.2), a tiled teras strip, a back row of colourful one-storey houses
//           (fronts at z = -3) and, at KX, the KONTER BANG IWAN shop: open front, big yellow sign, striped canopy, PULSA / KUOTA
//           posters, shelves of phone boxes, a glass display counter (etalase) full of phones. A big CROCODILE lies on the teras in
//           front of the counter (jaw opens via CrocP.open). Electric poles + cables, a parked scooter.
//   HIGHWAY x 40..170 (centre HX): a 4-lane city road along x with dashed lanes, a yellow-black median, guard rails, street lights,
//           a flyover (deck at y 6.5, z -14) with painted pillars, colourful city blocks behind, traffic in both directions.
//   TERAS   x 190..210 (centre TX): a house terrace - white tile wainscot, teal wall, orange wooden door, barred window, a green
//           monobloc chair (TCHAIR) with a side table (sweet tea), big potted plants, a hanging bird cage.
//   MOTO    lime-green sport motorbike (fairing, windscreen, tank, black seat, chrome exhaust); bikeSeat() = rider position (sit: true).
//   FX      camera-facing comic cards (FxItem): ? marks, KONTER! burst with a phone, SET!, BUAYA!!, SNAP!, lightning bolts, WUSSS!,
//           dust puffs, speed streaks, sweat, anger mark, ?!, a thought bubble with a crocodile, sparkles.
// Ground y = 0, the camera side is +z. All story state comes in KonterState (a pure function of the frame, set in stage.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {Overlay} from '../../render/overlay';
import type {V3} from '../../core/clock';

// ---------- layout ----------
export const KX = 3.4;                                   // centre of the konter
export const KONTER = {x0: KX - 2.5, x1: KX + 2.5, zFront: -3.0, zBack: -7.4, h: 3.0};
export const COUNTER = {x0: KX - 1.9, x1: KX + 1.9, z0: -3.62, z1: -3.08, h: 0.64};   // people are ~1.35 m: chest height
export const ROAD = {z0: -1.2, z1: 3.2};
export const HX = 105;                                   // highway centre
export const LANES = {out: 3.4, in: 1.2, opIn: -1.2, opOut: -3.3};
export const TX = 200;                                   // terrace centre
export const TCHAIR: V3 = [TX, 0, -1.35];
const HOUSE_X = [...Array.from({length: 15}, (_, k) => -1.4 - 4.6 * (14 - k)), 8.4, 13.0, 17.6, 22.2, 26.8, 31.4, 36.0];   // -65.8 .. -1.4 | 8.4 .. 36
const PAL = ['#ff8fb0', '#5fb0ff', '#ffd23a', '#b48aff', '#3fc8b8', '#ff9a4a', '#8ad84a', '#ff6f8f', '#5fd8e8', '#ffb03a', '#9a8aff'];
const TRIMS = ['#ffffff', '#ffe066', '#2f8f5a', '#ffe066', '#ffffff', '#2f6fd0', '#7a3bd0', '#ffffff', '#e2312b', '#2f6fd0', '#ffffff'];
const HOUSE_COL = HOUSE_X.map((_, i) => PAL[(i * 4 + 3) % PAL.length]), HOUSE_TRIM = HOUSE_X.map((_, i) => TRIMS[(i * 4 + 3) % TRIMS.length]);
const STREET = {x0: -72, x1: 42};
const POLES = [-58, -40, -24, -9.5, 10.6, 28];

export type FxId = 'q' | 'konter' | 'set' | 'buaya' | 'snap' | 'bolt' | 'wuss' | 'dust' | 'speed' | 'sweat' | 'marah' | 'qx' | 'think' | 'star';
export const FX_SIZE: Record<FxId, [number, number]> = {
  q: [0.24, 0.24], konter: [1.0, 0.6], set: [0.7, 0.42], buaya: [1.2, 0.68], snap: [0.8, 0.34], bolt: [0.34, 0.6], wuss: [0.95, 0.52],
  dust: [0.5, 0.36], speed: [1.1, 0.4], sweat: [0.06, 0.08], marah: [0.26, 0.26], qx: [0.36, 0.3], think: [1.0, 0.84], star: [0.3, 0.3],
};
export type FxItem = {id: FxId; p: V3; k: number; s?: number; rz?: number; ro?: number; behind?: boolean; fl?: boolean};
/** motorbike: centre between the wheels on the ground, yaw ry (0 = facing +x), lean (rad), wheel spin (rad), headlight on */
export type MotoP = {p: V3; ry: number; lean?: number; spin?: number};
/** crocodile: belly centre on the ground, yaw ry (0 = head toward +x), jaw open 0..1, tail sway 0..1, size s (1 = 3.4 m) */
export type CrocP = {p: V3; ry: number; open: number; tail?: number; s?: number; blink?: boolean};
export type KonterState = {moto: MotoP | null; croc: CrocP | null; fx: FxItem[]; traffic: number};
export const KONTER0 = (): KonterState => ({moto: null, croc: null, fx: [], traffic: 0});
/** rider position (sit: true puts the hips 0.5 m above p[1]) for a bike */
export const MOTO_S = 0.85;   // the bike is scaled to the ~1.35 m toon people
export function bikeSeat(m: MotoP, dx = -0.08): V3 { const d = dx * MOTO_S; return [m.p[0] + Math.cos(m.ry) * d, m.p[1] + 0.89 * MOTO_S - 0.5, m.p[2] - Math.sin(m.ry) * d]; }
/** world point of the crocodile's snout tip / head (for cards and the camera) */
export function crocHead(c: CrocP, ahead = 1.68): V3 { const s = (c.s ?? 1) * 0.76; return [c.p[0] + Math.cos(c.ry) * ahead * s, c.p[1] + 0.3 * s, c.p[2] - Math.sin(c.ry) * ahead * s]; }

// ---------- canvas helpers ----------
let SS = 1;
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.round(w * SS); c.height = Math.round(h * SS); const g = c.getContext('2d')!; if (SS !== 1) g.scale(SS, SS); return [c, g] as const; };
const hi = <T,>(s: number, draw: () => T): T => { const o = SS; SS = s; try { return draw(); } finally { SS = o; } };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 91; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
function rrect(g: G2, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function fitFont(g: G2, t: string, fs: number, maxW: number) { g.font = `${fs}px ${FONT}`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `${fs}px ${FONT}`; } return fs; }
function outlined(g: G2, t: string, x: number, y: number, fs: number, fill: string, stroke: string, lw = 0.2) { g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = fs * lw; g.strokeStyle = stroke; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); }
function ink(g: G2, w: number) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
function fillInk(g: G2, col: string, w: number) { g.fillStyle = col; g.fill(); ink(g, w); }

// ---------- world textures ----------
function drawAsphalt() { const [c, g] = cv(512, 512); g.fillStyle = '#5a5c6c'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; g.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 3, 2 + rnd() * 3); }
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(30,30,40,.18)'; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 30 + rnd() * 60, 12 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); }
  return c; }
function drawConcrete() { const [c, g] = cv(512, 512); g.fillStyle = '#d8cfbe'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '90,80,70' : '255,250,240'},${0.05 + rnd() * 0.07})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 6 + rnd() * 28, 4 + rnd() * 14, rnd() * 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(60,52,44,.3)'; for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 3, 512); for (let y = 0; y < 512; y += 128) g.fillRect(0, y, 512, 3);
  return c; }
function drawTile(a: string, b: string, grout: string) { const [c, g] = cv(256, 256); for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { g.fillStyle = (r + k) % 2 ? a : b; g.fillRect(k * 64, r * 64, 64, 64); }
  g.strokeStyle = grout; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.25)'; for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) g.fillRect(k * 64 + 8, r * 64 + 8, 20, 6); return c; }
function drawTiles() { const [c, g] = cv(256, 256); g.fillStyle = '#c8482a'; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) { const y = r * 32; g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y + 26, 256, 6);
    for (let k = 0; k < 8; k++) { const x = k * 32 + (r % 2) * 16; g.beginPath(); g.ellipse(x + 16, y + 20, 15, 12, 0, 0, Math.PI); g.fillStyle = 'rgba(255,220,180,.22)'; g.fill(); g.fillStyle = 'rgba(60,10,0,.3)'; g.fillRect(x, y, 2, 28); } }
  const d = g.getImageData(0, 0, c.width, c.height); for (let i = 0; i < d.data.length; i += 4) { const v = (d.data[i] + d.data[i + 1] + d.data[i + 2]) / 3 / 140; d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.min(255, v * 230); } g.putImageData(d, 0, 0);
  return c; }
function drawWall() { const [c, g] = cv(256, 256); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(0,0,0,${0.02 + rnd() * 0.05})`; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 8 + rnd() * 26, 5 + rnd() * 14, rnd() * 3, 0, 7); g.fill(); }
  const v = g.createLinearGradient(0, 200, 0, 256); v.addColorStop(0, 'rgba(60,40,30,0)'); v.addColorStop(1, 'rgba(60,40,30,.28)'); g.fillStyle = v; g.fillRect(0, 200, 256, 56); return c; }
function drawDoor(col: string) { const [c, g] = cv(128, 256); g.fillStyle = col; g.fillRect(0, 0, 128, 256);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 5; g.strokeRect(16, 16, 96, 100); g.strokeRect(16, 134, 96, 106);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(22, 22, 84, 12);
  g.beginPath(); g.arc(104, 128, 8, 0, 7); g.fillStyle = '#f2c230'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); return c; }
function drawWindow(curtain: string) { const [c, g] = cv(256, 192); const v = g.createLinearGradient(0, 0, 0, 192); v.addColorStop(0, '#2a3a5a'); v.addColorStop(1, '#4a6a8a'); g.fillStyle = v; g.fillRect(0, 0, 256, 192);
  g.fillStyle = '#ffe9a8'; g.fillRect(14, 12, 104, 76); g.fillStyle = curtain; g.fillRect(14, 12, 30, 168); g.fillRect(212, 12, 30, 168);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(60, 12); g.lineTo(110, 12); g.lineTo(60, 90); g.closePath(); g.fill();
  g.fillStyle = '#2a2a30'; for (let x = 30; x < 256; x += 34) g.fillRect(x, 0, 8, 192); g.fillRect(0, 90, 256, 8);
  g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 246, 182); return c; }
function drawSign(t: string, bg: string, fg: string, w: number, h: number, border: string, sub?: string) { const [c, g] = cv(w, h); g.fillStyle = bg; rrect(g, 0, 0, w, h, h * 0.1); g.fill();
  g.strokeStyle = border; g.lineWidth = h * 0.06; rrect(g, h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1, h * 0.08); g.stroke();
  if (sub) { outlined(g, t, w / 2, h * 0.4, fitFont(g, t, h * 0.48, w * 0.88), fg, INK, 0.12); outlined(g, sub, w / 2, h * 0.8, fitFont(g, sub, h * 0.2, w * 0.8), '#ffffff', INK, 0.16); }
  else outlined(g, t, w / 2, h / 2 + 4, fitFont(g, t, h * 0.56, w * 0.86), fg, INK, 0.12);
  return c; }
function drawPoster(t1: string, t2: string, bg: string, fg: string) { const [c, g] = cv(256, 360); g.fillStyle = bg; g.fillRect(0, 0, 256, 360);
  g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(128, 180); g.arc(128, 180, 300, i * 1.05, i * 1.05 + 0.5); g.closePath(); g.fill(); }
  outlined(g, t1, 128, 110, fitFont(g, t1, 70, 220), fg, INK, 0.16); outlined(g, t2, 128, 230, fitFont(g, t2, 86, 230), '#ffffff', INK, 0.16);
  g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 246, 350); return c; }
function drawStripes(a: string, b: string) { const [c, g] = cv(256, 64); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 32, 0, 32, 64); } return c; }
function drawScales() { const [c, g] = cv(256, 256); g.fillStyle = '#4f9a2e'; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 10; r++) for (let k = 0; k < 10; k++) { const x = k * 26 + (r % 2) * 13, y = r * 26; rrect(g, x + 2, y + 2, 22, 22, 6); g.fillStyle = (r + k) % 3 ? '#5aa83a' : '#3f8a26'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(20,50,10,.55)'; g.stroke(); }
  for (let i = 0; i < 20; i++) { g.fillStyle = 'rgba(140,210,80,.35)'; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 4 + rnd() * 6, 0, 7); g.fill(); } return c; }
function drawBelly() { const [c, g] = cv(128, 128); g.fillStyle = '#f2e2a0'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(150,120,50,.45)'; g.lineWidth = 3; for (let y = 8; y < 128; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } return c; }
function drawScreen(i: number) { const [c, g] = cv(64, 128); const cols = [['#3fa8ff', '#7a5ae0'], ['#ff5f96', '#ffd23a'], ['#3fe0c8', '#2f6fd0'], ['#ff8a3d', '#e2312b']][i % 4];
  const v = g.createLinearGradient(0, 0, 64, 128); v.addColorStop(0, cols[0]); v.addColorStop(1, cols[1]); g.fillStyle = v; g.fillRect(0, 0, 64, 128);
  g.fillStyle = 'rgba(255,255,255,.55)'; for (let y = 24; y < 110; y += 22) for (let x = 8; x < 56; x += 16) g.fillRect(x, y, 10, 10); return c; }
function drawCity() { const [c, g] = cv(256, 512); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 512);
  for (let y = 16; y < 512; y += 40) for (let x = 14; x < 256; x += 40) { g.fillStyle = rnd() > 0.72 ? 'rgba(255,214,120,.95)' : 'rgba(40,60,100,.55)'; g.fillRect(x, y, 24, 24); } return c; }
function drawGrass(flowers = false) { const [c, g] = cv(256, 256); g.fillStyle = '#5ac85a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(30,120,40,.35)' : 'rgba(180,240,120,.3)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 7); }
  if (flowers) for (let i = 0; i < 46; i++) { const x = rnd() * 256, y = rnd() * 256, col = ['#ffd23a', '#ff5f96', '#ffffff', '#ff8a3d', '#b48aff'][i % 5];
    for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 3.2, y + Math.sin(k * 1.26) * 3.2, 2.6, 0, 7); g.fillStyle = col; g.fill(); }
    g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fillStyle = '#ff8a3d'; g.fill(); }
  return c; }
function drawHazard() { const [c, g] = cv(256, 64); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#1e1c22'; for (let x = -64; x < 256; x += 48) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 24, 64); g.lineTo(x + 64, 0); g.lineTo(x + 40, 0); g.closePath(); g.fill(); } return c; }

// ---------- FX cards ----------
function drawQ() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 12); outlined(g, '?', 128, 136, 170, '#ffffff', INK, 0.14); return c; }
function burstPath(g: G2, w: number, h: number, n = 14) { g.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.66 : 0.98 - 0.08 * ((i * 7) % 3); g.lineTo(w / 2 + Math.cos(a) * r * w * 0.48, h / 2 + Math.sin(a) * r * h * 0.48); } g.closePath(); }
function drawBurst(t: string, fill: string, burst: string, w = 720, h = 420, inner?: string) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  burstPath(g, w, h); g.fillStyle = burst; g.fill(); ink(g, 12);
  if (inner) { g.save(); g.translate(w / 2, h / 2); g.scale(0.8, 0.78); g.translate(-w / 2, -h / 2); burstPath(g, w, h); g.fillStyle = inner; g.fill(); g.restore(); }
  const fs = fitFont(g, t, h * 0.36, w * 0.64); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.08); outlined(g, t, 0, 0, fs, fill, INK, 0.22); g.restore(); return c; }
function phoneIcon(g: G2, x: number, y: number, s: number) { rrect(g, x - 34 * s, y - 60 * s, 68 * s, 120 * s, 12 * s); fillInk(g, '#1e1c24', 6 * s);
  rrect(g, x - 26 * s, y - 48 * s, 52 * s, 90 * s, 6 * s); const v = g.createLinearGradient(0, y - 48 * s, 0, y + 42 * s); v.addColorStop(0, '#3fe0c8'); v.addColorStop(1, '#2f6fd0'); g.fillStyle = v; g.fill();
  for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + 44 * s, y - 56 * s, (14 + k * 14) * s, -1.0, 0.2); g.lineWidth = 7 * s; g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.stroke(); } }
function drawKonter() { const [c, g] = cv(760, 460); g.clearRect(0, 0, 760, 460);
  burstPath(g, 760, 460); g.fillStyle = '#2f8fe8'; g.fill(); ink(g, 12);
  phoneIcon(g, 150, 230, 1.25);
  const fs = fitFont(g, 'KONTER!', 140, 440); g.save(); g.translate(440, 230); g.rotate(-0.07); outlined(g, 'KONTER!', 0, 0, fs, '#ffd23a', INK, 0.22); g.restore(); return c; }
function drawBuaya() { const [c, g] = cv(840, 480); g.clearRect(0, 0, 840, 480);
  burstPath(g, 840, 480, 16); g.fillStyle = '#e2312b'; g.fill(); ink(g, 14);
  g.save(); g.translate(420, 240); g.scale(0.82, 0.8); g.translate(-420, -240); burstPath(g, 840, 480, 16); g.fillStyle = '#ffd23a'; g.fill(); g.restore();
  const fs = fitFont(g, 'BUAYA!!', 170, 640); g.save(); g.translate(420, 244); g.rotate(-0.07); outlined(g, 'BUAYA!!', 0, 0, fs, '#3fae3a', INK, 0.24); g.restore(); return c; }
function drawText(t: string, fill: string, w = 760, h = 320, rot = -0.06) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  const fs = fitFont(g, t, h * 0.64, w * 0.92); g.save(); g.translate(w / 2, h / 2); g.rotate(rot); outlined(g, t, 0, 0, fs, fill, INK, 0.24); g.restore(); return c; }
function drawBolt() { const [c, g] = cv(240, 420); g.clearRect(0, 0, 240, 420);
  g.beginPath(); g.moveTo(150, 10); g.lineTo(40, 230); g.lineTo(112, 230); g.lineTo(70, 410); g.lineTo(210, 160); g.lineTo(132, 160); g.lineTo(190, 10); g.closePath();
  g.fillStyle = '#ffe84a'; g.fill(); ink(g, 12); g.beginPath(); g.moveTo(152, 34); g.lineTo(82, 190); g.lineTo(104, 190); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); return c; }
function drawDust() { const [c, g] = cv(400, 290); g.clearRect(0, 0, 400, 290);
  for (const [x, y, r] of [[120, 170, 90], [220, 140, 100], [300, 180, 80], [180, 210, 70], [270, 220, 64]] as const) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#eadcc4'; g.fill(); }
  for (const [x, y, r] of [[120, 170, 90], [220, 140, 100], [300, 180, 80]] as const) { g.beginPath(); g.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.9); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); }
  g.fillStyle = 'rgba(160,130,100,.35)'; for (const [x, y, r] of [[230, 200, 60], [140, 200, 50]] as const) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return c; }
function drawSpeed() { const [c, g] = cv(880, 320); g.clearRect(0, 0, 880, 320);
  for (const [y, x0, x1, w] of [[60, 120, 820, 18], [120, 40, 700, 12], [170, 200, 860, 22], [230, 80, 640, 14], [280, 260, 800, 10]] as const) {
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.lineCap = 'round'; g.lineWidth = w + 8; g.strokeStyle = INK; g.stroke(); g.lineWidth = w; g.strokeStyle = '#ffffff'; g.stroke(); } return c; }
function drawSweat() { const [c, g] = cv(64, 88); g.clearRect(0, 0, 64, 88); g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(58, 48, 50, 64); g.quadraticCurveTo(32, 84, 14, 64); g.quadraticCurveTo(6, 48, 32, 4); g.closePath();
  g.fillStyle = '#c8f0ff'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); return c; }
function drawMarah() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256);
  for (const [a, b] of [[0, 1], [Math.PI / 2, 1], [Math.PI, 1], [Math.PI * 1.5, 1]] as const) { g.save(); g.translate(128, 128); g.rotate(a + Math.PI / 4); g.beginPath(); g.moveTo(18, -16); g.quadraticCurveTo(70, -30 * b, 96, 0); g.quadraticCurveTo(70, 30 * b, 18, 16); g.closePath(); g.fillStyle = '#e2312b'; g.fill(); ink(g, 9); g.restore(); }
  return c; }
function drawQX() { const [c, g] = cv(360, 300); g.clearRect(0, 0, 360, 300); outlined(g, '?!', 180, 156, 230, '#ff3d3d', INK, 0.16); return c; }
function drawThink() { const [c, g] = cv(800, 670); g.clearRect(0, 0, 800, 670);
  for (const [x, y, r] of [[110, 630, 20], [160, 580, 30]] as const) { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, '#ffffff', 7); }
  g.beginPath(); const N = 16; for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2; const rx = 360 + 18 * Math.sin(i * 2.3), ry = 250 + 14 * Math.cos(i * 1.7); g.lineTo(420 + Math.cos(a) * rx, 280 + Math.sin(a) * ry); }
  g.closePath(); fillInk(g, '#f4fff0', 12);
  // the crocodile on the shop steps, jaws wide
  g.save(); g.translate(420, 300);
  g.beginPath(); g.ellipse(-60, 50, 210, 56, 0, 0, 7); fillInk(g, '#4f9a2e', 8);   // body
  g.beginPath(); g.moveTo(-250, 40); g.quadraticCurveTo(-330, 70, -300, 120); g.quadraticCurveTo(-250, 80, -200, 80); g.closePath(); fillInk(g, '#4f9a2e', 8);   // tail
  for (let x = -220; x < 120; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 14, -24); g.lineTo(x + 28, 0); g.closePath(); fillInk(g, '#3f8a26', 5); }
  g.beginPath(); g.moveTo(110, 40); g.lineTo(300, 20); g.lineTo(300, 54); g.lineTo(110, 80); g.closePath(); fillInk(g, '#4f9a2e', 8);   // lower jaw
  g.beginPath(); g.moveTo(100, 20); g.lineTo(290, -120); g.lineTo(316, -90); g.lineTo(130, 46); g.closePath(); fillInk(g, '#5aa83a', 8);   // upper jaw (wide open)
  g.beginPath(); g.moveTo(120, 40); g.lineTo(290, -100); g.lineTo(296, 26); g.closePath(); g.fillStyle = '#ff7a9a'; g.fill();
  for (let k = 0; k < 6; k++) { const u = k / 6; g.beginPath(); const ux = 140 + u * 150, uy = 14 - u * 118; g.moveTo(ux, uy); g.lineTo(ux + 10, uy + 26); g.lineTo(ux + 20, uy - 6); g.closePath(); fillInk(g, '#ffffff', 3);
    const lx = 140 + u * 150, ly = 50 - u * 22; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 10, ly - 24); g.lineTo(lx + 20, ly + 2); g.closePath(); fillInk(g, '#ffffff', 3); }
  g.beginPath(); g.arc(110, -14, 22, 0, 7); fillInk(g, '#ffd23a', 6); g.fillStyle = INK; g.fillRect(106, -32, 8, 36);
  g.restore();
  outlined(g, 'DI DEPAN?!', 420, 470, 62, '#e2312b', '#ffffff', 0.16); return c; }
function drawStar() { const [c, g] = cv(128, 128); g.clearRect(0, 0, 128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,220,.95)'); v.addColorStop(0.3, 'rgba(255,240,160,.35)'); v.addColorStop(1, 'rgba(255,240,160,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#fffbe0'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 7 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); return c; }

export type KonterMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const fxm = (c: HTMLCanvasElement, top = true) => basic({map: clamp(c), transparent: true, depthWrite: false, depthTest: !top, side: THREE.DoubleSide});
  const card = (s: number, draw: () => HTMLCanvasElement, top = true) => fxm(hi(s, draw), top);
  const wallT = tx(drawWall(), 2, 1), tileT = tx(drawTiles(), 3, 2);
  const wallM = new Map<string, THREE.Material>(), roofM = new Map<string, THREE.Material>(), plain = new Map<string, THREE.Material>(), doorM = new Map<string, THREE.Material>();
  const memo = (m: Map<string, THREE.Material>, k: string, mk: () => THREE.Material) => { if (!m.has(k)) m.set(k, mk()); return m.get(k)!; };
  const scalesT = tx(drawScales(), 3, 1);
  const glass = toon({color: '#bfe8ff', transparent: true, opacity: 0.3, depthWrite: false});
  const fx: Record<FxId, THREE.Material> = {
    q: card(4, drawQ), konter: card(3, drawKonter), set: card(3, () => drawBurst('SET!', '#ffffff', '#7a5ae0', 720, 420, '#9a7af0')),
    buaya: card(3, drawBuaya), snap: card(3, () => drawText('SNAP!', '#ffffff', 760, 320, -0.1)), bolt: card(3, drawBolt),
    wuss: card(3, () => drawBurst('WUSSS!', '#ffffff', '#ff8a3d', 760, 420, '#ffb03a')), dust: card(2, drawDust, false), speed: card(2, drawSpeed),
    sweat: card(3, drawSweat), marah: card(3, drawMarah), qx: card(3, drawQX), think: card(2.5, drawThink),
    star: new THREE.MeshBasicMaterial({map: tx(drawStar()), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}),
  };
  return {
    wall: (c: string) => memo(wallM, c, () => toon({map: wallT, color: c})), roof: (c: string) => memo(roofM, c, () => toon({map: tileT, color: c})),
    col: (c: string) => memo(plain, c, () => toon({color: c})), door: (c: string) => memo(doorM, c, () => toon({map: clamp(drawDoor(c))})),
    gloss: (c: string) => memo(plain, 'g' + c, () => toon({color: c}, 1)),
    glow: (c: string) => memo(plain, 'e' + c, () => basic({color: c})),
    asphalt: toon({map: tx(drawAsphalt(), 28, 1)}), asphaltH: toon({map: tx(drawAsphalt(), 40, 3)}), concrete: toon({map: tx(drawConcrete(), 32, 1)}),
    terra: toon({map: tx(drawTile('#e8865a', '#f2a070', '#a85a3a'), 3, 1)}), floorTile: toon({map: tx(drawTile('#ffffff', '#dfe8f2', '#9ab0c8'), 3, 3)}),
    teras: toon({map: tx(drawTile('#ffffff', '#eef0f4', '#b0b8c8'), 6, 4)}), wains: toon({map: tx(drawTile('#ffffff', '#f4f6fa', '#a8b4c4'), 6, 1)}),
    grass: toon({map: tx(drawGrass(), 12, 6)}), meadow: toon({map: tx(drawGrass(true), 26, 3)}), water: toon({color: '#3fb8e8'}, 1), city: (c: string) => memo(plain, 'c' + c, () => toon({map: tx(drawCity(), 2, 3), color: c})),
    window: toon({map: clamp(drawWindow('#ff8fb0'))}), windowT: toon({map: clamp(drawWindow('#ffd23a'))}),
    sign: toon({map: clamp(hi(2, () => drawSign('KONTER BANG IWAN', '#ffd23a', '#e2312b', 1024, 220, '#2f6fd0', 'PULSA  •  KUOTA  •  HP  •  AKSESORIS')))}),
    sub: toon({map: clamp(drawSign('ISI PULSA DI SINI', '#2f6fd0', '#ffffff', 768, 140, '#ffd23a'))}),
    posters: [toon({map: clamp(drawPoster('PULSA', 'MURAH!', '#e2312b', '#ffd23a'))}), toon({map: clamp(drawPoster('KUOTA', '50GB', '#7a5ae0', '#3fe0c8'))}),
      toon({map: clamp(drawPoster('SERVICE', 'HP', '#2fae5a', '#ffffff'))}), toon({map: clamp(drawPoster('VOUCHER', 'GAME', '#ff8a3d', '#ffffff'))})],
    awning: toon({map: tx(drawStripes('#e2312b', '#ffffff'), 4, 1)}), hazard: toon({map: tx(drawHazard(), 60, 1)}),
    screens: [0, 1, 2, 3].map((i) => basic({map: clamp(drawScreen(i))})),
    glass, croc: toon({map: scalesT}), crocD: toon({color: '#3f7a26'}), belly: toon({map: tx(drawBelly())}), mouth: toon({color: '#ff7a8a'}), tooth: toon({color: '#fffdf2'}),
    eye: toon({color: '#ffd23a'}), pupil: toon({color: '#141218'}),
    fx,
  };
}
export const useKonterMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number}> = ({p, r, h, m, rr, r3, seg = 16}) => (
  <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rr ?? r, r, h, seg]} /></mesh>);
const Ball: React.FC<{p: V3; r: number; m: THREE.Material; s?: V3; r3?: V3}> = ({p, r, m, s, r3}) => (
  <mesh position={p} rotation={r3} scale={s ? [s[0] * r, s[1] * r, s[2] * r] : [r, r, r]} material={m} castShadow receiveShadow><sphereGeometry args={[1, 20, 14]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number}> = ({p, s, m, r, ro}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow renderOrder={ro}><planeGeometry args={s} /></mesh>);
const Cone: React.FC<{p: V3; r: number; h: number; m: THREE.Material; r3?: V3; seg?: number}> = ({p, r, h, m, r3, seg = 6}) => (
  <mesh position={p} rotation={r3} material={m} castShadow><coneGeometry args={[r, h, seg]} /></mesh>);
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);
const Roof: React.FC<{p: V3; w: number; d: number; h: number; m: THREE.Material}> = ({p, w, d, h, m}) => {
  const geo = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: w, bevelEnabled: false}); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); return g; }, [w, d, h]);
  return <mesh position={p} geometry={geo} material={m} castShadow receiveShadow />;
};
const Wire: React.FC<{a: V3; b: V3; sag: number; m: THREE.Material; r?: number}> = ({a, b, sag, m, r = 0.016}) => {
  const geo = useMemo(() => { const mid = new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2);
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), mid, new THREE.Vector3(...b)); return new THREE.TubeGeometry(c, 20, r, 5, false); }, [a[0], a[1], a[2], b[0], b[1], b[2], sag, r]);
  return <mesh geometry={geo} material={m} />;
};

// ---------- pieces ----------
const House: React.FC<{m: KonterMats; i: number}> = ({m, i}) => {
  const x = HOUSE_X[i], col = HOUSE_COL[i], trim = HOUSE_TRIM[i], z = KONTER.zFront, D = 4, h = 2.7, w = 4.4, door = i % 2 ? 0.9 : -0.9, winX = x - door * 1.1;
  return (<group>
    <Box p={[x, h / 2, z - D / 2]} s={[w - 0.08, h, D]} m={m.wall(col)} />
    <Roof p={[x, h, z - D / 2]} w={w + 0.3} d={D + 1.4} h={1.2} m={m.roof(i % 3 ? '#c8482a' : '#a83a2a')} />
    <Box p={[x, h - 0.06, z + 0.02]} s={[w, 0.14, 0.08]} m={m.col(trim)} cast={false} />
    <Box p={[x + door, 1.04, z + 0.01]} s={[1.06, 2.1, 0.04]} m={m.col('#2a1d1a')} cast={false} />
    <mesh position={[x + door, 1.03, z + 0.04]} material={m.door(trim === '#ffffff' ? '#8a4a2a' : trim)}><planeGeometry args={[0.9, 2.0]} /></mesh>
    <Box p={[winX, 1.45, z + 0.02]} s={[1.24, 0.94, 0.05]} m={m.col(trim)} cast={false} />
    <mesh position={[winX, 1.45, z + 0.05]} material={i % 2 ? m.window : m.windowT}><planeGeometry args={[1.1, 0.82]} /></mesh>
    {[-1, 1].map((s) => { const px = x + s * (w / 2 - 0.35); return <group key={s} position={[px, 0, z + 0.45]}>
      <Cyl p={[0, 0.15, 0]} r={0.14} rr={0.18} h={0.3} m={m.col(s > 0 ? '#e86a2a' : '#2f8fd0')} />
      <Ball p={[0, 0.42, 0]} r={0.24} m={m.col('#2fae4a')} s={[1, 0.9, 1]} /><Ball p={[0.1, 0.55, 0.05]} r={0.14} m={m.col('#4ad05a')} /></group>; })}
  </group>);
};

/** Bang Iwan's shop: open front, sign, canopy, shelves, posters, the glass counter with phones */
const Konter: React.FC<{m: KonterMats}> = ({m}) => {
  const {x0, x1, zFront: zf, zBack: zb, h} = KONTER, d = zf - zb, cz = (zf + zb) / 2;
  const C = COUNTER, cx = (C.x0 + C.x1) / 2, cw = C.x1 - C.x0, czc = (C.z0 + C.z1) / 2, cd = C.z1 - C.z0;
  return (<group>
    {/* shell */}
    <Box p={[x0 + 0.06, h / 2, cz]} s={[0.12, h, d]} m={m.wall('#3fc8b8')} />
    <Box p={[x1 - 0.06, h / 2, cz]} s={[0.12, h, d]} m={m.wall('#3fc8b8')} />
    <Box p={[KX, h / 2, zb + 0.06]} s={[x1 - x0, h, 0.12]} m={m.wall('#3fd8c8')} />
    <Box p={[KX, h + 0.06, cz]} s={[x1 - x0 + 0.2, 0.12, d + 0.2]} m={m.col('#e8e2d6')} />
    <Box p={[KX, h - 0.18, zf + 0.02]} s={[x1 - x0, 0.36, 0.14]} m={m.col('#2f6fd0')} />
    <Plane p={[KX, 0.012, cz]} s={[x1 - x0 - 0.2, d]} m={m.floorTile} r={FLOOR} />
    <mesh position={[KX, h - 0.05, cz]} rotation={[Math.PI / 2, 0, 0]} material={m.col('#f4f0e8')}><planeGeometry args={[x1 - x0 - 0.2, d]} /></mesh>
    {/* lamp tubes */}
    {[-1, 1].map((s) => <Box key={s} p={[KX + s * 1.1, h - 0.1, cz]} s={[0.08, 0.06, 2.6]} m={m.glow('#fffbe8')} cast={false} />)}
    {/* sign board on the roof edge + side pillars */}
    <Box p={[KX, h + 0.62, zf + 0.06]} s={[x1 - x0 + 0.3, 1.1, 0.12]} m={m.col('#1e1c24')} />
    <mesh position={[KX, h + 0.62, zf + 0.13]} material={m.sign}><planeGeometry args={[x1 - x0 + 0.2, 1.0]} /></mesh>
    {[x0 - 0.05, x1 + 0.05].map((x) => <Box key={x} p={[x, h / 2 + 0.1, zf + 0.05]} s={[0.2, h + 0.2, 0.2]} m={m.col('#2f6fd0')} />)}
    {/* striped canopy + its small blue sign */}
    <group position={[KX, h - 0.36, zf + 0.02]} rotation={[0.42, 0, 0]}>
      <mesh position={[0, 0, 0.7]} rotation={[-Math.PI / 2, 0, 0]} material={m.awning} castShadow receiveShadow><planeGeometry args={[x1 - x0 + 0.3, 1.4]} /></mesh>
      <mesh position={[0, 0, 0.7]} rotation={[Math.PI / 2, 0, 0]} material={m.awning}><planeGeometry args={[x1 - x0 + 0.3, 1.4]} /></mesh>
      {Array.from({length: 11}, (_, i) => <mesh key={i} position={[-(x1 - x0 + 0.3) / 2 + 0.24 + i * 0.5, -0.01, 1.42]} rotation={[-0.42, 0, Math.PI]} material={i % 2 ? m.col('#ffffff') : m.col('#e2312b')}><coneGeometry args={[0.13, 0.2, 3]} /></mesh>)}
    </group>
    <mesh position={[KX, 1.98, zf + 1.34]} material={m.sub}><planeGeometry args={[2.0, 0.36]} /></mesh>
    {[-1, 1].map((s) => <Cyl key={s} p={[KX + s * 0.9, 2.12, zf + 1.3]} r={0.01} h={0.3} m={m.col('#2a2a30')} />)}
    {/* back wall: shelves of phone boxes, posters */}
    {[0.95, 1.45, 1.95].map((y, r) => <group key={y}>
      <Box p={[KX, y, zb + 0.3]} s={[3.4, 0.05, 0.4]} m={m.col('#ffffff')} />
      {Array.from({length: 12}, (_, i) => <Box key={i} p={[KX - 1.55 + i * 0.28, y + 0.13, zb + 0.3]} s={[0.2, 0.22, 0.12]} m={m.col(['#ff5f96', '#ffd23a', '#3fa8ff', '#ffffff', '#7a5ae0', '#3fe0c8', '#ff8a3d'][(i + r * 3) % 7])} cast={false} />)}
    </group>)}
    <mesh position={[KX - 1.95, 1.9, zb + 0.14]} material={m.posters[0]}><planeGeometry args={[0.6, 0.84]} /></mesh>
    <mesh position={[KX + 1.95, 1.9, zb + 0.14]} material={m.posters[1]}><planeGeometry args={[0.6, 0.84]} /></mesh>
    <mesh position={[x0 + 0.14, 1.7, zf - 0.9]} rotation={[0, Math.PI / 2, 0]} material={m.posters[2]}><planeGeometry args={[0.6, 0.84]} /></mesh>
    <mesh position={[x1 - 0.14, 1.7, zf - 0.9]} rotation={[0, -Math.PI / 2, 0]} material={m.posters[3]}><planeGeometry args={[0.6, 0.84]} /></mesh>
    {/* hanging voucher strips by the door */}
    {[x0 + 0.35, x1 - 0.35].map((x, k) => <group key={x}>{Array.from({length: 6}, (_, i) => <Box key={i} p={[x, 2.45 - i * 0.2, zf + 0.1]} s={[0.22, 0.16, 0.01]} m={m.col(['#ffd23a', '#ff5f96', '#3fa8ff', '#3fe0c8', '#ff8a3d', '#ffffff'][(i + k * 2) % 6])} cast={false} />)}</group>)}
    {/* glass display counter: steel frame, phones on two shelves, glass faces, phones on stands on top */}
    <Box p={[cx, 0.08, czc]} s={[cw, 0.16, cd]} m={m.gloss('#c8ccd6')} />
    <Box p={[cx, C.h - 0.02, czc]} s={[cw + 0.04, 0.04, cd + 0.04]} m={m.gloss('#c8ccd6')} />
    {[C.x0, cx, C.x1].map((x) => [C.z0, C.z1].map((z) => <Box key={x + ':' + z} p={[x, C.h / 2, z]} s={[0.04, C.h, 0.04]} m={m.gloss('#c8ccd6')} />))}
    {[0.24, 0.45].map((y, r) => <group key={y}>
      <Box p={[cx, y - 0.02, czc]} s={[cw - 0.08, 0.02, cd - 0.08]} m={m.col('#ffffff')} cast={false} />
      {Array.from({length: 10}, (_, i) => { const x = C.x0 + 0.24 + i * 0.37; return <group key={i} position={[x, y + 0.08, czc + 0.08]} rotation={[-0.5, 0, 0]}>
        <Box p={[0, 0, 0]} s={[0.12, 0.2, 0.016]} m={m.col('#1e1c24')} cast={false} />
        <mesh position={[0, 0, 0.0095]} material={m.screens[(i + r) % 4]}><planeGeometry args={[0.1, 0.17]} /></mesh></group>; })}
    </group>)}
    <mesh position={[cx, C.h / 2 + 0.05, C.z1 + 0.003]} material={m.glass} renderOrder={2}><planeGeometry args={[cw, C.h - 0.14]} /></mesh>
    <mesh position={[cx, C.h - 0.045, czc]} rotation={FLOOR} material={m.glass} renderOrder={2}><planeGeometry args={[cw, cd]} /></mesh>
    {[-1.3, -0.6, 0.8, 1.4].map((dx, i) => <group key={i} position={[cx + dx, C.h, czc - 0.06]} rotation={[-0.25, (i - 1.5) * 0.15, 0]}>
      <Box p={[0, 0.02, 0.04]} s={[0.1, 0.03, 0.1]} m={m.col('#2a2a30')} />
      <Box p={[0, 0.14, 0]} s={[0.13, 0.24, 0.016]} m={m.col('#1e1c24')} />
      <mesh position={[0, 0.14, 0.0095]} material={m.screens[(i + 2) % 4]}><planeGeometry args={[0.11, 0.21]} /></mesh></group>)}
    {/* a small cash box + a calculator */}
    <Box p={[cx + 0.2, C.h + 0.05, czc - 0.1]} s={[0.3, 0.1, 0.2]} m={m.col('#e2312b')} />
    {/* shop teras: terracotta tiles from the shop front to the gutter */}
    <Plane p={[KX, 0.015, (zf + ROAD.z0) / 2]} s={[x1 - x0 + 0.4, zf - ROAD.z0 + 0.02]} m={m.terra} r={FLOOR} ro={1} />
    <Box p={[KX, 0.05, ROAD.z0 - 0.04]} s={[x1 - x0 + 0.4, 0.1, 0.1]} m={m.col('#c8b8a0')} cast={false} />
  </group>);
};

/** lime-green sport motorbike, forward +x in local space */
export const Moto: React.FC<{m: KonterMats; b: MotoP; f: number}> = ({m, b, f}) => {
  const g1 = m.gloss('#3fd03a'), g2 = m.gloss('#1f8a2a'), blk = m.col('#1e1c22'), chrome = m.gloss('#d8dce4'), spin = b.spin ?? 0;
  const wheel = (x: number) => <group position={[x, 0.31, 0]} rotation={[0, 0, -spin]}>
    <mesh material={blk} castShadow><torusGeometry args={[0.26, 0.075, 10, 24]} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={m.col('#3a3a44')}><cylinderGeometry args={[0.2, 0.2, 0.05, 14]} /></mesh>
    {[0, 1, 2, 3, 4].map((k) => <Box key={k} p={[0, 0, 0]} s={[0.36, 0.035, 0.06]} r={[0, 0, (k * Math.PI) / 5]} m={g1} cast={false} />)}
    <Cyl p={[0, 0, 0]} r={0.05} h={0.12} m={chrome} r3={[Math.PI / 2, 0, 0]} seg={10} /></group>;
  void f;
  return (<group position={b.p} rotation={[0, b.ry, 0]} scale={MOTO_S}><group rotation={[b.lean ?? 0, 0, 0]}>
    {wheel(0.68)}{wheel(-0.66)}
    <Box p={[0.6, 0.56, 0]} s={[0.05, 0.62, 0.22]} r={[0, 0, -0.42]} m={chrome} />
    <Box p={[-0.36, 0.42, 0]} s={[0.62, 0.07, 0.16]} r={[0, 0, 0.2]} m={m.col('#2a2a30')} />
    <Box p={[0.02, 0.5, 0]} s={[0.84, 0.32, 0.28]} m={g1} />
    <Box p={[0.06, 0.4, 0.145]} s={[0.7, 0.05, 0.01]} m={m.col('#ffffff')} cast={false} />
    <Box p={[0.06, 0.4, -0.145]} s={[0.7, 0.05, 0.01]} m={m.col('#ffffff')} cast={false} />
    <Box p={[0.5, 0.8, 0]} s={[0.42, 0.34, 0.32]} r={[0, 0, -0.5]} m={g1} />
    <Box p={[0.6, 1.02, 0]} s={[0.28, 0.2, 0.26]} r={[0, 0, -0.95]} m={m.gloss('#3a4a66')} />
    <Box p={[0.72, 0.8, 0]} s={[0.06, 0.12, 0.2]} r={[0, 0, -0.5]} m={m.glow('#fff6c8')} cast={false} />
    <Ball p={[0.18, 0.84, 0]} r={0.2} s={[1.45, 0.75, 0.95]} m={g1} />
    <Box p={[0.2, 0.84, 0]} s={[0.24, 0.04, 0.3]} m={g2} cast={false} />
    <Box p={[-0.22, 0.85, 0]} s={[0.5, 0.08, 0.26]} m={blk} />
    <Box p={[-0.56, 0.9, 0]} s={[0.46, 0.14, 0.2]} r={[0, 0, 0.28]} m={g1} />
    <Box p={[-0.78, 0.98, 0]} s={[0.04, 0.06, 0.12]} m={m.glow('#ff3d3d')} cast={false} />
    <Box p={[-0.74, 0.74, 0]} s={[0.02, 0.12, 0.2]} m={m.col('#ffffff')} />
    <Cyl p={[-0.38, 0.5, 0.18]} r={0.06} rr={0.07} h={0.56} m={chrome} r3={[0, 0, Math.PI / 2 - 0.18]} />
    {[-1, 1].map((s) => <Cyl key={'r' + s} p={[0.4, 1.1, s * 0.1]} r={0.025} h={0.26} m={chrome} r3={[0, 0, 0.35]} seg={8} />)}
    <Cyl p={[0.34, 1.22, 0]} r={0.02} h={0.62} m={m.gloss('#2a2a30')} r3={[Math.PI / 2, 0, 0]} seg={8} />
    {[-1, 1].map((s) => <Box key={s} p={[0.34, 1.22, s * 0.35]} s={[0.12, 0.065, 0.065]} m={m.col('#2a2a30')} />)}
    {[-1, 1].map((s) => <Box key={'m' + s} p={[0.4, 1.3, s * 0.3]} s={[0.04, 0.07, 0.11]} m={chrome} />)}
    {[-1, 1].map((s) => <Box key={'p' + s} p={[-0.08, 0.36, s * 0.2]} s={[0.16, 0.03, 0.08]} m={chrome} />)}
  </group></group>);
};

/** crocodile, head toward +x in local space; jaws hinge at the back of the skull */
export const Croc: React.FC<{m: KonterMats; c: CrocP; f: number}> = ({m, c, f}) => {
  const s = (c.s ?? 1) * 0.76, o = c.open, tail = c.tail ?? 0.3;
  const up = -o * 0.95, lo = o * 0.32;
  const teeth = (n: number, x0: number, x1: number, y: number, dn: boolean) => [-1, 1].map((sd) => Array.from({length: n}, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / (n - 1), zz = sd * (0.15 - 0.06 * (i / (n - 1)));
    return <Cone key={sd + ':' + i} p={[x, y, zz]} r={0.028} h={0.075 + (i % 3 === 0 ? 0.03 : 0)} m={m.tooth} r3={[0, 0, dn ? Math.PI : 0]} seg={5} />; }));
  return (<group position={c.p} rotation={[0, c.ry, 0]} scale={s}>
    {/* body + belly + ridges */}
    <Ball p={[0, 0.3, 0]} r={1} s={[1.1, 0.27, 0.46]} m={m.croc} />
    <Ball p={[0, 0.2, 0]} r={1} s={[1.04, 0.18, 0.43]} m={m.belly} />
    {Array.from({length: 11}, (_, i) => { const x = -0.85 + i * 0.17; return [-1, 1].map((sd) => <Cone key={i + ':' + sd} p={[x, 0.55 - Math.abs(x) * 0.08, sd * 0.13]} r={0.05} h={0.11} m={m.crocD} seg={4} />); })}
    {/* legs */}
    {[[0.62, 1], [0.62, -1], [-0.6, 1], [-0.6, -1]].map(([x, sd], i) => <group key={i} position={[x, 0.18, sd * 0.42]} rotation={[sd * 0.6, 0, 0]}>
      <Ball p={[0, -0.04, 0]} r={0.11} s={[1.2, 1, 1.4]} m={m.croc} />
      <Box p={[0.06, -0.15, sd * 0.06]} s={[0.24, 0.05, 0.18]} m={m.crocD} />
      {[-1, 0, 1].map((k) => <Cone key={k} p={[0.2, -0.15, sd * 0.06 + k * 0.06]} r={0.02} h={0.06} m={m.tooth} r3={[0, 0, -Math.PI / 2]} seg={4} />)}</group>)}
    {/* tail: chained tapering segments, swaying */}
    <group position={[-1.0, 0.27, 0]}>
      {(() => { let el: React.ReactNode = null; for (let i = 5; i >= 0; i--) { const r = 0.24 * (1 - i * 0.14), sw = Math.sin(f * 0.09 - i * 0.6) * 0.16 * tail;
        el = <group position={[i === 0 ? 0 : -0.34, i === 0 ? 0 : -0.02, 0]} rotation={[0, sw, 0]}><Ball p={[-0.2, 0, 0]} r={1} s={[0.3, r * 0.85, r * 1.1]} m={m.croc} />
          <Cone p={[-0.2, r * 0.85, 0]} r={0.04} h={0.09} m={m.crocD} seg={4} />{el}</group>; } return el; })()}
    </group>
    {/* head */}
    <group position={[1.02, 0.3, 0]}>
      <Ball p={[0.08, 0.04, 0]} r={1} s={[0.36, 0.2, 0.3]} m={m.croc} />
      {[-1, 1].map((sd) => <group key={sd}>
        <Ball p={[0.12, 0.2, sd * 0.13]} r={0.085} m={m.croc} />
        <Ball p={[0.16, 0.23, sd * 0.14]} r={0.058} m={m.eye} />
        <Box p={[0.209, 0.232, sd * 0.145]} s={[0.012, c.blink ? 0.01 : 0.075, 0.02]} m={m.pupil} cast={false} />
        {c.blink && <Box p={[0.2, 0.235, sd * 0.14]} s={[0.03, 0.06, 0.12]} m={m.croc} />}</group>)}
      {/* upper jaw */}
      <group position={[0.24, 0.06, 0]} rotation={[0, 0, -up]}>
        <Ball p={[0.42, 0.0, 0]} r={1} s={[0.5, 0.08, 0.2]} m={m.croc} />
        <Ball p={[0.42, -0.045, 0]} r={1} s={[0.47, 0.04, 0.17]} m={m.mouth} />
        {[-1, 1].map((sd) => <Ball key={sd} p={[0.86, 0.06, sd * 0.05]} r={0.035} m={m.crocD} />)}
        {teeth(9, 0.06, 0.82, -0.075, true)}
      </group>
      {/* lower jaw */}
      <group position={[0.24, -0.04, 0]} rotation={[0, 0, -lo]}>
        <Ball p={[0.4, -0.02, 0]} r={1} s={[0.48, 0.065, 0.19]} m={m.croc} />
        <Ball p={[0.38, 0.02, 0]} r={1} s={[0.44, 0.03, 0.16]} m={m.mouth} />
        <Ball p={[0.3, 0.035, 0]} r={1} s={[0.22, 0.025, 0.09]} m={m.col('#ff5a74')} />
        {teeth(8, 0.08, 0.8, 0.045, false)}
      </group>
    </group>
  </group>);
};

const Car: React.FC<{m: KonterMats; p: V3; ry: number; col: string; f: number}> = ({m, p, ry, col}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.5, 0]} s={[3.9, 0.56, 1.72]} m={m.gloss(col)} />
    <Box p={[-0.25, 1.02, 0]} s={[2.1, 0.5, 1.56]} m={m.gloss(col)} />
    <Box p={[-0.25, 1.03, 0]} s={[2.14, 0.38, 1.6]} m={m.gloss('#2a3450')} cast={false} />
    <Box p={[1.96, 0.55, 0.58]} s={[0.04, 0.12, 0.3]} m={m.glow('#fff6c8')} cast={false} /><Box p={[1.96, 0.55, -0.58]} s={[0.04, 0.12, 0.3]} m={m.glow('#fff6c8')} cast={false} />
    <Box p={[-1.96, 0.6, 0.6]} s={[0.04, 0.12, 0.26]} m={m.glow('#ff3d3d')} cast={false} /><Box p={[-1.96, 0.6, -0.6]} s={[0.04, 0.12, 0.26]} m={m.glow('#ff3d3d')} cast={false} />
    {[[1.2, 0.8], [1.2, -0.8], [-1.25, 0.8], [-1.25, -0.8]].map(([x, z], i) => <Cyl key={i} p={[x, 0.33, z]} r={0.33} h={0.24} m={m.col('#1e1c22')} r3={[Math.PI / 2, 0, 0]} seg={14} />)}
  </group>);
/** deterministic traffic: [lane z, speed m/s (+ = +x), start x relative to HX, colour]; the + side has only the inner lane (the outer one is the bike's) */
const TRAFFIC: [number, number, number, string][] = [
  [LANES.in, 4.5, -22, '#e2312b'], [LANES.in, 4.5, -4, '#ffffff'], [LANES.in, 4.5, 16, '#2f6fd0'], [LANES.in, 4.5, 34, '#ffd23a'], [LANES.in, 4.5, -45, '#ff5f96'],
  [LANES.opIn, -14, 30, '#7a5ae0'], [LANES.opIn, -14, -10, '#ff8a3d'], [LANES.opOut, -11, 50, '#3fc8b8'], [LANES.opOut, -11, 5, '#c8ccd6'], [LANES.opIn, -14, -50, '#ff5f96'], [LANES.opOut, -11, -36, '#8ad84a'],
];

const Highway: React.FC<{m: KonterMats; f: number; traffic: number}> = ({m, f, traffic}) => {
  const L = 170, x0 = HX - L / 2;
  return (<group>
    <Plane p={[HX, 0, 0]} s={[L, 9.6]} m={m.asphaltH} r={FLOOR} />
    <Plane p={[HX, -0.01, 9]} s={[L, 8]} m={m.grass} r={FLOOR} />
    <Plane p={[HX, -0.01, -11]} s={[L, 12]} m={m.concrete} r={FLOOR} />
    {/* lane dashes + edge lines */}
    {[2.2, -2.2].map((z) => Array.from({length: 28}, (_, i) => <Plane key={z + ':' + i} p={[x0 + 3 + i * 6, 0.012, z]} s={[3, 0.14]} m={m.col('#ffffff')} r={FLOOR} ro={1} />))}
    {[4.45, -4.45].map((z) => <Plane key={z} p={[HX, 0.012, z]} s={[L, 0.16]} m={m.col('#ffffff')} r={FLOOR} ro={1} />)}
    {/* median: yellow-black kerb + street lights */}
    <Box p={[HX, 0.22, 0]} s={[L, 0.44, 0.5]} m={m.col('#e8e2d6')} />
    <mesh position={[HX, 0.22, 0.252]} material={m.hazard}><planeGeometry args={[L, 0.44]} /></mesh>
    <mesh position={[HX, 0.22, -0.252]} rotation={[0, Math.PI, 0]} material={m.hazard}><planeGeometry args={[L, 0.44]} /></mesh>
    {Array.from({length: 8}, (_, i) => { const x = x0 + 10 + i * 22; return <group key={i} position={[x, 0, 0]}>
      <Cyl p={[0, 3.6, 0]} r={0.08} rr={0.06} h={7.2} m={m.col('#5a5e6a')} />
      {[-1, 1].map((s) => <group key={s}><Box p={[0, 7.1, s * 0.8]} s={[0.08, 0.08, 1.6]} m={m.col('#5a5e6a')} /><Box p={[0, 7.0, s * 1.55]} s={[0.5, 0.12, 0.3]} m={m.glow('#fff2c0')} cast={false} /></group>)}</group>; })}
    {/* guard rails */}
    {[4.9, -4.9].map((z) => <group key={z}><Box p={[HX, 0.72, z]} s={[L, 0.28, 0.06]} m={m.gloss('#d8dce4')} />
      {Array.from({length: 43}, (_, i) => <Box key={i} p={[x0 + i * 4, 0.36, z]} s={[0.1, 0.72, 0.1]} m={m.col('#8a8e9a')} cast={false} />)}</group>)}
    {/* flyover */}
    <Box p={[HX, 6.5, -14]} s={[L, 0.9, 9]} m={m.col('#e8e2d6')} />
    <Box p={[HX, 6.2, -9.48]} s={[L, 0.36, 0.06]} m={m.col('#ff8a3d')} cast={false} />
    <Box p={[HX, 7.25, -9.6]} s={[L, 0.6, 0.2]} m={m.col('#d8d2c8')} />
    {Array.from({length: 11}, (_, i) => { const x = x0 + 6 + i * 16; return <group key={i}>
      <Box p={[x, 3.0, -14]} s={[1.4, 6.0, 2.0]} m={m.col('#e0dad0')} />
      <Box p={[x, 1.2, -12.98]} s={[1.42, 0.6, 0.04]} m={m.col('#3fc8b8')} cast={false} />
      <Box p={[x, 5.9, -14]} s={[3.2, 0.5, 2.4]} m={m.col('#d8d2c8')} /></group>; })}
    {/* city blocks */}
    {Array.from({length: 16}, (_, i) => { const x = x0 + 4 + i * 11 + (i % 3) * 1.5, h = 9 + ((i * 7) % 5) * 4, d = 8, col = ['#ff8fb0', '#5fb0ff', '#ffd23a', '#b48aff', '#3fc8b8', '#ff9a4a', '#8ad84a', '#5fd8e8'][i % 8];
      return <group key={i}><Box p={[x, h / 2, -26 - (i % 2) * 6]} s={[9, h, d]} m={m.city(col)} cast={false} />
        <Box p={[x, h + 0.3, -26 - (i % 2) * 6]} s={[9.2, 0.6, d + 0.2]} m={m.col('#e8e2d6')} cast={false} /></group>; })}
    {/* trees on the near verge */}
    {Array.from({length: 12}, (_, i) => { const x = x0 + 8 + i * 14; return <group key={i} position={[x, 0, 8.5]}><Cyl p={[0, 1.0, 0]} r={0.14} h={2.0} m={m.col('#8a5a2a')} />
      <Ball p={[0, 2.5, 0]} r={1.1} m={m.col('#2fae4a')} s={[1, 0.9, 1]} /><Ball p={[0.4, 3.0, 0.2]} r={0.7} m={m.col('#4ad05a')} /></group>; })}
    {/* traffic */}
    {traffic > 0 && TRAFFIC.map(([z, v, xs, col], i) => { const span = L - 10, a = x0 + 5, x = a + ((((HX + xs + v * f / 30) - a) % span) + span) % span;
      return <Car key={i} m={m} p={[x, 0, z]} ry={v > 0 ? 0 : Math.PI} col={col} f={f} />; })}
  </group>);
};

const Terrace: React.FC<{m: KonterMats; f: number}> = ({m, f}) => {
  const z0 = -3.0;
  return (<group>
    <Plane p={[TX, 0.01, -0.5]} s={[11, 5.2]} m={m.teras} r={FLOOR} />
    <Plane p={[TX, 0, 6]} s={[30, 9]} m={m.grass} r={FLOOR} />
    <Box p={[TX, 0.06, 2.15]} s={[11, 0.12, 0.2]} m={m.col('#c8c0b4')} />
    {/* back wall: white tile wainscot + teal wall, door, window */}
    <Box p={[TX, 1.5, z0 - 0.1]} s={[11, 3.0, 0.2]} m={m.wall('#3fc8b8')} />
    <mesh position={[TX, 0.55, z0 + 0.005]} material={m.wains}><planeGeometry args={[11, 1.1]} /></mesh>
    <Box p={[TX, 1.12, z0 + 0.02]} s={[11, 0.06, 0.04]} m={m.col('#2f6fd0')} cast={false} />
    <Box p={[TX + 1.9, 1.06, z0 + 0.01]} s={[1.06, 2.14, 0.06]} m={m.col('#ffffff')} cast={false} />
    <mesh position={[TX + 1.9, 1.04, z0 + 0.05]} material={m.door('#e8862a')}><planeGeometry args={[0.92, 2.04]} /></mesh>
    <Box p={[TX - 1.7, 1.6, z0 + 0.02]} s={[1.5, 1.1, 0.06]} m={m.col('#ffffff')} cast={false} />
    <mesh position={[TX - 1.7, 1.6, z0 + 0.06]} material={m.windowT}><planeGeometry args={[1.36, 0.96]} /></mesh>
    {/* canopy roof + white pillars */}
    <Box p={[TX, 2.98, -0.6]} s={[11.4, 0.14, 5.4]} m={m.col('#f4f0e8')} />
    <Box p={[TX, 2.84, 2.1]} s={[11.4, 0.2, 0.12]} m={m.col('#e86a2a')} />
    {[-1, 1].map((s) => <Box key={s} p={[TX + s * 5.2, 1.45, 1.9]} s={[0.22, 2.9, 0.22]} m={m.col('#ffffff')} />)}
    {/* green monobloc chair */}
    <group position={TCHAIR}>
      <Box p={[0, 0.45, 0.02]} s={[0.52, 0.05, 0.48]} m={m.gloss('#2fae5a')} />
      <Box p={[0, 0.8, -0.23]} s={[0.52, 0.62, 0.05]} r={[-0.14, 0, 0]} m={m.gloss('#2fae5a')} />
      {[-0.15, 0, 0.15].map((x) => <Box key={x} p={[x, 0.86, -0.2]} s={[0.06, 0.36, 0.055]} r={[-0.14, 0, 0]} m={m.col('#1f8a3a')} cast={false} />)}
      {[-1, 1].map((sd) => <Box key={sd} p={[sd * 0.28, 0.62, 0.02]} s={[0.05, 0.05, 0.44]} m={m.gloss('#2fae5a')} />)}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} p={[a * 0.22, 0.22, b * 0.2]} s={[0.05, 0.45, 0.05]} r={[b * 0.1, 0, -a * 0.1]} m={m.col('#1f8a3a')} />)}
    </group>
    {/* side table: sweet tea + a jar of crackers */}
    <group position={[TX + 0.85, 0, -1.4]}>
      <Cyl p={[0, 0.5, 0]} r={0.28} h={0.04} m={m.col('#8a5a2a')} /><Cyl p={[0, 0.25, 0]} r={0.04} h={0.5} m={m.col('#6a4220')} /><Cyl p={[0, 0.02, 0]} r={0.18} h={0.04} m={m.col('#6a4220')} />
      <Cyl p={[-0.08, 0.6, 0.05]} r={0.045} h={0.16} m={m.col('#d8661a')} /><Cyl p={[0.1, 0.62, -0.02]} r={0.08} h={0.2} m={m.glass} />
      <Cyl p={[0.1, 0.735, -0.02]} r={0.085} h={0.04} m={m.col('#e2312b')} /></group>
    {/* plants */}
    {[[-3.4, -2.4, '#e86a2a'], [3.6, -2.4, '#2f8fd0'], [-4.6, 0.6, '#ffd23a']].map(([x, z, c], i) => <group key={i} position={[TX + (x as number), 0, z as number]}>
      <Cyl p={[0, 0.25, 0]} r={0.24} rr={0.3} h={0.5} m={m.col(c as string)} />
      <Ball p={[0, 0.85, 0]} r={0.45} m={m.col('#2fae4a')} s={[1, 1.1, 1]} /><Ball p={[0.2, 1.2, 0.1]} r={0.28} m={m.col('#4ad05a')} />
      {[0, 1, 2, 3, 4].map((k) => <Box key={k} p={[Math.cos(k * 1.3) * 0.35, 1.0 + (k % 2) * 0.2, Math.sin(k * 1.3) * 0.35]} s={[0.5, 0.04, 0.14]} r={[0, k * 1.3, 0.5]} m={m.col('#3fbf4a')} cast={false} />)}</group>)}
    {/* hanging bird cage */}
    <group position={[TX + 3.1, 2.15, -2.1]} rotation={[0, 0, Math.sin(f * 0.05) * 0.04]}>
      <Cyl p={[0, 0.5, 0]} r={0.006} h={0.6} m={m.col('#2a2a30')} />
      <Cyl p={[0, 0.08, 0]} r={0.2} h={0.02} m={m.col('#c89a3a')} /><Cyl p={[0, -0.32, 0]} r={0.22} h={0.04} m={m.col('#c89a3a')} />
      {Array.from({length: 12}, (_, i) => <Cyl key={i} p={[Math.cos(i * 0.52) * 0.2, -0.12, Math.sin(i * 0.52) * 0.2]} r={0.006} h={0.4} m={m.col('#c89a3a')} seg={4} />)}
      <Ball p={[0, -0.18, 0]} r={0.06} m={m.col('#ffd23a')} s={[1.3, 1, 1]} /><Cone p={[0.08, -0.17, 0]} r={0.015} h={0.04} m={m.col('#ff8a3d')} r3={[0, 0, -Math.PI / 2]} seg={4} /></group>
  </group>);
};

export const KonterSet: React.FC<{m: KonterMats; f: number; st: KonterState; cam: THREE.Vector3}> = ({m, f, st, cam}) => {
  const street = cam.x < 50, hwy = cam.x >= 50 && cam.x < 180, ter = cam.x >= 180;
  return (<>
    {street && <group>
      <Plane p={[(STREET.x0 + STREET.x1) / 2, 0, (ROAD.z0 + ROAD.z1) / 2]} s={[STREET.x1 - STREET.x0, ROAD.z1 - ROAD.z0]} m={m.asphalt} r={FLOOR} />
      <Plane p={[(STREET.x0 + STREET.x1) / 2, 0.008, (KONTER.zFront + ROAD.z0) / 2]} s={[STREET.x1 - STREET.x0, KONTER.zFront - ROAD.z0 + 0.2]} m={m.concrete} r={FLOOR} />
      <Plane p={[(STREET.x0 + STREET.x1) / 2, -0.01, 10]} s={[STREET.x1 - STREET.x0 + 10, 12]} m={m.meadow} r={FLOOR} />
      {/* near side: kerb, a blue selokan (open gutter) with a white-painted lip, then the flower meadow */}
      <Box p={[(STREET.x0 + STREET.x1) / 2, 0.06, ROAD.z1 + 0.08]} s={[STREET.x1 - STREET.x0, 0.12, 0.16]} m={m.col('#e8e2d6')} cast={false} />
      <Plane p={[(STREET.x0 + STREET.x1) / 2, -0.06, ROAD.z1 + 0.5]} s={[STREET.x1 - STREET.x0, 0.6]} m={m.water} r={FLOOR} />
      <Box p={[(STREET.x0 + STREET.x1) / 2, 0.06, ROAD.z1 + 0.88]} s={[STREET.x1 - STREET.x0, 0.12, 0.16]} m={m.col('#ffffff')} cast={false} />
      {Array.from({length: 26}, (_, i) => { const x = STREET.x0 + 2 + i * 4.3 + (i % 3) * 0.7; return <group key={i} position={[x, 0, ROAD.z1 + 1.6 + (i % 2) * 0.5]}>
        <Ball p={[0, 0.22, 0]} r={0.3} m={m.col(i % 3 ? '#2fae4a' : '#3fbf4a')} s={[1.3, 0.8, 1]} />
        {[0, 1, 2].map((k) => <Ball key={k} p={[Math.cos(k * 2.1 + i) * 0.22, 0.4, Math.sin(k * 2.1 + i) * 0.18]} r={0.07} m={m.col(['#ff5f96', '#ffd23a', '#ff8a3d', '#ffffff'][(i + k) % 4])} />)}</group>; })}
      {HOUSE_X.map((_, i) => <House key={i} m={m} i={i} />)}
      <Konter m={m} />
      {/* poles + cables on the house side of the road */}
      {POLES.map((x) => <group key={x}><Cyl p={[x, 3.5, -1.0]} r={0.09} rr={0.07} h={7} m={m.col('#8a8e9a')} /><Box p={[x, 6.6, -1.0]} s={[0.1, 0.1, 1.2]} m={m.col('#5a5e6a')} /></group>)}
      {POLES.slice(1).map((b, i) => [POLES[i], b]).map(([a, b], i) => <group key={i}>{[-0.45, 0, 0.45].map((dz, k) => <Wire key={k} a={[a, 6.6, -1.0 + dz]} b={[b, 6.6, -1.0 + dz]} sag={0.7 + k * 0.25} m={m.col('#1e1c22')} r={0.014} />)}</group>)}
      <Wire a={[10.6, 6.4, -1.0]} b={[KX + 2.4, KONTER.h + 0.9, KONTER.zFront]} sag={0.4} m={m.col('#1e1c22')} r={0.012} />
      {/* a parked scooter by the next house + a red plastic chair on the teras */}
      <group position={[8.0, 0, -1.9]} rotation={[0, 0.5, 0]}>
        {[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0.24, 0]} material={m.col('#1e1c22')} castShadow><torusGeometry args={[0.2, 0.06, 8, 18]} /></mesh>)}
        <Box p={[0, 0.42, 0]} s={[0.8, 0.22, 0.24]} m={m.col('#2f6fd0')} /><Box p={[-0.15, 0.6, 0]} s={[0.55, 0.08, 0.26]} m={m.col('#2a2a30')} />
        <Box p={[0.42, 0.66, 0]} s={[0.16, 0.44, 0.2]} r={[0, 0, -0.3]} m={m.col('#2f6fd0')} /><Box p={[0.52, 0.9, 0]} s={[0.05, 0.05, 0.5]} m={m.col('#c8ccd6')} /></group>
      <group position={[-0.2, 0, -2.4]} rotation={[0, 0.4, 0]}>
        <Box p={[0, 0.44, 0]} s={[0.44, 0.05, 0.42]} m={m.col('#e2312b')} /><Box p={[0, 0.72, -0.19]} s={[0.44, 0.5, 0.04]} r={[-0.12, 0, 0]} m={m.col('#e2312b')} />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} p={[a * 0.19, 0.21, b * 0.18]} s={[0.04, 0.44, 0.04]} m={m.col('#c8282a')} />)}</group>
    </group>}
    {hwy && <Highway m={m} f={f} traffic={st.traffic} />}
    {ter && <Terrace m={m} f={f} />}
    {st.croc && <Croc m={m} c={st.croc} f={f} />}
    {st.moto && <Moto m={m} b={st.moto} f={f} />}
  </>);
};

/** camera-facing comic cards. Depth-ignoring ones go to the engine Overlay (drawn after the lens blur, always sharp) */
const Bill: React.FC<{p: V3; m: THREE.Material; w: number; h: number; cam: THREE.Vector3; k?: number; ro?: number; rz?: number; fl?: boolean}> = ({p, m, w, h, cam, k = 1, ro = 30, rz = 0, fl}) =>
  k <= 0.002 ? null : <mesh position={p} rotation={[0, yawTo(cam, p), rz]} scale={[w * k * (fl ? -1 : 1), h * k, 1]} material={m} renderOrder={ro}><planeGeometry args={[1, 1]} /></mesh>;
export const KonterFx: React.FC<{m: KonterMats; cam: THREE.Vector3; fx: FxItem[]}> = ({m, cam, fx}) => {
  const top = (e: FxItem) => !e.behind && (m.fx[e.id] as THREE.MeshBasicMaterial).depthTest === false;
  const bill = (e: FxItem, i: number) => { const [w, h] = FX_SIZE[e.id], s = e.s ?? 1;
    return <Bill key={'fx' + i} p={e.p} m={m.fx[e.id]} w={w * s} h={h * s} cam={cam} k={e.k} rz={e.rz ?? 0} ro={e.behind ? -1 : (e.ro ?? 40 + i)} fl={e.fl} />; };
  return (<>
    <Overlay>{fx.map((e, i) => top(e) ? bill(e, i) : null)}</Overlay>
    {fx.map((e, i) => top(e) ? null : bill(e, i))}
  </>);
};

type B = [number, number, number, number, number, number, string];
/** checker boxes: houses, the konter walls + counter, poles, the highway median / rails / flyover pillars, the terrace wall */
export function konterSolids(): B[] {
  const out: B[] = HOUSE_X.map((x, i): B => [x - 2.2, x + 2.2, 0, 3.9, KONTER.zFront - 4, KONTER.zFront, `house ${i}`]);
  out.push([KONTER.x0, KONTER.x0 + 0.12, 0, KONTER.h, KONTER.zBack, KONTER.zFront, 'konter wall left'], [KONTER.x1 - 0.12, KONTER.x1, 0, KONTER.h, KONTER.zBack, KONTER.zFront, 'konter wall right']);
  out.push([KONTER.x0, KONTER.x1, 0, KONTER.h, KONTER.zBack - 0.1, KONTER.zBack + 0.12, 'konter back wall']);
  out.push([COUNTER.x0, COUNTER.x1, 0, COUNTER.h, COUNTER.z0, COUNTER.z1, 'etalase']);
  for (const x of POLES) out.push([x - 0.1, x + 0.1, 0, 7, -1.1, -0.9, `pole ${x}`]);
  out.push([HX - 85, HX + 85, 0, 0.44, -0.25, 0.25, 'median']);
  out.push([TX - 5.5, TX + 5.5, 0, 3, -3.2, -3.0, 'terrace wall']);
  return out;
}
export const konterLogicSolids = (): B[] => konterSolids();
