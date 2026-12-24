// ENGINE kit "kampung": an Indonesian kampung alley vs. the luxury estates it is jokingly compared to (made for "Ope mau nikah", 2026-12-08).
//   PIK      luxury waterfront: pink stone plaza, giant 3D letters (text = story prop), palms, sea, yachts, glass towers   x -165..-115 (centre PIK_X)
//   GANG     kampung alley along x: a back row of colourful one-storey houses (fronts at z = -3, doors open), a front row
//            (hidden whenever the camera stands outside the alley, a cutaway), gapura arch with a sign (text = prop), laundry,
//            chickens, a motorbike, electric pole + cables, gutter, potted plants, a warung, a red plastic chair     x -12..34
//   GATE     luxury estate gate: two gold-capped columns, a sign beam (text = prop), fountain, flower beds, palms, towers  x 140..160 (GATE_X)
//   CAT      orange tabby on a steel chain (chain from a world point, e.g. a hand from charPts, to its collar)
//   FX       camera-facing cards: name tag, EKSPEKTASI / REALITA / KENYATAANNYA labels, wedding dream bubble, phone with a coin chart,
//            money rain, PATUNGAN burst, ? marks, proposal sheet, banknotes, dog thought cards, MEONG burst, WKWK bursts, ASLI stamps,
//            sparkles, hearts, wind swirls
// Ground y = 0, the camera side is +z. All story state comes in KampungState (a pure function of the frame, set in stage.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';

export type Fx = {p: V3; k: number; s?: number; v?: number; rz?: number};
export type CatP = {p: V3; ry: number; sit?: boolean; walk?: number; vis?: boolean; tail?: number};
export type KampungState = {
  doors: number[];          // open amount 0..1 per back-row house (index into HOUSES)
  folder: {p: V3; ry: number; k: number} | null;   // blue proposal folder (centre p, yaw ry)
  cat: CatP | null;
  chain: {a: V3; b?: V3} | null;    // chain from world point a (hand) to the cat's collar (or to b when the cat is out of the shot)
  chickFlee: number;        // 0..1 chickens scatter
  glam: number;             // 0..1 extra sparkle on the luxury sets
  pikText: string; gangText: string; gateText: string;
  tag: Fx;                  // OPE / THE LEGEND
  label: Fx;                // v 0 EKSPEKTASI, 1 REALITA, 2 KENYATAANNYA...
  dream: Fx;                // wedding dream bubble
  phone: Fx;                // phone, v 0 = Rp3 M, 1 = Rp2 M
  cash: Fx[];               // falling banknotes
  patungan: Fx;
  q: Fx[];
  proposal: Fx;             // open proposal sheet
  bills: Fx[];              // v 0 = 15RB, 1 = 20RB
  dog: Fx[];                // v 0 chihuahua (CHIHUAHUA?), 1 kampung dog (JAWA?)
  meong: Fx;
  bursts: Fx[];             // v 0 WKWKWK, 1 HAHAHA, 2 WKWK
  asli: Fx[];
  sparks: Fx[];
  hearts: Fx[];
  wind: Fx[];
  moto: {p: V3; ry: number; vis?: boolean; s?: number};   // the motorbike (story can move it / hide it)
  penjor: V3 | null;        // Balinese penjor (tall arched bamboo pole with palm-leaf tassels) at a doorstep
};
const F0 = (): Fx => ({p: [0, 0, 0], k: 0});
export const KAMPUNG0 = (): KampungState => ({doors: [], folder: null, cat: null, chain: null, chickFlee: 0, glam: 0, pikText: 'PIK', gangText: 'GG. MINANG', gateText: 'ALAM SUTERA',
  tag: F0(), label: F0(), dream: F0(), phone: F0(), cash: [], patungan: F0(), q: [], proposal: F0(), bills: [], dog: [], meong: F0(), bursts: [], asli: [], sparks: [], hearts: [], wind: [], moto: {p: [14.6, 0, 2.6], ry: 0.2}, penjor: null});

// ---------- layout ----------
export const PIK_X = -140;
export const GATE_X = 150;
export const GANG = {x0: -12, x1: 34, zBack: -3, zFront: 4.2, wall: 3.8};
export const GAPURA_X = -9;
/** back row: x centre, width, wall colour, trim colour, door offset (x), roof colour */
export const HOUSES: {x: number; w: number; col: string; trim: string; door: number; roof: string}[] = [
  {x: -5.4, w: 4.4, col: '#ff8fb0', trim: '#ffffff', door: 0.9, roof: '#c8482a'},
  {x: -1.0, w: 4.4, col: '#ffd23a', trim: '#2f8f5a', door: -0.9, roof: '#a83a2a'},
  {x: 3.4, w: 4.4, col: '#3fc8b8', trim: '#ffffff', door: 0.0, roof: '#c8482a'},      // OPE's house
  {x: 7.8, w: 4.4, col: '#b48aff', trim: '#ffe066', door: 0.8, roof: '#8a3a2a'},
  {x: 12.2, w: 4.4, col: '#ff9a4a', trim: '#ffffff', door: 0.0, roof: '#a83a2a'},    // IBU's house
  {x: 16.6, w: 4.4, col: '#8ad84a', trim: '#7a3bd0', door: -0.8, roof: '#c8482a'},
  {x: 21.0, w: 4.4, col: '#5fb0ff', trim: '#ffffff', door: 0.0, roof: '#8a3a2a'},    // PAK RT's house
];
export const OPE_HOUSE = 2, IBU_HOUSE = 4, RT_HOUSE = 6;
export const doorPt = (i: number, dz = 0.6): V3 => [HOUSES[i].x + HOUSES[i].door, 0, GANG.zBack + dz];
export const CHAIR: V3 = [5.0, 0, -1.9];
export const WARUNG_X = 27.4;
export const FRONT: {x: number; w: number; col: string; roof: string}[] = [
  {x: -5.0, w: 4.6, col: '#ffb03a', roof: '#a83a2a'}, {x: -0.2, w: 4.6, col: '#ff6f8f', roof: '#8a3a2a'}, {x: 4.6, w: 4.6, col: '#6fd0a0', roof: '#c8482a'},
  {x: 9.4, w: 4.6, col: '#ffe066', roof: '#a83a2a'}, {x: 14.2, w: 4.6, col: '#9a8aff', roof: '#c8482a'}, {x: 19.0, w: 4.6, col: '#ff8a5a', roof: '#8a3a2a'},
  {x: 23.8, w: 4.6, col: '#5fd8e8', roof: '#a83a2a'}, {x: 28.6, w: 4.6, col: '#ffa0c8', roof: '#c8482a'},
];
const CHICKS: [number, number, number][] = [[-2.6, 1.6, 0], [0.4, 2.4, 1], [6.6, 2.2, 2], [15.4, 1.0, 3]];
const PIK_PALMS: [number, number][] = [[-11, -3], [-6, -5.5], [6, -5.5], [11, -3], [-14, 3], [14, 3]];   // relative to PIK_X
const GATE_PALMS: [number, number][] = [[70, -2], [74, -6], [86, -6], [90, -2]];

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
function fillInk(g: G2, col: string, w: number) { g.fillStyle = col; g.fill(); ink(g, w); }

// ---------- world textures ----------
function drawConcrete() { const [c, g] = cv(512, 512); g.fillStyle = '#c9c2b4'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '90,80,70' : '255,250,240'},${0.05 + rnd() * 0.08})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 6 + rnd() * 30, 4 + rnd() * 16, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(70,60,52,.45)'; g.lineWidth = 2.5; for (let i = 0; i < 7; i++) { let x = rnd() * 512, y = rnd() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 70; y += (rnd() - 0.3) * 50; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(60,52,44,.35)'; g.fillRect(0, 0, 512, 4); g.fillRect(0, 254, 512, 4);
  return c; }
function drawPlaza() { const [c, g] = cv(512, 512); for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) { g.fillStyle = (r + k) % 2 ? '#f2cdb8' : '#f8e0cc'; g.fillRect(k * 64, r * 64, 64, 64); }
  g.strokeStyle = 'rgba(160,110,90,.5)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
  return c; }
function drawTiles() { const [c, g] = cv(256, 256); g.fillStyle = '#c8482a'; g.fillRect(0, 0, 256, 256);   // clay roof tiles (tinted by material colour)
  for (let r = 0; r < 8; r++) { const y = r * 32; g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y + 26, 256, 6);
    for (let k = 0; k < 8; k++) { const x = k * 32 + (r % 2) * 16; g.beginPath(); g.ellipse(x + 16, y + 20, 15, 12, 0, 0, Math.PI); g.fillStyle = 'rgba(255,220,180,.22)'; g.fill(); g.fillStyle = 'rgba(60,10,0,.3)'; g.fillRect(x, y, 2, 28); } }
  const d = g.getImageData(0, 0, 256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = (d.data[i] + d.data[i + 1] + d.data[i + 2]) / 3 / 140; d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.min(255, v * 230); } g.putImageData(d, 0, 0);
  return c; }
function drawWall() { const [c, g] = cv(256, 256); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);   // painted render, tinted by the material colour
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(0,0,0,${0.02 + rnd() * 0.05})`; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 8 + rnd() * 26, 5 + rnd() * 14, rnd() * 3, 0, 7); g.fill(); }
  const v = g.createLinearGradient(0, 200, 0, 256); v.addColorStop(0, 'rgba(60,40,30,0)'); v.addColorStop(1, 'rgba(60,40,30,.28)'); g.fillStyle = v; g.fillRect(0, 200, 256, 56);
  return c; }
function drawDoor(col: string) { const [c, g] = cv(128, 256); g.fillStyle = col; g.fillRect(0, 0, 128, 256);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 5; g.strokeRect(16, 16, 96, 100); g.strokeRect(16, 134, 96, 106);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(22, 22, 84, 12);
  g.beginPath(); g.arc(104, 128, 8, 0, 7); g.fillStyle = '#f2c230'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); return c; }
function drawWindow() { const [c, g] = cv(256, 192); const v = g.createLinearGradient(0, 0, 0, 192); v.addColorStop(0, '#2a3a5a'); v.addColorStop(1, '#4a6a8a'); g.fillStyle = v; g.fillRect(0, 0, 256, 192);
  g.fillStyle = '#ffe9a8'; g.fillRect(14, 12, 104, 76); g.fillStyle = '#ff8fb0'; g.fillRect(14, 12, 30, 168); g.fillRect(212, 12, 30, 168);   // curtains
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(60, 12); g.lineTo(110, 12); g.lineTo(60, 90); g.closePath(); g.fill();
  g.fillStyle = '#2a2a30'; for (let x = 30; x < 256; x += 34) g.fillRect(x, 0, 8, 192); g.fillRect(0, 90, 256, 8);   // bars (teralis)
  g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 246, 182); return c; }
function drawSign(t: string, bg: string, fg: string, w = 1024, h = 256, border = '#ffd23a') { const [c, g] = cv(w, h); g.fillStyle = bg; rrect(g, 0, 0, w, h, h * 0.12); g.fill();
  g.strokeStyle = border; g.lineWidth = h * 0.06; rrect(g, h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12, h * 0.08); g.stroke();
  outlined(g, t, w / 2, h / 2 + 4, fitFont(g, t, h * 0.56, w * 0.86), fg, INK, 0.12); return c; }
function drawGlass() { const [c, g] = cv(256, 512); const v = g.createLinearGradient(0, 0, 256, 512); v.addColorStop(0, '#7fd8ff'); v.addColorStop(0.5, '#3a8ad8'); v.addColorStop(1, '#2a5aa8'); g.fillStyle = v; g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 32) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, y, 256, 4); for (let x = 0; x < 256; x += 42) { g.fillStyle = rnd() > 0.7 ? 'rgba(255,226,150,.55)' : 'rgba(255,255,255,.08)'; g.fillRect(x + 4, y + 6, 34, 22); } }
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(20, 0); g.lineTo(90, 0); g.lineTo(10, 512); g.lineTo(0, 512); g.closePath(); g.fill(); return c; }
function drawSea() { const [c, g] = cv(512, 512); g.fillStyle = '#2a9ad8'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) { const x = rnd() * 512, y = rnd() * 512, w = 12 + rnd() * 40; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.lineWidth = 3; g.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,255,.55)' : 'rgba(20,80,150,.4)'; g.stroke(); }
  return c; }
function drawGrass() { const [c, g] = cv(256, 256); g.fillStyle = '#5ac85a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(30,120,40,.35)' : 'rgba(180,240,120,.3)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 7); } return c; }
function drawGlow() { const [c, g] = cv(128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.3, 'rgba(255,255,255,.42)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); return c; }
function drawTabby() { const [c, g] = cv(256, 128); g.fillStyle = '#ff9a3a'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#d8661a'; for (let x = 8; x < 256; x += 26) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 10, 34, x - 2, 64); g.lineTo(x + 9, 64); g.quadraticCurveTo(x + 20, 34, x + 10, 0); g.closePath(); g.fill(); }
  const v = g.createLinearGradient(0, 70, 0, 128); v.addColorStop(0, 'rgba(255,240,220,0)'); v.addColorStop(1, 'rgba(255,240,220,1)'); g.fillStyle = v; g.fillRect(0, 70, 256, 58); return c; }
function drawCatFace() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256);
  g.beginPath(); g.ellipse(128, 176, 62, 44, 0, 0, 7); g.fillStyle = '#fff1dc'; g.fill();
  for (const s of [-1, 1]) { const x = 128 + s * 52; // smug half-lidded eyes
    g.beginPath(); g.ellipse(x, 108, 26, 22, 0, 0, 7); g.fillStyle = '#c8f04a'; g.fill(); ink(g, 6);
    g.beginPath(); g.ellipse(x + 2, 110, 6, 16, 0, 0, 7); g.fillStyle = INK; g.fill();
    g.beginPath(); g.moveTo(x - 30, 102); g.quadraticCurveTo(x, 84, x + 30, 100); g.lineTo(x + 30, 84); g.lineTo(x - 30, 84); g.closePath(); g.fillStyle = '#ff9a3a'; g.fill();
    g.beginPath(); g.moveTo(x - 30, 102); g.quadraticCurveTo(x, 86, x + 30, 100); ink(g, 7); }
  g.beginPath(); g.moveTo(116, 150); g.lineTo(140, 150); g.lineTo(128, 164); g.closePath(); fillInk(g, '#ff7a9a', 4);
  g.beginPath(); g.moveTo(128, 164); g.quadraticCurveTo(124, 182, 108, 180); g.moveTo(128, 164); g.quadraticCurveTo(132, 182, 148, 180); ink(g, 5);
  g.lineWidth = 3; g.strokeStyle = INK; for (const s of [-1, 1]) for (const d of [-8, 4]) { g.beginPath(); g.moveTo(128 + s * 50, 168 + d); g.lineTo(128 + s * 118, 160 + d * 1.8); g.stroke(); }
  return c; }

// ---------- FX cards ----------
function drawTag() { const [c, g] = cv(640, 300); g.clearRect(0, 0, 640, 300);
  g.beginPath(); g.moveTo(290, 236); g.lineTo(320, 290); g.lineTo(350, 236); g.closePath(); fillInk(g, '#ffd23a', 10);
  rrect(g, 14, 14, 612, 226, 50); fillInk(g, '#ffd23a', 12);
  rrect(g, 34, 28, 572, 34, 17); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill();
  outlined(g, 'OPE', 320, 112, fitFont(g, 'OPE', 128, 500), '#e2312b', INK, 0.16);
  rrect(g, 120, 170, 400, 54, 27); fillInk(g, INK, 4); outlined(g, 'THE LEGEND', 320, 198, fitFont(g, 'THE LEGEND', 40, 360), '#ffffff', INK, 0.02); return c; }
function drawLabel(t: string, bg: string, fg: string) { const [c, g] = cv(900, 220); g.clearRect(0, 0, 900, 220);
  g.save(); g.translate(450, 110); g.rotate(-0.05); rrect(g, -430, -86, 860, 172, 30); fillInk(g, bg, 12);
  outlined(g, t, 0, 4, fitFont(g, t, 110, 780), fg, INK, 0.16); g.restore(); return c; }
function ballFig(g: G2, x: number, y: number, s: number, body: string, extra?: (g: G2) => void) {   // tiny ball-head figure for the dream / cards
  g.beginPath(); g.moveTo(x - 30 * s, y + 140 * s); g.lineTo(x - 22 * s, y + 40 * s); g.lineTo(x + 22 * s, y + 40 * s); g.lineTo(x + 30 * s, y + 140 * s); g.closePath(); fillInk(g, body, 6 * s);
  g.beginPath(); g.arc(x, y, 34 * s, 0, 7); fillInk(g, '#ffffff', 6 * s);
  for (const d of [-1, 1]) { g.beginPath(); g.arc(x + d * 11 * s, y - 2 * s, 4 * s, 0, 7); g.fillStyle = INK; g.fill(); }
  g.beginPath(); g.arc(x, y + 8 * s, 10 * s, 0.2, Math.PI - 0.2); g.lineWidth = 4 * s; g.strokeStyle = INK; g.stroke();
  if (extra) extra(g); }
function drawDream() { const [c, g] = cv(800, 640); g.clearRect(0, 0, 800, 640);
  for (const [x, y, r] of [[120, 600, 18], [170, 560, 28]] as const) { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, '#ffffff', 7); }
  g.beginPath(); const N = 16; for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2; const rx = 360 + 18 * Math.sin(i * 2.3), ry = 250 + 14 * Math.cos(i * 1.7); g.lineTo(420 + Math.cos(a) * rx, 270 + Math.sin(a) * ry); }
  g.closePath(); fillInk(g, '#fff6fa', 12);
  g.save(); g.beginPath(); g.ellipse(420, 270, 330, 220, 0, 0, 7); g.clip();
  const v = g.createLinearGradient(0, 60, 0, 480); v.addColorStop(0, '#ffd0e4'); v.addColorStop(1, '#ffb0cc'); g.fillStyle = v; g.fillRect(80, 40, 700, 460);
  // pelaminan: gold backdrop + janur kuning
  rrect(g, 210, 110, 420, 260, 30); fillInk(g, '#ffd23a', 8); rrect(g, 240, 136, 360, 210, 20); fillInk(g, '#c8102e', 6);
  for (const s of [-1, 1]) { const x = 420 + s * 290; g.beginPath(); g.moveTo(x, 470); g.quadraticCurveTo(x - s * 10, 200, x + s * 40, 110); g.lineWidth = 9; g.strokeStyle = '#e8b820'; g.stroke();
    for (let k = 0; k < 6; k++) { const yy = 140 + k * 46; g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x - s * 40, yy + 20, x - s * 30, yy + 60); g.lineWidth = 7; g.strokeStyle = '#ffe066'; g.stroke(); } }
  ballFig(g, 350, 250, 0.95, '#26252c', (g) => { g.beginPath(); g.moveTo(320, 214); g.lineTo(380, 214); g.lineTo(374, 192); g.lineTo(326, 192); g.closePath(); fillInk(g, '#1e1a22', 5); });   // groom in a peci
  ballFig(g, 490, 250, 0.95, '#fff0f6', (g) => { g.beginPath(); g.arc(490, 214, 30, Math.PI, 0); fillInk(g, '#ffd23a', 5); });   // bride with a gold crown
  g.beginPath(); g.moveTo(420, 230); g.bezierCurveTo(400, 200, 370, 240, 420, 270); g.bezierCurveTo(470, 240, 440, 200, 420, 230); fillInk(g, '#ff3d6f', 5);
  g.restore(); g.beginPath(); g.ellipse(420, 270, 330, 220, 0, 0, 7); ink(g, 8);
  outlined(g, 'SAH!', 420, 462, 70, '#ffffff', '#e2312b', 0.2); return c; }
function drawPhone(v: number) { const [c, g] = cv(520, 900); g.clearRect(0, 0, 520, 900);
  rrect(g, 20, 20, 480, 860, 60); fillInk(g, '#1e1c24', 12); rrect(g, 44, 70, 432, 760, 30); g.fillStyle = '#10141e'; g.fill();
  rrect(g, 210, 36, 100, 18, 9); g.fillStyle = '#3a3a44'; g.fill();
  // coin + name
  g.beginPath(); g.arc(130, 150, 50, 0, 7); fillInk(g, '#f7931a', 6); outlined(g, 'B', 130, 154, 60, '#ffffff', '#b8600a', 0.1);
  g.fillStyle = '#ffffff'; g.font = `44px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('KRIPTO', 200, 130); g.fillStyle = '#3fe07a'; g.font = `34px ${FONT}`; g.fillText('+999%', 200, 176);
  // rising chart
  g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 2; for (let y = 240; y < 520; y += 50) { g.beginPath(); g.moveTo(70, y); g.lineTo(450, y); g.stroke(); }
  const pts: [number, number][] = [[70, 500], [120, 470], [160, 490], [210, 420], [250, 440], [300, 350], [340, 370], [390, 280], [450, 230]];
  g.beginPath(); g.moveTo(70, 520); for (const [x, y] of pts) g.lineTo(x, y); g.lineTo(450, 520); g.closePath(); g.fillStyle = 'rgba(63,224,122,.25)'; g.fill();
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineWidth = 10; g.strokeStyle = '#3fe07a'; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.moveTo(450, 230); g.lineTo(420, 236); g.lineTo(446, 258); g.closePath(); g.fillStyle = '#3fe07a'; g.fill();
  // withdraw box
  rrect(g, 70, 570, 380, 220, 26); fillInk(g, '#ffffff', 6);
  outlined(g, 'TARIK', 260, 618, 48, '#2f6fd0', '#ffffff', 0.02);
  const t = v ? 'Rp2.000.000.000' : 'Rp3.000.000.000'; outlined(g, t, 260, 690, fitFont(g, t, 60, 350), '#e2312b', '#ffffff', 0.02);
  rrect(g, 150, 726, 220, 48, 24); g.fillStyle = '#3fc85a'; g.fill(); outlined(g, 'BERHASIL', 260, 752, 30, '#ffffff', '#3fc85a', 0.02);
  return c; }
function note(g: G2, x: number, y: number, w: number, h: number, rot: number, col: string, t: string) { g.save(); g.translate(x, y); g.rotate(rot);
  rrect(g, -w / 2, -h / 2, w, h, 10); fillInk(g, col, 7);
  rrect(g, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 8); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.stroke();
  g.beginPath(); g.ellipse(-w * 0.18, 0, h * 0.24, h * 0.26, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.45)'; g.fill();
  outlined(g, t, w * 0.16, 0, fitFont(g, t, h * 0.42, w * 0.56), '#ffffff', INK, 0.16); g.restore(); }
function drawCash() { const [c, g] = cv(300, 160); g.clearRect(0, 0, 300, 160); note(g, 150, 80, 280, 140, 0, '#f0646e', '100RB'); return c; }
function drawBill(t: string, col: string) { const [c, g] = cv(420, 220); g.clearRect(0, 0, 420, 220); note(g, 210, 110, 396, 196, 0, col, t); return c; }
function drawBurst(t: string, fill: string, stroke: string, burst: string, w = 720, h = 420) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  g.beginPath(); const n = 14; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.66 : 0.98 - 0.08 * ((i * 7) % 3); g.lineTo(w / 2 + Math.cos(a) * r * w * 0.48, h / 2 + Math.sin(a) * r * h * 0.48); }
  g.closePath(); g.fillStyle = burst; g.fill(); ink(g, 10);
  const fs = fitFont(g, t, h * 0.34, w * 0.62); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.08); outlined(g, t, 0, 0, fs, fill, stroke, 0.22); g.restore(); return c; }
function drawText(t: string, fill: string, w = 760, h = 240) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  const fs = fitFont(g, t, h * 0.62, w * 0.92); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.06); outlined(g, t, 0, 0, fs, fill, INK, 0.24); g.restore(); return c; }
function drawQ() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 12);
  outlined(g, '?', 128, 136, 170, '#ffffff', INK, 0.14); return c; }
function drawProposal() { const [c, g] = cv(720, 860); g.clearRect(0, 0, 720, 860);
  rrect(g, 14, 14, 692, 832, 30); fillInk(g, '#2f6fd0', 12);   // open folder
  rrect(g, 52, 50, 616, 760, 16); fillInk(g, '#fffdf6', 8);
  g.strokeStyle = 'rgba(47,111,208,.18)'; g.lineWidth = 2; for (let y = 210; y < 790; y += 44) { g.beginPath(); g.moveTo(80, y); g.lineTo(640, y); g.stroke(); }
  outlined(g, 'PROPOSAL', 360, 112, fitFont(g, 'PROPOSAL', 86, 560), '#e2312b', INK, 0.12);
  outlined(g, 'NIKAH OPE', 360, 196, fitFont(g, 'NIKAH OPE', 78, 560), '#2f6fd0', INK, 0.12);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `38px ${FONT}`;
  g.fillText('Mohon sumbangan', 360, 290); g.fillText('SEIKHLASNYA', 360, 344);
  // a tiny ring + hearts
  g.beginPath(); g.arc(360, 470, 52, 0, 7); g.lineWidth = 16; g.strokeStyle = '#f2c230'; g.stroke(); g.beginPath(); g.arc(360, 470, 52, 0, 7); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(360, 406); g.lineTo(334, 380); g.lineTo(360, 352); g.lineTo(386, 380); g.closePath(); fillInk(g, '#9ae8ff', 4);
  rrect(g, 110, 580, 500, 90, 20); fillInk(g, '#ffe9a8', 5); outlined(g, '15rb / 20rb OK', 360, 626, fitFont(g, '15rb / 20rb OK', 46, 460), '#e2312b', '#ffe9a8', 0.02);
  outlined(g, 'TTD: OPE', 480, 740, 40, INK, '#fffdf6', 0.02);
  g.beginPath(); g.moveTo(560, 724); g.bezierCurveTo(600, 690, 640, 760, 610, 760); ink(g, 4);
  return c; }
function drawDog(v: number) { const [c, g] = cv(560, 560); g.clearRect(0, 0, 560, 560);
  for (const [x, y, r] of [[90, 520, 14], [130, 480, 22]] as const) { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, '#ffffff', 6); }
  g.beginPath(); g.ellipse(300, 250, 240, 220, 0, 0, 7); fillInk(g, '#ffffff', 10);
  if (v === 0) { // chihuahua: tiny fawn dog, huge ears, bulging eyes, trembling, pink collar
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(300 + s * 40, 170); g.lineTo(300 + s * 150, 70); g.lineTo(300 + s * 110, 220); g.closePath(); fillInk(g, '#e8b878', 8);
      g.beginPath(); g.moveTo(300 + s * 58, 178); g.lineTo(300 + s * 132, 100); g.lineTo(300 + s * 104, 206); g.closePath(); g.fillStyle = '#ffb0b8'; g.fill(); }
    g.beginPath(); g.ellipse(300, 345, 62, 54, 0, 0, 7); fillInk(g, '#e8b878', 7);   // small body
    for (const x of [262, 338]) { g.beginPath(); g.rect(x - 9, 380, 18, 40); fillInk(g, '#e8b878', 5); }
    g.beginPath(); g.ellipse(300, 230, 96, 82, 0, 0, 7); fillInk(g, '#f0c488', 8);   // apple head
    g.beginPath(); g.ellipse(300, 268, 40, 28, 0, 0, 7); g.fillStyle = '#fff0d8'; g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.arc(300 + s * 42, 218, 26, 0, 7); fillInk(g, '#ffffff', 6); g.beginPath(); g.arc(300 + s * 40, 222, 15, 0, 7); g.fillStyle = INK; g.fill();
      g.beginPath(); g.arc(300 + s * 36, 216, 5, 0, 7); g.fillStyle = '#ffffff'; g.fill(); }
    g.beginPath(); g.ellipse(300, 258, 11, 8, 0, 0, 7); g.fillStyle = INK; g.fill();
    g.beginPath(); g.moveTo(286, 276); g.quadraticCurveTo(300, 286, 314, 276); ink(g, 4);
    rrect(g, 252, 300, 96, 18, 9); fillInk(g, '#ff5f96', 4);
    g.lineWidth = 5; g.strokeStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(300 + s * 128, 300, 16, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6); g.stroke(); }   // shiver lines
    outlined(g, 'CHIHUAHUA?', 300, 450, fitFont(g, 'CHIHUAHUA?', 58, 400), '#7a5ae0', '#ffffff', 0.14);
  } else { // scrappy kampung dog
    g.beginPath(); g.ellipse(300, 290, 110, 70, 0, 0, 7); fillInk(g, '#c8935a', 7);
    g.beginPath(); g.arc(210, 220, 58, 0, 7); fillInk(g, '#d8a46a', 7);
    g.beginPath(); g.moveTo(176, 180); g.lineTo(166, 130); g.lineTo(200, 166); g.closePath(); fillInk(g, '#a8733a', 5); g.beginPath(); g.moveTo(236, 172); g.lineTo(250, 124); g.lineTo(256, 180); g.closePath(); fillInk(g, '#a8733a', 5);
    g.beginPath(); g.arc(196, 214, 7, 0, 7); g.arc(226, 214, 7, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(180, 240, 12, 9, 0, 0, 7); g.fill();
    for (const x of [230, 270, 340, 380]) { g.beginPath(); g.rect(x - 10, 330, 20, 60); fillInk(g, '#c8935a', 5); }
    g.beginPath(); g.moveTo(404, 270); g.quadraticCurveTo(460, 230, 450, 190); ink(g, 12);
    outlined(g, 'JAWA?', 300, 440, 64, '#e86a2a', '#ffffff', 0.14);
  }
  return c; }
function drawStamp(t: string) { const [c, g] = cv(560, 300); g.clearRect(0, 0, 560, 300);
  g.save(); g.translate(280, 150); g.rotate(-0.16); rrect(g, -250, -110, 500, 220, 30); g.lineWidth = 22; g.strokeStyle = '#e2312b'; g.stroke();
  rrect(g, -226, -88, 452, 176, 20); g.lineWidth = 7; g.stroke();
  outlined(g, t, 0, 6, fitFont(g, t, 150, 400), '#e2312b', '#ffffff', 0.06); g.restore(); return c; }
function drawStar() { const [c, g] = cv(128, 128); g.clearRect(0, 0, 128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,220,.95)'); v.addColorStop(0.3, 'rgba(255,240,160,.35)'); v.addColorStop(1, 'rgba(255,240,160,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#fffbe0'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 7 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); return c; }
function drawHeart() { const [c, g] = cv(200, 200); g.clearRect(0, 0, 200, 200); g.beginPath(); g.moveTo(100, 60); g.bezierCurveTo(70, 0, 0, 30, 30, 100); g.lineTo(100, 176); g.lineTo(170, 100); g.bezierCurveTo(200, 30, 130, 0, 100, 60); g.closePath(); fillInk(g, '#ff3d6f', 10);
  g.beginPath(); g.ellipse(62, 70, 16, 10, -0.6, 0, 7); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(); return c; }
function drawWind() { const [c, g] = cv(400, 160); g.clearRect(0, 0, 400, 160);
  for (const [y, l, r] of [[50, 300, 26], [110, 220, 20]] as const) { g.beginPath(); g.moveTo(20, y); g.lineTo(20 + l, y); g.arc(20 + l, y - r, r, Math.PI / 2, -Math.PI * 0.9, true); g.lineCap = 'round'; g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke(); }
  return c; }

export type KampungMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const card = (c: HTMLCanvasElement) => basic({map: clamp(c), alphaTest: 0.42, side: THREE.DoubleSide});
  const glowT = tx(drawGlow());
  const add = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({color: c, map: glowT, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const wallT = tx(drawWall(), 2, 1), tileT = tx(drawTiles(), 3, 2);
  const wallM = new Map<string, THREE.Material>(), roofM = new Map<string, THREE.Material>(), plain = new Map<string, THREE.Material>(), doorM = new Map<string, THREE.Material>();
  const memo = (m: Map<string, THREE.Material>, k: string, mk: () => THREE.Material) => { if (!m.has(k)) m.set(k, mk()); return m.get(k)!; };
  return {
    wall: (c: string) => memo(wallM, c, () => toon({map: wallT, color: c})), roof: (c: string) => memo(roofM, c, () => toon({map: tileT, color: c})),
    col: (c: string) => memo(plain, c, () => toon({color: c})), door: (c: string) => memo(doorM, c, () => toon({map: clamp(drawDoor(c))})),
    concrete: toon({map: tx(drawConcrete(), 12, 2), color: '#f2e6d2'}), dirt: toon({color: '#b89a6a'}), gutter: toon({color: '#3a4a4a'}), water: toon({color: '#4a6a5a'}),
    window: toon({map: clamp(drawWindow())}), plaza: toon({map: tx(drawPlaza(), 10, 6)}), sea: toon({map: tx(drawSea(), 8, 4)}), grass: toon({map: tx(drawGrass(), 12, 6)}),
    glass: toon({map: tx(drawGlass(), 1, 2)}), glass2: toon({map: tx(drawGlass(), 2, 3), color: '#c8e8ff'}),
    gangSign: null as THREE.Material | null, pikTex: null as THREE.Material | null, gateSign: null as THREE.Material | null,
    signMk: (t: string, bg: string, fg: string, border: string) => toon({map: clamp(drawSign(t, bg, fg, 1024, 256, border))}),
    rtSign: toon({map: clamp(drawSign('KETUA RT 05', '#ffffff', '#2f6fd0', 768, 192, '#2f6fd0'))}),
    warungSign: toon({map: clamp(drawSign('WARUNG', '#e2312b', '#ffffff', 768, 220, '#ffd23a'))}),
    tabby: toon({map: tx(drawTabby())}), catCream: toon({color: '#fff1dc'}), catFace: toon({map: clamp(drawCatFace()), alphaTest: 0.4, transparent: false}),
    collar: toon({color: '#e2312b'}), bell: toon({color: '#ffd23a'}), steel: toon({color: '#c8ccd6'}), steelDark: toon({color: '#8a8e9a'}),
    chickW: toon({color: '#f6f2ea'}), chickB: toon({color: '#c87a3a'}), comb: toon({color: '#e2312b'}), beak: toon({color: '#ffb02a'}),
    sparkleAdd: add('#fff2c0', 0.7), fountain: new THREE.MeshBasicMaterial({color: '#bfeaff', transparent: true, opacity: 0.75, toneMapped: false}),
    // fx
    tag: card(drawTag()), labels: [card(drawLabel('EKSPEKTASI', '#ffd23a', '#e2312b')), card(drawLabel('REALITA', '#3fc8b8', '#ffffff')), card(drawLabel('KENYATAANNYA...', '#ff5f96', '#ffffff'))],
    dream: card(drawDream()), phone: [card(drawPhone(0)), card(drawPhone(1))], cash: card(drawCash()),
    patungan: card(drawBurst('PATUNGAN', '#ffffff', INK, '#ff8a3d')), q: card(drawQ()), proposal: card(drawProposal()),
    bills: [card(drawBill('15RB', '#9a6ad8')), card(drawBill('20RB', '#3fb86a'))], dog: [card(drawDog(0)), card(drawDog(1))],
    meong: card(drawBurst('MEONG!', '#ffffff', INK, '#ff9a3a')),
    bursts: [card(drawBurst('WKWKWK', '#ffffff', INK, '#ff5f96')), card(drawBurst('HAHAHA', '#ffd23a', INK, '#7a5ae0')), card(drawText('WKWK', '#3fe0c8'))],
    asli: card(drawStamp('ASLI!')), star: new THREE.MeshBasicMaterial({map: tx(drawStar()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}),
    heart: card(drawHeart()), wind: card(drawWind()),
    _clamp: clamp,
  };
}
export const useKampungMats = () => useMemo(() => makeMats(), []);
const signCache = new Map<string, THREE.Material>();
function signMat(m: KampungMats, key: string, t: string, bg: string, fg: string, border: string) { const k = key + t; if (!signCache.has(k)) signCache.set(k, m.signMk(t, bg, fg, border)); return signCache.get(k)!; }

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number}> = ({p, r, h, m, rr, r3, seg = 16}) => (
  <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rr ?? r, r, h, seg]} /></mesh>);
const Ball: React.FC<{p: V3; r: number; m: THREE.Material; s?: V3}> = ({p, r, m, s}) => (
  <mesh position={p} scale={s ? [s[0] * r, s[1] * r, s[2] * r] : [r, r, r]} material={m} castShadow receiveShadow><sphereGeometry args={[1, 18, 12]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number}> = ({p, s, m, r, ro}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow renderOrder={ro}><planeGeometry args={s} /></mesh>);
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);
/** camera-facing (yaw only) card; nd slides it toward the camera along the view ray (same size on screen) */
const Bill: React.FC<{p: V3; m: THREE.Material; w: number; h: number; cam: THREE.Vector3; k?: number; ro?: number; rz?: number; nd?: number}> = ({p, m, w, h, cam, k = 1, ro = 30, rz = 0, nd = 0}) => {
  if (k <= 0.002) return null;
  let q = p, sc = 1;
  if (nd > 0) { const dx = cam.x - p[0], dy = cam.y - p[1], dz = cam.z - p[2], L = Math.hypot(dx, dy, dz), u = Math.min(nd, L * 0.5) / Math.max(1e-6, L); q = [p[0] + dx * u, p[1] + dy * u, p[2] + dz * u]; sc = 1 - u; }
  return <mesh position={q} rotation={[0, yawTo(cam, q), rz]} scale={[w * k * sc, h * k * sc, 1]} material={m} renderOrder={ro}><planeGeometry args={[1, 1]} /></mesh>;
};
/** gable roof (prism) over a w x d footprint, ridge along x */
const Roof: React.FC<{p: V3; w: number; d: number; h: number; m: THREE.Material}> = ({p, w, d, h, m}) => {
  const geo = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: w, bevelEnabled: false}); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); return g; }, [w, d, h]);
  return <mesh position={p} geometry={geo} material={m} castShadow receiveShadow />;
};

// ---------- pieces ----------
const House: React.FC<{m: KampungMats; i: number; open: number}> = ({m, i, open}) => {
  const H = HOUSES[i], z = GANG.zBack, D = 4, h = 2.7, dw = 0.9, dh = 2.0, dx = H.x + H.door;
  const winX = H.door >= 0 ? H.x - 1.0 : H.x + 1.0;
  return (<group>
    <Box p={[H.x, h / 2, z - D / 2]} s={[H.w - 0.08, h, D]} m={m.wall(H.col)} />
    <Box p={[H.x, 0.08, z + 0.5]} s={[H.w - 0.2, 0.16, 1.0]} m={m.col('#d8cfc0')} />   {/* teras step */}
    <Roof p={[H.x, h, z - D / 2]} w={H.w + 0.3} d={D + 1.4} h={1.2} m={m.roof(H.roof)} />
    <Box p={[H.x, h - 0.06, z + 0.02]} s={[H.w, 0.14, 0.08]} m={m.col(H.trim)} cast={false} />
    {/* door: hinge on the left edge, swings inward */}
    <Box p={[dx, dh / 2 + 0.06, z + 0.01]} s={[dw + 0.16, dh + 0.14, 0.04]} m={m.col('#2a1d1a')} cast={false} />
    <group position={[dx - dw / 2, 0.06, z + 0.04]} rotation={[0, -open * 1.5, 0]}>
      <mesh position={[dw / 2, dh / 2, 0]} material={m.door(H.trim === '#ffffff' ? '#8a4a2a' : H.trim)} castShadow><boxGeometry args={[dw, dh, 0.05]} /></mesh></group>
    {/* window with bars */}
    <Box p={[winX, 1.45, z + 0.02]} s={[1.24, 0.94, 0.05]} m={m.col(H.trim)} cast={false} />
    <mesh position={[winX, 1.45, z + 0.05]} material={m.window}><planeGeometry args={[1.1, 0.82]} /></mesh>
    {/* number plate */}
    <mesh position={[dx + 0.7 * (H.door >= 0 ? 1 : -1), 2.25, z + 0.05]} material={m.col('#2f4f8f')}><planeGeometry args={[0.3, 0.2]} /></mesh>
    {/* potted plants on the teras */}
    {[-1, 1].map((s) => { const px = H.x + s * (H.w / 2 - 0.35); return <group key={s} position={[px, 0.16, z + 0.55]}>
      <Cyl p={[0, 0.15, 0]} r={0.14} rr={0.18} h={0.3} m={m.col(s > 0 ? '#e86a2a' : '#2f8fd0')} />
      <Ball p={[0, 0.42, 0]} r={0.24} m={m.col('#2fae4a')} s={[1, 0.9, 1]} /><Ball p={[0.1, 0.55, 0.05]} r={0.14} m={m.col('#4ad05a')} /></group>; })}
  </group>);
};
const FrontHouse: React.FC<{m: KampungMats; i: number}> = ({m, i}) => {
  const H = FRONT[i], z = GANG.zFront, D = 4, h = 2.7;
  return (<group>
    <Box p={[H.x, h / 2, z + D / 2]} s={[H.w - 0.08, h, D]} m={m.wall(H.col)} />
    <Roof p={[H.x, h, z + D / 2]} w={H.w + 0.3} d={D + 1.4} h={1.2} m={m.roof(H.roof)} />
    <Box p={[H.x + 0.8, 1.05, z - 0.01]} s={[0.9, 2.0, 0.05]} m={m.col('#6a3a22')} cast={false} />
    <mesh position={[H.x - 0.9, 1.45, z - 0.04]} rotation={[0, Math.PI, 0]} material={m.window}><planeGeometry args={[1.1, 0.82]} /></mesh>
  </group>);
};
const Chicken: React.FC<{m: KampungMats; p: V3; ry: number; peck: number; run: number}> = ({m, p, ry, peck, run}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Ball p={[0, 0.24 + run * 0.04, 0]} r={0.16} m={m.chickW} s={[1.25, 1, 0.9]} />
    <Ball p={[-0.2, 0.32, 0]} r={0.08} m={m.chickB} s={[1, 1.4, 0.4]} />
    <group position={[0.16, 0.36, 0]} rotation={[0, 0, -peck * 0.9]}>
      <Ball p={[0.05, 0.08, 0]} r={0.075} m={m.chickW} />
      <Ball p={[0.06, 0.16, 0]} r={0.035} m={m.comb} s={[1.4, 1, 0.5]} />
      <mesh position={[0.13, 0.08, 0]} rotation={[0, 0, -Math.PI / 2]} material={m.beak}><coneGeometry args={[0.025, 0.06, 6]} /></mesh>
      <Ball p={[0.1, 0.02, 0]} r={0.02} m={m.comb} /></group>
    {[-0.04, 0.04].map((z, i) => <Cyl key={i} p={[0, 0.06, z]} r={0.01} h={0.14} m={m.beak} r3={[0, 0, Math.sin(run * 12 + i * 3) * 0.5 * run]} seg={5} />)}
  </group>);
const Palm: React.FC<{m: KampungMats; x: number; z: number; f: number; i: number}> = ({m, x, z, f, i}) => {
  const sway = Math.sin(f / 22 + i * 1.7) * 0.05, lean = (i % 2 ? 1 : -1) * 0.08;
  return (<group position={[x, 0, z]}><group rotation={[0, 0, lean]}><Cyl p={[0, 2.6, 0]} r={0.22} rr={0.14} h={5.2} m={m.col('#a8784a')} seg={10} />
    <group position={[0, 5.2, 0]} rotation={[0, i * 0.8, sway]}>
      {Array.from({length: 8}).map((_, k) => <group key={k} rotation={[0, (k / 8) * Math.PI * 2, 0]}><group rotation={[0, 0, -0.45 - 0.12 * (k % 2)]}>
        <Box p={[1.1, 0, 0]} s={[2.3, 0.06, 0.5]} m={m.col(k % 2 ? '#2fae4a' : '#4ad05a')} /></group></group>)}
      <Ball p={[0, -0.15, 0.12]} r={0.13} m={m.col('#8a5a2a')} /><Ball p={[0.14, -0.18, -0.1]} r={0.13} m={m.col('#8a5a2a')} /></group></group></group>);
};
const Moto: React.FC<{m: KampungMats; p: V3; ry: number; s?: number}> = ({m, p, ry, s = 1}) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    {[-0.62, 0.62].map((x) => <mesh key={x} position={[x, 0.3, 0]} material={m.col('#1e1c22')} castShadow><torusGeometry args={[0.25, 0.07, 8, 18]} /></mesh>)}
    <Box p={[0, 0.48, 0]} s={[1.0, 0.26, 0.26]} m={m.col('#e2312b')} />
    <Box p={[-0.2, 0.68, 0]} s={[0.66, 0.1, 0.3]} m={m.col('#2a2a30')} />
    <Box p={[0.5, 0.72, 0]} s={[0.2, 0.5, 0.22]} m={m.col('#e2312b')} r={[0, 0, -0.35]} />
    <Box p={[0.62, 1.0, 0]} s={[0.06, 0.06, 0.62]} m={m.col('#c8ccd6')} />
    <Ball p={[0.74, 0.86, 0]} r={0.08} m={m.col('#ffe9a8')} />
  </group>);
/** BALI penjor: a tall bamboo pole arching over at the top, a hanging tassel of yellow palm leaf, a little offering shelf */
const Penjor: React.FC<{m: KampungMats; p: V3; f: number}> = ({m, p, f}) => {
  const geo = useMemo(() => { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 5.2, 0), new THREE.Vector3(0.9, 4.6, 0.6));
    return new THREE.TubeGeometry(c, 24, 0.05, 6, false); }, []);
  const sw = Math.sin(f * 0.05) * 0.08;
  return (<group position={p}>
    <mesh geometry={geo} material={m.col('#e8c46a')} castShadow />
    <group position={[0.9, 4.6, 0.6]} rotation={[0, 0, sw]}>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0, -0.3 - i * 0.18, 0]} material={m.col(i % 2 ? '#ffe066' : '#f2b234')}><coneGeometry args={[0.16 - i * 0.015, 0.3, 6]} /></mesh>)}
      <Ball p={[0, -1.25, 0]} r={0.09} m={m.col('#e2312b')} />
    </group>
    {[1.2, 1.9, 2.6, 3.3].map((y, i) => <mesh key={y} position={[0, y, 0.06]} rotation={[0, 0, i % 2 ? 0.5 : -0.5]} material={m.col(i % 2 ? '#ffe066' : '#3fb86a')}><boxGeometry args={[0.36, 0.05, 0.02]} /></mesh>)}
    <Box p={[0, 1.0, 0.14]} s={[0.36, 0.04, 0.28]} m={m.col('#b88a4a')} />
    <Box p={[0, 1.08, 0.14]} s={[0.2, 0.1, 0.16]} m={m.col('#ff5f96')} />
  </group>);
};
/** wire / cable along a sagging curve */
const Wire: React.FC<{a: V3; b: V3; sag: number; m: THREE.Material; r?: number}> = ({a, b, sag, m, r = 0.018}) => {
  const geo = useMemo(() => { const mid = new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2);
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), mid, new THREE.Vector3(...b)); return new THREE.TubeGeometry(c, 20, r, 5, false); }, [a[0], a[1], a[2], b[0], b[1], b[2], sag, r]);
  return <mesh geometry={geo} material={m} />;
};
/** string of red-white triangle flags along a sagging line a -> b */
const Bunting: React.FC<{m: KampungMats; a: V3; b: V3}> = ({m, a, b}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mid = A.clone().add(B).multiplyScalar(0.5); mid.y -= 0.45;
  const c = new THREE.QuadraticBezierCurve3(A, mid, B), n = 12, yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  return (<><Wire a={a} b={b} sag={0.9} m={m.col('#e8e8e8')} r={0.008} />
    {Array.from({length: n}, (_, i) => { const p = c.getPoint((i + 0.5) / n); return <mesh key={i} position={[p.x, p.y - 0.12, p.z]} rotation={[0, yaw + Math.PI / 2, Math.PI]} material={m.col(i % 2 ? '#ffffff' : '#e2312b')}><coneGeometry args={[0.13, 0.26, 3]} /></mesh>; })}</>);
};
const Letters: React.FC<{m: KampungMats; t: string; p: V3; h: number; f: number}> = ({m, t, p, h, f}) => {
  // giant 3D block letters from boxes (P, I, K and a fallback block); white faces, gold sides
  const W = h * 0.62, th = h * 0.2, dpt = 0.6, gap = h * 0.22, mat = m.col('#ffffff'), gold = m.col('#f2c230');
  const parts: Record<string, [number, number, number, number, number][]> = {   // [cx, cy, w, h, rot] in letter units (0..W, 0..h)
    P: [[th / 2, h / 2, th, h, 0], [W / 2, h - th / 2, W, th, 0], [W / 2, h * 0.5, W, th, 0], [W - th / 2, h * 0.75, th, h * 0.5, 0]],
    I: [[th / 2, h / 2, th, h, 0]],
    K: [[th / 2, h / 2, th, h, 0], [W * 0.55, h * 0.72, th, h * 0.62, -0.72], [W * 0.55, h * 0.28, th, h * 0.62, 0.72]],
  };
  const widths = [...t].map((ch) => ch === 'I' ? th : W), total = widths.reduce((a, b) => a + b, 0) + gap * (t.length - 1);
  let x = -total / 2;
  return (<group position={p}>
    <Box p={[0, 0.25, 0]} s={[total + 1.2, 0.5, dpt + 0.8]} m={gold} />
    {[...t].map((ch, i) => { const x0 = x; x += widths[i] + gap; const ps = parts[ch] ?? [[W / 2, h / 2, W, h, 0]];
      return <group key={i} position={[x0, 0.5 + 0.02 * Math.sin(f * 0.05 + i), 0]}>{ps.map(([cx, cy, w, hh, r], k) => <group key={k}>
        <Box p={[cx, cy, 0]} s={[w, hh, dpt]} r={[0, 0, r]} m={mat} />
        <Box p={[cx, cy, -0.06]} s={[w + 0.12, hh + 0.12, dpt]} r={[0, 0, r]} m={gold} cast={false} /></group>)}</group>; })}
  </group>);
};
const Tower: React.FC<{m: KampungMats; p: V3; w: number; h: number; d: number; alt?: boolean}> = ({m, p, w, h, d, alt}) => (
  <group position={p}><Box p={[0, h / 2, 0]} s={[w, h, d]} m={alt ? m.glass2 : m.glass} cast={false} />
    <Box p={[0, h + 0.4, 0]} s={[w * 0.7, 0.8, d * 0.7]} m={m.col('#e8eef6')} cast={false} /></group>);
export const CAT_S = 1.4;
/** orange tabby, faces +x in local space (ry = -PI/2 faces +z, the camera side); sits upright or walks */
const Cat: React.FC<{m: KampungMats; c: CatP; f: number}> = ({m, c, f}) => {
  const sit = c.sit ?? true, w = c.walk ?? 0, tail = c.tail ?? Math.sin(f * 0.12) * 0.4, step = Math.sin(f * 0.5) * w;
  return (<group position={c.p} rotation={[0, c.ry, 0]} scale={CAT_S}>
    {sit ? <>
      <Ball p={[-0.02, 0.17, 0]} r={0.16} m={m.tabby} s={[1.0, 1.15, 0.95]} />
      <Ball p={[0.06, 0.14, 0]} r={0.1} m={m.catCream} s={[0.8, 1.1, 0.9]} />
      {[-0.06, 0.06].map((z) => <Ball key={z} p={[0.1, 0.04, z]} r={0.045} m={m.catCream} s={[1.4, 0.8, 1]} />)}
    </> : <>
      <Ball p={[0, 0.24, 0]} r={0.15} m={m.tabby} s={[1.6, 0.9, 0.9]} />
      {[[0.14, 0.07], [0.14, -0.07], [-0.14, 0.07], [-0.14, -0.07]].map(([x, z], i) => <Cyl key={i} p={[x + (i % 2 ? step : -step) * 0.06, 0.1, z]} r={0.035} h={0.2} m={m.tabby} seg={6} />)}
    </>}
    {/* head */}
    <group position={sit ? [0.04, 0.42, 0] : [0.26, 0.36, 0]}>
      <Ball p={[0, 0, 0]} r={0.12} m={m.tabby} s={[0.95, 0.9, 1.05]} />
      {[-1, 1].map((s) => <mesh key={s} position={[0, 0.1, s * 0.07]} rotation={[s * 0.35, 0, 0]} material={m.tabby} castShadow><coneGeometry args={[0.045, 0.09, 4]} /></mesh>)}
      <mesh position={[0.117, -0.005, 0]} rotation={[0, Math.PI / 2, 0]} material={m.catFace}><planeGeometry args={[0.2, 0.2]} /></mesh>
      {/* collar + bell */}
      <mesh position={[-0.01, -0.1, 0]} rotation={[0, 0, Math.PI / 2 - 0.3]} material={m.collar}><torusGeometry args={[0.075, 0.018, 6, 18]} /></mesh>
      <Ball p={[0.07, -0.14, 0]} r={0.025} m={m.bell} />
    </group>
    {/* tail */}
    <group position={sit ? [-0.16, 0.06, 0] : [-0.22, 0.3, 0]} rotation={[tail * 0.3, 0, sit ? 0.2 : 0.9 + tail * 0.3]}>
      <Cyl p={[0, 0.14, 0]} r={0.03} rr={0.022} h={0.28} m={m.tabby} r3={[0, 0, 0.2]} seg={6} />
      <Ball p={[0.03, 0.29, 0]} r={0.03} m={m.tabby} /></group>
  </group>);
};
/** collar position of a cat in world space */
export function catCollar(c: CatP): V3 {
  const sit = c.sit ?? true, lx = (sit ? 0.11 : 0.33) * CAT_S, ly = (sit ? 0.3 : 0.24) * CAT_S;
  return [c.p[0] + Math.cos(c.ry) * lx, c.p[1] + ly, c.p[2] - Math.sin(c.ry) * lx];
}
const Chain: React.FC<{m: KampungMats; a: V3; b: V3}> = ({m, a, b}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), sag = Math.max(0.05, 0.35 * L), n = Math.max(6, Math.round(L / 0.055));
  const mid = A.clone().add(B).multiplyScalar(0.5); mid.y -= sag;
  const curve = new THREE.QuadraticBezierCurve3(A, mid, B), up = new THREE.Vector3(0, 1, 0);
  return (<>{Array.from({length: n}, (_, i) => { const t = (i + 0.5) / n, p = curve.getPoint(t), d = curve.getTangent(t).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(up, d); const e = new THREE.Euler().setFromQuaternion(q); const r2 = new THREE.Quaternion().setFromAxisAngle(d, i % 2 ? Math.PI / 2 : 0);
    const qq = r2.multiply(q); return <mesh key={i} position={p} quaternion={qq} material={i % 2 ? m.steel : m.steelDark} scale={[1, 1.5, 1]}><torusGeometry args={[0.022, 0.0075, 5, 10]} /></mesh>; })}</>);
};

/** gangOnly (OBOR 2026-12-21): skip the PIK waterfront and the estate gate (their towers peeked over the alley's far end) */
export const KampungSet: React.FC<{m: KampungMats; f: number; st: KampungState; cam: THREE.Vector3; gangOnly?: boolean}> = ({m, f, st, cam, gangOnly}) => {
  const inGang = cam.x > GANG.x0 - 14 && cam.x < GANG.x1 + 6, showFront = inGang && cam.z < GANG.zFront - 0.2;
  const gang = signMat(m, 'g', st.gangText, '#2f8f5a', '#ffffff', '#ffd23a'), gate = signMat(m, 'a', st.gateText, '#163a4a', '#ffe9a8', '#f2c230');
  return (<>
    {/* ================= GANG ================= */}
    <Plane p={[11, 0, 0.2]} s={[60, 6.4]} m={m.concrete} r={FLOOR} />
    <Plane p={[11, -0.01, 12]} s={[70, 18]} m={m.dirt} r={FLOOR} />
    <Plane p={[11, -0.01, -16]} s={[70, 22]} m={m.dirt} r={FLOOR} />
    {/* gutter + low wall on the front edge */}
    <Box p={[11, -0.05, 3.55]} s={[48, 0.1, 0.5]} m={m.gutter} cast={false} />
    <Plane p={[11, -0.04, 3.55]} s={[48, 0.4]} m={m.water} r={FLOOR} />
    <Box p={[11, 0.22, 3.9]} s={[48, 0.44, 0.18]} m={m.col('#e8dccc')} />
    {HOUSES.map((_, i) => <House key={i} m={m} i={i} open={st.doors[i] ?? 0} />)}
    {/* back-row filler houses at the ends */}
    <Box p={[-10.2, 1.35, -5]} s={[4.2, 2.7, 4]} m={m.wall('#ffa0c8')} /><Roof p={[-10.2, 2.7, -5]} w={4.5} d={5.4} h={1.2} m={m.roof('#a83a2a')} />
    {showFront && FRONT.map((_, i) => <FrontHouse key={i} m={m} i={i} />)}
    {/* gapura */}
    <group position={[GAPURA_X, 0, 0.3]}>
      {[-2.9, 3.4].map((z) => <group key={z}><Box p={[0, 1.7, z]} s={[0.5, 3.4, 0.5]} m={m.col('#ffffff')} />
        {[0.4, 1.2, 2.0, 2.8].map((y) => <Box key={y} p={[0, y, z]} s={[0.52, 0.3, 0.52]} m={m.col('#e2312b')} cast={false} />)}
        <Ball p={[0, 3.55, z]} r={0.22} m={m.col('#ffd23a')} /></group>)}
      <Box p={[0, 3.3, 0.25]} s={[0.4, 0.8, 6.8]} m={m.col('#e2312b')} />
      {[1, -1].map((s) => <mesh key={s} position={[s * 0.21, 3.3, 0.25]} rotation={[0, s * Math.PI / 2, 0]} material={gang}><planeGeometry args={[5.4, 0.7]} /></mesh>)}
      {[-1.6, 0, 1.6].map((z, i) => <mesh key={i} position={[0.24, 2.7, z + 0.25]} material={m.col(i % 2 ? '#ffffff' : '#e2312b')} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.16, 0.3, 3]} /></mesh>)}
    </group>
    {/* laundry line by Ope's house */}
    <group>
      <Cyl p={[0.9, 1.1, -2.4]} r={0.035} h={2.2} m={m.col('#8a8e9a')} /><Cyl p={[5.9, 1.1, -2.4]} r={0.035} h={2.2} m={m.col('#8a8e9a')} />
      <Wire a={[0.9, 2.1, -2.4]} b={[5.9, 2.1, -2.4]} sag={0.12} m={m.col('#e8e8e8')} r={0.01} />
      {[['#ff5f96', 1.5], ['#ffd23a', 2.2], ['#3fa8ff', 3.0], ['#ffffff', 4.4], ['#7a5ae0', 5.2]].map(([c, x], i) => { const sw = Math.sin(f * 0.08 + i) * 0.08, xx = x as number, yy = 2.1 - 0.1 * Math.sin(((xx - 0.9) / 5) * Math.PI);
        return <group key={i} position={[xx, yy, -2.4]} rotation={[sw, 0, 0]}><mesh position={[0, -0.28, 0]} material={m.col(c as string)} castShadow><boxGeometry args={[i === 3 ? 0.5 : 0.42, 0.52, 0.02]} /></mesh></group>; })}
    </group>
    {/* electric poles + cables */}
    {[-6.5, 9.5, 25].map((x) => <group key={x}><Cyl p={[x, 3.5, 3.4]} r={0.09} rr={0.07} h={7} m={m.col('#8a8e9a')} /><Box p={[x, 6.6, 3.4]} s={[0.1, 0.1, 1.2]} m={m.col('#5a5e6a')} /></group>)}
    {[[-6.5, 9.5], [9.5, 25]].map(([a, b], i) => <group key={i}>{[-0.45, 0, 0.45].map((dz, k) => <Wire key={k} a={[a, 6.6, 3.4 + dz]} b={[b, 6.6, 3.4 + dz]} sag={0.7 + k * 0.25} m={m.col('#1e1c22')} r={0.014} />)}</group>)}
    <Wire a={[9.5, 6.4, 3.4]} b={[3.4, 2.75, -3.0]} sag={0.5} m={m.col('#1e1c22')} r={0.012} />
    {/* red-white bunting across the alley (eaves -> poles) */}
    {[-6.5, 9.5, 25].map((x) => <Bunting key={x} m={m} a={[x - 1.4, 2.75, GANG.zBack + 0.1]} b={[x, 3.7, 3.4]} />)}
    {[[-3.6, 'b'], [8.6, 'g'], [19.6, 'b']].map(([x, c], i) => <group key={i} position={[x as number, 0, GANG.zBack + 0.45]}>
      <Cyl p={[0, 0.42, 0]} r={0.3} h={0.84} m={m.col(c === 'b' ? '#2f8fe8' : '#3fb86a')} /><Cyl p={[0, 0.85, 0]} r={0.31} h={0.04} m={m.col('#1e5aa8')} /></group>)}
    <group position={[10.4, 0, 1.9]}><Cyl p={[0, 0.16, 0]} r={0.16} rr={0.2} h={0.32} m={m.col('#ff8a3d')} /><Cyl p={[0, 0.25, 0.4]} r={0.2} rr={0.24} h={0.5} m={m.col('#ff5f96')} /></group>
    {/* motorbike, Pak RT sign, warung, plastic chair */}
    {st.moto.vis !== false && <Moto m={m} p={st.moto.p} ry={st.moto.ry} s={st.moto.s} />}
    {st.penjor && <Penjor m={m} p={st.penjor} f={f} />}
    <group position={[HOUSES[RT_HOUSE].x - 1.3, 0, GANG.zBack + 0.15]}><Cyl p={[0, 0.8, 0]} r={0.03} h={1.6} m={m.col('#5a5e6a')} />
      <mesh position={[0, 1.7, 0.03]} material={m.rtSign}><planeGeometry args={[0.9, 0.24]} /></mesh></group>
    <group position={[WARUNG_X, 0, -3]}>
      <Box p={[0, 1.35, -2]} s={[4.2, 2.7, 4]} m={m.wall('#ffe066')} /><Roof p={[0, 2.7, -2]} w={4.5} d={5.4} h={1.2} m={m.roof('#c8482a')} />
      <Box p={[0, 0.5, 0.45]} s={[3.2, 1.0, 0.9]} m={m.col('#2f8fd0')} />
      <Box p={[0, 2.3, 0.9]} s={[3.8, 0.08, 1.8]} m={m.col('#e2312b')} r={[0.12, 0, 0]} />
      <mesh position={[0, 2.55, 0.05]} material={m.warungSign}><planeGeometry args={[2.0, 0.55]} /></mesh>
      {[-1.4, -0.9, -0.4, 0.4, 0.9, 1.4].map((x, i) => <Box key={x} p={[x, 1.75, 0.6]} s={[0.14, 0.9, 0.02]} m={m.col(['#ff5f96', '#ffd23a', '#3fc8b8', '#ff8a3d', '#7a5ae0', '#3fb86a'][i])} cast={false} />)}
      {[-1, -0.3, 0.4, 1.1].map((x, i) => <Box key={x} p={[x, 1.1, 0.45]} s={[0.4, 0.2, 0.4]} m={m.col(['#ffd23a', '#e2312b', '#ffffff', '#3fa8ff'][i])} />)}
    </group>
    <group position={CHAIR} rotation={[0, -0.3, 0]}>
      <Box p={[0, 0.44, 0]} s={[0.46, 0.05, 0.44]} m={m.col('#e2312b')} />
      <Box p={[0, 0.72, -0.2]} s={[0.46, 0.5, 0.04]} m={m.col('#e2312b')} r={[-0.12, 0, 0]} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} p={[a * 0.2, 0.21, b * 0.19]} s={[0.04, 0.44, 0.04]} m={m.col('#c8282a')} r={[b * 0.08, 0, -a * 0.08]} />)}
    </group>
    {/* chickens */}
    {CHICKS.map(([x, z, k], i) => { const fl = st.chickFlee, run = fl * (1 + k * 0.2), px = x + Math.sin(f * 0.02 + k) * 0.3 + fl * (2 + k) * (k % 2 ? 1 : -1), pz = z + fl * 0.8;
      const peck = fl > 0.01 ? 0 : Math.pow(Math.max(0, Math.sin(f * 0.22 + k * 1.3)), 6);
      return <Chicken key={i} m={m} p={[px, Math.abs(Math.sin(f * 0.6 + k)) * 0.12 * fl, pz]} ry={fl > 0.01 ? (k % 2 ? 0 : Math.PI) : Math.sin(f * 0.015 + k * 2) * 1.5 + k} peck={peck} run={run} />; })}
    {/* cat + chain */}
    {st.cat && st.cat.vis !== false && <Cat m={m} c={st.cat} f={f} />}
    {st.chain && (st.chain.b || st.cat) && <Chain m={m} a={st.chain.a} b={st.chain.b ?? catCollar(st.cat!)} />}
    {/* proposal folder */}
    {st.folder && st.folder.k > 0.01 && <group position={st.folder.p} rotation={[0, st.folder.ry, 0.15]} scale={st.folder.k}>
      <Box p={[0, 0, 0]} s={[0.3, 0.4, 0.03]} m={m.col('#2f6fd0')} /><mesh position={[0, 0.04, 0.017]} material={m.col('#ffffff')}><planeGeometry args={[0.2, 0.1]} /></mesh></group>}

    {/* ================= PIK ================= */}
    {!gangOnly && <group>
      <Plane p={[PIK_X, 0, 4]} s={[50, 22]} m={m.plaza} r={FLOOR} />
      <Plane p={[PIK_X, -0.02, -30]} s={[140, 48]} m={m.sea} r={FLOOR} />
      <Box p={[PIK_X, 0.15, -7.1]} s={[50, 0.3, 0.3]} m={m.col('#ffffff')} />
      {Array.from({length: 13}, (_, i) => <Cyl key={i} p={[PIK_X - 24 + i * 4, 0.55, -7.1]} r={0.06} h={0.8} m={m.col('#f2c230')} />)}
      <Letters m={m} t={st.pikText} p={[PIK_X, 0, -3.2]} h={3.8} f={f} />
      {PIK_PALMS.map(([x, z], i) => <Palm key={i} m={m} x={PIK_X + x} z={z} f={f} i={i} />)}
      {[[-30, -60, 8, 46, 8], [-20, -66, 9, 62, 9], [-10, -58, 7, 38, 7, 1], [2, -70, 10, 74, 10], [14, -60, 8, 50, 8, 1], [26, -66, 9, 58, 9], [36, -58, 7, 40, 7, 1], [-40, -64, 9, 52, 9, 1]].map(([x, z, w, h, d, a], i) =>
        <Tower key={i} m={m} p={[PIK_X + x, 0, z]} w={w} h={h} d={d} alt={!!a} />)}
      {/* yachts */}
      {[[-8, -18, 0], [10, -24, 1]].map(([x, z, i]) => <group key={i} position={[PIK_X + x + Math.sin(f * 0.01 + i) * 0.4, Math.sin(f * 0.05 + i) * 0.05, z]}>
        <Box p={[0, 0.4, 0]} s={[6, 0.8, 1.8]} m={m.col('#ffffff')} /><Box p={[-0.4, 1.1, 0]} s={[3.2, 0.6, 1.4]} m={m.col('#e8eef6')} /><Box p={[-0.4, 1.12, 0.71]} s={[2.8, 0.25, 0.02]} m={m.col('#1e2a4a')} cast={false} /></group>)}
      {/* lamp posts */}
      {[-15, -5, 5, 15].map((x) => <group key={x} position={[PIK_X + x, 0, 1.5]}><Cyl p={[0, 1.6, 0]} r={0.06} h={3.2} m={m.col('#2a2a30')} /><Ball p={[0, 3.3, 0]} r={0.2} m={m.col('#fff2c0')} /></group>)}
    </group>}

    {/* ================= ESTATE GATE ================= */}
    {!gangOnly && <group>
      <Plane p={[GATE_X, 0, 2]} s={[44, 24]} m={m.grass} r={FLOOR} />
      <Plane p={[GATE_X, 0.01, 4]} s={[8, 20]} m={m.plaza} r={FLOOR} ro={1} />
      {[-1, 1].map((s) => <group key={s} position={[GATE_X + s * 4.6, 0, -2]}>
        <Box p={[0, 3, 0]} s={[1.3, 6, 1.3]} m={m.col('#f4ead6')} /><Box p={[0, 6.2, 0]} s={[1.6, 0.4, 1.6]} m={m.col('#f2c230')} /><Ball p={[0, 6.8, 0]} r={0.45} m={m.col('#f2c230')} />
        <Box p={[0, 0.3, 0]} s={[1.6, 0.6, 1.6]} m={m.col('#c8b898')} />
        <Box p={[s * 4.5, 1.2, 0]} s={[6, 2.4, 0.5]} m={m.col('#f4ead6')} /><Box p={[s * 4.5, 2.5, 0]} s={[6.2, 0.2, 0.7]} m={m.col('#f2c230')} /></group>)}
      <Box p={[GATE_X, 5.1, -2]} s={[9.4, 1.3, 0.7]} m={m.col('#163a4a')} />
      <mesh position={[GATE_X, 5.1, -1.64]} material={gate}><planeGeometry args={[8.6, 1.1]} /></mesh>
      {/* gold gate leaves (closed) */}
      {[-1, 1].map((s) => <group key={s} position={[GATE_X + s * 1.95, 0, -2]}>{Array.from({length: 9}, (_, i) => <Cyl key={i} p={[(i - 4) * 0.42, 1.4, 0]} r={0.04} h={2.8} m={m.col('#f2c230')} seg={6} />)}
        <Box p={[0, 2.75, 0]} s={[3.8, 0.12, 0.1]} m={m.col('#f2c230')} /><Box p={[0, 0.3, 0]} s={[3.8, 0.1, 0.1]} m={m.col('#f2c230')} /></group>)}
      {/* fountain */}
      <group position={[GATE_X, 0, 6]}><Cyl p={[0, 0.25, 0]} r={2} h={0.5} m={m.col('#f4ead6')} /><Cyl p={[0, 0.46, 0]} r={1.8} h={0.1} m={m.col('#3fa8e8')} />
        <Cyl p={[0, 0.9, 0]} r={0.2} h={1.2} m={m.col('#f4ead6')} /><Cyl p={[0, 1.55, 0]} r={0.7} rr={0.3} h={0.2} m={m.col('#f4ead6')} />
        <mesh position={[0, 2.0 + 0.05 * Math.sin(f * 0.3), 0]} material={m.fountain}><coneGeometry args={[0.5, 0.9, 12, 1, true]} /></mesh></group>
      {[[-6.5, 4], [6.5, 4]].map(([x, z], i) => <group key={i} position={[GATE_X + x, 0, z]}>{[-1, 0, 1].map((k) => <Ball key={k} p={[k * 0.7, 0.3, 0]} r={0.35} m={m.col(['#ff5f96', '#ffd23a', '#ff8a3d'][k + 1])} />)}</group>)}
      {GATE_PALMS.map(([x, z], i) => <Palm key={i} m={m} x={GATE_X + x - 80} z={z} f={f} i={i + 3} />)}
      {[[-22, -60, 8, 40, 8], [-6, -70, 10, 56, 10, 1], [12, -62, 8, 46, 8], [28, -72, 9, 60, 9, 1]].map(([x, z, w, h, d, a], i) => <Tower key={i} m={m} p={[GATE_X + x, 0, z]} w={w} h={h} d={d} alt={!!a} />)}
    </group>}

    {/* ================= FX ================= */}
    <Bill p={st.tag.p} m={m.tag} w={0.9 * (st.tag.s ?? 1)} h={0.42 * (st.tag.s ?? 1)} cam={cam} k={st.tag.k} rz={st.tag.rz ?? 0} ro={40} />
    {st.label.k > 0.002 && <Bill p={st.label.p} m={m.labels[st.label.v ?? 0]} w={1.6 * (st.label.s ?? 1)} h={0.39 * (st.label.s ?? 1)} cam={cam} k={st.label.k} rz={st.label.rz ?? 0} ro={42} />}
    <Bill p={st.dream.p} m={m.dream} w={1.3 * (st.dream.s ?? 1)} h={1.04 * (st.dream.s ?? 1)} cam={cam} k={st.dream.k} rz={st.dream.rz ?? 0} />
    {st.phone.k > 0.002 && <Bill p={st.phone.p} m={m.phone[st.phone.v ?? 0]} w={0.52 * (st.phone.s ?? 1)} h={0.9 * (st.phone.s ?? 1)} cam={cam} k={st.phone.k} rz={st.phone.rz ?? 0} />}
    {st.cash.map((c, i) => <Bill key={'c' + i} p={c.p} m={m.cash} w={0.3 * (c.s ?? 1)} h={0.16 * (c.s ?? 1)} cam={cam} k={c.k} rz={c.rz ?? 0} />)}
    <Bill p={st.patungan.p} m={m.patungan} w={1.0 * (st.patungan.s ?? 1)} h={0.58 * (st.patungan.s ?? 1)} cam={cam} k={st.patungan.k} rz={st.patungan.rz ?? 0} />
    {st.q.map((q, i) => <Bill key={'q' + i} p={q.p} m={m.q} w={0.22 * (q.s ?? 1)} h={0.22 * (q.s ?? 1)} cam={cam} k={q.k} rz={q.rz ?? 0} nd={0.4} />)}
    <Bill p={st.proposal.p} m={m.proposal} w={0.6 * (st.proposal.s ?? 1)} h={0.717 * (st.proposal.s ?? 1)} cam={cam} k={st.proposal.k} rz={st.proposal.rz ?? 0} />
    {st.bills.map((b, i) => <Bill key={'b' + i} p={b.p} m={m.bills[b.v ?? 0]} w={0.42 * (b.s ?? 1)} h={0.22 * (b.s ?? 1)} cam={cam} k={b.k} rz={b.rz ?? 0} nd={0.3} />)}
    {st.dog.map((d, i) => <Bill key={'d' + i} p={d.p} m={m.dog[d.v ?? 0]} w={0.62 * (d.s ?? 1)} h={0.62 * (d.s ?? 1)} cam={cam} k={d.k} rz={d.rz ?? 0} />)}
    <Bill p={st.meong.p} m={m.meong} w={0.8 * (st.meong.s ?? 1)} h={0.47 * (st.meong.s ?? 1)} cam={cam} k={st.meong.k} rz={st.meong.rz ?? 0} ro={44} />
    {st.bursts.map((b, i) => <Bill key={'w' + i} p={b.p} m={m.bursts[b.v ?? 0]} w={(b.v === 2 ? 0.7 : 0.72) * (b.s ?? 1)} h={(b.v === 2 ? 0.22 : 0.42) * (b.s ?? 1)} cam={cam} k={b.k} rz={b.rz ?? 0} />)}
    {st.asli.map((a, i) => <Bill key={'a' + i} p={a.p} m={m.asli} w={0.6 * (a.s ?? 1)} h={0.32 * (a.s ?? 1)} cam={cam} k={a.k} rz={a.rz ?? 0} ro={46} />)}
    {st.sparks.map((t, i) => <Bill key={'s' + i} p={t.p} m={m.star} w={0.3 * (t.s ?? 1)} h={0.3 * (t.s ?? 1)} cam={cam} k={t.k} rz={t.rz ?? 0} ro={45} nd={0.3} />)}
    {st.hearts.map((t, i) => <Bill key={'h' + i} p={t.p} m={m.heart} w={0.2 * (t.s ?? 1)} h={0.2 * (t.s ?? 1)} cam={cam} k={t.k} rz={t.rz ?? 0} />)}
    {st.wind.map((t, i) => <Bill key={'n' + i} p={t.p} m={m.wind} w={0.5 * (t.s ?? 1)} h={0.2 * (t.s ?? 1)} cam={cam} k={t.k} rz={t.rz ?? 0} />)}
  </>);
};

type B = [number, number, number, number, number, number, string];
/** checker boxes: house rows, gapura pillars, poles, the luxury letters / gate columns / fountain */
export function kampungSolids(): B[] {
  const out: B[] = HOUSES.map((H, i): B => [H.x - H.w / 2, H.x + H.w / 2, 0, 3.9, GANG.zBack - 4, GANG.zBack, `house ${i}`]);
  out.push([GAPURA_X - 0.25, GAPURA_X + 0.25, 0, 3.6, -2.85, -2.35, 'gapura pillar back'], [GAPURA_X - 0.25, GAPURA_X + 0.25, 0, 3.6, 3.45, 3.95, 'gapura pillar front']);
  out.push([WARUNG_X - 2.1, WARUNG_X + 2.1, 0, 3.9, -7, -3, 'warung'], [WARUNG_X - 1.6, WARUNG_X + 1.6, 0, 1.0, -3, -2.1, 'warung counter']);
  for (const x of [-6.5, 9.5, 25]) out.push([x - 0.1, x + 0.1, 0, 7, 3.3, 3.5, `pole ${x}`]);
  out.push([GANG.x0, GANG.x1, 0, 0.44, 3.8, 4.0, 'front wall']);
  out.push([PIK_X - 6, PIK_X + 6, 0, 3.8, -3.6, -2.8, 'PIK letters']);
  for (const s of [-1, 1]) out.push([GATE_X + s * 4.6 - 0.65, GATE_X + s * 4.6 + 0.65, 0, 6.5, -2.65, -1.35, `gate column ${s}`]);
  out.push([GATE_X - 2, GATE_X + 2, 0, 0.5, 4, 8, 'fountain']);
  return out;
}
export const kampungLogicSolids = (): B[] => kampungSolids();
