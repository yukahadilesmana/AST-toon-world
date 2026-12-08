// ENGINE kit "rumah": a small Indonesian family house as a DOLLHOUSE (front wall cut away, open top) + a mediation room
// (made for "Ucus", 2026-12-08).
//   KAMAR W   left bedroom (mustard walls): single bed along the left wall, a sleeping-lump prop (blanket + head card), standing fan,
//             an original band poster, a window, a pile of clothes                                                     x -8.6 .. -4.2
//   KAMAR I   the wife's bedroom right next door (coral walls, one wall between the two rooms): a two-door wardrobe (LEMARI) whose
//             doors open (clothes inside, a shelf for the hidden container), a double bed with a pink spread, a window  x -4.2 .. 0.4
//   TENGAH    living + dining + kitchen (teal walls): TV on a cabinet (screen = story prop), a red sofa, the front door, a dining table
//             with a tudung saji that lifts (rice only underneath), a kitchen counter with stove / wok / pot, a fridge, a wall clock
//                                                                                                                      x  0.4 .. 8.6
//   MEDIASI   a mediation room far to the right (royal-blue walls over wood): a green-cloth table, two chairs, name plates,
//             a RUANG MEDIASI plaque, a wall clock, a plant, a cabinet                                                 x 30 .. 38
//   PROPS     the UCUS container (sayur usus in a clear box; in the wardrobe, in a hand from charPts, or on the mediation table),
//             a nasi padang bungkus on the dining table, a banknote in a hand
//   FX        camera-facing cards: ? marks, viruses, BIASANYA / JADI money cards, stamps (DIRUMAHKAN / CEBAN / DIUMPETIN), a fly,
//             Z's, the 10:00 clock, LAUK MANA?, PISAH RANJANG, room tags, UCUS! burst + the plate close-up, light rays, sparkles,
//             the Rp10.000 nasi padang price card, the split chicken, SAYA TERSINGGUNG!, BARANG BUKTI, sweat, tears
// Ground y = 0, back walls at z = -2.6, the camera side is +z. All story state comes in RumahState (a pure function of the frame).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';

export type Fx = {p: V3; k: number; s?: number; v?: number; rz?: number};
export type Held = {p: V3; ry: number; k: number; open?: number} | null;
export type RumahState = {
  tv: number;               // 0 off, 1 PANDEMI news
  door: number;             // front door open 0..1
  tudung: number;           // food cover lifted 0..1
  dishes: number;           // 0..1 the big cooking spread on the counter (masak banyak)
  steam: number;            // 0..1 steam over the wok / pot
  sleep: number;            // 0..1 the sleeping lump on Wancoy's bed
  lemari: number;           // wardrobe doors open 0..1
  ucusIn: number;           // 0..1 the ucus container on its wardrobe shelf (glowing when > 0.5)
  glow: number;             // 0..1 heavenly glow + rays from the wardrobe
  ucus: Held;               // the ucus container somewhere else (in a hand / on the mediation table)
  padang: number;           // nasi padang bungkus on the dining table 0..1
  medUcus: number;          // the container on the mediation table 0..1
  cash: Fx;                 // banknote (in a hand)
  q: Fx[]; virus: Fx[]; money: Fx[]; stamps: Fx[]; fly: Fx; zzz: Fx[]; clock: Fx; lauk: Fx; pisah: Fx; tags: Fx[];
  burst: Fx; plate: Fx; rays: Fx; sparks: Fx[]; price: Fx; chicken: Fx; tersinggung: Fx; bukti: Fx; sweat: Fx[]; tears: Fx[];
};
const F0 = (): Fx => ({p: [0, 0, 0], k: 0});
export const RUMAH0 = (): RumahState => ({tv: 0, door: 0, tudung: 0, dishes: 0, steam: 0, sleep: 0, lemari: 0, ucusIn: 0, glow: 0, ucus: null, padang: 0, medUcus: 0,
  cash: F0(), q: [], virus: [], money: [], stamps: [], fly: F0(), zzz: [], clock: F0(), lauk: F0(), pisah: F0(), tags: [],
  burst: F0(), plate: F0(), rays: F0(), sparks: [], price: F0(), chicken: F0(), tersinggung: F0(), bukti: F0(), sweat: [], tears: []});

// ---------- layout ----------
export const ZB = -2.6, ZF = 2.0, WH = 2.8;
export const KW = {x0: -8.6, x1: -4.2}, KI = {x0: -4.2, x1: 0.4}, TG = {x0: 0.4, x1: 8.6};
export const FRONT = 4.5;                         // the room floors run on past the open front (no lawn under a close camera)
export const PART_Z = -0.3;                       // the kamar I | tengah partition runs from the back wall to here (front part = the doorway);
                                                  // the wall between the two bedrooms runs the full depth (pisah kamar)
export const BED_W = {x: -7.45, z: -1.75, l: 2.0, w: 1.2};     // along x, headboard against the left wall
export const SOFA = {x: 2.85, z: -2.05, w: 1.9, d: 0.8};
export const TV = {x: 1.15, z: -2.2};
export const DOOR = {x: 4.75, w: 0.95, h: 2.1};
export const TABLE = {x: 5.95, z: -0.95, w: 1.4, d: 0.86, h: 0.76};
export const COUNTER = {x0: 6.55, x1: 7.75, z: -2.29, d: 0.62, h: 0.9};
export const FRIDGE = {x: 8.2, z: -2.25};
export const STOVE: V3 = [7.0, COUNTER.h, COUNTER.z];
export const CLOCK: V3 = [5.95, 2.25, ZB + 0.08];
export const LEMARI = {x: -2.95, z: -2.27, w: 1.44, h: 2.16, d: 0.62};
export const UCUS_SHELF: V3 = [LEMARI.x + 0.3, 1.1, LEMARI.z + 0.06];
export const BED_I = {x: -0.75, z: -1.55, w: 1.6, l: 2.0};
export const MED = {x0: 30.0, x1: 38.0, cx: 34.0};
export const MTABLE = {x: 34.0, z: -0.95, w: 2.8, d: 0.9, h: 0.76};
export const MSEAT_W: V3 = [32.95, 0, -1.64];
export const MSEAT_I: V3 = [35.05, 0, -1.64];

// ---------- canvas helpers ----------
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 77; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
function rrect(g: G2, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function fitFont(g: G2, t: string, fs: number, maxW: number) { g.font = `${fs}px ${FONT}`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `${fs}px ${FONT}`; } return fs; }
function outlined(g: G2, t: string, x: number, y: number, fs: number, fill: string, stroke: string, lw = 0.2) { g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = fs * lw; g.strokeStyle = stroke; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); }
function ink(g: G2, w: number) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }

// ---------- set textures ----------
/** wall: a flat bold colour, a soft darker top band and a lighter dado line */
function drawWall(col: string, top: string, dado: string) { const [c, g] = cv(256, 512); const v = g.createLinearGradient(0, 0, 0, 512);
  v.addColorStop(0, top); v.addColorStop(0.34, col); v.addColorStop(1, col); g.fillStyle = v; g.fillRect(0, 0, 256, 512);
  g.fillStyle = dado; g.fillRect(0, 360, 256, 10); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 370, 256, 142);
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(rnd() * 256, rnd() * 360, 10 + rnd() * 30, 4 + rnd() * 10, rnd() * 3, 0, 7); g.fill(); }
  return c; }
function drawTiles(a: string, b: string, grout: string) { const [c, g] = cv(256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 64, j * 64, 64, 64);
    g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(i * 64 + 6, j * 64 + 6, 22, 6); }
  g.strokeStyle = grout; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.stroke(); }
  return c; }
function drawPlanks(cols: string[]) { const [c, g] = cv(512, 512);
  for (let r = 0; r < 8; r++) { const y = r * 64, off = (r * 173) % 512;
    for (let k = -2; k < 3; k++) { const x = off + k * 256; g.fillStyle = cols[(r + k + 4) % cols.length]; g.fillRect(x, y, 256, 64);
      g.strokeStyle = 'rgba(90,50,20,.22)'; g.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const yy = y + 10 + rnd() * 44; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + 80, yy + 4, x + 170, yy - 4, x + 256, yy + 1); g.stroke(); }
      g.fillStyle = 'rgba(60,30,12,.5)'; g.fillRect(x, y, 3, 64); }
    g.fillStyle = 'rgba(60,30,12,.55)'; g.fillRect(0, y, 512, 3); }
  return c; }
function drawCheck(a: string, b: string, n = 8) { const [c, g] = cv(256, 256); g.fillStyle = a; g.fillRect(0, 0, 256, 256); const s = 256 / n;
  g.fillStyle = b; for (let i = 0; i < n; i += 2) { g.globalAlpha = 0.55; g.fillRect(i * s, 0, s, 256); g.fillRect(0, i * s, 256, s); } g.globalAlpha = 1; return c; }
function drawSkyWin() { const [c, g] = cv(256, 256); const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#5ab8ff'); v.addColorStop(1, '#c8ecff'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y, r] of [[70, 80, 28], [100, 70, 34], [130, 84, 24], [190, 150, 20], [214, 142, 26]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = '#3aa85a'; g.beginPath(); g.moveTo(0, 256); g.quadraticCurveTo(80, 180, 160, 230); g.quadraticCurveTo(210, 200, 256, 220); g.lineTo(256, 256); g.fill(); return c; }
function drawTvNews(on: boolean) { const [c, g] = cv(512, 300); g.fillStyle = '#101018'; g.fillRect(0, 0, 512, 300); if (!on) { g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(40, 30); g.lineTo(140, 30); g.lineTo(60, 160); g.closePath(); g.fill(); return c; }
  const v = g.createLinearGradient(0, 0, 0, 300); v.addColorStop(0, '#1f3fa8'); v.addColorStop(1, '#3a6af0'); g.fillStyle = v; g.fillRect(0, 0, 512, 300);
  virusDraw(g, 150, 120, 70, '#6ad83a'); virusDraw(g, 300, 90, 40, '#ff6a8a'); virusDraw(g, 390, 150, 52, '#ffb03a');
  g.fillStyle = '#e2312b'; g.fillRect(0, 214, 512, 86); g.fillStyle = '#ffd23a'; g.fillRect(0, 214, 150, 86);
  outlined(g, 'BERITA', 75, 257, 34, INK, '#ffd23a', 0.02); outlined(g, 'PANDEMI', 330, 257, fitFont(g, 'PANDEMI', 64, 330), '#ffffff', '#7a0a10', 0.08); return c; }
function virusDraw(g: G2, x: number, y: number, r: number, col: string, face = true) {
  g.save(); g.translate(x, y);
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); g.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25); g.lineWidth = r * 0.1; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.arc(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3, r * 0.14, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = r * 0.05; g.stroke(); }
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = r * 0.08; g.strokeStyle = INK; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-r * 0.35, -r * 0.4, r * 0.3, r * 0.16, -0.5, 0, 7); g.fill();
  if (face) { g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * 0.32, -r * 0.08, r * 0.12, 0, 7); g.fill(); g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(s * r * 0.5, -r * 0.38); g.lineTo(s * r * 0.14, -r * 0.24); g.stroke(); }
    g.beginPath(); g.arc(0, r * 0.42, r * 0.24, Math.PI * 1.15, Math.PI * 1.85); g.lineWidth = r * 0.08; g.stroke(); }
  g.restore(); }
function drawPoster() { const [c, g] = cv(256, 360); g.fillStyle = '#16141c'; g.fillRect(0, 0, 256, 360); g.strokeStyle = '#ffd23a'; g.lineWidth = 8; g.strokeRect(10, 10, 236, 340);
  // original rock poster: a big lightning bolt over a guitar, stars, no lettering
  g.save(); g.translate(128, 170); g.rotate(-0.6); g.fillStyle = '#f4f1ea'; g.beginPath(); g.ellipse(0, 40, 46, 36, 0, 0, 7); g.ellipse(0, 0, 34, 28, 0, 0, 7); g.fill(); g.fillRect(-8, -150, 16, 140); g.fillRect(-12, -176, 24, 34); g.restore();
  g.beginPath(); g.moveTo(150, 60); g.lineTo(90, 170); g.lineTo(130, 170); g.lineTo(96, 300); g.lineTo(186, 146); g.lineTo(146, 146); g.lineTo(190, 60); g.closePath(); g.fillStyle = '#e8322a'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffd23a'; g.stroke();
  g.fillStyle = '#ffd23a'; for (const [x, y] of [[50, 60], [210, 250], [60, 300]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8 : 18; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }
  return c; }
function drawPicture() { const [c, g] = cv(256, 192); g.fillStyle = '#c8962a'; g.fillRect(0, 0, 256, 192); const v = g.createLinearGradient(0, 14, 0, 178); v.addColorStop(0, '#ffb35e'); v.addColorStop(1, '#ffe8b0'); g.fillStyle = v; g.fillRect(14, 14, 228, 164);
  g.fillStyle = '#5a7ad8'; g.beginPath(); g.moveTo(14, 178); g.lineTo(100, 70); g.lineTo(170, 150); g.lineTo(210, 110); g.lineTo(242, 150); g.lineTo(242, 178); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(84, 90); g.lineTo(100, 70); g.lineTo(116, 90); g.fill(); g.fillStyle = '#ff6a3a'; g.beginPath(); g.arc(190, 60, 20, 0, 7); g.fill(); return c; }
function drawPlaque(t: string, bg: string) { const [c, g] = cv(640, 150); g.fillStyle = '#3a2418'; rrect(g, 0, 0, 640, 150, 18); g.fill(); g.fillStyle = bg; rrect(g, 12, 12, 616, 126, 12); g.fill();
  g.strokeStyle = '#ffd23a'; g.lineWidth = 5; rrect(g, 24, 24, 592, 102, 10); g.stroke(); outlined(g, t, 320, 78, fitFont(g, t, 72, 560), '#ffffff', '#1a1430', 0.06); return c; }
function drawNamePlate(t: string) { const [c, g] = cv(320, 96); g.fillStyle = '#1e1c24'; g.fillRect(0, 0, 320, 96); g.strokeStyle = '#ffd23a'; g.lineWidth = 6; g.strokeRect(6, 6, 308, 84); outlined(g, t, 160, 50, fitFont(g, t, 50, 280), '#ffffff', '#1e1c24', 0.04); return c; }
function drawLeaf() { const [c, g] = cv(256, 160); g.clearRect(0, 0, 256, 160); g.fillStyle = '#2fa85a'; g.beginPath(); g.moveTo(8, 80); g.bezierCurveTo(60, -10, 200, 0, 250, 80); g.bezierCurveTo(200, 160, 60, 170, 8, 80); g.fill();
  g.strokeStyle = '#1f7a3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(8, 80); g.lineTo(250, 80); g.stroke(); return c; }
function drawGlow() { const [c, g] = cv(128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.3, 'rgba(255,255,255,.42)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); return c; }
function drawRays() { const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512); g.translate(256, 256);
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; const v = g.createLinearGradient(0, 0, Math.cos(a) * 256, Math.sin(a) * 256); v.addColorStop(0, 'rgba(255,250,210,.9)'); v.addColorStop(1, 'rgba(255,240,160,0)');
    g.fillStyle = v; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - 0.09) * 256, Math.sin(a - 0.09) * 256); g.lineTo(Math.cos(a + 0.09) * 256, Math.sin(a + 0.09) * 256); g.closePath(); g.fill(); }
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 140); r.addColorStop(0, 'rgba(255,255,230,1)'); r.addColorStop(1, 'rgba(255,255,230,0)'); g.fillStyle = r; g.fillRect(-256, -256, 512, 512); return c; }
/** sayur usus (the user's photo, re-drawn): curly tan intestine strips in a yellow-orange spice coat, long green beans, red chili slices */
function usus(g: G2, cx: number, cy: number, rx: number, ry: number, n = 40) {
  g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.clip();
  g.fillStyle = '#d89a3a'; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  const s = rx / 200;
  for (let i = 0; i < n; i++) { const x = cx + (rnd() - 0.5) * rx * 1.9, y = cy + (rnd() - 0.5) * ry * 1.9, a = rnd() * 6.3, L = (40 + rnd() * 50) * s;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + Math.cos(a) * L, y + Math.sin(a) * L - 20 * s, x + Math.cos(a + 1.4) * L, y + Math.sin(a + 1.4) * L + 18 * s, x + Math.cos(a + 0.6) * L * 1.4, y + Math.sin(a + 0.6) * L * 1.4);
    g.lineCap = 'round'; g.lineWidth = 15 * s; g.strokeStyle = '#8a5a1a'; g.stroke(); g.lineWidth = 11 * s; g.strokeStyle = i % 3 ? '#e8b25a' : '#d9a048'; g.stroke(); g.lineWidth = 3 * s; g.strokeStyle = 'rgba(255,240,190,.6)'; g.stroke(); }
  for (let i = 0; i < n * 0.45; i++) { const x = cx + (rnd() - 0.5) * rx * 1.8, y = cy + (rnd() - 0.5) * ry * 1.8, a = rnd() * 6.3, L = (34 + rnd() * 26) * s;
    g.beginPath(); g.moveTo(x - Math.cos(a) * L, y - Math.sin(a) * L); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.lineCap = 'round'; g.lineWidth = 15 * s; g.strokeStyle = '#1f6a2a'; g.stroke(); g.lineWidth = 11 * s; g.strokeStyle = '#3fae3a'; g.stroke();
    g.lineWidth = 3 * s; g.strokeStyle = 'rgba(200,255,170,.6)'; g.stroke(); }
  for (let i = 0; i < n * 0.3; i++) { const x = cx + (rnd() - 0.5) * rx * 1.7, y = cy + (rnd() - 0.5) * ry * 1.7, a = rnd() * 6.3;
    g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 22 * s, 8 * s, 0, 0, 7); g.fillStyle = '#e8261e'; g.fill(); g.lineWidth = 2.5 * s; g.strokeStyle = '#8a0a0a'; g.stroke();
    g.fillStyle = '#ffe8a0'; for (const d of [-8, 0, 8]) { g.beginPath(); g.arc(d * s, 0, 2.4 * s, 0, 7); g.fill(); } g.restore(); }
  g.restore(); }
function drawUcusTop() { const [c, g] = cv(512, 512); g.fillStyle = '#cfeeff'; g.fillRect(0, 0, 512, 512); usus(g, 256, 256, 250, 250, 70); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, 0, 512, 40); return c; }
function drawUcusSide() { const [c, g] = cv(512, 128); g.fillStyle = '#d89a3a'; g.fillRect(0, 0, 512, 128); usus(g, 256, 64, 300, 90, 40); g.fillStyle = 'rgba(200,235,255,.45)'; g.fillRect(0, 0, 512, 128);
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, 6, 512, 8); return c; }
function drawBungkus() { const [c, g] = cv(512, 512); g.fillStyle = '#b88a5a'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(80,50,20,.35)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(rnd() * 512, rnd() * 512); g.lineTo(rnd() * 512, rnd() * 512); g.stroke(); }
  g.fillStyle = '#e8e2d0'; g.fillRect(40, 40, 432, 432);   // waxed paper inside
  g.fillStyle = '#fbfaf4'; g.beginPath(); g.ellipse(230, 270, 150, 130, 0, 0, 7); g.fill();   // rice
  g.fillStyle = 'rgba(200,190,170,.6)'; for (let i = 0; i < 90; i++) { g.beginPath(); g.ellipse(100 + rnd() * 260, 160 + rnd() * 220, 7, 3, rnd() * 3, 0, 7); g.fill(); }
  g.fillStyle = '#3a7a2a'; g.beginPath(); g.ellipse(380, 160, 70, 50, 0.4, 0, 7); g.fill();   // daun singkong
  g.fillStyle = '#5aa83a'; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(350 + rnd() * 60, 130 + rnd() * 60, 18, 8, rnd() * 3, 0, 7); g.fill(); }
  g.fillStyle = '#8ac83a'; g.beginPath(); g.ellipse(160, 140, 55, 30, -0.3, 0, 7); g.fill();   // green sambal
  g.fillStyle = '#c8501a'; g.beginPath(); g.ellipse(340, 360, 120, 70, 0, 0, 7); g.fill();   // gulai sauce
  // one tiny drumstick
  g.save(); g.translate(330, 340); g.rotate(-0.4); g.fillStyle = '#a8501a'; g.beginPath(); g.ellipse(0, 0, 44, 30, 0, 0, 7); g.fill(); g.fillStyle = '#f4ead6'; g.fillRect(36, -7, 40, 14); g.beginPath(); g.arc(78, -8, 9, 0, 7); g.arc(78, 8, 9, 0, 7); g.fill(); g.restore();
  return c; }
function drawHeadSleep() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256);
  // Wancoy's ball head lying on its side on the pillow: closed eyes, open snoring mouth, a drool drop, the black crop
  g.save(); g.translate(128, 132); g.rotate(-1.35);
  g.beginPath(); g.ellipse(0, 0, 86, 80, 0, 0, 7); g.fillStyle = '#fbfaf6'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(-88, -14); g.quadraticCurveTo(-90, -70, -50, -86); for (const [x, y] of [[-34, -100], [-18, -88], [-2, -104], [14, -90], [30, -104], [44, -88], [62, -94]] as [number, number][]) g.lineTo(x, y);
  g.quadraticCurveTo(90, -66, 88, -14); g.quadraticCurveTo(50, -40, 0, -36); g.quadraticCurveTo(-50, -40, -88, -14); g.closePath(); g.fillStyle = '#17141c'; g.fill(); g.lineWidth = 6; g.stroke();
  g.lineWidth = 7; g.strokeStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 30, 4, 14, 0.2, Math.PI - 0.2); g.stroke(); }
  g.beginPath(); g.ellipse(0, 44, 16, 12, 0, 0, 7); g.fillStyle = '#7a1a2a'; g.fill(); g.lineWidth = 6; g.stroke();
  g.beginPath(); g.ellipse(22, 62, 7, 11, 0.3, 0, 7); g.fillStyle = '#9ad8ff'; g.fill(); g.lineWidth = 3; g.stroke();
  g.restore(); return c; }

// ---------- FX cards ----------
function drawQ() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 12); outlined(g, '?', 128, 136, 170, '#ffffff', INK, 0.14); return c; }
function drawVirus() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); virusDraw(g, 128, 128, 74, '#6ad83a'); return c; }
function note(g: G2, x: number, y: number, w: number, h: number, rot: number) { g.save(); g.translate(x, y); g.rotate(rot);
  rrect(g, -w / 2, -h / 2, w, h, 10); g.fillStyle = '#f0646e'; g.fill(); ink(g, 7);
  rrect(g, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 8); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.stroke();
  g.beginPath(); g.ellipse(0, 0, h * 0.26, h * 0.26, 0, 0, 7); g.fillStyle = '#ffd0b0'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#a8303a'; g.stroke();
  outlined(g, '100', -w * 0.3, -h * 0.18, 30, '#ffffff', '#a8303a', 0.18); outlined(g, '100', w * 0.3, h * 0.2, 30, '#ffffff', '#a8303a', 0.18); g.restore(); }
function drawCash() { const [c, g] = cv(360, 200); g.clearRect(0, 0, 360, 200); note(g, 180, 100, 330, 170, -0.08); return c; }
function drawMoney(v: number) { const [c, g] = cv(640, 560); g.clearRect(0, 0, 640, 560);
  rrect(g, 14, 14, 612, 532, 40); g.fillStyle = v ? '#ffe9ef' : '#e8fff0'; g.fill(); ink(g, 12);
  const t = v ? 'JADI...' : 'BIASANYA', col = v ? '#e2312b' : '#2faa5a';
  outlined(g, t, 320, 96, fitFont(g, t, 96, 540), col, INK, 0.14);
  if (!v) { for (let i = 0; i < 9; i++) { const y = 470 - i * 30; rrect(g, 150, y - 30, 340, 42, 8); g.fillStyle = i % 2 ? '#e8505a' : '#f06a72'; g.fill(); ink(g, 6); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(300, y - 30, 40, 42); }
    note(g, 330, 200, 300, 140, 0.1); }
  else { rrect(g, 180, 440, 280, 36, 8); g.fillStyle = '#f06a72'; g.fill(); ink(g, 6); g.fillStyle = '#ffffff'; g.fillRect(300, 440, 36, 36); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(300, 440, 36, 36);
    g.strokeStyle = 'rgba(36,23,38,.35)'; g.setLineDash([16, 14]); g.lineWidth = 6; rrect(g, 150, 190, 340, 250, 14); g.stroke(); g.setLineDash([]);
    outlined(g, '?', 320, 310, 120, '#ffffff', INK, 0.12); }
  return c; }
function drawStamp(t: string, col: string) { const [c, g] = cv(720, 240); g.clearRect(0, 0, 720, 240); g.save(); g.translate(360, 120); g.rotate(-0.08);
  rrect(g, -340, -100, 680, 200, 26); g.fillStyle = 'rgba(255,255,255,.92)'; g.fill(); g.lineWidth = 16; g.strokeStyle = col; g.stroke();
  rrect(g, -316, -78, 632, 156, 18); g.lineWidth = 6; g.stroke();
  outlined(g, t, 0, 4, fitFont(g, t, 120, 580), col, 'rgba(255,255,255,0)', 0.0); g.restore(); return c; }
function drawFly() { const [c, g] = cv(160, 128); g.clearRect(0, 0, 160, 128);
  g.fillStyle = 'rgba(200,230,255,.85)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(80 + s * 22, 40, 26, 14, s * 0.5, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  g.beginPath(); g.ellipse(80, 66, 22, 26, 0, 0, 7); g.fillStyle = '#2a2a3a'; g.fill(); ink(g, 5); g.fillStyle = '#e2312b'; for (const s of [-1, 1]) { g.beginPath(); g.arc(80 + s * 10, 50, 7, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 3; for (const s of [-1, 1]) for (const k of [0, 1]) { g.beginPath(); g.moveTo(80 + s * 16, 72 + k * 10); g.lineTo(80 + s * 34, 84 + k * 14); g.stroke(); } return c; }
function drawZ() { const [c, g] = cv(160, 160); g.clearRect(0, 0, 160, 160); outlined(g, 'Z', 80, 84, 130, '#9ad8ff', INK, 0.16); return c; }
function drawClock() { const [c, g] = cv(420, 500); g.clearRect(0, 0, 420, 500);
  g.beginPath(); g.arc(210, 210, 190, 0, 7); g.fillStyle = '#e2312b'; g.fill(); ink(g, 12); g.beginPath(); g.arc(210, 210, 160, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); ink(g, 8);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(210 + Math.cos(a) * 140, 210 + Math.sin(a) * 140); g.lineTo(210 + Math.cos(a) * 124, 210 + Math.sin(a) * 124); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); }
  const hand = (a: number, L: number, w: number) => { g.beginPath(); g.moveTo(210, 210); g.lineTo(210 + Math.sin(a) * L, 210 - Math.cos(a) * L); g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
  hand(10 / 12 * Math.PI * 2, 90, 18); hand(0, 130, 11); g.beginPath(); g.arc(210, 210, 14, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 5);
  for (const s of [-1, 1]) { g.beginPath(); g.arc(210 + s * 130, 46, 44, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 9); }
  rrect(g, 90, 410, 240, 80, 22); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 9); outlined(g, '10:00', 210, 452, 56, INK, '#ffd23a', 0.02); return c; }
function drawText(t: string, fill: string, w = 760, h = 240) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  const fs = fitFont(g, t, h * 0.62, w * 0.92); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.06); outlined(g, t, 0, 0, fs, fill, INK, 0.24); g.restore(); return c; }
function drawPisah() { const [c, g] = cv(760, 520); g.clearRect(0, 0, 760, 520);
  rrect(g, 14, 14, 732, 492, 40); g.fillStyle = '#fff6e0'; g.fill(); ink(g, 12);
  outlined(g, 'PISAH RANJANG', 380, 92, fitFont(g, 'PISAH RANJANG', 92, 660), '#e2312b', INK, 0.14);
  const bed = (x: number, col: string) => { rrect(g, x - 120, 300, 240, 110, 14); g.fillStyle = col; g.fill(); ink(g, 8); rrect(g, x - 130, 220, 26, 200, 8); g.fillStyle = '#8a5a2a'; g.fill(); ink(g, 7);
    rrect(g, x - 100, 270, 80, 44, 16); g.fillStyle = '#ffffff'; g.fill(); ink(g, 6); g.fillStyle = '#5a3a1a'; g.fillRect(x - 118, 410, 14, 30); g.fillRect(x + 104, 410, 14, 30); };
  bed(200, '#3a8af0'); bed(560, '#ff6a8a');
  g.beginPath(); g.moveTo(380, 160); for (let i = 1; i <= 8; i++) g.lineTo(380 + (i % 2 ? 24 : -24), 160 + i * 38); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.lineWidth = 7; g.strokeStyle = '#ffd23a'; g.stroke();
  return c; }
function drawTag(t: string, bg: string, fg: string) { const [c, g] = cv(640, 220); g.clearRect(0, 0, 640, 220);
  g.beginPath(); g.moveTo(290, 160); g.lineTo(320, 212); g.lineTo(350, 160); g.closePath(); g.fillStyle = bg; g.fill(); ink(g, 10);
  rrect(g, 12, 12, 616, 152, 70); g.fillStyle = bg; g.fill(); ink(g, 12); rrect(g, 30, 26, 580, 30, 15); g.fillStyle = 'rgba(255,255,255,.32)'; g.fill();
  outlined(g, t, 320, 92, fitFont(g, t, 90, 540), fg, INK, 0.16); return c; }
function drawBurst(t: string, fill: string, stroke: string, burst: string, w = 720, h = 420) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  g.beginPath(); const n = 14; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.66 : 0.98 - 0.08 * ((i * 7) % 3); g.lineTo(w / 2 + Math.cos(a) * r * w * 0.48, h / 2 + Math.sin(a) * r * h * 0.48); }
  g.closePath(); g.fillStyle = burst; g.fill(); ink(g, 10);
  const fs = fitFont(g, t, h * 0.34, w * 0.64); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.08); outlined(g, t, 0, 0, fs, fill, stroke, 0.22); g.restore(); return c; }
function drawPlate() { const [c, g] = cv(640, 520); g.clearRect(0, 0, 640, 520);
  g.beginPath(); g.ellipse(320, 290, 300, 210, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); ink(g, 12);
  g.beginPath(); g.ellipse(320, 290, 262, 176, 0, 0, 7); g.lineWidth = 4; g.strokeStyle = '#9aa0b8'; g.stroke();
  usus(g, 320, 284, 232, 150, 60);
  rrect(g, 200, 8, 240, 70, 24); g.fillStyle = '#e2312b'; g.fill(); ink(g, 8); outlined(g, 'UCUS', 320, 44, 50, '#ffffff', INK, 0.1); return c; }
function drawStar() { const [c, g] = cv(128, 128); g.clearRect(0, 0, 128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,220,.95)'); v.addColorStop(0.3, 'rgba(255,240,160,.35)'); v.addColorStop(1, 'rgba(255,240,160,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#fffbe0'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 7 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); return c; }
function drawPrice() { const [c, g] = cv(560, 420); g.clearRect(0, 0, 560, 420);
  g.save(); g.translate(280, 215); g.rotate(-0.06);
  g.beginPath(); g.moveTo(-250, -150); g.lineTo(200, -150); g.lineTo(262, 0); g.lineTo(200, 150); g.lineTo(-250, 150); g.closePath(); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 12);
  g.beginPath(); g.arc(196, 0, 22, 0, 7); g.fillStyle = '#ffffff'; g.fill(); ink(g, 7);
  outlined(g, 'NASI PADANG', -30, -82, fitFont(g, 'NASI PADANG', 58, 400), '#ffffff', INK, 0.16);
  outlined(g, 'Rp10.000', -30, 30, fitFont(g, 'Rp10.000', 110, 400), '#e2312b', INK, 0.12);
  outlined(g, '(CEBAN)', -30, 112, 40, INK, '#ffd23a', 0.02); g.restore(); return c; }
function drawChicken() { const [c, g] = cv(720, 460); g.clearRect(0, 0, 720, 460);
  rrect(g, 14, 14, 692, 432, 40); g.fillStyle = '#fff6e0'; g.fill(); ink(g, 12);
  const piece = (x: number, y: number, rot: number, lower: boolean) => { g.save(); g.translate(x, y); g.rotate(rot);
    if (lower) { g.beginPath(); g.ellipse(-20, 0, 80, 56, 0, 0, 7); g.fillStyle = '#b8601e'; g.fill(); ink(g, 8); g.fillStyle = '#f4ead6'; g.fillRect(52, -14, 70, 28); ink(g, 0.01); g.beginPath(); g.arc(126, -14, 17, 0, 7); g.arc(126, 14, 17, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
    else { g.beginPath(); g.moveTo(-90, -40); g.quadraticCurveTo(0, -80, 80, -36); g.lineTo(90, 40); g.quadraticCurveTo(0, 74, -90, 40); g.closePath(); g.fillStyle = '#c8701e'; g.fill(); ink(g, 8); }
    g.fillStyle = 'rgba(255,220,150,.45)'; g.beginPath(); g.ellipse(-30, -18, 34, 12, -0.3, 0, 7); g.fill(); g.restore(); };
  piece(210, 250, -0.1, false); piece(500, 250, 0.1, true);
  g.setLineDash([22, 16]); g.beginPath(); g.moveTo(350, 130); g.lineTo(350, 380); g.lineWidth = 9; g.strokeStyle = '#e2312b'; g.stroke(); g.setLineDash([]);
  for (const [t, x] of [['ATAS', 190], ['BAWAH', 515]] as [string, number][]) { outlined(g, 'PAHA', x, 64, 44, '#2f6fd0', INK, 0.1); outlined(g, t, x, 116, 44, '#2f6fd0', INK, 0.1); }
  outlined(g, 'DIPISAH!', 360, 404, 54, '#e2312b', INK, 0.14); return c; }
function drawTear() { const [c, g] = cv(128, 176); g.clearRect(0, 0, 128, 176); g.beginPath(); g.moveTo(64, 10); g.bezierCurveTo(90, 60, 118, 92, 118, 118); g.arc(64, 118, 54, 0, Math.PI); g.bezierCurveTo(10, 92, 38, 60, 64, 10); g.closePath();
  g.fillStyle = '#7fd2ff'; g.fill(); ink(g, 9); g.beginPath(); g.ellipse(46, 118, 12, 22, 0.3, 0, 7); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(); return c; }

export type RumahMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const card = (c: HTMLCanvasElement) => basic({map: clamp(c), alphaTest: 0.42, side: THREE.DoubleSide});
  const glowT = tx(drawGlow());
  const add = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({color: c, map: glowT, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  return {
    // walls / floors
    wallW: toon({map: tx(drawWall('#f2b234', '#d88a1a', '#fff0b8'), 3, 1)}), wallT: toon({map: tx(drawWall('#1fb0a5', '#128a82', '#bff4ee'), 6, 1)}),
    wallI: toon({map: tx(drawWall('#ff7a8f', '#e0506a', '#ffe0e6'), 3, 1)}), wallM: toon({map: tx(drawWall('#2f5fc8', '#1f3f98', '#ffd23a'), 5, 1)}),
    wallOut: toon({color: '#f4ead6'}), cut: toon({color: '#3a2a3a'}), slab: toon({color: '#6a5a6a'}),
    tileW: toon({map: tx(drawTiles('#e8dcc6', '#f6eedc', '#bfae94'), 4, 4)}), tileT: toon({map: tx(drawTiles('#f2e6cc', '#e2d0aa', '#b8a07a'), 8, 4)}), tileI: toon({map: tx(drawTiles('#f6e2e6', '#ead0d6', '#c8a8b0'), 4, 4)}),
    medFloor: toon({map: tx(drawPlanks(['#c98a4a', '#b9783c', '#d49656', '#c2803f']), 3, 2)}), medWood: toon({color: '#7a4a2a'}),
    grass: toon({color: '#5ac84a'}), backsplash: toon({map: tx(drawTiles('#ffffff', '#cfe8ff', '#9ab8d8'), 4, 1)}),
    // furniture
    wood: toon({color: '#a8642a'}), woodLight: toon({color: '#d8913e'}), woodDark: toon({color: '#6a3a1e'}), white: toon({color: '#f6f4ee'}), black: toon({color: '#1e1c24'}),
    mattress: toon({color: '#f6f4ee'}), sheetW: toon({map: tx(drawCheck('#3a8af0', '#1f5ad0'), 2, 2)}), pillow: toon({color: '#fffaf0'}), sheetI: toon({map: tx(drawCheck('#ff8fb0', '#ff5f8a'), 2, 2)}),
    sofa: toon({color: '#e8462a'}), sofaDark: toon({color: '#b8321e'}), cushion: toon({color: '#ffd23a'}),
    tvOff: basic({map: clamp(drawTvNews(false))}), tvOn: basic({map: clamp(drawTvNews(true))}), tvGlow: add('#6a9aff', 0.4),
    door: toon({color: '#c8501e'}), doorFrame: toon({color: '#f4ead6'}), knob: toon({color: '#ffd23a'}),
    table: toon({color: '#c98a4a'}), cloth: toon({map: tx(drawCheck('#fff6e0', '#ff6a5a', 10), 2, 2)}), chair: toon({color: '#8a4a22'}),
    tudung: toon({color: '#e2312b'}), tudungRim: toon({color: '#ffd23a'}), plate: toon({color: '#ffffff'}), rice: toon({color: '#fbfaf4'}), riceCooker: toon({color: '#f4f2ee'}), rcLid: toon({color: '#ff8fb8'}),
    counter: toon({color: '#2f8a8a'}), counterTop: toon({color: '#e8e2d6'}), stove: toon({color: '#2a2a30'}), wok: toon({color: '#3a3a44'}), pot: toon({color: '#c8ccd6'}), flame: add('#ff8a3a', 0.7),
    fridge: toon({color: '#d8f0ff'}), fridgeLine: toon({color: '#9ab8d0'}), cabinet: toon({color: '#ffd23a'}),
    food: [toon({color: '#e8501e'}), toon({color: '#3fae3a'}), toon({color: '#ffc83a'}), toon({color: '#a85a2a'}), toon({color: '#ff6a8a'})],
    fanBlade: toon({color: '#3fc8f0'}), fanBody: toon({color: '#f4f2ee'}), poster: toon({map: clamp(drawPoster())}), clothes: [toon({color: '#3fc8b8'}), toon({color: '#ffd23a'}), toon({color: '#7a5ae0'}), toon({color: '#ff5f8a'}), toon({color: '#2faa5a'}), toon({color: '#f4f1ea'})],
    sky: basic({map: clamp(drawSkyWin())}), winFrame: toon({color: '#ffffff'}),
    lemari: toon({color: '#b86a2a'}), lemariDark: toon({color: '#5a2e14'}), mirror: basic({color: '#cfe8ff'}),
    headSleep: toon({map: clamp(drawHeadSleep()), alphaTest: 0.5, side: THREE.DoubleSide}),
    ucusTop: toon({map: clamp(drawUcusTop())}), ucusSide: toon({map: clamp(drawUcusSide())}), lid: toon({color: '#7fd0ff'}), bungkus: toon({map: clamp(drawBungkus())}),
    glow: add('#fff2a8', 0.75), rays: new THREE.MeshBasicMaterial({map: tx(drawRays()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}),
    green: toon({color: '#2f8a4a'}), plaque: basic({map: clamp(drawPlaque('RUANG MEDIASI', '#1f3f98'))}), plate1: basic({map: clamp(drawNamePlate('PIHAK I'))}), plate2: basic({map: clamp(drawNamePlate('PIHAK II'))}),
    picture: toon({map: clamp(drawPicture())}), glass: basic({color: '#cfeeff', transparent: true, opacity: 0.6}), pot2: toon({color: '#e8783a'}), stem: toon({color: '#2a7a3a'}), leaf: toon({map: clamp(drawLeaf()), alphaTest: 0.5, side: THREE.DoubleSide}),
    // fx
    q: card(drawQ()), virus: card(drawVirus()), cash: card(drawCash()), money: [card(drawMoney(0)), card(drawMoney(1))],
    stamps: [card(drawStamp('DIRUMAHKAN', '#e2312b')), card(drawStamp('CEBAN!', '#e2312b')), card(drawStamp('DIUMPETIN', '#7a3bd0'))],
    fly: card(drawFly()), z: card(drawZ()), clock: card(drawClock()), lauk: card(drawText('LAUK MANA?', '#ffd23a')), pisah: card(drawPisah()),
    tags: [card(drawTag('KAMAR WANCOY', '#ffd23a', INK)), card(drawTag('KAMAR ISTRI', '#ff6a8a', '#ffffff'))],
    burst: card(drawBurst('UCUS!', '#ffffff', INK, '#ff5f2a')), plateCard: card(drawPlate()), star: new THREE.MeshBasicMaterial({map: tx(drawStar()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}),
    price: card(drawPrice()), chicken: card(drawChicken()), tersinggung: card(drawBurst('SAYA TERSINGGUNG!', '#ffffff', INK, '#e2312b', 900, 420)),
    bukti: card(drawTag('BARANG BUKTI', '#e2312b', '#ffffff')), tear: card(drawTear()),
  };
}
export const useRumahMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number}> = ({p, r, h, m, rr, r3, seg = 20}) => (
  <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rr ?? r, r, h, seg]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number}> = ({p, s, m, r, ro}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow renderOrder={ro}><planeGeometry args={s} /></mesh>);
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);
/** camera-facing (yaw only) card; nd: slide nd metres toward the camera along the view ray (same screen spot and size) */
const Bill: React.FC<{p: V3; m: THREE.Material; w: number; h: number; cam: THREE.Vector3; k?: number; ro?: number; rz?: number; nd?: number}> = ({p, m, w, h, cam, k = 1, ro = 30, rz = 0, nd = 0}) => {
  if (k <= 0.002) return null;
  let q = p, sc = 1;
  if (nd > 0) { const dx = cam.x - p[0], dy = cam.y - p[1], dz = cam.z - p[2], L = Math.hypot(dx, dy, dz), u = Math.min(nd, L * 0.5) / Math.max(1e-6, L); q = [p[0] + dx * u, p[1] + dy * u, p[2] + dz * u]; sc = 1 - u; }
  return <mesh position={q} rotation={[0, yawTo(cam, q), rz]} scale={[w * k * sc, h * k * sc, 1]} material={m} renderOrder={ro}><planeGeometry args={[1, 1]} /></mesh>;
};

/** a room shell: floor, back wall, a window (optional), the cut-section caps on top of the walls */
const Room: React.FC<{m: RumahMats; x0: number; x1: number; wall: THREE.Material; floor: THREE.Material; win?: number}> = ({m, x0, x1, wall, floor, win}) => {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  return (<>
    <Plane p={[cx, 0.002, (ZB + ZF + FRONT) / 2]} s={[w, ZF + FRONT - ZB]} m={floor} r={FLOOR} />
    <Box p={[cx, WH / 2, ZB - 0.06]} s={[w, WH, 0.12]} m={wall} cast={false} />
    <Box p={[cx, WH + 0.03, ZB - 0.06]} s={[w, 0.06, 0.14]} m={m.cut} cast={false} />
    <Box p={[cx, 0.05, ZB + 0.01]} s={[w, 0.1, 0.03]} m={m.woodDark} cast={false} />
    {win !== undefined && <group position={[win, 1.55, ZB + 0.005]}>
      <mesh material={m.sky}><planeGeometry args={[1.0, 0.95]} /></mesh>
      {[[-0.53, 0, 0.08, 1.06], [0.53, 0, 0.08, 1.06], [0, 0.5, 1.14, 0.08], [0, -0.5, 1.14, 0.08], [0, 0, 0.05, 1.0], [0, 0, 1.0, 0.05]].map(([x, y, sx, sy], i) =>
        <Box key={i} p={[x, y, 0.03]} s={[sx, sy, 0.06]} m={m.winFrame} cast={false} />)}
      <Box p={[0, -0.56, 0.08]} s={[1.24, 0.06, 0.16]} m={m.winFrame} cast={false} /></group>}
  </>);
};
/** wall along z at x (side wall / partition) from z0 to z1, with its cut cap */
const ZWall: React.FC<{m: RumahMats; x: number; z0: number; z1: number; mat: THREE.Material}> = ({m, x, z0, z1, mat}) => (<>
  <Box p={[x, WH / 2, (z0 + z1) / 2]} s={[0.12, WH, z1 - z0]} m={mat} cast={false} />
  <Box p={[x, WH + 0.03, (z0 + z1) / 2]} s={[0.14, 0.06, z1 - z0]} m={m.cut} cast={false} />
  <Box p={[x, WH / 2, z1 + 0.005]} s={[0.14, WH + 0.06, 0.02]} m={m.cut} cast={false} /></>);

const Plant: React.FC<{m: RumahMats; p: V3; s?: number}> = ({m, p, s = 1}) => (<group position={p} scale={[s, s, s]}>
  <Cyl p={[0, 0.22, 0]} r={0.2} rr={0.26} h={0.44} m={m.pot2} />
  {Array.from({length: 8}, (_, i) => { const a = i * 2.39, h = 0.55 + (i % 3) * 0.25, x = Math.cos(a) * 0.18, z = Math.sin(a) * 0.18;
    return <group key={i}><Cyl p={[x * 0.5, 0.44 + h / 2, z * 0.5]} r={0.01} h={h} m={m.stem} r3={[Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]} seg={6} />
      <mesh position={[x * 1.6, 0.44 + h, z * 1.6]} rotation={[-0.5 + 0.2 * Math.sin(i), a, 0.4 * Math.cos(i)]} material={m.leaf} castShadow><planeGeometry args={[0.5, 0.32]} /></mesh></group>; })}
</group>);
const Chair: React.FC<{m: RumahMats; p: V3; ry?: number}> = ({m, p, ry = 0}) => (<group position={p} rotation={[0, ry, 0]}>
  <Box p={[0, 0.45, 0]} s={[0.46, 0.05, 0.44]} m={m.chair} />
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <Box key={i} p={[sx * 0.2, 0.22, sz * 0.19]} s={[0.04, 0.44, 0.04]} m={m.chair} />)}
  <Box p={[0, 0.78, -0.2]} s={[0.46, 0.62, 0.04]} m={m.chair} /></group>);
/** the ucus container: clear blue box, sayur usus inside, a lid (open = lid lifted off); centre of the base at p */
const UcusBox: React.FC<{m: RumahMats; p: V3; ry?: number; s?: number; open?: number}> = ({m, p, ry = 0, s = 1, open = 0}) => (<group position={p} rotation={[0, ry, 0]} scale={[s, s, s]}>
  <Box p={[0, 0.045, 0]} s={[0.3, 0.09, 0.2]} m={m.ucusSide} />
  <mesh position={[0, 0.0905, 0]} rotation={FLOOR} material={m.ucusTop}><planeGeometry args={[0.29, 0.19]} /></mesh>
  <Box p={[0, 0.1 + open * 0.16, -open * 0.05]} s={[0.32, 0.02, 0.22]} r={[-open * 0.5, 0, 0]} m={m.lid} /></group>);

export const RumahSet: React.FC<{m: RumahMats; f: number; st: RumahState; cam: THREE.Vector3}> = ({m, f, st, cam}) => {
  const bob = Math.sin(f * 0.2);
  const tt = TABLE, th = tt.h, lift = st.tudung;
  const lw = LEMARI.w / 2, la = st.lemari * 1.9;
  const near = (x0: number, x1: number) => cam.x > x0 - 14 && cam.x < x1 + 14;
  const house = near(KW.x0, TG.x1), med = near(MED.x0, MED.x1);
  return (<>
    <Plane p={[0, -0.02, 0]} s={[140, 80]} m={m.grass} r={FLOOR} />
    {house && <>
      {/* floor slab edge (the cut) */}
      <Box p={[0, -0.12, ZF + FRONT + 0.02]} s={[TG.x1 - KW.x0 + 0.24, 0.26, 0.06]} m={m.slab} cast={false} />
      <Box p={[(KW.x0 + TG.x1) / 2, -0.12, (ZB + ZF + FRONT) / 2]} s={[TG.x1 - KW.x0, 0.22, ZF + FRONT - ZB]} m={m.slab} cast={false} />
      <Room m={m} x0={KW.x0} x1={KW.x1} wall={m.wallW} floor={m.tileW} win={-5.4} />
      <Room m={m} x0={TG.x0} x1={TG.x1} wall={m.wallT} floor={m.tileT} />
      <Room m={m} x0={KI.x0} x1={KI.x1} wall={m.wallI} floor={m.tileI} win={-1.35} />
      <ZWall m={m} x={KW.x0 - 0.06} z0={ZB - 0.12} z1={ZF} mat={m.wallW} />
      <ZWall m={m} x={TG.x1 + 0.06} z0={ZB - 0.12} z1={ZF} mat={m.wallT} />
      <ZWall m={m} x={KW.x1} z0={ZB} z1={ZF} mat={m.wallOut} />
      <ZWall m={m} x={TG.x0} z0={ZB} z1={PART_Z} mat={m.wallOut} />

      {/* ===== KAMAR WANCOY ===== */}
      <group position={[BED_W.x, 0, BED_W.z]}>
        <Box p={[0, 0.18, 0]} s={[BED_W.l, 0.22, BED_W.w]} m={m.wood} />
        <Box p={[-BED_W.l / 2 - 0.04, 0.5, 0]} s={[0.08, 1.0, BED_W.w + 0.06]} m={m.woodDark} />
        <Box p={[0, 0.36, 0]} s={[BED_W.l - 0.04, 0.16, BED_W.w - 0.06]} m={m.mattress} />
        <Box p={[-BED_W.l / 2 + 0.28, 0.5, 0]} s={[0.34, 0.12, 0.62]} m={m.pillow} />
        <Box p={[0.3, 0.455, 0]} s={[1.3, 0.04, BED_W.w - 0.02]} m={m.sheetW} />
        {st.sleep > 0.01 && <>
          <mesh position={[0.25, 0.52, 0.02]} scale={[0.95, 0.2 + 0.01 * bob, 0.5]} material={m.sheetW} castShadow><sphereGeometry args={[1, 20, 12]} /></mesh>
          <mesh position={[-BED_W.l / 2 + 0.36, 0.76, 0.18]} rotation={[0, yawTo(cam, [BED_W.x - BED_W.l / 2 + 0.36, 0.76, BED_W.z + 0.18]), 0]} material={m.headSleep}><planeGeometry args={[0.56, 0.56]} /></mesh>
        </>}
      </group>
      {/* fan, poster, clothes pile */}
      <group position={[-4.85, 0, -2.1]}>
        <Cyl p={[0, 0.03, 0]} r={0.2} h={0.06} m={m.fanBody} /><Cyl p={[0, 0.55, 0]} r={0.025} h={1.0} m={m.fanBody} />
        <group position={[0, 1.1, 0.05]} rotation={[0, -0.4, 0]}>
          <Cyl p={[0, 0, -0.06]} r={0.08} h={0.12} m={m.fanBody} r3={[Math.PI / 2, 0, 0]} />
          {[0, 1, 2].map((i) => <Box key={i} p={[0, 0, 0.02]} s={[0.06, 0.42, 0.01]} r={[0, 0, f * 0.9 + i * 2.09]} m={m.fanBlade} cast={false} />)}
          <mesh position={[0, 0, 0.04]} material={m.fanBody}><torusGeometry args={[0.24, 0.012, 6, 24]} /></mesh></group></group>
      <mesh position={[-7.0, 1.75, ZB + 0.01]} material={m.poster}><planeGeometry args={[0.62, 0.87]} /></mesh>
      {[0, 1, 2, 3].map((i) => <Box key={i} p={[-5.3 + i * 0.12, 0.06 + i * 0.05, -0.6 + (i % 2) * 0.1]} s={[0.5, 0.06, 0.4]} r={[0, i * 0.5, 0]} m={m.clothes[i]} />)}

      {/* ===== TENGAH: living ===== */}
      <group position={[TV.x, 0, TV.z]} rotation={[0, 0.3, 0]}>
        <Box p={[0, 0.28, 0]} s={[1.1, 0.56, 0.45]} m={m.cabinet} />
        <Box p={[0, 0.95, -0.02]} s={[1.02, 0.62, 0.06]} m={m.black} />
        <mesh position={[0, 0.95, 0.015]} material={st.tv > 0.5 ? m.tvOn : m.tvOff}><planeGeometry args={[0.94, 0.55]} /></mesh>
        {st.tv > 0.5 && <mesh position={[0, 0.95, 0.04]} material={m.tvGlow} scale={[1.8, 1.2, 1]}><planeGeometry args={[1, 1]} /></mesh>}
        <Box p={[0, 0.6, -0.02]} s={[0.12, 0.08, 0.12]} m={m.black} /></group>
      <group position={[SOFA.x, 0, SOFA.z]}>
        <Box p={[0, 0.22, 0]} s={[SOFA.w, 0.44, SOFA.d]} m={m.sofa} />
        <Box p={[0, 0.7, -SOFA.d / 2 + 0.1]} s={[SOFA.w, 0.62, 0.2]} m={m.sofaDark} />
        {[-1, 1].map((s) => <Box key={s} p={[s * (SOFA.w / 2 - 0.1), 0.56, 0]} s={[0.2, 0.3, SOFA.d]} m={m.sofaDark} />)}
        <Box p={[-0.5, 0.6, -0.15]} s={[0.36, 0.3, 0.12]} r={[0, 0, 0.2]} m={m.cushion} /></group>
      {/* front door (to the street) */}
      <group position={[DOOR.x, 0, ZB + 0.02]}>
        <Box p={[0, DOOR.h + 0.05, 0.02]} s={[DOOR.w + 0.2, 0.1, 0.08]} m={m.doorFrame} cast={false} />
        {[-1, 1].map((s) => <Box key={s} p={[s * (DOOR.w / 2 + 0.05), DOOR.h / 2, 0.02]} s={[0.1, DOOR.h, 0.08]} m={m.doorFrame} cast={false} />)}
        <mesh position={[0, DOOR.h / 2, 0.006]} material={m.sky}><planeGeometry args={[DOOR.w, DOOR.h]} /></mesh>
        <group position={[-DOOR.w / 2, 0, 0.04]} rotation={[0, st.door * 1.4, 0]}>
          <Box p={[DOOR.w / 2, DOOR.h / 2, 0]} s={[DOOR.w, DOOR.h, 0.05]} m={m.door} />
          <Cyl p={[DOOR.w - 0.12, 1.0, 0.04]} r={0.03} h={0.04} m={m.knob} r3={[Math.PI / 2, 0, 0]} /></group></group>
      <mesh position={[2.85, 1.85, ZB + 0.01]} material={m.picture}><planeGeometry args={[0.7, 0.52]} /></mesh>
      {/* wall clock (always ~10) */}
      <group position={CLOCK}>
        <Cyl p={[0, 0, 0]} r={0.2} h={0.05} m={m.cabinet} r3={[Math.PI / 2, 0, 0]} />
        <Cyl p={[0, 0, 0.03]} r={0.16} h={0.02} m={m.white} r3={[Math.PI / 2, 0, 0]} />
        <Box p={[-0.05, 0.03, 0.05]} s={[0.02, 0.11, 0.01]} r={[0, 0, 1.05]} m={m.black} cast={false} />
        <Box p={[0, 0.06, 0.05]} s={[0.014, 0.13, 0.01]} m={m.black} cast={false} /></group>

      {/* ===== TENGAH: dining ===== */}
      <group position={[tt.x, 0, tt.z]}>
        <Box p={[0, th - 0.025, 0]} s={[tt.w, 0.05, tt.d]} m={m.table} />
        <Box p={[0, th + 0.002, 0]} s={[tt.w + 0.02, 0.006, tt.d + 0.02]} m={m.cloth} cast={false} />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <Box key={i} p={[sx * (tt.w / 2 - 0.07), (th - 0.05) / 2, sz * (tt.d / 2 - 0.07)]} s={[0.06, th - 0.05, 0.06]} m={m.table} />)}
        {/* rice plate under the tudung */}
        <Cyl p={[0, th + 0.015, -0.05]} r={0.17} h={0.02} m={m.plate} />
        <mesh position={[0, th + 0.03, -0.05]} scale={[0.12, 0.06, 0.12]} material={m.rice}><sphereGeometry args={[1, 14, 10]} /></mesh>
        {[-0.45, 0.45].map((x) => <Cyl key={x} p={[x, th + 0.012, 0.1]} r={0.12} h={0.015} m={m.plate} />)}
        {st.padang < 0.5 && <group position={[lift * 0.62, th + lift * 0.32, -0.05 + lift * 0.08]} rotation={[-lift * 0.25, 0, -lift * 1.05]}>
          <mesh position={[0, 0.0, 0]} scale={[0.3, 0.24, 0.3]} material={m.tudung} castShadow><sphereGeometry args={[1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.tudungRim}><torusGeometry args={[0.3, 0.015, 6, 24]} /></mesh>
          <Cyl p={[0, 0.25, 0]} r={0.035} h={0.04} m={m.tudungRim} /></group>}
        {st.padang > 0.01 && <group position={[-0.32, th + 0.012, -0.1]} scale={[st.padang, st.padang, st.padang]}>
          <mesh rotation={FLOOR} material={m.bungkus}><planeGeometry args={[0.36, 0.36]} /></mesh>
          {[[0.18, 0, 0], [-0.18, 0, Math.PI], [0, 0.18, -Math.PI / 2], [0, -0.18, Math.PI / 2]].map(([x, z, a], i) =>
            <mesh key={i} position={[x, 0.025, z]} rotation={[0, a, 0.0]} material={m.bungkus}><boxGeometry args={[0.02, 0.05, 0.34]} /></mesh>)}</group>}
      </group>
      <Chair m={m} p={[tt.x - 0.35, 0, tt.z - 0.72]} /><Chair m={m} p={[tt.x + 0.35, 0, tt.z - 0.72]} />
      <Chair m={m} p={[tt.x + tt.w / 2 + 0.3, 0, tt.z]} ry={-Math.PI / 2} />

      {/* ===== TENGAH: kitchen ===== */}
      <Box p={[(COUNTER.x0 + COUNTER.x1) / 2, 1.5, ZB + 0.005]} s={[COUNTER.x1 - COUNTER.x0, 0.6, 0.01]} m={m.backsplash} cast={false} />
      <group position={[(COUNTER.x0 + COUNTER.x1) / 2, 0, COUNTER.z]}>
        <Box p={[0, COUNTER.h / 2 - 0.02, 0]} s={[COUNTER.x1 - COUNTER.x0, COUNTER.h - 0.04, COUNTER.d]} m={m.counter} />
        <Box p={[0, COUNTER.h - 0.02, 0.01]} s={[COUNTER.x1 - COUNTER.x0 + 0.04, 0.04, COUNTER.d + 0.04]} m={m.counterTop} />
        {[-0.3, 0.3].map((x) => <Box key={x} p={[x, 0.45, COUNTER.d / 2 + 0.005]} s={[0.5, 0.7, 0.01]} m={m.cabinet} cast={false} />)}
        <Box p={[0, 2.0, 0.05]} s={[COUNTER.x1 - COUNTER.x0, 0.55, 0.36]} m={m.cabinet} /></group>
      <group position={STOVE}>
        <Box p={[0, 0.03, 0]} s={[0.56, 0.06, 0.4]} m={m.stove} />
        <mesh position={[0, 0.16, 0]} scale={[0.22, 0.12, 0.22]} rotation={[Math.PI, 0, 0]} material={m.wok} castShadow><sphereGeometry args={[1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        {st.steam > 0.01 && <mesh position={[0, 0.12, 0.05]} scale={[0.4, 0.14, 1]} material={m.flame}><planeGeometry args={[1, 1]} /></mesh>}
        <mesh position={[0, 0.18, 0]} rotation={FLOOR} material={m.food[0]}><circleGeometry args={[0.19, 18]} /></mesh></group>
      <Cyl p={[7.55, COUNTER.h + 0.13, COUNTER.z]} r={0.15} h={0.26} m={m.pot} />
      <group position={[6.8, COUNTER.h, COUNTER.z + 0.17]}>
        <Cyl p={[0.6, 0.11, -0.1]} r={0.12} h={0.22} m={m.riceCooker} /><Cyl p={[0.6, 0.23, -0.1]} r={0.12} rr={0.06} h={0.05} m={m.rcLid} /></group>
      {/* the big cooking spread ("masak banyak") */}
      {st.dishes > 0.01 && [0, 1, 2, 3, 4].map((i) => { const x = COUNTER.x0 + 0.95 + (i % 3) * 0.2 - 0.25, z = COUNTER.z + 0.1 - Math.floor(i / 3) * 0.2; const k = Math.min(1, Math.max(0, st.dishes * 5 - i));
        return k > 0 ? <group key={i} position={[x, COUNTER.h + 0.01, z + 0.02]} scale={[k, k, k]}><Cyl p={[0, 0.02, 0]} r={0.09} rr={0.07} h={0.04} m={m.plate} />
          <mesh position={[0, 0.04, 0]} scale={[0.07, 0.035, 0.07]} material={m.food[i]}><sphereGeometry args={[1, 10, 8]} /></mesh></group> : null; })}
      <group position={[FRIDGE.x, 0, FRIDGE.z]}>
        <Box p={[0, 0.88, 0]} s={[0.7, 1.76, 0.65]} m={m.fridge} />
        <Box p={[0, 1.16, 0.33]} s={[0.68, 0.02, 0.01]} m={m.fridgeLine} cast={false} />
        <Box p={[-0.26, 1.4, 0.345]} s={[0.03, 0.3, 0.03]} m={m.fridgeLine} /><Box p={[-0.26, 0.8, 0.345]} s={[0.03, 0.4, 0.03]} m={m.fridgeLine} /></group>
      <Plant m={m} p={[3.95, 0, -2.2]} s={0.9} />

      {/* ===== KAMAR ISTRI ===== */}
      <group position={[LEMARI.x, 0, LEMARI.z]}>
        <Box p={[0, LEMARI.h / 2, -LEMARI.d / 2 + 0.02]} s={[LEMARI.w, LEMARI.h, 0.04]} m={m.lemariDark} />
        {[-1, 1].map((s) => <Box key={s} p={[s * (lw - 0.02), LEMARI.h / 2, 0]} s={[0.04, LEMARI.h, LEMARI.d]} m={m.lemari} />)}
        <Box p={[0, LEMARI.h - 0.02, 0]} s={[LEMARI.w, 0.04, LEMARI.d]} m={m.lemari} /><Box p={[0, 0.06, 0]} s={[LEMARI.w, 0.12, LEMARI.d]} m={m.lemari} />
        <Box p={[0, LEMARI.h + 0.04, 0.02]} s={[LEMARI.w + 0.08, 0.08, LEMARI.d + 0.06]} m={m.lemariDark} />
        {/* inside: left half hanging clothes, right half shelves */}
        <Box p={[0, LEMARI.h / 2, 0]} s={[0.04, LEMARI.h - 0.1, LEMARI.d - 0.04]} m={m.lemari} />
        <Cyl p={[-lw / 2, 1.85, 0]} r={0.012} h={lw - 0.04} m={m.knob} r3={[0, 0, Math.PI / 2]} />
        {[0, 1, 2, 3, 4].map((i) => <Box key={i} p={[-lw + 0.12 + i * 0.12, 1.42, 0.02]} s={[0.05, 0.8 - (i % 2) * 0.15, 0.42]} r={[0, 0, (i - 2) * 0.03]} m={m.clothes[i]} />)}
        {[0.55, 1.0, 1.45].map((y) => <Box key={y} p={[lw / 2, y, 0]} s={[lw - 0.04, 0.03, LEMARI.d - 0.06]} m={m.lemari} />)}
        {[0, 1].map((i) => <Box key={i} p={[lw / 2 + (i - 0.5) * 0.24, 0.62 + i * 0.03, 0.02]} s={[0.22, 0.1 + i * 0.04, 0.34]} m={m.clothes[5 - i * 3]} />)}
        <Box p={[lw / 2, 1.53, 0.0]} s={[0.5, 0.12, 0.34]} m={m.clothes[1]} />
        {/* doors: hinged at the outer edges, opening toward the camera */}
        {[-1, 1].map((s) => <group key={s} position={[s * lw, 0, LEMARI.d / 2]} rotation={[0, s * la, 0]}>
          <Box p={[-s * lw / 2, LEMARI.h / 2 + 0.03, 0.015]} s={[lw - 0.01, LEMARI.h - 0.14, 0.03]} m={m.lemari} />
          <Box p={[-s * lw / 2, LEMARI.h / 2 + 0.03, 0.034]} s={[lw - 0.16, LEMARI.h - 0.34, 0.01]} m={m.woodLight} cast={false} />
          {s < 0 && <mesh position={[-s * lw / 2, 1.3, 0.04]} material={m.mirror}><planeGeometry args={[lw - 0.3, 0.9]} /></mesh>}
          <Cyl p={[-s * (lw - 0.08), 1.1, 0.05]} r={0.02} h={0.04} m={m.knob} r3={[Math.PI / 2, 0, 0]} /></group>)}
      </group>
      {st.ucusIn > 0.01 && <UcusBox m={m} p={[UCUS_SHELF[0], UCUS_SHELF[1] - 0.085, UCUS_SHELF[2]]} s={0.95} />}
      {st.glow > 0.01 && <>
        <mesh position={[UCUS_SHELF[0], UCUS_SHELF[1] + 0.05, UCUS_SHELF[2] + 0.3]} rotation={[0, yawTo(cam, UCUS_SHELF), f * 0.01]} scale={[1.9 * st.glow, 1.9 * st.glow, 1]} material={m.rays} renderOrder={25}><planeGeometry args={[1, 1]} /></mesh>
        <mesh position={[UCUS_SHELF[0], UCUS_SHELF[1] + 0.05, UCUS_SHELF[2] + 0.32]} rotation={[0, yawTo(cam, UCUS_SHELF), 0]} scale={[0.9 * st.glow, 0.7 * st.glow, 1]} material={m.glow} renderOrder={26}><planeGeometry args={[1, 1]} /></mesh></>}
      <group position={[BED_I.x, 0, BED_I.z]}>
        <Box p={[0, 0.18, 0]} s={[BED_I.w, 0.22, BED_I.l]} m={m.wood} />
        <Box p={[0, 0.55, -BED_I.l / 2 - 0.04]} s={[BED_I.w + 0.06, 1.1, 0.08]} m={m.woodDark} />
        <Box p={[0, 0.36, 0]} s={[BED_I.w - 0.06, 0.16, BED_I.l - 0.04]} m={m.mattress} />
        {[-0.38, 0.38].map((x) => <Box key={x} p={[x, 0.5, -BED_I.l / 2 + 0.26]} s={[0.6, 0.12, 0.32]} m={m.pillow} />)}
        <Box p={[0, 0.46, 0.25]} s={[BED_I.w - 0.02, 0.05, 1.4]} m={m.sheetI} /></group>
      <Plant m={m} p={[-3.85, 0, -0.1]} s={0.8} />
    </>}

    {med && <group>
      <Room m={m} x0={MED.x0} x1={MED.x1} wall={m.wallM} floor={m.medFloor} />
      <Box p={[MED.cx, 0.5, ZB + 0.01]} s={[MED.x1 - MED.x0, 1.0, 0.04]} m={m.medWood} cast={false} />
      <Box p={[MED.cx, 1.02, ZB + 0.03]} s={[MED.x1 - MED.x0, 0.05, 0.06]} m={m.cabinet} cast={false} />
      <ZWall m={m} x={MED.x0 - 0.06} z0={ZB - 0.12} z1={ZF} mat={m.wallM} />
      <ZWall m={m} x={MED.x1 + 0.06} z0={ZB - 0.12} z1={ZF} mat={m.wallM} />
      <Box p={[MED.cx, -0.12, (ZB + ZF + FRONT) / 2]} s={[MED.x1 - MED.x0, 0.22, ZF + FRONT - ZB]} m={m.slab} cast={false} />
      <mesh position={[MED.cx, 2.25, ZB + 0.02]} material={m.plaque}><planeGeometry args={[1.9, 0.45]} /></mesh>
      <mesh position={[MED.cx - 2.6, 1.75, ZB + 0.02]} material={m.picture}><planeGeometry args={[0.9, 0.66]} /></mesh>
      <group position={[MED.cx + 2.4, 2.15, ZB + 0.06]}>
        <Cyl p={[0, 0, 0]} r={0.2} h={0.05} m={m.white} r3={[Math.PI / 2, 0, 0]} />
        <Box p={[0, 0.05, 0.03]} s={[0.014, 0.12, 0.01]} m={m.black} cast={false} /><Box p={[0.04, 0.0, 0.03]} s={[0.1, 0.014, 0.01]} m={m.black} cast={false} /></group>
      <group position={[MTABLE.x, 0, MTABLE.z]}>
        <Box p={[0, MTABLE.h - 0.025, 0]} s={[MTABLE.w, 0.05, MTABLE.d]} m={m.table} />
        <Box p={[0, MTABLE.h / 2 + 0.05, 0]} s={[MTABLE.w + 0.02, MTABLE.h - 0.05, MTABLE.d + 0.02]} m={m.green} />
        <mesh position={[-1.05, MTABLE.h + 0.08, MTABLE.d / 2 - 0.12]} rotation={[-0.35, 0, 0]} material={m.plate1}><planeGeometry args={[0.42, 0.13]} /></mesh>
        <mesh position={[1.05, MTABLE.h + 0.08, MTABLE.d / 2 - 0.12]} rotation={[-0.35, 0, 0]} material={m.plate2}><planeGeometry args={[0.42, 0.13]} /></mesh>
        {[-1.3, 1.3].map((x) => <Cyl key={x} p={[x, MTABLE.h + 0.07, -0.1]} r={0.04} h={0.14} m={m.glass} />)}
        {[-0.75, 0.75].map((x) => <Box key={x} p={[x, MTABLE.h + 0.02, -0.05]} s={[0.3, 0.03, 0.22]} r={[0, x * 0.2, 0]} m={m.clothes[x < 0 ? 0 : 3]} />)}
        {st.medUcus > 0.01 && <UcusBox m={m} p={[0, MTABLE.h + 0.002, 0.0]} s={1.1 * st.medUcus} />}
      </group>
      <Chair m={m} p={[MSEAT_W[0], 0, MSEAT_W[2] - 0.22]} /><Chair m={m} p={[MSEAT_I[0], 0, MSEAT_I[2] - 0.22]} />
      <Box p={[MED.x1 - 0.55, 0.6, -2.2]} s={[0.8, 1.2, 0.5]} m={m.medWood} />
      <Plant m={m} p={[MED.x0 + 0.55, 0, -2.1]} />
    </group>}

    {/* held / moved props */}
    {st.ucus && st.ucus.k > 0.01 && <UcusBox m={m} p={st.ucus.p} ry={st.ucus.ry} s={st.ucus.k} open={st.ucus.open ?? 0} />}

    {/* ===== FX ===== */}
    <Bill p={st.cash.p} m={m.cash} w={0.36 * (st.cash.s ?? 1)} h={0.2 * (st.cash.s ?? 1)} cam={cam} k={st.cash.k} rz={st.cash.rz ?? 0} nd={0.2} />
    {st.q.map((q, i) => <Bill key={'q' + i} p={q.p} m={m.q} w={0.22 * (q.s ?? 1)} h={0.22 * (q.s ?? 1)} cam={cam} k={q.k} rz={q.rz ?? 0} nd={0.4} />)}
    {st.virus.map((q, i) => <Bill key={'v' + i} p={q.p} m={m.virus} w={0.3 * (q.s ?? 1)} h={0.3 * (q.s ?? 1)} cam={cam} k={q.k} rz={q.rz ?? 0} />)}
    {st.money.map((q, i) => <Bill key={'m' + i} p={q.p} m={m.money[q.v ?? 0]} w={0.64 * (q.s ?? 1)} h={0.56 * (q.s ?? 1)} cam={cam} k={q.k} rz={q.rz ?? 0} />)}
    {st.stamps.map((q, i) => <Bill key={'st' + i} p={q.p} m={m.stamps[q.v ?? 0]} w={0.9 * (q.s ?? 1)} h={0.3 * (q.s ?? 1)} cam={cam} k={q.k} rz={q.rz ?? 0} ro={40} />)}
    <Bill p={st.fly.p} m={m.fly} w={0.1} h={0.08} cam={cam} k={st.fly.k} rz={st.fly.rz ?? 0} nd={0.3} />
    {st.zzz.map((q, i) => <Bill key={'z' + i} p={q.p} m={m.z} w={0.2 * (q.s ?? 1)} h={0.2 * (q.s ?? 1)} cam={cam} k={q.k} rz={q.rz ?? 0} />)}
    <Bill p={st.clock.p} m={m.clock} w={0.62 * (st.clock.s ?? 1)} h={0.74 * (st.clock.s ?? 1)} cam={cam} k={st.clock.k} rz={st.clock.rz ?? 0} />
    <Bill p={st.lauk.p} m={m.lauk} w={0.76 * (st.lauk.s ?? 1)} h={0.24 * (st.lauk.s ?? 1)} cam={cam} k={st.lauk.k} rz={st.lauk.rz ?? 0} />
    <Bill p={st.pisah.p} m={m.pisah} w={0.76 * (st.pisah.s ?? 1)} h={0.52 * (st.pisah.s ?? 1)} cam={cam} k={st.pisah.k} rz={st.pisah.rz ?? 0} />
    {st.tags.map((q, i) => <Bill key={'t' + i} p={q.p} m={m.tags[q.v ?? 0]} w={0.64 * (q.s ?? 1)} h={0.22 * (q.s ?? 1)} cam={cam} k={q.k} rz={q.rz ?? 0} ro={40} />)}
    <Bill p={st.rays.p} m={m.rays} w={1.6 * (st.rays.s ?? 1)} h={1.6 * (st.rays.s ?? 1)} cam={cam} k={st.rays.k} rz={f * 0.01} ro={20} />
    <Bill p={st.plate.p} m={m.plateCard} w={0.64 * (st.plate.s ?? 1)} h={0.52 * (st.plate.s ?? 1)} cam={cam} k={st.plate.k} rz={st.plate.rz ?? 0} ro={35} />
    <Bill p={st.burst.p} m={m.burst} w={0.72 * (st.burst.s ?? 1)} h={0.42 * (st.burst.s ?? 1)} cam={cam} k={st.burst.k} rz={st.burst.rz ?? 0} ro={42} />
    {st.sparks.map((t, i) => <Bill key={'s' + i} p={t.p} m={m.star} w={0.3 * (t.s ?? 1)} h={0.3 * (t.s ?? 1)} cam={cam} k={t.k} rz={t.rz ?? 0} ro={45} nd={0.3} />)}
    <Bill p={st.price.p} m={m.price} w={0.56 * (st.price.s ?? 1)} h={0.42 * (st.price.s ?? 1)} cam={cam} k={st.price.k} rz={st.price.rz ?? 0} />
    <Bill p={st.chicken.p} m={m.chicken} w={0.72 * (st.chicken.s ?? 1)} h={0.46 * (st.chicken.s ?? 1)} cam={cam} k={st.chicken.k} rz={st.chicken.rz ?? 0} />
    <Bill p={st.tersinggung.p} m={m.tersinggung} w={0.9 * (st.tersinggung.s ?? 1)} h={0.42 * (st.tersinggung.s ?? 1)} cam={cam} k={st.tersinggung.k} rz={st.tersinggung.rz ?? 0} ro={42} />
    <Bill p={st.bukti.p} m={m.bukti} w={0.64 * (st.bukti.s ?? 1)} h={0.22 * (st.bukti.s ?? 1)} cam={cam} k={st.bukti.k} rz={st.bukti.rz ?? 0} />
    {st.sweat.map((t, i) => <Bill key={'w' + i} p={t.p} m={m.tear} w={0.06 * (t.s ?? 1)} h={0.082 * (t.s ?? 1)} cam={cam} k={t.k} rz={t.rz ?? 0} nd={0.45} />)}
    {st.tears.map((t, i) => <Bill key={'r' + i} p={t.p} m={m.tear} w={0.07 * (t.s ?? 1)} h={0.096 * (t.s ?? 1)} cam={cam} k={t.k} rz={t.rz ?? 0} nd={0.45} />)}
  </>);
};

type B = [number, number, number, number, number, number, string];
/** checker boxes: walls, partitions, beds, the TV cabinet, the dining table, the counter, the fridge, the wardrobe, the mediation table
 *  (seats - the sofa and the chairs - are where people sit, so they are not solids) */
export function rumahSolids(): B[] {
  return [
    [KW.x0, TG.x1, 0, WH, ZB - 0.2, ZB, 'back wall'],
    [KW.x0 - 0.2, KW.x0, 0, WH, ZB, ZF, 'left outer wall'], [TG.x1, TG.x1 + 0.2, 0, WH, ZB, ZF, 'right outer wall'],
    [KW.x1 - 0.06, KW.x1 + 0.06, 0, WH, ZB, ZF, 'wall kamar W|kamar I'], [TG.x0 - 0.06, TG.x0 + 0.06, 0, WH, ZB, PART_Z, 'partition kamar I|tengah'],
    [BED_W.x - BED_W.l / 2 - 0.08, BED_W.x + BED_W.l / 2, 0, 0.5, BED_W.z - BED_W.w / 2, BED_W.z + BED_W.w / 2, 'bed W'],
    [TV.x - 0.6, TV.x + 0.6, 0, 1.3, TV.z - 0.3, TV.z + 0.3, 'tv cabinet'],
    [TABLE.x - TABLE.w / 2, TABLE.x + TABLE.w / 2, 0, TABLE.h, TABLE.z - TABLE.d / 2, TABLE.z + TABLE.d / 2, 'dining table'],
    [COUNTER.x0, COUNTER.x1, 0, COUNTER.h, COUNTER.z - COUNTER.d / 2, COUNTER.z + COUNTER.d / 2, 'kitchen counter'],
    [FRIDGE.x - 0.35, FRIDGE.x + 0.35, 0, 1.76, FRIDGE.z - 0.33, FRIDGE.z + 0.33, 'fridge'],
    [LEMARI.x - LEMARI.w / 2, LEMARI.x + LEMARI.w / 2, 0, LEMARI.h, LEMARI.z - LEMARI.d / 2, LEMARI.z + LEMARI.d / 2, 'wardrobe'],
    [BED_I.x - BED_I.w / 2, BED_I.x + BED_I.w / 2, 0, 0.5, BED_I.z - BED_I.l / 2, BED_I.z + BED_I.l / 2, 'bed I'],
    [MED.x0, MED.x1, 0, WH, ZB - 0.2, ZB, 'mediasi back wall'], [MED.x0 - 0.2, MED.x0, 0, WH, ZB, ZF, 'mediasi wall left'], [MED.x1, MED.x1 + 0.2, 0, WH, ZB, ZF, 'mediasi wall right'],
    [MTABLE.x - MTABLE.w / 2, MTABLE.x + MTABLE.w / 2, 0, MTABLE.h, MTABLE.z - MTABLE.d / 2, MTABLE.z + MTABLE.d / 2, 'mediasi table'],
  ];
}
export const rumahLogicSolids = (): B[] => rumahSolids();
