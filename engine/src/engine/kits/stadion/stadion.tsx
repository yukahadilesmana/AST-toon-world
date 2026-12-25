// ENGINE kit "stadion" (CINE, 2026-12-20): an open-air football stadium at maghrib (just after sunset). Made for "Messi dipanggil
// pulang magrib". Calm, real colours: natural turf, concrete, a muted crowd, a dusk sky; no real brands, federations or tournament marks.
//   PITCH   turf with mowing stripes; the near penalty area at real proportions scaled by S (0.76) so ~1.45 m toon players fit a
//           real-looking goal; penalty spot at the origin, goal line z = GOAL_Z, goal + net, the arc, touchlines, corner flags, the far half.
//   BOARDS  pitch-side ad boards behind the goal (red SEGAR, like the reference ambience) and along both touchlines (generic words).
//   STANDS  a four-sided bowl, two tiers per side with a painted crowd (mostly sky-blue / white fans, a red away block behind the left
//           touchline), concrete fronts, roof canopies with floodlight strips, a big screen above the back-left corner (ARG 0-0 EGY).
//   SKY     a maghrib dome following the camera: deep blue overhead -> violet -> an orange glow at the horizon toward the set sun (+x,
//           the cinegold sun side), thin lit clouds and a young crescent moon above the glow.
//   BALL    a football (StadState.ball).
//   FX      camera-facing comic cards (FxItem), toned for the film look: ?, the voice bubble with the mother's face, soft pink sound waves,
//           music notes, the PERATURAN rulebook, a grey ? cloud, a clock face + hour / minute hands (rotate with rz), the MAGRIB label,
//           sweat, sparkles and a soft dream glow.
// Ground y = 0. All story state comes in StadState (a pure function of the frame, set in stage.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {Overlay} from '../../render/overlay';
import type {V3} from '../../core/clock';

// ---------- layout ----------
export const S = 0.76;
export const GOAL_Z = -11 * S;                                   // goal line; the penalty spot is the origin
export const GOAL_W = 3.66 * S, GOAL_H = 2.44 * S, NET_D = 1.45;  // half width, crossbar height, net depth
export const BOX = {hw: 20.16 * S, z1: GOAL_Z + 16.5 * S};      // penalty area: x +-hw, z GOAL_Z .. z1
export const SIX = {hw: 9.16 * S, z1: GOAL_Z + 5.5 * S};
export const ARC_R = 9.15 * S;
export const TOUCH_X = 34 * S;
export const FAR_Z = GOAL_Z + 105 * S, HALF_Z = GOAL_Z + 52.5 * S;
export const BOARD_Z = GOAL_Z - 4.2, BOARD_X = TOUCH_X + 2.8, BOARD_FAR = FAR_Z + 4.2, BOARD_H = 0.72;
export const STAND = {back: BOARD_Z - 2.4, side: BOARD_X + 2.4, far: BOARD_FAR + 2.4};
export const PEN: V3 = [0, 0, 0];
/** the touchline spot where Messi imagines his mother calling him home */
export const MOM_SPOT: V3 = [TOUCH_X + 1.1, 0, 2.6];
/** the big screen hangs under the back stand's roof fascia, left of the goal, angled a little toward the pitch */
export const SCREEN = {p: [-20, 23.3, STAND.back - 9.7] as V3, ry: 0.25, w: 12, h: 5.6};

export type FxId = 'q' | 'voice' | 'wave' | 'notes' | 'book' | 'greyq' | 'clockFace' | 'hourHand' | 'minHand' | 'magrib' | 'sweat' | 'shine' | 'glow' | 'excl';
export const FX_SIZE: Record<FxId, [number, number]> = {
  q: [0.42, 0.42], voice: [0.95, 0.78], wave: [0.62, 0.5], notes: [0.5, 0.42], book: [0.52, 0.4], greyq: [0.8, 0.6],
  clockFace: [1.0, 1.0], hourHand: [1.0, 1.0], minHand: [1.0, 1.0], magrib: [1.3, 0.5], sweat: [0.09, 0.13], shine: [0.3, 0.3], glow: [2.4, 2.4], excl: [0.3, 0.42],
};
export type FxItem = {id: FxId; p: V3; k: number; s?: number; rz?: number; ro?: number; behind?: boolean; fl?: boolean};
export type StadState = {ball: V3 | null; fx: FxItem[]};
export const STAD0 = (): StadState => ({ball: [0, 0.085, 0], fx: []});

// ---------- canvas helpers ----------
let SS = 1;
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.round(w * SS); c.height = Math.round(h * SS); const g = c.getContext('2d')!; if (SS !== 1) g.scale(SS, SS); return [c, g] as const; };
const hi = <T,>(s: number, draw: () => T): T => { const o = SS; SS = s; try { return draw(); } finally { SS = o; } };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#1d1916', FONT = '"Archivo Black", Impact, sans-serif', UI = '"Inter", "DejaVu Sans", Arial, sans-serif';
let seed = 71; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
function rrect(g: G2, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function outlined(g: G2, t: string, x: number, y: number, fs: number, fill: string, stroke: string, lw = 0.2, font = FONT) { g.font = `${fs}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = fs * lw; g.strokeStyle = stroke; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); }
function ink(g: G2, w: number) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
function fillInk(g: G2, col: string, w: number) { g.fillStyle = col; g.fill(); ink(g, w); }
function soft(g: G2, x: number, y: number, rx: number, ry: number, rgb: string, a: number) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx); const v = g.createRadialGradient(0, 0, 0, 0, 0, rx); v.addColorStop(0, `rgba(${rgb},${a})`); v.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = v; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); }
function speckle(g: G2, x0: number, y0: number, w: number, h: number, n: number, a: number, s0 = 1, s1 = 2.5) {
  for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${a * rnd()})` : `rgba(0,0,0,${a * rnd()})`; const s = s0 + rnd() * (s1 - s0); g.fillRect(x0 + rnd() * w, y0 + rnd() * h, s, s); } }
function heartPath(g: G2, x: number, y: number, s: number) { g.beginPath(); g.moveTo(x, y + 0.35 * s); g.bezierCurveTo(x - 0.6 * s, y - 0.05 * s, x - 0.45 * s, y - 0.55 * s, x, y - 0.25 * s); g.bezierCurveTo(x + 0.45 * s, y - 0.55 * s, x + 0.6 * s, y - 0.05 * s, x, y + 0.35 * s); g.closePath(); }
function crescent(g: G2, x: number, y: number, r: number, col: string, ang = -0.6) {
  const [c2, g2] = cv(Math.ceil(r * 2.6), Math.ceil(r * 2.6)); const o = r * 1.3;
  g2.beginPath(); g2.arc(o, o, r, 0, 7); g2.fillStyle = col; g2.fill();
  g2.globalCompositeOperation = 'destination-out'; g2.beginPath(); g2.arc(o + Math.cos(ang) * r * 0.55, o + Math.sin(ang) * r * 0.55, r * 0.92, 0, 7); g2.fill();
  g.drawImage(c2, x - o, y - o, r * 2.6, r * 2.6);
}

// ---------- textures ----------
/** maghrib sky (equirect, row 0 = zenith, row H/2 = horizon, u 0.5 = +x): the glow sits toward the cinegold sun (u ~0.45) */
const SUN_U = 0.446;
function drawSky() { const W = 2048, H = 1024, [c, g] = cv(W, H), s0 = seed; seed = 909;
  const v = g.createLinearGradient(0, 0, 0, H / 2);
  v.addColorStop(0, '#1f2747'); v.addColorStop(0.3, '#34406c'); v.addColorStop(0.52, '#5c5786'); v.addColorStop(0.7, '#9a7590'); v.addColorStop(0.86, '#cf8f80'); v.addColorStop(1, '#e3a679');
  g.fillStyle = v; g.fillRect(0, 0, W, H / 2 + 2); g.fillStyle = '#c98f78'; g.fillRect(0, H / 2, W, H / 2);
  for (const du of [-1, 0, 1]) {   // the afterglow toward the set sun (wraps around u)
    const x = (SUN_U + du) * W;
    soft(g, x, H / 2, W * 0.34, H * 0.3, '236,150,92', 0.7); soft(g, x, H / 2, W * 0.16, H * 0.14, '255,196,128', 0.8); soft(g, x, H / 2 - 10, W * 0.55, H * 0.42, '214,128,118', 0.3);
  }
  for (let i = 0; i < 26; i++) {   // thin stratus clouds, lit pink-orange from below near the glow
    const u = rnd(), y = H * (0.2 + rnd() * 0.24), d = Math.min(Math.abs(u - SUN_U), 1 - Math.abs(u - SUN_U)), lit = Math.max(0, 1 - d * 3.2);
    const col = lit > 0.05 ? `${Math.round(150 + 100 * lit)},${Math.round(110 + 60 * lit)},${Math.round(130 - 20 * lit)}` : '92,86,124';
    soft(g, u * W, y, 90 + rnd() * 220, 6 + rnd() * 10, col, 0.28 + 0.4 * lit);
  }
  for (let i = 0; i < 60; i++) { const y = rnd() * H * 0.28; g.fillStyle = `rgba(255,250,235,${0.25 + rnd() * 0.5})`; g.fillRect(rnd() * W, y, 1.6, 1.6); }   // first stars high up
  soft(g, (SUN_U - 0.06) * W, H * 0.25, 60, 60, '255,240,210', 0.18); crescent(g, (SUN_U - 0.06) * W, H * 0.25, 16, '#f6edd2', 0.5);   // the young crescent moon (above the stand roofs)
  seed = s0; return c; }
function drawGrass() { const [c, g] = cv(256, 256), s0 = seed; seed = 41;
  g.fillStyle = '#4d7339'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#577f41'; g.fillRect(0, 128, 256, 128);   // two mowing stripes
  for (let i = 0; i < 2600; i++) { const y = rnd() * 256, x = rnd() * 256, d = y < 128 ? 0 : 1; g.fillStyle = `rgba(${d ? '38,64,30' : '104,140,76'},${0.12 + rnd() * 0.18})`; g.fillRect(x, y, 1, 2 + rnd() * 3); }
  speckle(g, 0, 0, 256, 256, 900, 0.06); seed = s0; return c; }
function drawConcrete(tone = '#8e8a84') { const [c, g] = cv(256, 256), s0 = seed; seed = 5; g.fillStyle = tone; g.fillRect(0, 0, 256, 256); speckle(g, 0, 0, 256, 256, 1400, 0.07);
  for (let i = 0; i < 6; i++) soft(g, rnd() * 256, rnd() * 256, 40 + rnd() * 60, 20 + rnd() * 40, '40,36,32', 0.08); seed = s0; return c; }
/** the painted crowd: rows of small toon fans on dark seats (sky-blue / white striped shirts, white, navy; away = red / black), some arms up */
function drawCrowd(away: boolean, sd: number) { const W = 1024, H = 512, [c, g] = cv(W, H), s0 = seed; seed = sd;
  g.fillStyle = '#2c2a30'; g.fillRect(0, 0, W, H);
  const rows = 11, rh = H / rows;
  for (let r = 0; r < rows; r++) {
    const y0 = r * rh; g.fillStyle = '#3a3840'; g.fillRect(0, y0 + rh * 0.78, W, rh * 0.22);   // seat backs
    for (let x = 6 + rnd() * 10; x < W; x += 20 + rnd() * 10) {
      if (rnd() < 0.05) continue;   // an empty seat now and then
      const p = rnd(), w = 15 + rnd() * 4, bh = rh * 0.42, by = y0 + rh * 0.36 + rnd() * 3, up = rnd() < 0.22;
      let a = '#e8e7e2', b: string | null = null;
      if (away) { a = p < 0.6 ? '#b23a3c' : p < 0.85 ? '#24232a' : '#e8e7e2'; }
      else { if (p < 0.5) { a = '#e8e7e2'; b = '#86b2d6'; } else if (p < 0.72) a = '#86b2d6'; else if (p < 0.86) a = '#e8e7e2'; else if (p < 0.94) a = '#2c3a5a'; else a = '#5a4a8a'; }
      rrect(g, x - w / 2, by, w, bh, 5); g.fillStyle = a; g.fill();
      if (b) { g.save(); rrect(g, x - w / 2, by, w, bh, 5); g.clip(); g.fillStyle = b; for (const dx of [-w * 0.28, w * 0.12]) g.fillRect(x + dx, by, w * 0.18, bh); g.restore(); }
      g.lineWidth = 1.6; g.strokeStyle = 'rgba(20,16,20,.7)'; rrect(g, x - w / 2, by, w, bh, 5); g.stroke();
      if (up) { g.strokeStyle = '#2a2428'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - w / 2 + 2, by + 4); g.lineTo(x - w / 2 - 3, by - rh * 0.28); g.moveTo(x + w / 2 - 2, by + 4); g.lineTo(x + w / 2 + 3, by - rh * 0.28); g.stroke(); }
      const hr = 6.2 + rnd() * 1.2, hy = by - hr * 0.6; g.beginPath(); g.arc(x, hy, hr, 0, 7); g.fillStyle = ['#efe6dc', '#e6d2bf', '#dcc0a2', '#c9a27e'][Math.floor(rnd() * 4)]; g.fill(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(20,16,20,.75)'; g.stroke();
      if (rnd() < 0.55) { g.beginPath(); g.arc(x, hy - hr * 0.35, hr * 0.92, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = hr * 0.7; g.strokeStyle = ['#2a1e18', '#4a3424', '#1a1616', '#8a6a44'][Math.floor(rnd() * 4)]; g.stroke(); }
    }
    if (rnd() < 0.35) {   // a waved flag over the row
      const fx = rnd() * W, fy = y0 + rh * 0.1, fw = 70 + rnd() * 50, fh = rh * 0.55;
      const cols = away ? ['#b23a3c', '#eeeeea', '#1f1e24'] : ['#86b2d6', '#eeeeea', '#86b2d6'];
      cols.forEach((cc, i) => { g.fillStyle = cc; g.fillRect(fx, fy + (fh / 3) * i, fw, fh / 3 + 0.5); });
      if (!away) { g.beginPath(); g.arc(fx + fw / 2, fy + fh / 2, fh * 0.09, 0, 7); g.fillStyle = '#d8b24a'; g.fill(); }
      g.lineWidth = 1.4; g.strokeStyle = 'rgba(20,16,20,.55)'; g.strokeRect(fx, fy, fw, fh);
    }
  }
  g.fillStyle = 'rgba(16,14,22,.18)'; g.fillRect(0, 0, W, H); seed = s0; return c; }
/** pitch-side ad board strip: generic words, no brands. kind 0 = red SEGAR (behind the goal), 1 = mixed side boards */
function drawBoards(kind: number) { const W = 2048, H = 96, [c, g] = cv(W, H);
  const seg = (x: number, w: number, bg: string, fg: string, t: string, wave = false) => {
    g.fillStyle = bg; g.fillRect(x, 0, w, H); if (wave) { g.beginPath(); g.moveTo(x, H * 0.72); g.bezierCurveTo(x + w * 0.3, H * 0.45, x + w * 0.6, H * 0.98, x + w, H * 0.62); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke(); }
    g.save(); g.translate(x + w / 2, H * 0.47); g.transform(1, 0, -0.18, 1, 0, 0); g.font = `italic 800 ${Math.round(H * 0.56)}px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(t, 0, 0); g.restore();
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + w - 3, 0, 3, H); };
  if (kind === 0) for (let i = 0; i < 4; i++) seg(i * 512, 512, '#b52a2c', '#f6f1ea', 'SEGAR', true);
  else { const L: [string, string, string][] = [['#1f2c4a', '#e9eef6', 'SEPAK BOLA'], ['#b52a2c', '#f6f1ea', 'SEGAR'], ['#2d5a3e', '#eef2e8', 'HIJAU'], ['#d8b24a', '#1f1c18', 'KOPI']];
    for (let i = 0; i < 4; i++) seg(i * 512, 512, L[i][0], L[i][1], L[i][2], i === 1); }
  g.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1);   // LED rows
  return c; }
function drawRibbon() { const W = 2048, H = 64, [c, g] = cv(W, H); g.fillStyle = '#141820'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 8; i++) { g.font = `italic 800 34px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = i % 2 ? '#7aaed8' : '#e9e6dc'; g.fillText(i % 2 ? 'ARGENTINA  vs  MESIR' : 'SELAMAT DATANG', i * 256 + 128, 33); }
  return c; }
function drawNet() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.strokeStyle = 'rgba(246,246,242,.85)'; g.lineWidth = 3;
  for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } return c; }
function drawScreen() { const W = 1024, H = 470, [c, g] = cv(W, H); g.fillStyle = '#0d1018'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1a2234'; g.fillRect(16, 16, W - 32, H - 32);
  outlined(g, 'ARG', 210, 180, 104, '#e9eef6', '#0d1018', 0.04); outlined(g, '0 - 0', 512, 180, 104, '#f2d27a', '#0d1018', 0.04); outlined(g, 'EGY', 814, 180, 104, '#e9eef6', '#0d1018', 0.04);
  g.fillStyle = '#7aaed8'; g.fillRect(120, 262, 180, 12); g.fillStyle = '#c22a2e'; g.fillRect(724, 262, 180, 12);
  g.font = `800 64px ${UI}`; g.textAlign = 'center'; g.fillStyle = '#e9e6dc'; g.fillText('PENALTI', 512, 370);
  return c; }
/** a football: white with black pentagons, as an equirect map for a sphere */
function drawBall() { const W = 512, H = 256, [c, g] = cv(W, H); g.fillStyle = '#f4f3ee'; g.fillRect(0, 0, W, H);
  const pent = (x: number, y: number, r: number, sx = 1) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566; g.lineTo(x + Math.cos(a) * r * sx, y + Math.sin(a) * r); } g.closePath(); g.fillStyle = '#1e1c20'; g.fill(); };
  pent(W / 2, 10, 22, 4); pent(W / 2, H - 10, 22, 4);
  for (let i = 0; i < 5; i++) { pent((i + 0.0) * W / 5 + 20, H * 0.35, 20, 1.3); pent((i + 0.5) * W / 5 + 20, H * 0.65, 20, 1.3); }
  g.strokeStyle = 'rgba(30,28,32,.35)'; g.lineWidth = 2; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(i * W / 10, 0); g.lineTo(i * W / 10 + 25, H); g.stroke(); }
  return c; }

// ---------- FX cards ----------
const FXC = {cream: '#f4efe4', gold: '#d8b24a', pink: '#e892a8', pinkL: '#f6c8d4', grey: '#9a9aa2', greyL: '#c9c9cf', red: '#c23a34', navy: '#2c3a5a'};
function drawQ() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fillStyle = FXC.gold; g.fill(); ink(g, 12); outlined(g, '?', 128, 136, 170, '#f4f0e6', INK, 0.14); return c; }
function drawExcl() { const [c, g] = cv(180, 252); g.clearRect(0, 0, 180, 252); outlined(g, '!', 90, 130, 220, '#f4f0e6', INK, 0.12); return c; }
/** the mother's face as the card draws her: white ball head, ash-blonde wavy hair, warm smile */
function momFace(g: G2, x: number, y: number, r: number) {
  g.beginPath(); g.ellipse(x, y + r * 0.18, r * 1.32, r * 1.18, 0, Math.PI * 0.95, Math.PI * 2.05); g.lineTo(x + r * 1.3, y + r * 0.95); g.quadraticCurveTo(x + r * 1.1, y + r * 1.25, x + r * 0.8, y + r * 1.05); g.lineTo(x - r * 0.8, y + r * 1.05); g.quadraticCurveTo(x - r * 1.1, y + r * 1.25, x - r * 1.3, y + r * 0.95); g.closePath();
  fillInk(g, '#d2b784', r * 0.08);
  g.beginPath(); g.ellipse(x, y + r * 0.12, r * 0.9, r * 0.95, 0, 0, 7); fillInk(g, '#f6efe8', r * 0.08);
  g.beginPath(); g.moveTo(x - r * 0.95, y - r * 0.2); g.quadraticCurveTo(x - r * 0.2, y - r * 1.05, x + r * 0.95, y - r * 0.35); g.quadraticCurveTo(x + r * 0.7, y - r * 1.0, x, y - r * 1.05); g.quadraticCurveTo(x - r * 0.8, y - r * 1.0, x - r * 0.95, y - r * 0.2); g.closePath(); fillInk(g, '#d2b784', r * 0.07);
  g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * 0.3, y + r * 0.05, r * 0.08, r * 0.11, 0, 0, 7); g.fill(); }
  g.beginPath(); g.arc(x, y + r * 0.35, r * 0.28, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = r * 0.08; g.strokeStyle = INK; g.stroke();
  g.fillStyle = 'rgba(230,140,150,.45)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * 0.55, y + r * 0.32, r * 0.14, r * 0.09, 0, 0, 7); g.fill(); }
}
function drawVoice() { const W = 560, H = 460, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  g.beginPath(); g.ellipse(W * 0.54, H * 0.44, W * 0.42, H * 0.38, 0, 0, 7); g.moveTo(W * 0.2, H * 0.62); g.lineTo(W * 0.06, H * 0.95); g.lineTo(W * 0.34, H * 0.74); fillInk(g, FXC.cream, 10);
  g.beginPath(); g.ellipse(W * 0.54, H * 0.44, W * 0.42 - 5, H * 0.38 - 5, 0, 0, 7); g.fillStyle = FXC.cream; g.fill();
  momFace(g, W * 0.5, H * 0.45, 92);
  g.strokeStyle = FXC.pink; g.lineWidth = 9; g.lineCap = 'round'; for (const r of [40, 66]) { g.beginPath(); g.arc(W * 0.66, H * 0.42, r, -0.6, 0.6); g.stroke(); }
  heartPath(g, W * 0.86, H * 0.2, 46); fillInk(g, FXC.pink, 6);
  return c; }
function drawWave() { const [c, g] = cv(400, 320); g.clearRect(0, 0, 400, 320); g.lineCap = 'round';
  for (const [r, a] of [[70, 1], [120, 0.85], [170, 0.65]] as [number, number][]) { g.beginPath(); g.arc(40, 160, r, -0.7, 0.7); g.lineWidth = 22; g.strokeStyle = INK; g.globalAlpha = a; g.stroke(); g.lineWidth = 13; g.strokeStyle = FXC.pinkL; g.stroke(); }
  g.globalAlpha = 1; heartPath(g, 300, 70, 44); fillInk(g, FXC.pink, 6); return c; }
function drawNotes() { const [c, g] = cv(320, 280); g.clearRect(0, 0, 320, 280);
  const note = (x: number, y: number, s: number, dbl = false) => {
    g.beginPath(); g.ellipse(x, y, 24 * s, 17 * s, -0.4, 0, 7); fillInk(g, FXC.cream, 7 * s);
    g.beginPath(); g.moveTo(x + 20 * s, y - 6 * s); g.lineTo(x + 20 * s, y - 100 * s); g.lineWidth = 9 * s; g.strokeStyle = INK; g.stroke();
    if (dbl) { g.beginPath(); g.ellipse(x + 80 * s, y - 14 * s, 24 * s, 17 * s, -0.4, 0, 7); fillInk(g, FXC.cream, 7 * s); g.beginPath(); g.moveTo(x + 100 * s, y - 20 * s); g.lineTo(x + 100 * s, y - 112 * s); g.stroke(); g.beginPath(); g.moveTo(x + 20 * s, y - 100 * s); g.lineTo(x + 100 * s, y - 112 * s); g.lineWidth = 16 * s; g.stroke(); }
    else { g.beginPath(); g.moveTo(x + 20 * s, y - 100 * s); g.quadraticCurveTo(x + 60 * s, y - 80 * s, x + 50 * s, y - 50 * s); g.lineWidth = 8 * s; g.stroke(); } };
  note(60, 230, 1, true); note(230, 150, 0.8); return c; }
function drawBook() { const W = 520, H = 400, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  g.save(); g.translate(W / 2, H / 2); g.rotate(-0.06);
  rrect(g, -220, -150, 440, 300, 16); fillInk(g, '#2e4d73', 10); rrect(g, -200, -130, 400, 260, 10); g.lineWidth = 4; g.strokeStyle = '#d8b24a'; g.stroke();
  g.fillStyle = '#1f3552'; g.fillRect(-220, -150, 34, 300);
  outlined(g, 'PERATURAN', 14, -40, 58, '#f2e8cc', INK, 0.1); g.font = `700 34px ${UI}`; g.textAlign = 'center'; g.fillStyle = '#d8c690'; g.fillText('SEPAK BOLA', 14, 30);
  g.beginPath(); g.arc(14, 92, 22, 0, 7); g.fillStyle = '#f2e8cc'; g.fill(); g.restore(); return c; }
function drawGreyQ() { const W = 600, H = 450, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  g.beginPath(); for (const [x, y, r] of [[170, 250, 110], [300, 190, 135], [430, 250, 110], [240, 300, 95], [370, 305, 95]] as [number, number, number][]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); }
  g.fillStyle = '#8e8e96'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.beginPath(); for (const [x, y, r] of [[170, 250, 104], [300, 190, 129], [430, 250, 104], [240, 300, 89], [370, 305, 89]] as [number, number, number][]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fillStyle = '#9d9da5'; g.fill();
  outlined(g, '?', 300, 250, 190, '#d6d6dc', INK, 0.12); return c; }
function drawClockFace() { const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512);
  g.beginPath(); g.arc(256, 256, 236, 0, 7); fillInk(g, '#efe8d8', 14); g.beginPath(); g.arc(256, 256, 214, 0, 7); g.lineWidth = 6; g.strokeStyle = '#c9b98e'; g.stroke();
  for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + i * Math.PI / 6; g.beginPath(); g.moveTo(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); g.lineTo(256 + Math.cos(a) * (i % 3 ? 170 : 150), 256 + Math.sin(a) * (i % 3 ? 170 : 150)); g.lineWidth = i % 3 ? 8 : 16; g.strokeStyle = INK; g.stroke(); }
  for (const [n, i] of [['5', 5], ['7', 7]] as [string, number][]) { const a = -Math.PI / 2 + i * Math.PI / 6; outlined(g, n, 256 + Math.cos(a) * 118, 262 + Math.sin(a) * 118, 64, '#c2552f', INK, 0.08); }
  return c; }
function drawHand(len: number, w: number) { const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512);
  g.beginPath(); g.moveTo(256 - w / 2, 270); g.lineTo(256 - w * 0.2, 256 - len); g.lineTo(256 + w * 0.2, 256 - len); g.lineTo(256 + w / 2, 270); g.closePath(); fillInk(g, '#2a2626', 6);
  g.beginPath(); g.arc(256, 256, w * 0.9, 0, 7); fillInk(g, '#c2552f', 6); return c; }
function drawMagrib() { const W = 780, H = 300, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  rrect(g, 20, 40, W - 40, H - 80, 40); fillInk(g, '#2b3156', 12);
  crescent(g, 120, H / 2, 62, '#f2dfa4', 0.45);
  outlined(g, 'MAGRIB', W / 2 + 50, H / 2 + 6, 120, '#f2dfa4', INK, 0.08); return c; }
function drawSweat() { const [c, g] = cv(64, 88); g.clearRect(0, 0, 64, 88); g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(58, 48, 50, 64); g.quadraticCurveTo(32, 84, 14, 64); g.quadraticCurveTo(6, 48, 32, 4); g.closePath(); fillInk(g, '#bfe0ef', 5); return c; }
function drawShine() { const [c, g] = cv(200, 200); g.clearRect(0, 0, 200, 200); g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 22 : 92; g.lineTo(100 + Math.cos(a) * r, 100 + Math.sin(a) * r); } g.closePath(); fillInk(g, '#fff6d8', 6); return c; }
function drawGlow() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); const v = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  v.addColorStop(0, 'rgba(255,236,206,.65)'); v.addColorStop(0.45, 'rgba(255,214,176,.22)'); v.addColorStop(1, 'rgba(255,214,176,0)'); g.fillStyle = v; g.fillRect(0, 0, 256, 256); return c; }

// ---------- materials ----------
export type StadMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const fxm = (c: HTMLCanvasElement, top = true) => basic({map: clamp(c), transparent: true, depthWrite: false, depthTest: !top, side: THREE.DoubleSide});
  const card = (s: number, draw: () => HTMLCanvasElement, top = true) => fxm(hi(s, draw), top);
  const plain = new Map<string, THREE.Material>(), memo = (k: string, mk: () => THREE.Material) => { if (!plain.has(k)) plain.set(k, mk()); return plain.get(k)!; };
  const grassC = drawGrass(), concC = drawConcrete(), crowdA = [drawCrowd(false, 11), drawCrowd(false, 23)], crowdB = drawCrowd(true, 37);
  const fx: Record<FxId, THREE.Material> = {
    q: card(3, drawQ), voice: card(2.5, drawVoice), wave: card(2.5, drawWave), notes: card(2.5, drawNotes), book: card(2.5, drawBook), greyq: card(2.5, drawGreyQ),
    clockFace: card(2, drawClockFace), hourHand: card(2, () => drawHand(120, 34)), minHand: card(2, () => drawHand(185, 22)), magrib: card(2.5, drawMagrib),
    sweat: card(3, drawSweat), shine: card(2, drawShine), excl: card(3, drawExcl),
    glow: new THREE.MeshBasicMaterial({map: tx(drawGlow()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}),
  };
  const pitchW = 2 * BOARD_X + 6, pitchL = BOARD_FAR - BOARD_Z + 6;
  return {
    col: (c: string) => memo(c, () => toon({color: c})), colD: (c: string) => memo('d' + c, () => toon({color: c, side: THREE.DoubleSide})), glow: (c: string) => memo('e' + c, () => basic({color: c})),
    sky: basic({map: clamp(hi(1, drawSky)), side: THREE.BackSide, depthWrite: false}),
    grass: toon({map: tx(grassC, 1, pitchL / (2 * 5.5 * S))}), pitchW, pitchL,
    line: toon({color: '#e6e6de'}), post: toon({color: '#f2f2ee'}, 1),
    net: basic({map: tx(drawNet(), 6, 3), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: true, fog: true}),
    netSide: basic({map: tx(drawNet(), 2, 3), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: true, fog: true}),
    boardGoal: toon({map: tx(hi(1, () => drawBoards(0)), 3, 1)}), boardSide: toon({map: tx(hi(1, () => drawBoards(1)), 6, 1)}),
    conc: (len: number, h: number) => memo('c' + len + ':' + h, () => toon({map: tx(concC, len / 8, h / 8)})),
    crowd: (i: number, len: number, rep: number) => memo('cr' + i + ':' + len, () => toon({map: tx(i === 2 ? crowdB : crowdA[i], len / 18, rep)})),
    ribbon: (len: number) => memo('rb' + len, () => basic({map: tx(drawRibbon(), len / 60, 1), toneMapped: true, fog: true})),
    lamp: basic({color: '#fff4dc'}), lampGlow: new THREE.MeshBasicMaterial({map: tx(drawGlow()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, color: '#fff1d8'}),
    screen: basic({map: clamp(hi(1, drawScreen)), toneMapped: true, fog: true}), ball: toon({map: clamp(drawBall())}),
    flag: toon({color: '#e6c34a', side: THREE.DoubleSide}),
    fx,
  };
}
export const useStadionMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const G_BOX = new THREE.BoxGeometry(1, 1, 1), G_PLANE = new THREE.PlaneGeometry(1, 1), G_BALL = new THREE.SphereGeometry(1, 24, 16);
const G_CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh geometry={G_BOX} position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow />);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; r3?: V3}> = ({p, r, h, m, r3}) => (
  <mesh geometry={G_CYL} position={p} rotation={r3} scale={[r, h, r]} material={m} castShadow receiveShadow />);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number; cast?: boolean}> = ({p, s, m, r, ro, cast = false}) => (
  <mesh geometry={G_PLANE} position={p} rotation={r} scale={[s[0], s[1], 1]} material={m} receiveShadow castShadow={cast} renderOrder={ro} />);
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);

// ---------- pitch ----------
const LW = 0.12 * S, LY = 0.006;
/** a white line from (x0, z0) to (x1, z1) */
const Line: React.FC<{m: StadMats; a: [number, number]; b: [number, number]}> = ({m, a, b}) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
  return <mesh geometry={G_PLANE} position={[(a[0] + b[0]) / 2, LY, (a[1] + b[1]) / 2]} rotation={[-Math.PI / 2, 0, Math.atan2(dz, dx)]} scale={[L + LW, LW, 1]} material={m.line} receiveShadow />;
};
const Arc: React.FC<{m: StadMats; c: [number, number]; r: number; a0: number; a1: number}> = ({m, c, r, a0, a1}) => (
  <mesh position={[c[0], LY, c[1]]} rotation={FLOOR} material={m.line} receiveShadow><ringGeometry args={[r - LW / 2, r + LW / 2, 64, 1, a0, a1 - a0]} /></mesh>);
const Pitch: React.FC<{m: StadMats}> = ({m}) => {
  const zMid = (BOARD_Z + BOARD_FAR) / 2, aA = Math.acos((BOX.z1) / ARC_R);   // the arc outside the box (z > BOX.z1)
  return (<group>
    <Plane p={[0, 0, zMid]} s={[m.pitchW, m.pitchL]} m={m.grass} r={FLOOR} />
    <Line m={m} a={[-TOUCH_X, GOAL_Z]} b={[TOUCH_X, GOAL_Z]} /><Line m={m} a={[-TOUCH_X, FAR_Z]} b={[TOUCH_X, FAR_Z]} />
    <Line m={m} a={[-TOUCH_X, GOAL_Z]} b={[-TOUCH_X, FAR_Z]} /><Line m={m} a={[TOUCH_X, GOAL_Z]} b={[TOUCH_X, FAR_Z]} />
    <Line m={m} a={[-TOUCH_X, HALF_Z]} b={[TOUCH_X, HALF_Z]} /><Arc m={m} c={[0, HALF_Z]} r={ARC_R} a0={0} a1={Math.PI * 2} />
    {[GOAL_Z, FAR_Z].map((gz, k) => { const d = k ? -1 : 1; return (<group key={k}>
      <Line m={m} a={[-BOX.hw, gz]} b={[-BOX.hw, gz + d * 16.5 * S]} /><Line m={m} a={[BOX.hw, gz]} b={[BOX.hw, gz + d * 16.5 * S]} /><Line m={m} a={[-BOX.hw, gz + d * 16.5 * S]} b={[BOX.hw, gz + d * 16.5 * S]} />
      <Line m={m} a={[-SIX.hw, gz]} b={[-SIX.hw, gz + d * 5.5 * S]} /><Line m={m} a={[SIX.hw, gz]} b={[SIX.hw, gz + d * 5.5 * S]} /><Line m={m} a={[-SIX.hw, gz + d * 5.5 * S]} b={[SIX.hw, gz + d * 5.5 * S]} />
      <mesh position={[0, LY, gz + d * 11 * S]} rotation={FLOOR} material={m.line}><circleGeometry args={[0.11, 20]} /></mesh></group>); })}
    {/* the D: ring angles are measured from +x toward -y of the floor plane, which is +z in the world after the -90 deg x rotation */}
    <mesh position={[0, LY, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.line} receiveShadow><ringGeometry args={[ARC_R - LW / 2, ARC_R + LW / 2, 64, 1, Math.PI / 2 - (Math.PI / 2 - aA), 2 * (Math.PI / 2 - aA)]} /></mesh>
    <mesh position={[0, LY, FAR_Z - 11 * S]} rotation={FLOOR} material={m.line} receiveShadow><ringGeometry args={[ARC_R - LW / 2, ARC_R + LW / 2, 64, 1, Math.PI / 2 - (Math.PI / 2 - aA), 2 * (Math.PI / 2 - aA)]} /></mesh>
    {[[-TOUCH_X, GOAL_Z], [TOUCH_X, GOAL_Z], [-TOUCH_X, FAR_Z], [TOUCH_X, FAR_Z]].map(([x, z], i) => (<group key={i} position={[x, 0, z]}>
      <Cyl p={[0, 0.6, 0]} r={0.02} h={1.2} m={m.col('#ece9e0')} /><mesh position={[0.17, 1.08, 0]} material={m.flag} castShadow><planeGeometry args={[0.34, 0.24]} /></mesh></group>))}
  </group>);
};
/** goal at the goal line z = gz (d = +1: the near goal opening toward +z) */
const Goal: React.FC<{m: StadMats; gz: number; d: 1 | -1}> = ({m, gz, d}) => {
  const r = 0.05, back = gz - d * NET_D, hb = GOAL_H * 0.8;
  return (<group>
    <Cyl p={[-GOAL_W, GOAL_H / 2, gz]} r={r} h={GOAL_H} m={m.post} /><Cyl p={[GOAL_W, GOAL_H / 2, gz]} r={r} h={GOAL_H} m={m.post} />
    <Cyl p={[0, GOAL_H, gz]} r={r} h={2 * GOAL_W + 2 * r} m={m.post} r3={[0, 0, Math.PI / 2]} />
    {[-1, 1].map((s) => <Cyl key={s} p={[s * GOAL_W, hb / 2, back]} r={0.025} h={hb} m={m.col('#9a9a9a')} />)}
    <Cyl p={[0, hb, back]} r={0.025} h={2 * GOAL_W} m={m.col('#9a9a9a')} r3={[0, 0, Math.PI / 2]} />
    <Plane p={[0, hb / 2, back]} s={[2 * GOAL_W, hb]} m={m.net} ro={2} />
    <mesh position={[0, (GOAL_H + hb) / 2, (gz + back) / 2]} rotation={[-Math.PI / 2 + d * Math.atan2(GOAL_H - hb, NET_D), 0, 0]} scale={[2 * GOAL_W, Math.hypot(NET_D, GOAL_H - hb), 1]} geometry={G_PLANE} material={m.net} renderOrder={2} />
    {[-1, 1].map((s) => <Plane key={'s' + s} p={[s * GOAL_W, GOAL_H * 0.46, (gz + back) / 2]} s={[NET_D, GOAL_H * 0.92]} m={m.netSide} r={[0, Math.PI / 2, 0]} ro={2} />)}
  </group>);
};

// ---------- stands ----------
/** one side of the bowl in local coords: the front edge at z = 0 faces the pitch (local -z), rows rise toward +z */
const Stand: React.FC<{m: StadMats; p: V3; ry: number; w: number; crowd: number; away?: [number, number]}> = ({m, p, ry, w, crowd, away}) => {
  const lo = {z0: 0.6, z1: 13, y0: 1.5, y1: 9.2}, up = {z0: 14.6, z1: 29, y0: 12.4, y1: 23.5};
  const slope = (t: typeof lo, idx: number, x0 = -w / 2, x1 = w / 2) => { const L = Math.hypot(t.z1 - t.z0, t.y1 - t.y0), a = Math.atan2(t.y1 - t.y0, t.z1 - t.z0), ww = x1 - x0;
    return <mesh geometry={G_PLANE} position={[(x0 + x1) / 2, (t.y0 + t.y1) / 2, (t.z0 + t.z1) / 2]} rotation={[-Math.PI / 2 - a, 0, Math.PI]} scale={[ww, L, 1]} material={m.crowd(idx, Math.round(ww), Math.max(1, Math.round(L / 8)))} receiveShadow />; };
  return (<group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.75, 0.25]} s={[w, 1.5, 0.5]} m={m.conc(w, 1.5)} cast={false} />
    {away ? <>{slope(lo, crowd, -w / 2, away[0])}{slope(lo, 2, away[0], away[1])}{slope(lo, crowd, away[1], w / 2)}</> : slope(lo, crowd)}
    <Box p={[0, 10.8, 13.8]} s={[w, 3.2, 1.6]} m={m.conc(w, 3.2)} cast={false} />
    <mesh geometry={G_PLANE} position={[0, 10.6, 12.98]} scale={[w, 0.9, 1]} rotation={[0, Math.PI, 0]} material={m.ribbon(Math.round(w))} />
    {slope(up, crowd === 0 ? 1 : 0)}
    <Box p={[0, 25.5, 29.6]} s={[w, 5, 1]} m={m.conc(w, 5)} cast={false} />
    {/* roof canopy over the upper tier + its fascia with the floodlight strip facing the pitch */}
    <Box p={[0, 28.2, 20]} s={[w, 0.5, 20]} m={m.col('#3a3c44')} cast={false} />
    <Box p={[0, 27.6, 10.1]} s={[w, 1.4, 0.4]} m={m.col('#2a2c33')} cast={false} />
    {Array.from({length: Math.floor(w / 9)}, (_, i) => { const x = -w / 2 + 4.5 + i * 9; return (<group key={i}>
      <mesh geometry={G_BOX} position={[x, 27.3, 9.85]} scale={[3.2, 0.7, 0.2]} material={m.lamp} />
      <mesh geometry={G_PLANE} position={[x, 27.3, 9.6]} scale={[11, 6, 1]} rotation={[0, Math.PI, 0]} material={m.lampGlow} renderOrder={-5} /></group>); })}
  </group>);
};
const Boards: React.FC<{m: StadMats}> = ({m}) => (<group>
  <Box p={[0, BOARD_H / 2, BOARD_Z]} s={[2 * TOUCH_X + 4, BOARD_H, 0.12]} m={m.boardGoal} />
  <Box p={[0, BOARD_H / 2, BOARD_FAR]} s={[2 * TOUCH_X + 4, BOARD_H, 0.12]} m={m.boardGoal} />
  {[-1, 1].map((s) => <Box key={s} p={[s * BOARD_X, BOARD_H / 2, (BOARD_Z + BOARD_FAR) / 2 - 1]} s={[0.12, BOARD_H, BOARD_FAR - BOARD_Z - 10]} m={m.boardSide} />)}
</group>);
const Ball: React.FC<{m: StadMats; p: V3}> = ({m, p}) => <mesh geometry={G_BALL} position={p} scale={[0.085, 0.085, 0.085]} rotation={[0.3, 0.8, 0]} material={m.ball} castShadow receiveShadow />;

export const StadionSet: React.FC<{m: StadMats; f: number; st: StadState; cam: THREE.Vector3}> = ({m, st, cam}) => {
  const len = BOARD_FAR - BOARD_Z, zc = (STAND.back + STAND.far) / 2, wEnd = 2 * STAND.side + 34, wSide = STAND.far - STAND.back + 34;
  return (<>
    <mesh material={m.sky} position={[cam.x, 0, cam.z]} renderOrder={-30}><sphereGeometry args={[380, 32, 16]} /></mesh>
    <Pitch m={m} />
    <Goal m={m} gz={GOAL_Z} d={1} /><Goal m={m} gz={FAR_Z} d={-1} />
    <Boards m={m} />
    <Stand m={m} p={[0, 0, STAND.back]} ry={Math.PI} w={wEnd} crowd={0} />
    <Stand m={m} p={[0, 0, STAND.far]} ry={0} w={wEnd} crowd={1} />
    <Stand m={m} p={[STAND.side, 0, zc]} ry={Math.PI / 2} w={wSide} crowd={1} />
    {/* the left side carries the red away block (local x runs toward -z on this side) */}
    <Stand m={m} p={[-STAND.side, 0, zc]} ry={-Math.PI / 2} w={wSide} crowd={0} away={[-len / 2 + 8, -len / 2 + 34]} />
    <group position={SCREEN.p} rotation={[0, SCREEN.ry, 0]}>
      <Box p={[0, 0, -0.4]} s={[SCREEN.w + 0.8, SCREEN.h + 0.8, 0.6]} m={m.col('#22242a')} cast={false} />
      <Plane p={[0, 0, 0.0]} s={[SCREEN.w, SCREEN.h]} m={m.screen} />
      {[-1, 1].map((s) => <Box key={s} p={[s * SCREEN.w * 0.35, SCREEN.h / 2 + 0.6, -0.4]} s={[0.12, 1.2, 0.12]} m={m.col('#3a3c44')} cast={false} />)}</group>
    {st.ball && <Ball m={m} p={st.ball} />}
  </>);
};

/** camera-facing comic cards. Depth-ignoring ones go to the engine Overlay (drawn after the lens blur, always sharp) */
const Bill: React.FC<{p: V3; m: THREE.Material; w: number; h: number; cam: THREE.Vector3; k?: number; ro?: number; rz?: number; fl?: boolean}> = ({p, m, w, h, cam, k = 1, ro = 30, rz = 0, fl}) =>
  k <= 0.002 ? null : <mesh geometry={G_PLANE} position={p} rotation={[0, yawTo(cam, p), rz]} scale={[w * k * (fl ? -1 : 1), h * k, 1]} material={m} renderOrder={ro} />;
export const StadFx: React.FC<{m: StadMats; cam: THREE.Vector3; fx: FxItem[]}> = ({m, cam, fx}) => {
  const top = (e: FxItem) => !e.behind && (m.fx[e.id] as THREE.MeshBasicMaterial).depthTest === false;
  const bill = (e: FxItem, i: number) => { const [w, h] = FX_SIZE[e.id], s = e.s ?? 1;
    return <Bill key={'fx' + i} p={e.p} m={m.fx[e.id]} w={w * s} h={h * s} cam={cam} k={e.k} rz={e.rz ?? 0} ro={e.behind ? -1 : (e.ro ?? 40 + i)} fl={e.fl} />; };
  return (<>
    <Overlay>{fx.map((e, i) => top(e) ? bill(e, i) : null)}</Overlay>
    {fx.map((e, i) => top(e) ? null : bill(e, i))}
  </>);
};

type B = [number, number, number, number, number, number, string];
/** checker boxes: goal posts + net, ad boards, stand fronts */
export function stadionSolids(): B[] {
  const out: B[] = [];
  for (const s of [-1, 1]) out.push([s * GOAL_W - 0.06, s * GOAL_W + 0.06, 0, GOAL_H, GOAL_Z - 0.06, GOAL_Z + 0.06, `post ${s}`]);
  out.push([-GOAL_W, GOAL_W, GOAL_H - 0.06, GOAL_H + 0.06, GOAL_Z - 0.06, GOAL_Z + 0.06, 'crossbar']);
  out.push([-TOUCH_X - 2, TOUCH_X + 2, 0, BOARD_H, BOARD_Z - 0.06, BOARD_Z + 0.06, 'boards goal']);
  for (const s of [-1, 1]) out.push([s * BOARD_X - 0.06, s * BOARD_X + 0.06, 0, BOARD_H, BOARD_Z + 4, BOARD_FAR - 6, `boards side ${s}`]);
  out.push([-STAND.side - 20, STAND.side + 20, 0, 1.5, STAND.back - 0.5, STAND.back, 'stand front back']);
  for (const s of [-1, 1]) out.push([s > 0 ? STAND.side : -STAND.side - 0.5, s > 0 ? STAND.side + 0.5 : -STAND.side, 0, 1.5, STAND.back, STAND.far, `stand front side ${s}`]);
  return out;
}
export const stadionLogicSolids = (): B[] => stadionSolids();
