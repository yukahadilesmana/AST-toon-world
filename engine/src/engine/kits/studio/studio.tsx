// ENGINE kit "studio": a cosy podcast studio for a three-person talk show (made for "Podcast nabung 15 juta", 2026-12-07).
//   ROOM    back wall of woven warm-teak slats framed by honey-wood columns, deep-teal acoustic foam panels on the side walls,
//           warm honey plank floor, an orange-and-cream patterned rug, a red ON AIR sign and a purple LED strip, a big plant
//   TABLE   a low pine coffee table on white legs: three black mugs, two black ashtrays, two lighters, a red can, a small box
//   SEATS   three hosts sit on low seats round the table: left (Wancoy) on a pouf, centre (Rico) on a low bench behind, right (Gofar) on a pouf
//   FX      camera-facing comic cards (name tags, money stack, breakdown chart, maths board, HAH?!, ? marks, piggy bank + coin,
//           calendar pages, HARI KE-1 progress card, WKWKWK / HAHAHA bursts, tears, sparkles, the long road to day 200)
// Ground y = 0, the back wall at z = -2.3, the camera side is +z. All story state comes in StudioState (pure function of the frame).
// FX cards write depth (alphaTest cut-outs) so the outline pass never draws world lines across them; keep them in open air in
// front of the set (they are depth-tested).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';

export type Fx = {p: V3; k: number; s?: number; v?: number; rz?: number};
export type StudioState = {
  names: Fx[];        // name tags: 0 WANCOY, 1 RICO, 2 GOFAR
  money: Fx;          // Rp15.000.000 + banknote stack
  chart: Fx;          // BREAKDOWN board
  math: Fx;           // maths board, v = 1..3 lines shown
  hah: Fx;            // HAH?! burst
  q: Fx[];            // question marks
  piggy: Fx; coin: Fx;   // piggy bank + falling 75RB coin
  cal: Fx;            // calendar, v = page index 0..8 (1 .. 200)
  day1: Fx;           // HARI KE-1 progress card
  bursts: Fx[];       // laughter bursts, v = 0 WKWKWK, 1 HAHAHA, 2 WKWK
  tears: Fx[];        // flying tear drops
  sparks: Fx[];       // additive sparkle stars
  road: Fx;           // HARI 1 ... HARI 200 road card
  sweat: Fx[];        // sweat drops
  hmm: Fx;            // HMM? (suspicious) card
};
const F0 = (): Fx => ({p: [0, 0, 0], k: 0});
export const STUDIO0 = (): StudioState => ({names: [], money: F0(), chart: F0(), math: F0(), hah: F0(), q: [], piggy: F0(), coin: F0(), cal: F0(), day1: F0(),
  bursts: [], tears: [], sparks: [], road: F0(), sweat: [], hmm: F0()});

// ---------- layout ----------
export const ROOM = {x0: -3.6, x1: 3.6, z0: -2.3, z1: 12, h: 3.2};
export const TABLE = {x0: -0.8, x1: 0.8, z0: -0.56, z1: 0.2, h: 0.56};
export const SEAT_W: V3 = [-1.12, 0, -0.42];   // Wancoy (left end of the table)
export const SEAT_R: V3 = [0, 0, -1.02];       // Rico (behind the table, centre)
export const SEAT_G: V3 = [1.12, 0, -0.42];    // Gofar (right end of the table)
/** the hosts sit on the front edge of their seats (the flat rigs stand in front of the cushions, so the legs show) */
const POUF_BACK = 0.33;
export const CAL_DAYS = [1, 25, 50, 75, 100, 125, 150, 175, 200];

// ---------- canvas helpers ----------
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 41; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
function rrect(g: G2, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function fitFont(g: G2, t: string, fs: number, maxW: number) { g.font = `${fs}px ${FONT}`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `${fs}px ${FONT}`; } return fs; }
function outlined(g: G2, t: string, x: number, y: number, fs: number, fill: string, stroke: string, lw = 0.2) { g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = fs * lw; g.strokeStyle = stroke; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); }
function ink(g: G2, w: number) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }

// ---------- room textures ----------
/** basket-woven slats: vertical planks crossed by horizontal bands, alternating over / under */
function drawWoven() { const [c, g] = cv(512, 512); g.fillStyle = '#3a241a'; g.fillRect(0, 0, 512, 512);
  const S = 64, B = 128;
  const plank = (x: number, y: number, w: number, h: number, vert: boolean) => {
    const v = vert ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
    v.addColorStop(0, '#6a4230'); v.addColorStop(0.18, '#9a6444'); v.addColorStop(0.6, '#b0744c'); v.addColorStop(1, '#684030');
    g.fillStyle = v; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(40,20,14,.32)'; g.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) { g.beginPath(); if (vert) { const xx = x + 6 + rnd() * (w - 12); g.moveTo(xx, y); g.bezierCurveTo(xx + 4, y + h * 0.3, xx - 4, y + h * 0.6, xx + 2, y + h); }
      else { const yy = y + 5 + rnd() * (h - 10); g.moveTo(x, yy); g.bezierCurveTo(x + w * 0.3, yy + 3, x + w * 0.6, yy - 3, x + w, yy + 1); } g.stroke(); }
  };
  for (let i = 0; i < 512 / S; i++) plank(i * S + 3, 0, S - 6, 512, true);
  for (let j = 0; j < 512 / B; j++) for (let i = 0; i < 512 / S; i++) if ((i + j) % 2 === 0) plank(i * S - 2, j * B + 40, S + 4, 48, false);
  for (let j = 0; j < 512 / B; j++) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, j * B + 88, 512, 4); }
  return c; }
/** acoustic foam: deep teal panel with rows of carved wave grooves */
function drawFoam() { const [c, g] = cv(256, 512); g.fillStyle = '#28788a'; g.fillRect(0, 0, 256, 512);
  for (let y = 10; y < 512; y += 26) { g.beginPath(); for (let x = 0; x <= 256; x += 8) { const yy = y + 7 * Math.sin((x / 256) * Math.PI * 2 + y * 0.05); if (x) g.lineTo(x, yy); else g.moveTo(x, yy); }
    g.lineWidth = 9; g.strokeStyle = '#1a5664'; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(120,220,230,.28)'; g.stroke(); }
  g.strokeStyle = '#0e2e38'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 504); return c; }
function drawPlanks() { const [c, g] = cv(512, 512); const cols = ['#c98a4a', '#b9783c', '#d49656', '#c2803f'];
  for (let r = 0; r < 8; r++) { const y = r * 64, off = (r * 173) % 512;
    for (let k = -2; k < 3; k++) { const x = off + k * 256; g.fillStyle = cols[(r + k + 4) % 4]; g.fillRect(x, y, 256, 64);
      g.strokeStyle = 'rgba(90,50,20,.25)'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const yy = y + 10 + rnd() * 44; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + 80, yy + 4, x + 170, yy - 4, x + 256, yy + 1); g.stroke(); }
      g.fillStyle = 'rgba(60,30,12,.55)'; g.fillRect(x, y, 3, 64); }
    g.fillStyle = 'rgba(60,30,12,.6)'; g.fillRect(0, y, 512, 3); }
  return c; }
function drawRug() { const [c, g] = cv(512, 384); g.fillStyle = '#e2572e'; g.fillRect(0, 0, 512, 384);
  g.fillStyle = '#f6e6c4'; g.fillRect(22, 22, 468, 340); g.fillStyle = '#e2572e'; g.fillRect(38, 38, 436, 308);
  g.fillStyle = '#f2b234'; for (let x = 60; x < 460; x += 56) { g.beginPath(); g.moveTo(x, 192); g.lineTo(x + 26, 150); g.lineTo(x + 52, 192); g.lineTo(x + 26, 234); g.closePath(); g.fill(); }
  g.fillStyle = '#2f7f8a'; for (let x = 60; x < 460; x += 56) { g.beginPath(); g.arc(x + 26, 192, 9, 0, 7); g.fill(); }
  g.strokeStyle = '#f6e6c4'; g.lineWidth = 6; for (const y of [92, 292]) { g.beginPath(); for (let x = 40; x <= 472; x += 24) g.lineTo(x, y + (x / 24 % 2 ? 10 : -10)); g.stroke(); }
  g.fillStyle = '#f6e6c4'; for (let x = 6; x < 512; x += 14) { g.fillRect(x, 0, 5, 10); g.fillRect(x, 374, 5, 10); }
  return c; }
function drawPine() { const [c, g] = cv(512, 256); g.fillStyle = '#ecc68c'; g.fillRect(0, 0, 512, 256);
  for (let r = 0; r < 4; r++) { const y = r * 64; g.fillStyle = r % 2 ? 'rgba(200,140,70,.18)' : 'rgba(255,230,180,.2)'; g.fillRect(0, y, 512, 64);
    g.strokeStyle = 'rgba(160,100,40,.35)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { const yy = y + 6 + rnd() * 52; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(150, yy + 6, 330, yy - 6, 512, yy + 2); g.stroke(); }
    g.fillStyle = 'rgba(120,70,30,.5)'; g.fillRect(0, y, 512, 2);
    if (r === 1 || r === 3) { const kx = 80 + rnd() * 350, ky = y + 20 + rnd() * 24; g.beginPath(); g.ellipse(kx, ky, 12, 6, 0, 0, 7); g.fillStyle = 'rgba(130,70,30,.5)'; g.fill(); } }
  return c; }
function drawOnAir() { const [c, g] = cv(512, 160); g.fillStyle = '#2a0a12'; rrect(g, 0, 0, 512, 160, 26); g.fill();
  g.fillStyle = '#e8263a'; rrect(g, 14, 14, 484, 132, 18); g.fill(); g.strokeStyle = '#ffd0d6'; g.lineWidth = 6; rrect(g, 24, 24, 464, 112, 14); g.stroke();
  outlined(g, 'ON AIR', 256, 84, fitFont(g, 'ON AIR', 92, 400), '#fff6f6', '#a8101e', 0.08); return c; }
function drawLeaf() { const [c, g] = cv(256, 160); g.clearRect(0, 0, 256, 160); g.fillStyle = '#2fa85a'; g.beginPath(); g.moveTo(8, 80); g.bezierCurveTo(60, -10, 200, 0, 250, 80); g.bezierCurveTo(200, 160, 60, 170, 8, 80); g.fill();
  g.strokeStyle = '#1f7a3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(8, 80); g.lineTo(250, 80); g.stroke();
  g.fillStyle = 'rgba(0,0,0,0)'; g.globalCompositeOperation = 'destination-out'; for (const x of [90, 140, 190]) { g.beginPath(); g.ellipse(x, 46, 10, 18, 0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, 114, 10, 18, -0.5, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over'; return c; }
function drawGlow() { const [c, g] = cv(128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.3, 'rgba(255,255,255,.42)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); return c; }
function drawCanLabel() { const [c, g] = cv(256, 128); g.fillStyle = '#e2312b'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#f6f2ea'; g.fillRect(0, 40, 256, 44); g.fillStyle = '#2f6fd0'; g.fillRect(0, 50, 256, 8); g.fillStyle = '#f2b234'; g.beginPath(); g.arc(128, 62, 16, 0, 7); g.fill(); return c; }

// ---------- FX cards ----------
function drawTag(t: string, bg: string, fg: string) { const [c, g] = cv(560, 220); g.clearRect(0, 0, 560, 220);
  g.beginPath(); g.moveTo(250, 160); g.lineTo(280, 212); g.lineTo(310, 160); g.closePath(); g.fillStyle = bg; g.fill(); ink(g, 10);
  rrect(g, 12, 12, 536, 152, 70); g.fillStyle = bg; g.fill(); ink(g, 12);
  rrect(g, 30, 26, 500, 30, 15); g.fillStyle = 'rgba(255,255,255,.32)'; g.fill();
  outlined(g, t, 280, 92, fitFont(g, t, 104, 430), fg, INK, 0.16); return c; }
function note(g: G2, x: number, y: number, w: number, h: number, rot: number) { g.save(); g.translate(x, y); g.rotate(rot);
  rrect(g, -w / 2, -h / 2, w, h, 10); g.fillStyle = '#f0646e'; g.fill(); ink(g, 7);
  rrect(g, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 8); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.stroke();
  g.beginPath(); g.ellipse(0, 0, h * 0.26, h * 0.26, 0, 0, 7); g.fillStyle = '#ffd0b0'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#a8303a'; g.stroke();
  outlined(g, '100', -w * 0.3, -h * 0.18, 30, '#ffffff', '#a8303a', 0.18); outlined(g, '100', w * 0.3, h * 0.2, 30, '#ffffff', '#a8303a', 0.18); g.restore(); }
function drawMoney() { const [c, g] = cv(720, 520); g.clearRect(0, 0, 720, 520);
  for (let i = 0; i < 6; i++) { const y = 470 - i * 30; rrect(g, 150, y - 30, 420, 42, 8); g.fillStyle = i % 2 ? '#e8505a' : '#f06a72'; g.fill(); ink(g, 6); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(340, y - 30, 40, 42); }
  note(g, 250, 250, 330, 160, -0.18); note(g, 470, 240, 330, 160, 0.2); note(g, 360, 300, 340, 165, -0.03);
  g.fillStyle = '#f2c230'; rrect(g, 330, 220, 60, 165, 10); g.fill(); ink(g, 6);
  outlined(g, 'Rp15.000.000', 360, 82, fitFont(g, 'Rp15.000.000', 110, 690), '#ffd23a', INK, 0.2); return c; }
function drawChart() { const [c, g] = cv(560, 640); g.clearRect(0, 0, 560, 640);
  rrect(g, 14, 40, 532, 586, 30); g.fillStyle = '#fffaf0'; g.fill(); ink(g, 12);
  rrect(g, 190, 14, 180, 56, 16); g.fillStyle = '#7a5ae0'; g.fill(); ink(g, 9);
  outlined(g, 'BREAKDOWN', 280, 128, fitFont(g, 'BREAKDOWN', 64, 470), '#2f6fd0', INK, 0.12);
  const sl: [number, string][] = [[0.38, '#ffd23a'], [0.24, '#3fc8b8'], [0.22, '#ff5f96'], [0.16, '#7a5ae0']]; let a = -Math.PI / 2;
  for (const [f, col] of sl) { g.beginPath(); g.moveTo(170, 330); g.arc(170, 330, 118, a, a + f * Math.PI * 2); g.closePath(); g.fillStyle = col; g.fill(); ink(g, 8); a += f * Math.PI * 2; }
  sl.forEach(([f, col], i) => { const y = 240 + i * 62; rrect(g, 318, y, 36, 36, 8); g.fillStyle = col; g.fill(); ink(g, 6); rrect(g, 366, y + 6, 140 * (0.5 + f), 24, 12); g.fillStyle = '#e0d6c4'; g.fill(); });
  for (let i = 0; i < 3; i++) { const y = 500 + i * 40; g.beginPath(); g.moveTo(60, y); g.lineTo(76, y + 16); g.lineTo(104, y - 14); g.lineWidth = 10; g.strokeStyle = '#2faa5a'; g.lineCap = 'round'; g.stroke(); rrect(g, 124, y - 8, 300 - i * 60, 20, 10); g.fillStyle = '#e0d6c4'; g.fill(); }
  return c; }
function divSign(g: G2, x: number, y: number, s: number, col: string) { g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = s * 0.08;
  g.fillRect(x - s * 0.36, y - s * 0.06, s * 0.72, s * 0.12); g.beginPath(); g.arc(x, y - s * 0.3, s * 0.1, 0, 7); g.fill(); g.beginPath(); g.arc(x, y + s * 0.3, s * 0.1, 0, 7); g.fill(); }
function drawMath(v: number) { const [c, g] = cv(760, 620); g.clearRect(0, 0, 760, 620);
  rrect(g, 10, 10, 740, 600, 34); g.fillStyle = '#b8763a'; g.fill(); ink(g, 12);
  rrect(g, 42, 42, 676, 536, 18); g.fillStyle = '#1f5a4a'; g.fill();
  g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(80 + rnd() * 600, 80 + rnd() * 460, 40 + rnd() * 60, 6, rnd() * 3, 0, 7); g.fill(); }
  const CH = '#f6f2e4';
  if (v >= 1) outlined(g, '15.000.000', 380, 150, fitFont(g, '15.000.000', 120, 600), CH, '#0f3a2e', 0.06);
  if (v >= 2) { divSign(g, 170, 300, 92, CH); outlined(g, '75.000', 430, 300, fitFont(g, '75.000', 120, 420), CH, '#0f3a2e', 0.06);
    g.fillStyle = CH; g.fillRect(90, 380, 580, 12); }
  if (v >= 3) { outlined(g, '= 200', 380, 478, fitFont(g, '= 200', 150, 560), '#ffd23a', INK, 0.14); }
  return c; }
function drawBurst(t: string, fill: string, stroke: string, burst: string, w = 720, h = 420) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  g.beginPath(); const n = 14; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.66 : 0.98 - 0.08 * ((i * 7) % 3); g.lineTo(w / 2 + Math.cos(a) * r * w * 0.48, h / 2 + Math.sin(a) * r * h * 0.48); }
  g.closePath(); g.fillStyle = burst; g.fill(); ink(g, 10);
  const fs = fitFont(g, t, h * 0.34, w * 0.62); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.08); outlined(g, t, 0, 0, fs, fill, stroke, 0.22); g.restore(); return c; }
function drawText(t: string, fill: string, w = 760, h = 240) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  const fs = fitFont(g, t, h * 0.62, w * 0.92); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.06); outlined(g, t, 0, 0, fs, fill, INK, 0.24); g.restore(); return c; }
function drawQ() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 12);
  outlined(g, '?', 128, 136, 170, '#ffffff', INK, 0.14); return c; }
function drawPiggy() { const [c, g] = cv(640, 520); g.clearRect(0, 0, 640, 520);
  const P = '#ff8fb8', PD = '#e8608f';
  for (const x of [200, 300, 380, 470]) { rrect(g, x - 28, 360, 56, 92, 18); g.fillStyle = PD; g.fill(); ink(g, 9); }
  g.beginPath(); g.moveTo(130, 170); g.lineTo(150, 80); g.lineTo(220, 140); g.closePath(); g.fillStyle = PD; g.fill(); ink(g, 9);
  g.beginPath(); g.ellipse(330, 270, 230, 160, 0, 0, 7); g.fillStyle = P; g.fill(); ink(g, 12);
  g.beginPath(); g.ellipse(270, 200, 120, 50, -0.3, 0, 7); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill();
  g.beginPath(); g.ellipse(112, 290, 54, 62, 0, 0, 7); g.fillStyle = PD; g.fill(); ink(g, 10);
  for (const y of [272, 308]) { g.beginPath(); g.ellipse(100, y, 10, 13, 0, 0, 7); g.fillStyle = '#8a2a4a'; g.fill(); }
  g.beginPath(); g.arc(190, 220, 15, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(195, 214, 5, 0, 7); g.fillStyle = '#ffffff'; g.fill();
  rrect(g, 270, 100, 130, 22, 11); g.fillStyle = '#5a1a32'; g.fill();
  g.beginPath(); g.moveTo(556, 250); g.bezierCurveTo(610, 230, 610, 300, 580, 296); g.bezierCurveTo(556, 292, 566, 262, 600, 270); g.lineWidth = 10; g.strokeStyle = PD; g.stroke();
  rrect(g, 300, 300, 230, 90, 20); g.fillStyle = '#ffffff'; g.fill(); ink(g, 8);
  outlined(g, '/HARI', 415, 348, fitFont(g, '/HARI', 70, 200), '#e2312b', INK, 0.1); return c; }
function drawCoin() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fillStyle = '#f2c230'; g.fill(); ink(g, 12);
  g.beginPath(); g.arc(128, 128, 90, 0, 7); g.lineWidth = 8; g.strokeStyle = '#c8961a'; g.stroke();
  outlined(g, '75RB', 128, 132, fitFont(g, '75RB', 80, 170), '#fff6c8', '#8a5a10', 0.12);
  g.beginPath(); g.ellipse(84, 72, 26, 12, -0.6, 0, 7); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill(); return c; }
function drawCal(n: number) { const [c, g] = cv(460, 540); g.clearRect(0, 0, 460, 540);
  rrect(g, 14, 40, 432, 486, 30); g.fillStyle = '#fffaf0'; g.fill(); ink(g, 12);
  g.save(); rrect(g, 14, 40, 432, 120, 30); g.clip(); g.fillStyle = '#e2312b'; g.fillRect(14, 40, 432, 120); g.restore();
  g.beginPath(); g.moveTo(14, 160); g.lineTo(446, 160); ink(g, 10);
  outlined(g, 'HARI KE', 230, 104, 62, '#ffffff', INK, 0.12);
  for (const x of [110, 350]) { rrect(g, x - 14, 8, 28, 70, 14); g.fillStyle = '#c8ccd6'; g.fill(); ink(g, 7); }
  const t = String(n); outlined(g, t, 230, 330, fitFont(g, t, 250, 380), n >= 200 ? '#e2312b' : INK, n >= 200 ? INK : '#fffaf0', 0.06);
  if (n >= 200) { g.save(); g.translate(230, 470); g.rotate(-0.06); rrect(g, -150, -36, 300, 72, 18); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 8); outlined(g, '200 HARI!', 0, 2, 50, INK, '#ffd23a', 0.04); g.restore(); }
  return c; }
function drawDay1() { const [c, g] = cv(760, 460); g.clearRect(0, 0, 760, 460);
  rrect(g, 14, 14, 732, 432, 36); g.fillStyle = '#ffffff'; g.fill(); ink(g, 12);
  outlined(g, 'HARI KE-1', 380, 120, fitFont(g, 'HARI KE-1', 150, 640), '#e2312b', INK, 0.12);
  rrect(g, 60, 236, 640, 80, 40); g.fillStyle = '#e6e0d6'; g.fill(); ink(g, 9);
  rrect(g, 66, 242, 24, 68, 12); g.fillStyle = '#3fc85a'; g.fill();
  outlined(g, '1 / 200', 380, 384, 64, '#2f6fd0', INK, 0.1);
  g.beginPath(); g.moveTo(96, 340); g.lineTo(78, 318); g.lineTo(114, 318); g.closePath(); g.fillStyle = INK; g.fill();
  return c; }
function drawTear() { const [c, g] = cv(128, 176); g.clearRect(0, 0, 128, 176); g.beginPath(); g.moveTo(64, 10); g.bezierCurveTo(90, 60, 118, 92, 118, 118); g.arc(64, 118, 54, 0, Math.PI); g.bezierCurveTo(10, 92, 38, 60, 64, 10); g.closePath();
  g.fillStyle = '#7fd2ff'; g.fill(); ink(g, 9); g.beginPath(); g.ellipse(46, 118, 12, 22, 0.3, 0, 7); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(); return c; }
function drawStar() { const [c, g] = cv(128, 128); g.clearRect(0, 0, 128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,220,.95)'); v.addColorStop(0.3, 'rgba(255,240,160,.35)'); v.addColorStop(1, 'rgba(255,240,160,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#fffbe0'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 7 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); return c; }
function drawRoadCard() { const [c, g] = cv(1024, 520); g.clearRect(0, 0, 1024, 520);
  rrect(g, 10, 10, 1004, 500, 40); const sky = g.createLinearGradient(0, 10, 0, 510); sky.addColorStop(0, '#8fd8ff'); sky.addColorStop(0.55, '#d8f2ff'); sky.addColorStop(0.56, '#6ac85a'); sky.addColorStop(1, '#3a9a4a'); g.fillStyle = sky; g.fill();
  g.save(); rrect(g, 10, 10, 1004, 500, 40); g.clip();
  g.fillStyle = '#9ab0d8'; g.beginPath(); g.moveTo(600, 290); g.lineTo(760, 170); g.lineTo(900, 290); g.closePath(); g.fill(); g.fillStyle = '#b8c8e8'; g.beginPath(); g.moveTo(760, 290); g.lineTo(880, 200); g.lineTo(1014, 290); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(40, 510); g.bezierCurveTo(300, 470, 260, 360, 520, 340); g.bezierCurveTo(700, 326, 760, 300, 840, 292); g.lineTo(852, 292); g.bezierCurveTo(780, 310, 760, 350, 600, 380); g.bezierCurveTo(420, 410, 520, 480, 420, 510); g.closePath();
  g.fillStyle = '#6a6a7a'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.setLineDash([26, 22]); g.beginPath(); g.moveTo(230, 510); g.bezierCurveTo(400, 460, 380, 380, 560, 360); g.bezierCurveTo(700, 345, 780, 312, 846, 294); g.lineWidth = 7; g.strokeStyle = '#ffd23a'; g.stroke(); g.setLineDash([]);
  g.restore(); rrect(g, 10, 10, 1004, 500, 40); ink(g, 12);
  const flag = (x: number, y: number, s: number, t: string, col: string) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 150 * s); g.lineWidth = 8 * s; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(x, y - 150 * s); g.lineTo(x + 150 * s, y - 122 * s); g.lineTo(x, y - 94 * s); g.closePath(); g.fillStyle = col; g.fill(); ink(g, 6 * s);
    rrect(g, x - 110 * s, y + 6 * s, 220 * s, 70 * s, 18 * s); g.fillStyle = '#ffffff'; g.fill(); ink(g, 7 * s); outlined(g, t, x, y + 42 * s, fitFont(g, t, 46 * s, 190 * s), INK, '#ffffff', 0.02); };
  flag(170, 400, 1, 'HARI 1', '#3fc85a'); flag(860, 270, 0.55, 'HARI 200', '#e2312b');
  g.beginPath(); g.arc(250, 470, 20, 0, 7); g.fillStyle = '#ff8fb8'; g.fill(); ink(g, 5);
  outlined(g, 'MASIH JAUH...', 512, 70, fitFont(g, 'MASIH JAUH...', 84, 700), '#ffffff', INK, 0.16);
  return c; }
function drawSweat() { const [c, g] = cv(96, 128); g.clearRect(0, 0, 96, 128); g.beginPath(); g.moveTo(48, 8); g.bezierCurveTo(66, 44, 86, 66, 86, 84); g.arc(48, 84, 38, 0, Math.PI); g.bezierCurveTo(10, 66, 30, 44, 48, 8); g.closePath();
  g.fillStyle = '#a8e4ff'; g.fill(); ink(g, 7); return c; }

export type StudioMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  // FX cards: cut-outs that write depth (no world ink across them), always lit flat and bright
  const card = (c: HTMLCanvasElement) => basic({map: clamp(c), alphaTest: 0.42, side: THREE.DoubleSide});
  const glowT = tx(drawGlow());
  const add = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({color: c, map: glowT, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  return {
    woven: toon({map: tx(drawWoven(), 5, 1.6)}), foam: toon({map: tx(drawFoam(), 8, 1)}), foamBack: toon({map: tx(drawFoam(), 1, 1)}),
    honey: toon({color: '#d8913e'}), honeyDark: toon({color: '#a8642a'}), floor: toon({map: tx(drawPlanks(), 3, 4)}), rug: toon({map: clamp(drawRug())}),
    ceiling: toon({color: '#64528a'}), skirting: toon({color: '#2a1d1a'}),
    pine: toon({map: clamp(drawPine())}), pineEdge: toon({color: '#d9a866'}), white: toon({color: '#f4f2ee'}),
    mug: toon({color: '#232128'}), mugIn: toon({color: '#4a2a1a'}), ash: toon({color: '#1e1c22'}), butt: toon({color: '#efe6d6'}),
    green: toon({color: '#3fd05a'}), blue: toon({color: '#2f5fd8'}), can: toon({map: clamp(drawCanLabel())}), canTop: toon({color: '#c8ccd6'}), box: toon({color: '#2a2a30'}),
    pouf: toon({color: '#23808c'}), poufTop: toon({color: '#3aa8b2'}), poufBtn: toon({color: '#16525a'}), bench: toon({color: '#4a3c68'}), benchSeat: toon({color: '#6c5894'}),
    onAir: basic({map: clamp(drawOnAir())}), onAirGlow: add('#ff3a4a', 0.55), led: basic({color: '#c86aff'}), ledGlow: add('#b05aff', 0.45), warmGlow: add('#ffcf8a', 0.4),
    pot: toon({color: '#e8783a'}), soil: toon({color: '#3a2418'}), stem: toon({color: '#2a7a3a'}), leaf: toon({map: clamp(drawLeaf()), alphaTest: 0.5, side: THREE.DoubleSide}),
    vinyl: toon({color: '#16141a'}), label: [toon({color: '#ffd23a'}), toon({color: '#3fc8b8'}), toon({color: '#ff5f96'})], shelf: toon({color: '#c98a4a'}),
    // fx
    tags: [card(drawTag('WANCOY', '#ffd23a', INK)), card(drawTag('RICO', '#9a7ae8', '#ffffff')), card(drawTag('GOFAR', '#ff4f8a', '#ffffff'))],
    money: card(drawMoney()), chart: card(drawChart()), math: [1, 2, 3].map((v) => card(drawMath(v))),
    hah: card(drawBurst('HAH?!', '#e2312b', '#ffffff', '#ffe066')), q: card(drawQ()), piggy: card(drawPiggy()), coin: card(drawCoin()),
    cal: CAL_DAYS.map((n) => card(drawCal(n))), day1: card(drawDay1()),
    bursts: [card(drawBurst('WKWKWK', '#ffffff', INK, '#ff5f96')), card(drawBurst('HAHAHA', '#ffd23a', INK, '#7a5ae0')), card(drawText('WKWK', '#3fe0c8'))],
    tear: card(drawTear()), star: new THREE.MeshBasicMaterial({map: tx(drawStar()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}),
    road: card(drawRoadCard()), sweat: card(drawSweat()), hmm: card(drawText('HMM...?', '#ffd23a', 640, 220)),
  };
}
export const useStudioMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number}> = ({p, r, h, m, rr, r3, seg = 20}) => (
  <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rr ?? r, r, h, seg]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number}> = ({p, s, m, r, ro}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow renderOrder={ro}><planeGeometry args={s} /></mesh>);
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);
/** camera-facing (yaw only) card. nd: slide it nd metres along the view ray toward the camera (same spot on screen, same apparent size),
 *  so small cards on a face (tears, sweat, ? marks) are never hidden inside the character's own layers */
const Bill: React.FC<{p: V3; m: THREE.Material; w: number; h: number; cam: THREE.Vector3; k?: number; ro?: number; rz?: number; nd?: number}> = ({p, m, w, h, cam, k = 1, ro = 30, rz = 0, nd = 0}) => {
  if (k <= 0.002) return null;
  let q = p, sc = 1;
  if (nd > 0) { const dx = cam.x - p[0], dy = cam.y - p[1], dz = cam.z - p[2], L = Math.hypot(dx, dy, dz), u = Math.min(nd, L * 0.5) / Math.max(1e-6, L); q = [p[0] + dx * u, p[1] + dy * u, p[2] + dz * u]; sc = 1 - u; }
  return <mesh position={q} rotation={[0, yawTo(cam, q), rz]} scale={[w * k * sc, h * k * sc, 1]} material={m} renderOrder={ro}><planeGeometry args={[1, 1]} /></mesh>;
};

const Mug: React.FC<{m: StudioMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl p={[0, 0.065, 0]} r={0.056} h={0.13} m={m.mug} />
  <Cyl p={[0, 0.128, 0]} r={0.046} h={0.006} m={m.mugIn} />
  <mesh position={[0.066, 0.068, 0]} rotation={[0, 0, Math.PI / 2]} material={m.mug} castShadow><torusGeometry args={[0.03, 0.01, 8, 16, Math.PI]} /></mesh></group>);
const Ash: React.FC<{m: StudioMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl p={[0, 0.018, 0]} r={0.095} h={0.036} m={m.ash} />
  {[-0.5, 1.2, 2.6].map((a, i) => <Box key={i} p={[Math.cos(a) * 0.075, 0.04, Math.sin(a) * 0.075]} s={[0.04, 0.012, 0.022]} r={[0, a, 0]} m={m.ash} cast={false} />)}
  <Box p={[0.02, 0.04, 0.01]} s={[0.05, 0.01, 0.012]} r={[0, 0.6, 0]} m={m.butt} cast={false} /></group>);
const Plant: React.FC<{m: StudioMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl p={[0, 0.25, 0]} r={0.26} rr={0.32} h={0.5} m={m.pot} />
  <Cyl p={[0, 0.49, 0]} r={0.28} h={0.02} m={m.soil} />
  {Array.from({length: 9}, (_, i) => { const a = i * 2.39, h = 0.75 + (i % 3) * 0.35, x = Math.cos(a) * 0.22, z = Math.sin(a) * 0.22;
    return <group key={i}>
      <Cyl p={[x * 0.5, 0.5 + h / 2, z * 0.5]} r={0.012} h={h} m={m.stem} r3={[Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]} seg={6} />
      <mesh position={[x * 1.6, 0.5 + h, z * 1.6]} rotation={[-0.5 + 0.2 * Math.sin(i), a, 0.4 * Math.cos(i)]} material={m.leaf} castShadow><planeGeometry args={[0.62, 0.4]} /></mesh></group>; })}
</group>);

export const StudioSet: React.FC<{m: StudioMats; f: number; st: StudioState; cam: THREE.Vector3}> = ({m, f, st, cam}) => {
  const W = ROOM.x1 - ROOM.x0, H = ROOM.h, ty = TABLE.h, tx0 = (TABLE.x0 + TABLE.x1) / 2, tz0 = (TABLE.z0 + TABLE.z1) / 2, tw = TABLE.x1 - TABLE.x0, td = TABLE.z1 - TABLE.z0;
  const pulse = 0.85 + 0.15 * Math.sin(f * 0.12);
  return (<>
    {/* ===== room ===== */}
    <Plane p={[0, 0, (ROOM.z0 + ROOM.z1) / 2]} s={[W + 6, ROOM.z1 - ROOM.z0 + 4]} m={m.floor} r={FLOOR} />
    <Plane p={[0, 0.006, -0.1]} s={[5.6, 4.2]} m={m.rug} r={FLOOR} ro={1} />
    <Box p={[0, H / 2, ROOM.z0 - 0.06]} s={[W, H, 0.12]} m={m.woven} cast={false} />
    <Box p={[0, 0.06, ROOM.z0 + 0.02]} s={[W, 0.12, 0.06]} m={m.skirting} cast={false} />
    {[-3.05, -1.75, 1.75, 3.05].map((x) => <Box key={x} p={[x, H / 2, ROOM.z0 + 0.06]} s={[0.34, H, 0.14]} m={Math.abs(x) > 2 ? m.honeyDark : m.honey} />)}
    <Box p={[0, H - 0.08, ROOM.z0 + 0.1]} s={[W, 0.16, 0.2]} m={m.honeyDark} cast={false} />
    {/* side walls: teal acoustic foam */}
    <Box p={[ROOM.x0 - 0.06, H / 2, (ROOM.z0 + ROOM.z1) / 2]} s={[0.12, H, ROOM.z1 - ROOM.z0]} m={m.foam} cast={false} />
    <Box p={[ROOM.x1 + 0.06, H / 2, (ROOM.z0 + ROOM.z1) / 2]} s={[0.12, H, ROOM.z1 - ROOM.z0]} m={m.foam} cast={false} />
    <Box p={[ROOM.x0 + 0.5, 1.45, ROOM.z0 + 0.04]} s={[0.9, 2.3, 0.1]} m={m.foamBack} cast={false} />
    <Box p={[ROOM.x1 - 0.5, 1.45, ROOM.z0 + 0.04]} s={[0.9, 2.3, 0.1]} m={m.foamBack} cast={false} />
    <Box p={[0, H + 0.05, (ROOM.z0 + ROOM.z1) / 2]} s={[W + 0.4, 0.1, ROOM.z1 - ROOM.z0]} m={m.ceiling} cast={false} />
    {/* ON AIR sign + purple LED strip */}
    <group position={[0, 2.42, ROOM.z0 + 0.1]}>
      <Box p={[0, 0, -0.02]} s={[1.16, 0.38, 0.06]} m={m.box} />
      <mesh position={[0, 0, 0.012]} material={m.onAir}><planeGeometry args={[1.1, 0.34]} /></mesh>
      <mesh position={[0, 0, 0.03]} material={m.onAirGlow} scale={[2.6 * pulse, 1.3 * pulse, 1]}><planeGeometry args={[1, 1]} /></mesh></group>
    <Box p={[0, 2.86, ROOM.z0 + 0.14]} s={[W - 0.2, 0.04, 0.04]} m={m.led} cast={false} />
    <mesh position={[0, 2.62, ROOM.z0 + 0.13]} material={m.ledGlow} scale={[W * 1.1, 1.0, 1]}><planeGeometry args={[1, 1]} /></mesh>
    {/* warm wash behind the hosts */}
    <mesh position={[0, 1.4, ROOM.z0 + 0.12]} material={m.warmGlow} scale={[4.2, 2.6, 1]}><planeGeometry args={[1, 1]} /></mesh>
    {/* vinyl shelf on the left of the back wall */}
    <group position={[-2.45, 1.75, ROOM.z0 + 0.2]}>
      <Box p={[0, 0, 0]} s={[0.9, 0.05, 0.26]} m={m.shelf} />
      {[-0.28, -0.0, 0.26].map((x, i) => <group key={i} position={[x, 0.17, 0]} rotation={[0, 0, (i - 1) * 0.08]}>
        <Box p={[0, 0, 0]} s={[0.26, 0.28, 0.02]} m={m.vinyl} /><mesh position={[0, 0, 0.012]} material={m.label[i]}><circleGeometry args={[0.05, 16]} /></mesh></group>)}</group>
    <Plant m={m} p={[3.0, 0, -1.75]} />
    <Plant m={m} p={[-3.05, 0, -1.6]} />

    {/* ===== table ===== */}
    <group position={[tx0, 0, tz0]}>
      <Box p={[0, ty - 0.03, 0]} s={[tw, 0.06, td]} m={m.pine} />
      <Box p={[0, ty - 0.11, 0]} s={[tw - 0.1, 0.1, td - 0.1]} m={m.white} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <Box key={i} p={[sx * (tw / 2 - 0.08), (ty - 0.12) / 2, sz * (td / 2 - 0.08)]} s={[0.07, ty - 0.12, 0.07]} m={m.white} />)}
      <Mug m={m} p={[-0.52, ty, -0.12]} /><Mug m={m} p={[0.02, ty, -0.22]} /><Mug m={m} p={[0.54, ty, -0.1]} />
      <Ash m={m} p={[-0.26, ty, 0.14]} /><Ash m={m} p={[0.36, ty, 0.12]} />
      <Box p={[-0.12, ty + 0.008, 0.02]} s={[0.035, 0.016, 0.075]} r={[0, 0.7, 0]} m={m.green} />
      <Box p={[0.68, ty + 0.008, 0.1]} s={[0.035, 0.016, 0.075]} r={[0, -0.5, 0]} m={m.blue} />
      <Cyl p={[-0.68, ty + 0.065, 0.06]} r={0.04} h={0.13} m={m.can} />
      <Cyl p={[-0.68, ty + 0.14, 0.06]} r={0.028} h={0.02} m={m.canTop} />
      <Box p={[0.3, ty + 0.025, -0.18]} s={[0.16, 0.05, 0.09]} r={[0, 0.3, 0]} m={m.box} />
    </group>

    {/* ===== seats ===== */}
    {[SEAT_W, SEAT_G].map((q, i) => <group key={i} position={[q[0], 0, q[2] - POUF_BACK]}>
      <Cyl p={[0, 0.2, 0]} r={0.3} rr={0.29} h={0.4} m={m.pouf} />
      <Cyl p={[0, 0.415, 0]} r={0.3} rr={0.27} h={0.03} m={m.poufTop} />
      <Cyl p={[0, 0.432, 0]} r={0.035} h={0.006} m={m.poufBtn} /></group>)}
    <Box p={[SEAT_R[0], 0.21, SEAT_R[2] - 0.2]} s={[1.2, 0.42, 0.55]} m={m.bench} />
    <Box p={[SEAT_R[0], 0.45, SEAT_R[2] - 0.2]} s={[1.14, 0.06, 0.5]} m={m.benchSeat} />
    <Box p={[SEAT_R[0], 0.72, SEAT_R[2] - 0.47]} s={[1.2, 0.5, 0.12]} m={m.bench} />

    {/* ===== FX ===== */}
    {st.names.map((n, i) => <Bill key={'n' + i} p={n.p} m={m.tags[i]} w={0.62 * (n.s ?? 1)} h={0.244 * (n.s ?? 1)} cam={cam} k={n.k} ro={40} />)}
    <Bill p={st.money.p} m={m.money} w={0.9} h={0.65} cam={cam} k={st.money.k} rz={st.money.rz ?? 0} />
    <Bill p={st.chart.p} m={m.chart} w={0.6} h={0.686} cam={cam} k={st.chart.k} rz={st.chart.rz ?? 0} />
    {st.math.k > 0.002 && <Bill p={st.math.p} m={m.math[Math.max(0, Math.min(2, (st.math.v ?? 1) - 1))]} w={0.84} h={0.685} cam={cam} k={st.math.k} />}
    <Bill p={st.hah.p} m={m.hah} w={0.9 * (st.hah.s ?? 1)} h={0.525 * (st.hah.s ?? 1)} cam={cam} k={st.hah.k} rz={st.hah.rz ?? 0} />
    {st.q.map((q, i) => <Bill key={'q' + i} p={q.p} m={m.q} w={0.22 * (q.s ?? 1)} h={0.22 * (q.s ?? 1)} cam={cam} k={q.k} rz={q.rz ?? 0} nd={0.4} />)}
    <Bill p={st.piggy.p} m={m.piggy} w={0.74} h={0.6} cam={cam} k={st.piggy.k} />
    <Bill p={st.coin.p} m={m.coin} w={0.24} h={0.24} cam={cam} k={st.coin.k} rz={st.coin.rz ?? 0} />
    {st.cal.k > 0.002 && <Bill p={st.cal.p} m={m.cal[Math.max(0, Math.min(CAL_DAYS.length - 1, st.cal.v ?? 0))]} w={0.52} h={0.61} cam={cam} k={st.cal.k} rz={st.cal.rz ?? 0} />}
    <Bill p={st.day1.p} m={m.day1} w={0.86 * (st.day1.s ?? 1)} h={0.52 * (st.day1.s ?? 1)} cam={cam} k={st.day1.k} rz={st.day1.rz ?? 0} />
    {st.bursts.map((b, i) => <Bill key={'b' + i} p={b.p} m={m.bursts[b.v ?? 0]} w={(b.v === 2 ? 0.7 : 0.72) * (b.s ?? 1)} h={(b.v === 2 ? 0.22 : 0.42) * (b.s ?? 1)} cam={cam} k={b.k} rz={b.rz ?? 0} />)}
    {st.tears.map((t, i) => <Bill key={'t' + i} p={t.p} m={m.tear} w={0.07 * (t.s ?? 1)} h={0.096 * (t.s ?? 1)} cam={cam} k={t.k} rz={t.rz ?? 0} nd={0.45} />)}
    {st.sweat.map((t, i) => <Bill key={'w' + i} p={t.p} m={m.sweat} w={0.07 * (t.s ?? 1)} h={0.093 * (t.s ?? 1)} cam={cam} k={t.k} rz={t.rz ?? 0} nd={0.45} />)}
    {st.sparks.map((t, i) => <Bill key={'s' + i} p={t.p} m={m.star} w={0.3 * (t.s ?? 1)} h={0.3 * (t.s ?? 1)} cam={cam} k={t.k} rz={t.rz ?? 0} ro={45} nd={0.3} />)}
    <Bill p={st.road.p} m={m.road} w={1.3 * (st.road.s ?? 1)} h={0.66 * (st.road.s ?? 1)} cam={cam} k={st.road.k} rz={st.road.rz ?? 0} />
    <Bill p={st.hmm.p} m={m.hmm} w={0.6} h={0.206} cam={cam} k={st.hmm.k} rz={st.hmm.rz ?? 0} />
  </>);
};

type B = [number, number, number, number, number, number, string];
/** checker boxes: walls, the low table, the plants (the seats are where people sit, so they are not solids) */
export function studioSolids(): B[] {
  return [
    [ROOM.x0 - 0.2, ROOM.x1 + 0.2, 0, ROOM.h, ROOM.z0 - 0.2, ROOM.z0, 'studio back wall'],
    [ROOM.x0 - 0.2, ROOM.x0, 0, ROOM.h, ROOM.z0, ROOM.z1, 'studio wall left'], [ROOM.x1, ROOM.x1 + 0.2, 0, ROOM.h, ROOM.z0, ROOM.z1, 'studio wall right'],
    [TABLE.x0, TABLE.x1, 0, TABLE.h, TABLE.z0, TABLE.z1, 'coffee table'],
    [2.68, 3.32, 0, 1.4, -2.07, -1.43, 'plant right'], [-3.37, -2.73, 0, 1.4, -1.92, -1.28, 'plant left'],
  ];
}
export const studioLogicSolids = (): B[] => studioSolids();
// shared with other kits (majelis): canvas helpers, comic cards, set pieces
export {cv, tx, INK, FONT, rrect, fitFont, outlined, ink, note, drawTag, drawBurst, drawText, drawQ, drawTear, drawStar, drawSweat, drawGlow, drawLeaf, drawOnAir, Bill, Box, Cyl, Plane, Plant};
