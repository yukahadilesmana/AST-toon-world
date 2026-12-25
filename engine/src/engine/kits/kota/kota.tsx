// ENGINE kit "kota": a night-city love story (made for "Bedul jemput pacar", 2026-12-07).
//   KOS      Bedul's rented room (mustard walls, teal tiles, bed, desk lamp, guitar, window) + an open carport   x 15..31, z -4.6..2.4
//   MANSION  "NAKGOFAR MANSION": gold arch sign over a gold iron gate, guard post, fountain, palms, a cream-and-gold
//            mansion with lit windows and a gold dome, two luxury cars in the courtyard        x 54..106 (gate x 80, wall z 1.8)
//   CITY     night boulevard: shop houses with lit sign boards, lit towers behind, street lamps    x 110..290
//   PECEL    roadside pecel lele tent: painted banner, cart with a wok, long table + bench, hanging bulb   x 296..304
//   ROAD     one straight road along x (z 4..12), sidewalks z 2.4..4 and 12..13.6, lamps every 16 m on both sides
//   SKY      deep-blue night dome with stars and a big moon to the north (-z)
// Rahayu: an old boxy sedan, faces +x in local space (right-hand drive: driver on local +z), patchy paint (grey primer hood,
// yellow passenger door, red-orange rear door, blue trunk, white roof, rust), RAHAYU windshield banner + door stickers,
// swinging front doors, side windows stuck half-way, a radio on the dashboard; exhaust smoke comes in KotaState.smoke.
// Ground y = 0. All story state comes in KotaState (pure function of the frame, set in stage.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {Overlay} from '../../render/overlay';
import type {V3} from '../../core/clock';

export type CarState = {p: V3; ry: number; roll: number; doorD: number; doorP: number; glass: number; shake: number; lights: number; radio: number};
export type Fx = {p: V3; k: number; s?: number};
export type KotaState = {
  cars: CarState[];                       // Rahayu
  smoke: {p: V3; r: number}[];            // exhaust puffs (world)
  gate: number;                           // gate leaves open 0..1
  phone: Fx; chat1: number; chat2: number;   // giant phone + its two chat bubbles (0..1 pop)
  thought: Fx & {pic: number};            // the guard's dream bubble: pic 0 = red sports car, 1 = black luxury car
  dug: Fx; brak: Fx; macet: Fx; kresek: Fx; aura: Fx; wind: Fx & {dir: number}; sparkle: Fx; notes: Fx;
  hearts: Fx[]; bigHeart: Fx; comment: Fx; say: Fx; price: Fx; sad: Fx;
  flame: number;                          // wok flame 0..1
  carportBulb: number;                    // carport bulb 0..1
};
const F0 = (): Fx => ({p: [0, 0, 0], k: 0});
export const KOTA0 = (): KotaState => ({cars: [], smoke: [], gate: 0, phone: F0(), chat1: 0, chat2: 0, thought: {...F0(), pic: 0},
  dug: F0(), brak: F0(), macet: F0(), kresek: F0(), aura: F0(), wind: {...F0(), dir: 1}, sparkle: F0(), notes: F0(),
  hearts: [], bigHeart: F0(), comment: F0(), say: F0(), price: F0(), sad: F0(), flame: 0, carportBulb: 1});

// ---------- layout ----------
export const ROAD = {z0: 4, z1: 12, zc: 8, x0: -20, x1: 360};
export const KOS = {x0: 15, x1: 22.4, z0: -4.6, z1: 2.4, h: 3.0};
export const BED = {x0: 19.6, x1: 22.2, z0: -4.5, z1: -3.4, top: 0.46};
export const CARPORT_CAR: V3 = [25.4, 0, -1.4];      // Rahayu parked nose-out (heading +z, ry = -PI/2)
export const GATE_X = 80, WALL_Z = 1.8, GATE_HW = 3.2;
export const POST = {x0: 84.8, x1: 87.6, z0: 0.2, z1: 2.7, h: 2.6};
export const FOUNTAIN: V3 = [80, 0, -10];
export const LUX1: V3 = [77.2, 0, -2.6], LUX2: V3 = [85.0, 0, -6.5];
export const LUX1_RY = -0.3, LUX2_RY = Math.PI + 0.3;
export const MANSION_Z = -24;
export const TENT = {x0: 296, x1: 304, z0: -1.2, z1: 3.6};
export const TABLE = {x0: 299, x1: 303.4, z0: 0.32, z1: 1.0, h: 0.74};
export const BENCH_Z = 0.02;
export const SEATS_X: [number, number] = [300.6, 301.4];   // the couple's places on the bench (plates in front)
export const CART: V3 = [297.4, 0, 0.5];
export const MOON_DIR: V3 = [-0.22, 0.5, -1];
/** shop-house rows (centres, 4.6 m apart, 4.5 m wide): north facades at z 2.2, south facades at z 13.8; a park opposite the mansion */
const row = (x0: number, n: number) => Array.from({length: n}, (_, i) => x0 + 2.3 + i * 4.6);
export const RUKO_N: number[] = [...row(-10.4, 5), ...row(31.2, 5), ...row(109.8, 40), ...row(306.2, 10)];
export const RUKO_S: number[] = [...row(-10.4, 11), ...row(109.8, 53)];
export const PARK = {x0: 40.2, x1: 109.8, z0: 13.6, z1: 40};
const PARK_TREES: [number, number][] = [[44, 17.5], [51, 24], [58, 17.5], [65, 25], [46, 31], [60, 33], [95, 17.5], [102, 24], [108, 17.5], [97, 31], [106, 33], [70, 35], [90, 35]];
const TOWERS_N = Array.from({length: 28}, (_, i) => { const x = -10 + i * 13.4, h = 24 + ((i * 7) % 5) * 9; return {x, h, z: x > 48 && x < 112 ? -50 - (i % 2) * 9 : -22 - (i % 3) * 8, k: i % 3}; });
const TOWERS_S = Array.from({length: 28}, (_, i) => { const x = -4 + i * 13.4, h = 22 + ((i * 5) % 4) * 10; return {x, h, z: 36 + (i % 2) * 9, k: (i + 1) % 3}; });
/** Rahayu seats in car-local space (+x forward, driver on the right = +z); p[1] = character hip lift (sit: hip at p[1] + 0.5) */
export const SEAT_D: V3 = [-0.1, 0.02, 0.4], SEAT_P: V3 = [-0.1, 0.02, -0.4];
export const RADIO_L: V3 = [0.7, 1.12, 0];
export const carToWorld = (c: {p: V3; ry: number}, l: V3): V3 => { const cs = Math.cos(c.ry), sn = Math.sin(c.ry); return [c.p[0] + l[0] * cs + l[2] * sn, c.p[1] + l[1], c.p[2] - l[0] * sn + l[2] * cs]; };

// ---------- canvas helpers ----------
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 23; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
function rrect(g: G2, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function heartPath(g: G2, cx: number, cy: number, s: number) { g.beginPath(); g.moveTo(cx, cy + s * 0.35); g.bezierCurveTo(cx - s * 0.9, cy - s * 0.25, cx - s * 0.45, cy - s * 0.95, cx, cy - s * 0.45); g.bezierCurveTo(cx + s * 0.45, cy - s * 0.95, cx + s * 0.9, cy - s * 0.25, cx, cy + s * 0.35); g.closePath(); }
function fitFont(g: G2, t: string, fs: number, maxW: number) { g.font = `${fs}px ${FONT}`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `${fs}px ${FONT}`; } return fs; }
function outlined(g: G2, t: string, x: number, y: number, fs: number, fill: string, stroke: string, lw = 0.2) { g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = fs * lw; g.strokeStyle = stroke; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); }

function drawGrad(stops: [number, string][]) { const [c, g] = cv(8, 512), v = g.createLinearGradient(0, 0, 0, 512); stops.forEach(([o, col]) => v.addColorStop(o, col)); g.fillStyle = v; g.fillRect(0, 0, 8, 512); return c; }
function drawStars() { const [c, g] = cv(1024, 1536); g.clearRect(0, 0, 1024, 1536);
  for (let i = 0; i < 560; i++) { const x = rnd() * 1024, y = Math.pow(rnd(), 1.2) * 1320, a = Math.max(0, 1 - y / 1380) * (0.45 + 0.55 * rnd()), r = rnd() < 0.06 ? 2.6 : rnd() < 0.35 ? 1.7 : 1.15;
    g.globalAlpha = a; g.fillStyle = rnd() < 0.18 ? '#ffe2a0' : '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    if (r > 2) { g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + 8, y); g.moveTo(x, y - 8); g.lineTo(x, y + 8); g.stroke(); } }
  g.globalAlpha = 1; return c; }
function drawMoon() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256);
  const v = g.createRadialGradient(128, 128, 56, 128, 128, 128); v.addColorStop(0, 'rgba(255,236,170,.6)'); v.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#fff4c8'; g.beginPath(); g.arc(128, 128, 60, 0, 7); g.fill();
  g.fillStyle = 'rgba(214,190,130,.5)'; for (const [x, y, r] of [[108, 108, 13], [150, 140, 10], [128, 160, 7], [152, 100, 6], [102, 148, 5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  return c; }
function drawGlow() { const [c, g] = cv(128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.3, 'rgba(255,255,255,.42)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); return c; }
function drawRoad() { const [c, g] = cv(256, 256); g.fillStyle = '#373a52'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.14)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
  g.fillStyle = '#f4f2ea'; g.fillRect(0, 8, 256, 6); g.fillRect(0, 242, 256, 6); g.fillStyle = '#f6d24a'; g.fillRect(0, 124, 128, 9); return c; }
function drawTiles(a: string, b: string, line: string, n = 4) { const [c, g] = cv(256, 256), s = 256 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = line; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 256); g.moveTo(0, i * s); g.lineTo(256, i * s); g.stroke(); } return c; }
function drawStripes(a: string, b: string) { const [c, g] = cv(128, 16); g.fillStyle = a; g.fillRect(0, 0, 64, 16); g.fillStyle = b; g.fillRect(64, 0, 64, 16); return c; }
function drawGrass(a: string, b: string, cc: string) { const [c, g] = cv(256, 256); g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 300; i++) { const x = rnd() * 256, y = rnd() * 256; g.strokeStyle = rnd() > 0.5 ? b : cc; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y - 9); g.moveTo(x, y); g.lineTo(x + 3, y - 8); g.stroke(); } return c; }
function drawPaving() { const [c, g] = cv(256, 256); g.fillStyle = '#d6bf92'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#9a835e'; g.lineWidth = 3;
  for (let y = 0; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); for (let x = (y / 32) % 2 ? 0 : 32; x < 256; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } return c; }
function drawConcrete() { const [c, g] = cv(256, 256); g.fillStyle = '#9a9aa8'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 600; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.08)'; g.fillRect(rnd() * 256, rnd() * 256, 3, 3); }
  g.strokeStyle = 'rgba(40,40,60,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 128); g.lineTo(256, 128); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke(); return c; }
function drawKosWall() { const [c, g] = cv(256, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#d9782a'); v.addColorStop(0.55, '#f6a83a'); v.addColorStop(1, '#f6a83a'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#c4502a'; g.fillRect(0, 198, 256, 58); g.fillStyle = '#ffd07a'; g.fillRect(0, 192, 256, 6); return c; }
/** side view of a car on a canvas (ground at cy, w = length in px) */
function paintCar(g: G2, kind: 'old' | 'sport' | 'lux', cx: number, cy: number, w: number, col: string) {
  const s = w / 4.6; g.save(); g.translate(cx, cy); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 0.07; g.strokeStyle = INK;
  const wheel = (x: number, r: number, white = false) => { g.beginPath(); g.arc(x, -r, r, 0, 7); g.fillStyle = '#222230'; g.fill(); g.stroke(); g.beginPath(); g.arc(x, -r, r * 0.55, 0, 7); g.fillStyle = white ? '#f4f4f4' : '#c8ccd6'; g.fill(); g.stroke(); };
  g.beginPath();
  if (kind === 'sport') { g.moveTo(-2.2, -0.3); g.lineTo(-2.25, -0.72); g.lineTo(-1.3, -0.84); g.quadraticCurveTo(-0.5, -1.32, 0.4, -1.18); g.lineTo(1.4, -0.8); g.lineTo(2.25, -0.6); g.lineTo(2.25, -0.3); g.closePath(); }
  else if (kind === 'lux') { g.moveTo(-2.4, -0.38); g.lineTo(-2.4, -1.0); g.lineTo(-1.4, -1.05); g.lineTo(-1.1, -1.72); g.lineTo(0.5, -1.72); g.lineTo(0.9, -1.1); g.lineTo(2.35, -1.05); g.lineTo(2.4, -0.38); g.closePath(); }
  else { g.moveTo(-2.15, -0.32); g.lineTo(-2.15, -0.92); g.lineTo(-1.25, -0.95); g.lineTo(-1.0, -1.62); g.lineTo(0.62, -1.62); g.lineTo(0.92, -0.95); g.lineTo(2.15, -0.9); g.lineTo(2.15, -0.32); g.closePath(); }
  g.fillStyle = col; g.fill(); g.stroke();
  g.beginPath();
  if (kind === 'sport') { g.moveTo(-1.05, -0.88); g.quadraticCurveTo(-0.4, -1.22, 0.35, -1.1); g.lineTo(1.0, -0.86); g.closePath(); }
  else if (kind === 'lux') { g.moveTo(-0.95, -1.12); g.lineTo(-0.8, -1.6); g.lineTo(0.42, -1.6); g.lineTo(0.72, -1.12); g.closePath(); }
  else { g.moveTo(-1.08, -1.0); g.lineTo(-0.9, -1.52); g.lineTo(0.55, -1.52); g.lineTo(0.8, -1.0); g.closePath(); }
  g.fillStyle = '#9fdcff'; g.fill(); g.stroke();
  if (kind === 'lux') { g.fillStyle = '#e6e8ee'; g.fillRect(2.22, -1.02, 0.18, 0.6); g.strokeRect(2.22, -1.02, 0.18, 0.6); g.fillRect(-2.4, -0.55, 4.8, 0.06); }
  if (kind === 'sport') { g.fillStyle = '#ffffff'; g.fillRect(-1.8, -0.62, 3.4, 0.08); g.fillStyle = '#ffe066'; g.beginPath(); g.ellipse(2.05, -0.62, 0.16, 0.06, 0, 0, 7); g.fill(); }
  if (kind === 'old') { g.fillStyle = '#9a9aa6'; g.fillRect(0.95, -0.95, 1.15, 0.07); g.fillStyle = '#f2c04a'; g.fillRect(-0.2, -0.95, 1.0, 0.58); g.strokeRect(-0.2, -0.95, 1.0, 0.58); g.fillStyle = '#b4582a'; g.beginPath(); g.ellipse(-1.6, -0.6, 0.22, 0.13, 0, 0, 7); g.fill(); }
  const wr = kind === 'sport' ? 0.36 : 0.34, wx = kind === 'lux' ? 1.55 : 1.35; wheel(-wx, wr, kind === 'lux'); wheel(wx, wr, kind === 'lux');
  g.restore(); }
function sparkleAt(g: G2, x: number, y: number, r: number) { g.fillStyle = '#fff6b0'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.18 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
function drawPoster() { const [c, g] = cv(256, 340); g.fillStyle = '#1f6fd0'; g.fillRect(0, 0, 256, 340); g.lineWidth = 12; g.strokeStyle = '#ffd23a'; g.strokeRect(6, 6, 244, 328);
  paintCar(g, 'old', 128, 236, 210, '#45b0a0'); heartPath(g, 196, 92, 90); g.fillStyle = '#ff4f7a'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  outlined(g, 'RAHAYU', 128, 292, 44, '#ffffff', INK, 0.18); return c; }
function drawWinNight() { const [c, g] = cv(256, 192), v = g.createLinearGradient(0, 0, 0, 192); v.addColorStop(0, '#0b1238'); v.addColorStop(1, '#3a3f8a'); g.fillStyle = v; g.fillRect(0, 0, 256, 192);
  g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(190, 50, 22, 0, 7); g.fill(); for (let i = 0; i < 30; i++) { g.fillStyle = '#ffffff'; g.fillRect(rnd() * 256, rnd() * 100, 2, 2); }
  for (let x = 0; x < 256; x += 30) { const h = 40 + rnd() * 60; g.fillStyle = '#1a1840'; g.fillRect(x, 192 - h, 26, h); g.fillStyle = '#ffd77a'; for (let k = 0; k < 4; k++) g.fillRect(x + 4 + (k % 2) * 10, 192 - h + 8 + Math.floor(k / 2) * 14, 6, 6); }
  return c; }
function drawPhoneScreen() { const [c, g] = cv(400, 800), v = g.createLinearGradient(0, 0, 0, 800); v.addColorStop(0, '#ffe6f2'); v.addColorStop(1, '#efd6ff'); g.fillStyle = v; g.fillRect(0, 0, 400, 800);
  g.fillStyle = 'rgba(255,79,138,.08)'; for (let i = 0; i < 26; i++) { heartPath(g, rnd() * 400, 160 + rnd() * 540, 24 + rnd() * 20); g.fill(); }
  g.fillStyle = '#ff4f8a'; g.fillRect(0, 0, 400, 118); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(62, 62, 36, 0, 7); g.fill(); heartPath(g, 62, 70, 40); g.fillStyle = '#ff4f8a'; g.fill();
  g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = `42px ${FONT}`; g.fillText('SAYANG', 114, 54); g.font = `22px ${FONT}`; g.fillText('online', 116, 92);
  g.fillStyle = '#ffffff'; rrect(g, 20, 712, 296, 62, 31); g.fill(); g.fillStyle = '#ff4f8a'; g.beginPath(); g.arc(356, 743, 31, 0, 7); g.fill();
  g.fillStyle = 'rgba(36,23,38,.35)'; g.font = `22px ${FONT}`; g.textAlign = 'center'; g.fillText('21.03', 200, 150); return c; }
function drawBubble(lines: string[], hi: string, bg = '#ffffff', tail: 'left' | 'down' = 'left') { const [c, g] = cv(512, 236); g.clearRect(0, 0, 512, 236);
  g.lineWidth = 9; g.strokeStyle = INK; g.fillStyle = bg; g.beginPath();
  if (tail === 'left') { g.moveTo(50, 150); g.lineTo(8, 226); g.lineTo(118, 190); } else { g.moveTo(200, 190); g.lineTo(150, 232); g.lineTo(270, 192); }
  g.closePath(); g.fill(); g.stroke(); rrect(g, 24, 12, 470, 190, 44); g.fill(); g.stroke();
  lines.forEach((t, i) => { const fs = fitFont(g, t, 54, 430); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = t === hi ? '#e2312b' : INK; g.fillText(t, 259, 108 + (i - (lines.length - 1) / 2) * 68); void fs; });
  return c; }
function drawThought(pic: number) { const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512);
  const blobs: [number, number, number][] = [[150, 200, 95], [256, 158, 112], [362, 200, 95], [392, 292, 80], [256, 312, 120], [120, 292, 80]];
  g.lineWidth = 12; g.strokeStyle = INK; g.fillStyle = '#ffffff';
  for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
  for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r - 5, 0, 7); g.fill(); }
  for (const [x, y, r] of [[118, 430, 28], [80, 482, 16]] as [number, number, number][]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
  paintCar(g, pic ? 'lux' : 'sport', 256, 318, 320, pic ? '#1c1c2c' : '#e8202a');
  sparkleAt(g, 396, 156, 24); sparkleAt(g, 136, 150, 17); sparkleAt(g, 330, 96, 12); return c; }
function drawComic(t: string, fill: string, stroke: string, w = 768, h = 256, burst = '') { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  if (burst) { g.beginPath(); const n = 16; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.66 : 1; g.lineTo(w / 2 + Math.cos(a) * r * w * 0.48, h / 2 + Math.sin(a) * r * h * 0.48); } g.closePath(); g.fillStyle = burst; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); }
  const fs = fitFont(g, t, h * 0.6, w * (burst ? 0.6 : 0.92)); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.07); outlined(g, t, 0, 0, fs, fill, stroke, 0.22); g.restore(); return c; }
function drawHeart(col: string) { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); heartPath(g, 128, 160, 210); g.fillStyle = col; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(76, 66, 22, 13, -0.6, 0, 7); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(); return c; }
function drawSparkle() { const [c, g] = cv(128, 128); g.clearRect(0, 0, 128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,220,.95)'); v.addColorStop(0.3, 'rgba(255,240,160,.35)'); v.addColorStop(1, 'rgba(255,240,160,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 8 : 62; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); return c; }
function drawNote(col: string, two: boolean) { const [c, g] = cv(128, 160); g.clearRect(0, 0, 128, 160); g.strokeStyle = INK; g.fillStyle = col; g.lineCap = 'round';
  const head = (x: number, y: number) => { g.beginPath(); g.ellipse(x, y, 21, 15, -0.4, 0, 7); g.lineWidth = 7; g.fill(); g.stroke(); };
  if (two) { g.beginPath(); g.moveTo(52, 122); g.lineTo(52, 30); g.lineTo(108, 16); g.lineTo(108, 110); g.lineWidth = 11; g.stroke(); g.strokeStyle = col; g.lineWidth = 5; g.stroke(); g.strokeStyle = INK; head(36, 124); head(92, 112); }
  else { g.beginPath(); g.moveTo(72, 126); g.lineTo(72, 20); g.quadraticCurveTo(80, 50, 110, 62); g.lineWidth = 11; g.stroke(); g.strokeStyle = col; g.lineWidth = 5; g.stroke(); g.strokeStyle = INK; head(56, 128); }
  return c; }
function drawWind() { const [c, g] = cv(512, 256); g.clearRect(0, 0, 512, 256); g.lineCap = 'round';
  const path = (y: number) => { g.beginPath(); g.moveTo(14, y); g.bezierCurveTo(160, y - 40, 260, y + 40, 380, y); g.arc(410, y - 24, 28, Math.PI * 0.6, Math.PI * 2.25); };
  const swirl = (y: number, w: number) => { path(y); g.strokeStyle = INK; g.lineWidth = w + 9; g.stroke(); path(y); g.strokeStyle = '#eaf8ff'; g.lineWidth = w; g.stroke(); };   // cartoon wind: white line with an ink outline
  swirl(70, 15); swirl(146, 12); swirl(214, 10); return c; }
function drawAura() { const [c, g] = cv(256, 320); g.clearRect(0, 0, 256, 320);
  const v = g.createRadialGradient(128, 200, 20, 128, 190, 150); v.addColorStop(0, 'rgba(255,250,210,0)'); v.addColorStop(0.42, 'rgba(255,226,90,.9)'); v.addColorStop(0.72, 'rgba(255,140,30,.55)'); v.addColorStop(1, 'rgba(255,90,0,0)');
  g.fillStyle = v; g.beginPath(); for (let i = 0; i <= 28; i++) { const a = Math.PI * 2 * i / 28, up = Math.max(0, -Math.sin(a)), r = (i % 2 ? 0.74 : 1) * (110 + 70 * up); g.lineTo(128 + Math.cos(a) * r * 0.9, 200 + Math.sin(a) * r); } g.closePath(); g.fill(); return c; }
function drawComment() { const [c, g] = cv(512, 460); g.clearRect(0, 0, 512, 460); g.lineWidth = 15; g.strokeStyle = INK; g.fillStyle = '#ffffff';
  g.beginPath(); g.moveTo(120, 320); g.lineTo(78, 446); g.lineTo(230, 336); g.closePath(); g.fill(); g.stroke(); rrect(g, 22, 22, 468, 322, 96); g.fill(); g.stroke();
  for (const x of [156, 256, 356]) { g.beginPath(); g.arc(x, 184, 34, 0, 7); g.fillStyle = '#1f6fd0'; g.fill(); } return c; }
function drawSadCloud() { const [c, g] = cv(512, 384); g.clearRect(0, 0, 512, 384); g.lineWidth = 10; g.strokeStyle = INK; g.fillStyle = '#6a6a84';
  const b: [number, number, number][] = [[150, 140, 80], [256, 110, 96], [362, 140, 80], [256, 170, 90]];
  for (const [x, y, r] of b) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } for (const [x, y, r] of b) { g.beginPath(); g.arc(x, y, r - 5, 0, 7); g.fill(); }
  g.strokeStyle = '#8fd8ff'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = 130 + i * 30, y = 270 + (i % 3) * 22; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 34); g.stroke(); } return c; }
function drawPrice() { const [c, g] = cv(512, 240); g.clearRect(0, 0, 512, 240); g.fillStyle = '#fff6cc'; g.beginPath(); g.moveTo(60, 20); g.lineTo(492, 20); g.lineTo(492, 220); g.lineTo(60, 220); g.lineTo(10, 120); g.closePath(); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(66, 120, 14, 0, 7); g.fillStyle = INK; g.fill(); const fs = fitFont(g, 'Rp 10 M', 120, 380); outlined(g, 'Rp 10 M', 280, 124, fs, '#e2312b', '#ffffff', 0.12); return c; }
function drawGateBars() { const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512); g.strokeStyle = '#f2c230'; g.fillStyle = '#f2c230'; g.lineCap = 'round';
  g.lineWidth = 16; g.strokeRect(12, 56, 488, 444);
  g.lineWidth = 10; for (let x = 52; x < 470; x += 40) { g.beginPath(); g.moveTo(x, 56); g.lineTo(x, 500); g.stroke(); g.beginPath(); g.moveTo(x - 11, 56); g.lineTo(x, 14); g.lineTo(x + 11, 56); g.closePath(); g.fill(); }
  g.lineWidth = 12; g.beginPath(); g.moveTo(12, 200); g.lineTo(500, 200); g.moveTo(12, 236); g.lineTo(500, 236); g.stroke();
  g.lineWidth = 7; for (let x = 72; x < 470; x += 80) { g.beginPath(); g.arc(x, 218, 12, 0, 7); g.stroke(); }
  g.lineWidth = 11; g.beginPath(); g.arc(256, 372, 66, 0, 7); g.stroke(); g.beginPath(); g.arc(256, 372, 32, 0, 7); g.stroke(); return c; }
function drawRail() { const [c, g] = cv(128, 128); g.clearRect(0, 0, 128, 128); g.strokeStyle = '#f2c230'; g.fillStyle = '#f2c230'; g.lineWidth = 9;
  g.beginPath(); g.moveTo(0, 30); g.lineTo(128, 30); g.moveTo(0, 122); g.lineTo(128, 122); g.stroke(); g.lineWidth = 7;
  for (const x of [32, 96]) { g.beginPath(); g.moveTo(x, 122); g.lineTo(x, 22); g.stroke(); g.beginPath(); g.moveTo(x - 9, 24); g.lineTo(x, 2); g.lineTo(x + 9, 24); g.closePath(); g.fill(); }
  g.beginPath(); g.arc(64, 76, 14, 0, 7); g.lineWidth = 5; g.stroke(); return c; }
function drawArch() { const [c, g] = cv(1024, 300); g.clearRect(0, 0, 1024, 300);
  const P = (i: number) => { g.beginPath(); g.moveTo(20 + i, 290 - i); g.lineTo(20 + i, 124); g.quadraticCurveTo(512, -26 + i * 1.6, 1004 - i, 124); g.lineTo(1004 - i, 290 - i); g.closePath(); };
  P(0); const v = g.createLinearGradient(0, 0, 0, 300); v.addColorStop(0, '#fff3b0'); v.addColorStop(0.45, '#f6c62a'); v.addColorStop(1, '#c8901a'); g.fillStyle = v; g.fill(); g.lineWidth = 16; g.strokeStyle = '#3a2410'; g.stroke();
  P(22); g.lineWidth = 6; g.strokeStyle = '#fff8d0'; g.stroke();
  g.fillStyle = '#1a2250'; g.beginPath(); g.moveTo(460, 100); g.lineTo(468, 54); g.lineTo(490, 78); g.lineTo(512, 40); g.lineTo(534, 78); g.lineTo(556, 54); g.lineTo(564, 100); g.closePath(); g.fill();
  const fs = fitFont(g, 'NAKGOFAR MANSION', 124, 880); outlined(g, 'NAKGOFAR MANSION', 512, 196, fs, '#1a2250', '#fff6cc', 0.12);
  for (const x of [62, 962]) { g.beginPath(); g.arc(x, 196, 15, 0, 7); g.fillStyle = '#ffffff'; g.fill(); } return c; }
function drawArchBack() { const [c, g] = cv(512, 150); g.clearRect(0, 0, 512, 150);
  g.beginPath(); g.moveTo(10, 145); g.lineTo(10, 62); g.quadraticCurveTo(256, -13, 502, 62); g.lineTo(502, 145); g.closePath();
  const v = g.createLinearGradient(0, 0, 0, 150); v.addColorStop(0, '#f6d860'); v.addColorStop(1, '#b8841a'); g.fillStyle = v; g.fill(); g.lineWidth = 8; g.strokeStyle = '#3a2410'; g.stroke(); return c; }
function drawBoard(lines: string[], bg: string, fg: string, w = 512, h = 160, border = '#ffd23a') { const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.lineWidth = 12; g.strokeStyle = border; g.strokeRect(8, 8, w - 16, h - 16); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
  lines.forEach((t, i) => { fitFont(g, t, Math.min(96, (h - 40) / lines.length * 0.8), w - 50); g.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * (h - 40) / lines.length); }); return c; }
function drawFacade(wm: number, hm: number, cols: number, floors: number, centre: boolean) {
  const S = 56, W = Math.round(wm * S), H = Math.round(hm * S), [c, g] = cv(W, H);
  const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, '#6a5a94'); v.addColorStop(0.5, '#b49ab8'); v.addColorStop(1, '#f2cfa0'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  const colW = W / cols, fh = H / (floors + 0.4), top = H - floors * fh;
  for (let i = 0; i <= cols; i++) { const x = i * colW, u = g.createLinearGradient(0, H, 0, H * 0.15); u.addColorStop(0, 'rgba(255,220,160,.9)'); u.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = u;
    g.beginPath(); g.moveTo(x - 6, H); g.lineTo(x - colW * 0.42, H * 0.15); g.lineTo(x + colW * 0.42, H * 0.15); g.lineTo(x + 6, H); g.closePath(); g.fill(); }
  for (let i = 0; i <= cols; i++) { g.fillStyle = 'rgba(255,244,226,.45)'; g.fillRect(i * colW - 9, top, 18, H - top); }
  for (let fl = 0; fl < floors; fl++) {
    const y0 = H - (fl + 1) * fh, y1 = y0 + fh;
    g.fillStyle = '#f2c230'; g.fillRect(0, y0 - 6, W, 11); g.fillStyle = 'rgba(30,20,60,.35)'; g.fillRect(0, y0 + 5, W, 6);
    for (let i = 0; i < cols; i++) {
      const cx = (i + 0.5) * colW, ww = colW * 0.44, wy0 = y0 + fh * 0.2, wy1 = y1 - fh * 0.1, door = centre && fl === 0 && i === Math.floor(cols / 2);
      g.beginPath(); g.moveTo(cx - ww / 2, wy1); g.lineTo(cx - ww / 2, wy0 + ww / 2); g.arc(cx, wy0 + ww / 2, ww / 2, Math.PI, 0); g.lineTo(cx + ww / 2, wy1); g.closePath();
      const lit = door || rnd() > 0.15, wg = g.createLinearGradient(0, wy0, 0, wy1); wg.addColorStop(0, lit ? '#fff3c0' : '#3a3a6a'); wg.addColorStop(1, lit ? '#ffbf4a' : '#26264a');
      g.fillStyle = door ? '#e0a820' : wg; g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff0cc'; g.stroke();
      if (!door) { g.strokeStyle = 'rgba(110,70,30,.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, wy0 + 6); g.lineTo(cx, wy1); g.moveTo(cx - ww / 2, (wy0 + wy1) / 2 + 10); g.lineTo(cx + ww / 2, (wy0 + wy1) / 2 + 10); g.stroke();
        if (lit && rnd() > 0.45) { g.fillStyle = 'rgba(200,40,70,.8)'; const cw = ww * 0.17, ch = wy1 - wy0 - ww * 0.35; g.fillRect(cx - ww / 2 + 4, wy0 + ww * 0.35, cw, ch); g.fillRect(cx + ww / 2 - 4 - cw, wy0 + ww * 0.35, cw, ch); } }
      else { g.strokeStyle = '#7a4a10'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, wy0 + ww * 0.25); g.lineTo(cx, wy1); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * ww * 0.12, (wy0 + wy1) / 2 + 20, 7, 0, 7); g.fillStyle = '#fff3c0'; g.fill(); } }
      if (fl > 0) { g.strokeStyle = '#f2c230'; g.lineWidth = 5; const bx0 = cx - ww * 0.7, bx1 = cx + ww * 0.7; g.beginPath(); g.moveTo(bx0, wy1 - 2); g.lineTo(bx1, wy1 - 2); g.moveTo(bx0, wy1 - 28); g.lineTo(bx1, wy1 - 28); g.stroke();
        for (let x = bx0; x <= bx1; x += 10) { g.beginPath(); g.moveTo(x, wy1 - 2); g.lineTo(x, wy1 - 28); g.stroke(); } }
    }
  }
  g.fillStyle = '#e8d6b6'; g.fillRect(0, 0, W, top - 6); g.fillStyle = '#f2c230'; g.fillRect(0, top - 14, W, 10);
  g.fillStyle = 'rgba(60,40,90,.35)'; for (let x = 8; x < W; x += 22) g.fillRect(x, 6, 10, top - 24);
  return c; }
const SHOPS: [string, string, string][] = [['BAKSO', '#e2312b', '#ffe066'], ['KOPI', '#4a2a18', '#ffb04a'], ['MARTABAK', '#7a3bd0', '#ffd23a'], ['APOTEK', '#1fa55a', '#ffffff'], ['LAUNDRY', '#1f6fd0', '#ffffff'],
  ['SATE', '#ff7a1a', '#fff4d6'], ['MIE AYAM', '#e2312b', '#ffffff'], ['SALON', '#ff4f9a', '#ffffff'], ['PULSA', '#ffd23a', '#e2312b'], ['TOKO EMAS', '#c8901a', '#fff6cc'], ['BENGKEL', '#2a2a36', '#ffd23a'], ['FOTOKOPI', '#1fa5a0', '#ffffff']];
const WALLS = ['#3fb8b0', '#ff8a5a', '#9a7ad8', '#f2c04a', '#5ab0ff', '#ff6f9a', '#6ad08a', '#e8a0ff'];
function drawRuko(i: number) { const S = 64, W = 4.5 * S, H = 9 * S, [c, g] = cv(W, H), [name, bg, fg] = SHOPS[i % SHOPS.length], wall = WALLS[(i * 3) % WALLS.length];
  g.fillStyle = wall; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(20,16,60,.42)'; g.fillRect(0, 0, W, H);
  for (const y of [0.6, 3.0]) for (const x of [0.5, 2.5]) { const lit = rnd() > 0.3; g.fillStyle = lit ? '#ffd88a' : '#2a2a52'; g.fillRect(x * S, y * S, 1.5 * S, 1.5 * S); g.strokeStyle = '#f4ead6'; g.lineWidth = 6; g.strokeRect(x * S, y * S, 1.5 * S, 1.5 * S);
    if (lit) { g.fillStyle = 'rgba(120,60,40,.35)'; g.fillRect(x * S + 6, y * S + 6, 0.3 * S, 1.5 * S - 12); } }
  g.fillStyle = '#e8e8ee'; g.fillRect(3.2 * S, 2.2 * S, 0.9 * S, 0.5 * S); g.fillStyle = '#9a9aaa'; g.fillRect(3.3 * S, 2.3 * S, 0.7 * S, 0.06 * S);
  const sy = 5.15 * S; g.fillStyle = bg; g.fillRect(0.1 * S, sy, W - 0.2 * S, 0.95 * S); g.lineWidth = 7; g.strokeStyle = fg; g.strokeRect(0.18 * S, sy + 5, W - 0.36 * S, 0.95 * S - 10);
  fitFont(g, name, 46, W - 36); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(name, W / 2, sy + 0.5 * S);
  const open = i % 4 !== 3, gy = 6.25 * S;
  if (open) { const v = g.createLinearGradient(0, gy, 0, H); v.addColorStop(0, '#fff6d8'); v.addColorStop(1, '#ffcf7a'); g.fillStyle = v; g.fillRect(0.2 * S, gy, W - 0.4 * S, H - gy);
    g.fillStyle = 'rgba(120,70,40,.55)'; for (const y of [0.55, 1.35, 2.05]) g.fillRect(0.5 * S, gy + y * S, W - S, 0.12 * S);
    for (let k = 0; k < 8; k++) { g.fillStyle = ['#e2312b', '#1f6fd0', '#2fae4e', '#ffd23a'][k % 4]; g.fillRect((0.6 + k * 0.42) * S, gy + 0.25 * S, 0.3 * S, 0.3 * S); g.fillRect((0.6 + ((k + 3) % 8) * 0.42) * S, gy + 1.05 * S, 0.3 * S, 0.3 * S); } }
  else { g.fillStyle = '#8a8a9a'; g.fillRect(0.2 * S, gy, W - 0.4 * S, H - gy); g.fillStyle = 'rgba(40,40,60,.4)'; for (let y = gy; y < H; y += 10) g.fillRect(0.2 * S, y, W - 0.4 * S, 3); }
  g.fillStyle = '#2a2436'; g.fillRect(0, gy - 6, W, 10); g.fillRect(0, 0, 10, H); g.fillRect(W - 10, 0, 10, H); return c; }
function drawTower(wall: string) { const [c, g] = cv(256, 512); g.fillStyle = wall; g.fillRect(0, 0, 256, 512);
  for (let r = 0; r < 16; r++) for (let k = 0; k < 6; k++) { const x = 12 + k * 40, y = 10 + r * 32, l = rnd(); g.fillStyle = l > 0.52 ? (l > 0.86 ? '#cfe8ff' : '#ffd77a') : 'rgba(0,0,0,.3)'; g.fillRect(x, y, 28, 20); } return c; }
function fish(g: G2, x: number, y: number, s: number) { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#8a6a4a';
  g.beginPath(); g.ellipse(0, 0, 70, 26, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(62, 0); g.lineTo(100, -26); g.lineTo(100, 26); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-44, -6, 7, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(-44, -6, 3, 0, 7); g.fill();
  g.lineWidth = 3; g.beginPath(); g.moveTo(-66, 6); g.quadraticCurveTo(-90, 10, -98, 30); g.moveTo(-66, 2); g.quadraticCurveTo(-92, -6, -102, -18); g.stroke(); g.restore(); }
function drumstick(g: G2, x: number, y: number, s: number) { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.5); g.lineWidth = 5; g.strokeStyle = INK;
  g.fillStyle = '#f4ead6'; g.beginPath(); g.rect(30, -9, 50, 18); g.fill(); g.stroke(); for (const yy of [-12, 12]) { g.beginPath(); g.arc(82, yy, 12, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#c8782a'; g.beginPath(); g.ellipse(-8, 0, 52, 40, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
function drawPecel() { const [c, g] = cv(1024, 300); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 300); g.fillStyle = '#1f6fd0'; g.fillRect(0, 0, 1024, 22); g.fillRect(0, 278, 1024, 22);
  const word = (t: string, x: number, y: number, fs: number, fill: string) => { outlined(g, t, x, y, fs, fill, '#ffd23a', 0.2); g.lineWidth = fs * 0.06; g.strokeStyle = INK; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); };
  word('PECEL', 380, 122, 136, '#e2312b'); word('LELE', 700, 122, 136, '#1f6fd0');
  const sub = 'AYAM - BEBEK - LELE - TAHU TEMPE'; const fs = fitFont(g, sub, 44, 760); word(sub, 540, 232, fs, '#2a8a3a');
  fish(g, 120, 140, 0.95); drumstick(g, 920, 150, 0.95); return c; }
function drawRust() { const [c, g] = cv(128, 96); g.clearRect(0, 0, 128, 96); g.fillStyle = '#b4582a'; g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 0.7 + rnd() * 0.3; g.lineTo(64 + Math.cos(a) * 58 * r, 48 + Math.sin(a) * 40 * r); } g.closePath(); g.fill();
  g.fillStyle = '#7a3a1a'; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(30 + rnd() * 68, 20 + rnd() * 56, 2 + rnd() * 5, 0, 7); g.fill(); } return c; }
function drawPrimer() { const [c, g] = cv(128, 96); g.clearRect(0, 0, 128, 96); g.fillStyle = '#a4a4b0'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = 0.72 + rnd() * 0.28; g.lineTo(64 + Math.cos(a) * 60 * r, 48 + Math.sin(a) * 42 * r); } g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 20; i++) g.fillRect(20 + rnd() * 88, 14 + rnd() * 68, 4, 2); return c; }
function drawSticker() { const [c, g] = cv(512, 160); g.clearRect(0, 0, 512, 160); g.font = `110px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 28; g.strokeStyle = '#ff4f8a'; g.strokeText('RAHAYU', 236, 86); g.lineWidth = 12; g.strokeStyle = INK; g.strokeText('RAHAYU', 236, 86); g.fillStyle = '#ffffff'; g.fillText('RAHAYU', 236, 86);
  heartPath(g, 470, 96, 72); g.fillStyle = '#ff4f8a'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); return c; }
function drawBanner() { const [c, g] = cv(1024, 120), v = g.createLinearGradient(0, 0, 0, 120); v.addColorStop(0, '#16207a'); v.addColorStop(1, '#3a5ad8'); g.fillStyle = v; g.fillRect(0, 0, 1024, 120);
  outlined(g, 'RAHAYU', 512, 64, 88, '#ffffff', '#ff4f8a', 0.16); for (const x of [250, 774]) { heartPath(g, x, 70, 58); g.fillStyle = '#ff4f8a'; g.fill(); } return c; }
function drawPlate(t: string) { const [c, g] = cv(256, 64); g.fillStyle = '#16161c'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#e8e8e8'; g.lineWidth = 4; g.strokeRect(4, 4, 248, 56); g.fillStyle = '#f4f4f4'; fitFont(g, t, 38, 230); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 128, 34); return c; }
function drawRadio() { const [c, g] = cv(256, 160); g.fillStyle = '#9a522a'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#efe0b8'; rrect(g, 12, 12, 136, 136, 14); g.fill(); g.fillStyle = '#5a3a22'; for (let y = 26; y < 140; y += 12) g.fillRect(24, y, 112, 5);
  g.fillStyle = '#ffb040'; g.fillRect(162, 18, 82, 52); g.strokeStyle = '#3a2010'; g.lineWidth = 3; for (let x = 168; x < 240; x += 8) { g.beginPath(); g.moveTo(x, 36); g.lineTo(x, 58); g.stroke(); } g.fillStyle = '#e2312b'; g.fillRect(200, 22, 4, 44);
  for (const x of [182, 226]) { g.beginPath(); g.arc(x, 112, 18, 0, 7); g.fillStyle = '#2a1a10'; g.fill(); g.fillStyle = '#d8c8a0'; g.beginPath(); g.arc(x, 112, 8, 0, 7); g.fill(); } return c; }
function drawLeaf() { const [c, g] = cv(256, 64); g.clearRect(0, 0, 256, 64); g.fillStyle = '#34b558'; g.beginPath(); g.moveTo(0, 32); g.quadraticCurveTo(128, -8, 256, 32); g.quadraticCurveTo(128, 72, 0, 32); g.fill();
  g.strokeStyle = '#1f7a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 32); g.lineTo(256, 32); g.stroke(); for (let x = 16; x < 240; x += 14) { g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 10, 9 + Math.abs(x - 128) * 0.12); g.moveTo(x, 32); g.lineTo(x + 10, 55 - Math.abs(x - 128) * 0.12); g.stroke(); } return c; }
function drawTarp() { const [c, g] = cv(256, 256); g.fillStyle = '#2f6fd0'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,.14)'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 12, 256); return c; }
function drawPediment() { const [c, g] = cv(512, 160); g.clearRect(0, 0, 512, 160); g.beginPath(); g.moveTo(6, 154); g.lineTo(256, 8); g.lineTo(506, 154); g.closePath(); g.fillStyle = '#f2e2c4'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#f2c230'; g.stroke();
  g.beginPath(); g.arc(256, 104, 30, 0, 7); g.fillStyle = '#f2c230'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#8a5a10'; g.stroke(); return c; }

export type KotaMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const fxm = (c: HTMLCanvasElement, top = true) => basic({map: clamp(c), transparent: true, depthWrite: false, depthTest: !top, side: THREE.DoubleSide});
  const add = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({color: c, map: glowT, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const glowT = tx(drawGlow()), stars = tx(drawStars(), 6, 1);
  const board = (lines: string[], bg: string, fg: string, w = 512, h = 160, border = '#ffd23a') => basic({map: clamp(drawBoard(lines, bg, fg, w, h, border))});
  const facadeW = basic({map: clamp(drawFacade(14, 11, 4, 3, false))}), facadeC = basic({map: clamp(drawFacade(12, 13, 3, 3, true))});
  return {
    glowT,
    sky: basic({map: tx(drawGrad([[0, '#060a26'], [0.4, '#121e5a'], [0.72, '#2a2f7a'], [0.9, '#55408c'], [1, '#8a5292']])), side: THREE.BackSide, depthWrite: false}),
    stars: new THREE.MeshBasicMaterial({map: stars, transparent: true, side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false}),
    moon: basic({map: clamp(drawMoon()), transparent: true, depthWrite: false}), moonGlow: add('#9fb0ff', 0.35),
    under: toon({color: '#1c2238'}),
    road: toon({map: tx(drawRoad(), 48, 1)}), walk: toon({map: tx(drawTiles('#7a82a8', '#8a92b8', '#5a6288'), 120, 1)}), curb: toon({map: tx(drawStripes('#f4f4f0', '#26232e'), 150, 1)}),
    pole: toon({color: '#2f4a5a'}), lampOn: basic({color: '#ffe8a8'}), pool: add('#ffc070', 0.32), lampGlow: add('#ffd490', 0.75), coolGlow: add('#9fd8ff', 0.6),
    // kos
    kosWall: toon({map: tx(drawKosWall(), 2, 1)}), kosFloor: toon({map: tx(drawTiles('#2f9aa0', '#4ab8b8', '#1f6a70', 6), 4, 4)}), wood: toon({color: '#a8683a'}), woodDark: toon({color: '#6a3a1e'}),
    mattress: toon({color: '#5a8ad8'}), sheet: toon({color: '#f4f0e6'}), pillow: toon({color: '#ff8aa8'}), blanket: toon({color: '#e2312b'}), rug: toon({color: '#7a3bd0'}),
    poster: toon({map: clamp(drawPoster())}), winNight: basic({map: clamp(drawWinNight())}), frameW: toon({color: '#f4ead6'}), lampShade: basic({color: '#ffd27a'}),
    guitar: toon({color: '#d8782a'}), guitarDark: toon({color: '#3a2418'}), fan: toon({color: '#3fb8b0'}), laptop: toon({color: '#c8ccd6'}), screen: basic({color: '#8fd8ff'}),
    concrete: toon({map: tx(drawConcrete(), 3, 3)}), roofTin: toon({color: '#7fa8c8', side: THREE.DoubleSide}), bulb: basic({color: '#fff0c0'}), hanger: toon({color: '#26232e'}),
    shirtA: toon({color: '#d0342c'}), shirtB: toon({color: '#2f8a5a'}),
    // mansion
    cream: toon({color: '#f2e2c4'}), gold: toon({color: '#f2c230', emissive: new THREE.Color('#4a3008')}), goldBright: basic({color: '#ffd84a'}),
    bars: toon({map: clamp(drawGateBars()), alphaTest: 0.5, side: THREE.DoubleSide, emissive: new THREE.Color('#3a2808')}),
    rail: toon({map: tx(drawRail(), 18, 1), alphaTest: 0.5, side: THREE.DoubleSide, emissive: new THREE.Color('#3a2808')}),
    arch: basic({map: clamp(drawArch()), transparent: true, alphaTest: 0.3}), archBack: basic({map: clamp(drawArchBack()), transparent: true, alphaTest: 0.3}),
    postSign: board(['POS SATPAM'], '#1a2a6a', '#ffffff', 512, 128, '#ffd23a'), postWin: basic({color: '#ffe2a0'}), navy: toon({color: '#1f2a5a'}),
    lawn: toon({map: tx(drawGrass('#2f8a4a', '#24743a', '#4aa85a'), 20, 14)}), park: toon({map: tx(drawGrass('#2a7a44', '#1f6436', '#3a9a52'), 24, 10)}), paving: toon({map: tx(drawPaving(), 3, 12)}),
    stone: toon({color: '#efe6d6'}), water: basic({color: '#3ab8ff', transparent: true, opacity: 0.9}), jet: basic({color: '#bfeaff', transparent: true, opacity: 0.75}),
    palmTrunk: toon({color: '#a8743a'}), leaf: toon({map: clamp(drawLeaf()), alphaTest: 0.5, side: THREE.DoubleSide}), coconut: toon({color: '#6a4a22'}),
    hedge: toon({color: '#2a7a3a'}), flowerP: toon({color: '#ff5f9a'}), flowerY: toon({color: '#ffd23a'}),
    facadeW, facadeC, mansionSide: basic({color: '#8a78a8'}), roof: toon({color: '#3a3a7a'}), dome: toon({color: '#f2c230', emissive: new THREE.Color('#5a3a08')}),
    column: toon({color: '#fbf3e4'}), pediment: basic({map: clamp(drawPediment()), transparent: true, alphaTest: 0.3}), uplight: add('#ffd8a0', 0.4), purpleUp: add('#c88aff', 0.35),
    sport: toon({color: '#e8202a'}), sportDark: toon({color: '#8a0a14'}), lux: toon({color: '#1c1c2c'}), luxTrim: toon({color: '#c8ccd6'}), whiteWall: toon({color: '#f4f4f4'}),
    // city
    tower: ['#1c2050', '#2a1c4a', '#16303a'].map((w) => basic({map: tx(drawTower(w))})), towerTop: basic({color: '#14183a'}), redLight: basic({color: '#ff3030'}),
    ruko: Array.from({length: 12}, (_, i) => basic({map: clamp(drawRuko(i))})), rukoSide: basic({color: '#3a3460'}), rukoRoof: basic({color: '#26224a'}),
    billboard: board(['MALAM MINGGU', 'DISKON 50%'], '#ff4f9a', '#ffffff', 512, 256, '#ffe066'), tree: toon({color: '#2f9a4a'}), treeTrunk: toon({color: '#6a4a2a'}),
    // pecel
    tarp: toon({map: tx(drawTarp(), 3, 1), side: THREE.DoubleSide}), banner: basic({map: clamp(drawPecel()), side: THREE.DoubleSide}), tPole: toon({color: '#c8ccd6'}),
    cartWood: toon({color: '#2f8ad8'}), cartGlass: basic({color: '#fff2c8', transparent: true, opacity: 0.85}), wok: toon({color: '#2a2a32'}), flame: basic({color: '#ff8a1a', transparent: true, opacity: 0.95}), flame2: basic({color: '#ffe066'}),
    table: toon({color: '#e8c07a'}), plate: toon({color: '#f8f8f4'}), rice: toon({color: '#ffffff'}), fishM: toon({color: '#8a5a2a'}), sambal: toon({color: '#e2312b'}), lalap: toon({color: '#3fbf5a'}),
    tea: basic({color: '#d88a2a', transparent: true, opacity: 0.85}), mat: toon({color: '#c8a050'}), shutter: toon({color: '#8a8a9a'}),
    // Rahayu
    carBody: toon({color: '#45b0a0'}), carPrimer: toon({color: '#a4a4b0'}), carYellow: toon({color: '#f2c04a'}), carRed: toon({color: '#e8603a'}), carBlue: toon({color: '#3f7fc8'}), carRoof: toon({color: '#f6f2e8'}),
    chrome: toon({color: '#e6e8ee'}), tyre: toon({color: '#26232e'}), hub: toon({color: '#d8dde6'}), seat: toon({color: '#8a2a2a'}), dash: toon({color: '#3a2a24'}), darkTrim: toon({color: '#2a2630'}),
    glass: new THREE.MeshBasicMaterial({color: '#bfe6ff', transparent: true, opacity: 0.13, depthWrite: false, toneMapped: false, side: THREE.DoubleSide}),
    glassSide: new THREE.MeshBasicMaterial({color: '#bfe6ff', transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false, side: THREE.DoubleSide}),
    glare: new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.28, depthWrite: false, toneMapped: false, side: THREE.DoubleSide}),
    rust: toon({map: clamp(drawRust()), transparent: true, alphaTest: 0.4}), primer: toon({map: clamp(drawPrimer()), transparent: true, alphaTest: 0.4}),
    sticker: toon({map: clamp(drawSticker()), transparent: true, alphaTest: 0.3}), bannerR: basic({map: clamp(drawBanner())}),
    plate: basic({map: clamp(drawPlate('B 1987 DUL'))}), radio: basic({map: clamp(drawRadio())}), radioBox: toon({color: '#9a522a'}),
    headOn: basic({color: '#fff6d0'}), headOff: toon({color: '#e8eef8'}), tailOn: basic({color: '#ff3030'}), tailOff: toon({color: '#a8202a'}),
    beam: new THREE.MeshBasicMaterial({color: '#fff0b0', transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide, fog: false}),
    smoke: [toon({color: '#bdb8cc'}), toon({color: '#a7a2b8'}), toon({color: '#d2cede'})],   // light grey puffs (dark ones read as rocks at night)
    // fx
    phoneScreen: basic({map: clamp(drawPhoneScreen())}), phoneBody: toon({color: '#1a1a2e'}),
    chat1: fxm(drawBubble(['Jemput aku di', 'NakGofar Mansion ya!'], ''), false), chat2: fxm(drawBubble(['Tapi pakai', 'RAHAYU ya!'], 'RAHAYU ya!'), false),
    say: fxm(drawBubble(['Besok-besok jemput', 'pakai RAHAYU lagi ya!'], 'pakai RAHAYU lagi ya!', '#ffe3ee', 'down')),
    thought: [fxm(drawThought(0)), fxm(drawThought(1))],
    dug: fxm(drawComic('DUG DUG DUG!', '#ffd23a', INK, 900, 260)), brak: fxm(drawComic('BRAK!', '#ffffff', INK, 640, 420, '#e2312b')),
    macet: fxm(drawComic('MACET!', '#e2312b', '#ffffff', 640, 360, '#ffe066')), kresek: fxm(drawComic('KRESEK!', '#bff6ff', INK, 640, 360, '#7a3bd0')),
    heart: fxm(drawHeart('#ff4f7a')), heart2: fxm(drawHeart('#ff8ab0')), bigHeart: fxm(drawHeart('#ff3f6a'), false), heartGlow: add('#ff6f9a', 0.55),
    sparkle: new THREE.MeshBasicMaterial({map: tx(drawSparkle()), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}),
    note: [fxm(drawNote('#ffd23a', false)), fxm(drawNote('#3fd8ff', true)), fxm(drawNote('#ff6fb0', false))],
    wind: fxm(drawWind()), aura: new THREE.MeshBasicMaterial({map: tx(drawAura()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}),
    comment: fxm(drawComment()), sad: fxm(drawSadCloud()), price: fxm(drawPrice()),
  };
}
export const useKotaMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number}> = ({p, r, h, m, rr, r3, seg = 16}) => (
  <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rr ?? r, r, h, seg]} /></mesh>);
const Ball: React.FC<{p: V3; r: number; m: THREE.Material; s?: V3}> = ({p, r, m, s}) => (
  <mesh position={p} scale={s} material={m} castShadow receiveShadow><sphereGeometry args={[r, 18, 12]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number}> = ({p, s, m, r, ro}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow renderOrder={ro}><planeGeometry args={s} /></mesh>);
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const UNIT_SPH = typeof document === 'undefined' ? (null as any) : new THREE.SphereGeometry(1, 14, 10);
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);
/** camera-facing (yaw only) plane */
/** camera-facing card; cards that ignore depth (comic pop-ups, sparkles) draw through the engine Overlay, after the lens blur, so they stay sharp */
const Bill: React.FC<{p: V3; m: THREE.Material; w: number; h: number; cam: THREE.Vector3; k?: number; ro?: number; rz?: number}> = ({p, m, w, h, cam, k = 1, ro = 30, rz = 0}) => {
  if (k <= 0.002) return null;
  const card = <mesh position={p} rotation={[0, yawTo(cam, p), rz]} scale={[w * k, h * k, 1]} material={m} renderOrder={ro}><planeGeometry args={[1, 1]} /></mesh>;
  return m.depthTest === false && ro >= 0 ? <Overlay>{card}</Overlay> : card;   // ro < 0 = layered behind the cast: stays in the world
};

// ---------- Rahayu (local +x forward, driver on +z) ----------
export const Rahayu: React.FC<{m: KotaMats; c: CarState; f: number}> = ({m, c, f}) => {
  const sh = c.shake * (Math.sin(f * 2.3) * 0.012 + Math.sin(f * 5.3) * 0.006), wr = -c.roll / 0.34;
  const dd = c.doorD * 1.15, dp = c.doorP * 1.15, gl = Math.max(0, Math.min(1, c.glass)), on = c.lights > 0.5;
  const wheel = (x: number, z: number) => (
    <group position={[x, 0.34, z]} rotation={[0, 0, wr]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={m.tyre} castShadow><cylinderGeometry args={[0.34, 0.34, 0.24, 20]} /></mesh>
      <mesh position={[0, 0, z > 0 ? 0.125 : -0.125]} rotation={[Math.PI / 2, 0, 0]} material={m.hub}><cylinderGeometry args={[0.2, 0.2, 0.02, 16]} /></mesh>
      <Box p={[0, 0, z > 0 ? 0.137 : -0.137]} s={[0.26, 0.05, 0.01]} m={m.darkTrim} cast={false} />
    </group>);
  /** front door (hinge at its front edge x = 0.85); side +1 = driver (+z) */
  const door = (side: 1 | -1, a: number, mat: THREE.Material) => (
    <group position={[0.85, 0, side * 0.86]} rotation={[0, side * a, 0]}>
      <Box p={[-0.525, 0.685, -side * 0.025]} s={[1.05, 0.53, 0.05]} m={mat} />
      <Box p={[-0.525, 0.685, -side * 0.055]} s={[0.98, 0.46, 0.012]} m={m.seat} cast={false} />
      <Box p={[-0.86, 0.8, side * 0.012]} s={[0.16, 0.035, 0.03]} m={m.chrome} cast={false} />
      {side > 0 && <mesh position={[-0.42, 0.62, 0.003]} material={m.primer}><planeGeometry args={[0.52, 0.32]} /></mesh>}
      {gl > 0.01 && <group position={[-0.5, 0.95 + 0.31 * gl, -side * 0.035]}>
        <mesh material={m.glassSide}><planeGeometry args={[0.88, 0.62 * gl]} /></mesh>
        <mesh position={[0.18, 0.06 * gl, side * 0.002]} rotation={[0, 0, 0.6]} material={m.glare}><planeGeometry args={[0.05, 0.4 * gl]} /></mesh></group>}
      <Box p={[-0.5, 0.955, -side * 0.025]} s={[1.0, 0.03, 0.06]} m={m.chrome} cast={false} />
      {/* crank handle inside */}
      <group position={[-0.5, 0.72, -side * 0.07]} rotation={[0, 0, f * 0.0]}><Box p={[0, 0, 0]} s={[0.12, 0.02, 0.02]} m={m.chrome} cast={false} /></group>
    </group>);
  return (
    <group position={c.p} rotation={[0, c.ry, 0]}>
      <group position={[0, sh, 0]} rotation={[sh * 0.5, 0, sh * 0.3]}>
        {/* body: front clip, rear clip, sills, floor */}
        <Box p={[1.5, 0.61, 0]} s={[1.3, 0.58, 1.72]} m={m.carBody} />
        <Box p={[1.5, 0.905, 0]} s={[1.24, 0.04, 1.6]} m={m.carPrimer} />
        <Box p={[-1.7, 0.61, 0]} s={[0.9, 0.58, 1.72]} m={m.carBody} />
        <Box p={[-1.71, 0.905, 0]} s={[0.84, 0.04, 1.6]} m={m.carBlue} />
        <Box p={[-0.2, 0.36, 0.83]} s={[2.1, 0.12, 0.06]} m={m.darkTrim} /><Box p={[-0.2, 0.36, -0.83]} s={[2.1, 0.12, 0.06]} m={m.darkTrim} />
        <Box p={[-0.2, 0.34, 0]} s={[2.1, 0.08, 1.66]} m={m.darkTrim} cast={false} />
        {/* rear doors (fixed): right = red-orange, left = body colour; stickers */}
        <Box p={[-0.725, 0.685, 0.835]} s={[1.05, 0.53, 0.05]} m={m.carRed} /><Box p={[-0.725, 0.685, -0.835]} s={[1.05, 0.53, 0.05]} m={m.carBody} />
        <mesh position={[-0.72, 0.7, 0.862]} material={m.sticker}><planeGeometry args={[0.86, 0.27]} /></mesh>
        <mesh position={[-0.72, 0.7, -0.862]} rotation={[0, Math.PI, 0]} material={m.sticker}><planeGeometry args={[0.86, 0.27]} /></mesh>
        <mesh position={[1.75, 0.55, 0.862]} material={m.rust}><planeGeometry args={[0.44, 0.28]} /></mesh>
        <mesh position={[-1.85, 0.5, -0.862]} rotation={[0, Math.PI, 0]} material={m.rust}><planeGeometry args={[0.4, 0.26]} /></mesh>
        <mesh position={[-1.6, 0.48, 0.862]} material={m.rust}><planeGeometry args={[0.32, 0.2]} /></mesh>
        {/* front doors (swing) */}
        {door(1, dd, m.carBody)}
        {door(-1, dp, m.carYellow)}
        {/* pillars + roof */}
        {[1, -1].map((s) => <group key={s}>
          <Box p={[0.77, 1.285, s * 0.8]} s={[0.07, 0.74, 0.07]} r={[0, 0, 0.446]} m={m.carRoof} />
          <Box p={[-0.2, 1.285, s * 0.8]} s={[0.08, 0.67, 0.07]} m={m.carRoof} />
          <Box p={[-1.125, 1.285, s * 0.8]} s={[0.1, 0.71, 0.07]} r={[0, 0, -0.357]} m={m.carRoof} />
          <Box p={[0.92, 1.02, s * 0.93]} s={[0.08, 0.1, 0.14]} m={m.chrome} cast={false} /></group>)}
        <Box p={[-0.2, 1.66, 0]} s={[1.66, 0.08, 1.62]} m={m.carRoof} />
        {/* windshield + RAHAYU banner, rear window */}
        <group position={[0.77, 1.285, 0]} rotation={[0, 0, 0.446]}>
          <mesh rotation={[0, Math.PI / 2, 0]} material={m.glass}><planeGeometry args={[1.56, 0.74]} /></mesh>
          <mesh position={[0.004, 0.31, 0]} rotation={[0, Math.PI / 2, 0]} material={m.bannerR}><planeGeometry args={[1.5, 0.12]} /></mesh>
          <mesh position={[0.006, -0.05, -0.4]} rotation={[0.5, Math.PI / 2, 0]} material={m.glare}><planeGeometry args={[0.06, 0.5]} /></mesh>
        </group>
        <group position={[-1.125, 1.285, 0]} rotation={[0, 0, -0.357]}><mesh rotation={[0, -Math.PI / 2, 0]} material={m.glass}><planeGeometry args={[1.56, 0.7]} /></mesh></group>
        {/* interior: bench seats, dashboard, radio, steering wheel */}
        <Box p={[-0.15, 0.47, 0]} s={[0.55, 0.16, 1.5]} m={m.seat} cast={false} />
        <Box p={[-0.43, 0.82, 0]} s={[0.12, 0.62, 1.5]} r={[0, 0, 0.12]} m={m.seat} cast={false} />
        <Box p={[-0.95, 0.47, 0]} s={[0.5, 0.16, 1.5]} m={m.seat} cast={false} />
        <Box p={[-1.2, 0.8, 0]} s={[0.12, 0.56, 1.5]} r={[0, 0, 0.15]} m={m.seat} cast={false} />
        <Box p={[0.78, 0.9, 0]} s={[0.3, 0.2, 1.6]} m={m.dash} cast={false} />
        <Box p={[0.64, 0.99, 0]} s={[0.04, 0.03, 1.6]} m={m.chrome} cast={false} />
        <group position={RADIO_L}>
          <Box p={[0, 0, 0]} s={[0.14, 0.16, 0.3]} m={m.radioBox} cast={false} />
          <mesh position={[0.072, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={m.radio} scale={[1, 1, 1]}><planeGeometry args={[0.28, 0.15]} /></mesh>
          <mesh position={[-0.072, 0, 0]} rotation={[0, -Math.PI / 2, 0]} material={m.radio}><planeGeometry args={[0.28, 0.15]} /></mesh>
          <Cyl p={[0, 0.22, 0.1]} r={0.006} h={0.4} m={m.chrome} r3={[0.3, 0, -0.2]} seg={6} />
          {c.radio > 0.01 && <mesh position={[0.08, 0.03, -0.07]} rotation={[0, Math.PI / 2, 0]} material={m.lampGlow} scale={0.25 + 0.1 * c.radio}><planeGeometry args={[1, 1]} /></mesh>}
        </group>
        <group position={[0.5, 0.88, 0.4]} rotation={[0, 0, 0.5]}>
          <mesh rotation={[0, Math.PI / 2, 0]} material={m.darkTrim}><torusGeometry args={[0.16, 0.022, 8, 24]} /></mesh>
          <Box p={[0, 0, 0]} s={[0.02, 0.3, 0.025]} m={m.darkTrim} cast={false} />
        </group>
        <Cyl p={[0.64, 0.86, 0.4]} r={0.025} h={0.3} m={m.darkTrim} r3={[0, 0, 1.1]} seg={8} />
        {/* front: grille, headlights, bumper, plate; rear: tail lights, bumper, plate, exhaust */}
        <Box p={[2.16, 0.62, 0]} s={[0.04, 0.22, 0.72]} m={m.chrome} />
        {[0.5, 0.6, 0.7].map((y) => <Box key={y} p={[2.185, y + 0.02, 0]} s={[0.01, 0.025, 0.66]} m={m.darkTrim} cast={false} />)}
        {[0.6, -0.6].map((z) => <group key={z}>
          <mesh position={[2.17, 0.68, z]} rotation={[0, 0, Math.PI / 2]} material={on ? m.headOn : m.headOff}><cylinderGeometry args={[0.13, 0.13, 0.06, 18]} /></mesh>
          <mesh position={[2.15, 0.68, z]} rotation={[0, 0, Math.PI / 2]} material={m.chrome}><cylinderGeometry args={[0.155, 0.155, 0.05, 18]} /></mesh>
          {on && <mesh position={[2.3, 0.68, z]} rotation={[0, Math.PI / 2, 0]} material={m.lampGlow} scale={0.9}><planeGeometry args={[1, 1]} /></mesh>}
          <Box p={[-2.16, 0.7, z * 1.05]} s={[0.04, 0.14, 0.24]} m={on ? m.tailOn : m.tailOff} />
        </group>)}
        {c.lights > 0.01 && [0.6, -0.6].map((z) => <mesh key={'b' + z} position={[2.2 + 3.2, 0.45, z * 1.4]} rotation={[0, 0, Math.PI / 2]} material={m.beam}><cylinderGeometry args={[0.9, 0.12, 6.4, 16, 1, true]} /></mesh>)}
        <Box p={[2.23, 0.42, 0]} s={[0.12, 0.12, 1.86]} m={m.chrome} /><Box p={[-2.23, 0.42, 0]} s={[0.12, 0.12, 1.86]} m={m.chrome} />
        <mesh position={[2.295, 0.43, 0]} rotation={[0, Math.PI / 2, 0]} material={m.plate}><planeGeometry args={[0.52, 0.13]} /></mesh>
        <mesh position={[-2.295, 0.5, 0]} rotation={[0, -Math.PI / 2, 0]} material={m.plate}><planeGeometry args={[0.52, 0.13]} /></mesh>
        <Cyl p={[-2.28, 0.27, -0.5]} r={0.04} h={0.2} m={m.darkTrim} r3={[0, 0, Math.PI / 2]} seg={8} />
        <Cyl p={[1.95, 1.4, 0.74]} r={0.006} h={1.0} m={m.chrome} r3={[0, 0, 0.35]} seg={5} />
      </group>
      {wheel(1.35, 0.8)}{wheel(1.35, -0.8)}{wheel(-1.35, 0.8)}{wheel(-1.35, -0.8)}
    </group>);
};

// ---------- luxury cars (courtyard) + the street lamp + palm ----------
const SportCar: React.FC<{m: KotaMats; p: V3; ry: number}> = ({m, p, ry}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.5, 0]} s={[4.4, 0.44, 1.9]} m={m.sport} />
    <Box p={[1.7, 0.66, 0]} s={[1.0, 0.12, 1.84]} r={[0, 0, -0.18]} m={m.sport} />
    <Box p={[-0.2, 0.9, 0]} s={[1.9, 0.36, 1.5]} r={[0, 0, 0.04]} m={m.lux} />
    <Box p={[-2.05, 0.86, 0]} s={[0.3, 0.06, 1.8]} m={m.sportDark} />
    <Box p={[-2.05, 0.76, 0.75]} s={[0.06, 0.2, 0.06]} m={m.sportDark} /><Box p={[-2.05, 0.76, -0.75]} s={[0.06, 0.2, 0.06]} m={m.sportDark} />
    <Box p={[0, 0.48, 0.96]} s={[3.6, 0.06, 0.01]} m={m.whiteWall} cast={false} /><Box p={[0, 0.48, -0.96]} s={[3.6, 0.06, 0.01]} m={m.whiteWall} cast={false} />
    {[0.62, -0.62].map((z) => <Box key={z} p={[2.2, 0.6, z]} s={[0.04, 0.06, 0.34]} m={m.headOn} cast={false} />)}
    {[[1.4, 0.86], [1.4, -0.86], [-1.4, 0.86], [-1.4, -0.86]].map(([x, z], i) => <mesh key={i} position={[x, 0.36, z]} rotation={[Math.PI / 2, 0, 0]} material={m.tyre}><cylinderGeometry args={[0.36, 0.36, 0.26, 18]} /></mesh>)}
  </group>);
const LuxCar: React.FC<{m: KotaMats; p: V3; ry: number}> = ({m, p, ry}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.68, 0]} s={[5.2, 0.66, 1.96]} m={m.lux} />
    <Box p={[-0.3, 1.34, 0]} s={[2.4, 0.66, 1.8]} m={m.lux} />
    <Box p={[-0.25, 1.36, 0.905]} s={[1.9, 0.4, 0.01]} m={m.glassSide} cast={false} /><Box p={[-0.25, 1.36, -0.905]} s={[1.9, 0.4, 0.01]} m={m.glassSide} cast={false} />
    <Box p={[2.62, 0.78, 0]} s={[0.06, 0.5, 0.7]} m={m.luxTrim} />
    <Box p={[0, 0.56, 0.985]} s={[5.0, 0.05, 0.01]} m={m.luxTrim} cast={false} /><Box p={[0, 0.56, -0.985]} s={[5.0, 0.05, 0.01]} m={m.luxTrim} cast={false} />
    <Cyl p={[2.4, 1.08, 0]} r={0.03} h={0.14} m={m.luxTrim} seg={6} />
    {[0.7, -0.7].map((z) => <mesh key={z} position={[2.61, 0.82, z]} rotation={[0, 0, Math.PI / 2]} material={m.headOn}><cylinderGeometry args={[0.11, 0.11, 0.05, 14]} /></mesh>)}
    {[[1.65, 0.9], [1.65, -0.9], [-1.65, 0.9], [-1.65, -0.9]].map(([x, z], i) => <group key={i} position={[x, 0.38, z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={m.tyre}><cylinderGeometry args={[0.38, 0.38, 0.26, 18]} /></mesh>
      <mesh position={[0, 0, z > 0 ? 0.135 : -0.135]} rotation={[Math.PI / 2, 0, 0]} material={m.whiteWall}><cylinderGeometry args={[0.28, 0.28, 0.01, 18]} /></mesh></group>)}
  </group>);
const Lamp: React.FC<{m: KotaMats; p: V3; side: 1 | -1}> = ({m, p, side}) => (
  <group position={p}>
    <Cyl p={[0, 2.6, 0]} r={0.09} rr={0.06} h={5.2} m={m.pole} seg={10} />
    <Box p={[0, 5.15, side * 0.7]} s={[0.1, 0.1, 1.4]} m={m.pole} />
    <Box p={[0, 5.08, side * 1.35]} s={[0.36, 0.14, 0.62]} m={m.pole} />
    <mesh position={[0, 5.0, side * 1.35]} rotation={[Math.PI / 2, 0, 0]} material={m.lampOn}><planeGeometry args={[0.3, 0.52]} /></mesh>
  </group>);
const Palm: React.FC<{m: KotaMats; p: V3; h?: number; f: number; i: number}> = ({m, p, h = 5.6, f, i}) => {
  const sw = Math.sin(f * 0.05 + i * 1.7) * 0.05;
  return (<group position={p} rotation={[0, i * 1.3, 0]}>
    {[0, 1, 2, 3].map((k) => <Cyl key={k} p={[k * 0.07, h * (k + 0.5) / 4, 0]} r={0.2 - k * 0.025} rr={0.18 - k * 0.025} h={h / 4 + 0.06} m={m.palmTrunk} seg={9} />)}
    <group position={[0.28, h, 0]}>
      {Array.from({length: 9}, (_, k) => <group key={k} rotation={[0, k * Math.PI * 2 / 9, 0]}><group rotation={[0, 0, -0.32 - 0.12 * (k % 3) + sw]}>
        <mesh position={[1.15, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.leaf}><planeGeometry args={[2.5, 0.62]} /></mesh></group></group>)}
      <Ball p={[0, -0.16, 0.12]} r={0.15} m={m.coconut} /><Ball p={[0.1, -0.18, -0.1]} r={0.15} m={m.coconut} />
    </group></group>);
};

// ---------- light anchors (nearest ones to the camera get real point lights) ----------
type LightA = {p: V3; c: string; i: number; r: number};
const LAMP_N: number[] = [], LAMP_S: number[] = [];
for (let x = -8; x <= 352; x += 16) if (!(x > 14 && x < 32) && !(x > 70 && x < 92) && !(x > 290 && x < 306)) LAMP_N.push(x);
for (let x = 0; x <= 352; x += 16) { if (x === 80) LAMP_S.push(71, 89); else LAMP_S.push(x); }   // keep the view from the park to the gate sign clear
export const LAMP_HEADS: V3[] = [...LAMP_N.map((x): V3 => [x, 5.0, 3.0 + 1.35]), ...LAMP_S.map((x): V3 => [x, 5.0, 13.0 - 1.35])];
const LIGHTS: LightA[] = [
  ...LAMP_HEADS.map((p): LightA => ({p: [p[0], 4.6, p[2]], c: '#ffc77a', i: 14, r: 13})),
  {p: [19.0, 2.6, -1.6], c: '#ffcf8a', i: 10, r: 9}, {p: [25.4, 2.5, -1.4], c: '#ffe0a0', i: 9, r: 8},                   // kos lamp, carport bulb
  {p: [76.2, 4.3, 2.6], c: '#ffe0a0', i: 14, r: 12}, {p: [83.8, 4.3, 2.6], c: '#ffe0a0', i: 14, r: 12},                 // gate pillar lamps
  {p: [86.2, 2.2, 3.4], c: '#ffe2a0', i: 6, r: 6}, {p: [80, 1.2, -10], c: '#7fd0ff', i: 10, r: 9},                       // guard post, fountain
  {p: [80, 3.0, -19], c: '#ffd8a0', i: 14, r: 14}, {p: [70, 3.0, -19], c: '#c88aff', i: 10, r: 12}, {p: [90, 3.0, -19], c: '#c88aff', i: 10, r: 12},
  {p: [300.4, 2.25, 1.2], c: '#ffd080', i: 12, r: 9}, {p: [297.4, 1.2, 0.6], c: '#ff8a2a', i: 4, r: 4},                  // tent bulb, wok fire
];
const NL = 8;

// ---------- the set ----------
export const KotaSet: React.FC<{m: KotaMats; f: number; st: KotaState; cam: THREE.Vector3}> = ({m, f, st, cam}) => {
  const near = (x0: number, x1: number, pad = 70) => cam.x > x0 - pad && cam.x < x1 + pad;
  const md = useMemo(() => new THREE.Vector3(...MOON_DIR).normalize(), []), mq = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), md.clone().negate()), [md]);
  const moonP: V3 = [cam.x + md.x * 300, cam.y + md.y * 300, cam.z + md.z * 300];
  const lit = LIGHTS.map((l) => ({l, d: Math.hypot(l.p[0] - cam.x, l.p[2] - cam.z)})).sort((a, b) => a.d - b.d).slice(0, NL);
  const lamps = LAMP_HEADS.filter((p) => Math.abs(p[0] - cam.x) < 70);
  const gA = st.gate * 1.75, t = f / 30;
  const bulb = st.carportBulb;
  return (<>
    {/* ===== sky ===== */}
    <mesh material={m.sky} position={[cam.x, -1, cam.z]} renderOrder={-30}><sphereGeometry args={[380, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <mesh material={m.stars} position={[cam.x, -1, cam.z]} renderOrder={-29}><sphereGeometry args={[372, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <mesh material={m.moonGlow} position={moonP} quaternion={mq} scale={95} renderOrder={-28}><planeGeometry args={[1, 1]} /></mesh>
    <mesh material={m.moon} position={moonP} quaternion={mq} scale={34} renderOrder={-27}><planeGeometry args={[1, 1]} /></mesh>
    {lit.map(({l}, i) => <pointLight key={i} position={l.p} intensity={l.i} distance={l.r} decay={1.5} color={l.c} />)}

    {/* ===== ground: under-plane, road, sidewalks, curbs, lamps ===== */}
    <Plane p={[170, -0.16, 0]} s={[760, 420]} m={m.under} r={FLOOR} />
    <Plane p={[(ROAD.x0 + ROAD.x1) / 2, 0.005, ROAD.zc]} s={[ROAD.x1 - ROAD.x0, 8]} m={m.road} r={FLOOR} />
    <Box p={[(ROAD.x0 + ROAD.x1) / 2, 0.07, 3.2]} s={[ROAD.x1 - ROAD.x0, 0.14, 1.6]} m={m.walk} cast={false} />
    <Box p={[(ROAD.x0 + ROAD.x1) / 2, 0.07, 12.8]} s={[ROAD.x1 - ROAD.x0, 0.14, 1.6]} m={m.walk} cast={false} />
    <Box p={[(ROAD.x0 + ROAD.x1) / 2, 0.09, 4.02]} s={[ROAD.x1 - ROAD.x0, 0.18, 0.14]} m={m.curb} cast={false} />
    <Box p={[(ROAD.x0 + ROAD.x1) / 2, 0.09, 11.98]} s={[ROAD.x1 - ROAD.x0, 0.18, 0.14]} m={m.curb} cast={false} />
    {LAMP_N.filter((x) => Math.abs(x - cam.x) < 90).map((x) => <Lamp key={'n' + x} m={m} p={[x, 0, 3.0]} side={1} />)}
    {LAMP_S.filter((x) => Math.abs(x - cam.x) < 90).map((x) => <Lamp key={'s' + x} m={m} p={[x, 0, 13.0]} side={-1} />)}
    {lamps.map((p, i) => <group key={'g' + i}>
      <mesh position={[p[0], 4.9, p[2]]} rotation={[0, yawTo(cam, p), 0]} material={m.lampGlow} scale={1.9}><planeGeometry args={[1, 1]} /></mesh>
      <mesh position={[p[0], 0.03, p[2]]} rotation={FLOOR} material={m.pool} scale={8} renderOrder={2}><planeGeometry args={[1, 1]} /></mesh></group>)}

    {/* ===== KOS: room + carport ===== */}
    {near(KOS.x0, 31) && <group>
      <Plane p={[(KOS.x0 + KOS.x1) / 2, 0.01, (KOS.z0 + KOS.z1) / 2]} s={[KOS.x1 - KOS.x0, KOS.z1 - KOS.z0]} m={m.kosFloor} r={FLOOR} />
      <Box p={[(KOS.x0 + KOS.x1) / 2, KOS.h / 2, KOS.z0 - 0.1]} s={[KOS.x1 - KOS.x0 + 0.4, KOS.h, 0.2]} m={m.kosWall} />
      <Box p={[KOS.x0 - 0.1, KOS.h / 2, (KOS.z0 + KOS.z1) / 2]} s={[0.2, KOS.h, KOS.z1 - KOS.z0]} m={m.kosWall} />
      <Box p={[KOS.x1 + 0.08, KOS.h / 2, (KOS.z0 - 2.2) / 2]} s={[0.16, KOS.h, -2.2 - KOS.z0]} m={m.kosWall} />
      <Box p={[(KOS.x0 + KOS.x1) / 2, KOS.h + 0.06, KOS.z0 - 0.1]} s={[KOS.x1 - KOS.x0 + 0.4, 0.12, 0.3]} m={m.woodDark} />
      <Box p={[(KOS.x0 + KOS.x1) / 2, KOS.h + 0.06, (KOS.z0 + KOS.z1) / 2 - 0.1]} s={[KOS.x1 - KOS.x0 + 0.4, 0.12, KOS.z1 - KOS.z0 + 0.2]} m={m.woodDark} />
      <Box p={[(KOS.x0 + KOS.x1) / 2, KOS.h - 0.18, KOS.z1 - 0.05]} s={[KOS.x1 - KOS.x0 + 0.4, 0.36, 0.1]} m={m.kosWall} />
      <Cyl p={[18.8, 2.8, -1.9]} r={0.008} h={0.4} m={m.darkTrim} seg={4} />
      <Cyl p={[18.8, 2.58, -1.9]} r={0.06} rr={0.22} h={0.14} m={m.fan} seg={14} />
      <Ball p={[18.8, 2.5, -1.9]} r={0.07} m={m.bulb} />
      <mesh position={[18.8, 2.48, -1.9]} rotation={[0, yawTo(cam, [18.8, 2.48, -1.9]), 0]} material={m.lampGlow} scale={1.3}><planeGeometry args={[1, 1]} /></mesh>
      {/* window with the night city */}
      <Plane p={[17.4, 1.75, KOS.z0 + 0.01]} s={[1.5, 1.1]} m={m.winNight} />
      <Box p={[17.4, 2.33, KOS.z0 + 0.04]} s={[1.66, 0.08, 0.06]} m={m.frameW} /><Box p={[17.4, 1.17, KOS.z0 + 0.04]} s={[1.66, 0.08, 0.06]} m={m.frameW} />
      <Box p={[16.61, 1.75, KOS.z0 + 0.04]} s={[0.08, 1.2, 0.06]} m={m.frameW} /><Box p={[18.19, 1.75, KOS.z0 + 0.04]} s={[0.08, 1.2, 0.06]} m={m.frameW} /><Box p={[17.4, 1.75, KOS.z0 + 0.04]} s={[0.05, 1.1, 0.05]} m={m.frameW} />
      {/* poster of Rahayu */}
      <Plane p={[19.9, 1.85, KOS.z0 + 0.02]} s={[0.78, 1.04]} m={m.poster} />
      {/* bed */}
      <Box p={[(BED.x0 + BED.x1) / 2, 0.16, (BED.z0 + BED.z1) / 2]} s={[BED.x1 - BED.x0, 0.32, BED.z1 - BED.z0]} m={m.wood} />
      <Box p={[(BED.x0 + BED.x1) / 2, 0.38, (BED.z0 + BED.z1) / 2]} s={[BED.x1 - BED.x0 - 0.06, 0.14, BED.z1 - BED.z0 - 0.06]} m={m.sheet} />
      <Box p={[BED.x1 - 0.06, 0.55, (BED.z0 + BED.z1) / 2]} s={[0.1, 0.9, BED.z1 - BED.z0 + 0.04]} m={m.woodDark} />
      <Box p={[BED.x1 - 0.42, 0.5, (BED.z0 + BED.z1) / 2]} s={[0.5, 0.14, 0.8]} m={m.pillow} />
      <Box p={[BED.x0 + 0.7, 0.47, (BED.z0 + BED.z1) / 2 - 0.1]} s={[1.2, 0.08, 0.9]} m={m.blanket} />
      {/* desk + lamp + laptop, guitar, fan, rug, clothes */}
      <Box p={[15.9, 0.74, -4.2]} s={[1.4, 0.06, 0.7]} m={m.wood} />
      {[[15.3, -4.45], [16.5, -4.45], [15.3, -3.95], [16.5, -3.95]].map(([x, z], i) => <Box key={i} p={[x, 0.36, z]} s={[0.06, 0.72, 0.06]} m={m.woodDark} />)}
      <Box p={[16.0, 0.79, -4.2]} s={[0.5, 0.03, 0.36]} m={m.laptop} /><Box p={[16.0, 0.96, -4.37]} s={[0.5, 0.33, 0.02]} r={[-0.25, 0, 0]} m={m.laptop} />
      <mesh position={[16.0, 0.96, -4.355]} rotation={[-0.25, 0, 0]} material={m.screen}><planeGeometry args={[0.44, 0.28]} /></mesh>
      <Cyl p={[15.4, 0.95, -4.3]} r={0.03} h={0.38} m={m.woodDark} seg={6} /><Cyl p={[15.4, 1.18, -4.3]} r={0.08} rr={0.15} h={0.18} m={m.lampShade} seg={12} />
      <mesh position={[15.4, 1.2, -4.1]} material={m.lampGlow} scale={1.2}><planeGeometry args={[1, 1]} /></mesh>
      <group position={[18.9, 0, -4.35]} rotation={[0.12, 0, 0.05]}>
        <Ball p={[0, 0.32, 0]} r={0.22} s={[1, 1.1, 0.35]} m={m.guitar} /><Ball p={[0, 0.6, 0]} r={0.16} s={[1, 1.05, 0.35]} m={m.guitar} />
        <Cyl p={[0, 0.48, 0.07]} r={0.05} h={0.01} m={m.guitarDark} r3={[Math.PI / 2, 0, 0]} seg={10} />
        <Box p={[0, 1.0, 0]} s={[0.06, 0.62, 0.04]} m={m.guitarDark} /><Box p={[0, 1.35, 0]} s={[0.1, 0.14, 0.04]} m={m.guitarDark} /></group>
      <Plane p={[18.6, 0.015, -2.4]} s={[2.4, 1.6]} m={m.rug} r={FLOOR} />
      <group position={[15.6, 0, -1.6]}><Cyl p={[0, 0.5, 0]} r={0.03} h={1.0} m={m.darkTrim} seg={6} /><Cyl p={[0, 0.03, 0]} r={0.22} h={0.06} m={m.fan} />
        <mesh position={[0, 1.08, 0.05]} rotation={[0, 0.5, f * 0.6]} material={m.fan}><circleGeometry args={[0.24, 12]} /></mesh></group>
      <Box p={[KOS.x0 + 0.05, 2.0, -1.0]} s={[0.04, 0.04, 1.2]} m={m.hanger} />
      <Box p={[KOS.x0 + 0.12, 1.6, -1.3]} s={[0.04, 0.7, 0.5]} m={m.shirtA} /><Box p={[KOS.x0 + 0.12, 1.62, -0.7]} s={[0.04, 0.66, 0.46]} m={m.shirtB} />
      {/* carport */}
      <Plane p={[26.8, 0.012, -1.1]} s={[8.6, 7.0]} m={m.concrete} r={FLOOR} />
      <Box p={[26.8, 2.9, -1.1]} s={[8.8, 0.06, 7.2]} r={[0.04, 0, 0]} m={m.roofTin} />
      {[[22.7, 2.3], [30.9, 2.3], [30.9, -4.4]].map(([x, z], i) => <Box key={i} p={[x, 1.45, z]} s={[0.14, 2.9, 0.14]} m={m.darkTrim} />)}
      <Box p={[30.95, 1.0, -1.1]} s={[0.12, 2.0, 7.0]} m={m.kosWall} />
      <Cyl p={[25.4, 2.7, -1.4]} r={0.01} h={0.35} m={m.darkTrim} seg={4} />
      <Ball p={[25.4, 2.5, -1.4]} r={0.09} m={bulb > 0.5 ? m.bulb : m.chrome} />
      {bulb > 0.5 && <mesh position={[25.4, 2.5, -1.4]} rotation={[0, yawTo(cam, [25.4, 2.5, -1.4]), 0]} material={m.lampGlow} scale={1.6}><planeGeometry args={[1, 1]} /></mesh>}
      {bulb > 0.5 && <mesh position={[25.4, 0.02, -1.4]} rotation={FLOOR} material={m.pool} scale={6} renderOrder={2}><planeGeometry args={[1, 1]} /></mesh>}
    </group>}

    {/* ===== MANSION ===== */}
    {near(54, 106) && <group>
      <Plane p={[80, 0.01, -12]} s={[52, 28]} m={m.lawn} r={FLOOR} />
      <Plane p={[80, 0.02, -10]} s={[6.4, 24]} m={m.paving} r={FLOOR} />
      {/* wall + railing */}
      {[[56, 75.6], [84.4, 104]].map(([x0, x1], i) => <group key={i}>
        <Box p={[(x0 + x1) / 2, 0.55, WALL_Z]} s={[x1 - x0, 1.1, 0.36]} m={m.cream} />
        <Box p={[(x0 + x1) / 2, 1.13, WALL_Z]} s={[x1 - x0 + 0.04, 0.08, 0.44]} m={m.gold} />
        <mesh position={[(x0 + x1) / 2, 1.72, WALL_Z]} material={m.rail} scale={[x1 - x0, 1.1, 1]}><planeGeometry args={[1, 1]} /></mesh>
        {Array.from({length: Math.floor((x1 - x0) / 4)}, (_, k) => <Box key={k} p={[x0 + 2 + k * 4, 1.2, WALL_Z]} s={[0.4, 2.4, 0.46]} m={m.cream} />)}
      </group>)}
      {/* pillars, lamps, arch sign */}
      {[GATE_X - GATE_HW - 0.6, GATE_X + GATE_HW + 0.6].map((x, i) => <group key={i}>
        <Box p={[x, 1.8, WALL_Z]} s={[1.2, 3.6, 1.2]} m={m.cream} />
        <Box p={[x, 3.7, WALL_Z]} s={[1.4, 0.22, 1.4]} m={m.gold} /><Box p={[x, 0.15, WALL_Z]} s={[1.4, 0.3, 1.4]} m={m.gold} />
        <Box p={[x, 2.0, WALL_Z + 0.61]} s={[0.7, 0.5, 0.02]} m={m.gold} />
        <Ball p={[x, 4.1, WALL_Z]} r={0.3} m={m.goldBright} /><Cyl p={[x, 3.86, WALL_Z]} r={0.12} h={0.2} m={m.gold} seg={10} />
        <mesh position={[x, 4.1, WALL_Z + 0.3]} rotation={[0, yawTo(cam, [x, 4.1, WALL_Z]), 0]} material={m.lampGlow} scale={2.6}><planeGeometry args={[1, 1]} /></mesh>
        <mesh position={[x, 0.03, WALL_Z + 1.4]} rotation={FLOOR} material={m.pool} scale={7} renderOrder={2}><planeGeometry args={[1, 1]} /></mesh>
        <Box p={[x, 5.3, WALL_Z]} s={[0.14, 2.4, 0.14]} m={m.gold} />
      </group>)}
      <mesh position={[GATE_X, 5.45, WALL_Z + 0.01]} material={m.arch} scale={[7.9, 2.31, 1]}><planeGeometry args={[1, 1]} /></mesh>
      <mesh position={[GATE_X, 5.45, WALL_Z - 0.01]} rotation={[0, Math.PI, 0]} material={m.archBack} scale={[7.9, 2.31, 1]}><planeGeometry args={[1, 1]} /></mesh>
      {Array.from({length: 13}, (_, k) => { const u = k / 12, bx = (1 - u) * (1 - u) * 20 + 2 * u * (1 - u) * 512 + u * u * 1004, by = (1 - u) * (1 - u) * 124 + 2 * u * (1 - u) * -26 + u * u * 124;
        const on = (Math.floor(f / 6) + k) % 3 !== 0;
        return <Ball key={k} p={[GATE_X + (bx / 1024 - 0.5) * 7.9, 5.45 + (0.5 - by / 300) * 2.31 + 0.1, WALL_Z + 0.06]} r={0.07} m={on ? m.goldBright : m.gold} />; })}
      {/* gate leaves (hinged at the pillars, open inward) */}
      <group position={[GATE_X - GATE_HW, 0, WALL_Z]} rotation={[0, gA, 0]}><mesh position={[GATE_HW / 2, 1.45, 0]} material={m.bars} scale={[GATE_HW - 0.05, 2.7, 1]}><planeGeometry args={[1, 1]} /></mesh></group>
      <group position={[GATE_X + GATE_HW, 0, WALL_Z]} rotation={[0, -gA, 0]}><mesh position={[-GATE_HW / 2, 1.45, 0]} material={m.bars} scale={[GATE_HW - 0.05, 2.7, 1]}><planeGeometry args={[1, 1]} /></mesh></group>
      {/* guard post */}
      <group>
        <Box p={[(POST.x0 + POST.x1) / 2, 0.45, (POST.z0 + POST.z1) / 2]} s={[POST.x1 - POST.x0, 0.9, POST.z1 - POST.z0]} m={m.cream} />
        <Box p={[(POST.x0 + POST.x1) / 2, 1.5, POST.z0 + 0.1]} s={[POST.x1 - POST.x0, 1.2, 0.2]} m={m.cream} />
        <Box p={[POST.x1 - 0.1, 1.5, (POST.z0 + POST.z1) / 2]} s={[0.2, 1.2, POST.z1 - POST.z0]} m={m.cream} />
        <Box p={[(POST.x0 + POST.x1) / 2, 1.5, (POST.z0 + POST.z1) / 2]} s={[POST.x1 - POST.x0 - 0.4, 1.2, POST.z1 - POST.z0 - 0.4]} m={m.postWin} />
        {[POST.x0 + 0.06, (POST.x0 + POST.x1) / 2].map((x, i) => <Box key={i} p={[x, 1.5, POST.z1 - 0.06]} s={[0.1, 1.2, 0.12]} m={m.navy} />)}
        <Box p={[(POST.x0 + POST.x1) / 2, 2.2, (POST.z0 + POST.z1) / 2]} s={[POST.x1 - POST.x0, 0.2, POST.z1 - POST.z0]} m={m.cream} />
        <Box p={[(POST.x0 + POST.x1) / 2, 2.4, (POST.z0 + POST.z1) / 2 + 0.1]} s={[POST.x1 - POST.x0 + 0.6, 0.18, POST.z1 - POST.z0 + 0.8]} m={m.navy} />
        <mesh position={[(POST.x0 + POST.x1) / 2, 2.4, POST.z1 + 0.515]} material={m.postSign} scale={[2.6, 0.17, 1]}><planeGeometry args={[1, 1]} /></mesh>
        <mesh position={[(POST.x0 + POST.x1) / 2, 2.62, POST.z1 + 0.42]} material={m.postSign} scale={[1.9, 0.48, 1]}><planeGeometry args={[1, 1]} /></mesh>
      </group>
      {/* fountain */}
      <group position={FOUNTAIN}>
        <Cyl p={[0, 0.25, 0]} r={2.7} h={0.5} m={m.stone} seg={28} />
        <mesh position={[0, 0.47, 0]} rotation={FLOOR} material={m.water}><circleGeometry args={[2.45, 28]} /></mesh>
        <Cyl p={[0, 0.9, 0]} r={0.25} rr={0.32} h={1.0} m={m.stone} seg={14} /><Cyl p={[0, 1.42, 0]} r={0.5} rr={0.95} h={0.16} m={m.stone} seg={20} />
        <Cyl p={[0, 1.8, 0]} r={0.1} h={0.6} m={m.stone} seg={10} /><Ball p={[0, 2.15, 0]} r={0.18} m={m.gold} />
        <mesh position={[0, 2.6 + 0.05 * Math.sin(f * 0.5), 0]} material={m.jet}><coneGeometry args={[0.22, 0.9, 10, 1, true]} /></mesh>
        <mesh position={[0, 1.0, 0]} material={m.jet} scale={[1, 1 + 0.04 * Math.sin(f * 0.7), 1]}><cylinderGeometry args={[0.95, 1.4, 0.85, 20, 1, true]} /></mesh>
        <mesh position={[0, 1.2, 0]} rotation={[0, yawTo(cam, FOUNTAIN), 0]} material={m.coolGlow} scale={[5, 3, 1]}><planeGeometry args={[1, 1]} /></mesh>
      </group>
      {/* palms, hedges, flowers, bollard lights */}
      {[-3.5, -8.5, -14.5, -19.5].flatMap((z, k) => [74.5, 85.5].map((x, j) => <Palm key={`${k}${j}`} m={m} p={[x, 0, z]} h={5.4 + ((k + j) % 2) * 0.6} f={f} i={k * 2 + j} />))}
      {[[60, 1.0], [100, 1.0], [58, -20], [102, -20]].map(([x, z], i) => <Palm key={'c' + i} m={m} p={[x, 0, z]} h={6.4} f={f} i={10 + i} />)}
      {[66, 94].map((x) => <Box key={x} p={[x, 0.45, 0.6]} s={[16, 0.9, 0.8]} m={m.hedge} />)}
      {Array.from({length: 14}, (_, k) => <Ball key={k} p={[62 + k * (k < 7 ? 1.6 : 1.6) + (k < 7 ? 0 : 15), 0.35, -1.0]} r={0.32} m={k % 2 ? m.flowerP : m.flowerY} />)}
      {[-6, -12, -18].flatMap((z) => [76.4, 83.6].map((x) => <group key={`${x}${z}`}><Cyl p={[x, 0.35, z]} r={0.08} h={0.7} m={m.darkTrim} seg={8} /><Ball p={[x, 0.75, z]} r={0.11} m={m.lampOn} /></group>))}
      {/* the mansion */}
      <mesh position={[67, 5.5, MANSION_Z + 0.01]} material={m.facadeW} scale={[14, 11, 1]}><planeGeometry args={[1, 1]} /></mesh>
      <mesh position={[93, 5.5, MANSION_Z + 0.01]} material={m.facadeW} scale={[14, 11, 1]}><planeGeometry args={[1, 1]} /></mesh>
      <mesh position={[80, 6.5, MANSION_Z + 0.51]} material={m.facadeC} scale={[12, 13, 1]}><planeGeometry args={[1, 1]} /></mesh>
      <Box p={[67, 5.5, MANSION_Z - 5]} s={[14, 11, 10]} m={m.mansionSide} cast={false} /><Box p={[93, 5.5, MANSION_Z - 5]} s={[14, 11, 10]} m={m.mansionSide} cast={false} />
      <Box p={[80, 6.5, MANSION_Z - 4.5]} s={[12, 13, 10]} m={m.mansionSide} cast={false} />
      <Box p={[67, 11.2, MANSION_Z - 5]} s={[14.4, 0.4, 10.4]} m={m.roof} /><Box p={[93, 11.2, MANSION_Z - 5]} s={[14.4, 0.4, 10.4]} m={m.roof} />
      <Box p={[80, 13.2, MANSION_Z - 4.5]} s={[12.4, 0.4, 10.4]} m={m.roof} />
      <mesh position={[80, 13.4, MANSION_Z - 4.5]} material={m.dome}><sphereGeometry args={[3.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Cyl p={[80, 17.0, MANSION_Z - 4.5]} r={0.08} h={0.9} m={m.gold} seg={6} /><Ball p={[80, 17.5, MANSION_Z - 4.5]} r={0.22} m={m.goldBright} />
      {/* portico: steps, columns, entablature, pediment */}
      {[0, 1, 2].map((k) => <Box key={k} p={[80, 0.12 + k * 0.15, MANSION_Z + 3.6 - k * 0.5]} s={[12 - k, 0.3 + k * 0.0, 1.2]} m={m.stone} />)}
      {[74.8, 77.0, 79.0, 81.0, 83.0, 85.2].map((x) => <group key={x}><Cyl p={[x, 4.7, MANSION_Z + 3.0]} r={0.36} h={8.6} m={m.column} seg={16} />
        <Box p={[x, 9.05, MANSION_Z + 3.0]} s={[0.95, 0.3, 0.95]} m={m.gold} /><Box p={[x, 0.55, MANSION_Z + 3.0]} s={[0.9, 0.3, 0.9]} m={m.stone} /></group>)}
      <Box p={[80, 9.55, MANSION_Z + 2.4]} s={[12.2, 0.8, 2.2]} m={m.cream} /><Box p={[80, 9.98, MANSION_Z + 2.4]} s={[12.4, 0.1, 2.3]} m={m.gold} />
      <mesh position={[80, 11.2, MANSION_Z + 3.52]} material={m.pediment} scale={[12.2, 2.4, 1]}><planeGeometry args={[1, 1]} /></mesh>
      {[67, 80, 93].map((x, i) => <mesh key={i} position={[x, 3.5, MANSION_Z + 0.8 + (i === 1 ? 0.6 : 0)]} material={i === 1 ? m.uplight : m.purpleUp} scale={[10, 8, 1]}><planeGeometry args={[1, 1]} /></mesh>)}
      {/* luxury cars */}
      <SportCar m={m} p={LUX1} ry={LUX1_RY} /><LuxCar m={m} p={LUX2} ry={LUX2_RY} />
      <mesh position={[LUX1[0], 0.03, LUX1[2]]} rotation={FLOOR} material={m.pool} scale={7} renderOrder={2}><planeGeometry args={[1, 1]} /></mesh>
      <mesh position={[LUX2[0], 0.03, LUX2[2]]} rotation={FLOOR} material={m.pool} scale={7} renderOrder={2}><planeGeometry args={[1, 1]} /></mesh>
    </group>}

    {/* ===== CITY: shop-house rows both sides (a park opposite the mansion), lit towers behind ===== */}
    {RUKO_N.map((x, i) => Math.abs(x - cam.x) > 110 ? null : <group key={'r' + i}>
      <Box p={[x, 4.5, -2.8]} s={[4.5, 9, 10]} m={m.rukoSide} cast={false} />
      <mesh position={[x, 4.5, 2.21]} material={m.ruko[(i * 7) % 12]} scale={[4.5, 9, 1]}><planeGeometry args={[1, 1]} /></mesh>
      <Box p={[x, 9.1, -2.8]} s={[4.6, 0.2, 10.2]} m={m.rukoRoof} cast={false} /></group>)}
    {RUKO_S.map((x, i) => Math.abs(x - cam.x) > 110 ? null : <group key={'q' + i}>
      <Box p={[x, 4.5, 18.8]} s={[4.5, 9, 10]} m={m.rukoSide} cast={false} />
      <mesh position={[x, 4.5, 13.79]} rotation={[0, Math.PI, 0]} material={m.ruko[(i * 5 + 3) % 12]} scale={[4.5, 9, 1]}><planeGeometry args={[1, 1]} /></mesh>
      <Box p={[x, 9.1, 18.8]} s={[4.6, 0.2, 10.2]} m={m.rukoRoof} cast={false} /></group>)}
    {TOWERS_N.map((t, i) => Math.abs(t.x - cam.x) > 170 ? null : <group key={'t' + i}>
      <Box p={[t.x, t.h / 2, t.z]} s={[11, t.h, 11]} m={m.tower[t.k]} cast={false} /><Box p={[t.x, t.h + 0.6, t.z]} s={[11.4, 1.2, 11.4]} m={m.towerTop} cast={false} />
      <Ball p={[t.x, t.h + 1.6, t.z]} r={0.35} m={m.redLight} /></group>)}
    {TOWERS_S.map((t, i) => Math.abs(t.x - cam.x) > 170 ? null : <group key={'u' + i}>
      <Box p={[t.x, t.h / 2, t.z]} s={[11, t.h, 11]} m={m.tower[t.k]} cast={false} /><Ball p={[t.x, t.h + 0.6, t.z]} r={0.35} m={m.redLight} /></group>)}
    {[150, 214, 262].map((x, i) => Math.abs(x - cam.x) > 150 ? null : <group key={'b' + i}><Box p={[x, 7.5, -9]} s={[0.3, 15, 0.3]} m={m.pole} /><mesh position={[x, 15.5, -8.8]} material={m.billboard} scale={[8, 4, 1]}><planeGeometry args={[1, 1]} /></mesh></group>)}
    {/* park opposite the mansion: lawn, hedge with an opening in front of the gate, round trees, benches */}
    {near(PARK.x0, PARK.x1) && <group>
      <Plane p={[(PARK.x0 + PARK.x1) / 2, 0.01, (PARK.z0 + PARK.z1) / 2]} s={[PARK.x1 - PARK.x0, PARK.z1 - PARK.z0]} m={m.park} r={FLOOR} />
      <Plane p={[80, 0.02, 22]} s={[10, 16]} m={m.paving} r={FLOOR} />
      {[[PARK.x0, 75], [85, PARK.x1]].map(([x0, x1], i) => <Box key={'hg' + i} p={[(x0 + x1) / 2, 0.35, 14.25]} s={[x1 - x0, 0.7, 0.6]} m={m.hedge} />)}
      {PARK_TREES.map(([x, z], i) => <group key={'pt' + i} position={[x, 0, z]}>
        <Cyl p={[0, 1.2, 0]} r={0.16} rr={0.12} h={2.4} m={m.treeTrunk} seg={8} />
        <Ball p={[0, 3.0, 0]} r={1.5} m={m.tree} /><Ball p={[0.5, 3.7, 0.3]} r={1.05} m={m.tree} /><Ball p={[-0.6, 3.5, -0.2]} r={0.95} m={m.tree} /></group>)}
      {[[72, 18], [88, 18], [72, 26], [88, 26]].map(([x, z], i) => <group key={'pl' + i}><Cyl p={[x, 1.6, z]} r={0.06} h={3.2} m={m.pole} seg={8} /><Ball p={[x, 3.3, z]} r={0.22} m={m.lampOn} />
        <mesh position={[x, 3.3, z]} rotation={[0, yawTo(cam, [x, 3.3, z]), 0]} material={m.lampGlow} scale={1.6}><planeGeometry args={[1, 1]} /></mesh></group>)}
      {[[76, 20.5], [84, 20.5]].map(([x, z], i) => <group key={'bn' + i}><Box p={[x, 0.42, z]} s={[1.8, 0.08, 0.5]} m={m.wood} /><Box p={[x, 0.2, z]} s={[1.6, 0.4, 0.1]} m={m.darkTrim} /></group>)}
    </group>}

    {/* ===== PECEL LELE tent ===== */}
    {near(TENT.x0, TENT.x1) && <group>
      <Plane p={[300, 0.012, 0.6]} s={[16, 6]} m={m.concrete} r={FLOOR} />
      <Box p={[306.5, 2.0, -2.0]} s={[5, 4, 1]} m={m.shutter} /><Box p={[293.5, 2.0, -2.0]} s={[5, 4, 1]} m={m.shutter} />
      <Box p={[300, 3.0, -2.6]} s={[16, 6, 0.4]} m={m.rukoSide} cast={false} />
      {[[TENT.x0, TENT.z0], [TENT.x1, TENT.z0], [TENT.x0, TENT.z1], [TENT.x1, TENT.z1]].map(([x, z], i) => <Cyl key={i} p={[x, 1.35, z]} r={0.04} h={2.7} m={m.tPole} seg={8} />)}
      <mesh position={[(TENT.x0 + TENT.x1) / 2, 2.75, (TENT.z0 + TENT.z1) / 2]} rotation={[-Math.PI / 2 + 0.1, 0, 0]} material={m.tarp}><planeGeometry args={[TENT.x1 - TENT.x0 + 0.4, TENT.z1 - TENT.z0 + 0.6]} /></mesh>
      <mesh position={[(TENT.x0 + TENT.x1) / 2, 2.25, TENT.z1 + 0.02]} material={m.banner} scale={[TENT.x1 - TENT.x0, 0.9, 1]}><planeGeometry args={[1, 1]} /></mesh>
      <mesh position={[TENT.x0 - 0.02, 1.95, (TENT.z0 + TENT.z1) / 2 + 0.6]} rotation={[0, -Math.PI / 2, 0]} material={m.banner} scale={[3.4, 1.0, 1]}><planeGeometry args={[1, 1]} /></mesh>
      {/* cart with the wok */}
      <group position={CART}>
        <Box p={[0, 0.5, 0]} s={[1.6, 0.6, 0.8]} m={m.cartWood} /><Box p={[0, 1.05, -0.05]} s={[1.5, 0.5, 0.6]} m={m.cartGlass} />
        {[[-0.7, 0.4], [0.7, 0.4], [-0.7, -0.4], [0.7, -0.4]].map(([x, z], i) => <Box key={i} p={[x, 0.1, z]} s={[0.06, 0.2, 0.06]} m={m.darkTrim} />)}
        <Cyl p={[0.95, 0.9, 0.1]} r={0.22} rr={0.26} h={0.2} m={m.darkTrim} seg={12} />
        <mesh position={[0.95, 1.05, 0.1]} material={m.wok}><sphereGeometry args={[0.3, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
        {st.flame > 0.01 && <group position={[0.95, 0.98, 0.1]} scale={0.6 + 0.4 * st.flame}>
          {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[Math.cos(k * 1.26) * 0.18, 0.02, Math.sin(k * 1.26) * 0.18]} material={k % 2 ? m.flame : m.flame2} scale={[1, 1 + 0.35 * Math.sin(f * 0.9 + k * 2), 1]}><coneGeometry args={[0.06, 0.22, 6]} /></mesh>)}
          <mesh position={[0, 0.2, 0]} rotation={[0, yawTo(cam, CART), 0]} material={m.lampGlow} scale={1.1}><planeGeometry args={[1, 1]} /></mesh></group>}
      </group>
      {/* long table + bench + plates */}
      <Box p={[(TABLE.x0 + TABLE.x1) / 2, TABLE.h, (TABLE.z0 + TABLE.z1) / 2]} s={[TABLE.x1 - TABLE.x0, 0.05, TABLE.z1 - TABLE.z0]} m={m.table} />
      {[[TABLE.x0 + 0.1, TABLE.z0 + 0.08], [TABLE.x1 - 0.1, TABLE.z0 + 0.08], [TABLE.x0 + 0.1, TABLE.z1 - 0.08], [TABLE.x1 - 0.1, TABLE.z1 - 0.08]].map(([x, z], i) => <Box key={i} p={[x, TABLE.h / 2, z]} s={[0.06, TABLE.h, 0.06]} m={m.woodDark} />)}
      <Box p={[(TABLE.x0 + TABLE.x1) / 2, TABLE.h / 2, TABLE.z1 - 0.02]} s={[TABLE.x1 - TABLE.x0, TABLE.h - 0.05, 0.03]} m={m.table} />
      <Box p={[(TABLE.x0 + TABLE.x1) / 2, 0.44, BENCH_Z]} s={[TABLE.x1 - TABLE.x0, 0.06, 0.36]} m={m.wood} />
      {[TABLE.x0 + 0.2, TABLE.x1 - 0.2].map((x) => <Box key={x} p={[x, 0.21, BENCH_Z]} s={[0.06, 0.42, 0.3]} m={m.woodDark} />)}
      {SEATS_X.map((x, i) => <group key={i} position={[x, TABLE.h + 0.03, TABLE.z0 + 0.25]}>
        <Cyl p={[0, 0, 0]} r={0.2} h={0.02} m={m.plate} seg={18} /><Ball p={[-0.07, 0.04, 0]} r={0.08} s={[1, 0.7, 1]} m={m.rice} />
        <Ball p={[0.08, 0.04, 0.02]} r={0.07} s={[1.6, 0.5, 0.7]} m={m.fishM} /><Ball p={[0.02, 0.03, 0.12]} r={0.035} m={m.sambal} /><Ball p={[-0.1, 0.03, 0.12]} r={0.04} s={[1.4, 0.5, 1]} m={m.lalap} />
        <Cyl p={[0.28, 0.08, -0.05]} r={0.045} h={0.16} m={m.tea} seg={10} /></group>)}
      {/* bulb */}
      <Cyl p={[300.4, 2.55, 1.2]} r={0.008} h={0.4} m={m.darkTrim} seg={4} /><Ball p={[300.4, 2.3, 1.2]} r={0.08} m={m.bulb} />
      <mesh position={[300.4, 2.3, 1.2]} rotation={[0, yawTo(cam, [300.4, 2.3, 1.2]), 0]} material={m.lampGlow} scale={1.7}><planeGeometry args={[1, 1]} /></mesh>
      <mesh position={[300.4, 0.02, 1.0]} rotation={FLOOR} material={m.pool} scale={7} renderOrder={2}><planeGeometry args={[1, 1]} /></mesh>
    </group>}

    {/* ===== Rahayu + smoke ===== */}
    {st.cars.map((c, i) => <Rahayu key={i} m={m} c={c} f={f} />)}
    {st.smoke.map((s, i) => <mesh key={'sm' + i} geometry={UNIT_SPH} position={s.p} scale={s.r} material={m.smoke[i % 3]} />)}

    {/* ===== effects ===== */}
    {st.phone.k > 0.01 && <group position={st.phone.p} rotation={[0, yawTo(cam, st.phone.p), 0]} scale={st.phone.k}>
      <Box p={[0, 0, -0.03]} s={[1.0, 1.86, 0.08]} m={m.phoneBody} />
      <mesh position={[0, 0, 0.015]} material={m.phoneScreen}><planeGeometry args={[0.86, 1.62]} /></mesh>
      {st.chat1 > 0.01 && <mesh position={[0.02, 0.34, 0.03]} scale={[0.84 * st.chat1, 0.39 * st.chat1, 1]} material={m.chat1} renderOrder={31}><planeGeometry args={[1, 1]} /></mesh>}
      {st.chat2 > 0.01 && <mesh position={[0.02, -0.1, 0.035]} scale={[0.84 * st.chat2, 0.39 * st.chat2, 1]} material={m.chat2} renderOrder={32}><planeGeometry args={[1, 1]} /></mesh>}
    </group>}
    <Bill p={st.thought.p} m={m.thought[st.thought.pic]} w={1.9} h={1.9} cam={cam} k={st.thought.k} ro={33} />
    {st.thought.k > 0.5 && <Bill p={[st.thought.p[0], st.thought.p[1] + 0.3, st.thought.p[2] + 0.05]} m={m.sparkle} w={0.6} h={0.6} cam={cam} k={0.6 + 0.4 * Math.sin(f * 0.5)} ro={34} />}
    <Bill p={st.dug.p} m={m.dug} w={3.6 * (st.dug.s ?? 1)} h={1.04 * (st.dug.s ?? 1)} cam={cam} k={st.dug.k} ro={35} rz={0.05 * Math.sin(f * 1.3)} />
    <Bill p={st.brak.p} m={m.brak} w={1.9} h={1.25} cam={cam} k={st.brak.k} ro={36} />
    <Bill p={st.macet.p} m={m.macet} w={1.5} h={0.84} cam={cam} k={st.macet.k} ro={36} rz={0.04 * Math.sin(f * 2.1)} />
    <Bill p={st.kresek.p} m={m.kresek} w={1.0} h={0.56} cam={cam} k={st.kresek.k} ro={36} rz={0.08 * Math.sin(f * 3.1)} />
    {st.aura.k > 0.01 && <Bill p={st.aura.p} m={m.aura} w={2.4} h={3.0} cam={cam} k={st.aura.k * (0.92 + 0.08 * Math.sin(f * 1.7))} ro={-1} />}
    {st.wind.k > 0.01 && [0, 1, 2, 3].map((k) => { const u = ((t * 0.9 + k * 0.27) % 1), d = st.wind.dir;
      return <Bill key={'w' + k} p={[st.wind.p[0] + d * (u - 0.5) * 1.6, st.wind.p[1] + (k % 2) * 0.24 - 0.1, st.wind.p[2] + (k - 1.5) * 0.12]} m={m.wind} w={1.15} h={0.58} cam={cam} k={st.wind.k * Math.min(1, 1.6 * Math.sin(Math.PI * u))} ro={33} />; })}
    {st.sparkle.k > 0.01 && [[-0.3, 0.12], [0.32, 0.18], [0.05, 0.42], [-0.22, -0.14], [0.26, -0.1], [-0.08, -0.32], [0.4, 0.46]].map(([dx, dy], k) => { const S = st.sparkle.s ?? 1;
      return <Bill key={'sp' + k} p={[st.sparkle.p[0] + dx * S, st.sparkle.p[1] + dy * S, st.sparkle.p[2]]} m={m.sparkle} w={0.34 * S} h={0.34 * S} cam={cam} k={st.sparkle.k * (0.5 + 0.5 * Math.abs(Math.sin(f * 0.35 + k * 1.3)))} ro={37} />; })}
    {st.notes.k > 0.01 && [0, 1, 2].map((k) => { const u = ((t * 0.55 + k / 3) % 1);
      return <Bill key={'n' + k} p={[st.notes.p[0] + Math.sin(u * 6 + k) * 0.12, st.notes.p[1] + u * 0.9, st.notes.p[2] + (k - 1) * 0.22]} m={m.note[k]} w={0.2} h={0.25} cam={cam} k={st.notes.k * Math.sin(Math.PI * Math.min(1, u * 1.2))} ro={34} />; })}
    {st.hearts.map((h, i) => <Bill key={'h' + i} p={h.p} m={i % 2 ? m.heart2 : m.heart} w={0.34 * (h.s ?? 1)} h={0.34 * (h.s ?? 1)} cam={cam} k={h.k} ro={35} />)}
    {st.bigHeart.k > 0.01 && <>
      <Bill p={st.bigHeart.p} m={m.heartGlow} w={5} h={5} cam={cam} k={st.bigHeart.k} ro={-2} />
      <Bill p={st.bigHeart.p} m={m.bigHeart} w={2.4} h={2.4} cam={cam} k={st.bigHeart.k * (1 + 0.04 * Math.sin(f * 0.6))} ro={-1} /></>}
    <Bill p={st.comment.p} m={m.comment} w={1.3} h={1.17} cam={cam} k={st.comment.k} ro={38} />
    <Bill p={st.say.p} m={m.say} w={1.9} h={0.88} cam={cam} k={st.say.k} ro={38} />
    <Bill p={st.price.p} m={m.price} w={1.4} h={0.66} cam={cam} k={st.price.k} ro={36} rz={0.06 * Math.sin(f * 0.4)} />
    <Bill p={st.sad.p} m={m.sad} w={2.6} h={1.95} cam={cam} k={st.sad.k} ro={36} />
  </>);
};

// ---------- solids for the checkers ----------
type B = [number, number, number, number, number, number, string];
export function kotaSolids(): B[] {
  return [
    [KOS.x0 - 0.2, KOS.x1 + 0.2, 0, KOS.h, KOS.z0 - 0.2, KOS.z0, 'kos wall back'], [KOS.x0 - 0.2, KOS.x0, 0, KOS.h, KOS.z0, KOS.z1, 'kos wall left'],
    [KOS.x1, KOS.x1 + 0.16, 0, KOS.h, KOS.z0, -2.2, 'kos wall right'], [30.89, 31.01, 0, 2.0, -4.6, 2.4, 'carport wall'],
    [56, GATE_X - GATE_HW - 1.2, 0, 2.3, WALL_Z - 0.23, WALL_Z + 0.23, 'mansion wall left'], [GATE_X + GATE_HW + 1.2, 104, 0, 2.3, WALL_Z - 0.23, WALL_Z + 0.23, 'mansion wall right'],
    [GATE_X - GATE_HW - 1.2, GATE_X - GATE_HW, 0, 4.4, WALL_Z - 0.6, WALL_Z + 0.6, 'gate pillar L'], [GATE_X + GATE_HW, GATE_X + GATE_HW + 1.2, 0, 4.4, WALL_Z - 0.6, WALL_Z + 0.6, 'gate pillar R'],
    [GATE_X - GATE_HW, GATE_X + GATE_HW, 4.3, 6.6, WALL_Z - 0.1, WALL_Z + 0.1, 'gate sign'],
    [POST.x0, POST.x1, 0, 2.5, POST.z0, POST.z1, 'guard post'],
    [FOUNTAIN[0] - 2.7, FOUNTAIN[0] + 2.7, 0, 0.5, FOUNTAIN[2] - 2.7, FOUNTAIN[2] + 2.7, 'fountain'],
    [60, 100, 0, 13, MANSION_Z - 10, MANSION_Z, 'bldg mansion'],
    [-10.4, 12.6, 0, 9, -7.8, 2.2, 'bldg ruko north A'], [31.2, 54.2, 0, 9, -7.8, 2.2, 'bldg ruko north B'],
    [109.8, 293.8, 0, 9, -7.8, 2.2, 'bldg ruko north C'], [306.2, 352.2, 0, 9, -7.8, 2.2, 'bldg ruko north D'],
    [-10.4, 40.2, 0, 9, 13.8, 23.8, 'bldg ruko south A'], [109.8, 353.6, 0, 9, 13.8, 23.8, 'bldg ruko south B'],
    [KOS.x0 - 0.2, KOS.x1 + 0.2, KOS.h, KOS.h + 0.12, KOS.z0 - 0.2, KOS.z1, 'kos ceiling'],
    [TENT.x0 - 2, TENT.x1 + 2, 0, 6, -2.8, -1.5, 'bldg behind tent'],
  ];
}
/** logic (people footprints): no high-only boxes (the arch sign over the gate, the kos ceiling) */
export const kotaLogicSolids = (): B[] => kotaSolids().filter((b) => b[2] < 1.0);
