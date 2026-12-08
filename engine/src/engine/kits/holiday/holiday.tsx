// ENGINE kit "holiday": a travel story world in three places (made for the Dimas & Sinta reel, 2026-12-03). Every place is open toward +z (the camera side).
//   LIVING   living room, mustard wall, teal sofa, globe on a stand       x -6..6,      back wall z = 3
//   AIRPORT  airport souvenir shop, indigo wall, yellow shelves, globe     x -32..-20,   back wall z = 3
//   BEACH    tropical beach: sand z > 4, sea z < 4, hut with a PENUH sign, palms, ferry, fisherman's boat, fire, rain, rainbow, sunset sky (centre x = 27)
// Floors y = 0. All story state comes in HolidayState (a pure function of the frame, set in the story's stage.ts).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';

export type HolidayState = {
  globeSpin: number;      // radians of the living-room globe
  pin: number;            // 0..1 red pin popping onto the globe
  tickets: boolean;       // two boarding passes on the coffee table
  rain: number;           // 0..1 rain amount (streaks + grey sky)
  skySunset: number;      // 0..1 sunset sky weight
  sunH: number;           // 0 on the horizon .. 1 high
  sunVis: number;         // 0..1 sun disc opacity
  rainbow: number;        // 0..1
  ferry: number;          // 0 docked .. 1 far away (the last boat leaves)
  fishBoat: number;       // 0 far right .. 1 arrived at the shore
  fire: boolean;          // grill fire with a fish
  penuh: boolean;         // PENUH sign hanging on the hut
  heart: number;          // 0..1 big red heart popping over the couple (beach)
};
export const HOLIDAY0: HolidayState = {globeSpin: 0, pin: 0, tickets: true, rain: 0, skySunset: 0, sunH: 0.7, sunVis: 1, rainbow: 0, ferry: 0, fishBoat: 0, fire: false, penuh: true, heart: 0};

// ---------- canvas helpers ----------
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function drawSand() { const [c, g] = cv(256, 256); g.fillStyle = '#f3cf86'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,240,200,.35)' : 'rgba(190,130,60,.18)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
  g.strokeStyle = 'rgba(190,130,60,.16)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { const y = 20 + i * 42; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(70, y - 10, 150, y + 12, 256, y); g.stroke(); } return c; }
function drawSea() { const [c, g] = cv(256, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#1b8fc2'); v.addColorStop(1, '#27c3d0'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 6, x + 28, y); g.stroke(); } return c; }
function drawFoam() { const [c, g] = cv(256, 64); g.clearRect(0, 0, 256, 64); const v = g.createLinearGradient(0, 0, 0, 64); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(0.55, 'rgba(255,255,255,.95)'); v.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = v; g.fillRect(0, 0, 256, 64); return c; }
function drawWood(base: string, line: string) { const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = line;
  for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 3); for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(rnd() * 256, rnd() * 256, 18, 2); } return c; }
function drawWall(base: string, line: string) { const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.fillStyle = line; g.fillRect(0, 196, 256, 6); g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, 202, 256, 54); return c; }
function drawTiles(a: string, b: string) { const [c, g] = cv(256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 64, j * 64, 64, 64); } return c; }
/** vertical sky gradient for the upper half of a hemisphere dome (v 1 = zenith, 0.5 = horizon) */
function drawSky(top: string, mid: string, hor: string) { const [c, g] = cv(8, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, top); v.addColorStop(0.28, mid); v.addColorStop(0.5, hor); v.addColorStop(1, hor); g.fillStyle = v; g.fillRect(0, 0, 8, 256); return c; }
function drawGlow(col: string) { const [c, g] = cv(128, 128), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, col); r.addColorStop(0.3, col); r.addColorStop(0.34, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; }
function drawWindowSky() { const [c, g] = cv(256, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#48b4ee'); v.addColorStop(1, '#cdeefa'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#fff'; for (const [x, y, r] of [[60, 80, 26], [92, 76, 32], [128, 86, 24], [180, 150, 22], [208, 146, 28]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = '#5bb86a'; g.beginPath(); g.moveTo(0, 256); g.quadraticCurveTo(80, 190, 170, 214); g.lineTo(256, 200); g.lineTo(256, 256); g.fill();
  g.strokeStyle = '#7a4a2a'; g.lineWidth = 12; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); return c; }
function drawAirWindow() { const [c, g] = cv(512, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#5ec0f4'); v.addColorStop(1, '#dff3fb'); g.fillStyle = v; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#9aa6b4'; g.fillRect(0, 196, 512, 60); g.fillStyle = '#fff'; g.fillRect(150, 120, 190, 34); g.beginPath(); g.moveTo(340, 120); g.lineTo(380, 138); g.lineTo(340, 154); g.fill();
  g.fillStyle = '#e2312b'; g.fillRect(190, 112, 24, 22); g.fillRect(150, 134, 190, 6); g.fillStyle = '#4f7fb8'; for (let i = 0; i < 8; i++) g.fillRect(180 + i * 18, 128, 8, 8);
  g.fillStyle = '#e2312b'; g.beginPath(); g.moveTo(150, 120); g.lineTo(132, 88); g.lineTo(168, 120); g.fill();
  g.strokeStyle = '#2b3a78'; g.lineWidth = 14; g.strokeRect(0, 0, 512, 256); for (const x of [171, 342]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } return c; }
function drawSign(text: string, bg: string, fg: string, w = 512, h = 128, fs = 70) { const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = fg; g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); return c; }
function drawTicket() { const [c, g] = cv(256, 128); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ff7a3d'; g.fillRect(0, 0, 256, 34); g.fillStyle = '#fff'; g.font = `24px ${FONT}`; g.textAlign = 'left'; g.fillText('TIKET', 12, 26);
  g.fillStyle = INK; g.fillRect(14, 60, 140, 8); g.fillRect(14, 82, 100, 8); g.fillRect(14, 102, 120, 8); g.fillStyle = INK; for (let i = 0; i < 14; i++) g.fillRect(176 + i * 5, 52, i % 3 ? 2 : 4, 60); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, 250, 122); return c; }
function drawGlobe() { const [c, g] = cv(512, 256); g.fillStyle = '#1b86d6'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#4fb85a';
  const blob = (x: number, y: number, w: number, h: number) => { g.beginPath(); g.ellipse(x, y, w, h, 0.3, 0, 7); g.fill(); };
  blob(110, 90, 50, 34); blob(150, 150, 24, 36); blob(260, 80, 40, 26); blob(290, 140, 30, 40); blob(380, 70, 56, 30); blob(430, 170, 28, 18); blob(60, 170, 20, 14);
  g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 16); g.fillRect(0, 240, 512, 16); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } for (let y = 32; y < 256; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } return c; }
function drawCloud() { const [c, g] = cv(128, 64); g.fillStyle = '#fff'; for (const [x, y, r] of [[30, 38, 20], [56, 28, 24], [86, 36, 20], [64, 44, 22]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return c; }
function drawStripes() { const [c, g] = cv(128, 128); const cols = ['#e2312b', '#fff4d6']; for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % 2]; g.fillRect(i * 16, 0, 16, 128); } return c; }
function drawShade() { const [c, g] = cv(64, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(20,14,40,0.95)'); v.addColorStop(1, 'rgba(20,14,40,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 256); return c; }
function drawGlowPatch(col: string) { const [c, g] = cv(256, 256), r = g.createLinearGradient(0, 0, 256, 0); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(0.18, col); r.addColorStop(0.82, col); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.15, 'rgba(0,0,0,1)'); v.addColorStop(0.85, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = v; g.fillRect(0, 0, 256, 256); return c; }

// ---------- materials ----------
export type HolidayMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const sandT = tx(drawSand(), 40, 20), seaT = tx(drawSea(), 40, 24), foamT = tx(drawFoam(), 60, 1);
  const sky = (a: string, b: string, c: string, o: number) => basic({map: tx(drawSky(a, b, c)), side: THREE.BackSide, transparent: true, opacity: o, depthWrite: false});
  return {
    sandT, seaT, foamT,
    sand: toon({map: sandT}), sea: new THREE.MeshBasicMaterial({map: seaT, toneMapped: false}), foam: basic({map: foamT, transparent: true, depthWrite: false}),
    skyDay: sky('#2f9be6', '#74c6f2', '#d6f1fb', 1), skyRain: sky('#5d6f86', '#8d9db0', '#c3ccd6', 0), skySun: sky('#4b2f7a', '#e0627a', '#ffc06a', 0),
    sunGlow: basic({map: tx(drawGlow('#fff2b0')), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}),
    cloud: basic({map: tx(drawCloud()), transparent: true, depthWrite: false, opacity: 0.95}),
    rainbow: ['#e2312b', '#ff8a2a', '#ffd23a', '#4cbf5a', '#2f9be6', '#6a4bc4'].map((c) => basic({color: c, transparent: true, opacity: 0, depthWrite: false})),
    rain: new THREE.MeshBasicMaterial({color: '#d6e8ff', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, fog: false}),
    floorWood: toon({map: tx(drawWood('#c98a4a', '#9a5f2a'), 5, 4)}), wallLiving: toon({map: tx(drawWall('#ffb52e', '#b5651d'), 6, 1)}),
    floorTile: toon({map: tx(drawTiles('#f6f1e4', '#3f8fd0'), 6, 4)}), wallAir: toon({map: tx(drawWall('#4a5fd0', '#26338a'), 5, 1)}),
    ceil: toon({color: '#fbf3e0'}), shade: new THREE.MeshBasicMaterial({map: tx(drawShade()), transparent: true, opacity: 0.55, depthWrite: false}),
    sunPatch: new THREE.MeshBasicMaterial({map: tx(drawGlowPatch('rgba(255,214,120,1)')), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false}),
    winSky: toon({map: tx(drawWindowSky())}), airWin: new THREE.MeshBasicMaterial({map: tx(drawAirWindow()), toneMapped: false}),
    sofa: toon({color: '#1fb3a8'}), sofaDark: toon({color: '#128880'}), rug: toon({color: '#e2543a'}), rugIn: toon({color: '#ffd23a'}), table: toon({color: '#8a4a2a'}),
    ticket: toon({map: tx(drawTicket())}), globe: toon({map: tx(drawGlobe())}), stand: toon({color: '#6a3a1e'}), brass: toon({color: '#f0c040'}), pin: toon({color: '#e2312b'}),
    suitcase1: toon({color: '#ff7a3d'}), suitcase2: toon({color: '#2f8fbf'}), plant: toon({color: '#3fae4e'}), pot: toon({color: '#d9602f'}), frame: toon({color: '#4a2a18'}),
    poster1: toon({color: '#1fa5a0'}), poster2: toon({color: '#e2543a'}),
    hutWall: toon({color: '#2fc4b2'}), hutRoof: toon({color: '#e2543a'}), door: toon({color: '#f6c22a'}), trunk: toon({color: '#9a6a3a'}), leaf: toon({color: '#2fae4a'}), leaf2: toon({color: '#58c85a'}),
    signHut: toon({map: tx(drawSign('PENGINAPAN', '#fff4d6', '#e2543a'))}), signFull: toon({map: tx(drawSign('PENUH', '#e2312b', '#ffffff', 256, 128, 64))}),
    umbrella: toon({map: tx(drawStripes())}), pole: toon({color: '#fff4d6'}), towel: toon({color: '#ff5f8a'}),
    hull: toon({color: '#2f7fb8'}), hullStripe: toon({color: '#ff8a2a'}), wood: toon({color: '#b57a3a'}), mast: toon({color: '#6a3a1e'}), sail: toon({color: '#fff4d6'}),
    ferryHull: toon({color: '#fffaf0'}), ferryRed: toon({color: '#e2312b'}), ferryCab: toon({color: '#f6c22a'}),
    flame: basic({color: '#ff9a2a', transparent: true, opacity: 0.95}), flameIn: basic({color: '#ffe36a', transparent: true, opacity: 0.95}), log: toon({color: '#5a341c'}), fish: toon({color: '#c8d6e0'}), stick: toon({color: '#8a5a2a'}),
    island: toon({color: '#2f9a5a'}), islandTop: toon({color: '#58c85a'}),
    shelf: toon({color: '#f6c22a'}), counter: toon({color: '#e2543a'}), signShop: toon({map: tx(drawSign('TOKO OLEH-OLEH', '#f6c22a', '#2b3a78', 768, 160, 78))}), signAir: toon({map: tx(drawSign('BANDARA', '#2b3a78', '#ffffff', 384, 96, 54))}),
    box1: toon({color: '#ff5f8a'}), box2: toon({color: '#2fc4b2'}), box3: toon({color: '#ffffff'}), box4: toon({color: '#8f6aa8'}), dark: toon({color: '#2c3040'}),
  };
}
export const useHolidayMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rr?: number; r3?: V3; seg?: number}> = ({p, r, h, m, rr, r3, seg = 14}) => (
  <mesh position={p} rotation={r3} material={m} castShadow receiveShadow><cylinderGeometry args={[rr ?? r, r, h, seg]} /></mesh>);
const Ball: React.FC<{p: V3; r: number; m: THREE.Material; s?: V3}> = ({p, r, m, s}) => (
  <mesh position={p} scale={s} material={m} castShadow receiveShadow><sphereGeometry args={[r, 18, 14]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow><planeGeometry args={s} /></mesh>);

/** an indoor cutaway place: floor, back wall, side walls, ceiling, corner shade */
const Shell: React.FC<{x0: number; x1: number; z0: number; z1: number; h: number; wall: THREE.Material; floor: THREE.Material; m: HolidayMats}> = ({x0, x1, z0, z1, h, wall, floor, m}) => {
  const W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  return (<>
    <Plane p={[cx, 0, cz]} s={[W, D]} m={floor} r={[-Math.PI / 2, 0, 0]} />
    <mesh position={[cx, h - 0.45, z0 + 0.012]} material={m.shade}><planeGeometry args={[W, 0.9]} /></mesh>
    <mesh position={[x1 - 0.012, h - 0.45, cz]} rotation={[0, -Math.PI / 2, 0]} material={m.shade}><planeGeometry args={[D, 0.9]} /></mesh>
    <mesh position={[x0 + 0.012, h - 0.45, cz]} rotation={[0, Math.PI / 2, 0]} material={m.shade}><planeGeometry args={[D, 0.9]} /></mesh>
    <Plane p={[cx, h / 2, z0]} s={[W, h]} m={wall} />
    <mesh position={[cx, h, cz]} rotation={[Math.PI / 2, 0, 0]} material={m.ceil}><planeGeometry args={[W, D]} /></mesh>
    <Plane p={[x0, h / 2, cz]} s={[D, h]} m={wall} r={[0, Math.PI / 2, 0]} />
    <Plane p={[x1, h / 2, cz]} s={[D, h]} m={wall} r={[0, -Math.PI / 2, 0]} />
    {[0.3, 0.7].map((k) => <mesh key={k} position={[x0 + W * k, h - 0.01, z0 + 2.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[1.4, 0.3]} /><meshBasicMaterial color={'#fffaf0'} toneMapped={false} /></mesh>)}
  </>);
};

// ---------- the places ----------
export const LIVING = {x0: -6, x1: 6, z0: 3, z1: 12, h: 2.8};
export const AIRPORT = {x0: -32, x1: -20, z0: 3, z1: 12, h: 2.8};
export const SHORE_Z = 4;
export const GLOBE_LIVING: V3 = [2.0, 1.12, 5.6], GLOBE_AIR: V3 = [-23.5, 1.12, 5.6];
export const HUT: V3 = [33, 0, 8.4];
export const SOFA: V3 = [-2.6, 0, 4.9], TABLE: V3 = [0.0, 0, 6.8];
export const FIRE: V3 = [27.5, 0, 8.4];
export const BEACH_X = 27;
const PALMS: [number, number, number][] = [[18.5, 7, 0.1], [38.5, 6.2, -0.12], [21, 13.5, -0.08], [41, 11.5, 0.12], [31.8, 4.6, 0.06]];

const Globe: React.FC<{m: HolidayMats; p: V3; spin: number; pin: number}> = ({m, p, spin, pin}) => (
  <group position={[p[0], 0, p[2]]}>
    <Cyl p={[0, 0.03, 0]} r={0.26} h={0.06} m={m.stand} /><Cyl p={[0, 0.5, 0]} r={0.03} h={0.9} m={m.stand} />
    <group position={[0, p[1], 0]} rotation={[0, 0, 0.4]}>
      <Cyl p={[0, 0, 0]} r={0.012} h={0.74} m={m.brass} />
      <group rotation={[0, spin, 0]}><Ball p={[0, 0, 0]} r={0.31} m={m.globe} />
        {pin > 0.01 && <group position={[0.2, 0.18, 0.2]} scale={Math.min(1, pin) * 1.2}><Cyl p={[0, 0.07, 0]} r={0.01} h={0.14} m={m.dark} /><Ball p={[0, 0.16, 0]} r={0.055} m={m.pin} /></group>}
      </group>
    </group>
  </group>);
const Suitcase: React.FC<{p: V3; m: HolidayMats; mat: THREE.Material; ry?: number}> = ({p, m, mat, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}><Box p={[0, 0.3, 0]} s={[0.5, 0.6, 0.22]} m={mat} /><Box p={[0, 0.66, 0]} s={[0.22, 0.04, 0.05]} m={m.dark} />
    <Box p={[0, 0.3, 0.115]} s={[0.5, 0.05, 0.01]} m={m.brass} cast={false} /></group>);

const Palm: React.FC<{p: [number, number, number]; m: HolidayMats; f: number; i: number}> = ({p, m, f, i}) => {
  const [x, z, lean] = p, sway = Math.sin(f / 22 + i * 1.7) * 0.05;
  return (<group position={[x, 0, z]}>
    <group rotation={[0, 0, lean]}><Cyl p={[0, 1.7, 0]} r={0.17} rr={0.11} h={3.4} m={m.trunk} seg={10} />
      <group position={[0, 3.4, 0]} rotation={[0, i * 0.8, sway]}>
        {Array.from({length: 7}).map((_, k) => { const a = (k / 7) * Math.PI * 2;
          return <group key={k} rotation={[0, a, 0]}><group rotation={[0, 0, -0.5 - 0.1 * (k % 2)]}>
            <Box p={[0.85, 0, 0]} s={[1.75, 0.05, 0.42]} m={k % 2 ? m.leaf : m.leaf2} />
          </group></group>; })}
        <Ball p={[0, -0.12, 0.1]} r={0.1} m={m.trunk} /><Ball p={[0.12, -0.14, -0.08]} r={0.1} m={m.trunk} />
      </group></group></group>);
};

/** rain streaks around the beach (deterministic in f) */
const Rain: React.FC<{f: number; amount: number; m: HolidayMats}> = ({f, amount, m}) => {
  const ref = useRef<THREE.InstancedMesh>(null), N = 360, n = Math.round(N * Math.min(1, amount));
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const im = ref.current; if (!im) return;
    for (let i = 0; i < N; i++) {
      const x = 8 + hash(i * 1.3) * 40, z = -6 + hash(i * 2.9) * 26, ph = hash(i * 5.1) * 8, y = 8 - ((ph + f * 0.5) % 8);
      tmp.position.set(x - (8 - y) * 0.12, Math.max(0.05, y), z); tmp.rotation.set(0, 0, 0.14); tmp.scale.set(0.012, i < n ? 0.55 : 0, 0.012); tmp.updateMatrix(); im.setMatrixAt(i, tmp.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  });
  if (amount <= 0.01) return null;
  return <instancedMesh ref={ref} args={[undefined as any, undefined as any, N]} material={m.rain} frustumCulled={false}><boxGeometry args={[1, 1, 1]} /></instancedMesh>;
};

const FERRY_R = Math.atan2(49.5, -41);   // bow (+x) points away from the shore toward the far left
const Ferry: React.FC<{m: HolidayMats; k: number; f: number}> = ({m, k, f}) => {
  const e = k * k * (3 - 2 * k), x = lerp(15, -26, e), z = lerp(-2.5, -52, e * e), bob = Math.sin(f / 9) * 0.04;
  return (<group position={[x, bob, z]} rotation={[0, FERRY_R, 0]}>
    <Box p={[0, 0.4, 0]} s={[4.2, 0.8, 1.4]} m={m.ferryHull} /><Box p={[0, 0.25, 0]} s={[4.24, 0.22, 1.44]} m={m.ferryRed} />
    <Box p={[-0.2, 1.1, 0]} s={[2.0, 0.7, 1.1]} m={m.ferryHull} /><Box p={[-0.2, 1.62, 0]} s={[1.5, 0.3, 0.9]} m={m.ferryCab} />
    <Cyl p={[0.5, 1.9, 0]} r={0.16} h={0.5} m={m.ferryRed} /><Box p={[-0.2, 1.1, 0.56]} s={[1.6, 0.25, 0.02]} m={m.dark} cast={false} />
  </group>);
};
const FishBoat: React.FC<{m: HolidayMats; k: number; f: number}> = ({m, k, f}) => {
  const e = 1 - (1 - k) * (1 - k), x = lerp(52, 24.5, e), bob = Math.sin(f / 8) * 0.05, roll = Math.sin(f / 11) * 0.04;
  if (k <= 0.001) return null;
  return (<group position={[x, 0.05 + bob, 2.2]} rotation={[0, Math.PI, roll]}>
    <Box p={[0, 0.3, 0]} s={[3.0, 0.5, 1.1]} m={m.hull} /><Box p={[0, 0.46, 0]} s={[3.04, 0.12, 1.14]} m={m.hullStripe} />
    <Box p={[1.45, 0.62, 0]} s={[0.5, 0.5, 0.5]} m={m.hull} r={[0, 0, 0.5]} /><Box p={[0, 0.5, 0.0]} s={[2.2, 0.06, 0.8]} m={m.wood} />
    <Cyl p={[-0.2, 1.35, 0]} r={0.04} h={1.6} m={m.mast} /><Box p={[-0.2, 1.4, 0.02]} s={[0.04, 1.0, 0.8]} m={m.sail} r={[0, 0.2, 0]} />
  </group>);
};

const heartGeo = (() => { const sh = new THREE.Shape(); sh.moveTo(0, -0.5); sh.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.32); sh.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5);
  const g = new THREE.ExtrudeGeometry(sh, {depth: 0.18, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 14}); g.center(); return g; })();
const Heart: React.FC<{m: HolidayMats; k: number; f: number}> = ({m, k, f}) => {
  if (k <= 0.01) return null;
  const pop = k < 1 ? 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2) : 1, beat = 1 + 0.05 * Math.sin(f * 0.5);
  return <mesh geometry={heartGeo} material={m.pin} position={[27.2, 2.75, 8.9]} scale={1.15 * pop * beat} castShadow />;
};
const Sun: React.FC<{m: HolidayMats; h: number; vis: number}> = ({m, h, vis}) => {
  const y = 4 + h * 60;
  return (<>
    <mesh position={[BEACH_X + 6, y, -110]} material={m.sunGlow} scale={[70 + (1 - h) * 40, 70 + (1 - h) * 40, 1]} visible={vis > 0.01}><planeGeometry args={[1, 1]} /></mesh>
    <mesh position={[BEACH_X + 6, y, -109.5]} visible={vis > 0.01}><circleGeometry args={[9, 32]} /><meshBasicMaterial color={h < 0.35 ? '#ff9a3a' : '#fff4b0'} toneMapped={false} fog={false} /></mesh>
  </>);
};

export const HolidaySet: React.FC<{m: HolidayMats; f: number; st: HolidayState}> = ({m, f, st}) => {
  // sky mixing: day is the base layer, rain and sunset fade over it
  m.skyRain.opacity = Math.min(1, st.rain * 1.4); m.skySun.opacity = st.skySunset;
  m.sandT.offset.set(0, 0); m.seaT.offset.set((f / 400) % 1, (f / 300) % 1); m.foamT.offset.set((f / 150) % 1, 0);
  m.rainbow.forEach((mt) => { mt.opacity = 0.85 * st.rainbow; });
  m.cloud.color.set('#ffffff').lerp(new THREE.Color('#7f8da0'), Math.min(1, st.rain * 1.3));
  m.sand.color.set('#ffffff').lerp(new THREE.Color('#b9a98e'), Math.min(1, st.rain * 0.75));
  const gl = hash(Math.floor(f / 2)) ; const flame = 1 + 0.18 * Math.sin(f * 0.9) + 0.1 * gl;
  const [kx, , kz] = FIRE;
  return (<>
    {/* ===== LIVING ROOM ===== */}
    <Shell {...LIVING} wall={m.wallLiving} floor={m.floorWood} m={m} />
    <mesh position={[3.4, 1.55, LIVING.z0 + 0.02]} material={m.winSky}><planeGeometry args={[2.0, 1.4]} /></mesh>
    <mesh position={[3.2, 0.006, 5.2]} rotation={[-Math.PI / 2, 0, -0.5]} material={m.sunPatch}><planeGeometry args={[1.6, 3.4]} /></mesh>
    <Plane p={[-3.4, 1.7, LIVING.z0 + 0.02]} s={[0.8, 1.0]} m={m.poster1} /><Plane p={[-4.4, 1.55, LIVING.z0 + 0.02]} s={[0.6, 0.8]} m={m.poster2} />
    <Cyl p={[-0.05, 0.015, 7.0]} r={1.7} h={0.03} m={m.rug} seg={32} /><Cyl p={[-0.05, 0.035, 7.0]} r={1.15} h={0.03} m={m.rugIn} seg={32} />
    {/* sofa (back to the wall, faces the camera) */}
    <group position={SOFA}><Box p={[0, 0.22, 0]} s={[2.2, 0.44, 0.9]} m={m.sofa} /><Box p={[0, 0.62, -0.38]} s={[2.2, 0.5, 0.18]} m={m.sofaDark} />
      {[-1, 1].map((s) => <Box key={s} p={[s * 1.05, 0.38, 0]} s={[0.16, 0.5, 0.9]} m={m.sofaDark} />)}</group>
    {/* coffee table + tickets */}
    <group position={TABLE}><Box p={[0, 0.32, 0]} s={[1.1, 0.06, 0.6]} m={m.table} />{[[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]].map(([x, z], i) => <Box key={i} p={[x, 0.15, z]} s={[0.06, 0.3, 0.06]} m={m.table} />)}
      {st.tickets && <>
        <mesh position={[-0.18, 0.358, 0.04]} rotation={[-Math.PI / 2, 0, 0.18]} material={m.ticket}><planeGeometry args={[0.36, 0.18]} /></mesh>
        <mesh position={[0.2, 0.36, -0.05]} rotation={[-Math.PI / 2, 0, -0.25]} material={m.ticket}><planeGeometry args={[0.36, 0.18]} /></mesh></>}
    </group>
    <Globe m={m} p={GLOBE_LIVING} spin={st.globeSpin} pin={st.pin} />
    <Suitcase p={[-4.6, 0, 4.3]} m={m} mat={m.suitcase1} ry={0.3} /><Suitcase p={[-5.2, 0, 5.0]} m={m} mat={m.suitcase2} ry={-0.2} />
    <group position={[5.1, 0, 4.2]}><Cyl p={[0, 0.2, 0]} r={0.2} rr={0.15} h={0.4} m={m.pot} /><Ball p={[0, 0.75, 0]} r={0.4} m={m.plant} /></group>

    {/* ===== AIRPORT SOUVENIR SHOP ===== */}
    <Shell {...AIRPORT} wall={m.wallAir} floor={m.floorTile} m={m} />
    <mesh position={[-26, 2.3, AIRPORT.z0 + 0.03]} material={m.signShop}><planeGeometry args={[3.8, 0.8]} /></mesh>
    <mesh position={[-29.4, 1.55, AIRPORT.z0 + 0.03]} material={m.airWin}><planeGeometry args={[3.0, 1.5]} /></mesh>
    <mesh position={[-22.2, 1.55, 4.0]} rotation={[0, 0, 0]} material={m.signAir}><planeGeometry args={[1.5, 0.38]} /></mesh>
    {[0.55, 1.1, 1.65].map((y, i) => <group key={i}><Box p={[-22.4, y, AIRPORT.z0 + 0.3]} s={[2.4, 0.06, 0.5]} m={m.shelf} />
      {[0, 1, 2, 3].map((j) => <Box key={j} p={[-23.3 + j * 0.62, y + 0.17, AIRPORT.z0 + 0.3]} s={[0.4, 0.26, 0.3]} m={[m.box1, m.box2, m.box3, m.box4][(i + j) % 4]} />)}</group>)}
    <Box p={[-30.2, 0.45, 6.2]} s={[2.2, 0.9, 0.8]} m={m.counter} /><Box p={[-30.2, 0.92, 6.2]} s={[2.3, 0.05, 0.9]} m={m.shelf} />
    <Globe m={m} p={GLOBE_AIR} spin={0.6} pin={0} />
    <Suitcase p={[-27.6, 0, 7.4]} m={m} mat={m.suitcase1} ry={0.4} /><Suitcase p={[-26.9, 0, 7.8]} m={m} mat={m.suitcase2} ry={-0.3} />

    {/* ===== BEACH ===== */}
    {/* sky dome (3 gradients cross-faded), sun, rainbow, clouds, far islands */}
    <group position={[BEACH_X, -0.5, 10]}>
      {[m.skyDay, m.skyRain, m.skySun].map((mt, i) => <mesh key={i} material={mt} renderOrder={-30 + i}><sphereGeometry args={[150 - i * 0.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
    </group>
    <Sun m={m} h={st.sunH} vis={st.sunVis} />
    {m.rainbow.map((mt, i) => <mesh key={i} position={[BEACH_X - 6, -6, -105]} material={mt} rotation={[0, 0, 0]}><torusGeometry args={[52 - i * 2.2, 1.1, 8, 72, Math.PI]} /></mesh>)}
    {[[8, 38, -100], [45, 46, -110], [70, 34, -95], [-14, 42, -105], [30, 52, -120]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} material={m.cloud} scale={[34, 17, 1]}><planeGeometry args={[1, 1]} /></mesh>)}
    {[[-5, -60, 14], [64, -75, 18]].map(([x, z, r], i) => <group key={i} position={[x, 0, z]}><mesh material={m.island} scale={[r, r * 0.55, r * 0.7]}><sphereGeometry args={[1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh material={m.islandTop} position={[0, r * 0.3, 0]} scale={[r * 0.55, r * 0.3, r * 0.4]}><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh></group>)}
    {/* ground: sand + sea + foam */}
    <mesh position={[BEACH_X + 60, -0.01, SHORE_Z + 40]} rotation={[-Math.PI / 2, 0, 0]} material={m.sand} receiveShadow><planeGeometry args={[150, 80]} /></mesh>
    <mesh position={[BEACH_X + 60, 0.0, SHORE_Z - 60]} rotation={[-Math.PI / 2, 0, 0]} material={m.sea}><planeGeometry args={[150, 120]} /></mesh>
    <mesh position={[BEACH_X + 60, 0.012, SHORE_Z + 0.2]} rotation={[-Math.PI / 2, 0, 0]} material={m.foam}><planeGeometry args={[150, 1.6]} /></mesh>
    <mesh position={[BEACH_X + 60, 0.014, SHORE_Z - 1.4]} rotation={[-Math.PI / 2, 0, 0]} material={m.foam}><planeGeometry args={[150, 1.0]} /></mesh>
    {/* the hut: PENGINAPAN + PENUH sign */}
    <group position={HUT}>
      <Box p={[0, 1.1, 0]} s={[3.4, 2.2, 2.6]} m={m.hutWall} />
      <mesh position={[0, 2.5, 0]} rotation={[0, Math.PI / 4, 0]} material={m.hutRoof} castShadow><coneGeometry args={[2.9, 1.2, 4]} /></mesh>
      <Box p={[-0.8, 0.85, 1.31]} s={[0.9, 1.7, 0.04]} m={m.door} /><Box p={[0.9, 1.2, 1.31]} s={[0.8, 0.7, 0.04]} m={m.winSky} />
      <mesh position={[0, 2.05, 1.34]} material={m.signHut}><planeGeometry args={[2.4, 0.6]} /></mesh>
      {st.penuh && <group position={[-0.8, 1.55, 1.38]} rotation={[0, 0, Math.sin(f / 14) * 0.05]}><mesh material={m.signFull}><planeGeometry args={[0.8, 0.4]} /></mesh></group>}
    </group>
    {PALMS.map((p, i) => <Palm key={i} p={p} m={m} f={f} i={i} />)}
    {/* umbrella + towel */}
    <group position={[22.6, 0, 9.2]}><Cyl p={[0, 1.0, 0]} r={0.025} h={2.0} m={m.pole} /><mesh position={[0, 2.0, 0]} material={m.umbrella} castShadow><coneGeometry args={[1.3, 0.5, 14]} /></mesh>
      <Box p={[0.1, 0.02, 0.9]} s={[1.5, 0.03, 0.8]} m={m.towel} /></group>
    {/* grill fire + fish */}
    <group position={[kx, 0, kz]}>
      <Box p={[-0.2, 0.1, 0.1]} s={[0.7, 0.14, 0.14]} m={m.log} r={[0, 0.4, 0]} /><Box p={[0.15, 0.1, -0.1]} s={[0.7, 0.14, 0.14]} m={m.log} r={[0, -0.5, 0]} />
      {st.fire && <>
        <mesh position={[0, 0.38 * flame, 0]} material={m.flame} scale={[1, flame, 1]}><coneGeometry args={[0.26, 0.7, 8]} /></mesh>
        <mesh position={[0.02, 0.28 * flame, 0.02]} material={m.flameIn} scale={[1, flame, 1]}><coneGeometry args={[0.15, 0.45, 8]} /></mesh>
        <Box p={[0.55, 0.55, 0]} s={[0.04, 1.1, 0.04]} m={m.stick} r={[0, 0, -0.5]} /><Ball p={[0.25, 0.78, 0]} r={0.13} m={m.fish} s={[1.6, 0.7, 0.5]} /></>}
    </group>
    <FishBoat m={m} k={st.fishBoat} f={f} />
    <Ferry m={m} k={st.ferry} f={f} />
    <Heart m={m} k={st.heart} f={f} />
    <Rain f={f} amount={st.rain} m={m} />
  </>);
};

/** solids x0 x1 y0 y1 z0 z1 name. Camera / occlusion: walls + ceilings + big props. Logic: no ceilings. */
type B = [number, number, number, number, number, number, string];
const shellBoxes = (r: {x0: number; x1: number; z0: number; z1: number; h: number}, n: string): B[] => [
  [r.x0 - 0.2, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0 - 0.2, r.z0 + 0.02, `${n} wall back`],
  [r.x0 - 0.2, r.x0 + 0.02, -0.2, r.h + 0.2, r.z0, r.z1, `${n} wall left`],
  [r.x1 - 0.02, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0, r.z1, `${n} wall right`],
  [r.x0, r.x1, r.h - 0.02, r.h + 0.2, r.z0, r.z1, `${n} ceiling`]];
export function holidaySolids(): B[] {
  return [...shellBoxes(LIVING, 'living'), ...shellBoxes(AIRPORT, 'airport'),
    [SOFA[0] - 1.1, SOFA[0] + 1.1, 0, 0.9, SOFA[2] - 0.47, SOFA[2] - 0.29, 'sofa back'],
    [SOFA[0] - 1.15, SOFA[0] - 0.95, 0, 0.7, SOFA[2] - 0.45, SOFA[2] + 0.45, 'sofa arm L'], [SOFA[0] + 0.95, SOFA[0] + 1.15, 0, 0.7, SOFA[2] - 0.45, SOFA[2] + 0.45, 'sofa arm R'],
[TABLE[0] - 0.55, TABLE[0] + 0.55, 0, 0.36, TABLE[2] - 0.3, TABLE[2] + 0.3, 'coffee table'],
    [-30.2 - 1.1, -30.2 + 1.1, 0, 1.0, 5.8, 6.6, 'counter'],
    [HUT[0] - 1.7, HUT[0] + 1.7, 0, 3.1, HUT[2] - 1.3, HUT[2] + 1.3, 'hut'],
    ...PALMS.map(([x, z], i): B => [x - 0.2, x + 0.2, 0, 3.5, z - 0.2, z + 0.2, `palm ${i}`])];
}
export const holidayLogicSolids = (): B[] => holidaySolids().filter((b) => !b[6].includes('ceiling'));
