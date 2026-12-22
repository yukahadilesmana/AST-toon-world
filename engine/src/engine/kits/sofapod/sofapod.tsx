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
export const STUDIO: RoomBox = {x0: -4.6, x1: 4.6, z0: -2.8, z1: 14, h: 5.2};
/** sofas: centre, yaw (turned toward the middle of the room) */
export const SOFA1 = {p: [-1.85, 0, -1.2] as V3, ry: 0.42, w: 1.12};
export const SOFA2 = {p: [1.6, 0, -1.3] as V3, ry: -0.34, w: 1.95};
const onSofa = (s: {p: V3; ry: number}, lx: number, lz = 0.06): V3 => [s.p[0] + lx * Math.cos(s.ry) + lz * Math.sin(s.ry), 0, s.p[2] - lx * Math.sin(s.ry) + lz * Math.cos(s.ry)];
/** seated hosts: the storyteller on the single sofa, the pair on the two-seater (glasses guy left, big guy right) */
export const SEAT_RADIT: V3 = onSofa(SOFA1, 0.0, 0.1);
export const SEAT_PICAN: V3 = onSofa(SOFA2, -0.47, 0.1);
export const SEAT_AWWE: V3 = onSofa(SOFA2, 0.49, 0.1);
export const TV_P: V3 = [0.05, 0, -2.45];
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
function drawConcrete() { const [c, g] = cv(1024, 1024); g.fillStyle = '#b9bcc2'; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 40; k++) { const x = rnd() * 1024, y = rnd() * 1024, r = 60 + rnd() * 180, v = g.createRadialGradient(x, y, 0, x, y, r);
    v.addColorStop(0, rnd() > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(90,95,108,.1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let k = 0; k < 9000; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(70,72,82,.22)' : 'rgba(255,255,255,.28)'; const s = 1 + rnd() * 2; g.fillRect(rnd() * 1024, rnd() * 1024, s, s); }
  g.strokeStyle = 'rgba(80,84,96,.35)'; g.lineWidth = 2; g.strokeRect(1, 1, 1022, 1022);
  return c; }
function drawFabric(base: string, dark: string, light: string) { const [c, g] = cv(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 4) { g.fillStyle = y % 8 ? dark : light; g.globalAlpha = 0.28; g.fillRect(0, y, 512, 2); }
  for (let x = 0; x < 512; x += 4) { g.fillStyle = x % 8 ? light : dark; g.globalAlpha = 0.16; g.fillRect(x, 0, 2, 512); }
  g.globalAlpha = 1;
  for (let k = 0; k < 5000; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.1)'; g.fillRect(rnd() * 512, rnd() * 512, 2, 1); }
  return c; }
function drawMosaic() { const [c, g] = cv(1024, 256); const cols = ['#ff5a3c', '#ffd23a', '#2fb3c6', '#3fbf5a', '#ff3a7a', '#7a4ae8', '#f4f1ea', '#ff9a2a'];
  const S = 64; for (let y = 0; y < 256; y += S) for (let x = 0; x < 1024; x += S) {
    for (const [a, b, d] of [[[x, y], [x + S, y], [x, y + S]], [[x + S, y], [x + S, y + S], [x, y + S]]] as number[][][]) {
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fill(); g.strokeStyle = '#2a2830'; g.lineWidth = 4; g.stroke(); } }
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
function drawRug() { const [c, g] = cv(1024, 680); g.fillStyle = '#e8463a'; rrect(g, 0, 0, 1024, 680, 60); g.fill();
  g.fillStyle = '#ffd23a'; rrect(g, 26, 26, 972, 628, 46); g.fill();
  g.fillStyle = '#1e2a4a'; rrect(g, 50, 50, 924, 580, 36); g.fill();
  for (let k = 0; k < 60; k++) { const x = 70 + rnd() * 884, y = 70 + rnd() * 540, r = 3 + rnd() * 5; g.fillStyle = ['#ffd23a', '#2fb3c6', '#ff3a7a'][k % 3]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  // an original pineapple mascot with a starburst behind it
  g.save(); g.translate(512, 340);
  g.beginPath(); for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, r = i % 2 ? 150 : 230; g.lineTo(Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.95); } g.closePath(); g.fillStyle = '#ff7a2a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke();
  for (const [a, l] of [[-0.5, 130], [-0.2, 150], [0.15, 140], [0.45, 120]]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-20, -60); g.quadraticCurveTo(0, -60 - l, 20, -60); g.closePath(); g.fillStyle = '#3fbf5a'; g.fill(); g.lineWidth = 8; g.stroke(); g.restore(); }
  g.beginPath(); g.ellipse(0, 40, 92, 118, 0, 0, 7); g.fillStyle = '#ffc23a'; g.fill(); g.lineWidth = 10; g.stroke();
  g.save(); g.beginPath(); g.ellipse(0, 40, 88, 114, 0, 0, 7); g.clip(); g.strokeStyle = 'rgba(160,90,20,.7)'; g.lineWidth = 6;
  for (let k = -200; k < 200; k += 36) { g.beginPath(); g.moveTo(k - 120, -90); g.lineTo(k + 120, 170); g.stroke(); g.beginPath(); g.moveTo(k + 120, -90); g.lineTo(k - 120, 170); g.stroke(); } g.restore();
  g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 32, 20, 12, 0, 7); g.fill(); }
  g.beginPath(); g.arc(0, 50, 30, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 10; g.stroke();
  g.restore();
  return c; }
/** seven original framed illustrations for the pegboard wall (no lettering, no copied art) */
function drawPoster(k: number) { const [c, g] = cv(560, 760); const W = 560, H = 760;
  g.fillStyle = '#18171d'; g.fillRect(0, 0, W, H); g.fillStyle = '#f8f5ee'; g.fillRect(16, 16, W - 32, H - 32);
  g.save(); g.beginPath(); g.rect(40, 40, W - 80, H - 80); g.clip(); g.translate(40, 40); const w = W - 80, h = H - 80;
  const star = (x: number, y: number, r: number, col: string) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); };
  const bg = (a: string, b: string) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, a); v.addColorStop(1, b); g.fillStyle = v; g.fillRect(0, 0, w, h); };
  g.lineJoin = 'round';
  if (k === 0) {   // sunset road with a little yellow car
    bg('#ff4a5a', '#ffb03a'); g.beginPath(); g.arc(w / 2, h * 0.52, 150, 0, 7); g.fillStyle = '#ffe25a'; g.fill();
    g.fillStyle = '#ff7aa8'; for (let i = 0; i < 4; i++) g.fillRect(0, h * 0.5 + i * 30, w, 12);
    g.fillStyle = '#2a2a3a'; g.fillRect(0, h * 0.68, w, h * 0.32); g.fillStyle = '#ffd23a'; for (let x = 10; x < w; x += 90) g.fillRect(x, h * 0.83, 50, 10);
    g.save(); g.translate(w / 2, h * 0.73); g.beginPath(); g.moveTo(-150, 40); g.lineTo(-140, -10); g.lineTo(-80, -60); g.lineTo(60, -60); g.lineTo(120, -12); g.lineTo(160, -4); g.lineTo(160, 40); g.closePath(); g.fillStyle = '#ffd23a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#9fe0ff'; g.fillRect(-70, -50, 55, 36); g.fillRect(0, -50, 60, 36);
    for (const x of [-90, 100]) { g.beginPath(); g.arc(x, 42, 30, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x, 42, 12, 0, 7); g.fillStyle = '#d8d8e0'; g.fill(); } g.restore();
  } else if (k === 1) {   // a spiky pineapple monster
    bg('#6a2ae8', '#2a1a6a'); for (let i = 0; i < 18; i++) star(rnd() * w, rnd() * h * 0.5, 6 + rnd() * 8, '#ffe25a');
    g.save(); g.translate(w / 2, h * 0.6);
    for (const a of [-0.6, -0.3, 0, 0.3, 0.6]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-26, -150); g.quadraticCurveTo(0, -330, 26, -150); g.closePath(); g.fillStyle = '#3fdc6a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore(); }
    g.beginPath(); g.ellipse(0, 20, 150, 190, 0, 0, 7); g.fillStyle = '#2fd0a0'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 55, -20, 38, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 7; g.stroke(); g.beginPath(); g.arc(s * 55 + 8, -14, 16, 0, 7); g.fillStyle = INK; g.fill(); }
    g.beginPath(); g.moveTo(-80, 70); g.quadraticCurveTo(0, 140, 80, 70); g.closePath(); g.fillStyle = '#8a1a3a'; g.fill(); g.lineWidth = 8; g.stroke();
    g.fillStyle = '#fff'; for (let x = -60; x <= 50; x += 30) { g.beginPath(); g.moveTo(x, 76); g.lineTo(x + 12, 100); g.lineTo(x + 24, 78); g.fill(); }
    g.restore();
  } else if (k === 2) {   // an astronaut riding a rocket
    bg('#0a1a4a', '#1a4ab0'); for (let i = 0; i < 40; i++) { g.fillStyle = '#ffffff'; g.fillRect(rnd() * w, rnd() * h, 3, 3); }
    g.beginPath(); g.arc(w * 0.8, h * 0.15, 60, 0, 7); g.fillStyle = '#ff9a5a'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.save(); g.translate(w / 2, h * 0.55); g.rotate(-0.6);
    g.beginPath(); g.moveTo(0, -230); g.quadraticCurveTo(90, -120, 70, 150); g.lineTo(-70, 150); g.quadraticCurveTo(-90, -120, 0, -230); g.fillStyle = '#f4f1ea'; g.fill(); g.lineWidth = 9; g.stroke();
    g.beginPath(); g.arc(0, -60, 36, 0, 7); g.fillStyle = '#2fb3c6'; g.fill(); g.lineWidth = 8; g.stroke();
    g.beginPath(); g.moveTo(-60, 150); g.lineTo(0, 290); g.lineTo(60, 150); g.fillStyle = '#ff7a2a'; g.fill(); g.lineWidth = 7; g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 70, 60); g.lineTo(s * 130, 170); g.lineTo(s * 70, 150); g.fillStyle = '#e8322a'; g.fill(); g.lineWidth = 7; g.stroke(); }
    g.beginPath(); g.arc(-30, 30, 50, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 8; g.stroke(); g.beginPath(); g.ellipse(-26, 30, 34, 26, 0, 0, 7); g.fillStyle = '#2a2a4a'; g.fill();
    g.restore();
  } else if (k === 3) {   // a cute ghost with stars
    bg('#ff7ac0', '#ff3a7a'); for (let i = 0; i < 10; i++) star(rnd() * w, rnd() * h, 10 + rnd() * 14, '#fff6a8');
    g.save(); g.translate(w / 2, h * 0.52); g.beginPath(); g.moveTo(-140, 200); g.lineTo(-140, -40); g.arc(0, -40, 140, Math.PI, 0); g.lineTo(140, 200);
    for (let i = 0; i < 4; i++) g.quadraticCurveTo(140 - 35 - i * 70, 240, 140 - 70 - i * 70, 200);
    g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 48, -40, 18, 28, 0, 0, 7); g.fill(); }
    g.fillStyle = '#ff7aa8'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 80, 10, 20, 12, 0, 0, 7); g.fill(); }
    g.beginPath(); g.arc(0, 20, 26, 0, Math.PI); g.fillStyle = INK; g.fill(); g.restore();
  } else if (k === 4) {   // two cats in sunglasses
    bg('#ff9a2a', '#ff5a3c'); g.fillStyle = '#ffd23a'; for (let i = 0; i < 8; i++) { g.save(); g.translate(w / 2, h * 0.4); g.rotate(i * Math.PI / 4); g.fillRect(-12, -400, 24, 360); g.restore(); }
    for (const [x, col] of [[-110, '#2a2a3a'], [110, '#f4f1ea']] as [number, string][]) { g.save(); g.translate(w / 2 + x, h * 0.62);
      g.beginPath(); g.moveTo(-90, -40); g.lineTo(-80, -140); g.lineTo(-30, -90); g.lineTo(30, -90); g.lineTo(80, -140); g.lineTo(90, -40); g.quadraticCurveTo(95, 90, 0, 100); g.quadraticCurveTo(-95, 90, -90, -40); g.closePath();
      g.fillStyle = col; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#18171d'; g.beginPath(); g.roundRect(-78, -40, 70, 40, 14); g.roundRect(8, -40, 70, 40, 14); g.fill(); g.fillRect(-10, -30, 20, 8);
      g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-66, -34, 18, 6); g.fillRect(20, -34, 18, 6);
      g.beginPath(); g.moveTo(-8, 22); g.lineTo(8, 22); g.lineTo(0, 32); g.closePath(); g.fillStyle = '#ff7aa8'; g.fill(); g.restore(); }
  } else if (k === 5) {   // a big wave under the sun
    bg('#5ae0f0', '#1a8ac0'); g.beginPath(); g.arc(w * 0.72, h * 0.2, 80, 0, 7); g.fillStyle = '#ffe25a'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.55); g.bezierCurveTo(w * 0.2, h * 0.25, w * 0.75, h * 0.2, w * 0.7, h * 0.45); g.bezierCurveTo(w * 0.62, h * 0.38, w * 0.5, h * 0.42, w * 0.55, h * 0.55);
    g.bezierCurveTo(w * 0.7, h * 0.6, w, h * 0.55, w, h * 0.65); g.lineTo(w, h); g.closePath(); g.fillStyle = '#1e4ab8'; g.fill(); g.lineWidth = 9; g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 8; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(30, h * 0.7 + i * 40); g.bezierCurveTo(w * 0.3, h * 0.66 + i * 40, w * 0.6, h * 0.74 + i * 40, w - 30, h * 0.7 + i * 40); g.stroke(); }
  } else {   // a friendly robot head
    bg('#ffe25a', '#ffb02a'); g.save(); g.translate(w / 2, h * 0.55);
    g.beginPath(); g.moveTo(0, -200); g.lineTo(0, -150); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, -210, 18, 0, 7); g.fillStyle = '#ff3a5a'; g.fill(); g.stroke();
    g.beginPath(); g.roundRect(-170, -150, 340, 280, 40); g.fillStyle = '#6ac0e8'; g.fill(); g.lineWidth = 10; g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 70, -40, 46, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 8; g.stroke(); g.beginPath(); g.arc(s * 70, -40, 20, 0, 7); g.fillStyle = INK; g.fill(); }
    g.beginPath(); g.roundRect(-90, 50, 180, 44, 12); g.fillStyle = '#18171d'; g.fill(); g.fillStyle = '#5af0a0'; for (let x = -76; x < 80; x += 32) g.fillRect(x, 60, 20, 24); g.restore();
  }
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 120); g.lineTo(140, 40); g.stroke();
  return c; }
function drawTvScreen() { const [c, g] = cv(1024, 600); const v = g.createLinearGradient(0, 0, 1024, 600); v.addColorStop(0, '#2a1a8a'); v.addColorStop(1, '#0a5ac0'); g.fillStyle = v; g.fillRect(0, 0, 1024, 600);
  for (let i = 0; i < 70; i++) { g.fillStyle = rnd() > 0.5 ? '#ffe25a' : '#ffffff'; g.beginPath(); g.arc(rnd() * 1024, rnd() * 600, 2 + rnd() * 4, 0, 7); g.fill(); }
  g.save(); g.translate(512, 290); g.rotate(-0.1);
  g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 190 : 250; g.lineTo(Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.9); } g.closePath(); g.fillStyle = '#ff3a7a'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-300, -95, 600, 190, 60); g.fill(); g.lineWidth = 12; g.stroke();
  g.font = `130px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.strokeStyle = INK; g.strokeText('PODCAST', 0, 4); g.fillStyle = '#ff5a3c'; g.fillText('PODCAST', 0, 4);
  g.fillStyle = '#2fd0a0'; g.beginPath(); g.ellipse(150, 150, 120, 34, 0, 0, 7); g.fill(); g.lineWidth = 10; g.stroke();
  g.restore();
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
function drawOnAir() { const [c, g] = cv(768, 208); g.fillStyle = '#2a0a12'; g.fillRect(0, 0, 768, 208);
  g.font = `150px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff2a3a'; g.shadowBlur = 0; g.fillStyle = '#ff4a5a'; g.fillText('ON AIR', 384, 110);
  g.lineWidth = 6; g.strokeStyle = '#ffd0d4'; g.strokeText('ON AIR', 384, 110); return c; }
function drawChairCanvas() { const [c, g] = cv(256, 128); g.fillStyle = '#e8322a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ffd23a'; g.fillRect(0, 54, 256, 20); return c; }

export type SofapodMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const glowT = tx(drawGlow());
  const add = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({color: c, map: glowT, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const shadeT = (() => { const [c, g] = cv(4, 128); const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, 'rgba(30,26,40,.42)'); v.addColorStop(1, 'rgba(30,26,40,0)'); g.fillStyle = v; g.fillRect(0, 0, 4, 128); return clamp(c); })();
  const fab = drawFabric('#4b505e', '#353946', '#666c7c');
  return {
    shade: new THREE.MeshBasicMaterial({map: shadeT, transparent: true, depthWrite: false, toneMapped: false, fog: false}),
    // studio
    peg: toon({map: tx(drawPegboard(), 12, 6.8)}), pegSide: toon({map: tx(drawPegboard(), 22, 6.8)}), ceiling: toon({color: '#e8e9ec'}),
    floor: toon({map: tx(drawConcrete(), 3, 5), color: '#a8acb4'}), rug: toon({map: clamp(drawRug())}),
    sofa: toon({map: tx(fab, 2, 1)}), sofaSeat: toon({map: tx(drawFabric('#575d6c', '#3e4250', '#727889'), 2, 1)}), sofaLeg: toon({color: '#1a191e'}),
    pillow: [toon({map: tx(drawFabric('#e8783a', '#c85a22', '#ffa060'), 1, 1)}), toon({map: tx(drawFabric('#2fb3a6', '#1e8a80', '#5ad0c4'), 1, 1)})],
    frame: toon({color: '#18171d'}), posters: Array.from({length: 7}, (_, k) => toon({map: clamp(drawPoster(k))})),
    tvBody: toon({color: '#18171d'}), tvScreen: basic({map: clamp(drawTvScreen())}), stand: toon({color: '#26252c'}),
    mosaic: toon({map: tx(drawMosaic(), 1, 1)}), woodTop: toon({map: clamp(drawWoodTop())}), pine: toon({map: tx(drawPineSkin(), 2, 1)}), leaf: toon({color: '#3fb04e', side: THREE.DoubleSide}),
    bottle: toon({color: '#1c1b22'}, 0.6), label: toon({color: '#ffd23a'}), cactus: toon({color: '#3f9a4a'}), potW: toon({color: '#f8f6f0'}), potT: toon({color: '#c8643a'}), soil: toon({color: '#3a2418'}),
    frond: toon({map: clamp(drawFrond()), alphaTest: 0.45, side: THREE.DoubleSide}), monstera: toon({map: clamp(drawMonstera()), alphaTest: 0.45, side: THREE.DoubleSide}), stem: toon({color: '#5a8a3a'}),
    cable: toon({color: '#141318'}), phones: toon({color: '#c9a24a'}, 0.5), phonesPad: toon({color: '#26252c'}),
    warmGlow: add('#fff0d8', 0.12), tvGlow: add('#6a7aff', 0.3), onAir: basic({map: clamp(drawOnAir())}), onAirGlow: add('#ff3a4a', 0.4),
    wallTop: new THREE.MeshBasicMaterial({map: (() => { const [c, g] = cv(4, 128); const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, 'rgba(70,74,92,.55)'); v.addColorStop(1, 'rgba(70,74,92,0)'); g.fillStyle = v; g.fillRect(0, 0, 4, 128); return clamp(c); })(), transparent: true, depthWrite: false, toneMapped: false, fog: false}),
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
const Monstera: React.FC<{m: SofapodMats; p: V3}> = ({m, p}) => (<group position={p}>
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

// ---------- STUDIO ----------
const POSTER_X = [-3.85, -2.6, -1.35, 1.35, 2.6, 3.85];   // the TV stands in the middle gap
const Studio: React.FC<{m: SofapodMats}> = ({m}) => {
  const r = STUDIO, W = r.x1 - r.x0, D = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
  return (<>
    <Plane p={[cx, 0, cz]} s={[W, D]} m={m.floor} r={FLOOR} />
    <Plane p={[cx, r.h / 2, r.z0]} s={[W, r.h]} m={m.peg} />
    <Plane p={[r.x0, r.h / 2, cz]} s={[D, r.h]} m={m.pegSide} r={[0, Math.PI / 2, 0]} />
    <Plane p={[r.x1, r.h / 2, cz]} s={[D, r.h]} m={m.pegSide} r={[0, -Math.PI / 2, 0]} />
    <mesh position={[cx, r.h, cz]} rotation={[Math.PI / 2, 0, 0]} material={m.ceiling}><planeGeometry args={[W, D]} /></mesh>
    <mesh position={[cx, r.h - 0.35, r.z0 + 0.012]} material={m.shade}><planeGeometry args={[W, 0.7]} /></mesh>
    {/* the poster row */}
    {POSTER_X.map((x, i) => (<group key={i} position={[x, 2.42, r.z0 + 0.03]}>
      <Box p={[0, 0, 0]} s={[1.04, 1.4, 0.04]} m={m.frame} />
      <mesh position={[0, 0, 0.0215]} material={m.posters[i < 3 ? i : i + 1]}><planeGeometry args={[1.0, 1.36]} /></mesh></group>))}
    {/* the upper wall falls off into a soft grey, an ON AIR light box above the TV, two ceiling light bars */}
    <mesh position={[cx, 4.15, r.z0 + 0.02]} material={m.wallTop}><planeGeometry args={[W, 2.1]} /></mesh>
    <group position={[0.05, 3.55, r.z0 + 0.05]}><RB p={[0, 0, 0]} s={[1.3, 0.42, 0.1]} m={m.frame} r={0.04} />
      <mesh position={[0, 0, 0.052]} material={m.onAir}><planeGeometry args={[1.18, 0.32]} /></mesh>
      <mesh position={[0, 0, 0.07]} material={m.onAirGlow} scale={[2.2, 1.1, 1]}><planeGeometry args={[1, 1]} /></mesh></group>
    {/* TV on its black stand */}
    <group position={TV_P}>
      <Cyl p={[0, 0.02, 0]} r={0.26} h={0.04} m={m.stand} seg={24} />
      <Box p={[0, 0.78, 0]} s={[0.07, 1.5, 0.07]} m={m.stand} />
      <Box p={[0, 1.36, 0]} s={[0.5, 0.03, 0.3]} m={m.stand} />
      <Box p={[0, 1.02, 0]} s={[0.5, 0.03, 0.3]} m={m.stand} />
      <Box p={[0, 1.66, 0.02]} s={[1.08, 0.64, 0.06]} m={m.tvBody} />
      <mesh position={[0, 1.67, 0.052]} material={m.tvScreen}><planeGeometry args={[1.0, 0.57]} /></mesh>
      <mesh position={[0, 1.67, 0.06]} material={m.tvGlow} scale={[1.8, 1.2, 1]}><planeGeometry args={[1, 1]} /></mesh>
      <Pineapple m={m} p={[-0.12, 1.035, 0]} s={0.7} /><Cyl p={[0.14, 1.11, 0]} r={0.035} h={0.18} m={m.bottle} seg={14} />
    </group>
    <Palm m={m} p={[-0.95, 0, -2.35]} /><Monstera m={m} p={[0.85, 0, -2.4]} /><Monstera m={m} p={[-4.15, 0, -2.3]} />
    {/* drum side tables between the sofas */}
    <DrumTable m={m} p={[-0.62, 0, -1.75]} h={0.52} />
    <Pineapple m={m} p={[-0.7, 0.5, -1.78]} /><Cyl p={[-0.5, 0.6, -1.7]} r={0.04} rr={0.045} h={0.2} m={m.bottle} seg={16} /><Cyl p={[-0.5, 0.61, -1.66]} r={0.0455} h={0.06} m={m.label} seg={16} />
    <DrumTable m={m} p={[0.12, 0, -1.6]} h={0.46} />
    <Pineapple m={m} p={[0.18, 0.44, -1.62]} s={1.15} />
    <group position={[0.0, 0.44, -1.5]}><Cyl p={[0, 0.05, 0]} r={0.05} rr={0.04} h={0.1} m={m.potW} seg={14} />
      <Cyl p={[0, 0.17, 0]} r={0.03} h={0.16} m={m.cactus} seg={10} /><Cyl p={[0.04, 0.17, 0]} r={0.016} h={0.07} m={m.cactus} seg={8} r3={[0, 0, -0.6]} /></group>
    {/* sofas, pillows, the rug, headphones over the left sofa arm, mic cables */}
    <Sofa m={m} p={SOFA1.p} ry={SOFA1.ry} w={SOFA1.w} n={1} />
    <Sofa m={m} p={SOFA2.p} ry={SOFA2.ry} w={SOFA2.w} n={2} />
    <group position={SOFA1.p} rotation={[0, SOFA1.ry, 0]}><RB p={[-0.38, 0.7, -0.12]} s={[0.3, 0.3, 0.12]} m={m.pillow[0]} r={0.06} />
      <mesh position={[-0.56, 0.72, 0.05]} rotation={[0, Math.PI / 2, 0]} material={m.phones}><torusGeometry args={[0.09, 0.012, 8, 24, Math.PI]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[-0.56, 0.66, 0.05 + s * 0.09]} rotation={[0, Math.PI / 2, 0]} material={m.phonesPad}><cylinderGeometry args={[0.045, 0.045, 0.03, 16]} /></mesh>)}</group>
    <group position={SOFA2.p} rotation={[0, SOFA2.ry, 0]}><RB p={[0.78, 0.7, -0.12]} s={[0.3, 0.3, 0.12]} m={m.pillow[1]} r={0.06} /></group>
    <mesh position={[0.0, 0.006, -0.25]} rotation={FLOOR} material={m.rug}><planeGeometry args={[2.7, 1.8]} /></mesh>
    <Cable m={m} a={[-1.55, 0.01, -0.75]} b={[-0.6, 0.01, 1.6]} bend={0.25} /><Cable m={m} a={[1.2, 0.01, -0.85]} b={[0.4, 0.01, 1.7]} bend={-0.3} />
    <Cable m={m} a={[2.0, 0.01, -0.95]} b={[1.3, 0.01, 1.8]} bend={0.2} />
    <mesh position={[0, 2.0, r.z0 + 0.06]} material={m.warmGlow} scale={[7, 3.2, 1]}><planeGeometry args={[1, 1]} /></mesh>
  </>);
};

// ---------- KAMAR ----------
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
export function sofapodSolids(): B[] {
  const r = STUDIO, k = KAMAR, H = HOUSE;
  return [
    [r.x0 - 0.2, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0 - 0.2, r.z0 + 0.02, 'studio pegboard back'],
    [r.x0 - 0.2, r.x0 + 0.02, -0.2, r.h + 0.2, r.z0, r.z1, 'studio pegboard left'], [r.x1 - 0.02, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0, r.z1, 'studio pegboard right'],
    [r.x0, r.x1, r.h - 0.02, r.h + 0.2, r.z0, r.z1, 'studio ceiling'],
    [TV_P[0] - 0.55, TV_P[0] + 0.55, 0, 2.0, TV_P[2] - 0.2, TV_P[2] + 0.2, 'tv stand'],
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
