// ENGINE kit "wartel" (2026-12-21, made for "Monyet-monyet apa yang nyender di truk", a 4-person podcast clip): a dark black-curtain
// podcast studio, and a 2000s Indonesian roadside in the golden afternoon (a WARTEL phone kiosk, a row of small shops, a house under
// construction with a sand pile, a parked cargo truck with painted wooden sides).
//   STUDIO (STX 420) black pleated curtains all round (back z -2.3, sides x +-3.0; each side hides itself when the camera is outside it),
//          dark carpet, warm and teal light pools on the curtain, a light birch table with rounded ends (TABLE), a potted fern in the
//          middle, water tumblers, four beige upholstered chairs. Seats (SEATS: monH, monT, monG, monP) sit around the table so a front
//          camera (az 0) sees all four: H at the left end turned right, T + G behind the table, P at the right end turned left.
//   STREET (FX 470) the road runs along x (z 0.2..4.4, camera side +z), a tiled sidewalk + kerb, the WARTEL kiosk (WART, front glass at
//          z -1.6, three KBU booths with glass doors along its back wall, a counter with a billing meter, our own lettering WARTEL / KBU),
//          colourful shop fronts left of it, a house under construction right of it (brick walls, columns, bamboo scaffold, sand pile,
//          cement bags, a wheelbarrow), the truck (TRUCK: cab at -x, wooden bed at +x; the bed rail is ~1 m high = a toon's raised hand),
//          poles + cables, a far row of trees + houses across the road, a golden afternoon sky dome.
//   FX     camera-facing comic cards (FxItem, drawn through the engine Overlay so they stay sharp; depth-tested ones with behind).
// Ground y = 0. All story state comes in WartelState (a pure function of the frame, set in stage.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {Overlay} from '../../render/overlay';
import type {V3} from '../../core/clock';

// ---------- layout (world) ----------
export const STX = 420, FX = 470;
/** studio table (world centre; a stadium: rounded ends along x) */
export const TABLE = {x: STX, z: -0.42, w: 1.9, d: 0.92, h: 0.66};
/** seats (world) + the yaw each sitter faces (0 = +z = toward a front camera; + = turned toward +x) */
export const SEATS = {
  monH: {p: [STX - 1.14, 0, -0.36] as V3, face: 0.55},
  monT: {p: [STX - 0.42, 0, -1.13] as V3, face: 0.2},
  monG: {p: [STX + 0.36, 0, -1.13] as V3, face: -0.2},
  monP: {p: [STX + 1.14, 0, -0.36] as V3, face: -0.58},
};
export const FERN: V3 = [STX - 0.02, TABLE.h, -0.07];   // at the front edge, low (scale 0.62): never in front of a face
/** street */
export const ROAD = {z0: 0.2, z1: 4.4};
export const WART = {x: FX, w: 4.4, zFront: -1.6, zBack: -4.2, h: 2.7};
export const BOOTHS = [-1.25, 0.0, 1.25].map((dx) => ({x: FX + dx, z: WART.zBack + 0.55}));   // booth centres (doors face +z at z = zBack + 1.0)
export const BOOTH_DOOR_Z = WART.zBack + 1.02;
export const WART_DOOR: V3 = [FX + 1.45, 0, WART.zFront];     // the glass door (right part of the front)
/** the truck: cab at -x, rear (tailgate) at +x; the bed side faces +z (the camera side) */
export const TRUCK = {x: FX + 7.0, z: 1.0, len: 3.6, w: 1.24, rail: 1.02};
export const TRUCK_REAR = TRUCK.x + TRUCK.len / 2;
/** where kuli1 leans: just past the tailgate, in line with the camera-side rail; his left hand rests on the rear corner */
export const LEAN: V3 = [TRUCK_REAR + 0.36, 0, TRUCK.z + TRUCK.w / 2 - 0.08];
/** the construction site (sand pile + the watchers' cement-bag bench) */
export const SAND: V3 = [FX + 5.2, 0, -2.6];
export const BENCH = {x: FX + 4.6, z: -1.05, w: 1.5};   // a stack of cement bags the other two kuli sit on (top 0.42)

export type FxId = 'q' | 'excl' | 'wkwk' | 'haha' | 'school' | 'stamp' | 'bulb' | 'monkey' | 'kuli' | 'kuliBig' | 'anger' | 'dust' | 'speed'
  | 'sweat' | 'shine' | 'ting' | 'think' | 'kampak' | 'kabur' | 'tebak' | 'heart';
export const FX_SIZE: Record<FxId, [number, number]> = {
  q: [0.42, 0.42], excl: [0.3, 0.42], wkwk: [0.95, 0.45], haha: [0.9, 0.45], school: [1.0, 0.8], stamp: [1.3, 0.56], bulb: [0.42, 0.56],
  monkey: [1.0, 0.86], kuli: [0.8, 0.5], kuliBig: [1.0, 0.56], anger: [0.3, 0.3], dust: [0.5, 0.36], speed: [0.9, 0.5], sweat: [0.09, 0.13],
  shine: [0.3, 0.3], ting: [0.7, 0.4], think: [0.62, 0.5], kampak: [1.05, 0.6], kabur: [0.95, 0.5], tebak: [1.1, 0.6], heart: [0.3, 0.27],
};
export type FxItem = {id: FxId; p: V3; k: number; s?: number; rz?: number; ro?: number; behind?: boolean; fl?: boolean};
export type WartelState = {
  fx: FxItem[];
  shake: number;      // truck rock 0..1 (the kuli shoves off it)
  meter: number;      // wartel billing meter digits running 0/1
};
export const WARTEL0 = (): WartelState => ({fx: [], shake: 0, meter: 1});

// ---------- canvas helpers ----------
let SS = 1;
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.round(w * SS); c.height = Math.round(h * SS); const g = c.getContext('2d')!; if (SS !== 1) g.scale(SS, SS); return [c, g] as const; };
const hi = <T,>(s: number, draw: () => T): T => { const o = SS; SS = s; try { return draw(); } finally { SS = o; } };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 71; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
function rrect(g: G2, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function ink(g: G2, w: number) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
function fillInk(g: G2, col: string, w: number) { g.fillStyle = col; g.fill(); ink(g, w); }
function fit(g: G2, t: string, fs: number, maxW: number) { g.font = `${fs}px ${FONT}`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `${fs}px ${FONT}`; } return fs; }
function outlined(g: G2, t: string, x: number, y: number, fs: number, fill: string, stroke = INK, lw = 0.2, maxW = 9999) {
  fs = fit(g, t, fs, maxW); g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (lw > 0) { g.lineWidth = fs * lw; g.strokeStyle = stroke; g.strokeText(t, x, y); } g.fillStyle = fill; g.fillText(t, x, y); }
function star(g: G2, cx: number, cy: number, r0: number, r1: number, n = 5, rot = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r1 : r0, a = rot + (i * Math.PI) / n; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
function burst(g: G2, cx: number, cy: number, rx: number, ry: number, n: number, jag = 0.24) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const k = i % 2 ? 1 - jag - 0.08 * rnd() : 1 + 0.06 * rnd(), a = (i * Math.PI) / n; g.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } g.closePath(); }
function soft(g: G2, x: number, y: number, rx: number, ry: number, rgb: string, a: number) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx); const v = g.createRadialGradient(0, 0, 0, 0, 0, rx); v.addColorStop(0, `rgba(${rgb},${a})`); v.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = v; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); }
function grain(g: G2, w: number, h: number, n: number, a = 0.06) { for (let i = 0; i < n; i++) { g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${a * rnd()})` : `rgba(0,0,0,${a * 1.3 * rnd()})`; const s = 1 + rnd() * 3; g.fillRect(rnd() * w, rnd() * h, s, s); } }

// ---------- studio textures ----------
/** black pleated curtain: soft vertical folds, a lit ridge on each fold */
function drawCurtain() { const W = 256, H = 512, [c, g] = cv(W, H); g.fillStyle = '#121216'; g.fillRect(0, 0, W, H);
  const P = 32; for (let x = 0; x < W; x += P) { const v = g.createLinearGradient(x, 0, x + P, 0);
    v.addColorStop(0, '#0e0e12'); v.addColorStop(0.35, '#1e1e26'); v.addColorStop(0.5, '#34343f'); v.addColorStop(0.62, '#1c1c24'); v.addColorStop(1, '#0d0d11'); g.fillStyle = v; g.fillRect(x, 0, P, H); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${0.02 * rnd()})`; g.fillRect(rnd() * W, rnd() * H, 1, 6 + rnd() * 20); }
  const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(0,0,0,.35)'); v.addColorStop(0.3, 'rgba(0,0,0,0)'); v.addColorStop(0.9, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c; }
function drawCarpet() { const [c, g] = cv(256, 256); g.fillStyle = '#2b2b31'; g.fillRect(0, 0, 256, 256); grain(g, 256, 256, 2600, 0.07); return c; }
function drawBirch() { const W = 512, H = 256, [c, g] = cv(W, H); g.fillStyle = '#e4c69c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { const y = rnd() * H; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 32) g.lineTo(x, y + 4 * Math.sin(x * 0.01 + i)); g.lineWidth = 1 + rnd() * 2; g.strokeStyle = `rgba(150,100,50,${0.06 + 0.08 * rnd()})`; g.stroke(); }
  grain(g, W, H, 800, 0.04); return c; }
function drawFabric(base: string) { const [c, g] = cv(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 3) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, y, 128, 1); }
  for (let i = 0; i < 500; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)'; g.fillRect(rnd() * 128, rnd() * 128, 2, 2); } return c; }
/** a fern frond: a thin midrib along x (base at the left), many small rounded leaflets on both sides, transparent around */
function drawFern(col: string, dk: string) { const [c, g] = cv(256, 96); g.clearRect(0, 0, 256, 96);
  g.beginPath(); g.moveTo(0, 48); g.quadraticCurveTo(128, 44, 250, 50); g.lineWidth = 3; g.strokeStyle = '#4a7a2a'; g.stroke();
  for (let x = 10; x < 244; x += 7) { const k = Math.sin(Math.PI * Math.min(1, x / 240)) * 0.85 + 0.15, L = 30 * k;
    for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(x + 6, 48 + sd * L * 0.5, 4.2 * k + 1.5, L * 0.5, sd * 0.35, 0, 7); g.fillStyle = (x / 7) % 2 ? col : dk; g.fill(); } }
  return c; }

// ---------- street textures ----------
function drawAsphalt() { const [c, g] = cv(256, 256); g.fillStyle = '#4c4e56'; g.fillRect(0, 0, 256, 256); grain(g, 256, 256, 3000, 0.09);
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(rnd() * 256, rnd() * 256); for (let k = 0; k < 4; k++) g.lineTo(rnd() * 256, rnd() * 256); g.lineWidth = 1.5; g.strokeStyle = 'rgba(20,20,24,.35)'; g.stroke(); } return c; }
function drawPaving() { const [c, g] = cv(128, 128); for (let y = 0; y < 128; y += 32) for (let x = 0; x < 128; x += 32) { g.fillStyle = ((x + y) / 32) % 2 ? '#c9c0ae' : '#b9ae9a'; g.fillRect(x, y, 32, 32); }
  g.strokeStyle = 'rgba(60,50,40,.35)'; g.lineWidth = 2; for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } grain(g, 128, 128, 300, 0.06); return c; }
function drawBrick() { const [c, g] = cv(256, 256); g.fillStyle = '#c9c2b6'; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 16; r++) for (let k = -1; k < 9; k++) { const x = k * 32 + (r % 2) * 16, y = r * 16; g.fillStyle = ['#c0543a', '#b4482e', '#cc6040', '#a8442c'][(r * 3 + k * 7 + 16) % 4]; g.fillRect(x + 1.5, y + 1.5, 29, 13); }
  grain(g, 256, 256, 600, 0.07); return c; }
function drawSand() { const [c, g] = cv(128, 128); g.fillStyle = '#d8b878'; g.fillRect(0, 0, 128, 128); grain(g, 128, 128, 1200, 0.12); return c; }
function drawBamboo() { const [c, g] = cv(32, 256); g.fillStyle = '#c8a858'; g.fillRect(0, 0, 32, 256); for (let y = 0; y < 256; y += 48) { g.fillStyle = '#8a6a2a'; g.fillRect(0, y, 32, 4); } g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(6, 0, 4, 256); return c; }
/** the wartel sign board: red with a yellow edge, our own lettering WARTEL + a phone handset icon, KBU 1 2 3 on a blue strip */
function drawWartelSign() { const W = 1024, H = 300, [c, g] = cv(W, H);
  rrect(g, 6, 6, W - 12, H - 12, 26); fillInk(g, '#e2312b', 12); rrect(g, 26, 26, W - 52, H - 52, 18); g.lineWidth = 10; g.strokeStyle = '#ffd23a'; g.stroke();
  // handset icon
  g.save(); g.translate(150, 130); g.rotate(-0.5); rrect(g, -70, -22, 140, 44, 22); fillInk(g, '#ffffff', 8); for (const s of [-1, 1]) { rrect(g, s * 58 - 26, -10, 52, 56, 16); fillInk(g, '#ffffff', 8); } g.restore();
  outlined(g, 'WARTEL', W * 0.57, 118, 150, '#ffffff', INK, 0.12, W * 0.66);
  rrect(g, 250, 196, 620, 70, 16); fillInk(g, '#1f5fd0', 6); outlined(g, 'KBU 1 • 2 • 3', 560, 233, 50, '#ffffff', INK, 0.0, 580);
  return c; }
/** inside the wartel: a cream back wall with a TARIF poster and a clock */
function drawWartelWall() { const W = 1024, H = 640, [c, g] = cv(W, H); g.fillStyle = '#f2e6c8'; g.fillRect(0, 0, W, H); g.fillStyle = '#2fa08a'; g.fillRect(0, H * 0.62, W, H * 0.38); g.fillStyle = '#e2312b'; g.fillRect(0, H * 0.6, W, 12);
  grain(g, W, H, 900, 0.05); return c; }
/** a booth door: varnished frame, glass window (transparent hole), a big number on a yellow disc, a no-smoking-free little sign */
function drawBoothDoor(n: number) { const W = 256, H = 512, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  g.fillStyle = '#a8622e'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(10, 0, 8, H);
  g.clearRect(34, 40, W - 68, 250);   // glass hole
  g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(34, 40, W - 68, 250); g.strokeRect(4, 4, W - 8, H - 8);
  g.beginPath(); g.arc(W / 2, 380, 62, 0, 7); fillInk(g, '#ffd23a', 8); outlined(g, String(n), W / 2, 386, 96, '#e2312b', INK, 0.1);
  g.beginPath(); g.arc(W - 46, 300, 12, 0, 7); fillInk(g, '#d8d4c8', 5);
  return c; }
function drawGlass() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.fillStyle = 'rgba(190,230,255,.9)'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,255,255,1)'; for (const [x, w] of [[40, 26], [84, 10], [170, 18]]) { g.save(); g.translate(x, 0); g.transform(1, 0, -0.5, 1, 0, 0); g.fillRect(0, 0, w, 256); g.restore(); } return c; }
function drawMeter() { const [c, g] = cv(256, 128); rrect(g, 4, 4, 248, 120, 14); fillInk(g, '#2a2930', 6); rrect(g, 22, 26, 212, 60, 8); fillInk(g, '#0c2a12', 4);
  outlined(g, 'Rp 1.250', 128, 58, 44, '#5aff7a', INK, 0); g.fillStyle = '#e2312b'; g.beginPath(); g.arc(40, 104, 8, 0, 7); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(68, 104, 8, 0, 7); g.fill(); return c; }
function drawTarif() { const [c, g] = cv(300, 400); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 300, 400); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, 290, 390);
  outlined(g, 'TARIF', 150, 70, 70, '#e2312b', INK, 0.1, 260); g.fillStyle = INK; for (let i = 0; i < 6; i++) { g.fillRect(40, 140 + i * 40, 120 + 50 * ((i * 3) % 2), 12); g.fillRect(200, 140 + i * 40, 60, 12); } return c; }
/** shop fronts: a coloured wall, a roll-down door or an open front, a little awning, a blank coloured signboard (no lettering) */
function drawShop(k: number) { const W = 512, H = 400, [c, g] = cv(W, H), s0 = seed; seed = 300 + k * 31;
  const wall = ['#ff8fb0', '#7fd0ff', '#ffe066', '#a6e05a', '#ffb03a', '#b48aff'][k % 6], sign = ['#1f5fd0', '#e2312b', '#2fa05a', '#8a3ad0', '#e2312b', '#ff7a1a'][k % 6];
  g.fillStyle = wall; g.fillRect(0, 0, W, H); grain(g, W, H, 700, 0.05);
  rrect(g, 40, 18, W - 80, 70, 10); fillInk(g, sign, 6); g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 3; i++) g.fillRect(80 + i * 120, 44, 80 + 20 * (i % 2), 18);
  if (k % 2) { g.fillStyle = '#9aa2ae'; g.fillRect(60, 120, W - 120, H - 120); g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 124; y < H; y += 14) g.fillRect(60, y, W - 120, 4); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(60, 120, W - 120, H - 120); }
  else { g.fillStyle = '#3a2a24'; g.fillRect(60, 120, W - 120, H - 120); g.fillStyle = ['#ffd23a', '#3fbf6a', '#e2312b', '#ffffff'][k % 4]; for (let i = 0; i < 18; i++) g.fillRect(80 + (i % 6) * 60, 150 + Math.floor(i / 6) * 70, 40, 46); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(60, 120, W - 120, H - 120); }
  seed = s0; return c; }
/** the truck's painted wooden side: planks in yellow / green, a red top rail, an original painted flower + swoosh (no lettering) */
function drawTruckSide() { const W = 1024, H = 220, [c, g] = cv(W, H);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#ffd23a' : '#3fb87a'; g.fillRect(0, i * 55, W, 55); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, i * 55 + 51, W, 4); }
  g.fillStyle = '#e2312b'; g.fillRect(0, 0, W, 18); grain(g, W, H, 900, 0.06);
  for (let x = 0; x < W; x += 170) { g.fillStyle = '#6a4024'; g.fillRect(x, 0, 14, H); }
  g.beginPath(); g.moveTo(330, 150); g.bezierCurveTo(420, 80, 560, 190, 680, 110); g.lineWidth = 16; g.lineCap = 'round'; g.strokeStyle = '#1f5fd0'; g.stroke(); g.lineCap = 'butt';
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.arc(760 + Math.cos(a) * 26, 110 + Math.sin(a) * 26, 22, 0, 7); fillInk(g, '#ff5f96', 4); } g.beginPath(); g.arc(760, 110, 18, 0, 7); fillInk(g, '#ffd23a', 4);
  g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, W - 8, H - 8); return c; }
function drawGrille() { const [c, g] = cv(256, 128); g.fillStyle = '#c8ccd6'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#2a2930'; for (let x = 18; x < 240; x += 22) g.fillRect(x, 16, 10, 96); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, 248, 120); return c; }
/** golden-afternoon sky (equirect, row 0 = zenith, H/2 = horizon): deep blue -> warm peach horizon, soft clouds, a low sun toward +x */
function drawSky() { const W = 2048, H = 1024, [c, g] = cv(W, H), s0 = seed; seed = 909;
  const v = g.createLinearGradient(0, 0, 0, H / 2); v.addColorStop(0, '#2a6ad8'); v.addColorStop(0.55, '#5aa8f0'); v.addColorStop(0.85, '#ffd2a0'); v.addColorStop(1, '#ffb070');
  g.fillStyle = v; g.fillRect(0, 0, W, H / 2 + 2); g.fillStyle = '#e8b880'; g.fillRect(0, H / 2, W, H / 2);
  for (const u of [0.25, 0.75]) { soft(g, W * u, H * 0.4, 300, 200, '255,220,150', 0.8); g.beginPath(); g.arc(W * u, H * 0.4, 40, 0, 7); g.fillStyle = '#fff3c0'; g.fill(); }
  for (let i = 0; i < 24; i++) { const x = rnd() * W, y = H * (0.16 + 0.26 * rnd()), s = 40 + rnd() * 70; g.fillStyle = `rgba(255,${235 + rnd() * 20},${215 + rnd() * 30},.92)`; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + (k - 2) * s * 0.45, y - Math.sin(k * 1.3) * s * 0.18, s * 0.42, s * 0.28, 0, 0, 7); g.fill(); } }
  seed = s0; return c; }

// ---------- FX textures ----------
function drawQ() { const [c, g] = cv(200, 200); g.clearRect(0, 0, 200, 200); outlined(g, '?', 100, 108, 170, '#ffd23a', INK, 0.16); return c; }
function drawExcl() { const [c, g] = cv(140, 200); g.clearRect(0, 0, 140, 200); outlined(g, '!', 70, 108, 170, '#ff4a3a', INK, 0.16); return c; }
function drawBurst(t: string, fill: string, col: string, W = 480, H = 230, fs = 84, n = 13) { const [c, g] = cv(W, H); g.clearRect(0, 0, W, H); burst(g, W / 2, H / 2, W * 0.47, H * 0.44, n, 0.22); fillInk(g, fill, 10); outlined(g, t, W / 2, H / 2 + 6, fs, col, INK, 0.14, W * 0.8); return c; }
function drawSchool() { const W = 500, H = 400, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  rrect(g, 10, 10, W - 20, H - 20, 40); fillInk(g, '#bfe6ff', 10); g.fillStyle = '#3fbf6a'; g.fillRect(20, H - 90, W - 40, 70);
  g.beginPath(); g.rect(90, 160, 320, 150); fillInk(g, '#f6f2ea', 7); g.beginPath(); g.moveTo(70, 166); g.lineTo(250, 92); g.lineTo(430, 166); g.closePath(); fillInk(g, '#c8482a', 7);
  for (let i = 0; i < 4; i++) { g.beginPath(); g.rect(110 + i * 76, 190, 46, 40); fillInk(g, '#5fb8ff', 4); } g.beginPath(); g.rect(226, 248, 48, 62); fillInk(g, '#7a4a2a', 4);
  g.beginPath(); g.moveTo(250, 92); g.lineTo(250, 36); ink(g, 6); g.fillStyle = '#e2312b'; g.fillRect(252, 36, 50, 16); g.fillStyle = '#ffffff'; g.fillRect(252, 52, 50, 16); g.lineWidth = 3; g.strokeStyle = INK; g.strokeRect(252, 36, 50, 32);
  outlined(g, '?', 420, 90, 90, '#ffd23a', INK, 0.16); return c; }
function drawStamp(a: string, b: string) { const W = 660, H = 290, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  g.save(); g.translate(W / 2, H / 2); g.rotate(-0.06); rrect(g, -W * 0.47, -H * 0.42, W * 0.94, H * 0.84, 26); g.fillStyle = 'rgba(255,248,230,.95)'; g.fill(); ink(g, 8);
  rrect(g, -W * 0.45, -H * 0.39, W * 0.9, H * 0.78, 22); g.lineWidth = 14; g.strokeStyle = '#1f5fd0'; g.stroke();
  outlined(g, a, 0, -36, 80, '#1f5fd0', '#ffffff', 0.0, W * 0.8); outlined(g, b, 0, 48, 80, '#e2312b', '#ffffff', 0.0, W * 0.8);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(0,0,0,${0.45 * rnd()})`; g.fillRect(-W / 2 + rnd() * W, -H / 2 + rnd() * H, 4 + rnd() * 6, 3); } g.restore(); return c; }
function drawBulb() { const W = 220, H = 300, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.36; g.beginPath(); g.moveTo(110 + Math.cos(a) * 92, 110 + Math.sin(a) * 92); g.lineTo(110 + Math.cos(a) * 108, 110 + Math.sin(a) * 108); g.lineCap = 'round'; ink(g, 10); g.lineWidth = 5; g.strokeStyle = '#fff3a0'; g.stroke(); }
  g.beginPath(); g.arc(110, 120, 66, Math.PI * 0.8, Math.PI * 2.2); g.lineTo(140, 214); g.lineTo(80, 214); g.closePath(); fillInk(g, '#ffe14a', 8);
  rrect(g, 78, 214, 64, 46, 10); fillInk(g, '#b8bcc8', 7); g.beginPath(); g.arc(94, 102, 20, Math.PI, Math.PI * 1.5); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke(); return c; }
/** the riddle card: a cartoon monkey leaning one arm on a little truck, a big ? (original drawing) */
function drawMonkey() { const W = 600, H = 520, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  rrect(g, 10, 10, W - 20, H - 20, 46); fillInk(g, '#ffe9a8', 10); g.fillStyle = '#7ad04a'; g.fillRect(22, H - 110, W - 44, 88);
  // truck
  rrect(g, 260, 210, 260, 130, 10); fillInk(g, '#3fb87a', 7); g.fillStyle = '#ffd23a'; g.fillRect(266, 250, 248, 30); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(266, 250, 248, 30);
  rrect(g, 180, 240, 90, 100, 12); fillInk(g, '#ff8a2a', 7); rrect(g, 192, 254, 60, 36, 6); fillInk(g, '#9fe0ff', 5);
  for (const x of [222, 460]) { g.beginPath(); g.arc(x, 352, 34, 0, 7); fillInk(g, '#2a2930', 7); g.beginPath(); g.arc(x, 352, 12, 0, 7); fillInk(g, '#c8ccd6', 4); }
  // monkey (leaning: left arm up on the truck rail)
  g.beginPath(); g.moveTo(140, 330); g.quadraticCurveTo(70, 380, 96, 430); ink(g, 14); g.lineWidth = 8; g.strokeStyle = '#8a5a32'; g.stroke();
  g.beginPath(); g.ellipse(170, 300, 52, 70, 0.15, 0, 7); fillInk(g, '#8a5a32', 7); g.beginPath(); g.ellipse(176, 312, 30, 44, 0.15, 0, 7); g.fillStyle = '#e8c098'; g.fill();
  g.beginPath(); g.moveTo(205, 262); g.quadraticCurveTo(250, 230, 285, 214); ink(g, 22); g.lineWidth = 14; g.strokeStyle = '#8a5a32'; g.stroke();
  g.beginPath(); g.moveTo(140, 270); g.quadraticCurveTo(116, 310, 134, 340); ink(g, 22); g.lineWidth = 14; g.strokeStyle = '#8a5a32'; g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(170 + s * 22, 360); g.lineTo(170 + s * 34, 430); ink(g, 22); g.lineWidth = 14; g.strokeStyle = '#8a5a32'; g.stroke(); }
  for (const s of [-1, 1]) { g.beginPath(); g.arc(150 + s * 46, 190, 20, 0, 7); fillInk(g, '#e8c098', 6); }
  g.beginPath(); g.arc(150, 190, 50, 0, 7); fillInk(g, '#8a5a32', 7); g.beginPath(); g.ellipse(152, 204, 34, 30, 0, 0, 7); g.fillStyle = '#e8c098'; g.fill();
  for (const s of [-1, 1]) { g.beginPath(); g.arc(150 + s * 15, 184, 7, 0, 7); g.fillStyle = INK; g.fill(); }
  g.beginPath(); g.arc(152, 210, 14, 0.15 * Math.PI, 0.85 * Math.PI); ink(g, 5);
  outlined(g, '?', 470, 110, 150, '#e2312b', INK, 0.14); return c; }
function drawBubble(t: string) { const W = 480, H = 300, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  g.beginPath(); g.ellipse(W / 2, H / 2 - 20, W * 0.45, H * 0.36, 0, 0, 7); g.moveTo(W * 0.3, H * 0.76); g.lineTo(W * 0.2, H * 0.97); g.lineTo(W * 0.42, H * 0.8); fillInk(g, '#ffffff', 10);
  outlined(g, t, W / 2, H / 2 - 16, 120, '#e2312b', INK, 0.12, W * 0.76); return c; }
function drawAnger() { const [c, g] = cv(200, 200); g.clearRect(0, 0, 200, 200); g.lineCap = 'round';
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { g.save(); g.translate(100, 100); g.rotate(a + Math.PI / 4); g.beginPath(); g.moveTo(18, -30); g.quadraticCurveTo(26, 0, 18, 30); g.lineWidth = 26; g.strokeStyle = INK; g.stroke(); g.lineWidth = 16; g.strokeStyle = '#e2312b'; g.stroke(); g.restore(); } return c; }
function drawDust() { const [c, g] = cv(300, 220); g.clearRect(0, 0, 300, 220); for (const [x, y, r] of [[80, 140, 56], [150, 110, 70], [226, 146, 52], [120, 170, 44], [200, 178, 40]]) { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, '#efe2c8', 7); } return c; }
function drawSpeed() { const [c, g] = cv(460, 260); g.clearRect(0, 0, 460, 260); g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const y = 30 + i * 32, x0 = 20 + (i % 3) * 50, x1 = 300 + (i % 2) * 120; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke(); } return c; }
function drawSweat() { const [c, g] = cv(64, 88); g.clearRect(0, 0, 64, 88); g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(58, 48, 50, 64); g.quadraticCurveTo(32, 84, 14, 64); g.quadraticCurveTo(6, 48, 32, 4); g.closePath(); fillInk(g, '#bfe6ff', 5); return c; }
function drawShine() { const [c, g] = cv(200, 200); g.clearRect(0, 0, 200, 200); star(g, 100, 100, 92, 22, 4, 0); fillInk(g, '#fff6c0', 6); return c; }
function drawThink() { const W = 320, H = 260, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  for (const [x, y, r] of [[40, 230, 12], [70, 200, 20]]) { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, '#ffffff', 6); }
  g.beginPath(); for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9; g.arc(180 + Math.cos(a) * 92, 104 + Math.sin(a) * 62, 36, a - 1.2, a + 1.2); } g.closePath(); fillInk(g, '#ffffff', 8);
  outlined(g, '?', 150, 110, 100, '#ffd23a', INK, 0.16); outlined(g, '?', 222, 96, 70, '#ff7a1a', INK, 0.16); return c; }
function drawKampak() { const W = 540, H = 300, [c, g] = cv(W, H); g.clearRect(0, 0, W, H); burst(g, W / 2, H / 2, W * 0.47, H * 0.44, 14, 0.26); fillInk(g, '#e2312b', 10);
  g.save(); g.translate(96, 150); g.rotate(-0.5); g.fillStyle = '#b07a3a'; g.fillRect(-9, -70, 18, 140); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(-9, -70, 18, 140);
  g.beginPath(); g.moveTo(-12, -70); g.lineTo(40, -82); g.quadraticCurveTo(62, -60, 40, -32); g.lineTo(-12, -42); g.closePath(); fillInk(g, '#c8d0dc', 6); g.restore();
  outlined(g, 'KAMPAK!!', W * 0.58, H / 2 + 6, 86, '#fff3a0', INK, 0.14, W * 0.62); return c; }
function drawTebak() { const W = 560, H = 300, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  rrect(g, 12, 30, W - 24, H - 60, 40); fillInk(g, '#8a4ad0', 10); outlined(g, 'TEBAK-', W / 2, 108, 92, '#ffd23a', INK, 0.14, W * 0.8); outlined(g, 'TEBAKAN', W / 2, 196, 92, '#ffffff', INK, 0.14, W * 0.8);
  outlined(g, '?', 52, 52, 90, '#ffd23a', INK, 0.16); outlined(g, '?', W - 52, H - 44, 76, '#5fd8ff', INK, 0.16); return c; }
function drawTing() { return drawBurst('TING!', '#ffd23a', '#ffffff', 420, 240, 96, 12); }
function drawHeart() { const [c, g] = cv(200, 180); g.clearRect(0, 0, 200, 180); g.beginPath(); g.moveTo(100, 160); g.bezierCurveTo(20, 110, 10, 40, 60, 30); g.bezierCurveTo(85, 25, 100, 50, 100, 60); g.bezierCurveTo(100, 50, 115, 25, 140, 30); g.bezierCurveTo(190, 40, 180, 110, 100, 160); fillInk(g, '#ff4a6a', 8); return c; }
function drawGlow(rgb: string) { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); const v = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  v.addColorStop(0, `rgba(${rgb},.9)`); v.addColorStop(0.35, `rgba(${rgb},.35)`); v.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = v; g.fillRect(0, 0, 256, 256); return c; }

// ---------- materials ----------
export type WartelMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const fxm = (c: HTMLCanvasElement, top = true) => basic({map: clamp(c), transparent: true, depthWrite: false, depthTest: !top, side: THREE.DoubleSide});
  const card = (s: number, draw: () => HTMLCanvasElement, top = true) => fxm(hi(s, draw), top);
  const add = (c: HTMLCanvasElement, col = '#ffffff') => new THREE.MeshBasicMaterial({map: tx(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, color: col});
  const plain = new Map<string, THREE.Material>(), memo = (k: string, mk: () => THREE.Material) => { if (!plain.has(k)) plain.set(k, mk()); return plain.get(k)!; };
  const curtainC = drawCurtain();
  const fx: Record<FxId, THREE.Material> = {
    q: card(3, drawQ), excl: card(3, drawExcl), wkwk: card(2.5, () => drawBurst('WKWKWK', '#ffffff', '#ff4a8a')), haha: card(2.5, () => drawBurst('HAHAHA', '#ffd23a', '#e2312b')),
    school: card(2.5, drawSchool), stamp: card(2.5, () => drawStamp('JAMAN', 'SEKOLAH')), bulb: card(2.5, drawBulb), monkey: card(2, drawMonkey),
    kuli: card(2.5, () => drawBubble('KULI!')), kuliBig: card(2.5, () => drawBurst('KULI!', '#ffd23a', '#e2312b', 500, 280, 130, 14)), anger: card(3, drawAnger),
    dust: card(2, drawDust, false), speed: card(2, drawSpeed), sweat: card(3, drawSweat), shine: card(2, drawShine), ting: card(2.5, drawTing), think: card(2.5, drawThink),
    kampak: card(2.5, drawKampak), kabur: card(2.5, () => drawBurst('KABUR!!', '#5fd8ff', '#ffffff', 480, 250, 92, 13)), tebak: card(2.5, drawTebak), heart: card(3, drawHeart),
  };
  const glass = basic({map: tx(drawGlass()), transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, toneMapped: true});
  return {
    col: (c: string) => memo(c, () => toon({color: c})), colD: (c: string) => memo('d' + c, () => toon({color: c, side: THREE.DoubleSide})), glowC: (c: string) => memo('e' + c, () => basic({color: c})),
    curtain: (w: number, h: number) => memo('cur' + w + ':' + h, () => toon({map: tx(curtainC, w / 0.55, 1)})),
    carpet: toon({map: tx(drawCarpet(), 5, 5)}), birch: toon({map: tx(drawBirch(), 1, 1)}), chair: toon({map: tx(drawFabric('#cdb08c'), 2, 2)}), chairD: toon({map: tx(drawFabric('#b8987a'), 2, 2)}),
    fern: toon({map: clamp(drawFern('#5aba4a', '#3a9a3a')), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide}),
    fernD: toon({map: clamp(drawFern('#3fa040', '#2a8030')), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide}),
    tumbler: new THREE.MeshToonMaterial({color: '#d8f0ff', transparent: true, opacity: 0.42, depthWrite: false}), water: new THREE.MeshToonMaterial({color: '#bfe6ff', transparent: true, opacity: 0.55, depthWrite: false}),
    warm: add(drawGlow('255,170,90'), '#ffc890'), teal: add(drawGlow('60,200,220'), '#80e0f0'), plum: add(drawGlow('170,80,220'), '#c890ff'), lampGlow: add(drawGlow('255,236,190'), '#fff0d0'),
    asphalt: toon({map: tx(drawAsphalt(), 16, 2)}), paving: toon({map: tx(drawPaving(), 30, 1.2)}), brick: (w: number, h: number) => memo('brk' + w + ':' + h, () => toon({map: tx(drawBrick(), w / 1.6, h / 1.6)})),
    sand: toon({map: tx(drawSand(), 2, 2)}), bamboo: toon({map: tx(drawBamboo(), 1, 3)}),
    sign: toon({map: clamp(hi(1, drawWartelSign))}), wwall: toon({map: clamp(hi(1, drawWartelWall))}), doors: [1, 2, 3].map((n) => toon({map: clamp(drawBoothDoor(n)), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide})),
    glass, meter: basic({map: clamp(drawMeter())}), tarif: toon({map: clamp(drawTarif())}),
    shops: Array.from({length: 6}, (_, k) => toon({map: clamp(drawShop(k))})),
    truckSide: toon({map: clamp(hi(1, drawTruckSide))}), grille: toon({map: clamp(drawGrille())}),
    sky: basic({map: clamp(hi(1, drawSky)), side: THREE.BackSide, depthWrite: false}),
    fx,
  };
}
export const useWartelMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const G_BOX = new THREE.BoxGeometry(1, 1, 1), G_PLANE = new THREE.PlaneGeometry(1, 1), G_BALL = new THREE.SphereGeometry(1, 20, 14), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 22);
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh geometry={G_BOX} position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow />);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; r3?: V3; rt?: number}> = ({p, r, h, m, r3, rt}) => (
  rt === undefined ? <mesh geometry={G_CYL} position={p} rotation={r3} scale={[r, h, r]} material={m} castShadow receiveShadow />
    : <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rt, r, h, 18]} /></mesh>);
const Ball: React.FC<{p: V3; r: number | V3; m: THREE.Material}> = ({p, r, m}) => <mesh geometry={G_BALL} position={p} scale={typeof r === 'number' ? [r, r, r] : r} material={m} castShadow receiveShadow />;
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number}> = ({p, s, m, r, ro}) => (
  <mesh geometry={G_PLANE} position={p} rotation={r} scale={[s[0], s[1], 1]} material={m} receiveShadow renderOrder={ro} />);
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);
const Wire: React.FC<{a: V3; b: V3; sag: number; m: THREE.Material; r?: number}> = ({a, b, sag, m, r = 0.014}) => {
  const geo = useMemo(() => { const mid = new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2);
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), mid, new THREE.Vector3(...b)); return new THREE.TubeGeometry(c, 20, r, 5, false); }, [a[0], a[1], a[2], b[0], b[1], b[2], sag, r]);
  return <mesh geometry={geo} material={m} />;
};

// ---------- studio ----------
/** a beige upholstered chair in local coords (sitter faces +z, seat centre at the origin) */
const Chair: React.FC<{m: WartelMats}> = ({m}) => (<group>
  <Box p={[0, 0.3, 0]} s={[0.56, 0.16, 0.52]} m={m.chair} />
  <Box p={[0, 0.62, -0.26]} s={[0.56, 0.56, 0.12]} r={[-0.1, 0, 0]} m={m.chairD} />
  {[-1, 1].map((s) => <Box key={s} p={[s * 0.3, 0.42, -0.02]} s={[0.08, 0.2, 0.5]} m={m.chairD} />)}
  {[[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]].map(([x, z], i) => <Cyl key={i} p={[x, 0.11, z]} r={0.022} h={0.22} m={m.col('#2a2930')} />)}
</group>);
const Fern: React.FC<{m: WartelMats; p: V3; f: number}> = ({m, p, f}) => (<group position={p} scale={0.62}>
  <Cyl p={[0, 0.07, 0]} r={0.1} rt={0.12} h={0.14} m={m.col('#e8e6e0')} />
  <Cyl p={[0, 0.145, 0]} r={0.105} h={0.01} m={m.col('#4a3426')} />
  {Array.from({length: 16}, (_, i) => { const a = i * 2.4 + 0.3, sw = 0.03 * Math.sin(f * 0.05 + i), up = 0.45 + 0.5 * ((i * 5) % 7) / 6, len = 0.38 + 0.12 * ((i * 3) % 4) / 3;
    return <group key={i} position={[0, 0.15, 0]} rotation={[0, a, 0]}><group rotation={[0, 0, up + sw]}>
      <mesh position={[len / 2, 0, 0]} rotation={[Math.PI / 2 - 0.35, 0, 0]} castShadow receiveShadow material={i % 2 ? m.fern : m.fernD}><planeGeometry args={[len, 0.17]} /></mesh></group></group>; })}
</group>);
const Tumbler: React.FC<{m: WartelMats; p: V3}> = ({m, p}) => (<group position={p}>
  <mesh position={[0, 0.055, 0]} material={m.tumbler}><cylinderGeometry args={[0.038, 0.032, 0.11, 18, 1, true]} /></mesh>
  <mesh position={[0, 0.035, 0]} material={m.water}><cylinderGeometry args={[0.034, 0.03, 0.07, 18]} /></mesh>
</group>);
/** a camera-aware curtain wall: drawn only while the camera is on its inner side */
const CurtainWall: React.FC<{m: WartelMats; p: V3; ry: number; w: number; h: number; inside: boolean}> = ({m, p, ry, w, h, inside}) => !inside ? null : (
  <group position={p} rotation={[0, ry, 0]}><mesh geometry={G_PLANE} position={[0, h / 2, 0]} scale={[w, h, 1]} material={m.curtain(w, h)} receiveShadow /></group>);

export const Studio: React.FC<{m: WartelMats; f: number; st: WartelState; cam: THREE.Vector3}> = ({m, f, cam}) => {
  const lx = cam.x - STX, lz = cam.z, H = 8.0, T = TABLE;   // H: tall enough that the 9:16 four-shot never sees over the curtain
  return (<group position={[STX, 0, 0]}>
    <Plane p={[0, 0, 1.6]} s={[7, 9]} m={m.carpet} r={FLOOR} />
    <CurtainWall m={m} p={[0, 0, -2.3]} ry={0} w={6.4} h={H} inside={lz > -2.0} />
    <CurtainWall m={m} p={[-3.0, 0, 0.6]} ry={Math.PI / 2 - 0.12} w={6.0} h={H} inside={lx > -2.7} />
    <CurtainWall m={m} p={[3.0, 0, 0.6]} ry={-Math.PI / 2 + 0.12} w={6.0} h={H} inside={lx < 2.7} />
    {/* light pools on the curtain: warm behind the table, teal on the left, plum on the right, a darker top */}
    {lz > -2.0 && <>
      <mesh geometry={G_PLANE} position={[0.1, 1.75, -2.27]} scale={[5.0, 4.0, 1]} material={m.warm} renderOrder={1} />
      <mesh geometry={G_PLANE} position={[-2.3, 2.3, -2.26]} scale={[2.7, 4.6, 1]} material={m.teal} renderOrder={1} />
      <mesh geometry={G_PLANE} position={[2.35, 2.3, -2.26]} scale={[2.7, 4.6, 1]} material={m.plum} renderOrder={1} />
    </>}
    {/* table: a birch stadium top (box + two round ends), a dark edge band, two dark trestle legs */}
    <group position={[T.x - STX, 0, T.z]}>
      <Box p={[0, T.h - 0.025, 0]} s={[T.w - T.d, 0.05, T.d]} m={m.birch} />
      {[-1, 1].map((s) => <Cyl key={s} p={[s * (T.w - T.d) / 2, T.h - 0.025, 0]} r={T.d / 2} h={0.05} m={m.birch} />)}
      {[-1, 1].map((s) => <group key={'l' + s}><Box p={[s * 0.55, T.h / 2 - 0.02, 0]} s={[0.06, T.h - 0.05, 0.5]} m={m.col('#2a2930')} /><Box p={[s * 0.55, 0.02, 0]} s={[0.1, 0.04, 0.62]} m={m.col('#2a2930')} /></group>)}
    </group>
    {/* chairs behind each sitter (facing the sitter's yaw) */}
    {Object.values(SEATS).map((s, i) => <group key={i} position={[s.p[0] - STX, 0, s.p[2]]} rotation={[0, s.face, 0]}><group position={[0, 0, -0.06]}><Chair m={m} /></group></group>)}
    <Fern m={m} p={[FERN[0] - STX, FERN[1], FERN[2]]} f={f} />
    {/* tumblers + two small glass dishes + a phone on the table */}
    {([[-0.62, -0.2], [-0.25, -0.62], [0.42, -0.66], [0.66, -0.18], [0.12, -0.6]] as [number, number][]).map(([x, z], i) => <Tumbler key={i} m={m} p={[T.x - STX + x, T.h, T.z + z + 0.42]} />)}
    {([[-0.35, -0.05], [0.3, -0.12]] as [number, number][]).map(([x, z], i) => <Box key={'d' + i} p={[x, T.h + 0.012, T.z + z]} s={[0.1, 0.024, 0.1]} m={m.tumbler} cast={false} />)}
    <Box p={[0.52, T.h + 0.006, T.z - 0.02]} s={[0.08, 0.012, 0.15]} r={[0, 0.4, 0]} m={m.col('#1a1a20')} />
    {/* a soft overhead lamp pool on the floor + table */}
    <mesh geometry={G_PLANE} position={[0, 0.01, -0.4]} rotation={FLOOR} scale={[4.2, 3.0, 1]} material={m.warm} renderOrder={1} />
  </group>);
};

// ---------- street ----------
const Wartel: React.FC<{m: WartelMats; st: WartelState; f: number}> = ({m, st, f}) => {
  const W = WART.w, D = WART.zFront - WART.zBack, H = WART.h, zf = WART.zFront, zb = WART.zBack;
  return (<group position={[WART.x, 0, 0]}>
    {/* floor, back wall (with the TARIF poster + clock), side walls, roof slab */}
    <Plane p={[0, 0.012, (zf + zb) / 2]} s={[W, D]} m={m.col('#d8d0c0')} r={FLOOR} />
    <Plane p={[0, H / 2, zb]} s={[W, H]} m={m.wwall} />
    <Box p={[-W / 2, H / 2, (zf + zb) / 2]} s={[0.12, H, D]} m={m.col('#f2e6c8')} />
    <Box p={[W / 2, H / 2, (zf + zb) / 2]} s={[0.12, H, D]} m={m.col('#f2e6c8')} />
    <Box p={[0, H + 0.06, (zf + zb) / 2]} s={[W + 0.3, 0.12, D + 0.3]} m={m.col('#e8e0d0')} />
    {/* three KBU booths along the back wall: partitions, roofs, a wall phone + shelf in each, glass doors with numbers */}
    {BOOTHS.map((b, i) => <group key={i} position={[b.x - WART.x, 0, 0]}>
      {[-1, 1].map((s) => <Box key={s} p={[s * 0.6, 1.0, zb + 0.5]} s={[0.05, 2.0, 1.0]} m={m.col('#b8743a')} />)}
      <Box p={[0, 2.02, zb + 0.5]} s={[1.25, 0.04, 1.0]} m={m.col('#a8622e')} />
      <Box p={[0, 1.05, zb + 0.08]} s={[0.4, 0.03, 0.16]} m={m.col('#8a4a24')} />
      <Box p={[0.05, 1.22, zb + 0.06]} s={[0.18, 0.26, 0.08]} m={m.col(['#2a2930', '#e2312b', '#1f5fd0'][i])} />
      <Box p={[-0.05, 1.3, zb + 0.12]} s={[0.05, 0.16, 0.05]} r={[0, 0, 0.2]} m={m.col('#2a2930')} />
      <mesh geometry={G_PLANE} position={[0, 1.0, BOOTH_DOOR_Z]} scale={[1.15, 2.0, 1]} material={m.doors[i]} castShadow />
      <mesh geometry={G_PLANE} position={[0, 1.28, BOOTH_DOOR_Z - 0.01]} scale={[0.8, 0.9, 1]} material={m.glass} renderOrder={5} />
    </group>)}
    {/* counter + billing meter + a stool, the TARIF poster on the left wall, a fan */}
    <Box p={[W / 2 - 0.36, 0.5, zf - 1.1]} s={[0.5, 1.0, 0.8]} m={m.col('#2fa08a')} />
    <Box p={[W / 2 - 0.36, 1.02, zf - 1.1]} s={[0.58, 0.05, 0.88]} m={m.col('#f6f2ea')} />
    <mesh geometry={G_PLANE} position={[W / 2 - 0.36, 1.16, zf - 1.3]} scale={[0.36, 0.18, 1]} material={st.meter > 0.5 ? m.meter : m.col('#2a2930')} />
    <mesh geometry={G_PLANE} position={[-W / 2 + 0.07, 1.5, zf - 0.8]} rotation={[0, Math.PI / 2, 0]} scale={[0.45, 0.6, 1]} material={m.tarif} />
    <group position={[W / 2 - 0.3, 2.3, zf - 1.4]} rotation={[0, 0, f * 0.6]}>{[0, 1, 2].map((k) => <Box key={k} p={[0, 0, 0]} s={[0.42, 0.06, 0.02]} r={[0, 0, k * 2.09]} m={m.col('#f6f2ea')} cast={false} />)}</group>
    {/* front: low wall under the window, the window frame + glass (left), the glass door (right), the sign + a striped awning */}
    <Box p={[-0.55, 0.32, zf]} s={[W - 1.3, 0.64, 0.14]} m={m.col('#2fa08a')} />
    <Box p={[-0.55, 0.66, zf + 0.06]} s={[W - 1.3, 0.05, 0.22]} m={m.col('#f6f2ea')} />
    {[-W / 2 + 0.06, -0.55, 0.8, 1.45 - 0.45, 1.45 + 0.45, W / 2 - 0.06].map((x, i) => <Box key={i} p={[x, H / 2, zf]} s={[0.08, H, 0.12]} m={m.col('#f6f2ea')} />)}
    <Box p={[0, H - 0.06, zf]} s={[W, 0.12, 0.14]} m={m.col('#f6f2ea')} />
    <Box p={[1.45, 2.08, zf]} s={[0.9, 0.06, 0.1]} m={m.col('#f6f2ea')} />
    <mesh geometry={G_PLANE} position={[-0.55, 1.67, zf + 0.01]} scale={[W - 1.4, 1.96, 1]} material={m.glass} renderOrder={6} />
    <mesh geometry={G_PLANE} position={[1.45, 1.04, zf + 0.01]} scale={[0.84, 2.02, 1]} material={m.glass} renderOrder={6} />
    <Box p={[1.82, 1.0, zf + 0.06]} s={[0.04, 0.3, 0.04]} m={m.col('#c8ccd6')} />
    <mesh geometry={G_PLANE} position={[0, H + 0.42, zf + 0.12]} scale={[W - 0.2, 0.64, 1]} material={m.sign} />
    <Box p={[0, H + 0.42, zf + 0.06]} s={[W - 0.1, 0.72, 0.08]} m={m.col('#2a2930')} />
    {Array.from({length: 9}, (_, i) => <Box key={'aw' + i} p={[-W / 2 + 0.25 + i * (W - 0.5) / 8, H - 0.02, zf + 0.42]} s={[(W - 0.5) / 8 + 0.01, 0.04, 0.8]} r={[0.28, 0, 0]} m={m.col(i % 2 ? '#ffffff' : '#1f5fd0')} />)}
    {/* the warm inside light (seen through the glass) */}
    <mesh geometry={G_PLANE} position={[0, 1.6, zb + 1.2]} scale={[W * 1.1, 2.4, 1]} material={m.lampGlow} renderOrder={2} />
    <Box p={[0, H - 0.08, (zf + zb) / 2]} s={[1.2, 0.05, 0.1]} m={m.glowC('#fffbe8')} cast={false} />
  </group>);
};
const Truck: React.FC<{m: WartelMats; st: WartelState; f: number}> = ({m, st, f}) => {
  const L = TRUCK.len, Wd = TRUCK.w, rock = st.shake * 0.02 * Math.sin(f * 1.3), bedX0 = -L / 2 + 1.1;
  return (<group position={[TRUCK.x, 0, TRUCK.z]} rotation={[rock, 0, 0]}>
    {/* wheels (axis along z) */}
    {[[-L / 2 + 0.55, 1], [-L / 2 + 0.55, -1], [L / 2 - 0.65, 1], [L / 2 - 0.65, -1]].map(([x, s], i) => <group key={i} position={[x, 0.28, s * (Wd / 2 - 0.06)]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh material={m.col('#1e1c22')} castShadow><cylinderGeometry args={[0.28, 0.28, 0.2, 20]} /></mesh>
      <mesh position={[0, s * 0.105, 0]} material={m.col('#c8ccd6')}><cylinderGeometry args={[0.13, 0.13, 0.02, 16]} /></mesh></group>)}
    <Box p={[0, 0.42, 0]} s={[L - 0.1, 0.14, Wd - 0.3]} m={m.col('#2a2930')} />
    {/* cab at -x: lower body, cabin, windows, grille, bumper, lights, a red stripe, mirrors */}
    <group position={[-L / 2 + 0.55, 0, 0]}>
      <Box p={[0, 0.78, 0]} s={[1.05, 0.62, Wd]} m={m.col('#3fb87a')} />
      <Box p={[0.06, 1.33, 0]} s={[0.92, 0.5, Wd - 0.04]} m={m.col('#3fb87a')} />
      <Box p={[0.06, 1.6, 0]} s={[0.96, 0.05, Wd + 0.02]} m={m.col('#f6f2ea')} />
      <mesh geometry={G_PLANE} position={[-0.405, 1.33, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[Wd - 0.16, 0.38, 1]} material={m.col('#2f5a8a')} />
      {[1, -1].map((s) => <mesh key={s} geometry={G_PLANE} position={[0.12, 1.33, s * (Wd / 2 - 0.01)]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[0.62, 0.36, 1]} material={m.col('#9fd8f0')} />)}
      <Box p={[0.06, 0.92, Wd / 2 + 0.001]} s={[1.02, 0.08, 0.01]} m={m.col('#e2312b')} cast={false} />
      <mesh geometry={G_PLANE} position={[-0.53, 0.78, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[0.6, 0.34, 1]} material={m.grille} />
      <Box p={[-0.56, 0.48, 0]} s={[0.1, 0.12, Wd + 0.06]} m={m.col('#c8ccd6')} />
      {[1, -1].map((s) => <Box key={'h' + s} p={[-0.53, 0.8, s * (Wd / 2 - 0.12)]} s={[0.04, 0.12, 0.16]} m={m.glowC('#fff6c8')} cast={false} />)}
      {[1, -1].map((s) => <Box key={'m' + s} p={[-0.3, 1.38, s * (Wd / 2 + 0.12)]} s={[0.04, 0.2, 0.1]} m={m.col('#2a2930')} />)}
    </group>
    {/* wooden cargo bed: floor + painted sides (camera side textured) + tailgate */}
    <Box p={[(bedX0 + L / 2) / 2, 0.53, 0]} s={[L / 2 - bedX0, 0.08, Wd]} m={m.col('#8a5a32')} />
    {[1, -1].map((s) => <group key={'s' + s}>
      <Box p={[(bedX0 + L / 2) / 2, (0.57 + TRUCK.rail) / 2, s * (Wd / 2 - 0.03)]} s={[L / 2 - bedX0, TRUCK.rail - 0.57, 0.06]} m={m.col('#3fb87a')} />
      <mesh geometry={G_PLANE} position={[(bedX0 + L / 2) / 2, (0.57 + TRUCK.rail) / 2, s * (Wd / 2 + 0.002)]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[L / 2 - bedX0, TRUCK.rail - 0.57, 1]} material={m.truckSide} />
    </group>)}
    <Box p={[L / 2 - 0.03, (0.57 + TRUCK.rail) / 2, 0]} s={[0.06, TRUCK.rail - 0.57, Wd]} m={m.col('#ffd23a')} />
    <Box p={[bedX0 + 0.03, (0.57 + TRUCK.rail + 0.3) / 2, 0]} s={[0.06, TRUCK.rail - 0.27, Wd]} m={m.col('#3fb87a')} />
    {[1, -1].map((s) => <Box key={'t' + s} p={[L / 2 + 0.02, 0.62, s * (Wd / 2 - 0.15)]} s={[0.03, 0.09, 0.14]} m={m.glowC('#ff4a3a')} cast={false} />)}
    {/* a few sacks in the bed */}
    {[[0.4, 0.2], [0.9, -0.25], [1.2, 0.25]].map(([x, z], i) => <Ball key={'k' + i} p={[x, 0.72, z]} r={[0.26, 0.16, 0.2]} m={m.col(['#e8dcc0', '#d8c8a0', '#f0e6d0'][i])} />)}
  </group>);
};
/** the house under construction right of the wartel: brick walls, grey columns + ring beam, bamboo scaffold, sand pile, cement bags */
const Site: React.FC<{m: WartelMats}> = ({m}) => {
  const x0 = FX + 3.6, x1 = FX + 11.5, zF = -3.0, zB = -6.0, H = 2.4;
  return (<group>
    <Plane p={[(x0 + x1) / 2, 0.004, (zF + zB) / 2 + 1.2]} s={[x1 - x0, zF - zB + 2.6]} m={m.col('#b8a888')} r={FLOOR} />
    <Box p={[(x0 + x1) / 2, H * 0.4, zF]} s={[x1 - x0, H * 0.8, 0.18]} m={m.brick(x1 - x0, H * 0.8)} />
    <Box p={[x0, H / 2, (zF + zB) / 2]} s={[0.18, H, zF - zB]} m={m.brick(zF - zB, H)} />
    <Box p={[(x0 + x1) / 2, H / 2, zB]} s={[x1 - x0, H, 0.18]} m={m.brick(x1 - x0, H)} />
    {[x0, x0 + 2.6, x0 + 5.2, x1].map((x, i) => <Box key={i} p={[x, H / 2 + 0.3, zF]} s={[0.24, H + 0.6, 0.24]} m={m.col('#a8acb4')} />)}
    <Box p={[(x0 + x1) / 2, H + 0.6, zF]} s={[x1 - x0 + 0.24, 0.22, 0.26]} m={m.col('#a8acb4')} />
    {/* window + door holes painted dark on the front wall */}
    <Box p={[x0 + 1.3, 1.25, zF + 0.1]} s={[0.9, 0.7, 0.02]} m={m.col('#3a3030')} cast={false} />
    <Box p={[x0 + 3.9, 0.95, zF + 0.1]} s={[0.8, 1.9, 0.02]} m={m.col('#3a3030')} cast={false} />
    {/* bamboo scaffold in front */}
    {[x0 + 0.6, x0 + 2.0, x0 + 3.4, x0 + 4.8, x0 + 6.2].map((x, i) => <Cyl key={'b' + i} p={[x, 1.7, zF + 0.5]} r={0.035} h={3.4} m={m.bamboo} />)}
    {[1.1, 2.3].map((y) => <Cyl key={'h' + y} p={[x0 + 3.4, y, zF + 0.5]} r={0.03} h={6.0} r3={[0, 0, Math.PI / 2]} m={m.bamboo} />)}
    <Box p={[x0 + 3.4, 2.34, zF + 0.5]} s={[5.6, 0.04, 0.4]} m={m.col('#a8803a')} />
    {/* sand pile, gravel, cement bags (the watchers' bench), a stack of bricks, a wheelbarrow with a shovel */}
    <mesh position={[SAND[0], 0.0, SAND[2]]} scale={[1.2, 0.7, 0.9]} material={m.sand} castShadow receiveShadow><sphereGeometry args={[1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <mesh position={[SAND[0] + 1.9, 0.0, SAND[2] + 0.2]} scale={[0.8, 0.45, 0.7]} material={m.col('#8a8a90')} castShadow receiveShadow><sphereGeometry args={[1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    {Array.from({length: 6}, (_, i) => <Box key={'c' + i} p={[BENCH.x - BENCH.w / 2 + 0.25 + (i % 3) * 0.5, 0.1 + Math.floor(i / 3) * 0.2, BENCH.z]} s={[0.48, 0.2, 0.36]} m={m.col(i % 2 ? '#d8d0b8' : '#e4dcc4')} />)}
    {Array.from({length: 8}, (_, i) => <Box key={'k' + i} p={[FX + 8.4 + (i % 4) * 0.2, 0.05 + Math.floor(i / 4) * 0.1, -2.0]} s={[0.19, 0.09, 0.4]} m={m.col('#c0543a')} />)}
    <group position={[FX + 9.6, 0, -1.7]} rotation={[0, -0.5, 0]}>
      <mesh position={[0, 0.45, 0]} material={m.col('#e2312b')} castShadow><cylinderGeometry args={[0.32, 0.2, 0.3, 4, 1, false]} /></mesh>
      <mesh position={[0.36, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.col('#1e1c22')}><torusGeometry args={[0.15, 0.05, 8, 16]} /></mesh>
      {[-1, 1].map((s) => <Box key={s} p={[-0.45, 0.4, s * 0.18]} s={[0.5, 0.04, 0.04]} r={[0, 0, -0.3]} m={m.col('#2a2930')} />)}
    </group>
    <group position={[SAND[0] - 0.5, 0.5, SAND[2] + 0.4]} rotation={[0, 0.3, -0.9]}><Box p={[0, 0, 0]} s={[0.04, 1.1, 0.04]} m={m.col('#a8803a')} /><Box p={[0, -0.6, 0]} s={[0.2, 0.24, 0.02]} m={m.col('#8a8e98')} /></group>
  </group>);
};
const Tree: React.FC<{m: WartelMats; p: V3; s?: number; i: number}> = ({m, p, s = 1, i}) => (<group position={p} scale={[s, s, s]}>
  <Cyl p={[0, 1.2, 0]} r={0.12} rt={0.09} h={2.4} m={m.col('#7a5a3a')} />
  {[[0, 2.6, 0, 1.0], [0.6, 2.3, 0.2, 0.75], [-0.6, 2.35, -0.1, 0.8], [0.1, 3.2, 0, 0.7]].map(([x, y, z, r], k) => <Ball key={k} p={[x, y, z]} r={r} m={m.col(['#2fae4a', '#3fbf5a', '#249a40'][(i + k) % 3])} />)}
</group>);

export const Street: React.FC<{m: WartelMats; f: number; st: WartelState; cam: THREE.Vector3}> = ({m, f, st, cam}) => {
  const x0 = FX - 24, x1 = FX + 26, poles = [FX - 10.4, FX - 4.4, FX + 11.0, FX + 17.0];
  return (<>
    <mesh material={m.sky} position={[cam.x, 0, cam.z]} renderOrder={-30}><sphereGeometry args={[300, 32, 16]} /></mesh>
    <Plane p={[(x0 + x1) / 2, 0, (ROAD.z0 + ROAD.z1) / 2]} s={[x1 - x0, ROAD.z1 - ROAD.z0]} m={m.asphalt} r={FLOOR} />
    {Array.from({length: 14}, (_, i) => <Plane key={'ln' + i} p={[x0 + 2 + i * 3.6, 0.006, (ROAD.z0 + ROAD.z1) / 2]} s={[1.6, 0.1]} m={m.col('#f6f2ea')} r={FLOOR} />)}
    <Plane p={[(x0 + x1) / 2, 0.1, (WART.zFront + ROAD.z0) / 2]} s={[x1 - x0, ROAD.z0 - WART.zFront]} m={m.paving} r={FLOOR} />
    <Box p={[(x0 + x1) / 2, 0.05, ROAD.z0]} s={[x1 - x0, 0.2, 0.14]} m={m.col('#e8e2d6')} cast={false} />
    <Box p={[(x0 + x1) / 2, 0.05, (WART.zFront + ROAD.z0) / 2]} s={[x1 - x0, 0.1, ROAD.z0 - WART.zFront]} m={m.col('#b9ae9a')} cast={false} />
    {/* near side: kerb, grass strip, a far row of trees + houses (seen in reverse shots) */}
    <Box p={[(x0 + x1) / 2, 0.06, ROAD.z1 + 0.08]} s={[x1 - x0, 0.12, 0.16]} m={m.col('#e8e2d6')} cast={false} />
    <Plane p={[(x0 + x1) / 2, 0.004, ROAD.z1 + 1.4]} s={[x1 - x0, 2.6]} m={m.paving} r={FLOOR} />
    <Plane p={[(x0 + x1) / 2, -0.01, ROAD.z1 + 6]} s={[x1 - x0 + 10, 8]} m={m.col('#7a9a48')} r={FLOOR} />
    {/* (only for reverse shots: a camera on the road side would sit inside them) */}
    {cam.z < ROAD.z1 + 0.5 && Array.from({length: 9}, (_, i) => <Tree key={'tr' + i} m={m} p={[x0 + 3 + i * 5.6, 0, ROAD.z1 + 1.6 + (i % 2) * 0.8]} s={0.95 + 0.2 * (i % 3) / 2} i={i} />)}
    {cam.z < ROAD.z1 + 3.5 && Array.from({length: 7}, (_, i) => <group key={'fh' + i} position={[x0 + 5 + i * 7.2, 0, ROAD.z1 + 6.5]}><Box p={[0, 1.4, 0]} s={[5.0, 2.8, 3.0]} m={m.col(['#ffb03a', '#7fd0ff', '#ff8fb0', '#ffe066', '#b48aff', '#a6e05a', '#ff7a5a'][i])} />
      <mesh position={[0, 3.25, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.95, 5.4, 3.4]} material={m.col('#c8482a')} castShadow><cylinderGeometry args={[1, 1, 1, 3]} /></mesh></group>)}
    {/* shops left of the wartel (fronts at z -1.6) */}
    {Array.from({length: 4}, (_, i) => { const w = 4.0, x = WART.x - WART.w / 2 - 0.15 - w / 2 - i * (w + 0.2);
      return <group key={'sh' + i} position={[x, 0, -1.6]}><Box p={[0, 1.4, -1.5]} s={[w, 2.8, 3.0]} m={m.col('#e8e0d0')} />
        <mesh geometry={G_PLANE} position={[0, 1.25, 0.005]} scale={[w, 2.5, 1]} material={m.shops[i]} receiveShadow />
        <Box p={[0, 2.62, 0.35]} s={[w + 0.1, 0.06, 0.8]} r={[0.2, 0, 0]} m={m.col(['#e2312b', '#2fa05a', '#1f5fd0', '#ff7a1a'][i])} /></group>; })}
    <Wartel m={m} st={st} f={f} />
    <Site m={m} />
    <Truck m={m} st={st} f={f} />
    {/* poles + cables along the kerb */}
    {poles.map((x) => <group key={'p' + x}><Cyl p={[x, 3.3, 0.05]} r={0.09} rt={0.07} h={6.6} m={m.col('#8a8e9a')} /><Box p={[x, 6.3, 0.05]} s={[0.1, 0.1, 1.1]} m={m.col('#5a5e6a')} /></group>)}
    {poles.slice(1).map((b, i) => [poles[i], b]).map(([a, b], i) => <group key={'w' + i}>{[-0.4, 0, 0.4].map((dz, k) => <Wire key={k} a={[a, 6.3, 0.05 + dz]} b={[b, 6.3, 0.05 + dz]} sag={0.6 + k * 0.2} m={m.col('#1e1c22')} />)}</group>)}
  </>);
};

export const WartelSet: React.FC<{m: WartelMats; f: number; st: WartelState; cam: THREE.Vector3}> = ({m, f, st, cam}) => (<>
  {cam.x > STX - 20 && cam.x < STX + 20 && <Studio m={m} f={f} st={st} cam={cam} />}
  {cam.x > FX - 30 && cam.x < FX + 35 && <Street m={m} f={f} st={st} cam={cam} />}
</>);

/** camera-facing comic cards. Depth-ignoring ones go to the engine Overlay (drawn after the lens blur, always sharp) */
const Bill: React.FC<{p: V3; m: THREE.Material; w: number; h: number; cam: THREE.Vector3; k?: number; ro?: number; rz?: number; fl?: boolean}> = ({p, m, w, h, cam, k = 1, ro = 30, rz = 0, fl}) =>
  k <= 0.002 ? null : <mesh geometry={G_PLANE} position={p} rotation={[0, yawTo(cam, p), rz]} scale={[w * k * (fl ? -1 : 1), h * k, 1]} material={m} renderOrder={ro} />;
export const WartelFx: React.FC<{m: WartelMats; cam: THREE.Vector3; fx: FxItem[]}> = ({m, cam, fx}) => {
  const top = (e: FxItem) => !e.behind && (m.fx[e.id] as THREE.MeshBasicMaterial).depthTest === false;
  const bill = (e: FxItem, i: number) => { const [w, h] = FX_SIZE[e.id], s = e.s ?? 1;
    return <Bill key={'fx' + i} p={e.p} m={m.fx[e.id]} w={w * s} h={h * s} cam={cam} k={e.k} rz={e.rz ?? 0} ro={e.behind ? -1 : (e.ro ?? 40 + i)} fl={e.fl} />; };
  return (<>
    <Overlay>{fx.map((e, i) => top(e) ? bill(e, i) : null)}</Overlay>
    {fx.map((e, i) => top(e) ? null : bill(e, i))}
  </>);
};

type B = [number, number, number, number, number, number, string];
/** checker boxes: studio curtains + table; the wartel shell + booths + counter, shops, the site walls + sand + bench, the truck */
export function wartelSolids(): B[] {
  const out: B[] = [];
  out.push([STX - 3.2, STX + 3.2, 0, 4.4, -2.36, -2.3, 'studio back curtain'], [TABLE.x - TABLE.w / 2, TABLE.x + TABLE.w / 2, 0, TABLE.h, TABLE.z - TABLE.d / 2, TABLE.z + TABLE.d / 2, 'studio table']);
  out.push([WART.x - WART.w / 2, WART.x + WART.w / 2, 0, WART.h, WART.zBack - 0.06, WART.zBack, 'wartel back wall'],
    [WART.x - WART.w / 2 - 0.06, WART.x - WART.w / 2 + 0.06, 0, WART.h, WART.zBack, WART.zFront, 'wartel left wall'], [WART.x + WART.w / 2 - 0.06, WART.x + WART.w / 2 + 0.06, 0, WART.h, WART.zBack, WART.zFront, 'wartel right wall'],
    [WART.x - WART.w / 2, WART.x + 1.0, 0, 0.66, WART.zFront - 0.07, WART.zFront + 0.07, 'wartel front low wall']);
  for (const b of BOOTHS) out.push([b.x - 0.62, b.x - 0.58, 0, 2.0, WART.zBack, WART.zBack + 1.0, 'booth partition'], [b.x + 0.58, b.x + 0.62, 0, 2.0, WART.zBack, WART.zBack + 1.0, 'booth partition']);
  out.push([WART.x + WART.w / 2 - 0.65, WART.x + WART.w / 2 - 0.07, 0, 1.05, WART.zFront - 1.54, WART.zFront - 0.66, 'wartel counter']);
  out.push([FX - 24, WART.x - WART.w / 2 - 0.1, 0, 2.8, -4.6, -1.6, 'shops'], [FX + 3.6, FX + 11.6, 0, 2.4, -6.0, -2.9, 'site walls']);
  out.push([BENCH.x - BENCH.w / 2, BENCH.x + BENCH.w / 2, 0, 0.42, BENCH.z - 0.18, BENCH.z + 0.18, 'cement bags'], [SAND[0] - 1.1, SAND[0] + 1.1, 0, 0.6, SAND[2] - 0.8, SAND[2] + 0.8, 'sand pile']);
  out.push([TRUCK.x - TRUCK.len / 2, TRUCK.x + TRUCK.len / 2, 0, 1.6, TRUCK.z - TRUCK.w / 2, TRUCK.z + TRUCK.w / 2, 'truck']);
  return out;
}
/** the logic boxes: the same minus the cement-bag bench (the two watching kuli sit on it) */
export const wartelLogicSolids = (): B[] => wartelSolids().filter((b) => b[6] !== 'cement bags');
