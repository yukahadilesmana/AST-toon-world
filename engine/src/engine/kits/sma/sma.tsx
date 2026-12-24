// ENGINE kit "sekolah": an Indonesian SMA classroom + the counselling room (RUANG BP) + a story FX layer
// (made for "Bedul robot-robotan di kelas", 2026-12-14).
//   KELAS  x -5 .. 5, z -3.6 (whiteboard wall = front of the class) .. 3.6 (back wall). Mustard walls over a teal dado, terracotta tiles,
//          a whiteboard (EKONOMI lesson + supply/demand chart; the girl's answer and the robot scribbles are revealed by SekolahState),
//          a RAJIN PANGKAL PANDAI banner, a clock, a red-white flag, the teacher's desk (tissue box), 3 x 3 double desks with chairs,
//          windows with sky + trees on the right wall (warm sun patches on the floor), a door + class chart on the left wall, the back wall
//          with the mading, the JADWAL PIKET chart, a broom and a bin. A ceiling with TL lamps.
//          CAMERA-AWARE WALLS: any wall (and the ceiling) between the camera and the room is hidden, so the room can be shot from every
//          side (reverse shots from the board look at the students' faces with the back wall behind them).
//   BP     x 30 .. 36: maroon walls over wood, plank floor, the GURU BP desk with a name plate, a filing cabinet, a RUANG BP plaque, a TATA
//          TERTIB poster, a plant; a back door that opens on a bright backlight (light rays + floor glow + stage smoke).
//   PROPS  a mineral-water bottle standing on Bedul's desk, an upturned school cap with coins (patungan) on the BP desk; (2026-12-15,
//          "Nyang mane ruangannye") a guest chair in front of the BP desk (the wali) and the SURAT PERJANJIAN sheet + materai on the desk.
//   FX     SkFx: camera-facing comic cards (TEP!, TUDUDU!, muzzle flashes, ZZT! + sparks, smoke, NYEEK!, the DEWASA. stamp, MAJU! bubble,
//          ? ! ?!, name tags, the label close-up, tears, a broken heart + GAK DIHARGAIN, DIPANGGIL!, the INSIDEN PATUNGAN title, coins).
//          HD: every card is drawn on a supersampled canvas (hi()) and the depth-ignoring ones go to the engine Overlay (always sharp).
// Ground y = 0. Every state is a pure function of the frame (set in the story's stage.ts). Generic school: no real emblem / photo / brand.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {Overlay} from '../../render/overlay';
import type {V3} from '../../core/clock';

// ---------- layout ----------
export const WH = 3.0;
export const KL = {x0: -5.0, x1: 5.0, zb: -3.6, zk: 3.6};
export const BOARD = {x0: -2.3, x1: 2.3, y0: 0.9, y1: 2.25, z: KL.zb + 0.05};
/** board regions (x, metres) revealed later: the girl's answer and the robot scribbles */
export const ANS = {x0: 0.15, x1: 1.25, y0: 1.08, y1: 2.05}, SCRIB = {x0: -1.25, x1: 0.05, y0: 1.0, y1: 1.62};
export const TDESK = {x: 3.25, z: -2.45, w: 1.4, d: 0.7, h: 0.76};
export const TCHAIR: V3 = [3.25, 0, -3.05];
export const DESK = {w: 1.3, d: 0.5, h: 0.72};
export const DESK_X = [-2.6, 0, 2.6], DESK_Z = [-1.3, 0.1, 1.5];
export const SEAT_DZ = 0.52;
/** student seat (floor point): column 0..2 (x -2.6 / 0 / 2.6), row 0..2 (front / middle / back), side -1 left seat, +1 right seat */
export const seat = (col: number, row: number, side: -1 | 1): V3 => [DESK_X[col] + side * 0.32, 0, DESK_Z[row] + SEAT_DZ];
export const AISLE = [-1.3, 1.3];
export const KDOOR = {z: 2.55, w: 0.95, h: 2.15};      // in the left wall (x = KL.x0), near the back
export const WIN_Z = [-2.3, -0.1, 2.1];                // windows in the right wall (the engine sun comes from +x)
export const BEDUL_BOTTLE: V3 = [DESK_X[1] - 0.12, DESK.h, DESK_Z[2] + 0.06];
export const BP = {x0: 30.0, x1: 36.0, zb: -2.6, zf: 2.4};
export const BPDESK = {x: 31.55, z: -1.35, w: 1.5, d: 0.75, h: 0.76};
export const BPCHAIR: V3 = [31.55, 0, -2.0];
export const BPDOOR = {x: 34.55, w: 0.95, h: 2.1};
export const CAP: V3 = [BPDESK.x + 0.45, BPDESK.h, BPDESK.z + 0.12];
/** the wali's guest chair at the front-right corner of the BP desk, turned toward the GURU BP (sitter yaw BPGUEST_FACE) */
export const BPGUEST: V3 = [BPDESK.x + 1.12, 0, BPDESK.z + 0.66];
export const BPGUEST_FACE = -1.2;   // turned toward the desk side, 3/4 to a camera in front of the room
/** the SURAT PERJANJIAN sheet on the BP desk (centre of the sheet, top of the desk) */
export const SURAT: V3 = [BPDESK.x + 0.12, BPDESK.h + 0.004, BPDESK.z + 0.16];

export type FxId = 'tep' | 'tududu' | 'muzzle' | 'zzt' | 'spark' | 'smoke' | 'nyeek' | 'dewasa' | 'maju' | 'q' | 'ex' | 'qex' | 'tagAde' | 'tagBudi'
  | 'label' | 'tear' | 'heart' | 'hargai' | 'dipanggil' | 'patungan' | 'coin' | 'dots'
  | 'nyangmane' | 'nyangmane2' | 'siapa' | 'tagWali' | 'tagBP' | 'mata' | 'callTopi' | 'callMullet' | 'okem' | 'kilau' | 'surat' | 'materai' | 'bandel'
  | 'cenggo' | 'tambahin' | 'gosip' | 'gosip2' | 'masa' | 'heboh' | 'poof' | 'think';
/** base size (m) of every card: [w, h] */
export const FX_SIZE: Record<FxId, [number, number]> = {
  tep: [0.62, 0.38], tududu: [1.5, 0.75], muzzle: [0.34, 0.34], zzt: [0.86, 0.56], spark: [0.26, 0.26], smoke: [0.62, 0.53], nyeek: [1.2, 0.5],
  dewasa: [1.7, 0.8], maju: [1.15, 0.75], q: [0.3, 0.3], ex: [0.3, 0.3], qex: [0.7, 0.7], tagAde: [0.75, 0.29], tagBudi: [0.85, 0.29],
  label: [1.4, 1.22], tear: [0.07, 0.105], heart: [0.75, 0.7], hargai: [1.9, 0.5], dipanggil: [1.9, 0.89], patungan: [2.3, 1.1], coin: [0.16, 0.16], dots: [0.55, 0.37],
  nyangmane: [1.75, 1.12], nyangmane2: [1.75, 1.12], siapa: [1.1, 0.69], tagWali: [1.05, 0.3], tagBP: [0.98, 0.29], mata: [1.5, 0.62],
  callTopi: [0.8, 0.5], callMullet: [0.95, 0.5], okem: [1.3, 0.61], kilau: [0.3, 0.3], surat: [1.15, 1.45], materai: [1.4, 1.25], bandel: [1.6, 0.75],
  cenggo: [1.6, 1.15], tambahin: [1.35, 0.75], gosip: [1.3, 0.72], gosip2: [1.3, 0.72], masa: [0.9, 0.62], heboh: [1.3, 0.62], poof: [1.9, 1.6], think: [1.05, 0.9],
};
export type FxItem = {id: FxId; p: V3; k: number; s?: number; rz?: number; ro?: number; behind?: boolean};
export type SekolahState = {
  ans: number;        // the girl's answer on the board, written 0..1 (left to right)
  scrib: number;      // the robot scribbles, written 0..1
  bottle: number;     // the bottle standing on Bedul's desk 0/1
  door: number;       // BP back door open 0..1
  backlight: number;  // the light through the BP door 0..1
  cap: number;        // the upturned school cap on the BP desk 0/1
  coins: number;      // coins in the cap (0..8)
  guest: number;      // the wali's guest chair in front of the BP desk 0/1
  surat: number;      // the SURAT PERJANJIAN sheet (1) + its materai (2) on the BP desk
  fx: FxItem[];
};
export const SEKOLAH0 = (): SekolahState => ({ans: 0, scrib: 0, bottle: 0, door: 0, backlight: 0, cap: 0, coins: 0, guest: 0, surat: 0, fx: []});

// ---------- canvas helpers ----------
// SS: canvas supersampling for the comic cards: drawings are written in logical px, hi(s, draw) runs them on an s x larger canvas.
let SS = 1;
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.round(w * SS); c.height = Math.round(h * SS); const g = c.getContext('2d')!; if (SS !== 1) g.scale(SS, SS); return [c, g] as const; };
const hi = <T,>(s: number, draw: () => T): T => { const o = SS; SS = s; try { return draw(); } finally { SS = o; } };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 53; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
function rrect(g: G2, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function fit(g: G2, t: string, fs: number, maxW: number, font = FONT) { g.font = `${fs}px ${font}`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `${fs}px ${font}`; } return fs; }
function outlined(g: G2, t: string, x: number, y: number, fs: number, fill: string, stroke = INK, lw = 0.2, maxW = 9999) {
  fs = fit(g, t, fs, maxW); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (lw > 0) { g.lineWidth = fs * lw; g.strokeStyle = stroke; g.strokeText(t, x, y); } g.fillStyle = fill; g.fillText(t, x, y); }
function ink(g: G2, w: number, col = INK) { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'round'; g.stroke(); }
function burst(g: G2, cx: number, cy: number, rx: number, ry: number, n: number, jag = 0.24) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const k = i % 2 ? 1 - jag - 0.08 * rnd() : 1 + 0.06 * rnd(), a = (i * Math.PI) / n; g.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } g.closePath(); }
function star(g: G2, cx: number, cy: number, r0: number, r1: number, n = 5, rot = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r1 : r0, a = rot + (i * Math.PI) / n; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
function heartPath(g: G2, cx: number, cy: number, s: number) { g.beginPath(); g.moveTo(cx, cy + s * 0.35); g.bezierCurveTo(cx - s * 0.9, cy - s * 0.25, cx - s * 0.45, cy - s * 0.95, cx, cy - s * 0.45); g.bezierCurveTo(cx + s * 0.45, cy - s * 0.95, cx + s * 0.9, cy - s * 0.25, cx, cy + s * 0.35); g.closePath(); }
/** marker handwriting: the bold font, slightly rotated per letter, no outline */
function marker(g: G2, t: string, x: number, y: number, fs: number, col: string, align: 'left' | 'center' = 'left', sp = 0.02) {
  g.font = `${fs}px ${FONT}`; g.textBaseline = 'middle'; g.fillStyle = col; let cx = align === 'center' ? x - g.measureText(t).width * (1 + sp) / 2 : x;
  for (const ch of t) { const w = g.measureText(ch).width; g.save(); g.translate(cx + w / 2, y + (rnd() - 0.5) * fs * 0.08); g.rotate((rnd() - 0.5) * 0.12); g.textAlign = 'center'; g.fillText(ch, 0, 0); g.restore(); cx += w * (1 + sp); } }
function line(g: G2, pts: [number, number][], w: number, col: string) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = col; g.stroke(); }

// ---------- set textures ----------
/** wall: bold upper colour with a darker top band, a light dado rail at dadoY (0..1 from the top), a second colour below it */
function drawWall(up: string, top: string, rail: string, low: string, dadoY = 0.64) { const [c, g] = cv(256, 512); const y = 512 * dadoY;
  const v = g.createLinearGradient(0, 0, 0, y); v.addColorStop(0, top); v.addColorStop(0.32, up); v.addColorStop(1, up); g.fillStyle = v; g.fillRect(0, 0, 256, y);
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 36; i++) { g.beginPath(); g.ellipse(rnd() * 256, rnd() * y, 10 + rnd() * 30, 4 + rnd() * 10, rnd() * 3, 0, 7); g.fill(); }
  g.fillStyle = low; g.fillRect(0, y, 256, 512 - y); g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, 500, 256, 12);
  g.fillStyle = rail; g.fillRect(0, y - 6, 256, 12); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y + 6, 256, 3);
  return c; }
function drawTiles(a: string, b: string, grout: string) { const [c, g] = cv(256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 64, j * 64, 64, 64);
    g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(i * 64 + 6, j * 64 + 6, 22, 5); }
  g.strokeStyle = grout; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.stroke(); }
  return c; }
function drawPlanks(cols: string[]) { const [c, g] = cv(512, 512);
  for (let r = 0; r < 8; r++) { const y = r * 64, off = (r * 173) % 512;
    for (let k = -2; k < 3; k++) { const x = off + k * 256; g.fillStyle = cols[(r + k + 4) % cols.length]; g.fillRect(x, y, 256, 64);
      g.strokeStyle = 'rgba(90,50,20,.22)'; g.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const yy = y + 10 + rnd() * 44; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + 80, yy + 4, x + 170, yy - 4, x + 256, yy + 1); g.stroke(); }
      g.fillStyle = 'rgba(60,30,12,.5)'; g.fillRect(x, y, 3, 64); }
    g.fillStyle = 'rgba(60,30,12,.55)'; g.fillRect(0, y, 512, 3); }
  return c; }
/** the whiteboard (4.6 x 1.35 m -> 2048 x 600 px; 445 px per metre): EKONOMI lesson, supply / demand chart, notes. The answer and
 *  scribble regions stay clean here (their ink is a separate layer) */
const BPX = 2048 / (BOARD.x1 - BOARD.x0), BPY = 600 / (BOARD.y1 - BOARD.y0);
const bx = (x: number) => (x - BOARD.x0) * BPX, by = (y: number) => (BOARD.y1 - y) * BPY;
function drawBoard() { const [c, g] = cv(2048, 600); const v = g.createLinearGradient(0, 0, 2048, 600); v.addColorStop(0, '#fbfdff'); v.addColorStop(0.5, '#f2f7fb'); v.addColorStop(1, '#fbfdff'); g.fillStyle = v; g.fillRect(0, 0, 2048, 600);
  // faint erased smudges (away from the reveal regions)
  g.fillStyle = 'rgba(120,140,170,.06)'; for (let i = 0; i < 14; i++) { const x = 1650 + rnd() * 360, y = 40 + rnd() * 500; g.beginPath(); g.ellipse(x, y, 40 + rnd() * 70, 10 + rnd() * 20, rnd() * 0.5, 0, 7); g.fill(); }
  // title
  marker(g, 'EKONOMI', 40, 70, 84, '#1f4fd0'); line(g, [[40, 122], [420, 118]], 7, '#e2312b');
  marker(g, 'Permintaan & Penawaran', 40, 168, 34, '#1e1c24');
  // supply / demand chart (left)
  const ox = 90, oy = 540, w = 330, h = 300;
  line(g, [[ox, oy - h - 10], [ox, oy], [ox + w + 10, oy]], 6, '#1e1c24');
  line(g, [[ox - 8, oy - h], [ox, oy - h - 16], [ox + 8, oy - h]], 5, '#1e1c24'); line(g, [[ox + w, oy - 8], [ox + w + 16, oy], [ox + w, oy + 8]], 5, '#1e1c24');
  marker(g, 'P', ox - 46, oy - h + 6, 34, '#1e1c24'); marker(g, 'Q', ox + w - 10, oy + 36, 34, '#1e1c24');
  line(g, [[ox + 30, oy - h + 30], [ox + w - 20, oy - 30]], 7, '#1f4fd0'); marker(g, 'D', ox + w - 14, oy - 54, 34, '#1f4fd0');
  line(g, [[ox + 30, oy - 40], [ox + w - 20, oy - h + 30]], 7, '#e2312b'); marker(g, 'S', ox + w - 14, oy - h + 20, 34, '#e2312b');
  g.setLineDash([12, 10]); line(g, [[ox, oy - h / 2 - 5], [ox + w / 2 + 5, oy - h / 2 - 5], [ox + w / 2 + 5, oy]], 4, '#2faa5a'); g.setLineDash([]);
  g.beginPath(); g.arc(ox + w / 2 + 5, oy - h / 2 - 5, 11, 0, 7); g.fillStyle = '#2faa5a'; g.fill(); marker(g, 'E', ox + w / 2 + 22, oy - h / 2 - 40, 30, '#2faa5a');
  // notes (pseudo handwriting squiggles) in the middle-left
  for (let r = 0; r < 4; r++) { const y = 250 + r * 62, x0 = 480; marker(g, ['1.', '2.', '3.', '4.'][r], x0, y, 30, '#1e1c24');
    let x = x0 + 48; while (x < x0 + 300 + 80 * (r % 2)) { const ww = 30 + rnd() * 60; line(g, [[x, y + 6], [x + ww * 0.3, y - 8], [x + ww * 0.6, y + 8], [x + ww, y - 4]], 5, r % 2 ? '#1f4fd0' : '#1e1c24'); x += ww + 18; } }
  // a little star + "PR hal. 45" bottom right (outside the reveal regions)
  marker(g, 'PR: hal. 45', 1700, 540, 34, '#e2312b');
  return c; }
/** the girl's answer (transparent layer for the ANS region) */
function drawAnswer() { const W = Math.round((ANS.x1 - ANS.x0) * BPX), H = Math.round((ANS.y1 - ANS.y0) * BPY); const [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  marker(g, 'HARGA NAIK', 12, 70, 52, '#1f4fd0'); line(g, [[440, 92], [440, 34], [418, 56]], 7, '#1f4fd0'); line(g, [[440, 34], [462, 56]], 7, '#1f4fd0');
  marker(g, 'PERMINTAAN', 12, 180, 52, '#e2312b'); marker(g, 'TURUN', 12, 262, 52, '#e2312b'); line(g, [[250, 230], [250, 292], [228, 270]], 7, '#e2312b'); line(g, [[250, 292], [272, 270]], 7, '#e2312b');
  line(g, [[300, 330], [330, 370], [400, 290]], 9, '#2faa5a');
  return c; }
/** the robot scribbles (transparent layer for the SCRIB region): square zig-zags, binary, BIP BOP */
function drawScrib() { const W = Math.round((SCRIB.x1 - SCRIB.x0) * BPX), H = Math.round((SCRIB.y1 - SCRIB.y0) * BPY); const [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  const pts: [number, number][] = []; for (let i = 0; i < 13; i++) { const x = 16 + i * 40; pts.push([x, 60], [x + 20, 60], [x + 20, 20 + (i % 3) * 14], [x + 40, 20 + (i % 3) * 14]); } line(g, pts, 6, '#e2312b');
  marker(g, 'BIP BOP', 18, 150, 60, '#e2312b'); marker(g, '0101 1001', 300, 150, 46, '#1e1c24');
  const p2: [number, number][] = []; for (let i = 0; i < 10; i++) p2.push([20 + i * 52, 228 + (i % 2 ? -18 : 18)]); line(g, p2, 6, '#1f4fd0');
  return c; }
function drawSkyWin() { const [c, g] = cv(256, 256); const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#46a8ff'); v.addColorStop(1, '#bfe8ff'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,255,255,.92)'; for (const [x, y, r] of [[60, 60, 24], [86, 52, 30], [112, 64, 22], [190, 90, 18], [212, 84, 24]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (const [x, r, col] of [[40, 70, '#2f9a4a'], [150, 90, '#3cb85a'], [240, 64, '#2f9a4a']] as [number, number, string][]) { g.fillStyle = '#7a4a2a'; g.fillRect(x - 6, 200, 12, 56); g.beginPath(); g.arc(x, 196, r * 0.7, 0, 7); g.fillStyle = col; g.fill(); }
  g.fillStyle = '#5ac84a'; g.fillRect(0, 236, 256, 20); return c; }
function drawBanner(t: string, bg: string, fg: string) { const [c, g] = cv(1024, 160); g.fillStyle = bg; g.fillRect(0, 0, 1024, 160); g.strokeStyle = '#ffd23a'; g.lineWidth = 10; g.strokeRect(10, 10, 1004, 140);
  outlined(g, t, 512, 84, 84, fg, INK, 0.12, 940); return c; }
function drawClock() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fillStyle = '#e2312b'; g.fill(); g.beginPath(); g.arc(128, 128, 100, 0, 7); g.fillStyle = '#ffffff'; g.fill();
  g.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.save(); g.translate(128 + Math.sin(a) * 84, 128 - Math.cos(a) * 84); g.rotate(a); g.fillRect(-3, -10, 6, 20); g.restore(); }
  line(g, [[128, 128], [128 + Math.sin(5.4) * 50, 128 - Math.cos(5.4) * 50]], 10, INK); line(g, [[128, 128], [128 + Math.sin(2.0) * 76, 128 - Math.cos(2.0) * 76]], 6, INK);
  g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fillStyle = '#e2312b'; g.fill(); return c; }
function drawMading() { const [c, g] = cv(640, 420); g.fillStyle = '#b8783c'; g.fillRect(0, 0, 640, 420); g.fillStyle = 'rgba(80,40,10,.25)'; for (let i = 0; i < 500; i++) g.fillRect(rnd() * 640, rnd() * 420, 2, 2);
  g.fillStyle = '#e2312b'; g.fillRect(0, 0, 640, 70); outlined(g, 'MADING KELAS', 320, 37, 46, '#ffffff', INK, 0.1);
  const papers: [number, number, number, number, string, number][] = [[30, 95, 170, 130, '#ffd23a', -0.05], [225, 90, 180, 200, '#ffffff', 0.03], [430, 100, 180, 120, '#7fd8ff', 0.06], [40, 250, 160, 140, '#ff8fb8', 0.04], [440, 245, 170, 150, '#a8f07a', -0.04], [235, 305, 160, 95, '#ffb35e', -0.02]];
  for (const [x, y, w, h, col, r] of papers) { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(r); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-w / 2 + 5, -h / 2 + 6, w, h); g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle = 'rgba(36,23,38,.55)'; for (let k = 0; k < 4; k++) g.fillRect(-w / 2 + 14, -h / 2 + 22 + k * (h - 30) / 4, (w - 28) * (0.5 + 0.5 * rnd()), 7);
    g.beginPath(); g.arc(0, -h / 2 + 8, 8, 0, 7); g.fillStyle = '#e2312b'; g.fill(); g.restore(); }
  return c; }
function drawPiket() { const [c, g] = cv(420, 520); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 420, 520); g.fillStyle = '#1f6ad0'; g.fillRect(0, 0, 420, 80); outlined(g, 'JADWAL PIKET', 210, 42, 44, '#ffffff', INK, 0.1, 380);
  const days = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT']; g.strokeStyle = '#1f6ad0'; g.lineWidth = 3;
  days.forEach((d, i) => { const y = 100 + i * 82; g.strokeRect(14, y, 392, 74); g.fillStyle = ['#ffd23a', '#7fd8ff', '#ff8fb8', '#a8f07a', '#ffb35e'][i]; g.fillRect(16, y + 2, 120, 70);
    outlined(g, d, 76, y + 38, 26, INK, INK, 0, 110); g.fillStyle = 'rgba(36,23,38,.6)'; for (let k = 0; k < 3; k++) g.fillRect(150 + k * 84, y + 30, 64, 9); });
  return c; }
function drawChart() { const [c, g] = cv(420, 520); g.fillStyle = '#fff4c8'; g.fillRect(0, 0, 420, 520); g.fillStyle = '#2faa5a'; g.fillRect(0, 0, 420, 80); outlined(g, 'STRUKTUR KELAS', 210, 42, 40, '#ffffff', INK, 0.1, 390);
  const box = (x: number, y: number, col: string) => { rrect(g, x - 60, y - 34, 120, 68, 10); g.fillStyle = col; g.fill(); ink(g, 4); g.fillStyle = 'rgba(36,23,38,.6)'; g.fillRect(x - 40, y - 6, 80, 10); };
  line(g, [[210, 150], [210, 230], [90, 230], [90, 300]], 4, INK); line(g, [[210, 230], [330, 230], [330, 300]], 4, INK); line(g, [[210, 230], [210, 300]], 4, INK); line(g, [[90, 360], [90, 430]], 4, INK); line(g, [[330, 360], [330, 430]], 4, INK);
  box(210, 140, '#ff8fb8'); box(90, 330, '#7fd8ff'); box(210, 330, '#ffd23a'); box(330, 330, '#a8f07a'); box(90, 460, '#ffb35e'); box(330, 460, '#7fd8ff');
  return c; }
function drawFlag() { const [c, g] = cv(240, 160); g.fillStyle = '#e2231e'; g.fillRect(0, 0, 240, 80); g.fillStyle = '#ffffff'; g.fillRect(0, 80, 240, 80); return c; }
function drawPlaque(t: string, bg: string) { const [c, g] = cv(640, 150); g.fillStyle = '#3a2418'; rrect(g, 0, 0, 640, 150, 18); g.fill(); g.fillStyle = bg; rrect(g, 12, 12, 616, 126, 12); g.fill();
  g.strokeStyle = '#ffd23a'; g.lineWidth = 5; rrect(g, 24, 24, 592, 102, 10); g.stroke(); outlined(g, t, 320, 78, 72, '#ffffff', '#1a1430', 0.06, 560); return c; }
function drawNamePlate(t: string) { const [c, g] = cv(320, 96); g.fillStyle = '#1e1c24'; g.fillRect(0, 0, 320, 96); g.strokeStyle = '#ffd23a'; g.lineWidth = 6; g.strokeRect(6, 6, 308, 84); outlined(g, t, 160, 50, 50, '#ffd23a', '#1e1c24', 0.04, 280); return c; }
function drawTatib() { const [c, g] = cv(400, 540); g.fillStyle = '#fff6e0'; g.fillRect(0, 0, 400, 540); g.fillStyle = '#c8202e'; g.fillRect(0, 0, 400, 90); outlined(g, 'TATA TERTIB', 200, 48, 52, '#ffffff', INK, 0.08, 360);
  for (let i = 0; i < 7; i++) { const y = 130 + i * 56; outlined(g, `${i + 1}.`, 40, y, 30, '#c8202e', INK, 0); g.fillStyle = 'rgba(36,23,38,.6)'; g.fillRect(70, y - 6, 120 + 160 * rnd(), 11); }
  g.strokeStyle = '#c8202e'; g.lineWidth = 8; g.strokeRect(4, 4, 392, 532); return c; }
function drawBottleLabel() { const [c, g] = cv(256, 96); g.fillStyle = '#18a8d0'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#ffffff';
  g.beginPath(); g.moveTo(0, 60); for (let x = 0; x <= 256; x += 8) g.lineTo(x, 52 + 9 * Math.sin(x / 18)); g.lineTo(256, 70); for (let x = 256; x >= 0; x -= 8) g.lineTo(x, 64 + 9 * Math.sin(x / 18)); g.closePath(); g.fill();
  g.fillStyle = '#0f6a9a'; g.fillRect(0, 0, 256, 10); g.fillRect(0, 86, 256, 10);
  for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(30 + i * 62, 30, 9, 13, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(); }
  return c; }
function drawPatch() { const [c, g] = cv(128, 128); g.clearRect(0, 0, 128, 128); g.filter = 'blur(10px)'; g.fillStyle = '#ffffff'; g.fillRect(22, 22, 84, 84); g.filter = 'none'; return c; }
function drawGlow(col = '255,255,255') { const [c, g] = cv(128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, `rgba(${col},1)`); v.addColorStop(0.3, `rgba(${col},.42)`); v.addColorStop(1, `rgba(${col},0)`); g.fillStyle = v; g.fillRect(0, 0, 128, 128); return c; }
function drawRays() { const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512); g.translate(256, 470);
  for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.2; const v = g.createLinearGradient(0, 0, Math.cos(a) * 460, Math.sin(a) * 460); v.addColorStop(0, 'rgba(255,250,215,.95)'); v.addColorStop(1, 'rgba(255,240,170,0)');
    g.fillStyle = v; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - 0.06) * 470, Math.sin(a - 0.06) * 470); g.lineTo(Math.cos(a + 0.06) * 470, Math.sin(a + 0.06) * 470); g.closePath(); g.fill(); }
  return c; }

// ---------- FX cards ----------
function drawBurstText(t: string, bg: string, inner: string, fg: string, w: number, h: number, n: number, jag = 0.26, fs = 0.36) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  burst(g, w / 2, h / 2, w * 0.47, h * 0.45, n, jag); g.fillStyle = bg; g.fill(); ink(g, 12);
  burst(g, w / 2, h / 2, w * 0.36, h * 0.33, n, jag * 0.8); g.fillStyle = inner; g.fill();
  outlined(g, t, w / 2, h / 2 + 4, h * fs, fg, INK, 0.2, w * 0.74); return c; }
function drawNyeek() { const [c, g] = cv(620, 260); g.clearRect(0, 0, 620, 260);
  g.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = 1 + 0.07 * Math.sin(i * 2.2); g.lineTo(310 + Math.cos(a) * 290 * r, 130 + Math.sin(a) * 110 * r); } g.closePath(); g.fillStyle = '#ff7ac8'; g.fill(); ink(g, 12);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) line(g, [[310 + s * (200 + k * 18), 40 + k * 70], [310 + s * (232 + k * 18), 30 + k * 70 + 14]], 8, '#ffffff');
  g.save(); g.translate(310, 136); g.transform(1, 0, -0.18, 1, 0, 0); outlined(g, 'NYEEK!', 0, 0, 104, '#ffffff', INK, 0.2, 480); g.restore(); return c; }
function drawStamp(text: string, col: string, w = 640, h = 300) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.12);
  rrect(g, -w / 2 + 30, -h / 2 + 40, w - 60, h - 80, 26); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill(); g.lineWidth = 16; g.strokeStyle = col; g.stroke();
  rrect(g, -w / 2 + 52, -h / 2 + 62, w - 104, h - 124, 16); g.lineWidth = 6; g.stroke();
  outlined(g, text, 0, 6, h * 0.36, col, '#ffffff', 0.0, w - 150); g.restore();
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(0,0,0,${0.25 + 0.5 * rnd()})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 2 + rnd() * 4); }
  g.globalCompositeOperation = 'source-over'; return c; }
function drawTag(text: string, bg: string, fg: string, w = 520, h = 200) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  g.save(); g.translate(w / 2, h / 2); g.rotate(-0.04); rrect(g, -w / 2 + 14, -h / 2 + 18, w - 28, h - 36, 28); g.fillStyle = bg; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.restore();
  outlined(g, text, w / 2, h / 2 + 4, h * 0.5, fg, INK, 0.18, w - 80); return c; }
function drawBubble(text: string, col: string, w = 600, h = 400, tail = -1) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  g.beginPath(); g.moveTo(w / 2 + tail * w * 0.12, h * 0.7); g.lineTo(w / 2 + tail * w * 0.36, h - 10); g.lineTo(w / 2 + tail * w * 0.02, h * 0.72); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(w / 2, h * 0.42, w * 0.47, h * 0.38, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w / 2 + tail * w * 0.12, h * 0.7 - 12); g.lineTo(w / 2 + tail * w * 0.02, h * 0.72 - 12); g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.stroke();
  outlined(g, text, w / 2, h * 0.43, h * 0.32, col, INK, 0.16, w * 0.78); return c; }
function drawBall(ch: string, bg: string, fg: string) { const [c, g] = cv(160, 160); g.clearRect(0, 0, 160, 160); g.beginPath(); g.arc(80, 80, 66, 0, 7); g.fillStyle = bg; g.fill(); ink(g, 10);
  outlined(g, ch, 80, 86, 104, fg, INK, 0.0); return c; }
function drawQex() { const [c, g] = cv(360, 360); g.clearRect(0, 0, 360, 360); burst(g, 180, 180, 168, 168, 14, 0.22); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 12);
  outlined(g, '?!', 180, 192, 210, '#e2312b', INK, 0.14); return c; }
function drawMuzzle() { const [c, g] = cv(200, 200); g.clearRect(0, 0, 200, 200); star(g, 100, 100, 96, 34, 8, 0.2); g.fillStyle = '#ffb02a'; g.fill(); ink(g, 7);
  star(g, 100, 100, 62, 26, 8, 0.6); g.fillStyle = '#fff6a0'; g.fill(); g.beginPath(); g.arc(100, 100, 22, 0, 7); g.fillStyle = '#ffffff'; g.fill(); return c; }
function drawSpark() { const [c, g] = cv(160, 160); g.clearRect(0, 0, 160, 160);
  const pts: [number, number][] = [[20, 30], [70, 62], [52, 82], [110, 106], [92, 122], [142, 142]];
  line(g, pts, 22, INK); line(g, pts, 14, '#3fe0ff'); line(g, pts, 5, '#ffffff'); return c; }
function drawSmoke() { const [c, g] = cv(400, 340); g.clearRect(0, 0, 400, 340); const P = () => { g.beginPath(); for (const [x, y, r] of [[110, 200, 80], [190, 130, 95], [280, 170, 85], [300, 250, 60], [180, 250, 80], [100, 120, 55]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } };
  P(); g.lineWidth = 20; g.strokeStyle = INK; g.stroke(); P(); g.fillStyle = '#d8dce8'; g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)'; for (const [x, y, r] of [[170, 110, 40], [100, 110, 26]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return c; }
function drawLabelCU() { const [c, g] = cv(640, 560); g.clearRect(0, 0, 640, 560);
  rrect(g, 16, 16, 608, 528, 40); g.fillStyle = '#e4f6ff'; g.fill(); ink(g, 12);
  // the bottle lying across the card (cap left), clear blue body
  rrect(g, 120, 250, 440, 150, 50); g.fillStyle = '#bfe6ff'; g.fill(); ink(g, 8);
  rrect(g, 70, 280, 70, 90, 14); g.fillStyle = '#1f6ad0'; g.fill(); ink(g, 7);
  g.fillStyle = 'rgba(255,255,255,.7)'; rrect(g, 150, 268, 380, 16, 8); g.fill();
  // the label: still wrapped on the left part, peeled back on the right (a flap lifting up toward the hand)
  g.fillStyle = '#18a8d0'; g.fillRect(230, 250, 130, 150); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(230, 250, 130, 150);
  g.fillStyle = '#ffffff'; g.fillRect(230, 312, 130, 16);
  // the glue strip left on the bottle (translucent yellow) + stretched glue strings to the flap
  g.fillStyle = 'rgba(255,214,60,.85)'; g.fillRect(372, 250, 22, 150); g.lineWidth = 3; g.strokeStyle = '#c89a1a'; g.strokeRect(372, 250, 22, 150);
  g.save(); g.translate(360, 250); g.rotate(-0.85); g.fillStyle = '#18a8d0'; g.fillRect(0, -150, 120, 150); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(0, -150, 120, 150); g.fillStyle = '#ffffff'; g.fillRect(0, -88, 120, 16);
  g.fillStyle = 'rgba(255,214,60,.9)'; g.fillRect(0, -150, 14, 150); g.restore();
  for (let i = 0; i < 6; i++) { const y = 262 + i * 22; g.beginPath(); g.moveTo(392, y); g.quadraticCurveTo(410 + i * 4, y - 40 - i * 6, 404 + i * 14, 210 - i * 18); g.lineWidth = 4; g.strokeStyle = 'rgba(232,184,40,.95)'; g.stroke(); }
  // the hand pulling the flap (ball hand, ink outline)
  g.beginPath(); g.ellipse(486, 118, 54, 46, -0.5, 0, 7); g.fillStyle = '#fbfaf6'; g.fill(); ink(g, 8);
  g.beginPath(); g.moveTo(520, 80); g.lineTo(600, 30); g.lineWidth = 30; g.strokeStyle = INK; g.lineCap = 'round'; g.stroke(); g.lineWidth = 18; g.strokeStyle = '#fbfaf6'; g.stroke();
  // LEM! arrow
  outlined(g, 'LEM!', 150, 120, 86, '#ffd23a', INK, 0.22); line(g, [[200, 170], [300, 220], [366, 262]], 12, INK); line(g, [[200, 170], [300, 220], [366, 262]], 6, '#e2312b');
  g.beginPath(); g.moveTo(380, 272); g.lineTo(344, 266); g.lineTo(362, 236); g.closePath(); g.fillStyle = '#e2312b'; g.fill(); ink(g, 5);
  return c; }
function drawTear() { const [c, g] = cv(64, 96); g.clearRect(0, 0, 64, 96); g.beginPath(); g.moveTo(32, 6); g.quadraticCurveTo(58, 52, 50, 72); g.quadraticCurveTo(32, 92, 14, 72); g.quadraticCurveTo(6, 52, 32, 6); g.closePath();
  g.fillStyle = '#7fd0ff'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(24, 62, 5, 9, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); return c; }
function drawHeart() { const [c, g] = cv(320, 300); g.clearRect(0, 0, 320, 300);
  for (const s of [-1, 1]) { g.save(); g.translate(s * 14, s * 4); g.rotate(s * 0.08); g.save(); g.beginPath(); g.rect(s < 0 ? 0 : 160, 0, 160, 300);
      g.moveTo(160, 0); g.clip(); heartPath(g, 160, 160, 150); g.fillStyle = '#ff3d5a'; g.fill(); ink(g, 12); g.restore(); g.restore(); }
  const crack: [number, number][] = [[160, 90], [140, 130], [176, 160], [146, 196], [170, 226], [160, 250]]; line(g, crack, 14, INK); line(g, crack, 6, '#ffffff');
  g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(86, 110, 24, 14, -0.6, 0, 7); g.fill(); return c; }
function drawPatungan() { const [c, g] = cv(1000, 480); g.clearRect(0, 0, 1000, 480);
  rrect(g, 12, 12, 976, 456, 34); const v = g.createLinearGradient(0, 0, 0, 480); v.addColorStop(0, '#4a1f8a'); v.addColorStop(1, '#1e0f4a'); g.fillStyle = v; g.fill(); g.lineWidth = 12; g.strokeStyle = '#ffd23a'; g.stroke();
  rrect(g, 36, 36, 928, 408, 22); g.lineWidth = 3; g.stroke();
  outlined(g, 'I N S I D E N', 500, 130, 64, '#ffffff', INK, 0.0, 700);
  outlined(g, 'PATUNGAN', 500, 286, 168, '#ffd23a', '#8a4a00', 0.1, 820);
  for (const x of [130, 870]) { g.beginPath(); g.arc(x, 386, 34, 0, 7); g.fillStyle = '#ffc83a'; g.fill(); ink(g, 6); outlined(g, '500', x, 388, 26, '#8a5a00', INK, 0); }
  line(g, [[200, 386], [800, 386]], 4, '#ffd23a'); return c; }
function drawCoin() { const [c, g] = cv(128, 128); g.clearRect(0, 0, 128, 128); g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fillStyle = '#ffc83a'; g.fill(); ink(g, 8);
  g.beginPath(); g.arc(64, 64, 42, 0, 7); g.lineWidth = 4; g.strokeStyle = '#c8901a'; g.stroke(); outlined(g, '500', 64, 66, 40, '#8a5a00', INK, 0);
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(42, 36, 14, 8, -0.6, 0, 7); g.fill(); return c; }
function drawDots() { const [c, g] = cv(360, 240); g.clearRect(0, 0, 360, 240); g.beginPath(); g.ellipse(180, 104, 160, 86, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); ink(g, 12);
  g.beginPath(); g.arc(96, 210, 18, 0, 7); g.fill(); ink(g, 8); g.fillStyle = INK; for (const x of [120, 180, 240]) { g.beginPath(); g.arc(x, 106, 17, 0, 7); g.fill(); } return c; }

// ---- "Nyang mane ruangannye" cards (2026-12-15) ----
/** big jagged comic speech bubble with 1-2 lines (tail toward the speaker: -1 down-left, 1 down-right) */
function drawShout(lines: string[], cols: string[], w = 900, h = 580, tail = -1) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.43;
  g.beginPath(); g.moveTo(cx + tail * w * 0.08, h * 0.7); g.lineTo(cx + tail * w * 0.34, h - 8); g.lineTo(cx + tail * w * 0.2, h * 0.68); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); ink(g, 14);
  burst(g, cx, cy, w * 0.47, h * 0.4, 22, 0.1); g.fillStyle = '#ffffff'; g.fill(); ink(g, 14);
  g.beginPath(); g.moveTo(cx + tail * w * 0.08, h * 0.7 - 16); g.lineTo(cx + tail * w * 0.2, h * 0.68 - 16); g.lineWidth = 20; g.strokeStyle = '#ffffff'; g.stroke();
  const n = lines.length, fs = h * (n > 1 ? 0.2 : 0.3);
  lines.forEach((t, i) => outlined(g, t, cx, cy + (i - (n - 1) / 2) * fs * 1.12 + 6, fs, cols[i % cols.length], INK, 0.16, w * 0.8));
  return c; }
/** a tag with an arrow (dir -1: arrow down-left, 1: down-right) */
function drawCallout(text: string, bg: string, fg: string, w: number, h: number, dir: number) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  const bx = dir < 0 ? w * 0.3 : 12, bw = w * 0.7 - 12, bh = h * 0.52;
  const ax = dir < 0 ? w * 0.36 : w * 0.64, tip: [number, number] = [dir < 0 ? 18 : w - 18, h - 14];
  line(g, [[ax, bh], [tip[0], tip[1]]], 22, INK); line(g, [[ax, bh], [tip[0], tip[1]]], 11, '#ffffff');
  g.beginPath(); const a = Math.atan2(tip[1] - bh, tip[0] - ax); g.moveTo(tip[0], tip[1]); g.lineTo(tip[0] - 46 * Math.cos(a - 0.45), tip[1] - 46 * Math.sin(a - 0.45)); g.lineTo(tip[0] - 46 * Math.cos(a + 0.45), tip[1] - 46 * Math.sin(a + 0.45)); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); ink(g, 7);
  g.save(); g.translate(bx + bw / 2, 12 + bh / 2); g.rotate(dir * 0.05); rrect(g, -bw / 2, -bh / 2, bw, bh, 22); g.fillStyle = bg; g.fill(); ink(g, 11); g.restore();
  outlined(g, text, bx + bw / 2, 14 + bh / 2, bh * 0.56, fg, INK, 0.16, bw - 40); return c; }
function drawKilau() { const [c, g] = cv(160, 160); g.clearRect(0, 0, 160, 160); star(g, 80, 80, 74, 14, 4, 0); g.fillStyle = '#fff8c0'; g.fill(); ink(g, 6);
  star(g, 80, 80, 40, 10, 4, Math.PI / 4); g.fillStyle = '#ffffff'; g.fill(); return c; }
/** the SURAT PERJANJIAN sheet: heading, ruled text, two signature lines and a materai box at the bottom right */
function drawSurat() { const [c, g] = cv(560, 700); g.clearRect(0, 0, 560, 700);
  g.save(); g.translate(280, 350); g.rotate(-0.04); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-250, -320, 510, 650); g.fillStyle = '#fffdf4'; g.fillRect(-262, -330, 510, 650);
  g.lineWidth = 9; g.strokeStyle = INK; g.strokeRect(-262, -330, 510, 650); g.restore();
  outlined(g, 'SURAT', 280, 88, 66, '#1f3f98', INK, 0.0, 440); outlined(g, 'PERJANJIAN', 280, 150, 66, '#1f3f98', INK, 0.0, 440);
  line(g, [[80, 192], [480, 192]], 6, '#1f3f98');
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(36,23,38,.55)'; g.fillRect(70, 230 + i * 40, 300 + 110 * rnd(), 11); }
  for (const x of [130, 400]) line(g, [[x - 80, 620], [x + 80, 620]], 4, INK);
  g.save(); g.translate(400, 548); g.rotate(0.06); g.fillStyle = '#ff8fd0'; g.fillRect(-58, -48, 116, 96); g.lineWidth = 5; g.strokeStyle = '#a0207a'; g.setLineDash([8, 6]); g.strokeRect(-58, -48, 116, 96); g.setLineDash([]);
  outlined(g, '6000', 0, 6, 40, '#ffffff', '#a0207a', 0.18, 100); g.restore();
  outlined(g, 'materai', 400, 470, 26, '#a0207a', INK, 0, 140);
  return c; }
/** close-up of the materai: a perforated pink stamp (MATERAI / 6000, a generic flower guilloche - no real emblem) + a shop price tag Rp7.000 */
function drawMaterai() { const [c, g] = cv(760, 680); g.clearRect(0, 0, 760, 680);
  g.save(); g.translate(300, 330); g.rotate(-0.06);
  const W = 440, H = 520; g.beginPath(); g.rect(-W / 2, -H / 2, W, H); g.fillStyle = '#ffffff'; g.fill();
  g.fillStyle = '#ffffff'; for (let i = 0; i <= 12; i++) for (const [x, y] of [[-W / 2 + i * W / 12, -H / 2], [-W / 2 + i * W / 12, H / 2]]) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); }
  for (let i = 0; i <= 14; i++) for (const [x, y] of [[-W / 2, -H / 2 + i * H / 14], [W / 2, -H / 2 + i * H / 14]]) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); }
  g.beginPath(); g.rect(-W / 2 + 22, -H / 2 + 22, W - 44, H - 44); const v = g.createLinearGradient(0, -H / 2, 0, H / 2); v.addColorStop(0, '#ff5ab8'); v.addColorStop(1, '#a43ad8'); g.fillStyle = v; g.fill(); ink(g, 6);
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(0, 10, 40 + k * 18, 26 + k * 12, k * 0.35, 0, 7); g.stroke(); }
  outlined(g, 'MATERAI', 0, -H / 2 + 80, 66, '#ffffff', '#5a1a6a', 0.14, W - 80);
  outlined(g, '6000', 0, H / 2 - 92, 120, '#ffe14a', '#5a1a6a', 0.14, W - 80);
  g.restore(); g.lineWidth = 10; g.strokeStyle = INK; g.save(); g.translate(300, 330); g.rotate(-0.06); g.strokeRect(-232, -272, 464, 544); g.restore();
  // price tag on a string
  line(g, [[470, 120], [560, 250]], 6, INK);
  g.save(); g.translate(600, 330); g.rotate(0.22); g.beginPath(); g.moveTo(-70, -120); g.lineTo(70, -120); g.lineTo(110, -70); g.lineTo(110, 150); g.lineTo(-110, 150); g.lineTo(-110, -70); g.closePath();
  g.fillStyle = '#ffd23a'; g.fill(); ink(g, 10); g.beginPath(); g.arc(0, -78, 14, 0, 7); g.fillStyle = '#ffffff'; g.fill(); ink(g, 5);
  outlined(g, 'Rp', 0, -10, 58, '#e2312b', INK, 0.0); outlined(g, '7.000', 0, 72, 80, '#e2312b', INK, 0.12, 200); g.restore();
  return c; }
/** CENGGO: three 500 coins in a row, the word, = Rp1.500 */
function drawCenggo() { const [c, g] = cv(900, 640); g.clearRect(0, 0, 900, 640);
  rrect(g, 14, 14, 872, 612, 50); const v = g.createLinearGradient(0, 0, 0, 640); v.addColorStop(0, '#2faa5a'); v.addColorStop(1, '#13703a'); g.fillStyle = v; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  rrect(g, 40, 40, 820, 560, 36); g.lineWidth = 5; g.strokeStyle = '#ffd23a'; g.stroke();
  outlined(g, 'CENGGO', 450, 130, 150, '#ffd23a', INK, 0.16, 760);
  for (const [i, x] of [[0, 230], [1, 450], [2, 670]] as [number, number][]) { g.save(); g.translate(x, 340); g.rotate((i - 1) * 0.12);
    g.beginPath(); g.arc(0, 0, 96, 0, 7); g.fillStyle = '#ffc83a'; g.fill(); ink(g, 10); g.beginPath(); g.arc(0, 0, 74, 0, 7); g.lineWidth = 6; g.strokeStyle = '#c8901a'; g.stroke();
    outlined(g, '500', 0, 4, 70, '#8a5a00', INK, 0); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-36, -46, 22, 11, -0.6, 0, 7); g.fill(); g.restore(); }
  outlined(g, '= Rp1.500', 450, 532, 96, '#ffffff', INK, 0.16, 760);
  return c; }
/** POOF: a big smoke cloud with stars (the rocker turns back into Bapak Ade) */
function drawPoof() { const [c, g] = cv(900, 760); g.clearRect(0, 0, 900, 760);
  const P = () => { g.beginPath(); for (const [x, y, r] of [[250, 420, 170], [450, 300, 200], [650, 410, 170], [560, 560, 150], [340, 570, 150], [450, 470, 190], [210, 270, 110], [700, 260, 110]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } };
  P(); g.lineWidth = 26; g.strokeStyle = INK; g.stroke(); P(); g.fillStyle = '#f2f0f8'; g.fill();
  g.fillStyle = 'rgba(255,255,255,.8)'; for (const [x, y, r] of [[400, 230, 70], [260, 360, 50], [620, 330, 46]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (const [x, y, r] of [[120, 120, 60], [800, 130, 56], [90, 640, 44], [820, 650, 50], [450, 70, 46]]) { star(g, x, y, r, r * 0.42, 5); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 8); }
  outlined(g, 'POOF!', 450, 450, 190, '#7a2bd0', INK, 0.16, 700); return c; }
/** thought bubble: a little long-haired rocker in shades + "?" (Bedul imagining) */
function drawThink() { const [c, g] = cv(640, 560); g.clearRect(0, 0, 640, 560);
  for (const [x, y, r] of [[130, 520, 22], [190, 470, 34]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#ffffff'; g.fill(); ink(g, 9); }
  g.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.moveTo(350 + Math.cos(a) * 230 + 70, 210 + Math.sin(a) * 150); g.arc(350 + Math.cos(a) * 230, 210 + Math.sin(a) * 150, 70, 0, 7); }
  g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#ffffff'; g.fill(); g.beginPath(); g.ellipse(350, 210, 250, 170, 0, 0, 7); g.fill();
  // the rocker: long black hair, white face, shades
  g.beginPath(); g.moveTo(240, 340); g.quadraticCurveTo(220, 140, 300, 110); g.quadraticCurveTo(350, 90, 400, 110); g.quadraticCurveTo(480, 140, 460, 340); g.closePath(); g.fillStyle = '#17141c'; g.fill();
  g.beginPath(); g.ellipse(350, 220, 82, 92, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); ink(g, 7);
  g.beginPath(); g.moveTo(272, 150); g.quadraticCurveTo(350, 120, 430, 150); g.lineTo(420, 186); g.quadraticCurveTo(350, 160, 280, 186); g.closePath(); g.fillStyle = '#17141c'; g.fill();
  for (const s of [-1, 1]) { rrect(g, 350 + s * 40 - 30, 200, 60, 38, 12); g.fillStyle = '#17141c'; g.fill(); }
  line(g, [[330, 214], [370, 214]], 7, '#17141c'); line(g, [[332, 270], [356, 276], [374, 266]], 6, INK);
  g.beginPath(); g.arc(540, 120, 46, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 8); outlined(g, '?', 540, 128, 70, '#26232e', INK, 0);
  return c; }

export type SekolahMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const fxm = (c: HTMLCanvasElement, top = true) => basic({map: clamp(c), transparent: true, depthWrite: false, depthTest: !top, side: THREE.DoubleSide});
  const card = (s: number, draw: () => HTMLCanvasElement, top = true) => fxm(hi(s, draw), top);
  const glowT = tx(drawGlow()), patchT = tx(drawPatch());
  const add = (c: string, o = 0.8, map = glowT) => new THREE.MeshBasicMaterial({color: c, map, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const fx: Record<FxId, THREE.Material> = {
    tep: card(3, () => drawBurstText('TEP!', '#ffe14a', '#fff6b8', '#ffffff', 360, 220, 12, 0.24, 0.42)),
    tududu: card(3, () => drawBurstText('TUDUDU!', '#ff5a2a', '#ffd23a', '#ffffff', 760, 380, 18, 0.26, 0.34)),
    muzzle: card(3, drawMuzzle), zzt: card(3, () => drawBurstText('ZZT!', '#3fe0ff', '#d8fbff', '#fff35a', 460, 300, 14, 0.3, 0.4)), spark: card(3, drawSpark),
    smoke: card(2, drawSmoke, false), nyeek: card(3, drawNyeek), dewasa: card(3, () => drawStamp('DEWASA.', '#e2312b')),
    maju: card(3, () => drawBubble('MAJU!', '#e2312b', 600, 400, 1)), q: card(5, () => drawBall('?', '#ffd23a', '#26232e')), ex: card(5, () => drawBall('!', '#e2312b', '#ffffff')),
    qex: card(4, drawQex), tagAde: card(3, () => drawTag('ADE', '#2faa5a', '#ffffff', 520, 200)), tagBudi: card(3, () => drawTag('BUDI', '#ff8a2a', '#ffffff', 580, 200)),
    label: card(3, drawLabelCU), tear: card(2, drawTear, false), heart: card(3, drawHeart), hargai: card(3, () => drawTag('GAK DIHARGAIN...', '#2f5fc8', '#ffffff', 900, 240)),
    dipanggil: card(3, () => drawStamp('DIPANGGIL!', '#7a2bd0', 680, 320)), patungan: card(3, drawPatungan), coin: card(3, drawCoin), dots: card(2, drawDots),
    nyangmane: card(2.5, () => drawShout(['NYANG MANE', 'RUANGANNYE?'], ['#e2312b', '#1f4fd0'], 900, 580, -1)),
    nyangmane2: card(2.5, () => drawShout(['NYANG MANE', 'RUANGANNYE NIH?'], ['#e2312b', '#1f4fd0'], 900, 580, 1)),
    siapa: card(3, () => drawBubble('SIAPA NIH?', '#1f4fd0', 640, 400, 1)), tagWali: card(3, () => drawTag('WALI ADE', '#d8322a', '#ffffff', 760, 220)),
    tagBP: card(3, () => drawTag('GURU BP', '#1f3f98', '#ffd23a', 720, 212)), mata: card(3, () => drawBurstText('MATA MERAH!', '#e2312b', '#ff9a9a', '#ffffff', 860, 360, 16, 0.22, 0.24)),
    callTopi: card(3, () => drawCallout('TOPI', '#ffd23a', '#26232e', 520, 330, -1)), callMullet: card(3, () => drawCallout('MULLET', '#ff7ac8', '#ffffff', 620, 330, 1)),
    okem: card(3, () => drawStamp('OKEM!', '#1e1c24', 680, 320)), kilau: card(4, drawKilau), surat: card(2.5, drawSurat), materai: card(2.5, drawMaterai),
    bandel: card(3, () => drawStamp('BANDEL!', '#e2312b', 680, 320)), cenggo: card(2.5, drawCenggo), tambahin: card(3, () => drawBubble('TAMBAHIN DONG!', '#e2312b', 780, 430, -1)),
    gosip: card(3, () => drawBubble('BIMBIM SLANK?!', '#7a2bd0', 780, 430, 1)), gosip2: card(3, () => drawBubble('BIMBIM SLANK?!', '#d8322a', 780, 430, -1)),
    masa: card(3, () => drawBubble('MASA?!', '#1f4fd0', 560, 380, -1)), heboh: card(3, () => drawBurstText('HEBOH!', '#ff7ac8', '#ffd0ea', '#ffffff', 700, 330, 16, 0.24, 0.36)),
    poof: card(2, drawPoof), think: card(3, drawThink),
  };
  return {
    fx, glowT,
    // kelas
    wallK: toon({map: tx(drawWall('#f3b431', '#d9861a', '#fff1c2', '#169c94'), 4, 1)}),
    wallKs: toon({map: tx(drawWall('#f3b431', '#d9861a', '#fff1c2', '#169c94'), 3.5, 1)}),
    tileK: toon({map: tx(drawTiles('#d9774e', '#c8653f', '#a24c2c'), 14, 12)}), ceilK: toon({color: '#f4e2b8'}), cut: toon({color: '#3a2a3a'}),
    outside: toon({color: '#5ac84a'}), lampTube: basic({color: '#fffbea'}), lampBox: toon({color: '#e8e6e0'}),
    board: toon({map: clamp(drawBoard())}), boardBlank: toon({color: '#fbfdff'}), boardFrame: toon({color: '#c4cad6'}), tray: toon({color: '#a8aeb8'}),
    ans: basic({map: clamp(drawAnswer()), transparent: true, depthWrite: false}), scrib: basic({map: clamp(drawScrib()), transparent: true, depthWrite: false}),
    markers: [toon({color: '#1f4fd0'}), toon({color: '#e2312b'}), toon({color: '#2faa5a'}), toon({color: '#1e1c24'})],
    banner: toon({map: clamp(drawBanner('RAJIN PANGKAL PANDAI', '#e2312b', '#ffd23a'))}), clock: toon({map: clamp(drawClock()), alphaTest: 0.5}),
    mading: toon({map: clamp(drawMading())}), piket: toon({map: clamp(drawPiket())}), chart: toon({map: clamp(drawChart())}),
    flag: toon({map: clamp(drawFlag()), side: THREE.DoubleSide}), pole: toon({color: '#eef0f6'}), gold: toon({color: '#f2c040'}),
    sky: basic({map: clamp(drawSkyWin())}), winFrame: toon({color: '#2f9a6a'}), sill: toon({color: '#f4ead6'}),
    door: toon({color: '#2f6fd0'}), doorFrame: toon({color: '#f4ead6'}), knob: toon({color: '#ffd23a'}), doorGlass: basic({color: '#cfeeff'}),
    deskTop: toon({color: '#d8994e'}), deskPanel: toon({color: '#b86f36'}), deskLeg: toon({color: '#5a3a24'}), chairSeat: toon({color: '#c47a3a'}), chairBack: toon({color: '#b0652c'}),
    tdesk: toon({color: '#8a4f2a'}), tdeskPanel: toon({color: '#169c94'}), tdeskTop: toon({color: '#b8743a'}),
    books: [toon({color: '#e2312b'}), toon({color: '#1f6ad0'}), toon({color: '#ffd23a'}), toon({color: '#2faa5a'}), toon({color: '#ff7ac8'}), toon({color: '#7a3bd0'})],
    bags: [toon({color: '#e2312b'}), toon({color: '#1f4fd0'}), toon({color: '#ffb02a'}), toon({color: '#2faa5a'}), toon({color: '#7a3bd0'})],
    white: toon({color: '#f6f4ee'}), black: toon({color: '#1e1c24'}), tissue: toon({color: '#ff8fb8'}), mug: toon({color: '#ffd23a'}),
    bin: toon({color: '#2faa5a'}), broomStick: toon({color: '#c98a4a'}), broomHead: toon({color: '#e8c35a'}),
    bottleBody: toon({color: '#bfe6ff'}), bottleLabel: toon({map: tx(drawBottleLabel(), 1, 1)}), bottleCap: toon({color: '#1f6ad0'}),
    sun: add('#ffcf7a', 0.32, patchT),
    // bp
    wallB: toon({map: tx(drawWall('#a8243a', '#6e1222', '#ffd23a', '#7a4a2a', 0.62), 3, 1)}),
    floorB: toon({map: tx(drawPlanks(['#c98a4a', '#b9783c', '#d49656', '#c2803f']), 9, 9)}), ceilB: toon({color: '#f0d8c0'}),
    bpDesk: toon({color: '#6a3a1e'}), bpTop: toon({color: '#8a4f2a'}), plate: basic({map: clamp(drawNamePlate('GURU BP'))}), plaque: basic({map: clamp(drawPlaque('RUANG BP', '#1f3f98'))}),
    cabinet: toon({color: '#4f7fa8'}), cabinetDark: toon({color: '#2f5a80'}), tatib: toon({map: clamp(drawTatib())}),
    pot: toon({color: '#e8783a'}), leaf: toon({color: '#2f9a4a'}), bdoor: toon({color: '#b86a2a'}), bdoorDark: toon({color: '#6a3a1e'}),
    hallLight: basic({color: '#fff6d8'}), rays: new THREE.MeshBasicMaterial({map: tx(drawRays()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, side: THREE.DoubleSide}),
    doorGlow: add('#fff2c0', 0.9), floorGlow: add('#fff0b0', 0.55, patchT),
    cap: toon({color: '#8a8f9a'}), capDark: toon({color: '#5a5f6a'}), capBadge: toon({color: '#ffd23a'}), coin: toon({color: '#ffc83a'}),
    suratSheet: toon({map: clamp(drawSurat()), transparent: true, alphaTest: 0.3}), pen: toon({color: '#1f4fd0'}), guestSeat: toon({color: '#2f9a8a'}),
  };
}
export const useSekolahMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number; cast?: boolean}> = ({p, r, h, m, rr, r3, seg = 18, cast = true}) => (
  <mesh position={p} rotation={r3} material={m} castShadow={cast} receiveShadow><cylinderGeometry args={[rr ?? r, r, h, seg]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number}> = ({p, s, m, r, ro}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow renderOrder={ro}><planeGeometry args={s} /></mesh>);
const FLOOR: V3 = [-Math.PI / 2, 0, 0], CEIL: V3 = [Math.PI / 2, 0, 0];
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);
const Bill: React.FC<{p: V3; m: THREE.Material; w: number; h: number; cam: THREE.Vector3; k?: number; ro?: number; rz?: number}> = ({p, m, w, h, cam, k = 1, ro = 30, rz = 0}) =>
  k <= 0.002 ? null : <mesh position={p} rotation={[0, yawTo(cam, p), rz]} scale={[w * k, h * k, 1]} material={m} renderOrder={ro}><planeGeometry args={[1, 1]} /></mesh>;
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** a double school desk (two students sit on its +z side, facing -z) */
const Desk: React.FC<{m: SekolahMats; p: V3; books?: number}> = ({m, p, books = 0}) => (<group position={p}>
  <Box p={[0, DESK.h - 0.02, 0]} s={[DESK.w, 0.04, DESK.d]} m={m.deskTop} />
  <Box p={[0, DESK.h * 0.62, -DESK.d / 2 + 0.03]} s={[DESK.w - 0.06, DESK.h * 0.52, 0.03]} m={m.deskPanel} />
  <Box p={[0, 0.52, 0]} s={[DESK.w - 0.08, 0.02, DESK.d - 0.08]} m={m.deskPanel} />
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <Box key={i} p={[sx * (DESK.w / 2 - 0.04), (DESK.h - 0.04) / 2, sz * (DESK.d / 2 - 0.04)]} s={[0.045, DESK.h - 0.04, 0.045]} m={m.deskLeg} />)}
  {books > 0 && <Box p={[-0.36, DESK.h + 0.015, 0.02]} s={[0.24, 0.03, 0.3]} r={[0, 0.12, 0]} m={m.books[books % 6]} />}
  {books > 0 && <Box p={[0.3, DESK.h + 0.012, -0.02]} s={[0.22, 0.024, 0.28]} r={[0, -0.2, 0]} m={m.books[(books + 2) % 6]} />}
</group>);
/** a student chair (backrest on +z) with an optional bag hanging off the back */
const Chair: React.FC<{m: SekolahMats; p: V3; ry?: number; bag?: number}> = ({m, p, ry = 0, bag = -1}) => (<group position={p} rotation={[0, ry, 0]}>
  <Box p={[0, 0.44, 0]} s={[0.42, 0.04, 0.4]} m={m.chairSeat} />
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <Box key={i} p={[sx * 0.18, 0.21, sz * 0.17]} s={[0.035, 0.42, 0.035]} m={m.deskLeg} />)}
  {[-1, 1].map((sx) => <Box key={sx} p={[sx * 0.18, 0.66, 0.18]} s={[0.035, 0.44, 0.035]} m={m.deskLeg} />)}
  <Box p={[0, 0.74, 0.185]} s={[0.42, 0.22, 0.03]} m={m.chairBack} />
  {bag >= 0 && <group position={[0, 0.58, 0.25]}><Box p={[0, 0, 0]} s={[0.3, 0.34, 0.12]} m={m.bags[bag % 5]} /><Box p={[0, -0.06, 0.07]} s={[0.22, 0.14, 0.04]} m={m.bags[(bag + 2) % 5]} /></group>}
</group>);
/** a mineral-water bottle (base at p) */
const Bottle: React.FC<{m: SekolahMats; p: V3; s?: number}> = ({m, p, s = 1}) => (<group position={p} scale={[s, s, s]}>
  <Cyl p={[0, 0.09, 0]} r={0.034} h={0.18} m={m.bottleBody} />
  <Cyl p={[0, 0.2, 0]} r={0.034} rr={0.016} h={0.045} m={m.bottleBody} />
  <Cyl p={[0, 0.234, 0]} r={0.017} h={0.024} m={m.bottleCap} />
  <Cyl p={[0, 0.1, 0]} r={0.0355} h={0.07} m={m.bottleLabel} />
</group>);
/** a window in a wall: local +z = into the room */
const Window: React.FC<{m: SekolahMats; w?: number; h?: number}> = ({m, w = 1.3, h = 1.25}) => (<>
  <mesh material={m.sky}><planeGeometry args={[w, h]} /></mesh>
  {[[-w / 2 - 0.04, 0, 0.08, h + 0.08], [w / 2 + 0.04, 0, 0.08, h + 0.08], [0, h / 2 + 0.04, w + 0.16, 0.08], [0, -h / 2 - 0.04, w + 0.16, 0.08], [0, 0, 0.05, h], [0, h * 0.12, w, 0.05]].map(([x, y, sx, sy], i) =>
    <Box key={i} p={[x, y, 0.03]} s={[sx, sy, 0.06]} m={m.winFrame} cast={false} />)}
  <Box p={[0, -h / 2 - 0.1, 0.09]} s={[w + 0.24, 0.06, 0.18]} m={m.sill} cast={false} />
</>);

/** camera-aware wall visibility: hide a wall when the camera is outside it (or within 0.35 m inside) */
const vis = (cam: THREE.Vector3, x0: number, x1: number, zb: number, zf: number) => ({
  back: cam.z > zb + 0.35, front: cam.z < zf - 0.35, left: cam.x > x0 + 0.35, right: cam.x < x1 - 0.35, ceil: cam.y < WH - 0.12,
});

// ---------- KELAS ----------
const Kelas: React.FC<{m: SekolahMats; f: number; st: SekolahState; cam: THREE.Vector3}> = ({m, f, st, cam}) => {
  const {x0, x1, zb, zk} = KL, W = x1 - x0, D = zk - zb, cx = (x0 + x1) / 2, cz = (zb + zk) / 2, v = vis(cam, x0, x1, zb, zk);
  const bw = BOARD.x1 - BOARD.x0, bh = BOARD.y1 - BOARD.y0, bcx = (BOARD.x0 + BOARD.x1) / 2, bcy = (BOARD.y0 + BOARD.y1) / 2;
  const reveal = (R: {x0: number; x1: number; y0: number; y1: number}, k: number, mat: THREE.Material, z: number) => {
    if (k <= 0.001) return null; const w = R.x1 - R.x0, h = R.y1 - R.y0, kk = Math.min(1, k);
    // the ink layer (full), then a blank board-coloured cover over the part not written yet (shrinks to the right)
    return <group><Plane p={[(R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2, z]} s={[w, h]} m={mat} ro={2} />
      {kk < 1 && <Plane p={[R.x0 + w * kk + w * (1 - kk) / 2, (R.y0 + R.y1) / 2, z + 0.001]} s={[w * (1 - kk) + 0.004, h + 0.01]} m={m.boardBlank} ro={3} />}</group>;
  };
  const desks: React.ReactNode[] = [];
  DESK_X.forEach((x, i) => DESK_Z.forEach((z, j) => { const n = i * 3 + j;
    desks.push(<Desk key={'d' + n} m={m} p={[x, 0, z]} books={n % 4 === 3 ? 0 : n + 1} />);
    for (const s of [-1, 1]) desks.push(<Chair key={'c' + n + s} m={m} p={[x + s * 0.32, 0, z + SEAT_DZ + 0.02]} bag={(n + (s > 0 ? 2 : 0)) % 7 < 5 ? (n + s + 5) % 5 : -1} />);
  }));
  return (<>
    {/* floor (runs on past the walls so an outside camera never sees an edge), ground outside */}
    <Plane p={[cx, 0.002, cz]} s={[W + 12, D + 12]} m={m.tileK} r={FLOOR} />
    {v.ceil && <Plane p={[cx, WH, cz]} s={[W + 0.3, D + 0.3]} m={m.ceilK} r={CEIL} />}
    {v.ceil && [-1.6, 1.6].map((x) => [-1.8, 0.6, 2.6].map((z) => <group key={x + '_' + z}><Box p={[x, WH - 0.03, z]} s={[1.3, 0.05, 0.16]} m={m.lampBox} cast={false} /><Box p={[x, WH - 0.065, z]} s={[1.2, 0.03, 0.06]} m={m.lampTube} cast={false} /></group>))}
    {/* ===== board wall (front of the class) ===== */}
    {v.back && <group>
      <Box p={[cx, WH / 2, zb - 0.06]} s={[W + 0.24, WH, 0.12]} m={m.wallK} cast={false} />
      <Box p={[bcx, bcy, BOARD.z - 0.025]} s={[bw + 0.12, bh + 0.12, 0.05]} m={m.boardFrame} cast={false} />
      <Plane p={[bcx, bcy, BOARD.z + 0.002]} s={[bw, bh]} m={m.board} ro={1} />
      {reveal(ANS, st.ans, m.ans, BOARD.z + 0.004)}
      {reveal(SCRIB, st.scrib, m.scrib, BOARD.z + 0.004)}
      <Box p={[bcx, BOARD.y0 - 0.05, BOARD.z + 0.05]} s={[bw * 0.7, 0.03, 0.1]} m={m.tray} />
      {m.markers.map((mk, i) => <Cyl key={i} p={[bcx - 0.5 + i * 0.16, BOARD.y0 - 0.02, BOARD.z + 0.06]} r={0.012} h={0.13} m={mk} r3={[0, 0, Math.PI / 2]} seg={8} />)}
      <Plane p={[bcx, 2.62, zb + 0.006]} s={[3.4, 0.53]} m={m.banner} />
      <mesh position={[3.25, 2.3, zb + 0.01]} material={m.clock}><planeGeometry args={[0.46, 0.46]} /></mesh>
      {/* red-white flag on a stand in the corner */}
      <group position={[-3.9, 0, zb + 0.45]}><Cyl p={[0, 0.06, 0]} r={0.16} h={0.12} m={m.gold} /><Cyl p={[0, 1.0, 0]} r={0.015} h={2.0} m={m.pole} /><Cyl p={[0, 2.02, 0]} r={0.035} h={0.05} m={m.gold} />
        <mesh position={[0.36, 1.68, 0]} rotation={[0, 0.12 * Math.sin(f * 0.05), 0]} material={m.flag}><planeGeometry args={[0.66, 0.44]} /></mesh></group>
    </group>}
    {/* ===== back wall ===== */}
    {v.front && <group>
      <Box p={[cx, WH / 2, zk + 0.06]} s={[W + 0.24, WH, 0.12]} m={m.wallK} cast={false} />
      <mesh position={[-1.0, 1.65, zk - 0.005]} rotation={[0, Math.PI, 0]} material={m.mading}><planeGeometry args={[1.9, 1.25]} /></mesh>
      <mesh position={[1.4, 1.6, zk - 0.005]} rotation={[0, Math.PI, 0]} material={m.piket}><planeGeometry args={[0.8, 0.99]} /></mesh>
      <mesh position={[3.0, 2.35, zk - 0.01]} rotation={[0, Math.PI, 0]} material={m.clock}><planeGeometry args={[0.42, 0.42]} /></mesh>
      <group position={[4.4, 0, zk - 0.3]}><Cyl p={[0, 0.22, 0]} r={0.16} rr={0.19} h={0.44} m={m.bin} /></group>
      <group position={[-4.55, 0, zk - 0.2]} rotation={[0.12, 0, 0.1]}><Cyl p={[0, 0.7, 0]} r={0.016} h={1.3} m={m.broomStick} /><Cyl p={[0, 0.08, 0]} r={0.11} rr={0.03} h={0.18} m={m.broomHead} /></group>
    </group>}
    {/* ===== left wall: door + class chart ===== */}
    {v.left && <group>
      <Box p={[x0 - 0.06, WH / 2, cz]} s={[0.12, WH, D + 0.24]} m={m.wallKs} cast={false} />
      <group position={[x0 + 0.004, 0, KDOOR.z]} rotation={[0, Math.PI / 2, 0]}>
        <Box p={[0, KDOOR.h / 2, 0.01]} s={[KDOOR.w, KDOOR.h, 0.05]} m={m.door} cast={false} />
        <Plane p={[0, KDOOR.h * 0.72, 0.04]} s={[KDOOR.w * 0.5, 0.45]} m={m.doorGlass} />
        <Box p={[-0.34, 1.02, 0.06]} s={[0.1, 0.05, 0.05]} m={m.knob} cast={false} />
        {[[-KDOOR.w / 2 - 0.05, KDOOR.h / 2, 0.1, KDOOR.h + 0.1], [KDOOR.w / 2 + 0.05, KDOOR.h / 2, 0.1, KDOOR.h + 0.1], [0, KDOOR.h + 0.05, KDOOR.w + 0.2, 0.1]].map(([x, y, sx, sy], i) =>
          <Box key={i} p={[x, y, 0.03]} s={[sx, sy, 0.07]} m={m.doorFrame} cast={false} />)}
      </group>
      <mesh position={[x0 + 0.005, 1.65, -0.6]} rotation={[0, Math.PI / 2, 0]} material={m.chart}><planeGeometry args={[0.8, 0.99]} /></mesh>
      <mesh position={[x0 + 0.005, 1.75, 0.8]} rotation={[0, Math.PI / 2, 0]} material={m.banner}><planeGeometry args={[1.6, 0.25]} /></mesh>
    </group>}
    {/* ===== right wall: windows (the sun comes in from +x) + warm sun patches on the floor ===== */}
    {v.right && <group>
      <Box p={[x1 + 0.06, WH / 2, cz]} s={[0.12, WH, D + 0.24]} m={m.wallKs} cast={false} />
      {WIN_Z.map((z) => <group key={z} position={[x1 - 0.004, 1.72, z]} rotation={[0, -Math.PI / 2, 0]}><Window m={m} /></group>)}
    </group>}
    {WIN_Z.map((z) => <mesh key={'sun' + z} position={[x1 - 1.9, 0.008, z - 0.55]} rotation={[-Math.PI / 2, 0, -0.38]} scale={[2.6, 1.2, 1]} material={m.sun} renderOrder={1}><planeGeometry args={[1, 1]} /></mesh>)}
    {/* ===== teacher's desk (faces the class, +z) + chair, tissue box, books, mug ===== */}
    <group position={[TDESK.x, 0, TDESK.z]}>
      <Box p={[0, TDESK.h - 0.025, 0]} s={[TDESK.w, 0.05, TDESK.d]} m={m.tdeskTop} />
      <Box p={[0, TDESK.h / 2 - 0.03, TDESK.d / 2 - 0.04]} s={[TDESK.w - 0.04, TDESK.h - 0.06, 0.04]} m={m.tdeskPanel} />
      {[-1, 1].map((s) => <Box key={s} p={[s * (TDESK.w / 2 - 0.05), TDESK.h / 2 - 0.03, 0]} s={[0.08, TDESK.h - 0.06, TDESK.d - 0.04]} m={m.tdesk} />)}
      <Box p={[0.42, TDESK.h + 0.055, 0.05]} s={[0.24, 0.11, 0.13]} m={m.tissue} />
      <Box p={[0.42, TDESK.h + 0.14, 0.05]} s={[0.07, 0.08, 0.004]} r={[0, 0, 0.2]} m={m.white} />
      <Box p={[-0.35, TDESK.h + 0.03, -0.05]} s={[0.3, 0.06, 0.24]} r={[0, 0.1, 0]} m={m.books[1]} />
      <Box p={[-0.33, TDESK.h + 0.08, -0.06]} s={[0.26, 0.04, 0.22]} r={[0, -0.15, 0]} m={m.books[2]} />
      <Cyl p={[0.05, TDESK.h + 0.05, -0.12]} r={0.04} h={0.1} m={m.mug} />
    </group>
    <Chair m={m} p={TCHAIR} ry={Math.PI} />
    {desks}
    {st.bottle > 0.5 && <Bottle m={m} p={BEDUL_BOTTLE} />}
  </>);
};

// ---------- RUANG BP ----------
const Bp: React.FC<{m: SekolahMats; st: SekolahState; cam: THREE.Vector3}> = ({m, st, cam}) => {
  const {x0, x1, zb, zf} = BP, W = x1 - x0, D = zf - zb, cx = (x0 + x1) / 2, cz = (zb + zf) / 2, v = vis(cam, x0, x1, zb, zf);
  const dl = BPDOOR.x - BPDOOR.w / 2, dr = BPDOOR.x + BPDOOR.w / 2, open = st.door, bl = st.backlight;
  return (<>
    <Plane p={[cx, 0.002, cz]} s={[W + 12, D + 12]} m={m.floorB} r={FLOOR} />
    {v.ceil && <Plane p={[cx, WH, cz]} s={[W + 0.3, D + 0.3]} m={m.ceilB} r={CEIL} />}
    {v.ceil && <group><Box p={[cx, WH - 0.03, cz - 0.4]} s={[1.3, 0.05, 0.16]} m={m.lampBox} cast={false} /><Box p={[cx, WH - 0.065, cz - 0.4]} s={[1.2, 0.03, 0.06]} m={m.lampTube} cast={false} /></group>}
    {/* back wall with the door opening */}
    {v.back && <group>
      <Box p={[(x0 - 0.12 + dl) / 2, WH / 2, zb - 0.06]} s={[dl - x0 + 0.12, WH, 0.12]} m={m.wallB} cast={false} />
      <Box p={[(dr + x1 + 0.12) / 2, WH / 2, zb - 0.06]} s={[x1 + 0.12 - dr, WH, 0.12]} m={m.wallB} cast={false} />
      <Box p={[BPDOOR.x, (BPDOOR.h + WH) / 2, zb - 0.06]} s={[BPDOOR.w, WH - BPDOOR.h, 0.12]} m={m.wallB} cast={false} />
      {[[dl - 0.05, BPDOOR.h / 2, 0.1, BPDOOR.h + 0.1], [dr + 0.05, BPDOOR.h / 2, 0.1, BPDOOR.h + 0.1], [BPDOOR.x, BPDOOR.h + 0.05, BPDOOR.w + 0.2, 0.1]].map(([x, y, sx, sy], i) =>
        <Box key={i} p={[x, y, zb + 0.02]} s={[sx, sy, 0.09]} m={m.sill} cast={false} />)}
      {/* the hallway behind the door: pure light when the backlight is up */}
      <Plane p={[BPDOOR.x, BPDOOR.h / 2, zb - 0.35]} s={[BPDOOR.w + 0.4, BPDOOR.h + 0.3]} m={bl > 0.05 ? m.hallLight : m.bdoorDark} />
      <Box p={[BPDOOR.x, -0.01, zb - 0.2]} s={[BPDOOR.w, 0.02, 0.4]} m={m.floorB} cast={false} />
      {/* the door leaf, hinged on its left edge, opening into the room */}
      <group position={[dl, 0, zb + 0.02]} rotation={[0, -open * 1.75, 0]}>
        <Box p={[BPDOOR.w / 2, BPDOOR.h / 2, 0]} s={[BPDOOR.w - 0.02, BPDOOR.h - 0.02, 0.05]} m={m.bdoor} cast={false} />
        {[0.5, 1.45].map((y) => <Box key={y} p={[BPDOOR.w / 2, y, 0.03]} s={[BPDOOR.w * 0.7, 0.55, 0.01]} m={m.bdoorDark} cast={false} />)}
        <Box p={[BPDOOR.w - 0.12, 1.0, 0.05]} s={[0.1, 0.05, 0.05]} m={m.knob} cast={false} />
      </group>
      <Plane p={[x0 + 1.55, 2.42, zb + 0.006]} s={[1.55, 0.36]} m={m.plaque} />
      <Plane p={[33.15, 1.62, zb + 0.006]} s={[0.78, 1.05]} m={m.tatib} />
      <mesh position={[35.55, 2.35, zb + 0.01]} material={m.clock}><planeGeometry args={[0.4, 0.4]} /></mesh>
    </group>}
    {v.front && <Box p={[cx, WH / 2, zf + 0.06]} s={[W + 0.24, WH, 0.12]} m={m.wallB} cast={false} />}
    {v.left && <group><Box p={[x0 - 0.06, WH / 2, cz]} s={[0.12, WH, D + 0.24]} m={m.wallB} cast={false} />
      <group position={[x0 + 0.004, 1.7, -0.6]} rotation={[0, Math.PI / 2, 0]}><Window m={m} w={1.1} h={1.1} /></group></group>}
    {v.right && <Box p={[x1 + 0.06, WH / 2, cz]} s={[0.12, WH, D + 0.24]} m={m.wallB} cast={false} />}
    {/* backlight: glow in the doorway, rays into the room, a pool of light on the floor */}
    {bl > 0.02 && <>
      <mesh position={[BPDOOR.x, 1.05, zb + 0.15]} scale={[2.6 * bl, 3.0 * bl, 1]} material={m.doorGlow} renderOrder={20}><planeGeometry args={[1, 1]} /></mesh>
      <mesh position={[BPDOOR.x, 1.4, zb + 0.4]} rotation={[0, yawTo(cam, [BPDOOR.x, 1.4, zb + 0.4]), 0]} scale={[3.4 * bl, 3.2 * bl, 1]} material={m.rays} renderOrder={21}><planeGeometry args={[1, 1]} /></mesh>
      <mesh position={[BPDOOR.x, 0.01, zb + 1.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 2.4 * bl, 1]} material={m.floorGlow} renderOrder={2}><planeGeometry args={[1, 1]} /></mesh>
    </>}
    {/* GURU BP desk (faces +z) + chair + name plate + papers */}
    <group position={[BPDESK.x, 0, BPDESK.z]}>
      <Box p={[0, BPDESK.h - 0.025, 0]} s={[BPDESK.w, 0.05, BPDESK.d]} m={m.bpTop} />
      <Box p={[0, BPDESK.h / 2 - 0.03, BPDESK.d / 2 - 0.04]} s={[BPDESK.w - 0.04, BPDESK.h - 0.06, 0.04]} m={m.bpDesk} />
      {[-1, 1].map((s) => <Box key={s} p={[s * (BPDESK.w / 2 - 0.05), BPDESK.h / 2 - 0.03, 0]} s={[0.08, BPDESK.h - 0.06, BPDESK.d - 0.04]} m={m.bpDesk} />)}
      <mesh position={[-0.25, BPDESK.h + 0.06, BPDESK.d / 2 - 0.08]} rotation={[-0.25, 0, 0]} material={m.plate}><planeGeometry args={[0.42, 0.126]} /></mesh>
      <Box p={[-0.42, BPDESK.h + 0.02, -0.1]} s={[0.34, 0.04, 0.26]} r={[0, 0.1, 0]} m={m.books[0]} />
      <Box p={[-0.05, BPDESK.h + 0.004, -0.12]} s={[0.3, 0.008, 0.22]} r={[0, -0.12, 0]} m={m.white} />
    </group>
    <Chair m={m} p={BPCHAIR} ry={Math.PI} />
    {/* filing cabinet + plant */}
    <group position={[35.6, 0, -2.25]}><Box p={[0, 0.66, 0]} s={[0.55, 1.32, 0.55]} m={m.cabinet} />
      {[0.3, 0.72, 1.12].map((y) => <Box key={y} p={[0, y, 0.28]} s={[0.46, 0.32, 0.02]} m={m.cabinetDark} />)}</group>
    <group position={[30.45, 0, -2.2]}><Cyl p={[0, 0.2, 0]} r={0.18} rr={0.22} h={0.4} m={m.pot} />
      {Array.from({length: 7}, (_, i) => { const a = i * 0.9; return <mesh key={i} position={[Math.cos(a) * 0.14, 0.62 + (i % 3) * 0.14, Math.sin(a) * 0.14]} rotation={[0.3 * Math.sin(a), a, 0.6]} material={m.leaf} castShadow><sphereGeometry args={[0.16, 10, 8]} /></mesh>; })}</group>
    {/* the wali's guest chair (teal) and the SURAT PERJANJIAN sheet + pen on the desk */}
    {st.guest > 0.5 && <Chair m={m} p={BPGUEST} ry={BPGUEST_FACE - Math.PI} />}
    {st.surat > 0.5 && <group position={SURAT}>
      <mesh rotation={[-Math.PI / 2, 0, 0.08]} material={m.suratSheet} receiveShadow><planeGeometry args={[0.3, 0.38]} /></mesh>
      <Cyl p={[0.2, 0.012, 0.02]} r={0.008} h={0.16} m={m.pen} r3={[Math.PI / 2, 0, 0.5]} cast={false} /></group>}
    {/* the upturned school cap with coins (patungan) */}
    {st.cap > 0.5 && <group position={CAP}>
      <mesh position={[0, 0.06, 0]} rotation={[Math.PI, 0, 0]} material={m.cap} castShadow><sphereGeometry args={[0.13, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Box p={[0, 0.13, 0.15]} s={[0.22, 0.012, 0.12]} r={[0.25, 0, 0]} m={m.capDark} />
      <Cyl p={[0, 0.06 + 0.002, -0.128]} r={0.03} h={0.004} m={m.capBadge} r3={[Math.PI / 2, 0, 0]} />
      {Array.from({length: Math.min(8, Math.floor(st.coins))}, (_, i) => <Cyl key={i} p={[0.05 * Math.cos(i * 2.4), 0.07 + 0.006 * i, 0.05 * Math.sin(i * 2.4)]} r={0.022} h={0.005} m={m.coin} r3={[0.2 * Math.sin(i), 0, 0.2 * Math.cos(i)]} />)}
    </group>}
  </>);
};

export const SekolahSet: React.FC<{m: SekolahMats; f: number; st: SekolahState; cam: THREE.Vector3}> = ({m, f, st, cam}) => {
  const near = (x0: number, x1: number) => cam.x > x0 - 16 && cam.x < x1 + 16;
  return (<>
    <Plane p={[15, -0.03, 0]} s={[160, 90]} m={m.outside} r={FLOOR} />
    {near(KL.x0, KL.x1) && <Kelas m={m} f={f} st={st} cam={cam} />}
    {near(BP.x0, BP.x1) && <Bp m={m} st={st} cam={cam} />}
  </>);
};

/** camera-facing comic cards. Depth-ignoring ones go to the engine Overlay (drawn after the lens blur, always sharp); `behind` and
 *  depth-tested cards (smoke, tears) stay in the world so people can stand in front of them */
export const SkFx: React.FC<{m: SekolahMats; cam: THREE.Vector3; fx: FxItem[]}> = ({m, cam, fx}) => {
  const top = (e: FxItem) => !e.behind && m.fx[e.id].depthTest === false;
  const bill = (e: FxItem, i: number) => { const [w, h] = FX_SIZE[e.id], s = e.s ?? 1;
    return <Bill key={'fx' + i} p={e.p} m={m.fx[e.id]} w={w * s} h={h * s} cam={cam} k={e.k} rz={e.rz ?? 0} ro={e.behind ? -1 : (e.ro ?? 40 + i)} />; };
  return (<>
    <Overlay>{fx.map((e, i) => top(e) ? bill(e, i) : null)}</Overlay>
    {fx.map((e, i) => top(e) ? null : bill(e, i))}
  </>);
};

// ---------- solids for the checkers ----------
// The walls are camera-aware (hidden whenever the camera is outside them), so they never occlude a shot: the framing checker gets the
// furniture only, the logic checker (people walking through things) gets the walls too.
type B = [number, number, number, number, number, number, string];
export function sekolahSolids(): B[] {
  const out: B[] = [
    [TDESK.x - TDESK.w / 2, TDESK.x + TDESK.w / 2, 0, TDESK.h, TDESK.z - TDESK.d / 2, TDESK.z + TDESK.d / 2, 'teacher desk'],
    [BPDESK.x - BPDESK.w / 2, BPDESK.x + BPDESK.w / 2, 0, BPDESK.h, BPDESK.z - BPDESK.d / 2, BPDESK.z + BPDESK.d / 2, 'bp desk'],
    [35.32, 35.88, 0, 1.32, -2.53, -1.97, 'bp cabinet'],
  ];
  DESK_X.forEach((x, i) => DESK_Z.forEach((z, j) => out.push([x - DESK.w / 2, x + DESK.w / 2, 0, DESK.h, z - DESK.d / 2, z + DESK.d / 2, `desk ${i}${j}`])));
  return out;
}
/** logic solids: furniture + walls (the BP back wall has the door gap people walk in through) */
export const sekolahLogicSolids = (): B[] => sekolahSolids().concat([
  [KL.x0, KL.x1, 0, WH, KL.zb - 0.12, KL.zb, 'kelas board wall'], [KL.x0, KL.x1, 0, WH, KL.zk, KL.zk + 0.12, 'kelas back wall'],
  [KL.x0 - 0.12, KL.x0, 0, WH, KL.zb, KL.zk, 'kelas left wall'], [KL.x1, KL.x1 + 0.12, 0, WH, KL.zb, KL.zk, 'kelas right wall'],
  [BP.x0, BPDOOR.x - BPDOOR.w / 2, 0, WH, BP.zb - 0.12, BP.zb, 'bp back wall L'], [BPDOOR.x + BPDOOR.w / 2, BP.x1, 0, WH, BP.zb - 0.12, BP.zb, 'bp back wall R'],
  [BP.x0, BP.x1, 0, WH, BP.zf, BP.zf + 0.12, 'bp front wall'], [BP.x0 - 0.12, BP.x0, 0, WH, BP.zb, BP.zf, 'bp left wall'], [BP.x1, BP.x1 + 0.12, 0, WH, BP.zb, BP.zf, 'bp right wall']]);
