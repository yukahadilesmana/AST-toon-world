// ENGINE kit "bertamu": a floor-seated (lesehan) podcast studio for FOUR hosts + the house front of the story they tell
// (made for "Kakatua", 2026-12-20). One kit, rooms far apart on x:
//   STUDIO (x -5..5)    four hosts sit cross-legged on a big red kilim rug: teal acoustic-foam back wall framed by warm terracotta
//                       walls with honey slats, honey plank floor, a low side table with tea glasses, floor lamp, plants, a red ON AIR sign
//   RUMAH  (x 20..30)   a small house front on a sunny terrace: turquoise wall, white trim, a terracotta roof edge, a wooden front
//                       door that swings open inward (st.door 0..1) onto a warm yellow front room, a jalousie window with curtains,
//                       red-and-cream terrace tiles, a doormat, potted plants, a wall lamp, a house number, a painted sky
//   KAKATUA             a sulphur-crested cockatoo (white plumage, yellow crest that rises, black hooked beak, pale eye ring, grey
//                       feet) on a wooden T perch; head bob / tilt, beak open, wing flap, crest come in KakatuaP
// Ground y = 0, back walls at -z, the camera side is +z. All story state comes in BertamuState (pure function of the frame).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';
import {cv, tx, INK, rrect, fitFont, outlined, ink, drawLeaf, drawGlow, Box, Cyl, Plane} from '../studio/studio';

export type BRoom = 'studio' | 'rumah';
export type KakatuaP = {p: V3; ry?: number; s?: number; crest?: number; beak?: number; bob?: number; tilt?: number; flap?: number; perch?: boolean};
export type BertamuState = {room: BRoom; door: number; bird: KakatuaP | null};
export const BERTAMU0 = (room: BRoom): BertamuState => ({room, door: 0, bird: null});

// ---------- layout ----------
export const STUDIO = {x0: -6, x1: 6, z0: -2.4, h: 4.6, d: 18};   // deep + tall so a 9:16 wide shot of the whole row stays inside the room
/** the four seats on the rug, left to right (A B C D) */
export const SEATS: V3[] = [[-1.25, 0, -0.8], [-0.42, 0, -0.95], [0.42, 0, -0.95], [1.25, 0, -0.8]];   // shoulder to shoulder, a shallow arc
/** low side table right of the row (tea glasses; the cockatoo lands here at the end) and the spot on its top */
export const SIDE_TABLE: V3 = [2.55, 0, -0.9];
export const TABLE_TOP: V3 = [SIDE_TABLE[0] + 0.24, 0.33, SIDE_TABLE[2]];   // right end, clear of the glasses
export const RUMAH = {x0: 20, x1: 30, wallZ: -2.0, h: 3.0};
export const DOOR = {x: 25, w: 0.96, h: 2.1};                 // door centre x; hinge on its left edge
export const PERCH: V3 = [25.05, 0, -2.75];                    // the cockatoo's perch, just behind the door
export const GUEST: V3[] = [[26.15, 0, -1.25], [27.0, 0, -0.95]];   // where the guests stand on the terrace

let seed = 41; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// ---------- textures ----------
function drawFoam() { const [c, g] = cv(512, 512); g.fillStyle = '#167a7e'; g.fillRect(0, 0, 512, 512);
  const n = 4, s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * s, y = j * s, vert = (i + j) % 2 === 0;
    g.fillStyle = '#1f9a9c'; g.fillRect(x + 6, y + 6, s - 12, s - 12);
    g.strokeStyle = 'rgba(8,50,56,.55)'; g.lineWidth = 5;
    for (let k = 1; k < 5; k++) { g.beginPath(); if (vert) { g.moveTo(x + 6 + k * (s - 12) / 5, y + 10); g.lineTo(x + 6 + k * (s - 12) / 5, y + s - 10); } else { g.moveTo(x + 10, y + 6 + k * (s - 12) / 5); g.lineTo(x + s - 10, y + 6 + k * (s - 12) / 5); } g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 6, y + 6, s - 12, 10); }
  return c; }
function drawSlats() { const [c, g] = cv(256, 256); g.fillStyle = '#d0672f'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = '#e8a050'; g.fillRect(x + 4, 0, 20, 256); g.fillStyle = 'rgba(120,60,20,.3)'; g.fillRect(x + 22, 0, 3, 256); }
  return c; }
function drawPlanks() { const [c, g] = cv(512, 512); g.fillStyle = '#d89a58'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { g.fillStyle = y % 128 ? '#cf8f4c' : '#dea264'; g.fillRect(0, y, 512, 62); g.fillStyle = 'rgba(110,60,20,.35)'; g.fillRect(0, y + 62, 512, 2);
    const off = (y / 64) % 2 ? 170 : 340; g.fillRect(off, y, 2, 62); }
  for (let k = 0; k < 220; k++) { g.fillStyle = 'rgba(140,80,30,.18)'; g.fillRect(rnd() * 512, rnd() * 512, 22, 2); }
  return c; }
function drawRug() { const [c, g] = cv(1024, 448); g.fillStyle = '#c8322a'; g.fillRect(0, 0, 1024, 448);
  g.fillStyle = '#f2b234'; g.fillRect(18, 18, 988, 412); g.fillStyle = '#b0261f'; g.fillRect(40, 40, 944, 368);
  g.fillStyle = '#1f6f8a'; g.fillRect(56, 56, 912, 336); g.fillStyle = '#c8322a'; g.fillRect(70, 70, 884, 308);
  for (let i = 0; i < 6; i++) { const x = 150 + i * 145, y = 224;   // big medallion diamonds
    g.beginPath(); g.moveTo(x, y - 110); g.lineTo(x + 62, y); g.lineTo(x, y + 110); g.lineTo(x - 62, y); g.closePath(); g.fillStyle = i % 2 ? '#f2b234' : '#f6ecd6'; g.fill();
    g.beginPath(); g.moveTo(x, y - 60); g.lineTo(x + 34, y); g.lineTo(x, y + 60); g.lineTo(x - 34, y); g.closePath(); g.fillStyle = '#1f6f8a'; g.fill();
    g.beginPath(); g.arc(x, y, 12, 0, 7); g.fillStyle = '#f6ecd6'; g.fill(); }
  g.fillStyle = '#f6ecd6'; for (let x = 30; x < 1000; x += 26) { g.beginPath(); g.moveTo(x, 18); g.lineTo(x + 13, 34); g.lineTo(x + 26, 18); g.fill(); g.beginPath(); g.moveTo(x, 430); g.lineTo(x + 13, 414); g.lineTo(x + 26, 430); g.fill(); }
  return c; }
function drawOnAir() { const [c, g] = cv(512, 200); rrect(g, 10, 10, 492, 180, 40); g.fillStyle = '#3a0a10'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#ff4a4a'; g.stroke();
  g.shadowColor = '#ff3a3a'; g.shadowBlur = 24; outlined(g, 'ON AIR', 256, 104, 112, '#ffd6d6', '#ff2a2a', 0.06); return c; }
function drawHouseWall() { const [c, g] = cv(512, 512); g.fillStyle = '#2fb3a6'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 0; y < 512; y += 64) g.fillRect(0, y, 512, 3);
  for (let k = 0; k < 120; k++) { g.fillStyle = 'rgba(10,80,80,.10)'; g.fillRect(rnd() * 512, rnd() * 512, 6, 6); } return c; }
function drawDoor() { const [c, g] = cv(480, 1050); g.fillStyle = '#a24a24'; g.fillRect(0, 0, 480, 1050);
  g.fillStyle = '#8a3a1a'; for (const [x, y, w, h] of [[50, 60, 160, 400], [270, 60, 160, 400], [50, 560, 160, 420], [270, 560, 160, 420]]) { g.fillRect(x, y, w, h);
    g.strokeStyle = '#c86a3a'; g.lineWidth = 8; g.strokeRect(x + 10, y + 10, w - 20, h - 20); }
  g.strokeStyle = 'rgba(60,20,8,.35)'; g.lineWidth = 3; for (let x = 20; x < 480; x += 46) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8, 1050); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 470, 1040); return c; }
function drawInside() { const [c, g] = cv(512, 512); g.fillStyle = '#ffcf4a'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#f2a830'; g.fillRect(0, 360, 512, 152); g.fillStyle = '#ffffff'; g.fillRect(0, 352, 512, 10);
  rrect(g, 300, 90, 150, 120, 8); g.fillStyle = '#7a4a26'; g.fill(); g.fillStyle = '#9fd8f0'; g.fillRect(314, 104, 122, 92);
  g.fillStyle = '#4fb06a'; g.beginPath(); g.moveTo(314, 196); g.lineTo(360, 140); g.lineTo(400, 180); g.lineTo(436, 150); g.lineTo(436, 196); g.fill(); return c; }
function drawTiles() { const [c, g] = cv(256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#d8452f' : '#f8ead0'; g.fillRect(i * 64, j * 64, 64, 64); }
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } return c; }
function drawWindow() { const [c, g] = cv(512, 420); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 420); g.fillStyle = '#9fdcf6'; g.fillRect(28, 28, 456, 364);
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(80, 28); g.lineTo(170, 28); g.lineTo(90, 392); g.lineTo(28, 392); g.closePath(); g.fill();
  g.fillStyle = '#ff6f91'; g.beginPath(); g.moveTo(28, 28); g.quadraticCurveTo(120, 200, 70, 392); g.lineTo(28, 392); g.fill(); g.beginPath(); g.moveTo(484, 28); g.quadraticCurveTo(392, 200, 442, 392); g.lineTo(484, 392); g.fill();
  g.fillStyle = '#ffffff'; g.fillRect(246, 28, 20, 364); for (let y = 60; y < 392; y += 34) g.fillRect(28, y, 456, 5);
  g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 504, 412); return c; }
function drawSky() { const [c, g] = cv(1024, 512); const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, '#3a9ef0'); v.addColorStop(1, '#bfe6ff'); g.fillStyle = v; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#ffffff'; for (const [x, y, r] of [[160, 140, 50], [220, 120, 64], [290, 146, 46], [700, 90, 44], [760, 76, 58], [826, 96, 40]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return c; }
function drawPlate(t: string, bg: string, fg: string, w = 420, h = 180) { const [c, g] = cv(w, h); rrect(g, 8, 8, w - 16, h - 16, 26); g.fillStyle = bg; g.fill(); ink(g, 9);
  outlined(g, t, w / 2, h / 2 + 4, fitFont(g, t, h * 0.56, w - 60), fg, INK, 0.08); return c; }
function drawMat() { const [c, g] = cv(512, 256); rrect(g, 8, 8, 496, 240, 30); g.fillStyle = '#7a4a26'; g.fill(); ink(g, 8);
  g.strokeStyle = '#c8914a'; g.lineWidth = 10; for (let x = 40; x < 480; x += 28) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x, 226); g.stroke(); } return c; }

// ---------- materials ----------
export type BertamuMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const glowT = tx(drawGlow());
  const add = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({color: c, map: glowT, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const shadeT = (() => { const [c, g] = cv(4, 128); const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, 'rgba(20,10,30,.5)'); v.addColorStop(1, 'rgba(20,10,30,0)'); g.fillStyle = v; g.fillRect(0, 0, 4, 128); return clamp(c); })();
  return {
    shade: new THREE.MeshBasicMaterial({map: shadeT, transparent: true, depthWrite: false, toneMapped: false, fog: false}), glow: add('#ffcf8a', 0.45), redGlow: add('#ff4a4a', 0.35),
    // studio
    foam: toon({map: tx(drawFoam(), 5, 2.3)}), slats: toon({map: tx(drawSlats(), 3, 2.1)}), slatsSide: toon({map: tx(drawSlats(), 9, 2.1)}), planks: toon({map: tx(drawPlanks(), 4, 3)}), rug: toon({map: clamp(drawRug())}),
    trim: toon({color: '#f2b234'}), onAir: basic({map: clamp(drawOnAir())}), table: toon({color: '#e8a050'}), tableLeg: toon({color: '#7a4a26'}),
    glass: toon({color: '#c8743a'}), saucer: toon({color: '#f8f6f0'}), lampPole: toon({color: '#2a2630'}), lampShade: toon({color: '#ffe8b0'}), lampBulb: basic({color: '#fff4d0'}),
    pot: toon({color: '#e8783a'}), pot2: toon({color: '#2f6fd0'}), leaf: toon({map: tx(drawLeaf()), alphaTest: 0.5, side: THREE.DoubleSide}), ceilDark: toon({color: '#123c40'}),
    // rumah
    houseWall: toon({map: tx(drawHouseWall(), 4, 1.5)}), white: toon({color: '#fbfaf6'}), roof: toon({color: '#c8502a'}), roofDark: toon({color: '#8a3418'}),
    door: toon({map: clamp(drawDoor())}), doorBack: toon({color: '#8a3a1a'}), knob: toon({color: '#f2c94c'}), inside: toon({map: clamp(drawInside())}), insideSide: toon({color: '#f2b234'}),
    insideFloor: toon({color: '#e8d2a8'}), tiles: toon({map: tx(drawTiles(), 6, 2.5)}), window: toon({map: clamp(drawWindow())}), sky: basic({map: clamp(drawSky())}),
    grass: toon({color: '#58c060'}), hedge: toon({color: '#2f9a4a'}), mat: toon({map: clamp(drawMat())}), lamp: toon({color: '#fff2c0'}), num: basic({map: clamp(drawPlate('No. 7', '#ffffff', '#1f6fd0'))}),
    step: toon({color: '#d8d2c4'}),
    // kakatua
    plume: toon({color: '#fbfbf7'}), plumeTint: toon({color: '#f6efc8'}), crest: toon({color: '#f6cf2a'}), beak: toon({color: '#2a2a30'}), eye: basic({color: '#141018'}),
    eyeRing: toon({color: '#dfeaf2'}), feet: toon({color: '#8a8a92'}), perchWood: toon({color: '#9a6232'}), perchBase: toon({color: '#5a3a1e'}), eyeHi: basic({color: '#ffffff'}),
  };
}
export const useBertamuMats = () => useMemo(() => makeMats(), []);

// ---------- pieces ----------
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const PlantPot: React.FC<{m: BertamuMats; p: V3; big?: boolean}> = ({m, p, big}) => { const k = big ? 1.4 : 1; return (<group position={p} scale={k}>
  <Cyl p={[0, 0.2, 0]} r={0.2} rr={0.26} h={0.4} m={big ? m.pot2 : m.pot} />
  {Array.from({length: 9}, (_, i) => { const a = i * 2.39; return <mesh key={i} position={[Math.cos(a) * 0.2, 0.75 + (i % 3) * 0.14, Math.sin(a) * 0.2]} rotation={[-0.4, a, 0.3]} material={m.leaf} castShadow><planeGeometry args={[0.55, 0.38]} /></mesh>; })}
</group>); };

/** the sulphur-crested cockatoo (about 0.5 m tall standing), feet at the local origin, facing +z */
// ---------- the cockatoo (kakatua jambul kuning): flat ink cards like the cast, profile facing +x ----------
type G2 = CanvasRenderingContext2D;
type BCardT = {tex: THREE.Texture; w: number; h: number; ax: number; ay: number; mat: THREE.Material};
const BC = new Map<string, BCardT>();
const BIRD_INK = 0.0068, BPPM = 2400;
const C_WHITE = '#fbfbf8', C_SHADE = '#d8d0e2', C_CREST = '#ffd21a', C_CREST2 = '#f2a812', C_BEAK = '#1d1c22', C_RING = '#dbe8f4', C_FEET = '#7f7c88', C_TINT = '#f7e7a0';
/** a card: w x h metres, pivot (ax, ay) from its top-left; draw() works in metres, x right, y DOWN, origin at the pivot */
function bcard(key: string, w: number, h: number, ax: number, ay: number, draw: (g: G2) => void, flat = true): BCardT {
  const hit = BC.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = Math.ceil(w * BPPM); c.height = Math.ceil(h * BPPM);
  const g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; g.translate(ax * BPPM, ay * BPPM); g.scale(BPPM, BPPM); draw(g);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({map: tex, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: !flat});
  const o = {tex, w, h, ax, ay, mat}; BC.set(key, o); return o;
}
const fillInk = (g: G2, col: string, w = BIRD_INK) => { g.fillStyle = col; g.fill(); g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
/** single lilac cel band on the side away from the light (multiply, clipped to the shape) */
const band = (g: G2, path: () => void, dx: number, dy: number, col = C_SHADE) => { g.save(); g.beginPath(); path(); g.clip();
  g.globalCompositeOperation = 'multiply'; g.beginPath(); path(); g.translate(dx, dy); path(); g.translate(-dx, -dy); g.fillStyle = col; g.fill('evenodd'); g.restore(); };
const bodyPath = (g: G2) => { g.moveTo(-0.035, -0.275); g.bezierCurveTo(-0.092, -0.225, -0.098, -0.1, -0.062, -0.045); g.bezierCurveTo(-0.032, -0.008, 0.032, -0.012, 0.062, -0.058);
  g.bezierCurveTo(0.097, -0.11, 0.092, -0.222, 0.05, -0.272); g.closePath(); };
const wingPath = (g: G2) => { g.moveTo(0.028, 0.0); g.bezierCurveTo(0.056, 0.06, 0.036, 0.15, -0.018, 0.2); g.lineTo(-0.068, 0.222); g.bezierCurveTo(-0.064, 0.12, -0.054, 0.04, -0.024, -0.012); g.closePath(); };
const headPath = (g: G2) => g.ellipse(0.01, -0.062, 0.073, 0.069, 0, 0, Math.PI * 2);
const featherPath = (g: G2, L: number) => { g.moveTo(-0.009, 0); g.bezierCurveTo(-0.016, -L * 0.5, -0.006, -L * 0.88, 0.014, -L); g.bezierCurveTo(0.007, -L * 0.78, 0.013, -L * 0.42, 0.009, 0); g.closePath(); };
const upperBeak = (g: G2) => { g.moveTo(0, -0.027); g.bezierCurveTo(0.032, -0.036, 0.058, -0.012, 0.052, 0.024); g.bezierCurveTo(0.05, 0.038, 0.041, 0.045, 0.034, 0.038);
  g.bezierCurveTo(0.036, 0.02, 0.022, 0.008, 0, 0.01); g.closePath(); };
const lowerBeak = (g: G2) => { g.moveTo(0, 0); g.bezierCurveTo(0.013, -0.004, 0.027, 0.0, 0.031, 0.009); g.bezierCurveTo(0.025, 0.025, 0.009, 0.027, 0, 0.019); g.closePath(); };
const birdCards = () => ({
  body: bcard('kk:body', 0.24, 0.32, 0.12, 0.31, (g) => { g.beginPath(); bodyPath(g); g.fillStyle = C_WHITE; g.fill(); band(g, () => bodyPath(g), 0.022, -0.012);
    g.beginPath(); bodyPath(g); g.lineWidth = BIRD_INK; g.strokeStyle = INK; g.stroke();
    g.lineWidth = BIRD_INK * 0.45; g.strokeStyle = 'rgba(36,23,38,.5)'; for (const [x, y] of [[0.05, -0.16], [0.058, -0.12], [0.05, -0.085]]) { g.beginPath(); g.arc(x, y, 0.018, 2.0, 3.0); g.stroke(); } }),
  tail: bcard('kk:tail', 0.15, 0.24, 0.1, 0.02, (g) => { for (const k of [-1, 1, 0]) { g.save(); g.rotate(0.32 + 0.16 * k);
    g.beginPath(); g.ellipse(0, 0.095, 0.024, 0.095, 0, 0, Math.PI * 2); fillInk(g, C_WHITE);
    g.beginPath(); g.ellipse(0.004, 0.11, 0.009, 0.06, 0, 0, Math.PI * 2); g.fillStyle = C_TINT; g.fill(); g.restore(); } }),
  wing: bcard('kk:wing', 0.17, 0.26, 0.1, 0.03, (g) => { g.beginPath(); wingPath(g); g.fillStyle = C_WHITE; g.fill();
    g.save(); g.beginPath(); wingPath(g); g.clip(); g.fillStyle = C_TINT; g.beginPath(); g.ellipse(-0.045, 0.17, 0.03, 0.08, 0.35, 0, Math.PI * 2); g.fill(); g.restore();
    band(g, () => wingPath(g), -0.014, -0.01); g.beginPath(); wingPath(g); g.lineWidth = BIRD_INK; g.strokeStyle = INK; g.stroke();
    g.lineWidth = BIRD_INK * 0.5; g.strokeStyle = 'rgba(36,23,38,.65)';
    for (const [x0, y0, x1, y1] of [[0.02, 0.1, -0.04, 0.12], [0.012, 0.135, -0.05, 0.16], [0.0, 0.165, -0.058, 0.192]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y1 + 0.012, x1, y1); g.stroke(); } }),
  wingFar: bcard('kk:wingFar', 0.17, 0.26, 0.1, 0.03, (g) => { g.beginPath(); wingPath(g); fillInk(g, '#e4dfe8'); }),
  feet: bcard('kk:feet', 0.12, 0.09, 0.05, 0.055, (g) => { for (const x of [-0.016, 0.026]) for (const [w, col] of [[0.013 + BIRD_INK * 2, INK], [0.013, C_FEET]] as [number, string][]) {
    g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(x, -0.04); g.lineTo(x, -0.006); g.quadraticCurveTo(x + 0.02, -0.01, x + 0.024, 0.018); g.stroke();
    g.beginPath(); g.moveTo(x, -0.006); g.quadraticCurveTo(x - 0.016, -0.008, x - 0.018, 0.016); g.stroke(); } }, false),
  head: bcard('kk:head', 0.17, 0.17, 0.08, 0.15, (g) => { g.beginPath(); headPath(g); g.fillStyle = C_WHITE; g.fill(); band(g, () => headPath(g), 0.014, -0.01);
    g.beginPath(); g.ellipse(-0.006, -0.04, 0.019, 0.014, -0.3, 0, Math.PI * 2); g.fillStyle = '#fcf1b8'; g.fill();   // faint yellow ear patch
    g.beginPath(); headPath(g); g.lineWidth = BIRD_INK; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.arc(0.036, -0.074, 0.018, 0, Math.PI * 2); g.fillStyle = C_RING; g.fill(); g.lineWidth = BIRD_INK * 0.55; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.arc(0.037, -0.074, 0.0115, 0, Math.PI * 2); g.fillStyle = '#100c14'; g.fill();
    g.beginPath(); g.arc(0.041, -0.079, 0.0038, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill(); }),
  feather: bcard('kk:feather', 0.07, 0.2, 0.035, 0.18 + 0.01, (g) => { const L = 0.17; g.beginPath(); featherPath(g, L); fillInk(g, C_CREST, BIRD_INK * 0.85);
    g.beginPath(); g.moveTo(0, -0.004); g.bezierCurveTo(-0.004, -L * 0.5, 0.0, -L * 0.8, 0.01, -L * 0.95); g.lineWidth = BIRD_INK * 0.6; g.strokeStyle = C_CREST2; g.stroke(); }),
  beakU: bcard('kk:beakU', 0.08, 0.1, 0.012, 0.048, (g) => { g.beginPath(); upperBeak(g); fillInk(g, C_BEAK, BIRD_INK * 0.8);
    g.beginPath(); g.moveTo(0.012, -0.02); g.quadraticCurveTo(0.036, -0.022, 0.044, -0.002); g.lineWidth = 0.0035; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke(); }),
  beakL: bcard('kk:beakL', 0.05, 0.045, 0.01, 0.012, (g) => { g.beginPath(); lowerBeak(g); fillInk(g, '#2a2830', BIRD_INK * 0.8); }),
});
type BirdCards = ReturnType<typeof birdCards>;
let BIRD: BirdCards | null = null;
/** a card placed so that its pivot sits at (x, y, z) of the parent */
const BCard: React.FC<{c: BCardT; x?: number; y?: number; z?: number; sy?: number}> = ({c, x = 0, y = 0, z = 0, sy = 1}) =>
  <mesh material={c.mat} position={[c.w / 2 - c.ax + x, (c.ay - c.h / 2) * sy + y, z]} scale={[c.w, c.h * sy, 1]}><planeGeometry args={[1, 1]} /></mesh>;
/** kakatua jambul kuning: white, a tall yellow crest that fans up and forward, a big black hooked beak, black eye in a pale ring.
 *  The cards turn to the camera (yaw); ry < 0 faces screen-left. crest 0 = laid back .. 1 = fanned; beak opens; flap lifts the wings. */
export const Kakatua: React.FC<{m: BertamuMats; b: KakatuaP; f: number; cam?: THREE.Vector3}> = ({m, b, f, cam}) => {
  const K = (BIRD ??= birdCards());
  const crest = b.crest ?? 0.3, beak = b.beak ?? 0, bob = b.bob ?? 0, tilt = b.tilt ?? 0, flap = b.flap ?? 0, s = b.s ?? 1, dir = (b.ry ?? 0) < 0 ? -1 : 1;
  const onPerch = b.perch !== false, base: V3 = [b.p[0], b.p[1] + (onPerch ? 1.24 : 0), b.p[2]];
  const yaw = cam ? Math.atan2(cam.x - base[0], cam.z - base[2]) : 0;
  const breathe = 1 + 0.012 * Math.sin(f * 0.18), wingA = -(0.05 + flap * (1.9 + 0.35 * Math.sin(f * 1.3)));
  return (<group>
    {onPerch && <group position={b.p}>
      <Cyl p={[0, 0.03, 0]} r={0.22} rr={0.24} h={0.06} m={m.perchBase} seg={18} />
      <Cyl p={[0, 0.62, 0]} r={0.025} h={1.2} m={m.perchWood} seg={10} />
      <mesh position={[0, 1.22, 0]} rotation={[0, yaw, Math.PI / 2]} material={m.perchWood} castShadow><cylinderGeometry args={[0.022, 0.022, 0.5, 10]} /></mesh>
    </group>}
    <group position={base} rotation={[0, yaw, 0]} scale={[dir * s, s, s]}>
      <BCard c={K.tail} x={-0.058} y={0.075} z={-0.03} />
      <group position={[-0.01, 0.245, -0.022]} rotation={[0, 0, wingA * 0.85 - 0.08]}><BCard c={K.wingFar} /></group>
      <group scale={[1, breathe, 1]}><BCard c={K.body} y={0.0} z={-0.012} /></group>
      <group position={[0.014, 0.268 + 0.012 * bob, 0.0]} rotation={[0, 0, tilt - 0.22 * bob]}>
        {Array.from({length: 6}, (_, i) => { const a = (1.3 + 0.07 * i) + ((0.85 - 0.28 * i) - (1.3 + 0.07 * i)) * crest, L = (0.62 + 0.07 * i) * (0.85 + 0.25 * crest);
          return <group key={i} position={[-0.012 + 0.006 * i, 0.112 - 0.004 * i, -0.008 + 0.0009 * i]} rotation={[0, 0, a]}><BCard c={K.feather} sy={L} /></group>; })}
        <BCard c={K.head} z={0.004} />
        <group position={[0.066, 0.046, 0.009]} rotation={[0, 0, beak * 0.12]}><BCard c={K.beakU} z={0.003} /></group>
        <group position={[0.07, 0.036, 0.009]} rotation={[0, 0, -beak * 0.6]}><BCard c={K.beakL} /></group>
      </group>
      <group position={[-0.015, 0.245, 0.016]} rotation={[0, 0, wingA]}><BCard c={K.wing} /></group>
      <BCard c={K.feet} z={0.03} />
    </group>
  </group>);
};

// ---------- STUDIO ----------
const Studio: React.FC<{m: BertamuMats; f: number}> = ({m, f}) => { const r = STUDIO, H = r.h, z0 = r.z0;
  return (<>
    <Plane p={[0, 0, z0 + r.d / 2]} s={[r.x1 - r.x0, r.d]} m={m.planks} r={FLOOR} />
    {/* back wall: teal foam panels in the middle, terracotta slat walls on both sides, a mustard trim line */}
    <Plane p={[0, H / 2, z0]} s={[6.2, H]} m={m.foam} />
    {[-1, 1].map((d) => <Plane key={d} p={[d * (3.1 + (r.x1 - 3.1) / 2), H / 2, z0]} s={[r.x1 - 3.1, H]} m={m.slats} />)}
    {[-1, 1].map((d) => <Box key={d} p={[d * 3.12, H / 2, z0 + 0.04]} s={[0.14, H, 0.08]} m={m.trim} />)}
    <Box p={[0, 0.06, z0 + 0.04]} s={[r.x1 - r.x0, 0.12, 0.1]} m={m.tableLeg} />
    <mesh position={[0, H - 0.7, z0 + 0.09]} material={m.shade}><planeGeometry args={[r.x1 - r.x0, 1.4]} /></mesh>
    {[-1, 1].map((d) => <Plane key={d} p={[d * r.x1, H / 2, z0 + r.d / 2]} s={[r.d, H]} m={m.slatsSide} r={[0, -d * Math.PI / 2, 0]} />)}
    <mesh position={[0, H, z0 + r.d / 2]} rotation={[Math.PI / 2, 0, 0]} material={m.ceilDark}><planeGeometry args={[r.x1 - r.x0, r.d]} /></mesh>
    {/* ON AIR sign + its red glow */}
    <mesh position={[1.75, 2.45, z0 + 0.1]} material={m.onAir}><planeGeometry args={[0.95, 0.37]} /></mesh>
    <mesh position={[1.75, 2.45, z0 + 0.12]} material={m.redGlow}><planeGeometry args={[1.8, 1.0]} /></mesh>
    {/* the rug the hosts sit on */}
    <mesh position={[0, 0.012, -0.55]} rotation={FLOOR} material={m.rug}><planeGeometry args={[5.4, 2.36]} /></mesh>
    {/* low side table with tea glasses (right), floor lamp (left), plants */}
    <group position={SIDE_TABLE}>
      <Box p={[0, 0.3, 0]} s={[0.9, 0.06, 0.55]} m={m.table} />
      {[[-0.38, -0.22], [0.38, -0.22], [-0.38, 0.22], [0.38, 0.22]].map(([x, z], i) => <Box key={i} p={[x, 0.135, z]} s={[0.05, 0.27, 0.05]} m={m.tableLeg} />)}
      {[[-0.32, 0.05], [-0.14, -0.08], [0.04, 0.06]].map(([x, z], i) => <group key={i} position={[x, 0.33, z]}><Cyl p={[0, 0.005, 0]} r={0.06} h={0.01} m={m.saucer} seg={16} /><Cyl p={[0, 0.06, 0]} r={0.032} rr={0.026} h={0.1} m={m.glass} seg={12} /></group>)}
    </group>
    <group position={[-2.55, 0, -1.65]}>
      <Cyl p={[0, 0.02, 0]} r={0.2} h={0.04} m={m.lampPole} seg={16} /><Cyl p={[0, 0.85, 0]} r={0.02} h={1.7} m={m.lampPole} seg={8} />
      <Cyl p={[0, 1.78, 0]} r={0.16} rr={0.26} h={0.32} m={m.lampShade} seg={18} />
      <mesh position={[0, 1.7, 0.2]} material={m.glow}><planeGeometry args={[1.6, 1.6]} /></mesh>
    </group>
    <PlantPot m={m} p={[-3.4, 0, -1.8]} big /><PlantPot m={m} p={[3.8, 0, -1.8]} big /><PlantPot m={m} p={[3.25, 0, -2.0]} />
  </>); };

// ---------- RUMAH ----------
const Rumah: React.FC<{m: BertamuMats; st: BertamuState}> = ({m, st}) => { const R = RUMAH, wz = R.wallZ, D = DOOR, dl = D.x - D.w / 2;
  const ang = -st.door * 1.75;   // swings inward (away from the camera), hinge on the left
  return (<>
    <mesh position={[25, 7, -16]} material={m.sky}><planeGeometry args={[46, 20]} /></mesh>
    <Plane p={[25, -0.005, 2]} s={[30, 16]} m={m.grass} r={FLOOR} />
    <Plane p={[25, 0.01, -0.1]} s={[9.6, 3.8]} m={m.tiles} r={FLOOR} />
    <Box p={[25, 0.05, 1.82]} s={[9.6, 0.1, 0.12]} m={m.step} />
    {/* façade with a door hole: four wall pieces around the opening */}
    <Plane p={[(R.x0 + dl - 0.06) / 2, R.h / 2, wz]} s={[dl - 0.06 - R.x0, R.h]} m={m.houseWall} />
    <Plane p={[(D.x + D.w / 2 + 0.06 + R.x1) / 2, R.h / 2, wz]} s={[R.x1 - (D.x + D.w / 2 + 0.06), R.h]} m={m.houseWall} />
    <Plane p={[D.x, (D.h + 0.06 + R.h) / 2, wz]} s={[D.w + 0.12, R.h - D.h - 0.06]} m={m.houseWall} />
    {/* white door frame */}
    <Box p={[dl - 0.06, D.h / 2, wz + 0.02]} s={[0.1, D.h + 0.1, 0.1]} m={m.white} />
    <Box p={[D.x + D.w / 2 + 0.06, D.h / 2, wz + 0.02]} s={[0.1, D.h + 0.1, 0.1]} m={m.white} />
    <Box p={[D.x, D.h + 0.07, wz + 0.022]} s={[D.w + 0.235, 0.1, 0.11]} m={m.white} />
    {/* the door on its hinge */}
    <group position={[dl, 0, wz - 0.03]} rotation={[0, ang, 0]}>
      <Box p={[D.w / 2, D.h / 2, -0.02]} s={[D.w, D.h, 0.045]} m={m.doorBack} />
      <mesh position={[D.w / 2, D.h / 2, 0.009]} material={m.door}><planeGeometry args={[D.w, D.h]} /></mesh>
      <mesh position={[D.w - 0.12, 1.02, 0.03]} material={m.knob}><sphereGeometry args={[0.04, 12, 10]} /></mesh>
    </group>
    {/* the front room behind the door: warm yellow walls, light floor */}
    <group>
      <mesh position={[D.x, 1.4, wz - 2.2]} material={m.inside}><planeGeometry args={[3.2, 2.8]} /></mesh>
      {[-1, 1].map((d) => <mesh key={d} position={[D.x + d * 1.6, 1.4, wz - 1.1]} rotation={[0, -d * Math.PI / 2, 0]} material={m.insideSide}><planeGeometry args={[2.2, 2.8]} /></mesh>)}
      <mesh position={[D.x, 0.004, wz - 1.1]} rotation={FLOOR} material={m.insideFloor}><planeGeometry args={[3.2, 2.2]} /></mesh>
      <mesh position={[D.x, 2.8, wz - 1.1]} rotation={[Math.PI / 2, 0, 0]} material={m.insideSide}><planeGeometry args={[3.2, 2.2]} /></mesh>
    </group>
    {/* roof edge, window, lamp, number, mat, plants, hedge */}
    <Box p={[25, R.h + 0.1, wz + 0.35]} s={[10.4, 0.2, 0.9]} m={m.roof} />
    <Box p={[25, R.h - 0.02, wz + 0.78]} s={[10.44, 0.14, 0.06]} m={m.roofDark} />
    <mesh position={[27.3, 1.55, wz + 0.02]} material={m.window}><planeGeometry args={[1.5, 1.23]} /></mesh>
    <mesh position={[22.6, 1.55, wz + 0.02]} material={m.window}><planeGeometry args={[1.5, 1.23]} /></mesh>
    <group position={[24.15, 2.05, wz + 0.06]}><Box p={[0, 0, 0]} s={[0.12, 0.2, 0.08]} m={m.white} /><mesh position={[0, 0, 0.05]} material={m.lamp}><sphereGeometry args={[0.07, 12, 10]} /></mesh>
      <mesh position={[0, 0, 0.1]} material={m.glow}><planeGeometry args={[0.8, 0.8]} /></mesh></group>
    <mesh position={[25.95, 2.05, wz + 0.03]} material={m.num}><planeGeometry args={[0.42, 0.18]} /></mesh>
    <mesh position={[D.x, 0.018, wz + 0.45]} rotation={FLOOR} material={m.mat}><planeGeometry args={[0.9, 0.45]} /></mesh>
    <PlantPot m={m} p={[23.7, 0, wz + 0.35]} /><PlantPot m={m} p={[26.55, 0, wz + 0.35]} big /><PlantPot m={m} p={[21.2, 0, wz + 0.4]} big />
    {[-1, 1].map((d) => <Box key={d} p={[25 + d * 6.6, 0.45, -1.0]} s={[3.2, 0.9, 0.9]} m={m.hedge} />)}
  </>); };

/** the current room + the cockatoo (only one room is drawn per frame) */
export const BertamuSet: React.FC<{m: BertamuMats; f: number; st: BertamuState; cam?: THREE.Vector3}> = ({m, f, st, cam}) => (<>
  {st.room === 'studio' && <Studio m={m} f={f} />}
  {st.room === 'rumah' && <Rumah m={m} st={st} />}
  {st.bird && <Kakatua m={m} b={st.bird} f={f} cam={cam} />}
</>);
/** practical lights per room (the engine adds the sun / sky / interior lamp) */
export const BertamuLights: React.FC<{room: BRoom}> = ({room}) => (<>
  {room === 'studio' && <>
    <pointLight position={[0, 2.6, 1.2]} intensity={8} distance={8} decay={1.3} color={'#fff2dc'} />
    <pointLight position={[-2.55, 1.7, -1.25]} intensity={5} distance={5} decay={1.4} color={'#ffcf8a'} />
    <pointLight position={[1.75, 2.3, -1.9]} intensity={2.5} distance={3} decay={1.5} color={'#ff6a6a'} />
  </>}
  {room === 'rumah' && <pointLight position={[25, 1.9, -3.2]} intensity={4} distance={4} decay={1.5} color={'#ffe2a0'} />}
</>);

/** solids x0 x1 y0 y1 z0 z1 name (camera / occlusion + logic) */
type B = [number, number, number, number, number, number, string];
export function bertamuSolids(): B[] {
  const S = STUDIO, R = RUMAH;
  return [
    [S.x0 - 0.2, S.x1 + 0.2, -0.2, S.h + 0.2, S.z0 - 0.2, S.z0 + 0.02, 'studio wall back'],
    [S.x0 - 0.2, S.x0 + 0.02, -0.2, S.h + 0.2, S.z0, S.z0 + S.d, 'studio wall left'], [S.x1 - 0.02, S.x1 + 0.2, -0.2, S.h + 0.2, S.z0, S.z0 + S.d, 'studio wall right'],
    [S.x0, S.x1, S.h - 0.02, S.h + 0.2, S.z0, S.z0 + S.d, 'studio ceiling'],
    [SIDE_TABLE[0] - 0.45, SIDE_TABLE[0] + 0.45, 0, 0.45, SIDE_TABLE[2] - 0.28, SIDE_TABLE[2] + 0.28, 'side table'], [-2.77, -2.33, 0, 1.95, -1.87, -1.43, 'floor lamp'],
    [R.x0, DOOR.x - DOOR.w / 2 - 0.1, 0, R.h + 0.2, R.wallZ - 0.1, R.wallZ + 0.08, 'house wall left'],
    [DOOR.x + DOOR.w / 2 + 0.1, R.x1, 0, R.h + 0.2, R.wallZ - 0.1, R.wallZ + 0.08, 'house wall right'],
    [R.x0 - 0.2, R.x1 + 0.2, R.h, R.h + 0.25, R.wallZ, R.wallZ + 0.8, 'roof edge'],
  ];
}
export const bertamuLogicSolids = (): B[] => bertamuSolids().filter((b) => !b[6].includes('ceiling') && b[6] !== 'roof edge');
