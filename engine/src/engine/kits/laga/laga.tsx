// ENGINE kit "laga": a football-podcast studio and the two pitches of its joke (made for "Final Piala Dunia vs PSPT Tebet", 2026-12-23).
//   STUDIO  (x -4.6..4.6)   black wall with giant white GRIND letters, brush BALL + a football, blue light streaks; one big cream desk that
//           runs toward the camera, a carved wooden SEKUT sign, tissue box, black mugs, phones, a tablet, four black broadcast mics on stands
//   STADION (centre x 60)   a packed final: striped pitch with crisp lines, goals with nets, LED boards, rows of ball-head fans on three
//           stands (every row is its own strip and bounces), a big screen, floodlights, roof; day (World Cup) or dusk (Euro 2016);
//           ambulance, stretcher, confetti and the ball come from the story state. Fans' walkway behind the boards at y 0.9 (TRIBUN)
//   TEBET   (centre x 140)  the PSPT Tebet neighbourhood pitch after the user's photo: worn grass, paved strip with the long drain grate and
//           white sacks at the left, the blue-roofed shed with motorbikes and white diamond lattice, the tall pipe ball-stop fence with a small goal,
//           a dense row of trees, a turquoise wall, tile-roofed houses; a campaign pickup and stage (made-up, no real party) from the state
// Ground y = 0, every place opens toward +z (the camera side). All story state comes in LagaState (pure function of the frame).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';
import {cv, tx, INK, FONT, rrect, fitFont, outlined, ink, drawGlow, Box, Cyl, Plane} from '../studio/studio';

export type LRoom = 'studio' | 'stadion' | 'tebet';
export type ScreenK = 'final' | 'merah' | 'juara' | 'm40' | 'medis' | 'inj' | 'stop' | 'euro' | 'ganti' | 'skor';
export type LagaState = {
  room: LRoom; euro: boolean; screen: ScreenK;
  ball: {p: V3; rot: number} | null; balls: V3[];
  ambul: {x: number; z: number; dir: 1 | -1; roll: number} | null;
  stretcher: {p: V3} | null;
  confetti: number;           // seconds since the burst (< 0 = none)
  cheer: number;              // crowd bounce 0..1
  pickup: {x: number; z: number; roll: number} | null;
  near: boolean;              // the close shot in the stands: the front rows in extra-fine detail
  stage: number;              // campaign stage 0..1 (pops up)
};
export const LAGA0 = (room: LRoom): LagaState => ({room, euro: false, screen: 'final', ball: null, balls: [], ambul: null, stretcher: null, confetti: -1, cheer: 0.4, pickup: null, near: false, stage: 0});

// ---------- layout ----------
export const ROOM = {x0: -4.6, x1: 4.6, z0: -2.5, z1: 13, h: 4.6};
export const DESK = {x0: -1.78, x1: 1.78, z0: -0.42, z1: 1.0, h: 0.52};
/** hosts left to right: sunglasses, buzz cut, black cap, curly hair (as in the source) */
export const SEATS: V3[] = [[-1.2, 0, -0.86], [-0.4, 0, -0.9], [0.42, 0, -0.9], [1.24, 0, -0.86]];
export const SX = 60, TX = 140;
export const WALK = {y: 0.9, z: -13.75};                       // the fans' walkway behind the LED boards
export const STAGE_T = {x: TX + 2.2, z: -6.2, w: 6.4, d: 2.4, h: 0.62};

// ---------- textures ----------
type G2 = CanvasRenderingContext2D;
let seed = 77; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** the podcast wall: giant GRIND, brush BALL, a football */
function drawGrind() { const W = 2048, H = 1024, [c, g] = cv(W * 2, H * 2); g.scale(2, 2); const v = g.createLinearGradient(0, 0, W, H); v.addColorStop(0, '#0b1030'); v.addColorStop(0.45, '#10101c'); v.addColorStop(1, '#0a2a6a'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  // blue light streaks and dot matrix
  for (let i = 0; i < 46; i++) { const y = rnd() * H, x = rnd() * W, w = 160 + rnd() * 520; g.fillStyle = `rgba(${30 + rnd() * 40},${110 + rnd() * 90},255,${0.1 + rnd() * 0.22})`; g.fillRect(x, y, w, 3 + rnd() * 9); }
  for (const [ox, oy] of [[40, 30], [1660, 40], [1700, 760], [30, 800]]) for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `rgba(60,190,255,${0.25 + 0.6 * rnd()})`; g.fillRect(ox + i * 20, oy + j * 20, 11, 11); }
  // white ink splashes behind BALL
  g.fillStyle = '#f8f8fb'; for (let i = 0; i < 130; i++) { const a = rnd() * 6.28, r = 180 + rnd() * 330; g.beginPath(); g.ellipse(820 + Math.cos(a) * r * 1.5, 760 + Math.sin(a) * r * 0.42, 3 + rnd() * 30, 2 + rnd() * 6, -0.35, 0, 7); g.fill(); }
  const T = 'GRIND'; const fs = fitFont(g, T, 640, 1860); g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.save(); g.translate(W / 2, 360); g.scale(1, 1.18); g.lineWidth = 46; g.strokeStyle = '#05060c'; g.strokeText(T, 0, 0); g.lineWidth = 14; g.strokeStyle = '#2f8cff'; g.strokeText(T, 0, 0); g.fillStyle = '#ffffff'; g.fillText(T, 0, 0);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(40,60,110,.16)'; for (let i = 0; i < 26; i++) { g.save(); g.translate(-930 + i * 74, 0); g.rotate(0.3); g.fillRect(0, -400, 5, 800); g.restore(); } g.restore();
  // BALL in slanted brush letters
  g.save(); g.translate(770, 790); g.transform(1, -0.07, -0.28, 1, 0, 0); g.font = `330px ${FONT}`; g.lineWidth = 60; g.strokeStyle = '#05060c'; g.strokeText('BALL', 0, 0); g.fillStyle = '#ffffff'; g.fillText('BALL', 0, 0);
  g.fillStyle = '#05060c'; for (let i = 0; i < 24; i++) g.fillRect(-440 + rnd() * 860, -110 + rnd() * 220, 60 + rnd() * 160, 3 + rnd() * 4); g.restore();
  ball2(g, 1450, 770, 190); return c; }
function ball2(g: G2, x: number, y: number, r: number) { g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = r * 0.09; g.strokeStyle = '#0a0a12'; g.stroke(); g.clip(); g.rotate(0.3);
  const pent = (cx: number, cy: number, s: number, a0: number) => { g.beginPath(); for (let i = 0; i < 5; i++) g.lineTo(cx + s * Math.cos(a0 + i * 1.2566), cy + s * Math.sin(a0 + i * 1.2566)); g.closePath(); g.fillStyle = '#14131a'; g.fill(); };
  pent(0, 0, r * 0.36, -Math.PI / 2); g.lineWidth = r * 0.055; g.strokeStyle = '#14131a';
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566, C = Math.cos(a), S = Math.sin(a); g.beginPath(); g.moveTo(r * 0.36 * C, r * 0.36 * S); g.lineTo(r * 0.68 * C, r * 0.68 * S); g.stroke(); pent(r * 0.98 * C, r * 0.98 * S, r * 0.34, a + Math.PI);
    g.beginPath(); g.moveTo(r * 0.68 * C, r * 0.68 * S); g.lineTo(r * 0.8 * Math.cos(a + 0.63), r * 0.8 * Math.sin(a + 0.63)); g.lineTo(r * 0.68 * Math.cos(a + 1.2566), r * 0.68 * Math.sin(a + 1.2566)); g.stroke(); }
  g.beginPath(); g.arc(r * 0.35, r * 0.4, r * 1.12, 0, 7); g.arc(-r * 0.12, -r * 0.14, r * 1.12, 0, 7, true); g.fillStyle = 'rgba(40,50,110,.24)'; g.fill(); g.restore(); }
/** ball texture for the 3D sphere (equirect): pentagon spots + seams */
function drawBall3() { const [c, g] = cv(512, 256); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 256);
  const spots: [number, number][] = [[256, 6], [256, 250]]; for (let i = 0; i < 5; i++) { spots.push([i * 102.4 + 20, 82]); spots.push([i * 102.4 + 71, 174]); }
  g.strokeStyle = '#3a3846'; g.lineWidth = 3; for (let i = 2; i < spots.length; i++) for (let j = i + 1; j < spots.length; j++) { const [a, b] = spots[i], [d, e] = spots[j]; if (Math.hypot(a - d, b - e) < 112) { g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); } }
  for (const [x, y] of spots) for (const ox of [-512, 0, 512]) { const k = 1 / Math.max(0.35, Math.sin((y / 256) * Math.PI)); g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566; g.lineTo(x + ox + Math.cos(a) * 24 * k, y + Math.sin(a) * 24); } g.closePath(); g.fillStyle = '#1a1922'; g.fill(); }
  return c; }
function drawDesk() { const [c, g] = cv(1024, 512); g.fillStyle = '#f7e8c4'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 70; i++) { const y = rnd() * 512; g.strokeStyle = `rgba(196,150,84,${0.1 + rnd() * 0.2})`; g.lineWidth = 1 + rnd() * 2.4; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + 9, 700, y - 9, 1024, y + 3); g.stroke(); }
  for (const [x, y] of [[210, 140], [760, 330]]) for (let r = 4; r < 26; r += 5) { g.beginPath(); g.ellipse(x, y, r * 2.4, r, 0.05, 0, 7); g.strokeStyle = 'rgba(180,130,66,.28)'; g.lineWidth = 2; g.stroke(); }
  return c; }
function drawSekut() { const [c, g] = cv(1024, 360); const v = g.createLinearGradient(0, 0, 0, 360); v.addColorStop(0, '#d98a48'); v.addColorStop(1, '#a85a26'); g.fillStyle = v; g.fillRect(0, 0, 1024, 360);
  for (let i = 0; i < 34; i++) { const y = rnd() * 360; g.strokeStyle = `rgba(84,38,12,${0.14 + rnd() * 0.25})`; g.lineWidth = 1 + rnd() * 3; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + 16, 640, y - 16, 1024, y + 6); g.stroke(); }
  rrect(g, 40, 34, 944, 292, 18); g.fillStyle = '#5a6270'; g.fill(); ink(g, 9); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(255,255,255,${0.05 + rnd() * 0.12})`; g.lineWidth = 2; const x = 40 + rnd() * 944; g.beginPath(); g.moveTo(x, 36); g.lineTo(x - 60, 324); g.stroke(); }
  g.save(); g.translate(462, 184); g.transform(1, 0, -0.2, 1, 0, 0); outlined(g, 'SEKU', 0, 0, fitFont(g, 'SEKU', 300, 700), '#ffb765', INK, 0.12); g.restore();
  // the T as a fist holding a mic
  g.fillStyle = '#ffb765'; rrect(g, 856, 176, 44, 126, 10); g.fill(); ink(g, 9); rrect(g, 824, 176, 108, 62, 20); g.fillStyle = '#ffb765'; g.fill(); ink(g, 9); for (const x of [850, 876, 902]) { g.beginPath(); g.moveTo(x, 180); g.lineTo(x, 222); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  g.beginPath(); g.arc(878, 118, 54, 0, 7); g.fillStyle = '#ffd89a'; g.fill(); ink(g, 9); g.lineWidth = 5; g.strokeStyle = 'rgba(90,40,14,.7)'; for (const d of [-30, -10, 10, 30]) { g.beginPath(); g.moveTo(878 + d, 72); g.lineTo(878 + d, 164); g.moveTo(832, 118 + d); g.lineTo(924, 118 + d); g.stroke(); }
  return c; }
function drawCarpet(base: string, a: string, b: string) { const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() > 0.5 ? a : b; g.fillRect(rnd() * 256, rnd() * 256, 3, 2); } return c; }
/** grass: mowing stripes + blades (one tile = 4 m, two stripes) */
function drawPitch() { const [c, g] = cv(1024, 1024); g.fillStyle = '#4a8a44'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = '#679f50'; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 9000; i++) { const x = rnd() * 1024, y = rnd() * 1024, h = 6 + rnd() * 12; g.strokeStyle = rnd() > 0.5 ? 'rgba(24,80,44,.42)' : 'rgba(200,226,140,.36)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y - h); g.stroke(); }
  return c; }
/** the Tebet grass: uneven green with dry and worn soil patches */
function drawWorn() { const [c, g] = cv(1024, 1024); g.fillStyle = '#6c8748'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 46; i++) { const x = rnd() * 1024, y = rnd() * 1024, r = 30 + rnd() * 90; g.fillStyle = ['rgba(168,156,92,.34)', 'rgba(64,110,56,.36)', 'rgba(130,150,84,.34)'][i % 3]; for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { g.beginPath(); g.ellipse(x + ox, y + oy, r * 1.6, r * 0.8, i, 0, 7); g.fill(); } }
  for (let i = 0; i < 11; i++) { const x = 100 + rnd() * 824, y = 100 + rnd() * 824; for (let k = 0; k < 34; k++) { const a = rnd() * 6.28, d = rnd() * 60; g.fillStyle = rnd() > 0.5 ? 'rgba(142,114,82,.62)' : 'rgba(112,90,66,.55)'; g.beginPath(); g.ellipse(x + Math.cos(a) * d * 1.5, y + Math.sin(a) * d * 0.7, 4 + rnd() * 15, 3 + rnd() * 6, 0, 0, 7); g.fill(); } }
  for (let i = 0; i < 9000; i++) { const x = rnd() * 1024, y = rnd() * 1024, h = 6 + rnd() * 13; g.strokeStyle = rnd() > 0.55 ? 'rgba(44,84,36,.46)' : 'rgba(188,200,128,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 8, y - h); g.stroke(); }
  return c; }
/** one row of fans: ball heads, shirts, scarves, raised arms, small flags. mode 0 = Portugal red/green, 1 = mixed white/blue, 2 = campaign purple */
function drawFans(mode: number, sad = false, N = 22, k = 2) { let sd = 4001 + mode * 977; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; const W = (2048 / 22) * N, H = 300, [c, g] = cv(Math.round(W * k), H * k); g.scale(k, k); g.clearRect(0, 0, W, H);
  const SH = [['#c8202f', '#1f8a4a', '#e2312b', '#c8202f', '#ffd23a', '#a8182a'], ['#f6f5f0', '#2f6fd0', '#c8202f', '#8ac8ff', '#f6f5f0', '#1f8a4a'], ['#7a3fd0', '#8a50e0', '#ffd23a', '#6a30c0', '#7a3fd0', '#f6f5f0']][mode], HR = ['#17141c', '#3a2418', '#17141c', '#6a4224', '#8a8690', '#17141c'];
  for (let i = 0; i < N; i++) { const x = (i + 0.5) * (W / N) + (rnd() - 0.5) * 14, hy = 118 + (rnd() - 0.5) * 18, r = 35 + rnd() * 5, sh = SH[Math.floor(rnd() * SH.length)], up = rnd();
    // arms
    g.lineCap = 'round'; const arm = (s: number, hx: number, hy2: number) => { for (const [w, cl] of [[15, INK], [8, '#fdf9f6']] as [number, string][]) { g.lineWidth = w; g.strokeStyle = cl; g.beginPath(); g.moveTo(x + s * 26, hy + 66); g.lineTo(hx, hy2); g.stroke(); } g.beginPath(); g.arc(hx, hy2, 9, 0, 7); g.fillStyle = '#fdf9f6'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); };
    const r1 = rnd() * 20, r2 = rnd() * 20; if (sad) { if (up > 0.6) { arm(-1, x - 36, hy - 8); arm(1, x + 36, hy - 8); } } else if (up > 0.45) { arm(-1, x - 40, hy - 32 - r1); arm(1, x + 40, hy - 32 - r2); } else if (up > 0.25) arm(1, x + 42, hy - 44);
    if (up > 0.86 && !sad) { g.fillStyle = '#c8904e'; g.fillRect(x + 38, 6, 5, 86); g.fillStyle = mode === 2 ? '#7a3fd0' : '#1f8a4a'; g.fillRect(x - 6 + 49, 6, 22, 34); g.fillStyle = mode === 2 ? '#ffd23a' : '#e2312b'; g.fillRect(x + 65, 6, 26, 34); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(x + 43, 6, 48, 34); }
    // body
    g.beginPath(); g.moveTo(x - 33, H + 6); g.lineTo(x - 31, hy + 62); g.quadraticCurveTo(x, hy + 28, x + 31, hy + 62); g.lineTo(x + 33, H + 6); g.closePath(); g.fillStyle = sh; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    if (rnd() > 0.5) { g.fillStyle = mode === 2 ? '#ffd23a' : '#1f8a4a'; g.fillRect(x - 26, hy + 48, 52, 13); g.fillStyle = mode === 2 ? '#7a3fd0' : '#e2312b'; g.fillRect(x - 10, hy + 48, 18, 13); g.lineWidth = 3; g.strokeRect(x - 26, hy + 48, 52, 13); } else { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - 12, hy + 74, 24, 8); }
    // head
    g.beginPath(); g.ellipse(x, hy, r, r * 1.02, 0, 0, 7); g.fillStyle = '#fdf9f6'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    if (mode === 2) { g.beginPath(); g.ellipse(x, hy - 3, r - 3, r - 4, 0, 0, 7); g.fillStyle = HR[Math.floor(rnd() * 6)]; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.22)'; for (const d of [-14, 0, 14]) { g.beginPath(); g.moveTo(x + d * 0.5, hy - r * 0.8); g.quadraticCurveTo(x + d * 1.5, hy, x + d * 1.2, hy + r * 0.6); g.stroke(); } outlined(g, '0', x, hy + 112, 50, '#ffd23a', INK, 0.16); continue; }
    g.beginPath(); g.ellipse(x, hy, r - 1, r, 0, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(x, hy - r * 0.45, x - r, hy - 2); g.closePath(); g.fillStyle = rnd() > 0.82 ? SH[0] : HR[Math.floor(rnd() * 6)]; g.fill(); g.lineWidth = 4; g.stroke();
    // face
    if (sad) { g.lineWidth = 4; g.strokeStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 12, hy + 4, 4.4, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.moveTo(x + s * 6, hy - 10); g.lineTo(x + s * 19, hy - 5); g.stroke(); } g.beginPath(); g.ellipse(x, hy + 22, 6, 7, 0, 0, 7); g.fillStyle = '#8a2434'; g.fill(); g.lineWidth = 3; g.stroke(); rnd(); continue; }
    g.lineWidth = 4; g.strokeStyle = INK; const hap = rnd() > 0.4; for (const s of [-1, 1]) { g.beginPath(); if (hap) g.arc(x + s * 12, hy + 5, 6, Math.PI, 0); else g.arc(x + s * 12, hy + 3, 3.4, 0, 7); if (hap) g.stroke(); else { g.fillStyle = INK; g.fill(); } }
    g.beginPath(); g.moveTo(x - 11, hy + 14); g.quadraticCurveTo(x, hy + 34, x + 11, hy + 14); g.closePath(); g.fillStyle = '#8a2434'; g.fill(); g.lineWidth = 3; g.stroke(); }
  return c; }
function drawLed(items: [string, string, string][]) { const W = 4096, H = 160, [c, g] = cv(W * 2, H * 2); g.scale(2, 2); const w = W / items.length; items.forEach(([t, bg, fg], i) => { g.fillStyle = bg; g.fillRect(i * w, 0, w, H); outlined(g, t, i * w + w / 2, H / 2 + 4, fitFont(g, t, 118, w - 70), fg, 'rgba(0,0,0,.45)', 0.08); });
  g.fillStyle = 'rgba(0,0,0,.13)'; for (let y = 0; y < H; y += 8) g.fillRect(0, y, W, 2); return c; }
const SCR: Record<ScreenK, [string, string, string, string]> = {   // top line, big line, bottom line, colour
  final: ['PIALA DUNIA', 'FINAL', 'PORTUGAL', '#ffd23a'], merah: ['MENIT 88', 'KARTU', 'MERAH!', '#ff4a55'], juara: ['PORTUGAL', 'JUARA!', 'PIALA DUNIA', '#ffd23a'], m40: ['BABAK 1', '40:00', 'PORTUGAL 0-0', '#7affa0'],
  medis: ['MENIT 40', 'MEDIS!', '', '#ff8a3a'], inj: ['INJURY TIME', '45+3', 'BABAK 1', '#7affa0'], stop: ['MOHON MAAF', 'STOP!', 'LAPANGAN DIPAKAI', '#ff4a55'], euro: ['FINAL', 'EURO', '2016', '#7ad0ff'],
  ganti: ['PERGANTIAN', '7 > 20', 'EURO 2016', '#7ad0ff'], skor: ['EURO 2016', '1 - 0', 'PORTUGAL  PRANCIS', '#ffd23a']};
function drawScreen(k: ScreenK) { const [c, g] = cv(1536, 768), [a, b, d, col] = SCR[k]; const v = g.createLinearGradient(0, 0, 1536, 768); v.addColorStop(0, '#0f1c4a'); v.addColorStop(1, '#1b0f3a'); g.fillStyle = v; g.fillRect(0, 0, 1536, 768);
  g.fillStyle = 'rgba(120,170,255,.12)'; for (let i = 0; i < 9; i++) { g.save(); g.translate(i * 210 - 60, 0); g.rotate(0.35); g.fillRect(0, -100, 70, 1200); g.restore(); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, 1536, 150); if (a) outlined(g, a, 768, 80, fitFont(g, a, 104, 1300), '#ffffff', '#0a0c20', 0.1); outlined(g, b, 768, 390, fitFont(g, b, 380, 1400), col, '#0a0c20', 0.12); if (d) outlined(g, d, 768, 672, fitFont(g, d, 116, 1400), '#ffffff', '#0a0c20', 0.12);
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < 768; y += 8) g.fillRect(0, y, 1536, 2); return c; }
function drawNet() { const [c, g] = cv(128, 128); g.clearRect(0, 0, 128, 128); g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.strokeRect(0, 0, 128, 128); return c; }
function drawMesh() { const [c, g] = cv(128, 128); g.clearRect(0, 0, 128, 128); g.strokeStyle = '#dfe6ea'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 64); g.lineTo(64, 0); g.lineTo(128, 64); g.lineTo(64, 128); g.closePath(); g.stroke(); return c; }
/** white diamond lattice on a dark wall (the shed in the photo) */
function drawLattice() { const [c, g] = cv(512, 256); g.fillStyle = '#2f6a5a'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#f4f2ea'; g.lineWidth = 13; for (let i = -1; i < 9; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 128, 256); g.moveTo(i * 64 + 128, 0); g.lineTo(i * 64, 256); g.stroke(); } return c; }
function drawSkyDay(dusk: boolean) { const [c, g] = cv(2048, 1024); const v = g.createLinearGradient(0, 0, 0, 1024); if (dusk) { v.addColorStop(0, '#2a2f8a'); v.addColorStop(0.45, '#8a4ab0'); v.addColorStop(0.75, '#ff7a6a'); v.addColorStop(1, '#ffc46a'); } else { v.addColorStop(0, '#2389e6'); v.addColorStop(0.7, '#86d0ff'); v.addColorStop(1, '#dcf4ff'); }
  g.fillStyle = v; g.fillRect(0, 0, 2048, 1024); for (let i = 0; i < 9; i++) { const x = 110 + i * 230, y = 120 + (i * 197) % 520, s = 0.7 + (i % 3) * 0.35;
    for (const [col, oy] of [[dusk ? '#c86aa0' : '#bfe4fa', 12], [dusk ? '#ffb0a0' : '#ffffff', 0]] as [string, number][]) { g.fillStyle = col; for (const [dx, dy, r] of [[0, 0, 44], [54, -22, 60], [112, -8, 50], [160, 6, 34], [56, 12, 48]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s + oy, r * s, 0, 7); g.fill(); } } }
  return c; }
function drawAmbul(flip: boolean) { const W = 1536, H = 768, [c, g] = cv(W, H); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H); g.fillStyle = '#ff6a1a'; g.fillRect(0, 430, W, 110); g.fillStyle = '#ffd23a'; g.fillRect(0, 540, W, 26); g.fillStyle = '#d8dce4'; g.fillRect(0, 700, W, 68);
  g.strokeStyle = 'rgba(36,23,38,.55)'; g.lineWidth = 7; for (const x of [500, 1010]) { g.beginPath(); g.moveTo(flip ? W - x : x, 60); g.lineTo(flip ? W - x : x, 700); g.stroke(); }
  const wx = (x: number, w: number) => (flip ? W - x - w : x); rrect(g, wx(1070, 330), 110, 330, 250, 26); g.fillStyle = '#7ec4ea'; g.fill(); ink(g, 11); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); const sx = wx(1070, 330); g.moveTo(sx + 60, 350); g.lineTo(sx + 150, 120); g.lineTo(sx + 205, 120); g.lineTo(sx + 115, 350); g.closePath(); g.fill();
  rrect(g, wx(560, 390), 120, 390, 170, 20); g.fillStyle = '#9ad2f0'; g.fill(); ink(g, 10);
  outlined(g, 'AMBULANS', wx(40, 910) + 455, 372, 142, '#e2312b', '#ffffff', 0.12); outlined(g, 'DARURAT 118', wx(40, 910) + 455, 490, 84, '#ffffff', INK, 0.12);
  // pulse line
  g.save(); if (flip) { g.translate(W, 0); g.scale(-1, 1); } g.strokeStyle = '#e2312b'; g.lineWidth = 16; g.lineJoin = 'round'; g.beginPath(); g.moveTo(50, 200); g.lineTo(170, 200); g.lineTo(205, 120); g.lineTo(255, 280); g.lineTo(295, 170); g.lineTo(325, 200); g.lineTo(470, 200); g.stroke(); g.fillStyle = '#3a3846'; for (const x of [440, 960, 1020]) g.fillRect(x, 600, 52, 14); g.restore(); return c; }
function drawBanner(lines: [string, number, string][], bg: string, edge: string, W = 1536, H = 512) { const [c, g] = cv(W, H); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = -4; i < 22; i++) { g.save(); g.translate(i * 110, 0); g.rotate(0.4); g.fillRect(0, -200, 46, H * 2); g.restore(); }
  g.strokeStyle = edge; g.lineWidth = 16; g.strokeRect(20, 20, W - 40, H - 40); lines.forEach(([t, fs, col], i) => outlined(g, t, W / 2, (H * (i + 0.62 - (lines.length - 1) * 0.06)) / lines.length, fitFont(g, t, fs, W - 130), col, INK, 0.14)); return c; }
function drawPaver() { const [c, g] = cv(256, 256); g.fillStyle = '#8f8880'; g.fillRect(0, 0, 256, 256); const cols = ['#cfc6ba', '#c0b6aa', '#d8d0c4', '#b6aca0'];
  for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const x = i * 64 + (j % 2) * 32, y = j * 32; g.fillStyle = cols[(i + j * 3 + 8) % 4]; g.fillRect(x + 2, y + 2, 60, 28); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 2, y + 2, 60, 5); if (rnd() > 0.7) { g.fillStyle = 'rgba(90,150,60,.5)'; g.fillRect(x + rnd() * 40, y, 20, 4); } } return c; }
function drawGrate() { const [c, g] = cv(128, 128); g.fillStyle = '#1e1a1c'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 32) { g.fillStyle = '#7a6058'; g.fillRect(8, y + 3, 112, 17); g.fillStyle = '#a88878'; g.fillRect(8, y + 3, 112, 5); } g.fillStyle = '#c8bdb0'; g.fillRect(0, 0, 9, 128); g.fillRect(119, 0, 9, 128); return c; }
function drawTiles(col: string, hi: string) { const [c, g] = cv(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) { const x = i * 32 - (j % 2) * 16, y = j * 32; g.beginPath(); g.arc(x + 16, y + 10, 16, 0, Math.PI); g.fillStyle = (i + j) % 2 ? hi : col; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(60,20,16,.55)'; g.stroke(); } return c; }
function drawHouse(wall: string, trim: string) { const [c, g] = cv(512, 384); g.fillStyle = wall; g.fillRect(0, 0, 512, 384); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 330, 512, 54); for (const [x, y, w, h] of [[50, 60, 110, 120], [350, 60, 110, 120], [205, 40, 100, 150], [60, 230, 90, 90], [360, 230, 90, 90]]) { g.fillStyle = trim; g.fillRect(x - 10, y - 10, w + 20, h + 20); g.fillStyle = '#3f6f94'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(x + 10, y + h); g.lineTo(x + w * 0.5, y); g.lineTo(x + w * 0.72, y); g.lineTo(x + w * 0.3, y + h); g.closePath(); g.fill(); g.fillStyle = trim; g.fillRect(x + w / 2 - 4, y, 8, h); } return c; }
function drawCorr(a: string, b: string) { const [c, g] = cv(256, 64); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 16, 0, 16, 64); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(i * 16 + 2, 0, 3, 64); } return c; }
function drawBark() { const [c, g] = cv(128, 256); g.fillStyle = '#7a5438'; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 46; i++) { const x = rnd() * 128, y = rnd() * 256; g.strokeStyle = rnd() > 0.5 ? 'rgba(50,28,16,.55)' : 'rgba(180,130,90,.45)'; g.lineWidth = 2 + rnd() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y + 20, x - 2, y + 44 + rnd() * 30); g.stroke(); } return c; }
function drawLeaves(b: string, d: string, h: string) { const [c, g] = cv(512, 512); g.fillStyle = b; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.save(); g.translate(rnd() * 512, rnd() * 512); g.rotate(rnd() * 6.28); g.fillStyle = rnd() > 0.52 ? d : h; g.beginPath(); g.ellipse(0, 0, 13, 6, 0, 0, 7); g.fill(); g.restore(); } return c; }

export type LagaMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const rep = (c: HTMLCanvasElement, x: number, y: number) => { const t = tx(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
  const glowT = tx(drawGlow()); const add = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({color: c, map: glowT, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const fanC = [drawFans(0), drawFans(0), drawFans(1), drawFans(2)], fanS = [drawFans(0, true), null, drawFans(1, true)]; const base = new Map<HTMLCanvasElement, THREE.Texture>(); const shared = (c: HTMLCanvasElement) => { let t = base.get(c); if (!t) { t = rep(c, 1, 1); t.wrapT = THREE.ClampToEdgeWrapping; /* else the shirts of the bottom edge bleed into a 1 px line along the top edge, across the faces of the row behind */ base.set(c, t); } const q = t.clone(); q.needsUpdate = true; return q; };
  const fan = (i: number, n: number, off: number, sad = false) => { const t = shared((sad ? (i < 2 ? fanS[0] : fanS[2]) : fanC[i])!); t.repeat.set(n, 1); t.offset.x = off; return basic({map: t, alphaTest: 0.5}); };
  const led = (it: [string, string, string][]) => rep(drawLed(it), 1, 1); const screens: Partial<Record<ScreenK, THREE.Material>> = {};
  return {
    glow: add('#ffffff', 0.7), blueGlow: add('#3a8cff', 0.42), redFlash: add('#ff3a3a', 0.85), blueFlash: add('#3a7aff', 0.85), lampGlow: add('#fff6d8', 0.75),
    // studio
    grind: basic({map: clamp(drawGrind()), color: '#f2f2f6'}), side: toon({color: '#1c2f6e'}), sideLine: basic({color: '#3aa8ff'}), ceil: toon({color: '#141a34'}), carpet: toon({map: rep(drawCarpet('#24449a', '#2f56b8', '#1a3478'), 6, 8)}),
    desk: toon({map: rep(drawDesk(), 1, 1)}), deskEdge: toon({color: '#d9b67a'}), deskFront: toon({map: rep(drawDesk(), 1, 0.5), color: '#f0d6a4'}), sekut: basic({map: clamp(drawSekut())}), woodD: toon({color: '#a85a26'}),
    black: toon({color: '#1e1d25'}), blackHi: toon({color: '#3a3944'}), mesh: toon({color: '#4a4956'}), chair: toon({color: '#26252e'}), white: toon({color: '#fbfaf6'}), silver: toon({color: '#c8ccd6'}), screen: basic({color: '#4a8cff'}), screenD: basic({color: '#16204a'}), tissueBox: toon({color: '#c8a468'}), tissueSide: toon({color: '#8a9a7a'}), coffee: toon({color: '#4a2a1a'}), red: toon({color: '#e2312b'}),
    // stadium
    sky: basic({map: clamp(drawSkyDay(false))}), skyDusk: basic({map: clamp(drawSkyDay(true))}), pitch: toon({map: rep(drawPitch(), 10, 7)}), line: basic({color: '#ffffff'}), track: toon({map: rep(drawCarpet('#d8683a', '#e8794a', '#b8502a'), 14, 2)}),
    concrete: toon({color: '#a8b0c4'}), concreteD: toon({color: '#6a7490'}), step: toon({color: '#4a5a8a'}), rail: toon({color: '#e8ecf4'}), roof: toon({color: '#e8ecf4'}), roofD: toon({color: '#4a5678'}), post: toon({color: '#ffffff'}), net: basic({map: rep(drawNet(), 18, 7), alphaTest: 0.5, side: THREE.DoubleSide}), netS: basic({map: rep(drawNet(), 6, 7), alphaTest: 0.5, side: THREE.DoubleSide}),
    near: [drawFans(0, true, 9, 4.6), drawFans(1, true, 9, 4.6)].flatMap((c, j) => [0, 0.43].map((o) => { const t = shared(c); t.repeat.set(2, 1); t.offset.x = o + j * 0.2; return basic({map: t, alphaTest: 0.5}); })),
    sadLong: Array.from({length: 15}, (_, i) => fan(i % 3 === 2 ? 2 : i % 2, 2.9, (i * 0.37) % 1, true)), sadEnd: Array.from({length: 9}, (_, i) => fan(i % 3 === 1 ? 2 : 0, 1.6, (i * 0.29) % 1, true)),
    fansLong: Array.from({length: 15}, (_, i) => fan(i % 3 === 2 ? 2 : i % 2, 2.9, (i * 0.37) % 1)), fansEnd: Array.from({length: 9}, (_, i) => fan(i % 3 === 1 ? 2 : 0, 1.6, (i * 0.29) % 1)), fansKamp: Array.from({length: 3}, (_, i) => fan(3, 0.72, (i * 0.41) % 1)),
    led: basic({map: led([['FINAL PIALA DUNIA', '#e2312b', '#ffffff'], ['AYO PORTUGAL!', '#1f8a4a', '#ffd23a'], ['GOOOL!', '#2f6fd0', '#ffffff'], ['MAIN BOLA YUK', '#ffd23a', '#241726']])}), ledEuro: basic({map: led([['EURO 2016', '#1b3aa8', '#ffffff'], ['FINAL', '#e2312b', '#ffffff'], ['EURO 2016', '#0f7a8a', '#ffffff'], ['PORTUGAL  -  PRANCIS', '#3a2a8a', '#ffd23a']])}),
    scr: (k: ScreenK) => (screens[k] ??= basic({map: clamp(drawScreen(k))})), scrFrame: toon({color: '#1c2036'}), lampDisc: basic({color: '#fffef0'}), ball: toon({map: tx(drawBall3())}),
    ambS: basic({map: clamp(drawAmbul(false)), color: '#fbfbff'}), ambSF: basic({map: clamp(drawAmbul(true)), color: '#fbfbff'}), ambW: toon({color: '#fbfaf6'}), glass: toon({color: '#7ec4ea'}), tyre: toon({color: '#26252e'}), hub: toon({color: '#d8dce4'}), lampR: basic({color: '#ff3a3a'}), lampB: basic({color: '#3a7aff'}), orange: toon({color: '#ff6a1a'}), mattress: toon({color: '#ffffff'}), blanket: toon({color: '#ff8a3a'}),
    conf: ['#e2312b', '#1fae5a', '#ffd23a', '#ffffff', '#ff7ab0', '#3aa8ff'].map((c) => new THREE.MeshBasicMaterial({color: c, side: THREE.DoubleSide, toneMapped: false, fog: false})),
    // Tebet
    skyT: basic({map: clamp(drawSkyDay(false)), color: '#ffffff'}), worn: toon({map: rep(drawWorn(), 6, 5)}), paver: toon({map: rep(drawPaver(), 4, 12)}), grate: toon({map: rep(drawGrate(), 1, 26)}), sack: toon({color: '#f2f0ea'}), sackD: toon({color: '#cfcac0'}),
    blueRoof: toon({map: rep(drawCorr('#1f56d8', '#2f6cf0'), 3, 1)}), lattice: toon({map: rep(drawLattice(), 1.5, 1)}), shedPost: toon({color: '#5a8a8a'}), pipe: toon({color: '#b0b8c0'}), chain: basic({map: rep(drawMesh(), 26, 14), alphaTest: 0.5, side: THREE.DoubleSide}),
    wallT: toon({color: '#4a948c'}), wallTop: toon({color: '#f4f2ea'}), trunk: toon({map: tx(drawBark())}), leaves: [toon({map: rep(drawLeaves('#2f6438', '#214b2c', '#4a8448'), 3, 2)}), toon({map: rep(drawLeaves('#3c743e', '#2a5732', '#5e9650'), 3, 2)}), toon({map: rep(drawLeaves('#4f8444', '#386838', '#78a45a'), 3, 2)})],
    houses: [toon({map: tx(drawHouse('#f6ead0', '#c8783a'))}), toon({map: tx(drawHouse('#ffd9a0', '#ffffff'))}), toon({map: tx(drawHouse('#cfe8f4', '#3a6aa8'))})], tiles: [toon({map: rep(drawTiles('#c8502e', '#e06a42'), 4, 2)}), toon({map: rep(drawTiles('#a83a2a', '#c8553a'), 4, 2)})],
    psptBan: basic({map: clamp(drawBanner([['PSPT TEBET', 300, '#ffd23a'], ['LAPANGAN LATIHAN', 150, '#ffffff']], '#1f6fd6', '#ffffff', 1536, 420))}), moto: ['#e2312b', '#2f6fd0', '#26252e', '#1fae5a', '#ffd23a'].map((c) => toon({color: c})), cone: toon({color: '#ff6a1a'}),
    kampBan: basic({map: clamp(drawBanner([['KAMPANYE AKBAR', 330, '#ffd23a'], ['PILIH NOMOR 0 !', 230, '#ffffff']], '#6a2fc4', '#ffd23a', 2048, 820))}), kampSide: basic({map: clamp(drawBanner([['NOMOR', 150, '#ffffff'], ['0', 420, '#ffd23a']], '#6a2fc4', '#ffd23a', 512, 768))}), truckBan: basic({map: clamp(drawBanner([['KAMPANYE!', 330, '#ffd23a']], '#6a2fc4', '#ffffff', 1536, 420))}), purple: toon({color: '#7a3fd0'}), yellow: toon({color: '#ffd23a'}), stageTop: toon({color: '#d8a868'}), stageSkirt: toon({map: rep(drawCorr('#6a2fc4', '#ffd23a'), 3, 1)}), spk: toon({color: '#26252e'}), spkCone: toon({color: '#4a4956'}), pickR: toon({color: '#e2312b'}), pickD: toon({color: '#b8202a'}),
  };
}
export const useLagaMats = () => useMemo(() => makeMats(), []);

// ---------- STUDIO ----------
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const Mic: React.FC<{m: LagaMats; p: V3; s: 1 | -1}> = ({m, p, s}) => (<group position={p}>
  <Cyl p={[0, 0.012, 0]} r={0.085} h={0.024} m={m.black} seg={22} /><Cyl p={[0, 0.17, 0]} r={0.011} h={0.32} m={m.blackHi} seg={8} />
  <group position={[0, 0.36, 0]} rotation={[0, s * 0.7, s * 0.95]}><Cyl p={[0, 0.0, 0]} r={0.042} h={0.13} m={m.black} seg={18} /><Cyl p={[0, 0.115, 0]} r={0.047} h={0.1} m={m.mesh} seg={18} /><Cyl p={[0, 0.06, 0]} r={0.046} h={0.012} m={m.silver} seg={18} /><Cyl p={[0, -0.066, 0]} r={0.03} h={0.012} m={m.silver} seg={14} /></group></group>);
const Mug: React.FC<{m: LagaMats; p: V3; s?: number}> = ({m, p, s = 1}) => (<group position={p}><Cyl p={[0, 0.06, 0]} r={0.05} rr={0.045} h={0.12} m={m.black} seg={18} /><Cyl p={[0, 0.1215, 0]} r={0.043} h={0.004} m={m.coffee} seg={18} />
  <mesh position={[s * 0.056, 0.062, 0]} material={m.black}><torusGeometry args={[0.03, 0.009, 8, 16]} /></mesh></group>);
const Chair: React.FC<{m: LagaMats; p: V3}> = ({m, p}) => (<group position={[p[0], 0, p[2] - 0.28]}><Box p={[0, 0.44, 0]} s={[0.56, 0.07, 0.48]} m={m.chair} /><Box p={[0, 0.86, -0.22]} s={[0.56, 0.74, 0.08]} m={m.chair} />
  {[-0.18, 0, 0.18].map((x) => <Box key={x} p={[x, 0.86, -0.176]} s={[0.012, 0.7, 0.01]} m={m.blackHi} />)}<Cyl p={[0, 0.22, 0]} r={0.035} h={0.4} m={m.black} seg={8} /></group>);
const Studio: React.FC<{m: LagaMats}> = ({m}) => { const r = ROOM, W = r.x1 - r.x0, D = r.z1 - r.z0, cz = (r.z0 + r.z1) / 2, dw = DESK.x1 - DESK.x0, dd = DESK.z1 - DESK.z0, dz = (DESK.z0 + DESK.z1) / 2, y = DESK.h;
  return (<>
    <Plane p={[0, 0, cz]} s={[W, D]} m={m.carpet} r={FLOOR} />
    <mesh position={[0, 2.0, r.z0]} material={m.grind}><planeGeometry args={[6.6, 3.3]} /></mesh><Plane p={[0, r.h / 2, r.z0 - 0.02]} s={[W, r.h]} m={m.side} />
    {[-1, 1].map((s) => <group key={s}><Plane p={[s * r.x1, r.h / 2, cz]} s={[D, r.h]} m={m.side} r={[0, -s * Math.PI / 2, 0]} />
      {[0.7, 1.5, 2.3, 3.1, 3.9].map((h) => <mesh key={h} position={[s * (r.x1 - 0.02), h, cz]} material={m.sideLine}><boxGeometry args={[0.02, 0.045, D]} /></mesh>)}
      {[0.35, 1.1, 1.9, 2.7, 3.5, 4.2].map((h) => <mesh key={'b' + h} position={[s * 3.95, h, r.z0 + 0.03]} material={m.sideLine}><boxGeometry args={[1.1, 0.045, 0.02]} /></mesh>)}
      <mesh position={[s * 3.95, 2.1, r.z0 + 0.06]} material={m.blueGlow} scale={[2.2, 4.4, 1]}><planeGeometry args={[1, 1]} /></mesh></group>)}
    <mesh position={[0, r.h, cz]} rotation={[Math.PI / 2, 0, 0]} material={m.ceil}><planeGeometry args={[W, D]} /></mesh>
    <Box p={[0, 3.72, r.z0 + 0.03]} s={[6.7, 0.05, 0.05]} m={m.sideLine} cast={false} /><Box p={[0, 0.3, r.z0 + 0.03]} s={[6.7, 0.05, 0.05]} m={m.sideLine} cast={false} />
    {[-1.4, 0.6, 2.8].map((z) => <group key={'cl' + z}><Box p={[0, r.h - 0.12, z]} s={[7.6, 0.1, 0.16]} m={m.black} cast={false} /><Box p={[0, r.h - 0.18, z]} s={[7.4, 0.03, 0.09]} m={m.lampDisc} cast={false} />{[-2.7, -0.9, 0.9, 2.7].map((x) => <group key={x} position={[x, r.h - 0.36, z + 0.1]} rotation={[0.5, 0, 0]}><Cyl p={[0, 0, 0]} r={0.12} h={0.28} m={m.black} seg={18} /><Cyl p={[0, -0.145, 0]} r={0.1} h={0.012} m={m.lampDisc} seg={18} /></group>)}</group>)}
    {SEATS.map((s, i) => <Chair key={i} m={m} p={s} />)}
    <group position={[0, 0, dz]}>
      <Box p={[0, y - 0.03, 0]} s={[dw, 0.06, dd]} m={m.desk} /><Box p={[0, y - 0.075, 0]} s={[dw - 0.05, 0.03, dd - 0.05]} m={m.deskEdge} />
      <Box p={[0, (y - 0.09) / 2, dd / 2 - 0.05]} s={[dw - 0.1, y - 0.09, 0.05]} m={m.deskFront} />{[-1, 1].map((s) => <Box key={s} p={[s * (dw / 2 - 0.05), (y - 0.09) / 2, 0]} s={[0.05, y - 0.09, dd - 0.12]} m={m.deskFront} />)}
      {[-1.2, -0.6, 0, 0.6, 1.2].map((x) => <Box key={x} p={[x, (y - 0.09) / 2, dd / 2 - 0.02]} s={[0.014, y - 0.12, 0.012]} m={m.deskEdge} />)}
    </group>
    {/* the carved sign sits on the desk front (clear of the captions) */}
    <group position={[0, 0.235, DESK.z1 + 0.012]}><Box p={[0, 0, 0]} s={[1.5, 0.4, 0.05]} m={m.woodD} /><mesh position={[0, 0, 0.028]} material={m.sekut}><planeGeometry args={[1.45, 0.37]} /></mesh></group>
    {/* tissue box */}
    <group position={[0.42, y, 0.26]} rotation={[0, -0.12, 0]}><Box p={[0, 0.06, 0]} s={[0.26, 0.12, 0.15]} m={m.tissueSide} /><Box p={[0, 0.124, 0]} s={[0.27, 0.014, 0.16]} m={m.tissueBox} />
      <mesh position={[0, 0.165, 0]} rotation={[0, 0.5, 0.25]} material={m.white} castShadow><coneGeometry args={[0.05, 0.1, 5]} /></mesh><mesh position={[0.03, 0.155, 0.01]} rotation={[0.3, 0.2, -0.5]} material={m.white}><coneGeometry args={[0.035, 0.08, 4]} /></mesh></group>
    <Mic m={m} p={[-0.92, y, -0.16]} s={1} /><Mic m={m} p={[-0.13, y, -0.18]} s={1} /><Mic m={m} p={[0.69, y, -0.18]} s={1} /><Mic m={m} p={[1.51, y, -0.16]} s={1} />
    <Mug m={m} p={[-0.7, y, 0.06]} s={-1} /><Mug m={m} p={[-0.52, y, 0.34]} /><Mug m={m} p={[0.96, y, 0.12]} />
    <group position={[-1.42, y, 0.02]}><Cyl p={[0, 0.1, 0]} r={0.045} rr={0.036} h={0.2} m={m.blackHi} seg={18} /><Cyl p={[0, 0.205, 0]} r={0.047} h={0.02} m={m.black} seg={18} /></group>
    {[[-0.2, 0.3, 0.25], [0.78, 0.4, -0.2]].map(([x, z, ry], i) => <group key={i} position={[x, y + 0.007, z]} rotation={[0, ry, 0]}><Box p={[0, 0, 0]} s={[0.09, 0.014, 0.18]} m={m.black} /><Box p={[0, 0.0085, 0]} s={[0.08, 0.002, 0.165]} m={i ? m.screenD : m.screen} cast={false} /></group>)}
    <group position={[1.34, y + 0.008, 0.28]} rotation={[0, -0.25, 0]}><Box p={[0, 0, 0]} s={[0.42, 0.016, 0.28]} m={m.black} /><Box p={[0, 0.0095, 0]} s={[0.39, 0.002, 0.25]} m={m.screen} cast={false} /></group>
  </>); };

// ---------- shared small things ----------
const Ball: React.FC<{m: LagaMats; p: V3; rot?: number}> = ({m, p, rot = 0}) => (<group position={p}><mesh material={m.ball} rotation={[0.4, 0.5, -rot]} castShadow><sphereGeometry args={[0.115, 26, 18]} /></mesh></group>);
const h1 = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Confetti: React.FC<{m: LagaMats; t: number; c: V3; w: number; h: number; d: number; n?: number}> = ({m, t, c, w, h, d, n = 150}) => (<>{t >= 0 && Array.from({length: n}, (_, i) => {
  const v = 0.9 + 0.8 * h1(i + 5), u = (h1(i) * h + t * v) % h, y = c[1] + h - u, sw = Math.sin(t * (2 + 2 * h1(i + 9)) + i) * 0.16; if (t < 0.5 && y < c[1] + h * (1 - t * 2)) return null;
  return <mesh key={i} position={[c[0] + (h1(i + 1) - 0.5) * w + sw, y, c[2] + (h1(i + 2) - 0.5) * d]} rotation={[t * (3 + 4 * h1(i + 3)) + i, t * 2.5 * h1(i + 4) + i, i]} material={m.conf[i % 6]}><planeGeometry args={[0.055, 0.085]} /></mesh>; })}</>);

// ---------- STADION ----------
/** a goal seen from the pitch: mouth toward +x in local space */
const Goal: React.FC<{m: LagaMats; p: V3; ry: number}> = ({m, p, ry}) => { const w = 4.4, h = 1.75, d = 1.0; return (<group position={p} rotation={[0, ry, 0]}>
  {[-w / 2, w / 2].map((z) => <Cyl key={z} p={[0, h / 2, z]} r={0.05} h={h} m={m.post} seg={14} />)}<Cyl p={[0, h, 0]} r={0.05} h={w + 0.1} m={m.post} r3={[Math.PI / 2, 0, 0]} seg={14} />
  <mesh position={[-d, h / 2, 0]} rotation={[0, Math.PI / 2, 0]} material={m.net}><planeGeometry args={[w, h]} /></mesh>{[-w / 2, w / 2].map((z) => <mesh key={'s' + z} position={[-d / 2, h / 2, z]} material={m.netS}><planeGeometry args={[d, h]} /></mesh>)}
  <mesh position={[-d / 2, h, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} material={m.net}><planeGeometry args={[w, d]} /></mesh></group>); };
/** a stand: rows of fans rising away from local z = 0 toward -z; two tiers (the upper one only on the long side) */
const Stand: React.FC<{m: LagaMats; f: number; L: number; mats: THREE.Material[]; lower: number; upper: number; k: number; ribbon?: THREE.Material; near?: THREE.Material[]}> = ({m, f, L, mats, lower, upper, k, ribbon, near}) => { const RH = 2.0;
  const row = (i: number, y: number, z: number) => { const b = k * 0.13 * Math.abs(Math.sin(f * 0.21 + i * 1.3)); const nr = near && i < 4; return <mesh key={'r' + i} position={[0.12 * Math.sin(f * 0.05 + i), y + RH / 2 - 0.55 + b, z]} material={nr ? near[i] : mats[i % mats.length]}><planeGeometry args={[nr ? 11.2 : L, RH]} /></mesh>; };
  return (<>
    {Array.from({length: lower}, (_, i) => <React.Fragment key={i}><Box p={[0, 0.45 + i * 0.29, -0.4 - i * 0.78]} s={[L, 0.9 + i * 0.58, 0.78]} m={i % 2 ? m.step : m.concreteD} cast={false} />{row(i, 0.9 + i * 0.58, -0.28 - i * 0.78)}</React.Fragment>)}
    {upper > 0 && <><Box p={[0, 0.9 + lower * 0.58 + 0.85, -lower * 0.78 - 0.3]} s={[L, 1.5, 0.3]} m={m.roofD} cast={false} />{ribbon && <mesh position={[0, 0.9 + lower * 0.58 + 0.95, -lower * 0.78 - 0.13]} material={ribbon}><planeGeometry args={[L, 0.7]} /></mesh>}
      {Array.from({length: upper}, (_, i) => { const y = 0.9 + lower * 0.58 + 1.6 + i * 0.64, z = -lower * 0.78 - 0.7 - i * 0.78; return <React.Fragment key={'u' + i}><Box p={[0, y - 0.32, z - 0.12]} s={[L, 0.64, 0.78]} m={i % 2 ? m.step : m.concreteD} cast={false} />{row(lower + i, y, z)}</React.Fragment>; })}</>}
  </>); };
const Ambulance: React.FC<{m: LagaMats; a: NonNullable<LagaState['ambul']>; f: number}> = ({m, a, f}) => { const d = a.dir, on = Math.floor(f / 4) % 2; return (<group position={[a.x, 0.012 * Math.sin(f * 1.1), a.z]}>
  <Box p={[0, 1.0, 0]} s={[3.1, 1.5, 1.35]} m={m.ambW} /><mesh position={[0, 1.0, 0.682]} material={d > 0 ? m.ambS : m.ambSF}><planeGeometry args={[3.1, 1.5]} /></mesh>
  <Box p={[d * 1.86, 0.72, 0]} s={[0.66, 0.92, 1.3]} m={m.ambW} /><Box p={[d * 1.86, 0.6, 0.655]} s={[0.66, 0.2, 0.02]} m={m.orange} cast={false} /><Box p={[d * 1.62, 1.36, 0]} s={[0.24, 0.5, 1.24]} m={m.glass} /><Box p={[d * 2.2, 0.42, 0]} s={[0.1, 0.2, 1.36]} m={m.blackHi} /><mesh position={[d * 2.2, 0.78, 0.45]} material={m.lampDisc}><sphereGeometry args={[0.1, 14, 10]} /></mesh>
  <Box p={[d * 0.9, 1.83, 0]} s={[0.9, 0.05, 0.5]} m={m.silver} />{[0, 1].map((i) => <group key={i} position={[d * (0.68 + i * 0.44), 1.94, 0]}><Box p={[0, 0, 0]} s={[0.4, 0.17, 0.42]} m={i ? m.lampB : m.lampR} cast={false} />{on === i && <mesh position={[0, 0.02, 0.4]} material={i ? m.blueFlash : m.redFlash} scale={[1.5, 1.2, 1]}><planeGeometry args={[1, 1]} /></mesh>}</group>)}
  {[-0.95, 1.45].map((x) => <group key={x} position={[d * x, 0.33, 0.6]} rotation={[0, 0, -d * a.roll]}><Cyl p={[0, 0, 0]} r={0.33} h={0.22} m={m.tyre} r3={[Math.PI / 2, 0, 0]} seg={26} /><Cyl p={[0, 0, 0.115]} r={0.17} h={0.02} m={m.hub} r3={[Math.PI / 2, 0, 0]} seg={18} />{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0.1 * Math.cos(i * 1.2566), 0.1 * Math.sin(i * 1.2566), 0.128]} material={m.tyre}><circleGeometry args={[0.025, 10]} /></mesh>)}</group>)}</group>); };
const Stretcher: React.FC<{m: LagaMats; p: V3}> = ({m, p}) => (<group position={p}><Box p={[0, 0, 0]} s={[1.75, 0.05, 0.46]} m={m.orange} /><Box p={[0, 0.045, 0]} s={[1.66, 0.05, 0.42]} m={m.mattress} />{[-0.24, 0.24].map((z) => <Cyl key={z} p={[0, 0, z]} r={0.02} h={2.3} m={m.silver} r3={[0, 0, Math.PI / 2]} seg={10} />)}</group>);
const Stadion: React.FC<{m: LagaMats; f: number; st: LagaState}> = ({m, f, st}) => { const C = SX, L = st.euro ? m.ledEuro : m.led; (L.map as THREE.Texture).offset.x = (f * 0.0011) % 1; (L.map as THREE.Texture).repeat.x = 2.23;
  return (<>
    <mesh position={[C, 15, -44]} material={st.euro ? m.skyDusk : m.sky}><planeGeometry args={[130, 52]} /></mesh>
    <Plane p={[C, -0.02, -2]} s={[46, 28]} m={m.pitch} r={FLOOR} />
    {/* lines: touch lines, half-way line, circle, boxes */}
    {[[0, -10.4, 34, 0.1], [0, 8, 34, 0.1]].map(([x, z, w, d], i) => <Plane key={i} p={[C + x, 0.004, z]} s={[w, d]} m={m.line} r={FLOOR} />)}{[-17, 0, 17].map((x) => <Plane key={x} p={[C + x, 0.004, -1.2]} s={[0.1, 18.4]} m={m.line} r={FLOOR} />)}
    <mesh position={[C, 0.004, -2.2]} rotation={FLOOR} material={m.line}><ringGeometry args={[2.95, 3.05, 72]} /></mesh><mesh position={[C, 0.005, -2.2]} rotation={FLOOR} material={m.line}><circleGeometry args={[0.13, 24]} /></mesh>
    {[-1, 1].map((s) => <group key={s}>{[[3.4, 9.6], [1.4, 6]].map(([d, w], i) => <group key={i}><Plane p={[C + s * (17 - d), 0.004, -2.2]} s={[0.1, w]} m={m.line} r={FLOOR} />{[-1, 1].map((q) => <Plane key={q} p={[C + s * (17 - d / 2), 0.004, -2.2 + q * w / 2]} s={[d, 0.1]} m={m.line} r={FLOOR} />)}</group>)}
      <Goal m={m} p={[C + s * 17, 0, -2.2]} ry={s > 0 ? Math.PI : 0} /></group>)}
    <Plane p={[C, -0.01, -11.6]} s={[46, 2.2]} m={m.track} r={FLOOR} />
    {/* LED boards + the fans' walkway */}
    <Box p={[C, 0.4, -12.66]} s={[40, 0.8, 0.12]} m={m.scrFrame} /><mesh position={[C, 0.42, -12.59]} material={L}><planeGeometry args={[40, 0.7]} /></mesh>
    <Box p={[C, WALK.y / 2 - 0.01, -13.75]} s={[40, WALK.y - 0.02, 1.7]} m={m.concrete} cast={false} /><Cyl p={[C, 1.52, -13.0]} r={0.03} h={40} m={m.rail} r3={[0, 0, Math.PI / 2]} seg={10} />{Array.from({length: 21}, (_, i) => <Cyl key={i} p={[C - 20 + i * 2, 1.2, -13.0]} r={0.022} h={0.64} m={m.rail} seg={8} />)}
    <group position={[C, 0, -14.6]}><Stand m={m} f={f} L={40} mats={st.cheer < 0.15 ? m.sadLong : m.fansLong} lower={8} upper={6} k={st.cheer} ribbon={L} near={st.near ? m.near : undefined} /></group>
    {[-1, 1].map((s) => <group key={'e' + s} position={[C + s * 20.4, 0, -3]} rotation={[0, -s * Math.PI / 2, 0]}><Box p={[0, 0.4, 0.1]} s={[20, 0.8, 0.12]} m={m.scrFrame} /><mesh position={[0, 0.42, 0.17]} material={L}><planeGeometry args={[20, 0.7]} /></mesh><Stand m={m} f={f} L={22} mats={st.cheer < 0.15 ? m.sadEnd : m.fansEnd} lower={8} upper={0} k={st.cheer} /></group>)}
    {/* roof edge with floodlights, the big screen */}
    <Box p={[C, 13.6, -25.4]} s={[46, 0.35, 6]} m={m.roof} cast={false} /><Box p={[C, 13.2, -22.5]} s={[46, 0.5, 0.3]} m={m.roofD} cast={false} />{Array.from({length: 12}, (_, i) => <group key={i} position={[C - 19.2 + i * 3.5, 13.1, -22.2]}><Box p={[0, 0, 0]} s={[1.9, 0.5, 0.16]} m={m.scrFrame} cast={false} />{[-0.6, 0, 0.6].map((x) => <mesh key={x} position={[x, 0, 0.1]} material={m.lampDisc}><circleGeometry args={[0.2, 20]} /></mesh>)}</group>)}
    <group position={[C, 8.7, -21.0]}><Box p={[0, 0, -0.1]} s={[7.7, 3.9, 0.2]} m={m.scrFrame} cast={false} /><mesh position={[0, 0, 0.02]} material={m.scr(st.screen)}><planeGeometry args={[7.3, 3.65]} /></mesh>{[-2.6, 2.6].map((x) => <Cyl key={x} p={[x, 3.2, -0.2]} r={0.06} h={2.6} m={m.roofD} seg={8} />)}</group>
    {st.stretcher && <Stretcher m={m} p={st.stretcher.p} />}{st.ambul && <Ambulance m={m} a={st.ambul} f={f} />}
    {st.ball && <Ball m={m} p={st.ball.p} rot={st.ball.rot} />}
    <Confetti m={m} t={st.confetti} c={[C, 0, -2.6]} w={9} h={6} d={5} n={210} />
  </>); };

// ---------- TEBET ----------
const Tree: React.FC<{m: LagaMats; p: V3; s: number; k: number}> = ({m, p, s, k}) => (<group position={p} scale={s}><Cyl p={[0, 1.1, 0]} r={0.16} rr={0.24} h={2.2} m={m.trunk} seg={10} />
  {([[0, 3.3, 0, 1.35], [-0.95, 2.8, 0.2, 0.95], [1.0, 2.9, -0.1, 1.0], [-0.4, 4.0, -0.4, 0.95], [0.55, 4.05, 0.3, 0.9], [0.15, 2.6, 0.6, 0.85]] as number[][]).map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} material={m.leaves[(i + k) % 3]} castShadow><sphereGeometry args={[r, 18, 12]} /></mesh>)}</group>);
const Moto: React.FC<{m: LagaMats; p: V3; k: number; ry?: number}> = ({m, p, k, ry = 0}) => (<group position={p} rotation={[0, ry, 0]}>{[-0.42, 0.42].map((x) => <group key={x} position={[x, 0.21, 0]}><mesh material={m.tyre} castShadow><torusGeometry args={[0.165, 0.045, 10, 24]} /></mesh><Cyl p={[0, 0, 0]} r={0.06} h={0.05} m={m.hub} r3={[Math.PI / 2, 0, 0]} seg={12} />{[0, 1, 2].map((i) => <mesh key={i} rotation={[0, 0, i * 1.047]} material={m.hub}><boxGeometry args={[0.3, 0.014, 0.014]} /></mesh>)}</group>)}
  <mesh position={[-0.12, 0.44, 0]} rotation={[0, 0, 0.12]} material={m.moto[k % 5]} castShadow><boxGeometry args={[0.55, 0.17, 0.15]} /></mesh><Box p={[-0.16, 0.56, 0]} s={[0.52, 0.07, 0.17]} m={m.black} r={[0, 0, 0.05]} /><Box p={[0.27, 0.45, 0]} s={[0.08, 0.36, 0.2]} m={m.moto[k % 5]} r={[0, 0, 0.35]} /><Cyl p={[0.34, 0.45, 0]} r={0.02} h={0.52} m={m.silver} r3={[0, 0, 0.35]} seg={8} /><Cyl p={[0.24, 0.71, 0]} r={0.015} h={0.4} m={m.black} r3={[Math.PI / 2, 0, 0]} seg={8} />
  <mesh position={[0.32, 0.62, 0]} material={m.lampDisc}><sphereGeometry args={[0.05, 12, 8]} /></mesh><Box p={[-0.44, 0.5, 0]} s={[0.05, 0.05, 0.1]} m={m.red} /><Cyl p={[-0.22, 0.25, 0.1]} r={0.03} h={0.36} m={m.silver} r3={[0, 0, Math.PI / 2]} seg={10} /></group>);
const Pickup: React.FC<{m: LagaMats; q: NonNullable<LagaState['pickup']>; f: number}> = ({m, q, f}) => (<group position={[q.x, 0.012 * Math.sin(f * 1.2), q.z]}>
  <Box p={[-0.95, 0.68, 0]} s={[1.05, 0.55, 1.15]} m={m.pickR} /><Box p={[-0.75, 1.15, 0]} s={[0.72, 0.5, 1.08]} m={m.pickR} /><Box p={[-0.78, 1.15, 0.545]} s={[0.52, 0.34, 0.02]} m={m.glass} cast={false} /><Box p={[-1.12, 1.13, 0]} s={[0.04, 0.38, 0.96]} m={m.glass} r={[0, 0, -0.2]} />
  <Box p={[0.6, 0.62, 0]} s={[2.1, 0.42, 1.15]} m={m.pickD} /><Box p={[0, 0.42, 0]} s={[3.0, 0.1, 1.0]} m={m.black} /><mesh position={[0.6, 0.94, 0.6]} material={m.truckBan}><planeGeometry args={[2.05, 0.56]} /></mesh><Box p={[0.6, 0.94, 0.585]} s={[2.1, 0.6, 0.015]} m={m.yellow} cast={false} />
  {/* a speaker stack and horn loudspeakers on a frame */}
  {[0.15, 0.95].map((x, i) => <group key={i} position={[x, 1.5, 0.1]}><Box p={[0, 0, 0]} s={[0.66, 0.92, 0.5]} m={m.spk} /><Cyl p={[0, -0.18, 0.255]} r={0.23 * (1 + 0.05 * Math.sin(f * 0.9))} h={0.02} m={m.spkCone} r3={[Math.PI / 2, 0, 0]} seg={24} /><Cyl p={[0, -0.18, 0.27]} r={0.09} h={0.02} m={m.silver} r3={[Math.PI / 2, 0, 0]} seg={18} /><Cyl p={[0, 0.26, 0.255]} r={0.12} h={0.02} m={m.spkCone} r3={[Math.PI / 2, 0, 0]} seg={18} /></group>)}
  {[-0.95, -0.55].map((x) => <group key={x} position={[x, 1.62, 0.1]} rotation={[0, 0, 0]}><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.14]} material={m.silver} castShadow><cylinderGeometry args={[0.06, 0.2, 0.34, 20, 1, false]} /></mesh></group>)}
  {[1.72].map((x) => <group key={x} position={[x, 1.6, 0]}><Cyl p={[0, 0, 0]} r={0.02} h={1.6} m={m.silver} seg={8} /><mesh position={[0.36, 0.55, 0]} material={m.purple}><planeGeometry args={[0.7, 0.44]} /></mesh></group>)}
  {[-0.95, 1.05].map((x) => <group key={x} position={[x, 0.3, 0.5]} rotation={[0, 0, q.roll]}><Cyl p={[0, 0, 0]} r={0.3} h={0.2} m={m.tyre} r3={[Math.PI / 2, 0, 0]} seg={24} /><Cyl p={[0, 0, 0.105]} r={0.15} h={0.02} m={m.hub} r3={[Math.PI / 2, 0, 0]} seg={16} />{[0, 1, 2, 3].map((i) => <mesh key={i} position={[0.09 * Math.cos(i * 1.571), 0.09 * Math.sin(i * 1.571), 0.118]} material={m.tyre}><circleGeometry args={[0.022, 10]} /></mesh>)}</group>)}
</group>);
const Panggung: React.FC<{m: LagaMats; k: number; f: number}> = ({m, k, f}) => { const S = STAGE_T; return (<group position={[S.x, (k - 1) * 3.4, S.z]}>
  <Box p={[0, S.h / 2, 0]} s={[S.w, S.h, S.d]} m={m.stageTop} /><mesh position={[0, S.h / 2, S.d / 2 + 0.012]} material={m.stageSkirt}><planeGeometry args={[S.w, S.h]} /></mesh>
  <Box p={[0, S.h + 2.45, -S.d / 2]} s={[5.9, 2.3, 0.06]} m={m.purple} /><mesh position={[0, S.h + 2.45, -S.d / 2 + 0.035]} material={m.kampBan}><planeGeometry args={[5.75, 2.2]} /></mesh>
  {[-1, 1].map((s) => <group key={s}><Cyl p={[s * 3.0, S.h + 1.85, -S.d / 2]} r={0.05} h={3.75} m={m.silver} seg={10} /><mesh position={[s * 2.95, S.h + 1.0, -S.d / 2 + 0.3]} material={m.kampSide}><planeGeometry args={[0.6, 0.95]} /></mesh>
    {[0, 1].map((i) => <group key={i} position={[s * 2.75, S.h + 0.3 + i * 0.58, 0.2]}><Box p={[0, 0, 0]} s={[0.62, 0.56, 0.5]} m={m.spk} /><Cyl p={[0, 0, 0.255]} r={0.2 * (1 + 0.06 * Math.sin(f * 0.9 + i))} h={0.02} m={m.spkCone} r3={[Math.PI / 2, 0, 0]} seg={22} /><Cyl p={[0, 0, 0.27]} r={0.075} h={0.02} m={m.silver} r3={[Math.PI / 2, 0, 0]} seg={16} /></group>)}</group>)}
  {/* bunting */}{Array.from({length: 17}, (_, i) => { const u = i / 16, x = -3.0 + 6.0 * u, y = S.h + 3.95 - 0.34 * Math.sin(Math.PI * u); return <mesh key={i} position={[x, y, -S.d / 2 + 0.1]} rotation={[0, 0, Math.PI + 0.1 * Math.sin(f * 0.12 + i)]} material={i % 2 ? m.yellow : m.purple}><coneGeometry args={[0.13, 0.26, 3]} /></mesh>; })}
</group>); };
const Tebet: React.FC<{m: LagaMats; f: number; st: LagaState}> = ({m, f, st}) => { const C = TX; return (<>
  <mesh position={[C, 13, -40]} material={m.skyT}><planeGeometry args={[130, 46]} /></mesh>
  <Plane p={[C + 3, 0, -3]} s={[30, 26]} m={m.worn} r={FLOOR} /><Plane p={[C, -0.03, -14]} s={[110, 60]} m={m.worn} r={FLOOR} />
  {/* paved strip + the long drain grate + white sacks, at the left */}
  <Plane p={[C - 7.1, 0.012, -1.5]} s={[7.6, 24]} m={m.paver} r={FLOOR} /><Plane p={[C - 3.0, 0.018, -1.5]} s={[0.6, 24]} m={m.grate} r={FLOOR} />{[-3.35, -2.65].map((x) => <Box key={x} p={[C + x, 0.03, -1.5]} s={[0.1, 0.06, 24]} m={m.wallTop} cast={false} />)}
  {Array.from({length: 11}, (_, i) => <mesh key={i} position={[C - 3.72 - 0.16 * (i % 2), 0.12, 1.6 - i * 0.5]} rotation={[0, i, 0.2]} scale={[1.25, 0.62, 0.9]} material={i % 3 ? m.sack : m.sackD} castShadow><sphereGeometry args={[0.2, 14, 10]} /></mesh>)}
  {/* the blue-roofed shed with motorbikes */}
  <group position={[C - 6.6, 0, -8.6]}>
    <Box p={[0, 1.1, -1.5]} s={[5.2, 2.2, 0.12]} m={m.lattice} /><Box p={[-2.6, 1.1, 0]} s={[0.12, 2.2, 3.0]} m={m.lattice} />{[[-2.4, 1.5], [0, 1.5], [2.5, 1.5], [2.5, -1.4]].map(([x, z], i) => <Cyl key={i} p={[x, 1.25, z]} r={0.06} h={2.5} m={m.shedPost} seg={10} />)}
    <Box p={[0, 2.66, 0.1]} s={[5.8, 0.08, 3.9]} m={m.blueRoof} r={[0.09, 0, 0]} /><mesh position={[0, 2.5, 2.06]} material={m.blueRoof}><planeGeometry args={[5.8, 0.42]} /></mesh>
    {[-1.9, -1.05, -0.2, 0.65, 1.5].map((x, i) => <Moto key={i} m={m} k={i} p={[x, 0.02, 0.5 + (i % 2) * 0.12]} ry={1.15} />)}</group>
  {/* the pitch: lines, the small goal under the tall ball-stop fence */}
  <Plane p={[C + 4, 0.006, -12]} s={[17, 0.09]} m={m.line} r={FLOOR} /><Plane p={[C - 2.3, 0.006, -3.5]} s={[0.09, 17]} m={m.line} r={FLOOR} />
  <group position={[C + 1.4, 0, -13]}>{Array.from({length: 7}, (_, i) => <Cyl key={i} p={[-4.8 + i * 1.6, 2.3, 0]} r={0.05} h={4.6} m={m.pipe} seg={10} />)}{[0.9, 2.1, 3.3, 4.55].map((y) => <Cyl key={y} p={[0, y, 0]} r={0.035} h={9.6} m={m.pipe} r3={[0, 0, Math.PI / 2]} seg={8} />)}<mesh position={[0, 2.3, -0.04]} material={m.chain}><planeGeometry args={[9.6, 4.5]} /></mesh>
    <mesh position={[0, 2.2, 0.09]} material={m.psptBan}><planeGeometry args={[5.4, 1.48]} /></mesh></group>
  <group position={[C + 1.4, 0, -12]} rotation={[0, -Math.PI / 2, 0]} scale={[0.7, 0.74, 0.62]}><Goal m={m} p={[0, 0, 0]} ry={0} /></group>
  {/* wall, trees, houses */}
  <Box p={[C + 1, 0.55, -15.6]} s={[46, 1.1, 0.16]} m={m.wallT} /><Box p={[C + 1, 1.13, -15.6]} s={[46, 0.08, 0.22]} m={m.wallTop} /><Box p={[C + 14.6, 0.55, -5]} s={[0.16, 1.1, 21]} m={m.wallT} /><Box p={[C + 14.6, 1.13, -5]} s={[0.22, 0.08, 21]} m={m.wallTop} />
  {([[-15, -16.8, 1.4], [-11.6, -17.4, 1.55], [-8.2, -16.6, 1.45], [-4.8, -17.6, 1.6], [-1.4, -16.8, 1.5], [2.2, -17.8, 1.7], [5.8, -16.8, 1.5], [9.4, -17.4, 1.35], [12.8, -16.8, 1.1], [16.2, -15.4, 1.05], [16.6, -11, 1.0], [16.8, -6.6, 1.05], [-13.4, -9.2, 1.3], [-14.2, -3.6, 1.25]] as number[][]).map(([x, z, s], i) => <Tree key={i} m={m} p={[C + x, 0, z]} s={s} k={i} />)}
  {([[8.5, -23, 6, 4.4], [15.5, -21.5, 5.4, 4.0], [21.5, -17, 5.6, 4.6], [22, -9.5, 5.4, 4.2], [-16, -23, 6, 4.4]] as number[][]).map(([x, z, w, h], i) => <group key={i} position={[C + x, 0, z]}><Box p={[0, h / 2, 0]} s={[w, h, 3]} m={m.houses[i % 3]} /><mesh position={[0, h + 0.62, 0]} rotation={[0, Math.PI / 4, 0]} scale={[w / 3.9, 1, 1.05]} material={m.tiles[i % 2]}><coneGeometry args={[3.0, 1.35, 4]} /></mesh></group>)}
  {[[-1.9, 1.2], [-1.7, -7.4], [6.6, -8.2], [7.6, 0.8]].map(([x, z], i) => <group key={i} position={[C + x, 0, z]}><mesh position={[0, 0.17, 0]} material={m.cone} castShadow><coneGeometry args={[0.12, 0.34, 18]} /></mesh><Box p={[0, 0.012, 0]} s={[0.3, 0.024, 0.3]} m={m.cone} /><Cyl p={[0, 0.18, 0]} r={0.062} rr={0.078} h={0.06} m={m.white} seg={18} /></group>)}
  {st.balls.map((p, i) => <Ball key={i} m={m} p={p} rot={i * 1.3} />)}{st.ball && <Ball m={m} p={st.ball.p} rot={st.ball.rot} />}
  {st.stage > 0.01 && <><Panggung m={m} k={st.stage} f={f} />{[0, 1, 2].map((i) => { const b = 0.12 * Math.abs(Math.sin(f * 0.24 + i * 1.4)); return <mesh key={i} position={[STAGE_T.x + (i - 1) * 0.2, (st.stage - 1) * 2 + 0.2 + b + i * 0.05, STAGE_T.z + 2.1 + (2 - i) * -0.32 + 0.5]} material={m.fansKamp[i]}><planeGeometry args={[9.8, 2.0]} /></mesh>; })}
    {/* crowd barrier in front of the supporters' feet */}
    <group position={[STAGE_T.x, (st.stage - 1) * 2, STAGE_T.z + 2.78]}>{Array.from({length: 7}, (_, i) => <group key={i} position={[(i - 3) * 1.42, 0, 0]}><Box p={[0, 0.27, 0]} s={[1.32, 0.34, 0.03]} m={i % 2 ? m.purple : m.orange} />{[-0.68, 0.68].map((x) => <Cyl key={x} p={[x, 0.27, 0]} r={0.025} h={0.54} m={m.silver} seg={10} />)}</group>)}
      <Cyl p={[0, 0.5, 0]} r={0.025} h={9.9} m={m.silver} r3={[0, 0, Math.PI / 2]} seg={10} /></group></>}
  {st.pickup && <Pickup m={m} q={st.pickup} f={f} />}
  <Confetti m={m} t={st.confetti} c={[STAGE_T.x, 0, STAGE_T.z + 1.4]} w={8.5} h={5} d={4} n={170} />
</>); };

/** the current place (only one is drawn per frame) */
export const LagaSet: React.FC<{m: LagaMats; f: number; st: LagaState}> = ({m, f, st}) => (<>{st.room === 'studio' && <Studio m={m} />}{st.room === 'stadion' && <Stadion m={m} f={f} st={st} />}{st.room === 'tebet' && <Tebet m={m} f={f} st={st} />}</>);
export const LagaLights: React.FC<{room: LRoom}> = ({room}) => (<>{room === 'studio' && <>
  <pointLight position={[0, 2.6, 2.8]} intensity={15} distance={8} decay={1.3} color={'#fff4e0'} /><pointLight position={[-1.6, 2.7, 0.1]} intensity={5} distance={5} decay={1.4} color={'#ffe8c0'} /><pointLight position={[1.6, 2.7, 0.1]} intensity={5} distance={5} decay={1.4} color={'#ffe8c0'} />
  <pointLight position={[-3.7, 2.0, -1.4]} intensity={7} distance={5} decay={1.4} color={'#4a9cff'} /><pointLight position={[3.7, 2.0, -1.4]} intensity={7} distance={5} decay={1.4} color={'#4a9cff'} /></>}</>);

/** solids x0 x1 y0 y1 z0 z1 name (camera / occlusion + logic) */
type B = [number, number, number, number, number, number, string];
export function lagaSolids(): B[] { const r = ROOM; return [
  [r.x0 - 0.2, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0 - 0.2, r.z0 + 0.02, 'studio back wall'], [r.x0 - 0.2, r.x0 + 0.02, -0.2, r.h + 0.2, r.z0, r.z1, 'studio left wall'], [r.x1 - 0.02, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0, r.z1, 'studio right wall'], [r.x0, r.x1, r.h - 0.02, r.h + 0.2, r.z0, r.z1, 'studio ceiling'],
  [DESK.x0, DESK.x1, 0, DESK.h, DESK.z0, DESK.z1, 'podcast desk'],
  [SX - 20, SX + 20, 0, 0.8, -12.75, -12.55, 'led boards'], [SX - 20, SX + 20, 0, WALK.y, -14.6, -12.9, 'fan walkway'], [SX - 20, SX + 20, 0, 6, -21, -14.65, 'long stand'],
  [TX - 9.3, TX - 3.9, 0, 2.7, -10.2, -7.0, 'shed'], [TX - 3.6, TX + 6.4, 0, 4.6, -13.1, -12.9, 'ball-stop fence'],
]; }
export const lagaLogicSolids = (): B[] => lagaSolids().filter((b) => !b[6].includes('ceiling') && !b[6].includes('walkway'));
