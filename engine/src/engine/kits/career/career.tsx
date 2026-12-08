// ENGINE kit "career": a rags-to-riches city story world in six places (made for the Chairil reel, 2026-12-03). Indoor places open toward +z.
//   STREET    city crossing with a traffic light, stopped cars, a TALL TOWER with a big sign on top     x -80..-20 (outdoor)
//   SHOP      small grocery interior where the hero works (mustard walls, shelves, counter)          x -16..-4,  back wall z = 3
//   ROW       a long row of the hero's own shops along x (signs light up one by one)               x 4..100 (outdoor), shop fronts at z = 3
//   HOME      rich family living room (emerald walls, gold trim, red sofa, portrait, back door)      x 120..134, back wall z = 3
//   STUDIO    radio / podcast studio (purple foam walls, ON AIR lamp, mics, calendar, poster)        x 150..162, back wall z = 3
//   BOARD     boardroom (navy walls, long table, sales screen, candidate board, back door)           x 180..194, back wall z = 3
// Floors y = 0. All story state comes in CareerState (a pure function of the frame, set in the story's stage.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';

export type CareerState = {
  light: 'red' | 'green';   // street traffic light
  shopOpen: boolean;        // the first own shop: shutter up + sign lit
  shopsLit: number;         // how many shops in the row have their sign lit (0..ROW_N)
  portrait: 0 | 1 | 2;      // home portrait: 0 landscape, 1 couple, 2 family
  heart: number;            // 0..1 heart pop over the couple (home)
  doorHome: number;         // 0..1 home back door open
  tears: number;            // 0..1 tear drops on the daughter (drawn by the kit at TEAR_AT)
  tearAt: V3;
  forSale: boolean;         // DIJUAL sign on the parked car
  books: boolean;           // open books on the studio desk
  onAir: boolean;           // ON AIR lamp lit
  podcast: boolean;         // PODCAST neon lit
  cal: 0 | 1 | 2 | 3;       // studio calendar: blank / 1 / 5 / 10 TAHUN
  poster: number;           // 0..1 size of the BEDUL poster
  chart: number;            // 0 flat .. 1 sales chart crashed
  pick: number;             // -1 none, else highlighted candidate (0..2)
  meeting: number;          // 0..1 MEETING note popping on the board wall
  doorBoard: number;        // 0..1 boardroom door open
};
export const CAREER0: CareerState = {light: 'red', shopOpen: false, shopsLit: 0, portrait: 0, heart: 0, doorHome: 0, tears: 0, tearAt: [0, 0, 0], forSale: true, books: false, onAir: false, podcast: false, cal: 0, poster: 0, chart: 0, pick: -1, meeting: 0, doorBoard: 0};

// ---------- canvas helpers ----------
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const backOut = (t: number) => { t = Math.min(1, Math.max(0, t)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

function drawSign(text: string, bg: string, fg: string, w = 512, h = 128, fs = 70, border = INK) { const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 10; g.strokeStyle = border; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = fg; g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = text.split('\n'); lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + 4 + (i - (lines.length - 1) / 2) * fs * 1.05)); return c; }
function drawAsphalt() { const [c, g] = cv(256, 256); g.fillStyle = '#4a4f63'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); } return c; }
function drawPave(a: string, b: string) { const [c, g] = cv(256, 256); g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.strokeStyle = b; g.lineWidth = 4; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } return c; }
function drawWood(base: string, line: string) { const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = line;
  for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 3); for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(rnd() * 256, rnd() * 256, 18, 2); } return c; }
function drawWall(base: string, line: string, trim = 196) { const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.fillStyle = line; g.fillRect(0, trim, 256, 6); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, trim + 6, 256, 256 - trim - 6); return c; }
function drawDamask(base: string, gold: string) { const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = gold; g.globalAlpha = 0.35;
  for (let y = 32; y < 256; y += 64) for (let x = (y / 64) % 2 ? 0 : 32; x < 288; x += 64) { g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 9, y); g.lineTo(x, y + 14); g.lineTo(x - 9, y); g.fill(); }
  g.globalAlpha = 1; g.fillStyle = gold; g.fillRect(0, 200, 256, 8); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 208, 256, 48); return c; }
function drawFoam() { const [c, g] = cv(256, 256); g.fillStyle = '#5a2fb0'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64, y = j * 64; g.fillStyle = (i + j) % 2 ? '#7a45e0' : '#6a3bd0'; g.fillRect(x + 4, y + 4, 56, 56);
    g.strokeStyle = 'rgba(30,10,60,.35)'; g.lineWidth = 3; for (let k = 1; k < 4; k++) { g.beginPath(); if ((i + j) % 2) { g.moveTo(x + 4 + k * 14, y + 4); g.lineTo(x + 4 + k * 14, y + 60); } else { g.moveTo(x + 4, y + 4 + k * 14); g.lineTo(x + 60, y + 4 + k * 14); } g.stroke(); } }
  return c; }
function drawTiles(a: string, b: string) { const [c, g] = cv(256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 64, j * 64, 64, 64); } return c; }
function drawSky() { const [c, g] = cv(8, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#2f9be6'); v.addColorStop(0.3, '#74c6f2'); v.addColorStop(0.5, '#d6f1fb'); v.addColorStop(1, '#d6f1fb'); g.fillStyle = v; g.fillRect(0, 0, 8, 256); return c; }
function drawCloud() { const [c, g] = cv(128, 64); g.fillStyle = '#fff'; for (const [x, y, r] of [[30, 38, 20], [56, 28, 24], [86, 36, 20], [64, 44, 22]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return c; }
function drawWindows(base: string, win: string, cols = 4, rows = 8) { const [c, g] = cv(128, 256); g.fillStyle = base; g.fillRect(0, 0, 128, 256);
  const w = 128 / cols, h = 256 / rows; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { g.fillStyle = rnd() > 0.8 ? '#fff4b0' : win; g.fillRect(i * w + w * 0.2, j * h + h * 0.22, w * 0.6, h * 0.56); } return c; }
function drawShade() { const [c, g] = cv(64, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(20,14,40,0.95)'); v.addColorStop(1, 'rgba(20,14,40,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 256); return c; }
function drawGlowPatch(col: string) { const [c, g] = cv(256, 256), r = g.createLinearGradient(0, 0, 256, 0); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(0.18, col); r.addColorStop(0.82, col); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.15, 'rgba(0,0,0,1)'); v.addColorStop(0.85, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = v; g.fillRect(0, 0, 256, 256); return c; }
function drawWindowView(night = false) { const [c, g] = cv(256, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, night ? '#2a2f6a' : '#48b4ee'); v.addColorStop(1, night ? '#6a5aa0' : '#cdeefa'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9; i++) { const x = i * 30 - 8, h = 60 + ((i * 53) % 90); g.fillStyle = ['#3f6aa0', '#5a7fc0', '#2f5a8a'][i % 3]; g.fillRect(x, 256 - h, 26, h); g.fillStyle = '#fff4b0'; for (let k = 0; k < h / 18 - 1; k++) g.fillRect(x + 6, 256 - h + 8 + k * 18, 5, 7); }
  g.strokeStyle = '#2a1a10'; g.lineWidth = 12; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke(); return c; }
function drawGarden() { const [c, g] = cv(256, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#48b4ee'); v.addColorStop(1, '#cdeefa'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#3fae4e'; g.fillRect(0, 170, 256, 86); g.fillStyle = '#2f8a3e'; for (const [x, r] of [[40, 40], [120, 52], [210, 44]]) { g.beginPath(); g.arc(x, 170, r, Math.PI, 0); g.fill(); }
  g.strokeStyle = '#d8b040'; g.lineWidth = 14; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); return c; }
/** a tiny painted ball-head figure for portraits / logos */
function fig(g: CanvasRenderingContext2D, x: number, y: number, s: number, body: string, hair: string, kind: 'man' | 'woman' | 'kid') {
  g.lineWidth = 4 * s; g.strokeStyle = INK;
  g.fillStyle = body; g.beginPath(); g.ellipse(x, y + 52 * s, 24 * s, 34 * s, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fdf9f6'; g.beginPath(); g.arc(x, y, 22 * s, 0, 7); g.fill(); g.stroke();
  g.fillStyle = hair; g.beginPath(); g.arc(x, y - 4 * s, 22 * s, Math.PI * 1.05, Math.PI * 1.95); if (kind === 'woman') { g.lineTo(x + 24 * s, y + 18 * s); g.lineTo(x + 14 * s, y + 6 * s); g.lineTo(x - 14 * s, y + 6 * s); g.lineTo(x - 24 * s, y + 18 * s); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(x - 7 * s, y + 2 * s, 2.6 * s, 0, 7); g.arc(x + 7 * s, y + 2 * s, 2.6 * s, 0, 7); g.fill();
  g.beginPath(); g.arc(x, y + 8 * s, 7 * s, 0.2, Math.PI - 0.2); g.lineWidth = 3 * s; g.stroke();
}
function drawPortrait(kind: 0 | 1 | 2) { const [c, g] = cv(256, 320); const v = g.createLinearGradient(0, 0, 0, 320); v.addColorStop(0, '#f6d27a'); v.addColorStop(1, '#e8a040'); g.fillStyle = v; g.fillRect(0, 0, 256, 320);
  if (kind === 0) { g.fillStyle = '#8fd0f0'; g.fillRect(0, 0, 256, 200); g.fillStyle = '#3fae4e'; g.beginPath(); g.moveTo(0, 220); g.quadraticCurveTo(90, 120, 180, 190); g.lineTo(256, 160); g.lineTo(256, 320); g.lineTo(0, 320); g.fill(); g.fillStyle = '#fff4b0'; g.beginPath(); g.arc(190, 70, 30, 0, 7); g.fill(); }
  else { if (kind === 1) { fig(g, 90, 120, 1.25, '#1f4f8f', '#2a1f1a', 'man'); fig(g, 168, 126, 1.15, '#2fae7a', '#2a1a14', 'woman'); }
    else { fig(g, 70, 120, 1.15, '#1f4f8f', '#2a1f1a', 'man'); fig(g, 186, 126, 1.05, '#2fae7a', '#2a1a14', 'woman'); fig(g, 128, 190, 0.8, '#ff8a3d', '#2a1a14', 'kid'); } }
  g.lineWidth = 18; g.strokeStyle = '#c8901a'; g.strokeRect(9, 9, 238, 302); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(2, 2, 252, 316); return c; }
function drawBedulPoster() { const [c, g] = cv(256, 340); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#ff2f6f'; g.fillRect(0, 250, 256, 90);
  fig(g, 128, 120, 1.7, '#26232e', '#ff2f6f', 'man');
  g.fillStyle = '#ff2f6f'; g.beginPath(); g.moveTo(108, 70); g.lineTo(118, 18); g.lineTo(128, 64); g.lineTo(138, 12); g.lineTo(148, 70); g.closePath(); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#fff'; g.font = `54px ${FONT}`; g.textAlign = 'center'; g.fillText('BEDUL', 128, 312); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, 248, 332); return c; }
function drawCalendar(n: number) { const [c, g] = cv(256, 256); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e2312b'; g.fillRect(0, 0, 256, 70);
  g.fillStyle = INK; for (const x of [60, 196]) { g.beginPath(); g.arc(x, 18, 10, 0, 7); g.fill(); }
  if (n > 0) { const t = ['', '1', '5', '10'][n]; g.fillStyle = INK; g.font = `120px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 128, 150); g.font = `36px ${FONT}`; g.fillText('TAHUN', 128, 226); }
  else { g.strokeStyle = 'rgba(36,23,38,.3)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) g.strokeRect(20 + i * 44, 90 + j * 40, 40, 36); }
  g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, 248, 248); return c; }
function drawChart(crash: boolean) { const [c, g] = cv(512, 320); g.fillStyle = '#16203a'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#fff'; g.font = `34px ${FONT}`; g.textAlign = 'left'; g.fillText('PENJUALAN', 26, 50);
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; for (let y = 90; y < 300; y += 50) { g.beginPath(); g.moveTo(26, y); g.lineTo(490, y); g.stroke(); }
  const pts: [number, number][] = crash ? [[30, 120], [110, 110], [190, 130], [270, 170], [350, 220], [440, 280]] : [[30, 200], [110, 170], [190, 150], [270, 130], [350, 110], [440, 95]];
  pts.forEach(([x, y], i) => { g.fillStyle = crash ? '#ff5a4a' : '#3fd07a'; g.fillRect(x, y, 50, 300 - y); g.lineWidth = 3; g.strokeStyle = INK; g.strokeRect(x, y, 50, 300 - y); void i; });
  if (crash) { g.strokeStyle = '#ff2f2f'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(50, 90); g.lineTo(250, 150); g.lineTo(300, 120); g.lineTo(450, 250); g.stroke();
    g.fillStyle = '#ff2f2f'; g.beginPath(); g.moveTo(480, 270); g.lineTo(420, 270); g.lineTo(470, 215); g.closePath(); g.fill(); }
  g.lineWidth = 12; g.strokeStyle = '#2a2f3a'; g.strokeRect(0, 0, 512, 320); return c; }
function drawCandidate(i: number) { const [c, g] = cv(256, 300); const bg = ['#5b7fb5', '#ff8a3d', '#2fae7a'][i]; g.fillStyle = bg; g.fillRect(0, 0, 256, 300);
  g.fillStyle = '#fff'; g.textAlign = 'center';
  if (i === 0) { g.font = `58px ${FONT}`; g.fillText('RADIO', 128, 120); g.font = `90px ${FONT}`; g.fillText('99', 128, 210); }
  if (i === 1) { // microphone logo
    g.fillStyle = '#26232e'; g.beginPath(); g.roundRect(98, 50, 60, 110, 30); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(128, 120, 50, 0, Math.PI); g.stroke(); g.beginPath(); g.moveTo(128, 170); g.lineTo(128, 200); g.stroke();
    g.fillStyle = '#fff'; g.font = `40px ${FONT}`; g.fillText('PODCAST', 128, 245); g.font = `34px ${FONT}`; g.fillText('NO.1', 128, 285); }
  if (i === 2) { g.font = `46px ${FONT}`; g.fillText('BINTANG', 128, 130); g.fillText('IKLAN', 128, 190); g.fillStyle = '#ffd23a'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 14 : 32; g.lineTo(128 + Math.cos(a) * r, 245 + Math.sin(a) * r); } g.fill(); }
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, 246, 290); return c; }
function drawRing() { const [c, g] = cv(256, 256); g.strokeStyle = '#ff2f2f'; g.lineWidth = 16; g.beginPath(); g.ellipse(128, 128, 112, 116, -0.1, 0.2, Math.PI * 2.05); g.stroke(); return c; }
function drawKey() { const [c, g] = cv(128, 64); g.fillStyle = '#f0c040'; g.beginPath(); g.arc(28, 32, 20, 0, 7); g.fill(); g.fillRect(40, 26, 70, 12); g.fillRect(90, 38, 8, 12); g.fillRect(102, 38, 8, 10); g.fillStyle = '#fff'; g.beginPath(); g.arc(28, 32, 8, 0, 7); g.fill(); return c; }

// ---------- materials ----------
export type CareerMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const sign = (t: string, bg: string, fg: string, w?: number, h?: number, fs?: number) => toon({map: tx(drawSign(t, bg, fg, w, h, fs))});
  const glowSign = (t: string, bg: string, fg: string, w?: number, h?: number, fs?: number) => basic({map: tx(drawSign(t, bg, fg, w, h, fs))});
  const bldg = ['#ff7a3d', '#1fa5a0', '#f6c22a', '#e2543a', '#5b7fb5', '#8f6aa8', '#2fae7a'].map((b, i) => toon({map: tx(drawWindows(b, ['#2b3a78', '#16465a', '#7a3b22', '#2b3a78', '#1a2f55', '#3a2466', '#16465a'][i]), 1, 1)}));
  return {
    sky: basic({map: tx(drawSky()), side: THREE.BackSide, depthWrite: false}), cloud: basic({map: tx(drawCloud()), transparent: true, depthWrite: false, opacity: 0.95}),
    asphalt: toon({map: tx(drawAsphalt(), 30, 4)}), walk: toon({map: tx(drawPave('#e8d8b0', '#c8b088'), 30, 22)}), plaza: toon({map: tx(drawPave('#f2c68a', '#d89a5a'), 60, 20)}),
    white: toon({color: '#fbf6ea'}), yellowLine: toon({color: '#ffd23a'}), curb: toon({color: '#c9c2b4'}),
    bldg, tower: toon({map: tx(drawWindows('#2f6fd0', '#bfe8ff', 6, 24), 2, 2)}), towerTop: toon({color: '#1a3f8a'}),
    towerSign: glowSign('CHAIRIL GROUP', '#ffd23a', '#c8102e', 1024, 200, 96),
    pole: toon({color: '#2c3040'}), lightBox: toon({color: '#1e2230'}), red: basic({color: '#ff2f2f'}), redOff: toon({color: '#5a1a1a'}), green: basic({color: '#3fe07a'}), greenOff: toon({color: '#1a4a2a'}), amberOff: toon({color: '#5a4a1a'}),
    carCols: ['#e2312b', '#2f8fbf', '#f6c22a', '#2fae7a', '#ff7a3d', '#8f6aa8'].map((c) => toon({color: c})), glass: toon({color: '#9fd8f0'}), tyre: toon({color: '#1e1e26'}), hub: toon({color: '#d8dde6'}),
    paper: toon({map: tx(drawSign('KORAN', '#fffaf0', '#241726', 256, 160, 54))}),
    forSale: glowSign('DIJUAL', '#ffd23a', '#c8102e', 384, 160, 96), key: basic({map: tx(drawKey()), transparent: true}),
    // shop interior
    wallShop: toon({map: tx(drawWall('#f2b234', '#b5651d'), 6, 1)}), floorShop: toon({map: tx(drawTiles('#fbf3e0', '#1fa5a0'), 8, 5)}),
    shelf: toon({color: '#c85a2a'}), counter: toon({color: '#1fa5a0'}), counterTop: toon({color: '#fbf3e0'}), register: toon({color: '#2c3040'}),
    goods: ['#e2312b', '#2f8fbf', '#ffd23a', '#2fae7a', '#ff7a3d', '#ff5f8a', '#fff4d6'].map((c) => toon({color: c})),
    signMaju: sign('TOKO MAJU JAYA', '#e2312b', '#ffffff', 768, 160, 74),
    // row of own shops
    rowWalls: ['#ff7a3d', '#1fa5a0', '#f6c22a', '#e2543a', '#5b7fb5', '#2fae7a', '#8f6aa8'].map((c) => toon({color: c})),
    signOn: glowSign('TOKO CHAIRIL', '#ffd23a', '#c8102e', 512, 128, 62), signOff: sign('TOKO CHAIRIL', '#8a8478', '#5a544a', 512, 128, 62),
    shutter: toon({map: tx(drawWall('#a8a49a', '#7a766c', 250), 1, 6)}), shopGlow: basic({color: '#fff1b8'}), awning: ['#e2312b', '#fff4d6'].map((c) => toon({color: c})),
    // home
    wallHome: toon({map: tx(drawDamask('#178a6a', '#ffd23a'), 6, 1)}), floorHome: toon({map: tx(drawTiles('#fbf3e0', '#e8c070'), 10, 6)}), carpet: toon({color: '#b21f3a'}), carpetIn: toon({color: '#ffd23a'}),
    sofa: toon({color: '#c8102e'}), sofaDark: toon({color: '#8a0c22'}), gold: toon({color: '#f0c040'}), portraits: ([0, 1, 2] as const).map((k) => toon({map: tx(drawPortrait(k))})),
    garden: toon({map: tx(drawGarden())}), doorWood: toon({color: '#7a3b22'}), doorLight: basic({color: '#fff6d8'}), chand: basic({color: '#fff4c0'}), plant: toon({color: '#2fae4e'}), pot: toon({color: '#d9602f'}),
    heart: toon({color: '#ff2f5a'}), tear: basic({color: '#7fd0ff', transparent: true, opacity: 0.95}),
    // studio
    wallStudio: toon({map: tx(drawFoam(), 8, 2)}), floorStudio: toon({map: tx(drawTiles('#24356e', '#1d2b5a'), 8, 5)}),
    desk: toon({color: '#ff7a3d'}), deskTop: toon({color: '#2c3040'}), mixer: toon({color: '#3a3f55'}), knob: ['#ffd23a', '#3fe07a', '#ff2f6f'].map((c) => basic({color: c})), mic: toon({color: '#2a2a33'}), micHead: toon({color: '#9aa0ad'}),
    onAir: glowSign('ON AIR', '#ff2f2f', '#ffffff', 384, 128, 72), onAirOff: sign('ON AIR', '#5a2a2a', '#8a6a6a', 384, 128, 72),
    podOn: glowSign('PODCAST', '#2fe0d0', '#16203a', 512, 128, 70), podOff: sign('PODCAST', '#3a4a5a', '#5a6a7a', 512, 128, 70),
    cals: [0, 1, 2, 3].map((n) => toon({map: tx(drawCalendar(n))})), poster: toon({map: tx(drawBedulPoster())}),
    book: ['#e2312b', '#2f8fbf', '#ffd23a'].map((c) => toon({color: c})), pageMat: toon({color: '#fffaf0'}),
    // boardroom
    wallBoard: toon({map: tx(drawWall('#26408a', '#ffd23a', 200), 6, 1)}), floorBoard: toon({map: tx(drawWood('#c98a4a', '#9a5f2a'), 6, 4)}),
    table: toon({color: '#6a3a1e'}), tableTop: toon({color: '#8a4a2a'}), chair: toon({color: '#ff7a3d'}), screen: toon({color: '#2a2f3a'}),
    chartFlat: basic({map: tx(drawChart(false))}), chartCrash: basic({map: tx(drawChart(true))}), cands: [0, 1, 2].map((i) => toon({map: tx(drawCandidate(i))})), ring: basic({map: tx(drawRing()), transparent: true, depthWrite: false}),
    meeting: toon({map: tx(drawSign('MEETING\n09:00', '#fff36a', '#241726', 256, 256, 54))}), cork: toon({color: '#d8a868'}), cityWin: toon({map: tx(drawWindowView())}),
    // shared
    ceil: toon({color: '#fbf3e0'}), dark: toon({color: '#2c3040'}),
    shade: new THREE.MeshBasicMaterial({map: tx(drawShade()), transparent: true, opacity: 0.55, depthWrite: false}),
    sunPatch: new THREE.MeshBasicMaterial({map: tx(drawGlowPatch('rgba(255,214,120,1)')), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false}),
  };
}
export const useCareerMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number}> = ({p, r, h, m, rr, r3, seg = 14}) => (
  <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rr ?? r, r, h, seg]} /></mesh>);
const Ball: React.FC<{p: V3; r: number; m: THREE.Material; s?: V3}> = ({p, r, m, s}) => (
  <mesh position={p} scale={s} material={m} castShadow receiveShadow><sphereGeometry args={[r, 18, 14]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow><planeGeometry args={s} /></mesh>);
type Room = {x0: number; x1: number; z0: number; z1: number; h: number};
const Shell: React.FC<Room & {wall: THREE.Material; floor: THREE.Material; m: CareerMats}> = ({x0, x1, z0, z1, h, wall, floor, m}) => {
  const W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  return (<>
    <Plane p={[cx, 0.003, cz]} s={[W, D]} m={floor} r={[-Math.PI / 2, 0, 0]} />
    <mesh position={[cx, h - 0.45, z0 + 0.012]} material={m.shade}><planeGeometry args={[W, 0.9]} /></mesh>
    <mesh position={[x1 - 0.012, h - 0.45, cz]} rotation={[0, -Math.PI / 2, 0]} material={m.shade}><planeGeometry args={[D, 0.9]} /></mesh>
    <mesh position={[x0 + 0.012, h - 0.45, cz]} rotation={[0, Math.PI / 2, 0]} material={m.shade}><planeGeometry args={[D, 0.9]} /></mesh>
    <Plane p={[cx, h / 2, z0]} s={[W, h]} m={wall} />
    <mesh position={[cx, h, cz]} rotation={[Math.PI / 2, 0, 0]} material={m.ceil}><planeGeometry args={[W, D]} /></mesh>
    <Plane p={[x0, h / 2, cz]} s={[D, h]} m={wall} r={[0, Math.PI / 2, 0]} />
    <Plane p={[x1, h / 2, cz]} s={[D, h]} m={wall} r={[0, -Math.PI / 2, 0]} />
    {[0.3, 0.7].map((k) => <mesh key={k} position={[x0 + W * k, h - 0.01, z0 + 2.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[1.4, 0.3]} /><meshBasicMaterial color={'#fffaf0'} toneMapped={false} /></mesh>)}
  </>);
};

// ---------- the places ----------
export const STREET_X = -48, ROAD = {z0: 3.6, z1: 8.6}, TOWER: V3 = [-48, 0, -10], TOWER_H = 44;
export const TLIGHT: V3 = [-44.2, 0, 9.1];
export const SALE_CAR: V3 = [-62, 0, 7.1];
export const SHOP: Room = {x0: -16, x1: -4, z0: 3, z1: 12, h: 2.9};
export const SHOP_COUNTER: V3 = [-10.5, 0, 5.6];
export const ROW_N = 30, ROW_X0 = 6, ROW_W = 3.2;
export const rowX = (i: number) => ROW_X0 + i * ROW_W;
export const HOME: Room = {x0: 120, x1: 134, z0: 3, z1: 12, h: 3.1};
export const HOME_SOFA: V3 = [123.4, 0, 4.9], HOME_DOOR: V3 = [131.4, 0, 3], HOME_PORTRAIT: V3 = [127.4, 1.85, 3.03];
export const STUDIO: Room = {x0: 150, x1: 162, z0: 3, z1: 12, h: 2.9};
export const STUDIO_DESK: V3 = [155.6, 0, 5.3], STUDIO_CAL: V3 = [158.0, 1.6, 3.03], STUDIO_POSTER: V3 = [153.4, 1.55, 3.03];
export const BOARD: Room = {x0: 180, x1: 194, z0: 3, z1: 12, h: 3.0};
export const BOARD_TABLE: V3 = [185.6, 0, 6.6], BOARD_SCREEN: V3 = [182.6, 1.65, 3.03], BOARD_CANDS: V3 = [187.6, 1.7, 3.03], BOARD_DOOR: V3 = [191.8, 0, 3];
const CARS: {x: number; z: number; c: number}[] = [{x: -51.5, z: 7.0, c: 0}, {x: -56.4, z: 7.0, c: 2}, {x: -49.2, z: 4.9, c: 1}, {x: -54.6, z: 4.9, c: 3}, {x: -59.8, z: 4.9, c: 4}];
const BLDGS: [number, number, number, number][] = [[-77, 9, 14, 0], [-68, 8, 10, 1], [-60, 7, 17, 2], [-36, 8, 12, 3], [-27, 9, 18, 4], [-19, 7, 9, 5], [-86, 8, 20, 6], [-10, 10, 14, 0]];

const Car: React.FC<{m: CareerMats; p: V3; c: number; ry?: number}> = ({m, p, c, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.52, 0]} s={[3.6, 0.62, 1.6]} m={m.carCols[c % m.carCols.length]} /><Box p={[-0.2, 1.08, 0]} s={[2.0, 0.55, 1.42]} m={m.carCols[c % m.carCols.length]} />
    <Box p={[-0.2, 1.08, 0]} s={[2.04, 0.4, 1.3]} m={m.glass} cast={false} /><Box p={[0.86, 1.08, 0]} s={[0.04, 0.42, 1.36]} m={m.glass} r={[0, 0, -0.35]} cast={false} />
    {[[-1.15, 0.8], [1.15, 0.8], [-1.15, -0.8], [1.15, -0.8]].map(([x, z], i) => <group key={i} position={[x, 0.32, z]}><Cyl p={[0, 0, 0]} r={0.32} h={0.22} m={m.tyre} r3={[Math.PI / 2, 0, 0]} /><Cyl p={[0, 0, Math.sign(z) * 0.115]} r={0.14} h={0.02} m={m.hub} r3={[Math.PI / 2, 0, 0]} /></group>)}
    <Box p={[1.81, 0.6, 0.55]} s={[0.04, 0.16, 0.3]} m={m.shopGlow} cast={false} /><Box p={[1.81, 0.6, -0.55]} s={[0.04, 0.16, 0.3]} m={m.shopGlow} cast={false} />
  </group>);
const Chair: React.FC<{m: CareerMats; p: V3; ry: number}> = ({m, p, ry}) => (
  <group position={p} rotation={[0, ry, 0]}><Box p={[0, 0.45, 0]} s={[0.5, 0.08, 0.5]} m={m.chair} /><Box p={[0, 0.8, -0.22]} s={[0.5, 0.7, 0.08]} m={m.chair} /><Cyl p={[0, 0.22, 0]} r={0.04} h={0.44} m={m.dark} /></group>);
const heartGeo = (() => { const sh = new THREE.Shape(); sh.moveTo(0, -0.5); sh.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.32); sh.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5);
  const g = new THREE.ExtrudeGeometry(sh, {depth: 0.18, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 14}); g.center(); return g; })();
/** a back-wall door: frame + leaf hinged on its left edge, bright doorway behind */
const Door: React.FC<{m: CareerMats; p: V3; open: number; leaf: THREE.Material; frame: THREE.Material}> = ({m, p, open, leaf, frame}) => (
  <group position={[p[0], 0, p[2] + 0.02]}>
    <Plane p={[0, 1.05, 0.0]} s={[1.0, 2.1]} m={m.doorLight} />
    <Box p={[-0.56, 1.1, 0.03]} s={[0.12, 2.24, 0.08]} m={frame} /><Box p={[0.56, 1.1, 0.03]} s={[0.12, 2.24, 0.08]} m={frame} /><Box p={[0, 2.22, 0.03]} s={[1.24, 0.12, 0.08]} m={frame} />
    <group position={[-0.5, 0, 0.04]} rotation={[0, -open * 1.75, 0]}><Box p={[0.5, 1.05, 0]} s={[1.0, 2.1, 0.05]} m={leaf} /><Ball p={[0.88, 1.0, 0.05]} r={0.04} m={m.gold} /></group>
  </group>);

export const CareerSet: React.FC<{m: CareerMats; f: number; st: CareerState}> = ({m, f, st}) => {
  const [tlx, , tlz] = TLIGHT;
  return (<>
    {/* ===== sky + clouds (one dome for the outdoor places) ===== */}
    <mesh material={m.sky} position={[40, -1, 10]} renderOrder={-30}><sphereGeometry args={[300, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    {[[-70, 46, -150], [-30, 58, -160], [10, 40, -140], [50, 52, -150], [95, 44, -145]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} material={m.cloud} scale={[46, 23, 1]}><planeGeometry args={[1, 1]} /></mesh>)}

    {/* ===== STREET ===== */}
    <mesh position={[-50, -0.004, (ROAD.z0 + ROAD.z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} material={m.asphalt} receiveShadow><planeGeometry args={[80, ROAD.z1 - ROAD.z0]} /></mesh>
    <mesh position={[-50, 0.02, ROAD.z1 + 30]} rotation={[-Math.PI / 2, 0, 0]} material={m.walk} receiveShadow><planeGeometry args={[80, 60]} /></mesh>
    <mesh position={[-50, 0.02, -2]} rotation={[-Math.PI / 2, 0, 0]} material={m.walk} receiveShadow><planeGeometry args={[80, 11.2]} /></mesh>
    <Box p={[-50, 0.03, ROAD.z1]} s={[80, 0.12, 0.2]} m={m.curb} cast={false} /><Box p={[-50, 0.03, ROAD.z0]} s={[80, 0.12, 0.2]} m={m.curb} cast={false} />
    {Array.from({length: 26}).map((_, i) => <mesh key={i} position={[-88 + i * 3.2, 0.002, 6.05]} rotation={[-Math.PI / 2, 0, 0]} material={m.white}><planeGeometry args={[1.6, 0.14]} /></mesh>)}
    {Array.from({length: 7}).map((_, i) => <mesh key={i} position={[-42.2, 0.004, ROAD.z0 + 0.45 + i * 0.68]} rotation={[-Math.PI / 2, 0, 0]} material={m.white}><planeGeometry args={[2.4, 0.4]} /></mesh>)}
    <mesh position={[-44.3, 0.004, 6.05]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} material={m.white}><planeGeometry args={[5, 0.2]} /></mesh>
    {CARS.map((c, i) => <Car key={i} m={m} p={[c.x, 0, c.z]} c={c.c} />)}
    {/* traffic light on the near curb, lamps facing the camera */}
    <group position={[tlx, 0, tlz]}><Cyl p={[0, 1.6, 0]} r={0.07} h={3.2} m={m.pole} /><Box p={[0, 3.3, 0]} s={[0.42, 1.1, 0.34]} m={m.lightBox} />
      <Cyl p={[0, 3.66, 0.18]} r={0.13} h={0.05} m={st.light === 'red' ? m.red : m.redOff} r3={[Math.PI / 2, 0, 0]} /><Cyl p={[0, 3.3, 0.18]} r={0.13} h={0.05} m={m.amberOff} r3={[Math.PI / 2, 0, 0]} />
      <Cyl p={[0, 2.94, 0.18]} r={0.13} h={0.05} m={st.light === 'green' ? m.green : m.greenOff} r3={[Math.PI / 2, 0, 0]} /></group>
    {/* buildings across the street + the tower */}
    {BLDGS.map(([x, w, h, k], i) => <Box key={i} p={[x, h / 2, -4 - (i % 3)]} s={[w, h, 6]} m={m.bldg[k]} />)}
    <group position={TOWER}>
      <Box p={[0, TOWER_H / 2, 0]} s={[11, TOWER_H, 9]} m={m.tower} /><Box p={[0, TOWER_H + 0.8, 0]} s={[9, 1.6, 7]} m={m.towerTop} /><Cyl p={[0, TOWER_H + 4, 0]} r={0.12} h={5} m={m.pole} />
      <mesh position={[0, TOWER_H - 2.2, 4.53]} material={m.towerSign}><planeGeometry args={[10.4, 2.0]} /></mesh>
    </group>
    {/* newspaper bundle on the curb */}
    <group position={[-48.7, 0.02, 9.0]}>{[0, 1, 2, 3].map((k) => <Box key={k} p={[0, 0.05 + k * 0.08, 0]} s={[0.6, 0.07, 0.42]} m={m.paper} r={[0, k * 0.15, 0]} />)}</group>
    {/* the car for sale */}
    <Car m={m} p={SALE_CAR} c={5} ry={Math.PI} />
    {st.forSale && <mesh position={[SALE_CAR[0] + 0.4, 1.12, SALE_CAR[2] + 0.73]} material={m.forSale}><planeGeometry args={[1.0, 0.42]} /></mesh>}

    {/* ===== SHOP (employee) ===== */}
    <Shell {...SHOP} wall={m.wallShop} floor={m.floorShop} m={m} />
    <mesh position={[-10, 2.35, SHOP.z0 + 0.03]} material={m.signMaju}><planeGeometry args={[3.6, 0.75]} /></mesh>
    {[0.45, 0.95, 1.45].map((y, i) => <group key={i}>{[-14.2, -6.2].map((x) => <group key={x}><Box p={[x, y, SHOP.z0 + 0.3]} s={[2.8, 0.06, 0.5]} m={m.shelf} />
      {Array.from({length: 7}).map((_, j) => <Box key={j} p={[x - 1.2 + j * 0.4, y + 0.17, SHOP.z0 + 0.3]} s={[0.28, 0.28 + 0.06 * (j % 2), 0.3]} m={m.goods[(i * 3 + j) % m.goods.length]} />)}</group>)}</group>)}
    <group position={SHOP_COUNTER}><Box p={[0, 0.45, 0]} s={[2.6, 0.9, 0.7]} m={m.counter} /><Box p={[0, 0.92, 0]} s={[2.7, 0.05, 0.8]} m={m.counterTop} />
      <Box p={[0.7, 1.1, 0]} s={[0.5, 0.3, 0.4]} m={m.register} r={[0, 0.2, 0]} /><Box p={[-0.6, 1.0, 0.05]} s={[0.4, 0.12, 0.3]} m={m.goods[2]} /></group>
    <group position={[-5.0, 0, 4.2]}><Cyl p={[0, 0.2, 0]} r={0.2} rr={0.15} h={0.4} m={m.pot} /><Ball p={[0, 0.75, 0]} r={0.4} m={m.plant} /></group>

    {/* ===== ROW of own shops ===== */}
    <mesh position={[60, -0.004, 22]} rotation={[-Math.PI / 2, 0, 0]} material={m.plaza} receiveShadow><planeGeometry args={[130, 38]} /></mesh>
    {Array.from({length: ROW_N}).map((_, i) => { const x = rowX(i), lit = i < st.shopsLit || (i === 0 && st.shopOpen), wall = m.rowWalls[i % m.rowWalls.length];
      const open = i === 0 ? st.shopOpen : lit;
      return (<group key={i} position={[x, 0, 3]}>
        <Box p={[0, 1.9, -1.4]} s={[ROW_W - 0.12, 3.8, 2.8]} m={wall} />
        <Box p={[0, 0.95, 0.02]} s={[2.2, 1.9, 0.04]} m={open ? m.shopGlow : m.shutter} cast={false} />
        <mesh position={[0, 2.55, 0.06]} material={lit ? m.signOn : m.signOff}><planeGeometry args={[2.6, 0.62]} /></mesh>
        {[0, 1, 2, 3, 4, 5].map((k) => <Box key={k} p={[-1.25 + k * 0.5, 2.05, 0.35]} s={[0.5, 0.06, 0.7]} m={m.awning[k % 2]} r={[0.35, 0, 0]} />)}
      </group>); })}

    {/* ===== HOME ===== */}
    <Shell {...HOME} wall={m.wallHome} floor={m.floorHome} m={m} />
    <mesh position={[121.0 + 1.3, 1.6, HOME.z0 + 0.02]} material={m.garden}><planeGeometry args={[1.8, 1.5]} /></mesh>
    <mesh position={[122.8, 0.007, 6.0]} rotation={[-Math.PI / 2, 0, -0.5]} material={m.sunPatch}><planeGeometry args={[1.6, 3.2]} /></mesh>
    <mesh position={HOME_PORTRAIT} material={m.portraits[st.portrait]}><planeGeometry args={[1.25, 1.56]} /></mesh>
    <Cyl p={[127.0, 0.015, 7.0]} r={2.3} h={0.03} m={m.carpet} seg={36} /><Cyl p={[127.0, 0.035, 7.0]} r={1.6} h={0.03} m={m.carpetIn} seg={36} />
    <group position={HOME_SOFA}><Box p={[0, 0.22, 0]} s={[2.2, 0.44, 0.9]} m={m.sofa} /><Box p={[0, 0.66, -0.38]} s={[2.2, 0.6, 0.18]} m={m.sofaDark} />
      {[-1, 1].map((s) => <Box key={s} p={[s * 1.05, 0.38, 0]} s={[0.16, 0.5, 0.9]} m={m.sofaDark} />)}<Box p={[0, 0.98, -0.38]} s={[2.24, 0.06, 0.22]} m={m.gold} /></group>
    <group position={[127.2, 2.55, 6.0]}><Cyl p={[0, 0.35, 0]} r={0.02} h={0.7} m={m.gold} /><Ball p={[0, 0, 0]} r={0.28} m={m.gold} s={[1, 0.5, 1]} />
      {[0, 1, 2, 3, 4, 5].map((k) => <Ball key={k} p={[Math.cos(k * 1.047) * 0.42, -0.12, Math.sin(k * 1.047) * 0.42]} r={0.08} m={m.chand} />)}</group>
    <Door m={m} p={HOME_DOOR} open={st.doorHome} leaf={m.doorWood} frame={m.gold} />
    {[[133.3, 4.1], [120.7, 9.5]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cyl p={[0, 0.25, 0]} r={0.24} rr={0.18} h={0.5} m={m.pot} /><Ball p={[0, 0.95, 0]} r={0.5} m={m.plant} /></group>)}
    {st.heart > 0.01 && <mesh geometry={heartGeo} material={m.heart} position={[126.6, 2.3, 6.6]} scale={0.7 * backOut(st.heart) * (1 + 0.05 * Math.sin(f * 0.5))} />}
    {st.tears > 0.01 && [-1, 1].map((s) => { const ph = ((f * 0.06 + (s > 0 ? 0.5 : 0)) % 1);
      return <mesh key={s} position={[st.tearAt[0] + s * 0.085, st.tearAt[1] - ph * 0.22, st.tearAt[2] + 0.2]} material={m.tear} scale={[0.032, 0.05, 0.03]}><sphereGeometry args={[1, 10, 8]} /></mesh>; })}

    {/* ===== STUDIO ===== */}
    <Shell {...STUDIO} wall={m.wallStudio} floor={m.floorStudio} m={m} />
    <mesh position={[156.2, 2.45, STUDIO.z0 + 0.04]} material={st.onAir ? m.onAir : m.onAirOff}><planeGeometry args={[1.3, 0.44]} /></mesh>
    <mesh position={[158.6, 2.45, STUDIO.z0 + 0.04]} material={st.podcast ? m.podOn : m.podOff}><planeGeometry args={[1.5, 0.38]} /></mesh>
    <mesh position={STUDIO_CAL} material={m.cals[st.cal]}><planeGeometry args={[0.8, 0.8]} /></mesh>
    {st.poster > 0.01 && <mesh position={[STUDIO_POSTER[0], STUDIO_POSTER[1], STUDIO_POSTER[2] + 0.01]} material={m.poster} scale={0.45 + 0.75 * backOut(st.poster)}><planeGeometry args={[0.9, 1.2]} /></mesh>}
    <group position={STUDIO_DESK}>
      <Box p={[0, 0.38, 0]} s={[2.8, 0.76, 0.8]} m={m.desk} /><Box p={[0, 0.78, 0]} s={[2.9, 0.05, 0.9]} m={m.deskTop} />
      <Box p={[0.75, 0.84, -0.05]} s={[0.9, 0.08, 0.45]} m={m.mixer} r={[-0.25, 0, 0]} />
      {Array.from({length: 6}).map((_, k) => <Ball key={k} p={[0.42 + k * 0.13, 0.9, 0.02]} r={0.025} m={m.knob[k % 3]} />)}
      {[[0.05, 0], [1.05, 1]].map(([x, k]) => <group key={k} position={[x, 0.81, -0.22]}><Cyl p={[0, 0.25, 0]} r={0.015} h={0.5} m={m.mic} /><Cyl p={[0, 0.58, 0]} r={0.07} h={0.2} m={m.micHead} /><Cyl p={[0, 0.02, 0]} r={0.09} h={0.04} m={m.mic} /></group>)}
      {st.books && <group position={[-0.9, 0.82, 0.05]}>{[0, 1, 2].map((k) => <Box key={k} p={[-0.1 + k * 0.03, k * 0.07, 0]} s={[0.5, 0.06, 0.36]} m={m.book[k]} r={[0, 0.2 * (k - 1), 0]} />)}
        <Box p={[0.45, 0.02, 0.05]} s={[0.55, 0.02, 0.38]} m={m.pageMat} r={[0, -0.15, 0]} /></group>}
    </group>

    {/* ===== BOARDROOM ===== */}
    <Shell {...BOARD} wall={m.wallBoard} floor={m.floorBoard} m={m} />
    <group position={BOARD_SCREEN}><Box p={[0, 0, -0.02]} s={[2.2, 1.4, 0.06]} m={m.screen} /><mesh position={[0, 0, 0.015]} material={st.chart > 0.5 ? m.chartCrash : m.chartFlat}><planeGeometry args={[2.0, 1.25]} /></mesh></group>
    <group position={BOARD_CANDS}><Box p={[0, 0, -0.02]} s={[2.5, 1.35, 0.04]} m={m.cork} />
      {[0, 1, 2].map((i) => <mesh key={i} position={[-0.8 + i * 0.8, 0, 0.02]} material={m.cands[i]}><planeGeometry args={[0.62, 0.72]} /></mesh>)}
      {st.pick >= 0 && <mesh position={[-0.8 + st.pick * 0.8, 0, 0.05]} material={m.ring}><planeGeometry args={[0.95, 1.05]} /></mesh>}
      {st.meeting > 0.01 && <mesh position={[1.62, 0.2, 0.03]} rotation={[0, 0, 0.12]} material={m.meeting} scale={0.62 * backOut(st.meeting)}><planeGeometry args={[1, 1]} /></mesh>}
    </group>
    <Door m={m} p={BOARD_DOOR} open={st.doorBoard} leaf={m.doorWood} frame={m.gold} />
    <group position={BOARD_TABLE}><Box p={[0, 0.72, 0]} s={[4.2, 0.08, 1.4]} m={m.tableTop} />{[[-1.8, -0.5], [1.8, -0.5], [-1.8, 0.5], [1.8, 0.5]].map(([x, z], i) => <Box key={i} p={[x, 0.36, z]} s={[0.12, 0.72, 0.12]} m={m.table} />)}</group>
    <Chair m={m} p={[BOARD_TABLE[0] - 2.45, 0, BOARD_TABLE[2]]} ry={Math.PI / 2} /><Chair m={m} p={[BOARD_TABLE[0] + 2.45, 0, BOARD_TABLE[2]]} ry={-Math.PI / 2} />
    <group position={[193.3, 0, 4.2]}><Cyl p={[0, 0.25, 0]} r={0.24} rr={0.18} h={0.5} m={m.pot} /><Ball p={[0, 0.95, 0]} r={0.5} m={m.plant} /></group>
  </>);
};

/** solids x0 x1 y0 y1 z0 z1 name. Camera / occlusion: walls + ceilings + big props. Logic: no ceilings. */
type B = [number, number, number, number, number, number, string];
const shellBoxes = (r: Room, n: string): B[] => [
  [r.x0 - 0.2, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0 - 0.2, r.z0 + 0.02, `${n} wall back`],
  [r.x0 - 0.2, r.x0 + 0.02, -0.2, r.h + 0.2, r.z0, r.z1, `${n} wall left`],
  [r.x1 - 0.02, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0, r.z1, `${n} wall right`],
  [r.x0, r.x1, r.h - 0.02, r.h + 0.2, r.z0, r.z1, `${n} ceiling`]];
export function careerSolids(): B[] {
  const [sx, , sz] = SHOP_COUNTER, [hx, , hz] = HOME_SOFA, [dx, , dz] = STUDIO_DESK, [bx, , bz] = BOARD_TABLE;
  return [...shellBoxes(SHOP, 'shop'), ...shellBoxes(HOME, 'home'), ...shellBoxes(STUDIO, 'studio'), ...shellBoxes(BOARD, 'board'),
    ...CARS.map((c, i): B => [c.x - 1.8, c.x + 1.8, 0, 1.4, c.z - 0.8, c.z + 0.8, `car ${i}`]),
    [SALE_CAR[0] - 1.8, SALE_CAR[0] + 1.8, 0, 1.4, SALE_CAR[2] - 0.8, SALE_CAR[2] + 0.8, 'sale car'],
    [TOWER[0] - 5.5, TOWER[0] + 5.5, 0, TOWER_H, TOWER[2] - 4.5, TOWER[2] + 4.5, 'tower'],
    [sx - 1.35, sx + 1.35, 0, 0.95, sz - 0.4, sz + 0.4, 'shop counter'],
    [rowX(0) - ROW_W / 2, rowX(ROW_N - 1) + ROW_W / 2, 0, 3.8, 0.2, 3.0, 'shop row'],
    [hx - 1.1, hx + 1.1, 0, 1.0, hz - 0.47, hz - 0.29, 'home sofa back'],
    [hx - 1.15, hx - 0.95, 0, 0.7, hz - 0.45, hz + 0.45, 'home sofa arm L'], [hx + 0.95, hx + 1.15, 0, 0.7, hz - 0.45, hz + 0.45, 'home sofa arm R'],
    [dx - 1.45, dx + 1.45, 0, 0.8, dz - 0.45, dz + 0.45, 'studio desk'],
    [bx - 2.1, bx + 2.1, 0, 0.78, bz - 0.7, bz + 0.7, 'board table']];
}
export const careerLogicSolids = (): B[] => careerSolids().filter((b) => !b[6].includes('ceiling'));
