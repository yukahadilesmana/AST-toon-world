// ENGINE kit "sofapod": a bright sofa podcast studio plus two told-story places (made for "Haji Bolot / malu sama Bolot", 2026-12-22).
// One kit, places far apart on x (only the current room is drawn):
//   STUDIO  (x -4.6..4.6)  white pegboard walls (every hole drawn), a row of seven framed original illustration posters, a TV on a black
//           stand showing an original PODCAST logo, a tall palm and a monstera, two mosaic drum side tables with pineapples, a bottle and a
//           cactus, a single charcoal fabric sofa (left, the storyteller) and a two-seater (right, the pair), a patterned rug, mic cables
//   KAMAR   (x -40..-32)   a small bedroom before dawn: deep blue walls, a window with a pink-orange dawn sky, a wooden bed with a striped
//           blanket, a nightstand with a red alarm clock and a lamp, a wardrobe, a wood floor with a round rug
//   SYUTING (x 80..100)    an early-morning TV shoot outdoors: a Betawi house facade (green walls, yellow gigi balang trim, a porch),
//           a film camera on a tripod, two softbox lights, a director's chair with a clapperboard, cables, a sunrise sky
// Ground y = 0, back walls at -z, the camera side is +z. All story state comes in SofapodState (a pure function of the frame).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';
import {cv, tx, INK, rrect, drawGlow, Box, Cyl, Plane} from '../studio/studio';

export type SRoom = 'studio' | 'kamar' | 'syuting' | 'taman';
export type SofapodState = {room: SRoom; ring: number; dawn: number; blanket: number; floorPhone: V3 | null};
export const SOFAPOD0 = (room: SRoom): SofapodState => ({room, ring: 0, dawn: 0, blanket: 1, floorPhone: null});

// ---------- layout ----------
type RoomBox = {x0: number; x1: number; z0: number; z1: number; h: number};
export const CORNER = {x: 0.05, z: -4.5};   // the studio is a pegboard corner: two walls at 45 degrees meeting behind the TV
export const STUDIO: RoomBox = {x0: -9, x1: 9, z0: -4.5, z1: 14, h: 5.2};
/** sofas: centre, yaw (turned toward the middle of the room) */
export const SOFA1 = {p: [-1.95, 0, -1.05] as V3, ry: 0.42, w: 1.7};
export const SOFA2 = {p: [1.6, 0, -1.3] as V3, ry: -0.34, w: 1.95};
const onSofa = (s: {p: V3; ry: number}, lx: number, lz = 0.06): V3 => [s.p[0] + lx * Math.cos(s.ry) + lz * Math.sin(s.ry), 0, s.p[2] - lx * Math.sin(s.ry) + lz * Math.cos(s.ry)];
/** seated hosts: the storyteller on the single sofa, the pair on the two-seater (glasses guy left, big guy right) */
export const SEAT_RADIT: V3 = onSofa(SOFA1, 0.4, 0.1);
export const SEAT_PICAN: V3 = onSofa(SOFA2, -0.47, 0.1);
export const SEAT_AWWE: V3 = onSofa(SOFA2, 0.49, 0.1);
export const TV_P: V3 = [0.05, 0, -3.45];
export const KAMAR: RoomBox = {x0: -40, x1: -32, z0: -2.4, z1: 10, h: 3.0};
export const BED = {x: -36.6, z: -1.35, l: 2.1, w: 1.25, h: 0.46};
export const NIGHT: V3 = [-35.05, 0, -2.0];
export const SYUTING = {x0: 80, x1: 100, cx: 90};
export const HOUSE = {x: 90, z: -3.4, w: 6.4, d: 2.4, h: 3.0};
export const CAMERA_P: V3 = [92.4, 0, 0.3];

// ---------- textures (all canvas-painted, high resolution) ----------
let seed = 517; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
const FONT = '"Archivo Black", Impact, sans-serif';
function drawPegboard() { const [c, g] = cv(768, 768); g.fillStyle = '#f1f2f4'; g.fillRect(0, 0, 768, 768);
  for (let k = 0; k < 2200; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(150,155,170,.08)'; g.fillRect(rnd() * 768, rnd() * 768, 2, 2); }
  const S = 32;
  for (let y = S / 2; y < 768; y += S) for (let x = S / 2; x < 768; x += S) {
    g.beginPath(); g.arc(x, y, 6.2, 0, 7); g.fillStyle = '#8a8e9a'; g.fill();
    g.beginPath(); g.arc(x + 0.8, y + 1.2, 4.6, 0, 7); g.fillStyle = '#3e414c'; g.fill();
    g.beginPath(); g.arc(x - 1.2, y - 1.6, 6.6, Math.PI * 0.95, Math.PI * 1.55); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.4; g.stroke(); }
  g.fillStyle = 'rgba(120,124,138,.35)'; g.fillRect(0, 0, 768, 3); g.fillRect(0, 0, 3, 768);
  return c; }
function drawFabric(base: string, dark: string, light: string) { const [c, g] = cv(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 4) { g.fillStyle = y % 8 ? dark : light; g.globalAlpha = 0.28; g.fillRect(0, y, 512, 2); }
  for (let x = 0; x < 512; x += 4) { g.fillStyle = x % 8 ? light : dark; g.globalAlpha = 0.16; g.fillRect(x, 0, 2, 512); }
  g.globalAlpha = 1;
  for (let k = 0; k < 5000; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.1)'; g.fillRect(rnd() * 512, rnd() * 512, 2, 1); }
  return c; }
function drawWoodTop() { const [c, g] = cv(512, 512); g.fillStyle = '#c9925a'; g.fillRect(0, 0, 512, 512);
  for (let r = 10; r < 360; r += 7 + rnd() * 8) { g.beginPath(); g.ellipse(256 + rnd() * 6, 256 + rnd() * 6, r, r * 0.96, 0, 0, 7); g.strokeStyle = `rgba(110,62,28,${0.15 + rnd() * 0.2})`; g.lineWidth = 1.5 + rnd() * 2; g.stroke(); }
  return c; }
function drawPlanks(cols: string[]) { const [c, g] = cv(1024, 1024);
  for (let r = 0; r < 8; r++) { const y = r * 128, off = (r * 337) % 1024;
    for (let k = -2; k < 3; k++) { const x = off + k * 512; g.fillStyle = cols[(r + k + 4) % cols.length]; g.fillRect(x, y, 512, 128);
      g.strokeStyle = 'rgba(80,40,14,.25)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const yy = y + 12 + rnd() * 104; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + 160, yy + 6, x + 340, yy - 6, x + 512, yy + 2); g.stroke(); }
      g.beginPath(); g.ellipse(x + 100 + rnd() * 300, y + 30 + rnd() * 70, 12, 6, 0, 0, 7); g.strokeStyle = 'rgba(80,40,14,.35)'; g.stroke();
      g.fillStyle = 'rgba(50,24,8,.55)'; g.fillRect(x, y, 4, 128); }
    g.fillStyle = 'rgba(50,24,8,.6)'; g.fillRect(0, y, 1024, 4); }
  return c; }
function drawPineSkin() { const [c, g] = cv(512, 512); g.fillStyle = '#d99a2a'; g.fillRect(0, 0, 512, 512);
  const S = 64; for (let y = -S; y < 512 + S; y += S / 2) for (let x = -S; x < 512 + S; x += S) { const ox = (Math.round(y / (S / 2)) % 2) * S / 2;
    g.beginPath(); g.moveTo(x + ox, y - S / 2); g.lineTo(x + ox + S / 2, y); g.lineTo(x + ox, y + S / 2); g.lineTo(x + ox - S / 2, y); g.closePath();
    const v = g.createRadialGradient(x + ox - 6, y - 8, 2, x + ox, y, S / 2); v.addColorStop(0, '#ffd25a'); v.addColorStop(0.6, '#e8a22e'); v.addColorStop(1, '#a8661a'); g.fillStyle = v; g.fill();
    g.strokeStyle = '#7a4a14'; g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(x + ox, y, 3, 0, 7); g.fillStyle = '#5a3410'; g.fill(); }
  return c; }
function drawFrond() { const [c, g] = cv(512, 128); g.clearRect(0, 0, 512, 128);
  g.strokeStyle = '#2a7a34'; g.lineWidth = 5; g.beginPath(); g.moveTo(4, 64); g.quadraticCurveTo(250, 50, 508, 70); g.stroke();
  for (let i = 0; i < 26; i++) { const x = 14 + i * 19, l = 58 * (1 - i / 30);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, 62); g.quadraticCurveTo(x + 14, 62 + s * l * 0.6, x + 22, 62 + s * l); g.quadraticCurveTo(x + 6, 62 + s * l * 0.5, x, 62);
      g.fillStyle = i % 2 ? '#3fb04e' : '#2f9a44'; g.fill(); g.strokeStyle = 'rgba(20,70,30,.55)'; g.lineWidth = 1.2; g.stroke(); } }
  return c; }
function drawMonstera() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256);
  g.beginPath(); g.moveTo(128, 246); g.bezierCurveTo(10, 200, 6, 40, 128, 14); g.bezierCurveTo(250, 40, 246, 200, 128, 246); g.fillStyle = '#2f9a4a'; g.fill(); g.strokeStyle = '#1e6a32'; g.lineWidth = 4; g.stroke();
  g.globalCompositeOperation = 'destination-out';
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 60 + i * 42; g.beginPath(); g.moveTo(128 + s * 30, y); g.lineTo(128 + s * 130, y - 20); g.lineTo(128 + s * 130, y + 8); g.lineTo(128 + s * 34, y + 14); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(128 + s * 22, y + 18, 6, 9, 0, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#7ad07a'; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 240); g.lineTo(128, 24); g.stroke();
  return c; }
function drawSkyDawn(k: number) { const [c, g] = cv(1024, 512); const v = g.createLinearGradient(0, 0, 0, 512);
  if (k === 0) { v.addColorStop(0, '#3a6ad8'); v.addColorStop(0.5, '#9ab8ff'); v.addColorStop(0.8, '#ffb0a0'); v.addColorStop(1, '#ffd88a'); }
  else { v.addColorStop(0, '#2a2a6a'); v.addColorStop(0.55, '#8a5ab0'); v.addColorStop(0.85, '#ff8a7a'); v.addColorStop(1, '#ffc07a'); }
  g.fillStyle = v; g.fillRect(0, 0, 1024, 512);
  for (const [x, y, s] of [[150, 170, 1], [560, 120, 1.2], [880, 200, 0.9]]) { g.fillStyle = k === 0 ? 'rgba(255,240,230,.95)' : 'rgba(255,190,200,.8)';
    for (const [dx, dy, r] of [[0, 0, 40], [44, -16, 52], [94, 0, 40], [46, 12, 44]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); } }
  return c; }
function drawBetawi() { const [c, g] = cv(1024, 512); g.fillStyle = '#3fa86a'; g.fillRect(0, 0, 1024, 512);
  for (let x = 0; x < 1024; x += 16) { g.fillStyle = x % 32 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; g.fillRect(x, 0, 8, 512); }
  // windows with jalousie louvres and shutters, a double door in the middle
  for (const x of [90, 290, 694, 894]) { g.fillStyle = '#ffd23a'; g.fillRect(x - 70, 140, 140, 230); g.fillStyle = '#8a4a2a'; g.fillRect(x - 60, 150, 120, 210);
    g.strokeStyle = '#5a2e18'; g.lineWidth = 4; for (let y = 160; y < 360; y += 14) { g.beginPath(); g.moveTo(x - 60, y); g.lineTo(x + 60, y); g.stroke(); } g.fillStyle = '#ffd23a'; g.fillRect(x - 3, 150, 6, 210); }
  g.fillStyle = '#ffd23a'; g.fillRect(412, 100, 200, 412); g.fillStyle = '#9a5a32'; g.fillRect(426, 114, 82, 398); g.fillRect(516, 114, 82, 398);
  g.strokeStyle = '#5a2e18'; g.lineWidth = 6; for (const x of [426, 516]) { g.strokeRect(x + 12, 140, 58, 150); g.strokeRect(x + 12, 320, 58, 160); }
  return c; }
function drawGigi() { const [c, g] = cv(1024, 128); g.clearRect(0, 0, 1024, 128); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 1024, 40);
  for (let x = 0; x < 1024; x += 32) { g.beginPath(); g.moveTo(x, 38); g.lineTo(x + 32, 38); g.lineTo(x + 24, 80); g.lineTo(x + 16, 118); g.lineTo(x + 8, 80); g.closePath(); g.fill(); }
  g.fillStyle = '#e8322a'; for (let x = 16; x < 1024; x += 32) { g.beginPath(); g.arc(x, 62, 5, 0, 7); g.fill(); }
  return c; }
function drawRoofTile() { const [c, g] = cv(256, 256); g.fillStyle = '#b8442a'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(60,16,8,.45)'; g.fillRect(0, y, 256, 4); for (let x = (y / 32) % 2 * 16; x < 256; x += 32) { g.fillStyle = 'rgba(255,200,170,.18)'; g.beginPath(); g.arc(x + 16, y + 18, 13, Math.PI, 0); g.fill(); } }
  return c; }
function drawPaving() { const [c, g] = cv(512, 512); g.fillStyle = '#8a8078'; g.fillRect(0, 0, 512, 512);
  const cols = ['#c8bcb0', '#bcb0a2', '#d4c8ba', '#b2a698'];
  for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { const x = i * 64 + (j % 2) * 32, y = j * 32; g.fillStyle = cols[(i + j * 3 + 16) % 4]; g.fillRect(x + 2, y + 2, 60, 28);
    g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 2, y + 2, 60, 4); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x + 2, y + 26, 60, 4); }
  return c; }
function drawGrass() { const [c, g] = cv(512, 512); g.fillStyle = '#4fb84a'; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 2400; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(30,110,40,.4)' : 'rgba(170,230,120,.4)'; g.fillRect(rnd() * 512, rnd() * 512, 2, 6); }
  return c; }
function drawBlanket() { const [c, g] = cv(512, 512); g.fillStyle = '#ffb02a'; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = '#ff5a3c'; g.fillRect(x, 0, 22, 512); g.fillStyle = '#f4f1ea'; g.fillRect(x + 30, 0, 8, 512); }
  for (let y = 0; y < 512; y += 64) { g.fillStyle = 'rgba(255,90,60,.4)'; g.fillRect(0, y, 512, 18); }
  for (let k = 0; k < 3000; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)'; g.fillRect(rnd() * 512, rnd() * 512, 2, 1); }
  return c; }
function drawBlueWall() { const [c, g] = cv(512, 512); g.fillStyle = '#2f5fb8'; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 4000; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,40,.06)'; g.fillRect(rnd() * 512, rnd() * 512, 3, 3); }
  g.fillStyle = '#ffd23a'; for (let x = 32; x < 512; x += 64) for (let y = 32; y < 512; y += 64) { g.beginPath(); g.arc(x + ((y / 64) % 2) * 32, y, 4, 0, 7); g.fill(); }
  return c; }
function drawClockFace() { const [c, g] = cv(256, 256); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
  g.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.arc(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96, i % 3 ? 5 : 9, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(-Math.PI / 2 + 4.5 / 12 * Math.PI * 2) * 52, 128 + Math.sin(-Math.PI / 2 + 4.5 / 12 * Math.PI * 2) * 52); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 40); g.stroke();
  return c; }
function drawSoftbox() { const [c, g] = cv(256, 256); const v = g.createRadialGradient(128, 128, 10, 128, 128, 170); v.addColorStop(0, '#ffffff'); v.addColorStop(1, '#ffe8c8'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(200,170,130,.4)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 256); g.moveTo(256, 0); g.lineTo(0, 256); g.stroke(); return c; }
function drawClapper() { const [c, g] = cv(256, 256); g.fillStyle = '#18171d'; g.fillRect(0, 60, 256, 196);
  g.fillStyle = '#ffffff'; for (let x = -40; x < 256; x += 52) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 26, 0); g.lineTo(x + 52, 56); g.lineTo(x + 26, 56); g.closePath(); g.fill(); }
  g.fillStyle = '#18171d'; g.fillRect(0, 0, 256, 6);
  g.strokeStyle = '#f4f1ea'; g.lineWidth = 4; for (const y of [110, 160, 210]) { g.beginPath(); g.moveTo(16, y); g.lineTo(240, y); g.stroke(); } g.beginPath(); g.moveTo(128, 110); g.lineTo(128, 250); g.stroke();
  return c; }
function drawRoundRug() { const [c, g] = cv(512, 512); const ring = (r: number, col: string) => { g.beginPath(); g.arc(256, 256, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); };
  ring(254, '#2a1f2e'); ring(244, '#1f8a8a'); ring(206, '#ffd23a'); ring(196, '#1f8a8a'); ring(150, '#f26b3a'); ring(140, '#1f8a8a'); ring(80, '#ffd23a'); ring(70, '#f26b3a');
  g.strokeStyle = 'rgba(42,31,46,.35)'; g.lineWidth = 3; for (let a = 0; a < 48; a++) { const t = (a / 48) * Math.PI * 2; g.beginPath(); g.moveTo(256 + Math.cos(t) * 210, 256 + Math.sin(t) * 210); g.lineTo(256 + Math.cos(t) * 240, 256 + Math.sin(t) * 240); g.stroke(); }
  return c; }
function drawChairCanvas() { const [c, g] = cv(256, 128); g.fillStyle = '#e8322a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ffd23a'; g.fillRect(0, 54, 256, 20); return c; }

// ---- "Podcast Seminggu" studio artwork (rebuilt from the user's earlier reel): lettered posters, TV logo board, ON AIR box, pineapple rug
const fitFont = (g: CanvasRenderingContext2D, txt: string, size: number, maxW: number) => { let s = size; g.font = `${s}px ${FONT}`; while (g.measureText(txt).width > maxW && s > 20) { s -= 3; g.font = `${s}px ${FONT}`; } return s; };
const label = (g: CanvasRenderingContext2D, txt: string, x: number, y: number, size: number, maxW: number, fill: string, stroke = INK, lw = 12) => {
  fitFont(g, txt, size, maxW); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(txt, x, y); g.fillStyle = fill; g.fillText(txt, x, y); };
const starP = (g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, lw = 6) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };
function drawSemPoster(k: number) { const [c, g] = cv(560, 760); const W = 560, H = 760; g.lineJoin = 'round';
  const bg = (a: string, b: string, y0 = 0, y1 = H) => { const v = g.createLinearGradient(0, y0, 0, y1); v.addColorStop(0, a); v.addColorStop(1, b); g.fillStyle = v; g.fillRect(0, y0, W, y1 - y0); };
  const ink = (lw = 8) => { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };
  if (k === 0) {   // a furry green monster with yellow eyes, teal night
    bg('#0f5c5a', '#06312f');
    for (let i = 0; i < 26; i++) { g.beginPath(); const x = i * 23; g.moveTo(x - 14, H); g.lineTo(x, H - 70 - rnd() * 60); g.lineTo(x + 14, H); g.fillStyle = i % 2 ? '#1f8a4a' : '#2fa85a'; g.fill(); }
    g.save(); g.translate(W / 2, 470);
    for (let i = 0; i < 260; i++) { const a = rnd() * Math.PI * 2, r0 = 120 + rnd() * 20, r1 = 165 + rnd() * 36; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 1.05); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 1.05); g.lineWidth = 9; g.strokeStyle = i % 3 ? '#2f9a52' : '#1f6a3a'; g.lineCap = 'round'; g.stroke(); }
    g.beginPath(); g.ellipse(0, 0, 160, 168, 0, 0, 7); g.fillStyle = '#3fae5e'; g.fill();
    for (let i = 0; i < 160; i++) { const a = rnd() * 7, r = rnd() * 150; g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a) * r + 6, Math.sin(a) * r + 14); g.lineWidth = 4; g.strokeStyle = 'rgba(20,80,40,.55)'; g.stroke(); }
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 62, -40, 46, 40, 0, 0, 7); g.fillStyle = '#ffe23a'; g.fill(); ink(7); g.beginPath(); g.ellipse(s * 62, -40, 9, 32, 0, 0, 7); g.fillStyle = INK; g.fill();
      g.beginPath(); g.moveTo(s * 20, -92); g.lineTo(s * 108, -70); ink(10); }
    g.beginPath(); g.moveTo(-100, 50); g.quadraticCurveTo(0, 150, 100, 50); g.closePath(); g.fillStyle = '#2a0a1a'; g.fill(); ink(7);
    g.fillStyle = '#ffffff'; for (let x = -84; x < 84; x += 28) { g.beginPath(); g.moveTo(x, 56); g.lineTo(x + 14, 84); g.lineTo(x + 28, 56); g.fill(); }
    g.restore();
    label(g, 'PODCAST', W / 2, 84, 100, 480, '#ffd23a'); label(g, 'SEMINGGU', W / 2, 176, 100, 480, '#ffd23a');
  } else if (k === 1) {   // an orange car full of friends by the sea, a big rock
    bg('#7fd2ff', '#c8efff', 0, 430); bg('#2a8ad8', '#1a5ab0', 430, 560); bg('#ffe0a0', '#f4c070', 560, H);
    g.beginPath(); g.moveTo(-20, 560); g.lineTo(60, 300); g.quadraticCurveTo(150, 230, 230, 330); g.lineTo(300, 560); g.closePath(); g.fillStyle = '#7a6aa8'; g.fill(); ink(8);
    g.beginPath(); g.moveTo(80, 330); g.lineTo(130, 290); g.lineTo(170, 340); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 8; g.stroke();
    g.save(); g.translate(300, 590);
    g.beginPath(); g.moveTo(-170, 50); g.lineTo(-170, -10); g.quadraticCurveTo(-160, -30, -120, -34); g.lineTo(-90, -100); g.lineTo(90, -100); g.lineTo(130, -34); g.quadraticCurveTo(170, -30, 175, 0); g.lineTo(175, 50); g.closePath(); g.fillStyle = '#ff8a2a'; g.fill(); ink(8);
    g.fillStyle = '#bfeaff'; g.fillRect(-80, -90, 70, 52); g.fillRect(6, -90, 76, 52);
    for (const x of [-60, -20, 44]) { g.beginPath(); g.arc(x, -58, 17, 0, 7); g.fillStyle = '#ffffff'; g.fill(); ink(5); g.beginPath(); g.arc(x, -66, 15, Math.PI, 0); g.fillStyle = INK; g.fill(); }
    for (const x of [-105, 115]) { g.beginPath(); g.arc(x, 52, 32, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x, 52, 13, 0, 7); g.fillStyle = '#d8d8e0'; g.fill(); }
    g.restore();
    label(g, 'PODCAST', W / 2, 84, 100, 480, '#ff4a5a'); label(g, 'SEMINGGU', W / 2, 176, 100, 480, '#ff4a5a');
  } else if (k === 2) {   // friends riding a red surfboard at sunset
    bg('#2a1020', '#9a2a2a'); g.beginPath(); g.arc(W / 2, 400, 150, 0, 7); g.fillStyle = '#ff9a2a'; g.fill();
    g.strokeStyle = '#2fd0c6'; g.lineWidth = 10; for (let i = 0; i < 5; i++) { g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, 560 + i * 44 + Math.sin(x / 40 + i) * 10); g.stroke(); }
    g.save(); g.translate(W / 2, 520); g.rotate(-0.35);
    g.beginPath(); g.ellipse(0, 0, 220, 50, 0, 0, 7); g.fillStyle = '#e8322a'; g.fill(); ink(8); g.fillStyle = '#ffffff'; g.fillRect(-200, -6, 400, 12);
    for (const x of [-110, -10, 90]) { g.fillStyle = '#ffffff'; g.fillRect(x - 12, -110, 24, 66); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(x - 12, -110, 24, 66);
      g.beginPath(); g.arc(x, -132, 22, 0, 7); g.fillStyle = '#ffffff'; g.fill(); ink(5); g.beginPath(); g.moveTo(x - 12, -96); g.lineTo(x - 40, -120); g.moveTo(x + 12, -96); g.lineTo(x + 40, -120); ink(6); }
    g.restore();
    label(g, 'PODCAST', W / 2, 84, 100, 480, '#ffb03a'); label(g, 'SEMINGGU', W / 2, 176, 100, 480, '#ffffff');
  } else if (k === 3) {   // two legs in striped socks and pink shoes
    bg('#3f84e0', '#2a5ab8'); for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(rnd() * W, 200 + rnd() * 500, 6 + rnd() * 10, 0, 7); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill(); }
    label(g, 'PODCAST', W / 2, 90, 110, 480, '#ffffff');
    for (const x of [205, 355]) { g.fillStyle = '#fdfbf6'; g.fillRect(x - 34, 180, 68, 300); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(x - 34, 180, 68, 300);
      for (let y = 470; y < 620; y += 30) { g.fillStyle = (y / 30) % 2 < 1 ? '#e8322a' : '#ffffff'; g.fillRect(x - 34, y, 68, 30); } g.strokeRect(x - 34, 470, 68, 150);
      g.beginPath(); g.ellipse(x + 14, 640, 66, 36, 0, 0, 7); g.fillStyle = '#ff8ab8'; g.fill(); ink(8); g.fillStyle = '#ffffff'; g.fillRect(x - 40, 656, 108, 10); }
    label(g, 'SEMINGGU', W / 2, 716, 64, 420, '#ffd23a', INK, 9);
  } else if (k === 4) {   // a purple hand holding a beetle, green spiral
    for (let r = 560; r > 0; r -= 32) { g.beginPath(); g.arc(W / 2, 430, r, 0, 7); g.fillStyle = (r / 32) % 2 < 1 ? '#3fc04a' : '#1f7a2a'; g.fill(); }
    g.save(); g.translate(W / 2, 600);
    g.beginPath(); g.roundRect(-110, -40, 220, 220, 50); g.fillStyle = '#8a4ad8'; g.fill(); ink(8);
    for (const [x, h, a] of [[-92, 150, -0.3], [-40, 210, -0.08], [12, 230, 0.04], [64, 200, 0.16], [118, 120, 0.7]] as number[][]) { g.save(); g.translate(x, -20); g.rotate(a); g.beginPath(); g.roundRect(-22, -h, 44, h + 20, 22); g.fillStyle = '#8a4ad8'; g.fill(); ink(7); g.restore(); }
    g.restore();
    g.save(); g.translate(W / 2 + 14, 345); g.beginPath(); g.ellipse(0, 0, 44, 56, 0, 0, 7); g.fillStyle = '#ffb02a'; g.fill(); ink(6);
    g.beginPath(); g.moveTo(0, -56); g.lineTo(0, 56); ink(5); for (const [x, y] of [[-18, -18], [20, -8], [-16, 22], [18, 28]]) { g.beginPath(); g.arc(x, y, 8, 0, 7); g.fillStyle = INK; g.fill(); }
    for (const s of [-1, 1]) for (const y of [-20, 6, 32]) { g.beginPath(); g.moveTo(s * 40, y); g.lineTo(s * 66, y + 10); ink(5); }
    g.beginPath(); g.arc(0, -66, 18, 0, 7); g.fillStyle = INK; g.fill(); g.restore();
    label(g, 'PODCAST', W / 2, 84, 100, 480, '#c896ff'); label(g, 'SEMINGGU', W / 2, 176, 100, 480, '#c896ff');
  } else {   // two hooded figures on a neon grid at sunset
    bg('#ff4ab0', '#ffb03a', 0, 430); g.beginPath(); g.arc(W / 2, 400, 130, Math.PI, 0); g.fillStyle = '#ffe25a'; g.fill();
    g.fillStyle = '#ff6aa0'; for (let i = 0; i < 4; i++) g.fillRect(150, 300 + i * 26, 260, 8);
    bg('#3a0a6a', '#14052a', 430, H); g.strokeStyle = '#ff3ad8'; g.lineWidth = 4;
    for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(W / 2 + i * 20, 430); g.lineTo(W / 2 + i * 120, H); g.stroke(); }
    for (let k2 = 0; k2 < 7; k2++) { const y = 430 + Math.pow(k2 / 6, 1.8) * 330; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (const x of [205, 355]) { g.beginPath(); g.moveTo(x - 70, 650); g.quadraticCurveTo(x - 70, 470, x, 450); g.quadraticCurveTo(x + 70, 470, x + 70, 650); g.closePath(); g.fillStyle = '#1a1426'; g.fill(); ink(6);
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 18, 530, 9, 6, 0, 0, 7); g.fillStyle = '#ffe25a'; g.fill(); } }
    g.beginPath(); g.moveTo(450, 660); g.lineTo(500, 710); g.moveTo(500, 660); g.lineTo(450, 710); g.lineWidth = 12; g.strokeStyle = '#e8322a'; g.stroke();
    label(g, 'SEMINGGU', W / 2, 110, 104, 480, '#ffffff');
  }
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 6; g.beginPath(); g.moveTo(24, 160); g.lineTo(160, 24); g.stroke();
  return c; }
function drawTvScreen() { const [c, g] = cv(1024, 600); const v = g.createLinearGradient(0, 0, 0, 600); v.addColorStop(0, '#141c66'); v.addColorStop(1, '#2a48bc'); g.fillStyle = v; g.fillRect(0, 0, 1024, 600);
  for (let i = 0; i < 90; i++) { g.fillStyle = rnd() > 0.6 ? '#ffe25a' : '#ffffff'; g.beginPath(); g.arc(rnd() * 1024, rnd() * 600, 1.5 + rnd() * 3, 0, 7); g.fill(); }
  g.fillStyle = '#c8ccd8'; g.strokeStyle = INK; g.lineWidth = 8; for (const x of [440, 560]) { g.fillRect(x, 420, 24, 180); g.strokeRect(x, 420, 24, 180); }
  g.save(); g.translate(512, 290); g.rotate(-0.05);
  const board = (w: number, h: number, n: number) => { g.beginPath(); g.moveTo(-w / 2 + n, -h / 2); g.lineTo(w / 2 - n, -h / 2); g.lineTo(w / 2, -h / 2 + n); g.lineTo(w / 2, h / 2 - n); g.lineTo(w / 2 - n, h / 2); g.lineTo(-w / 2 + n, h / 2); g.lineTo(-w / 2, h / 2 - n); g.lineTo(-w / 2, -h / 2 + n); g.closePath(); };
  board(720, 300, 54); g.fillStyle = '#ffd23a'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  board(664, 246, 42); g.fillStyle = '#e8322a'; g.fill(); g.lineWidth = 6; g.stroke();
  g.fillStyle = '#fff6c0'; for (let i = 0; i < 17; i++) { const x = -288 + i * 36; for (const y of [-137, 137]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }
  label(g, 'PODCAST', 0, -46, 112, 560, '#ffffff', INK, 16); label(g, 'SEMINGGU', 0, 62, 112, 580, '#ffd23a', INK, 16);
  g.restore();
  starP(g, 190, 140, 70, '#ffd23a', 9);
  g.save(); g.translate(850, 130); g.rotate(0.35); g.beginPath(); g.moveTo(-70, -34); g.lineTo(40, -34); g.lineTo(80, 0); g.lineTo(40, 34); g.lineTo(-70, 34); g.closePath(); g.fillStyle = '#ff8a2a'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.restore();
  return c; }
function drawOnAir() { const [c, g] = cv(768, 224); g.fillStyle = '#5a0a0e'; rrect(g, 0, 0, 768, 224, 30); g.fill();
  const v = g.createLinearGradient(0, 0, 0, 224); v.addColorStop(0, '#ff6a52'); v.addColorStop(1, '#d81c1c'); g.fillStyle = v; rrect(g, 16, 16, 736, 192, 24); g.fill();
  g.strokeStyle = 'rgba(255,210,200,.85)'; g.lineWidth = 6; rrect(g, 30, 30, 708, 164, 18); g.stroke();
  label(g, 'ON AIR', 384, 118, 150, 640, '#ffffff', '#6a0a0e', 16); return c; }
/** the rug: a black speckled pineapple with a green crown and red PODCAST SEMINGGU lettering */
function drawPineRug() { const [c, g] = cv(1024, 760); g.clearRect(0, 0, 1024, 760); g.lineJoin = 'round';
  g.save(); g.translate(512, 230); for (const [a, l] of [[-1.0, 150], [-0.62, 190], [-0.25, 220], [0.12, 220], [0.5, 190], [0.9, 150]]) { g.save(); g.rotate(a * 0.9); g.beginPath(); g.moveTo(-34, 0); g.quadraticCurveTo(-10, -l * 0.6, 0, -l); g.quadraticCurveTo(10, -l * 0.6, 34, 0); g.closePath(); g.fillStyle = '#3fbf5a'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#123a1c'; g.stroke(); g.restore(); } g.restore();
  rrect(g, 70, 240, 884, 500, 150); g.fillStyle = '#1c1a20'; g.fill(); g.lineWidth = 14; g.strokeStyle = '#0c0b0e'; g.stroke();
  g.save(); rrect(g, 70, 240, 884, 500, 150); g.clip(); for (let k = 0; k < 5200; k++) { g.fillStyle = ['rgba(255,255,255,.55)', 'rgba(160,160,170,.5)', 'rgba(255,90,60,.4)'][k % 3]; g.fillRect(70 + rnd() * 884, 240 + rnd() * 500, 3, 3); } g.restore();
  g.save(); g.beginPath(); g.ellipse(512, 250, 190, 62, 0, 0, 7); g.fillStyle = '#ffb83a'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#3a1e08'; g.stroke(); g.clip();
  g.strokeStyle = 'rgba(150,80,10,.75)'; g.lineWidth = 6; for (let x = 300; x < 740; x += 34) { g.beginPath(); g.moveTo(x, 180); g.lineTo(x + 70, 320); g.stroke(); g.beginPath(); g.moveTo(x + 70, 180); g.lineTo(x, 320); g.stroke(); } g.restore();
  label(g, 'PODCAST', 512, 440, 170, 780, '#ff5a46', '#3a0e0a', 14); label(g, 'SEMINGGU', 512, 610, 170, 800, '#ff5a46', '#3a0e0a', 14);
  return c; }
function drawCarpet() { const [c, g] = cv(1024, 1024); g.fillStyle = '#a2a6b0'; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 26000; k++) { g.fillStyle = k % 2 ? 'rgba(220,224,232,.35)' : 'rgba(96,100,112,.3)'; g.fillRect(rnd() * 1024, rnd() * 1024, 3, 3); }
  return c; }
function drawTribal() { const [c, g] = cv(1024, 256); g.fillStyle = '#f6f3ec'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#1c1a20';
  g.fillRect(0, 0, 1024, 18); g.fillRect(0, 238, 1024, 18); g.fillStyle = '#c8643a'; g.fillRect(0, 118, 1024, 20);
  g.fillStyle = '#1c1a20'; for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 28); g.lineTo(x + 32, 100); g.lineTo(x + 64, 28); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x, 228); g.lineTo(x + 32, 156); g.lineTo(x + 64, 228); g.closePath(); g.fill(); }
  g.fillStyle = '#f6f3ec'; for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.arc(x + 32, 56, 8, 0, 7); g.fill(); g.beginPath(); g.arc(x + 32, 200, 8, 0, 7); g.fill(); }
  return c; }
function drawChevron() { const [c, g] = cv(256, 256); g.fillStyle = '#f2c23a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#fff6dc'; g.lineWidth = 10;
  for (let y = 10; y < 280; y += 40) { g.beginPath(); for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + ((x / 32) % 2 ? 16 : 0)); g.stroke(); } return c; }
export type SofapodMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const glowT = tx(drawGlow());
  const add = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({color: c, map: glowT, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const shadeT = (() => { const [c, g] = cv(4, 128); const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, 'rgba(30,26,40,.42)'); v.addColorStop(1, 'rgba(30,26,40,0)'); g.fillStyle = v; g.fillRect(0, 0, 4, 128); return clamp(c); })();
  const fab = drawFabric('#66758e', '#4c5a72', '#8291aa');
  return {
    shade: new THREE.MeshBasicMaterial({map: shadeT, transparent: true, depthWrite: false, toneMapped: false, fog: false}),
    // studio
    peg: toon({map: tx(drawPegboard(), 17, 6.8)}), ceiling: toon({color: '#e8e9ec'}),
    floor: toon({map: tx(drawCarpet(), 8, 8)}), rug: toon({map: clamp(drawPineRug()), transparent: true, alphaTest: 0.5}),
    sofa: toon({map: tx(fab, 2, 1)}), sofaSeat: toon({map: tx(drawFabric('#71809a', '#56647e', '#8f9db6'), 2, 1)}), sofaLeg: toon({color: '#8a5a32'}),
    pillow: [toon({map: tx(drawChevron(), 1.4, 1.4)}), toon({map: tx(drawFabric('#2fb3a6', '#1e8a80', '#5ad0c4'), 1, 1)})],
    frame: toon({color: '#18171d'}), posters: Array.from({length: 6}, (_, k) => toon({map: clamp(drawSemPoster(k))})), spotCan: toon({color: '#1c1b22'}, 0.5), spotLens: basic({color: '#fff4dc'}),
    tvBody: toon({color: '#18171d'}), tvScreen: basic({map: clamp(drawTvScreen())}), stand: toon({color: '#26252c'}),
    mosaic: toon({map: tx(drawTribal(), 1, 1)}), woodTop: toon({map: clamp(drawWoodTop())}), pine: toon({map: tx(drawPineSkin(), 2, 1)}), leaf: toon({color: '#3fb04e', side: THREE.DoubleSide}),
    bottle: toon({color: '#1c1b22'}, 0.6), label: toon({color: '#ffd23a'}), cactus: toon({color: '#3f9a4a'}), potW: toon({color: '#f8f6f0'}), potT: toon({color: '#c8643a'}), soil: toon({color: '#3a2418'}),
    frond: toon({map: clamp(drawFrond()), alphaTest: 0.45, side: THREE.DoubleSide}), monstera: toon({map: clamp(drawMonstera()), alphaTest: 0.45, side: THREE.DoubleSide}), stem: toon({color: '#5a8a3a'}),
    cable: toon({color: '#141318'}), phones: toon({color: '#c9a24a'}, 0.5), phonesPad: toon({color: '#26252c'}),
    warmGlow: add('#fff0d8', 0.12), tvGlow: add('#6a7aff', 0.3), onAir: basic({map: clamp(drawOnAir())}), onAirGlow: add('#ff7a8a', 0.3),
    // kamar
    blueWall: toon({map: tx(drawBlueWall(), 4, 1.6)}), woodFloor: toon({map: tx(drawPlanks(['#b8783c', '#a8682e', '#c48446', '#b06e34']), 2, 3)}),
    skyDawn: basic({map: clamp(drawSkyDawn(1))}), winFrame: toon({color: '#f8f4ea'}), bedWood: toon({color: '#8a5432'}), sheet: toon({color: '#f8f4ec'}),
    blanket: toon({map: tx(drawBlanket(), 1, 1)}), pillowW: toon({color: '#fffaf2'}), clockRed: toon({color: '#e8322a'}, 0.4), clockFace: toon({map: clamp(drawClockFace())}),
    lampShade: basic({color: '#ffe0a0'}), lampBase: toon({color: '#2f8a7a'}), lemari: toon({color: '#c8843e'}), knob: toon({color: '#ffd23a'}), kamarRug: toon({map: clamp(drawRoundRug()), transparent: true, alphaTest: 0.5}),
    dawnGlow: add('#ff9a6a', 0.35), ringGlow: add('#9ae0ff', 0.7), phoneScreen: basic({color: '#bfe8ff'}),
    // syuting
    sky: basic({map: clamp(drawSkyDawn(0)), side: THREE.BackSide}), paving: toon({map: tx(drawPaving(), 10, 6)}), grass: toon({map: tx(drawGrass(), 10, 4)}),
    betawi: toon({map: clamp(drawBetawi())}), gigi: toon({map: tx(drawGigi(), 3, 1), alphaTest: 0.5, side: THREE.DoubleSide}), roof: toon({map: tx(drawRoofTile(), 4, 2)}),
    porch: toon({color: '#e8dcc0'}), post: toon({color: '#f4f1ea'}), camBody: toon({color: '#26252e'}, 0.5), lens: toon({color: '#0e0e14'}, 0.9), lensGlass: toon({color: '#3a6ad8'}, 0.9),
    metal: toon({color: '#9aa0ac'}, 0.6), softbox: basic({map: clamp(drawSoftbox())}), boxBack: toon({color: '#1c1b22'}), clapper: toon({map: clamp(drawClapper())}),
    chairWood: toon({color: '#8a5a32'}), chairCanvas: toon({map: clamp(drawChairCanvas()), side: THREE.DoubleSide}), sunGlow: add('#ffcf8a', 0.5), bush: toon({color: '#2f9a4a'}), bush2: toon({color: '#46b85a'}),
  };
}
export const useSofapodMats = () => useMemo(() => makeMats(), []);

// ---------- pieces ----------
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const RB: React.FC<{p: V3; s: V3; m: THREE.Material; r?: number}> = ({p, s, m, r = 0.06}) => {
  const geo = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(r, s[0] / 2.1, s[1] / 2.1, s[2] / 2.1)), [s[0], s[1], s[2], r]);
  return <mesh geometry={geo} material={m} position={p} castShadow receiveShadow />;
};
/** a charcoal fabric sofa, n seat cushions, centred at its own origin, back toward -z */
const Sofa: React.FC<{m: SofapodMats; p: V3; ry: number; w: number; n: number}> = ({m, p, ry, w, n}) => {
  const cw = (w - 0.3) / n;
  return (<group position={p} rotation={[0, ry, 0]}>
    <RB p={[0, 0.24, -0.02]} s={[w, 0.3, 0.86]} m={m.sofa} r={0.05} />
    {Array.from({length: n}, (_, i) => <RB key={i} p={[-w / 2 + 0.15 + cw * (i + 0.5), 0.43, 0.04]} s={[cw - 0.02, 0.13, 0.72]} m={m.sofaSeat} r={0.05} />)}
    <RB p={[0, 0.66, -0.36]} s={[w - 0.04, 0.66, 0.2]} m={m.sofa} r={0.07} />
    {Array.from({length: n}, (_, i) => <RB key={i} p={[-w / 2 + 0.15 + cw * (i + 0.5), 0.72, -0.22]} s={[cw - 0.03, 0.44, 0.16]} m={m.sofaSeat} r={0.07} />)}
    {[-1, 1].map((s) => <RB key={s} p={[s * (w / 2 - 0.07), 0.47, 0.0]} s={[0.16, 0.36, 0.88]} m={m.sofa} r={0.06} />)}
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <Cyl key={i} p={[sx * (w / 2 - 0.08), 0.045, sz * 0.36]} r={0.025} rr={0.018} h={0.09} m={m.sofaLeg} seg={8} />)}
  </group>);
};
const Pineapple: React.FC<{m: SofapodMats; p: V3; s?: number}> = ({m, p, s = 1}) => (<group position={p} scale={s}>
  <mesh position={[0, 0.12, 0]} scale={[0.085, 0.12, 0.085]} material={m.pine} castShadow><sphereGeometry args={[1, 20, 14]} /></mesh>
  {Array.from({length: 9}, (_, i) => { const a = i * 2.4; return <mesh key={i} position={[Math.cos(a) * 0.015, 0.27 + (i % 3) * 0.02, Math.sin(a) * 0.015]} rotation={[Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5]} material={m.leaf}><coneGeometry args={[0.022, 0.16 + (i % 3) * 0.04, 4]} /></mesh>; })}
</group>);
const DrumTable: React.FC<{m: SofapodMats; p: V3; h?: number}> = ({m, p, h = 0.5}) => (<group position={p}>
  <Cyl p={[0, h / 2 - 0.02, 0]} r={0.27} rr={0.25} h={h - 0.04} m={m.mosaic} seg={28} />
  <Cyl p={[0, h - 0.02, 0]} r={0.3} h={0.04} m={m.woodTop} seg={32} />
</group>);
const Palm: React.FC<{m: SofapodMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl p={[0, 0.2, 0]} r={0.2} rr={0.16} h={0.4} m={m.potW} seg={20} /><Cyl p={[0, 0.39, 0]} r={0.18} h={0.02} m={m.soil} seg={16} />
  {[[-0.04, 0.02, 1.5, -0.08], [0.05, -0.03, 1.8, 0.1], [0.0, 0.04, 1.2, 0.02]].map(([x, z, h, l], i) => <Cyl key={i} p={[x + l * h / 2, 0.4 + h / 2, z]} r={0.018} h={h} m={m.stem} r3={[0, 0, -l]} seg={6} />)}
  {Array.from({length: 14}, (_, i) => { const a = i * 2.39, top = [1.85, 2.15, 1.55][i % 3];
    return <mesh key={i} position={[Math.cos(a) * 0.28, top - 0.05 - (i % 2) * 0.12, Math.sin(a) * 0.22]} rotation={[0, -a, -0.5 - (i % 3) * 0.2]} material={m.frond}><planeGeometry args={[0.85, 0.22]} /></mesh>; })}
</group>);
const Monstera: React.FC<{m: SofapodMats; p: V3; big?: boolean}> = ({m, p, big}) => (<group position={p} scale={big ? 1.6 : 1}>
  <Cyl p={[0, 0.17, 0]} r={0.17} rr={0.13} h={0.34} m={m.potT} seg={18} /><Cyl p={[0, 0.335, 0]} r={0.15} h={0.02} m={m.soil} seg={16} />
  {Array.from({length: 8}, (_, i) => { const a = i * 2.39 + 0.4, r = 0.18 + (i % 3) * 0.07, y = 0.55 + (i % 4) * 0.16;
    return <group key={i}><Cyl p={[Math.cos(a) * r * 0.5, 0.34 + (y - 0.34) / 2, Math.sin(a) * r * 0.5]} r={0.008} h={y - 0.34} m={m.stem} seg={5} />
      <mesh position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={[-0.4, -a + Math.PI / 2, 0.3]} material={m.monstera}><planeGeometry args={[0.34, 0.34]} /></mesh></group>; })}
</group>);
/** a mic cable lying on the floor from a to b with a gentle S bend */
const Cable: React.FC<{m: SofapodMats; a: V3; b: V3; bend?: number}> = ({m, a, b, bend = 0.3}) => {
  const geo = useMemo(() => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), n = new THREE.Vector3(-d.z, 0, d.x).normalize();
    const c = new THREE.CatmullRomCurve3([A, A.clone().lerp(B, 0.33).addScaledVector(n, bend), A.clone().lerp(B, 0.66).addScaledVector(n, -bend), B]);
    return new THREE.TubeGeometry(c, 40, 0.008, 5, false); }, [a[0], a[2], b[0], b[2], bend]);
  return <mesh geometry={geo} material={m.cable} />;
};

// ---------- STUDIO ("Podcast Seminggu" look: a white pegboard corner) ----------
/** a point on a corner wall: side -1 = left wall, +1 = right wall; s = metres from the corner along it, off = metres out into the room */
export const onWall = (side: number, s: number, y: number, off = 0): V3 => [CORNER.x + side * (s - off) * Math.SQRT1_2, y, CORNER.z + (s + off) * Math.SQRT1_2];
const wallRot = (side: number): V3 => [0, -side * Math.PI / 4, 0];
const WALL_L = 13;
/** 2 x 2 lettered posters on each wall, beside the TV: [side, s, y, poster] */
const SEM_POSTERS: [number, number, number, number][] = [
  [-1, 3.0, 3.25, 0], [-1, 1.85, 3.25, 1], [-1, 3.0, 1.8, 2], [-1, 1.85, 1.8, 3],
  [1, 1.85, 3.25, 1], [1, 3.0, 3.25, 4], [1, 1.85, 1.8, 5], [1, 3.0, 1.8, 0]];
/** a black track spot hanging from the ceiling, its can aimed at `aim` */
const Spot: React.FC<{m: SofapodMats; p: V3; aim: V3}> = ({m, p, aim}) => {
  const e = useMemo(() => { const d = new THREE.Vector3(aim[0] - p[0], aim[1] - p[1], aim[2] - p[2]).normalize();
    return new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d)); }, [p[0], p[1], p[2], aim[0], aim[1], aim[2]]);
  return (<group>
    <Cyl p={[p[0], (STUDIO.h + p[1]) / 2, p[2]]} r={0.024} h={STUDIO.h - p[1]} m={m.frame} seg={8} />
    <mesh position={p} material={m.frame}><sphereGeometry args={[0.05, 12, 8]} /></mesh>
    <group position={p} rotation={[e.x, e.y, e.z]}>
      <Cyl p={[0, -0.2, 0]} r={0.105} rr={0.12} h={0.36} m={m.spotCan} seg={22} />
      <mesh position={[0, -0.385, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.spotLens}><circleGeometry args={[0.1, 22]} /></mesh>
    </group></group>);
};
const Studio: React.FC<{m: SofapodMats}> = ({m}) => {
  const r = STUDIO, C = CORNER;
  return (<>
    <Plane p={[C.x, 0, C.z + 9]} s={[26, 26]} m={m.floor} r={FLOOR} />
    <mesh position={[C.x, r.h, C.z + 9]} rotation={[Math.PI / 2, 0, 0]} material={m.ceiling}><planeGeometry args={[26, 26]} /></mesh>
    {[-1, 1].map((sd) => (<group key={sd}>
      <Plane p={onWall(sd, WALL_L / 2, r.h / 2)} s={[WALL_L, r.h]} m={m.peg} r={wallRot(sd)} />
      <mesh position={onWall(sd, WALL_L / 2, r.h - 0.45, 0.012)} rotation={wallRot(sd)} material={m.shade}><planeGeometry args={[WALL_L, 0.9]} /></mesh>
      {/* the ON AIR glow on the corner (each half hides behind the other wall) */}
      <mesh position={onWall(sd, 0, 3.4, 0.015)} rotation={wallRot(sd)} material={m.onAirGlow}><planeGeometry args={[3.6, 2.8]} /></mesh>
    </group>))}
    {SEM_POSTERS.map(([sd, s, y, k], i) => (<group key={i} position={onWall(sd, s, y, 0.025)} rotation={wallRot(sd)}>
      <Box p={[0, 0, 0]} s={[0.98, 1.32, 0.035]} m={m.frame} />
      <mesh position={[0, 0, 0.019]} material={m.posters[k]}><planeGeometry args={[0.93, 1.27]} /></mesh></group>))}
    {/* ON AIR box hanging on two wires in front of the corner */}
    <group position={[C.x, 3.45, C.z + 1.2]}>
      {[-1, 1].map((s) => <Cyl key={s} p={[s * 0.56, 0.27 + (r.h - 3.45 - 0.27) / 2, 0]} r={0.007} h={r.h - 3.45 - 0.27} m={m.frame} seg={6} />)}
      <RB p={[0, 0, 0]} s={[1.5, 0.54, 0.14]} m={m.frame} r={0.05} />
      <mesh position={[0, 0, 0.072]} material={m.onAir}><planeGeometry args={[1.42, 0.46]} /></mesh>
    </group>
    <Spot m={m} p={[-2.3, 4.55, -1.75]} aim={[-1.3, 0.9, -0.6]} /><Spot m={m} p={[2.35, 4.55, -1.8]} aim={[1.4, 0.9, -0.7]} />
    {/* TV on its black pole stand, a shelf with a pineapple and a little cactus */}
    <group position={TV_P}>
      <Cyl p={[0, 0.02, 0]} r={0.28} h={0.04} m={m.stand} seg={24} />
      <Box p={[0, 0.85, 0]} s={[0.07, 1.65, 0.07]} m={m.stand} />
      <Box p={[0, 0.98, 0.1]} s={[0.62, 0.025, 0.32]} m={m.stand} />
      <Box p={[0, 1.68, 0.02]} s={[1.2, 0.72, 0.06]} m={m.tvBody} />
      <mesh position={[0, 1.69, 0.052]} material={m.tvScreen}><planeGeometry args={[1.12, 0.65]} /></mesh>
      <mesh position={[0, 1.69, 0.06]} material={m.tvGlow} scale={[1.9, 1.3, 1]}><planeGeometry args={[1, 1]} /></mesh>
      <Pineapple m={m} p={[-0.14, 0.995, 0.1]} s={0.75} />
      <group position={[0.16, 0.995, 0.1]}><Cyl p={[0, 0.045, 0]} r={0.05} rr={0.04} h={0.09} m={m.potT} seg={14} />
        <Cyl p={[0, 0.15, 0]} r={0.028} h={0.14} m={m.cactus} seg={10} /><Cyl p={[0.035, 0.15, 0]} r={0.014} h={0.06} m={m.cactus} seg={8} r3={[0, 0, -0.6]} /></group>
    </group>
    <Palm m={m} p={[-1.05, 0, -3.05]} /><Monstera m={m} p={[1.05, 0, -3.1]} big />
    {/* black-and-white drum stools between the sofas, a pineapple on each */}
    <DrumTable m={m} p={[-0.62, 0, -1.75]} h={0.52} /><Pineapple m={m} p={[-0.62, 0.5, -1.75]} s={1.1} />
    <DrumTable m={m} p={[0.18, 0, -1.62]} h={0.46} /><Pineapple m={m} p={[0.18, 0.44, -1.62]} s={1.2} />
    {/* blue-grey sofas on wooden legs, a yellow zigzag pillow, the pineapple rug, long mic cables */}
    <Sofa m={m} p={SOFA1.p} ry={SOFA1.ry} w={SOFA1.w} n={2} />
    <Sofa m={m} p={SOFA2.p} ry={SOFA2.ry} w={SOFA2.w} n={2} />
    <group position={SOFA1.p} rotation={[0, SOFA1.ry, 0]}><RB p={[-0.12, 0.7, -0.14]} s={[0.36, 0.34, 0.13]} m={m.pillow[0]} r={0.07} /></group>
    <mesh position={[0.05, 0.007, 0.95]} rotation={FLOOR} material={m.rug}><planeGeometry args={[2.7, 2.0]} /></mesh>
    <Cable m={m} a={[-1.45, 0.01, -0.85]} b={[-0.4, 0.01, 3.2]} bend={0.35} /><Cable m={m} a={[1.2, 0.01, -0.95]} b={[0.7, 0.01, 3.3]} bend={-0.4} />
    <Cable m={m} a={[2.05, 0.01, -1.05]} b={[2.7, 0.01, 3.0]} bend={0.3} />
  </>);
};

const Kamar: React.FC<{m: SofapodMats; st: SofapodState; f: number}> = ({m, st, f}) => {
  const r = KAMAR, W = r.x1 - r.x0, D = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
  const shake = st.ring > 0 ? Math.sin(f * 2.2) * 0.012 * st.ring : 0;
  return (<>
    <Plane p={[cx, 0, cz]} s={[W, D]} m={m.woodFloor} r={FLOOR} />
    <Plane p={[cx, r.h / 2, r.z0]} s={[W, r.h]} m={m.blueWall} />
    <Plane p={[r.x0, r.h / 2, cz]} s={[D, r.h]} m={m.blueWall} r={[0, Math.PI / 2, 0]} />
    <Plane p={[r.x1, r.h / 2, cz]} s={[D, r.h]} m={m.blueWall} r={[0, -Math.PI / 2, 0]} />
    <mesh position={[cx, r.h, cz]} rotation={[Math.PI / 2, 0, 0]} material={m.ceiling}><planeGeometry args={[W, D]} /></mesh>
    <mesh position={[cx, r.h - 0.35, r.z0 + 0.012]} material={m.shade}><planeGeometry args={[W, 0.7]} /></mesh>
    {/* window with the dawn sky */}
    <group position={[-37.9, 1.75, r.z0 + 0.02]}>
      <mesh material={m.skyDawn}><planeGeometry args={[1.3, 1.0]} /></mesh>
      {[[0, 0.53, 1.42, 0.07], [0, -0.53, 1.42, 0.07], [-0.68, 0, 0.07, 1.1], [0.68, 0, 0.07, 1.1], [0, 0, 0.05, 1.0], [0, 0, 1.3, 0.05]].map(([x, y, w, h], i) => <Box key={i} p={[x, y, 0.02]} s={[w, h, 0.05]} m={m.winFrame} />)}
      <mesh position={[0, -0.3, 0.06]} material={m.dawnGlow} scale={[2.4, 1.6 * (0.6 + 0.4 * st.dawn), 1]}><planeGeometry args={[1, 1]} /></mesh>
    </group>
    {/* bed: frame, mattress + sheet, pillow, blanket (story: blanket 1 = up to the chin, 0.4 = pushed down) */}
    <group position={[BED.x, 0, BED.z]}>
      <Box p={[0, 0.17, 0]} s={[BED.l, 0.26, BED.w]} m={m.bedWood} />
      <Box p={[-BED.l / 2 - 0.04, 0.5, 0]} s={[0.08, 0.98, BED.w + 0.04]} m={m.bedWood} />
      <RB p={[0, 0.38, 0]} s={[BED.l - 0.04, 0.16, BED.w - 0.04]} m={m.sheet} r={0.05} />
      <RB p={[-BED.l / 2 + 0.28, 0.5, 0]} s={[0.4, 0.12, BED.w * 0.6]} m={m.pillowW} r={0.05} />
      {st.blanket > 0.5 ? <RB p={[0.22, 0.6, 0.14]} s={[BED.l * 0.66, 0.34, BED.w * 0.82]} m={m.blanket} r={0.09} />
        : <RB p={[0.5, 0.48, 0.04]} s={[BED.l * 0.42, 0.08, BED.w + 0.06]} m={m.blanket} r={0.03} />}
    </group>
    {/* nightstand with a ringing alarm clock, a lamp and the phone */}
    <group position={NIGHT}>
      <Box p={[0, 0.27, 0]} s={[0.5, 0.54, 0.42]} m={m.lemari} /><Box p={[0, 0.3, 0.215]} s={[0.4, 0.14, 0.02]} m={m.bedWood} /><Cyl p={[0, 0.3, 0.23]} r={0.02} h={0.02} m={m.knob} r3={[Math.PI / 2, 0, 0]} seg={10} />
      <group position={[-0.1 + shake, 0.54, 0.04]}>
        <Cyl p={[0, 0.11, 0]} r={0.1} h={0.08} m={m.clockRed} r3={[Math.PI / 2, 0, 0]} seg={24} />
        <mesh position={[0, 0.11, 0.041]} material={m.clockFace}><circleGeometry args={[0.082, 24]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.06, 0.205, 0]} material={m.clockRed}><sphereGeometry args={[0.035, 12, 8]} /></mesh>)}
        {[-1, 1].map((s) => <Cyl key={s} p={[s * 0.06, 0.02, 0]} r={0.012} h={0.04} m={m.clockRed} seg={8} />)}
      </group>
      <Cyl p={[0.14, 0.6, -0.06]} r={0.05} rr={0.07} h={0.12} m={m.lampBase} seg={16} /><Cyl p={[0.14, 0.76, -0.06]} r={0.07} rr={0.12} h={0.16} m={m.lampShade} seg={18} />
      <group position={[0.1 + shake, 0.548, 0.12]} rotation={[0, 0.3, 0]}><Box p={[0, 0, 0]} s={[0.08, 0.012, 0.15]} m={m.bottle} />
        <mesh position={[0, 0.007, 0]} rotation={FLOOR} material={m.phoneScreen}><planeGeometry args={[0.068, 0.13]} /></mesh></group>
      {st.ring > 0 && <mesh position={[0.1, 0.62, 0.16]} material={m.ringGlow} scale={[0.5 * st.ring, 0.5 * st.ring, 1]}><planeGeometry args={[1, 1]} /></mesh>}
    </group>
    <group position={[-33.2, 0, -2.05]}><Box p={[0, 1.05, 0]} s={[1.2, 2.1, 0.6]} m={m.lemari} />
      <Box p={[0, 1.05, 0.305]} s={[0.02, 1.9, 0.01]} m={m.bedWood} />{[-1, 1].map((s) => <Cyl key={s} p={[s * 0.08, 1.05, 0.32]} r={0.025} h={0.03} m={m.knob} r3={[Math.PI / 2, 0, 0]} seg={10} />)}</group>
    <mesh position={[-36.0, 0.006, 0.1]} rotation={FLOOR} material={m.kamarRug}><circleGeometry args={[0.9, 64]} /></mesh>
  </>);
};

// ---------- SYUTING ----------
const Tripod: React.FC<{m: SofapodMats; p: V3; ry?: number}> = ({m, p, ry = 0}) => (<group position={p} rotation={[0, ry, 0]}>
  {[0, 2.1, 4.2].map((a, i) => <Cyl key={i} p={[Math.cos(a) * 0.2, 0.62, Math.sin(a) * 0.2]} r={0.014} h={1.3} m={m.metal} r3={[Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32]} seg={6} />)}
  <Box p={[0, 1.3, 0]} s={[0.16, 0.06, 0.16]} m={m.camBody} />
  <RB p={[0, 1.5, 0.02]} s={[0.24, 0.3, 0.46]} m={m.camBody} r={0.04} />
  <Cyl p={[0, 1.5, 0.34]} r={0.085} rr={0.075} h={0.22} m={m.lens} r3={[Math.PI / 2, 0, 0]} seg={20} />
  <mesh position={[0, 1.5, 0.452]} material={m.lensGlass}><circleGeometry args={[0.07, 20]} /></mesh>
  <Box p={[0.15, 1.56, -0.04]} s={[0.04, 0.14, 0.2]} m={m.lens} />
  <Cyl p={[0, 1.7, -0.02]} r={0.1} h={0.03} m={m.camBody} r3={[0, 0, Math.PI / 2]} seg={16} />
</group>);
const Softbox: React.FC<{m: SofapodMats; p: V3; ry: number}> = ({m, p, ry}) => (<group position={p} rotation={[0, ry, 0]}>
  {[0, 2.1, 4.2].map((a, i) => <Cyl key={i} p={[Math.cos(a) * 0.18, 0.2, Math.sin(a) * 0.18]} r={0.012} h={0.45} m={m.metal} r3={[Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7]} seg={6} />)}
  <Cyl p={[0, 1.0, 0]} r={0.018} h={1.7} m={m.metal} seg={8} />
  <group position={[0, 1.85, 0]} rotation={[0.15, 0, 0]}>
    <mesh position={[0, 0, -0.14]} material={m.boxBack} rotation={[Math.PI / 2, Math.PI / 4, 0]}><cylinderGeometry args={[0.12, 0.52, 0.3, 4, 1, true]} /></mesh>
    <mesh position={[0, 0, 0.012]} material={m.softbox}><planeGeometry args={[0.72, 0.72]} /></mesh>
    <mesh position={[0, 0, 0.05]} material={m.sunGlow} scale={[1.7, 1.7, 1]}><planeGeometry args={[1, 1]} /></mesh>
  </group>
</group>);
const DirectorChair: React.FC<{m: SofapodMats; p: V3; ry: number}> = ({m, p, ry}) => (<group position={p} rotation={[0, ry, 0]}>
  {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz], i) => <Cyl key={i} p={[sx * 0.24, 0.38, sz * 0.18]} r={0.02} h={0.78} m={m.chairWood} r3={[0, 0, sx * sz * 0.35]} seg={6} />)}
  <Box p={[0, 0.5, 0]} s={[0.5, 0.03, 0.4]} m={m.chairCanvas} />
  {[-1, 1].map((s) => <Cyl key={s} p={[s * 0.24, 0.8, -0.18]} r={0.018} h={0.62} m={m.chairWood} seg={6} />)}
  <mesh position={[0, 0.95, -0.185]} material={m.chairCanvas}><planeGeometry args={[0.5, 0.22]} /></mesh>
  <group position={[0.05, 0.6, 0.05]} rotation={[-0.25, 0.2, 0]}><Box p={[0, 0, 0]} s={[0.26, 0.2, 0.02]} m={m.boxBack} /><mesh position={[0, 0, 0.011]} material={m.clapper}><planeGeometry args={[0.26, 0.2]} /></mesh></group>
</group>);
const Syuting: React.FC<{m: SofapodMats}> = ({m}) => {
  const H = HOUSE;
  return (<>
    <mesh position={[SYUTING.cx, 0, 0]} material={m.sky}><sphereGeometry args={[60, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <Plane p={[SYUTING.cx, 0, 2]} s={[40, 14]} m={m.paving} r={FLOOR} />
    <Plane p={[SYUTING.cx, 0.002, -8]} s={[40, 8]} m={m.grass} r={FLOOR} />
    {/* the Betawi house facade with a porch */}
    <group position={[H.x, 0, H.z]}>
      <Box p={[0, 0.12, 0.8]} s={[H.w + 0.6, 0.24, 1.6]} m={m.porch} />
      <Box p={[0, H.h / 2 + 0.24, -0.4]} s={[H.w, H.h, 0.2]} m={m.post} />
      <mesh position={[0, H.h / 2 + 0.24, -0.29]} material={m.betawi}><planeGeometry args={[H.w, H.h]} /></mesh>
      {[-3.1, -1.6, 1.6, 3.1].map((x) => <Cyl key={x} p={[x, 1.65, 1.45]} r={0.07} h={2.8} m={m.post} seg={10} />)}
      <mesh position={[0, 3.35, 0.55]} rotation={[0.42, 0, 0]} material={m.roof}><planeGeometry args={[H.w + 1.4, 2.6]} /></mesh>
      <mesh position={[0, 2.92, 1.62]} material={m.gigi}><planeGeometry args={[H.w + 1.2, 0.32]} /></mesh>
      <mesh position={[0, 4.15, -0.6]} rotation={[-0.42, 0, 0]} material={m.roof}><planeGeometry args={[H.w + 1.4, 2.2]} /></mesh>
    </group>
    {[[83.4, -2.6, 1.1], [96.8, -2.8, 1.3], [85.2, -3.6, 0.9], [95.0, -3.8, 1.0]].map(([x, z, s], i) => <mesh key={i} position={[x, 0.45 * s, z]} scale={[s, s * 0.9, s]} material={i % 2 ? m.bush : m.bush2} castShadow><sphereGeometry args={[0.7, 16, 12]} /></mesh>)}
    <Tripod m={m} p={CAMERA_P} ry={-0.6} />
    <Softbox m={m} p={[86.6, 0, -0.6]} ry={0.7} /><Softbox m={m} p={[93.6, 0, -1.1]} ry={-0.6} />
    <DirectorChair m={m} p={[87.6, 0, 0.9]} ry={0.5} />
    <Cable m={m} a={[86.7, 0.01, -0.5]} b={[88.4, 0.01, 1.8]} bend={0.4} /><Cable m={m} a={[93.5, 0.01, -1.0]} b={[92.5, 0.01, 0.4]} bend={-0.2} />
  </>);
};

export const SofapodSet: React.FC<{m: SofapodMats; f: number; st: SofapodState}> = ({m, f, st}) => (<>
  {st.room === 'studio' && <Studio m={m} />}
  {st.room === 'kamar' && <Kamar m={m} st={st} f={f} />}
  {st.room === 'syuting' && <Syuting m={m} />}
  {st.floorPhone && <group position={st.floorPhone} rotation={[0, 0.5, 0]}><Box p={[0, 0.007, 0]} s={[0.08, 0.014, 0.16]} m={m.bottle} />
    <mesh position={[0, 0.0145, 0]} rotation={FLOOR} material={m.phoneScreen}><planeGeometry args={[0.068, 0.14]} /></mesh></group>}
</>);
/** practical lights (the engine adds the sun / sky / interior lamp) */
export const SofapodLights: React.FC<{room: SRoom}> = ({room}) => (<>
  {room === 'studio' && <>
    <pointLight position={[0, 2.4, 2.2]} intensity={6} distance={8} decay={1.3} color={'#fff2e2'} />
    <pointLight position={[-2.2, 2.6, 0.4]} intensity={3} distance={5} decay={1.4} color={'#ffd8b0'} />
    <pointLight position={[2.2, 2.6, 0.4]} intensity={3} distance={5} decay={1.4} color={'#ffd8b0'} />
  </>}
  {room === 'kamar' && <>
    <pointLight position={[-37.9, 1.8, -1.6]} intensity={6} distance={5} decay={1.4} color={'#ffb08a'} />
    <pointLight position={[-34.9, 0.9, -1.7]} intensity={3} distance={3} decay={1.5} color={'#ffe0a0'} />
  </>}
</>);

/** solids x0 x1 y0 y1 z0 z1 name (camera / occlusion + logic). Sofas are seats, not solids. */
type B = [number, number, number, number, number, number, string];
/** the two 45-degree pegboard walls as 0.4 m steps behind their surface */
const cornerSteps = (): B[] => { const out: B[] = [];
  for (let s = 0; s < WALL_L; s += 0.4) for (const sd of [-1, 1]) { const a = onWall(sd, s, 0), b = onWall(sd, s + 0.4, 0);
    out.push([Math.min(a[0], b[0]), Math.max(a[0], b[0]), -0.2, STUDIO.h + 0.2, a[2] - 3, a[2] - 0.01, `studio pegboard ${sd < 0 ? 'left' : 'right'}`]); }
  return out; };
export function sofapodSolids(): B[] {
  const r = STUDIO, k = KAMAR, H = HOUSE;
  return [
    ...cornerSteps(), [r.x0, r.x1, r.h - 0.02, r.h + 0.2, r.z0, r.z1, 'studio ceiling'],
    [TV_P[0] - 0.6, TV_P[0] + 0.6, 0, 2.05, TV_P[2] - 0.2, TV_P[2] + 0.2, 'tv stand'],
    [k.x0 - 0.2, k.x1 + 0.2, -0.2, k.h + 0.2, k.z0 - 0.2, k.z0 + 0.02, 'kamar back'],
    [k.x0 - 0.2, k.x0 + 0.02, -0.2, k.h + 0.2, k.z0, k.z1, 'kamar left'], [k.x1 - 0.02, k.x1 + 0.2, -0.2, k.h + 0.2, k.z0, k.z1, 'kamar right'],
    [k.x0, k.x1, k.h - 0.02, k.h + 0.2, k.z0, k.z1, 'kamar ceiling'],
    [NIGHT[0] - 0.25, NIGHT[0] + 0.25, 0, 0.55, NIGHT[2] - 0.21, NIGHT[2] + 0.21, 'nightstand'],
    [-33.8, -32.6, 0, 2.1, -2.35, -1.75, 'wardrobe'],
    [H.x - H.w / 2, H.x + H.w / 2, 0, H.h + 0.3, H.z - 0.6, H.z - 0.2, 'betawi house'],
    [CAMERA_P[0] - 0.3, CAMERA_P[0] + 0.3, 0, 1.75, CAMERA_P[2] - 0.3, CAMERA_P[2] + 0.3, 'film camera'],
  ];
}
export const sofapodLogicSolids = (): B[] => sofapodSolids().filter((b) => !b[6].includes('ceiling'));
