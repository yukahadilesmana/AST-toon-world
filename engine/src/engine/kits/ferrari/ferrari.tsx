// ENGINE kit "ferrari": Bedul from VP rumours to Ferrari-style team principal (made for "Bedul Team Principal", 2026-12-17).
//   PORTRAIT x = PX (400): an official-portrait studio corner - soft grey backdrop, a red-white flag draped on a gold-tipped pole (left).
//   STAGE    x = SX (416): a campaign stage on a village field - wooden platform with a red-white pleated skirt, lectern + mics, bunting,
//            the PROGRAM CAWAPRES banner (VELG TERJANGKAU / GERAKAN CEPER DEWASA / KOPDES JUAL VELG, each with an icon).
//   DESA     x 455..560 (DX 500): a village road along x, colourful houses (fronts z = HOUSE_Z) and the KOPDES MERAH PUTIH store at KDX:
//            open front, gabled red-white sign, side boards; st.kopdes 0 = rice sacks (BERAS) on the shelves, 1 = a showroom of racing
//            rims + tyre stacks (and the boards / sub sign switch). Electric poles, trees, a meadow on the near side.
//   MARANELLO x = MX (600): a boulevard with poplars, a red factory facade with a generic shield + tricolour band, an arch over the road
//            with the MARANELLO sign, Italian flags.
//   PADDOCK  x = GX (700): a team garage (red walls, epoxy floor, tool chests, tyre racks, monitors, SEKUTDERIA banner) opening onto the
//            pit lane (z 0..8), the pit wall + its gantry stand (monitor bank, stools), the track and a grandstand full of tifosi with
//            waving flags; a white BLUEPRINT room (x GX + 8..14) and the COLLAB MERCH tent (x ~ GX - 12) beside the garage.
//   GAS      x = GSX (800): a petrol station at night - canopy with glowing underside, pumps, a lit 24-hour shop, brick paving.
//   CABIN    x = CIX (840): the back seat of a limousine (beige leather bench, headrests, bright side windows) for the selfie photo.
//   CARS     SF27 (Ferrari-style F1 car: red, white engine cover, #16, cover sheet, `low` = slammed: body drops, chrome deep-dish rims,
//            negative camber), Maung (white boxy 4x4, INDONESIA 2 plate, roof box, chrome rims), Van (white panel van with the nutrition
//            programme livery), Hatch (boxy 80s hatchback: yellow "Rahayu" with a white roof, or any colour with chrome rims).
//   FX       camera-facing comic cards (FxItem, `off` = offset in the card plane from p, for the plane on the map).
// No real logos: generic shield (tricolour band + star), generic emblems; text is the story's own (SEKUTDERIA, SEKUT, place names).
// Ground y = 0, the camera side is +z. All story state comes in FerState (a pure function of the frame, set in stage.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {Overlay} from '../../render/overlay';
import type {V3} from '../../core/clock';

// ---------- layout ----------
export const PX = 400, SX = 416, DX = 500, KDX = 514, MX = 600, GX = 700, GSX = 800, CIX = 840;
export const STAGE = {x0: SX - 3.2, x1: SX + 3.2, z0: -3.0, z1: 0.0, h: 0.5};
export const LECTERN: V3 = [SX - 0.9, STAGE.h, -0.85];
export const ROADZ = {z0: 0.4, z1: 4.2};
export const HOUSE_Z = -1.4;
export const KOP = {x0: KDX - 4.2, x1: KDX + 4.2, zFront: HOUSE_Z, zBack: HOUSE_Z - 5.4, h: 3.4};
const HOUSES = [462, 467.6, 473.2, 478.8, 484.4, 490, 495.6, 501.2, 506.8, 521.2, 526.8, 532.4, 538, 543.6, 549.2];
const HPAL = ['#ff8fb0', '#5fb0ff', '#ffd23a', '#b48aff', '#3fc8b8', '#ff9a4a', '#8ad84a', '#ff6f8f', '#5fd8e8', '#ffb03a', '#9a8aff', '#3fc8b8', '#ff8fb0', '#ffd23a', '#5fb0ff'];
export const GAR = {x0: GX - 6, x1: GX + 6, zBack: -7, zFront: 0, h: 3.6};
export const PITWALL_Z = 16;
export const GANTRY = {x0: GX + 9, x1: GX + 13.4, z: 15, h: 0.9};
export const BLUE = {x0: GX + 8, x1: GX + 15, zBack: -6, zFront: 0};
export const MERCH = {x: GX - 13, z: 1.6};
export const GAS = {canopyY: 3.5, shopZ: -6};
export const CAB = {seatY: 0.42, backZ: -0.55};
const TRACK = {z0: 16.8, z1: 23}, STAND = {z0: 24, z1: 33};

export type FxId = 'isu' | 'kejut' | 'rewind' | 'harga' | 'ceper' | 'gerakan' | 'umur' | 'poof' | 'ktp' | 'dp' | 'peta' | 'plane' | 'like' | 'komen' | 'komen2'
  | 'tagBedul' | 'tagTP' | 'grafik' | 'sf27' | 'spark' | 'psst' | 'support' | 'murah' | 'star' | 'nama' | 'q' | 'tadaa' | 'wuss' | 'speed' | 'conf' | 'beras' | 'cekrek';
export const FX_SIZE: Record<FxId, [number, number]> = {
  isu: [1.3, 0.76], kejut: [2.6, 2.6], rewind: [1.1, 0.38], harga: [0.62, 0.42], ceper: [1.0, 0.5], gerakan: [2.2, 0.5], umur: [1.2, 0.7], poof: [1.3, 1.0],
  ktp: [0.86, 0.54], dp: [1.1, 0.46], peta: [2.0, 1.25], plane: [0.26, 0.26], like: [0.22, 0.2], komen: [0.7, 0.36], komen2: [0.74, 0.36], tagBedul: [0.84, 0.28],
  tagTP: [1.1, 0.3], grafik: [1.0, 0.8], sf27: [1.5, 0.62], spark: [0.6, 0.4], psst: [1.0, 0.56], support: [1.5, 0.62], murah: [1.0, 0.5], star: [0.3, 0.3],
  nama: [2.0, 0.66], q: [0.26, 0.26], tadaa: [1.2, 0.66], wuss: [1.1, 0.56], speed: [1.6, 0.5], conf: [1.4, 1.0], beras: [0.9, 0.42], cekrek: [1.0, 0.5],
};
export type FxItem = {id: FxId; p: V3; k: number; s?: number; rz?: number; ro?: number; behind?: boolean; fl?: boolean; off?: [number, number]};
export type CarKind = 'sf27' | 'maung' | 'van' | 'hatch';
/** a vehicle: p = centre on the ground, ry = yaw (0 = facing +x), low 0..1 = slammed ("ceper"), chrome = chrome deep-dish rims, spin = wheel
 *  angle (rad), col = body colour (hatch), cover 0..1 = the SF27's cover sheet (1 = on), driver = a helmet in the cockpit, roof = white roof panel */
export type VehP = {kind: CarKind; p: V3; ry: number; low?: number; chrome?: boolean; spin?: number; col?: string; cover?: number; driver?: boolean; roof?: boolean; sticker?: string; open?: boolean; tall?: number};   // open (TENDEAN): hatch cabin with the side windows rolled down, see-through screens: a driver inside shows
export type RimP = {p: V3; ry?: number; rx?: number; s?: number; col?: string};
export type FerState = {cars: VehP[]; rims: RimP[]; kopdes: number; fx: FxItem[]; suitcase: {p: V3; ry: number} | null; wave: number; screen: number};
export const FER0 = (): FerState => ({cars: [], rims: [], kopdes: 0, fx: [], suitcase: null, wave: 1, screen: 0});
/** world point on a vehicle (local x forward, y up, z left) */
export function vehPt(v: VehP, x: number, y: number, z = 0): V3 { const c = Math.cos(v.ry), s = Math.sin(v.ry); return [v.p[0] + c * x + s * z, v.p[1] + y, v.p[2] - s * x + c * z]; }

// ---------- canvas helpers ----------
let SS = 1;
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.round(w * SS); c.height = Math.round(h * SS); const g = c.getContext('2d')!; if (SS !== 1) g.scale(SS, SS); return [c, g] as const; };
const hi = <T,>(s: number, draw: () => T): T => { const o = SS; SS = s; try { return draw(); } finally { SS = o; } };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 27; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
function rrect(g: G2, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function fit(g: G2, t: string, fs: number, maxW: number) { g.font = `${fs}px ${FONT}`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `${fs}px ${FONT}`; } return fs; }
function outlined(g: G2, t: string, x: number, y: number, fs: number, fill: string, stroke = INK, lw = 0.2, maxW = 99999) {
  fs = fit(g, t, fs, maxW); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (lw > 0) { g.lineWidth = fs * lw; g.strokeStyle = stroke; g.strokeText(t, x, y); } g.fillStyle = fill; g.fillText(t, x, y); }
function ink(g: G2, w: number) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
function fillInk(g: G2, col: string, w: number) { g.fillStyle = col; g.fill(); ink(g, w); }
function starP(g: G2, cx: number, cy: number, r0: number, r1: number, n = 5, rot = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r1 : r0, a = rot + (i * Math.PI) / n; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
function burstP(g: G2, w: number, h: number, n = 14, jag = 0.32) { g.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 1 - jag : 0.98 - 0.08 * ((i * 7) % 3) / 2; g.lineTo(w / 2 + Math.cos(a) * r * w * 0.48, h / 2 + Math.sin(a) * r * h * 0.48); } g.closePath(); }
function heartP(g: G2, cx: number, cy: number, s: number) { g.beginPath(); g.moveTo(cx, cy + s * 0.35); g.bezierCurveTo(cx - s * 0.9, cy - s * 0.25, cx - s * 0.45, cy - s * 0.95, cx, cy - s * 0.45); g.bezierCurveTo(cx + s * 0.45, cy - s * 0.95, cx + s * 0.9, cy - s * 0.25, cx, cy + s * 0.35); g.closePath(); }
/** generic team shield: yellow, green-white-red band on top, black star (no real logo) */
function shield(g: G2, x: number, y: number, s: number) {
  const S = () => { g.beginPath(); g.moveTo(x - 30 * s, y - 38 * s); g.lineTo(x + 30 * s, y - 38 * s); g.lineTo(x + 30 * s, y + 8 * s); g.quadraticCurveTo(x + 28 * s, y + 32 * s, x, y + 46 * s); g.quadraticCurveTo(x - 28 * s, y + 32 * s, x - 30 * s, y + 8 * s); g.closePath(); };
  S(); g.fillStyle = '#ffd23a'; g.fill(); g.save(); S(); g.clip(); ['#1f9a4a', '#ffffff', '#e2312b'].forEach((c, i) => { g.fillStyle = c; g.fillRect(x - 30 * s + i * 20 * s, y - 38 * s, 20 * s, 13 * s); }); g.restore();
  starP(g, x, y + 6 * s, 16 * s, 7 * s); g.fillStyle = '#16141a'; g.fill(); S(); ink(g, 4 * s); }
function rimIcon(g: G2, x: number, y: number, r: number) { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, '#2a2a30', r * 0.12); g.beginPath(); g.arc(x, y, r * 0.74, 0, 7); fillInk(g, '#e8ecf2', r * 0.06);
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.16, y + Math.sin(a) * r * 0.16); g.lineTo(x + Math.cos(a - 0.2) * r * 0.7, y + Math.sin(a - 0.2) * r * 0.7); g.lineTo(x + Math.cos(a + 0.2) * r * 0.7, y + Math.sin(a + 0.2) * r * 0.7); g.closePath(); g.fillStyle = '#9aa2b0'; g.fill(); }
  g.beginPath(); g.arc(x, y, r * 0.16, 0, 7); fillInk(g, '#d8322a', r * 0.05); }
function carIcon(g: G2, x: number, y: number, s: number, col = '#ffffff') { g.beginPath(); g.moveTo(x - 60 * s, y + 6 * s); g.lineTo(x - 56 * s, y - 10 * s); g.lineTo(x - 26 * s, y - 14 * s); g.lineTo(x - 12 * s, y - 32 * s); g.lineTo(x + 26 * s, y - 32 * s); g.lineTo(x + 42 * s, y - 14 * s); g.lineTo(x + 60 * s, y - 10 * s); g.lineTo(x + 62 * s, y + 6 * s); g.closePath(); fillInk(g, col, 5 * s);
  for (const wx of [-34, 34]) { g.beginPath(); g.arc(x + wx * s, y + 6 * s, 13 * s, 0, 7); fillInk(g, '#2a2a30', 4 * s); g.beginPath(); g.arc(x + wx * s, y + 6 * s, 7 * s, 0, 7); g.fillStyle = '#e8ecf2'; g.fill(); }
  g.fillStyle = '#3a4a66'; g.fillRect(x - 8 * s, y - 28 * s, 30 * s, 12 * s); }
function shopIcon(g: G2, x: number, y: number, s: number) { g.beginPath(); g.moveTo(x - 50 * s, y - 10 * s); g.lineTo(x, y - 44 * s); g.lineTo(x + 50 * s, y - 10 * s); g.closePath(); fillInk(g, '#e2312b', 5 * s); g.beginPath(); g.rect(x - 42 * s, y - 10 * s, 84 * s, 46 * s); fillInk(g, '#ffffff', 5 * s); rimIcon(g, x, y + 14 * s, 17 * s); }

// ---------- world textures ----------
function drawBackdrop() { const [c, g] = cv(512, 512); const v = g.createRadialGradient(256, 210, 20, 256, 256, 380); v.addColorStop(0, '#9fb4dc'); v.addColorStop(0.55, '#5a72a8'); v.addColorStop(1, '#2a3666'); g.fillStyle = v; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.04})`; g.fillRect(rnd() * 512, rnd() * 512, 3, 3); } return c; }
function drawFlagID() { const [c, g] = cv(256, 512); g.fillStyle = '#e2312b'; g.fillRect(0, 0, 128, 512); g.fillStyle = '#fbf8f2'; g.fillRect(128, 0, 128, 512);
  for (let x = 0; x < 256; x += 32) { const v = g.createLinearGradient(x, 0, x + 32, 0); v.addColorStop(0, 'rgba(0,0,0,.14)'); v.addColorStop(0.5, 'rgba(255,255,255,.1)'); v.addColorStop(1, 'rgba(0,0,0,.14)'); g.fillStyle = v; g.fillRect(x, 0, 32, 512); } return c; }
function drawFlagH(cols: string[]) { const [c, g] = cv(384, 256); cols.forEach((col, i) => { g.fillStyle = col; if (cols.length === 2) g.fillRect(0, i * 128, 384, 128); else g.fillRect(i * 128, 0, 128, 256); }); return c; }
function drawStripesV(a: string, b: string) { const [c, g] = cv(256, 128); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 32, 0, 32, 128); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(i * 32 + 26, 0, 6, 128); } return c; }
function drawProgram() { const [c, g] = cv(1200, 640); const v = g.createLinearGradient(0, 0, 0, 640); v.addColorStop(0, '#e2312b'); v.addColorStop(1, '#b81e22'); g.fillStyle = v; g.fillRect(0, 0, 1200, 640);
  g.fillStyle = '#ffffff'; g.fillRect(0, 560, 1200, 80); g.strokeStyle = '#ffd23a'; g.lineWidth = 14; g.strokeRect(14, 14, 1172, 612);
  outlined(g, 'PROGRAM CAWAPRES', 600, 92, 92, '#ffffff', INK, 0.16, 1080);
  const rows: [string, (x: number, y: number) => void][] = [['VELG TERJANGKAU', (x, y) => rimIcon(g, x, y, 46)], ['GERAKAN CEPER DEWASA', (x, y) => carIcon(g, x, y + 10, 0.85)], ['KOPDES JUAL VELG', (x, y) => shopIcon(g, x, y + 6, 0.95)]];
  rows.forEach(([t, icon], i) => { const y = 206 + i * 124; rrect(g, 70, y - 50, 1060, 100, 24); fillInk(g, '#ffffff', 6); icon(150, y); outlined(g, `${i + 1}. ${t}`, 660, y + 2, 64, '#e2312b', INK, 0.0, 880); });
  outlined(g, 'BEDUL UNTUK RAKYAT!', 600, 600, 50, '#e2312b', INK, 0.0, 1000); return c; }
function drawBunting() { const [c, g] = cv(512, 96); g.clearRect(0, 0, 512, 96); g.strokeStyle = '#3a2a2c'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 8); g.quadraticCurveTo(256, 30, 512, 8); g.stroke();
  for (let i = 0; i < 10; i++) { const x = 14 + i * 50, y = 10 + Math.sin((x / 512) * Math.PI) * 16; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40, y); g.lineTo(x + 20, y + 64); g.closePath(); g.fillStyle = i % 2 ? '#ffffff' : '#e2312b'; g.fill(); ink(g, 3); } return c; }
function drawAsphalt() { const [c, g] = cv(512, 512); g.fillStyle = '#5a5c6c'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; g.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 3, 2 + rnd() * 3); } return c; }
function drawConcrete(col = '#d8cfbe') { const [c, g] = cv(512, 512); g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '90,80,70' : '255,250,240'},${0.04 + rnd() * 0.06})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 6 + rnd() * 28, 4 + rnd() * 14, rnd() * 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(60,52,44,.25)'; for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 3, 512); for (let y = 0; y < 512; y += 128) g.fillRect(0, y, 512, 3); return c; }
function drawGrass(flowers = false) { const [c, g] = cv(256, 256); g.fillStyle = '#5ac85a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(30,120,40,.35)' : 'rgba(180,240,120,.3)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 7); }
  if (flowers) for (let i = 0; i < 40; i++) { const x = rnd() * 256, y = rnd() * 256, col = ['#ffd23a', '#ff5f96', '#ffffff', '#ff8a3d', '#b48aff'][i % 5]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 3.2, y + Math.sin(k * 1.26) * 3.2, 2.6, 0, 7); g.fillStyle = col; g.fill(); } }
  return c; }
function drawBrick(dark = false) { const [c, g] = cv(256, 256); g.fillStyle = dark ? '#3a3640' : '#9a8a80'; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let k = 0; k < 5; k++) { const x = k * 56 + (r % 2) * 28 - 28, y = r * 32; g.fillStyle = dark ? ['#5a5662', '#4e4a58', '#625e6a'][(r + k) % 3] : ['#b8a89c', '#a8988c', '#c4b4a6'][(r + k) % 3]; g.fillRect(x + 3, y + 3, 50, 26); } return c; }
function drawCobble() { const [c, g] = cv(256, 256); g.fillStyle = '#8a7e74'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 10; r++) for (let k = 0; k < 10; k++) { rrect(g, k * 26 + (r % 2) * 13 - 6, r * 26 + 2, 22, 22, 7); g.fillStyle = ['#b0a294', '#a49686', '#bcae9e'][(r * 3 + k) % 3]; g.fill(); } return c; }
function drawWall() { const [c, g] = cv(256, 256); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(0,0,0,${0.02 + rnd() * 0.04})`; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 8 + rnd() * 26, 5 + rnd() * 14, rnd() * 3, 0, 7); g.fill(); }
  const v = g.createLinearGradient(0, 200, 0, 256); v.addColorStop(0, 'rgba(60,40,30,0)'); v.addColorStop(1, 'rgba(60,40,30,.26)'); g.fillStyle = v; g.fillRect(0, 200, 256, 56); return c; }
function drawDoor(col: string) { const [c, g] = cv(128, 256); g.fillStyle = col; g.fillRect(0, 0, 128, 256); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 5; g.strokeRect(16, 16, 96, 100); g.strokeRect(16, 134, 96, 106);
  g.beginPath(); g.arc(104, 128, 8, 0, 7); g.fillStyle = '#f2c230'; g.fill(); return c; }
function drawWindow(curtain: string) { const [c, g] = cv(256, 192); const v = g.createLinearGradient(0, 0, 0, 192); v.addColorStop(0, '#2a3a5a'); v.addColorStop(1, '#4a6a8a'); g.fillStyle = v; g.fillRect(0, 0, 256, 192);
  g.fillStyle = curtain; g.fillRect(14, 12, 34, 168); g.fillRect(208, 12, 34, 168); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(70, 12); g.lineTo(120, 12); g.lineTo(70, 100); g.closePath(); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.strokeRect(6, 6, 244, 180); g.beginPath(); g.moveTo(128, 6); g.lineTo(128, 186); g.stroke(); return c; }
function drawKopSign(sub: string) { const [c, g] = cv(1400, 560); g.clearRect(0, 0, 1400, 560);
  g.beginPath(); g.moveTo(30, 200); g.lineTo(560, 200); g.lineTo(700, 40); g.lineTo(840, 200); g.lineTo(1370, 200); g.lineTo(1370, 540); g.lineTo(30, 540); g.closePath(); fillInk(g, '#e2312b', 8);
  rrect(g, 60, 220, 1280, 210, 10); fillInk(g, '#ffffff', 6);
  g.beginPath(); g.moveTo(600, 196); g.lineTo(700, 92); g.lineTo(800, 196); g.closePath(); g.fillStyle = '#ffffff'; g.fill();
  for (const [x, h] of [[660, 40], [700, 52], [740, 40]] as [number, number][]) { g.beginPath(); g.arc(x, 196 - h - 14, 13, 0, 7); g.fillStyle = '#e2312b'; g.fill(); g.fillRect(x - 13, 196 - h, 26, h); }
  g.fillStyle = '#e2312b'; g.fillRect(800, 110, 90, 32); g.fillStyle = '#ffffff'; g.fillRect(800, 142, 90, 32);
  outlined(g, 'KOPERASI DESA', 700, 270, 64, '#2a2a30', INK, 0.0, 900); outlined(g, 'MERAH PUTIH', 700, 365, 120, '#e2312b', INK, 0.0, 1200);
  outlined(g, sub, 700, 486, 70, '#ffffff', INK, 0.0, 1180); return c; }
function drawKopBoard(items: string[]) { const [c, g] = cv(300, 520); g.fillStyle = '#2a2a32'; g.fillRect(0, 0, 300, 520); g.fillStyle = '#e2312b'; g.fillRect(0, 470, 300, 50);
  items.forEach((t, i) => { const y = 70 + i * 100; g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.moveTo(26, y); g.lineTo(42, y + 16); g.lineTo(70, y - 16); g.stroke(); outlined(g, t, 180, y, 40, '#ffffff', INK, 0.0, 200); }); return c; }
function drawSack() { const [c, g] = cv(128, 160); g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 128, 160); g.fillStyle = '#2fae5a'; g.fillRect(0, 18, 128, 12); g.fillStyle = '#e2312b'; g.fillRect(0, 130, 128, 12);
  outlined(g, 'BERAS', 64, 76, 34, '#1f7a3a', INK, 0.0); outlined(g, '25 KG', 64, 108, 20, '#e2312b', INK, 0.0); for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(120,100,60,.08)'; g.fillRect(rnd() * 128, rnd() * 160, 2, 2); } return c; }
function drawPlate(t: string, bg: string, fg: string) { const [c, g] = cv(400, 110); g.fillStyle = bg; g.fillRect(0, 0, 400, 110); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(6, 6, 388, 98); outlined(g, t, 200, 58, 62, fg, INK, 0.0, 370); return c; }
function drawGrille() { const [c, g] = cv(480, 170); g.fillStyle = '#2a2c34'; g.fillRect(0, 0, 480, 170);
  for (let y = 14; y < 160; y += 22) { const v = g.createLinearGradient(0, y, 0, y + 12); v.addColorStop(0, '#ffffff'); v.addColorStop(1, '#9aa2b0'); g.fillStyle = v; rrect(g, 30, y, 420, 12, 6); g.fill(); }
  g.beginPath(); g.moveTo(240, 40); g.lineTo(276, 110); g.lineTo(204, 110); g.closePath(); g.fillStyle = '#d8dce4'; g.fill(); ink(g, 5); return c; }
function drawVanSide() { const [c, g] = cv(1040, 400); g.clearRect(0, 0, 1040, 400);
  g.fillStyle = '#7ac142'; g.beginPath(); g.moveTo(0, 330); g.quadraticCurveTo(520, 250, 1040, 360); g.lineTo(1040, 400); g.lineTo(0, 400); g.closePath(); g.fill();
  g.fillStyle = '#4e9a2a'; g.beginPath(); g.moveTo(0, 365); g.quadraticCurveTo(520, 300, 1040, 385); g.lineTo(1040, 400); g.lineTo(0, 400); g.closePath(); g.fill();
  for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(90 + k * 22, 90, 34 - k * 4, 0, 7); g.lineWidth = 6; g.strokeStyle = ['#e0a020', '#2f5fb0', '#e0a020', '#2f5fb0'][k]; g.stroke(); }
  outlined(g, 'SATUAN PELAYANAN', 300, 200, 40, '#1f3f98', INK, 0.0, 420); outlined(g, 'PEMENUHAN GIZI', 300, 248, 40, '#1f3f98', INK, 0.0, 420);
  g.beginPath(); g.arc(640, 200, 46, 0, 7); fillInk(g, '#2fae5a', 4); g.beginPath(); g.arc(640, 210, 22, 0, Math.PI); g.fillStyle = '#ffd23a'; g.fill(); g.fillStyle = '#ffffff'; g.fillRect(620, 190, 40, 8);
  outlined(g, 'BADAN', 820, 150, 50, '#1f3f98', INK, 0.0); outlined(g, 'GIZI', 820, 206, 50, '#1f3f98', INK, 0.0); outlined(g, 'NASIONAL', 840, 262, 50, '#1f3f98', INK, 0.0, 300); return c; }
function drawLiveryText(t: string, col: string, w = 512, h = 96) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h); outlined(g, t, w / 2, h / 2 + 2, h * 0.72, col, INK, 0.0, w * 0.94); return c; }
function drawNumber(t: string) { const [c, g] = cv(160, 160); g.clearRect(0, 0, 160, 160); g.beginPath(); g.arc(80, 80, 74, 0, 7); g.fillStyle = '#fbf8f0'; g.fill(); outlined(g, t, 80, 84, 96, '#d8202a', INK, 0.0, 130); return c; }
function drawShieldTex() { const [c, g] = cv(128, 160); g.clearRect(0, 0, 128, 160); shield(g, 64, 70, 1.6); return c; }
function drawSekutBanner() { const [c, g] = cv(1400, 360); g.fillStyle = '#d8202a'; g.fillRect(0, 0, 1400, 360); g.fillStyle = '#fbf8f0'; g.fillRect(0, 300, 1400, 22); g.fillStyle = '#ffd23a'; g.fillRect(0, 322, 1400, 10);
  shield(g, 150, 160, 2.4); shield(g, 1250, 160, 2.4); outlined(g, 'SEKUTDERIA', 700, 150, 170, '#fbf8f0', INK, 0.0, 980); outlined(g, 'TEAM SF-27', 700, 262, 64, '#ffd23a', INK, 0.0, 700); return c; }
function drawTelemetry(i: number) { const [c, g] = cv(256, 160); g.fillStyle = '#10141e'; g.fillRect(0, 0, 256, 160); g.strokeStyle = ['#3fe0c8', '#ffd23a', '#ff5f96', '#5fb0ff'][i % 4]; g.lineWidth = 5;
  g.beginPath(); for (let x = 0; x <= 256; x += 8) g.lineTo(x, 100 - Math.sin(x * 0.05 + i) * 30 - Math.sin(x * 0.17 + i * 2) * 12); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 4; k++) g.fillRect(12 + k * 60, 14, 40, 10); g.fillStyle = '#d8202a'; g.fillRect(12, 136, 120, 10); return c; }
function drawBlueprint() { const [c, g] = cv(1024, 512); g.fillStyle = '#1f56b8'; g.fillRect(0, 0, 1024, 512); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2;
  for (let x = 0; x < 1024; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.strokeStyle = 'rgba(255,255,255,.12)'; g.stroke(); } for (let y = 0; y < 512; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3;
  for (let k = 0; k < 5; k++) { const x = 110 + k * 200, y = 150 + (k % 2) * 210; g.beginPath(); g.arc(x, y, 70, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 30, 0, 7); g.stroke();
    for (let t = 0; t < 12; t++) { const a = t * Math.PI / 6; g.beginPath(); g.moveTo(x + Math.cos(a) * 70, y + Math.sin(a) * 70); g.lineTo(x + Math.cos(a) * 84, y + Math.sin(a) * 84); g.stroke(); }
    g.beginPath(); g.moveTo(x - 90, y + 100); g.lineTo(x + 90, y + 100); g.stroke(); g.strokeRect(x - 60, y - 140, 120, 40); }
  g.beginPath(); g.moveTo(300, 470); g.lineTo(360, 420); g.lineTo(700, 410); g.lineTo(760, 440); g.lineTo(820, 470); g.closePath(); g.stroke(); return c; }
function drawCrowd() { const [c, g] = cv(512, 256); g.fillStyle = '#4a3a44'; g.fillRect(0, 0, 512, 256);
  for (let r = 0; r < 6; r++) for (let k = 0; k < 26; k++) { const x = k * 20 + (r % 2) * 10, y = r * 42 + 10, col = rnd() > 0.22 ? ['#e2312b', '#d8202a', '#ff4a3a', '#c81e22'][k % 4] : ['#ffd23a', '#ffffff', '#3a6ad8'][k % 3];
    g.fillStyle = col; rrect(g, x + 2, y + 16, 16, 24, 5); g.fill(); g.beginPath(); g.arc(x + 10, y + 10, 7, 0, 7); g.fillStyle = '#fcf7f4'; g.fill(); } return c; }
function drawMerchBanner() { const [c, g] = cv(1024, 220); g.fillStyle = '#d8202a'; g.fillRect(0, 0, 1024, 220); g.fillStyle = '#fbf8f0'; g.fillRect(0, 190, 1024, 30);
  outlined(g, 'COLLAB MERCH', 512, 72, 92, '#fbf8f0', INK, 0.0, 900); outlined(g, 'FERRARI x SEKUT', 512, 150, 64, '#ffd23a', INK, 0.0, 900); return c; }
function drawTee() { const [c, g] = cv(200, 220); g.clearRect(0, 0, 200, 220); g.beginPath(); g.moveTo(60, 10); g.quadraticCurveTo(100, 40, 140, 10); g.lineTo(196, 44); g.lineTo(172, 86); g.lineTo(150, 74); g.lineTo(150, 212); g.lineTo(50, 212); g.lineTo(50, 74); g.lineTo(28, 86); g.lineTo(4, 44); g.closePath();
  fillInk(g, '#d8202a', 6); shield(g, 100, 92, 0.7); outlined(g, 'SEKUT', 100, 160, 34, '#fbf8f0', INK, 0.0, 96); return c; }
function drawPriceBoard() { const [c, g] = cv(400, 260); rrect(g, 6, 6, 388, 248, 20); fillInk(g, '#ffd23a', 8); outlined(g, 'HARGA', 200, 70, 66, '#e2312b', INK, 0.0); outlined(g, 'TERJANGKAU', 200, 140, 62, '#e2312b', INK, 0.0, 360);
  outlined(g, 'Rp99RB', 200, 210, 56, '#2a2a30', INK, 0.0); return c; }
function drawMaranello() { const [c, g] = cv(1200, 240); g.fillStyle = '#1e1c24'; g.fillRect(0, 0, 1200, 240); g.fillStyle = '#1f9a4a'; g.fillRect(0, 200, 400, 40); g.fillStyle = '#ffffff'; g.fillRect(400, 200, 400, 40); g.fillStyle = '#e2312b'; g.fillRect(800, 200, 400, 40);
  outlined(g, 'MARANELLO', 600, 104, 150, '#ffd23a', INK, 0.0, 1100); return c; }
function drawFactory() { const [c, g] = cv(1024, 256); g.fillStyle = '#d8202a'; g.fillRect(0, 0, 1024, 256); g.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 0; x < 1024; x += 64) g.fillRect(x, 0, 4, 256);
  g.fillStyle = '#26303e'; for (let k = 0; k < 12; k++) g.fillRect(24 + k * 84, 150, 60, 70); g.fillStyle = 'rgba(160,200,255,.4)'; for (let k = 0; k < 12; k++) g.fillRect(30 + k * 84, 156, 20, 58);
  g.fillStyle = '#fbf8f0'; g.fillRect(0, 118, 1024, 12); shield(g, 512, 60, 1.1); return c; }
function drawGasShop() { const [c, g] = cv(1024, 300); g.fillStyle = '#e8e4dc'; g.fillRect(0, 0, 1024, 300); g.fillStyle = '#e2312b'; g.fillRect(0, 0, 1024, 54); outlined(g, 'MINIMARKET', 300, 30, 40, '#ffffff', INK, 0.0);
  const v = g.createLinearGradient(0, 70, 0, 300); v.addColorStop(0, '#fff6d8'); v.addColorStop(1, '#ffe8a8'); g.fillStyle = v; g.fillRect(30, 74, 964, 220);
  g.fillStyle = 'rgba(80,60,40,.28)'; for (let k = 0; k < 6; k++) { g.fillRect(60 + k * 160, 150, 120, 10); g.fillRect(60 + k * 160, 210, 120, 10); for (let j = 0; j < 6; j++) { g.fillStyle = ['#ff5f96', '#3fa8ff', '#ffd23a', '#2fae5a'][(j + k) % 4]; g.fillRect(64 + k * 160 + j * 19, 124, 14, 26); g.fillRect(64 + k * 160 + j * 19, 184, 14, 26); } g.fillStyle = 'rgba(80,60,40,.28)'; }
  g.fillStyle = '#2a2a30'; for (let x = 30; x < 1000; x += 160) g.fillRect(x, 74, 8, 220);
  rrect(g, 700, 84, 270, 56, 10); g.fillStyle = '#2a1a2a'; g.fill(); outlined(g, 'BUKA 24 JAM', 835, 113, 34, '#ff5f96', INK, 0.0, 250); return c; }
function drawSky(top: string, mid: string, bot: string, stars = false) { const [c, g] = cv(16, 512); const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, top); v.addColorStop(0.6, mid); v.addColorStop(1, bot); g.fillStyle = v; g.fillRect(0, 0, 16, 512);
  if (stars) for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(rnd() * 16, rnd() * 300, 1, 1); } return c; }
function drawCabinView() { const [c, g] = cv(512, 256); const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#d8ecff'); v.addColorStop(1, '#f4fbff'); g.fillStyle = v; g.fillRect(0, 0, 512, 256);
  g.filter = 'blur(10px)'; for (let k = 0; k < 9; k++) { g.fillStyle = ['#9ad08a', '#e8d8c0', '#bcd0e8', '#7ac06a'][k % 4]; g.fillRect(k * 60 - 20, 120 + (k % 3) * 20, 80, 160); } g.filter = 'none'; return c; }
function drawLeather() { const [c, g] = cv(256, 256); g.fillStyle = '#e8d8bc'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(120,96,60,.35)'; g.lineWidth = 3; for (let x = 32; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(120,96,60,.05)'; g.fillRect(rnd() * 256, rnd() * 256, 3, 3); } return c; }
function drawEpoxy() { const [c, g] = cv(256, 256); g.fillStyle = '#dfe2ea'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(80,90,110,.06)' : 'rgba(255,255,255,.2)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); } return c; }
function drawKerb() { const [c, g] = cv(256, 32); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e2312b'; g.fillRect(i * 32, 0, 32, 32); } return c; }

// ---------- FX cards ----------
function drawBurstCard(t: string, fill: string, burst: string, w = 760, h = 440, inner?: string, rot = -0.08) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  burstP(g, w, h); fillInk(g, burst, 12);
  if (inner) { g.save(); g.translate(w / 2, h / 2); g.scale(0.8, 0.78); g.translate(-w / 2, -h / 2); burstP(g, w, h); g.fillStyle = inner; g.fill(); g.restore(); }
  g.save(); g.translate(w / 2, h / 2); g.rotate(rot); g.font = `${fit(g, t, h * 0.34, w * 0.66)}px ${FONT}`; outlined(g, t, 0, 0, fit(g, t, h * 0.34, w * 0.66), fill, INK, 0.22); g.restore(); return c; }
function drawKejut() { const [c, g] = cv(1024, 1024); g.clearRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26; i++) { const a = i * (Math.PI * 2 / 26) + (rnd() - 0.5) * 0.12, r0 = 330 + rnd() * 70, r1 = 500 + rnd() * 30, wd = 0.018 + rnd() * 0.02;
    g.beginPath(); g.moveTo(512 + Math.cos(a) * r0, 512 + Math.sin(a) * r0); g.lineTo(512 + Math.cos(a - wd) * r1, 512 + Math.sin(a - wd) * r1); g.lineTo(512 + Math.cos(a + wd) * r1, 512 + Math.sin(a + wd) * r1); g.closePath();
    g.fillStyle = 'rgba(255,255,255,.92)'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(36,23,38,.4)'; g.stroke(); } return c; }
function drawRewind() { const [c, g] = cv(700, 240); g.clearRect(0, 0, 700, 240); rrect(g, 8, 8, 684, 224, 26); fillInk(g, '#1f3fd0', 10);
  for (let y = 20; y < 230; y += 10) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(14, y, 672, 3); }
  for (const x of [80, 170]) { g.beginPath(); g.moveTo(x + 60, 60); g.lineTo(x, 120); g.lineTo(x + 60, 180); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); }
  outlined(g, 'REWIND', 450, 124, 110, '#ffffff', INK, 0.0, 400); return c; }
function drawTag(t: string, bg: string, fg = '#ffffff', w = 700, h = 230) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.03); rrect(g, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, h * 0.22); fillInk(g, bg, 12);
  outlined(g, t, 0, 4, h * 0.46, fg, INK, 0.14, w * 0.86); g.restore(); return c; }
function drawPriceTag(t: string) { const [c, g] = cv(620, 420); g.clearRect(0, 0, 620, 420); g.save(); g.translate(310, 210); g.rotate(-0.12);
  g.beginPath(); g.moveTo(-270, -120); g.lineTo(170, -120); g.lineTo(280, 0); g.lineTo(170, 120); g.lineTo(-270, 120); g.closePath(); fillInk(g, '#ffd23a', 12);
  g.beginPath(); g.arc(190, 0, 22, 0, 7); g.fillStyle = '#ffffff'; g.fill(); ink(g, 8); outlined(g, t, -50, 4, 86, '#e2312b', INK, 0.12, 400); g.restore(); return c; }
function drawStamp(t: string, col: string, w = 900, h = 420, sub?: string) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.12);
  rrect(g, -w / 2 + 30, -h / 2 + 40, w - 60, h - 80, 30); g.lineWidth = 22; g.strokeStyle = col; g.stroke(); rrect(g, -w / 2 + 52, -h / 2 + 62, w - 104, h - 124, 20); g.lineWidth = 7; g.stroke();
  if (sub) { outlined(g, t, 0, -30, h * 0.3, col, INK, 0.0, w * 0.78); outlined(g, sub, 0, h * 0.2, h * 0.17, col, INK, 0.0, w * 0.78); } else outlined(g, t, 0, 6, h * 0.36, col, INK, 0.0, w * 0.78);
  for (let i = 0; i < 160; i++) { g.clearRect(-w / 2 + rnd() * w, -h / 2 + rnd() * h, 4 + rnd() * 6, 3 + rnd() * 4); } g.restore(); return c; }
function drawRibbon(t: string) { const [c, g] = cv(1400, 320); g.clearRect(0, 0, 1400, 320);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(700 + s * 560, 110); g.lineTo(700 + s * 690, 110); g.lineTo(700 + s * 640, 180); g.lineTo(700 + s * 690, 250); g.lineTo(700 + s * 560, 250); g.closePath(); fillInk(g, '#a81a20', 10); }
  g.beginPath(); g.moveTo(130, 70); g.quadraticCurveTo(700, 30, 1270, 70); g.lineTo(1270, 230); g.quadraticCurveTo(700, 190, 130, 230); g.closePath(); fillInk(g, '#e2312b', 12);
  outlined(g, t, 700, 142, 104, '#ffffff', INK, 0.14, 1080); return c; }
function drawPoof() { const [c, g] = cv(640, 500); g.clearRect(0, 0, 640, 500);
  for (const [x, y, r] of [[200, 280, 120], [330, 220, 150], [460, 280, 120], [270, 340, 110], [400, 350, 110], [320, 300, 130]] as [number, number, number][]) { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, '#f4f0ff', 10); }
  for (const [x, y, r] of [[200, 280, 110], [330, 220, 140], [460, 280, 110], [270, 340, 100], [400, 350, 100], [320, 300, 120]] as [number, number, number][]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#f4f0ff'; g.fill(); }
  outlined(g, 'POOF!', 330, 285, 118, '#7a3bd0', INK, 0.16); return c; }
function drawKtp() { const [c, g] = cv(860, 540); g.clearRect(0, 0, 860, 540); rrect(g, 10, 10, 840, 520, 36); const v = g.createLinearGradient(0, 0, 860, 540); v.addColorStop(0, '#4aa8ff'); v.addColorStop(1, '#1f5fd0'); g.fillStyle = v; g.fill(); ink(g, 12);
  outlined(g, 'KTP', 430, 80, 74, '#ffffff', INK, 0.0); rrect(g, 560, 140, 230, 300, 18); fillInk(g, '#f2f4ff', 6);
  g.beginPath(); g.arc(675, 250, 62, 0, 7); fillInk(g, '#fcf7f4', 6); g.fillStyle = '#1e1a26'; g.beginPath(); g.ellipse(675, 200, 64, 30, 0, Math.PI, 0); g.fill(); g.fillRect(612, 196, 128, 16);
  g.fillStyle = '#2a2a30'; g.fillRect(640, 236, 22, 8); g.fillRect(690, 236, 22, 8); g.beginPath(); g.arc(675, 300, 52, 0.2, Math.PI - 0.2); g.lineTo(675, 390); g.fillStyle = '#d8202a'; g.fill();
  for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(70, 160 + k * 52, 380 - (k % 3) * 60, 18); } outlined(g, 'NIK: 3171 2017 0027', 300, 480, 40, '#ffffff', INK, 0.0, 500); return c; }
function drawPeta() { const [c, g] = cv(1200, 750); g.clearRect(0, 0, 1200, 750); rrect(g, 10, 10, 1180, 730, 40); fillInk(g, '#7fd0ff', 12);
  const blob = (pts: [number, number][], col: string) => { g.beginPath(); pts.forEach(([x, y], i) => { if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); fillInk(g, col, 6); };
  blob([[380, 120], [520, 100], [600, 160], [560, 260], [480, 280], [420, 230], [360, 200]], '#8ad84a');                // Europe
  blob([[430, 300], [560, 290], [620, 380], [580, 560], [500, 640], [450, 520], [400, 400]], '#ffd23a');                // Africa
  blob([[620, 120], [900, 100], [1060, 180], [980, 300], [820, 330], [680, 280]], '#8ad84a');                           // Asia
  blob([[860, 430], [920, 410], [960, 440], [900, 460]], '#3fc8b8'); blob([[970, 450], [1040, 440], [1080, 470], [1000, 480]], '#3fc8b8'); blob([[930, 480], [990, 476], [1000, 500], [940, 504]], '#3fc8b8');   // Indonesia
  g.setLineDash([22, 16]); g.lineWidth = 9; g.strokeStyle = '#e2312b'; g.beginPath(); g.moveTo(950, 470); g.quadraticCurveTo(800, 120, 500, 200); g.stroke(); g.setLineDash([]);
  for (const [x, y, t] of [[950, 470, 'JAKARTA'], [500, 200, 'MARANELLO']] as [number, number, string][]) { g.beginPath(); g.arc(x, y, 20, 0, 7); fillInk(g, '#e2312b', 6); outlined(g, t, x, y + 54, 46, '#ffffff', INK, 0.2); }
  return c; }
function drawPlane() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.save(); g.translate(128, 128); g.rotate(-0.9);
  g.beginPath(); g.moveTo(0, -110); g.quadraticCurveTo(18, -90, 16, -20); g.lineTo(110, 30); g.lineTo(110, 52); g.lineTo(16, 28); g.lineTo(12, 80); g.lineTo(40, 104); g.lineTo(40, 118); g.lineTo(0, 108); g.lineTo(-40, 118); g.lineTo(-40, 104); g.lineTo(-12, 80); g.lineTo(-16, 28); g.lineTo(-110, 52); g.lineTo(-110, 30); g.lineTo(-16, -20); g.quadraticCurveTo(-18, -90, 0, -110); g.closePath();
  fillInk(g, '#ffffff', 9); g.fillStyle = '#e2312b'; g.fillRect(-6, 60, 12, 40); g.restore(); return c; }
function drawLike() { const [c, g] = cv(256, 230); g.clearRect(0, 0, 256, 230); heartP(g, 128, 130, 190); fillInk(g, '#ff3d6a', 12); g.beginPath(); g.ellipse(84, 84, 22, 12, -0.6, 0, 7); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(); return c; }
function drawBubble(t: string, col: string) { const [c, g] = cv(720, 380); g.clearRect(0, 0, 720, 380); g.beginPath(); g.ellipse(360, 160, 330, 140, 0, 0, 7); g.moveTo(170, 270); g.lineTo(120, 370); g.lineTo(260, 286); fillInk(g, '#ffffff', 12);
  g.beginPath(); g.ellipse(360, 160, 330, 140, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); outlined(g, t, 360, 166, 110, col, INK, 0.0, 560); return c; }
function drawGrafik() { const [c, g] = cv(1000, 800); g.clearRect(0, 0, 1000, 800); rrect(g, 10, 10, 980, 780, 40); fillInk(g, '#ffffff', 12);
  g.lineWidth = 8; g.strokeStyle = 'rgba(36,23,38,.3)'; g.beginPath(); g.moveTo(110, 120); g.lineTo(110, 640); g.lineTo(920, 640); g.stroke();
  [0.25, 0.4, 0.55, 0.8].forEach((h, i) => { g.beginPath(); g.rect(180 + i * 180, 640 - h * 480, 110, h * 480); fillInk(g, ['#ff9a8a', '#ff6a5a', '#e2312b', '#d8202a'][i], 8); });
  g.beginPath(); g.moveTo(170, 560); g.lineTo(420, 420); g.lineTo(560, 470); g.lineTo(820, 190); g.lineWidth = 34; g.strokeStyle = INK; g.stroke(); g.lineWidth = 22; g.strokeStyle = '#2fae5a'; g.stroke();
  g.beginPath(); g.moveTo(870, 130); g.lineTo(870, 260); g.lineTo(750, 160); g.closePath(); fillInk(g, '#2fae5a', 10);
  outlined(g, 'LEBIH BAIK!', 500, 730, 92, '#2fae5a', INK, 0.12, 860); return c; }
function drawSpark() { const [c, g] = cv(600, 400); g.clearRect(0, 0, 600, 400);
  for (let i = 0; i < 40; i++) { const a = -Math.PI * (0.05 + 0.9 * rnd()), r0 = 20 + rnd() * 30, r1 = 120 + rnd() * 170; g.beginPath(); g.moveTo(300 + Math.cos(a) * r0, 360 + Math.sin(a) * r0); g.lineTo(300 + Math.cos(a) * r1, 360 + Math.sin(a) * r1 * 0.7);
    g.lineWidth = 4 + rnd() * 6; g.strokeStyle = ['#fff6a8', '#ffd23a', '#ff8a3d', '#ffffff'][i % 4]; g.lineCap = 'round'; g.stroke(); }
  const v = g.createRadialGradient(300, 360, 0, 300, 360, 120); v.addColorStop(0, 'rgba(255,240,170,.95)'); v.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = v; g.fillRect(0, 0, 600, 400); return c; }
function drawStarFx() { const [c, g] = cv(128, 128); g.clearRect(0, 0, 128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,220,.95)'); v.addColorStop(0.3, 'rgba(255,240,160,.35)'); v.addColorStop(1, 'rgba(255,240,160,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#fffbe0'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 7 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); return c; }
function drawNama() { const [c, g] = cv(1200, 400); g.clearRect(0, 0, 1200, 400); g.save(); g.translate(600, 200); g.rotate(-0.04);
  g.beginPath(); g.moveTo(-560, -150); g.lineTo(580, -170); g.lineTo(560, 60); g.lineTo(-580, 70); g.closePath(); fillInk(g, '#d8202a', 14);
  g.beginPath(); g.moveTo(-420, 64); g.lineTo(420, 58); g.lineTo(400, 170); g.lineTo(-400, 176); g.closePath(); fillInk(g, '#ffd23a', 12);
  outlined(g, 'GOFAR HILMAN', 0, -50, 150, '#ffffff', INK, 0.14, 1060); outlined(g, 'SI BEDUL', 0, 118, 76, '#d8202a', INK, 0.0, 700); g.restore(); return c; }
function drawQ() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 112, 0, 7); fillInk(g, '#ffd23a', 12); outlined(g, '?', 128, 136, 170, '#ffffff', INK, 0.14); return c; }
function drawSpeed() { const [c, g] = cv(800, 250); g.clearRect(0, 0, 800, 250); for (let i = 0; i < 14; i++) { const y = 20 + i * 16, x0 = rnd() * 200, x1 = 500 + rnd() * 280; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.lineWidth = 4 + rnd() * 6; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineCap = 'round'; g.stroke(); } return c; }
function drawConf() { const [c, g] = cv(700, 500); g.clearRect(0, 0, 700, 500); for (let i = 0; i < 70; i++) { g.save(); g.translate(rnd() * 700, rnd() * 500); g.rotate(rnd() * 6); g.fillStyle = ['#e2312b', '#ffd23a', '#ffffff', '#2fae5a', '#3fa8ff', '#ff5f96'][i % 6]; g.fillRect(-10, -5, 20, 10); g.restore(); } return c; }
function drawCekrek() { const [c, g] = cv(800, 400); g.clearRect(0, 0, 800, 400); burstP(g, 800, 400, 12); fillInk(g, '#ffffff', 12); g.beginPath(); rrect(g, 90, 140, 170, 120, 20); fillInk(g, '#2a2a30', 8); g.beginPath(); g.arc(175, 200, 40, 0, 7); fillInk(g, '#7fd0ff', 8);
  outlined(g, 'CEKREK!', 500, 200, 120, '#e2312b', INK, 0.16, 460); return c; }

export type FerMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const fxm = (c: HTMLCanvasElement, top = true) => basic({map: clamp(c), transparent: true, depthWrite: false, depthTest: !top, side: THREE.DoubleSide});
  const card = (s: number, draw: () => HTMLCanvasElement, top = true) => fxm(hi(s, draw), top);
  const add = (c: HTMLCanvasElement) => new THREE.MeshBasicMaterial({map: clamp(c), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const plain = new Map<string, THREE.Material>(), memo = (k: string, mk: () => THREE.Material) => { if (!plain.has(k)) plain.set(k, mk()); return plain.get(k)!; };
  const wallT = tx(drawWall(), 2, 1);
  const decal = (c: HTMLCanvasElement) => toon({map: clamp(c), transparent: true, alphaTest: 0.35});
  const fx: Record<FxId, THREE.Material> = {
    isu: card(3, () => drawBurstCard('ISU WAPRES?!', '#ffffff', '#e2312b', 760, 440, '#ff5a4a')), kejut: card(1.5, drawKejut), rewind: card(3, drawRewind), harga: card(3, () => drawPriceTag('TERJANGKAU!')),
    ceper: card(3, () => drawStamp('CEPER!', '#e2312b', 900, 440)), gerakan: card(2.4, () => drawRibbon('GERAKAN CEPER DEWASA')), umur: card(3, () => drawBurstCard('SEMUA UMUR!', '#ffffff', '#2fae5a', 760, 440, '#4ad05a')),
    poof: card(2.6, drawPoof), ktp: card(2.6, drawKtp), dp: card(3, () => drawStamp('DP MODAL KTP', '#1f9a4a', 1000, 420)), peta: card(2, drawPeta), plane: card(3, drawPlane), like: card(3, drawLike),
    komen: card(3, () => drawBubble('GASS BANG!', '#e2312b')), komen2: card(3, () => drawBubble('SETUJU!!', '#1f5fd0')), tagBedul: card(3, () => drawTag('SI BEDUL', '#2f6fd0')),
    tagTP: card(3, () => drawTag('TEAM PRINCIPAL', '#d8202a', '#ffffff', 900, 240)), grafik: card(2.4, drawGrafik), sf27: card(3, () => drawStamp('SF-27', '#d8202a', 1000, 420, 'CEPER DEWASA')),
    spark: add(hi(2, drawSpark)), psst: card(3, () => drawBurstCard('PSSHH!', '#2f6fd0', '#e8f4ff', 760, 440, '#ffffff')), support: card(3, () => drawBurstCard('FULL SUPPORT!', '#ffffff', '#d8202a', 820, 440, '#ff4a3a')),
    murah: card(3, () => drawTag('HARGA TERJANGKAU!', '#ffd23a', '#e2312b', 1000, 260)), star: add(drawStarFx()), nama: card(2.4, drawNama), q: card(3, drawQ),
    tadaa: card(3, () => drawBurstCard('TARAAA!', '#ffffff', '#7a3bd0', 760, 440, '#9a5af0')), wuss: card(3, () => drawBurstCard('WUSSS!', '#ffffff', '#ff8a3d', 760, 420, '#ffb03a')),
    speed: card(2, drawSpeed), conf: card(2, drawConf), beras: card(3, () => drawTag('JUAL BERAS', '#2fae5a', '#ffffff', 800, 260)), cekrek: card(3, drawCekrek),
  };
  return {
    col: (c: string) => memo(c, () => toon({color: c})), gloss: (c: string) => memo('g' + c, () => toon({color: c}, 1)), glow: (c: string) => memo('e' + c, () => basic({color: c})),
    wall: (c: string) => memo('w' + c, () => toon({map: wallT, color: c})), door: (c: string) => memo('d' + c, () => toon({map: clamp(drawDoor(c))})),
    chrome: toon({color: '#e8ecf4'}, 1), chromeD: toon({color: '#a8b0bc'}, 1), rubber: toon({color: '#1c1b20'}), glass: toon({color: '#2a3650'}, 1), glassT: toon({color: '#bfe8ff', transparent: true, opacity: 0.32, depthWrite: false}),
    backdrop: toon({map: clamp(drawBackdrop())}), flagID: toon({map: clamp(drawFlagID()), side: THREE.DoubleSide}), flagRP: toon({map: clamp(drawFlagH(['#e2312b', '#fbf8f2'])), side: THREE.DoubleSide}),
    flagIT: toon({map: clamp(drawFlagH(['#1f9a4a', '#fbf8f2', '#e2312b'])), side: THREE.DoubleSide}), skirt: toon({map: tx(drawStripesV('#e2312b', '#ffffff'), 6, 1)}),
    program: toon({map: clamp(hi(1.5, drawProgram))}), bunting: toon({map: tx(drawBunting(), 1, 1), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide}),
    asphalt: toon({map: tx(drawAsphalt(), 40, 2)}), asphaltG: toon({map: tx(drawAsphalt(), 12, 4)}), concrete: toon({map: tx(drawConcrete(), 40, 1)}), field: toon({map: tx(drawGrass(), 14, 10)}), meadow: toon({map: tx(drawGrass(true), 30, 3)}),
    brick: toon({map: tx(drawBrick(true), 10, 8)}), cobble: toon({map: tx(drawCobble(), 30, 3)}), studioFloor: toon({map: tx(drawConcrete('#7a7e8a'), 4, 3)}),
    window: toon({map: clamp(drawWindow('#ff8fb0'))}), windowT: toon({map: clamp(drawWindow('#ffd23a'))}),
    kopSign0: toon({map: clamp(hi(1.4, () => drawKopSign('SEMBAKO • BERAS • MINYAK'))), transparent: true, alphaTest: 0.3}), kopSign1: toon({map: clamp(hi(1.4, () => drawKopSign('JUALAN VELG MOBIL DAN BAN'))), transparent: true, alphaTest: 0.3}),
    kopL0: toon({map: clamp(drawKopBoard(['Beras Murah', 'Minyak', 'Gula Pasir', 'Telur']))}), kopR0: toon({map: clamp(drawKopBoard(['Harga Pas', 'Untuk Warga', 'Tiap Hari', 'Buka Pagi']))}),
    kopL1: toon({map: clamp(drawKopBoard(['Velg Racing', 'Ban Mobil', 'Spooring', 'Servis']))}), kopR1: toon({map: clamp(drawKopBoard(['DP Modal KTP', 'Ceper Siap', 'Untuk Warga', 'Cicilan']))}),
    sack: toon({map: clamp(drawSack())}), tile: toon({map: tx(drawConcrete('#f4f4f6'), 4, 3)}),
    plateRI: toon({map: clamp(drawPlate('INDONESIA 2', '#d8202a', '#ffffff'))}), plateB: toon({map: clamp(drawPlate('B 2717 DL', '#1e1c24', '#ffffff'))}), plateIT: toon({map: clamp(drawPlate('SF 27', '#fbf8f0', '#1e1c24'))}),
    grille: toon({map: clamp(drawGrille())}), vanSide: decal(hi(1.4, drawVanSide)),
    num16: decal(drawNumber('16')), sfText: decal(drawLiveryText('SF-27', '#d8202a')), sekutText: decal(drawLiveryText('SEKUTDERIA', '#fbf8f0', 768, 96)), shieldT: decal(drawShieldTex()),
    rahayu: decal(drawLiveryText('RAHAYU', '#ffffff', 512, 80)),
    sekutBanner: toon({map: clamp(hi(1.2, drawSekutBanner))}), screens: [0, 1, 2, 3].map((i) => basic({map: clamp(drawTelemetry(i))})), blueprint: toon({map: clamp(hi(1.4, drawBlueprint))}),
    crowd: toon({map: tx(drawCrowd(), 4, 1)}), merchBanner: toon({map: clamp(hi(1.4, drawMerchBanner))}), tee: decal(drawTee()), price: toon({map: clamp(drawPriceBoard())}), epoxy: toon({map: tx(drawEpoxy(), 4, 3)}),
    kerb: toon({map: tx(drawKerb(), 30, 1)}), maranello: toon({map: clamp(hi(1.4, drawMaranello))}), factory: toon({map: tx(drawFactory(), 2, 1)}), gasShop: basic({map: clamp(hi(1.3, drawGasShop))}),
    sky: basic({map: clamp(drawSky('#3f8fe8', '#8ccaf8', '#e8f6ff')), side: THREE.BackSide, depthWrite: false}), skyN: basic({map: clamp(drawSky('#06081a', '#141a3a', '#2a2a50', true)), side: THREE.BackSide, depthWrite: false}),
    cabView: basic({map: clamp(drawCabinView())}), leather: toon({map: tx(drawLeather(), 2, 1)}), leatherB: basic({map: tx(drawLeather(), 2, 1), color: '#a8344a'}), trimB: basic({color: '#e4d8c4'}), cloth: toon({color: '#c81e22'}, 1),
    fx,
  };
}
export const useFerrariMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number}> = ({p, r, h, m, rr, r3, seg = 16}) => (
  <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rr ?? r, r, h, seg]} /></mesh>);
const Ball: React.FC<{p: V3; r: number; m: THREE.Material; s?: V3}> = ({p, r, m, s}) => (
  <mesh position={p} scale={s ? [s[0] * r, s[1] * r, s[2] * r] : [r, r, r]} material={m} castShadow receiveShadow><sphereGeometry args={[1, 20, 14]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number}> = ({p, s, m, r, ro}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow renderOrder={ro}><planeGeometry args={s} /></mesh>);
const Cone: React.FC<{p: V3; r: number; h: number; m: THREE.Material; r3?: V3; seg?: number}> = ({p, r, h, m, r3, seg = 8}) => (
  <mesh position={p} rotation={r3} material={m} castShadow><coneGeometry args={[r, h, seg]} /></mesh>);
const Ext: React.FC<{pts: [number, number][]; w: number; m: THREE.Material; p?: V3}> = ({pts, w, m, p}) => {
  const key = pts.map((q) => q.join(',')).join(';');
  const geo = useMemo(() => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: w, bevelEnabled: false}); g.translate(0, 0, -w / 2); return g; }, [key, w]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={geo} material={m} position={p} castShadow receiveShadow />;
};
const UP = new THREE.Vector3(0, 1, 0);
const Rod: React.FC<{a: V3; b: V3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), e = new THREE.Euler().setFromQuaternion(q);
  return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={e} material={m} castShadow><cylinderGeometry args={[r, r, L, 6]} /></mesh>;
};
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);

// ---------- wheels + rims ----------
type RimKind = 'chrome' | 'f1' | 'black' | 'steel';
/** a wheel at the hub (axis = local z), side = +1 / -1 (which face shows the rim), camber = tilt about x (rad), spin = roll angle */
const Wheel: React.FC<{m: FerMats; p: V3; r: number; w: number; rim: RimKind; side: number; camber?: number; spin?: number; stretch?: boolean}> = ({m, p, r, w, rim, side, camber = 0, spin = 0, stretch}) => {
  const t = stretch ? r * 0.13 : r * (rim === 'f1' ? 0.3 : 0.24), rr = r - t * 1.6, face = side * w * 0.42;
  return (<group position={p} rotation={[camber, 0, 0]}><group rotation={[0, 0, -spin]}>
    <mesh material={m.rubber} scale={[1, 1, w / (2 * t)]} castShadow><torusGeometry args={[r - t, t, 10, 28]} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={rim === 'chrome' ? m.col('#3a3e4a') : rim === 'steel' ? m.col('#6a6e78') : m.col('#1e1e24')}><cylinderGeometry args={[rr, rr, w * 0.5, 24]} /></mesh>
    {rim === 'f1' && <mesh position={[0, 0, face * 1.02]} material={m.col('#ffd23a')}><ringGeometry args={[r - t * 0.6, r - t * 0.35, 28]} /></mesh>}
    {(rim === 'chrome' || rim === 'black') && <mesh position={[0, 0, face]} material={m.chrome}><torusGeometry args={[rr, rr * 0.07, 6, 28]} /></mesh>}
    <group position={[0, 0, face * (rim === 'chrome' ? 0.7 : 0.9)]}>
      {Array.from({length: rim === 'chrome' ? 10 : rim === 'steel' ? 0 : 6}, (_, k) => <mesh key={k} rotation={[0, 0, (k * Math.PI * 2) / (rim === 'chrome' ? 10 : 6)]} position={[0, 0, 0]} material={rim === 'chrome' ? m.chrome : rim === 'black' ? m.col('#3a3a44') : m.col('#3a3a44')}>
        <boxGeometry args={[rr * 1.9, rr * (rim === 'chrome' ? 0.11 : 0.18), w * 0.06]} /></mesh>)}
      {rim === 'chrome' && Array.from({length: 10}, (_, k) => <mesh key={'x' + k} rotation={[0, 0, (k * Math.PI * 2) / 10 + Math.PI / 10]} material={m.chromeD}><boxGeometry args={[rr * 1.2, rr * 0.06, w * 0.05]} /></mesh>)}
      {rim === 'steel' && <mesh rotation={[Math.PI / 2, 0, 0]} material={m.col('#d8dce4')}><cylinderGeometry args={[rr * 0.92, rr * 0.92, 0.02, 20]} /></mesh>}
      {rim === 'steel' && Array.from({length: 4}, (_, k) => <mesh key={'h' + k} position={[Math.cos(k * Math.PI / 2) * rr * 0.5, Math.sin(k * Math.PI / 2) * rr * 0.5, side * 0.012]} rotation={[Math.PI / 2, 0, 0]} material={m.col('#3a3e48')}><cylinderGeometry args={[rr * 0.12, rr * 0.12, 0.02, 10]} /></mesh>)}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={rim === 'f1' ? m.col('#ffd23a') : m.chrome}><cylinderGeometry args={[rr * 0.2, rr * 0.2, w * 0.1, 12]} /></mesh>
    </group>
  </group></group>);
};
/** a loose rim (chrome multi-spoke) standing on its edge or lying on a rack: p = centre, ry yaw, rx tilt */
export const Rim: React.FC<{m: FerMats; r: RimP}> = ({m, r}) => {
  const s = r.s ?? 1, R = 0.26 * s, col = r.col ? m.gloss(r.col) : m.chrome;
  return (<group position={r.p} rotation={[r.rx ?? 0, r.ry ?? 0, 0]}>
    <mesh material={m.chromeD} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[R, R, 0.14 * s, 22]} /></mesh>
    <mesh position={[0, 0, 0.072 * s]} material={col}><torusGeometry args={[R, R * 0.08, 6, 24]} /></mesh>
    {Array.from({length: 10}, (_, k) => <mesh key={k} position={[0, 0, 0.04 * s]} rotation={[0, 0, (k * Math.PI) / 5]} material={col}><boxGeometry args={[R * 1.85, R * 0.11, 0.02 * s]} /></mesh>)}
    <mesh position={[0, 0, 0.05 * s]} rotation={[Math.PI / 2, 0, 0]} material={m.col('#d8202a')}><cylinderGeometry args={[R * 0.18, R * 0.18, 0.03 * s, 12]} /></mesh>
  </group>);
};

// ---------- vehicles ----------
/** Ferrari-style F1 car, nose toward local +x. low 0..1 = slammed, chrome = deep-dish rims, cover 0..1 = the red cover sheet */
export const SF27: React.FC<{m: FerMats; v: VehP}> = ({m, v}) => {
  const low = v.low ?? 0, ch = !!v.chrome, drop = 0.075 * low, cam = 0.2 * low, spin = v.spin ?? 0;
  const red = m.gloss('#d8202a'), white = m.gloss('#fbf8f0'), carbon = m.col('#1e1d24');
  const W = (x: number, z: number, r: number, w: number) => <Wheel key={x + ':' + z} m={m} p={[x, r, z]} r={r} w={w} rim={ch ? 'chrome' : 'f1'} side={Math.sign(z)} camber={-Math.sign(z) * cam} spin={spin} stretch={ch} />;
  const y = (q: number) => q - drop;
  const arms = (x: number, z: number, r: number) => [<Rod key={'u' + x + z} a={[x - 0.08, y(0.34), Math.sign(z) * 0.24]} b={[x, r + 0.06, z - Math.sign(z) * 0.1]} r={0.014} m={carbon} />,
    <Rod key={'l' + x + z} a={[x + 0.08, y(0.16), Math.sign(z) * 0.3]} b={[x, r - 0.08, z - Math.sign(z) * 0.1]} r={0.014} m={carbon} />];
  const cov = v.cover ?? 0;
  return (<group position={v.p} rotation={[0, v.ry, 0]}>
    {W(1.35, 0.72, 0.31, 0.3)}{W(1.35, -0.72, 0.31, 0.3)}{W(-1.42, 0.72, 0.34, 0.4)}{W(-1.42, -0.72, 0.34, 0.4)}
    {arms(1.35, 0.72, 0.31)}{arms(1.35, -0.72, 0.31)}{arms(-1.42, 0.72, 0.34)}{arms(-1.42, -0.72, 0.34)}
    <group position={[0, -drop, 0]}>
      <Box p={[-0.3, 0.09, 0]} s={[3.0, 0.04, 1.3]} m={carbon} />
      <Ext pts={[[1.05, 0.12], [1.05, 0.42], [0.6, 0.5], [0.12, 0.53], [-0.05, 0.56], [-0.25, 0.12]]} w={0.52} m={red} />
      <Ext pts={[[2.05, 0.15], [2.05, 0.21], [1.5, 0.32], [1.05, 0.42], [1.05, 0.13]]} w={0.28} m={red} />
      <Ext pts={[[-0.05, 0.56], [-0.12, 0.8], [-0.36, 0.8], [-1.2, 0.5], [-1.75, 0.36], [-1.75, 0.14], [-0.25, 0.14]]} w={0.46} m={white} />
      <Box p={[-0.17, 0.74, 0]} s={[0.06, 0.1, 0.2]} m={carbon} />
      <Ext pts={[[0.62, 0.14], [0.62, 0.4], [0.42, 0.45], [-0.6, 0.36], [-1.25, 0.2], [-1.25, 0.14]]} w={1.14} m={red} />
      {[-1, 1].map((s) => <group key={s}>
        <Box p={[0.625, 0.32, s * 0.42]} s={[0.02, 0.1, 0.22]} m={carbon} cast={false} />
        <mesh position={[-0.25, 0.29, s * 0.572]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} material={m.sekutText}><planeGeometry args={[0.85, 0.11]} /></mesh>
        <mesh position={[-0.82, 0.48, s * 0.232]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} material={m.sfText}><planeGeometry args={[0.5, 0.1]} /></mesh>
        <mesh position={[1.62, 0.24, s * 0.142]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} material={m.shieldT}><planeGeometry args={[0.1, 0.125]} /></mesh>
        <Box p={[0.62, 0.58, s * 0.34]} s={[0.07, 0.045, 0.11]} m={red} /><Rod a={[0.6, 0.5, s * 0.2]} b={[0.62, 0.57, s * 0.3]} r={0.01} m={carbon} />
        <Box p={[1.95, 0.13, s * 0.78]} s={[0.42, 0.15, 0.02]} m={red} />
        <Box p={[1.88, 0.125, s * 0.45]} s={[0.22, 0.02, 0.6]} r={[0, 0, 0.26]} m={white} />
        <Box p={[-1.86, 0.62, s * 0.47]} s={[0.42, 0.44, 0.025]} m={red} />
      </group>)}
      <mesh position={[1.58, 0.29, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2 + 0.0]} material={m.num16}><planeGeometry args={[0.14, 0.14]} /></mesh>
      <Box p={[0.36, 0.535, 0]} s={[0.5, 0.025, 0.34]} m={carbon} cast={false} />
      <Box p={[0.1, 0.57, 0]} s={[0.1, 0.06, 0.44]} m={red} />
      <mesh position={[0.26, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.2, 1, 1]} material={m.col('#3a3a44')}><torusGeometry args={[0.2, 0.02, 6, 24]} /></mesh>
      <Rod a={[0.56, 0.5, 0]} b={[0.48, 0.7, 0]} r={0.022} m={m.col('#3a3a44')} />
      {[-1, 1].map((s) => <Rod key={'h' + s} a={[0.02, 0.56, s * 0.17]} b={[0.04, 0.7, s * 0.18]} r={0.02} m={m.col('#3a3a44')} />)}
      <Box p={[1.95, 0.08, 0]} s={[0.34, 0.025, 1.56]} m={red} />
      <Box p={[-1.86, 0.74, 0]} s={[0.3, 0.035, 0.94]} m={red} />
      <Box p={[-1.93, 0.83, 0]} s={[0.2, 0.03, 0.94]} r={[0, 0, -0.3]} m={white} />
      <Box p={[-1.8, 0.4, 0]} s={[0.22, 0.02, 0.6]} m={carbon} /><Box p={[-1.74, 0.55, 0]} s={[0.08, 0.36, 0.04]} m={carbon} />
      <Box p={[-1.99, 0.42, 0]} s={[0.02, 0.05, 0.1]} m={m.glow('#ff2a2a')} cast={false} />
      <Ext pts={[[-0.36, 0.8], [-1.72, 0.7], [-1.72, 0.44], [-1.2, 0.5]]} w={0.02} m={white} />
      {v.driver && <group><Ball p={[0.24, 0.64, 0]} r={0.12} m={m.gloss('#ffd23a')} /><Box p={[0.33, 0.65, 0]} s={[0.06, 0.06, 0.18]} m={m.gloss('#1e2a44')} /><Box p={[0.22, 0.72, 0]} s={[0.2, 0.02, 0.2]} m={m.gloss('#d8202a')} /></group>}
    </group>
    {cov > 0.01 && <group position={[(1 - cov) * -2.6, 0.48 + (1 - cov) * 0.9, 0]} rotation={[0, 0, (1 - cov) * 0.7]} scale={[0.4 + 0.6 * cov, Math.max(0.15, cov), 0.6 + 0.4 * cov]}>
      <Ball p={[0, 0, 0]} r={1} s={[2.25, 0.46, 0.92]} m={m.cloth} />
      <Box p={[0, -0.32, 0]} s={[4.3, 0.36, 1.66]} m={m.cloth} /></group>}
  </group>);
};
/** white boxy 4x4 ("Maung"), nose +x: INDONESIA 2 plate, roof box, chrome deep-dish rims; low = slammed */
export const Maung: React.FC<{m: FerMats; v: VehP}> = ({m, v}) => {
  const low = v.low ?? 0, drop = 0.14 * low, cam = 0.16 * low, wh = m.gloss('#f6f6f2'), spin = v.spin ?? 0;
  return (<group position={v.p} rotation={[0, v.ry, 0]}>
    {[[1.15, 0.74], [1.15, -0.74], [-1.15, 0.74], [-1.15, -0.74]].map(([x, z]) => <Wheel key={x + ':' + z} m={m} p={[x, 0.36, z]} r={0.36} w={0.32} rim="chrome" side={Math.sign(z)} camber={-Math.sign(z) * cam} spin={spin} stretch={low > 0.5} />)}
    <group position={[0, -drop, 0]}>
      <Box p={[0, 0.66, 0]} s={[3.3, 0.56, 1.5]} m={wh} />
      {[-1, 1].map((s) => <group key={s}>{[1.15, -1.15].map((x) => <Box key={x} p={[x, 0.82, s * 0.79]} s={[0.98, 0.2, 0.12]} m={wh} />)}
        <Box p={[0, 0.42, s * 0.765]} s={[1.7, 0.08, 0.04]} m={m.col('#2a2a30')} />
        <Box p={[0.6, 1.12, s * 0.8]} s={[0.12, 0.1, 0.06]} m={wh} />
        <Box p={[1.66, 0.86, s * 0.5]} s={[0.02, 0.06, 0.3]} m={m.glow('#e8f6ff')} cast={false} />
        <Box p={[-1.66, 0.84, s * 0.6]} s={[0.02, 0.14, 0.14]} m={m.glow('#ff3030')} cast={false} /></group>)}
      <Box p={[1.25, 0.96, 0]} s={[0.85, 0.06, 1.46]} m={wh} />
      <Box p={[-0.4, 1.24, 0]} s={[2.32, 0.36, 1.44]} m={m.glass} />
      <Box p={[-0.4, 1.46, 0]} s={[2.32, 0.1, 1.44]} m={wh} />
      {[0.72, -0.25, -1.52].map((x) => <Box key={x} p={[x, 1.24, 0]} s={[0.1, 0.38, 1.46]} m={wh} />)}
      <Box p={[0.74, 1.24, 0]} s={[0.05, 0.42, 1.3]} r={[0, 0, 0.35]} m={m.glass} />
      <mesh position={[1.656, 0.7, 0]} rotation={[0, Math.PI / 2, 0]} material={m.grille}><planeGeometry args={[1.2, 0.42]} /></mesh>
      <Box p={[1.7, 0.42, 0]} s={[0.12, 0.16, 1.52]} m={m.col('#3a3a44')} />
      <mesh position={[1.762, 0.42, 0]} rotation={[0, Math.PI / 2, 0]} material={m.plateRI}><planeGeometry args={[0.5, 0.135]} /></mesh>
      {[-1, 1].map((s) => <Box key={'rr' + s} p={[-0.4, 1.54, s * 0.6]} s={[2.0, 0.04, 0.04]} m={m.col('#2a2a30')} />)}
      <Box p={[-0.5, 1.68, 0]} s={[1.7, 0.2, 0.95]} m={m.gloss('#1e1e24')} /><Box p={[-0.5, 1.79, 0]} s={[1.6, 0.04, 0.85]} m={m.gloss('#3a3a44')} />
      {[[1.15, 1], [1.15, -1], [-1.15, 1], [-1.15, -1]].map(([x, s]) => <Box key={'fl' + x + s} p={[x, 0.74, s * 0.8]} s={[1.02, 0.1, 0.1]} m={m.col('#2a2a30')} />)}
      {[-1, 1].map((s) => <mesh key={'hl' + s} position={[1.657, 0.86, s * 0.6]} rotation={[0, Math.PI / 2, 0]} material={m.glow('#fff6d8')}><circleGeometry args={[0.09, 18]} /></mesh>)}
    </group>
  </group>);
};
/** white panel van with the nutrition-programme livery, nose +x; black deep-dish rims with a chrome lip */
export const Van: React.FC<{m: FerMats; v: VehP}> = ({m, v}) => {
  const low = v.low ?? 0, drop = 0.12 * low, cam = 0.14 * low, wh = m.gloss('#f8f8f4'), spin = v.spin ?? 0;
  return (<group position={v.p} rotation={[0, v.ry, 0]}>
    {[[1.05, 0.68], [1.05, -0.68], [-1.15, 0.68], [-1.15, -0.68]].map(([x, z]) => <Wheel key={x + ':' + z} m={m} p={[x, 0.3, z]} r={0.3} w={0.26} rim="black" side={Math.sign(z)} camber={-Math.sign(z) * cam} spin={spin} stretch={low > 0.5} />)}
    <group position={[0, -drop, 0]}>
      <Box p={[-0.2, 0.96, 0]} s={[3.1, 1.22, 1.46]} m={wh} />
      <Box p={[1.5, 0.64, 0]} s={[0.32, 0.62, 1.44]} m={wh} />
      <Ext pts={[[1.3, 0.92], [1.64, 0.92], [1.32, 1.56], [1.3, 1.56]]} w={1.44} m={wh} />
      <Box p={[1.49, 1.25, 0]} s={[0.02, 0.62, 1.3]} r={[0, 0, 0.464]} m={m.glass} />
      {[-1, 1].map((s) => <group key={s}>
        <Box p={[1.02, 1.26, s * 0.735]} s={[0.58, 0.4, 0.01]} m={m.glass} cast={false} />
        <mesh position={[-0.4, 0.95, s * 0.733]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} material={m.vanSide}><planeGeometry args={[2.5, 0.96]} /></mesh>
        <Box p={[1.66, 0.78, s * 0.5]} s={[0.02, 0.1, 0.32]} m={m.glow('#e8f6ff')} cast={false} />
        <Box p={[0.66, 0.96, s * 0.732]} s={[0.012, 1.1, 0.01]} m={m.col('#c8ccd4')} cast={false} />
        <Box p={[1.2, 1.06, s * 0.78]} s={[0.1, 0.12, 0.06]} m={m.col('#2a2a30')} /></group>)}
      <Box p={[1.67, 0.56, 0]} s={[0.02, 0.18, 0.8]} m={m.col('#2a2a30')} cast={false} />
      <Box p={[1.69, 0.36, 0]} s={[0.08, 0.12, 1.48]} m={m.col('#2a2a30')} />
      <mesh position={[1.735, 0.36, 0]} rotation={[0, Math.PI / 2, 0]} material={m.plateB}><planeGeometry args={[0.44, 0.12]} /></mesh>
    </group>
  </group>);
};
/** boxy 80s hatchback, nose +x: col (default yellow), roof = white roof panel + sunroof, chrome = slammed showroom spec */
export const Hatch: React.FC<{m: FerMats; v: VehP}> = ({m, v}) => {
  const low = v.low ?? 0, drop = 0.08 * low, cam = 0.15 * low, body = m.gloss(v.col ?? '#ffcf1a'), spin = v.spin ?? 0, ch = !!v.chrome, tk = v.open ? (v.tall ?? 1) : 1;
  return (<group position={v.p} rotation={[0, v.ry, 0]}>
    {[[0.95, 0.6], [0.95, -0.6], [-0.95, 0.6], [-0.95, -0.6]].map(([x, z]) => <Wheel key={x + ':' + z} m={m} p={[x, 0.27, z]} r={0.27} w={0.2} rim={ch ? 'chrome' : 'steel'} side={Math.sign(z)} camber={-Math.sign(z) * cam} spin={spin} stretch={ch && low > 0.5} />)}
    <group position={[0, -drop, 0]}>
      <Box p={[0, 0.5, 0]} s={[2.8, 0.42, 1.3]} m={body} />
      <group position={[0, 0.7, 0]} scale={[1, tk, 1]}><group position={[0, -0.7, 0]}>{/* open cabin can be taller (v.tall) so a seated toon's hair clears the roof */}
      {!v.open ? <><Ext pts={[[0.62, 0.7], [0.12, 1.08], [-0.95, 1.1], [-1.32, 0.71]]} w={1.18} m={body} />
      <Ext pts={[[0.54, 0.75], [0.15, 1.03], [-0.9, 1.05], [-1.24, 0.76]]} w={1.2} m={m.glass} /></>
      : <group>{/* open cabin: roof, A / C pillars, see-through windscreens, closed rear side glass, dark seats */}
        <Box p={[-0.42, 1.085, 0]} s={[1.1, 0.05, 1.18]} m={body} />
        <Box p={[0.37, 0.89, 0]} s={[0.63, 0.015, 1.08]} r={[0, 0, -0.65]} m={m.glassT} cast={false} />
        <Box p={[-1.135, 0.905, 0]} s={[0.54, 0.015, 1.08]} r={[0, 0, 0.81]} m={m.glassT} cast={false} />
        {[-1, 1].map((sd) => <group key={sd}>
          <Box p={[0.37, 0.89, sd * 0.565]} s={[0.66, 0.06, 0.05]} r={[0, 0, -0.65]} m={body} />
          <Box p={[-1.135, 0.905, sd * 0.565]} s={[0.56, 0.06, 0.05]} r={[0, 0, 0.81]} m={body} />
          <Box p={[-0.62, 0.9, sd * 0.575]} s={[0.66, 0.36, 0.03]} m={m.glass} />
          <Box p={[-1.0, 0.9, sd * 0.57]} s={[0.12, 0.38, 0.05]} m={body} /></group>)}
        <Box p={[-0.05, 0.52, 0]} s={[0.36, 0.1, 1.0]} m={m.col('#3a2a24')} /><Box p={[-0.24, 0.78, 0]} s={[0.08, 0.5, 1.0]} m={m.col('#3a2a24')} />
        <Box p={[0.52, 0.72, 0]} s={[0.22, 0.12, 1.14]} m={m.col('#2a2830')} /></group>}
      <Box p={[-0.2, 0.9, 0]} s={[0.08, 0.34, 1.22]} m={body} />
      <Box p={[0.38, 0.895, 0]} s={[0.02, 0.5, 1.08]} r={[0, 0, 0.92]} m={m.glass} />
      {v.roof && <group><Box p={[-0.42, 1.115, 0]} s={[1.0, 0.03, 1.0]} m={m.gloss('#fbf8f0')} /><Box p={[-0.02, 1.12, 0]} s={[0.38, 0.025, 0.8]} m={m.col('#1e1c22')} /></group>}</group></group>
      <Box p={[1.02, 0.715, 0]} s={[0.36, 0.02, 0.5]} m={m.col('#1e1c22')} />
      <Box p={[1.405, 0.55, 0]} s={[0.02, 0.18, 1.0]} m={m.col('#1e1c22')} cast={false} />
      {[-1, 1].map((s) => <group key={s}>
        <mesh position={[1.415, 0.55, s * 0.46]} rotation={[0, Math.PI / 2, 0]} material={m.glow('#fff6d8')}><circleGeometry args={[0.075, 18]} /></mesh>
        <Box p={[-1.405, 0.6, s * 0.48]} s={[0.02, 0.12, 0.2]} m={m.glow('#ff3030')} cast={false} />
        {!v.open && <Box p={[0.45, 0.86, s * 0.66]} s={[0.08, 0.06, 0.06]} m={m.col('#1e1c22')} />}</group>)}
      <Box p={[1.43, 0.34, 0]} s={[0.06, 0.08, 1.32]} m={m.col('#1e1c22')} /><Box p={[-1.43, 0.34, 0]} s={[0.06, 0.08, 1.32]} m={m.col('#1e1c22')} />
      <mesh position={[1.465, 0.34, 0]} rotation={[0, Math.PI / 2, 0]} material={m.plateB}><planeGeometry args={[0.4, 0.11]} /></mesh>
      {v.sticker !== undefined && <mesh position={[0.21, 1.0, 0]} rotation={[0, Math.PI / 2, -0.92 + Math.PI / 2 - Math.PI / 2]} material={m.rahayu}><planeGeometry args={[0.6, 0.09]} /></mesh>}
    </group>
  </group>);
};
const Vehicle: React.FC<{m: FerMats; v: VehP}> = ({m, v}) => v.kind === 'sf27' ? <SF27 m={m} v={v} /> : v.kind === 'maung' ? <Maung m={m} v={v} /> : v.kind === 'van' ? <Van m={m} v={v} /> : <Hatch m={m} v={v} />;

// ---------- small pieces ----------
const Sky: React.FC<{m: THREE.Material; cam: THREE.Vector3}> = ({m, cam}) => <mesh material={m} position={[cam.x, -2, cam.z]} renderOrder={-30}><sphereGeometry args={[300, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2 + 0.1]} /></mesh>;
const Tree: React.FC<{m: FerMats; p: V3; s?: number; poplar?: boolean}> = ({m, p, s = 1, poplar}) => poplar
  ? <group position={p} scale={s}><Cyl p={[0, 0.8, 0]} r={0.1} h={1.6} m={m.col('#7a4a2a')} /><Cone p={[0, 3.6, 0]} r={0.75} h={5.4} m={m.col('#2f8a3a')} seg={10} /><Cone p={[0.1, 4.2, 0.1]} r={0.5} h={3.6} m={m.col('#3fae4a')} seg={10} /></group>
  : <group position={p} scale={s}><Cyl p={[0, 1.0, 0]} r={0.14} h={2.0} m={m.col('#8a5a2a')} /><Ball p={[0, 2.5, 0]} r={1.1} m={m.col('#2fae4a')} s={[1, 0.9, 1]} /><Ball p={[0.4, 3.0, 0.2]} r={0.7} m={m.col('#4ad05a')} /></group>;
const FlagPole: React.FC<{m: FerMats; p: V3; mat: THREE.Material; f: number; h?: number}> = ({m, p, mat, f, h = 4.5}) => (<group position={p}>
  <Cyl p={[0, h / 2, 0]} r={0.04} h={h} m={m.col('#e8e8ee')} seg={8} /><Ball p={[0, h + 0.05, 0]} r={0.07} m={m.gloss('#f2c230')} />
  {[0, 1, 2, 3].map((k) => <mesh key={k} position={[0.2 + k * 0.3, h - 0.42, Math.sin(f * 0.15 + k * 1.3) * 0.08]} rotation={[0, Math.sin(f * 0.15 + k * 1.3 + 0.6) * 0.3, 0]} material={mat}>
    <planeGeometry args={[0.31, 0.8]} /></mesh>)}</group>);
const House: React.FC<{m: FerMats; x: number; col: string; i: number}> = ({m, x, col, i}) => {
  const z = HOUSE_Z, D = 4, h = 2.8, w = 5.2, door = i % 2 ? 1.0 : -1.0;
  return (<group>
    <Box p={[x, h / 2, z - D / 2]} s={[w - 0.1, h, D]} m={m.wall(col)} />
    <mesh position={[x, h + 0.55, z - D / 2]} rotation={[0, 0, 0]} material={m.col(i % 3 ? '#c8482a' : '#a83a2a')} castShadow><cylinderGeometry args={[0.01, (D + 1.2) / 2, 1.1, 4, 1]} /></mesh>
    <Box p={[x, h + 0.2, z - D / 2]} s={[w + 0.3, 0.6, D + 1.2]} m={m.col(i % 3 ? '#c8482a' : '#a83a2a')} />
    <Box p={[x + door, 1.04, z + 0.01]} s={[1.06, 2.1, 0.04]} m={m.col('#2a1d1a')} cast={false} />
    <mesh position={[x + door, 1.03, z + 0.04]} material={m.door(['#2f6fd0', '#e86a2a', '#2fae5a', '#7a3bd0'][i % 4])}><planeGeometry args={[0.9, 2.0]} /></mesh>
    <mesh position={[x - door * 1.1, 1.5, z + 0.04]} material={i % 2 ? m.window : m.windowT}><planeGeometry args={[1.2, 0.9]} /></mesh>
    <Box p={[x, 0.15, z + 0.4]} s={[w, 0.3, 0.8]} m={m.col('#e8e2d6')} />
  </group>);
};
const Bunting: React.FC<{m: FerMats; a: V3; len: number; ry?: number}> = ({m, a, len, ry = 0}) => (<group position={a} rotation={[0, ry, 0]}>
  {Array.from({length: Math.ceil(len / 1.6)}, (_, i) => <mesh key={i} position={[i * 1.6 + 0.8, -0.2, 0]} material={m.bunting}><planeGeometry args={[1.6, 0.3]} /></mesh>)}</group>);

// ---------- locations ----------
const Portrait: React.FC<{m: FerMats; f: number}> = ({m}) => (<group>
  <Plane p={[PX, 0, 0]} s={[14, 10]} m={m.studioFloor} r={FLOOR} />
  <Plane p={[PX, 2.4, -1.8]} s={[12, 5.6]} m={m.backdrop} />
  <group position={[PX - 0.95, 0, -1.3]}>
    <Cyl p={[0, 1.7, 0]} r={0.035} h={3.4} m={m.gloss('#d8b040')} seg={8} /><Cone p={[0, 3.5, 0]} r={0.07} h={0.2} m={m.gloss('#f2c230')} />
    <Cyl p={[0, 0.04, 0]} r={0.28} h={0.08} m={m.gloss('#d8b040')} />
    {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[0.16 + k * 0.17, 2.0, Math.sin(k * 1.9) * 0.05]} rotation={[0, Math.sin(k * 1.9 + 1) * 0.25, 0]} material={m.flagID}><planeGeometry args={[0.18, 2.6]} /></mesh>)}
  </group>
</group>);
const Stage: React.FC<{m: FerMats; f: number}> = ({m}) => (<group>
  <Plane p={[SX, -0.005, 4]} s={[40, 30]} m={m.field} r={FLOOR} />
  <Box p={[SX, STAGE.h / 2, (STAGE.z0 + STAGE.z1) / 2]} s={[STAGE.x1 - STAGE.x0, STAGE.h, STAGE.z1 - STAGE.z0]} m={m.col('#8a5a32')} />
  <mesh position={[SX, STAGE.h / 2, STAGE.z1 + 0.01]} material={m.skirt}><planeGeometry args={[STAGE.x1 - STAGE.x0, STAGE.h]} /></mesh>
  <Box p={[SX, 2.2, STAGE.z0 - 0.1]} s={[STAGE.x1 - STAGE.x0 + 0.6, 4.4, 0.12]} m={m.col('#e8e2d6')} />
  <mesh position={[SX + 0.6, 2.35, STAGE.z0 - 0.03]} material={m.program}><planeGeometry args={[4.6, 2.45]} /></mesh>
  {[-1, 1].map((s) => <Cyl key={s} p={[SX + s * (STAGE.x1 - STAGE.x0) / 2, 2.3, STAGE.z0 + 0.1]} r={0.07} h={4.6} m={m.col('#d8d2c8')} />)}
  <Bunting m={m} a={[STAGE.x0, 4.35, STAGE.z0 + 0.3]} len={STAGE.x1 - STAGE.x0} />
  <Bunting m={m} a={[STAGE.x0, 0.62, STAGE.z1 + 0.08]} len={STAGE.x1 - STAGE.x0} />
  <group position={LECTERN}><Box p={[0, 0.36, 0]} s={[0.7, 0.72, 0.4]} m={m.col('#e2312b')} /><Box p={[0, 0.74, -0.03]} s={[0.78, 0.05, 0.5]} r={[0.16, 0, 0]} m={m.col('#a81a20')} />
    <mesh position={[0, 0.4, 0.205]} material={m.flagRP}><planeGeometry args={[0.5, 0.34]} /></mesh>
    {[-1, 1].map((s) => <group key={s}><Rod a={[s * 0.2, 0.76, -0.12]} b={[s * 0.16, 0.92, -0.2]} r={0.01} m={m.col('#2a2a30')} /><Ball p={[s * 0.16, 0.95, -0.21]} r={0.035} m={m.col('#2a2a30')} s={[1, 1.3, 1]} /></group>)}</group>
  {[[-14, -4], [14, -4], [-12, 8], [13, 9]].map(([x, z], i) => <Tree key={i} m={m} p={[SX + x, 0, z]} s={1.3} />)}
  <FlagPole m={m} p={[SX - 4.3, 0, -2.4]} mat={m.flagRP} f={0} /><FlagPole m={m} p={[SX + 4.3, 0, -2.4]} mat={m.flagRP} f={17} />
</group>);
const Kopdes: React.FC<{m: FerMats; st: FerState}> = ({m, st}) => {
  const {x0, x1, zFront: zf, zBack: zb, h} = KOP, cz = (zf + zb) / 2, d = zf - zb, v = st.kopdes > 0.5;
  return (<group>
    <Box p={[x0 + 0.08, h / 2, cz]} s={[0.16, h, d]} m={m.wall('#ffffff')} /><Box p={[x1 - 0.08, h / 2, cz]} s={[0.16, h, d]} m={m.wall('#ffffff')} />
    <Box p={[KDX, h / 2, zb + 0.08]} s={[x1 - x0, h, 0.16]} m={m.wall('#ffffff')} /><Box p={[KDX, h + 0.08, cz]} s={[x1 - x0 + 0.3, 0.16, d + 0.3]} m={m.col('#e8e2d6')} />
    <Plane p={[KDX, 0.012, cz]} s={[x1 - x0 - 0.3, d]} m={m.tile} r={FLOOR} />
    {[-1, 1].map((s) => <Box key={s} p={[KDX + s * 1.6, h - 0.1, cz]} s={[0.1, 0.06, 3.6]} m={m.glow('#fffbe8')} cast={false} />)}
    {/* facade: red frame, gabled sign, side boards */}
    {[x0 - 0.05, x1 + 0.05].map((x) => <Box key={x} p={[x, h / 2, zf + 0.06]} s={[0.5, h, 0.2]} m={m.col('#e2312b')} />)}
    <Box p={[KDX, h + 0.5, zf + 0.05]} s={[x1 - x0 + 0.6, 1.0, 0.16]} m={m.col('#e2312b')} />
    <mesh position={[KDX, h + 1.1, zf + 0.16]} material={v ? m.kopSign1 : m.kopSign0}><planeGeometry args={[x1 - x0 + 0.6, 3.4]} /></mesh>
    <mesh position={[x0 - 0.05, 1.5, zf + 0.17]} material={v ? m.kopL1 : m.kopL0}><planeGeometry args={[0.46, 0.8]} /></mesh>
    <mesh position={[x1 + 0.05, 1.5, zf + 0.17]} material={v ? m.kopR1 : m.kopR0}><planeGeometry args={[0.46, 0.8]} /></mesh>
    <FlagPole m={m} p={[x0 - 0.9, 0, zf + 0.6]} mat={m.flagRP} f={5} h={5.2} />
    {/* rice or rims */}
    {!v && <group>
      {[0.7, 1.35, 2.0].map((y) => <Box key={y} p={[KDX, y, zb + 0.45]} s={[6.8, 0.06, 0.7]} m={m.col('#8a5a2a')} />)}
      {[0.7, 1.35, 2.0].map((y, r) => Array.from({length: 10}, (_, i) => <mesh key={r + ':' + i} position={[KDX - 3.06 + i * 0.68, y + 0.3, zb + 0.45]} material={m.sack} castShadow><boxGeometry args={[0.56, 0.54, 0.4]} /></mesh>))}
      {Array.from({length: 9}, (_, i) => { const row = i < 4 ? 0 : i < 7 ? 1 : 2, k = i < 4 ? i : i < 7 ? i - 4 : i - 7; return <mesh key={'p' + i} position={[KDX - 1.0 + k * 0.62 + row * 0.31, 0.24 + row * 0.42, zf - 1.1]} material={m.sack} castShadow><boxGeometry args={[0.58, 0.42, 0.42]} /></mesh>; })}
      <Box p={[KDX + 2.4, 0.5, zf - 1.6]} s={[1.6, 1.0, 0.6]} m={m.col('#2fae5a')} />
    </group>}
    {v && <group>
      {[0.75, 1.45, 2.15].map((y, r) => <group key={y}><Box p={[KDX, y - 0.3, zb + 0.25]} s={[6.8, 0.04, 0.24]} m={m.col('#2a2a30')} />
        {Array.from({length: 9}, (_, i) => <Rim key={i} m={m} r={{p: [KDX - 3.0 + i * 0.75, y, zb + 0.28], s: 0.95, col: [undefined, '#1e1c22', '#d8a020', undefined, '#d8202a'][(i + r) % 5]}} />)}</group>)}
      {[-1, 1].map((s) => <group key={s}>{[0, 1, 2, 3, 4, 5].map((k) => <mesh key={k} position={[KDX + s * 3.4, 0.14 + k * 0.24, zf - 1.2]} rotation={[Math.PI / 2, 0, 0]} material={m.rubber} castShadow><torusGeometry args={[0.28, 0.11, 8, 20]} /></mesh>)}
        {[0, 1, 2, 3].map((k) => <mesh key={'b' + k} position={[KDX + s * 3.4, 0.14 + k * 0.24, zb + 1.6]} rotation={[Math.PI / 2, 0, 0]} material={m.rubber} castShadow><torusGeometry args={[0.28, 0.11, 8, 20]} /></mesh>)}</group>)}
      <Box p={[KDX, 0.5, zb + 1.3]} s={[2.0, 1.0, 0.6]} m={m.col('#e2312b')} /><mesh position={[KDX, 0.62, zb + 1.61]} material={m.flagRP}><planeGeometry args={[0.6, 0.4]} /></mesh>
    </group>}
    <Plane p={[KDX, 0.016, (zf + ROADZ.z0) / 2]} s={[x1 - x0 + 1, ROADZ.z0 - zf]} m={m.concrete} r={FLOOR} ro={1} />
  </group>);
};
const Desa: React.FC<{m: FerMats; f: number; st: FerState}> = ({m, f, st}) => (<group>
  <Plane p={[DX + 8, 0, (ROADZ.z0 + ROADZ.z1) / 2]} s={[120, ROADZ.z1 - ROADZ.z0]} m={m.asphalt} r={FLOOR} />
  <Plane p={[DX + 8, 0.004, (HOUSE_Z + ROADZ.z0) / 2]} s={[120, ROADZ.z0 - HOUSE_Z]} m={m.concrete} r={FLOOR} />
  <Plane p={[DX + 8, -0.01, 12]} s={[130, 16]} m={m.meadow} r={FLOOR} />
  <Box p={[DX + 8, 0.06, ROADZ.z1 + 0.08]} s={[120, 0.12, 0.16]} m={m.col('#e8e2d6')} cast={false} />
  {HOUSES.map((x, i) => <House key={i} m={m} x={x} col={HPAL[i % HPAL.length]} i={i} />)}
  <Kopdes m={m} st={st} />
  {[470, 478, 500.5, 528, 548].map((x) => <group key={x}><Cyl p={[x, 3.5, 0.0]} r={0.09} rr={0.07} h={7} m={m.col('#8a8e9a')} /><Box p={[x, 6.6, 0.0]} s={[0.1, 0.1, 1.2]} m={m.col('#5a5e6a')} /></group>)}
  {[[458, 6], [474, 7.5], [497, 6.5], [519, 7], [541, 6.2], [556, 7.4]].map(([x, z], i) => <Tree key={i} m={m} p={[x, 0, z]} s={1.2} />)}
  {void f}
</group>);
const Maranello: React.FC<{m: FerMats; f: number}> = ({m, f}) => (<group>
  <Plane p={[MX, 0, 2]} s={[90, 7]} m={m.cobble} r={FLOOR} />
  <Plane p={[MX, -0.01, 12]} s={[100, 14]} m={m.field} r={FLOOR} /><Plane p={[MX, -0.01, -8]} s={[100, 10]} m={m.concrete} r={FLOOR} />
  <Box p={[MX, 3.2, -10]} s={[46, 6.4, 6]} m={m.factory} />
  <Box p={[MX, 6.5, -10]} s={[46.4, 0.3, 6.4]} m={m.col('#fbf8f0')} />
  {[-1, 1].map((s) => <group key={s}><Box p={[MX + s * 3.3, 2.5, 1.4]} s={[0.7, 5.0, 0.7]} m={m.col('#fbf8f0')} /><Box p={[MX + s * 3.3, 0.2, 1.4]} s={[0.9, 0.4, 0.9]} m={m.col('#d8d2c8')} /></group>)}
  <Box p={[MX, 5.2, 1.4]} s={[7.4, 0.9, 0.5]} m={m.col('#1e1c24')} />
  <mesh position={[MX, 5.2, 1.66]} material={m.maranello}><planeGeometry args={[7.2, 1.44]} /></mesh>
  {[-16, -10, -5, 5, 10, 16].map((x, i) => <Tree key={i} m={m} p={[MX + x, 0, -5.4]} s={1.1} poplar />)}
  {[-20, -13, 13, 20].map((x, i) => <Tree key={'n' + i} m={m} p={[MX + x, 0, 7]} s={1.2} poplar />)}
  {[-8, -6, 6, 8].map((x, i) => <FlagPole key={i} m={m} p={[MX + x, 0, -0.6]} mat={m.flagIT} f={f + i * 9} h={5} />)}
</group>);
const Paddock: React.FC<{m: FerMats; f: number; st: FerState}> = ({m, f, st}) => {
  const {x0, x1, zBack: zb, zFront: zf, h} = GAR, cz = (zf + zb) / 2, d = zf - zb;
  return (<group>
    {/* garage */}
    <Plane p={[GX, 0.01, cz]} s={[x1 - x0, d]} m={m.epoxy} r={FLOOR} />
    <Box p={[x0 + 0.1, h / 2, cz]} s={[0.2, h, d]} m={m.wall('#d8202a')} /><Box p={[x1 - 0.1, h / 2, cz]} s={[0.2, h, d]} m={m.wall('#d8202a')} />
    <Box p={[GX, h / 2, zb + 0.1]} s={[x1 - x0, h, 0.2]} m={m.wall('#c81e22')} />
    <mesh position={[GX, 2.15, zb + 0.21]} material={m.sekutBanner}><planeGeometry args={[7.0, 1.8]} /></mesh>
    <Box p={[GX, 0.6, zb + 0.22]} s={[x1 - x0, 0.06, 0.02]} m={m.col('#fbf8f0')} cast={false} />
    <Box p={[GX, h + 0.1, cz]} s={[x1 - x0 + 0.4, 0.2, d + 0.4]} m={m.col('#2a2a32')} />
    <mesh position={[GX, h - 0.01, cz]} rotation={[Math.PI / 2, 0, 0]} material={m.col('#f2f2f4')}><planeGeometry args={[x1 - x0 - 0.4, d]} /></mesh>
    {[-3, 0, 3].map((dx) => <Box key={dx} p={[GX + dx, h - 0.12, cz]} s={[0.14, 0.06, d - 1]} m={m.glow('#fffbe8')} cast={false} />)}
    {[[-1, -1.2], [1, 1.2]].map(([s, dz]) => <group key={s}>
      {[0, 1, 2].map((k) => <Box key={k} p={[GX + s * 5.4, 0.5, zb + 1.2 + k * 1.3]} s={[0.8, 1.0, 1.1]} m={m.gloss('#d8202a')} />)}
      {[0, 1, 2].map((k) => <Box key={'t' + k} p={[GX + s * 5.4, 1.02, zb + 1.2 + k * 1.3]} s={[0.84, 0.04, 1.14]} m={m.col('#2a2a32')} cast={false} />)}
      <group position={[GX + s * 4.6, 0, zf - 1.6 + dz * 0]}>{[0, 1, 2, 3].map((k) => <mesh key={k} position={[0, 0.2 + k * 0.38, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.cloth} castShadow><torusGeometry args={[0.3, 0.16, 8, 20]} /></mesh>)}</group>
      <Box p={[GX + s * 4.2, 1.6, zb + 0.6]} s={[1.0, 0.6, 0.06]} m={m.col('#1e1c24')} /><mesh position={[GX + s * 4.2, 1.6, zb + 0.64]} material={m.screens[(s + 2) % 4]}><planeGeometry args={[0.9, 0.52]} /></mesh>
    </group>)}
    <Plane p={[GX, 0.014, -3.2]} s={[2.2, 4.8]} m={m.col('#ffd23a')} r={FLOOR} ro={1} /><Plane p={[GX, 0.016, -3.2]} s={[2.0, 4.6]} m={m.epoxy} r={FLOOR} ro={2} />
    {/* pit lane, pit wall + gantry, track, grandstand */}
    <Plane p={[GX, 0, PITWALL_Z / 2]} s={[90, PITWALL_Z]} m={m.asphaltG} r={FLOOR} />
    <Plane p={[GX, 0.012, 0.25]} s={[90, 0.1]} m={m.col('#ffffff')} r={FLOOR} ro={1} /><Plane p={[GX, 0.012, 6.4]} s={[90, 0.12]} m={m.col('#ffd23a')} r={FLOOR} ro={1} />
    <Plane p={[GX, 0.013, 2.6]} s={[3.0, 3.6]} m={m.col('#d8202a')} r={FLOOR} ro={1} /><Plane p={[GX, 0.014, 2.6]} s={[2.7, 3.3]} m={m.asphaltG} r={FLOOR} ro={2} />
    <Box p={[GX, 0.55, PITWALL_Z]} s={[90, 1.1, 0.5]} m={m.col('#e8e4dc')} />
    <group position={[(GANTRY.x0 + GANTRY.x1) / 2, 0, GANTRY.z]}>
      <Box p={[0, 0.45, 0]} s={[GANTRY.x1 - GANTRY.x0, 0.9, 1.2]} m={m.col('#2a2a32')} />
      <Box p={[0, 0.92, 0]} s={[GANTRY.x1 - GANTRY.x0 + 0.1, 0.06, 1.3]} m={m.col('#d8202a')} />
      {[0, 1, 2, 3].map((k) => <group key={k}><Box p={[-1.5 + k * 1.0, 1.15, 0.45]} s={[0.8, 0.44, 0.05]} m={m.col('#1e1c24')} /><mesh position={[-1.5 + k * 1.0, 1.15, 0.42]} rotation={[0, Math.PI, 0]} material={m.screens[(k + st.screen) % 4]}><planeGeometry args={[0.72, 0.42]} /></mesh></group>)}
      {[-1, 1].map((s) => <Cyl key={s} p={[s * 2.1, 1.6, -0.5]} r={0.05} h={1.4} m={m.col('#3a3a44')} />)}
      <Box p={[0, 2.35, 0]} s={[GANTRY.x1 - GANTRY.x0 + 0.3, 0.1, 1.6]} m={m.col('#d8202a')} />
      {[-1.2, 0, 1.2].map((x) => <group key={x}><Cyl p={[x, 1.25, -0.2]} r={0.16} h={0.06} m={m.col('#1e1c24')} /><Cyl p={[x, 1.08, -0.2]} r={0.025} h={0.34} m={m.col('#3a3a44')} /></group>)}
    </group>
    <Plane p={[GX, 0, (TRACK.z0 + TRACK.z1) / 2]} s={[120, TRACK.z1 - TRACK.z0]} m={m.asphaltG} r={FLOOR} />
    <Plane p={[GX, 0.012, TRACK.z1 - 0.2]} s={[120, 0.4]} m={m.kerb} r={FLOOR} ro={1} />
    <Plane p={[GX, -0.01, TRACK.z1 + 0.6]} s={[120, 1.2]} m={m.field} r={FLOOR} />
    {Array.from({length: 7}, (_, k) => <group key={k}><Box p={[GX, 0.3 + k * 0.6, STAND.z0 + 0.6 + k * 1.2]} s={[60, 0.6 + k * 1.2, 1.2]} m={m.col('#d8d2c8')} />
      <mesh position={[GX, 0.9 + k * 0.6, STAND.z0 + 0.6 + k * 1.2 - 0.61]} rotation={[0, Math.PI, 0]} material={m.crowd}><planeGeometry args={[60, 0.9]} /></mesh></group>)}
    {Array.from({length: 14}, (_, k) => { const x = GX - 26 + k * 4, row = k % 4, zz = STAND.z0 + 0.6 + row * 1.2, yy = 1.6 + row * 0.6, w = Math.sin(f * 0.25 + k * 1.7) * 0.4 * st.wave;
      return <group key={'fl' + k} position={[x, yy, zz - 0.4]} rotation={[0, 0, w]}><Cyl p={[0, 0.6, 0]} r={0.015} h={1.2} m={m.col('#3a3a44')} seg={5} />
        <mesh position={[0.35, 1.0, 0]} rotation={[0, Math.PI, 0]} material={k % 3 === 2 ? m.flagIT : m.cloth}><planeGeometry args={[0.7, 0.45]} /></mesh></group>; })}
    <Box p={[GX, 5.8, STAND.z1 - 1]} s={[60, 0.2, 9]} m={m.col('#d8202a')} />
    {/* blueprint room */}
    <Plane p={[(BLUE.x0 + BLUE.x1) / 2, 0.012, (BLUE.zBack + BLUE.zFront) / 2]} s={[BLUE.x1 - BLUE.x0, BLUE.zFront - BLUE.zBack]} m={m.col('#e8eaf0')} r={FLOOR} ro={1} />
    <Box p={[(BLUE.x0 + BLUE.x1) / 2, 1.8, BLUE.zBack - 0.1]} s={[BLUE.x1 - BLUE.x0, 3.6, 0.2]} m={m.col('#163f8a')} />
    <mesh position={[(BLUE.x0 + BLUE.x1) / 2, 1.8, BLUE.zBack + 0.01]} material={m.blueprint}><planeGeometry args={[BLUE.x1 - BLUE.x0 - 0.2, 3.4]} /></mesh>
    <Box p={[BLUE.x1 + 0.1, 1.8, (BLUE.zBack + BLUE.zFront) / 2]} s={[0.2, 3.6, BLUE.zFront - BLUE.zBack]} m={m.col('#ffd23a')} />
    {/* merch tent */}
    <group position={[MERCH.x, 0, MERCH.z]}>
      {[[-1.6, -1.1], [1.6, -1.1], [-1.6, 1.1], [1.6, 1.1]].map(([x, z], i) => <Cyl key={i} p={[x, 1.25, z]} r={0.04} h={2.5} m={m.col('#e8e8ee')} seg={6} />)}
      <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]} material={m.cloth} castShadow><coneGeometry args={[2.4, 0.6, 4]} /></mesh>
      <Box p={[0, 2.38, 1.12]} s={[3.3, 0.24, 0.04]} m={m.col('#fbf8f0')} />
      <Box p={[0, 1.9, -1.15]} s={[3.2, 0.7, 0.04]} m={m.col('#1e1c24')} /><mesh position={[0, 1.9, -1.12]} material={m.merchBanner}><planeGeometry args={[3.1, 0.66]} /></mesh>
      <Box p={[0, 0.45, 0.3]} s={[2.8, 0.9, 0.8]} m={m.col('#fbf8f0')} />
      {Array.from({length: 7}, (_, i) => <Box key={i} p={[-1.15 + i * 0.38, 0.95, 0.3]} s={[0.3, 0.08 + (i % 3) * 0.04, 0.34]} m={m.col(i % 4 === 3 ? '#1e1c24' : '#d8202a')} />)}
      {[-1.1, -0.4, 0.3, 1.0].map((x) => <mesh key={x} position={[x, 1.55, -1.05]} material={m.tee}><planeGeometry args={[0.5, 0.55]} /></mesh>)}
      <mesh position={[1.25, 1.2, 0.72]} rotation={[-0.3, 0, 0]} material={m.price}><planeGeometry args={[0.5, 0.32]} /></mesh>
    </group>
  </group>);
};
const GasStation: React.FC<{m: FerMats; f: number}> = ({m}) => (<group>
  <Plane p={[GSX, 0, 0]} s={[40, 26]} m={m.brick} r={FLOOR} />
  <Box p={[GSX, GAS.canopyY, -0.6]} s={[11, 0.5, 7]} m={m.col('#f4f4f6')} />
  <Box p={[GSX, GAS.canopyY + 0.05, 2.92]} s={[11.02, 0.32, 0.04]} m={m.glow('#e2312b')} cast={false} />
  <mesh position={[GSX, GAS.canopyY - 0.26, -0.6]} rotation={[Math.PI / 2, 0, 0]} material={m.glow('#fff8e8')}><planeGeometry args={[10.6, 6.6]} /></mesh>
  {[-1, 1].map((s) => <group key={s}><Box p={[GSX + s * 3.6, GAS.canopyY / 2, -2.2]} s={[0.4, GAS.canopyY, 0.4]} m={m.col('#e8e4dc')} />
    <group position={[GSX + s * 2.0, 0, -2.4]}><Box p={[0, 0.2, 0]} s={[1.2, 0.4, 0.8]} m={m.col('#c8ccd4')} /><Box p={[0, 1.0, 0]} s={[0.6, 1.4, 0.4]} m={m.col('#e2312b')} />
      <mesh position={[0, 1.25, 0.205]} material={m.screens[s > 0 ? 1 : 2]}><planeGeometry args={[0.36, 0.26]} /></mesh><Box p={[0, 1.75, 0]} s={[0.62, 0.12, 0.42]} m={m.col('#fbf8f0')} /></group></group>)}
  <Box p={[GSX - 2, 1.8, GAS.shopZ - 1.5]} s={[16, 3.6, 3]} m={m.col('#d8d4cc')} />
  <mesh position={[GSX - 2, 1.6, GAS.shopZ + 0.01]} material={m.gasShop}><planeGeometry args={[12, 3.2]} /></mesh>
  <Box p={[GSX + 9, 3.2, -4]} s={[0.12, 6.4, 0.12]} m={m.col('#3a3a44')} /><Box p={[GSX + 8.4, 6.3, -4]} s={[1.2, 0.12, 0.3]} m={m.glow('#ffe8b8')} cast={false} />
</group>);
const Cabin: React.FC<{m: FerMats}> = ({m}) => (<group>
  <Plane p={[CIX, -0.06, 0]} s={[3, 3]} m={m.col('#2a2a30')} r={FLOOR} />
  <Box p={[CIX, CAB.seatY - 0.12, -0.15]} s={[1.9, 0.24, 0.62]} m={m.leather} />
  <Box p={[CIX, CAB.seatY + 0.3, CAB.backZ - 0.05]} s={[1.9, 0.78, 0.18]} r={[-0.18, 0, 0]} m={m.leatherB} cast={false} />
  {[-0.45, 0.45].map((x) => <Box key={x} p={[CIX + x, CAB.seatY + 0.86, CAB.backZ - 0.16]} s={[0.36, 0.22, 0.12]} r={[-0.18, 0, 0]} m={m.leatherB} cast={false} />)}
  <Box p={[CIX, 1.55, -0.4]} s={[2.4, 0.06, 1.6]} m={m.col('#e8e0d2')} cast={false} />
  <Box p={[CIX, 1.18, -1.05]} s={[2.0, 0.76, 0.06]} m={m.trimB} cast={false} />
  {[-1, 1].map((s) => <group key={s}><Box p={[CIX + s * 1.0, 0.8, -0.2]} s={[0.1, 1.6, 1.4]} m={m.trimB} cast={false} />
    <mesh position={[CIX + s * 0.94, 1.12, -0.1]} rotation={[0, -s * Math.PI / 2, 0]} material={m.cabView}><planeGeometry args={[0.9, 0.5]} /></mesh></group>)}
  <mesh position={[CIX, 1.2, -1.015]} material={m.cabView}><planeGeometry args={[1.3, 0.38]} /></mesh>
</group>);

export const FerrariSet: React.FC<{m: FerMats; f: number; st: FerState; cam: THREE.Vector3}> = ({m, f, st, cam}) => {
  const x = cam.x, near = (a: number, b: number) => x >= a && x < b;
  return (<>
    {near(380, 450) && <><Sky m={m.sky} cam={cam} /><Portrait m={m} f={f} /><Stage m={m} f={f} /></>}
    {near(450, 565) && <><Sky m={m.sky} cam={cam} /><Desa m={m} f={f} st={st} /></>}
    {near(565, 650) && <><Sky m={m.sky} cam={cam} /><Maranello m={m} f={f} /></>}
    {near(650, 765) && <><Sky m={m.sky} cam={cam} /><Paddock m={m} f={f} st={st} /></>}
    {near(770, 825) && <><Sky m={m.skyN} cam={cam} /><GasStation m={m} f={f} /></>}
    {near(825, 870) && <Cabin m={m} />}
    {st.cars.map((v, i) => Math.abs(v.p[0] - x) < 60 && <Vehicle key={i} m={m} v={v} />)}
    {st.rims.map((r, i) => <Rim key={'r' + i} m={m} r={r} />)}
    {st.suitcase && <group position={st.suitcase.p} rotation={[0, st.suitcase.ry, 0]}><Box p={[0, 0.34, 0]} s={[0.42, 0.56, 0.22]} m={m.gloss('#d8202a')} /><Box p={[0, 0.66, 0]} s={[0.04, 0.12, 0.04]} m={m.col('#2a2a30')} />
      <Box p={[0, 0.72, 0]} s={[0.16, 0.03, 0.04]} m={m.col('#2a2a30')} />{[-1, 1].map((s) => <Cyl key={s} p={[s * 0.15, 0.04, -0.06]} r={0.035} h={0.04} m={m.col('#1e1c22')} r3={[0, 0, Math.PI / 2]} seg={8} />)}</group>}
  </>);
};

/** camera-facing comic cards; `off` shifts a card in its own plane (x right, y up). Depth-ignoring cards go to the engine Overlay */
const Bill: React.FC<{p: V3; m: THREE.Material; w: number; h: number; cam: THREE.Vector3; k?: number; ro?: number; rz?: number; fl?: boolean; off?: [number, number]}> = ({p, m, w, h, cam, k = 1, ro = 30, rz = 0, fl, off}) => {
  if (k <= 0.002) return null;
  const yaw = yawTo(cam, p), q: V3 = off ? [p[0] + Math.cos(yaw) * off[0], p[1] + off[1], p[2] - Math.sin(yaw) * off[0]] : p;
  return <mesh position={q} rotation={[0, yaw, rz]} scale={[w * k * (fl ? -1 : 1), h * k, 1]} material={m} renderOrder={ro}><planeGeometry args={[1, 1]} /></mesh>;
};
export const FerFx: React.FC<{m: FerMats; cam: THREE.Vector3; fx: FxItem[]}> = ({m, cam, fx}) => {
  const top = (e: FxItem) => !e.behind && (m.fx[e.id] as THREE.MeshBasicMaterial).depthTest === false;
  const bill = (e: FxItem, i: number) => { const [w, h] = FX_SIZE[e.id], s = e.s ?? 1;
    return <Bill key={'fx' + i} p={e.p} m={m.fx[e.id]} w={w * s} h={h * s} cam={cam} k={e.k} rz={e.rz ?? 0} ro={e.behind ? -1 : (e.ro ?? 40 + i)} fl={e.fl} off={e.off} />; };
  return (<><Overlay>{fx.map((e, i) => top(e) ? bill(e, i) : null)}</Overlay>{fx.map((e, i) => top(e) ? null : bill(e, i))}</>);
};

type B = [number, number, number, number, number, number, string];
/** checker boxes (furniture, walls, vehicles are added by the story) */
export function ferrariSolids(): B[] {
  const out: B[] = [];
  out.push([STAGE.x0, STAGE.x1, 0, STAGE.h, STAGE.z0, STAGE.z1, 'stage'], [STAGE.x0, STAGE.x1, 0, 4.4, STAGE.z0 - 0.2, STAGE.z0, 'stage backdrop']);
  out.push([PX - 6, PX + 6, 0, 5.2, -1.9, -1.8, 'portrait backdrop']);
  HOUSES.forEach((x, i) => out.push([x - 2.6, x + 2.6, 0, 3.4, HOUSE_Z - 4, HOUSE_Z, `house ${i}`]));
  out.push([KOP.x0, KOP.x0 + 0.16, 0, KOP.h, KOP.zBack, KOP.zFront, 'kopdes wall L'], [KOP.x1 - 0.16, KOP.x1, 0, KOP.h, KOP.zBack, KOP.zFront, 'kopdes wall R'], [KOP.x0, KOP.x1, 0, KOP.h, KOP.zBack, KOP.zBack + 0.16, 'kopdes back']);
  out.push([MX - 23, MX + 23, 0, 6.4, -13, -7, 'factory']);
  out.push([GAR.x0, GAR.x0 + 0.2, 0, GAR.h, GAR.zBack, GAR.zFront, 'garage wall L'], [GAR.x1 - 0.2, GAR.x1, 0, GAR.h, GAR.zBack, GAR.zFront, 'garage wall R'], [GAR.x0, GAR.x1, 0, GAR.h, GAR.zBack, GAR.zBack + 0.2, 'garage back']);
  out.push([GX - 45, GX + 45, 0, 1.1, PITWALL_Z - 0.25, PITWALL_Z + 0.25, 'pit wall'], [GANTRY.x0, GANTRY.x1, 0, 0.9, GANTRY.z - 0.6, GANTRY.z + 0.6, 'gantry']);
  out.push([BLUE.x0, BLUE.x1, 0, 3.6, BLUE.zBack - 0.2, BLUE.zBack, 'blueprint wall']);
  out.push([MERCH.x - 1.4, MERCH.x + 1.4, 0, 0.9, MERCH.z - 0.1, MERCH.z + 0.7, 'merch table']);
  out.push([GSX - 10, GSX + 6, 0, 3.6, GAS.shopZ - 3, GAS.shopZ, 'gas shop']);
  return out;
}
export const ferrariLogicSolids = (): B[] => ferrariSolids();
