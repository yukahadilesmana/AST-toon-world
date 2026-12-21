// ENGINE kit "nongkrong": a four-host podcast at a wooden table in a black-curtain studio, plus Taman Suropati (Menteng) for the told
// story (made for "Monyet truk / tahu gejrot Taman Suropati", 2026-12-21). One kit, rooms far apart on x:
//   STUDIO   (x -4.2..4.2)  pleated near-black curtains (purple-tinted, magenta + teal colour washes, warm pool behind the hosts),
//            honey plank floor, a long light-ash desk with a wooden front panel (a small fern in a white pot in the middle, water
//            glasses, coffee mugs, phones), four black swivel chairs, two glowing LED tubes (orange left, teal right) in the back corners
//   SUROPATI (x 26..58)     Taman Suropati (Menteng, Jakarta), bright day: a warm grey brick-paved plaza under huge shady rain trees,
//            green lawns, the dark stone TAMAN SUROPATI sign on a flower planter, red / yellow flower beds, slim park lamps with globe tops,
//            stone cube seats, a stone ledge and a skate kicker, a round fountain, a small pendopo, white Menteng buildings behind the trees;
//            snack carts (TAHU GEJROT, CILOK, BATAGOR) and skateboards come from the story state
// Ground y = 0, back walls at -z, the camera side is +z. All story state comes in NongkrongState (pure function of the frame).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';
import {cv, tx, INK, rrect, fitFont, outlined, ink, drawGlow, Box, Cyl, Plane} from '../studio/studio';

export type NRoom = 'studio' | 'suropati';
/** a snack cart: sign 0 TAHU GEJROT, 1 CILOK, 2 BATAGOR */
export type GerobakP = {x: number; z: number; sign: number};
export type BoardP = {p: V3; ry?: number};
export type NongkrongState = {room: NRoom; carts: GerobakP[]; boards: BoardP[]};
export const NONGKRONG0 = (room: NRoom): NongkrongState => ({room, carts: [], boards: []});

// ---------- layout ----------
type RoomBox = {x0: number; x1: number; z0: number; z1: number; h: number};
export const STUDIO: RoomBox = {x0: -4.2, x1: 4.2, z0: -2.4, z1: 12, h: 4.4};
export const TABLE = {x0: -1.75, x1: 1.75, z0: -0.4, z1: 0.16, h: 0.52};
/** seated hosts, left to right: cap, Wancoy, the storyteller, the kopiah host (at the right end, a little forward) */
export const SEATS: V3[] = [[-1.3, 0, -0.84], [-0.44, 0, -0.9], [0.44, 0, -0.9], [1.32, 0, -0.74]];
export const TAMAN = {x0: 26, x1: 58, cx: 42};
export const KICKER: V3 = [37.6, 0, -1.9];
export const LEDGE = {x0: 44.6, x1: 47.0, z0: -2.15, z1: -1.65, h: 0.38};

// ---------- textures ----------
let seed = 91; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G2 = CanvasRenderingContext2D;
function drawCurtain() { const [c, g] = cv(512, 256); const P = 32;
  for (let x = 0; x < 512; x += P) { const v = g.createLinearGradient(x, 0, x + P, 0);
    v.addColorStop(0, '#15131d'); v.addColorStop(0.3, '#3a3550'); v.addColorStop(0.5, '#4c4668'); v.addColorStop(0.72, '#2a2639'); v.addColorStop(1, '#14121b');
    g.fillStyle = v; g.fillRect(x, 0, P, 256); }
  return c; }
function drawPlanks(cols: string[]) { const [c, g] = cv(512, 512);
  for (let r = 0; r < 8; r++) { const y = r * 64, off = (r * 173) % 512;
    for (let k = -2; k < 3; k++) { const x = off + k * 256; g.fillStyle = cols[(r + k + 4) % cols.length]; g.fillRect(x, y, 256, 64);
      g.strokeStyle = 'rgba(90,50,20,.22)'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const yy = y + 10 + rnd() * 44; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + 80, yy + 4, x + 170, yy - 4, x + 256, yy + 1); g.stroke(); }
      g.fillStyle = 'rgba(60,30,12,.5)'; g.fillRect(x, y, 3, 64); }
    g.fillStyle = 'rgba(60,30,12,.55)'; g.fillRect(0, y, 512, 3); }
  return c; }
function drawAsh() { const [c, g] = cv(512, 128); g.fillStyle = '#efd6a8'; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 26; i++) { const y = rnd() * 128; g.strokeStyle = `rgba(170,120,60,${0.12 + rnd() * 0.18})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 5, 340, y - 5, 512, y + 2); g.stroke(); }
  return c; }
function drawRug() { const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512);
  g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fillStyle = '#e8783a'; g.fill();
  g.beginPath(); g.arc(256, 256, 224, 0, 7); g.fillStyle = '#1f8a8a'; g.fill();
  g.strokeStyle = '#f6e0b0'; g.lineWidth = 8; for (const r of [190, 120]) { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); }
  g.fillStyle = '#ffd23a'; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.beginPath(); g.arc(256 + Math.cos(a) * 156, 256 + Math.sin(a) * 156, 10, 0, 7); g.fill(); }
  return c; }
function drawFern() { const [c, g] = cv(256, 128); g.clearRect(0, 0, 256, 128);
  g.strokeStyle = '#2f8a3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, 64); g.quadraticCurveTo(130, 54, 252, 64); g.stroke();
  for (let i = 0; i < 15; i++) { const x = 14 + i * 16, l = 44 * (1 - i / 18);
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + 6, 62 + s * l * 0.5, 5, l * 0.5, s * 0.5, 0, 7); g.fillStyle = i % 2 ? '#46b85a' : '#3aa84e'; g.fill(); } }
  return c; }
function drawSky() { const [c, g] = cv(1024, 512); const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, '#2f94ec'); v.addColorStop(0.65, '#8fd4ff'); v.addColorStop(1, '#d8f2ff');
  g.fillStyle = v; g.fillRect(0, 0, 1024, 512);
  for (const [x, y, s] of [[140, 110, 1], [500, 70, 1.3], [840, 140, 0.95], [330, 220, 0.7]]) { g.fillStyle = '#ffffff';
    for (const [dx, dy, r] of [[0, 0, 46], [50, -18, 58], [104, 0, 46], [52, 14, 50]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); } }
  return c; }
function drawPaving() { const [c, g] = cv(256, 256); g.fillStyle = '#8a7a72'; g.fillRect(0, 0, 256, 256);
  const cols = ['#d2c2b4', '#c4b2a4', '#dccbbc', '#bcaa9c'];
  for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const x = i * 64 + (j % 2) * 32, y = j * 32; g.fillStyle = cols[(i + j * 3 + 8) % 4]; g.fillRect(x + 2, y + 2, 60, 28);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 2, y + 2, 60, 5); }
  return c; }
function drawLawn() { const [c, g] = cv(256, 256); g.fillStyle = '#5cbf4e'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,200,.08)' : 'rgba(0,60,0,.07)'; g.fillRect(0, i * 64, 256, 64); }
  for (let k = 0; k < 500; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(30,110,40,.35)' : 'rgba(170,230,120,.35)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 5); }
  return c; }
function drawFlowers() { const [c, g] = cv(256, 128); g.fillStyle = '#2f8a3a'; g.fillRect(0, 0, 256, 128);
  const cols = ['#e2312b', '#ffd23a', '#ff5f96', '#e2312b', '#ff8a2a'];
  for (let k = 0; k < 260; k++) { g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.beginPath(); g.arc(rnd() * 256, rnd() * 128, 3 + rnd() * 4, 0, 7); g.fill(); }
  return c; }
function drawStoneSign() { const [c, g] = cv(1024, 300); g.clearRect(0, 0, 1024, 300);
  // carved crest along the top
  g.fillStyle = '#4a4850'; g.beginPath(); g.moveTo(20, 90); for (let i = 0; i <= 12; i++) { const x = 20 + i * 82; g.lineTo(x, 90); g.lineTo(x + 14, 40); g.quadraticCurveTo(x + 41, 14, x + 68, 40); g.lineTo(x + 82, 90); }
  g.lineTo(1004, 90); g.closePath(); g.fill(); ink(g, 6);
  g.fillStyle = '#34333a'; rrect(g, 10, 80, 1004, 210, 14); g.fill(); ink(g, 8);
  g.strokeStyle = '#6a6872'; g.lineWidth = 6; rrect(g, 28, 98, 968, 174, 10); g.stroke();
  outlined(g, 'TAMAN SUROPATI', 512, 188, fitFont(g, 'TAMAN SUROPATI', 118, 900), '#f6f4ee', '#1c1b22', 0.06); return c; }
function drawWhiteHouse() { const [c, g] = cv(512, 256); g.fillStyle = '#f6f2e8'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#d8d2c4'; g.fillRect(0, 236, 512, 20);
  for (let f = 0; f < 2; f++) for (let i = 0; i < 6; i++) { const x = 24 + i * 82, y = 36 + f * 104; g.fillStyle = '#3a5a7a'; g.fillRect(x, y, 48, 70); g.fillStyle = '#2f8a6a'; g.fillRect(x - 10, y, 8, 70); g.fillRect(x + 50, y, 8, 70); }
  return c; }
function drawCartSign(t: string, bg: string, fg: string, edge: string) { const [c, g] = cv(640, 200); g.fillStyle = bg; rrect(g, 4, 4, 632, 192, 20); g.fill(); ink(g, 8);
  g.strokeStyle = edge; g.lineWidth = 8; rrect(g, 20, 20, 600, 160, 14); g.stroke();
  outlined(g, t, 320, 104, fitFont(g, t, 110, 560), fg, INK, 0.16); return c; }
function drawStripes(a: string, b: string) { const [c, g] = cv(256, 64); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 32, 0, 32, 64); } return c; }
function drawDeck(col: string) { const [c, g] = cv(256, 64); g.fillStyle = col; g.fillRect(0, 0, 256, 64); g.fillStyle = '#ffd23a'; g.fillRect(90, 0, 76, 64);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 32, 18, 0, 7); g.fill(); return c; }

export type NongkrongMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const glowT = tx(drawGlow());
  const add = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({color: c, map: glowT, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const shadeT = (() => { const [c, g] = cv(4, 128); const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, 'rgba(10,6,20,.6)'); v.addColorStop(1, 'rgba(10,6,20,0)'); g.fillStyle = v; g.fillRect(0, 0, 4, 128); return clamp(c); })();
  return {
    shade: new THREE.MeshBasicMaterial({map: shadeT, transparent: true, depthWrite: false, toneMapped: false, fog: false}),
    // studio
    curtain: toon({map: tx(drawCurtain(), 9, 1)}), curtainSide: toon({map: tx(drawCurtain(), 16, 1)}), ceiling: toon({color: '#1a1822'}),
    floor: toon({map: tx(drawPlanks(['#c98a4a', '#b9783c', '#d49656', '#c2803f']), 3, 4)}), rug: toon({map: clamp(drawRug()), alphaTest: 0.5}),
    ash: toon({map: tx(drawAsh(), 2, 1)}), ashEdge: toon({color: '#b88a52'}), black: toon({color: '#1c1b22'}), chair: toon({color: '#26252e'}), chairSeat: toon({color: '#34333e'}),
    potW: toon({color: '#fbfaf6'}), soil: toon({color: '#3a2418'}), fern: toon({map: clamp(drawFern()), alphaTest: 0.45, side: THREE.DoubleSide}),
    water: toon({color: '#bfe8ff', transparent: true, opacity: 0.7}), mug: toon({color: '#f4f2ee'}), coffee: toon({color: '#4a2a1a'}), phone: toon({color: '#1c1b22'}), screen: basic({color: '#3a5aa8'}),
    tubeO: basic({color: '#ffb04a'}), tubeT: basic({color: '#5af0f0'}), glowO: add('#ff9a3a', 0.55), glowT: add('#3ae0e8', 0.5),
    washM: add('#ff3aa8', 0.34), washT: add('#2ad8e8', 0.3), warmGlow: add('#ffcf8a', 0.42), stand: toon({color: '#2a2930'}),
    // suropati
    sky: basic({map: clamp(drawSky())}), paving: toon({map: tx(drawPaving(), 18, 12)}), lawn: toon({map: tx(drawLawn(), 14, 6)}), curb: toon({color: '#e0d8c8'}),
    trunk: toon({color: '#7a5a3e'}), trunkDark: toon({color: '#5a4030'}), canopy: [toon({color: '#2f8a3e'}), toon({color: '#3fa84a'}), toon({color: '#56c05a'})],
    concrete: toon({color: '#b8b4ae'}), coping: toon({color: '#ff8a2a'}), ramp: toon({color: '#2f6fd0'}),
    stone: toon({color: '#8e8a90'}), stoneDark: toon({color: '#4a4850'}), flowers: toon({map: tx(drawFlowers(), 2, 1)}), hedge: toon({color: '#2f9a4a'}),
    lampPole: toon({color: '#5a7a72'}), lampGlobe: basic({color: '#fffaf0'}), stoneSign: toon({map: clamp(drawStoneSign()), alphaTest: 0.5}),
    water: toon({color: '#5ad0e8'}), spray: new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, fog: false}),
    house: toon({map: tx(drawWhiteHouse(), 1, 1)}), roofTile: toon({color: '#c8502a'}), wood: toon({color: '#8a5a32'}), roofDark: toon({color: '#5a3a2a'}),
    // carts
    cartWood: [toon({color: '#2f8ad0'}), toon({color: '#2faa5a'}), toon({color: '#e8783a'})], cartTrim: toon({color: '#fff6e0'}),
    cartSign: [basic({map: clamp(drawCartSign('TAHU GEJROT', '#ffd23a', '#e2312b', '#e2312b'))}), basic({map: clamp(drawCartSign('CILOK', '#ffffff', '#2faa5a', '#2faa5a'))}),
      basic({map: clamp(drawCartSign('BATAGOR', '#ffffff', '#e8783a', '#2f6fd0'))})],
    awning: [toon({map: tx(drawStripes('#e2312b', '#fff6e0'), 1, 1)}), toon({map: tx(drawStripes('#2faa5a', '#fff6e0'), 1, 1)}), toon({map: tx(drawStripes('#2f6fd0', '#fff6e0'), 1, 1)})],
    glass: toon({color: '#d8f2ff', transparent: true, opacity: 0.35}), frame: toon({color: '#c8ccd6'}), tahu: toon({color: '#e8a84a'}), cobek: toon({color: '#8a4a2a'}),
    tyre: toon({color: '#26242c'}), hub: toon({color: '#c8ccd6'}),
    deck: [toon({map: clamp(drawDeck('#e2312b'))}), toon({map: clamp(drawDeck('#2f6fd0'))}), toon({map: clamp(drawDeck('#2faa5a'))})], grip: toon({color: '#26242c'}), wheel: toon({color: '#fff2c8'}),
  };
}
export const useNongkrongMats = () => useMemo(() => makeMats(), []);

// ---------- pieces ----------
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
const Shell: React.FC<{r: RoomBox; m: NongkrongMats}> = ({r, m}) => {
  const W = r.x1 - r.x0, D = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
  return (<>
    <Plane p={[cx, 0, cz]} s={[W, D]} m={m.floor} r={FLOOR} />
    <Plane p={[cx, r.h / 2, r.z0]} s={[W, r.h]} m={m.curtain} />
    <Plane p={[r.x0, r.h / 2, cz]} s={[D, r.h]} m={m.curtainSide} r={[0, Math.PI / 2, 0]} />
    <Plane p={[r.x1, r.h / 2, cz]} s={[D, r.h]} m={m.curtainSide} r={[0, -Math.PI / 2, 0]} />
    <mesh position={[cx, r.h, cz]} rotation={[Math.PI / 2, 0, 0]} material={m.ceiling}><planeGeometry args={[W, D]} /></mesh>
    <mesh position={[cx, r.h - 0.5, r.z0 + 0.012]} material={m.shade}><planeGeometry args={[W, 1.0]} /></mesh>
  </>);
};
const Chair: React.FC<{m: NongkrongMats; p: V3}> = ({m, p}) => (<group position={[p[0], 0, p[2] - 0.26]}>
  <Box p={[0, 0.44, 0]} s={[0.52, 0.07, 0.48]} m={m.chairSeat} />
  <Box p={[0, 0.8, -0.24]} s={[0.5, 0.62, 0.07]} m={m.chair} />
  <Cyl p={[0, 0.22, 0]} r={0.035} h={0.4} m={m.black} seg={8} />
  <Cyl p={[0, 0.02, 0]} r={0.3} h={0.04} m={m.black} seg={5} />
</group>);
const Fern: React.FC<{m: NongkrongMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl p={[0, 0.07, 0]} r={0.08} rr={0.1} h={0.14} m={m.potW} />
  <Cyl p={[0, 0.146, 0]} r={0.09} h={0.01} m={m.soil} />
  {Array.from({length: 9}, (_, i) => { const a = i * 2.39 + 0.3;
    return <mesh key={i} position={[Math.cos(a) * 0.1, 0.2 + (i % 3) * 0.03, Math.sin(a) * 0.08]} rotation={[0, -a, 0.55 + (i % 2) * 0.25]} material={m.fern}><planeGeometry args={[0.36, 0.16]} /></mesh>; })}
</group>);
const Glass: React.FC<{m: NongkrongMats; p: V3}> = ({m, p}) => <Cyl p={[p[0], p[1] + 0.06, p[2]]} r={0.035} rr={0.04} h={0.12} m={m.water} seg={14} />;
const Mug: React.FC<{m: NongkrongMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl p={[0, 0.05, 0]} r={0.045} h={0.1} m={m.mug} seg={14} /><Cyl p={[0, 0.1035, 0]} r={0.038} h={0.004} m={m.coffee} seg={14} /></group>);
const Tube: React.FC<{m: NongkrongMats; p: V3; teal?: boolean}> = ({m, p, teal}) => (<group position={p}>
  <Cyl p={[0, 0.03, 0]} r={0.16} h={0.06} m={m.stand} seg={14} />
  <Cyl p={[0, 1.05, 0]} r={0.03} h={1.9} m={teal ? m.tubeT : m.tubeO} seg={10} />
  <mesh position={[0, 1.05, 0.05]} material={teal ? m.glowT : m.glowO} scale={[1.1, 2.6, 1]}><planeGeometry args={[1, 1]} /></mesh></group>);

// ---------- STUDIO ----------
const Studio: React.FC<{m: NongkrongMats; f: number}> = ({m}) => {
  const r = STUDIO, tw = TABLE.x1 - TABLE.x0, td = TABLE.z1 - TABLE.z0, tcx = (TABLE.x0 + TABLE.x1) / 2, tcz = (TABLE.z0 + TABLE.z1) / 2, ty = TABLE.h;
  return (<>
    <Shell r={r} m={m} />
    {/* colour washes on the curtain: magenta left, teal right, warm behind the hosts */}
    <mesh position={[-2.9, 1.6, r.z0 + 0.05]} material={m.washM} scale={[3.2, 3.4, 1]}><planeGeometry args={[1, 1]} /></mesh>
    <mesh position={[3.0, 1.6, r.z0 + 0.05]} material={m.washT} scale={[3.2, 3.4, 1]}><planeGeometry args={[1, 1]} /></mesh>
    <mesh position={[0.2, 1.3, r.z0 + 0.07]} material={m.warmGlow} scale={[5.2, 2.6, 1]}><planeGeometry args={[1, 1]} /></mesh>
    <Tube m={m} p={[-3.55, 0, -1.9]} /><Tube m={m} p={[3.55, 0, -1.9]} teal />
    {SEATS.map((s, i) => <Chair key={i} m={m} p={s} />)}
    {/* the table */}
    <group position={[tcx, 0, tcz]}>
      <Box p={[0, ty - 0.03, 0]} s={[tw, 0.06, td]} m={m.ash} />
      <Box p={[0, ty - 0.075, 0]} s={[tw - 0.06, 0.03, td - 0.05]} m={m.ashEdge} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <Box key={i} p={[sx * (tw / 2 - 0.1), (ty - 0.09) / 2, sz * (td / 2 - 0.08)]} s={[0.06, ty - 0.09, 0.06]} m={m.black} />)}
      <Fern m={m} p={[0, ty, -0.08]} />
      {[-1.2, -0.52, 0.52, 1.25].map((x) => <Glass key={x} m={m} p={[x + 0.18, ty, 0.04]} />)}
      <Mug m={m} p={[-0.9, ty, -0.12]} /><Mug m={m} p={[0.95, ty, -0.14]} />
      {/* the desk front and ends: a wooden modesty panel (legs and chair bases stay hidden, as at a real podcast desk) */}
      <Box p={[0, (ty - 0.08) / 2, td / 2 - 0.03]} s={[tw - 0.04, ty - 0.08, 0.04]} m={m.ashEdge} />
      {[-1, 1].map((sx) => <Box key={sx} p={[sx * (tw / 2 - 0.03), (ty - 0.08) / 2, 0]} s={[0.04, ty - 0.1, td - 0.14]} m={m.ashEdge} />)}
      <group position={[-0.22, ty + 0.006, 0.06]} rotation={[0, 0.4, 0]}><Box p={[0, 0, 0]} s={[0.08, 0.012, 0.16]} m={m.phone} /></group>
      <group position={[0.3, ty + 0.006, 0.08]} rotation={[0, -0.3, 0]}><Box p={[0, 0, 0]} s={[0.08, 0.012, 0.16]} m={m.phone} /></group>
    </group>
  </>);
};

// ---------- SUROPATI ----------
/** a huge shady rain tree: a tall trunk forking into a wide cloud of canopy */
const BigTree: React.FC<{m: NongkrongMats; p: V3; s?: number; k?: number}> = ({m, p, s = 1, k = 0}) => (<group position={p} scale={s}>
  <Cyl p={[0, 1.4, 0]} r={0.22} rr={0.32} h={2.8} m={m.trunk} seg={9} />
  <Cyl p={[-0.45, 3.0, 0]} r={0.1} rr={0.16} h={1.4} m={m.trunkDark} r3={[0, 0, 0.6]} seg={7} />
  <Cyl p={[0.5, 3.1, 0.1]} r={0.1} rr={0.16} h={1.5} m={m.trunkDark} r3={[0.1, 0, -0.6]} seg={7} />
  {([[0, 4.1, 0, 1.6], [-1.3, 3.7, 0.2, 1.2], [1.4, 3.8, -0.1, 1.25], [-0.6, 4.6, -0.5, 1.1], [0.8, 4.7, 0.4, 1.0], [0.2, 3.5, 0.8, 1.0]] as number[][]).map(([x, y, z, r], i) =>
    <mesh key={i} position={[x, y, z]} material={m.canopy[(i + k) % 3]} castShadow><sphereGeometry args={[r, 14, 10]} /></mesh>)}
</group>);
const Bench: React.FC<{m: NongkrongMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Box p={[0, 0.2, 0]} s={[0.42, 0.4, 0.42]} m={m.stone} /></group>);
const LampPost: React.FC<{m: NongkrongMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl p={[0, 0.15, 0]} r={0.12} h={0.3} m={m.lampPole} seg={10} />
  <Cyl p={[0, 1.8, 0]} r={0.045} h={3.4} m={m.lampPole} seg={8} />
  <mesh position={[0, 3.6, 0]} material={m.lampGlobe}><sphereGeometry args={[0.17, 14, 10]} /></mesh>
  <Cyl p={[0, 3.44, 0]} r={0.09} h={0.06} m={m.lampPole} seg={10} /></group>);
const Kicker: React.FC<{m: NongkrongMats; p: V3}> = ({m, p}) => {
  const geo = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1.3, 0); s.lineTo(1.3, 0.42); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: 1.0, bevelEnabled: false}); g.translate(-0.65, 0, -0.5); return g; }, []);
  return (<group position={p}><mesh geometry={geo} material={m.ramp} castShadow receiveShadow />
    <Box p={[0.65, 0.42, 0]} s={[0.05, 0.03, 1.03]} m={m.coping} /></group>);
};
const FlowerBed: React.FC<{m: NongkrongMats; p: V3; w: number; d: number}> = ({m, p, w, d}) => (<group position={p}>
  <Box p={[0, 0.14, 0]} s={[w, 0.28, d]} m={m.stone} />
  <mesh position={[0, 0.29, 0]} rotation={FLOOR} material={m.flowers}><planeGeometry args={[w - 0.1, d - 0.1]} /></mesh></group>);
const Fountain: React.FC<{m: NongkrongMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl p={[0, 0.22, 0]} r={2.0} h={0.44} m={m.stone} seg={28} />
  <Cyl p={[0, 0.4, 0]} r={1.85} h={0.06} m={m.water} seg={28} />
  <Cyl p={[0, 0.8, 0]} r={0.22} rr={0.32} h={0.9} m={m.stone} seg={12} />
  <Cyl p={[0, 1.3, 0]} r={0.7} rr={0.5} h={0.12} m={m.stone} seg={16} />
  <mesh position={[0, 2.0, 0]} material={m.spray}><coneGeometry args={[0.18, 1.4, 10, 1, true]} /></mesh>
  <mesh position={[0, 0.9, 0]} rotation={[Math.PI, 0, 0]} material={m.spray}><coneGeometry args={[1.2, 0.9, 16, 1, true]} /></mesh></group>);
const Pendopo: React.FC<{m: NongkrongMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Box p={[0, 0.12, 0]} s={[2.6, 0.24, 2.6]} m={m.stone} />
  {[[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].map(([x, z], i) => <Box key={i} p={[x, 1.3, z]} s={[0.12, 2.2, 0.12]} m={m.wood} />)}
  <mesh position={[0, 2.9, 0]} rotation={[0, Math.PI / 4, 0]} material={m.roofDark} castShadow><coneGeometry args={[2.3, 1.2, 4]} /></mesh></group>);
export const Gerobak: React.FC<{m: NongkrongMats; c: GerobakP}> = ({m, c}) => { const k = c.sign % 3;
  return (<group position={[c.x, 0, c.z]}>
    {/* body */}
    <Box p={[0, 0.72, 0]} s={[1.3, 0.56, 0.62]} m={m.cartWood[k]} />
    <Box p={[0, 1.0, 0]} s={[1.36, 0.04, 0.68]} m={m.cartTrim} />
    <mesh position={[0, 0.74, 0.322]} material={m.cartSign[k]}><planeGeometry args={[1.16, 0.36]} /></mesh>
    {/* glass display box with the snacks */}
    <group position={[0, 1.02, -0.02]}>
      {[[-0.56, -0.24], [0.56, -0.24], [-0.56, 0.24], [0.56, 0.24]].map(([x, z], i) => <Box key={i} p={[x, 0.2, z]} s={[0.03, 0.4, 0.03]} m={m.frame} />)}
      <Box p={[0, 0.405, 0]} s={[1.16, 0.03, 0.52]} m={m.frame} />
      <Box p={[0, 0.2, 0]} s={[1.1, 0.38, 0.46]} m={m.glass} cast={false} />
      {Array.from({length: 8}, (_, i) => <Box key={i} p={[-0.4 + (i % 4) * 0.12, 0.05 + Math.floor(i / 4) * 0.07, 0.05]} s={[0.09, 0.06, 0.09]} r={[0, i * 0.4, 0]} m={m.tahu} />)}
      {[0.28, 0.4].map((x, i) => <Cyl key={i} p={[x, 0.03 + i * 0.03, 0.05]} r={0.07} rr={0.05} h={0.04} m={m.cobek} seg={12} />)}
    </group>
    {/* awning on four poles */}
    {[[-0.62, -0.28], [0.62, -0.28], [-0.62, 0.28], [0.62, 0.28]].map(([x, z], i) => <Box key={'p' + i} p={[x, 1.42, z]} s={[0.03, 0.82, 0.03]} m={m.frame} />)}
    <mesh position={[0, 1.86, 0.02]} rotation={[-Math.PI / 2 + 0.12, 0, 0]} material={m.awning[k]} castShadow><planeGeometry args={[1.5, 0.86]} /></mesh>
    {/* wheels (axle front-back), a wooden leg and the push handles */}
    {[0.34, -0.34].map((z) => <group key={z} position={[0.32, 0.3, z]}><Cyl p={[0, 0, 0]} r={0.28} h={0.04} m={m.tyre} r3={[Math.PI / 2, 0, 0]} seg={20} /><Cyl p={[0, 0, z > 0 ? 0.02 : -0.02]} r={0.08} h={0.02} m={m.hub} r3={[Math.PI / 2, 0, 0]} seg={12} /></group>)}
    <Box p={[-0.5, 0.22, 0]} s={[0.06, 0.44, 0.5]} m={m.cartWood[k]} />
    {[-0.26, 0.26].map((z) => <Box key={z} p={[-0.88, 0.92, z]} s={[0.5, 0.04, 0.04]} m={m.frame} />)}
  </group>);
};
export const Board: React.FC<{m: NongkrongMats; b: BoardP; i: number}> = ({m, b, i}) => (<group position={b.p} rotation={[0, b.ry ?? 0, 0]}>
  <Box p={[0, 0.07, 0]} s={[0.8, 0.025, 0.21]} m={m.deck[i % 3]} />
  <Box p={[0, 0.0835, 0]} s={[0.78, 0.003, 0.19]} m={m.grip} cast={false} />
  {[[-0.26, -0.08], [-0.26, 0.08], [0.26, -0.08], [0.26, 0.08]].map(([x, z], k) => <Cyl key={k} p={[x, 0.03, z]} r={0.03} h={0.04} m={m.wheel} r3={[Math.PI / 2, 0, 0]} seg={10} />)}
</group>);
const Suropati: React.FC<{m: NongkrongMats; st: NongkrongState}> = ({m, st}) => {
  const C = TAMAN.cx;
  return (<>
    <mesh position={[C, 9, -34]} material={m.sky}><planeGeometry args={[120, 36]} /></mesh>
    <Plane p={[C, -0.03, -10]} s={[90, 50]} m={m.lawn} r={FLOOR} />
    <Plane p={[C, 0, 3.5]} s={[34, 15]} m={m.paving} r={FLOOR} />
    <Plane p={[C + 2.5, -0.012, -13]} s={[3.2, 18]} m={m.paving} r={FLOOR} />
    <Box p={[C, 0.04, -4.2]} s={[34, 0.08, 0.1]} m={m.curb} />
    {/* white Menteng houses far behind the trees */}
    {[[C - 18, 6], [C - 6, 7], [C + 7, 6], [C + 19, 7]].map(([x, w], i) => <group key={i} position={[x, 0, -27]}>
      <Box p={[0, 1.8, 0]} s={[w, 3.6, 2]} m={m.house} /><mesh position={[0, 4.2, 0]} rotation={[0, Math.PI / 4, 0]} scale={[w / 2.4, 1, 1.2]} material={m.roofTile}><coneGeometry args={[1.7, 1.3, 4]} /></mesh></group>)}
    {/* the giant shady trees */}
    {([[C - 14, -6.5, 1.3], [C - 8.5, -9, 1.5], [C - 3.2, -6.0, 1.2], [C + 3.8, -9.5, 1.5], [C + 6.8, -5.6, 1.15], [C + 13.5, -7.0, 1.4],
      [C - 18, -12, 1.6], [C + 18, -12, 1.6], [C - 1, -15, 1.7], [C + 10, -16, 1.6], [C - 11, -17, 1.7]] as [number, number, number][]).map(([x, z, s], i) =>
      <BigTree key={i} m={m} p={[x, 0, z]} s={s} k={i} />)}
    {/* hedges + flower beds, the stone sign on its planter */}
    <Box p={[C - 9, 0.3, -4.4]} s={[7, 0.6, 0.6]} m={m.hedge} /><Box p={[C + 11, 0.3, -4.4]} s={[8, 0.6, 0.6]} m={m.hedge} />
    <FlowerBed m={m} p={[C - 3.6, 0, -3.4]} w={3.6} d={1.2} />
    <group position={[C - 3.6, 0, -3.55]} rotation={[-0.05, 0, 0]}><mesh position={[0, 0.82, 0]} material={m.stoneSign}><planeGeometry args={[3.0, 0.88]} /></mesh>
      <Box p={[0, 0.55, -0.06]} s={[2.9, 0.62, 0.1]} m={m.stoneDark} /></group>
    <FlowerBed m={m} p={[C + 3.4, 0, -3.3]} w={2.6} d={1.0} />
    <LampPost m={m} p={[C - 7.0, 0, -3.0]} /><LampPost m={m} p={[C + 0.6, 0, -3.2]} /><LampPost m={m} p={[C + 9.4, 0, -3.1]} />
    {[[C - 5.6, -2.7], [C - 1.5, -2.8], [C + 5.0, -2.75], [C + 6.0, -2.85]].map(([x, z], i) => <Bench key={i} m={m} p={[x, 0, z]} />)}
    <Fountain m={m} p={[C + 10.5, 0, -9.0]} />
    <Pendopo m={m} p={[C - 12.5, 0, -9.5]} />
    {/* skate spot */}
    <Kicker m={m} p={KICKER} />
    <group position={[(LEDGE.x0 + LEDGE.x1) / 2, 0, (LEDGE.z0 + LEDGE.z1) / 2]}>
      <Box p={[0, LEDGE.h / 2, 0]} s={[LEDGE.x1 - LEDGE.x0, LEDGE.h, LEDGE.z1 - LEDGE.z0]} m={m.concrete} />
      <Box p={[0, LEDGE.h + 0.012, (LEDGE.z1 - LEDGE.z0) / 2 - 0.02]} s={[LEDGE.x1 - LEDGE.x0, 0.025, 0.05]} m={m.coping} /></group>
    {st.carts.map((c, i) => <Gerobak key={'c' + i} m={m} c={c} />)}
    {st.boards.map((b, i) => <Board key={'b' + i} m={m} b={b} i={i} />)}
  </>);
};

/** the current room (only one is drawn per frame) */
export const NongkrongSet: React.FC<{m: NongkrongMats; f: number; st: NongkrongState}> = ({m, f, st}) => (<>
  {st.room === 'studio' && <Studio m={m} f={f} />}
  {st.room === 'suropati' && <Suropati m={m} st={st} />}
</>);
/** practical lights (the engine adds the sun / sky / interior lamp) */
export const NongkrongLights: React.FC<{room: NRoom}> = ({room}) => (<>
  {room === 'studio' && <>
    <pointLight position={[0, 1.9, 2.4]} intensity={10} distance={7} decay={1.4} color={'#fff0dc'} />
    <pointLight position={[-1.2, 2.4, -0.2]} intensity={4} distance={4} decay={1.5} color={'#ffcf8a'} />
    <pointLight position={[1.2, 2.4, -0.2]} intensity={4} distance={4} decay={1.5} color={'#ffcf8a'} />
    <pointLight position={[-3.2, 1.8, -1.6]} intensity={4} distance={4} decay={1.5} color={'#ff5ab0'} />
    <pointLight position={[3.2, 1.8, -1.6]} intensity={4} distance={4} decay={1.5} color={'#4ae0f0'} />
  </>}
</>);

/** solids x0 x1 y0 y1 z0 z1 name (camera / occlusion + logic). Seats and carts are not solids. */
type B = [number, number, number, number, number, number, string];
export function nongkrongSolids(): B[] {
  const r = STUDIO, C = TAMAN.cx;
  return [
    [r.x0 - 0.2, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0 - 0.2, r.z0 + 0.02, 'studio curtain back'],
    [r.x0 - 0.2, r.x0 + 0.02, -0.2, r.h + 0.2, r.z0, r.z1, 'studio curtain left'], [r.x1 - 0.02, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0, r.z1, 'studio curtain right'],
    [r.x0, r.x1, r.h - 0.02, r.h + 0.2, r.z0, r.z1, 'studio ceiling'],
    [TABLE.x0, TABLE.x1, 0, TABLE.h, TABLE.z0, TABLE.z1, 'podcast table'],
    [C - 5.4, C - 1.8, 0, 1.3, -4.0, -2.8, 'sign planter'], [C + 2.1, C + 4.7, 0, 0.3, -3.8, -2.8, 'flower bed'],
    [KICKER[0] - 0.65, KICKER[0] + 0.65, 0, 0.42, KICKER[2] - 0.5, KICKER[2] + 0.5, 'kicker'],
    [LEDGE.x0, LEDGE.x1, 0, LEDGE.h, LEDGE.z0, LEDGE.z1, 'ledge'],
  ];
}
export const nongkrongLogicSolids = (): B[] => nongkrongSolids().filter((b) => !b[6].includes('ceiling'));
