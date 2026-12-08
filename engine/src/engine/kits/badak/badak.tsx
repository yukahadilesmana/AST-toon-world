// ENGINE kit "badak": the Javan rhino and the plan to move it from Ujung Kulon to Alas Purwo (made for "Badak Jawa ke Alas Purwo", 2026-12-04).
//   JUNGLE   Ujung Kulon rainforest: deep-green floor, big round canopies, fan palms, a mud wallow, count + rain boards     x -48..6
//   BEACH    Ujung Kulon coast: sand, sea, the park sign, Anak Krakatau erupting far out, a tsunami wave + flood              x 16..78
//   ROOM     ranger HQ: teal walls, navy carpet, a GIANT FLOOR MAP of Java (route Ujung Kulon -> Alas Purwo, crack)        x 90..108, back wall z = 3 (no ceiling)
//   ROAD     the long road across Java: asphalt, rice paddies, volcanoes, a green distance sign, a truck with a rhino crate  x 120..240
//   SAVANA   Alas Purwo (Sadengan): golden grass, white karst hills, watch tower, banteng / deer / wild boar, a dry pond     x 262..332
// Animals: Rhino (Javan: one small horn, skin folds), Banteng, Rusa (deer), Babi (wild boar) - all face +x in local space.
// Ground y = 0 (sea surface y = -0.1). All story state comes in BadakState (pure function of the frame, set in stage.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';

export type RhinoMode = 'stand' | 'walk' | 'run' | 'sleep' | 'dead' | 'wallow';
export type RhinoP = {p: V3; ry?: number; s?: number; mode?: RhinoMode; ph?: number; sweat?: boolean; happy?: boolean; muddy?: boolean};
export type BeastP = {kind: 'banteng' | 'banteng2' | 'rusa' | 'babi'; p: V3; ry?: number; s?: number; ph?: number; walk?: boolean};
export type BadakState = {
  rhinos: RhinoP[]; beasts: BeastP[];
  count: number;         // jungle count board pop 0..1
  erupt: number;         // Krakatau eruption 0..1
  wave: number;          // tsunami: 0 none, 0..1 approaching (rises), 1..2 breaking onto the beach
  flood: number;         // water over the beach 0..1
  lamp: {on: boolean; p: V3; dir: number};   // poacher head lamp (world head position, facing +1/-1 x)
  cula: boolean;         // a horn on the stump by the poacher
  route: number;         // map route reveal 0..1
  routeCrack: number;    // crack over the route 0..1
  routeRed: number;      // route turns into a red warning 0..1
  apPulse: number;       // Alas Purwo marker pulse 0..1
  truckX: number;        // road truck x (world)
  truckJ: number;        // parked truck in the jungle (bius beat): 0 none, 1 empty crate, 2 rhino inside
  crateSweat: boolean;   // the crated rhino sweats (stress)
  dart: number;          // dart flight 0..1 (-1 = none)
  dartA: V3; dartB: V3;
  rain: number;          // jungle rain 0..1
  germs: V3[];           // floating germ blobs
  pond: number;          // new pond water level 0..1 (Alas Purwo, 'siap')
  plant: number;         // saplings growth 0..1
  check: number;         // checklist board tick 0..1
  ukBoard: number;       // "3000 mm" board pop
  apBoard: number;       // "1200 mm" board pop
};
export const BADAK0: BadakState = {rhinos: [], beasts: [], count: 0, erupt: 0, wave: 0, flood: 0, lamp: {on: false, p: [0, 0, 0], dir: 1}, cula: false,
  route: 0, routeCrack: 0, routeRed: 0, apPulse: 0, truckX: 140, truckJ: 0, crateSweat: false, dart: -1, dartA: [0, 0, 0], dartB: [0, 0, 0], rain: 0, germs: [], pond: 0, plant: 0, check: 0, ukBoard: 0, apBoard: 0};

// ---------- canvas helpers ----------
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

function drawSky() { const [c, g] = cv(8, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#2f9be6'); v.addColorStop(0.3, '#74c6f2'); v.addColorStop(0.5, '#d6f1fb'); v.addColorStop(1, '#d6f1fb'); g.fillStyle = v; g.fillRect(0, 0, 8, 256); return c; }
function drawCloud() { const [c, g] = cv(128, 64); g.fillStyle = '#fff'; for (const [x, y, r] of [[30, 38, 20], [56, 28, 24], [86, 36, 20], [64, 44, 22]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return c; }
function drawGrass(a: string, b: string, cc: string, n = 260) { const [c, g] = cv(256, 256); g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { const x = rnd() * 256, y = rnd() * 256; g.strokeStyle = rnd() > 0.5 ? b : cc; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y - 9); g.moveTo(x, y); g.lineTo(x + 3, y - 8); g.stroke(); } return c; }
function drawLitter() { const [c, g] = cv(256, 256); g.fillStyle = '#2f8a3a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) { const x = rnd() * 256, y = rnd() * 256, r = 4 + rnd() * 6; g.fillStyle = ['#3fa048', '#24743a', '#6ab84a', '#8a6a2a'][(rnd() * 4) | 0]; g.beginPath(); g.ellipse(x, y, r, r * 0.5, rnd() * 3, 0, 7); g.fill(); } return c; }
function drawSand() { const [c, g] = cv(256, 256); g.fillStyle = '#f6dc9a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(200,150,80,.25)' : 'rgba(255,255,255,.3)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); } return c; }
function drawSea(dark = false) { const [c, g] = cv(256, 256); g.fillStyle = dark ? '#1f4f8a' : '#1f9ad8'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = dark ? 'rgba(200,230,255,.35)' : 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 7, x + 22, y); g.stroke(); } return c; }
function drawMud() { const [c, g] = cv(256, 256); g.fillStyle = '#8a5a2a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { const x = rnd() * 256, y = rnd() * 256; g.fillStyle = rnd() > 0.5 ? 'rgba(60,34,14,.35)' : 'rgba(255,220,160,.25)'; g.beginPath(); g.ellipse(x, y, 10 + rnd() * 18, 5 + rnd() * 8, rnd() * 3, 0, 7); g.fill(); } return c; }
function drawCracked() { const [c, g] = cv(256, 256); g.fillStyle = '#d8a860'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#8a5a2a'; g.lineWidth = 3;
  for (let i = 0; i < 46; i++) { let x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 60; y += (rnd() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } return c; }
function drawCarpet() { const [c, g] = cv(256, 256); g.fillStyle = '#25347a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2;
  for (let i = 0; i < 256; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); } return c; }
function drawTealWall() { const [c, g] = cv(256, 256); const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#11756f'); v.addColorStop(0.55, '#1fa5a0'); v.addColorStop(1, '#1fa5a0');
  g.fillStyle = v; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffb02a'; g.fillRect(0, 200, 256, 10); g.fillStyle = '#0c5a56'; g.fillRect(0, 210, 256, 46); return c; }
function drawRoad() { const [c, g] = cv(512, 64); g.fillStyle = '#3a3a46'; g.fillRect(0, 0, 512, 64); g.fillStyle = '#f4f4f0'; g.fillRect(0, 3, 512, 4); g.fillRect(0, 57, 512, 4);
  for (let x = 0; x < 512; x += 64) g.fillRect(x, 30, 34, 5); return c; }
function drawPaddy() { const [c, g] = cv(256, 256); g.fillStyle = '#8ad84a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#5ab83a'; g.lineWidth = 6;
  for (let y = 0; y < 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } for (let x = 0; x < 256; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.strokeStyle = 'rgba(40,120,40,.5)'; g.lineWidth = 2; for (let y = 8; y < 256; y += 10) for (let x = 6; x < 256; x += 12) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y - 6); g.stroke(); } return c; }
function drawRain() { const [c, g] = cv(256, 256); g.strokeStyle = 'rgba(220,235,255,.8)'; g.lineWidth = 2.4; for (let i = 0; i < 110; i++) { const x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5, y + 30); g.stroke(); } return c; }
function drawSlats() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.fillStyle = '#c8903a';
  for (let y = 0; y < 256; y += 64) { g.fillRect(0, y, 256, 40); g.fillStyle = 'rgba(122,74,34,.5)'; g.fillRect(0, y + 34, 256, 6); g.fillStyle = '#c8903a'; }
  g.fillStyle = '#9a6a2a'; g.fillRect(0, 0, 22, 256); g.fillRect(234, 0, 22, 256); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(3, 3, 250, 250); return c; }
function drawBoard(lines: string[], bg: string, fg: string, w = 512, h = 256, border = '#ffd23a') { const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.lineWidth = 14; g.strokeStyle = border; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const n = lines.length; lines.forEach((t, i) => { let fs = Math.min(110, (h - 50) / n * 0.82); g.font = `${fs}px ${FONT}`; while (g.measureText(t).width > w - 60) { fs -= 4; g.font = `${fs}px ${FONT}`; } g.fillText(t, w / 2, h / 2 + (i - (n - 1) / 2) * (h - 60) / n); });
  return c; }
function drawCheck() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = 46; g.beginPath(); g.moveTo(40, 130); g.lineTo(100, 196); g.lineTo(218, 52); g.stroke();
  g.strokeStyle = '#2fd05a'; g.lineWidth = 28; g.stroke(); return c; }
function drawRhinoPoster() { const [c, g] = cv(320, 400); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 320, 400); g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, 308, 388);
  g.fillStyle = '#7c7f8f'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(150, 200, 105, 62, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(250, 185, 46, 34, -0.3, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#efe0b8'; g.beginPath(); g.moveTo(275, 160); g.lineTo(292, 128); g.lineTo(298, 166); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#7c7f8f'; for (const x of [80, 120, 180, 220]) { g.fillRect(x - 14, 240, 28, 60); g.strokeRect(x - 14, 240, 28, 60); }
  g.fillStyle = INK; g.font = `48px ${FONT}`; g.textAlign = 'center'; g.fillText('BADAK', 160, 70); g.fillText('JAWA', 160, 360); return c; }

// ---------- the floor map of Java (lon 104.6..115.4, lat -5.2..-9.5) ----------
const MAPW = 2048, MAPH = 816, LON0 = 104.6, LON1 = 115.4, LAT0 = -5.2, LAT1 = -9.5;
type P2 = [number, number];
const ll = (lon: number, lat: number): P2 => [(lon - LON0) / (LON1 - LON0), (lat - LAT0) / (LAT1 - LAT0)];
const JAVA: P2[] = ([[105.22, -6.78], [105.6, -6.45], [105.9, -6.02], [106.1, -5.95], [106.8, -6.08], [107.3, -5.95], [107.7, -6.2], [108.3, -6.25], [108.6, -6.7], [109.1, -6.85], [109.7, -6.85],
  [110.4, -6.95], [110.7, -6.45], [111.0, -6.42], [111.4, -6.7], [112.0, -6.85], [112.6, -6.9], [112.75, -7.2], [113.3, -7.62], [113.9, -7.66], [114.4, -7.75], [114.45, -8.1], [114.62, -8.48],
  [114.55, -8.76], [114.2, -8.65], [113.7, -8.5], [113.2, -8.3], [112.6, -8.42], [111.7, -8.3], [111.0, -8.2], [110.4, -8.05], [109.7, -7.8], [109.0, -7.7], [108.4, -7.82], [107.7, -7.55],
  [107.0, -7.45], [106.4, -7.4], [106.0, -7.0], [105.5, -6.86], [105.3, -6.86]] as P2[]).map(([a, b]) => ll(a, b));
const MADURA: P2[] = ([[112.7, -6.9], [113.3, -6.88], [114.1, -6.95], [114.1, -7.15], [113.3, -7.25], [112.8, -7.15]] as P2[]).map(([a, b]) => ll(a, b));
const BALI: P2[] = ([[114.5, -8.1], [115.2, -8.05], [115.42, -8.3], [115.42, -8.7], [115.2, -8.85], [114.6, -8.4]] as P2[]).map(([a, b]) => ll(a, b));
const SUMATRA: P2[] = ([[104.6, -5.2], [106.0, -5.2], [105.85, -5.86], [105.55, -5.75], [105.3, -5.55], [104.9, -5.85], [104.6, -5.75]] as P2[]).map(([a, b]) => ll(a, b));
export const UK_UV = ll(105.38, -6.74), AP_UV = ll(114.45, -8.6), KRAKATAU_UV = ll(105.42, -6.1);
const ROUTE: P2[] = ([[105.38, -6.74], [106.2, -6.55], [107.0, -6.75], [108.0, -6.9], [109.0, -7.2], [110.0, -7.3], [111.0, -7.5], [112.0, -7.6], [113.0, -7.9], [113.9, -8.1], [114.45, -8.6]] as P2[]).map(([a, b]) => ll(a, b));
const poly = (g: CanvasRenderingContext2D, pts: P2[]) => { g.beginPath(); pts.forEach(([u, v], i) => (i ? g.lineTo(u * MAPW, v * MAPH) : g.moveTo(u * MAPW, v * MAPH))); g.closePath(); };
function label(g: CanvasRenderingContext2D, t: string, u: number, v: number, fs: number, col = INK, stroke = '#fff') {
  g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = fs * 0.22; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(t, u * MAPW, v * MAPH); g.fillStyle = col; g.fillText(t, u * MAPW, v * MAPH); }
function drawJavaMap() { const [c, g] = cv(MAPW, MAPH);
  g.fillStyle = '#38a8e0'; g.fillRect(0, 0, MAPW, MAPH);
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 5; for (let i = 0; i < 70; i++) { const x = rnd() * MAPW, y = rnd() * MAPH; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 12, x + 44, y); g.stroke(); }
  for (const [pts, col] of [[SUMATRA, '#f2d27a'], [JAVA, '#6ccf5a'], [MADURA, '#f2d27a'], [BALI, '#f2d27a']] as [P2[], string][]) { poly(g, pts); g.fillStyle = col; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); }
  // mountains along Java
  for (const lon of [106.7, 107.6, 108.2, 109.2, 110.4, 111.2, 112.6, 113.2, 114.0]) { const [u, v] = ll(lon, -7.25 - (lon > 112 ? 0.6 : 0)); g.fillStyle = '#3f9a4a'; g.beginPath(); g.moveTo(u * MAPW - 30, v * MAPH + 22); g.lineTo(u * MAPW, v * MAPH - 26); g.lineTo(u * MAPW + 30, v * MAPH + 22); g.closePath(); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  // Krakatau
  { const [u, v] = KRAKATAU_UV; g.beginPath(); g.arc(u * MAPW, v * MAPH, 16, 0, 7); g.fillStyle = '#e2512b'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); label(g, 'KRAKATAU', u + 0.0, v - 0.06, 34); }
  // the two parks
  for (const [[u, v], col] of [[UK_UV, '#1f8a3a'], [AP_UV, '#ff8a2a']] as [P2, string][]) { g.beginPath(); g.arc(u * MAPW, v * MAPH, 34, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 10; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  label(g, 'UJUNG KULON', UK_UV[0] + 0.035, UK_UV[1] + 0.14, 50, '#1f6a2a');
  label(g, 'ALAS PURWO', AP_UV[0] - 0.02, AP_UV[1] + 0.12, 50, '#c8501a');
  label(g, 'PULAU JAWA', 0.5, 0.52, 74, INK, '#c8f0b0');
  label(g, 'SUMATRA', 0.06, 0.07, 40); label(g, 'BALI', 0.97, 0.95, 34); label(g, 'LAUT JAWA', 0.42, 0.12, 46, '#fff', '#1f6aa0'); label(g, 'SAMUDRA HINDIA', 0.38, 0.9, 46, '#fff', '#1f6aa0');
  return c; }
function routePath(g: CanvasRenderingContext2D) { g.beginPath(); ROUTE.forEach(([u, v], i) => (i ? g.lineTo(u * MAPW, v * MAPH) : g.moveTo(u * MAPW, v * MAPH))); }
function drawRoute(red: boolean) { const [c, g] = cv(MAPW, MAPH); g.lineCap = 'round'; g.lineJoin = 'round';
  routePath(g); g.lineWidth = 34; g.strokeStyle = INK; g.setLineDash([46, 30]); g.stroke(); routePath(g); g.lineWidth = 20; g.strokeStyle = red ? '#ff3030' : '#ffd23a'; g.stroke(); g.setLineDash([]);
  const [a, b] = ROUTE[ROUTE.length - 1], [p, q] = ROUTE[ROUTE.length - 2], ang = Math.atan2((b - q) * MAPH, (a - p) * MAPW);
  g.save(); g.translate(a * MAPW, b * MAPH); g.rotate(ang); g.beginPath(); g.moveTo(10, 0); g.lineTo(-56, -40); g.lineTo(-56, 40); g.closePath(); g.fillStyle = red ? '#ff3030' : '#ffd23a'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.restore();
  label(g, red ? 'BERISIKO!' : '± 1.000 KM', 0.5, 0.33, 66, red ? '#ff3030' : '#c8501a'); return c; }
function drawRouteCrack() { const [c, g] = cv(MAPW, MAPH); g.strokeStyle = INK; g.lineJoin = 'miter'; g.lineCap = 'round';
  const crack = (pts: P2[], w: number) => { g.lineWidth = w; g.beginPath(); pts.forEach(([u, v], i) => (i ? g.lineTo(u * MAPW, v * MAPH) : g.moveTo(u * MAPW, v * MAPH))); g.stroke(); };
  crack([[0.45, 0.2], [0.48, 0.38], [0.44, 0.5], [0.5, 0.66], [0.47, 0.86]], 16); crack([[0.48, 0.38], [0.56, 0.45], [0.6, 0.42]], 10); crack([[0.44, 0.5], [0.38, 0.58], [0.34, 0.56]], 10); crack([[0.5, 0.66], [0.56, 0.74]], 8);
  return c; }

export type BadakMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const sea = tx(drawSea(), 40, 40), rain = tx(drawRain(), 3, 2);
  const board = (lines: string[], bg: string, fg: string, w = 512, h = 256, border = '#ffd23a') => toon({map: clamp(drawBoard(lines, bg, fg, w, h, border))});
  return {
    sky: basic({map: tx(drawSky()), side: THREE.BackSide, depthWrite: false}), cloud: basic({map: tx(drawCloud()), transparent: true, depthWrite: false, opacity: 0.95}),
    under: toon({color: '#3f9a44'}),
    // jungle
    litter: toon({map: tx(drawLitter(), 24, 24)}), canopy: ['#2fae4e', '#1f8a4a', '#58c04a', '#16a085'].map((c) => toon({color: c})), trunk: toon({color: '#7a4a2a'}), trunkDark: toon({color: '#5a3420'}),
    fan: toon({color: '#3fbf5a', side: THREE.DoubleSide}), fern: toon({color: '#4fcf6a', side: THREE.DoubleSide}), flower: ['#ff5f8a', '#ffd23a', '#ff8a2a'].map((c) => toon({color: c})),
    mud: toon({map: tx(drawMud(), 2, 2)}), mudWet: toon({color: '#6a4220'}), pole: toon({color: '#6a3a1e'}),
    countBoard: board(['BADAK JAWA', '± 50 EKOR'], '#1f6a3a', '#ffd23a'), ukRain: board(['HUJAN', '3.000 mm', '/ TAHUN'], '#1f6aa0', '#fff', 384, 384), apRain: board(['HUJAN', '1.200 mm', '/ TAHUN'], '#c8501a', '#fff', 384, 384),
    ukSign: board(['UJUNG KULON'], '#1f6a3a', '#fff', 512, 160), rain: new THREE.MeshBasicMaterial({map: rain, transparent: true, opacity: 0, depthWrite: false, toneMapped: false}), rainTex: rain,
    // rhino + beasts
    rhino: toon({color: '#7c7f8f'}), rhinoMud: toon({color: '#8a6a4a'}), fold: toon({color: '#5a5d6e'}), horn: toon({color: '#efe0b8'}), eyeW: toon({color: '#fdf9f6'}), ink: toon({color: INK}),
    sweat: toon({color: '#8fd8ff'}), earIn: toon({color: '#e8a0a8'}),
    banteng: toon({color: '#3a2a24'}), banteng2: toon({color: '#c8742a'}), sock: toon({color: '#f4ecd8'}), bHorn: toon({color: '#e8dcc0'}),
    rusa: toon({color: '#b0703a'}), antler: toon({color: '#e8d8b0'}), babi: toon({color: '#4a3f44'}), tusk: toon({color: '#fbf6ea'}), snout: toon({color: '#d88a90'}),
    germ: toon({color: '#7ad84a'}), germ2: toon({color: '#c84ad8'}),
    // beach
    sand: toon({map: tx(drawSand(), 14, 6)}), sea: toon({map: sea}), seaTex: sea, waveBody: toon({color: '#0b4a86', side: THREE.DoubleSide}), waveFoam: toon({color: '#f4fbff', side: THREE.DoubleSide}),
    flood: new THREE.MeshBasicMaterial({color: '#1d6cae', transparent: true, opacity: 0.93, toneMapped: false, depthWrite: false}),
    volcano: toon({color: '#5a4a5a'}), volcanoTop: toon({color: '#3a2e3a'}), lava: basic({color: '#ff6a1a'}), lava2: basic({color: '#ffb02a'}), smoke: toon({color: '#9a94a8'}), smokeDark: toon({color: '#5a546a'}),
    island: toon({color: '#4aa84a'}), palmTrunk: toon({color: '#a8743a'}), palmLeaf: toon({color: '#2fae4e', side: THREE.DoubleSide}),
    tnukSign: board(['TAMAN NASIONAL', 'UJUNG KULON'], '#1f6a3a', '#fff', 512, 256), wood: toon({color: '#8a5a32'}),
    // room
    wallRoom: toon({map: tx(drawTealWall(), 3, 1)}), carpet: toon({map: tx(drawCarpet(), 6, 4)}), gold: toon({color: '#f2c21a'}), frame: toon({color: '#5a3420'}),
    mapBase: toon({map: clamp(drawJavaMap())}), route: basic({map: clamp(drawRoute(false)), transparent: true, depthWrite: false}), routeRed: basic({map: clamp(drawRoute(true)), transparent: true, depthWrite: false, opacity: 0}),
    routeCrack: basic({map: clamp(drawRouteCrack()), transparent: true, depthWrite: false}), pulse: basic({color: '#ff8a2a', transparent: true, opacity: 0, depthWrite: false}),
    poster: toon({map: clamp(drawRhinoPoster())}), roomCount: board(['SISA BADAK JAWA', '± 50 EKOR'], '#ffd23a', INK, 512, 256, INK), plant: toon({color: '#2fae4e'}), pot: toon({color: '#e2512b'}),
    // road
    road: toon({map: tx(drawRoad(), 12, 1)}), paddy: toon({map: tx(drawPaddy(), 30, 4)}), field: toon({map: tx(drawGrass('#7ad04a', '#58b03a', '#a8e060'), 40, 20)}),
    volc: ['#6a6ad0', '#5a5ab8', '#8a7ad8'].map((c) => toon({color: c})), snowcap: toon({color: '#f4f0ff'}),
    kmSign: board(['ALAS PURWO', '1.000 KM'], '#1f8a4a', '#fff', 512, 256, '#fff'),
    cab: toon({color: '#ff8a2a'}), cabDark: toon({color: '#c85a1a'}), glass: toon({color: '#8fd8ff'}), tyre: toon({color: '#26232e'}), bed: toon({color: '#4a4a58'}),
    crate: new THREE.MeshLambertMaterial({map: tx(drawSlats()), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}),
    dart: toon({color: '#d8dde6'}), fletch: toon({color: '#ff3030'}),
    // savana
    savGrass: toon({map: tx(drawGrass('#e8c040', '#c89a2a', '#f6dc6a'), 30, 30)}), karst: toon({color: '#ece8de'}), karst2: toon({color: '#cfc9bc'}), acacia: toon({color: '#4a9a3a'}),
    cracked: toon({map: tx(drawCracked(), 2, 2)}), water: toon({color: '#2fa8e0'}), apSign: board(['TAMAN NASIONAL', 'ALAS PURWO'], '#c8501a', '#fff', 512, 256),
    check: basic({map: clamp(drawCheck()), transparent: true, depthWrite: false}), checkBoard: board(['RUMAH BARU', 'SIAP?'], '#fbf6ea', INK, 384, 384, '#2f6fd0'),
    lampBeam: new THREE.MeshBasicMaterial({color: '#fff2a0', transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide}),
    lampGlow: basic({color: '#fff6c0'}),
  };
}
export const useBadakMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number}> = ({p, r, h, m, rr, r3, seg = 16}) => (
  <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rr ?? r, r, h, seg]} /></mesh>);
const Ball: React.FC<{p: V3; r: number; m: THREE.Material; s?: V3}> = ({p, r, m, s}) => (
  <mesh position={p} scale={s} material={m} castShadow receiveShadow><sphereGeometry args={[r, 20, 14]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number}> = ({p, s, m, r, ro}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow renderOrder={ro}><planeGeometry args={s} /></mesh>);
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const winCache = new Map<string, THREE.BufferGeometry>();
function windowGeo(u0: number, u1: number, v0: number, v1: number) {
  const k = [u0, u1, v0, v1].map((x) => x.toFixed(3)).join(','); const hit = winCache.get(k); if (hit) return hit;
  const g = new THREE.PlaneGeometry(1, 1); const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) { const a = uv.getX(i), b = uv.getY(i); uv.setXY(i, u0 + (u1 - u0) * a, 1 - (v1 - (v1 - v0) * b)); }
  uv.needsUpdate = true; winCache.set(k, g); return g;
}

// ---------- places ----------
export const WALLOW: V3 = [-20, 0, 1.2], COUNT_BOARD: V3 = [-15.6, 0, -0.8], UK_RAIN: V3 = [-24.8, 0, -0.6];
export const NIGHT_SPOT: V3 = [-36, 0, 3.0], STUMP: V3 = [-34.9, 0, 2.6];
export const DEATH_SPOT: V3 = [-6.5, 0, 1.6], UK_SIGN: V3 = [-2.6, 0, -1.2], TRUCK_J: V3 = [0.5, 0, -4.2];
export const TNUK_SIGN: V3 = [33.5, 0, 0.8], KRAKATAU: V3 = [50, 0, -72], BEACH_Z0 = -4;
export const ROOM = {x0: 90, x1: 108, z0: 3, z1: 15, h: 3.6};
export const MAP_C: V3 = [99, 0, 9.6], MAP_W = 11.5, MAP_H = MAP_W * MAPH / MAPW;
export const mapPt = (u: number, v: number, y = 0): V3 => [MAP_C[0] + (u - 0.5) * MAP_W, y, MAP_C[2] + (v - 0.5) * MAP_H];
export const COUNT_ROOM: V3 = [95.2, 2.1, ROOM.z0 + 0.05], POSTER: V3 = [103.2, 2.1, ROOM.z0 + 0.05];
export const ROAD_Z = 4, TRUCK_Z = 3.3, KM_SIGN: V3 = [166, 0, 6.9];
export const AP_SIGN: V3 = [271.5, 0, 0.6], TOWER: V3 = [304, 0, -9], DRY_POND: V3 = [312, 0, 3.6], AP_RAIN: V3 = [316.6, 0, 1.0], CHECK_BOARD: V3 = [306.2, 0, 2.2];
const SEA_Y = -0.1;

const JUNGLE_TREES: [number, number, number, number][] = [[-44, -6, 1.3, 0], [-40, -12, 1.5, 1], [-33, -9, 1.2, 2], [-27, -14, 1.6, 3], [-22, -7.5, 1.3, 1], [-15, -12, 1.5, 0], [-10, -7, 1.2, 3], [-4, -11, 1.5, 2],
  [1, -8, 1.3, 0], [4.5, -2, 1.1, 1], [-46, 3, 1.2, 3], [-42, 9, 1.4, 2], [-29, 9.5, 1.1, 0], [-13, 10, 1.3, 1], [-2.5, 8, 1.2, 2], [-38, -20, 1.8, 0], [-18, -20, 1.7, 2], [-1, -19, 1.8, 3], [-30, -2.5, 0.9, 2]];
const FANS: V3[] = [[-25.5, 0, 3.6], [-14.2, 0, 3.4], [-31.5, 0, 6], [-38.8, 0, -1.6], [-23.6, 0, -3.6], [-11.8, 0, -2.4]];
const JTree: React.FC<{m: BadakMats; x: number; z: number; s: number; k: number}> = ({m, x, z, s, k}) => (
  <group position={[x, 0, z]} scale={s}><Cyl p={[0, 2.4, 0]} r={0.32} rr={0.22} h={4.8} m={m.trunk} />
    <Ball p={[0, 5.4, 0]} r={2.2} m={m.canopy[k % 4]} /><Ball p={[1.5, 4.7, 0.5]} r={1.5} m={m.canopy[(k + 1) % 4]} /><Ball p={[-1.4, 4.9, -0.3]} r={1.6} m={m.canopy[(k + 2) % 4]} />
    <Cyl p={[0.6, 0.3, 0.2]} r={0.18} rr={0.05} h={0.6} m={m.trunkDark} r3={[0, 0, -0.6]} /></group>);
const Fan: React.FC<{m: BadakMats; p: V3; s?: number}> = ({m, p, s = 1}) => (
  <group position={p} scale={s}>{Array.from({length: 7}).map((_, i) => <group key={i} rotation={[0, i * 0.9, 0]}><mesh position={[0.45, 0.55, 0]} rotation={[0, 0, 0.9]} material={m.fan} castShadow><planeGeometry args={[1.2, 0.5]} /></mesh></group>)}</group>);
const Palm: React.FC<{m: BadakMats; p: V3; h?: number; lean?: number}> = ({m, p, h = 4.8, lean = 0.12}) => (
  <group position={p} rotation={[0, 0, lean]}>
    {Array.from({length: 7}).map((_, i) => <Cyl key={i} p={[0, i * h / 7 + h / 14, 0]} r={0.2 - i * 0.012} rr={0.18 - i * 0.012} h={h / 7 * 0.95} m={m.palmTrunk} seg={10} />)}
    {Array.from({length: 7}).map((_, i) => <group key={i} position={[0, h, 0]} rotation={[0, i * 0.9, 0]}><mesh position={[0.9, -0.25, 0]} rotation={[0, 0, -0.45]} material={m.palmLeaf} castShadow><boxGeometry args={[1.9, 0.04, 0.42]} /></mesh></group>)}
  </group>);
const Acacia: React.FC<{m: BadakMats; p: V3; s?: number}> = ({m, p, s = 1}) => (
  <group position={p} scale={s}><Cyl p={[0, 1.4, 0]} r={0.16} rr={0.1} h={2.8} m={m.trunk} /><Cyl p={[0.4, 2.6, 0]} r={0.08} h={1.0} m={m.trunk} r3={[0, 0, -0.6]} />
    <mesh position={[0, 3.1, 0]} scale={[1, 0.35, 1]} material={m.acacia} castShadow><sphereGeometry args={[1.9, 16, 10]} /></mesh>
    <mesh position={[0.9, 3.25, 0.3]} scale={[1, 0.3, 1]} material={m.acacia} castShadow><sphereGeometry args={[1.2, 14, 8]} /></mesh></group>);
/** a standing sign board on two legs (board centre at height y) */
const Sign: React.FC<{p: V3; w: number; h: number; y: number; m: THREE.Material; pole: THREE.Material; ry?: number; pop?: number}> = ({p, w, h, y, m, pole, ry = 0, pop = 1}) => (
  <group position={p} rotation={[0, ry, 0]} scale={[1, Math.max(0.001, pop), 1]}>
    <Box p={[-w * 0.38, y / 2, -0.03]} s={[0.1, y, 0.1]} m={pole} /><Box p={[w * 0.38, y / 2, -0.03]} s={[0.1, y, 0.1]} m={pole} />
    <Box p={[0, y, -0.06]} s={[w + 0.12, h + 0.12, 0.06]} m={pole} /><mesh position={[0, y, -0.02]} material={m}><planeGeometry args={[w, h]} /></mesh></group>);

/** Javan rhino, facing +x, feet at y = 0 (about 2.6 m long, 1.5 m tall at s = 1) */
export const Rhino: React.FC<{m: BadakMats; r: RhinoP; f: number}> = ({m, r, f}) => {
  const mode = r.mode ?? 'stand', s = r.s ?? 1, ph = r.ph ?? f * 0.25, moving = mode === 'walk' || mode === 'run';
  const sw = moving ? (mode === 'run' ? 0.55 : 0.32) : 0, a1 = sw * Math.sin(ph), a2 = sw * Math.sin(ph + Math.PI);
  const breathe = 1 + 0.015 * Math.sin(f * 0.12), bob = moving ? (mode === 'run' ? 0.08 : 0.035) * Math.abs(Math.sin(ph)) : 0;
  const down = mode === 'sleep' || mode === 'dead', skin = r.muddy ? m.rhinoMud : m.rhino;
  const y0 = mode === 'wallow' ? -0.42 : down ? -0.42 : 0;
  const roll = mode === 'dead' ? 1.2 : 0, eyesShut = down;
  const leg = (x: number, z: number, a: number, k: number) => down ? null : (
    <group key={k} position={[x, 0.68, z]} rotation={[0, 0, a]}><Cyl p={[0, -0.32, 0]} r={0.17} rr={0.15} h={0.64} m={skin} /><Cyl p={[0, -0.64, 0]} r={0.19} h={0.08} m={m.fold} /></group>);
  const eye = (z: number) => eyesShut
    ? <Box key={z} p={[0.4, 0.13, z]} s={[0.12, 0.025, 0.03]} m={m.ink} />
    : <group key={z}><Ball p={[0.38, 0.13, z]} r={0.075} m={m.eyeW} /><Ball p={[0.43, 0.14, z * 1.12]} r={0.038} m={m.ink} />{r.happy && <Box p={[0.37, 0.22, z]} s={[0.12, 0.025, 0.04]} m={m.ink} r={[0, 0, 0.3]} />}</group>;
  return (
    <group position={[r.p[0], r.p[1] + y0 + bob, r.p[2]]} rotation={[0, r.ry ?? 0, 0]} scale={s}>
      <group rotation={[roll, 0, 0]} position={[0, mode === 'dead' ? 0.15 : 0, 0]}>
        {leg(0.62, 0.3, a1, 0)}{leg(0.62, -0.3, a2, 1)}{leg(-0.62, 0.3, a2, 2)}{leg(-0.62, -0.3, a1, 3)}
        <mesh position={[0, 1.05, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.92 * breathe]} material={skin} castShadow receiveShadow><capsuleGeometry args={[0.52, 1.3, 8, 16]} /></mesh>
        {[0.38, -0.32].map((x) => <mesh key={x} position={[x, 1.05, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.92, 1, 1]} material={m.fold}><torusGeometry args={[0.525, 0.04, 8, 28]} /></mesh>)}
        <mesh position={[0.08, 1.05, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.92, 1, 1]} material={m.fold}><torusGeometry args={[0.53, 0.025, 6, 28, Math.PI]} /></mesh>
        <group position={[1.08, 1.02, 0]} rotation={[0, 0, (mode === 'run' ? -0.15 : -0.3) + (moving ? 0.05 * Math.sin(ph * 2) : 0.03 * Math.sin(f * 0.07))]}>
          <mesh position={[0.18, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={skin} castShadow><capsuleGeometry args={[0.3, 0.42, 6, 12]} /></mesh>
          <Ball p={[0.56, -0.07, 0]} r={0.25} m={skin} s={[1, 0.9, 0.9]} /><Ball p={[0.76, -0.12, 0]} r={0.09} m={m.fold} />
          <mesh position={[0.6, 0.2, 0]} rotation={[0, 0, -0.25]} material={m.horn}><coneGeometry args={[0.085, 0.24, 10]} /></mesh>
          {[0.17, -0.17].map((z) => <group key={z} position={[0.0, 0.3, z]} rotation={[z > 0 ? 0.3 : -0.3, 0, 0.2]}><mesh material={skin}><coneGeometry args={[0.075, 0.2, 8]} /></mesh></group>)}
          {eye(0.255)}{eye(-0.255)}
          {r.sweat && [0, 1, 2].map((k) => <Ball key={k} p={[0.3 - k * 0.22, 0.45 + 0.06 * Math.sin(f * 0.4 + k), 0.2 - k * 0.12]} r={0.05} m={m.sweat} s={[0.7, 1.2, 0.7]} />)}
        </group>
        <group position={[-1.08, 1.12, 0]} rotation={[0, 0, 0.6 + 0.15 * Math.sin(f * 0.3)]}><Cyl p={[0, -0.18, 0]} r={0.035} h={0.36} m={skin} /></group>
      </group>
    </group>);
};
/** banteng / deer / wild boar, facing +x */
export const Beast: React.FC<{m: BadakMats; b: BeastP; f: number}> = ({m, b, f}) => {
  const s = b.s ?? 1, ph = b.ph ?? f * 0.25, sw = b.walk ? 0.35 : 0, a1 = sw * Math.sin(ph), a2 = sw * Math.sin(ph + Math.PI);
  const graze = b.walk ? 0 : 0.5 + 0.4 * Math.sin(f * 0.05 + (b.ph ?? 0));
  if (b.kind === 'babi') {
    const leg = (x: number, z: number, a: number, k: number) => <group key={k} position={[x, 0.36, z]} rotation={[0, 0, a]}><Cyl p={[0, -0.18, 0]} r={0.06} h={0.36} m={m.babi} /></group>;
    return (<group position={b.p} rotation={[0, b.ry ?? 0, 0]} scale={s}>
      {leg(0.3, 0.13, a1, 0)}{leg(0.3, -0.13, a2, 1)}{leg(-0.3, 0.13, a2, 2)}{leg(-0.3, -0.13, a1, 3)}
      <mesh position={[0, 0.5, 0]} rotation={[0, 0, Math.PI / 2]} material={m.babi} castShadow><capsuleGeometry args={[0.24, 0.55, 6, 12]} /></mesh>
      <Box p={[0, 0.76, 0]} s={[0.6, 0.06, 0.06]} m={m.ink} />
      <group position={[0.5, 0.48 - graze * 0.1, 0]}><Ball p={[0.06, 0, 0]} r={0.2} m={m.babi} /><Cyl p={[0.27, -0.04, 0]} r={0.07} h={0.1} m={m.snout} r3={[0, 0, Math.PI / 2]} />
        {[0.08, -0.08].map((z) => <mesh key={z} position={[0.24, -0.08, z]} rotation={[0, 0, 0.9]} material={m.tusk}><coneGeometry args={[0.02, 0.1, 6]} /></mesh>)}
        {[0.1, -0.1].map((z) => <Ball key={z} p={[0.16, 0.08, z * 1.3]} r={0.03} m={m.ink} />)}
        {[0.1, -0.1].map((z) => <mesh key={'e' + z} position={[-0.02, 0.18, z]} material={m.babi}><coneGeometry args={[0.05, 0.12, 6]} /></mesh>)}</group>
    </group>);
  }
  const deer = b.kind === 'rusa', body = deer ? m.rusa : b.kind === 'banteng2' ? m.banteng2 : m.banteng, L = deer ? 0.85 : 0.8, R = deer ? 0.22 : 0.38;
  const leg = (x: number, z: number, a: number, k: number) => <group key={k} position={[x, L, z]} rotation={[0, 0, a]}><Cyl p={[0, -L / 2, 0]} r={deer ? 0.05 : 0.09} h={L} m={body} />{!deer && <Cyl p={[0, -L + 0.14, 0]} r={0.095} h={0.28} m={m.sock} />}</group>;
  const bl = deer ? 0.55 : 0.85;
  return (<group position={b.p} rotation={[0, b.ry ?? 0, 0]} scale={s}>
    {leg(bl * 0.62, R * 0.55, a1, 0)}{leg(bl * 0.62, -R * 0.55, a2, 1)}{leg(-bl * 0.62, R * 0.55, a2, 2)}{leg(-bl * 0.62, -R * 0.55, a1, 3)}
    <mesh position={[0, L + R * 0.8, 0]} rotation={[0, 0, Math.PI / 2]} material={body} castShadow><capsuleGeometry args={[R, bl * 1.3, 6, 12]} /></mesh>
    {!deer && <Ball p={[-bl * 0.9, L + R * 0.6, 0]} r={R * 0.75} m={m.sock} s={[0.4, 0.8, 0.9]} />}
    {deer && <Ball p={[-bl * 0.95, L + R * 1.1, 0]} r={0.07} m={m.sock} />}
    <group position={[bl * 0.95, L + R * (deer ? 1.4 : 1.0), 0]} rotation={[0, 0, -0.5 - graze * (deer ? 0.6 : 0.9)]}>
      <Box p={[0.12, deer ? 0.22 : 0.1, 0]} s={deer ? [0.14, 0.5, 0.14] : [0.3, 0.42, 0.34]} m={body} />
      <group position={[deer ? 0.22 : 0.32, deer ? 0.5 : 0.32, 0]} rotation={[0, 0, -0.9]}>
        <Box p={[0.12, 0, 0]} s={deer ? [0.34, 0.16, 0.15] : [0.44, 0.3, 0.3]} m={body} /><Box p={[0.32, -0.01, 0]} s={deer ? [0.06, 0.1, 0.1] : [0.06, 0.2, 0.24]} m={deer ? m.ink : m.sock} />
        {[0.1, -0.1].map((z) => <Ball key={z} p={[0.08, 0.06, z * (deer ? 0.85 : 1.6)]} r={0.03} m={m.ink} />)}
        {deer ? [0.06, -0.06].map((z) => <group key={z} position={[-0.06, 0.08, z]} rotation={[z > 0 ? 0.35 : -0.35, 0, 0.5]}><Cyl p={[0, 0.22, 0]} r={0.018} h={0.44} m={m.antler} /><Cyl p={[0.06, 0.2, 0]} r={0.014} h={0.2} m={m.antler} r3={[0, 0, -0.8]} /></group>)
          : [0.18, -0.18].map((z) => <group key={z} position={[-0.06, 0.15, z]} rotation={[z > 0 ? 0.9 : -0.9, 0, 0.2]}><mesh position={[0, 0.12, 0]} material={m.bHorn}><coneGeometry args={[0.04, 0.26, 8]} /></mesh></group>)}
      </group>
    </group>
    <group position={[-bl * 0.98, L + R * 1.2, 0]} rotation={[0, 0, 0.3 + 0.12 * Math.sin(f * 0.3 + (b.ph ?? 0))]}><Cyl p={[0, -0.25, 0]} r={0.025} h={0.5} m={body} /></group>
  </group>);
};
/** flat-bed truck carrying a slatted rhino crate, facing +x; wheels roll with x */
const Truck: React.FC<{m: BadakMats; p: V3; f: number; rhino?: boolean; sweat?: boolean}> = ({m, p, f, rhino = true, sweat}) => {
  const rot = -p[0] / 0.45;
  return (<group position={p}>
    {[[2.0, 1], [2.0, -1], [-0.6, 1], [-0.6, -1], [-1.8, 1], [-1.8, -1]].map(([x, z], i) => <Cyl key={i} p={[x, 0.45, z * 1.02]} r={0.45} h={0.3} m={m.tyre} r3={[Math.PI / 2, rot, 0]} seg={14} />)}
    <Box p={[-0.2, 0.86, 0]} s={[5.2, 0.22, 2.1]} m={m.bed} />
    <Box p={[2.15, 1.55, 0]} s={[1.5, 1.6, 2.1]} m={m.cab} /><Box p={[2.2, 2.42, 0]} s={[1.3, 0.14, 1.9]} m={m.cabDark} />
    <Box p={[2.92, 1.82, 0]} s={[0.04, 0.6, 1.7]} m={m.glass} /><Box p={[2.2, 1.85, 1.06]} s={[0.8, 0.55, 0.04]} m={m.glass} /><Box p={[2.2, 1.85, -1.06]} s={[0.8, 0.55, 0.04]} m={m.glass} />
    <Box p={[2.94, 1.05, 0.7]} s={[0.06, 0.16, 0.3]} m={m.lampGlow} /><Box p={[2.94, 1.05, -0.7]} s={[0.06, 0.16, 0.3]} m={m.lampGlow} />
    {rhino && <Rhino m={m} r={{p: [-0.75, 0.97, 0], s: 0.82, mode: 'stand', sweat}} f={f} />}
    <mesh position={[-0.75, 1.97, 0]} material={m.crate}><boxGeometry args={[3.1, 2.0, 1.95]} /></mesh>
  </group>);
};
/** the tsunami: a curling wave wall along x (spans x 16..78), crest toward +z */
const waveShape = (() => { const s = new THREE.Shape(); s.moveTo(-7, 0); s.quadraticCurveTo(-3, 1.2, -1.2, 3.6); s.quadraticCurveTo(-0.2, 5.6, 1.3, 5.5); s.quadraticCurveTo(2.4, 5.2, 2.0, 4.3);
  s.quadraticCurveTo(1.2, 4.7, 0.9, 3.9); s.quadraticCurveTo(0.7, 1.8, 1.8, 0); s.closePath(); return s; })();
const waveGeo = new THREE.ExtrudeGeometry(waveShape, {depth: 62, bevelEnabled: false, curveSegments: 10});
const foamShape = (() => { const s = new THREE.Shape(); s.moveTo(-1.6, 4.1); s.quadraticCurveTo(-0.3, 5.75, 1.3, 5.65); s.quadraticCurveTo(2.6, 5.3, 2.15, 4.2); s.quadraticCurveTo(1.3, 4.9, 0.8, 4.0); s.quadraticCurveTo(-0.4, 4.9, -1.6, 4.1); s.closePath(); return s; })();
const foamGeo = new THREE.ExtrudeGeometry(foamShape, {depth: 62.2, bevelEnabled: false, curveSegments: 10});

export const BadakSet: React.FC<{m: BadakMats; f: number; st: BadakState; cam?: THREE.Vector3}> = ({m, f, st, cam}) => {
  m.seaTex.offset.set((f * 0.0025) % 1, (f * 0.0012) % 1); m.rainTex.offset.set((f * 0.01) % 1, (f * 0.09) % 1);
  (m.rain as THREE.MeshBasicMaterial).opacity = 0.9 * st.rain; (m.routeRed as THREE.MeshBasicMaterial).opacity = st.routeRed;
  (m.pulse as THREE.MeshBasicMaterial).opacity = 0.55 * st.apPulse * (0.5 + 0.5 * Math.sin(f * 0.35));
  const sx = cam ? cam.x : 150, sz = cam ? cam.z : 0;
  // tsunami: 0..1 far -> near shore rising, 1..2 breaks onto the beach and collapses
  const w = st.wave, wz = w <= 1 ? -55 + 40 * w : -15 + 22 * (w - 1), wh = w <= 0 ? 0 : w <= 1 ? 0.25 + 0.75 * w : Math.max(0.05, 1.05 - 0.9 * (w - 1)) , wy = w > 1 ? -0.6 * (w - 1) : 0;
  const routeK = cl(st.route), [mcx, , mcz] = MAP_C;
  const erupt = st.erupt;
  return (<>
    {/* ===== sky + under-ground ===== */}
    <mesh material={m.sky} position={[sx, -1, sz]} renderOrder={-30}><sphereGeometry args={[380, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    {[[-60, 44, -150], [-10, 56, -160], [40, 46, -150], [100, 52, -160], [160, 44, -150], [220, 54, -160], [280, 46, -150], [330, 50, -150]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} material={m.cloud} scale={[46, 23, 1]}><planeGeometry args={[1, 1]} /></mesh>)}
    <Plane p={[150, -0.16, 0]} s={[760, 420]} m={m.under} r={FLOOR} />

    {/* ===== JUNGLE (Ujung Kulon) ===== */}
    <Plane p={[-24, 0, -10]} s={[64, 60]} m={m.litter} r={FLOOR} />
    {JUNGLE_TREES.map(([x, z, s, k], i) => <JTree key={i} m={m} x={x} z={z} s={s} k={k} />)}
    {FANS.map((p, i) => <Fan key={i} m={m} p={p} s={1 + (i % 3) * 0.25} />)}
    {[[-27, 4.6], [-18.6, 5.6], [-12, 1.6], [-33.4, 0.4], [-7.8, -1.6]].map(([x, z], i) => <Ball key={i} p={[x, 0.12, z]} r={0.13} m={m.flower[i % 3]} />)}
    <mesh position={[WALLOW[0], 0.012, WALLOW[2]]} rotation={FLOOR} scale={[1.45, 1, 1]} material={m.mud} receiveShadow><circleGeometry args={[2.3, 40]} /></mesh>
    <mesh position={[WALLOW[0], 0.006, WALLOW[2]]} rotation={FLOOR} scale={[1.45, 1, 1]} material={m.mudWet}><ringGeometry args={[2.28, 2.6, 40]} /></mesh>
    <Sign p={COUNT_BOARD} w={2.2} h={1.1} y={1.5} m={m.countBoard} pole={m.pole} pop={st.count} />
    <Sign p={UK_RAIN} w={1.5} h={1.5} y={1.55} m={m.ukRain} pole={m.pole} pop={st.ukBoard} />
    <Sign p={UK_SIGN} w={2.2} h={0.7} y={1.4} m={m.ukSign} pole={m.pole} />
    <group position={STUMP}><Cyl p={[0, 0.3, 0]} r={0.36} rr={0.32} h={0.6} m={m.trunk} />{st.cula && <mesh position={[0, 0.78, 0]} material={m.horn}><coneGeometry args={[0.12, 0.36, 12]} /></mesh>}</group>
    {st.lamp.on && <group position={st.lamp.p} rotation={[0, 0, st.lamp.dir > 0 ? -Math.PI / 2 - 0.25 : Math.PI / 2 + 0.25]}>
      <mesh position={[0, 1.3, 0]} material={m.lampBeam}><coneGeometry args={[0.38, 2.6, 20, 1, true]} /></mesh></group>}
    {st.truckJ > 0 && <Truck m={m} p={TRUCK_J} f={f} rhino={st.truckJ > 1} sweat={st.crateSweat} />}
    {st.rain > 0.01 && [[-20, -1], [-14, 3], [-26, 3], [-20, 6]].map(([x, z], i) => <mesh key={i} position={[x, 4, z]} material={m.rain} rotation={[0, (i % 2 ? 0.5 : -0.4), 0]}><planeGeometry args={[14, 9]} /></mesh>)}
    {st.dart >= 0 && (() => { const [a, b] = [st.dartA, st.dartB], k = cl(st.dart), p: V3 = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], yaw = -Math.atan2(b[2] - a[2], b[0] - a[0]);
      return <group position={p} rotation={[0, yaw, 0]}><Cyl p={[0, 0, 0]} r={0.025} h={0.4} m={m.dart} r3={[0, 0, Math.PI / 2]} /><mesh position={[-0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.fletch}><coneGeometry args={[0.06, 0.12, 6]} /></mesh></group>; })()}

    {/* ===== BEACH (Ujung Kulon coast) ===== */}
    <Plane p={[47, 0.002, 18]} s={[64, 44]} m={m.sand} r={FLOOR} />
    <Plane p={[150, SEA_Y, -100]} s={[420, 200]} m={m.sea} r={FLOOR} />
    {[[20, 7], [24.5, 12], [62, 9], [70, 12.5], [76, 6]].map(([x, z], i) => <Palm key={i} m={m} p={[x, 0, z]} lean={i % 2 ? -0.14 : 0.14} />)}
    {[[12, 15], [70, 16]].map(([x, z], i) => <JTree key={i} m={m} x={x} z={z} s={1.2} k={i} />)}
    <Sign p={TNUK_SIGN} w={2.6} h={1.3} y={1.7} m={m.tnukSign} pole={m.wood} />
    <group position={[KRAKATAU[0], SEA_Y, KRAKATAU[2]]}>
      <mesh position={[0, 5, 0]} material={m.volcano}><coneGeometry args={[15, 10, 12, 1, true]} /></mesh>
      <mesh position={[0, 9.6, 0]} material={m.volcanoTop}><cylinderGeometry args={[2.2, 3.0, 1.0, 12]} /></mesh>
      {erupt > 0.02 && <>
        <mesh position={[0, 10.2, 0]} material={m.lava}><cylinderGeometry args={[2.0, 2.2, 0.3, 12]} /></mesh>
        {Array.from({length: 9}).map((_, i) => { const t = ((f * 0.02 + i / 9) % 1), r = (2.2 + 6 * t) * erupt; return <Ball key={i} p={[Math.sin(i * 2.4) * 2.4 * t, 11 + 22 * t * erupt, Math.cos(i * 2.4) * 1.5 * t]} r={r} m={i % 3 ? m.smoke : m.smokeDark} />; })}
        {Array.from({length: 7}).map((_, i) => { const t = ((f * 0.045 + i / 7) % 1), a = i * 0.9; return <Ball key={'l' + i} p={[Math.cos(a) * 7 * t, 10.5 + 9 * t - 10 * t * t, Math.sin(a) * 3 * t]} r={0.5} m={i % 2 ? m.lava : m.lava2} />; })}
      </>}
    </group>
    {w > 0.001 && w < 1.8 && <group position={[78, SEA_Y + wy, wz]} rotation={[0, -Math.PI / 2, 0]} scale={[1.7, wh * 1.9, 1]}>
      <mesh geometry={waveGeo} material={m.waveBody} /><mesh geometry={foamGeo} material={m.waveFoam} position={[0, 0, -0.1]} /></group>}
    {st.flood > 0.01 && <Plane p={[47, 0.05 + 0.5 * st.flood, 6 - 8 * (1 - st.flood)]} s={[64, 20 * st.flood + 0.1]} m={m.flood} r={FLOOR} />}

    {/* ===== ROOM (ranger HQ, giant floor map of Java) ===== */}
    <group>
      <Plane p={[(ROOM.x0 + ROOM.x1) / 2, 0.004, (ROOM.z0 + ROOM.z1) / 2 + 2]} s={[ROOM.x1 - ROOM.x0, ROOM.z1 - ROOM.z0 + 4]} m={m.carpet} r={FLOOR} />
      <Plane p={[(ROOM.x0 + ROOM.x1) / 2, ROOM.h / 2, ROOM.z0]} s={[ROOM.x1 - ROOM.x0, ROOM.h]} m={m.wallRoom} />
      <Plane p={[ROOM.x0, ROOM.h / 2, (ROOM.z0 + ROOM.z1) / 2]} s={[ROOM.z1 - ROOM.z0, ROOM.h]} m={m.wallRoom} r={[0, Math.PI / 2, 0]} />
      <Plane p={[ROOM.x1, ROOM.h / 2, (ROOM.z0 + ROOM.z1) / 2]} s={[ROOM.z1 - ROOM.z0, ROOM.h]} m={m.wallRoom} r={[0, -Math.PI / 2, 0]} />
      <Box p={[(ROOM.x0 + ROOM.x1) / 2, ROOM.h + 0.12, ROOM.z0 + 0.1]} s={[ROOM.x1 - ROOM.x0 + 0.4, 0.24, 0.36]} m={m.gold} />
      <Box p={[COUNT_ROOM[0], COUNT_ROOM[1], ROOM.z0 + 0.03]} s={[3.0, 1.6, 0.05]} m={m.frame} /><mesh position={[COUNT_ROOM[0], COUNT_ROOM[1], ROOM.z0 + 0.07]} material={m.roomCount}><planeGeometry args={[2.8, 1.4]} /></mesh>
      <Box p={[POSTER[0], POSTER[1], ROOM.z0 + 0.03]} s={[1.5, 1.85, 0.05]} m={m.frame} /><mesh position={[POSTER[0], POSTER[1], ROOM.z0 + 0.07]} material={m.poster}><planeGeometry args={[1.35, 1.7]} /></mesh>
      {[[91.2, 4.0], [106.8, 4.0]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cyl p={[0, 0.25, 0]} r={0.28} rr={0.36} h={0.5} m={m.pot} /><Ball p={[0, 0.95, 0]} r={0.55} m={m.plant} /><Ball p={[0.2, 1.35, 0.1]} r={0.35} m={m.plant} /></group>)}
      <mesh position={[mcx, 0.012, mcz]} rotation={FLOOR} material={m.mapBase} receiveShadow><planeGeometry args={[MAP_W, MAP_H]} /></mesh>
      <mesh position={[mcx, 0.0, mcz]} rotation={FLOOR}><planeGeometry args={[MAP_W + 0.36, MAP_H + 0.36]} /><meshBasicMaterial color="#5a3420" toneMapped={false} /></mesh>
      {routeK > 0.005 && <mesh position={[mcx - MAP_W / 2 + MAP_W * routeK / 2, 0.02, mcz]} rotation={FLOOR} scale={[MAP_W * routeK, MAP_H, 1]} material={m.route} geometry={windowGeo(0, routeK, 0, 1)} />}
      {st.routeRed > 0.01 && <mesh position={[mcx, 0.024, mcz]} rotation={FLOOR} scale={[MAP_W, MAP_H, 1]} material={m.routeRed} geometry={windowGeo(0, 1, 0, 1)} />}
      {st.routeCrack > 0.01 && <mesh position={[mcx, 0.028, mcz - MAP_H / 2 + MAP_H * cl(st.routeCrack) / 2]} rotation={FLOOR} scale={[MAP_W, MAP_H * cl(st.routeCrack), 1]} material={m.routeCrack} geometry={windowGeo(0, 1, 0, cl(st.routeCrack))} />}
      {st.apPulse > 0.01 && (() => { const p = mapPt(AP_UV[0], AP_UV[1], 0.03); return <mesh position={p} rotation={FLOOR} scale={1 + 0.4 * Math.sin(f * 0.35)} material={m.pulse}><circleGeometry args={[0.55, 32]} /></mesh>; })()}
    </group>

    {/* ===== ROAD across Java ===== */}
    <Plane p={[180, 0.001, 0]} s={[130, 50]} m={m.field} r={FLOOR} />
    <Plane p={[180, 0.006, -12]} s={[130, 16]} m={m.paddy} r={FLOOR} />
    <Plane p={[180, 0.01, ROAD_Z]} s={[130, 3.8]} m={m.road} r={FLOOR} />
    {[[140, -60, 28, 26], [175, -70, 34, 32], [210, -62, 26, 24], [235, -75, 30, 28], [125, -75, 24, 20]].map(([x, z, r, h], i) => <group key={i} position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]} material={m.volc[i % 3]}><coneGeometry args={[r, h, 9]} /></mesh><mesh position={[0, h * 0.86, 0]} material={m.snowcap}><coneGeometry args={[r * 0.28, h * 0.28, 9]} /></mesh></group>)}
    {[[128, 9], [137, -4], [150, 9.5], [158, -3.5], [172, 10], [184, -4], [196, 9], [207, -3.8], [220, 10], [232, -4]].map(([x, z], i) => <Palm key={i} m={m} p={[x, 0, z]} h={4.2} lean={i % 2 ? 0.1 : -0.1} />)}
    <Sign p={KM_SIGN} w={2.6} h={1.3} y={2.0} m={m.kmSign} pole={m.dart} />
    <group rotation={[0, 0, 0]}><Truck m={m} p={[st.truckX, 0, TRUCK_Z]} f={f} sweat={false} /></group>

    {/* ===== SAVANA (Alas Purwo, Sadengan) ===== */}
    <Plane p={[297, 0.002, -5]} s={[80, 70]} m={m.savGrass} r={FLOOR} />
    {[[270, -38, 14, 9], [286, -44, 18, 12], [306, -40, 16, 10], [324, -46, 20, 13], [338, -36, 12, 8], [258, -30, 10, 7]].map(([x, z, r, h], i) => <group key={i} position={[x, 0, z]}>
      <mesh position={[0, 0, 0]} scale={[1, h / r, 0.7]} material={i % 2 ? m.karst : m.karst2}><sphereGeometry args={[r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh position={[r * 0.5, 0, 2]} scale={[1, 1.3, 0.8]} material={m.acacia}><sphereGeometry args={[r * 0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh></group>)}
    {[[266, -12], [279, -18], [292, -14], [318, -16], [328, -8], [262, 8], [326, 9]].map(([x, z], i) => <Acacia key={i} m={m} p={[x, 0, z]} s={1 + (i % 3) * 0.2} />)}
    <group position={TOWER}>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Box key={i} p={[x, 2.4, z]} s={[0.22, 4.8, 0.22]} m={m.wood} />)}
      <Box p={[0, 4.9, 0]} s={[2.8, 0.2, 2.8]} m={m.wood} /><Box p={[0, 5.5, 1.35]} s={[2.8, 1.0, 0.08]} m={m.wood} /><mesh position={[0, 7.0, 0]} rotation={[0, Math.PI / 4, 0]} material={m.pot}><coneGeometry args={[2.4, 1.4, 4]} /></mesh>
      {[0, 1, 2, 3].map((k) => <Box key={k} p={[0, 0.6 + k * 1.1, 1.5 + 0.2 * k]} s={[0.9, 0.08, 0.3]} m={m.wood} r={[0.4, 0, 0]} />)}
    </group>
    <Sign p={AP_SIGN} w={2.6} h={1.3} y={1.7} m={m.apSign} pole={m.wood} />
    <Sign p={AP_RAIN} w={1.5} h={1.5} y={1.55} m={m.apRain} pole={m.wood} pop={st.apBoard} />
    <mesh position={[DRY_POND[0], 0.01, DRY_POND[2]]} rotation={FLOOR} scale={[1.4, 1, 1]} material={m.cracked} receiveShadow><circleGeometry args={[2.6, 40]} /></mesh>
    {st.pond > 0.01 && <mesh position={[DRY_POND[0], 0.02 + 0.03 * st.pond, DRY_POND[2]]} rotation={FLOOR} scale={[1.4 * st.pond, st.pond, 1]} material={m.water}><circleGeometry args={[2.5, 40]} /></mesh>}
    {st.plant > 0.01 && [[307.5, 6.6], [309.5, 7.4], [314.5, 7.2], [316.8, 6.2], [318, 3.4]].map(([x, z], i) => <group key={i} position={[x, 0, z]} scale={cl(st.plant * 1.3 - i * 0.08)}>
      <Cyl p={[0, 0.3, 0]} r={0.05} h={0.6} m={m.trunk} /><Ball p={[0, 0.72, 0]} r={0.32} m={m.canopy[i % 4]} /></group>)}
    {st.check > 0.001 && <group><Sign p={CHECK_BOARD} w={1.4} h={1.4} y={1.5} m={m.checkBoard} pole={m.wood} pop={cl(st.check * 3)} />
      {st.check > 0.34 && <mesh position={[CHECK_BOARD[0] + 0.25, 1.4, CHECK_BOARD[2] + 0.04]} scale={cl((st.check - 0.34) * 3)} material={m.check}><planeGeometry args={[1.3, 1.3]} /></mesh>}</group>}

    {/* ===== animals + germs ===== */}
    {st.rhinos.map((r, i) => <Rhino key={i} m={m} r={r} f={f + i * 13} />)}
    {st.beasts.map((b, i) => <Beast key={i} m={m} b={b} f={f + i * 17} />)}
    {st.germs.map((p, i) => <group key={i} position={p}><Ball p={[0, 0, 0]} r={0.16} m={i % 2 ? m.germ : m.germ2} />
      {[0.06, -0.06].map((x) => <Ball key={x} p={[x, 0.04, 0.13]} r={0.035} m={m.eyeW} />)}
      {Array.from({length: 6}).map((_, k) => <Ball key={'s' + k} p={[Math.cos(k + f * 0.05) * 0.2, Math.sin(k * 1.7) * 0.2, Math.sin(k + f * 0.05) * 0.2]} r={0.045} m={i % 2 ? m.germ : m.germ2} />)}</group>)}
  </>);
};

/** solids x0 x1 y0 y1 z0 z1 name (static set pieces only; animals move per beat and are framed through props) */
type B = [number, number, number, number, number, number, string];
export function badakSolids(): B[] {
  return [
    ...JUNGLE_TREES.map(([x, z, s], i): B => [x - 0.35 * s, x + 0.35 * s, 0, 4.8 * s, z - 0.35 * s, z + 0.35 * s, `tree ${i}`]),
    [ROOM.x0 - 0.2, ROOM.x1 + 0.2, -0.2, ROOM.h, ROOM.z0 - 0.2, ROOM.z0 + 0.02, 'room wall back'],
    [ROOM.x0 - 0.2, ROOM.x0 + 0.02, -0.2, ROOM.h, ROOM.z0, ROOM.z1, 'room wall left'], [ROOM.x1 - 0.02, ROOM.x1 + 0.2, -0.2, ROOM.h, ROOM.z0, ROOM.z1, 'room wall right'],
    [TOWER[0] - 1.2, TOWER[0] + 1.2, 0, 7.6, TOWER[2] - 1.2, TOWER[2] + 1.2, 'tower'],
  ];
}
export const badakLogicSolids = (): B[] => [...badakSolids()];
