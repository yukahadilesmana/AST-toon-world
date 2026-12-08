// ENGINE kit "mongol": the rise and fall of the Mongol Empire, six places (made for "Runtuhnya Kekaisaran Mongol", 2026-12-04).
//   STEPPE   green grassland, gers, a small hill, the khan's banner, purple mountains, horse lane, night graves   x -80..20 (outdoor)
//   HALL     the Great Khan's hall: red walls, throne on a dais, portrait, braziers, a GIANT MAP on the floor   x 40..58, back wall z = 3 (no ceiling)
//   SEA      open sea with the Yuan fleet (junks), Japan island far away, storm (rain, lightning, sinking ships)  x 80..140
//   JAPAN    beach with a torii and pines (kamikaze winds)                                                    x 150..185
//   JAVA     tropical beach, palms, split gate (candi bentar), a Mongol ship, the Majapahit flag                 x 225..290
//   CHINA    palace gate (red wall, yellow roofs, lanterns), stone plaza                                       x 315..365
//   UGRA     autumn river bank: Russia (church) on the left, the Horde (tents) on the right                    x 378..432
// Ground y = 0 (sea surface y = -0.1). All story state comes in MongolState (pure function of the frame, set in stage.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';

export type MongolState = {
  grow: number;        // 0..1 empire reveal on the map (circle from Mongolia)
  split: number;       // 0..1 empire shown as four khanates
  crack: number;       // 0..1 crack overlay on the map
  plague: number;      // 0..1 plague dots along the silk road (east -> west)
  mapDark: number;     // 0..1 darken the map
  mourn: boolean;      // black sash on the portrait
  throneCrack: number; // 0..1 throne back splits
  tug: {on: boolean; a: V3; b: V3; snap: number};   // banner held between two hands (a, b); snap 0..1 breaks it
  graves: boolean;     // gravestones on the steppe
  horses: {p: V3; c: number; ph: number}[];          // galloping horses (heading +x)
  fleetX: number;      // fleet sailing offset (m)
  storm: number;       // 0..1 rocking / rain / dark sea
  sink: number;        // 0..1 ships sinking
  flash: number;       // 0..1 lightning
  wind: number;        // 0..1 kamikaze swirls on the Japan beach
  javaShip: number;    // 0..1 Mongol ship arriving at Java; >1.0 .. 2.0 = leaving
  flag: number;        // 0..1 Majapahit flag raised
  gateOpen: number;    // 0..1 China palace gate open
};
export const MONGOL0: MongolState = {grow: 0, split: 0, crack: 0, plague: 0, mapDark: 0, mourn: false, throneCrack: 0, tug: {on: false, a: [0, 0, 0], b: [0, 0, 0], snap: 0},
  graves: false, horses: [], fleetX: 0, storm: 0, sink: 0, flash: 0, wind: 0, javaShip: 1, flag: 0, gateOpen: 1};

// ---------- canvas helpers ----------
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

function drawSky() { const [c, g] = cv(8, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#2f9be6'); v.addColorStop(0.3, '#74c6f2'); v.addColorStop(0.5, '#d6f1fb'); v.addColorStop(1, '#d6f1fb'); g.fillStyle = v; g.fillRect(0, 0, 8, 256); return c; }
function drawCloud() { const [c, g] = cv(128, 64); g.fillStyle = '#fff'; for (const [x, y, r] of [[30, 38, 20], [56, 28, 24], [86, 36, 20], [64, 44, 22]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return c; }
function drawGrass(a: string, b: string, cc: string) { const [c, g] = cv(256, 256); g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) { const x = rnd() * 256, y = rnd() * 256; g.strokeStyle = rnd() > 0.5 ? b : cc; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y - 9); g.moveTo(x, y); g.lineTo(x + 3, y - 8); g.stroke(); } return c; }
function drawSand() { const [c, g] = cv(256, 256); g.fillStyle = '#f6dc9a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(200,150,80,.25)' : 'rgba(255,255,255,.3)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); } return c; }
function drawSea(dark = false) { const [c, g] = cv(256, 256); g.fillStyle = dark ? '#1f4f8a' : '#1f9ad8'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = dark ? 'rgba(200,230,255,.35)' : 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 7, x + 22, y); g.stroke(); } return c; }
function drawStone(a: string, b: string) { const [c, g] = cv(256, 256); g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.strokeStyle = b; g.lineWidth = 5;
  for (let y = 0; y <= 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); for (let x = (y / 64) % 2 ? 32 : 0; x < 256; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); } } return c; }
function drawRedWall() { const [c, g] = cv(256, 256); g.fillStyle = '#b8202a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffd23a';
  g.fillRect(0, 180, 256, 10); g.fillRect(0, 30, 256, 6); g.globalAlpha = 0.5;
  for (let x = 16; x < 256; x += 64) { g.strokeStyle = '#ffd23a'; g.lineWidth = 5; g.strokeRect(x, 66, 32, 32); g.beginPath(); g.moveTo(x + 16, 60); g.lineTo(x + 16, 104); g.moveTo(x + 10, 82); g.lineTo(x + 38, 82); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 190, 256, 66); return c; }
function drawBrick(a: string, b: string) { const [c, g] = cv(256, 256); g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.strokeStyle = b; g.lineWidth = 3;
  for (let y = 0; y < 256; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); for (let x = (y / 24) % 2 ? 24 : 0; x < 256; x += 48) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 24); g.stroke(); } } return c; }
function drawGerWall() { const [c, g] = cv(512, 128); g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#e2312b'; g.fillRect(0, 18, 512, 16); g.fillStyle = '#2f6fd0'; g.fillRect(0, 34, 512, 6);
  g.strokeStyle = '#ffd23a'; g.lineWidth = 4; for (let x = 0; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 26); g.lineTo(x + 8, 20); g.lineTo(x + 16, 26); g.lineTo(x + 24, 20); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 100, 512, 28); return c; }
function drawGerRoof() { const [c, g] = cv(256, 64); g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, 256, 64); g.strokeStyle = 'rgba(122,59,34,.35)'; g.lineWidth = 3; for (let x = 0; x < 256; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke(); } return c; }
function drawSail(kind: 'junk' | 'flag') { const [c, g] = cv(256, 320);
  if (kind === 'junk') { g.fillStyle = '#e8a050'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#c8322a'; g.beginPath(); g.arc(128, 150, 54, 0, 7); g.fill(); g.strokeStyle = '#6a3a1e'; g.lineWidth = 8; for (let y = 40; y < 320; y += 56) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, 244, 308); }
  else { g.fillStyle = '#e2312b'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#ffffff'; g.fillRect(0, 160, 256, 160); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, 248, 312); }
  return c; }
function drawMongolFlag() { const [c, g] = cv(256, 160); g.fillStyle = '#c8322a'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 256, 14); g.fillRect(0, 146, 256, 14);
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(128, 62, 26, 0, 7); g.fill(); g.fillRect(100, 96, 56, 12); g.fillRect(100, 114, 56, 12); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, 248, 152); return c; }
function drawPortrait(mourn: boolean) { const [c, g] = cv(256, 320); const v = g.createLinearGradient(0, 0, 0, 320); v.addColorStop(0, '#f6d27a'); v.addColorStop(1, '#e8a040'); g.fillStyle = v; g.fillRect(0, 0, 256, 320);
  g.lineWidth = 6; g.strokeStyle = INK;
  g.fillStyle = '#d8322a'; g.beginPath(); g.ellipse(128, 262, 74, 80, 0, Math.PI, 0); g.fill(); g.stroke();
  g.fillStyle = '#fdf9f6'; g.beginPath(); g.arc(128, 150, 62, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#c8322a'; g.beginPath(); g.moveTo(66, 120); g.bezierCurveTo(66, 40, 190, 40, 190, 120); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#7a5232'; g.beginPath(); g.ellipse(128, 118, 72, 16, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(128, 58, 10, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; for (const x of [106, 150]) { g.beginPath(); g.arc(x, 152, 6, 0, 7); g.fill(); } g.fillRect(96, 136, 22, 6); g.fillRect(138, 136, 22, 6);
  g.beginPath(); g.moveTo(104, 178); g.quadraticCurveTo(128, 168, 152, 178); g.lineTo(158, 192); g.quadraticCurveTo(128, 180, 98, 192); g.closePath(); g.fill();
  g.lineWidth = 18; g.strokeStyle = '#c8901a'; g.strokeRect(9, 9, 238, 302); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(2, 2, 252, 316);
  if (mourn) { g.fillStyle = '#16141c'; g.beginPath(); g.moveTo(150, 0); g.lineTo(256, 0); g.lineTo(256, 106); g.lineTo(220, 106); g.lineTo(220, 36); g.lineTo(150, 36); g.closePath(); g.fill(); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 50); g.lineTo(206, 0); g.closePath(); g.fill(); }
  return c; }
function drawSwirl() { const [c, g] = cv(256, 256); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineCap = 'round';
  for (let k = 0; k < 3; k++) { g.lineWidth = 12 - k * 3; g.beginPath(); for (let a = 0; a < 9; a += 0.1) { const r = 8 + a * 12 + k * 6; g.lineTo(128 + Math.cos(a + k * 2.1) * r, 128 + Math.sin(a + k * 2.1) * r * 0.7); } g.stroke(); } return c; }
function drawRain() { const [c, g] = cv(256, 256); g.strokeStyle = 'rgba(220,235,255,.75)'; g.lineWidth = 2; for (let i = 0; i < 90; i++) { const x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 30); g.stroke(); } return c; }
function drawBolt() { const [c, g] = cv(128, 512); g.strokeStyle = '#fffbe0'; g.lineWidth = 14; g.lineJoin = 'miter'; g.shadowColor = '#bfe0ff'; g.shadowBlur = 24;
  g.beginPath(); g.moveTo(70, 0); g.lineTo(40, 140); g.lineTo(84, 160); g.lineTo(44, 320); g.lineTo(92, 330); g.lineTo(56, 512); g.stroke(); return c; }
function drawLantern() { const [c, g] = cv(128, 160); g.fillStyle = '#e2312b'; g.beginPath(); g.ellipse(64, 84, 50, 62, 0, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#ffd23a'; g.fillRect(40, 14, 48, 14); g.fillRect(40, 140, 48, 14); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; for (const x of [40, 64, 88]) { g.beginPath(); g.moveTo(x, 26); g.lineTo(x, 142); g.stroke(); } return c; }
function drawSignBoard(text: string, bg: string, fg: string) { const [c, g] = cv(512, 160); g.fillStyle = bg; g.fillRect(0, 0, 512, 160); g.lineWidth = 12; g.strokeStyle = '#ffd23a'; g.strokeRect(8, 8, 496, 144);
  g.fillStyle = fg; g.font = `88px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 86); return c; }
function drawCrack() { const [c, g] = cv(256, 512); g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(130, 0); g.lineTo(110, 90); g.lineTo(150, 170); g.lineTo(100, 260); g.lineTo(140, 360); g.lineTo(118, 512); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(150, 170); g.lineTo(200, 210); g.moveTo(100, 260); g.lineTo(50, 300); g.stroke(); return c; }

// ---------- the map (normalised u west->east, v north->south) ----------
const MAPW = 2048, MAPH = 1228;
type P2 = [number, number];
const EURASIA: P2[] = [[0.06, 0.22], [0.14, 0.12], [0.3, 0.07], [0.5, 0.05], [0.7, 0.06], [0.88, 0.08], [0.97, 0.14], [0.95, 0.24], [0.9, 0.3], [0.86, 0.34], [0.875, 0.38], [0.9, 0.4], [0.905, 0.47], [0.88, 0.5],
  [0.86, 0.44], [0.84, 0.47], [0.85, 0.56], [0.82, 0.64], [0.78, 0.7], [0.77, 0.8], [0.74, 0.78], [0.72, 0.7], [0.68, 0.66], [0.63, 0.7], [0.6, 0.9], [0.56, 0.78], [0.53, 0.66], [0.47, 0.64], [0.43, 0.66],
  [0.4, 0.78], [0.36, 0.86], [0.31, 0.74], [0.29, 0.62], [0.25, 0.6], [0.2, 0.56], [0.14, 0.6], [0.1, 0.56], [0.06, 0.52], [0.03, 0.44], [0.05, 0.34], [0.02, 0.28]];
const AFRICA: P2[] = [[0, 0.66], [0.12, 0.64], [0.22, 0.66], [0.3, 0.72], [0.32, 1], [0, 1]];
const ISLANDS: P2[][] = [[[0.935, 0.48], [0.95, 0.42], [0.97, 0.37], [0.985, 0.39], [0.965, 0.45], [0.947, 0.5]],
  [[0.73, 0.84], [0.77, 0.87], [0.785, 0.9], [0.745, 0.885]], [[0.785, 0.925], [0.845, 0.935], [0.845, 0.955], [0.785, 0.945]], [[0.8, 0.82], [0.85, 0.815], [0.845, 0.88], [0.8, 0.885]], [[0.14, 0.03], [0.2, 0.0], [0.22, 0.08], [0.16, 0.09]]];
const EMPIRE: P2[] = [[0.16, 0.34], [0.22, 0.16], [0.4, 0.12], [0.6, 0.1], [0.8, 0.12], [0.9, 0.2], [0.89, 0.36], [0.905, 0.44], [0.86, 0.46], [0.84, 0.56], [0.8, 0.66], [0.72, 0.64], [0.62, 0.56],
  [0.52, 0.6], [0.44, 0.62], [0.36, 0.6], [0.3, 0.5], [0.22, 0.48], [0.16, 0.44]];
export const MONGOLIA_UV: P2 = [0.68, 0.27];
const ROUTE: P2[] = [[0.84, 0.5], [0.72, 0.42], [0.6, 0.38], [0.5, 0.44], [0.4, 0.46], [0.3, 0.4], [0.2, 0.38], [0.1, 0.36]];
const ZONES: {name: string; col: string; rect: [number, number, number, number]; at: P2}[] = [
  {name: 'GOLDEN HORDE', col: '#f2b234', rect: [0, 0, 0.44, 0.44], at: [0.29, 0.28]},
  {name: 'ILKHANATE', col: '#1fa5a0', rect: [0, 0.44, 0.6, 1], at: [0.45, 0.53]},
  {name: 'CHAGATAI', col: '#8f5ad0', rect: [0.44, 0, 0.62, 0.44], at: [0.53, 0.22]},
  {name: 'YUAN', col: '#e2312b', rect: [0.6, 0, 1, 1], at: [0.76, 0.38]}];
const poly = (g: CanvasRenderingContext2D, pts: P2[]) => { g.beginPath(); pts.forEach(([u, v], i) => (i ? g.lineTo(u * MAPW, v * MAPH) : g.moveTo(u * MAPW, v * MAPH))); g.closePath(); };
function landMask() { const [c, g] = cv(MAPW, MAPH); g.fillStyle = '#000'; for (const p of [EURASIA, AFRICA, ...ISLANDS]) { poly(g, p); g.fill(); } return c; }
function label(g: CanvasRenderingContext2D, t: string, u: number, v: number, fs: number, col = INK, stroke = '#fff') {
  g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = fs * 0.22; g.strokeStyle = stroke; g.strokeText(t, u * MAPW, v * MAPH); g.fillStyle = col; g.fillText(t, u * MAPW, v * MAPH); }
function drawMapBase() { const [c, g] = cv(MAPW, MAPH);
  g.fillStyle = '#2f9ad8'; g.fillRect(0, 0, MAPW, MAPH); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 6;
  for (let i = 0; i < 70; i++) { const x = rnd() * MAPW, y = rnd() * MAPH; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 12, x + 44, y); g.stroke(); }
  for (const p of [EURASIA, AFRICA, ...ISLANDS]) { poly(g, p); g.fillStyle = '#f6e2b0'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#3a2a1e'; g.stroke(); }
  // mountains + desert dots
  g.fillStyle = '#c8a870'; for (const [u, v] of [[0.62, 0.48], [0.66, 0.5], [0.58, 0.46], [0.47, 0.4], [0.7, 0.55], [0.35, 0.3]]) { g.beginPath(); g.moveTo(u * MAPW - 40, v * MAPH + 24); g.lineTo(u * MAPW, v * MAPH - 30); g.lineTo(u * MAPW + 40, v * MAPH + 24); g.closePath(); g.fill(); g.lineWidth = 5; g.strokeStyle = '#3a2a1e'; g.stroke(); }
  // paper grid + frame
  g.strokeStyle = 'rgba(58,42,30,.15)'; g.lineWidth = 3; for (let x = 0; x < MAPW; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, MAPH); g.stroke(); } for (let y = 0; y < MAPH; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(MAPW, y); g.stroke(); }
  label(g, 'EROPA', 0.1, 0.42, 64); label(g, 'RUSIA', 0.3, 0.18, 64); label(g, 'PERSIA', 0.4, 0.57, 54); label(g, 'MONGOLIA', 0.68, 0.2, 64); label(g, 'TIONGKOK', 0.74, 0.5, 60);
  label(g, 'KOREA', 0.888, 0.53, 40); label(g, 'JEPANG', 0.955, 0.3, 46); label(g, 'JAWA', 0.815, 0.985, 46); label(g, 'INDIA', 0.58, 0.72, 50);
  g.lineWidth = 26; g.strokeStyle = '#7a4a22'; g.strokeRect(13, 13, MAPW - 26, MAPH - 26); g.lineWidth = 8; g.strokeStyle = '#ffd23a'; g.strokeRect(34, 34, MAPW - 68, MAPH - 68);
  return c; }
function clipLand(c: HTMLCanvasElement) { const g = c.getContext('2d')!; g.globalCompositeOperation = 'destination-in'; g.drawImage(landMask(), 0, 0); g.globalCompositeOperation = 'source-over'; return c; }
function drawEmpire(split: boolean) { const [c, g] = cv(MAPW, MAPH);
  if (!split) { poly(g, EMPIRE); g.fillStyle = 'rgba(226,49,43,.82)'; g.fill(); }
  else for (const z of ZONES) { g.save(); g.beginPath(); g.rect(z.rect[0] * MAPW, z.rect[1] * MAPH, (z.rect[2] - z.rect[0]) * MAPW, (z.rect[3] - z.rect[1]) * MAPH); g.clip(); poly(g, EMPIRE); g.fillStyle = z.col; g.globalAlpha = 0.9; g.fill(); g.restore(); }
  clipLand(c);
  g.save(); poly(g, EMPIRE); g.clip(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 8; for (let x = -MAPH; x < MAPW; x += 46) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + MAPH, MAPH); g.stroke(); } g.restore();
  if (split) { g.strokeStyle = INK; g.lineWidth = 16; g.lineJoin = 'miter';
    for (const pts of [[[0.44, 0.1], [0.43, 0.22], [0.45, 0.32], [0.44, 0.44], [0.3, 0.45], [0.18, 0.44]], [[0.44, 0.44], [0.52, 0.45], [0.6, 0.43]], [[0.62, 0.1], [0.6, 0.24], [0.62, 0.34], [0.6, 0.43], [0.62, 0.58]]] as P2[][]) {
      g.beginPath(); pts.forEach(([u, v], i) => (i ? g.lineTo(u * MAPW, v * MAPH) : g.moveTo(u * MAPW, v * MAPH))); g.stroke(); }
    for (const z of ZONES) label(g, z.name, z.at[0], z.at[1], z.name.length > 9 ? 50 : 62, '#fff', INK); }
  else { g.lineWidth = 12; g.strokeStyle = '#7a1010'; poly(g, EMPIRE); g.stroke(); clipLand(c); label(g, 'KEKAISARAN MONGOL', 0.52, 0.3, 66, '#fff', INK); }
  return c; }
function drawMapCrack() { const [c, g] = cv(MAPW, MAPH); g.strokeStyle = INK; g.lineJoin = 'miter';
  for (const pts of [[[0.3, 0.14], [0.34, 0.26], [0.3, 0.36], [0.36, 0.48], [0.33, 0.58]], [[0.55, 0.1], [0.5, 0.22], [0.56, 0.3], [0.5, 0.42], [0.55, 0.58]], [[0.72, 0.12], [0.76, 0.24], [0.7, 0.34], [0.75, 0.46], [0.72, 0.62]], [[0.2, 0.42], [0.36, 0.36], [0.5, 0.42], [0.66, 0.34], [0.86, 0.4]]] as P2[][]) {
    g.lineWidth = 18; g.beginPath(); pts.forEach(([u, v], i) => (i ? g.lineTo(u * MAPW, v * MAPH) : g.moveTo(u * MAPW, v * MAPH))); g.stroke();
    g.lineWidth = 7; pts.forEach(([u, v], i) => { if (i % 2) { g.beginPath(); g.moveTo(u * MAPW, v * MAPH); g.lineTo(u * MAPW + 50, v * MAPH + 30); g.stroke(); } }); }
  return c; }
function drawPlague() { const [c, g] = cv(MAPW, MAPH);
  g.strokeStyle = '#7a4a22'; g.lineWidth = 12; g.setLineDash([34, 22]); g.beginPath(); ROUTE.forEach(([u, v], i) => (i ? g.lineTo(u * MAPW, v * MAPH) : g.moveTo(u * MAPW, v * MAPH))); g.stroke(); g.setLineDash([]);
  label(g, 'JALUR SUTRA', 0.46, 0.5, 44, '#7a4a22', '#fff');
  for (let i = 0; i < ROUTE.length - 1; i++) for (let k = 0; k < 5; k++) { const t = k / 5, u = ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * t + (rnd() - 0.5) * 0.04, v = ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * t + (rnd() - 0.5) * 0.06;
    const r = 18 + rnd() * 16; const gr = g.createRadialGradient(u * MAPW, v * MAPH, 0, u * MAPW, v * MAPH, r * 2.2); gr.addColorStop(0, 'rgba(120,200,60,.55)'); gr.addColorStop(1, 'rgba(120,200,60,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(u * MAPW, v * MAPH, r * 2.2, 0, 7); g.fill(); g.fillStyle = '#16141c'; g.beginPath(); g.arc(u * MAPW, v * MAPH, r, 0, 7); g.fill(); }
  return c; }

// ---------- materials ----------
export type MongolMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const sea = tx(drawSea(), 40, 40), seaDark = tx(drawSea(true), 40, 40), rain = tx(drawRain(), 3, 2);
  return {
    sky: basic({map: tx(drawSky()), side: THREE.BackSide, depthWrite: false}), cloud: basic({map: tx(drawCloud()), transparent: true, depthWrite: false, opacity: 0.95}),
    grass: toon({map: tx(drawGrass('#5cc04a', '#3f9a3a', '#8ad860'), 40, 40)}), grassAut: toon({map: tx(drawGrass('#d8b040', '#b8862a', '#f0d070'), 30, 40)}),
    hill: toon({color: '#58b848'}), mountain: ['#7a6ad0', '#5a5ab8', '#8f7ad8'].map((c) => toon({color: c})), snow: toon({color: '#fbf6ff'}),
    gerWall: toon({map: tx(drawGerWall())}), gerRoof: toon({map: tx(drawGerRoof(), 4, 1)}), gerTop: toon({color: '#e2312b'}), door: toon({color: '#ff8a2a'}), doorTrim: toon({color: '#2f6fd0'}),
    pole: toon({color: '#6a3a1e'}), tuft: toon({color: '#26232e'}), flagMn: toon({map: tx(drawMongolFlag()), side: THREE.DoubleSide}), stone: toon({color: '#a8a4b8'}), stoneDark: toon({color: '#7a768a'}),
    horse: ['#8a4a22', '#f4ecd8', '#3a2a24', '#c8742a'].map((c) => toon({color: c})), mane: toon({color: '#26232e'}), saddle: toon({color: '#e2312b'}), hoof: toon({color: '#26232e'}),
    // hall
    wallHall: toon({map: tx(drawRedWall(), 4, 1)}), floorHall: toon({map: tx(drawStone('#d8a868', '#b8844a'), 10, 7)}), gold: toon({color: '#f2c21a'}), red: toon({color: '#c8202a'}), cushion: toon({color: '#2f6fd0'}),
    pillar: toon({color: '#d8322a'}), bannerCloth: ['#2f6fd0', '#ffd23a'].map((c) => toon({color: c, side: THREE.DoubleSide})), bowl: toon({color: '#3a2a24'}), fire: basic({color: '#ffb02a'}), fire2: basic({color: '#ff6a1a'}),
    portrait: [false, true].map((m) => toon({map: tx(drawPortrait(m))})), crack: basic({map: tx(drawCrack()), transparent: true, depthWrite: false}),
    mapBase: toon({map: clamp(drawMapBase())}), empire: basic({map: clamp(drawEmpire(false)), transparent: true, depthWrite: false}), empire4: basic({map: clamp(drawEmpire(true)), transparent: true, depthWrite: false}),
    mapCrack: basic({map: clamp(drawMapCrack()), transparent: true, depthWrite: false}), plague: basic({map: clamp(drawPlague()), transparent: true, depthWrite: false}),
    mapDark: new THREE.MeshBasicMaterial({color: '#0a0820', transparent: true, opacity: 0, depthWrite: false}), banner: toon({map: tx(drawMongolFlag()), side: THREE.DoubleSide}),
    // sea
    sea: toon({map: sea}), seaDark: toon({map: seaDark}), seaTex: sea, seaDarkTex: seaDark, foam: toon({color: '#f4fbff'}),
    hull: toon({color: '#8a4a22'}), hullDark: toon({color: '#5a2f16'}), deck: toon({color: '#c88a4a'}), sail: toon({map: tx(drawSail('junk')), side: THREE.DoubleSide}),
    island: toon({color: '#4aa84a'}), fuji: toon({color: '#6a7ad8'}), torii: toon({color: '#e2312b'}), toriiDark: toon({color: '#26232e'}), pine: toon({color: '#2f7a4a'}), trunk: toon({color: '#7a4a2a'}),
    rain: new THREE.MeshBasicMaterial({map: rain, transparent: true, opacity: 0, depthWrite: false, toneMapped: false}), rainTex: rain,
    bolt: basic({map: tx(drawBolt()), transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending}),
    swirl: new THREE.MeshBasicMaterial({map: tx(drawSwirl()), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide}),
    sand: toon({map: tx(drawSand(), 12, 4)}),
    // java
    palmTrunk: toon({color: '#a8743a'}), palmLeaf: toon({color: '#2fae4e', side: THREE.DoubleSide}), coconut: toon({color: '#6a4a22'}),
    brick: toon({map: tx(drawBrick('#c8582a', '#8a3a1a'), 2, 4)}), brickTop: toon({color: '#a8442a'}), flagMj: toon({map: tx(drawSail('flag')), side: THREE.DoubleSide}),
    // china
    plaza: toon({map: tx(drawStone('#e8c8b0', '#c8a088'), 20, 12)}), court: toon({map: tx(drawStone('#3aa69a', '#26857c'), 24, 28)}), under: toon({color: '#4fae44'}), palaceWall: toon({color: '#c8202a'}), roof: toon({color: '#f2b234'}), roofEdge: toon({color: '#2f8a6a'}), gateDark: toon({color: '#3a1a12'}),
    gateLight: basic({color: '#fff1c8'}), lantern: toon({map: tx(drawLantern()), transparent: true, side: THREE.DoubleSide}), palaceSign: toon({map: tx(drawSignBoard('DADU', '#1a3f8a', '#ffd23a'))}),
    // ugra
    river: toon({map: tx(drawSea(), 2, 30)}), churchWall: toon({color: '#fbf6ea'}), dome: ['#f2c21a', '#2f8fd0', '#2fae6a'].map((c) => toon({color: c})), churchRoof: toon({color: '#2f6f4a'}),
    tree: ['#e2742a', '#f2b234', '#c8402a'].map((c) => toon({color: c})), tent: toon({color: '#f4ecd8'}),
    dark: toon({color: '#2c3040'}), white: toon({color: '#fbf6ea'}),
  };
}
export const useMongolMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number}> = ({p, r, h, m, rr, r3, seg = 16}) => (
  <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rr ?? r, r, h, seg]} /></mesh>);
const Ball: React.FC<{p: V3; r: number; m: THREE.Material; s?: V3}> = ({p, r, m, s}) => (
  <mesh position={p} scale={s} material={m} castShadow receiveShadow><sphereGeometry args={[r, 20, 14]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number}> = ({p, s, m, r, ro}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow renderOrder={ro}><planeGeometry args={s} /></mesh>);
const FLOOR: V3 = [-Math.PI / 2, 0, 0];

/** a plane whose UVs show only the sub-rectangle [u0,u1]x[v0,v1] (v measured from the TOP of the canvas) of a full-map texture */
const winCache = new Map<string, THREE.BufferGeometry>();
function windowGeo(u0: number, u1: number, v0: number, v1: number) {
  const k = [u0, u1, v0, v1].map((x) => x.toFixed(3)).join(','); const hit = winCache.get(k); if (hit) return hit;
  const g = new THREE.PlaneGeometry(1, 1); const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) { const a = uv.getX(i), b = uv.getY(i); uv.setXY(i, u0 + (u1 - u0) * a, 1 - (v1 - (v1 - v0) * b)); }
  uv.needsUpdate = true; winCache.set(k, g); return g;
}
/** a disc (radius r, in map metres) whose UVs map to the full-map texture around (cu, cv) */
const discCache = new Map<string, THREE.BufferGeometry>();
function discGeo(r: number, cu: number, cvv: number, MW: number, MH: number) {
  const k = `${r.toFixed(2)},${cu},${cvv}`; const hit = discCache.get(k); if (hit) return hit;
  const g = new THREE.CircleGeometry(Math.max(0.01, r), 72); const pos = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) { const x = pos.getX(i), y = pos.getY(i); uv.setXY(i, cu + x / MW, 1 - cvv + y / MH); }
  uv.needsUpdate = true; discCache.set(k, g); return g;
}

// ---------- places ----------
export const STEPPE_X = -30, HILL: V3 = [-30, 0, -1], HILL_R = 3.2, HILL_H = 1.0, BANNER: V3 = [-27.0, 0, -1.8];
export const GERS: V3[] = [[-40, 0, -7], [-22, 0, -9], [-46, 0, -15], [-14, 0, -15], [-7, 0, -6], [-52, 0, -4]];
export const GRAVES: V3[] = Array.from({length: 15}, (_, i) => [-37 + (i % 5) * 3.2 + ((i / 5) | 0) * 0.8, 0, 3.2 + ((i / 5) | 0) * 2.3] as V3);
export const HALL = {x0: 40, x1: 58, z0: 3, z1: 15, h: 4.2};
export const THRONE: V3 = [49, 0, 4.5], PORTRAIT: V3 = [44.4, 2.35, 3.03];
export const MAP_C: V3 = [49, 0, 10.4], MAP_W = 10, MAP_H = 6;
/** world point of a map coordinate (u, v from the top-left) */
export const mapPt = (u: number, v: number, y = 0): V3 => [MAP_C[0] + (u - 0.5) * MAP_W, y, MAP_C[2] + (v - 0.5) * MAP_H];
export const SHIP0: V3 = [104, 0, 2.5];
export const FLEET: V3[] = [[94, 0, -9], [108, 0, -13], [120, 0, -7], [126, 0, -19], [99, 0, -22], [114, 0, -28]];
export const JAPAN_BEACH = {x0: 148, x1: 186, z0: -1, z1: 16};
export const TORII: V3 = [168.5, 0, 2.6];
export const JAVA_BEACH = {x0: 222, x1: 292, z0: -1, z1: 16};
export const JAVA_SHIP: V3 = [236, 0, -5.5], CANDI: V3 = [262, 0, 1.2], MJ_FLAG: V3 = [256.5, 0, 4.2];
export const PALACE_X = 340, PALACE_Z = 0.7;
export const RIVER_X0 = 398.5, RIVER_X1 = 401.5, CHURCH: V3 = [391, 0, -12];
const SEA_Y = -0.1;

const Ger: React.FC<{m: MongolMats; p: V3; s?: number}> = ({m, p, s = 1}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.9, 0]} material={m.gerWall} castShadow receiveShadow><cylinderGeometry args={[2.2, 2.2, 1.8, 28, 1, true]} /></mesh>
    <mesh position={[0, 2.35, 0]} material={m.gerRoof} castShadow><coneGeometry args={[2.35, 1.1, 28]} /></mesh>
    <Cyl p={[0, 2.95, 0]} r={0.28} h={0.18} m={m.gerTop} />
    <Box p={[0, 0.7, 2.18]} s={[0.9, 1.4, 0.1]} m={m.door} /><Box p={[0, 1.45, 2.2]} s={[1.1, 0.12, 0.12]} m={m.doorTrim} />
  </group>);
const Mountain: React.FC<{m: MongolMats; p: V3; r: number; h: number; k: number}> = ({m, p, r, h, k}) => (
  <group position={p}><mesh position={[0, h / 2, 0]} material={m.mountain[k % 3]}><coneGeometry args={[r, h, 7]} /></mesh>
    <mesh position={[0, h * 0.83, 0]} material={m.snow}><coneGeometry args={[r * 0.36, h * 0.34, 7]} /></mesh></group>);

/** galloping horse heading +x; the rider sits on the saddle (top at y = 1.62) */
export const SADDLE_Y = 1.62;
const Horse: React.FC<{m: MongolMats; p: V3; c: number; ph: number}> = ({m, p, c, ph}) => {
  const body = m.horse[c % m.horse.length], s1 = Math.sin(ph), s2 = Math.sin(ph + 1.6), bob = 0.07 * Math.abs(Math.sin(ph));
  const leg = (x: number, z: number, a: number, k: number) => (
    <group key={k} position={[x, 1.02, z]} rotation={[0, 0, a]}><Box p={[0, -0.42, 0]} s={[0.15, 0.84, 0.15]} m={body} /><Box p={[0, -0.88, 0]} s={[0.18, 0.1, 0.18]} m={m.hoof} /></group>);
  return (
    <group position={[p[0], p[1] + bob, p[2]]}>
      {leg(0.62, 0.22, 0.6 * s1, 0)}{leg(0.62, -0.22, 0.6 * s2, 1)}{leg(-0.62, 0.22, -0.6 * s2, 2)}{leg(-0.62, -0.22, -0.6 * s1, 3)}
      <mesh position={[0, 1.22, 0]} rotation={[0, 0, Math.PI / 2 + 0.05 * s1]} material={body} castShadow><capsuleGeometry args={[0.36, 1.25, 6, 12]} /></mesh>
      <group position={[0.85, 1.45, 0]} rotation={[0, 0, -0.75 + 0.08 * s1]}>
        <Box p={[0, 0.35, 0]} s={[0.36, 0.8, 0.3]} m={body} /><Box p={[-0.17, 0.4, 0]} s={[0.1, 0.8, 0.12]} m={m.mane} />
        <group position={[0.12, 0.76, 0]} rotation={[0, 0, -0.95]}><Box p={[0.22, 0, 0]} s={[0.62, 0.3, 0.28]} m={body} /><Box p={[-0.02, 0.2, 0.08]} s={[0.08, 0.16, 0.06]} m={body} /><Box p={[-0.02, 0.2, -0.08]} s={[0.08, 0.16, 0.06]} m={body} />
          <Ball p={[0.18, 0.06, 0.15]} r={0.04} m={m.mane} /><Ball p={[0.18, 0.06, -0.15]} r={0.04} m={m.mane} /></group>
      </group>
      <group position={[-0.95, 1.35, 0]} rotation={[0, 0, 0.9 + 0.15 * s2]}><mesh position={[0, -0.38, 0]} material={m.mane}><coneGeometry args={[0.13, 0.8, 8]} /></mesh></group>
      <Box p={[0, 1.55, 0]} s={[0.66, 0.12, 0.8]} m={m.saddle} />
    </group>);
};
/** a junk (Yuan war ship) heading +x; deck top at y = DECK */
export const DECK = 1.25;
const hullGeo = (() => { const sh = new THREE.Shape(); sh.moveTo(-3.4, 1.7); sh.lineTo(-3.0, 0.2); sh.quadraticCurveTo(0, -0.5, 3.0, 0.2); sh.lineTo(3.7, 1.5); sh.lineTo(2.9, 1.2); sh.lineTo(-2.8, 1.2); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, {depth: 2.4, bevelEnabled: false}); g.translate(0, 0, -1.2); return g; })();
const Ship: React.FC<{m: MongolMats; p: V3; roll?: number; pitch?: number; sinkY?: number; s?: number}> = ({m, p, roll = 0, pitch = 0, sinkY = 0, s = 1}) => (
  <group position={[p[0], SEA_Y - 0.25 - sinkY, p[2]]} rotation={[roll, 0, pitch]} scale={s}>
    <mesh geometry={hullGeo} material={m.hull} castShadow receiveShadow />
    <Box p={[0, 1.22, 0]} s={[5.8, 0.06, 2.3]} m={m.deck} />
    <Box p={[-2.5, 1.7, 0]} s={[1.2, 0.9, 2.2]} m={m.hullDark} /><Box p={[-2.5, 2.2, 0]} s={[1.4, 0.1, 2.4]} m={m.deck} />
    <Cyl p={[0.6, 3.5, 0]} r={0.09} h={4.6} m={m.pole} />
    <mesh position={[0.6, 3.9, 0.02]} rotation={[0, 0, 0]} material={m.sail}><planeGeometry args={[2.6, 3.2]} /></mesh>
    <mesh position={[0.6, 6.0, 0]} material={m.flagMn} scale={[0.9, 0.55, 1]}><planeGeometry args={[1, 1]} /></mesh>
  </group>);
const Palm: React.FC<{m: MongolMats; p: V3; h?: number; lean?: number}> = ({m, p, h = 4.6, lean = 0.12}) => (
  <group position={p} rotation={[0, 0, lean]}>
    {Array.from({length: 7}).map((_, i) => <Cyl key={i} p={[0, i * h / 7 + h / 14, 0]} r={0.2 - i * 0.012} rr={0.18 - i * 0.012} h={h / 7 * 0.95} m={m.palmTrunk} seg={10} />)}
    {Array.from({length: 7}).map((_, i) => <group key={i} position={[0, h, 0]} rotation={[0, i * 0.9, 0]}><mesh position={[0.9, -0.25, 0]} rotation={[0, 0, -0.45]} material={m.palmLeaf} castShadow><boxGeometry args={[1.9, 0.04, 0.42]} /></mesh></group>)}
    <Ball p={[0.15, h - 0.2, 0.1]} r={0.15} m={m.coconut} /><Ball p={[-0.12, h - 0.22, 0.05]} r={0.15} m={m.coconut} />
  </group>);
const Pine: React.FC<{m: MongolMats; p: V3; s?: number}> = ({m, p, s = 1}) => (
  <group position={p} scale={s}><Cyl p={[0, 0.9, 0]} r={0.18} h={1.8} m={m.trunk} />{[0, 1, 2].map((k) => <mesh key={k} position={[0.2 * (k - 1), 1.8 + k * 0.7, 0]} material={m.pine} castShadow><cylinderGeometry args={[0.9 - k * 0.15, 0.6 - k * 0.1, 0.45, 9]} /></mesh>)}</group>);
const Tree: React.FC<{m: MongolMats; p: V3; k: number}> = ({m, p, k}) => (
  <group position={p}><Cyl p={[0, 1.0, 0]} r={0.16} h={2.0} m={m.trunk} /><Ball p={[0, 2.6, 0]} r={1.2} m={m.tree[k % 3]} /><Ball p={[0.6, 2.2, 0.3]} r={0.8} m={m.tree[(k + 1) % 3]} /></group>);

export const MongolSet: React.FC<{m: MongolMats; f: number; st: MongolState}> = ({m, f, st}) => {
  const storm = st.storm, seaMat = storm > 0.5 ? m.sea : m.sea;
  m.seaTex.offset.set((f * 0.0025) % 1, (f * 0.0012) % 1); m.seaDarkTex.offset.set((f * 0.006) % 1, (f * 0.003) % 1);
  m.rainTex.offset.set((f * 0.01) % 1, (f * 0.09) % 1); (m.rain as THREE.MeshBasicMaterial).opacity = 0.85 * storm;
  (m.bolt as THREE.MeshBasicMaterial).opacity = st.flash; (m.swirl as THREE.MeshBasicMaterial).opacity = 0.9 * st.wind; (m.mapDark as THREE.MeshBasicMaterial).opacity = 0.62 * st.mapDark;
  const MW = MAP_W, MH = MAP_H, [mcx, , mcz] = MAP_C, [cu, cvv] = MONGOLIA_UV;
  const discR = st.grow * MW * 0.95, disc = discGeo(Math.round(discR * 20) / 20, cu, cvv, MW, MH);
  const plagueU0 = 0.92 - st.plague * 0.86;
  const shipRock = (i: number) => storm * 0.22 * Math.sin(f * 0.16 + i * 1.7);
  const javaK = st.javaShip <= 1 ? st.javaShip : 2 - st.javaShip;   // in then out
  return (<>
    {/* ===== sky dome + clouds ===== */}
    <mesh material={m.sky} position={[170, -1, 10]} renderOrder={-30}><sphereGeometry args={[330, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    {[[-70, 44, -150], [-20, 58, -160], [40, 46, -150], [110, 52, -150], [170, 44, -150], [240, 54, -150], [300, 46, -150], [380, 50, -150], [430, 44, -140]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} material={m.cloud} scale={[46, 23, 1]}><planeGeometry args={[1, 1]} /></mesh>)}

    {/* ===== under-ground: no grey gaps below the horizon anywhere ===== */}
    <Plane p={[170, -0.16, 0]} s={[760, 420]} m={m.under} r={FLOOR} />

    {/* ===== STEPPE ===== */}
    <Plane p={[-40, 0, -30]} s={[140, 120]} m={m.grass} r={FLOOR} />
    {[[-110, -95, 34, 30], [-70, -100, 40, 38], [-30, -110, 46, 44], [10, -100, 38, 34], [45, -95, 30, 26], [-90, -80, 22, 18], [-10, -85, 26, 22]].map(([x, z, r, h], i) => <Mountain key={i} m={m} p={[x, 0, z]} r={r} h={h} k={i} />)}
    {GERS.map((p, i) => <Ger key={i} m={m} p={p} s={i === 5 ? 0.9 : 1} />)}
    <mesh position={[HILL[0], 0, HILL[2]]} scale={[1, HILL_H / HILL_R, 1]} material={m.hill} receiveShadow castShadow><sphereGeometry args={[HILL_R, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <group position={BANNER}><Cyl p={[0, 2.2, 0]} r={0.06} h={4.4} m={m.pole} /><mesh position={[0, 4.55, 0]} material={m.tuft}><coneGeometry args={[0.32, 0.7, 10]} /></mesh>
      <Ball p={[0, 4.95, 0]} r={0.09} m={m.gold} /><mesh position={[0.75, 3.75, 0]} material={m.flagMn} rotation={[0, 0, 0.04 * Math.sin(f * 0.2)]}><planeGeometry args={[1.4, 0.9]} /></mesh></group>
    {st.horses.map((h, i) => <Horse key={i} m={m} p={h.p} c={h.c} ph={h.ph} />)}
    {st.graves && GRAVES.map((p, i) => <group key={i} position={p} rotation={[0, (i % 3 - 1) * 0.12, (i % 2 ? 1 : -1) * 0.06]}>
      <Box p={[0, 0.42, 0]} s={[0.62, 0.84, 0.16]} m={i % 2 ? m.stone : m.stoneDark} /><Cyl p={[0, 0.84, 0]} r={0.31} h={0.16} m={i % 2 ? m.stone : m.stoneDark} r3={[Math.PI / 2, 0, 0]} /></group>)}

    {/* ===== HALL (no ceiling) ===== */}
    <group>
      <Plane p={[65, -0.02, 6]} s={[70, 80]} m={m.court} r={FLOOR} />
      <Plane p={[(HALL.x0 + HALL.x1) / 2, 0.004, (HALL.z0 + HALL.z1) / 2 + 2]} s={[HALL.x1 - HALL.x0, HALL.z1 - HALL.z0 + 4]} m={m.floorHall} r={FLOOR} />
      <Plane p={[(HALL.x0 + HALL.x1) / 2, HALL.h / 2, HALL.z0]} s={[HALL.x1 - HALL.x0, HALL.h]} m={m.wallHall} />
      <Plane p={[HALL.x0, HALL.h / 2, (HALL.z0 + HALL.z1) / 2]} s={[HALL.z1 - HALL.z0, HALL.h]} m={m.wallHall} r={[0, Math.PI / 2, 0]} />
      <Plane p={[HALL.x1, HALL.h / 2, (HALL.z0 + HALL.z1) / 2]} s={[HALL.z1 - HALL.z0, HALL.h]} m={m.wallHall} r={[0, -Math.PI / 2, 0]} />
      <Box p={[(HALL.x0 + HALL.x1) / 2, HALL.h + 0.15, HALL.z0 + 0.1]} s={[HALL.x1 - HALL.x0 + 0.4, 0.3, 0.4]} m={m.gold} />
      {[42.2, 55.8].map((x) => <group key={x}><Cyl p={[x, HALL.h / 2, 3.6]} r={0.32} h={HALL.h} m={m.pillar} />{[0.4, 2.1, 3.8].map((y) => <Cyl key={y} p={[x, y, 3.6]} r={0.36} h={0.14} m={m.gold} />)}</group>)}
      {[51.6, 53.6].map((x, i) => <group key={x}><mesh position={[x, 2.6, HALL.z0 + 0.06]} material={m.bannerCloth[i]}><planeGeometry args={[0.9, 2.4]} /></mesh><mesh position={[x, 2.9, HALL.z0 + 0.08]} material={m.banner} scale={[0.7, 0.45, 1]}><planeGeometry args={[1, 1]} /></mesh></group>)}
      <mesh position={PORTRAIT} material={m.portrait[st.mourn ? 1 : 0]}><planeGeometry args={[1.3, 1.62]} /></mesh>
      {/* throne on a dais */}
      <group position={THRONE}>
        <Box p={[0, 0.15, 0.2]} s={[4.0, 0.3, 2.2]} m={m.red} /><Box p={[0, 0.38, 0.0]} s={[3.0, 0.16, 1.6]} m={m.gold} />
        <Box p={[0, 0.75, 0]} s={[1.4, 0.6, 0.9]} m={m.gold} /><Box p={[0, 1.08, 0.05]} s={[1.2, 0.1, 0.8]} m={m.cushion} />
        {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.34, 0.9, -0.38]} rotation={[0, 0, -sd * 0.22 * st.throneCrack]}>
          <Box p={[0, 0.85, 0]} s={[0.68, 1.7, 0.16]} m={m.gold} /><Box p={[0, 0.85, 0.09]} s={[0.5, 1.4, 0.04]} m={m.red} /><Ball p={[sd * 0.2, 1.75, 0]} r={0.12} m={m.gold} /></group>)}
        {[-1, 1].map((sd) => <Box key={sd} p={[sd * 0.66, 1.2, 0.05]} s={[0.14, 0.24, 0.8]} m={m.gold} />)}
        {st.throneCrack > 0.05 && <mesh position={[0, 1.15, 0.06]} material={m.crack} scale={[0.8, 1.3 * st.throneCrack, 1]}><planeGeometry args={[1, 1]} /></mesh>}
      </group>
      {/* braziers */}
      {[[42.6, 7.2], [55.4, 7.2]].map(([x, z], i) => { const fl = 1 + 0.12 * Math.sin(f * 0.5 + i * 2); return <group key={i} position={[x, 0, z]}>
        <Cyl p={[0, 0.45, 0]} r={0.08} h={0.9} m={m.bowl} /><Cyl p={[0, 0.98, 0]} r={0.42} rr={0.22} h={0.3} m={m.bowl} />
        <mesh position={[0, 1.35, 0]} scale={[1, fl, 1]} material={m.fire}><coneGeometry args={[0.32, 0.75, 10]} /></mesh><mesh position={[0, 1.3, 0.08]} scale={[1, fl * 0.8, 1]} material={m.fire2}><coneGeometry args={[0.2, 0.5, 8]} /></mesh></group>; })}
      {/* the floor map */}
      <Box p={[mcx, 0.02, mcz]} s={[MW + 0.5, 0.04, MH + 0.5]} m={m.pole} cast={false} />
      <Plane p={[mcx, 0.045, mcz]} s={[MW, MH]} m={m.mapBase} r={FLOOR} />
      {st.split < 0.5 && st.grow > 0.005 && <mesh geometry={disc} material={m.empire} position={mapPt(cu, cvv, 0.05)} rotation={FLOOR} renderOrder={2} />}
      {st.split >= 0.5 && <Plane p={[mcx, 0.05, mcz]} s={[MW, MH]} m={m.empire4} r={FLOOR} ro={2} />}
      {st.crack > 0.02 && <Plane p={[mcx, 0.055, mcz]} s={[MW, MH]} m={m.mapCrack} r={FLOOR} ro={3} />}
      {st.plague > 0.01 && <mesh geometry={windowGeo(plagueU0, 0.92, 0, 1)} material={m.plague} position={[mcx + ((plagueU0 + 0.92) / 2 - 0.5) * MW, 0.058, mcz]} rotation={FLOOR} scale={[(0.92 - plagueU0) * MW, MH, 1]} renderOrder={4} />}
      {st.mapDark > 0.01 && <Plane p={[mcx, 0.062, mcz]} s={[MW, MH]} m={m.mapDark} r={FLOOR} ro={5} />}
      {/* tug-of-war banner */}
      {st.tug.on && (() => { const [ax, ay, az] = st.tug.a, [bx, by, bz] = st.tug.b, mx = (ax + bx) / 2, my = (ay + by) / 2, mz = (az + bz) / 2, len = Math.hypot(bx - ax, by - ay), half = len / 2, k = st.tug.snap;
        return <group position={[mx, my, mz]}>
          {[-1, 1].map((sd) => <group key={sd} position={[sd * half * 0.5 + sd * k * 0.25, -k * 0.25, 0]} rotation={[0, 0, sd * 0.6 * k]}><Cyl p={[0, 0, 0]} r={0.045} h={half} m={m.pole} r3={[0, 0, Math.PI / 2]} /></group>)}
          {k < 0.5 && <mesh position={[0, -0.42, 0.02]} material={m.banner} scale={[0.9, 0.62, 1]} rotation={[0, 0, 0.05 * Math.sin(f * 0.6)]}><planeGeometry args={[1, 1]} /></mesh>}
          {k >= 0.5 && <mesh position={[0.2, -0.9 * k, 0.15]} rotation={[-1.2, 0, 0.3]} material={m.banner} scale={[0.9, 0.62, 1]}><planeGeometry args={[1, 1]} /></mesh>}
        </group>; })()}
    </group>

    {/* ===== OCEAN (sea scenes, Japan, Java) ===== */}
    <Plane p={[200, SEA_Y, -60]} s={[280, 220]} m={storm > 0.4 ? m.seaDark : seaMat} r={FLOOR} />
    {/* fleet + flagship */}
    {FLEET.map((p, i) => { const sk = cl(st.sink * 1.6 - (i % 3) * 0.25); return <Ship key={i} m={m} p={[p[0] + st.fleetX, 0, p[2]]} roll={shipRock(i) + sk * 0.5} pitch={0.05 * Math.sin(f * 0.07 + i) * (1 + storm * 2) + sk * 0.35} sinkY={sk * 3.2} />; })}
    <Ship m={m} p={SHIP0} roll={shipRock(9) * 0.6} pitch={0.03 * Math.sin(f * 0.06)} />
    {/* Japan island far away */}
    <group position={[190, SEA_Y, -75]}><mesh scale={[1, 0.35, 0.6]} material={m.island}><sphereGeometry args={[24, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh position={[6, 4, -4]} material={m.fuji}><coneGeometry args={[11, 14, 10]} /></mesh><mesh position={[6, 9.2, -4]} material={m.snow}><coneGeometry args={[4.2, 3.8, 10]} /></mesh></group>
    {/* storm: rain sheets + lightning */}
    {storm > 0.02 && [[100, -2], [112, -10], [96, -16], [124, -4], [165, -3], [158, 9]].map(([x, z], i) => <mesh key={i} position={[x + (i < 4 ? st.fleetX : 0), 6, z]} material={m.rain} rotation={[0, (i % 2 ? 0.4 : -0.3), 0]}><planeGeometry args={[18, 14]} /></mesh>)}
    {st.flash > 0.02 && <><mesh position={[118 + st.fleetX, 14, -30]} material={m.bolt}><planeGeometry args={[6, 24]} /></mesh><mesh position={[96 + st.fleetX, 13, -40]} material={m.bolt} scale={[-0.8, 0.9, 1]}><planeGeometry args={[6, 24]} /></mesh></>}

    {/* ===== JAPAN BEACH ===== */}
    <Box p={[(JAPAN_BEACH.x0 + JAPAN_BEACH.x1) / 2, -0.3, (JAPAN_BEACH.z0 + JAPAN_BEACH.z1) / 2 + 8]} s={[JAPAN_BEACH.x1 - JAPAN_BEACH.x0, 0.6, JAPAN_BEACH.z1 - JAPAN_BEACH.z0 + 16]} m={m.sand} cast={false} />
    <group position={TORII}>{[-1.3, 1.3].map((x) => <Cyl key={x} p={[x, 1.6, 0]} r={0.16} h={3.2} m={m.torii} />)}
      <Box p={[0, 3.35, 0]} s={[3.9, 0.26, 0.36]} m={m.toriiDark} /><Box p={[0, 3.12, 0]} s={[3.3, 0.18, 0.3]} m={m.torii} /><Box p={[0, 2.6, 0]} s={[3.0, 0.16, 0.22]} m={m.torii} /></group>
    {[[156, 1.5, 1.1], [176, 2.5, 1.3], [182, 7, 1.0], [151, 9, 0.9]].map(([x, z, s], i) => <Pine key={i} m={m} p={[x, 0, z]} s={s} />)}
    {[[159, 1.6, 4.2], [167, 1.2, 8.5], [172, 2.2, 5.2], [162, 2.8, 10.5]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} material={m.swirl} rotation={[0, 0, f * 0.12 * (i % 2 ? 1 : -1) + i]} scale={1.6 + 0.4 * i % 2}><planeGeometry args={[2.2, 2.2]} /></mesh>)}
    {[[160, -9, 0], [172, -15, 1]].map(([x, z, k], i) => <Ship key={i} m={m} p={[x, 0, z]} roll={0.5 + k * 0.2} pitch={-0.4 - k * 0.2} sinkY={1.6 + k * 0.4} s={0.9} />)}

    {/* ===== JAVA BEACH ===== */}
    <Box p={[(JAVA_BEACH.x0 + JAVA_BEACH.x1) / 2, -0.3, (JAVA_BEACH.z0 + JAVA_BEACH.z1) / 2 + 8]} s={[JAVA_BEACH.x1 - JAVA_BEACH.x0, 0.6, JAVA_BEACH.z1 - JAVA_BEACH.z0 + 16]} m={m.sand} cast={false} />
    {[[244, 1.5, 4.8, 0.14], [271, 3.5, 5.2, -0.16], [283, 1.0, 4.4, 0.1], [228, 8, 4.6, -0.12], [251, 0.2, 5.4, -0.08], [276, 10, 4.8, 0.18]].map(([x, z, h, l], i) => <Palm key={i} m={m} p={[x, 0, z]} h={h} lean={l} />)}
    <Ship m={m} p={[JAVA_SHIP[0] - 22 * (1 - javaK), 0, JAVA_SHIP[2] - (st.javaShip > 1 ? 4 * (st.javaShip - 1) : 0)]} pitch={0.03 * Math.sin(f * 0.06)} />
    <group position={CANDI}>{[-1, 1].map((sd) => <group key={sd} position={[sd * 1.25, 0, 0]}>
      <Box p={[0, 1.4, 0]} s={[1.6, 2.8, 1.6]} m={m.brick} /><Box p={[0, 3.0, 0]} s={[1.3, 0.5, 1.3]} m={m.brickTop} /><Box p={[0, 3.55, 0]} s={[1.0, 0.6, 1.0]} m={m.brick} />
      <Box p={[0, 4.05, 0]} s={[0.65, 0.4, 0.65]} m={m.brickTop} /><mesh position={[0, 4.45, 0]} material={m.brick}><coneGeometry args={[0.3, 0.5, 4]} /></mesh></group>)}</group>
    <group position={MJ_FLAG}><Cyl p={[0, 2.0, 0]} r={0.05} h={4.0} m={m.pole} /><Ball p={[0, 4.05, 0]} r={0.08} m={m.gold} />
      <mesh position={[0.55, 1.0 + 2.6 * st.flag, 0]} material={m.flagMj} rotation={[0, 0, 0.03 * Math.sin(f * 0.3)]} scale={[1.05, 0.7, 1]}><planeGeometry args={[1, 1]} /></mesh></group>

    {/* ===== CHINA: palace gate ===== */}
    <Plane p={[PALACE_X, 0.003, 10]} s={[70, 70]} m={m.plaza} r={FLOOR} />
    <group position={[PALACE_X, 0, PALACE_Z]}>
      {[-1, 1].map((sd) => <group key={sd}><Box p={[sd * 9, 2.0, 0]} s={[12, 4.0, 1.4]} m={m.palaceWall} /><Box p={[sd * 9, 4.15, 0]} s={[12.6, 0.3, 2.0]} m={m.roof} /></group>)}
      <Box p={[0, 3.0, 0]} s={[6, 6.0, 2.0]} m={m.palaceWall} />
      <Box p={[0, 1.3, 1.01]} s={[2.0, 2.6, 0.04]} m={st.gateOpen > 0.5 ? m.gateLight : m.gateDark} cast={false} />
      {[-1, 1].map((sd) => <group key={sd} position={[sd * 1.0, 0, 1.06]} rotation={[0, sd * 1.4 * st.gateOpen, 0]}><Box p={[-sd * 0.5, 1.3, 0]} s={[1.0, 2.6, 0.08]} m={m.gateDark} /></group>)}
      <mesh position={[0, 6.6, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.6, 1, 0.8]} material={m.roof}><coneGeometry args={[4.6, 1.4, 4]} /></mesh>
      <Box p={[0, 6.05, 0]} s={[7.0, 0.25, 2.8]} m={m.roofEdge} /><Box p={[0, 7.0, 0]} s={[4.8, 1.0, 1.6]} m={m.palaceWall} />
      <mesh position={[0, 7.9, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.2, 1, 0.7]} material={m.roof}><coneGeometry args={[3.6, 1.2, 4]} /></mesh>
      <mesh position={[0, 3.6, 1.03]} material={m.palaceSign}><planeGeometry args={[2.2, 0.7]} /></mesh>
      {[-2.4, 2.4, -6, 6].map((x, i) => <mesh key={i} position={[x, 3.0, 1.1]} material={m.lantern} rotation={[0, 0, 0.05 * Math.sin(f * 0.1 + i)]}><planeGeometry args={[0.6, 0.75]} /></mesh>)}
    </group>

    {/* ===== UGRA river ===== */}
    <Plane p={[405, 0.003, -15]} s={[70, 130]} m={m.grassAut} r={FLOOR} />
    <Plane p={[(RIVER_X0 + RIVER_X1) / 2, 0.012, -15]} s={[RIVER_X1 - RIVER_X0, 130]} m={m.river} r={FLOOR} />
    <group position={CHURCH}>
      <Box p={[0, 2.0, 0]} s={[5, 4, 4]} m={m.churchWall} /><Box p={[0, 4.2, 0]} s={[5.4, 0.4, 4.4]} m={m.churchRoof} />
      <Cyl p={[0, 5.4, 0]} r={1.0} h={2.2} m={m.churchWall} /><mesh position={[0, 7.1, 0]} scale={[1, 1.3, 1]} material={m.dome[0]}><sphereGeometry args={[1.15, 20, 14]} /></mesh><mesh position={[0, 8.9, 0]} material={m.dome[0]}><coneGeometry args={[0.35, 1.2, 12]} /></mesh>
      {[-1.8, 1.8].map((x, i) => <group key={x}><Cyl p={[x, 4.9, 1.2]} r={0.55} h={1.4} m={m.churchWall} /><mesh position={[x, 6.0, 1.2]} scale={[1, 1.3, 1]} material={m.dome[1 + i]}><sphereGeometry args={[0.65, 16, 12]} /></mesh><mesh position={[x, 7.0, 1.2]} material={m.dome[1 + i]}><coneGeometry args={[0.2, 0.7, 10]} /></mesh></group>)}
      <Box p={[0, 1.0, 2.02]} s={[1.2, 2.0, 0.06]} m={m.pole} />
    </group>
    {[[380, -4, 0], [377, -20, 1], [391, -26, 2], [376, 6, 1]].map(([x, z, k], i) => <Tree key={i} m={m} p={[x, 0, z]} k={k} />)}
    {[[411, -9], [419, -16], [425, -6]].map(([x, z], i) => <Ger key={i} m={m} p={[x, 0, z]} s={0.85} />)}
    <group position={[409, 0, -2.5]}><Cyl p={[0, 2.0, 0]} r={0.06} h={4.0} m={m.pole} /><mesh position={[0.7, 3.4, 0]} material={m.flagMn} rotation={[0, 0, 0.05 * Math.sin(f * 0.2)]}><planeGeometry args={[1.3, 0.85]} /></mesh></group>
  </>);
};

/** solids x0 x1 y0 y1 z0 z1 name */
type B = [number, number, number, number, number, number, string];
export function mongolSolids(): B[] {
  return [
    ...GERS.map((p, i): B => [p[0] - 2.2, p[0] + 2.2, 0, 3.0, p[2] - 2.2, p[2] + 2.2, `ger ${i}`]),
    [HALL.x0 - 0.2, HALL.x1 + 0.2, -0.2, HALL.h, HALL.z0 - 0.2, HALL.z0 + 0.02, 'hall wall back'],
    [HALL.x0 - 0.2, HALL.x0 + 0.02, -0.2, HALL.h, HALL.z0, HALL.z1, 'hall wall left'], [HALL.x1 - 0.02, HALL.x1 + 0.2, -0.2, HALL.h, HALL.z0, HALL.z1, 'hall wall right'],
    [THRONE[0] - 0.75, THRONE[0] + 0.75, 0, 2.7, THRONE[2] - 0.5, THRONE[2] + 0.5, 'throne'],
    [PALACE_X - 15, PALACE_X + 15, 0, 4.2, PALACE_Z - 0.7, PALACE_Z + 0.7, 'palace wall'],
    [CANDI[0] - 2.05, CANDI[0] + 2.05, 0, 4.4, CANDI[2] - 0.8, CANDI[2] + 0.8, 'candi gate'],
    [CHURCH[0] - 2.5, CHURCH[0] + 2.5, 0, 9, CHURCH[2] - 2, CHURCH[2] + 2, 'church'],
  ];
}
/** logic solids also hold PLATFORMS people stand on (engine v1.2): the hill top and the flagship deck */
export const DECK_Y = DECK - 0.35 + 0.03;
export const mongolLogicSolids = (): B[] => [...mongolSolids(),
  [HILL[0] - 1.0, HILL[0] + 1.0, 0, HILL_H - 0.02, HILL[2] - 1.0, HILL[2] + 1.0, 'platform hill top'],
  [SHIP0[0] - 2.8, SHIP0[0] + 2.8, 0, DECK_Y, SHIP0[2] - 1.1, SHIP0[2] + 1.1, 'platform ship deck']];
