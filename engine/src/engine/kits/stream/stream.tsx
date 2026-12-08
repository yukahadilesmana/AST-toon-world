// ENGINE kit "stream" (R-moveon, 2026-12-08): three cutaway sets far east of the downtown block (x 92..116), each open toward +z.
//   LIVE    a streamer's room       x 92..98,   back wall z = 3: violet wall, acoustic foam, LIVE neon, LED strips, shelves,
//           ring light, gaming chair, desk (top 0.62 m) with mic boom, RGB keyboard, side monitor (chat), desk globe
//   CARPET  a red-carpet stage      x 100..106, back wall z = 3: navy star backdrop, red runner, gold stanchions + velvet ropes, spotlights
//   SMA     a high-school corridor  x 108..116, back wall z = 3: mustard/teal walls, lockers, class door "XII IPA 2", notice board, windows
// Floors y = 0. Story state comes in StreamState. No logos or brand names anywhere.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';

export type StreamState = {
  globe: number;        // desk globe spin (rad)
  chairZ: number;       // gaming chair centre z (rolls back when he stands up)
  neon: number;         // LIVE neon flicker 0..1
  pops: number[];       // red carpet: camera-flash starbursts on the backdrop (0..1 each, 6 slots)
  spot: number;         // red carpet spotlight sweep (rad)
};
export const STREAM0: StreamState = {globe: 0, chairZ: 4.1, neon: 1, pops: [0, 0, 0, 0, 0, 0], spot: 0};

export const LIVE = {x0: 92, x1: 98, z0: 3, z1: 10, h: 2.7};
export const CARPET = {x0: 100, x1: 106, z0: 3, z1: 10, h: 3.2};
export const SMA = {x0: 108, x1: 116, z0: 3, z1: 10, h: 2.9};
/** where people stand / sit */
export const SEAT: V3 = [95, 0, 4.35];          // the streamer's chair spot (sit: true), facing the camera (+z)
export const DESK: [number, number] = [95, 4.95];
export const GLOBE: V3 = [94.42, 0.62, 5.08];
export const STAR_A: V3 = [102.45, 0, 4.85], STAR_B: V3 = [103.6, 0, 4.85];
export const SMA_HIM: V3 = [111.3, 0, 5.1], SMA_HER: V3 = [112.25, 0, 5.1];

// ---------- canvas helpers ----------
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 23; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

function drawWall(base: string, line?: string) { const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.04)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
  if (line) { g.fillStyle = line; g.fillRect(0, 200, 256, 6); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 206, 256, 50); } return c; }
function drawWood(base: string) { const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, 256, 2); const off = rnd() * 256; g.fillRect(off, y, 2, 32); }
  for (let i = 0; i < 70; i++) { g.strokeStyle = 'rgba(0,0,0,.07)'; g.lineWidth = 1; const y = rnd() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 6, 170, y - 6, 256, y); g.stroke(); } return c; }
/** acoustic foam: hexagon panels in teal / orange / dark */
function drawFoam() { const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512); const R = 40, cols = ['#2fb8b0', '#f28a2a', '#ffd34d', '#2fb8b0', '#e94d6a'];
  let k = 0; for (let row = 0; row < 7; row++) for (let col = 0; col < 7; col++) { const x = 40 + col * R * 1.75 + (row % 2) * R * 0.875, y = 40 + row * R * 1.5;
    if (Math.hypot(x - 256, y - 256) > 230) continue;
    g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g.lineTo(x + R * 0.92 * Math.cos(a), y + R * 0.92 * Math.sin(a)); } g.closePath();
    g.fillStyle = cols[(k++ * 7 + row) % cols.length]; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(x - 8, y - 10, R * 0.35, 0, 7); g.fill(); } return c; }
function drawNeon(text: string, col: string) { const [c, g] = cv(512, 192); g.clearRect(0, 0, 512, 192); g.font = `112px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = col; g.shadowBlur = 36; g.strokeStyle = col; g.lineWidth = 16; g.strokeText(text, 256, 100); g.shadowBlur = 12; g.lineWidth = 6; g.strokeStyle = '#fff6fb'; g.strokeText(text, 256, 100); return c; }
function drawGlow(col: string) { const [c, g] = cv(128, 128), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, col); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; }
function drawStrip() { const [c, g] = cv(512, 32), h = g.createLinearGradient(0, 0, 512, 0); h.addColorStop(0, '#ff3fb4'); h.addColorStop(0.5, '#7a5cff'); h.addColorStop(1, '#2ee6ff');
  g.fillStyle = h; g.fillRect(0, 0, 512, 32); const v = g.createLinearGradient(0, 0, 0, 32); v.addColorStop(0, 'rgba(0,0,0,.6)'); v.addColorStop(0.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = v; g.fillRect(0, 0, 512, 32); return c; }
function drawWash(top: string) { const [c, g] = cv(64, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, top); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 256); return c; }
function drawShade() { return drawWash('rgba(20,14,40,0.95)'); }
function drawChat() { const [c, g] = cv(256, 160); g.fillStyle = '#141428'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#ff3f6c'; g.fillRect(0, 0, 256, 20);
  g.fillStyle = '#fff'; g.font = `14px ${FONT}`; g.fillText('LIVE CHAT', 10, 15);
  const cols = ['#2ee6ff', '#f2b234', '#ff7ab8', '#8dff9a', '#c6a8ff']; for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % 5]; g.fillRect(10, 30 + i * 16, 34 + (i * 13) % 30, 8); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(52 + (i * 13) % 30, 30 + i * 16, 60 + (i * 37) % 120, 8); } return c; }
function drawKeys() { const [c, g] = cv(256, 96); g.fillStyle = '#1b1a26'; g.fillRect(0, 0, 256, 96); const h = g.createLinearGradient(0, 0, 256, 0);
  ['#ff3fb4', '#f2b234', '#8dff9a', '#2ee6ff', '#7a5cff'].forEach((col, i) => h.addColorStop(i / 4, col));
  for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) { g.fillStyle = h; g.fillRect(6 + k * 17.6, 8 + r * 21, 14, 16); g.fillStyle = 'rgba(20,18,30,.55)'; g.fillRect(8 + k * 17.6, 10 + r * 21, 10, 11); } return c; }
function drawDeskFront() { const [c, g] = cv(512, 160), v = g.createLinearGradient(0, 0, 0, 160); v.addColorStop(0, '#b08cff'); v.addColorStop(1, '#8a64f0'); g.fillStyle = v; g.fillRect(0, 0, 512, 160); const h = g.createLinearGradient(0, 0, 512, 0);
  h.addColorStop(0, '#ff3fb4'); h.addColorStop(0.5, '#7a5cff'); h.addColorStop(1, '#2ee6ff'); g.fillStyle = h; g.fillRect(0, 8, 512, 7); g.globalAlpha = 0.35; g.fillRect(0, 15, 512, 10); g.globalAlpha = 1;
  g.fillStyle = 'rgba(255,255,255,.12)'; for (let x = 0; x < 512; x += 64) g.fillRect(x, 30, 2, 130);
  g.save(); g.translate(400, 92); g.rotate(-0.2); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 14 : 32; g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.closePath(); g.fillStyle = '#f2b234'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore();
  g.save(); g.translate(120, 96); g.rotate(0.12); g.fillStyle = '#2ee6ff'; g.beginPath(); g.roundRect(-46, -20, 92, 40, 12); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; g.font = `22px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GG WP', 0, 2); g.restore(); return c; }
function drawGlobe() { const [c, g] = cv(256, 128); g.fillStyle = '#3a8fd8'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#6cc56a';
  const blob = (x: number, y: number, w: number, h: number) => { g.beginPath(); g.ellipse(x, y, w, h, rnd(), 0, 7); g.fill(); };
  blob(40, 40, 22, 16); blob(60, 70, 12, 22); blob(120, 36, 20, 12); blob(128, 70, 16, 24); blob(190, 44, 34, 16); blob(205, 90, 14, 10); blob(98, 110, 40, 8);
  g.fillStyle = 'rgba(255,255,255,.25)'; for (let y = 16; y < 128; y += 24) g.fillRect(0, y, 256, 1); return c; }
function drawPoster(k: number) { const [c, g] = cv(192, 256); g.fillStyle = ['#f2b234', '#2fb8b0', '#e94d6a'][k]; g.fillRect(0, 0, 192, 256); g.fillStyle = INK; g.fillRect(10, 10, 172, 236);
  g.fillStyle = ['#ff3fb4', '#f2b234', '#2ee6ff'][k]; g.beginPath(); if (k === 0) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 30 : 70; g.lineTo(96 + r * Math.cos(a), 110 + r * Math.sin(a)); } }
  else if (k === 1) { g.moveTo(40, 190); g.lineTo(96, 50); g.lineTo(152, 190); } else { g.arc(96, 110, 60, 0, 7); } g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.font = `26px ${FONT}`; g.textAlign = 'center'; g.fillText(['GG', 'LEVEL UP', 'NO.1'][k], 96, 232); return c; }
// --- red carpet
function drawBackdrop() { const [c, g] = cv(512, 512); g.fillStyle = '#1d2a6b'; g.fillRect(0, 0, 512, 512);
  const star = (x: number, y: number, r: number, col: string) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); };
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) star(64 + k * 128 + (r % 2) * 64, 64 + r * 128, 34, r % 2 ? '#f2c23a' : '#ffe08a');
  g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 12; i++) g.fillRect(0, i * 44, 512, 18); return c; }
function drawCarpet() { const [c, g] = cv(128, 256); g.fillStyle = '#c4162f'; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 700; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; g.fillRect(rnd() * 128, rnd() * 256, 2, 2); }
  g.fillStyle = '#f2c23a'; g.fillRect(0, 0, 6, 256); g.fillRect(122, 0, 6, 256); return c; }
function drawBurst() { const [c, g] = cv(128, 128); g.translate(64, 64); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(-4, 0); g.lineTo(0, -60); g.lineTo(4, 0); g.closePath(); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill(); }
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 40); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); return c; }
// --- school
function drawLockers() { const [c, g] = cv(512, 256); const cols = ['#2f7fc0', '#2fb8b0'];
  for (let i = 0; i < 8; i++) { const x = i * 64; g.fillStyle = cols[i % 2]; g.fillRect(x, 0, 64, 256); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(x + 2, 2, 60, 252);
    g.fillStyle = 'rgba(0,0,0,.3)'; for (let k = 0; k < 4; k++) g.fillRect(x + 14, 22 + k * 9, 36, 4);
    g.fillStyle = '#d8d8e0'; g.fillRect(x + 48, 120, 6, 26); g.fillStyle = '#fff'; g.font = `18px ${FONT}`; g.textAlign = 'center'; g.fillText(String(31 + i), x + 32, 230);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 6, 6, 8, 244); } return c; }
function drawDoorSign() { const [c, g] = cv(256, 96); g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, 256, 96); g.lineWidth = 8; g.strokeStyle = '#2f6f73'; g.strokeRect(4, 4, 248, 88);
  g.fillStyle = INK; g.font = `44px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('XII IPA 2', 128, 50); return c; }
function drawBoard() { const [c, g] = cv(256, 192); g.fillStyle = '#b5773c'; g.fillRect(0, 0, 256, 192); g.fillStyle = '#c98f52'; g.fillRect(10, 10, 236, 172);
  const cols = ['#fbf3e0', '#ffe36a', '#bfe3f2', '#ffc2d4', '#fbf3e0'];
  [[22, 22, 70, 60], [102, 18, 60, 80], [172, 26, 64, 54], [30, 100, 80, 70], [124, 112, 56, 62], [190, 98, 50, 74]].forEach(([x, y, w, h], i) => {
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate((rnd() - 0.5) * 0.18); g.fillStyle = cols[i % 5]; g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle = 'rgba(36,23,38,.45)'; for (let yy = -h / 2 + 12; yy < h / 2 - 6; yy += 9) g.fillRect(-w / 2 + 6, yy, w - 12 - (yy * 7 % 14), 3);
    g.beginPath(); g.arc(0, -h / 2 + 5, 4, 0, 7); g.fillStyle = '#e2312b'; g.fill(); g.restore(); }); return c; }
function drawSky() { const [c, g] = cv(256, 128), v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, '#5fb0f0'); v.addColorStop(1, '#cfeaff'); g.fillStyle = v; g.fillRect(0, 0, 256, 128);
  g.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y, r] of [[50, 50, 18], [72, 44, 24], [96, 54, 16], [180, 36, 14], [198, 30, 20]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = '#6cae5a'; g.beginPath(); g.moveTo(0, 128); for (let x = 0; x <= 256; x += 16) g.lineTo(x, 104 - 10 * Math.sin(x * 0.05)); g.lineTo(256, 128); g.fill();
  g.strokeStyle = '#f2ece0'; g.lineWidth = 8; g.strokeRect(0, 0, 256, 128); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 128); g.stroke(); return c; }
function drawTiles() { const [c, g] = cv(256, 256); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { g.fillStyle = (i + k) % 2 ? '#e9dcc0' : '#3f9a8c'; g.fillRect(i * 64, k * 64, 64, 64); }
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.07)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); } g.strokeStyle = 'rgba(36,23,38,.25)'; g.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } return c; }

// ---------- materials ----------
export type StreamMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, add = (map: THREE.Texture, opacity = 1) => new THREE.MeshBasicMaterial({map, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  return {
    // live room
    wallLive: toon({map: tx(drawWall('#7d4cc8', '#3a2070'), 3, 1)}), floorLive: toon({map: tx(drawWood('#7a4a32'), 3, 3)}), rug: toon({color: '#2fb8b0'}), rugEdge: toon({color: '#f2b234'}),
    ceil: toon({color: '#3a2460'}), foam: new THREE.MeshToonMaterial({map: tx(drawFoam()), transparent: true, alphaTest: 0.5}),
    neon: add(tx(drawNeon('LIVE', '#ff2f6c'))), neonGlow: add(tx(drawGlow('rgba(255,60,120,0.7)')), 0.55), strip: new THREE.MeshBasicMaterial({map: tx(drawStrip()), toneMapped: false}),
    stripGlow: new THREE.MeshBasicMaterial({map: tx(drawWash('rgba(170,90,255,0.65)')), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}),
    shade: new THREE.MeshBasicMaterial({map: tx(drawShade()), transparent: true, opacity: 0.5, depthWrite: false}),
    desk: toon({color: '#6a4cc0'}), deskMat: toon({color: '#5a3cc8'}), deskFront: new THREE.MeshBasicMaterial({map: tx(drawDeskFront()), toneMapped: false}), deskTop: toon({color: '#3b3458'}), deskEdge: toon({color: '#ff3fb4'}), dark: toon({color: '#232232'}), metal: toon({color: '#9aa0b4'}),
    chairBlack: toon({color: '#1c1b26'}), chairRed: toon({color: '#e2312b'}), keys: new THREE.MeshBasicMaterial({map: tx(drawKeys()), toneMapped: false}),
    chat: new THREE.MeshBasicMaterial({map: tx(drawChat()), toneMapped: false}), pad: toon({color: '#2ee6ff'}), can: toon({color: '#8dff9a'}), canTop: toon({color: '#c8ccd8'}),
    globe: toon({map: tx(drawGlobe())}), gold: toon({color: '#e6b84a'}), ring: new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 1.55, 1.45), toneMapped: false}),
    ringGlow: add(tx(drawGlow('rgba(255,250,240,0.8)')), 0.45), shelf: toon({color: '#f2b234'}), plant: toon({color: '#4aa84a'}), pot: toon({color: '#e94d6a'}),
    fig: [toon({color: '#ff3fb4'}), toon({color: '#2ee6ff'}), toon({color: '#f2b234'}), toon({color: '#8dff9a'}), toon({color: '#fbf3e0'})],
    poster: [0, 1, 2].map((k) => toon({map: tx(drawPoster(k))})), mic: toon({color: '#15141c'}), micGrill: toon({color: '#5a5a6a'}),
    // red carpet
    backdrop: toon({map: tx(drawBackdrop(), 3, 1.5)}), floorStage: toon({color: '#26222f'}), carpet: toon({map: tx(drawCarpet(), 1, 3)}), rope: toon({color: '#a3122a'}),
    burst: add(tx(drawBurst())), spotCone: new THREE.MeshBasicMaterial({color: '#fff3d0', transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false}),
    spotPool: add(tx(drawGlow('rgba(255,240,200,0.9)')), 0.5), stageWall: toon({color: '#2a2148'}),
    // school
    wallSma: toon({map: tx(drawWall('#e8b23a', '#2f8f86'), 4, 1)}), wainscot: toon({color: '#2f8f86'}), tiles: toon({map: tx(drawTiles(), 4, 3)}), ceilSma: toon({color: '#f4ecd8'}),
    lockers: toon({map: tx(drawLockers())}), door: toon({color: '#8a4a2a'}), doorSign: toon({map: tx(drawDoorSign())}), board: toon({map: tx(drawBoard())}),
    sky: new THREE.MeshBasicMaterial({map: tx(drawSky()), toneMapped: false}), frame: toon({color: '#f2ece0'}), bin: toon({color: '#f28a2a'}), lamp: new THREE.MeshBasicMaterial({color: '#fffaf0', toneMapped: false}),
    sunPatch: new THREE.MeshBasicMaterial({map: tx(drawGlow('rgba(255,214,120,1)')), transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false}),
  };
}
export const useStreamMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow><planeGeometry args={s} /></mesh>);
const Cyl: React.FC<{p: V3; r0: number; r1?: number; h: number; m: THREE.Material; rot?: V3; seg?: number}> = ({p, r0, r1, h, m, rot, seg = 18}) => (
  <mesh position={p} rotation={rot} material={m} castShadow receiveShadow><cylinderGeometry args={[r1 ?? r0, r0, h, seg]} /></mesh>);
type Room = {x0: number; x1: number; z0: number; z1: number; h: number};
/** cutaway room: floor, back + side walls, ceiling, dark upper-wall gradients (the deep corners of the house look) */
const Shell: React.FC<{r: Room; wall: THREE.Material; floor: THREE.Material; ceil: THREE.Material; shade: THREE.Material}> = ({r, wall, floor, ceil, shade}) => {
  const W = r.x1 - r.x0, D = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
  return (<>
    <Plane p={[cx, 0, cz]} s={[W, D]} m={floor} r={[-Math.PI / 2, 0, 0]} />
    <Plane p={[cx, r.h / 2, r.z0]} s={[W, r.h]} m={wall} />
    <Plane p={[r.x0, r.h / 2, cz]} s={[D, r.h]} m={wall} r={[0, Math.PI / 2, 0]} />
    <Plane p={[r.x1, r.h / 2, cz]} s={[D, r.h]} m={wall} r={[0, -Math.PI / 2, 0]} />
    <mesh position={[cx, r.h, cz]} rotation={[Math.PI / 2, 0, 0]} material={ceil}><planeGeometry args={[W, D]} /></mesh>
    <mesh position={[cx, r.h - 0.45, r.z0 + 0.012]} material={shade}><planeGeometry args={[W, 0.9]} /></mesh>
    <mesh position={[r.x0 + 0.012, r.h - 0.45, cz]} rotation={[0, Math.PI / 2, 0]} material={shade}><planeGeometry args={[D, 0.9]} /></mesh>
    <mesh position={[r.x1 - 0.012, r.h - 0.45, cz]} rotation={[0, -Math.PI / 2, 0]} material={shade}><planeGeometry args={[D, 0.9]} /></mesh>
  </>);
};

// ---------- LIVE: the streamer's room ----------
const GamingChair: React.FC<{x: number; z: number; m: StreamMats}> = ({x, z, m}) => (<group position={[x, 0, z]}>
  <Box p={[0, 0.45, 0.18]} s={[0.5, 0.08, 0.46]} m={m.chairBlack} />
  <Box p={[0, 0.455, 0.18]} s={[0.2, 0.085, 0.47]} m={m.chairRed} cast={false} />
  <Box p={[0, 0.98, -0.06]} s={[0.56, 1.02, 0.1]} m={m.chairBlack} />
  <Box p={[0, 1.0, -0.005]} s={[0.18, 0.9, 0.02]} m={m.chairRed} cast={false} />
  {[-1, 1].map((s) => <Box key={s} p={[s * 0.3, 1.12, -0.02]} s={[0.07, 0.62, 0.12]} m={m.chairRed} />)}
  <Box p={[0, 1.5, -0.05]} s={[0.36, 0.14, 0.12]} m={m.chairBlack} />
  {[-1, 1].map((s) => <Box key={'a' + s} p={[s * 0.3, 0.66, 0.18]} s={[0.06, 0.06, 0.36]} m={m.chairBlack} />)}
  <Cyl p={[0, 0.24, 0.18]} r0={0.035} h={0.4} m={m.metal} />
  {[0, 1, 2, 3, 4].map((i) => <Box key={'l' + i} p={[0.16 * Math.sin(i * 1.2566), 0.04, 0.18 + 0.16 * Math.cos(i * 1.2566)]} s={[0.05, 0.04, 0.32]} r={[0, i * 1.2566, 0]} m={m.chairBlack} />)}
</group>);
const LiveRoom: React.FC<{m: StreamMats; st: StreamState}> = ({m, st}) => {
  const [dx, dz] = DESK, r = LIVE;
  return (<>
    <Shell r={r} wall={m.wallLive} floor={m.floorLive} ceil={m.ceil} shade={m.shade} />
    {/* rug */}
    <mesh position={[95, 0.004, 5.6]} rotation={[-Math.PI / 2, 0, 0]} material={m.rugEdge}><circleGeometry args={[1.65, 40]} /></mesh>
    <mesh position={[95, 0.006, 5.6]} rotation={[-Math.PI / 2, 0, 0]} material={m.rug}><circleGeometry args={[1.55, 40]} /></mesh>
    {/* acoustic foam cluster behind him + LIVE neon + posters */}
    <mesh position={[95.0, 1.55, r.z0 + 0.02]} material={m.foam}><planeGeometry args={[2.1, 2.1]} /></mesh>
    <mesh position={[93.25, 2.05, r.z0 + 0.03]} material={m.neonGlow}><planeGeometry args={[1.6, 1.0]} /></mesh>
    <mesh position={[93.25, 2.05, r.z0 + 0.04]} material={m.neon} scale={[st.neon, st.neon, 1]}><planeGeometry args={[1.15, 0.43]} /></mesh>
    <mesh position={[93.2, 1.25, r.z0 + 0.02]} material={m.poster[0]}><planeGeometry args={[0.5, 0.66]} /></mesh>
    <mesh position={[r.x0 + 0.02, 1.55, 4.6]} rotation={[0, Math.PI / 2, 0]} material={m.poster[1]}><planeGeometry args={[0.55, 0.72]} /></mesh>
    <mesh position={[r.x1 - 0.02, 1.7, 5.4]} rotation={[0, -Math.PI / 2, 0]} material={m.poster[2]}><planeGeometry args={[0.55, 0.72]} /></mesh>
    {/* LED strip under the ceiling on three walls + its wash */}
    <mesh position={[95, r.h - 0.06, r.z0 + 0.03]} material={m.strip}><planeGeometry args={[6, 0.05]} /></mesh>
    <mesh position={[95, r.h - 0.55, r.z0 + 0.025]} rotation={[0, 0, Math.PI]} material={m.stripGlow}><planeGeometry args={[6, 1.0]} /></mesh>
    {[r.x0 + 0.03, r.x1 - 0.03].map((x, i) => <group key={x}>
      <mesh position={[x, r.h - 0.06, 6.5]} rotation={[0, i ? -Math.PI / 2 : Math.PI / 2, 0]} material={m.strip}><planeGeometry args={[7, 0.05]} /></mesh>
      <mesh position={[x + (i ? -0.005 : 0.005), r.h - 0.55, 6.5]} rotation={[0, i ? -Math.PI / 2 : Math.PI / 2, Math.PI]} material={m.stripGlow}><planeGeometry args={[7, 1.0]} /></mesh></group>)}
    {/* shelves with figures + plant (right of the foam) */}
    {[1.25, 1.75].map((y, k) => <group key={y}>
      <Box p={[96.95, y, r.z0 + 0.16]} s={[1.1, 0.04, 0.3]} m={m.shelf} />
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[96.55 + i * 0.27, y + 0.11, r.z0 + 0.16]} material={m.fig[(i + k * 2) % 5]} castShadow>
        {(i + k) % 3 === 0 ? <capsuleGeometry args={[0.05, 0.09, 4, 10]} /> : (i + k) % 3 === 1 ? <sphereGeometry args={[0.08, 12, 10]} /> : <boxGeometry args={[0.12, 0.17, 0.1]} />}</mesh>)}
    </group>)}
    <group position={[97.45, 0, 3.55]}><Cyl p={[0, 0.2, 0]} r0={0.17} r1={0.2} h={0.4} m={m.pot} /><mesh position={[0, 0.72, 0]} material={m.plant} castShadow><sphereGeometry args={[0.36, 12, 10]} /></mesh>
      <mesh position={[0.12, 1.02, 0.05]} material={m.plant} castShadow><sphereGeometry args={[0.2, 10, 8]} /></mesh></group>
    {/* ring light on a tripod, back left */}
    <group position={[93.0, 0, 3.75]}>
      {[0, 2.09, 4.19].map((a) => <Box key={a} p={[0.18 * Math.sin(a), 0.4, 0.18 * Math.cos(a)]} s={[0.03, 0.85, 0.03]} r={[0.42 * Math.cos(a), 0, -0.42 * Math.sin(a)]} m={m.dark} />)}
      <Cyl p={[0, 1.0, 0]} r0={0.02} h={0.8} m={m.dark} />
      <mesh position={[0, 1.62, 0]} rotation={[0, 0.45, 0]} material={m.ring}><torusGeometry args={[0.24, 0.035, 10, 36]} /></mesh>
      <mesh position={[0, 1.62, 0.05]} rotation={[0, 0.45, 0]} material={m.ringGlow}><planeGeometry args={[1.1, 1.1]} /></mesh>
    </group>
    {/* gaming chair (rolls back when he stands) */}
    <GamingChair x={95} z={st.chairZ} m={m} />
    {/* desk: dark top, pink LED edge, legs */}
    <Box p={[dx, 0.6, dz]} s={[1.7, 0.05, 0.62]} m={m.deskTop} />
    <Box p={[dx, 0.578, dz + 0.312]} s={[1.7, 0.012, 0.006]} m={m.deskEdge} cast={false} />
    <Box p={[dx, 0.31, dz + 0.27]} s={[1.62, 0.52, 0.03]} m={m.desk} />
    <mesh position={[dx, 0.31, dz + 0.287]} material={m.deskFront}><planeGeometry args={[1.62, 0.52]} /></mesh>
    {[-1, 1].map((s) => <Box key={s} p={[dx + s * 0.82, 0.3, dz]} s={[0.05, 0.6, 0.58]} m={m.desk} />)}
    {/* keyboard + mouse pad + mouse + energy can */}
    <mesh position={[dx - 0.05, 0.632, dz + 0.1]} rotation={[-Math.PI / 2 + 0.08, 0, 0]} material={m.keys}><planeGeometry args={[0.5, 0.17]} /></mesh>
    <Box p={[dx - 0.05, 0.627, dz + 0.1]} s={[0.52, 0.012, 0.19]} m={m.dark} />
    <Box p={[dx, 0.6255, dz + 0.04]} s={[1.3, 0.003, 0.44]} m={m.deskMat} cast={false} />
    <Box p={[dx, 0.625, dz + 0.04]} s={[1.34, 0.002, 0.48]} m={m.deskEdge} cast={false} />
    <Box p={[dx + 0.42, 0.628, dz + 0.1]} s={[0.3, 0.004, 0.24]} m={m.pad} cast={false} />
    <mesh position={[dx + 0.42, 0.645, dz + 0.1]} material={m.dark} scale={[0.035, 0.022, 0.06]} castShadow><sphereGeometry args={[1, 12, 8]} /></mesh>
    <Cyl p={[dx + 0.68, 0.69, dz - 0.05]} r0={0.033} h={0.13} m={m.can} /><Cyl p={[dx + 0.68, 0.757, dz - 0.05]} r0={0.03} h={0.006} m={m.canTop} />
    {/* desk globe (spins) */}
    <group position={GLOBE}>
      <Cyl p={[0, 0.02, 0]} r0={0.07} r1={0.05} h={0.04} m={m.gold} />
      <Cyl p={[0, 0.09, 0]} r0={0.012} h={0.12} m={m.gold} />
      <group position={[0, 0.27, 0]} rotation={[0, 0, 0.41]}>
        <mesh rotation={[0, st.globe, 0]} material={m.globe} castShadow><sphereGeometry args={[0.13, 24, 16]} /></mesh>
        <mesh material={m.gold}><torusGeometry args={[0.145, 0.008, 6, 30, Math.PI]} /></mesh>
      </group>
    </group>
    {/* side monitor (left, angled toward him) showing the live chat */}
    <group position={[dx - 0.62, 0.62, dz - 0.12]} rotation={[0, 0.75, 0]}>
      <Box p={[0, 0.02, 0]} s={[0.2, 0.02, 0.14]} m={m.dark} /><Box p={[0, 0.14, 0]} s={[0.03, 0.22, 0.03]} m={m.dark} />
      <Box p={[0, 0.38, 0]} s={[0.56, 0.36, 0.03]} m={m.dark} />
      <mesh position={[0, 0.38, 0.017]} material={m.chat}><planeGeometry args={[0.52, 0.32]} /></mesh>
    </group>
    {/* mic on a boom arm, clamped at the back right of the desk, capsule beside his mouth */}
    <group>
      <Cyl p={[95.78, 0.75, 4.76]} r0={0.015} h={0.28} m={m.dark} />
      <mesh position={[95.66, 0.98, 4.7]} rotation={[0.25, 0, 0.75]} material={m.dark} castShadow><cylinderGeometry args={[0.013, 0.013, 0.36, 10]} /></mesh>
      <mesh position={[95.5, 1.08, 4.62]} rotation={[0.3, 0, 1.25]} material={m.dark} castShadow><cylinderGeometry args={[0.012, 0.012, 0.22, 10]} /></mesh>
      <group position={[95.42, 1.02, 4.58]} rotation={[0.35, 0, 0.18]}>
        <mesh material={m.mic} castShadow><cylinderGeometry args={[0.045, 0.045, 0.16, 16]} /></mesh>
        <mesh position={[0, 0.1, 0]} material={m.micGrill}><sphereGeometry args={[0.048, 14, 10]} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={m.gold}><torusGeometry args={[0.052, 0.006, 6, 20]} /></mesh>
      </group>
    </group>
  </>);
};

// ---------- CARPET: the red-carpet stage ----------
const Stanchion: React.FC<{x: number; z: number; m: StreamMats}> = ({x, z, m}) => (<group position={[x, 0, z]}>
  <Cyl p={[0, 0.02, 0]} r0={0.11} r1={0.09} h={0.04} m={m.gold} /><Cyl p={[0, 0.46, 0]} r0={0.022} h={0.9} m={m.gold} />
  <mesh position={[0, 0.93, 0]} material={m.gold} castShadow><sphereGeometry args={[0.045, 12, 10]} /></mesh></group>);
const Rope: React.FC<{a: [number, number]; b: [number, number]; m: StreamMats}> = ({a, b, m}) => {
  const curve = useMemo(() => new THREE.QuadraticBezierCurve3(new THREE.Vector3(a[0], 0.86, a[1]), new THREE.Vector3((a[0] + b[0]) / 2, 0.62, (a[1] + b[1]) / 2), new THREE.Vector3(b[0], 0.86, b[1])), [a, b]);
  return <mesh material={m.rope} castShadow><tubeGeometry args={[curve, 16, 0.022, 8, false]} /></mesh>;
};
const POPS: V3[] = [[100.8, 2.3, 3.05], [104.9, 1.6, 3.05], [101.6, 1.2, 3.05], [105.3, 2.5, 3.05], [103.0, 2.7, 3.05], [100.6, 0.9, 3.05]];
const CarpetStage: React.FC<{m: StreamMats; st: StreamState}> = ({m, st}) => {
  const r = CARPET;
  return (<>
    <Shell r={r} wall={m.stageWall} floor={m.floorStage} ceil={m.stageWall} shade={m.shade} />
    <mesh position={[103, r.h / 2, r.z0 + 0.015]} material={m.backdrop}><planeGeometry args={[6, r.h]} /></mesh>
    <mesh position={[103, 0.006, 6.5]} rotation={[-Math.PI / 2, 0, 0]} material={m.carpet}><planeGeometry args={[2.4, 7]} /></mesh>
    <Box p={[103, 0.04, 3.4]} s={[6, 0.08, 0.8]} m={m.carpet} />
    {[100.7, 102.0, 104.0, 105.3].map((x) => <Stanchion key={x} x={x} z={6.25} m={m} />)}
    <Rope a={[100.7, 6.25]} b={[102.0, 6.25]} m={m} /><Rope a={[104.0, 6.25]} b={[105.3, 6.25]} m={m} />
    {/* spotlights: a light pool on the runner + soft cones from above */}
    <mesh position={[103.0, 0.012, 4.9]} rotation={[-Math.PI / 2, 0, 0]} material={m.spotPool}><planeGeometry args={[3.2, 2.2]} /></mesh>
    {[100.4, 105.6].map((x, i) => <group key={x} position={[x, 0, 4.0]}>
      <Cyl p={[0, 0.7, 0]} r0={0.025} h={1.4} m={m.dark} /><Cyl p={[0, 0.02, 0]} r0={0.16} h={0.04} m={m.dark} />
      <mesh position={[0, 1.5, 0]} rotation={[1.1, 0, i ? 0.5 : -0.5]} material={m.dark} castShadow><cylinderGeometry args={[0.1, 0.16, 0.3, 14]} /></mesh>
      <mesh position={[i ? -0.09 : 0.09, 1.56, 0.12]} material={m.ringGlow}><planeGeometry args={[0.6, 0.6]} /></mesh></group>)}
    {/* camera-flash bursts on the backdrop */}
    {POPS.map((p, i) => st.pops[i] > 0.01 && <mesh key={i} position={p} material={m.burst} scale={0.5 + 0.7 * st.pops[i]} rotation={[0, 0, i]}><planeGeometry args={[1, 1]} /></mesh>)}
  </>);
};

// ---------- SMA: the school corridor ----------
const SmaCorridor: React.FC<{m: StreamMats}> = ({m}) => {
  const r = SMA;
  return (<>
    <Shell r={r} wall={m.wallSma} floor={m.tiles} ceil={m.ceilSma} shade={m.shade} />
    <Box p={[112, 0.45, r.z0 + 0.05]} s={[8, 0.9, 0.06]} m={m.wainscot} cast={false} />
    {/* windows high on the back wall */}
    {[109.4, 114.8].map((x) => <group key={x}><mesh position={[x, 2.05, r.z0 + 0.02]} material={m.sky}><planeGeometry args={[1.3, 0.8]} /></mesh>
      <Box p={[x, 1.63, r.z0 + 0.06]} s={[1.4, 0.05, 0.1]} m={m.frame} /></group>)}
    {/* lockers */}
    <Box p={[110.0, 0.95, r.z0 + 0.22]} s={[2.4, 1.9, 0.4]} m={m.lockers} />
    <mesh position={[110.0, 0.95, r.z0 + 0.425]} material={m.lockers}><planeGeometry args={[2.4, 1.9]} /></mesh>
    {/* class door + its sign */}
    <Box p={[113.4, 1.05, r.z0 + 0.04]} s={[1.0, 2.1, 0.06]} m={m.door} />
    <mesh position={[113.75, 1.0, r.z0 + 0.08]} material={m.gold}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
    <mesh position={[113.4, 2.35, r.z0 + 0.03]} material={m.doorSign}><planeGeometry args={[0.8, 0.3]} /></mesh>
    {/* notice board */}
    <mesh position={[111.95, 1.55, r.z0 + 0.025]} material={m.board}><planeGeometry args={[1.0, 0.75]} /></mesh>
    {/* bin + plant */}
    <Cyl p={[115.3, 0.25, 3.5]} r0={0.18} r1={0.2} h={0.5} m={m.bin} />
    <group position={[108.5, 0, 3.6]}><Cyl p={[0, 0.2, 0]} r0={0.17} r1={0.2} h={0.4} m={m.pot} /><mesh position={[0, 0.7, 0]} material={m.plant} castShadow><sphereGeometry args={[0.34, 12, 10]} /></mesh></group>
    {/* ceiling lamps + sun patches from the windows */}
    {[110, 114].map((x) => <mesh key={x} position={[x, r.h - 0.01, 5.5]} rotation={[Math.PI / 2, 0, 0]} material={m.lamp}><planeGeometry args={[1.2, 0.25]} /></mesh>)}
    {[109.9, 115.2].map((x) => <mesh key={'s' + x} position={[x, 0.008, 4.6]} rotation={[-Math.PI / 2, 0, -0.4]} material={m.sunPatch}><planeGeometry args={[1.2, 2.2]} /></mesh>)}
  </>);
};

export const StreamSet: React.FC<{m: StreamMats; st: StreamState; room: 'live' | 'carpet' | 'sma' | null}> = ({m, st, room}) => (<>
  {room === 'live' && <LiveRoom m={m} st={st} />}
  {room === 'carpet' && <CarpetStage m={m} st={st} />}
  {room === 'sma' && <SmaCorridor m={m} />}
</>);
/** coloured practical lights per room (the engine adds the sun / sky / interior warm lamp) */
export const StreamLights: React.FC<{room: 'live' | 'carpet' | 'sma' | null; k?: number}> = ({room, k = 0}) => {
  const tgt = useMemo(() => { const o = new THREE.Object3D(); o.position.set(103, 0.8, 4.8); return o; }, []);
  return (<>
  <primitive object={tgt} />
  {room === 'live' && <>
    <pointLight position={[93.2, 2.0, 3.6]} intensity={6} distance={5} decay={1.4} color={'#ff3fb4'} />
    <pointLight position={[97.0, 2.2, 3.6]} intensity={5} distance={5} decay={1.4} color={'#2ee6ff'} />
    <pointLight position={[95.0, 1.4, 6.6]} intensity={8} distance={6} decay={1.5} color={'#fff4e6'} />
    <pointLight position={[95.0, 0.5, 6.9]} intensity={5} distance={4} decay={1.5} color={'#ffd8f4'} />
  </>}
  {room === 'carpet' && <>
    <spotLight position={[103, 3.1, 6.5]} target={tgt} angle={0.55} penumbra={0.7} intensity={45} distance={9} decay={1.4} color={'#fff1d6'} castShadow shadow-bias={-0.0004} />
    <pointLight position={[100.8, 2.4, 4.2]} intensity={4} distance={5} color={'#7a5cff'} /><pointLight position={[105.2, 2.4, 4.2]} intensity={4} distance={5} color={'#ff3f6c'} />
  </>}
  {room === 'sma' && <pointLight position={[112, 2.6, 5.5]} intensity={6 * (1 - k)} distance={7} decay={1.4} color={'#fff2d8'} />}
</>);
};

/** solids x0 x1 y0 y1 z0 z1 name (camera / occlusion + logic) */
type B = [number, number, number, number, number, number, string];
const shellBoxes = (r: Room, n: string): B[] => [
  [r.x0 - 0.2, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0 - 0.2, r.z0 + 0.02, `${n} wall back`],
  [r.x0 - 0.2, r.x0 + 0.02, -0.2, r.h + 0.2, r.z0, r.z1, `${n} wall left`],
  [r.x1 - 0.02, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0, r.z1, `${n} wall right`],
  [r.x0, r.x1, r.h - 0.02, r.h + 0.2, r.z0, r.z1, `${n} ceiling`]];
export function streamSolids(): B[] {
  return [...shellBoxes(LIVE, 'live'), ...shellBoxes(CARPET, 'carpet'), ...shellBoxes(SMA, 'sma'),
    [DESK[0] - 0.85, DESK[0] + 0.85, 0, 0.64, DESK[1] - 0.31, DESK[1] + 0.31, 'live desk'],
    [109.8 - 1.2, 110.2 + 1.2, 0, 1.9, SMA.z0, SMA.z0 + 0.43, 'lockers']];
}
export const streamLogicSolids = (): B[] => streamSolids().filter((b) => !b[6].includes('ceiling'));
