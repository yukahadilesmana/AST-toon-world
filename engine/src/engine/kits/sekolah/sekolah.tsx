// ENGINE kit "sekolah": an Indonesian high school (made for "Wancoy azan", 2026-12-15). One kit, rooms far apart on x:
//   KORIDOR  (x -8..8)    open air: the corridor in front of a row of classrooms - yellow walls over a blue band, red doors with class
//                         plates, blue jalousie windows, a cork notice board (mading), red-cream checker tiles under a teal overhang on
//                         white posts, a green schoolyard in front, three coloured bins, a bench, a banner on the fascia
//   MUSHOLLA (x 16..24)   the school prayer room inside: emerald wall with a gold star lattice over turquoise tiles, a gold mihrab arch,
//                         a red prayer carpet with gold rows, a mic on a stand + a small amplifier, a big wall clock (st.clock: 0 = 08:59,
//                         1 = 09:00), the JADWAL SHOLAT board, a Quran shelf, side windows with sun patches, a ceiling fan
//   HALAMAN  (x 34..54)   open air: the school courtyard - a small white musholla with a green pyramid roof, a gold dome + crescent and
//                         two TOA horn speakers on a pole (they shake with st.toa), a coral two-floor school block behind, a flag pole with
//                         the red-white flag, trees, a shoe rack at the door, a painted sky
//   PERPUS   (x 58..66)   the library: purple walls, full book shelves, a long table with stools, a big standing book on the table
//                         (st.book 0 down .. 1 up in front of a face), PERPUSTAKAAN + HARAP TENANG signs, a globe, a plant
//   FX       camera-facing comic cards usable in any room (see SFx)
// Ground y = 0, back walls at -z, the camera side is +z. All story state comes in SekolahState (pure function of the frame).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';
import {cv, tx, INK, FONT, rrect, fitFont, outlined, ink, drawTag, drawBurst, drawText, drawQ, drawTear, drawStar, drawSweat, drawGlow, drawLeaf,
  Bill, Box, Cyl, Plane} from '../studio/studio';

export type SRoom = 'koridor' | 'musholla' | 'halaman' | 'perpus';
export type SFxKind = 'q' | 'hah' | 'sweat' | 'tear' | 'star' | 'zzz' | 'cabut' | 'aman' | 'tes' | 'gila' | 'excl' | 'wus' | 'ssst' | 'wave' | 'waveL'
  | 'jam9' | 'duha' | 'perpus' | 'x' | 'dust' | 'ha' | 'take' | 'tok' | 'kabur';
export type SFx = {kind: SFxKind; p: V3; k: number; s?: number; rz?: number};
export type SekolahState = {room: SRoom; clock: number; toa: number; book: number; fan: number; fx: SFx[]};
export const SEKOLAH0 = (room: SRoom): SekolahState => ({room, clock: 1, toa: 0, book: 0, fan: 0, fx: []});

// ---------- layout ----------
type RoomBox = {x0: number; x1: number; z0: number; z1: number; h: number};
export const KORIDOR = {x0: -8, x1: 8, wallZ: -2.2, roofY: 3.0, postZ: 1.05};
export const MUSHOLLA: RoomBox = {x0: 16, x1: 24, z0: -2.6, z1: 6, h: 3.2};
export const MIHRAB: V3 = [20, 0, -2.6];
export const MIC: V3 = [20.75, 0, -1.55];          // the mic stand (Wancoy stands just behind it, facing the camera)
export const CLOCK: V3 = [22.55, 2.3, -2.58];
export const JADWAL: V3 = [17.55, 1.75, -2.58];
export const HALAMAN = {x0: 34, x1: 54};
export const MUSH_B = {x0: 41.2, x1: 46.8, z0: -6.4, z1: -3.0, h: 2.9};   // the musholla building in the courtyard
export const DOOR_H: V3 = [44, 0, -2.75];          // just outside its door
export const TOA: V3 = [47.7, 0, -3.9];
export const PERPUS: RoomBox = {x0: 58, x1: 66, z0: -2.4, z1: 6, h: 3.2};
export const P_TABLE = {x0: 61.0, x1: 63.0, z0: -0.85, z1: -0.05, h: 0.74};
export const P_SEAT: V3 = [62, 0, -1.25];          // the reader behind the table

type G2 = CanvasRenderingContext2D;
let seed = 77; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function star8(g: G2, x: number, y: number, r: number) { g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + Math.PI / 8, rr = i % 2 ? r * 0.72 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }

// ---------- textures ----------
function drawChecker(a: string, b: string, n = 4) { const [c, g] = cv(256, 256); const s = 256 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 256); g.moveTo(0, i * s); g.lineTo(256, i * s); g.stroke(); } return c; }
/** one 4 m bay of the classroom block: yellow wall, blue band, a red door with a class plate, a blue jalousie window */
function drawBay(cls: string) { const [c, g] = cv(1024, 768); const ppm = 256;
  g.fillStyle = '#ffcf3a'; g.fillRect(0, 0, 1024, 768);
  g.fillStyle = 'rgba(255,255,255,.18)'; for (let y = 0; y < 520; y += 40) g.fillRect(0, y, 1024, 3);
  g.fillStyle = '#2f6fd0'; g.fillRect(0, 768 - 0.9 * ppm, 1024, 0.9 * ppm); g.fillStyle = '#1f4fa0'; g.fillRect(0, 768 - 0.9 * ppm, 1024, 10);
  // door
  const dx = 110, dw = 0.95 * ppm, dh = 2.15 * ppm, dy = 768 - dh;
  g.fillStyle = '#ffffff'; g.fillRect(dx - 14, dy - 14, dw + 28, dh + 14); g.fillStyle = '#e8462a'; g.fillRect(dx, dy, dw, dh);
  g.fillStyle = '#c8321a'; for (const [x, y, w, h] of [[22, 24, 200, 240], [22, 300, 200, 230]]) g.fillRect(dx + x, dy + y, w - 0, h);
  g.fillStyle = '#ffe066'; g.beginPath(); g.arc(dx + dw - 30, dy + dh * 0.55, 12, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(dx, dy, dw, dh);
  // class plate above the door
  rrect(g, dx - 10, dy - 110, dw + 20, 80, 14); g.fillStyle = '#fffaf0'; g.fill(); ink(g, 6);
  outlined(g, cls, dx + dw / 2, dy - 70, fitFont(g, cls, 54, dw), '#1f4fa0', '#fffaf0', 0.05);
  // window (blue frame, light glass, jalousie slats)
  const wx = 470, wy = 150, ww = 1.6 * ppm, wh = 1.25 * ppm;
  g.fillStyle = '#1f5fb0'; g.fillRect(wx - 16, wy - 16, ww + 32, wh + 32);
  g.fillStyle = '#bfe8ff'; g.fillRect(wx, wy, ww, wh);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(wx + 40, wy); g.lineTo(wx + 120, wy); g.lineTo(wx + 40, wy + wh); g.lineTo(wx - 40 + 40, wy + wh); g.fill();
  g.fillStyle = '#1f5fb0'; g.fillRect(wx + ww / 2 - 8, wy, 16, wh); for (let y = wy + 26; y < wy + wh; y += 30) g.fillRect(wx, y, ww, 6);
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(wx - 16, wy - 16, ww + 32, wh + 32);
  return c; }
function drawMading() { const [c, g] = cv(640, 400); g.fillStyle = '#7a4a26'; g.fillRect(0, 0, 640, 400); g.fillStyle = '#d8a066'; g.fillRect(16, 16, 608, 368);
  for (let k = 0; k < 160; k++) { g.fillStyle = 'rgba(120,70,30,.25)'; g.fillRect(rnd() * 640, rnd() * 400, 3, 3); }
  const P = [['#ffffff', 40, 70, 150, 120, -0.06], ['#ffe066', 220, 50, 130, 170, 0.05], ['#7fd2ff', 380, 80, 200, 110, -0.04], ['#ff8fb8', 70, 220, 170, 130, 0.04], ['#b8f08a', 280, 250, 140, 110, -0.08], ['#ffffff', 450, 230, 140, 130, 0.06]] as [string, number, number, number, number, number][];
  for (const [col, x, y, w, h, r] of P) { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(r); g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = 'rgba(36,23,38,.5)'; g.lineWidth = 3; g.strokeRect(-w / 2, -h / 2, w, h);
    g.fillStyle = 'rgba(36,23,38,.35)'; for (let l = 0; l < 4; l++) g.fillRect(-w / 2 + 14, -h / 2 + 22 + l * 22, w * (0.5 + 0.3 * ((l * 7) % 3) / 2), 7);
    g.fillStyle = '#e2312b'; g.beginPath(); g.arc(0, -h / 2 + 8, 7, 0, 7); g.fill(); g.restore(); }
  outlined(g, 'MADING', 320, 36, 34, '#ffffff', INK, 0.22); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, 630, 390); return c; }
function drawBanner() { const [c, g] = cv(1024, 160); g.fillStyle = '#e2312b'; g.fillRect(0, 0, 1024, 160); g.fillStyle = '#ffffff'; g.fillRect(0, 128, 1024, 32);
  outlined(g, 'SMA TUNAS BANGSA', 512, 66, fitFont(g, 'SMA TUNAS BANGSA', 96, 900), '#ffffff', INK, 0.16); return c; }
function drawGrass() { const [c, g] = cv(256, 256); g.fillStyle = '#56c456'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,60,0,.06)'; g.fillRect(0, i * 64, 256, 64); }
  for (let k = 0; k < 500; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(30,110,40,.35)' : 'rgba(180,240,140,.35)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 5); } return c; }
function drawLattice() { const [c, g] = cv(256, 256); g.fillStyle = '#17845e'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#e8b84a'; g.lineWidth = 7; g.lineJoin = 'round';
  for (const [x, y] of [[128, 128], [0, 0], [256, 0], [0, 256], [256, 256]]) { star8(g, x, y, 58); g.stroke(); }
  for (const [x, y] of [[128, 0], [128, 256], [0, 128], [256, 128]]) { g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x, y - 26); g.lineTo(x + 26, y); g.lineTo(x, y + 26); g.closePath(); g.stroke(); }
  g.fillStyle = '#f6d27a'; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill(); return c; }
/** prayer carpet: rows of red prayer mats with gold arches (one row per 1.1 m, the arches point at the back wall) */
function drawCarpet() { const [c, g] = cv(512, 512); g.fillStyle = '#c8322a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) { const x = i * 128;
    g.fillStyle = '#a8221e'; g.fillRect(x + 6, 6, 116, 500);
    g.strokeStyle = '#f2c94c'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 18, 500); g.lineTo(x + 18, 150); g.quadraticCurveTo(x + 18, 40, x + 64, 30); g.quadraticCurveTo(x + 110, 40, x + 110, 150); g.lineTo(x + 110, 500); g.stroke();
    g.fillStyle = '#1f8a5a'; g.beginPath(); g.moveTo(x + 64, 70); for (let k = 0; k < 8; k++) { const a = -Math.PI / 2 + k * Math.PI / 4, r = k % 2 ? 10 : 22; g.lineTo(x + 64 + Math.cos(a) * r, 120 + Math.sin(a) * r); } g.closePath(); g.fill();
    g.strokeStyle = '#f2c94c'; g.lineWidth = 3; g.strokeRect(x + 30, 200, 68, 260); }
  return c; }
function drawMihrab() { const [c, g] = cv(320, 560); g.clearRect(0, 0, 320, 560);
  const arch = (m: number) => { g.beginPath(); g.moveTo(m, 560); g.lineTo(m, 190); g.quadraticCurveTo(m, 20 + m * 0.5, 160, 10 + m); g.quadraticCurveTo(320 - m, 20 + m * 0.5, 320 - m, 190); g.lineTo(320 - m, 560); g.closePath(); };
  arch(6); g.fillStyle = '#e8b84a'; g.fill(); ink(g, 10); arch(34); g.fillStyle = '#0f5a40'; g.fill();
  g.strokeStyle = '#f6d27a'; g.lineWidth = 5; star8(g, 160, 200, 46); g.stroke(); star8(g, 160, 200, 24); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(60, 300, 200, 240); return c; }
function drawClockFace() { const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512);
  g.beginPath(); g.arc(256, 256, 246, 0, 7); g.fillStyle = '#e2312b'; g.fill(); ink(g, 12);
  g.beginPath(); g.arc(256, 256, 206, 0, 7); g.fillStyle = '#fffdf6'; g.fill(); ink(g, 6);
  for (let h = 1; h <= 12; h++) { const a = (h / 12) * Math.PI * 2 - Math.PI / 2; outlined(g, String(h), 256 + Math.cos(a) * 160, 262 + Math.sin(a) * 160, 52, h === 9 ? '#e2312b' : INK, '#fffdf6', 0.02); }
  for (let m = 0; m < 60; m++) { const a = (m / 60) * Math.PI * 2; g.fillStyle = INK; g.save(); g.translate(256, 256); g.rotate(a); g.fillRect(-2, -200, 4, m % 5 ? 10 : 22); g.restore(); }
  return c; }
function drawJadwal() { const [c, g] = cv(560, 700); g.fillStyle = '#0f6a48'; rrect(g, 6, 6, 548, 688, 26); g.fill(); ink(g, 12);
  g.strokeStyle = '#e8b84a'; g.lineWidth = 6; rrect(g, 24, 24, 512, 652, 18); g.stroke();
  outlined(g, 'JADWAL SHOLAT', 280, 92, fitFont(g, 'JADWAL SHOLAT', 62, 470), '#ffe066', INK, 0.16);
  const R: [string, string][] = [['SUBUH', '04.32'], ['DZUHUR', '11.58'], ['ASHAR', '15.19'], ['MAGHRIB', '17.58'], ['ISYA', '19.11']];
  R.forEach(([n, t], i) => { const y = 200 + i * 98; g.fillStyle = i % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.12)'; g.fillRect(40, y - 40, 480, 80);
    g.font = `46px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText(n, 62, y + 2); g.textAlign = 'right'; g.fillStyle = '#ffe066'; g.fillText(t, 500, y + 2); });
  return c; }
function drawPlateSign(t: string, bg: string, fg: string, w = 900, h = 180) { const [c, g] = cv(w, h); rrect(g, 6, 6, w - 12, h - 12, 24); g.fillStyle = bg; g.fill(); ink(g, 10);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; rrect(g, 24, 22, w - 48, h - 44, 16); g.stroke();
  outlined(g, t, w / 2, h / 2 + 4, fitFont(g, t, h * 0.56, w - 90), fg, INK, 0.14); return c; }
function drawBooks() { const [c, g] = cv(512, 128); g.clearRect(0, 0, 512, 128); const cols = ['#e2312b', '#2f6fd0', '#f2b234', '#2faa6a', '#7a5ae0', '#e8783a', '#1f7f8a', '#ff5f96'];
  let x = 4; while (x < 500) { const w = 14 + Math.floor(rnd() * 16), h = 80 + Math.floor(rnd() * 44); g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(x, 128 - h, w, h);
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x, 128 - h, w, h); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 3, 128 - h + 14, w - 6, 4); x += w + 2; } return c; }
function drawShelfWall() { const [c, g] = cv(1024, 512); g.fillStyle = '#8a4a26'; g.fillRect(0, 0, 1024, 512);
  const b = drawBooks(); for (let r = 0; r < 4; r++) { const y = 10 + r * 124; g.fillStyle = '#5a2e16'; g.fillRect(0, y, 1024, 112);
    for (let k = 0; k < 2; k++) g.drawImage(b, k * 512 + (r * 97) % 60 - 30, y - 12, 512, 124); g.fillStyle = '#b8743a'; g.fillRect(0, y + 108, 1024, 14); }
  for (let x = 0; x <= 1024; x += 256) { g.fillStyle = '#6a3a1e'; g.fillRect(x - 8, 0, 16, 512); } return c; }
function drawSchool() { const [c, g] = cv(1024, 512); g.fillStyle = '#f2703e'; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#fbf6ea'; g.fillRect(0, 238, 1024, 22); g.fillRect(0, 0, 1024, 16);
  for (let fl = 0; fl < 2; fl++) for (let i = 0; i < 8; i++) { const x = 24 + i * 126, y = 40 + fl * 250;
    g.fillStyle = '#1f5fb0'; g.fillRect(x, y, 96, 150); g.fillStyle = '#bfe8ff'; g.fillRect(x + 8, y + 8, 80, 134); g.fillStyle = '#1f5fb0'; g.fillRect(x + 44, y + 8, 8, 134);
    for (let yy = y + 30; yy < y + 140; yy += 26) g.fillRect(x + 8, yy, 80, 4); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x, y, 96, 150); }
  return c; }
function drawMushFront() { const [c, g] = cv(1024, 512); g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#1f9a5a'; g.fillRect(0, 470, 1024, 42); g.fillRect(0, 0, 1024, 26);
  const arch = (x: number, w: number, top: number, col: string) => { g.beginPath(); g.moveTo(x, 470); g.lineTo(x, top + w * 0.5); g.quadraticCurveTo(x, top, x + w / 2, top - 10); g.quadraticCurveTo(x + w, top, x + w, top + w * 0.5); g.lineTo(x + w, 470); g.closePath(); g.fillStyle = col; g.fill(); ink(g, 8); };
  arch(412, 200, 150, '#3a2a1e'); g.fillStyle = '#5a3a24'; g.fillRect(430, 300, 164, 170);
  for (const x of [130, 770]) { arch(x, 124, 160, '#bfe8ff'); g.strokeStyle = '#1f9a5a'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 62, 160); g.lineTo(x + 62, 470); g.moveTo(x, 330); g.lineTo(x + 124, 330); g.stroke(); }
  rrect(g, 352, 40, 320, 86, 18); g.fillStyle = '#1f8a5a'; g.fill(); ink(g, 8); outlined(g, 'MUSHOLLA', 512, 86, fitFont(g, 'MUSHOLLA', 58, 280), '#ffe066', INK, 0.14);
  return c; }
function drawSky() { const [c, g] = cv(1024, 512); const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, '#3a9ef0'); v.addColorStop(0.7, '#9fdcff'); v.addColorStop(1, '#d8f2ff');
  g.fillStyle = v; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#ffffff'; for (const [x, y, s] of [[180, 140, 1], [620, 90, 1.3], [880, 200, 0.9]]) { for (const [dx, dy, r] of [[0, 0, 40], [44, -14, 50], [92, 0, 40], [46, 16, 44]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); } } return c; }
function drawFlag() { const [c, g] = cv(300, 200); g.fillStyle = '#e2312b'; g.fillRect(0, 0, 300, 100); g.fillStyle = '#ffffff'; g.fillRect(0, 100, 300, 100); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(0, 0, 300, 200); return c; }
function drawPaving() { const [c, g] = cv(256, 256); g.fillStyle = '#d8d4cc'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? 0 : -32; x < 256; x += 64) { g.fillStyle = ((x + y) / 32) % 3 ? '#cfcac0' : '#e4e0d8'; g.fillRect(x + 2, y + 2, 60, 28); } return c; }
function drawPurple() { const [c, g] = cv(256, 512); g.fillStyle = '#7a5ae0'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#9a7af0'; g.fillRect(0, 0, 256, 300); g.fillStyle = '#f2b234'; g.fillRect(0, 296, 256, 14); return c; }
function drawBookCover() { const [c, g] = cv(240, 320); g.fillStyle = '#1f4fb0'; g.fillRect(0, 0, 240, 320); g.fillStyle = '#ffd23a'; g.fillRect(0, 40, 240, 16); g.fillRect(0, 264, 240, 16);
  outlined(g, 'FISIKA', 120, 150, fitFont(g, 'FISIKA', 60, 200), '#ffe066', INK, 0.16); g.beginPath(); g.arc(120, 214, 26, 0, 7); g.strokeStyle = '#ffe066'; g.lineWidth = 6; g.stroke(); return c; }
function drawGlobe() { const [c, g] = cv(256, 256); g.fillStyle = '#2f8ae8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#4ac86a';
  for (const [x, y, r] of [[60, 80, 40], [150, 140, 52], [200, 60, 28], [90, 190, 30]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0.4, 0, 7); g.fill(); } return c; }
function drawCrescent() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 100, 0, 7); g.fillStyle = '#f2c94c'; g.fill(); ink(g, 8);
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(168, 108, 86, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; return c; }
// ---------- comic cards ----------
function drawZzz() { const [c, g] = cv(420, 360); g.clearRect(0, 0, 420, 360);
  for (const [x, y, s] of [[110, 290, 120], [230, 190, 92], [330, 100, 68]] as [number, number, number][]) outlined(g, 'Z', x, y, s, '#7fd2ff', INK, 0.2); return c; }
function drawWave(left = false) { const [c, g] = cv(400, 400); g.clearRect(0, 0, 400, 400); g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const r = 90 + i * 90; for (const [w, col] of [[30, INK], [16, i === 1 ? '#ffd23a' : '#ffffff']] as [number, string][]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); if (left) g.arc(400, 200, r, Math.PI * 0.78, Math.PI * 1.22); else g.arc(0, 200, r, -Math.PI * 0.22, Math.PI * 0.22); g.stroke(); } }
  return c; }
function drawExcl() { const [c, g] = cv(200, 360); g.clearRect(0, 0, 200, 360); g.beginPath(); g.moveTo(60, 20); g.lineTo(140, 20); g.lineTo(120, 240); g.lineTo(80, 240); g.closePath(); g.fillStyle = '#e2312b'; g.fill(); ink(g, 12);
  g.beginPath(); g.arc(100, 300, 34, 0, 7); g.fillStyle = '#e2312b'; g.fill(); ink(g, 12); return c; }
function drawX() { const [c, g] = cv(400, 400); g.clearRect(0, 0, 400, 400); g.lineCap = 'round';
  for (const [w, col] of [[96, INK], [66, '#e2312b']] as [number, string][]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(70, 70); g.lineTo(330, 330); g.moveTo(330, 70); g.lineTo(70, 330); g.stroke(); } return c; }
function drawDust() { const [c, g] = cv(512, 340); g.clearRect(0, 0, 512, 340);
  for (const [x, y, r] of [[120, 220, 90], [230, 160, 110], [350, 210, 95], [420, 250, 70], [260, 260, 100], [90, 270, 60]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#f4ead6'; g.fill(); ink(g, 9); }
  for (const [x, y, r] of [[120, 220, 82], [230, 160, 102], [350, 210, 87], [420, 250, 62], [260, 260, 92], [90, 270, 52]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#f4ead6'; g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round'; for (const [x, y] of [[200, 150], [300, 200], [170, 250]]) { g.beginPath(); g.arc(x, y, 22, 0.3, 4.5); g.stroke(); }
  return c; }
function drawJam9() { const [c, g] = cv(760, 420); g.clearRect(0, 0, 760, 420); g.save(); g.translate(380, 210); g.rotate(-0.06);
  rrect(g, -350, -170, 700, 340, 30); g.fillStyle = '#ffe066'; g.fill(); ink(g, 14);
  g.beginPath(); g.arc(-210, 0, 120, 0, 7); g.fillStyle = '#fffdf6'; g.fill(); ink(g, 10); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(-210, 0); g.lineTo(-210, -88); g.moveTo(-210, 0); g.lineTo(-282, 0); g.stroke();
  outlined(g, 'JAM 9', 110, -54, fitFont(g, 'JAM 9', 140, 380), '#e2312b', INK, 0.12); outlined(g, 'PAGI?!', 110, 84, fitFont(g, 'PAGI?!', 120, 380), '#ffffff', INK, 0.2); g.restore(); return c; }

const CARD: Record<Exclude<SFxKind, 'star'>, {w: number; draw: () => HTMLCanvasElement; nd?: number}> = {
  q: {w: 0.26, draw: drawQ, nd: 0.3}, hah: {w: 0.9, draw: () => drawBurst('HAH?!', '#e2312b', '#ffffff', '#ffe066')},
  sweat: {w: 0.07, draw: drawSweat, nd: 0.45}, tear: {w: 0.07, draw: drawTear, nd: 0.45}, zzz: {w: 0.5, draw: drawZzz},
  cabut: {w: 0.95, draw: () => drawBurst('CABUT!', '#ffffff', INK, '#2f6fd0')}, aman: {w: 1.0, draw: () => drawTag('ZONA AMAN', '#2faa5a', '#ffffff')},
  tes: {w: 0.9, draw: () => drawText('TES.. TES..', '#ffffff', 760, 220)}, gila: {w: 1.0, draw: () => drawBurst('LU GILA?!', '#ffd23a', INK, '#e2312b')},
  excl: {w: 0.22, draw: drawExcl, nd: 0.3}, wus: {w: 1.1, draw: drawDust}, ssst: {w: 0.8, draw: () => drawBurst('SSST!', '#ffffff', INK, '#7a5ae0')},
  wave: {w: 0.9, draw: () => drawWave(false)}, waveL: {w: 0.9, draw: () => drawWave(true)}, jam9: {w: 1.25, draw: drawJam9},
  duha: {w: 1.1, draw: () => drawTag('AZAN DUHA??', '#f2b234', '#ffffff')}, perpus: {w: 0.95, draw: () => drawTag('PERPUS', '#7a5ae0', '#ffffff')},
  x: {w: 0.5, draw: drawX}, dust: {w: 0.9, draw: drawDust}, ha: {w: 0.9, draw: () => drawBurst('HAHAHA', '#ffd23a', INK, '#7a5ae0')},
  take: {w: 1.25, draw: () => drawBurst('TAKE OVER MIC!', '#ffffff', INK, '#ff5f96', 900, 420)}, tok: {w: 0.7, draw: () => drawBurst('TOK! TOK!', '#ffd23a', INK, '#2f6fd0')},
  kabur: {w: 1.0, draw: () => drawBurst('KABUR!', '#ffffff', INK, '#ff8a2a')},
};

export type SekolahMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const card = (c: HTMLCanvasElement) => basic({map: clamp(c), alphaTest: 0.42, side: THREE.DoubleSide});
  const glowT = tx(drawGlow());
  const add = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({color: c, map: glowT, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const shadeT = (() => { const [c, g] = cv(4, 128); const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, 'rgba(20,10,30,.5)'); v.addColorStop(1, 'rgba(20,10,30,0)'); g.fillStyle = v; g.fillRect(0, 0, 4, 128); return clamp(c); })();
  const fx: Record<string, THREE.Material> = {}; for (const [k, v] of Object.entries(CARD)) fx[k] = card(v.draw());
  fx.star = new THREE.MeshBasicMaterial({map: tx(drawStar()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const fxAspect: Record<string, number> = {}; for (const k of Object.keys(CARD)) { const c = (fx[k] as THREE.MeshBasicMaterial).map!.image as HTMLCanvasElement; fxAspect[k] = c.height / c.width; }
  return {
    shade: new THREE.MeshBasicMaterial({map: shadeT, transparent: true, depthWrite: false, toneMapped: false, fog: false}),
    sunPatch: add('#ffd890', 0.5), warmGlow: add('#ffcf8a', 0.4), white: toon({color: '#f8f6f0'}), dark: toon({color: '#2a2630'}), ink: toon({color: INK}),
    sky: basic({map: clamp(drawSky())}), grass: toon({map: tx(drawGrass(), 10, 6)}), trunk: toon({color: '#8a5a32'}), treeTop: toon({color: '#2f9a4a'}), treeTop2: toon({color: '#46b85a'}),
    leaf: toon({map: clamp(drawLeaf()), alphaTest: 0.5, side: THREE.DoubleSide}), pot: toon({color: '#e8783a'}),
    // koridor
    tiles: toon({map: tx(drawChecker('#e2453a', '#f8ecd2'), 8, 2)}), bays: ['XI IPS 1', 'XI IPS 2', 'XI IPS 3', 'XI IPA 1'].map((n) => toon({map: clamp(drawBay(n))})),
    overhang: toon({color: '#1fa8a0'}), fascia: toon({color: '#e8582a'}), post: toon({color: '#fbfaf6'}), postBase: toon({color: '#e2312b'}), roofTile: toon({color: '#c8502a'}),
    banner: basic({map: clamp(drawBanner())}), mading: toon({map: clamp(drawMading())}), bench: toon({color: '#2f6fd0'}), benchLeg: toon({color: '#2a2630'}),
    bins: [toon({color: '#2faa5a'}), toon({color: '#f2b234'}), toon({color: '#e2312b'})], curb: toon({color: '#d8d2c4'}),
    // musholla
    lattice: toon({map: tx(drawLattice(), 7, 2)}), wainscot: toon({map: tx(drawChecker('#2fb0a8', '#e8fff8', 4), 16, 2)}), sideWall: toon({color: '#1fa8a0'}),
    carpet: toon({map: tx(drawCarpet(), 2, 2)}), mihrab: toon({map: clamp(drawMihrab()), alphaTest: 0.4}), gold: toon({color: '#e8b84a'}), ceil: toon({color: '#fff6e0'}),
    clockFace: basic({map: clamp(drawClockFace()), alphaTest: 0.4}), hand: basic({color: INK}), jadwal: basic({map: clamp(drawJadwal())}),
    mushSign: basic({map: clamp(drawPlateSign('MUSHOLLA AL-ILMI', '#1f8a5a', '#ffe066'))}), shelf: toon({color: '#8a4a26'}), books: toon({map: clamp(drawBooks()), alphaTest: 0.5}),
    window: basic({color: '#d8f4ff'}), frame: toon({color: '#1f8a5a'}), metal: toon({color: '#3a3a44'}), chrome: toon({color: '#c8ccd6'}), mic: toon({color: '#26242c'}), micHead: toon({color: '#8a8e98'}),
    amp: toon({color: '#2a2a32'}), ampFace: toon({color: '#e2312b'}), fan: toon({color: '#fbfaf6'}),
    // halaman
    paving: toon({map: tx(drawPaving(), 12, 8)}), school: toon({map: clamp(drawSchool())}), schoolRoof: toon({color: '#2f6fd0'}), mushWall: toon({color: '#fbf6ea'}), mushFront: toon({map: clamp(drawMushFront())}),
    green: toon({color: '#1f9a5a'}), dome: toon({color: '#f2c94c'}), crescent: basic({map: clamp(drawCrescent()), alphaTest: 0.4, side: THREE.DoubleSide}),
    toa: toon({color: '#e8eaf0'}), toaIn: toon({color: '#3a3a44'}), flag: toon({map: clamp(drawFlag()), side: THREE.DoubleSide}), pole: toon({color: '#fbfaf6'}),
    shoes: [toon({color: '#26242c'}), toon({color: '#e2312b'}), toon({color: '#2f6fd0'}), toon({color: '#fbfaf6'})],
    // perpus
    purple: toon({map: tx(drawPurple(), 6, 1)}), shelfWall: toon({map: tx(drawShelfWall(), 2, 1)}), pFloor: toon({map: tx(drawChecker('#3a7ad0', '#5a9ae8'), 8, 8)}),
    pSign: basic({map: clamp(drawPlateSign('PERPUSTAKAAN', '#f2b234', '#ffffff'))}), tenang: basic({map: clamp(drawPlateSign('HARAP TENANG', '#e2312b', '#ffffff', 700, 180))}),
    bookTitle: toon({map: clamp(drawBookCover())}), table: toon({color: '#c27e40'}), tableEdge: toon({color: '#8a4a26'}), stool: toon({color: '#6a3a1e'}), bookCover: toon({color: '#1f4fb0'}), bookPage: toon({color: '#fffaf0'}),
    globe: toon({map: clamp(drawGlobe())}), cabinet: toon({color: '#1fa8a0'}),
    fx, fxAspect,
  };
}
export const useSekolahMats = () => useMemo(() => makeMats(), []);

// ---------- pieces ----------
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const Shell: React.FC<{r: RoomBox; wall: THREE.Material; side?: THREE.Material; floor: THREE.Material; ceil?: THREE.Material; m: SekolahMats}> = ({r, wall, side, floor, ceil, m}) => {
  const W = r.x1 - r.x0, D = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
  return (<>
    <Plane p={[cx, 0, cz]} s={[W, D]} m={floor} r={FLOOR} />
    <Plane p={[cx, r.h / 2, r.z0]} s={[W, r.h]} m={wall} />
    <Plane p={[r.x0, r.h / 2, cz]} s={[D, r.h]} m={side ?? wall} r={[0, Math.PI / 2, 0]} />
    <Plane p={[r.x1, r.h / 2, cz]} s={[D, r.h]} m={side ?? wall} r={[0, -Math.PI / 2, 0]} />
    {ceil && <mesh position={[cx, r.h, cz]} rotation={[Math.PI / 2, 0, 0]} material={ceil}><planeGeometry args={[W, D]} /></mesh>}
    <mesh position={[cx, r.h - 0.45, r.z0 + 0.012]} material={m.shade}><planeGeometry args={[W, 0.9]} /></mesh>
    <mesh position={[r.x0 + 0.012, r.h - 0.45, cz]} rotation={[0, Math.PI / 2, 0]} material={m.shade}><planeGeometry args={[D, 0.9]} /></mesh>
    <mesh position={[r.x1 - 0.012, r.h - 0.45, cz]} rotation={[0, -Math.PI / 2, 0]} material={m.shade}><planeGeometry args={[D, 0.9]} /></mesh>
  </>);
};
const Tree: React.FC<{m: SekolahMats; p: V3; s?: number}> = ({m, p, s = 1}) => (<group position={p} scale={s}>
  <Cyl p={[0, 0.8, 0]} r={0.14} rr={0.18} h={1.6} m={m.trunk} seg={8} />
  <mesh position={[0, 2.1, 0]} material={m.treeTop} castShadow><sphereGeometry args={[0.95, 14, 10]} /></mesh>
  <mesh position={[0.45, 2.5, 0.3]} material={m.treeTop2} castShadow><sphereGeometry args={[0.6, 12, 8]} /></mesh></group>);
const PlantPot: React.FC<{m: SekolahMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl p={[0, 0.2, 0]} r={0.2} rr={0.26} h={0.4} m={m.pot} />
  {Array.from({length: 7}, (_, i) => { const a = i * 2.39; return <mesh key={i} position={[Math.cos(a) * 0.2, 0.75 + (i % 3) * 0.12, Math.sin(a) * 0.2]} rotation={[-0.4, a, 0.3]} material={m.leaf} castShadow><planeGeometry args={[0.5, 0.34]} /></mesh>; })}
</group>);

// ---------- KORIDOR ----------
const Koridor: React.FC<{m: SekolahMats}> = ({m}) => { const K = KORIDOR, wz = K.wallZ;
  return (<>
    <mesh position={[0, 7, -24]} material={m.sky}><planeGeometry args={[70, 26]} /></mesh>
    <Plane p={[0, 0, 7]} s={[40, 14]} m={m.grass} r={FLOOR} />
    <Plane p={[0, 0.06, (wz + K.postZ + 0.3) / 2]} s={[16.4, K.postZ + 0.3 - wz]} m={m.tiles} r={FLOOR} />
    <Box p={[0, 0.03, K.postZ + 0.32]} s={[16.4, 0.12, 0.16]} m={m.curb} />
    {/* the classroom block: four bays, the roof slab above */}
    {m.bays.map((b, i) => <mesh key={i} position={[-6 + i * 4, 1.5, wz]} material={b}><planeGeometry args={[4, 3]} /></mesh>)}
    <Box p={[0, 1.5, wz - 0.34]} s={[16.4, 3.0, 0.6]} m={m.white} />
    <mesh position={[0, 2.9, wz + 0.4]} rotation={[0, 0, 0]} material={m.shade}><planeGeometry args={[16, 0.25]} /></mesh>
    {/* the overhang: teal underside, an orange fascia with the school banner, white posts on red bases */}
    <mesh position={[0, K.roofY, (wz + K.postZ) / 2]} rotation={[Math.PI / 2, 0, 0]} material={m.overhang}><planeGeometry args={[16.4, K.postZ - wz + 0.4]} /></mesh>
    <Box p={[0, K.roofY + 0.18, K.postZ + 0.15]} s={[16.4, 0.4, 0.14]} m={m.fascia} />
    <mesh position={[0, K.roofY + 0.18, K.postZ + 0.23]} material={m.banner}><planeGeometry args={[3.2, 0.5]} /></mesh>
    <mesh position={[0, K.roofY + 0.75, wz - 0.4]} rotation={[-0.5, 0, 0]} material={m.roofTile} castShadow><planeGeometry args={[16.6, 2.4]} /></mesh>
    {[-7.9, 7.9].map((x) => <group key={x}><Box p={[x, 1.5, K.postZ]} s={[0.18, 3.0, 0.18]} m={m.post} /><Box p={[x, 0.2, K.postZ]} s={[0.24, 0.4, 0.24]} m={m.postBase} /></group>)}
    {/* mading, bench, bins, plants */}
    <group position={[-0.2, 0, wz + 0.45]}><Box p={[-0.7, 0.75, 0]} s={[0.06, 1.5, 0.06]} m={m.benchLeg} /><Box p={[0.7, 0.75, 0]} s={[0.06, 1.5, 0.06]} m={m.benchLeg} />
      <mesh position={[0, 1.3, 0.04]} material={m.mading}><planeGeometry args={[1.5, 0.94]} /></mesh></group>
    <Box p={[-2.6, 0.42, wz + 0.3]} s={[1.5, 0.07, 0.36]} m={m.bench} />{[-3.2, -2.0].map((x) => <Box key={x} p={[x, 0.2, wz + 0.3]} s={[0.06, 0.4, 0.32]} m={m.benchLeg} />)}
    {m.bins.map((b, i) => <Cyl key={i} p={[5.6 + i * 0.42, 0.3, wz + 0.3]} r={0.17} rr={0.19} h={0.6} m={b} seg={14} />)}
    <PlantPot m={m} p={[-5.2, 0, wz + 0.35]} /><PlantPot m={m} p={[6.9, 0, wz + 0.35]} />
    <Tree m={m} p={[-6.5, 0, 5.5]} s={1.2} /><Tree m={m} p={[6.8, 0, 6.5]} s={1.1} />
  </>); };

// ---------- MUSHOLLA ----------
const Musholla: React.FC<{m: SekolahMats; st: SekolahState; f: number}> = ({m, st, f}) => { const r = MUSHOLLA;
  const min = st.clock >= 1 ? 0 : 59, hr = st.clock >= 1 ? 9 : 8, ma = -(min / 60) * Math.PI * 2, ha = -(((hr % 12) + min / 60) / 12) * Math.PI * 2;
  const fanA = st.fan * 0.5 + f * 0.25;
  return (<>
    <Shell r={r} wall={m.lattice} side={m.sideWall} floor={m.carpet} ceil={m.ceil} m={m} />
    <mesh position={[20, 0.55, r.z0 + 0.02]} material={m.wainscot}><planeGeometry args={[r.x1 - r.x0, 1.1]} /></mesh>
    <Box p={[20, 1.12, r.z0 + 0.03]} s={[r.x1 - r.x0, 0.06, 0.06]} m={m.gold} />
    {/* mihrab + its sign */}
    <mesh position={[MIHRAB[0], 1.25, r.z0 + 0.045]} material={m.mihrab}><planeGeometry args={[1.43, 2.5]} /></mesh>
    <mesh position={[MIHRAB[0], 2.82, r.z0 + 0.045]} material={m.mushSign}><planeGeometry args={[2.3, 0.46]} /></mesh>
    {/* wall clock (hands move with st.clock) and the prayer times board */}
    <group position={CLOCK}>
      <mesh position={[0, 0, 0.02]} material={m.clockFace}><planeGeometry args={[0.8, 0.8]} /></mesh>
      <mesh position={[0, 0, 0.035]} rotation={[0, 0, ha]} material={m.hand}><planeGeometry args={[0.035, 0.38]} /></mesh>
      <mesh position={[0, 0, 0.05]} rotation={[0, 0, ma]} material={m.hand}><planeGeometry args={[0.024, 0.56]} /></mesh>
    </group>
    <mesh position={JADWAL} material={m.jadwal}><planeGeometry args={[0.86, 1.08]} /></mesh>
    {/* the mic on its stand + a small amplifier with a cable */}
    <group position={MIC}>
      <Cyl p={[0, 0.015, 0]} r={0.15} h={0.03} m={m.metal} />
      <Cyl p={[0, 0.55, 0]} r={0.012} h={1.1} m={m.chrome} seg={8} />
      <group position={[0, 1.12, -0.04]} rotation={[-0.9, 0, 0]}><Cyl p={[0, 0, 0]} r={0.02} rr={0.026} h={0.12} m={m.mic} seg={10} />
        <mesh position={[0, 0.08, 0]} material={m.micHead}><sphereGeometry args={[0.038, 12, 10]} /></mesh></group></group>
    <Box p={[21.5, 0.22, -2.3]} s={[0.5, 0.44, 0.3]} m={m.amp} /><mesh position={[21.5, 0.24, -2.135]} material={m.ampFace}><circleGeometry args={[0.13, 20]} /></mesh>
    {/* Quran shelf, windows with sun patches, the ceiling fan */}
    <Box p={[23.3, 0.5, -2.35]} s={[1.0, 1.0, 0.4]} m={m.shelf} />
    {[0.32, 0.74].map((y) => <mesh key={y} position={[23.3, y, -2.14]} material={m.books}><planeGeometry args={[0.9, 0.24]} /></mesh>)}
    {[-0.6, 2.4].map((z) => <group key={z}><mesh position={[r.x0 + 0.02, 1.75, z]} rotation={[0, Math.PI / 2, 0]} material={m.window}><planeGeometry args={[1.1, 1.2]} /></mesh>
      <Box p={[r.x0 + 0.03, 1.75, z]} s={[0.05, 1.3, 0.08]} m={m.frame} /><Box p={[r.x0 + 0.03, 1.75, z]} s={[0.044, 0.08, 1.2]} m={m.frame} />
      <mesh position={[r.x0 + 1.4, 0.01, z + 0.3]} rotation={FLOOR} material={m.sunPatch}><planeGeometry args={[1.6, 1.0]} /></mesh></group>)}
    <group position={[20, 3.0, 0.6]}><Cyl p={[0, 0.08, 0]} r={0.012} h={0.16} m={m.metal} seg={6} /><Cyl p={[0, -0.02, 0]} r={0.09} h={0.08} m={m.fan} seg={12} />
      <group rotation={[0, fanA, 0]}>{[0, 1, 2].map((i) => <Box key={i} p={[Math.cos(i * 2.09) * 0.42, -0.04, Math.sin(i * 2.09) * 0.42]} s={[0.72, 0.012, 0.14]} r={[0, -i * 2.09, 0]} m={m.fan} cast={false} />)}</group></group>
  </>); };

// ---------- HALAMAN ----------
const Halaman: React.FC<{m: SekolahMats; st: SekolahState; f: number}> = ({m, st, f}) => { const B = MUSH_B, cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2;
  const sh = st.toa * 0.06 * Math.sin(f * 2.3), sh2 = st.toa * 0.05 * Math.sin(f * 2.9 + 1);
  return (<>
    <mesh position={[44, 8, -26]} material={m.sky}><planeGeometry args={[80, 28]} /></mesh>
    <Plane p={[44, 0, 0]} s={[44, 30]} m={m.paving} r={FLOOR} />
    <Plane p={[36.4, 0.01, 2]} s={[4, 8]} m={m.grass} r={FLOOR} /><Plane p={[51.8, 0.01, 2]} s={[4, 8]} m={m.grass} r={FLOOR} />
    {/* the school block behind */}
    <Box p={[44, 3.2, -12.5]} s={[28, 6.4, 2]} m={m.white} />
    <mesh position={[44, 3.0, -11.42]} material={m.school}><planeGeometry args={[28, 6]} /></mesh>
    <mesh position={[44, 6.9, -12.2]} rotation={[-0.35, 0, 0]} material={m.schoolRoof}><planeGeometry args={[28.6, 2.6]} /></mesh>
    {/* the musholla: white walls, a green pyramid roof, a gold dome + crescent, the front with its door */}
    <Box p={[cx, B.h / 2, cz]} s={[B.x1 - B.x0, B.h, B.z1 - B.z0]} m={m.mushWall} />
    <mesh position={[cx, B.h / 2, B.z1 + 0.05]} material={m.mushFront}><planeGeometry args={[B.x1 - B.x0, B.h]} /></mesh>
    <mesh position={[cx, B.h + 0.85, cz]} rotation={[0, Math.PI / 4, 0]} material={m.green} castShadow><coneGeometry args={[(B.x1 - B.x0) * 0.78, 1.7, 4]} /></mesh>
    <mesh position={[cx, B.h + 1.85, cz]} material={m.dome} castShadow><sphereGeometry args={[0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <Cyl p={[cx, B.h + 2.3, cz]} r={0.02} h={0.5} m={m.dome} seg={6} />
    <mesh position={[cx, B.h + 2.62, cz]} material={m.crescent}><planeGeometry args={[0.4, 0.4]} /></mesh>
    {/* TOA horns on a pole (they shake while the azan plays) */}
    <group position={TOA}>
      <Cyl p={[0, 2.6, 0]} r={0.04} h={5.2} m={m.metal} seg={8} />
      <group position={[sh, 4.9, 0]} rotation={[0, 0, sh2]}>
        {[-1, 1].map((d) => <group key={d} rotation={[0, d * 0.55, 0]}><mesh position={[d * 0.28, 0, 0.1]} rotation={[0, 0, d * Math.PI / 2]} material={m.toa} castShadow><cylinderGeometry args={[0.07, 0.3, 0.5, 16, 1, true]} /></mesh>
          <mesh position={[d * 0.03, 0, 0.1]} rotation={[0, 0, d * Math.PI / 2]} material={m.toaIn}><cylinderGeometry args={[0.07, 0.07, 0.08, 10]} /></mesh></group>)}</group></group>
    {/* shoe rack at the door, the flag pole, trees */}
    <Box p={[42.4, 0.2, -2.7]} s={[1.0, 0.4, 0.3]} m={m.shelf} />
    {[0, 1, 2, 3].map((i) => <Box key={i} p={[42.05 + i * 0.24, 0.45, -2.7]} s={[0.1, 0.06, 0.22]} m={m.shoes[i]} cast={false} />)}
    <Cyl p={[38.6, 2.8, -3.4]} r={0.05} h={5.6} m={m.pole} seg={8} />
    <mesh position={[39.15, 5.0, -3.4]} rotation={[0, 0, 0.04 * Math.sin(f * 0.2)]} material={m.flag}><planeGeometry args={[1.0, 0.66]} /></mesh>
    <Tree m={m} p={[36.6, 0, -5]} s={1.3} /><Tree m={m} p={[51.2, 0, -4.6]} s={1.2} /><Tree m={m} p={[53.5, 0, 1.6]} s={1.0} />
  </>); };

// ---------- PERPUS ----------
const Perpus: React.FC<{m: SekolahMats; st: SekolahState}> = ({m, st}) => { const r = PERPUS, T = P_TABLE, tx0 = (T.x0 + T.x1) / 2, tz = (T.z0 + T.z1) / 2;
  return (<>
    <Shell r={r} wall={m.purple} floor={m.pFloor} ceil={m.ceil} m={m} />
    <mesh position={[62, 1.25, r.z0 + 0.03]} material={m.shelfWall}><planeGeometry args={[7.6, 2.5]} /></mesh>
    <mesh position={[62, 2.83, r.z0 + 0.06]} material={m.pSign}><planeGeometry args={[2.4, 0.48]} /></mesh>
    <mesh position={[r.x0 + 0.02, 2.0, 0.4]} rotation={[0, Math.PI / 2, 0]} material={m.tenang}><planeGeometry args={[1.5, 0.39]} /></mesh>
    {/* the long table, stools, books, the big standing book (st.book raises it in front of the reader's face) */}
    <Box p={[tx0, T.h - 0.025, tz]} s={[T.x1 - T.x0, 0.05, T.z1 - T.z0]} m={m.table} />
    <Box p={[tx0, T.h - 0.07, T.z1 - 0.015]} s={[T.x1 - T.x0 + 0.012, 0.06, 0.05]} m={m.tableEdge} />
    {[[T.x0 + 0.1, T.z0 + 0.1], [T.x1 - 0.1, T.z0 + 0.1], [T.x0 + 0.1, T.z1 - 0.1], [T.x1 - 0.1, T.z1 - 0.1]].map(([x, z], i) => <Box key={i} p={[x, T.h / 2 - 0.03, z]} s={[0.06, T.h - 0.05, 0.06]} m={m.tableEdge} />)}
    {[61.3, 62.7].map((x) => <Box key={x} p={[x, T.h + 0.04, tz + 0.1]} s={[0.32, 0.08, 0.24]} m={m.bookCover} />)}
    <group position={[tx0, T.h + 0.01 + st.book * 0.22, tz - 0.12]}>
      {[-1, 1].map((d) => <group key={d} rotation={[0, d * 0.42, 0]}>
        <mesh position={[d * 0.16, 0.21 + (d > 0 ? 0.003 : 0), 0]} material={m.bookCover} castShadow><boxGeometry args={[0.32, 0.42, 0.02]} /></mesh>
        <mesh position={[d * 0.15, 0.21 + (d > 0 ? 0.003 : 0), -0.014]} material={m.bookPage}><boxGeometry args={[0.3, 0.4, 0.01]} /></mesh>
        <mesh position={[d * 0.16, 0.21 + (d > 0 ? 0.003 : 0), 0.014]} material={m.bookTitle}><planeGeometry args={[0.3, 0.4]} /></mesh></group>)}</group>
    <Cyl p={[P_SEAT[0], 0.22, P_SEAT[2] - 0.1]} r={0.2} h={0.44} m={m.stool} seg={14} />
    {/* globe on a teal cabinet, a plant */}
    <Box p={[59.0, 0.45, -1.9]} s={[0.9, 0.9, 0.5]} m={m.cabinet} />
    <mesh position={[59.0, 1.15, -1.9]} material={m.globe} castShadow><sphereGeometry args={[0.24, 20, 14]} /></mesh>
    <PlantPot m={m} p={[65.2, 0, -1.8]} />
  </>); };

/** the current room (only one is drawn per frame) */
export const SekolahSet: React.FC<{m: SekolahMats; f: number; st: SekolahState}> = ({m, f, st}) => (<>
  {st.room === 'koridor' && <Koridor m={m} />}
  {st.room === 'musholla' && <Musholla m={m} st={st} f={f} />}
  {st.room === 'halaman' && <Halaman m={m} st={st} f={f} />}
  {st.room === 'perpus' && <Perpus m={m} st={st} />}
</>);
/** comic cards (camera-facing, depth-tested) */
export const SekolahFx: React.FC<{m: SekolahMats; st: SekolahState; cam: THREE.Vector3}> = ({m, st, cam}) => (<>
  {st.fx.map((e, i) => {
    if (e.kind === 'star') return <Bill key={i} p={e.p} m={m.fx.star} w={0.3 * (e.s ?? 1)} h={0.3 * (e.s ?? 1)} cam={cam} k={e.k} rz={e.rz ?? 0} ro={45} nd={0.3} />;
    const C = CARD[e.kind], w = C.w * (e.s ?? 1);
    return <Bill key={i} p={e.p} m={m.fx[e.kind]} w={w} h={w * m.fxAspect[e.kind]} cam={cam} k={e.k} rz={e.rz ?? 0} nd={C.nd ?? 0} />;
  })}
</>);
/** practical lights per room (the engine adds the sun / sky / interior lamp) */
export const SekolahLights: React.FC<{room: SRoom}> = ({room}) => (<>
  {room === 'musholla' && <>
    <pointLight position={[20, 2.6, 0.4]} intensity={7} distance={6} decay={1.4} color={'#fff2dc'} />
    <pointLight position={[17.2, 1.8, 0.4]} intensity={4} distance={4} decay={1.5} color={'#ffd890'} />
    <pointLight position={[20, 1.7, 3.0]} intensity={6} distance={7} decay={1.4} color={'#fff6e8'} />
  </>}
  {room === 'perpus' && <>
    <pointLight position={[62, 2.7, 1.2]} intensity={5} distance={6} decay={1.4} color={'#fff2dc'} />
    <pointLight position={[62, 1.7, 3.4]} intensity={4} distance={7} decay={1.4} color={'#f0e8ff'} />
  </>}
</>);

/** solids x0 x1 y0 y1 z0 z1 name (camera / occlusion + logic) */
type B = [number, number, number, number, number, number, string];
const shellBoxes = (r: RoomBox, n: string, ceil = true): B[] => [
  [r.x0 - 0.2, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0 - 0.2, r.z0 + 0.02, `${n} wall back`],
  [r.x0 - 0.2, r.x0 + 0.02, -0.2, r.h + 0.2, r.z0, r.z1, `${n} wall left`],
  [r.x1 - 0.02, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0, r.z1, `${n} wall right`],
  ...(ceil ? [[r.x0, r.x1, r.h - 0.02, r.h + 0.2, r.z0, r.z1, `${n} ceiling`] as B] : [])];
export function sekolahSolids(): B[] {
  const K = KORIDOR;
  return [
    [K.x0 - 0.2, K.x1 + 0.2, 0, 3.4, K.wallZ - 0.6, K.wallZ + 0.01, 'classrooms'],
    [K.x0 - 0.2, K.x1 + 0.2, K.roofY - 0.02, K.roofY + 0.5, K.wallZ, K.postZ + 0.25, 'overhang'],
    ...[-7.9, 7.9].map((x) => [x - 0.12, x + 0.12, 0, K.roofY, K.postZ - 0.12, K.postZ + 0.12, `post ${x}`] as B),
    [-3.4, -1.8, 0, 0.46, K.wallZ + 0.1, K.wallZ + 0.5, 'bench'], [-0.98, 0.58, 0, 1.8, K.wallZ + 0.4, K.wallZ + 0.52, 'mading'], [5.4, 6.7, 0, 0.6, K.wallZ + 0.1, K.wallZ + 0.5, 'bins'],
    ...shellBoxes(MUSHOLLA, 'musholla'), [21.25, 21.75, 0, 0.44, -2.45, -2.15, 'amplifier'], [22.8, 23.8, 0, 1.0, -2.55, -2.15, 'quran shelf'],
    [MUSH_B.x0, MUSH_B.x1, 0, MUSH_B.h + 1.8, MUSH_B.z0, MUSH_B.z1, 'musholla building'], [30, 58, 0, 7, -13.5, -11.5, 'school block'],
    [TOA[0] - 0.1, TOA[0] + 0.1, 0, 5.3, TOA[2] - 0.1, TOA[2] + 0.1, 'toa pole'], [41.9, 42.9, 0, 0.5, -2.85, -2.55, 'shoe rack'],
    ...shellBoxes(PERPUS, 'perpus'), [P_TABLE.x0, P_TABLE.x1, 0, P_TABLE.h, P_TABLE.z0, P_TABLE.z1, 'library table'], [58.55, 59.45, 0, 1.4, -2.15, -1.65, 'globe cabinet'],
  ];
}
export const sekolahLogicSolids = (): B[] => sekolahSolids().filter((b) => !b[6].includes('ceiling') && b[6] !== 'overhang');
