// ENGINE kit "tendean" v2 (CINE, 2026-12-18): a Jakarta arterial road with a flyover crossing, two parody towers, gates, a tycoon's
// top-floor office and a roadside lesehan spot. Made for "Bedul di-blacklist dari Jalan Tendean"; v2 = "lebih kalem, real, sinematis":
// natural, weathered materials (asphalt, concrete, steel, glass, foliage) in a muted palette, no glowing props by day.
//   ROAD     x -40..230: JL. KAPTEN TENDEAN along x, 4 lanes (near lanes z>0 drive -x, left-hand traffic), worn white lane marks, darker
//            wheel paths, a planted median (black/white kerb, trimmed hedge, small trees), grey paver sidewalks with a yellow tactile strip and
//            black/white kerbs, shade trees, LED street lights, a zebra crossing, a far-side billboard, a row of weathered ruko (shop houses)
//            set back behind a forecourt with parked cars + motorbikes.
//   FLYOVER  a concrete deck crossing OVER the road along z at FLY_X (deck top y 7.3, 11 m wide), stained concrete pillars and parapets,
//            faded spanduk banners on the pillars (RAWAN MOGOK), a staircase down to the near sidewalk.
//   TOWERS   TOWER ALLO DUL (TA, far side): an elliptical blue-grey glass tower with a pale sweep and an "allo dul" sign (a parody name,
//            generic chat-bubble mark, NOT the real logo); GEDUNG TRAINS (TR): a precast-concrete office block with TRAINS letters (parody,
//            no real mark); hazy glass / concrete skyline blocks behind. Both roofs have a parapet ring = sniper nests (SNIPE1 / SNIPE2).
//   GATES    GERBANG MASUK (GATE_IN, x 170) and GERBANG KELUAR (GATE_OUT, x -5): grey steel gantries with green road-sign boards, a green
//            JL. KAPTEN TENDEAN street sign and a round regulatory DILARANG LEWAT sign with Bedul's face crossed out at the entry.
//   LESEHAN  LES: a woven pandan mat (tikar) on the near sidewalk east of the flyover, glasses of kopi, a thermos, peanuts, sandals.
//   OFFICE   BX 400: the boss's top-floor office, ENCLOSED and compact (8.8 x 7.2 m, ceiling 2.75 m for ~1.4 m tall people): graphite
//            carpet tiles, walnut panelling, a floor-to-ceiling window wall (mullions + roller blinds throw sun stripes across the floor)
//            onto a painted high-rise panorama (day / night), a walnut desk (lamp, laptop, the TARGET file), an executive chair, a bookcase,
//            a surveillance cork board (photos of Bedul + Rahayu, a map, red string), the OPERASI TENDEAN whiteboard, a double door,
//            downlights + a linear pendant. Walls are one-sided (seen from inside) and floor / ceiling / side walls run on past the front
//            wall, so a camera standing outside a wall (a film set's "wild wall") still sees a room, never the void (v1 glitch).
//   RAHAYU   the ferrari kit's hatch (Hatch) scaled RS, vintage mustard yellow, a steering wheel and an opening driver door (RahP.door
//            0..1), shake when the engine coughs. rahSeat() = where the driver sits (sit + inCar).
//   RIFLE    a sniper rifle (RifleP: p = shoulder end, ry yaw, pitch) with a scope and a bipod.
//   FX       camera-facing comic cards (FxItem), toned down for the film look: Zzz, smoke, MOGOK!, sweat, anger mark, steam, hearts, ?,
//            CUUUY!, the gold watch, topic bubbles, a snail, a 5 km/jam speedo, the remote with the red MOGOK button, the BEDUL file, a
//            BLACKLIST stamp, glints.
// The car interior for the flashback is the ferrari kit's Cabin (x = CIX 840): render FerrariSet when the camera is there.
// Ground y = 0, the camera side is +z. All story state comes in TenState (a pure function of the frame, set in stage.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon, todAt} from '../../look/look';
import {Overlay} from '../../render/overlay';
import type {V3} from '../../core/clock';
import {Hatch, type FerMats} from '../ferrari/ferrari';

// ---------- layout ----------
export const FLY_X = 80, GATE_IN = 170, GATE_OUT = -5;
export const ROAD = {x0: -40, x1: 230, z0: -7.2, z1: 7.2};
export const LANES = {nearIn: 1.9, nearOut: 4.9, farIn: -1.9, farOut: -4.9};
export const SIDE = {z0: 7.4, z1: 13.2};                          // near sidewalk
/** the green street sign and the round DILARANG LEWAT sign: just before GERBANG MASUK, where Rahayu stops in the hook */
export const SIGN_NO = 173.5, SIGN_STREET = 179;
/** front face of the near ruko row (set back behind a forecourt) */
export const RUKO_Z = 33.2;
export const DECK = {x0: FLY_X - 5.5, x1: FLY_X + 5.5, y: 7.3, z0: -75, z1: 40, t: 1.0};
export const STAIR = {xTop: FLY_X - 5.5, xBot: FLY_X - 16.5, z: 14.2, w: 1.6};
export const TA = {x: 122, z: -33, rx: 11, rz: 7.5, h: 62};       // TOWER ALLO DUL
export const TR = {x: 42, z: -30, w: 28, d: 18, h: 30};           // GEDUNG TRAINS
export const BX = 400;                                            // the office
/** v2: a compact, enclosed office (window wall at zBack, door wall at zFront) */
export const ROOM = {x0: BX - 4.4, x1: BX + 4.4, zBack: -4.4, zFront: 2.8, h: 2.75};
export const DESK = {x: BX, z: -2.5, w: 2.2, d: 0.9, h: 0.6};
/** wall pieces the story frames: the OPERASI TENDEAN whiteboard (right wall) and the surveillance cork board (left wall, by the window) */
export const STRAT: V3 = [ROOM.x1 - 0.035, 1.38, -1.25], CORK: V3 = [ROOM.x0 + 0.035, 1.42, -3.0];
/** the TARGET file lying on the desk (photo of Bedul) */
export const DESK_FILE: V3 = [BX - 0.42, DESK.h + 0.004, DESK.z + 0.1];
export const LES: V3 = [FLY_X + 10, 0.185, 10.1];   // on the sidewalk pavers (y 0.17), east of the flyover (clear of the stairs)
export const SNIPE1: V3 = [TA.x - 1.5, TA.h + 0.3, TA.z + TA.rz - 0.75];
export const SNIPE2: V3 = [TR.x + 4, TR.h + 1.0, TR.z + TR.d / 2 - 0.95];
export const SNIPE3: V3 = [DECK.x1 - 0.9, DECK.y, 3.2];
export const RS = 1.22;                                           // Rahayu scale (toon people fit inside)
export const RAH_COL = '#deb040';                                 // v2: vintage mustard yellow (v1 '#ffc81a')

// ---------- story state ----------
export type FxId = 'zzz' | 'smoke' | 'mogok' | 'sweat' | 'marah' | 'steam' | 'heart' | 'heartB' | 'q' | 'cuy' | 'watch' | 'bModif' | 'bJam'
  | 'bMantan' | 'bZombie' | 'bHidup' | 'snail' | 'speedo' | 'remote' | 'file' | 'bl' | 'star' | 'wuss' | 'speed' | 'locked';
export const FX_SIZE: Record<FxId, [number, number]> = {
  zzz: [0.7, 0.7], smoke: [1.1, 0.8], mogok: [1.9, 1.1], sweat: [0.14, 0.19], marah: [0.32, 0.32], steam: [0.8, 0.7], heart: [0.42, 0.38],
  heartB: [0.6, 0.55], q: [0.5, 0.5], cuy: [1.8, 1.05], watch: [0.9, 0.9], bModif: [1.0, 0.82], bJam: [1.0, 0.82], bMantan: [1.0, 0.82],
  bZombie: [1.0, 0.82], bHidup: [1.0, 0.82], snail: [0.9, 0.62], speedo: [0.9, 0.9], remote: [0.5, 0.9], file: [0.66, 0.5], bl: [1.2, 0.42],
  star: [0.55, 0.55], wuss: [1.9, 1.1], speed: [2.4, 0.9], locked: [1.6, 0.5],
};
export type FxItem = {id: FxId; p: V3; k: number; s?: number; rz?: number; ro?: number; behind?: boolean; fl?: boolean};
/** Rahayu: p = centre on the ground, ry yaw (0 = facing +x; the near lanes drive -x: ry = PI), spin = wheel angle, door 0..1, shake 0..1 */
export type RahP = {p: V3; ry: number; spin?: number; door?: number; shake?: number};
/** sniper rifle: p = the shoulder end of the stock, ry = yaw of the muzzle (0 = +x), pitch (+ = muzzle up), glint 0..1 */
export type RifleP = {p: V3; ry: number; pitch?: number; glint?: number};
export type TenState = {rah: RahP | null; rifles: RifleP[]; fx: FxItem[]; traffic: number; cups: boolean; bikes: number};
export const TEN0 = (): TenState => ({rah: null, rifles: [], fx: [], traffic: 1, cups: false, bikes: 1});
/** world point on Rahayu (local x forward, y up, z left; already scaled by RS) */
export function rahPt(r: RahP, x: number, y: number, z = 0): V3 { const c = Math.cos(r.ry), s = Math.sin(r.ry); x *= RS; y *= RS; z *= RS; return [r.p[0] + c * x + s * z, r.p[1] + y, r.p[2] - s * x + c * z]; }
/** the driver (right-hand drive: local -z) - the person's p for sit: true, inCar: true */
export const rahSeat = (r: RahP): V3 => { const q = rahPt(r, 0.05, 0, -0.3); return [q[0], q[1] - 0.14, q[2]]; };   // head + shoulders in the open side window
/** the spot just outside the driver door */
export const rahDoorOut = (r: RahP): V3 => { const q = rahPt(r, 0.0, 0, -1.25); return [q[0], 0, q[2]]; };
/** a point on the stair (u 0 = top on the deck, 1 = bottom on the sidewalk) */
export const stairPt = (u: number): V3 => [STAIR.xTop + (STAIR.xBot - STAIR.xTop) * u, DECK.y * (1 - u), STAIR.z];

// ---------- canvas helpers ----------
let SS = 1;
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.round(w * SS); c.height = Math.round(h * SS); const g = c.getContext('2d')!; if (SS !== 1) g.scale(SS, SS); return [c, g] as const; };
const hi = <T,>(s: number, draw: () => T): T => { const o = SS; SS = s; try { return draw(); } finally { SS = o; } };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#1d1916', FONT = '"Archivo Black", Impact, sans-serif', UI = '"Inter", "DejaVu Sans", Arial, sans-serif', MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
let seed = 71; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
function rrect(g: G2, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function fitFont(g: G2, t: string, fs: number, maxW: number, font = FONT, weight = '') { g.font = `${weight} ${fs}px ${font}`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `${weight} ${fs}px ${font}`; } return fs; }
function outlined(g: G2, t: string, x: number, y: number, fs: number, fill: string, stroke: string, lw = 0.2) { g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = fs * lw; g.strokeStyle = stroke; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); }
/** plain (sign / print) text: Inter by default */
function ui(g: G2, t: string, x: number, y: number, px: number, col: string, weight = 700, align: CanvasTextAlign = 'center', font = UI, maxW?: number) {
  g.font = `${weight} ${px}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; if (maxW !== undefined) g.fillText(t, x, y, maxW); else g.fillText(t, x, y); }
function ink(g: G2, w: number) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
function fillInk(g: G2, col: string, w: number) { g.fillStyle = col; g.fill(); ink(g, w); }
/** soft radial blotch (stains, haze, clouds) */
function soft(g: G2, x: number, y: number, rx: number, ry: number, rgb: string, a: number) {
  if (rx <= 0 || ry <= 0) return; g.save(); g.translate(x, y); g.scale(1, ry / rx); const v = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  v.addColorStop(0, `rgba(${rgb},${a})`); v.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = v; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); }
function speckle(g: G2, x0: number, y0: number, w: number, h: number, n: number, a: number, s0 = 1, s1 = 2.5) {
  for (let i = 0; i < n; i++) { g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${a * rnd()})` : `rgba(0,0,0,${a * rnd()})`; const s = s0 + rnd() * (s1 - s0); g.fillRect(x0 + rnd() * w, y0 + rnd() * h, s, s); } }
function grime(g: G2, w: number, h: number, n: number, a: number, rgb = '58,52,44') { for (let i = 0; i < n; i++) soft(g, rnd() * w, rnd() * h, 12 + rnd() * w * 0.18, 8 + rnd() * h * 0.14, rgb, a * (0.4 + rnd() * 0.6)); }
/** rain streaks running down from the top */
function streaks(g: G2, w: number, h: number, n: number, a: number, len = 0.5) { for (let i = 0; i < n; i++) { const x = rnd() * w, ww = 2 + rnd() * w * 0.02, hh = h * len * (0.3 + rnd()), y = rnd() * h * 0.15;
  const v = g.createLinearGradient(0, y, 0, y + hh); v.addColorStop(0, `rgba(48,44,38,${a})`); v.addColorStop(1, 'rgba(48,44,38,0)'); g.fillStyle = v; g.fillRect(x, y, ww, hh); } }
function heartPath(g: G2, x: number, y: number, s: number) { g.beginPath(); g.moveTo(x, y + 0.35 * s); g.bezierCurveTo(x - 0.6 * s, y - 0.05 * s, x - 0.45 * s, y - 0.55 * s, x, y - 0.25 * s); g.bezierCurveTo(x + 0.45 * s, y - 0.55 * s, x + 0.6 * s, y - 0.05 * s, x, y + 0.35 * s); g.closePath(); }
/** cartoon Bedul head (white ball, glossy black pompadour, thick black frames) for signs / photos */
function bedulFace(g: G2, x: number, y: number, r: number) {
  g.beginPath(); g.ellipse(x, y, r, r * 0.96, 0, 0, 7); fillInk(g, '#f6f2ec', r * 0.07);
  g.beginPath(); g.moveTo(x - r * 0.95, y - r * 0.25); g.bezierCurveTo(x - r * 1.05, y - r * 1.25, x + r * 0.3, y - r * 1.55, x + r * 1.0, y - r * 0.95); g.bezierCurveTo(x + r * 0.7, y - r * 0.75, x + r * 0.2, y - r * 0.7, x - r * 0.2, y - r * 0.62);
  g.quadraticCurveTo(x - r * 0.7, y - r * 0.55, x - r * 0.95, y - r * 0.25); g.closePath(); fillInk(g, '#1e1a22', r * 0.06);
  g.beginPath(); g.ellipse(x + r * 0.1, y - r * 1.0, r * 0.35, r * 0.1, -0.3, 0, 7); g.fillStyle = 'rgba(255,255,255,.25)'; g.fill();
  for (const s of [-1, 1]) { rrect(g, x + s * r * 0.42 - r * 0.3, y - r * 0.08, r * 0.6, r * 0.42, r * 0.1); g.lineWidth = r * 0.11; g.strokeStyle = '#141218'; g.stroke();
    g.beginPath(); g.arc(x + s * r * 0.42, y + r * 0.13, r * 0.08, 0, 7); g.fillStyle = '#141218'; g.fill(); }
  g.beginPath(); g.moveTo(x - r * 0.12, y + r * 0.05); g.lineTo(x + r * 0.12, y + r * 0.05); g.lineWidth = r * 0.09; g.strokeStyle = '#141218'; g.stroke();
  g.beginPath(); g.arc(x, y + r * 0.42, r * 0.28, 0.25, Math.PI - 0.25); g.lineWidth = r * 0.08; g.strokeStyle = INK; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt';
}

// ---------- world textures (calm, natural, weathered) ----------
function drawSky(gold = false) { const [c, g] = cv(64, 512); const v = g.createLinearGradient(0, 0, 0, 512);
  if (gold) { v.addColorStop(0, '#5d6c90'); v.addColorStop(0.45, '#9a96a6'); v.addColorStop(0.78, '#d6b493'); v.addColorStop(0.93, '#e8c69e'); v.addColorStop(1, '#e2c09e'); }
  else { v.addColorStop(0, '#7090b2'); v.addColorStop(0.45, '#9eb3c8'); v.addColorStop(0.8, '#c9d1d6'); v.addColorStop(0.93, '#dcdbd4'); v.addColorStop(1, '#d6d2c9'); }
  g.fillStyle = v; g.fillRect(0, 0, 64, 512); return c; }
function drawClouds(gold = false) { const [c, g] = cv(1024, 256); g.clearRect(0, 0, 1024, 256); const s0 = seed; seed = gold ? 515 : 313;
  for (let k = 0; k < 9; k++) { const x = 40 + k * 118 + (k % 3) * 22, y = 128 + (k % 3) * 26, s = 0.55 + (k % 4) * 0.2;
    for (let j = 0; j < 8; j++) { const dx = (rnd() - 0.5) * 150 * s, dy = (rnd() - 0.65) * 42 * s, r = (28 + rnd() * 34) * s; soft(g, x + dx, y + dy, r * 1.35, r, gold ? '255,224,196' : '244,244,241', 0.5); }
    soft(g, x, y + 24 * s, 95 * s, 16 * s, gold ? '168,126,136' : '150,158,170', 0.22); }
  seed = s0; return c; }
function drawAsphalt() { const [c, g] = cv(512, 512); g.fillStyle = '#4b4a4c'; g.fillRect(0, 0, 512, 512);
  speckle(g, 0, 0, 512, 512, 3000, 0.08, 1, 2.4);
  for (let i = 0; i < 12; i++) soft(g, rnd() * 512, rnd() * 512, 40 + rnd() * 90, 20 + rnd() * 40, rnd() > 0.5 ? '28,28,30' : '112,110,106', 0.15);
  for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(26,26,28,.2)'; g.fillRect(rnd() * 430, rnd() * 430, 40 + rnd() * 70, 26 + rnd() * 44); }   // patch repairs
  g.strokeStyle = 'rgba(18,18,20,.35)'; g.lineWidth = 1.2;
  for (let i = 0; i < 7; i++) { g.beginPath(); let x = rnd() * 512, y = rnd() * 512; g.moveTo(x, y); for (let j = 0; j < 8; j++) { x += (rnd() - 0.5) * 32; y += (rnd() - 0.5) * 32; g.lineTo(x, y); } g.stroke(); }   // cracks
  return c; }
function drawPavers() { const [c, g] = cv(256, 256); g.fillStyle = '#74706a'; g.fillRect(0, 0, 256, 256);   // grout
  for (let r = 0; r < 16; r++) for (let k = -1; k < 9; k++) { const x = k * 32 + (r % 2) * 16, y = r * 16, v = 146 + Math.floor(rnd() * 22) - 11;
    g.fillStyle = `rgb(${v},${v - 2},${v - 7})`; g.fillRect(x + 1, y + 1, 30, 14); }
  grime(g, 256, 256, 8, 0.14); speckle(g, 0, 0, 256, 256, 800, 0.08); return c; }
function drawTactile() { const [c, g] = cv(128, 64); g.fillStyle = '#a98f42'; g.fillRect(0, 0, 128, 64);
  for (let x = 0; x < 128; x += 32) { g.fillStyle = 'rgba(40,32,10,.4)'; g.fillRect(x, 0, 1.5, 64); }
  for (let x = 5; x < 128; x += 8) { g.fillStyle = 'rgba(255,240,190,.22)'; g.fillRect(x, 10, 3, 44); }
  grime(g, 128, 64, 4, 0.22); return c; }
function drawKerb() { const [c, g] = cv(256, 32); g.fillStyle = '#c9c6be'; g.fillRect(0, 0, 128, 32); g.fillStyle = '#2b2b2d'; g.fillRect(128, 0, 128, 32);
  grime(g, 256, 32, 6, 0.28); speckle(g, 0, 0, 256, 32, 200, 0.1); return c; }
function drawConcrete(tone = '#b0aca4', streak = true) { const [c, g] = cv(512, 512); g.fillStyle = tone; g.fillRect(0, 0, 512, 512);
  speckle(g, 0, 0, 512, 512, 3200, 0.06, 1, 3);
  for (let i = 0; i < 26; i++) soft(g, rnd() * 512, rnd() * 512, 20 + rnd() * 60, 10 + rnd() * 30, rnd() > 0.6 ? '255,252,245' : '78,74,68', 0.1);
  if (streak) { streaks(g, 512, 512, 16, 0.2, 0.55); g.fillStyle = 'rgba(58,54,48,.16)'; for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 2, 512); }
  return c; }
function drawHazard() { const [c, g] = cv(256, 64); g.fillStyle = '#c2a03e'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#2a2a2c';
  for (let x = -64; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 64); g.lineTo(x + 64, 0); g.lineTo(x + 32, 0); g.closePath(); g.fill(); }
  grime(g, 256, 64, 5, 0.25); return c; }
function drawGlass(top: string, bot: string, cols = 8, rows = 24) { const [c, g] = cv(256, 512); const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, top); v.addColorStop(1, bot); g.fillStyle = v; g.fillRect(0, 0, 256, 512);
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) if (rnd() < 0.4) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + rnd() * 0.05})`; g.fillRect(k * 256 / cols, r * 512 / rows, 256 / cols, 512 / rows); }
  g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(40, 0); g.lineTo(110, 0); g.lineTo(10, 512); g.lineTo(-60, 512); g.closePath(); g.fill();
  g.fillStyle = 'rgba(32,38,46,.45)'; for (let y = 0; y < 512; y += 512 / rows) g.fillRect(0, y, 256, 2.5);
  g.fillStyle = 'rgba(30,36,44,.3)'; for (let x = 0; x < 256; x += 256 / cols) g.fillRect(x, 0, 1.5, 512);
  return c; }
function drawSweep() { const [c, g] = cv(512, 1024); g.clearRect(0, 0, 512, 1024);
  g.beginPath(); g.moveTo(-20, 1024); g.bezierCurveTo(120, 760, 260, 520, 540, 300); g.lineTo(540, 360); g.bezierCurveTo(280, 560, 150, 790, 40, 1024); g.closePath(); g.fillStyle = 'rgba(226,228,226,.9)'; g.fill();
  return c; }
function drawOffice() { const [c, g] = cv(512, 512); g.fillStyle = '#c2beb6'; g.fillRect(0, 0, 512, 512); speckle(g, 0, 0, 512, 512, 1500, 0.05);
  for (let r = 0; r < 10; r++) { const y = r * 51.2;
    for (let k = 0; k < 8; k++) { const x = k * 64 + 7; const v = g.createLinearGradient(x, y, x, y + 40); v.addColorStop(0, '#5b6976'); v.addColorStop(1, '#384350'); g.fillStyle = v; g.fillRect(x, y + 6, 50, 34);
      if (rnd() > 0.55) { g.fillStyle = 'rgba(212,206,194,.55)'; g.fillRect(x, y + 6, 50, 6 + rnd() * 20); }   // blinds
      g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 3, y + 8, 10, 30); }
    g.fillStyle = 'rgba(66,62,56,.25)'; g.fillRect(0, y + 44, 512, 3); }
  streaks(g, 512, 512, 12, 0.14, 0.5); return c; }
function drawCity() { const [c, g] = cv(256, 512); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 512);
  for (let y = 12; y < 512; y += 26) for (let x = 10; x < 256; x += 22) { g.fillStyle = `rgba(36,46,60,${0.3 + rnd() * 0.18})`; g.fillRect(x, y, 14, 16); }
  return c; }
function drawStreetSign() { const [c, g] = cv(1024, 200); g.fillStyle = '#1f5a3d'; rrect(g, 0, 0, 1024, 200, 14); g.fill(); g.lineWidth = 10; g.strokeStyle = '#e6e9e2'; rrect(g, 12, 12, 1000, 176, 10); g.stroke();
  ui(g, 'JL. KAPTEN TENDEAN', 512, 104, 100, '#eceee8', 800, 'center', UI, 930); grime(g, 1024, 200, 6, 0.12); return c; }
function drawAlloSign() { const [c, g] = cv(1024, 300); g.clearRect(0, 0, 1024, 300);
  // generic chat-bubble mark (ngobrol!) - deliberately NOT the real bank mark
  g.beginPath(); g.ellipse(130, 140, 100, 80, 0, 0, 7); g.moveTo(80, 200); g.lineTo(60, 270); g.lineTo(140, 214); g.closePath(); g.fillStyle = '#c8783c'; g.fill();
  for (const x of [90, 130, 170]) { g.beginPath(); g.arc(x, 140, 13, 0, 7); g.fillStyle = '#efe9de'; g.fill(); }
  g.font = `800 190px ${UI}`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#eeede7'; g.fillText('allo', 260, 150);
  const w = g.measureText('allo ').width; g.fillStyle = '#d9bd78'; g.fillText('dul', 260 + w, 150); return c; }
function drawTrainsSign() { const [c, g] = cv(1280, 300); g.clearRect(0, 0, 1280, 300);
  g.font = `800 230px ${UI}`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = 'rgba(236,236,232,.9)'; g.strokeText('TRAINS', 40, 160); g.fillStyle = '#33508a'; g.fillText('TRAINS', 40, 160);
  const x0 = 40 + g.measureText('TRAINS').width + 50;   // a little steam engine (parody mark)
  g.fillStyle = '#93352d'; rrect(g, x0, 120, 150, 90, 14); g.fill(); rrect(g, x0 + 80, 60, 70, 70, 10); g.fill(); g.fillStyle = '#c9d4da'; g.fillRect(x0 + 94, 74, 42, 34);
  g.fillStyle = '#26262a'; g.fillRect(x0 + 20, 70, 30, 54); for (const x of [x0 + 36, x0 + 118]) { g.beginPath(); g.arc(x, 222, 30, 0, 7); g.fillStyle = '#26262a'; g.fill(); g.beginPath(); g.arc(x, 222, 10, 0, 7); g.fillStyle = '#b89848'; g.fill(); }
  return c; }
function drawGateSign(t: string) { const [c, g] = cv(1024, 260); g.fillStyle = '#1f5a3d'; rrect(g, 0, 0, 1024, 260, 18); g.fill(); g.lineWidth = 12; g.strokeStyle = '#e6e9e2'; rrect(g, 14, 14, 996, 232, 12); g.stroke();
  ui(g, t, 512, 106, 108, '#eceee8', 800, 'center', UI, 920); ui(g, 'JL. KAPTEN TENDEAN', 512, 200, 50, '#dfe3dc', 600, 'center', UI, 900);
  grime(g, 1024, 260, 6, 0.12); return c; }
function drawNoLewat() { const [c, g] = cv(512, 640); g.clearRect(0, 0, 512, 640);
  g.beginPath(); g.arc(256, 250, 236, 0, 7); g.fillStyle = '#efeee9'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#c9c7c0'; g.stroke();
  g.lineWidth = 46; g.strokeStyle = '#b4322b'; g.beginPath(); g.arc(256, 250, 208, 0, 7); g.stroke();
  bedulFace(g, 256, 270, 110);
  g.save(); g.translate(256, 250); g.rotate(-Math.PI / 4); g.fillStyle = '#b4322b'; g.fillRect(-196, -22, 392, 44); g.restore();
  rrect(g, 46, 522, 420, 96, 8); g.fillStyle = '#efeee9'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#1e1e20'; g.stroke();
  ui(g, 'DILARANG LEWAT', 256, 571, 52, '#1e1e20', 800, 'center', UI, 390);
  grime(g, 512, 640, 5, 0.08); return c; }
function drawTikar() { const [c, g] = cv(256, 256); g.fillStyle = '#c3ad84'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 8) for (let x = 0; x < 256; x += 8) { g.fillStyle = ((x + y) / 8) % 2 ? 'rgba(255,244,214,.14)' : 'rgba(86,66,38,.14)'; g.fillRect(x, y, 8, 8); }
  g.globalAlpha = 0.82; for (const [x0, w, col] of [[18, 14, '#8a3a2e'], [38, 6, '#3d5839'], [108, 20, '#8a3a2e'], [134, 6, '#2c2824'], [188, 14, '#3d5839'], [208, 6, '#8a3a2e']] as const) { g.fillStyle = col; g.fillRect(x0, 0, w, 256); }
  g.globalAlpha = 1; speckle(g, 0, 0, 256, 256, 500, 0.06); return c; }
const RUKO = [
  {wall: '#d6cdbb', sign: '#2f4a3a', ink: '#ece5d3', t: 'WARKOP BANG JALI', shut: false},
  {wall: '#b8b5ad', sign: '#6a2b27', ink: '#efe7d6', t: 'BENGKEL MOGOK', shut: true},
  {wall: '#cdc2ad', sign: '#ebe7dd', ink: '#8e2a22', t: 'SATE MADURA', shut: false},
  {wall: '#a9b0a6', sign: '#27364a', ink: '#ebedef', t: 'FOTOKOPI', shut: false},
  {wall: '#d8d3c9', sign: '#a8843a', ink: '#211d19', t: 'TAMBAL BAN 24 JAM', shut: true},
  {wall: '#c1b7a7', sign: '#3c4046', ink: '#efede7', t: 'PULSA & KUOTA', shut: false},
];
function drawRuko(i: number) { const p = RUKO[i % 6], [c, g] = cv(512, 512); g.fillStyle = p.wall; g.fillRect(0, 0, 512, 512); speckle(g, 0, 0, 512, 512, 900, 0.05);
  [40, 200, 360].forEach((x, k) => { g.fillStyle = '#e7e3da'; g.fillRect(x - 6, 34, 124, 132); const v = g.createLinearGradient(x, 40, x, 160); v.addColorStop(0, '#46505a'); v.addColorStop(1, '#2b323a'); g.fillStyle = v; g.fillRect(x, 40, 112, 120);
    if ((i + k) % 2 === 0) { g.fillStyle = '#d4ccbc'; g.fillRect(x + 18, 42, 76, 16 + ((i * 7 + k * 3) % 34)); }   // curtain
    g.fillStyle = '#e7e3da'; g.fillRect(x + 54, 40, 4, 120); g.fillRect(x, 96, 112, 4); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 6, 46, 16, 100);
    if ((i + k) % 3 === 0) { g.fillStyle = '#d4d1c9'; g.fillRect(x + 66, 150, 48, 30); g.fillStyle = 'rgba(0,0,0,.25)'; for (let yy = 154; yy < 178; yy += 5) g.fillRect(x + 70, yy, 40, 2); } });   // AC unit
  streaks(g, 512, 512, 10, 0.22, 0.4);
  g.fillStyle = p.sign; g.fillRect(0, 206, 512, 84); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 286, 512, 4);
  ui(g, p.t, 256, 249, fitFont(g, p.t, 54, 468, UI, '800'), p.ink, 800);
  g.fillStyle = '#2a2826'; g.fillRect(24, 300, 464, 212);
  if (p.shut) { g.fillStyle = '#979795'; g.fillRect(24, 300, 464, 160); g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 304; y < 460; y += 9) g.fillRect(24, y, 464, 2.5); }
  else { for (let r = 0; r < 4; r++) for (let k = 0; k < 18; k++) { g.fillStyle = ['#6a5e50', '#4e5660', '#7a6a50', '#5a4a44', '#8a8270'][(r * 3 + k) % 5]; g.fillRect(40 + k * 24, 320 + r * 40, 18, 26); }
    g.fillStyle = '#5c544a'; g.fillRect(60, 470, 390, 42); }   // counter
  g.fillStyle = p.wall; g.fillRect(0, 290, 24, 222); g.fillRect(488, 290, 24, 222);
  grime(g, 512, 512, 10, 0.12); g.fillStyle = 'rgba(40,36,30,.2)'; g.fillRect(0, 482, 512, 30); return c; }
function drawBanner(t: string, bg: string, fg: string) { const [c, g] = cv(256, 640); g.fillStyle = bg; g.fillRect(0, 0, 256, 640); g.fillStyle = 'rgba(240,236,226,.7)'; g.fillRect(0, 0, 256, 18); g.fillRect(0, 622, 256, 18);
  g.save(); g.translate(128, 320); g.rotate(-Math.PI / 2); ui(g, t, 0, 0, fitFont(g, t, 128, 560, UI, '800'), fg, 800); g.restore();
  for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.06})`; g.fillRect(0, rnd() * 640, 256, 2 + rnd() * 6); }
  grime(g, 256, 640, 6, 0.12); return c; }
function drawBillboard() { const [c, g] = cv(1024, 360); const v = g.createLinearGradient(0, 0, 1024, 0); v.addColorStop(0, '#26313f'); v.addColorStop(1, '#344458'); g.fillStyle = v; g.fillRect(0, 0, 1024, 360);
  g.fillStyle = '#b8923e'; g.fillRect(0, 296, 1024, 64);
  ui(g, 'MOGOK DI JALAN?', 56, 104, 84, '#f0ece2', 800, 'left'); ui(g, 'Derek & Bengkel 24 Jam', 58, 196, 50, '#cbd3dc', 600, 'left'); ui(g, '0800-MOGOK-01', 58, 328, 40, '#1d2127', 800, 'left', MONO);
  g.fillStyle = '#d9dde0'; g.fillRect(720, 150, 210, 70); g.fillRect(860, 110, 70, 50); g.beginPath(); g.moveTo(720, 150); g.lineTo(650, 90); g.lineTo(662, 82); g.lineTo(735, 145); g.fill();
  for (const x of [760, 900]) { g.beginPath(); g.arc(x, 226, 24, 0, 7); g.fillStyle = '#1c1e22'; g.fill(); }
  grime(g, 1024, 360, 10, 0.12, '40,36,30'); return c; }
function drawHedge() { const [c, g] = cv(256, 128); g.fillStyle = '#3b5233'; g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 900; i++) { const x = rnd() * 256, y = rnd() * 128, r = 1.5 + rnd() * 3.5; g.fillStyle = rnd() > 0.5 ? `rgba(118,146,88,${0.15 + rnd() * 0.2})` : `rgba(18,30,16,${0.2 + rnd() * 0.25})`; g.beginPath(); g.ellipse(x, y, r * 1.4, r, rnd() * 3, 0, 7); g.fill(); }
  return c; }

// ---------- office textures ----------
function drawCarpet() { const [c, g] = cv(256, 256); g.fillStyle = '#3c3b39'; g.fillRect(0, 0, 256, 256);
  for (let ty = 0; ty < 2; ty++) for (let tx2 = 0; tx2 < 2; tx2++) { const x0 = tx2 * 128, y0 = ty * 128, hor = (tx2 + ty) % 2 === 0;
    for (let k = 0; k < 64; k++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},0.05)`; if (hor) g.fillRect(x0, y0 + k * 2, 128, 1); else g.fillRect(x0 + k * 2, y0, 1, 128); } }
  speckle(g, 0, 0, 256, 256, 2400, 0.05); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 127, 256, 1.5); g.fillRect(127, 0, 1.5, 256); return c; }
function drawWalnut(groove = true) { const [c, g] = cv(512, 512); g.fillStyle = '#5a4131'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 170; i++) { const x = rnd() * 512, a = 0.05 + rnd() * 0.08; g.strokeStyle = `rgba(${rnd() > 0.5 ? '30,18,10' : '150,110,80'},${a})`; g.lineWidth = 1 + rnd() * 2.5;
    g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y * 0.02 + i) * 4 + (rnd() - 0.5) * 2, y); g.stroke(); }
  if (groove) for (let x = 0; x < 512; x += 128) { g.fillStyle = 'rgba(14,9,5,.6)'; g.fillRect(x, 0, 3, 512); g.fillStyle = 'rgba(200,160,120,.12)'; g.fillRect(x + 3, 0, 1.5, 512); }
  return c; }
function drawPlaster() { const [c, g] = cv(256, 256); g.fillStyle = '#d3cfc7'; g.fillRect(0, 0, 256, 256); speckle(g, 0, 0, 256, 256, 1200, 0.04); grime(g, 256, 256, 4, 0.05); return c; }
function drawBooks() { const [c, g] = cv(512, 512); g.fillStyle = '#271d16'; g.fillRect(0, 0, 512, 512);
  const cols = ['#5d4a3a', '#3f4a58', '#6e5f4b', '#2f3b33', '#7a6a55', '#4d3a35', '#8a7d68', '#384048', '#5a5246', '#6b4a3a', '#c4baa3', '#2c2c30'];
  for (let r = 0; r < 4; r++) { const y1 = 128 * r + 118; let x = 6;
    while (x < 500) { if (rnd() < 0.1) { const w = 44 + rnd() * 40;
        if (rnd() < 0.5) for (let k = 0; k < 4; k++) { g.fillStyle = cols[(r * 3 + k) % cols.length]; g.fillRect(x, y1 - 10 - k * 10, w, 9); }
        else { g.fillStyle = rnd() < 0.5 ? '#b3ada1' : '#3a3a3e'; g.beginPath(); g.ellipse(x + w / 2, y1 - 22, w * 0.28, 22, 0, 0, 7); g.fill(); }
        x += w + 6; continue; }
      const w = 9 + rnd() * 14, hh = 70 + rnd() * 34, col = cols[Math.floor(rnd() * cols.length)];
      g.fillStyle = col; g.fillRect(x, y1 - hh, w, hh); g.fillStyle = 'rgba(255,240,210,.16)'; g.fillRect(x + 1, y1 - hh + 10, w - 2, 3); g.fillRect(x + 1, y1 - 14, w - 2, 2);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + w - 1.5, y1 - hh, 1.5, hh); x += w + 0.8; } }
  return c; }
function photoBedul(g: G2, x: number, y: number, w: number, h: number) {   // a long-lens photo of Bedul at the wheel of Rahayu
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const v = g.createLinearGradient(x, y, x, y + h); v.addColorStop(0, '#99a4ac'); v.addColorStop(1, '#68727a'); g.fillStyle = v; g.fillRect(x, y, w, h);
  g.beginPath(); g.ellipse(x + w * 0.5, y + h * 0.84, w * 0.36, h * 0.22, 0, Math.PI, 0); g.fillStyle = '#1e1e22'; g.fill();
  bedulFace(g, x + w * 0.5, y + h * 0.44, Math.min(w, h) * 0.24);
  g.fillStyle = '#2b2d31'; g.fillRect(x, y + h * 0.7, w, h * 0.05); g.fillStyle = '#c4993e'; g.fillRect(x, y + h * 0.75, w, h * 0.25);
  g.fillStyle = 'rgba(122,130,138,.16)'; g.fillRect(x, y, w, h); speckle(g, x, y, w, h, Math.round(w * h / 60), 0.1);
  g.restore(); }
function photoRahayu(g: G2, x: number, y: number, w: number, h: number) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#8a8d8f'; g.fillRect(x, y, w, h); g.fillStyle = '#595b5e'; g.fillRect(x, y + h * 0.62, w, h * 0.38);
  g.fillStyle = '#d6d3c9'; g.fillRect(x, y + h * 0.84, w, Math.max(2, h * 0.012));
  const cx = x + w * 0.5, cy = y + h * 0.62, s = w / 300;
  g.fillStyle = '#d3a83e'; rrect(g, cx - 110 * s, cy - 28 * s, 220 * s, 44 * s, 10 * s); g.fill();
  g.beginPath(); g.moveTo(cx - 70 * s, cy - 28 * s); g.lineTo(cx - 50 * s, cy - 62 * s); g.lineTo(cx + 40 * s, cy - 62 * s); g.lineTo(cx + 70 * s, cy - 28 * s); g.closePath(); g.fill();
  g.fillStyle = '#2e3842'; g.fillRect(cx - 46 * s, cy - 56 * s, 38 * s, 24 * s); g.fillRect(cx - 2 * s, cy - 56 * s, 38 * s, 24 * s);
  g.fillStyle = '#f0ece2'; g.fillRect(cx - 52 * s, cy - 66 * s, 96 * s, 5 * s);
  for (const wx of [-70, 70]) { g.beginPath(); g.arc(cx + wx * s, cy + 16 * s, 17 * s, 0, 7); g.fillStyle = '#1c1c1e'; g.fill(); g.beginPath(); g.arc(cx + wx * s, cy + 16 * s, 7 * s, 0, 7); g.fillStyle = '#9a9ea4'; g.fill(); }
  g.fillStyle = 'rgba(120,128,136,.14)'; g.fillRect(x, y, w, h); speckle(g, x, y, w, h, Math.round(w * h / 60), 0.1); g.restore(); }
function mapTendean(g: G2, x: number, y: number, w: number, h: number) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#e6dfce'; g.fillRect(x, y, w, h);
  g.strokeStyle = '#cdc4b0'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x + rnd() * w, y); g.lineTo(x + rnd() * w, y + h); g.stroke(); g.beginPath(); g.moveTo(x, y + rnd() * h); g.lineTo(x + w, y + rnd() * h); g.stroke(); }
  g.fillStyle = '#b5c4a2'; g.fillRect(x + w * 0.62, y + h * 0.08, w * 0.2, h * 0.18);
  g.strokeStyle = '#f4f2ec'; g.lineWidth = 18; g.beginPath(); g.moveTo(x, y + h * 0.55); g.lineTo(x + w, y + h * 0.48); g.stroke(); g.strokeStyle = '#a69f91'; g.lineWidth = 2; g.stroke();
  g.strokeStyle = '#d6cdbb'; g.lineWidth = 12; g.beginPath(); g.moveTo(x + w * 0.42, y); g.lineTo(x + w * 0.46, y + h); g.stroke();
  ui(g, 'JL. KAPTEN TENDEAN', x + w * 0.5, y + h * 0.61, Math.max(10, w * 0.04), '#57514a', 700, 'center', MONO);
  g.strokeStyle = '#a82a26'; g.lineWidth = 3; for (const [px, py] of [[0.44, 0.52], [0.7, 0.4], [0.22, 0.42], [0.86, 0.5], [0.08, 0.56]]) { g.beginPath(); g.arc(x + px * w, y + py * h, Math.max(6, w * 0.035), 0, 7); g.stroke(); }
  g.restore(); }
function drawCork() { const W = 1024, H = 640, [c, g] = cv(W, H); g.fillStyle = '#a07853'; g.fillRect(0, 0, W, H); const s0 = seed; seed = 2024;
  for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() > 0.5 ? `rgba(60,36,18,${0.1 + rnd() * 0.25})` : `rgba(220,180,130,${0.08 + rnd() * 0.2})`; g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2.5, 1 + rnd() * 2.5); }
  grime(g, W, H, 10, 0.12, '80,50,26');
  const print = (cx: number, cy: number, w: number, h: number, rot: number, draw: (x: number, y: number, w: number, h: number) => void, paper = '#efece4') => {
    g.save(); g.translate(cx, cy); g.rotate(rot); soft(g, 6, 9, w * 0.62, h * 0.62, '0,0,0', 0.3); g.fillStyle = paper; g.fillRect(-w / 2, -h / 2, w, h); draw(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20); g.restore(); };
  const card = (cx: number, cy: number, t: string, rot: number) => print(cx, cy, 230, 62, rot, (x, y, w, h) => ui(g, t, x + w / 2, y + h / 2, 22, '#2a2a2e', 700, 'center', MONO, w - 8), '#f3efe3');
  print(205, 235, 250, 310, -0.04, (x, y, w, h) => { photoBedul(g, x, y, w, h - 50); ui(g, 'BEDUL', x + w / 2, y + h - 22, 30, '#26262a', 700, 'center', MONO); });
  print(530, 165, 310, 214, 0.03, (x, y, w, h) => photoRahayu(g, x, y, w, h));
  print(810, 380, 330, 270, -0.02, (x, y, w, h) => mapTendean(g, x, y, w, h), '#e4ddcd');
  card(530, 330, 'VW KUNING "RAHAYU"', -0.02); card(150, 520, 'TOWER ALLO DUL', 0.03); card(420, 500, 'GEDUNG TRAINS', -0.04); card(640, 580, 'FLYOVER?', 0.02);
  const pins: [number, number][] = [[205, 92], [530, 66], [810, 252], [150, 495], [420, 474], [640, 556], [530, 305]];
  g.strokeStyle = '#9e2328'; g.lineWidth = 3; for (const [a, b] of [[0, 1], [0, 3], [1, 2], [2, 4], [2, 5], [1, 6], [4, 5]]) { g.beginPath(); g.moveTo(pins[a][0], pins[a][1]); g.lineTo(pins[b][0], pins[b][1]); g.stroke(); }
  for (const [x, y] of pins) { soft(g, x + 3, y + 4, 9, 7, '0,0,0', 0.45); g.beginPath(); g.arc(x, y, 7, 0, 7); g.fillStyle = '#a92f29'; g.fill(); g.beginPath(); g.arc(x - 2, y - 2, 2.2, 0, 7); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill(); }
  g.save(); g.translate(205, 235); g.rotate(-0.05); g.strokeStyle = 'rgba(176,40,36,.85)'; g.lineWidth = 7; g.beginPath(); g.ellipse(0, -10, 150, 182, 0, 0, 7); g.stroke(); g.restore();
  g.save(); g.translate(330, 66); g.rotate(-0.12); ui(g, 'TARGET!', 0, 0, 44, 'rgba(176,40,36,.92)', 800, 'center', UI); g.restore();
  seed = s0; return c; }
function drawStrategy() { const W = 1024, H = 640, [c, g] = cv(W, H); const s0 = seed; seed = 777;
  const v = g.createLinearGradient(0, 0, W, H); v.addColorStop(0, '#f1f2f1'); v.addColorStop(1, '#dfe2e1'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) soft(g, rnd() * W, rnd() * H, 60 + rnd() * 120, 14 + rnd() * 20, '150,156,162', 0.12);   // ghosts of old erased writing
  const mk = (col: string, lw: number) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; };
  g.save(); g.translate(512, 72); g.rotate(-0.015); ui(g, 'OPERASI TENDEAN', 0, 0, 62, '#24385e', 800); g.restore();
  mk('#24385e', 4); g.beginPath(); g.moveTo(250, 112); g.lineTo(780, 106); g.stroke();
  mk('#26282c', 5); g.beginPath(); g.moveTo(60, 330); g.lineTo(964, 318); g.moveTo(60, 410); g.lineTo(964, 398); g.stroke();
  mk('#26282c', 3); g.setLineDash([22, 18]); g.beginPath(); g.moveTo(70, 370); g.lineTo(960, 358); g.stroke(); g.setLineDash([]);
  mk('#26282c', 4); g.strokeRect(470, 150, 90, 420); ui(g, 'FLYOVER', 515, 136, 26, '#26282c', 700);
  mk('#24385e', 4); g.strokeRect(690, 160, 100, 130); g.strokeRect(190, 180, 120, 110); ui(g, 'ALLO DUL', 740, 145, 26, '#24385e', 700); ui(g, 'TRAINS', 250, 165, 26, '#24385e', 700);
  mk('#ac2e28', 6); for (const [x, y] of [[740, 225], [250, 235], [515, 262]]) { g.beginPath(); g.moveTo(x - 20, y - 20); g.lineTo(x + 20, y + 20); g.moveTo(x + 20, y - 20); g.lineTo(x - 20, y + 20); g.stroke(); }
  mk('#2f6a46', 5); for (const x of [880, 110]) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x, 430); g.stroke(); } ui(g, 'MASUK', 880, 455, 24, '#2f6a46', 700); ui(g, 'KELUAR', 110, 455, 24, '#2f6a46', 700);
  mk('#ac2e28', 4); rrect(g, 640, 470, 130, 56, 12); g.stroke(); g.beginPath(); g.arc(670, 530, 12, 0, 7); g.stroke(); g.beginPath(); g.arc(740, 530, 12, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(630, 498); g.lineTo(570, 382); g.moveTo(570, 382); g.lineTo(568, 406); g.moveTo(570, 382); g.lineTo(590, 394); g.stroke();
  ui(g, 'TARGET: VW KUNING', 705, 582, 28, '#ac2e28', 800);
  g.save(); g.translate(880, 560); g.rotate(0.05); soft(g, 4, 6, 80, 60, '0,0,0', 0.25); g.fillStyle = '#efece4'; g.fillRect(-70, -50, 140, 100); photoRahayu(g, -64, -44, 128, 88); g.restore();
  for (const [x, y, col] of [[880, 512, '#2a2a2e'], [205, 186, '#ac2e28'], [742, 166, '#2a2a2e']] as const) { soft(g, x + 2, y + 3, 10, 8, '0,0,0', 0.4); g.beginPath(); g.arc(x, y, 8, 0, 7); g.fillStyle = col; g.fill(); }
  g.lineWidth = 16; g.strokeStyle = '#a2a7ac'; g.strokeRect(8, 8, W - 16, H - 16);
  seed = s0; return c; }
function drawDeskFile() { const [c, g] = cv(512, 360); g.clearRect(0, 0, 512, 360); const s0 = seed; seed = 99;
  g.fillStyle = '#c6a970'; rrect(g, 6, 10, 500, 340, 8); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(252, 10, 3, 340);
  g.fillStyle = '#f0ede5'; g.fillRect(266, 26, 224, 308);
  for (let i = 0; i < 13; i++) { g.fillStyle = 'rgba(40,40,44,.5)'; g.fillRect(282, 82 + i * 18, 110 + rnd() * 80, 4); }
  ui(g, 'TARGET', 378, 52, 28, '#a32a24', 800);
  g.save(); g.translate(130, 182); g.rotate(-0.06); soft(g, 4, 6, 120, 150, '0,0,0', 0.25); g.fillStyle = '#f0ede5'; g.fillRect(-100, -132, 200, 256); photoBedul(g, -90, -122, 180, 200); ui(g, 'BEDUL', 0, 102, 24, '#2a2a2e', 700, 'center', MONO); g.restore();
  g.fillStyle = '#9ea4aa'; g.fillRect(116, 34, 8, 36);
  seed = s0; return c; }
function drawArt() { const [c, g] = cv(400, 300); g.fillStyle = '#d6cfc1'; g.fillRect(0, 0, 400, 300);
  soft(g, 130, 160, 140, 100, '138,94,68', 0.62); soft(g, 270, 120, 120, 90, '68,88,94', 0.55); soft(g, 230, 222, 160, 60, '40,36,34', 0.4);
  g.strokeStyle = 'rgba(40,36,34,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(40, 230); g.bezierCurveTo(140, 120, 240, 260, 360, 90); g.stroke(); return c; }
function drawTowerPhoto() { const [c, g] = cv(300, 400); const v = g.createLinearGradient(0, 0, 0, 400); v.addColorStop(0, '#9daebd'); v.addColorStop(1, '#d9dcd9'); g.fillStyle = v; g.fillRect(0, 0, 300, 400);
  g.fillStyle = '#566a7e'; g.fillRect(80, 60, 140, 340); g.beginPath(); g.ellipse(150, 60, 70, 14, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(228,230,230,.8)'; g.beginPath(); g.moveTo(90, 400); g.bezierCurveTo(120, 300, 160, 200, 220, 120); g.lineTo(220, 142); g.bezierCurveTo(170, 222, 130, 312, 112, 400); g.fill();
  g.fillStyle = 'rgba(28,38,52,.25)'; for (let y = 70; y < 400; y += 12) g.fillRect(80, y, 140, 2);
  g.fillStyle = '#7b8894'; g.fillRect(0, 330, 70, 70); g.fillRect(230, 300, 70, 100); return c; }
/** the window view: a high-rise panorama (horizon at eye level, hazy contre-jour by day, lit windows at night). Seen from inside a BackSide
 *  cylinder, so it reads mirrored: canvas x 0 = the right of the view. Same skyline by day and by night (same seed). */
function drawCityView(night: boolean) {
  const W = 4096, H = 1536, [c, g] = cv(W, H), hz = Math.round(H * 0.46), s0 = seed; seed = 4242;
  const v = g.createLinearGradient(0, 0, 0, hz);
  if (night) { v.addColorStop(0, '#0b111e'); v.addColorStop(0.6, '#17213a'); v.addColorStop(1, '#3a3446'); } else { v.addColorStop(0, '#7d93ab'); v.addColorStop(0.55, '#aeb9c2'); v.addColorStop(1, '#e2d8c6'); }
  g.fillStyle = v; g.fillRect(0, 0, W, hz + 4);
  if (!night) soft(g, W * 0.7, hz * 0.62, W * 0.3, hz * 0.62, '255,247,232', 0.5); else soft(g, W * 0.5, hz, W * 0.5, hz * 0.35, '150,110,100', 0.3);
  const gv = g.createLinearGradient(0, hz, 0, H); if (night) { gv.addColorStop(0, '#1c2130'); gv.addColorStop(1, '#0b0d14'); } else { gv.addColorStop(0, '#b3b4ae'); gv.addColorStop(1, '#7b7d7b'); }
  g.fillStyle = gv; g.fillRect(0, hz, W, H - hz);
  const win = (x: number, y: number, w: number, h: number, cw: number, ch: number, a: number, lit: number) => {
    for (let yy = y + ch * 0.6; yy < y + h - ch * 0.4; yy += ch) for (let xx = x + cw * 0.3; xx < x + w - cw * 0.6; xx += cw) {
      if (night) { if (rnd() < lit) { g.fillStyle = rnd() < 0.7 ? `rgba(255,212,148,${0.55 + rnd() * 0.4})` : `rgba(208,224,255,${0.45 + rnd() * 0.4})`; g.fillRect(xx, yy, cw * 0.55, ch * 0.5); } }
      else { g.fillStyle = `rgba(30,40,52,${a * (0.6 + rnd() * 0.4)})`; g.fillRect(xx, yy, cw * 0.55, ch * 0.5); } } };
  for (let x = -20; x < W;) { const w = 26 + rnd() * 80, h = 16 + rnd() * rnd() * 230;   // far skyline above the horizon
    g.fillStyle = night ? '#1b2030' : `rgb(${150 + rnd() * 12},${158 + rnd() * 10},${166 + rnd() * 8})`; g.fillRect(x, hz - h, w, h + 30);
    if (night) win(x, hz - h, w, h, 9, 11, 0, 0.22); x += w * (0.55 + rnd() * 0.7); }
  if (!night) { const hv = g.createLinearGradient(0, hz - 260, 0, hz + 40); hv.addColorStop(0, 'rgba(222,214,198,0)'); hv.addColorStop(1, 'rgba(222,214,198,.55)'); g.fillStyle = hv; g.fillRect(0, hz - 260, W, 300); }
  for (let x = -60; x < W;) { const w = 70 + rnd() * 190, top = hz - 40 - rnd() * rnd() * 420, base = hz + 320 + rnd() * 200;   // mid towers
    const tone = night ? 22 + rnd() * 10 : 92 + rnd() * 46, b = night ? 8 : (rnd() - 0.4) * 22;   // v2: darker (backlit by the low sun)
    g.fillStyle = `rgb(${tone},${tone + b * 0.3},${tone + b})`; g.fillRect(x, top, w, base - top);
    g.fillStyle = night ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.16)'; g.fillRect(x, top, w * 0.18, base - top);
    win(x, top, w, base - top, 12 + rnd() * 6, 14 + rnd() * 6, 0.45, 0.32);
    if (night && rnd() < 0.5) { g.fillStyle = '#ff3a2a'; g.fillRect(x + w / 2 - 2, top - 6, 4, 4); }
    x += w * (0.6 + rnd() * 0.6); }
  if (!night) { const hv = g.createLinearGradient(0, hz - 300, 0, hz + 420); hv.addColorStop(0, 'rgba(214,208,194,0)'); hv.addColorStop(0.55, 'rgba(214,208,194,.3)'); hv.addColorStop(1, 'rgba(214,208,194,0)'); g.fillStyle = hv; g.fillRect(0, hz - 300, W, 720); }
  for (let x = -100; x < W;) { const w = 180 + rnd() * 360, top = hz + 380 + rnd() * 320, roofD = 40 + rnd() * 70, tone = night ? 16 + rnd() * 8 : 96 + rnd() * 50;   // rooftops far below
    g.fillStyle = `rgb(${tone + 18},${tone + 16},${tone + 12})`; g.fillRect(x, top, w, roofD);
    g.fillStyle = `rgb(${tone},${tone + 2},${tone + 6})`; g.fillRect(x, top + roofD, w, H - top);
    win(x, top + roofD, w, H - top - roofD, 16, 18, 0.5, 0.3);
    for (let k = 0; k < 4; k++) { g.fillStyle = night ? '#232733' : `rgb(${tone + 40},${tone + 40},${tone + 38})`; g.fillRect(x + rnd() * (w - 30), top + 6 + rnd() * (roofD - 20), 14 + rnd() * 24, 8 + rnd() * 10); }
    x += w * (0.7 + rnd() * 0.5); }
  for (let k = 0; k < 5; k++) { const x0 = rnd() * W, x1 = x0 + (rnd() - 0.5) * W * 0.8; g.fillStyle = night ? 'rgba(30,30,34,.85)' : 'rgba(84,84,86,.6)';   // streets converging on the horizon
    g.beginPath(); g.moveTo(x0 - 3, hz + 130); g.lineTo(x0 + 3, hz + 130); g.lineTo(x1 + 70, H); g.lineTo(x1 - 70, H); g.closePath(); g.fill();
    if (night) for (let i = 0; i < 46; i++) { const u = rnd(), xx = x0 + (x1 - x0) * u + (rnd() - 0.5) * 120 * u, yy = hz + 130 + (H - hz - 130) * u; g.fillStyle = rnd() < 0.5 ? '#ffd9a0' : '#ff5a4a'; g.fillRect(xx, yy, 2 + 4 * u, 1.5 + 2 * u); } }
  for (let i = 0; i < 60; i++) { const x = rnd() * W, y = hz + 420 + rnd() * (H - hz - 420), r = 10 + rnd() * 26; g.fillStyle = night ? 'rgba(14,18,16,.9)' : `rgba(${58 + rnd() * 20},${76 + rnd() * 20},${54 + rnd() * 14},.9)`; g.beginPath(); g.ellipse(x, y, r * 1.3, r, 0, 0, 7); g.fill(); }
  if (!night) { const hv = g.createLinearGradient(0, hz, 0, H); hv.addColorStop(0, 'rgba(212,211,203,.55)'); hv.addColorStop(1, 'rgba(212,211,203,.05)'); g.fillStyle = hv; g.fillRect(0, hz, W, H - hz); }
  seed = s0; return c; }
/** what the window glass reflects when seen from OUTSIDE (the 'gerem' shot): sky glare, a ghost of the towers behind the camera, streaks */
function drawGlassReflect() { const W = 1024, H = 512, [c, g] = cv(W, H), s0 = seed; seed = 777; g.clearRect(0, 0, W, H);
  const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(236,232,222,.34)'); v.addColorStop(0.45, 'rgba(206,214,222,.16)'); v.addColorStop(1, 'rgba(160,170,180,.05)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  for (let x = -20; x < W;) { const w = 30 + rnd() * 90, h = 40 + rnd() * 200; g.fillStyle = `rgba(70,78,88,${0.1 + rnd() * 0.1})`; g.fillRect(x, H * 0.62 - h, w, h + H); x += w * (0.7 + rnd() * 0.8); }
  for (let i = 0; i < 4; i++) { const x = rnd() * W; g.fillStyle = `rgba(255,255,255,${0.06 + rnd() * 0.08})`; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 60 + rnd() * 80, 0); g.lineTo(x - 90, H); g.lineTo(x - 150 - rnd() * 80, H); g.closePath(); g.fill(); }
  seed = s0; return c; }
function drawGlassPane() { const [c, g] = cv(512, 256); g.clearRect(0, 0, 512, 256); g.fillStyle = 'rgba(196,210,220,.06)'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 5; i++) { const x = rnd() * 512; g.fillStyle = `rgba(255,255,255,${0.03 + rnd() * 0.04})`; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40 + rnd() * 60, 0); g.lineTo(x - 60, 256); g.lineTo(x - 100 - rnd() * 60, 256); g.closePath(); g.fill(); }
  return c; }

// ---------- FX cards (toned down for the film look: deep red, navy, slate, muted gold; the remote's red button is the one strong pop) ----------
const FXC = {red: '#a8322a', redL: '#bf4a36', cream: '#f1e8d2', navy: '#2e4670', navyL: '#3f5c8c', gold: '#c9a23a', goldL: '#dcb855', slate: '#4b5664', slateL: '#617082', rose: '#c24d5c'};
function burstPath(g: G2, w: number, h: number, n = 14) { g.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.66 : 0.98 - 0.08 * ((i * 7) % 3); g.lineTo(w / 2 + Math.cos(a) * r * w * 0.48, h / 2 + Math.sin(a) * r * h * 0.48); } g.closePath(); }
function drawBurst(t: string, fill: string, burst: string, w = 720, h = 420, inner?: string) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  burstPath(g, w, h); g.fillStyle = burst; g.fill(); ink(g, 12);
  if (inner) { g.save(); g.translate(w / 2, h / 2); g.scale(0.8, 0.78); g.translate(-w / 2, -h / 2); burstPath(g, w, h); g.fillStyle = inner; g.fill(); g.restore(); }
  const fs = fitFont(g, t, h * 0.36, w * 0.66); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.08); outlined(g, t, 0, 0, fs, fill, INK, 0.22); g.restore(); return c; }
function drawText(t: string, fill: string, w = 760, h = 320, rot = -0.06) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  const fs = fitFont(g, t, h * 0.64, w * 0.92); g.save(); g.translate(w / 2, h / 2); g.rotate(rot); outlined(g, t, 0, 0, fs, fill, INK, 0.24); g.restore(); return c; }
function drawZzz() { const [c, g] = cv(300, 300); g.clearRect(0, 0, 300, 300); outlined(g, 'Z', 90, 220, 120, '#bcd0dc', INK, 0.16); outlined(g, 'Z', 170, 140, 90, '#d4e2e8', INK, 0.16); outlined(g, 'z', 235, 70, 70, '#f0f2f0', INK, 0.16); return c; }
function drawSmoke() { const [c, g] = cv(440, 320); g.clearRect(0, 0, 440, 320);
  for (const [x, y, r] of [[130, 200, 90], [230, 150, 105], [320, 200, 80], [200, 240, 70], [290, 250, 64]] as const) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#8b8d92'; g.fill(); }
  for (const [x, y, r] of [[130, 200, 90], [230, 150, 105], [320, 200, 80]] as const) { g.beginPath(); g.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.9); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.2)'; for (const [x, y, r] of [[210, 120, 40], [110, 175, 30]] as const) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return c; }
function drawSweat() { const [c, g] = cv(64, 88); g.clearRect(0, 0, 64, 88); g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(58, 48, 50, 64); g.quadraticCurveTo(32, 84, 14, 64); g.quadraticCurveTo(6, 48, 32, 4); g.closePath();
  g.fillStyle = '#d4ecf4'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); return c; }
function drawMarah() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256);
  for (let k = 0; k < 4; k++) { g.save(); g.translate(128, 128); g.rotate(k * Math.PI / 2 + Math.PI / 4); g.beginPath(); g.moveTo(16, -14); g.quadraticCurveTo(66, -30, 94, 0); g.quadraticCurveTo(66, 30, 16, 14); g.closePath(); fillInk(g, FXC.red, 8); g.restore(); } return c; }
function drawSteam() { const [c, g] = cv(400, 350); g.clearRect(0, 0, 400, 350);
  for (const s of [-1, 1]) { g.beginPath(); const x = 200 + s * 90; g.moveTo(x, 330); g.bezierCurveTo(x + s * 60, 260, x - s * 60, 200, x + s * 10, 140); g.bezierCurveTo(x + s * 60, 90, x + s * 20, 40, x + s * 50, 10);
    g.lineCap = 'round'; g.lineWidth = 44; g.strokeStyle = INK; g.stroke(); g.lineWidth = 30; g.strokeStyle = '#f2f1ec'; g.stroke(); }
  return c; }
function drawHeart(broken = false) { const [c, g] = cv(300, 280); g.clearRect(0, 0, 300, 280);
  if (!broken) { heartPath(g, 150, 150, 230); fillInk(g, FXC.rose, 12); g.beginPath(); g.ellipse(100, 92, 22, 12, -0.6, 0, 7); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); return c; }
  for (const s of [-1, 1]) { g.save(); g.translate(s * 14, s * 6); g.rotate(s * 0.12); g.save(); g.beginPath(); if (s < 0) { g.moveTo(0, 0); g.lineTo(150, 0); g.lineTo(132, 70); g.lineTo(160, 120); g.lineTo(136, 170); g.lineTo(150, 280); g.lineTo(0, 280); } else { g.moveTo(300, 0); g.lineTo(150, 0); g.lineTo(132, 70); g.lineTo(160, 120); g.lineTo(136, 170); g.lineTo(150, 280); g.lineTo(300, 280); } g.closePath(); g.clip();
    heartPath(g, 150, 150, 230); fillInk(g, FXC.rose, 12); g.restore();
    g.beginPath(); g.moveTo(150, 60); g.lineTo(132, 70); g.lineTo(160, 120); g.lineTo(136, 170); g.lineTo(150, 230); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.restore(); }
  return c; }
function drawQ() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fillStyle = FXC.gold; g.fill(); ink(g, 12); outlined(g, '?', 128, 136, 170, '#f4f0e6', INK, 0.14); return c; }
function watchIcon(g: G2, x: number, y: number, s: number) {
  rrect(g, x - 34 * s, y - 120 * s, 68 * s, 240 * s, 14 * s); fillInk(g, '#b8922e', 8 * s);
  for (let k = -5; k <= 5; k++) if (Math.abs(k) > 1) { g.fillStyle = 'rgba(250,232,170,.45)'; g.fillRect(x - 30 * s, y + k * 20 * s - 3 * s, 60 * s, 6 * s); }
  g.beginPath(); g.arc(x, y, 78 * s, 0, 7); fillInk(g, FXC.gold, 10 * s); g.beginPath(); g.arc(x, y, 60 * s, 0, 7); fillInk(g, '#1c2434', 6 * s);
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(x + Math.cos(a) * 48 * s, y + Math.sin(a) * 48 * s); g.lineTo(x + Math.cos(a) * 56 * s, y + Math.sin(a) * 56 * s); g.lineWidth = 5 * s; g.strokeStyle = FXC.goldL; g.stroke(); }
  g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26 * s, y - 22 * s); g.moveTo(x, y); g.lineTo(x - 8 * s, y - 40 * s); g.lineWidth = 7 * s; g.strokeStyle = '#f2efe6'; g.stroke(); g.lineCap = 'butt';
  g.beginPath(); g.ellipse(x - 26 * s, y - 30 * s, 16 * s, 8 * s, -0.7, 0, 7); g.fillStyle = 'rgba(255,255,255,.3)'; g.fill();
  g.beginPath(); g.rect(x + 76 * s, y - 10 * s, 16 * s, 20 * s); fillInk(g, FXC.gold, 5 * s);
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; g.beginPath(); g.arc(x + Math.cos(a) * 69 * s, y + Math.sin(a) * 69 * s, 5 * s, 0, 7); g.fillStyle = '#f2efe6'; g.fill(); }
}
function drawWatch() { const [c, g] = cv(400, 400); g.clearRect(0, 0, 400, 400); watchIcon(g, 200, 200, 1.35);
  for (const [x, y, r] of [[330, 80, 34], [70, 120, 24], [320, 300, 20]] as const) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.25 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); fillInk(g, '#f6f0d8', 4); } return c; }
function bubble(draw: (g: G2) => void, label: string) { const [c, g] = cv(500, 410); g.clearRect(0, 0, 500, 410);
  g.beginPath(); g.ellipse(250, 180, 228, 160, 0, 0, 7); g.moveTo(170, 320); g.lineTo(120, 400); g.lineTo(240, 336); fillInk(g, '#f4f2ec', 12);
  g.save(); draw(g); g.restore(); rrect(g, 120, 262, 260, 56, 14); fillInk(g, '#e6d9b8', 6); outlined(g, label, 250, 291, fitFont(g, label, 40, 236), '#26221e', '#e6d9b8', 0.02); return c; }
const carIcon = (g: G2) => { rrect(g, 120, 130, 260, 70, 18); fillInk(g, '#d3a83e', 7); g.beginPath(); g.moveTo(170, 130); g.lineTo(200, 86); g.lineTo(300, 86); g.lineTo(330, 130); g.closePath(); fillInk(g, '#d3a83e', 7);
  g.fillStyle = '#9fb4c0'; g.fillRect(208, 96, 40, 30); g.fillRect(256, 96, 40, 30); for (const x of [170, 330]) { g.beginPath(); g.arc(x, 204, 28, 0, 7); fillInk(g, '#1e1c22', 6); g.beginPath(); g.arc(x, 204, 12, 0, 7); g.fillStyle = '#c8ccd2'; g.fill(); }
  g.save(); g.translate(360, 90); g.rotate(0.7); rrect(g, -12, -60, 24, 100, 8); fillInk(g, '#b8bcc4', 5); g.beginPath(); g.arc(0, -64, 24, 0.6, Math.PI * 2 - 0.6); g.lineWidth = 16; g.strokeStyle = '#b8bcc4'; g.stroke(); g.restore(); };
const zombieIcon = (g: G2) => { g.beginPath(); g.ellipse(250, 150, 90, 96, 0, 0, 7); fillInk(g, '#8ea56a', 8); for (const s of [-1, 1]) { g.beginPath(); g.arc(250 + s * 34, 130, 20, 0, 7); fillInk(g, '#f2f0ea', 5); g.beginPath(); g.arc(250 + s * 34 + 4, 134, 7, 0, 7); g.fillStyle = INK; g.fill(); }
  g.beginPath(); g.moveTo(205, 195); for (let k = 0; k < 6; k++) g.lineTo(212 + k * 16, 186 + (k % 2) * 16); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(180, 90); g.lineTo(210, 110); g.moveTo(300, 70); g.lineTo(290, 104); g.lineWidth = 6; g.stroke(); };
const lifeIcon = (g: G2) => { g.beginPath(); g.arc(250, 150, 72, 0, 7); fillInk(g, '#5f86a6', 8); g.fillStyle = '#7a9a68'; g.beginPath(); g.ellipse(225, 130, 30, 20, 0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(280, 175, 24, 16, -0.4, 0, 7); g.fill();
  g.beginPath(); g.ellipse(250, 150, 118, 26, -0.25, 0, 7); g.lineWidth = 12; g.strokeStyle = FXC.gold; g.stroke(); outlined(g, '?', 375, 80, 90, FXC.rose, INK, 0.14);
  for (const [x, y] of [[130, 70], [360, 210], [150, 220]] as const) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 4 : 14; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fillStyle = FXC.gold; g.fill(); } };
function drawSnail() { const [c, g] = cv(460, 320); g.clearRect(0, 0, 460, 320);
  g.beginPath(); g.moveTo(40, 270); g.quadraticCurveTo(40, 220, 120, 220); g.lineTo(380, 220); g.quadraticCurveTo(440, 220, 430, 160); g.quadraticCurveTo(420, 130, 400, 150); g.lineTo(380, 250); g.quadraticCurveTo(360, 280, 300, 280); g.lineTo(60, 280); g.closePath(); fillInk(g, '#dcc4a0', 8);
  g.beginPath(); g.arc(200, 160, 100, 0, 7); fillInk(g, '#a86a3e', 9); g.beginPath(); for (let a = 0; a < 14; a += 0.2) { const r = 90 - a * 6; g.lineTo(200 + Math.cos(a) * r, 160 + Math.sin(a) * r); } g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  for (const dx of [0, 24]) { g.beginPath(); g.moveTo(400 + dx * 0.3, 160); g.lineTo(390 + dx, 90); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(390 + dx, 86, 12, 0, 7); fillInk(g, '#f2f0ea', 5); }
  g.beginPath(); g.arc(415, 190, 10, 0.2, Math.PI - 0.2); g.lineWidth = 6; g.stroke(); return c; }
function drawSpeedo() { const [c, g] = cv(400, 400); g.clearRect(0, 0, 400, 400); g.beginPath(); g.arc(200, 220, 170, 0, 7); fillInk(g, '#1c2434', 12);
  g.beginPath(); g.arc(200, 220, 140, Math.PI * 0.8, Math.PI * 2.2); g.lineWidth = 22; g.strokeStyle = '#5f9a6a'; g.stroke(); g.beginPath(); g.arc(200, 220, 140, Math.PI * 1.75, Math.PI * 2.2); g.strokeStyle = FXC.red; g.stroke();
  const a = Math.PI * 0.84; g.beginPath(); g.moveTo(200, 220); g.lineTo(200 + Math.cos(a) * 130, 220 + Math.sin(a) * 130); g.lineWidth = 12; g.strokeStyle = FXC.goldL; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt'; g.beginPath(); g.arc(200, 220, 18, 0, 7); g.fillStyle = FXC.goldL; g.fill();
  outlined(g, '5', 200, 300, 90, '#f4f0e6', INK, 0.1); outlined(g, 'km/jam', 200, 360, 40, FXC.goldL, INK, 0.1); return c; }
function drawRemote() { const [c, g] = cv(260, 470); g.clearRect(0, 0, 260, 470); rrect(g, 30, 10, 200, 450, 40); fillInk(g, '#26252c', 10);
  g.beginPath(); g.arc(130, 140, 74, 0, 7); fillInk(g, '#cc3328', 8); g.beginPath(); g.ellipse(110, 112, 28, 16, -0.5, 0, 7); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill();
  outlined(g, 'MOGOK', 130, 266, 46, '#e8d9a8', INK, 0.12); for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(80 + k * 50, 330 + r * 56, 16, 0, 7); g.fillStyle = '#4a4954'; g.fill(); }
  g.beginPath(); g.arc(130, 36, 8, 0, 7); g.fillStyle = '#e04a3a'; g.fill(); return c; }
function drawFile() { const [c, g] = cv(560, 420); g.clearRect(0, 0, 560, 420); g.beginPath(); g.moveTo(20, 60); g.lineTo(200, 60); g.lineTo(230, 30); g.lineTo(540, 30); g.lineTo(540, 400); g.lineTo(20, 400); g.closePath(); fillInk(g, '#c6a970', 10);
  rrect(g, 50, 80, 460, 300, 10); fillInk(g, '#f0ede5', 6); rrect(g, 72, 104, 170, 200, 8); fillInk(g, '#d6dde2', 5); bedulFace(g, 157, 214, 62);
  ui(g, 'BEDUL', 262, 150, 44, '#26221e', 400, 'left', FONT); ui(g, 'MOBIL: VW KUNING', 262, 200, 24, '#5a5866', 700, 'left', MONO); ui(g, 'NAMA: RAHAYU', 262, 236, 24, '#5a5866', 700, 'left', MONO); ui(g, 'JALAN: TENDEAN', 262, 272, 24, '#5a5866', 700, 'left', MONO);
  return c; }
function drawStampBL() { const [c, g] = cv(720, 250); g.clearRect(0, 0, 720, 250); g.save(); g.translate(360, 125); g.rotate(-0.1);
  rrect(g, -330, -95, 660, 190, 20); g.lineWidth = 18; g.strokeStyle = '#a82a22'; g.stroke(); rrect(g, -305, -72, 610, 144, 12); g.lineWidth = 6; g.stroke();
  g.font = `112px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#a82a22'; g.fillText('BLACKLIST', 0, 8, 580); g.restore();
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + rnd() * 0.5})`; g.fillRect(rnd() * 720, rnd() * 250, 3 + rnd() * 6, 2 + rnd() * 4); } g.globalCompositeOperation = 'source-over'; return c; }
function drawStar() { const [c, g] = cv(128, 128); g.clearRect(0, 0, 128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,252,236,.9)'); v.addColorStop(0.3, 'rgba(255,240,200,.3)'); v.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#fbf6e6'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 6 : 58; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); return c; }
function drawSpeed() { const [c, g] = cv(880, 320); g.clearRect(0, 0, 880, 320);
  for (const [y, x0, x1, w] of [[60, 120, 820, 18], [120, 40, 700, 12], [170, 200, 860, 22], [230, 80, 640, 14], [280, 260, 800, 10]] as const) {
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.lineCap = 'round'; g.lineWidth = w + 8; g.strokeStyle = INK; g.stroke(); g.lineWidth = w; g.strokeStyle = '#f2f1ec'; g.stroke(); } return c; }

// ---------- materials ----------
const CW = ROOM.x1 - ROOM.x0, CD = ROOM.zFront - ROOM.zBack, EXT = 6;   // office width / depth, run-on of floor / ceiling / side walls past the walls
export type TenMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const fxm = (c: HTMLCanvasElement, top = true) => basic({map: clamp(c), transparent: true, depthWrite: false, depthTest: !top, side: THREE.DoubleSide});
  const card = (s: number, draw: () => HTMLCanvasElement, top = true) => fxm(hi(s, draw), top);
  const plain = new Map<string, THREE.Material>(), memo = (k: string, mk: () => THREE.Material) => { if (!plain.has(k)) plain.set(k, mk()); return plain.get(k)!; };
  const kerbC = drawKerb(), walnutC = drawWalnut(), walnutPlain = drawWalnut(false);
  /** one-sided wall material: casts shadows from both faces (the sun comes in only through the window wall) */
  const wall = (o: THREE.MeshToonMaterialParameters) => { const mm = toon(o); mm.shadowSide = THREE.DoubleSide; return mm; };
  const fx: Record<FxId, THREE.Material> = {
    zzz: card(2, drawZzz), smoke: card(2, drawSmoke, false), mogok: card(3, () => drawBurst('MOGOK!', FXC.cream, FXC.red, 760, 440, FXC.redL)), sweat: card(3, drawSweat),
    marah: card(3, drawMarah), steam: card(2, drawSteam), heart: card(2, () => drawHeart(false)), heartB: card(2, () => drawHeart(true)), q: card(3, drawQ),
    cuy: card(3, () => drawBurst('CUUUY!', FXC.cream, FXC.navy, 760, 440, FXC.navyL)), watch: card(2.5, drawWatch),
    bModif: card(2.4, () => bubble(carIcon, 'MODIF MOBIL')), bJam: card(2.4, () => bubble((g) => watchIcon(g, 250, 150, 0.62), 'JAM TANGAN')),
    bMantan: card(2.4, () => bubble((g) => { g.translate(250, 140); g.scale(0.62, 0.62); g.translate(-150, -150); g.drawImage(drawHeart(true), 0, 0); }, 'MANTAN')),
    bZombie: card(2.4, () => bubble(zombieIcon, 'ZOMBIE')), bHidup: card(2.4, () => bubble(lifeIcon, 'ARTI HIDUP')),
    snail: card(2.4, drawSnail), speedo: card(2.4, drawSpeedo), remote: card(3, drawRemote), file: card(2.4, drawFile), bl: card(2.4, drawStampBL),
    star: new THREE.MeshBasicMaterial({map: tx(drawStar()), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}),
    wuss: card(3, () => drawBurst('WUSSS!', FXC.cream, FXC.slate, 760, 420, FXC.slateL)), speed: card(2, drawSpeed),
    locked: card(3, () => drawText('LOCKED!', '#cc3a30', 760, 240, 0)),
  };
  return {
    col: (c: string) => memo(c, () => toon({color: c})), colD: (c: string) => memo('d' + c, () => toon({color: c, side: THREE.DoubleSide})), gloss: (c: string) => memo('g' + c, () => toon({color: c}, 1)), glow: (c: string) => memo('e' + c, () => basic({color: c})),
    city: (c: string) => memo('c' + c, () => toon({map: tx(drawCity(), 2, 3), color: c})),
    kerb: (len: number) => memo('k' + len, () => toon({map: tx(kerbC, len / 2, 1)})),
    sky: basic({map: clamp(drawSky()), side: THREE.BackSide, depthWrite: false}), skyGold: basic({map: clamp(drawSky(true)), side: THREE.BackSide, depthWrite: false}),
    clouds: basic({map: clamp(drawClouds()), transparent: true, depthWrite: false, side: THREE.DoubleSide}), cloudsGold: basic({map: clamp(drawClouds(true)), transparent: true, depthWrite: false, side: THREE.DoubleSide}),
    asphalt: toon({map: tx(drawAsphalt(), 40, 2)}), wheel: toon({color: '#2a2a2c', transparent: true, opacity: 0.16, depthWrite: false}),
    lane: toon({color: '#d3d1c9'}), pavers: toon({map: tx(drawPavers(), 90, 2)}), tactile: toon({map: tx(drawTactile(), 225, 1)}),
    concrete: toon({map: tx(drawConcrete(), 2, 12)}), concreteF: toon({map: tx(drawConcrete('#aaa69e', false), 40, 4)}), deck: toon({map: tx(drawConcrete('#b4b0a8', false), 3, 30)}),
    pillar: toon({map: tx(drawConcrete('#ada9a1'), 1, 2)}), parapet: toon({map: tx(drawConcrete('#b6b2aa'), 30, 1)}),
    hazard: toon({map: tx(drawHazard(), 60, 1)}), hazardS: toon({map: tx(drawHazard(), 2, 1)}), hedge: toon({map: tx(drawHedge(), 40, 1)}),
    glassA: toon({map: tx(drawGlass('#43586e', '#8fa3b5', 10, 30), 3, 1)}, 1), glassB: toon({map: tx(drawGlass('#4c6264', '#9cb0ae', 6, 20), 2, 1)}, 1), glassC: toon({map: tx(drawGlass('#46586e', '#a5b5c4', 6, 18), 1, 1)}, 1),
    sweep: basic({map: clamp(drawSweep()), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: true, fog: true}),
    office: toon({map: tx(drawOffice(), 2, 1)}),
    alloSign: basic({map: clamp(hi(2, drawAlloSign)), transparent: true, side: THREE.DoubleSide, toneMapped: true, fog: true}), trainsSign: basic({map: clamp(hi(2, drawTrainsSign)), transparent: true, side: THREE.DoubleSide, toneMapped: true, fog: true}),
    street: toon({map: clamp(hi(1.5, drawStreetSign))}), gateIn: toon({map: clamp(hi(1.5, () => drawGateSign('GERBANG MASUK')))}), gateOut: toon({map: clamp(hi(1.5, () => drawGateSign('GERBANG KELUAR')))}),
    nolewat: toon({map: clamp(hi(1.5, drawNoLewat)), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}),
    tikar: toon({map: tx(drawTikar(), 2, 1)}), billboard: toon({map: clamp(hi(1.5, drawBillboard))}),
    ruko: [0, 1, 2, 3, 4, 5].map((i) => toon({map: clamp(drawRuko(i))})),
    banners: [toon({map: clamp(drawBanner('RAWAN MOGOK', '#6a2b27', '#efe6d4'))}), toon({map: clamp(drawBanner('HATI-HATI', '#b0903e', '#26221e'))}), toon({map: clamp(drawBanner('PROMO KOPI', '#2c3a4e', '#e8dbc0'))}), toon({map: clamp(drawBanner('PELAN-PELAN', '#34503c', '#ede7d8'))})],
    // ---- office ----
    carpet: toon({map: tx(drawCarpet(), CW + 2 * EXT, CD + EXT)}),
    walnutSide: wall({map: tx(walnutC, (CD + EXT) / 2.4, ROOM.h / 2.4)}), walnutBack: wall({map: tx(walnutC, 2.2 / 2.4, ROOM.h / 2.4)}),
    paint: wall({color: '#8a847b'}), ceiling: wall({map: tx(drawPlaster(), 4, 3)}),
    walnut: toon({map: tx(walnutPlain, 1, 1)}), walnutD: toon({color: '#3d2b21'}), deskTop: toon({map: tx(walnutPlain, 1.2, 0.5), color: '#c8b4a0'}),
    books: toon({map: clamp(hi(1.5, drawBooks))}), cork: toon({map: clamp(hi(1.5, drawCork))}), strategy: toon({map: clamp(hi(1.5, drawStrategy))}),
    deskFile: toon({map: clamp(hi(1.5, drawDeskFile)), transparent: true, alphaTest: 0.5}), art: toon({map: clamp(drawArt())}), towerPhoto: toon({map: clamp(drawTowerPhoto())}),
    cityDay: basic({map: clamp(drawCityView(false)), side: THREE.BackSide, depthWrite: false}), cityNight: basic({map: clamp(drawCityView(true)), side: THREE.BackSide, depthWrite: false}),
    glassPane: basic({map: clamp(drawGlassPane()), transparent: true, depthWrite: false, side: THREE.DoubleSide}), glassOut: basic({map: clamp(drawGlassReflect()), transparent: true, depthWrite: false}),   // seen from outside too (the 'gerem' shot through the glass)
    blind: toon({color: '#c9c4ba'}), frame: toon({color: '#2e2e30'}), leather: toon({color: '#1c1b1d'}), steel: toon({color: '#a7abb0'}, 1),
    fx,
  };
}
export const useTendeanMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers (one shared geometry per shape) ----------
const G_BOX = new THREE.BoxGeometry(1, 1, 1), G_BALL = new THREE.SphereGeometry(1, 18, 12), G_PLANE = new THREE.PlaneGeometry(1, 1), G_DISC = new THREE.CircleGeometry(1, 20);
const G_CYL = new Map<string, THREE.CylinderGeometry>();
const cylG = (k: number, seg: number) => { const key = k.toFixed(3) + ':' + seg; let g = G_CYL.get(key); if (!g) { g = new THREE.CylinderGeometry(k, 1, 1, seg); G_CYL.set(key, g); } return g; };
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh geometry={G_BOX} position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow />);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number; cast?: boolean}> = ({p, r, h, m, rr, r3, seg = 16, cast = true}) => (
  <mesh geometry={cylG((rr ?? r) / r, seg)} position={p} rotation={r3} scale={[r, h, r]} material={m} castShadow={cast} receiveShadow />);
const Ball: React.FC<{p: V3; r: number; m: THREE.Material; s?: V3}> = ({p, r, m, s}) => (
  <mesh geometry={G_BALL} position={p} scale={s ? [s[0] * r, s[1] * r, s[2] * r] : [r, r, r]} material={m} castShadow receiveShadow />);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number; cast?: boolean}> = ({p, s, m, r, ro, cast = false}) => (
  <mesh geometry={G_PLANE} position={p} rotation={r} scale={[s[0], s[1], 1]} material={m} receiveShadow castShadow={cast} renderOrder={ro} />);
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);

// ---------- road pieces ----------
const LEAF = ['#3e5935', '#4a663f', '#35502f', '#54703e'];
/** a tropical shade tree (angsana-like): a leaning trunk and a broad, lumpy canopy, two-tone natural greens */
const Tree: React.FC<{m: TenMats; p: V3; s?: number; k?: number}> = ({m, p, s = 1, k = 0}) => {
  const a = LEAF[k % 4], b = LEAF[(k + 1) % 4], c = LEAF[(k + 2) % 4];
  return (<group position={p} scale={s} rotation={[0, k * 1.37, 0]}>
    <Cyl p={[0, 1.2, 0]} r={0.15} rr={0.1} h={2.4} m={m.col('#5a4a3c')} /><Cyl p={[0.28, 2.3, 0]} r={0.07} rr={0.05} h={0.9} r3={[0, 0, -0.6]} m={m.col('#5a4a3c')} />
    <Ball p={[0, 3.0, 0]} r={1.35} m={m.col(a)} s={[1.15, 0.7, 1.05]} /><Ball p={[0.78, 3.32, 0.35]} r={0.85} m={m.col(b)} s={[1, 0.75, 1]} />
    <Ball p={[-0.72, 3.22, -0.3]} r={0.8} m={m.col(c)} s={[1, 0.72, 1]} /><Ball p={[0.1, 3.62, -0.5]} r={0.7} m={m.col(b)} s={[1, 0.7, 1]} />
  </group>);
};
/** LED street light (unlit by day) */
const Lamp: React.FC<{m: TenMats; p: V3; dir: 1 | -1}> = ({m, p, dir}) => (<group position={p}>
  <Cyl p={[0, 3.8, 0]} r={0.09} rr={0.06} h={7.6} m={m.col('#55595e')} /><Box p={[0, 7.5, -dir * 0.7]} s={[0.07, 0.07, 1.4]} m={m.col('#55595e')} />
  <Box p={[0, 7.4, -dir * 1.35]} s={[0.32, 0.1, 0.62]} m={m.col('#3c3f43')} /><Box p={[0, 7.345, -dir * 1.35]} s={[0.26, 0.01, 0.5]} m={m.col('#cfcfc8')} cast={false} />
</group>);
/** a city car (local +x forward): realistic paint, dark glass, unlit lamps */
const Car: React.FC<{m: TenMats; p: V3; ry: number; col: string; kind: number}> = ({m, p, ry, col, kind}) => { const L = kind ? 4.4 : 3.9;
  return (<group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.52, 0]} s={[L, 0.58, 1.76]} m={m.gloss(col)} />
    <Box p={[-0.25, 1.04, 0]} s={[kind ? 2.9 : 2.1, 0.5, 1.6]} m={m.gloss(col)} />
    <Box p={[-0.25, 1.05, 0]} s={[kind ? 2.94 : 2.14, 0.36, 1.64]} m={m.gloss('#2a2f38')} cast={false} />
    {[1, -1].map((s) => <group key={s}><Box p={[s * (L / 2 + 0.01), 0.6, 0.6]} s={[0.04, 0.11, 0.3]} m={m.col(s > 0 ? '#d8d6ce' : '#7a2420')} cast={false} />
      <Box p={[s * (L / 2 + 0.01), 0.6, -0.6]} s={[0.04, 0.11, 0.3]} m={m.col(s > 0 ? '#d8d6ce' : '#7a2420')} cast={false} /></group>)}
    <Box p={[0, 0.26, 0]} s={[L + 0.04, 0.12, 1.7]} m={m.col('#26262a')} cast={false} />
    {[[1.25, 0.82], [1.25, -0.82], [-1.3, 0.82], [-1.3, -0.82]].map(([x, z], i) => <Cyl key={i} p={[x, 0.34, z]} r={0.34} h={0.24} m={m.col('#1c1c1f')} r3={[Math.PI / 2, 0, 0]} seg={14} />)}
  </group>); };
/** a scooter, with or without a helmeted rider (local +x forward) */
const Bike: React.FC<{m: TenMats; p: V3; ry: number; col: string; hel: string; rider?: boolean}> = ({m, p, ry, col, hel, rider = true}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.6, 0.6].map((x) => <mesh key={x} position={[x, 0.28, 0]} material={m.col('#1c1c1f')} castShadow><torusGeometry args={[0.22, 0.07, 8, 16]} /></mesh>)}
    <Box p={[0, 0.5, 0]} s={[1.1, 0.26, 0.3]} m={m.gloss(col)} /><Box p={[0.55, 0.75, 0]} s={[0.18, 0.5, 0.26]} r={[0, 0, -0.3]} m={m.gloss(col)} />
    {rider && <><Box p={[-0.15, 0.95, 0]} s={[0.36, 0.55, 0.42]} r={[0, 0, -0.1]} m={m.col(['#3a4250', '#5a2e2a', '#4a5a48', '#2a2a2e'][Math.abs(Math.round(p[0])) % 4])} />
      <Ball p={[-0.08, 1.42, 0]} r={0.2} m={m.gloss(hel)} /><Box p={[0.06, 1.4, 0]} s={[0.1, 0.12, 0.3]} m={m.col('#1c1c1f')} cast={false} /></>}
  </group>);
const TRAFFIC: [number, number, number, string, number][] = [   // [lane z, speed m/s (+ = +x), start x, colour, kind]
  [LANES.nearIn, -9, 140, '#e4e4e1', 0], [LANES.nearIn, -9, 95, '#b9bdc1', 1], [LANES.nearIn, -9, 40, '#232427', 0], [LANES.nearIn, -9, -10, '#5a5d61', 1], [LANES.nearIn, -9, 190, '#6b2a2c', 0],
  [LANES.farIn, 11, 20, '#2a344a', 0], [LANES.farIn, 11, 80, '#c4c7ca', 1], [LANES.farIn, 11, 150, '#e6e6e3', 0], [LANES.farOut, 8, 60, '#3d4045', 1], [LANES.farOut, 8, 120, '#e8e7e3', 0], [LANES.farOut, 8, 0, '#b8ab92', 0], [LANES.farOut, 8, 190, '#7a6c5a', 1],
];
const BIKES: [number, number, number, string, string][] = [
  [LANES.nearIn + 1.1, -10, 60, '#7a2a28', '#e6e4de'], [LANES.nearIn - 0.6, -10, 150, '#2a2a2d', '#3a4a66'], [LANES.farIn - 0.8, 12, 100, '#e2e0da', '#7a2a2a'], [LANES.farOut + 0.9, 10, 30, '#3b4250', '#c9c6be'], [LANES.farIn + 0.7, 12, 175, '#6a6e72', '#2a2a2d'],
];
const CITY_COLS = ['#a9a6a0', '#8f9aa5', '#b3ada3', '#7d8994', '#9a9590', '#a4adb5', '#8b8580', '#b8b4ac'];
const PARKED: [number, string, number][] = [[18, '#e6e6e3', 0], [44, '#232427', 1], [112, '#b9bdc1', 0], [134, '#6b2a2c', 1], [196, '#2a344a', 0], [-14, '#c4c7ca', 1]];

/** TOWER ALLO DUL: elliptical glass tower, pale sweep, crown, sign, roof parapet (sniper nest) */
const AlloTower: React.FC<{m: TenMats}> = ({m}) => {
  const {x, z, rx, rz, h} = TA;
  return (<group position={[x, 0, z]}>
    <group scale={[rx, 1, rz]}>
      <mesh position={[0, h / 2, 0]} material={m.glassA} castShadow receiveShadow><cylinderGeometry args={[1, 1, h, 40, 1]} /></mesh>
      <mesh position={[0, h * 0.48, 0]} scale={[1.012, 1, 1.012]} material={m.sweep}><cylinderGeometry args={[1, 1, h * 0.96, 40, 1, true, -1.1, 2.2]} /></mesh>
      <mesh position={[0, h + 0.15, 0]} material={m.col('#8e9296')}><cylinderGeometry args={[1.02, 1.02, 0.3, 40]} /></mesh>
      <mesh position={[0, h + 0.55, 0]} material={m.colD('#a2a6aa')}><cylinderGeometry args={[1.02, 1.02, 0.5, 40, 1, true]} /></mesh>
      <mesh position={[0, h + 0.8, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.colD('#b2b6b9')}><ringGeometry args={[0.985, 1.025, 40]} /></mesh>
      <mesh position={[0, 3, 0]} scale={[1.18, 1, 1.18]} material={m.col('#b9bcbc')} castShadow receiveShadow><cylinderGeometry args={[1, 1, 6, 40]} /></mesh>
    </group>
    <Box p={[0, h + 3.2, -rz * 0.3]} s={[rx * 0.9, 5.0, 0.4]} m={m.col('#2c3646')} />
    <mesh geometry={G_PLANE} position={[0, h + 3.2, -rz * 0.3 + 0.22]} scale={[rx * 0.86, rx * 0.86 * 300 / 1024, 1]} material={m.alloSign} />
    <mesh geometry={G_PLANE} position={[0, 4.4, rz * 1.19]} scale={[9, 9 * 300 / 1024, 1]} material={m.alloSign} />
    <Box p={[rx * 0.25, h + 1.4, -rz * 0.2]} s={[4, 1.6, 3]} m={m.col('#a9adb2')} />
  </group>);
};
/** GEDUNG TRAINS: precast office block with a roof frame + TRAINS letters; a glass neighbour tower */
const TrainsBlock: React.FC<{m: TenMats}> = ({m}) => {
  const {x, z, w, d, h} = TR;
  return (<group>
    <Box p={[x, h / 2, z]} s={[w, h, d]} m={m.office} />
    <Box p={[x, 2.2, z + d / 2 + 0.6]} s={[w * 0.7, 4.4, 1.2]} m={m.col('#4a5260')} />
    <Box p={[x, h + 0.5, z]} s={[w + 0.4, 1.0, d + 0.4]} m={m.col('#c9c6bf')} />
    {[-1, 1].map((s) => <Box key={s} p={[x + s * (w / 2 - 0.3), h + 4.4, z - d / 2 + 1.0]} s={[0.3, 8, 0.3]} m={m.col('#8e9298')} />)}
    <Box p={[x, h + 8.2, z - d / 2 + 1.0]} s={[w - 0.4, 0.3, 0.3]} m={m.col('#8e9298')} /><Box p={[x, h + 2.0, z - d / 2 + 1.0]} s={[w - 0.4, 0.3, 0.3]} m={m.col('#8e9298')} />
    <mesh geometry={G_PLANE} position={[x, h + 5.2, z - d / 2 + 1.2]} scale={[w * 0.92, w * 0.92 * 300 / 1280, 1]} material={m.trainsSign} />
    <group position={[x - w / 2 - 9, 0, z - 4]} scale={[6.5, 1, 6.5]}>
      <mesh position={[0, 26, 0]} material={m.glassB} castShadow receiveShadow><cylinderGeometry args={[1, 1, 52, 28, 1]} /></mesh>
      <mesh position={[0, 52.4, 0]} material={m.col('#c9cdd0')}><cylinderGeometry args={[1.02, 1.02, 0.8, 28]} /></mesh>
    </group>
  </group>);
};
/** a parapet ring around a roof (sniper nest) */
const Parapet: React.FC<{m: TenMats; c: V3; w: number; d: number; col: string}> = ({m, c, w, d, col}) => (<group position={c}>
  <Box p={[0, 0.275, d / 2]} s={[w, 0.55, 0.3]} m={m.col(col)} /><Box p={[0, 0.275, -d / 2]} s={[w, 0.55, 0.3]} m={m.col(col)} />
  <Box p={[w / 2, 0.275, 0]} s={[0.3, 0.55, d]} m={m.col(col)} /><Box p={[-w / 2, 0.275, 0]} s={[0.3, 0.55, d]} m={m.col(col)} />
  <Box p={[0, 0.02, 0]} s={[w, 0.04, d]} m={m.col('#76787c')} /></group>);
/** steel gantry with green road-sign boards (both faces) */
const Gate: React.FC<{m: TenMats; x: number; inn: boolean}> = ({m, x, inn}) => (<group position={[x, 0, 0]}>
  {[0.3, SIDE.z0 + 0.4].map((z) => <group key={z}><Box p={[0, 3.2, z]} s={[0.45, 6.4, 0.45]} m={m.col('#6a6e74')} />
    <mesh geometry={G_PLANE} position={[0.231, 0.75, z]} rotation={[0, Math.PI / 2, 0]} scale={[0.45, 1.1, 1]} material={m.hazardS} />
    <mesh geometry={G_PLANE} position={[-0.231, 0.75, z]} rotation={[0, -Math.PI / 2, 0]} scale={[0.45, 1.1, 1]} material={m.hazardS} /></group>)}
  <Box p={[0, 6.35, (SIDE.z0 + 0.7) / 2]} s={[0.4, 0.45, SIDE.z0 + 0.4]} m={m.col('#55595f')} />
  <Box p={[0, 5.6, (SIDE.z0 + 0.7) / 2]} s={[0.12, 1.75, 6.7]} m={m.col('#3e4247')} />
  <mesh geometry={G_PLANE} position={[0.07, 5.6, (SIDE.z0 + 0.7) / 2]} rotation={[0, Math.PI / 2, 0]} scale={[6.6, 6.6 * 260 / 1024, 1]} material={inn ? m.gateIn : m.gateOut} />
  <mesh geometry={G_PLANE} position={[-0.07, 5.6, (SIDE.z0 + 0.7) / 2]} rotation={[0, -Math.PI / 2, 0]} scale={[6.6, 6.6 * 260 / 1024, 1]} material={inn ? m.gateIn : m.gateOut} />
</group>);

const Flyover: React.FC<{m: TenMats}> = ({m}) => {
  const {x0, x1, y, z0, z1, t} = DECK, cx = (x0 + x1) / 2, w = x1 - x0, L = z1 - z0, cz = (z0 + z1) / 2;
  const pz = [-30, -18, -9.6, 0, SIDE.z1 + 1.6, 24, 34];
  return (<group>
    <Box p={[cx, y - t / 2, cz]} s={[w, t, L]} m={m.deck} />
    <Plane p={[cx, y + 0.012, cz]} s={[w - 0.8, L]} m={m.asphalt} r={FLOOR} />
    {[x0 + 0.2, x1 - 0.2].map((x) => <Box key={x} p={[x, y + 0.45, cz]} s={[0.4, 0.9, L]} m={m.parapet} />)}
    {[x0, x1].map((x) => <Box key={'l' + x} p={[x + (x > cx ? 0.02 : -0.02), y - 0.62, cz]} s={[0.06, 0.24, L]} m={m.col('#8f8b84')} cast={false} />)}
    {pz.map((z, i) => <group key={z}>
      <Box p={[cx, (y - t) / 2, z]} s={[2.0, y - t, 1.6]} m={m.pillar} />
      <Box p={[cx, y - t - 0.3, z]} s={[w - 1, 0.6, 2.2]} m={m.pillar} />
      {Math.abs(z) < 14 && <mesh geometry={G_PLANE} position={[cx, 2.9, z + 0.81]} scale={[1.5, 3.4, 1]} material={m.banners[i % 4]} />}
      {Math.abs(z) < 14 && <mesh geometry={G_PLANE} position={[cx, 2.9, z - 0.81]} rotation={[0, Math.PI, 0]} scale={[1.5, 3.4, 1]} material={m.banners[(i + 1) % 4]} />}
    </group>)}
    {[-60, -40, -20, 20].map((z) => <group key={z}><Cyl p={[x0 + 0.5, y + 3.0, z]} r={0.07} h={6} m={m.col('#55595e')} /><Box p={[x0 + 1.1, y + 5.9, z]} s={[1.3, 0.1, 0.4]} m={m.col('#3c3f43')} /></group>)}
    {/* stair from the deck down to the near sidewalk */}
    {Array.from({length: 22}, (_, i) => { const u = (i + 0.5) / 22, p = stairPt(u); return <Box key={i} p={[p[0], p[1] - 0.12, STAIR.z]} s={[0.55, 0.24 + y / 22, STAIR.w]} m={i % 2 ? m.col('#a9a59d') : m.col('#b3afa7')} />; })}
    {[STAIR.z - STAIR.w / 2 - 0.05, STAIR.z + STAIR.w / 2 + 0.05].map((z) => <mesh key={z} position={[(STAIR.xTop + STAIR.xBot) / 2, y / 2 + 0.6, z]} rotation={[0, 0, Math.atan2(y, STAIR.xTop - STAIR.xBot)]} material={m.col('#6a6e74')}>
      <boxGeometry args={[Math.hypot(y, STAIR.xTop - STAIR.xBot), 0.06, 0.06]} /></mesh>)}
    <Box p={[x0 - 0.4, y - 0.1, STAIR.z]} s={[1.0, 0.2, STAIR.w + 0.4]} m={m.concreteF} />
  </group>);
};

const Road: React.FC<{m: TenMats; f: number; st: TenState}> = ({m, f, st}) => {
  const {x0, x1, z0, z1} = ROAD, L = x1 - x0, cx = (x0 + x1) / 2;
  const medians: [number, number][] = [[x0, DECK.x0 - 1], [DECK.x1 + 1, x1]];
  return (<group>
    {/* a wide urban ground under everything (high shots from the tower roofs never see the void) */}
    <Plane p={[cx, -0.03, 0]} s={[900, 900]} m={m.col('#8e8b84')} r={FLOOR} />
    <Plane p={[cx, 0, 0]} s={[L, z1 - z0]} m={m.asphalt} r={FLOOR} />
    {/* polished wheel paths, worn lane dashes, edge lines, a zebra crossing at x 104 */}
    {[LANES.nearIn, LANES.nearOut, LANES.farIn, LANES.farOut].flatMap((z) => [-0.72, 0.72].map((d) => <Plane key={z + ':' + d} p={[cx, 0.006, z + d]} s={[L, 0.55]} m={m.wheel} r={FLOOR} ro={1} />))}
    {[LANES.nearIn + 1.5, LANES.farIn - 1.5].map((z) => Array.from({length: 45}, (_, i) => <Plane key={z + ':' + i} p={[x0 + 3 + i * 6, 0.012, z]} s={[3, 0.13]} m={m.lane} r={FLOOR} ro={2} />))}
    {[z1 - 0.18, z0 + 0.18, 0.62, -0.62].map((z) => <Plane key={'e' + z} p={[cx, 0.012, z]} s={[L, 0.12]} m={m.lane} r={FLOOR} ro={2} />)}
    {Array.from({length: 13}, (_, i) => { const z = -6.6 + i * 1.1; return Math.abs(z) < 0.8 ? null : <Plane key={'zb' + i} p={[104, 0.012, z]} s={[3.2, 0.55]} m={m.lane} r={FLOOR} ro={2} />; })}
    {/* planted median: black/white painted kerb, trimmed hedge, small trees (broken by the flyover pillar) */}
    {medians.map(([a, b]) => <group key={a}>
      <Box p={[(a + b) / 2, 0.11, 0]} s={[b - a, 0.22, 0.9]} m={m.concreteF} />
      <mesh geometry={G_PLANE} position={[(a + b) / 2, 0.11, 0.46]} scale={[b - a, 0.22, 1]} material={m.kerb(Math.round(b - a))} receiveShadow />
      <mesh geometry={G_PLANE} position={[(a + b) / 2, 0.11, -0.46]} rotation={[0, Math.PI, 0]} scale={[b - a, 0.22, 1]} material={m.kerb(Math.round(b - a))} receiveShadow />
      <Box p={[(a + b) / 2, 0.42, 0]} s={[b - a - 1.0, 0.42, 0.55]} m={m.hedge} />
      {Array.from({length: Math.floor((b - a) / 16)}, (_, i) => { const x = a + 8 + i * 16; return Math.abs(x - GATE_IN) < 4 || Math.abs(x - GATE_OUT) < 4 ? null : <Tree key={i} m={m} p={[x, 0.22, 0]} s={0.6} k={i + 3} />; })}
    </group>)}
    {/* sidewalks: painted kerb, grey pavers, a yellow tactile strip, drain grates, a back kerb; then the near forecourt / far plaza */}
    {[1, -1].map((s) => <group key={s}>
      <Box p={[cx, 0.085, s * (SIDE.z0 - 0.1)]} s={[L, 0.17, 0.2]} m={m.concreteF} cast={false} />
      <mesh geometry={G_PLANE} position={[cx, 0.085, s * (SIDE.z0 - 0.21)]} rotation={[0, s > 0 ? Math.PI : 0, 0]} scale={[L, 0.17, 1]} material={m.kerb(L)} receiveShadow />
      <Plane p={[cx, 0.182, s * (SIDE.z0 - 0.1)]} s={[L, 0.2]} m={m.kerb(L)} r={FLOOR} ro={1} />
      <Plane p={[cx, 0.17, s * (SIDE.z0 + SIDE.z1) / 2]} s={[L, SIDE.z1 - SIDE.z0]} m={m.pavers} r={FLOOR} />
      <Plane p={[cx, 0.182, s * (SIDE.z0 + 1.7)]} s={[L, 0.3]} m={m.tactile} r={FLOOR} ro={1} />
      <Box p={[cx, 0.085, s * (SIDE.z1 + 0.06)]} s={[L, 0.17, 0.12]} m={m.concreteF} cast={false} />
      <Plane p={[cx, 0.0, s * (SIDE.z1 + 14)]} s={[L, 28]} m={m.concreteF} r={FLOOR} />
      {Array.from({length: 18}, (_, i) => <Plane key={'dr' + i} p={[x0 + 9 + i * 15, 0.012, s * 6.85]} s={[0.9, 0.32]} m={m.col('#262628')} r={FLOOR} ro={2} />)}
      {Array.from({length: 18}, (_, i) => { const x = x0 + 6 + i * 15 + (i % 3) * 2; return Math.abs(x - FLY_X) > 8 && Math.abs(x - GATE_IN) > 4 && Math.abs(x - GATE_OUT) > 4
        && (s < 0 || (Math.abs(x - FLY_X) > 17 && Math.abs(x - GATE_IN) > 13)) ? <Tree key={i} m={m} p={[x, 0.17, s * (SIDE.z1 - 0.8)]} s={0.9 + (i % 3) * 0.12} k={i} /> : null; })}
      {Array.from({length: 12}, (_, i) => { const x = x0 + 14 + i * 22; return Math.abs(x - FLY_X) > 7 ? <Lamp key={i} m={m} p={[x, 0.17, s * (SIDE.z0 + 0.35)]} dir={s as 1 | -1} /> : null; })}
    </group>)}
    {/* near side: weathered ruko row with awnings, parked cars + motorbikes on the forecourt */}
    {Array.from({length: 14}, (_, i) => { const x = x0 + 12 + i * 18.5, k = i % 6; return Math.abs(x - FLY_X) < 9 ? null : <group key={i}>
      <Box p={[x, 4.2, RUKO_Z + 3]} s={[16, 8.4, 6]} m={m.col(RUKO[k].wall)} />
      <mesh geometry={G_PLANE} position={[x, 4.2, RUKO_Z - 0.01]} rotation={[0, Math.PI, 0]} scale={[15.6, 8.2, 1]} material={m.ruko[k]} receiveShadow />
      <Box p={[x, 2.95, RUKO_Z - 0.55]} s={[15.4, 0.08, 1.1]} r={[-0.12, 0, 0]} m={m.col(['#6e6b66', '#5e6a5e', '#6a5a52'][i % 3])} />
      {[-4.5, -2.8, 3.2, 5.0].map((dx, j) => (i + j) % 2 ? null : <Bike key={j} m={m} p={[x + dx, 0, RUKO_Z - 2.4]} ry={Math.PI / 2} col={['#2a2a2d', '#7a2a28', '#d8d6d0', '#3b4250'][(i + j) % 4]} hel="#2a2a2d" rider={false} />)}
    </group>; })}
    {PARKED.map(([x, col, kind], i) => <Car key={'pk' + i} m={m} p={[x, 0, RUKO_Z - 7.5]} ry={i % 2 ? 0 : Math.PI} col={col} kind={kind} />)}
    {/* far side: plaza, a billboard, hazy skyline blocks */}
    <group position={[62, 0, -16.5]}>   {/* west of the flyover: clear of the sniper-two scope line onto the road at x 90-100 */}
      <Cyl p={[0, 4.6, 0]} r={0.35} h={9.2} m={m.col('#5c5f64')} />
      <Box p={[0, 11, -0.22]} s={[12.4, 4.6, 0.3]} m={m.col('#3a3c40')} />
      <mesh geometry={G_PLANE} position={[0, 11, -0.06]} scale={[12, 4.22, 1]} material={m.billboard} receiveShadow />
      <Box p={[0, 8.62, 0.38]} s={[12, 0.08, 0.9]} m={m.col('#5c5f64')} />
    </group>
    {Array.from({length: 16}, (_, i) => { const x = x0 + 8 + i * 18 + (i % 3) * 2.5, h = 16 + ((i * 7) % 5) * 7, zz = -52 - (i % 3) * 9;
      if (Math.abs(x - TA.x) < 16 && zz > -60) return null;
      return <Box key={i} p={[x, h / 2, zz]} s={[12, h, 10]} m={m.city(CITY_COLS[i % 8])} cast={false} />; })}
    {Array.from({length: 10}, (_, i) => { const x = x0 + 20 + i * 27, h = 26 + (i % 4) * 9; return <group key={'t' + i} position={[x, 0, -78 - (i % 2) * 10]} scale={[5, 1, 5]}>
      <mesh position={[0, h / 2, 0]} material={i % 2 ? m.glassC : m.glassB}><cylinderGeometry args={[1, 1, h, 18]} /></mesh></group>; })}
    <AlloTower m={m} />
    <TrainsBlock m={m} /><Parapet m={m} c={[TR.x, TR.h + 1.0, TR.z]} w={TR.w - 0.6} d={TR.d - 0.6} col="#a19d95" />
    <Flyover m={m} />
    <Gate m={m} x={GATE_IN} inn /><Gate m={m} x={GATE_OUT} inn={false} />
    {/* green street sign + the DILARANG LEWAT sign at the entry */}
    <group position={[SIGN_STREET, 0.17, SIDE.z0 + 0.8]}><Cyl p={[0, 2.0, 0]} r={0.05} h={4.0} m={m.col('#6a6e74')} />
      <mesh geometry={G_PLANE} position={[0, 4.15, 0.02]} scale={[3.2, 0.625, 1]} material={m.street} /><mesh geometry={G_PLANE} position={[0, 4.15, -0.02]} rotation={[0, Math.PI, 0]} scale={[3.2, 0.625, 1]} material={m.street} /></group>
    <group position={[SIGN_NO, 0.17, SIDE.z0 + 0.7]} rotation={[0, 0.5, 0]}><Cyl p={[0, 1.1, 0]} r={0.05} h={2.2} m={m.col('#6a6e74')} />
      <mesh geometry={G_PLANE} position={[0, 2.45, 0.03]} scale={[1.6, 2.0, 1]} material={m.nolewat} /><mesh geometry={G_PLANE} position={[0, 2.45, -0.03]} rotation={[0, Math.PI, 0]} scale={[1.6, 2.0, 1]} material={m.nolewat} /></group>
    {/* traffic */}
    {st.traffic > 0 && TRAFFIC.map(([z, v, xs, col, kind], i) => { const span = L - 12, a = x0 + 6, x = a + ((((xs + v * f / 30) - a) % span) + span) % span;
      return <Car key={i} m={m} p={[x, 0, z]} ry={v > 0 ? 0 : Math.PI} col={col} kind={kind} />; })}
    {st.bikes > 0 && BIKES.map(([z, v, xs, col, hel], i) => { const span = L - 12, a = x0 + 6, x = a + ((((xs + v * f / 30) - a) % span) + span) % span;
      return <Bike key={'b' + i} m={m} p={[x, 0, z]} ry={v > 0 ? 0 : Math.PI} col={col} hel={hel} />; })}
  </group>);
};

/** the lesehan spot: pandan tikar + glasses of kopi, a thermos, peanuts, sandals */
const Lesehan: React.FC<{m: TenMats; cups: boolean}> = ({m, cups}) => (<group position={LES}>
  <Plane p={[0, 0.005, 0]} s={[5.2, 3.2]} m={m.tikar} r={FLOOR} ro={2} />
  {cups && <group>
    {[[-1.2, 0.4], [-0.4, -0.5], [0.5, 0.5], [1.3, -0.3], [0.1, 0.05], [-1.6, -0.6], [1.8, 0.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
      <Cyl p={[0, 0.08, 0]} r={0.05} rr={0.06} h={0.16} m={m.col('#e4dccb')} /><Cyl p={[0, 0.14, 0]} r={0.052} h={0.02} m={m.col('#4a2a16')} cast={false} /></group>)}
    <Cyl p={[0.9, 0.2, -0.05]} r={0.1} h={0.4} m={m.gloss('#7e3a30')} /><Cyl p={[0.9, 0.42, -0.05]} r={0.07} h={0.06} m={m.col('#e2ddd2')} />
    <Cyl p={[-0.8, 0.04, 0.0]} r={0.18} rr={0.24} h={0.08} m={m.col('#4d6274')} />
    {Array.from({length: 7}, (_, i) => <Ball key={i} p={[-0.8 + Math.cos(i) * 0.1, 0.1, Math.sin(i) * 0.1]} r={0.03} m={m.col('#b48a52')} />)}
  </group>}
  {[[2.9, 1.0], [3.1, 0.6], [2.8, -0.9], [3.0, -1.2]].map(([x, z], i) => <Box key={i} p={[x, 0.015, z]} s={[0.26, 0.02, 0.1]} r={[0, 0.3 * i, 0]} m={m.col(['#3a4656', '#6a2e2a', '#2a2a2e', '#4a5a46'][i])} cast={false} />)}
</group>);

// ---------- the office ----------
/** executive chair (faces +z: back toward -z) */
const ExecChair: React.FC<{m: TenMats; p: V3; ry: number}> = ({m, p, ry}) => (<group position={p} rotation={[0, ry, 0]}>
  {Array.from({length: 5}, (_, i) => { const a = i * 2 * Math.PI / 5; return <Box key={i} p={[Math.sin(a) * 0.19, 0.05, Math.cos(a) * 0.19]} s={[0.05, 0.04, 0.38]} r={[0, a, 0]} m={m.col('#2a2a2c')} />; })}
  <Cyl p={[0, 0.22, 0]} r={0.035} h={0.32} m={m.steel} />
  <Box p={[0, 0.42, 0]} s={[0.56, 0.1, 0.52]} m={m.leather} />
  <Box p={[0, 0.9, -0.25]} s={[0.54, 0.84, 0.1]} r={[-0.08, 0, 0]} m={m.leather} />
  <Box p={[0, 1.25, -0.28]} s={[0.36, 0.16, 0.1]} r={[-0.08, 0, 0]} m={m.leather} />
  {[-1, 1].map((s) => <Box key={s} p={[s * 0.3, 0.58, 0.0]} s={[0.05, 0.05, 0.36]} m={m.col('#2a2a2c')} />)}
</group>);
/** a potted plant: dark ceramic pot + natural foliage (tall = fiddle-leaf fig, low = snake plant) */
const Plant: React.FC<{m: TenMats; p: V3; tall?: boolean}> = ({m, p, tall}) => (<group position={p}>
  <Cyl p={[0, 0.24, 0]} r={0.2} rr={0.25} h={0.48} m={m.col('#2e2c2a')} />
  {tall ? <><Cyl p={[0, 0.9, 0]} r={0.025} h={0.9} m={m.col('#4a3a2c')} />
    {[[0, 1.45, 0, 0.42], [0.22, 1.2, 0.1, 0.32], [-0.2, 1.3, -0.1, 0.34], [0.05, 1.75, 0.05, 0.3]].map(([x, y, z, r], i) => <Ball key={i} p={[x, y, z]} r={r} m={m.col(LEAF[i % 4])} s={[1, 0.85, 1]} />)}</>
    : [[-0.08, 0.04], [0.06, -0.05], [0.0, 0.08], [0.1, 0.06], [-0.1, -0.06]].map(([x, z], i) => <Box key={i} p={[x, 0.7, z]} s={[0.05, 0.5, 0.012]} r={[x * 2, i * 0.9, z * 2]} m={m.col(LEAF[(i + 1) % 4])} />)}
</group>);
const Desk: React.FC<{m: TenMats; night: boolean}> = ({m, night}) => { const {x, z, w, d, h} = DESK;
  return (<group>
    <Box p={[x, h - 0.025, z]} s={[w, 0.05, d]} m={m.deskTop} />
    {[-1, 1].map((s) => <Box key={s} p={[x + s * (w / 2 - 0.06), (h - 0.05) / 2, z]} s={[0.08, h - 0.05, d - 0.04]} m={m.walnutD} />)}
    <Box p={[x, h / 2 + 0.02, z + d / 2 - 0.08]} s={[w - 0.16, h - 0.2, 0.04]} m={m.walnut} />
    <Box p={[x + 0.62, h - 0.14, z - 0.12]} s={[0.5, 0.18, d - 0.32]} m={m.walnutD} />
    {/* laptop (screen toward the boss), the TARGET file, a desk lamp, a phone, a pen cup */}
    <group position={[x + 0.7, h, z - 0.1]} rotation={[0, 0.55, 0]}>   {/* v2: off to the side, so no front camera sees it across his face */}
      <Box p={[0, 0.01, -0.08]} s={[0.34, 0.016, 0.24]} m={m.col('#3a3b3f')} />
      <Box p={[0, 0.125, 0.07]} s={[0.34, 0.23, 0.012]} r={[0.28, 0, 0]} m={m.col('#2c2d31')} /></group>
    <mesh geometry={G_PLANE} position={DESK_FILE} rotation={[-Math.PI / 2, 0, 0.18]} scale={[0.42, 0.295, 1]} material={m.deskFile} receiveShadow renderOrder={1} />
    <group position={[x - 0.86, h, z - 0.22]}>
      <Cyl p={[0, 0.012, 0]} r={0.08} h={0.024} m={m.col('#1e1e20')} /><Box p={[0.03, 0.2, 0]} s={[0.018, 0.38, 0.018]} r={[0, 0, -0.18]} m={m.col('#1e1e20')} />
      <Cyl p={[0.12, 0.38, 0.0]} r={0.09} rr={0.035} h={0.12} r3={[0, 0, -0.5]} m={m.col('#1e1e20')} />
      <mesh geometry={G_DISC} position={[0.13, 0.33, 0]} rotation={[Math.PI / 2, 0, 0]} scale={0.07} material={m.glow(night ? '#ffd49a' : '#f6e6c8')} />
    </group>
    <Box p={[x + 0.42, h + 0.02, z + 0.26]} s={[0.16, 0.04, 0.2]} r={[0, 0.3, 0]} m={m.col('#232325')} />
    <Cyl p={[x - 0.55, h + 0.05, z - 0.3]} r={0.035} h={0.1} m={m.col('#2c2c2e')} />
  </group>);
};
/** the boss's top-floor office (see the header): one-sided walls + run-ons, window wall + panorama, furniture. Wall props hide when the
 *  camera stands outside that wall (they would float in front of it). */
const Boardroom: React.FC<{m: TenMats; cam: THREE.Vector3; night: boolean}> = ({m, cam, night}) => {
  const {x0, x1, zBack: zb, zFront: zf, h} = ROOM, cx = (x0 + x1) / 2, W = CW, D = CD, cz = (zf + zb) / 2;
  const inF = cam.z < zf - 0.02, inL = cam.x > x0 + 0.02, inR = cam.x < x1 - 0.02, below = cam.y < h - 0.02;
  const glassX0 = x0 + 2.2, gW = x1 - glassX0, nP = 5, pw = gW / nP, gcx = (glassX0 + x1) / 2;
  const drops = [0.42, 0.78, 0.42, 0.56, 1.02];
  return (<group>
    {/* floor + ceiling (run on past the front and side walls) */}
    <Plane p={[cx, 0, zb + (D + EXT) / 2]} s={[W + 2 * EXT, D + EXT]} m={m.carpet} r={FLOOR} />
    <Plane p={[cx, h, cz]} s={[W, D]} m={m.ceiling} r={[Math.PI / 2, 0, 0]} cast />
    <Plane p={[cx, h, zf + EXT / 2]} s={[W + 2 * EXT, EXT]} m={m.ceiling} r={[Math.PI / 2, 0, 0]} />
    {[-1, 1].map((s) => <Plane key={s} p={[cx + s * (W + EXT) / 2, h, cz]} s={[EXT, D]} m={m.ceiling} r={[Math.PI / 2, 0, 0]} />)}
    {/* side walls (walnut, facing in), the window wall's solid left bay, the door wall */}
    <Plane p={[x0, h / 2, zb + (D + EXT) / 2]} s={[D + EXT, h]} m={m.walnutSide} r={[0, Math.PI / 2, 0]} cast />
    <Plane p={[x1, h / 2, zb + (D + EXT) / 2]} s={[D + EXT, h]} m={m.walnutSide} r={[0, -Math.PI / 2, 0]} cast />
    <Plane p={[x0 + 1.1, h / 2, zb]} s={[2.2, h]} m={m.walnutBack} cast />
    <Plane p={[cx, h / 2, zf]} s={[W, h]} m={m.paint} r={[0, Math.PI, 0]} cast />
    {/* window wall: sill, head, mullions, a transom, glass, roller blinds; the city panorama outside */}
    <Box p={[gcx, 0.035, zb]} s={[gW, 0.07, 0.2]} m={m.frame} />
    <Box p={[gcx, h - 0.06, zb]} s={[gW, 0.12, 0.22]} m={m.frame} />
    {Array.from({length: nP + 1}, (_, i) => <Box key={i} p={[glassX0 + i * pw, h / 2, zb]} s={[0.07, h, 0.14]} m={m.frame} />)}
    <Box p={[gcx, 2.2, zb]} s={[gW, 0.05, 0.1]} m={m.frame} />
    <Plane p={[gcx, h / 2, zb + 0.01]} s={[gW, h]} m={m.glassPane} ro={3} />
    <Plane p={[gcx, h / 2, zb - 0.015]} s={[gW, h]} r={[0, Math.PI, 0]} m={m.glassOut} ro={4} />   {/* one-sided: only a camera outside sees it */}
    {drops.map((dd, i) => <group key={'bl' + i}>
      <Box p={[glassX0 + (i + 0.5) * pw, h - 0.12 - dd / 2, zb + 0.1]} s={[pw - 0.1, dd, 0.012]} m={m.blind} />
      <Box p={[glassX0 + (i + 0.5) * pw, h - 0.12 - dd, zb + 0.1]} s={[pw - 0.1, 0.025, 0.03]} m={m.frame} /></group>)}
    <mesh position={[BX, 1.25 - 37 + 0.46 * 74, zb + 3]} material={night ? m.cityNight : m.cityDay} renderOrder={-20}><cylinderGeometry args={[42, 42, 74, 56, 1, true, Math.PI - 1.8, 3.6]} /></mesh>
    {/* skirting */}
    {inL && <Box p={[x0 + 0.01, 0.045, cz]} s={[0.02, 0.09, D]} m={m.walnutD} cast={false} />}
    {inR && <Box p={[x1 - 0.01, 0.045, cz]} s={[0.02, 0.09, D]} m={m.walnutD} cast={false} />}
    {/* desk + chair */}
    <Desk m={m} night={night} />
    <ExecChair m={m} p={[DESK.x, 0, DESK.z - 1.28]} ry={0} />
    {/* left wall: bookcase + the surveillance cork board by the window */}
    {inL && <group>
      <mesh geometry={G_PLANE} position={[x0 + 0.03, 1.05, -0.75]} rotation={[0, Math.PI / 2, 0]} scale={[2.2, 2.1, 1]} material={m.books} receiveShadow />
      {[0.021, 0.546, 1.071, 1.596, 2.08].map((y) => <Box key={y} p={[x0 + 0.2, y, -0.75]} s={[0.4, 0.04, 2.2]} m={m.walnutD} />)}
      {[-1.85, 0.35].map((z) => <Box key={z} p={[x0 + 0.2, 1.05, z]} s={[0.4, 2.1, 0.05]} m={m.walnutD} />)}
      <mesh geometry={G_PLANE} position={CORK} rotation={[0, Math.PI / 2, 0]} scale={[1.7, 1.06, 1]} material={m.cork} receiveShadow />
      <Box p={[x0 + 0.015, CORK[1], CORK[2]]} s={[0.024, 1.14, 1.78]} m={m.walnutD} cast={false} />
      <Plant m={m} p={[x0 + 0.45, 0, zf - 0.5]} />
    </group>}
    {/* right wall: the OPERASI TENDEAN whiteboard over a credenza, a framed print */}
    {inR && <group>
      <mesh geometry={G_PLANE} position={STRAT} rotation={[0, -Math.PI / 2, 0]} scale={[1.96, 1.22, 1]} material={m.strategy} receiveShadow />
      <Box p={[x1 - 0.06, STRAT[1] - 0.66, STRAT[2]]} s={[0.08, 0.03, 1.5]} m={m.steel} />
      <Box p={[x1 - 0.24, 0.32, STRAT[2]]} s={[0.46, 0.64, 1.9]} m={m.walnut} />
      <mesh geometry={G_PLANE} position={[x1 - 0.025, 1.5, 1.35]} rotation={[0, -Math.PI / 2, 0]} scale={[0.9, 0.68, 1]} material={m.art} receiveShadow />
      <Box p={[x1 - 0.012, 1.5, 1.35]} s={[0.016, 0.74, 0.96]} m={m.frame} cast={false} />
      <Plant m={m} p={[x1 - 0.55, 0, zb + 0.62]} tall />
    </group>}
    {/* door wall: a walnut double door, a framed photo of the tower */}
    {inF && <group>
      {[-1, 1].map((s) => <group key={s}><Box p={[BX + s * 0.41, 0.98, zf - 0.03]} s={[0.8, 1.96, 0.05]} m={m.walnut} />
        <Box p={[BX + s * 0.1, 1.0, zf - 0.075]} s={[0.025, 0.36, 0.025]} m={m.steel} /></group>)}
      <Box p={[BX, 2.0, zf - 0.03]} s={[1.76, 0.08, 0.07]} m={m.walnutD} />{[-1, 1].map((s) => <Box key={'j' + s} p={[BX + s * 0.86, 0.99, zf - 0.03]} s={[0.06, 1.98, 0.07]} m={m.walnutD} />)}
      <mesh geometry={G_PLANE} position={[BX - 2.5, 1.45, zf - 0.03]} rotation={[0, Math.PI, 0]} scale={[0.72, 0.96, 1]} material={m.towerPhoto} receiveShadow />
      <Box p={[BX - 2.5, 1.45, zf - 0.012]} s={[0.78, 1.02, 0.02]} m={m.frame} cast={false} />
      <Box p={[BX + 2.6, 0.4, zf - 0.25]} s={[1.6, 0.8, 0.45]} m={m.walnut} />
      <Box p={[cx, 0.045, zf - 0.01]} s={[W, 0.09, 0.02]} m={m.walnutD} cast={false} />
    </group>}
    {/* ceiling: downlights, a linear pendant over the desk, an AC grille */}
    {below && <group>
      {[-2.4, -0.8, 0.8, 2.4].flatMap((dx) => [-1.7, 1.0].map((z) => <group key={dx + ':' + z}>
        <mesh geometry={G_DISC} position={[BX + dx, h - 0.004, z]} rotation={[Math.PI / 2, 0, 0]} scale={0.085} material={m.col('#7c7a76')} />
        <mesh geometry={G_DISC} position={[BX + dx, h - 0.008, z]} rotation={[Math.PI / 2, 0, 0]} scale={0.062} material={m.glow(night ? '#ffe2b4' : '#f2ece0')} /></group>))}
      <group position={[DESK.x, h - 0.62, DESK.z]}>
        {[-0.62, 0.62].map((dx) => <Cyl key={dx} p={[dx, 0.31, 0]} r={0.004} h={0.62} m={m.col('#2a2a2c')} seg={6} cast={false} />)}
        <Box p={[0, 0, 0]} s={[1.5, 0.035, 0.07]} m={m.frame} />
        <mesh geometry={G_PLANE} position={[0, -0.019, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.44, 0.045, 1]} material={m.glow(night ? '#ffd9a8' : '#f4ead8')} />
      </group>
      <Box p={[BX - 1.6, h - 0.012, 1.7]} s={[1.1, 0.02, 0.24]} m={m.col('#bdbab3')} cast={false} />
    </group>}
  </group>);
};

/** sniper rifle */
const Rifle: React.FC<{m: TenMats; r: RifleP}> = ({m, r}) => {
  const blk = m.gloss('#1e1e22'), dk = m.col('#3a3a40');
  return (<group position={r.p} rotation={[0, r.ry, r.pitch ?? 0]}>
    <Box p={[0.12, -0.02, 0]} s={[0.3, 0.12, 0.06]} m={m.col('#3e3a34')} />
    <Box p={[0.42, 0.01, 0]} s={[0.36, 0.08, 0.07]} m={blk} />
    <mesh position={[0.92, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={blk} castShadow><cylinderGeometry args={[0.016, 0.02, 0.7, 10]} /></mesh>
    <mesh position={[1.29, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={dk}><cylinderGeometry args={[0.03, 0.03, 0.08, 10]} /></mesh>
    <mesh position={[0.46, 0.1, 0]} rotation={[0, 0, Math.PI / 2]} material={blk} castShadow><cylinderGeometry args={[0.04, 0.034, 0.34, 12]} /></mesh>
    <mesh position={[0.635, 0.1, 0]} rotation={[0, 0, -Math.PI / 2]} material={m.glow('#9fc0d0')}><circleGeometry args={[0.036, 12]} /></mesh>
    <Box p={[0.3, -0.1, 0]} s={[0.05, 0.14, 0.04]} m={blk} />
    {[-1, 1].map((s) => <Box key={s} p={[0.95, -0.12, s * 0.06]} s={[0.02, 0.26, 0.02]} r={[s * 0.35, 0, 0]} m={dk} />)}
  </group>);
};

/** Rahayu = the ferrari Hatch scaled RS, plus a steering wheel and an opening driver door */
const Rahayu: React.FC<{fm: FerMats; m: TenMats; r: RahP; f: number}> = ({fm, m, r, f}) => {
  const sh = r.shake ?? 0, door = r.door ?? 0;
  return (<group position={[r.p[0], r.p[1] + sh * 0.025 * Math.abs(Math.sin(f * 1.7)), r.p[2]]} rotation={[sh * 0.02 * Math.sin(f * 2.3), r.ry, sh * 0.015 * Math.sin(f * 1.9)]} scale={RS}>
    <Hatch m={fm} v={{kind: 'hatch', p: [0, 0, 0], ry: 0, col: RAH_COL, roof: true, open: true, tall: 1.32, spin: r.spin ?? 0}} />
    <group position={[0.36, 0.84, -0.3]} rotation={[0, 0, 1.1]}><mesh rotation={[0, Math.PI / 2, 0]} material={m.col('#1e1c22')}><torusGeometry args={[0.13, 0.018, 6, 18]} /></mesh></group>
    {door > 0.001 && <group>
      <Box p={[0.08, 0.52, -0.662]} s={[0.92, 0.38, 0.01]} m={m.col('#26252c')} cast={false} />
      <group position={[0.55, 0, -0.66]} rotation={[0, -door * 1.05, 0]}>
        <Box p={[-0.47, 0.5, -0.025]} s={[0.94, 0.42, 0.05]} m={fm.gloss(RAH_COL)} />
        <Box p={[-0.47, 0.9, -0.02]} s={[0.86, 0.34, 0.02]} m={fm.glass} />
        <Box p={[-0.8, 0.62, -0.06]} s={[0.12, 0.03, 0.04]} m={m.col('#b8bcc2')} />
      </group></group>}
  </group>);
};

export const TendeanSet: React.FC<{m: TenMats; fm: FerMats; f: number; st: TenState; cam: THREE.Vector3}> = ({m, fm, f, st, cam}) => {
  const road = cam.x < 300, board = cam.x >= 300 && cam.x < 450, tod = todAt(f), gold = tod === 'cinegold' || tod === 'golden', night = tod === 'cinenight';
  return (<>
    {road && <><mesh material={gold ? m.skyGold : m.sky} position={[cam.x, -2, cam.z]} renderOrder={-30}><sphereGeometry args={[300, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2 + 0.1]} /></mesh>
      {[-1, 0, 1].map((k) => <mesh key={k} geometry={G_PLANE} position={[cam.x + k * 160 - ((cam.x * 0.3) % 160), 70 + k * 6, -230]} scale={[260, 65, 1]} material={gold ? m.cloudsGold : m.clouds} renderOrder={-29} />)}
      <Road m={m} f={f} st={st} />{st.cups && <Lesehan m={m} cups />}</>}
    {board && <Boardroom m={m} cam={cam} night={night} />}
    {st.rah && <Rahayu fm={fm} m={m} r={st.rah} f={f} />}
    {st.rifles.map((r, i) => <Rifle key={i} m={m} r={r} />)}
  </>);
};

/** camera-facing comic cards. Depth-ignoring ones go to the engine Overlay (drawn after the lens blur, always sharp) */
const Bill: React.FC<{p: V3; m: THREE.Material; w: number; h: number; cam: THREE.Vector3; k?: number; ro?: number; rz?: number; fl?: boolean}> = ({p, m, w, h, cam, k = 1, ro = 30, rz = 0, fl}) =>
  k <= 0.002 ? null : <mesh geometry={G_PLANE} position={p} rotation={[0, yawTo(cam, p), rz]} scale={[w * k * (fl ? -1 : 1), h * k, 1]} material={m} renderOrder={ro} />;
export const TenFx: React.FC<{m: TenMats; cam: THREE.Vector3; fx: FxItem[]}> = ({m, cam, fx}) => {
  const top = (e: FxItem) => !e.behind && (m.fx[e.id] as THREE.MeshBasicMaterial).depthTest === false;
  const bill = (e: FxItem, i: number) => { const [w, h] = FX_SIZE[e.id], s = e.s ?? 1;
    return <Bill key={'fx' + i} p={e.p} m={m.fx[e.id]} w={w * s} h={h * s} cam={cam} k={e.k} rz={e.rz ?? 0} ro={e.behind ? -1 : (e.ro ?? 40 + i)} fl={e.fl} />; };
  return (<>
    <Overlay>{fx.map((e, i) => top(e) ? bill(e, i) : null)}</Overlay>
    {fx.map((e, i) => top(e) ? null : bill(e, i))}
  </>);
};

type B = [number, number, number, number, number, number, string];
/** checker boxes: median, flyover pillars, gate posts, towers, ruko row, billboard, the office walls / ceiling + desk, chair, bookcase, credenza */
export function tendeanSolids(): B[] {
  const out: B[] = [[ROAD.x0, DECK.x0 - 1, 0, 0.63, -0.45, 0.45, 'median W'], [DECK.x1 + 1, ROAD.x1, 0, 0.63, -0.45, 0.45, 'median E']];
  for (const z of [-30, -18, -9.6, 0, SIDE.z1 + 1.6, 24, 34]) out.push([FLY_X - 1, FLY_X + 1, 0, DECK.y - DECK.t, z - 0.8, z + 0.8, `pillar ${z}`]);
  out.push([DECK.x0, DECK.x1, DECK.y - DECK.t, DECK.y, DECK.z0, DECK.z1, 'flyover deck']);
  for (const x of [GATE_IN, GATE_OUT]) for (const z of [0.3, SIDE.z0 + 0.4]) out.push([x - 0.23, x + 0.23, 0, 6.4, z - 0.23, z + 0.23, `gate post ${x}:${z}`]);
  out.push([TA.x - TA.rx * 0.75, TA.x + TA.rx * 0.75, 0, TA.h, TA.z - TA.rz * 0.75, TA.z + TA.rz * 0.75, 'tower allo dul']);
  out.push([TR.x - TR.w / 2, TR.x + TR.w / 2, 0, TR.h, TR.z - TR.d / 2, TR.z + TR.d / 2, 'gedung trains']);
  out.push([ROAD.x0, ROAD.x1, 0, 8.4, RUKO_Z, RUKO_Z + 6, 'ruko row'], [56, 68, 8.7, 13.4, -16.9, -16.1, 'billboard']);
  const {x0, x1, zBack: zb, zFront: zf, h} = ROOM;
  out.push([x0 - 0.2, x0, 0, h, zb, zf, 'office wall L'], [x1, x1 + 0.2, 0, h, zb, zf, 'office wall R'], [x0, x0 + 2.2, 0, h, zb - 0.15, zb + 0.05, 'office window bay'], [x0 + 2.2, x1, h - 0.18, h, zb - 0.15, zb + 0.05, 'office window head'],   // the glass itself does not hide anyone
    [x0, x1, 0, h, zf, zf + 0.2, 'office door wall'], [x0, x1, h, h + 0.2, zb, zf, 'office ceiling']);
  out.push([DESK.x - DESK.w / 2, DESK.x + DESK.w / 2, 0, DESK.h, DESK.z - DESK.d / 2, DESK.z + DESK.d / 2, 'desk']);
  out.push([DESK.x - 0.3, DESK.x + 0.3, 0, 1.34, DESK.z - 1.58, DESK.z - 1.02, 'chair'], [x0, x0 + 0.4, 0, 2.1, -1.88, 0.38, 'bookcase'], [x1 - 0.47, x1, 0, 0.64, STRAT[2] - 0.95, STRAT[2] + 0.95, 'credenza']);
  return out;
}
/** logic boxes = the checker boxes + walk-on platforms (FLOOR gate: feet on a box top): both sidewalks (0.17), the two sniper roofs, the deck */
export const tendeanLogicSolids = (): B[] => [...tendeanSolids(),
  [ROAD.x0, ROAD.x1, 0, 0.17, SIDE.z0, SIDE.z1, 'sidewalk near'], [ROAD.x0, ROAD.x1, 0, 0.17, -SIDE.z1, -SIDE.z0, 'sidewalk far'],
  [TA.x - TA.rx * 0.9, TA.x + TA.rx * 0.9, TA.h, TA.h + 0.3, TA.z - TA.rz * 0.9, TA.z + TA.rz * 0.9, 'tower roof'],
  [TR.x - TR.w / 2, TR.x + TR.w / 2, TR.h, TR.h + 1.0, TR.z - TR.d / 2, TR.z + TR.d / 2, 'trains roof']];
