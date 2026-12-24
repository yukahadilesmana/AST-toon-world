// ENGINE kit "seminggu" (2026-12-21, made for "Subuh jam 10 bawa obor", a 3-host podcast clip): a bright corner podcast studio, a small
// bedroom, and a kampung musala + sky that extend the shared "kampung" kit (its alley runs along x at the origin).
//   STUDIO  (SX 300) white pegboard walls (back z -2.6, left x -3.8, right x 3.8; each hides itself when the camera is outside it) full
//           of colourful ORIGINAL cartoon posters, two grey fabric sofas in an L with yellow cushions (C's sofa on the left facing right,
//           the hosts' sofa on the right facing front-left), a wall TV with "PODCAST SEMINGGU" in our own lettering (the user's choice:
//           the show name, but not its logo art) and a cyan glow, a wooden crate of pineapples on a drum stool under it, colourful
//           tropical-print drum stools, potted palms, a dark rug with the same own lettering, grey concrete floor.
//   KAMAR   (KX 340) teal bedroom: bed with pillow + blanket mound (a sleeping head card goes on the pillow via KamarState.sleeper),
//           nightstand with a red twin-bell alarm clock that shakes when ringing, a window whose sky goes from night blue to bright
//           day (KamarState.day 0..1) with a sunbeam, wall clock, a green sajadah on the floor, a lamp.
//   MUSALA  (MX 38.5) at the +x end of the kampung alley, facing -x down the alley: white walls, green trim, three arched openings,
//           a green dome with a gold crescent, a minaret with a TOA horn, no sign (user), tiled teras, sandals; windows glow at night.
//   SKY     a dome following the camera in the kampung: bright 10 am blue with clouds and a big sun (night 0) -> a deep navy subuh
//           sky with stars and a crescent (night 1).
//   GLOWS   additive warm torch glows at world points (the story computes the flame points from charPts hands).
//   FX      camera-facing comic cards (FxItem, drawn through the engine Overlay so they stay sharp; depth-tested ones with behind).
// Ground y = 0. All story state comes in SemState (a pure function of the frame, set in stage.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {Overlay} from '../../render/overlay';
import type {V3} from '../../core/clock';
import {SK, EXPR, bodyTex, headTex, accTex, mouthTex, browsTex, eyesTex, type Who, type Expr, type PartTex} from '../../chars/charparts';

// ---------- layout (world) ----------
export const SX = 300, KX = 340, MX = 38.5, MZ = 0.4;
const rotY = (lx: number, lz: number, a: number): [number, number] => [lx * Math.cos(a) + lz * Math.sin(a), -lx * Math.sin(a) + lz * Math.cos(a)];
/** studio sofas (world centre, yaw = the way the sitters face: 0 = +z) */
export const SOFA_C = {x: SX - 2.1, z: -0.65, yaw: 1.05, w: 1.75};
export const SOFA_AB = {x: SX + 1.35, z: -1.35, yaw: -0.45, w: 1.85};
const onSofa = (s: {x: number; z: number; yaw: number}, lx: number, lz = 0.1): V3 => { const [dx, dz] = rotY(lx, lz, s.yaw); return [s.x + dx, 0, s.z + dz]; };
export const SEAT_C = onSofa(SOFA_C, 0.42), SEAT_A = onSofa(SOFA_AB, -0.45), SEAT_B = onSofa(SOFA_AB, 0.45);
export const FACE_C = SOFA_C.yaw, FACE_AB = SOFA_AB.yaw;
export const TV = {x: SX - 0.45, y: 1.78, z: -2.56, w: 1.9, h: 1.07};
export const RUG = {x: SX - 0.45, z: 0.25, w: 3.3, d: 2.2};
/** bedroom */
export const BED = {x0: KX - 2.45, x1: KX - 0.45, z0: -2.0, z1: -0.8, top: 0.46};
export const PILLOW: V3 = [KX - 2.08, 0.6, -1.42];
export const CLOCK_K: V3 = [KX - 1.75, 1.2, -1.84];   // the twin-bell alarm clock on a small shelf over the bed head
export const STAND_K: V3 = [KX - 0.12, 0, -1.7];      // nightstand + lamp at the foot of the bed
export const SAJADAH = {x: KX + 1.0, z: -0.45};   // long axis along x, the arch end at +x (the sitter faces +x)
export const PRAY: V3 = [KX + 0.7, 0, -0.45];
export const WIN_K = {x: KX + 1.25, y: 1.5, w: 1.2, h: 1.0};
/** musala (faces -x): the door at x = MX - 2.25 */
export const MUSALA_DOOR: V3 = [MX - 2.6, 0, MZ];

export type FxId = 'q' | 'clockFace' | 'hHand' | 'mHand' | 'digi05' | 'digi10' | 'masjid' | 'kring' | 'zzz' | 'shine' | 'swirl' | 'houses' | 'sun' | 'flame'
  | 'jerry' | 'wuss' | 'stamp' | 'excl' | 'wkwk' | 'gelap' | 'sweat' | 'glow' | 'rays' | 'hah' | 'vs';
export const FX_SIZE: Record<FxId, [number, number]> = {
  q: [0.42, 0.42], clockFace: [0.9, 0.9], hHand: [0.9, 0.9], mHand: [0.9, 0.9], digi05: [1.0, 0.52], digi10: [1.0, 0.52], masjid: [0.8, 0.8], kring: [0.9, 0.42],
  zzz: [0.5, 0.5], shine: [0.3, 0.3], swirl: [0.42, 0.42], houses: [1.0, 0.62], sun: [0.9, 0.9], flame: [0.32, 0.44], jerry: [0.6, 0.66], wuss: [0.9, 0.5],
  stamp: [1.3, 0.62], excl: [0.3, 0.42], wkwk: [0.95, 0.45], gelap: [0.9, 0.5], sweat: [0.09, 0.13], glow: [1.0, 1.0], rays: [2.2, 2.2], hah: [0.85, 0.5], vs: [0.42, 0.34],
};
export type FxItem = {id: FxId; p: V3; k: number; s?: number; rz?: number; ro?: number; behind?: boolean; fl?: boolean};
export type Sleeper = {p: V3; rz: number; expr: Expr; k: number; who: Who} | null;
export type SemState = {
  fx: FxItem[];
  glows: {p: V3; k: number; s?: number; light?: number}[];   // additive warm torch glows (light = a warm point light of that intensity)
  night: number;        // kampung sky: 0 = 10 am, 1 = subuh night
  sky: boolean;         // draw the kampung sky dome
  kamar: {day: number; ring: number; sleeper: Sleeper; blanket: number; noClock?: boolean};   // window daylight 0..1, alarm shake 0..1, sleeping head card, blanket mound 0/1, hide the shelf clock (thumbnails draw their own)
  tv: number;           // studio TV brightness 0..1
  musalaLit: number;    // musala windows glow 0..1
};
export const SEM0 = (): SemState => ({fx: [], glows: [], night: 0, sky: false, kamar: {day: 0, ring: 0, sleeper: null, blanket: 1}, tv: 1, musalaLit: 0});

// ---------- canvas helpers ----------
let SS = 1;
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.round(w * SS); c.height = Math.round(h * SS); const g = c.getContext('2d')!; if (SS !== 1) g.scale(SS, SS); return [c, g] as const; };
const hi = <T,>(s: number, draw: () => T): T => { const o = SS; SS = s; try { return draw(); } finally { SS = o; } };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif', FUN = FONT;
let seed = 53; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
function rrect(g: G2, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function ink(g: G2, w: number) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
function fillInk(g: G2, col: string, w: number) { g.fillStyle = col; g.fill(); ink(g, w); }
function fit(g: G2, t: string, fs: number, maxW: number, font = FONT) { g.font = `${fs}px ${font}`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `${fs}px ${font}`; } return fs; }
function outlined(g: G2, t: string, x: number, y: number, fs: number, fill: string, stroke = INK, lw = 0.2, maxW = 9999, font = FONT) {
  fs = fit(g, t, fs, maxW, font); g.font = `${fs}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (lw > 0) { g.lineWidth = fs * lw; g.strokeStyle = stroke; g.strokeText(t, x, y); } g.fillStyle = fill; g.fillText(t, x, y); }
function star(g: G2, cx: number, cy: number, r0: number, r1: number, n = 5, rot = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r1 : r0, a = rot + (i * Math.PI) / n; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
function burst(g: G2, cx: number, cy: number, rx: number, ry: number, n: number, jag = 0.24) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const k = i % 2 ? 1 - jag - 0.08 * rnd() : 1 + 0.06 * rnd(), a = (i * Math.PI) / n; g.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } g.closePath(); }
function soft(g: G2, x: number, y: number, rx: number, ry: number, rgb: string, a: number) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx); const v = g.createRadialGradient(0, 0, 0, 0, 0, rx); v.addColorStop(0, `rgba(${rgb},${a})`); v.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = v; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); }
function crescent(g: G2, x: number, y: number, r: number, col: string, ang = -0.6) {
  const [c2, g2] = cv(Math.ceil(r * 2.6), Math.ceil(r * 2.6)); const o = r * 1.3;
  g2.beginPath(); g2.arc(o, o, r, 0, 7); g2.fillStyle = col; g2.fill();
  g2.globalCompositeOperation = 'destination-out'; g2.beginPath(); g2.arc(o + Math.cos(ang) * r * 0.55, o + Math.sin(ang) * r * 0.55, r * 0.92, 0, 7); g2.fill();
  g.drawImage(c2, x - o, y - o, r * 2.6, r * 2.6);
}
/** the show name in our own lettering (user: "nama, huruf sendiri"): two chunky lines, red with a yellow drop and a dark outline, tilted */
function showName(g: G2, cx: number, cy: number, w: number, tilt = -0.08) {
  g.save(); g.translate(cx, cy); g.rotate(tilt);
  const line = (t: string, y: number, fs: number) => { fs = fit(g, t, fs, w, FUN); g.font = `${fs}px ${FUN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = fs * 0.34; g.strokeStyle = INK; g.strokeText(t, fs * 0.05, y + fs * 0.07); g.fillStyle = '#ffd23a'; g.fillText(t, fs * 0.05, y + fs * 0.07);
    g.lineWidth = fs * 0.2; g.strokeStyle = INK; g.strokeText(t, 0, y); g.fillStyle = '#f0322a'; g.fillText(t, 0, y);
    g.lineWidth = fs * 0.05; g.strokeStyle = 'rgba(255,255,255,.75)'; g.strokeText(t, -fs * 0.02, y - fs * 0.03); return fs; };
  const fs = line('PODCAST', -w * 0.13, w * 0.3); line('SEMINGGU', w * 0.15, fs * 1.02);
  g.restore();
}
/** the real character textures, composited like the rig lays them out: (cx, cy) = head centre in px, s = px per metre */
function bust(g: G2, who: Who, cx: number, cy: number, s: number, expr: Expr) {
  const ex = EXPR[expr], put = (p: PartTex, x: number, y: number) => { const img = p.tex.image as HTMLCanvasElement; g.drawImage(img, x - p.ax * s, y - p.ay * s, p.w * s, p.h * s); };
  put(headTex(who, 'front'), cx, cy); put(eyesTex(ex.e, 0), cx, cy + 0.004 * s); put(browsTex(ex.b), cx, cy - 0.066 * s); put(mouthTex(ex.m, 'M'), cx, cy + 0.112 * s); put(accTex(who), cx, cy);
}
void bodyTex; void SK;

// ---------- studio textures ----------
function drawPeg() { const [c, g] = cv(256, 256); g.fillStyle = '#e9e8e3'; g.fillRect(0, 0, 256, 256);
  for (let y = 8; y < 256; y += 16) for (let x = 8; x < 256; x += 16) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fillStyle = '#a9a8a6'; g.fill(); g.beginPath(); g.arc(x - 0.6, y - 0.6, 1.6, 0, 7); g.fillStyle = '#7d7c7b'; g.fill(); }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${0.02 * rnd()})`; g.fillRect(rnd() * 256, rnd() * 256, 3, 3); } return c; }
/** a palm frond: a midrib along x (base at the left), narrow leaflets angled toward the tip, transparent around */
function drawFrond(col: string) { const [c, g] = cv(256, 96); g.clearRect(0, 0, 256, 96);
  for (let x = 14; x < 246; x += 9) { const k = Math.sin(Math.PI * (x / 256)) * 0.9 + 0.1, L = 40 * k;
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(x, 48); g.quadraticCurveTo(x + 10, 48 + sd * L * 0.5, x + 18, 48 + sd * L); g.lineTo(x + 22, 48 + sd * L * 0.92); g.quadraticCurveTo(x + 14, 48 + sd * L * 0.4, x + 6, 48); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(20,50,20,.55)'; g.stroke(); } }
  g.beginPath(); g.moveTo(0, 48); g.lineTo(250, 48); g.lineWidth = 4; g.strokeStyle = '#6a8a2a'; g.stroke(); return c; }
function drawConc() { const [c, g] = cv(256, 256); g.fillStyle = '#6b6e76'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) { g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.05 * rnd()})` : `rgba(0,0,0,${0.07 * rnd()})`; const s = 1 + rnd() * 3; g.fillRect(rnd() * 256, rnd() * 256, s, s); } return c; }
function drawFabric(base: string) { const [c, g] = cv(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 3) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, y, 128, 1); }
  for (let i = 0; i < 500; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)'; g.fillRect(rnd() * 128, rnd() * 128, 2, 2); } return c; }
function drawTropic() { const [c, g] = cv(512, 256); g.fillStyle = '#f6efe0'; g.fillRect(0, 0, 512, 256);
  const leaf = (x: number, y: number, r: number, a: number, col: string) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, r, r * 0.38, 0, 0, 7); g.fillStyle = col; g.fill(); g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.25)'; g.stroke(); g.restore(); };
  for (let i = 0; i < 46; i++) leaf(rnd() * 512, rnd() * 256, 18 + rnd() * 26, rnd() * 6, ['#1f9a5a', '#2fbf6a', '#127a4a', '#7ad04a'][i % 4]);
  for (let i = 0; i < 18; i++) { const x = rnd() * 512, y = rnd() * 256; for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.beginPath(); g.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 8, 0, 7); g.fillStyle = ['#ff5a3a', '#ffd23a', '#ff8ac0'][i % 3]; g.fill(); } g.beginPath(); g.arc(x, y, 6, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); }
  g.fillStyle = '#e2312b'; g.fillRect(0, 0, 512, 14); g.fillRect(0, 242, 512, 14); return c; }
function drawCrate() { const [c, g] = cv(256, 128); g.fillStyle = '#c8955a'; g.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 32) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y + 28, 256, 4); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(0, y + 2, 256, 3); }
  g.fillStyle = 'rgba(80,40,10,.5)'; g.fillRect(0, 0, 10, 128); g.fillRect(246, 0, 10, 128); return c; }
/** TV picture: deep blue with a soft glow, a yellow starburst and blue sparkles (ours), the show name in our own lettering */
function drawTV() { const W = 1024, H = 580, [c, g] = cv(W, H);
  const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, '#1b2a8a'); v.addColorStop(1, '#3a1a7a'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  soft(g, W / 2, H / 2, W * 0.5, H * 0.5, '90,160,255', 0.45);
  g.fillStyle = '#ffd23a'; star(g, W * 0.2, H * 0.28, 70, 30, 8, 0.2); g.fill(); ink(g, 6);
  g.fillStyle = '#5fd8ff'; star(g, W * 0.82, H * 0.72, 52, 16, 4, 0); g.fill(); ink(g, 5); star(g, W * 0.86, H * 0.25, 30, 9, 4, 0.4); g.fill();
  showName(g, W / 2, H * 0.52, W * 0.72, -0.07);
  rrect(g, W * 0.38, H * 0.82, W * 0.24, 46, 23); fillInk(g, '#2fbf6a', 5); outlined(g, 'NGOBROL SANTAI', W / 2, H * 0.82 + 24, 26, '#ffffff', INK, 0.18);
  return c; }
/** rug: dark charcoal with a lighter edge band, the show name in our own lettering, a yellow swoosh under it */
function drawRug() { const W = 1024, H = 700, [c, g] = cv(W, H);
  rrect(g, 6, 6, W - 12, H - 12, 60); g.fillStyle = '#2c2f36'; g.fill();
  rrect(g, 30, 30, W - 60, H - 60, 46); g.lineWidth = 10; g.strokeStyle = '#3d414a'; g.stroke();
  for (let i = 0; i < 3000; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.08)'; g.fillRect(rnd() * W, rnd() * H, 3, 3); }
  g.beginPath(); g.moveTo(W * 0.2, H * 0.78); g.quadraticCurveTo(W * 0.5, H * 0.9, W * 0.82, H * 0.74); g.lineWidth = 26; g.lineCap = 'round'; g.strokeStyle = '#ffd23a'; g.stroke(); g.lineCap = 'butt';
  showName(g, W / 2, H * 0.47, W * 0.74, -0.06);
  return c; }
/** ORIGINAL cartoon posters (no real art): car, sneaker, monster, rocket, cool cat, PODCAST lettering, watermelon, robot, planet, skateboard */
function drawPoster(k: number) { const W = 300, H = 400, [c, g] = cv(W, H), s0 = seed; seed = 100 + k * 17;
  const BG = ['#ff6fae', '#2fc8c0', '#8a4ad0', '#ff8a2a', '#3a7aff', '#ffd23a', '#3fbf6a', '#e2312b', '#1b2050', '#a6e05a'][k % 10];
  g.fillStyle = BG; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(rnd() * W, rnd() * H, 20 + rnd() * 50, 0, 7); g.fill(); }
  const eye = (x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, '#ffffff', 4); g.beginPath(); g.arc(x + r * 0.25, y, r * 0.45, 0, 7); g.fillStyle = INK; g.fill(); };
  switch (k % 10) {
    case 0: rrect(g, 40, 190, 220, 90, 30); fillInk(g, '#ffd23a', 6); rrect(g, 80, 140, 130, 70, 24); fillInk(g, '#5fd8ff', 6); for (const x of [90, 210]) { g.beginPath(); g.arc(x, 285, 30, 0, 7); fillInk(g, '#2a2930', 6); } eye(110, 175, 16); eye(170, 175, 16); g.fillStyle = '#4a3a8a'; g.fillRect(0, 320, W, 80); break;
    case 1: g.beginPath(); g.moveTo(40, 260); g.quadraticCurveTo(60, 160, 140, 170); g.lineTo(200, 230); g.quadraticCurveTo(270, 240, 262, 290); g.lineTo(40, 290); g.closePath(); fillInk(g, '#ffffff', 6); g.fillStyle = '#e2312b'; g.fillRect(48, 275, 210, 18); g.beginPath(); g.moveTo(80, 210); g.lineTo(190, 250); ink(g, 8); break;
    case 2: g.beginPath(); g.arc(150, 210, 100, 0, 7); fillInk(g, '#7ad04a', 7); eye(115, 180, 26); eye(185, 180, 26); g.beginPath(); g.arc(150, 240, 50, 0.1, Math.PI - 0.1); fillInk(g, '#2a1a2a', 6); for (const x of [125, 165]) { g.beginPath(); g.moveTo(x, 244); g.lineTo(x + 10, 262); g.lineTo(x + 20, 244); fillInk(g, '#ffffff', 3); } break;
    case 3: g.beginPath(); g.moveTo(150, 60); g.quadraticCurveTo(220, 150, 200, 280); g.lineTo(100, 280); g.quadraticCurveTo(80, 150, 150, 60); fillInk(g, '#f4f4f4', 6); g.beginPath(); g.arc(150, 170, 26, 0, 7); fillInk(g, '#5fd8ff', 5);
      g.beginPath(); g.moveTo(110, 285); g.quadraticCurveTo(150, 380, 190, 285); fillInk(g, '#ffd23a', 5); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(150 + s * 50, 230); g.lineTo(150 + s * 85, 300); g.lineTo(150 + s * 50, 280); fillInk(g, '#e2312b', 5); } break;
    case 4: g.beginPath(); g.arc(150, 220, 90, 0, 7); fillInk(g, '#ff9a4a', 7); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(150 + s * 85, 180); g.lineTo(150 + s * 75, 110); g.lineTo(150 + s * 35, 150); fillInk(g, '#ff9a4a', 6); }
      rrect(g, 80, 190, 140, 44, 16); fillInk(g, '#1f1e25', 5); g.beginPath(); g.moveTo(140, 262); g.quadraticCurveTo(150, 274, 160, 262); ink(g, 5); break;
    case 5: g.save(); g.translate(150, 200); g.rotate(-0.12); outlined(g, 'PODCAST', 0, -50, 70, '#e2312b', INK, 0.22, 270, FUN); outlined(g, 'SEMINGGU', 0, 30, 60, '#ffffff', INK, 0.22, 270, FUN); g.restore(); g.fillStyle = '#ffffff'; star(g, 60, 320, 30, 12); g.fill(); star(g, 240, 90, 22, 9); g.fill(); break;
    case 6: g.beginPath(); g.arc(150, 170, 120, 0.15 * Math.PI, 0.85 * Math.PI); g.closePath(); fillInk(g, '#ff4a5a', 7); g.beginPath(); g.arc(150, 170, 120, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 18; g.strokeStyle = '#2f9a4a'; g.stroke();
      g.fillStyle = INK; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(95 + i * 18, 225 + (i % 2) * 18, 4, 7, 0, 0, 7); g.fill(); } break;
    case 7: rrect(g, 80, 120, 140, 120, 20); fillInk(g, '#c8ccd4', 6); rrect(g, 95, 250, 110, 90, 14); fillInk(g, '#9aa2b0', 6); eye(120, 170, 18); eye(180, 170, 18); g.beginPath(); g.moveTo(150, 120); g.lineTo(150, 85); ink(g, 6); g.beginPath(); g.arc(150, 80, 10, 0, 7); fillInk(g, '#e2312b', 4); break;
    case 8: for (let i = 0; i < 40; i++) { g.fillStyle = '#ffffff'; g.fillRect(rnd() * W, rnd() * H, 3, 3); } g.beginPath(); g.arc(150, 200, 80, 0, 7); fillInk(g, '#ff8ac0', 6); g.beginPath(); g.ellipse(150, 200, 130, 30, -0.3, 0, 7); g.lineWidth = 12; g.strokeStyle = '#ffd23a'; g.stroke(); break;
    case 9: rrect(g, 50, 220, 200, 40, 20); fillInk(g, '#e2312b', 6); for (const x of [90, 210]) { g.beginPath(); g.arc(x, 275, 16, 0, 7); fillInk(g, '#ffd23a', 5); } outlined(g, '★', 150, 140, 120, '#ffffff', INK, 0.12); break;
  }
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, W - 10, H - 10);
  seed = s0; return c; }

// ---------- bedroom / musala / sky textures ----------
function drawPlank() { const [c, g] = cv(256, 256); g.fillStyle = '#c38c55'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = (y / 32) % 2 ? '#b98250' : '#c9945c'; g.fillRect(0, y, 256, 30); g.fillStyle = 'rgba(60,30,10,.35)'; g.fillRect(0, y + 30, 256, 2); }
  for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(90,50,20,.12)'; g.fillRect(rnd() * 256, rnd() * 256, 18 + rnd() * 30, 1); } return c; }
function drawBlanket() { const [c, g] = cv(256, 256); g.fillStyle = '#3a7ad8'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 64) { g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(i, 0, 26, 256); g.fillRect(0, i, 256, 26); } return c; }
function drawSajadah() { const W = 256, H = 448, [c, g] = cv(W, H); g.fillStyle = '#1f7a4a'; g.fillRect(0, 0, W, H);
  g.lineWidth = 14; g.strokeStyle = '#d8a83a'; g.strokeRect(14, 14, W - 28, H - 28);
  g.beginPath(); g.moveTo(56, H - 60); g.lineTo(56, 150); g.quadraticCurveTo(128, 40, 200, 150); g.lineTo(200, H - 60); g.closePath(); g.fillStyle = '#b8323a'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#d8a83a'; g.stroke();
  g.beginPath(); g.arc(128, 175, 18, 0, 7); g.fillStyle = '#d8a83a'; g.fill(); g.fillStyle = '#ffffff'; for (let x = 20; x < W; x += 16) { g.fillRect(x, 2, 6, 10); g.fillRect(x, H - 12, 6, 10); } return c; }
function drawWindowSky(day: boolean) { const [c, g] = cv(256, 220);
  const v = g.createLinearGradient(0, 0, 0, 220);
  if (day) { v.addColorStop(0, '#3aa0ff'); v.addColorStop(1, '#bfe6ff'); } else { v.addColorStop(0, '#0d1330'); v.addColorStop(1, '#2a3a78'); }
  g.fillStyle = v; g.fillRect(0, 0, 256, 220);
  if (day) { soft(g, 190, 60, 90, 90, '255,250,200', 0.95); g.beginPath(); g.arc(190, 60, 34, 0, 7); g.fillStyle = '#fff6b0'; g.fill(); g.fillStyle = '#ffffff'; for (const [x, y] of [[50, 120], [90, 110], [70, 100]]) { g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); } g.fillStyle = '#3fbf6a'; g.fillRect(0, 190, 256, 30); }
  else { g.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) g.fillRect(rnd() * 256, rnd() * 170, 2, 2); crescent(g, 70, 60, 22, '#fff1b0', -0.7); g.fillStyle = '#121a3a'; g.fillRect(0, 190, 256, 30); }
  return c; }
function drawCurtain() { const [c, g] = cv(128, 256); g.fillStyle = '#ff8a3a'; g.fillRect(0, 0, 128, 256); for (let x = 0; x < 128; x += 21) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x, 0, 8, 256); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 11, 0, 5, 256); } return c; }
function drawClockWall() { const [c, g] = cv(256, 256); g.beginPath(); g.arc(128, 128, 120, 0, 7); fillInk(g, '#ffffff', 12);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); g.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); } return c; }
function drawMusalaFront(lit: boolean) { const W = 1024, H = 600, [c, g] = cv(W, H), s0 = seed; seed = 777;
  g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1f9a5a'; g.fillRect(0, 0, W, 40); g.fillRect(0, H - 60, W, 60);
  for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(0,0,0,.025)'; g.fillRect(rnd() * W, rnd() * H, 6, 6); }
  const arch = (x: number, w: number, h: number, door: boolean) => { g.beginPath(); g.moveTo(x - w / 2, H - 60); g.lineTo(x - w / 2, H - 60 - h + w / 2); g.arc(x, H - 60 - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, H - 60); g.closePath();
    g.fillStyle = lit ? '#ffd27a' : door ? '#5a3a24' : '#2a5a8a'; g.fill(); g.lineWidth = 18; g.strokeStyle = '#1f9a5a'; g.stroke();
    if (!lit && !door) { g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - w / 2, H - 60 - h, w * 0.25, h); g.restore(); }
    if (lit) { g.save(); g.clip(); soft(g, x, H - 60 - h * 0.5, w, h * 0.6, '255,250,220', 0.6); g.restore(); } };
  arch(W * 0.2, 150, 300, false); arch(W * 0.5, 190, 380, true); arch(W * 0.8, 150, 300, false);
  // (no sign on the front: the user asked to remove the MUSALA lettering, 2026-12-21)
  seed = s0; return c; }
function drawTile() { const [c, g] = cv(128, 128); for (let y = 0; y < 128; y += 32) for (let x = 0; x < 128; x += 32) { g.fillStyle = (x + y) % 64 ? '#e8e2d4' : '#d6ccb8'; g.fillRect(x, y, 32, 32); } g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } return c; }
/** kampung sky (equirect, row 0 = zenith, H/2 = horizon): day = deep blue -> pale with clouds and the sun (+x-ish, high); night = navy, stars, crescent */
function drawSky(night: boolean) { const W = 2048, H = 1024, [c, g] = cv(W, H), s0 = seed; seed = night ? 501 : 303;
  const v = g.createLinearGradient(0, 0, 0, H / 2);
  if (night) { v.addColorStop(0, '#070b22'); v.addColorStop(0.6, '#142050'); v.addColorStop(0.92, '#2c3a7a'); v.addColorStop(1, '#4a4a8a'); }
  else { v.addColorStop(0, '#1f7ae8'); v.addColorStop(0.55, '#4aa8ff'); v.addColorStop(0.9, '#a8dcff'); v.addColorStop(1, '#d8f0ff'); }
  g.fillStyle = v; g.fillRect(0, 0, W, H / 2 + 2); g.fillStyle = night ? '#1a1f3a' : '#cfe8f8'; g.fillRect(0, H / 2, W, H / 2);
  if (night) {
    for (let i = 0; i < 700; i++) { const y = Math.pow(rnd(), 1.4) * H * 0.48, r = rnd() < 0.08 ? 2.4 : 1.2; g.fillStyle = `rgba(255,255,255,${0.4 + 0.6 * rnd()})`; g.beginPath(); g.arc(rnd() * W, y, r, 0, 7); g.fill(); }
    for (const u of [0.5, 0.75]) { soft(g, W * u, H * 0.2, 90, 90, '255,240,190', 0.25); crescent(g, W * u, H * 0.2, 34, '#fff1b0', -0.7); }
  } else {
    for (const u of [0.0, 0.5, 1.0]) { soft(g, W * (0.62 + u - 0.5), H * 0.14, 260, 220, '255,250,210', 0.9); g.beginPath(); g.arc(W * (0.62 + u - 0.5), H * 0.14, 46, 0, 7); g.fillStyle = '#fffbe0'; g.fill(); }
    for (let i = 0; i < 26; i++) { const x = rnd() * W, y = H * (0.18 + 0.28 * rnd()), s = 40 + rnd() * 70; g.fillStyle = 'rgba(255,255,255,.95)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + (k - 2) * s * 0.45, y - Math.sin(k * 1.3) * s * 0.18, s * 0.42, s * 0.3, 0, 0, 7); g.fill(); } }
  }
  seed = s0; return c; }

// ---------- FX textures ----------
function drawQ() { const [c, g] = cv(200, 200); g.clearRect(0, 0, 200, 200); outlined(g, '?', 100, 108, 170, '#ffd23a', INK, 0.16); return c; }
function drawExcl() { const [c, g] = cv(140, 200); g.clearRect(0, 0, 140, 200); outlined(g, '!', 70, 108, 170, '#ff4a3a', INK, 0.16); return c; }
function drawClockFace() { const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512);
  for (const s of [-1, 1]) { g.beginPath(); g.arc(256 + s * 150, 96, 62, 0, 7); fillInk(g, '#e2312b', 10); }
  g.beginPath(); g.arc(256, 280, 210, 0, 7); fillInk(g, '#e2312b', 12); g.beginPath(); g.arc(256, 280, 176, 0, 7); fillInk(g, '#ffffff', 8);
  for (let i = 1; i <= 12; i++) { const a = -Math.PI / 2 + i * Math.PI / 6; outlined(g, String(i), 256 + Math.cos(a) * 140, 284 + Math.sin(a) * 140, 40, INK, INK, 0); }
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 120, 470); g.lineTo(256 + s * 160, 506); ink(g, 16); }
  return c; }
function drawHand(len: number, w: number, col: string) { const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512);
  g.beginPath(); g.moveTo(256 - w / 2, 266); g.lineTo(256 - w * 0.2, 256 - len); g.lineTo(256 + w * 0.2, 256 - len); g.lineTo(256 + w / 2, 266); g.closePath(); fillInk(g, col, 6);
  g.beginPath(); g.arc(256, 256, w * 0.8, 0, 7); fillInk(g, '#ffd23a', 6); return c; }   // pivot = the card centre (the face's hub sits 24 px lower: offset the hand cards)
function drawDigi(t: string, night: boolean) { const W = 520, H = 270, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  rrect(g, 14, 14, W - 28, H - 28, 46); fillInk(g, night ? '#1b2456' : '#ff9a1a', 12);
  if (night) { crescent(g, 92, H / 2, 50, '#fff1b0', -0.7); g.fillStyle = '#ffffff'; for (const [x, y] of [[150, 60], [470, 70], [440, 210]]) { star(g, x, y, 10, 4); g.fill(); } }
  else { g.fillStyle = '#fff3a0'; star(g, 92, H / 2, 64, 40, 12, 0); g.fill(); ink(g, 6); g.beginPath(); g.arc(92, H / 2, 36, 0, 7); fillInk(g, '#ffd23a', 6); }
  outlined(g, t, W / 2 + 60, H / 2 + 8, 128, night ? '#9ff0ff' : '#ffffff', INK, 0.12); return c; }
function drawMasjid() { const W = 400, H = 400, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  g.beginPath(); g.arc(200, 200, 186, 0, 7); fillInk(g, '#1b2456', 10);
  g.fillStyle = '#ffffff'; for (const [x, y] of [[90, 100], [300, 80], [330, 160], [70, 190]]) { star(g, x, y, 10, 4); g.fill(); }
  crescent(g, 280, 110, 36, '#fff1b0', -0.8);
  rrect(g, 110, 210, 180, 110, 6); fillInk(g, '#f6f3ea', 7); g.beginPath(); g.arc(200, 212, 70, Math.PI, 0); fillInk(g, '#2fbf6a', 7);
  for (const x of [80, 320]) { rrect(g, x - 14, 150, 28, 170, 6); fillInk(g, '#f6f3ea', 6); g.beginPath(); g.moveTo(x - 16, 152); g.lineTo(x, 118); g.lineTo(x + 16, 152); fillInk(g, '#2fbf6a', 5); }
  g.beginPath(); g.moveTo(180, 320); g.lineTo(180, 270); g.arc(200, 270, 20, Math.PI, 0); g.lineTo(220, 320); fillInk(g, '#ffd27a', 5);
  return c; }
function drawKring() { const W = 460, H = 220, [c, g] = cv(W, H); g.clearRect(0, 0, W, H); burst(g, W / 2, H / 2, W * 0.47, H * 0.45, 14, 0.2); fillInk(g, '#ffd23a', 10); outlined(g, 'KRIIING!', W / 2, H / 2 + 6, 88, '#e2312b', INK, 0.14, W * 0.82); return c; }
function drawZzz() { const [c, g] = cv(260, 260); g.clearRect(0, 0, 260, 260); outlined(g, 'Z', 70, 190, 90, '#ffffff', INK, 0.16); outlined(g, 'z', 140, 120, 70, '#ffffff', INK, 0.16); outlined(g, 'z', 200, 60, 54, '#ffffff', INK, 0.16); return c; }
function drawShine() { const [c, g] = cv(200, 200); g.clearRect(0, 0, 200, 200); star(g, 100, 100, 92, 22, 4, 0); fillInk(g, '#fff6c0', 6); return c; }
function drawSwirl() { const [c, g] = cv(220, 220); g.clearRect(0, 0, 220, 220); g.beginPath(); for (let i = 0; i < 300; i++) { const a = i * 0.07, r = 4 + i * 0.32; g.lineTo(110 + Math.cos(a) * r, 110 + Math.sin(a) * r); }
  g.lineCap = 'round'; g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12; g.strokeStyle = '#c86aff'; g.stroke(); return c; }
function drawHouses() { const W = 520, H = 320, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  rrect(g, 10, 10, W - 20, H - 20, 40); fillInk(g, '#bfe6ff', 10); g.fillStyle = '#3fbf6a'; g.fillRect(20, H - 80, W - 40, 60);
  const house = (x: number, col: string, roof: string) => { g.beginPath(); g.rect(x - 50, 150, 100, 90); fillInk(g, col, 6); g.beginPath(); g.moveTo(x - 64, 154); g.lineTo(x, 100); g.lineTo(x + 64, 154); g.closePath(); fillInk(g, roof, 6); g.beginPath(); g.rect(x - 14, 192, 28, 48); fillInk(g, '#7a4a2a', 4); };
  house(110, '#ff8fb0', '#c8482a'); house(255, '#ffd23a', '#a83a2a'); house(400, '#3fc8b8', '#c8482a');
  outlined(g, '?', 182, 92, 90, '#ffd23a', INK, 0.16); outlined(g, '?', 330, 80, 70, '#ffd23a', INK, 0.16); return c; }
function drawSun() { const [c, g] = cv(400, 400); g.clearRect(0, 0, 400, 400); g.fillStyle = '#ffb020'; star(g, 200, 200, 190, 120, 14, 0); g.fill(); ink(g, 8);
  g.beginPath(); g.arc(200, 200, 112, 0, 7); fillInk(g, '#ffe14a', 8); g.beginPath(); g.arc(165, 165, 30, Math.PI * 1.1, Math.PI * 1.7); g.lineWidth = 10; g.strokeStyle = 'rgba(255,255,255,.7)'; g.stroke(); return c; }
function drawFlame() { const W = 220, H = 300, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  const fl = (k: number, col: string) => { g.beginPath(); g.moveTo(110 - 80 * k, 260); g.bezierCurveTo(110 - 100 * k, 260 - 120 * k, 100, 260 - 200 * k, 110 + 10 * k, 260 - 250 * k); g.bezierCurveTo(130, 260 - 180 * k, 110 + 100 * k, 260 - 120 * k, 110 + 80 * k, 260); g.quadraticCurveTo(110, 260 + 30 * k, 110 - 80 * k, 260); g.closePath(); g.fillStyle = col; g.fill(); };
  fl(1, '#ff6a1a'); ink(g, 8); fl(0.68, '#ffb020'); fl(0.38, '#fff2a0'); return c; }
function drawJerry() { const W = 360, H = 400, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  rrect(g, 50, 90, 260, 290, 30); fillInk(g, '#e2312b', 10); rrect(g, 210, 30, 60, 76, 12); fillInk(g, '#2a2930', 8);
  rrect(g, 70, 40, 120, 70, 20); g.lineWidth = 26; g.strokeStyle = INK; g.stroke(); g.lineWidth = 14; g.strokeStyle = '#e2312b'; g.stroke();
  g.beginPath(); g.moveTo(80, 160); g.lineTo(280, 350); g.moveTo(280, 160); g.lineTo(80, 350); g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.18)'; g.stroke();
  rrect(g, 70, 200, 220, 86, 14); fillInk(g, '#ffd23a', 7); outlined(g, 'BENSIN', 180, 245, 58, '#e2312b', INK, 0.1, 200); return c; }
function drawWuss() { const W = 460, H = 260, [c, g] = cv(W, H); g.clearRect(0, 0, W, H); burst(g, W / 2, H / 2, W * 0.47, H * 0.44, 12, 0.28); fillInk(g, '#ff7a1a', 10); outlined(g, 'WUSSS!', W / 2, H / 2 + 6, 92, '#fff3a0', INK, 0.14, W * 0.82); return c; }
function drawStamp() { const W = 660, H = 320, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  g.save(); g.translate(W / 2, H / 2); g.rotate(-0.08); rrect(g, -W * 0.47, -H * 0.42, W * 0.94, H * 0.84, 28); g.fillStyle = 'rgba(255,250,238,.94)'; g.fill(); ink(g, 8);
  rrect(g, -W * 0.46, -H * 0.4, W * 0.92, H * 0.8, 26); g.lineWidth = 18; g.strokeStyle = '#e2312b'; g.stroke(); rrect(g, -W * 0.42, -H * 0.32, W * 0.84, H * 0.64, 16); g.lineWidth = 6; g.stroke();
  outlined(g, 'SUBUH', 0, -42, 92, '#e2312b', '#ffffff', 0.0, W * 0.8); outlined(g, 'JAM 10.00', 0, 54, 92, '#e2312b', '#ffffff', 0.0, W * 0.8);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${0.5 * rnd()})`; g.fillRect(-W / 2 + rnd() * W, -H / 2 + rnd() * H, 4 + rnd() * 6, 3); } g.restore(); return c; }
function drawWkwk() { const W = 480, H = 230, [c, g] = cv(W, H); g.clearRect(0, 0, W, H); burst(g, W / 2, H / 2, W * 0.47, H * 0.44, 13, 0.22); fillInk(g, '#ffffff', 10); outlined(g, 'WKWKWK', W / 2, H / 2 + 6, 82, '#ff4a8a', INK, 0.14, W * 0.82); return c; }
function drawHah() { const W = 440, H = 260, [c, g] = cv(W, H); g.clearRect(0, 0, W, H); burst(g, W / 2, H / 2, W * 0.47, H * 0.44, 12, 0.22); fillInk(g, '#5fd8ff', 10); outlined(g, 'HAH?!', W / 2, H / 2 + 6, 100, '#ffffff', INK, 0.14, W * 0.8); return c; }
function drawGelap() { const W = 460, H = 260, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  g.beginPath(); g.ellipse(W / 2, H / 2 - 10, W * 0.45, H * 0.38, 0, 0, 7); g.moveTo(W * 0.3, H * 0.76); g.lineTo(W * 0.22, H * 0.96); g.lineTo(W * 0.42, H * 0.8); fillInk(g, '#1b2456', 10);
  outlined(g, 'GELAP?', W / 2, H / 2 - 6, 96, '#9ff0ff', INK, 0.1, W * 0.78); return c; }
function drawVs() { const [c, g] = cv(220, 180); g.clearRect(0, 0, 220, 180); outlined(g, 'VS', 110, 96, 120, '#ffffff', INK, 0.16); return c; }
function drawSweat() { const [c, g] = cv(64, 88); g.clearRect(0, 0, 64, 88); g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(58, 48, 50, 64); g.quadraticCurveTo(32, 84, 14, 64); g.quadraticCurveTo(6, 48, 32, 4); g.closePath(); fillInk(g, '#bfe6ff', 5); return c; }
function drawGlow(rgb = '255,190,110') { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); const v = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  v.addColorStop(0, `rgba(${rgb},.95)`); v.addColorStop(0.3, `rgba(${rgb},.38)`); v.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = v; g.fillRect(0, 0, 256, 256); return c; }
function drawRays() { const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512);
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 256, a - 0.07, a + 0.07); g.closePath(); const v = g.createRadialGradient(256, 256, 20, 256, 256, 256); v.addColorStop(0, 'rgba(255,240,170,.8)'); v.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = v; g.fill(); }
  return c; }

// ---------- materials ----------
export type SemMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const fxm = (c: HTMLCanvasElement, top = true) => basic({map: clamp(c), transparent: true, depthWrite: false, depthTest: !top, side: THREE.DoubleSide});
  const card = (s: number, draw: () => HTMLCanvasElement, top = true) => fxm(hi(s, draw), top);
  const add = (c: HTMLCanvasElement, col = '#ffffff') => new THREE.MeshBasicMaterial({map: tx(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, color: col});
  const plain = new Map<string, THREE.Material>(), memo = (k: string, mk: () => THREE.Material) => { if (!plain.has(k)) plain.set(k, mk()); return plain.get(k)!; };
  const pegC = drawPeg();
  const fx: Record<FxId, THREE.Material> = {
    q: card(3, drawQ), excl: card(3, drawExcl), clockFace: card(2, drawClockFace), hHand: card(2, () => drawHand(110, 30, '#241726')), mHand: card(2, () => drawHand(160, 20, '#241726')),
    digi05: card(2.5, () => drawDigi('05.00', true)), digi10: card(2.5, () => drawDigi('10.00', false)), masjid: card(2.5, drawMasjid), kring: card(2.5, drawKring), zzz: card(2.5, drawZzz),
    shine: card(2, drawShine), swirl: card(2.5, drawSwirl), houses: card(2.5, drawHouses), sun: card(2, drawSun), flame: card(2.5, drawFlame), jerry: card(2.5, drawJerry), wuss: card(2.5, drawWuss),
    stamp: card(2.5, drawStamp), wkwk: card(2.5, drawWkwk), gelap: card(2.5, drawGelap), sweat: card(3, drawSweat), hah: card(2.5, drawHah), vs: card(3, drawVs),
    glow: add(drawGlow()), rays: add(drawRays()),
  };
  return {
    col: (c: string) => memo(c, () => toon({color: c})), colD: (c: string) => memo('d' + c, () => toon({color: c, side: THREE.DoubleSide})), glowC: (c: string) => memo('e' + c, () => basic({color: c})),
    peg: (w: number, h: number) => memo('peg' + w + ':' + h, () => toon({map: tx(pegC, w / 1.2, h / 1.2)})),
    frond: toon({map: clamp(drawFrond('#3fbf5a')), transparent: true, alphaTest: 0.45, side: THREE.DoubleSide}), frondD: toon({map: clamp(drawFrond('#2a9a4a')), transparent: true, alphaTest: 0.45, side: THREE.DoubleSide}),
    conc: toon({map: tx(drawConc(), 4, 4)}), sofa: toon({map: tx(drawFabric('#666e7c'), 2, 2)}), sofaD: toon({map: tx(drawFabric('#565d6a'), 2, 2)}),
    cushion: toon({map: tx(drawFabric('#ffcc1a'))}), tropic: toon({map: tx(drawTropic())}), crate: toon({map: tx(drawCrate())}),
    tv: basic({map: clamp(hi(1, drawTV)), toneMapped: false}), rug: toon({map: clamp(hi(1, drawRug))}),
    posters: Array.from({length: 10}, (_, k) => toon({map: clamp(drawPoster(k))})),
    tvGlow: add(drawGlow('80,200,255'), '#9fe8ff'), warmGlow: add(drawGlow()), winGlow: add(drawGlow('255,236,170'), '#fff0c0'),
    plank: toon({map: tx(drawPlank(), 3, 3)}), blanket: toon({map: tx(drawBlanket(), 2, 2)}), sajadah: toon({map: clamp(drawSajadah())}),
    winNight: basic({map: clamp(drawWindowSky(false))}), winDay: basic({map: clamp(drawWindowSky(true))}), curtain: toon({map: tx(drawCurtain(), 1, 1)}),
    wallClock: toon({map: clamp(drawClockWall()), transparent: true, alphaTest: 0.5}),
    musala: toon({map: clamp(hi(1, () => drawMusalaFront(false)))}), musalaLit: basic({map: clamp(hi(1, () => drawMusalaFront(true))), toneMapped: true}),
    tile: toon({map: tx(drawTile(), 4, 4)}),
    skyDay: basic({map: clamp(hi(1, () => drawSky(false))), side: THREE.BackSide, depthWrite: false}), skyNight: basic({map: clamp(hi(1, () => drawSky(true))), side: THREE.BackSide, depthWrite: false}),
    beam: new THREE.MeshBasicMaterial({color: '#fff1c0', transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, side: THREE.DoubleSide}),
    fx,
  };
}
export const useSemMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const G_BOX = new THREE.BoxGeometry(1, 1, 1), G_PLANE = new THREE.PlaneGeometry(1, 1), G_BALL = new THREE.SphereGeometry(1, 20, 14), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 18);
const G_DOME = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh geometry={G_BOX} position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow />);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; r3?: V3; rt?: number}> = ({p, r, h, m, r3, rt}) => (
  rt === undefined ? <mesh geometry={G_CYL} position={p} rotation={r3} scale={[r, h, r]} material={m} castShadow receiveShadow />
    : <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rt, r, h, 18]} /></mesh>);
const Ball: React.FC<{p: V3; r: number | V3; m: THREE.Material}> = ({p, r, m}) => <mesh geometry={G_BALL} position={p} scale={typeof r === 'number' ? [r, r, r] : r} material={m} castShadow receiveShadow />;
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number}> = ({p, s, m, r, ro}) => (
  <mesh geometry={G_PLANE} position={p} rotation={r} scale={[s[0], s[1], 1]} material={m} receiveShadow renderOrder={ro} />);
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);

// ---------- studio ----------
/** a grey fabric sofa in local coords (sitters face +z, centre at the origin): base, seat cushions, backrest, arms */
const Sofa: React.FC<{m: SemMats; w: number; cushion: number[]}> = ({m, w, cushion}) => (<group>
  <Box p={[0, 0.16, 0]} s={[w, 0.24, 0.8]} m={m.sofaD} />
  {[-1, 1].map((s) => <Box key={'c' + s} p={[s * (w / 4 - 0.06), 0.34, 0.05]} s={[w / 2 - 0.16, 0.13, 0.66]} m={m.sofa} />)}
  <Box p={[0, 0.6, -0.31]} s={[w - 0.2, 0.52, 0.2]} m={m.sofa} />
  {[-1, 1].map((s) => <Box key={'a' + s} p={[s * (w / 2 - 0.09), 0.38, 0.0]} s={[0.18, 0.5, 0.8]} m={m.sofa} />)}
  {cushion.map((x, i) => <Box key={'y' + i} p={[x, 0.6, -0.15]} s={[0.4, 0.38, 0.13]} r={[-0.18, 0, i % 2 ? 0.12 : -0.1]} m={m.cushion} />)}
</group>);
const Palm: React.FC<{m: SemMats; p: V3; f: number; h?: number}> = ({m, p, f, h = 1.6}) => (<group position={p}>
  <Cyl p={[0, 0.22, 0]} r={0.2} rt={0.24} h={0.44} m={m.col('#f4f2ee')} />
  <Cyl p={[0, 0.44 + h / 2, 0]} r={0.03} h={h} m={m.col('#7a5a32')} />
  {Array.from({length: 10}, (_, i) => { const a = i * 2.4, sw = 0.04 * Math.sin(f * 0.04 + i), droop = 0.15 + 0.35 * ((i * 7) % 5) / 4, top = 0.44 + h - 0.04 * (i % 3);
    return <group key={i} position={[0, top, 0]} rotation={[0, a, 0]}><group rotation={[0, 0, -droop - sw]}>
      <mesh position={[0.4, 0, 0]} rotation={[Math.PI / 2 - 0.25, 0, 0]} castShadow receiveShadow material={i % 2 ? m.frond : m.frondD}><planeGeometry args={[0.8, 0.3]} /></mesh></group></group>; })}
</group>);
const Pineapple: React.FC<{m: SemMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Ball p={[0, 0.09, 0]} r={[0.07, 0.1, 0.07]} m={m.col('#f2b62a')} />
  {[0, 1.2, 2.4, 3.6, 4.8].map((a, i) => <mesh key={i} position={[Math.cos(a) * 0.02, 0.22, Math.sin(a) * 0.02]} rotation={[0.35 * Math.cos(a), 0, 0.35 * Math.sin(a)]} material={m.colD('#3a9a3a')}><coneGeometry args={[0.025, 0.14, 4]} /></mesh>)}
</group>);
/** a camera-aware wall: drawn only while the camera is on its inner side (more than 0.3 m inside) */
const Wall: React.FC<{m: SemMats; p: V3; ry: number; w: number; h: number; cam: THREE.Vector3; inside: boolean; children?: React.ReactNode}> = ({m, p, ry, w, h, inside, children}) => !inside ? null : (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={G_PLANE} position={[0, h / 2, 0]} scale={[w, h, 1]} material={m.peg(w, h)} receiveShadow />
    <mesh geometry={G_BOX} position={[0, 0.06, 0.012]} scale={[w, 0.12, 0.02]} material={m.col('#e6e4de')} />
    {children}
  </group>);
const Posters: React.FC<{m: SemMats; xs: number[]; ys: number[]; k0: number}> = ({m, xs, ys, k0}) => (<>{ys.map((y, j) => xs.map((x, i) => {
  const k = (k0 + i * 3 + j * 7) % 10; return <group key={i + ':' + j}><mesh geometry={G_BOX} position={[x, y, 0.012]} scale={[0.62, 0.82, 0.02]} material={m.col('#1d1b22')} />
    <mesh geometry={G_PLANE} position={[x, y, 0.024]} scale={[0.56, 0.75, 1]} material={m.posters[k]} /></group>; }))}</>);

export const Studio: React.FC<{m: SemMats; f: number; st: SemState; cam: THREE.Vector3}> = ({m, f, st, cam}) => {
  const lx = cam.x - SX, lz = cam.z, H = 4.8;
  return (<group position={[SX, 0, 0]}>
    <Plane p={[0, 0, 4.4]} s={[7.8, 14]} m={m.conc} r={FLOOR} />
    <Plane p={[RUG.x - SX, 0.006, RUG.z]} s={[RUG.w, RUG.d]} m={m.rug} r={FLOOR} ro={1} />
    <Wall m={m} p={[0, 0, -2.6]} ry={0} w={7.6} h={H} cam={cam} inside={lz > -2.3}>
      <Posters m={m} xs={[-3.35, -2.6, -1.85, 0.85, 1.6, 2.35, 3.1]} ys={[2.95, 2.0]} k0={0} />
      <Posters m={m} xs={[-1.1, -0.35, 0.4]} ys={[3.0]} k0={5} />
      {/* TV + glow */}
      <mesh geometry={G_PLANE} position={[TV.x - SX, TV.y, 0.03]} scale={[TV.w * 1.9, TV.h * 2.1, 1]} material={m.tvGlow} renderOrder={2} />
      <mesh geometry={G_BOX} position={[TV.x - SX, TV.y, 0.05]} scale={[TV.w + 0.07, TV.h + 0.07, 0.06]} material={m.col('#141318')} />
      <mesh geometry={G_PLANE} position={[TV.x - SX, TV.y, 0.081]} scale={[TV.w, TV.h, 1]} material={st.tv > 0.5 ? m.tv : m.col('#141318')} />
    </Wall>
    <Wall m={m} p={[-3.8, 0, 0.45]} ry={Math.PI / 2} w={6.1} h={H} cam={cam} inside={lx > -3.5}>
      <Posters m={m} xs={[2.35, 1.6, 0.85, 0.1, -0.65]} ys={[2.95, 2.05]} k0={2} />
    </Wall>
    <Wall m={m} p={[3.8, 0, 0.45]} ry={-Math.PI / 2} w={6.1} h={H} cam={cam} inside={lx < 3.5}>
      <Posters m={m} xs={[-2.35, -1.6, -0.85, -0.1]} ys={[2.95, 2.05]} k0={4} />
    </Wall>
    {/* sofas */}
    <group position={[SOFA_C.x - SX, 0, SOFA_C.z]} rotation={[0, SOFA_C.yaw, 0]}><Sofa m={m} w={SOFA_C.w} cushion={[-0.6]} /></group>
    <group position={[SOFA_AB.x - SX, 0, SOFA_AB.z]} rotation={[0, SOFA_AB.yaw, 0]}><Sofa m={m} w={SOFA_AB.w} cushion={[-0.72]} /></group>
    {/* crate of pineapples on a drum stool under the TV, two drum stools in front */}
    <Cyl p={[TV.x - SX, 0.23, -2.28]} r={0.24} h={0.46} m={m.tropic} />
    <Box p={[TV.x - SX, 0.66, -2.28]} s={[0.64, 0.4, 0.42]} m={m.crate} />
    {[[-0.18, -0.02], [0.0, 0.05], [0.18, -0.03], [-0.09, -0.12], [0.1, -0.1]].map(([x, z], i) => <Pineapple key={i} m={m} p={[TV.x - SX + x, 0.84, -2.28 + z]} />)}
    {[[-0.92, -1.72], [-0.22, -1.78]].map(([x, z], i) => <Cyl key={i} p={[TV.x - SX + x + 0.5, 0.23, z]} r={0.22} h={0.46} m={m.tropic} />)}
    <Palm m={m} p={[-1.85, 0, -2.25]} f={f} h={1.45} /><Palm m={m} p={[3.3, 0, -2.2]} f={f} h={1.7} /><Palm m={m} p={[-3.35, 0, -2.25]} f={f} h={1.5} />
    {/* soft ceiling light pools on the walls */}
    <mesh geometry={G_PLANE} position={[-0.5, 3.0, -2.55]} scale={[7, 2.2, 1]} material={m.warmGlow} renderOrder={1} />
  </group>);
};

// ---------- bedroom ----------
export const Kamar: React.FC<{m: SemMats; f: number; st: SemState; cam: THREE.Vector3}> = ({m, f, st, cam}) => {
  const lx = cam.x - KX, lz = cam.z, H = 2.8, k = st.kamar, shake = k.ring > 0 ? Math.sin(f * 2.1) * 0.12 * k.ring : 0;
  const wall = '#3fb8a8';
  return (<group position={[KX, 0, 0]}>
    <Plane p={[0, 0, 0.3]} s={[5.4, 5.0]} m={m.plank} r={FLOOR} />
    {lz > -1.7 && <group position={[0, 0, -2.0]}>
      <mesh geometry={G_PLANE} position={[0, H / 2, 0]} scale={[5.4, H, 1]} material={m.col(wall)} receiveShadow />
      <mesh geometry={G_BOX} position={[0, 0.06, 0.012]} scale={[5.4, 0.12, 0.02]} material={m.col('#f6f2ea')} />
      {/* window: sky (night -> day), frame, curtains, sunbeam */}
      <mesh geometry={G_PLANE} position={[WIN_K.x - KX, WIN_K.y, 0.02]} scale={[WIN_K.w, WIN_K.h, 1]} material={k.day > 0.5 ? m.winDay : m.winNight} />
      {[[0, WIN_K.h / 2, WIN_K.w + 0.1, 0.08], [0, -WIN_K.h / 2, WIN_K.w + 0.1, 0.08], [0, 0, 0.05, WIN_K.h], [-WIN_K.w / 2, 0, 0.08, WIN_K.h], [WIN_K.w / 2, 0, 0.08, WIN_K.h]].map(([x, y, w, h], i) =>
        <mesh key={i} geometry={G_BOX} position={[WIN_K.x - KX + x, WIN_K.y + y, 0.04]} scale={[w, h, 0.05]} material={m.col('#f6f2ea')} />)}
      {[-1, 1].map((s) => <mesh key={s} geometry={G_PLANE} position={[WIN_K.x - KX + s * (WIN_K.w / 2 + 0.16), WIN_K.y - 0.05, 0.06]} scale={[0.34, WIN_K.h + 0.45, 1]} material={m.curtain} />)}
      <mesh geometry={G_PLANE} position={[WIN_K.x - KX, WIN_K.y, 0.07]} scale={[WIN_K.w * 2.2, WIN_K.h * 2.0, 1]} material={m.winGlow} renderOrder={3} visible={k.day > 0.5} />
      <mesh geometry={G_PLANE} position={[0.25, 2.1, 0.03]} scale={[0.5, 0.5, 1]} material={m.wallClock} />
      <mesh position={[0.25, 2.1, 0.05]} rotation={[0, 0, -(k.day > 0.5 ? 10 : 5) / 12 * Math.PI * 2]} material={m.col('#241726')}><boxGeometry args={[0.02, 0.13, 0.01]} /></mesh>
    </group>}
    {k.day > 0.5 && <mesh position={[WIN_K.x - KX - 0.2, 0.9, -1.0]} rotation={[-0.75, 0.25, 0]} material={m.beam} renderOrder={4}><planeGeometry args={[1.1, 2.6]} /></mesh>}
    {lx > -2.3 && <group position={[-2.6, 0, 0]} rotation={[0, Math.PI / 2, 0]}><mesh geometry={G_PLANE} position={[0.3, H / 2, 0]} scale={[5.0, H, 1]} material={m.col('#36a898')} receiveShadow /></group>}
    {lx < 2.3 && <group position={[2.6, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><mesh geometry={G_PLANE} position={[-0.3, H / 2, 0]} scale={[5.0, H, 1]} material={m.col('#36a898')} receiveShadow /></group>}
    {/* bed: frame, mattress, headboard, pillow, blanket mound */}
    <Box p={[(BED.x0 + BED.x1) / 2 - KX, 0.17, (BED.z0 + BED.z1) / 2]} s={[BED.x1 - BED.x0, 0.3, BED.z1 - BED.z0]} m={m.col('#8a5a32')} />
    <Box p={[(BED.x0 + BED.x1) / 2 - KX, 0.38, (BED.z0 + BED.z1) / 2]} s={[BED.x1 - BED.x0 - 0.06, 0.16, BED.z1 - BED.z0 - 0.06]} m={m.col('#f6f2ea')} />
    <Box p={[BED.x0 - KX - 0.03, 0.55, (BED.z0 + BED.z1) / 2]} s={[0.08, 0.9, BED.z1 - BED.z0]} m={m.col('#7a4a2a')} />
    <Box p={[PILLOW[0] - KX, 0.52, PILLOW[2]]} s={[0.42, 0.14, 0.7]} m={m.col('#ffffff')} />
    {k.blanket > 0.5 ? <mesh position={[(BED.x1 - KX) - 0.85, 0.47, (BED.z0 + BED.z1) / 2 + 0.05]} scale={[0.85, 0.2, 0.55]} material={m.blanket} castShadow receiveShadow><sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      : <Box p={[(BED.x1 - KX) - 0.75, 0.48, (BED.z0 + BED.z1) / 2 + 0.25]} s={[1.0, 0.05, 0.62]} r={[0, 0.25, 0]} m={m.blanket} />}
    {/* nightstand at the foot; a shelf over the bed head with the alarm clock (shakes when ringing) */}
    <Box p={[STAND_K[0] - KX, 0.25, STAND_K[2]]} s={[0.42, 0.5, 0.4]} m={m.col('#e8862a')} />
    <Box p={[CLOCK_K[0] - KX, CLOCK_K[1] - 0.03, CLOCK_K[2] - 0.04]} s={[0.62, 0.05, 0.26]} m={m.col('#8a5a32')} />
    {!k.noClock && <group position={[CLOCK_K[0] - KX, CLOCK_K[1], CLOCK_K[2]]} rotation={[0, 0, shake]}>
      <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.col('#e2312b')} castShadow><cylinderGeometry args={[0.09, 0.09, 0.06, 20]} /></mesh>
      <mesh position={[0, 0.11, 0.032]} rotation={[Math.PI / 2, 0, 0]} material={m.col('#ffffff')}><cylinderGeometry args={[0.072, 0.072, 0.01, 20]} /></mesh>
      {[-1, 1].map((s) => <Ball key={s} p={[s * 0.06, 0.21 + (k.ring > 0 ? 0.01 * Math.sin(f * 3 + s) : 0), 0]} r={0.035} m={m.col('#ffd23a')} />)}
      {[-1, 1].map((s) => <Cyl key={'l' + s} p={[s * 0.05, 0.02, 0]} r={0.012} h={0.05} m={m.col('#241726')} />)}
    </group>}
    {/* lamp on the stand, sajadah on the floor */}
    <Cyl p={[STAND_K[0] - KX + 0.06, 0.62, STAND_K[2] - 0.04]} r={0.02} h={0.24} m={m.col('#f6f2ea')} />
    <Cyl p={[STAND_K[0] - KX + 0.06, 0.79, STAND_K[2] - 0.04]} r={0.11} rt={0.07} h={0.14} m={m.col('#ffd23a')} />
    <Box p={[CLOCK_K[0] - KX + 0.2, CLOCK_K[1] + 0.06, CLOCK_K[2] - 0.02]} s={[0.1, 0.13, 0.08]} m={m.col('#3fbf6a')} />
    <Plane p={[SAJADAH.x - KX, 0.006, SAJADAH.z]} s={[0.62, 1.15]} m={m.sajadah} r={[-Math.PI / 2, 0, -Math.PI / 2]} ro={1} />
    <Box p={[1.95, 0.3, -1.75]} s={[0.7, 0.6, 0.4]} m={m.col('#ffd23a')} />
    {st.kamar.sleeper && <Sleep m={m} s={st.kamar.sleeper} cam={cam} />}
  </group>);
};
/** the sleeping head card on the pillow (real head textures, see bust) - its position is in world coords, so undo the room offset */
const sleepTex = new Map<string, THREE.Material>();
const Sleep: React.FC<{m: SemMats; s: NonNullable<Sleeper>; cam: THREE.Vector3}> = ({s, cam}) => {
  const key = s.who + ':' + s.expr; let mat = sleepTex.get(key);
  if (!mat) { const [c, g] = hi(2, () => cv(300, 300)); g.clearRect(0, 0, 300, 300); bust(g, s.who, 150, 160, 400, s.expr);
    mat = new THREE.MeshBasicMaterial({map: tx(c), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, toneMapped: false}); sleepTex.set(key, mat); }
  if (s.k <= 0.002) return null;
  const p: V3 = [s.p[0] - KX, s.p[1], s.p[2]];
  return <mesh geometry={G_PLANE} position={p} rotation={[0, yawTo(cam, s.p), s.rz]} scale={[0.75 * s.k, 0.75 * s.k, 1]} material={mat} renderOrder={6} />;
};

// ---------- musala + sky ----------
export const Musala: React.FC<{m: SemMats; f: number; st: SemState}> = ({m, st}) => {
  const W = 5.2, D = 4.4, H = 3.0;
  return (<group position={[MX, 0, MZ]}>
    <Plane p={[9.75, 0.002, 0]} s={[29.5, 26]} m={m.col('#c9c2b2')} r={FLOOR} />
    <Box p={[-D / 2 - 0.55, 0.09, 0]} s={[1.1, 0.18, W + 0.6]} m={m.tile} />
    <Box p={[0, H / 2 + 0.18, 0]} s={[D, H, W]} m={m.col('#f6f3ea')} />
    <mesh geometry={G_PLANE} position={[-D / 2 - 0.006, H / 2 + 0.18, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[W, H, 1]} material={st.musalaLit > 0.5 ? m.musalaLit : m.musala} />
    <Box p={[0, H + 0.26, 0]} s={[D + 0.5, 0.16, W + 0.5]} m={m.col('#1f9a5a')} />
    <Cyl p={[0, H + 0.5, 0]} r={1.15} h={0.32} m={m.col('#f6f3ea')} />
    <mesh geometry={G_DOME} position={[0, H + 0.66, 0]} scale={[1.2, 1.3, 1.2]} material={m.col('#2fbf6a')} castShadow receiveShadow />
    <Cyl p={[0, H + 2.05, 0]} r={0.035} h={0.3} m={m.col('#e8b830')} />
    <mesh position={[0, H + 2.32, 0]} rotation={[0, Math.PI / 2, 0]} material={m.colD('#ffd23a')}><torusGeometry args={[0.13, 0.035, 8, 20, Math.PI * 1.5]} /></mesh>
    {/* minaret with a TOA horn */}
    <group position={[-1.0, 0, -W / 2 - 0.8]}>
      <Cyl p={[0, 2.6, 0]} r={0.36} h={5.2} m={m.col('#f6f3ea')} />
      {[1.6, 3.4].map((y) => <Cyl key={y} p={[0, y, 0]} r={0.42} h={0.12} m={m.col('#1f9a5a')} />)}
      <Cyl p={[0, 5.3, 0]} r={0.5} h={0.18} m={m.col('#1f9a5a')} />
      <mesh position={[0, 5.75, 0]} material={m.col('#2fbf6a')} castShadow><coneGeometry args={[0.45, 0.8, 16]} /></mesh>
      <mesh position={[-0.42, 4.6, 0.0]} rotation={[0, 0, Math.PI / 2 + 0.3]} material={m.col('#d8d8d0')} castShadow><cylinderGeometry args={[0.16, 0.04, 0.36, 12, 1, true]} /></mesh>
    </group>
    {/* sandals on the teras */}
    {[[-D / 2 - 0.4, 0.5], [-D / 2 - 0.35, 0.75], [-D / 2 - 0.45, -0.6]].map(([x, z], i) => <Box key={i} p={[x, 0.2, z]} s={[0.22, 0.03, 0.1]} m={m.col(['#3a7ad8', '#e2312b', '#2a2930'][i])} />)}
    {st.musalaLit > 0.5 && <mesh geometry={G_PLANE} position={[-D / 2 - 0.3, 1.4, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[W * 1.4, H * 1.3, 1]} material={m.winGlow} renderOrder={3} />}
    {/* filler: kampung houses between the warung and the musala, more behind it, coconut palms over the roofs */}
    {([[-5.4, -5.6, 3.4, '#ffb03a', '#a83a2a'], [-5.6, 5.9, 3.6, '#7fd0ff', '#c8482a'], [5.6, -5.4, 3.8, '#ff8fb0', '#8a3a2a'], [5.4, 5.6, 3.8, '#b48aff', '#a83a2a'], [10.2, 0.2, 4.4, '#ffe066', '#c8482a']] as [number, number, number, string, string][]).map(([x, z, w, c, r], i) =>
      <group key={'h' + i} position={[x, 0, z]}>
        <Box p={[0, 1.3, 0]} s={[w, 2.6, 3.6]} m={m.col(c)} />
        <mesh position={[0, 3.05, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.95, w + 0.4, 2.4]} material={m.col(r)} castShadow receiveShadow><cylinderGeometry args={[1, 1, 1, 3]} /></mesh>
        <Box p={[0, 1.0, z < 0 ? 1.81 : -1.81]} s={[0.8, 2.0, 0.04]} m={m.col('#6a4024')} cast={false} />
      </group>)}
    {([[3.2, -4.0, 0.25], [7.6, 3.4, -0.2], [8.4, -3.2, 0.15], [-3.4, 4.3, -0.25], [12.5, -1.8, 0.1]] as [number, number, number][]).map(([x, z, lean], i) => <group key={'p' + i} position={[x, 0, z]} rotation={[lean, 0, lean * 0.6]}>
      <Cyl p={[0, 3.2, 0]} r={0.14} rt={0.1} h={6.4} m={m.col('#8a6a42')} />
      {Array.from({length: 8}, (_, k) => { const a = k * 0.785; return <mesh key={k} position={[Math.cos(a) * 0.7, 6.25, Math.sin(a) * 0.7]} rotation={[0, -a, -0.5]} material={m.colD(k % 2 ? '#2f9a4a' : '#3fbf5a')} castShadow><planeGeometry args={[1.7, 0.34]} /></mesh>; })}
      <Ball p={[0, 6.15, 0]} r={0.22} m={m.col('#6a8a2a')} />
    </group>)}
  </group>);
};
export const KampungSky: React.FC<{m: SemMats; st: SemState; cam: THREE.Vector3}> = ({m, st, cam}) => !st.sky ? null : (
  <mesh material={st.night > 0.5 ? m.skyNight : m.skyDay} position={[cam.x, 0, cam.z]} rotation={[0, 0, 0]} renderOrder={-30}><sphereGeometry args={[300, 32, 16]} /></mesh>);
export const Glows: React.FC<{m: SemMats; f: number; st: SemState; cam: THREE.Vector3}> = ({m, f, st, cam}) => (<>{st.glows.map((g, i) => {
  const fl = 1 + 0.08 * Math.sin(f * 0.9 + i * 2.1) + 0.05 * Math.sin(f * 2.3 + i), s = (g.s ?? 1) * fl * g.k;
  return s <= 0.002 ? null : <group key={i}><mesh geometry={G_PLANE} position={g.p} rotation={[0, yawTo(cam, g.p), 0]} scale={[s, s, 1]} material={m.fx.glow} renderOrder={60 + i} />
    {(g.light ?? 0) > 0 && <pointLight position={g.p} intensity={(g.light ?? 0) * fl * g.k} distance={6} decay={1.4} color={'#ffa850'} />}</group>; })}</>);

/** camera-facing comic cards. Depth-ignoring ones go to the engine Overlay (drawn after the lens blur, always sharp) */
const Bill: React.FC<{p: V3; m: THREE.Material; w: number; h: number; cam: THREE.Vector3; k?: number; ro?: number; rz?: number; fl?: boolean}> = ({p, m, w, h, cam, k = 1, ro = 30, rz = 0, fl}) =>
  k <= 0.002 ? null : <mesh geometry={G_PLANE} position={p} rotation={[0, yawTo(cam, p), rz]} scale={[w * k * (fl ? -1 : 1), h * k, 1]} material={m} renderOrder={ro} />;
export const SemFx: React.FC<{m: SemMats; cam: THREE.Vector3; fx: FxItem[]}> = ({m, cam, fx}) => {
  const top = (e: FxItem) => !e.behind && (m.fx[e.id] as THREE.MeshBasicMaterial).depthTest === false;
  const bill = (e: FxItem, i: number) => { const [w, h] = FX_SIZE[e.id], s = e.s ?? 1;
    return <Bill key={'fx' + i} p={e.p} m={m.fx[e.id]} w={w * s} h={h * s} cam={cam} k={e.k} rz={e.rz ?? 0} ro={e.behind ? -1 : (e.ro ?? 40 + i)} fl={e.fl} />; };
  return (<>
    <Overlay>{fx.map((e, i) => top(e) ? bill(e, i) : null)}</Overlay>
    {fx.map((e, i) => top(e) ? null : bill(e, i))}
  </>);
};

export const SemingguSet: React.FC<{m: SemMats; f: number; st: SemState; cam: THREE.Vector3}> = ({m, f, st, cam}) => (<>
  {cam.x > SX - 25 && cam.x < SX + 25 && <Studio m={m} f={f} st={st} cam={cam} />}
  {cam.x > KX - 15 && cam.x < KX + 15 && <Kamar m={m} f={f} st={st} cam={cam} />}
  {cam.x < 120 && <Musala m={m} f={f} st={st} />}
  {cam.x < 120 && <KampungSky m={m} st={st} cam={cam} />}
</>);

type B = [number, number, number, number, number, number, string];
/** checker boxes: studio walls + sofas (backs/arms) + TV furniture, bedroom walls + bed + stand, the musala */
export function seminggaSolids(): B[] {
  const out: B[] = [];
  out.push([SX - 3.8, SX + 3.8, 0, 4.8, -2.66, -2.6, 'studio back wall'], [SX - 3.86, SX - 3.8, 0, 4.8, -2.6, 3.5, 'studio left wall'], [SX + 3.8, SX + 3.86, 0, 4.8, -2.6, 3.5, 'studio right wall']);
  out.push([TV.x - 0.34, TV.x + 0.34, 0, 0.98, -2.52, -2.06, 'crate + stool']);
  out.push([KX - 2.6, KX + 2.6, 0, 2.8, -2.06, -2.0, 'kamar back wall'], [BED.x0, BED.x1, 0, 0.46, BED.z0, BED.z1, 'bed'], [STAND_K[0] - 0.21, STAND_K[0] + 0.21, 0, 0.5, STAND_K[2] - 0.2, STAND_K[2] + 0.2, 'nightstand']);
  out.push([MX - 2.2, MX + 2.2, 0, 3.2, MZ - 2.6, MZ + 2.6, 'musala']);
  return out;
}
export const seminggaLogicSolids = (): B[] => seminggaSolids();
