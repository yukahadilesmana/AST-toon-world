// ENGINE kit "wapres": a presidential palace forecourt for an inauguration + a wall TV + a story FX layer (made for "Bedul jadi wapres", 2026-12-09).
//   ISTANA  around x = IST_X (2000): white neoclassical palace (portico of 8 columns, pediment with a gold star, steps, side wings), the
//           PELANTIKAN WAKIL PRESIDEN banner + podium in front of the steps, a long red carpet with gold stanchions + red ropes running +z,
//           red-white flags on poles, flower beds, lawns with round trees, lamp posts, crowd barriers, a black convoy (RI 2 limousine +
//           escort SUVs with blue roof lamps) across the carpet end. Bright day dome with clouds (drawn only while the istana is the world).
//   TV      WallTV: a big flat TV whose news picture is composited from the real character textures (no generated images).
//   FX      WpFx: camera-facing comic cards (bursts, stamps, signs, hearts, notes, poof, aura, sparkles, calendar pages, phone screens)
//           and confetti bursts. Every effect is a pure function of the frame (set in the story's stage.ts).
// Ground y = 0. Generic palace (no real emblem / building copied).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {Overlay} from '../../render/overlay';
import type {V3} from '../../core/clock';
import {SK, EXPR, bodyTex, headTex, accTex, mouthTex, browsTex, eyesTex, type Who, type Expr, type PartTex} from '../../chars/charparts';

// ---------- layout (world) ----------
export const IST_X = 2000;
export const PALACE_Z = -16;                          // front face of the main block
export const PORTICO_Z = -14.6;                       // column line
export const STEPS = {z0: -13.0, z1: -10.9, h: 1.05}; // three steps down from the portico (front edge at z1)
export const PODIUM: V3 = [IST_X, 0, -8.35];          // lectern (faces +z)
export const SPEAKER: V3 = [IST_X, 0, -9.05];         // the speaker behind the lectern
export const BANNER = {z: -10.45, y0: 1.55, y1: 3.75, hw: 4.4};
export const CARPET = {x0: IST_X - 1.1, x1: IST_X + 1.1, z0: -10.3, z1: 27.2};
export const POST_X = [IST_X - 2.0, IST_X + 2.0], POST_Z = Array.from({length: 13}, (_, i) => -5 + i * 2.5);   // stanchions (-5 .. 25)
export const BARRIER_X = [IST_X - 4.6, IST_X + 4.6], BARRIER_Z = [-1, 18];       // crowd barriers (crowd stands outside them, |x - IST_X| 5.1 .. 7.0)
export const GUARD_X = [IST_X - 2.7, IST_X + 2.7];                                // Paspampres line the carpet just outside the ropes
export const LAMP_X = 7.6;
export const FLAG_X = [IST_X - 9.2, IST_X + 9.2], FLAG_Z = [-6, 2, 10, 18];
export const CONVOY: {p: V3; kind: 'limo' | 'suv'}[] = [{p: [IST_X - 7.8, 0, 31], kind: 'suv'}, {p: [IST_X, 0, 31], kind: 'limo'}, {p: [IST_X + 7.8, 0, 31], kind: 'suv'}];
const TREES: [number, number, number][] = [[-18, -8, 1.3], [-24, 0, 1.5], [-17, 8, 1.2], [-25, 14, 1.6], [-18, 22, 1.3], [18, -8, 1.3], [24, 0, 1.5], [17, 8, 1.2], [25, 14, 1.6], [18, 22, 1.3],
  [-30, -12, 1.8], [30, -12, 1.8], [-34, 6, 1.7], [34, 6, 1.7]];
export const LAMPS_Z = [-4, 6, 16, 26];

// ---------- canvas helpers ----------
// SS: canvas supersampling. Every drawing below is written in logical px; hi(s, draw) runs it on a canvas s x larger (g.scale), so the
// comic cards keep 2-3 texels per screen pixel even in close-ups (v2: the cards were 1.0-2.6x magnified on screen in v1).
let SS = 1;
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.round(w * SS); c.height = Math.round(h * SS); const g = c.getContext('2d')!; if (SS !== 1) g.scale(SS, SS); return [c, g] as const; };
const hi = <T,>(s: number, draw: () => T): T => { const o = SS; SS = s; try { return draw(); } finally { SS = o; } };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 41; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
function rrect(g: G2, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function heartPath(g: G2, cx: number, cy: number, s: number) { g.beginPath(); g.moveTo(cx, cy + s * 0.35); g.bezierCurveTo(cx - s * 0.9, cy - s * 0.25, cx - s * 0.45, cy - s * 0.95, cx, cy - s * 0.45); g.bezierCurveTo(cx + s * 0.45, cy - s * 0.95, cx + s * 0.9, cy - s * 0.25, cx, cy + s * 0.35); g.closePath(); }
function fit(g: G2, t: string, fs: number, maxW: number) { g.font = `${fs}px ${FONT}`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `${fs}px ${FONT}`; } return fs; }
function outlined(g: G2, t: string, x: number, y: number, fs: number, fill: string, stroke = INK, lw = 0.22, maxW = 9999) {
  fs = fit(g, t, fs, maxW); g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (lw > 0) { g.lineWidth = fs * lw; g.strokeStyle = stroke; g.strokeText(t, x, y); } g.fillStyle = fill; g.fillText(t, x, y); }
function star(g: G2, cx: number, cy: number, r0: number, r1: number, n = 5, rot = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r1 : r0, a = rot + (i * Math.PI) / n; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
function burst(g: G2, cx: number, cy: number, rx: number, ry: number, n: number, jag = 0.24) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const k = i % 2 ? 1 - jag - 0.08 * rnd() : 1 + 0.06 * rnd(), a = (i * Math.PI) / n; g.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } g.closePath(); }
function drawGrad(stops: [number, string][]) { const [c, g] = cv(8, 512), v = g.createLinearGradient(0, 0, 0, 512); stops.forEach(([o, col]) => v.addColorStop(o, col)); g.fillStyle = v; g.fillRect(0, 0, 8, 512); return c; }
function drawGlow(col = '255,255,255') { const [c, g] = cv(128, 128); const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, `rgba(${col},1)`); v.addColorStop(0.3, `rgba(${col},.42)`); v.addColorStop(1, `rgba(${col},0)`); g.fillStyle = v; g.fillRect(0, 0, 128, 128); return c; }

/** the real character textures, composited like the rig lays them out: (cx, cy) = head centre in px, s = px per metre */
function bust(g: G2, who: Who, cx: number, cy: number, s: number, expr: Expr, body = true, arms = true) {
  const ex = EXPR[expr];
  const put = (p: PartTex, x: number, y: number) => { const img = p.tex.image as HTMLCanvasElement; g.drawImage(img, x - p.ax * s, y - p.ay * s, p.w * s, p.h * s); };
  const hipY = cy + (SK.NECK + SK.HC) * s;
  if (body) {
    put(bodyTex(who, 'front'), cx, hipY);
    if (arms) for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * SK.SX * s, hipY - SK.SY * s); g.quadraticCurveTo(cx + sd * (SK.SX + 0.06) * s, hipY - 0.12 * s, cx + sd * (SK.SX + 0.03) * s, hipY + 0.02 * s);
      g.lineCap = 'round'; g.lineWidth = 0.034 * s; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.02 * s; g.strokeStyle = '#3a3346'; g.stroke(); }
  }
  put(headTex(who, 'front'), cx, cy);
  put(eyesTex(ex.e, 0), cx, cy + 0.004 * s);
  put(browsTex(ex.b), cx, cy - 0.066 * s);
  put(mouthTex(ex.m, 'M'), cx, cy + 0.112 * s);
  put(accTex(who), cx, cy);
}

// ---------- set textures ----------
function drawPave() { const [c, g] = cv(256, 256); g.fillStyle = '#efe5d2'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { g.fillStyle = (x + y) % 128 ? '#f6eedf' : '#e6dac4'; g.fillRect(x + 2, y + 2, 60, 60); }
  for (let i = 0; i < 500; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(120,90,50,.06)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); } return c; }
function drawLawn() { const [c, g] = cv(256, 256); g.fillStyle = '#45c35c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#3cb253'; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 32, 256);
  for (let i = 0; i < 600; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(0,60,0,.08)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 4); } return c; }
function drawFacade(cols: number, rows: number, wall: string, win: string, trim: string) { const [c, g] = cv(1024, 512); g.fillStyle = wall; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = trim; g.fillRect(0, 196, 1024, 14); g.fillRect(0, 0, 1024, 18); g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, 210, 1024, 302);
  const cw = 1024 / cols;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const x = k * cw + cw * 0.24, w = cw * 0.52, y = r === 0 ? 56 : 250, h = r === 0 ? 120 : 200;
    g.fillStyle = '#ffffff'; g.fillRect(x - 7, y - 7, w + 14, h + 14); g.fillStyle = win; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 4, y + 4, w * 0.28, h - 8); g.fillStyle = '#ffffff'; g.fillRect(x + w / 2 - 3, y, 6, h); g.fillRect(x, y + h * 0.45, w, 5);
    if (r === 1) { g.beginPath(); g.moveTo(x - 10, y - 8); g.lineTo(x + w / 2, y - 34); g.lineTo(x + w + 10, y - 8); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.12)'; g.stroke(); } }
  return c; }
function drawPediment() { const [c, g] = cv(1024, 256); g.clearRect(0, 0, 1024, 256); g.beginPath(); g.moveTo(8, 250); g.lineTo(512, 10); g.lineTo(1016, 250); g.closePath(); g.fillStyle = '#fffdf6'; g.fill();
  g.lineWidth = 16; g.strokeStyle = '#f2c040'; g.stroke(); g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(60, 236); g.lineTo(512, 32); g.lineTo(964, 236); g.stroke();
  g.beginPath(); g.arc(512, 160, 62, 0, 7); g.fillStyle = '#f2c040'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#a8761a'; g.stroke();
  star(g, 512, 162, 44, 18); g.fillStyle = '#fff3c0'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#a8761a'; g.stroke();
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(512 + s * (100 + i * 42), 196 - i * 8, 26, 10, s * (0.5 + i * 0.1), 0, 7); g.fillStyle = '#f2c040'; g.fill(); }
  return c; }
function drawBanner() { const [c, g] = cv(1024, 256); const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#e8232e'); v.addColorStop(1, '#b8101c'); g.fillStyle = v; g.fillRect(0, 0, 1024, 256);
  g.lineWidth = 14; g.strokeStyle = '#f2c040'; g.strokeRect(10, 10, 1004, 236); g.lineWidth = 4; g.strokeRect(28, 28, 968, 200);
  for (const x of [90, 934]) { star(g, x, 128, 40, 16); g.fillStyle = '#f2c040'; g.fill(); }
  outlined(g, 'PELANTIKAN', 512, 84, 66, '#ffe27a', '#6a0a10', 0.12, 700); outlined(g, 'WAKIL PRESIDEN', 512, 168, 84, '#ffffff', '#6a0a10', 0.12, 760); return c; }
function drawLectern() { const [c, g] = cv(256, 256); g.fillStyle = '#7a3a1e'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8f4a26'; g.fillRect(16, 16, 224, 224);
  g.beginPath(); g.arc(128, 104, 58, 0, 7); g.fillStyle = '#f2c040'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#6a3a0a'; g.stroke(); star(g, 128, 106, 40, 16); g.fillStyle = '#fff3c0'; g.fill();
  g.fillStyle = '#e8232e'; g.fillRect(16, 196, 224, 20); g.fillStyle = '#ffffff'; g.fillRect(16, 216, 224, 20); return c; }
function drawFlag() { const [c, g] = cv(64, 128); g.fillStyle = '#e8232e'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ffffff'; g.fillRect(0, 64, 64, 64); g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, 62, 64, 4); return c; }
function drawPlate() { const [c, g] = cv(256, 96); g.fillStyle = '#16161c'; g.fillRect(0, 0, 256, 96); g.lineWidth = 8; g.strokeStyle = '#f4f4f0'; g.strokeRect(6, 6, 244, 84);
  outlined(g, 'RI 2', 128, 50, 60, '#ffffff', INK, 0, 230); return c; }
function drawCloud() { const [c, g] = cv(512, 256); g.clearRect(0, 0, 512, 256); g.fillStyle = '#ffffff';
  for (const [x, y, r] of [[120, 170, 70], [200, 130, 90], [300, 140, 80], [380, 175, 60], [250, 185, 75]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(160,190,230,.35)'; g.fillRect(40, 200, 430, 50); return c; }

// ---------- FX textures ----------
function drawPlotTwist() { const [c, g] = cv(768, 440); g.clearRect(0, 0, 768, 440);
  burst(g, 384, 220, 370, 205, 18, 0.22); g.fillStyle = '#ffd23a'; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke();
  burst(g, 384, 220, 300, 160, 16, 0.18); g.fillStyle = '#ff3d5a'; g.fill();
  outlined(g, 'PLOT', 384, 158, 112, '#ffffff', INK, 0.2); outlined(g, 'TWIST!', 384, 282, 130, '#ffffff', INK, 0.2, 560); return c; }
function drawHeart(col = '#ff3d6a') { const [c, g] = cv(256, 240); g.clearRect(0, 0, 256, 240); heartPath(g, 128, 130, 200); g.fillStyle = col; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(84, 72, 22, 12, -0.6, 0, 7); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(); return c; }
function drawHeartHalf(side: -1 | 1) { const [c, g] = cv(256, 240); g.clearRect(0, 0, 256, 240);
  const crack = [[128, 30], [112, 70], [140, 102], [116, 140], [138, 176], [128, 206]];
  g.save(); g.beginPath(); if (side < 0) { g.moveTo(0, 0); for (const [x, y] of crack) g.lineTo(x, y); g.lineTo(128, 240); g.lineTo(0, 240); } else { g.moveTo(256, 0); for (const [x, y] of crack) g.lineTo(x, y); g.lineTo(128, 240); g.lineTo(256, 240); }
  g.closePath(); g.clip(); heartPath(g, 128, 130, 200); g.fillStyle = '#ff3d6a'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.restore();
  g.beginPath(); g.moveTo(crack[0][0], crack[0][1]); for (const [x, y] of crack) g.lineTo(x, y); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); return c; }
function drawNote(k: number) { const [c, g] = cv(128, 160); g.clearRect(0, 0, 128, 160); const col = ['#ff3d8b', '#ffd23a', '#3fd0c8'][k % 3]; g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = col;
  if (k % 2) { g.beginPath(); g.ellipse(40, 124, 24, 18, -0.4, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(96, 108, 24, 18, -0.4, 0, 7); g.fill(); g.stroke();
    g.fillRect(58, 30, 10, 94); g.fillRect(112, 14, 10, 94); g.beginPath(); g.moveTo(58, 30); g.lineTo(122, 14); g.lineTo(122, 34); g.lineTo(58, 50); g.closePath(); g.fill(); g.stroke(); }
  else { g.beginPath(); g.ellipse(52, 122, 28, 21, -0.4, 0, 7); g.fill(); g.stroke(); g.fillRect(72, 22, 11, 100); g.beginPath(); g.moveTo(83, 22); g.quadraticCurveTo(120, 40, 106, 80); g.lineWidth = 9; g.stroke(); }
  return c; }
/** lw = text outline (fraction of the font size); dark text on a light tag reads best with lw 0 (an ink outline closes the letter holes) */
function drawTag(text: string, bg: string, fg: string, w = 640, h = 200, lw = 0.18, margin = 90) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  g.save(); g.translate(w / 2, h / 2); g.rotate(-0.05); rrect(g, -w / 2 + 14, -h / 2 + 18, w - 28, h - 36, 28); g.fillStyle = bg; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.restore();
  outlined(g, text, w / 2, h / 2 + 4, h * 0.5, fg, INK, lw, w - margin); return c; }
function drawBubble(text: string, col: string, w = 640, h = 420, tail = -1) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h);
  g.beginPath(); g.moveTo(w / 2 + tail * w * 0.12, h * 0.7); g.lineTo(w / 2 + tail * w * 0.36, h - 10); g.lineTo(w / 2 + tail * w * 0.02, h * 0.72); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(w / 2, h * 0.42, w * 0.47, h * 0.38, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w / 2 + tail * w * 0.12, h * 0.7 - 12); g.lineTo(w / 2 + tail * w * 0.02, h * 0.72 - 12); g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.stroke();
  outlined(g, text, w / 2, h * 0.43, h * 0.3, col, INK, 0.16, w * 0.78); return c; }
function drawStamp(text: string, col: string, w = 640, h = 300) { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.14);
  rrect(g, -w / 2 + 30, -h / 2 + 40, w - 60, h - 80, 26); g.fillStyle = 'rgba(255,255,255,.88)'; g.fill(); g.lineWidth = 16; g.strokeStyle = col; g.stroke();
  rrect(g, -w / 2 + 52, -h / 2 + 62, w - 104, h - 124, 16); g.lineWidth = 6; g.stroke();
  outlined(g, text, 0, 6, h * 0.36, col, '#ffffff', 0.0, w - 150); g.restore();
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${0.25 + 0.5 * rnd()})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 2 + rnd() * 4); }
  g.globalCompositeOperation = 'source-over'; return c; }
function drawMasaDepan() { const [c, g] = cv(560, 440); g.clearRect(0, 0, 560, 440); rrect(g, 18, 18, 524, 404, 36); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  const v = g.createRadialGradient(262, 150, 10, 280, 170, 110); v.addColorStop(0, '#e6d8ff'); v.addColorStop(0.6, '#9a6aff'); v.addColorStop(1, '#5a2fd0');
  g.beginPath(); g.arc(280, 170, 104, 0, 7); g.fillStyle = v; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 7; i++) { star(g, 230 + rnd() * 110, 120 + rnd() * 100, 10, 4, 4); g.fillStyle = '#ffffff'; g.fill(); }
  g.beginPath(); g.moveTo(200, 268); g.lineTo(360, 268); g.lineTo(380, 300); g.lineTo(180, 300); g.closePath(); g.fillStyle = '#f2c040'; g.fill(); g.lineWidth = 8; g.stroke();
  outlined(g, 'MASA DEPAN', 280, 362, 64, '#5a2fd0', INK, 0, 480); return c; }
function drawX() { const [c, g] = cv(320, 320); g.clearRect(0, 0, 320, 320); g.lineCap = 'round';
  for (const [a, b, d, e] of [[48, 52, 272, 268], [272, 48, 52, 272]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.lineWidth = 40; g.strokeStyle = INK; g.stroke(); g.lineWidth = 25; g.strokeStyle = '#ff2a2a'; g.stroke(); }   // thin enough to read MASA DEPAN through
  return c; }
function drawCal(year: string) { const [c, g] = cv(400, 440); g.clearRect(0, 0, 400, 440); rrect(g, 20, 40, 360, 380, 26); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.save(); rrect(g, 20, 40, 360, 120, 26); g.clip(); g.fillStyle = '#ff3d5a'; g.fillRect(20, 40, 360, 120); g.restore(); g.beginPath(); g.moveTo(20, 160); g.lineTo(380, 160); g.lineWidth = 10; g.stroke();
  for (const x of [110, 290]) { rrect(g, x - 14, 14, 28, 66, 12); g.fillStyle = '#c8ccd6'; g.fill(); g.lineWidth = 7; g.stroke(); }
  outlined(g, 'TAHUN', 200, 108, 54, '#ffffff', INK, 0.0); outlined(g, year, 200, 286, 120, '#26232e', INK, 0.0, 320); return c; }
function drawGift() { const [c, g] = cv(512, 560); g.clearRect(0, 0, 512, 560); g.lineWidth = 12; g.strokeStyle = INK;
  g.beginPath(); g.rect(76, 250, 360, 280); g.fillStyle = '#3fb8ff'; g.fill(); g.stroke(); g.beginPath(); g.rect(56, 190, 400, 74); g.fillStyle = '#5fd0ff'; g.fill(); g.stroke();
  g.fillStyle = '#ff3d8b'; g.fillRect(226, 190, 60, 340); g.strokeRect(226, 190, 60, 340);
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 70, 150, 78, 46, s * 0.5, 0, 7); g.fillStyle = '#ff3d8b'; g.fill(); g.stroke(); }
  g.beginPath(); g.arc(256, 176, 30, 0, 7); g.fillStyle = '#ff6aa8'; g.fill(); g.stroke();
  g.save(); g.translate(256, 400); g.rotate(-0.08); rrect(g, -170, -50, 340, 100, 20); g.fillStyle = '#ffd23a'; g.fill(); g.lineWidth = 9; g.stroke(); outlined(g, 'KEJUTAN!', 0, 4, 62, '#e8232e', INK, 0.0, 300); g.restore();
  return c; }
function drawBoom() { const [c, g] = cv(640, 520); g.clearRect(0, 0, 640, 520); burst(g, 320, 260, 300, 240, 20, 0.3); g.fillStyle = '#fff3a0'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  burst(g, 320, 260, 210, 170, 18, 0.25); g.fillStyle = '#ffffff'; g.fill(); return c; }
function drawQ() { const [c, g] = cv(160, 160); g.clearRect(0, 0, 160, 160); g.beginPath(); g.arc(80, 80, 66, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  outlined(g, '?', 80, 86, 104, '#26232e', INK, 0.0); return c; }
function drawPomade() { const [c, g] = cv(420, 400); g.clearRect(0, 0, 420, 400); g.lineWidth = 12; g.strokeStyle = INK;
  g.beginPath(); g.ellipse(210, 330, 170, 44, 0, 0, Math.PI); g.lineTo(40, 150); g.ellipse(210, 150, 170, 44, 0, Math.PI, 0, true); g.closePath(); g.fillStyle = '#f2c040'; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(210, 150, 170, 44, 0, 0, 7); g.fillStyle = '#ffe27a'; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(210, 110, 176, 46, 0, 0, Math.PI); g.lineTo(34, 70); g.ellipse(210, 70, 176, 46, 0, Math.PI, 0, true); g.closePath(); g.fillStyle = '#26232e'; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(210, 70, 176, 46, 0, 0, 7); g.fillStyle = '#3a3546'; g.fill(); g.stroke();
  rrect(g, 70, 196, 280, 96, 18); g.fillStyle = '#e8232e'; g.fill(); g.lineWidth = 8; g.stroke(); outlined(g, 'POMADE', 210, 246, 64, '#ffffff', INK, 0.0, 250);
  g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(64, 170, 18, 140); return c; }
function drawComb() { const [c, g] = cv(480, 180); g.clearRect(0, 0, 480, 180); g.lineWidth = 10; g.strokeStyle = INK; g.fillStyle = '#e8232e';
  rrect(g, 20, 30, 440, 56, 22); g.fill(); g.stroke(); for (let x = 44; x < 450; x += 22) { g.beginPath(); g.rect(x, 80, 11, 70); g.fill(); g.lineWidth = 5; g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(40, 40, 380, 10); return c; }
function drawPoof() { const [c, g] = cv(400, 340); g.clearRect(0, 0, 400, 340); const P = () => { g.beginPath(); for (const [x, y, r] of [[110, 200, 80], [190, 130, 95], [280, 170, 85], [300, 250, 60], [180, 250, 80], [100, 120, 55]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } };
  P(); g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); P(); g.fillStyle = '#ffffff'; g.fill();
  g.fillStyle = 'rgba(160,170,200,.35)'; for (const [x, y, r] of [[200, 250, 60], [290, 250, 40]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return c; }
function drawAura() { const [c, g] = cv(320, 400); g.clearRect(0, 0, 320, 400);
  const v = g.createRadialGradient(160, 250, 30, 160, 230, 190); v.addColorStop(0, 'rgba(255,240,255,0)'); v.addColorStop(0.4, 'rgba(255,90,200,.85)'); v.addColorStop(0.7, 'rgba(150,60,255,.6)'); v.addColorStop(1, 'rgba(90,30,220,0)');
  g.fillStyle = v; g.beginPath(); for (let i = 0; i <= 36; i++) { const a = Math.PI * 2 * i / 36, up = Math.max(0, -Math.sin(a)), r = (i % 2 ? 0.7 : 1) * (130 + 90 * up); g.lineTo(160 + Math.cos(a) * r * 0.85, 250 + Math.sin(a) * r); } g.closePath(); g.fill(); return c; }
function drawBling() { const [c, g] = cv(160, 160); g.clearRect(0, 0, 160, 160); const v = g.createRadialGradient(80, 80, 0, 80, 80, 70); v.addColorStop(0, 'rgba(255,255,230,.9)'); v.addColorStop(1, 'rgba(255,240,160,0)'); g.fillStyle = v; g.fillRect(0, 0, 160, 160);
  star(g, 80, 80, 74, 12, 4, 0); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,200,40,.9)'; g.stroke(); return c; }
function drawNo2() { const [c, g] = cv(420, 520); g.clearRect(0, 0, 420, 520); g.lineWidth = 12; g.strokeStyle = INK;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(210 + s * 40, 250); g.lineTo(210 + s * 120, 500); g.lineTo(210 + s * 70, 470); g.lineTo(210 + s * 40, 510); g.lineTo(210 + s * 2, 260); g.closePath(); g.fillStyle = s < 0 ? '#e8232e' : '#3f6fe0'; g.fill(); g.stroke(); }
  star(g, 210, 200, 190, 160, 24, 0); g.fillStyle = '#f2c040'; g.fill(); g.stroke(); g.beginPath(); g.arc(210, 200, 136, 0, 7); g.fillStyle = '#ffe27a'; g.fill(); g.lineWidth = 8; g.stroke();
  outlined(g, 'No.', 210, 148, 64, '#a8761a', INK, 0.0); outlined(g, '2', 210, 234, 150, '#e8232e', INK, 0.12); return c; }
function drawMemory() { const [c, g] = cv(640, 520); g.clearRect(0, 0, 640, 520); g.lineWidth = 13; g.strokeStyle = INK; g.fillStyle = '#ffffff';
  for (const [x, y, r] of [[70, 470, 22], [120, 420, 32]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
  const P = () => { g.beginPath(); for (const [x, y, r] of [[200, 190, 120], [330, 140, 130], [460, 190, 120], [470, 290, 100], [330, 320, 120], [200, 290, 100]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } };
  P(); g.lineWidth = 26; g.stroke(); P(); g.fill();
  bust(g, 'bedulp', 250, 190, 300, 'sad', true, true);
  g.save(); g.beginPath(); g.rect(90, 330, 470, 90); g.clip(); g.restore();
  outlined(g, 'PERGI!', 440, 250, 92, '#e8232e', INK, 0.16, 260); return c; }
function drawPsst() { const [c, g] = cv(420, 260); g.clearRect(0, 0, 420, 260); rrect(g, 20, 30, 380, 170, 70); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(90, 190); g.lineTo(50, 250); g.lineTo(150, 196); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(96, 186); g.lineTo(146, 190); g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.stroke();
  outlined(g, 'psst...', 210, 114, 84, '#7a3bd0', INK, 0.0, 320); return c; }
function drawDots() { const [c, g] = cv(360, 240); g.clearRect(0, 0, 360, 240); g.beginPath(); g.ellipse(180, 104, 160, 86, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(230, 180); g.lineTo(280, 236); g.lineTo(190, 186); g.closePath(); g.fill(); g.stroke();
  for (const x of [120, 180, 240]) { g.beginPath(); g.arc(x, 104, 18, 0, 7); g.fillStyle = '#26232e'; g.fill(); } return c; }
function drawPhone(kind: 0 | 1) { const [c, g] = cv(400, 720); g.clearRect(0, 0, 400, 720); rrect(g, 16, 16, 368, 688, 54); g.fillStyle = '#1d1c24'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.save(); rrect(g, 36, 40, 328, 640, 36); g.clip(); const v = g.createLinearGradient(0, 40, 0, 680); v.addColorStop(0, kind ? '#2f1f6a' : '#3a2a8a'); v.addColorStop(1, kind ? '#0f2f5a' : '#7a3bd0'); g.fillStyle = v; g.fillRect(36, 40, 328, 640);
  g.beginPath(); g.arc(200, kind ? 250 : 230, 92, 0, 7); g.fillStyle = '#ffd6e8'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke();
  g.save(); g.beginPath(); g.arc(200, kind ? 250 : 230, 88, 0, 7); g.clip(); bust(g, 'bedulvp', 200, (kind ? 250 : 230) + 6, 230, 'smirk', true, false); g.restore();
  outlined(g, 'BEDUL', 200, kind ? 392 : 372, 62, '#ffffff', INK, 0.0, 300);
  outlined(g, kind ? 'Memanggil...' : 'WAPRES', 200, kind ? 444 : 420, 30, kind ? '#bfe8ff' : '#ffd23a', INK, 0.0, 300);
  if (kind) { g.beginPath(); g.arc(200, 590, 44, 0, 7); g.fillStyle = '#ff3d3d'; g.fill(); g.save(); g.translate(200, 590); g.rotate(2.36); rrect(g, -22, -9, 44, 18, 9); g.fillStyle = '#ffffff'; g.fill(); g.restore(); }
  else { g.beginPath(); g.arc(200, 590, 48, 0, 7); g.fillStyle = '#2fd05a'; g.fill(); rrect(g, 178, 568, 44, 44, 12); g.lineWidth = 9; g.strokeStyle = '#ffffff'; g.stroke(); outlined(g, 'PANGGIL', 200, 660, 24, '#ffffff', INK, 0.0); }
  g.restore(); g.beginPath(); rrect(g, 160, 50, 80, 22, 11); g.fillStyle = '#1d1c24'; g.fill(); return c; }
function drawFinger() { const [c, g] = cv(256, 320); g.clearRect(0, 0, 256, 320); g.lineWidth = 11; g.strokeStyle = INK; g.fillStyle = '#efcfae';
  g.beginPath(); rrect(g, 98, 20, 52, 170, 26); g.fill(); g.stroke(); g.beginPath(); g.ellipse(128, 220, 82, 72, 0, 0, 7); g.fill(); g.stroke();
  for (const x of [72, 108, 146]) { g.beginPath(); g.ellipse(x + 10, 170, 24, 30, 0, 0, 7); g.fill(); g.stroke(); }
  g.beginPath(); g.rect(80, 270, 96, 50); g.fillStyle = '#1b1d29'; g.fill(); g.stroke(); return c; }
function drawTear() { const [c, g] = cv(64, 96); g.clearRect(0, 0, 64, 96); g.beginPath(); g.moveTo(32, 6); g.quadraticCurveTo(58, 52, 50, 72); g.quadraticCurveTo(32, 92, 14, 72); g.quadraticCurveTo(6, 52, 32, 6); g.closePath();
  g.fillStyle = '#7fd0ff'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(24, 62, 5, 9, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); return c; }
function drawNews() { const [c, g] = cv(1024, 576); const v = g.createLinearGradient(0, 0, 0, 576); v.addColorStop(0, '#2f7ae6'); v.addColorStop(1, '#173c96'); g.fillStyle = v; g.fillRect(0, 0, 1024, 576);
  g.globalAlpha = 0.18; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(512, 260); g.arc(512, 260, 900, i * 0.45, i * 0.45 + 0.2); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); } g.globalAlpha = 1;
  for (const x of [190, 834]) { g.fillStyle = '#e8e8ee'; g.fillRect(x - 5, 60, 10, 470); g.save(); g.translate(x + 5, 70); for (let k = 0; k < 6; k++) { const y = Math.sin(k * 0.9) * 8; g.fillStyle = '#e8232e'; g.fillRect(k * 22, y, 23, 60); g.fillStyle = '#ffffff'; g.fillRect(k * 22, y + 60, 23, 60); } g.restore(); }
  bust(g, 'bedulvp', 512, 236, 560, 'smirk', true, true);
  g.fillStyle = '#7a3a1e'; g.fillRect(372, 486, 280, 90); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(372, 486, 280, 90); g.beginPath(); g.arc(512, 526, 28, 0, 7); g.fillStyle = '#f2c040'; g.fill();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(512 + s * 30, 486); g.quadraticCurveTo(512 + s * 40, 430, 512 + s * 20, 410); g.lineWidth = 7; g.strokeStyle = '#26232e'; g.stroke(); g.beginPath(); g.ellipse(512 + s * 18, 404, 12, 16, 0, 0, 7); g.fillStyle = '#26232e'; g.fill(); }
  g.fillStyle = '#e8232e'; g.fillRect(0, 26, 330, 58); outlined(g, 'BREAKING NEWS', 165, 56, 36, '#ffffff', INK, 0.0, 300);
  rrect(g, 880, 30, 112, 50, 10); g.fillStyle = '#e8232e'; g.fill(); outlined(g, '• LIVE', 936, 56, 30, '#ffffff', INK, 0.0);
  g.fillStyle = '#ffffff'; g.fillRect(0, 420, 1024, 92); g.fillStyle = '#e8232e'; g.fillRect(0, 420, 250, 92); outlined(g, 'WAPRES', 125, 452, 40, '#ffffff', INK, 0.0); outlined(g, 'BARU', 125, 490, 34, '#ffe27a', INK, 0.0);
  outlined(g, 'BEDUL RESMI JADI WAKIL PRESIDEN', 630, 466, 50, '#1b1d29', INK, 0.0, 740); g.fillStyle = '#ffd23a'; g.fillRect(0, 512, 1024, 10);
  return c; }

export type FxId = 'plottwist' | 'heart' | 'heartL' | 'heartR' | 'note0' | 'note1' | 'note2' | 'tagBedul' | 'tagPunk' | 'pergi' | 'masadepan' | 'xmark' | 'malu'
  | 'cal0' | 'cal1' | 'cal2' | 'cal3' | 'cal4' | 'gift' | 'boom' | 'q' | 'resmi' | 'pomade' | 'comb' | 'poof' | 'aura' | 'bling' | 'no2' | 'mem' | 'psst' | 'dots'
  | 'phone0' | 'phone1' | 'kepencet' | 'finger' | 'tear' | 'tidak';
/** base size (m) of every card: [w, h] */
export const FX_SIZE: Record<FxId, [number, number]> = {
  plottwist: [2.4, 1.38], heart: [0.95, 0.9], heartL: [0.95, 0.9], heartR: [0.95, 0.9], note0: [0.24, 0.3], note1: [0.24, 0.3], note2: [0.24, 0.3],
  tagBedul: [1.2, 0.38], tagPunk: [1.5, 0.4], pergi: [1.5, 0.98], masadepan: [1.15, 0.9], xmark: [1.0, 1.0], malu: [1.45, 0.68],
  cal0: [0.95, 1.05], cal1: [0.95, 1.05], cal2: [0.95, 1.05], cal3: [0.95, 1.05], cal4: [0.95, 1.05], gift: [1.4, 1.53], boom: [2.6, 2.1], q: [0.32, 0.32],
  resmi: [1.7, 0.8], pomade: [0.66, 0.63], comb: [0.72, 0.27], poof: [1.0, 0.85], aura: [2.0, 2.5], bling: [0.42, 0.42], no2: [0.7, 0.87], mem: [1.75, 1.42],
  psst: [0.8, 0.5], dots: [0.62, 0.41], phone0: [0.78, 1.4], phone1: [0.78, 1.4], kepencet: [1.55, 0.42], finger: [0.36, 0.45], tear: [0.07, 0.105], tidak: [1.6, 0.75],
};
export type FxItem = {id: FxId; p: V3; k: number; s?: number; rz?: number; ro?: number; behind?: boolean};
export type Confetti = {p: V3; age: number; n?: number; s?: number};

export type WapresMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const fxm = (c: HTMLCanvasElement, top = true) => basic({map: clamp(c), transparent: true, depthWrite: false, depthTest: !top, side: THREE.DoubleSide});
  const add = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({color: c, map: glowT, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const glowT = tx(drawGlow());
  const card = (s: number, draw: () => HTMLCanvasElement, top = true) => fxm(hi(s, draw), top);   // s = canvas supersampling of that card
  const fx: Record<FxId, THREE.Material> = {
    plottwist: card(3, drawPlotTwist), heart: card(3, () => drawHeart()), heartL: card(3, () => drawHeartHalf(-1)), heartR: card(3, () => drawHeartHalf(1)),
    note0: card(2, () => drawNote(0)), note1: card(2, () => drawNote(1)), note2: card(2, () => drawNote(2)),
    tagBedul: card(3, () => drawTag('BEDUL', '#ff3d8b', '#ffffff')), tagPunk: card(3, () => drawTag('ANAK PUNK SEJATI', '#26232e', '#ffd23a', 760, 200)),
    pergi: card(3, () => drawBubble('PERGI!', '#e8232e', 640, 420, -1)), masadepan: card(3, drawMasaDepan), xmark: card(3, drawX), malu: card(3, () => drawStamp('MALU!', '#e8232e')),
    cal0: card(4, () => drawCal('2026')), cal1: card(4, () => drawCal('2027')), cal2: card(4, () => drawCal('2028')), cal3: card(4, () => drawCal('2029')), cal4: card(4, () => drawCal('2030')),
    gift: card(3, drawGift), boom: card(4, drawBoom), q: card(5, drawQ), resmi: card(3, () => drawStamp('RESMI!', '#e8232e')), pomade: card(3, drawPomade), comb: card(3, drawComb), poof: card(6, drawPoof),
    aura: card(2, drawAura, false), bling: card(5, drawBling), no2: card(2, drawNo2), mem: card(3, drawMemory), psst: card(2, drawPsst), dots: card(2, drawDots),
    phone0: card(3, () => drawPhone(0)), phone1: card(3, () => drawPhone(1)), kepencet: card(3, () => drawTag('*pura-pura kepencet*', '#e8232e', '#ffffff', 760, 200, 0.14, 70)), finger: card(2, drawFinger), tear: card(2, drawTear, false),
    tidak: card(3, () => drawStamp('TIDAK SETUJU!', '#e8232e', 760, 320)),
  };
  return {
    glowT, fx,
    confetti: ['#ff3d5a', '#ffd23a', '#3fd0c8', '#7a3bd0', '#ffffff', '#3f8fff'].map((c) => basic({color: c, side: THREE.DoubleSide})),
    sky: basic({map: tx(drawGrad([[0, '#2a86e8'], [0.45, '#5fb6f6'], [0.8, '#a8dcff'], [1, '#e4f6ff']])), side: THREE.BackSide, depthWrite: false}),
    cloud: basic({map: clamp(drawCloud()), transparent: true, depthWrite: false}), sun: add('#fff2c0', 0.9),
    pave: toon({map: tx(drawPave(), 30, 30)}), lawn: toon({map: tx(drawLawn(), 6, 12)}),
    white: toon({color: '#fbf7ee'}), cream: toon({color: '#f1e4c8'}), gold: toon({color: '#f2c040'}), goldDark: toon({color: '#c8901a'}),
    facade: toon({map: clamp(drawFacade(10, 2, '#fbf7ee', '#3f7f9a', '#f2c040'))}), wing: toon({map: clamp(drawFacade(8, 2, '#f6efe0', '#3f7f9a', '#e8c878'))}),
    pediment: basic({map: clamp(drawPediment()), transparent: true}), roof: toon({color: '#c9d4e2'}), steps: toon({color: '#ece4d4'}),
    carpet: toon({color: '#d8232a'}), carpetEdge: toon({color: '#f2c040'}), rope: toon({color: '#a8102a'}),
    pole: toon({color: '#eef0f6'}), flag: toon({map: clamp(drawFlag()), side: THREE.DoubleSide}),
    banner: basic({map: clamp(drawBanner())}), lectern: toon({map: clamp(drawLectern())}), wood: toon({color: '#7a3a1e'}), mic: toon({color: '#26232e'}),
    flowerR: toon({color: '#ff3d5a'}), flowerY: toon({color: '#ffd23a'}), flowerP: toon({color: '#ff7ac8'}), leaf: toon({color: '#2f9a4a'}), bed: toon({color: '#efe4cc'}),
    tree: toon({color: '#3cb85a'}), tree2: toon({color: '#2f9a4a'}), trunk: toon({color: '#7a4a2a'}),
    lampPost: toon({color: '#26232e'}), globe: basic({color: '#fff6d8'}), barrier: toon({color: '#c8ccd6'}),
    car: toon({color: '#17181f'}), carTop: toon({color: '#22232c'}), glass: toon({color: '#2f3d5a'}), chrome: toon({color: '#d8dde6'}), tyre: toon({color: '#141418'}), hub: toon({color: '#b8bcc6'}),
    plate: basic({map: clamp(drawPlate())}), beacon: basic({color: '#3f8fff'}), beaconGlow: add('#5fa8ff', 0.75), head: basic({color: '#fff6d8'}),
    tvBezel: toon({color: '#141418'}), tvScreen: basic({map: clamp(hi(2, drawNews))}), tvGlow: add('#7fb8ff', 0.35), cabinet: toon({color: '#4a2a1a'}),
  };
}
export const useWapresMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number}> = ({p, r, h, m, rr, r3, seg = 16}) => (
  <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rr ?? r, r, h, seg]} /></mesh>);
const Ball: React.FC<{p: V3; r: number; m: THREE.Material; s?: V3}> = ({p, r, m, s}) => (
  <mesh position={p} scale={s} material={m} castShadow receiveShadow><sphereGeometry args={[r, 18, 12]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number}> = ({p, s, m, r, ro}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow renderOrder={ro}><planeGeometry args={s} /></mesh>);
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);
const Bill: React.FC<{p: V3; m: THREE.Material; w: number; h: number; cam: THREE.Vector3; k?: number; ro?: number; rz?: number}> = ({p, m, w, h, cam, k = 1, ro = 30, rz = 0}) =>
  k <= 0.002 ? null : <mesh position={p} rotation={[0, yawTo(cam, p), rz]} scale={[w * k, h * k, 1]} material={m} renderOrder={ro}><planeGeometry args={[1, 1]} /></mesh>;
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** a red-white flag on a pole, cloth = 6 vertical strips waving */
const Flag: React.FC<{m: WapresMats; p: V3; h: number; f: number; w?: number}> = ({m, p, h, f, w = 1.8}) => {
  const n = 6, sw = w / n, fh = w * 0.62;
  return (<group position={p}>
    <Cyl p={[0, h / 2, 0]} r={0.05} h={h} m={m.pole} seg={8} /><Ball p={[0, h + 0.06, 0]} r={0.09} m={m.gold} />
    {Array.from({length: n}).map((_, i) => { const u = (i + 0.5) / n, ph = f * 0.22 - i * 0.9, z = 0.12 * u * Math.sin(ph), ry = -0.5 * u * Math.cos(ph) * 0.6;
      return <mesh key={i} position={[0.05 + u * w, h - fh / 2 - 0.05 - 0.06 * u * u, z]} rotation={[0, ry, 0]} material={m.flag}><planeGeometry args={[sw * 1.04, fh]} /></mesh>; })}
  </group>);
};
const Tree: React.FC<{m: WapresMats; p: V3; s: number}> = ({m, p, s}) => (
  <group position={p} scale={s}><Cyl p={[0, 0.9, 0]} r={0.14} rr={0.1} h={1.8} m={m.trunk} seg={8} /><Ball p={[0, 2.3, 0]} r={1.05} m={m.tree} /><Ball p={[0.55, 1.95, 0.3]} r={0.7} m={m.tree2} /><Ball p={[-0.5, 2.0, -0.2]} r={0.72} m={m.tree} /></group>);
const Lamp: React.FC<{m: WapresMats; p: V3}> = ({m, p}) => (
  <group position={p}><Cyl p={[0, 1.7, 0]} r={0.07} rr={0.05} h={3.4} m={m.lampPost} seg={8} /><Cyl p={[0, 0.15, 0]} r={0.18} h={0.3} m={m.lampPost} seg={10} />
    <Box p={[0, 3.35, 0]} s={[0.9, 0.06, 0.06]} m={m.lampPost} />{[-0.42, 0.42].map((x) => <Ball key={x} p={[x, 3.55, 0]} r={0.2} m={m.globe} />)}</group>);
/** black state car, heading +x (side toward +z); limo = longer, flags on the front corners, RI 2 plate; suv = taller with a blue roof beacon */
const StateCar: React.FC<{m: WapresMats; p: V3; kind: 'limo' | 'suv'; f: number}> = ({m, p, kind, f}) => {
  const L = kind === 'limo' ? 5.6 : 4.7, H = kind === 'limo' ? 0.62 : 0.8, cab = kind === 'limo' ? 2.8 : 2.9, ch = kind === 'limo' ? 0.56 : 0.66, wx = L / 2 - 0.85;
  const bl = 0.6 + 0.4 * Math.max(0, Math.sin(f * 0.6));
  return (<group position={p}>
    <Box p={[0, 0.34 + H / 2, 0]} s={[L, H, 1.86]} m={m.car} /><Box p={[-0.25, 0.34 + H + ch / 2, 0]} s={[cab, ch, 1.7]} m={m.carTop} />
    <Box p={[-0.25, 0.34 + H + ch / 2, 0]} s={[cab - 0.2, ch * 0.66, 1.74]} m={m.glass} cast={false} />
    <Box p={[L / 2 + 0.01, 0.62, 0]} s={[0.04, 0.24, 1.2]} m={m.chrome} cast={false} />{[-0.62, 0.62].map((z) => <Box key={z} p={[L / 2 + 0.02, 0.78, z]} s={[0.04, 0.12, 0.3]} m={m.head} cast={false} />)}
    <Box p={[0, 0.36, 0]} s={[L + 0.04, 0.06, 1.9]} m={m.chrome} cast={false} />
    {[-1, 1].map((sx) => [-0.93, 0.93].map((z) => <group key={sx + ':' + z} position={[sx * wx, 0.36, z]}><Cyl p={[0, 0, 0]} r={0.36} h={0.24} m={m.tyre} r3={[Math.PI / 2, 0, 0]} /><Cyl p={[0, 0, Math.sign(z) * 0.125]} r={0.18} h={0.02} m={m.hub} r3={[Math.PI / 2, 0, 0]} /></group>))}
    {[L / 2 + 0.03, -L / 2 - 0.03].map((x) => <mesh key={x} position={[x, 0.58, 0]} rotation={[0, x > 0 ? Math.PI / 2 : -Math.PI / 2, 0]} material={m.plate}><planeGeometry args={[0.62, 0.24]} /></mesh>)}
    <mesh position={[0.4, 0.62, 0.945]} material={m.plate}><planeGeometry args={[0.5, 0.19]} /></mesh>
    {kind === 'limo' && [-0.75, 0.75].map((z) => <group key={z} position={[L / 2 - 0.2, 0.34 + H, z]}><Cyl p={[0, 0.25, 0]} r={0.012} h={0.5} m={m.chrome} seg={6} />
      <mesh position={[-0.17, 0.42, 0]} material={m.flag}><planeGeometry args={[0.32, 0.2]} /></mesh></group>)}
    {kind === 'suv' && <><Box p={[-0.25, 0.34 + H + ch + 0.06, 0]} s={[0.5, 0.1, 0.24]} m={m.beacon} cast={false} />
      <mesh position={[-0.25, 0.34 + H + ch + 0.12, 0.3]} material={m.beaconGlow} scale={1.1 * bl}><planeGeometry args={[1, 1]} /></mesh></>}
  </group>);
};

export type IstanaState = {crowdCheer?: number};
export const IstanaSet: React.FC<{m: WapresMats; f: number; cam: THREE.Vector3; st?: IstanaState}> = ({m, f, cam}) => {
  const X = IST_X;
  return (<>
    {/* sky */}
    <mesh material={m.sky} position={[cam.x, -1, cam.z]} renderOrder={-30}><sphereGeometry args={[420, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    {[[-120, 70, -260, 90], [-20, 95, -300, 120], [110, 80, -270, 100], [200, 60, -220, 80], [-210, 55, -200, 80]].map(([x, y, z, s], i) =>
      <mesh key={i} position={[X + x, y, z]} material={m.cloud} scale={[s, s * 0.5, 1]} renderOrder={-29}><planeGeometry args={[1, 1]} /></mesh>)}
    <mesh position={[X + 150, 160, -330]} material={m.sun} scale={70} renderOrder={-28}><planeGeometry args={[1, 1]} /></mesh>
    {/* ground */}
    <mesh position={[X, -0.004, 5]} rotation={FLOOR} material={m.pave} receiveShadow><planeGeometry args={[320, 320]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[X + s * 21, 0.006, 8]} rotation={FLOOR} material={m.lawn} receiveShadow><planeGeometry args={[18, 34]} /></mesh>)}
    {/* palace: main block + portico + pediment + side wings */}
    <Box p={[X, 4.3, PALACE_Z - 5]} s={[34, 8.6, 10]} m={m.white} />
    <Plane p={[X, 4.3, PALACE_Z + 0.02]} s={[34, 8.6]} m={m.facade} />
    <Box p={[X, 8.85, PALACE_Z - 5]} s={[35, 0.5, 10.6]} m={m.cream} /><Box p={[X, 9.4, PALACE_Z - 5.5]} s={[30, 0.7, 8]} m={m.roof} />
    {[-1, 1].map((s) => <group key={s}><Box p={[X + s * 28, 3.0, PALACE_Z - 4]} s={[22, 6, 8]} m={m.white} /><Plane p={[X + s * 28, 3.0, PALACE_Z + 0.02]} s={[22, 6]} m={m.wing} />
      <Box p={[X + s * 28, 6.2, PALACE_Z - 4]} s={[22.6, 0.4, 8.6]} m={m.cream} /></group>)}
    <Box p={[X, STEPS.h / 2, (PALACE_Z + STEPS.z0) / 2]} s={[22, STEPS.h, STEPS.z0 - PALACE_Z]} m={m.steps} />
    {[0, 1, 2].map((k) => <Box key={k} p={[X, (STEPS.h / 3) * (k + 0.5), STEPS.z0 + (STEPS.z1 - STEPS.z0) * (1 - k / 3) / 2]} s={[20 - k * 0.6, STEPS.h / 3, (STEPS.z1 - STEPS.z0) * (1 - k / 3)]} m={m.steps} />)}
    {Array.from({length: 8}).map((_, i) => { const x = X - 9 + i * (18 / 7);
      return <group key={i} position={[x, STEPS.h, PORTICO_Z]}><Box p={[0, 0.12, 0]} s={[0.95, 0.24, 0.95]} m={m.cream} /><Cyl p={[0, 3.35, 0]} r={0.4} rr={0.34} h={6.2} m={m.white} seg={18} />
        <Box p={[0, 6.55, 0]} s={[0.98, 0.22, 0.98]} m={m.gold} /></group>; })}
    <Box p={[X, STEPS.h + 7.1, PORTICO_Z - 0.6]} s={[21, 0.9, 2.2]} m={m.white} /><Box p={[X, STEPS.h + 6.72, PORTICO_Z + 0.52]} s={[21.1, 0.12, 0.08]} m={m.gold} />
    <mesh position={[X, STEPS.h + 8.55, PORTICO_Z + 0.5]} material={m.pediment} scale={[21, 2.0, 1]}><planeGeometry args={[1, 1]} /></mesh>
    <Box p={[X, STEPS.h + 8.0, PORTICO_Z - 1.2]} s={[20.6, 2.0, 1.6]} m={m.white} />
    {/* flower beds along the palace front */}
    {[-1, 1].map((s) => <group key={s} position={[X + s * 9.5, 0, -11.4]}><Box p={[0, 0.25, 0]} s={[8, 0.5, 1.1]} m={m.bed} />
      {Array.from({length: 14}).map((_, i) => <Ball key={i} p={[-3.6 + i * 0.55, 0.62, (i % 2) * 0.3 - 0.15]} r={0.26} m={[m.flowerR, m.flowerY, m.flowerP][i % 3]} />)}</group>)}
    {/* banner + lectern */}
    {[-1, 1].map((s) => <Cyl key={s} p={[X + s * (BANNER.hw + 0.12), BANNER.y1 / 2 + 0.1, BANNER.z]} r={0.08} h={BANNER.y1 + 0.2} m={m.gold} seg={10} />)}
    <Box p={[X, BANNER.y1 + 0.12, BANNER.z]} s={[BANNER.hw * 2 + 0.5, 0.14, 0.14]} m={m.gold} />
    <mesh position={[X, (BANNER.y0 + BANNER.y1) / 2, BANNER.z + 0.04]} material={m.banner}><planeGeometry args={[BANNER.hw * 2, BANNER.y1 - BANNER.y0]} /></mesh>
    <Box p={[X, (BANNER.y0 + BANNER.y1) / 2, BANNER.z - 0.03]} s={[BANNER.hw * 2, BANNER.y1 - BANNER.y0, 0.04]} m={m.wood} />
    {/* lectern sized for the toon cast (people ~1.35 m): top at 0.75 m, the two mics beside the speaker's chin, not in front of the face */}
    <group position={PODIUM}><Box p={[0, 0.35, 0]} s={[0.8, 0.7, 0.42]} m={m.wood} /><mesh position={[0, 0.37, 0.212]} material={m.lectern}><planeGeometry args={[0.72, 0.6]} /></mesh>
      <Box p={[0, 0.735, -0.04]} s={[0.9, 0.05, 0.56]} m={m.goldDark} r={[0.16, 0, 0]} />
      {[-1, 1].map((sx) => <group key={sx}><Cyl p={[sx * 0.33, 0.83, -0.2]} r={0.01} h={0.2} m={m.mic} seg={6} r3={[0.35, 0, -sx * 0.25]} /><Ball p={[sx * 0.3, 0.93, -0.25]} r={0.036} m={m.mic} s={[1, 1.3, 1]} /></group>)}</group>
    {/* red carpet + stanchions + ropes */}
    <mesh position={[X, 0.014, (CARPET.z0 + CARPET.z1) / 2]} rotation={FLOOR} material={m.carpet} receiveShadow><planeGeometry args={[CARPET.x1 - CARPET.x0, CARPET.z1 - CARPET.z0]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[X + s * 1.16, 0.016, (CARPET.z0 + CARPET.z1) / 2]} rotation={FLOOR} material={m.carpetEdge}><planeGeometry args={[0.12, CARPET.z1 - CARPET.z0]} /></mesh>)}
    {POST_X.map((x) => <group key={x}>{POST_Z.map((z) => <group key={z} position={[x, 0, z]}><Cyl p={[0, 0.03, 0]} r={0.14} h={0.06} m={m.gold} seg={12} /><Cyl p={[0, 0.38, 0]} r={0.03} h={0.72} m={m.gold} seg={8} /><Ball p={[0, 0.76, 0]} r={0.06} m={m.gold} /></group>)}
      {POST_Z.slice(0, -1).map((z) => <Box key={'r' + z} p={[x, 0.64, z + 1.25]} s={[0.045, 0.045, 2.45]} m={m.rope} cast={false} />)}</group>)}
    {/* flags, lamps, trees, barriers */}
    {FLAG_X.map((x) => FLAG_Z.map((z) => <Flag key={x + ':' + z} m={m} p={[x, 0, z]} h={7} f={f + x * 0.3 + z} />))}
    {[-1, 1].map((s) => LAMPS_Z.map((z) => <Lamp key={s + ':' + z} m={m} p={[X + s * LAMP_X, 0, z]} />))}
    {TREES.map(([x, z, s], i) => <Tree key={i} m={m} p={[X + x, 0, z]} s={s} />)}
    {BARRIER_X.map((x) => <group key={x}>{Array.from({length: 10}).map((_, i) => { const z = BARRIER_Z[0] + i * ((BARRIER_Z[1] - BARRIER_Z[0]) / 9);
      return <group key={i} position={[x, 0, z]}><Box p={[0, 0.37, 0]} s={[0.05, 0.74, 0.05]} m={m.barrier} /><Box p={[0, 0.04, 0]} s={[0.44, 0.05, 0.1]} m={m.barrier} /></group>; })}
      {[0.25, 0.5, 0.72].map((y) => <Box key={y} p={[x, y, (BARRIER_Z[0] + BARRIER_Z[1]) / 2]} s={[0.04, 0.04, BARRIER_Z[1] - BARRIER_Z[0]]} m={m.barrier} cast={false} />)}</group>)}
    {/* convoy */}
    {CONVOY.map((c, i) => <StateCar key={i} m={m} p={c.p} kind={c.kind} f={f + i * 7} />)}
  </>);
};

/** big flat wall TV (screen faces local +z) + optional low cabinet; the news picture is drawn once from the character textures */
export const WallTV: React.FC<{m: WapresMats; p: V3; ry: number; f: number; cabinet?: boolean; on?: number}> = ({m, p, ry, f, cabinet = true, on = 1}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0, -0.035]} s={[2.0, 1.17, 0.07]} m={m.tvBezel} />
    {on > 0.01 && <mesh position={[0, 0, 0.002]} material={m.tvScreen}><planeGeometry args={[1.9, 1.07]} /></mesh>}
    {on > 0.01 && <mesh position={[0, 0, 0.05]} material={m.tvGlow} scale={[3.2 * (0.95 + 0.05 * Math.sin(f * 0.7)), 2.2, 1]}><planeGeometry args={[1, 1]} /></mesh>}
    {cabinet && <group position={[0, -p[1], 0.22]}><Box p={[0, 0.27, 0]} s={[2.2, 0.54, 0.46]} m={m.cabinet} /><Box p={[0, 0.555, 0]} s={[2.26, 0.04, 0.5]} m={m.gold} />
      {[-0.55, 0.55].map((x) => <Ball key={x} p={[x, 0.27, 0.235]} r={0.035} m={m.gold} />)}</group>}
  </group>);

/** camera-facing comic cards + confetti bursts. Cards that ignore depth go to the engine Overlay (drawn after the lens blur, so they
 *  are always sharp); `behind` / depth-tested cards (aura, tear) stay in the world so characters can stand in front of them */
export const WpFx: React.FC<{m: WapresMats; f: number; cam: THREE.Vector3; fx: FxItem[]; conf?: Confetti[]}> = ({m, f, cam, fx, conf = []}) => {
  const top = (e: FxItem) => !e.behind && m.fx[e.id].depthTest === false;
  const bill = (e: FxItem, i: number) => { const [w, h] = FX_SIZE[e.id], s = e.s ?? 1;
    return <Bill key={'fx' + i} p={e.p} m={m.fx[e.id]} w={w * s} h={h * s} cam={cam} k={e.k} rz={e.rz ?? 0} ro={e.behind ? -1 : (e.ro ?? 40 + i)} />; };
  return (<>
  <Overlay>{fx.map((e, i) => top(e) ? bill(e, i) : null)}</Overlay>
  {fx.map((e, i) => top(e) ? null : bill(e, i))}
  {conf.map((c, ci) => { const n = c.n ?? 60, s = c.s ?? 1, t = c.age / 30; if (c.age < 0 || t > 3.2) return null;
    return <group key={'cf' + ci}>{Array.from({length: n}).map((_, i) => {
      const a = hash(i * 1.7 + ci) * Math.PI * 2, up = 2.2 + 3.2 * hash(i * 3.1 + ci), out = (1.2 + 2.6 * hash(i * 5.3 + ci)) * s, d = 1 - Math.exp(-2.2 * t);
      const p: V3 = [c.p[0] + Math.cos(a) * out * d, c.p[1] + (up * d) - 1.6 * t * t * 0.55, c.p[2] + Math.sin(a) * out * 0.6 * d];
      const k = Math.min(1, t * 8) * (t > 2.4 ? Math.max(0, 1 - (t - 2.4) / 0.8) : 1), sz = (0.06 + 0.05 * hash(i)) * s;
      return <mesh key={i} position={p} rotation={[t * (3 + 5 * hash(i + 2)), yawTo(cam, p), t * (4 + 6 * hash(i + 9))]} scale={[sz * k, sz * 0.6 * k, 1]} material={m.confetti[i % m.confetti.length]} renderOrder={45}><planeGeometry args={[1, 1]} /></mesh>; })}</group>; })}
  </>);
};

// ---------- solids for the checkers ----------
type B = [number, number, number, number, number, number, string];
export function wapresSolids(): B[] {
  const X = IST_X;
  const out: B[] = [
    [X - 17, X + 17, 0, 9.6, PALACE_Z - 10, PALACE_Z, 'palace'], [X - 39, X - 17, 0, 6.4, PALACE_Z - 8, PALACE_Z, 'palace wing L'], [X + 17, X + 39, 0, 6.4, PALACE_Z - 8, PALACE_Z, 'palace wing R'],
    [X - 11, X + 11, 0, STEPS.h, PALACE_Z, STEPS.z1, 'palace steps'],
    [X - 13.5, X - 5.5, 0, 0.9, -11.95, -10.85, 'flower bed L'], [X + 5.5, X + 13.5, 0, 0.9, -11.95, -10.85, 'flower bed R'],
    [X - 0.45, X + 0.45, 0, 0.8, PODIUM[2] - 0.32, PODIUM[2] + 0.25, 'lectern'],
    [X - BANNER.hw - 0.25, X + BANNER.hw + 0.25, 0, BANNER.y1 + 0.3, BANNER.z - 0.1, BANNER.z + 0.1, 'banner'],
  ];
  for (const x of FLAG_X) for (const z of FLAG_Z) out.push([x - 0.08, x + 0.08, 0, 7, z - 0.08, z + 0.08, `flagpole ${x} ${z}`]);
  for (const s of [-1, 1]) for (const z of LAMPS_Z) out.push([X + s * LAMP_X - 0.2, X + s * LAMP_X + 0.2, 0, 3.6, z - 0.2, z + 0.2, `lamp ${s} ${z}`]);
  for (const [x, z, s] of TREES) out.push([X + x - 0.25 * s, X + x + 0.25 * s, 0, 3.2 * s, z - 0.25 * s, z + 0.25 * s, `tree ${x} ${z}`]);
  for (const x of BARRIER_X) out.push([x - 0.06, x + 0.06, 0, 0.75, BARRIER_Z[0], BARRIER_Z[1], `barrier ${x}`]);
  for (const x of POST_X) for (const z of POST_Z) out.push([x - 0.05, x + 0.05, 0, 0.8, z - 0.05, z + 0.05, `stanchion ${x} ${z}`]);
  CONVOY.forEach((c, i) => { const L = c.kind === 'limo' ? 5.6 : 4.7; out.push([c.p[0] - L / 2, c.p[0] + L / 2, 0, 1.7, c.p[2] - 0.95, c.p[2] + 0.95, `convoy ${i}`]); });
  return out;
}
export const wapresLogicSolids = (): B[] => wapresSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('stanchion'));
