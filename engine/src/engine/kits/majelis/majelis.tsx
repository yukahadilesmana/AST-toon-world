// ENGINE kit "majelis": a talk-show studio for FOUR hosts in a row behind a long low table, plus the cutaways of the story told on it
// (made for "Ustadz berantem", 2026-12-09). One kit, rooms far apart on x:
//   STUDIO  (x -4.2..4.2)  emerald back wall with a gold star lattice, maroon acoustic side panels, honey floor, kilim rug, a long mustard
//           sofa with four seats (A B C D, left to right), a long low pine table (tea glasses, a plate of dates, tissues), brass lanterns,
//           a red ON AIR sign, a book shelf, plants
//   PENJARA (x 16..22)     a prison cell seen through its bars: blue brick walls, ochre floor, bunk with an orange blanket, a barred window
//                          with a sun patch, tally marks on the wall; the barred door slides shut (st.door 0 open .. 1 shut)
//   TRAVEL  (x 36..42)     a travel haji-umroh office: coral walls, teal-and-cream tiles, a teal counter with a gold TRAVEL UMROH plate,
//                          a plane + dome poster, three wall clocks, stacked suitcases, cash piling up on the counter (st.cash 0..1)
//   MASJID  (x 54..66)     open air: a white mosque with a green dome + minaret behind a green fence and gate, a terracotta paved street,
//                          the JADWAL KHOTIB JUMAT board, palms, a painted sky backdrop (nobody fights inside: the scuffle is out on the street)
//   PETA    (x 74..86)     a giant paper map of Jakarta lying on a desk (a giant pencil and mug beside it): SETIABUDI -> PULOGADUNG,
//                          a dotted route drawn as he walks (st.route 0..1), two map pins popping up (st.pinA / st.pinB)
//   GOLF    (x 96..114)    open air (added for "Bapak-bapak ngebetin baju", 2026-12-14): a striped green fairway, a putting green with a red
//                          flag, a sand bunker, round trees, a white golf cart, a golf bag, a painted sky backdrop
//   PRAPATAN (x 116..134)  a street corner in the sun: asphalt with a zebra crossing, a traffic light, a turquoise warung with a red
//                          shutter + sign, a wooden pos ronda with a chess board (st.chess), a mango tree, a gutter and a curb
//   LORONG  (x 138..148)   a dim stone hall lit by candles: grey stone blocks, an arched window, iron candle stands, a wooden bench
//   FX      camera-facing comic cards usable in any room (see FxKind)
// Ground y = 0, back walls at -z, the camera side is +z. All story state comes in MajelisState (pure function of the frame).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';
import {cv, tx, INK, FONT, rrect, fitFont, outlined, ink, note, drawTag, drawBurst, drawText, drawQ, drawTear, drawStar, drawSweat, drawGlow, drawLeaf, drawOnAir,
  Bill, Box, Cyl, Plane, Plant} from '../studio/studio';

export type MRoom = 'studio' | 'penjara' | 'travel' | 'masjid' | 'peta' | 'golf' | 'prapatan' | 'lorong';
export type FxKind = 'q' | 'hah' | 'wk' | 'ha' | 'plak' | 'buk' | 'miliar' | 'kasus' | 'twist' | 'tag' | 'hmm' | 'jauh' | 'tear' | 'sweat' | 'star' | 'dust' | 'khilaf'
  | 'kartu' | 'jangan' | 'kebet' | 'pucat' | 'gerah' | 'ctar' | 'davinci' | 'golfc' | 'relasi' | 'perempatan' | 'kaya';
export type MFx = {kind: FxKind; p: V3; k: number; s?: number; rz?: number};
export type MajelisState = {room: MRoom; door: number; cash: number; route: number; pinA: number; pinB: number; fx: MFx[]};
export const MAJELIS0 = (room: MRoom): MajelisState => ({room, door: 1, cash: 0, route: 0, pinA: 0, pinB: 0, fx: []});

// ---------- layout ----------
type RoomBox = {x0: number; x1: number; z0: number; z1: number; h: number};
export const STUDIO: RoomBox = {x0: -4.2, x1: 4.2, z0: -2.4, z1: 12, h: 3.2};
export const PENJARA: RoomBox = {x0: 16, x1: 22, z0: -2.2, z1: 0.55, h: 3.0};
export const TRAVEL: RoomBox = {x0: 36, x1: 42, z0: -2.2, z1: 9, h: 3.0};
export const TABLE = {x0: -2.0, x1: 2.0, z0: -0.42, z1: 0.12, h: 0.48};
/** the four hosts, left to right as the viewer sees them: A (narrator, white kopiah), B (big, black peci), C (turban), D (peci + glasses) */
export const SEATS: V3[] = [[-1.62, 0, -0.82], [-0.54, 0, -0.9], [0.54, 0, -0.9], [1.62, 0, -0.82]];
const SOFA_Z = -1.2;
export const CELL_BARS_Z = 0.5;
/** people stand right behind the bars with their faces in the gaps (bars every 0.3 m; door bars 18.35 .. 19.55) */
export const CELL1: V3 = [18.8, 0, 0.26];                        // the told ustadz, at the door
export const CELL_B: V3 = [18.5, 0, 0.26], CELL_D: V3 = [19.1, 0, 0.26];   // the two khotibs at the end
export const DESK_UST: V3 = [39, 0, -0.95];                       // the travel boss behind his counter
export const COUNTER = {x0: 37.9, x1: 40.1, z0: -0.62, z1: -0.22, h: 0.72};
export const GATE_X = 60;
export const BOARD: V3 = [61.95, 0, -0.85];
export const MAP = {x0: 75, x1: 85, z0: -3.6, z1: 3.4};
/** golf: the hosts' spot on the fairway, the flag on the green */
export const GOLF_FLAG: V3 = [106.4, 0, -4.2];
/** prapatan: the pos ronda platform (seat height 0.45) and where the kebet bapak stands */
export const RONDA = {x0: 122.6, x1: 125.4, z0: -1.55, z1: -0.55, h: 0.45};
export const CATUR_A: V3 = [123.25, 0, -0.95], CATUR_B: V3 = [124.75, 0, -0.95], KEBET_P: V3 = [126.6, 0, 0.15];
export const LORONG: RoomBox = {x0: 138, x1: 148, z0: -2.4, z1: 6, h: 3.6};
export const RAHIB_P: V3 = [143, 0, -0.5];
/** the route on the map (world x, z): Setiabudi (front left) -> Pulogadung (back right) */
export const ROUTE: [number, number][] = [[77.7, 1.35], [78.7, 0.95], [79.55, 0.25], [80.4, -0.05], [81.25, -0.55], [82.1, -1.05]];
export function routeAt(u: number): V3 {
  const L: number[] = [0]; for (let i = 1; i < ROUTE.length; i++) L.push(L[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]));
  const d = Math.min(1, Math.max(0, u)) * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < d) i++;
  const a = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
  return [ROUTE[i - 1][0] + (ROUTE[i][0] - ROUTE[i - 1][0]) * a, 0, ROUTE[i - 1][1] + (ROUTE[i][1] - ROUTE[i - 1][1]) * a];
}

// ---------- textures ----------
type G2 = CanvasRenderingContext2D;
let seed = 73; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function star8(g: G2, x: number, y: number, r: number) { g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + Math.PI / 8, rr = i % 2 ? r * 0.72 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
/** emerald wall with a gold eight-point star lattice */
function drawLattice() { const [c, g] = cv(256, 256); g.fillStyle = '#17845e'; g.fillRect(0, 0, 256, 256);
  const v = g.createRadialGradient(128, 128, 10, 128, 128, 180); v.addColorStop(0, 'rgba(255,255,255,.08)'); v.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#e8b84a'; g.lineWidth = 7; g.lineJoin = 'round';
  for (const [x, y] of [[128, 128], [0, 0], [256, 0], [0, 256], [256, 256]]) { star8(g, x, y, 58); g.stroke(); }
  for (const [x, y] of [[128, 0], [128, 256], [0, 128], [256, 128]]) { g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x, y - 26); g.lineTo(x + 26, y); g.lineTo(x, y + 26); g.closePath(); g.stroke(); }
  g.lineWidth = 4; for (const [a, b, cc, d] of [[128, 70, 128, 26], [128, 186, 128, 230], [70, 128, 26, 128], [186, 128, 230, 128]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(cc, d); g.stroke(); }
  g.fillStyle = '#f6d27a'; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill();
  return c; }
function drawPanels(base: string, dark: string, hi: string) { const [c, g] = cv(256, 512); g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  for (let y = 10; y < 512; y += 26) { g.beginPath(); for (let x = 0; x <= 256; x += 8) { const yy = y + 6 * Math.sin((x / 256) * Math.PI * 2 + y * 0.07); if (x) g.lineTo(x, yy); else g.moveTo(x, yy); }
    g.lineWidth = 9; g.strokeStyle = dark; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = hi; g.stroke(); }
  g.strokeStyle = '#2a0e16'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 504); return c; }
function drawPlanks(cols: string[]) { const [c, g] = cv(512, 512);
  for (let r = 0; r < 8; r++) { const y = r * 64, off = (r * 173) % 512;
    for (let k = -2; k < 3; k++) { const x = off + k * 256; g.fillStyle = cols[(r + k + 4) % cols.length]; g.fillRect(x, y, 256, 64);
      g.strokeStyle = 'rgba(90,50,20,.25)'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const yy = y + 10 + rnd() * 44; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + 80, yy + 4, x + 170, yy - 4, x + 256, yy + 1); g.stroke(); }
      g.fillStyle = 'rgba(60,30,12,.55)'; g.fillRect(x, y, 3, 64); }
    g.fillStyle = 'rgba(60,30,12,.6)'; g.fillRect(0, y, 512, 3); }
  return c; }
function drawKilim() { const [c, g] = cv(768, 320); g.fillStyle = '#c8322a'; g.fillRect(0, 0, 768, 320);
  g.fillStyle = '#f6e6c4'; g.fillRect(18, 18, 732, 284); g.fillStyle = '#c8322a'; g.fillRect(32, 32, 704, 256);
  for (let x = 60; x < 720; x += 72) { g.fillStyle = '#f2b234'; g.beginPath(); g.moveTo(x, 160); g.lineTo(x + 36, 100); g.lineTo(x + 72, 160); g.lineTo(x + 36, 220); g.closePath(); g.fill();
    g.fillStyle = '#1f7f8a'; g.beginPath(); g.moveTo(x + 18, 160); g.lineTo(x + 36, 130); g.lineTo(x + 54, 160); g.lineTo(x + 36, 190); g.closePath(); g.fill(); }
  g.strokeStyle = '#f6e6c4'; g.lineWidth = 6; for (const y of [70, 250]) { g.beginPath(); for (let x = 36; x <= 732; x += 24) g.lineTo(x, y + (x / 24 % 2 ? 9 : -9)); g.stroke(); }
  g.fillStyle = '#f6e6c4'; for (let x = 6; x < 768; x += 14) { g.fillRect(x, 0, 5, 9); g.fillRect(x, 311, 5, 9); }
  return c; }
function drawPine() { const [c, g] = cv(512, 128); g.fillStyle = '#ecc68c'; g.fillRect(0, 0, 512, 128);
  for (let r = 0; r < 2; r++) { const y = r * 64; g.fillStyle = r % 2 ? 'rgba(200,140,70,.18)' : 'rgba(255,230,180,.2)'; g.fillRect(0, y, 512, 64);
    g.strokeStyle = 'rgba(160,100,40,.35)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { const yy = y + 6 + rnd() * 52; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(150, yy + 6, 330, yy - 6, 512, yy + 2); g.stroke(); }
    g.fillStyle = 'rgba(120,70,30,.5)'; g.fillRect(0, y, 512, 2); }
  return c; }
function drawBooks() { const [c, g] = cv(512, 128); g.clearRect(0, 0, 512, 128); const cols = ['#e2312b', '#2f6fd0', '#f2b234', '#2faa6a', '#7a5ae0', '#e8783a', '#1f7f8a'];
  let x = 4; while (x < 500) { const w = 16 + rnd() * 14, h = 80 + rnd() * 44; g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(x, 128 - h, w, h);
    g.fillStyle = '#f6d27a'; g.fillRect(x + 3, 128 - h + 12, w - 6, 4); g.fillRect(x + 3, 128 - 18, w - 6, 4); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x, 128 - h, w, h); x += w + 2; }
  return c; }
// penjara
function drawBricks(base: string, mortar: string, hi: string) { const [c, g] = cv(512, 512); g.fillStyle = mortar; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) for (let k = -1; k < 5; k++) { const x = k * 128 + (r % 2) * 64, y = r * 32;
    g.fillStyle = base; g.fillRect(x + 3, y + 3, 122, 26); g.fillStyle = hi; g.fillRect(x + 3, y + 3, 122, 5); g.fillStyle = 'rgba(0,0,0,' + (0.04 + rnd() * 0.1).toFixed(2) + ')'; g.fillRect(x + 3, y + 3, 122, 26); }
  return c; }
function drawConcrete() { const [c, g] = cv(256, 256); g.fillStyle = '#d8a44e'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(120,70,20,.18)' : 'rgba(255,240,200,.2)'; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(90,50,20,.35)'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); return c; }
function drawBlanket() { const [c, g] = cv(256, 128); g.fillStyle = '#f07a2a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ffd23a'; for (const y of [18, 96]) g.fillRect(0, y, 256, 14);
  g.fillStyle = '#c8501a'; for (const y of [36, 78]) g.fillRect(0, y, 256, 6); return c; }
function drawTally() { const [c, g] = cv(256, 128); g.clearRect(0, 0, 256, 128); g.strokeStyle = 'rgba(240,240,255,.85)'; g.lineWidth = 5; g.lineCap = 'round';
  for (let grp = 0; grp < 3; grp++) { const x0 = 16 + grp * 80; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x0 + i * 13, 30 + rnd() * 6); g.lineTo(x0 + i * 13 + 2, 96); g.stroke(); }
    g.beginPath(); g.moveTo(x0 - 6, 80); g.lineTo(x0 + 50, 44); g.stroke(); } return c; }
// travel
function drawCoral() { const [c, g] = cv(256, 256); g.fillStyle = '#f2703e'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ff8a52'; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 32, 256);
  return c; }
function drawChecker(a: string, b: string) { const [c, g] = cv(256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 64, j * 64, 64, 64); }
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); }
  return c; }
function drawPoster() { const [c, g] = cv(512, 680); const sky = g.createLinearGradient(0, 0, 0, 680); sky.addColorStop(0, '#2f9ae8'); sky.addColorStop(0.6, '#9fdcff'); sky.addColorStop(0.61, '#f2c66a'); sky.addColorStop(1, '#e8a24a');
  g.fillStyle = sky; g.fillRect(0, 0, 512, 680);
  g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(180, 410); g.lineTo(180, 330); g.quadraticCurveTo(256, 230, 332, 330); g.lineTo(332, 410); g.closePath(); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#2faa6a'; g.beginPath(); g.moveTo(205, 330); g.quadraticCurveTo(256, 250, 307, 330); g.closePath(); g.fill(); g.stroke();
  for (const x of [120, 392]) { g.fillStyle = '#fffaf0'; g.fillRect(x - 14, 250, 28, 160); g.strokeRect(x - 14, 250, 28, 160); g.fillStyle = '#2faa6a'; g.beginPath(); g.moveTo(x - 18, 250); g.lineTo(x, 210); g.lineTo(x + 18, 250); g.closePath(); g.fill(); g.stroke(); }
  g.save(); g.translate(330, 150); g.rotate(-0.25); g.fillStyle = '#ffffff';   // plane
  g.beginPath(); g.ellipse(0, 0, 110, 20, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
  g.beginPath(); g.moveTo(-10, 0); g.lineTo(-50, 70); g.lineTo(-20, 70); g.lineTo(30, 0); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-80, -5); g.lineTo(-108, -46); g.lineTo(-90, -46); g.lineTo(-60, -5); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#2f6fd0'; for (let x = -60; x < 80; x += 22) { g.beginPath(); g.arc(x, -4, 5, 0, 7); g.fill(); } g.restore();
  outlined(g, 'UMROH', 256, 500, fitFont(g, 'UMROH', 120, 440), '#ffffff', INK, 0.16);
  outlined(g, '& HAJI PLUS', 256, 600, fitFont(g, '& HAJI PLUS', 64, 420), '#ffd23a', INK, 0.16);
  g.lineWidth = 16; g.strokeStyle = INK; g.strokeRect(0, 0, 512, 680); return c; }
function drawPlate() { const [c, g] = cv(768, 160); const v = g.createLinearGradient(0, 0, 0, 160); v.addColorStop(0, '#ffe08a'); v.addColorStop(0.5, '#e8b84a'); v.addColorStop(1, '#b8801a');
  g.fillStyle = v; rrect(g, 4, 4, 760, 152, 24); g.fill(); ink(g, 8); outlined(g, 'TRAVEL UMROH', 384, 84, fitFont(g, 'TRAVEL UMROH', 96, 700), '#1f5a4a', '#fff6d0', 0.08); return c; }
function drawClocks() { const [c, g] = cv(768, 300); g.clearRect(0, 0, 768, 300);
  ['JAKARTA', 'JEDDAH', 'MADINAH'].forEach((n, i) => { const x = 128 + i * 256; g.beginPath(); g.arc(x, 120, 96, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); ink(g, 12);
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.fillStyle = INK; g.fillRect(x + Math.cos(a) * 78 - 4, 120 + Math.sin(a) * 78 - 4, 8, 8); }
    const h = [0.9, -1.2, -0.9][i]; g.lineCap = 'round'; g.lineWidth = 10; g.strokeStyle = INK; g.beginPath(); g.moveTo(x, 120); g.lineTo(x + Math.cos(h) * 44, 120 + Math.sin(h) * 44); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(x, 120); g.lineTo(x + Math.cos(h * 3) * 70, 120 + Math.sin(h * 3) * 70); g.stroke();
    rrect(g, x - 110, 236, 220, 54, 14); g.fillStyle = '#1f5a4a'; g.fill(); ink(g, 6); outlined(g, n, x, 264, fitFont(g, n, 40, 190), '#ffffff', INK, 0.02); });
  return c; }
// masjid
function drawSky() { const [c, g] = cv(1024, 512); const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, '#3a9ef0'); v.addColorStop(0.7, '#9fdcff'); v.addColorStop(1, '#d8f2ff');
  g.fillStyle = v; g.fillRect(0, 0, 1024, 512);
  for (const [x, y, s] of [[160, 120, 1], [520, 80, 1.3], [860, 150, 0.9], [330, 260, 0.7]]) { g.fillStyle = '#ffffff';
    for (const [dx, dy, r] of [[0, 0, 46], [50, -18, 58], [104, 0, 46], [52, 14, 50]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); } }
  return c; }
function drawPaving() { const [c, g] = cv(256, 256); g.fillStyle = '#9a4a32'; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) { const x = k * 64 + (r % 2) * 32, y = r * 32; g.fillStyle = ['#d9744a', '#cc6a42', '#e2805a'][(r + k + 9) % 3]; g.fillRect(x + 2, y + 2, 60, 28); }
  return c; }
function drawFacade() { const [c, g] = cv(1024, 512); g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#2faa6a'; g.fillRect(0, 0, 1024, 34); g.fillRect(0, 470, 1024, 42);
  g.fillStyle = '#e8b84a'; for (let x = 0; x < 1024; x += 32) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x + 16, 56); g.lineTo(x + 32, 34); g.closePath(); g.fill(); }
  for (let i = 0; i < 5; i++) { const x = 102 + i * 205, w = 150;   // arches: big centre door, windows either side
    const top = i === 2 ? 130 : 170, bot = i === 2 ? 470 : 380;
    g.beginPath(); g.moveTo(x - w / 2, bot); g.lineTo(x - w / 2, top + 60); g.quadraticCurveTo(x - w / 2, top, x, top - 30); g.quadraticCurveTo(x + w / 2, top, x + w / 2, top + 60); g.lineTo(x + w / 2, bot); g.closePath();
    g.fillStyle = i === 2 ? '#8a4a2a' : '#2f9ad8'; g.fill(); g.lineWidth = 14; g.strokeStyle = '#2faa6a'; g.stroke(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    if (i !== 2) { g.strokeStyle = '#fbf6ea'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, top - 20); g.lineTo(x, bot); g.moveTo(x - w / 2, top + 120); g.lineTo(x + w / 2, top + 120); g.stroke(); }
    else { g.strokeStyle = '#5a2a14'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); } }
  return c; }
function drawGateSign() { const [c, g] = cv(640, 160); g.fillStyle = '#1f8a5a'; rrect(g, 4, 4, 632, 152, 30); g.fill(); ink(g, 10); g.strokeStyle = '#e8b84a'; g.lineWidth = 6; rrect(g, 20, 18, 600, 124, 22); g.stroke();
  outlined(g, 'MASJID', 320, 84, fitFont(g, 'MASJID', 96, 520), '#ffe08a', INK, 0.1); return c; }
function drawBoard() { const [c, g] = cv(640, 520); g.fillStyle = '#fffaf0'; rrect(g, 6, 6, 628, 508, 26); g.fill(); ink(g, 12);
  g.save(); rrect(g, 6, 6, 628, 508, 26); g.clip(); g.fillStyle = '#1f8a5a'; g.fillRect(0, 0, 640, 150); g.restore();
  outlined(g, 'JADWAL', 320, 52, fitFont(g, 'JADWAL', 56, 560), '#ffe08a', INK, 0.08); outlined(g, 'KHOTIB JUMAT', 320, 110, fitFont(g, 'KHOTIB JUMAT', 58, 580), '#ffffff', INK, 0.08);
  g.fillStyle = INK; g.fillRect(6, 150, 628, 8);
  outlined(g, 'KHOTIB HARI INI:', 320, 210, fitFont(g, 'KHOTIB HARI INI:', 44, 540), '#2f6fd0', '#fffaf0', 0.02);
  rrect(g, 44, 252, 552, 120, 20); g.fillStyle = '#ffe08a'; g.fill(); ink(g, 7);
  outlined(g, 'UST. RIKO LUBIS', 320, 314, fitFont(g, 'UST. RIKO LUBIS', 70, 520), '#e2312b', INK, 0.1);
  for (const y of [412, 452]) { rrect(g, 70, y, 500, 16, 8); g.fillStyle = '#d8d2c4'; g.fill(); }
  return c; }
// peta: a hand-drawn map of the two districts on paper (x right = east, up = north = -z)
export const MAP_PX = 128;   // texture pixels per metre
function drawMap() { const W = (MAP.x1 - MAP.x0) * MAP_PX, H = (MAP.z1 - MAP.z0) * MAP_PX, [c, g] = cv(W, H);
  const X = (x: number) => (x - MAP.x0) * MAP_PX, Y = (z: number) => (z - MAP.z0) * MAP_PX;
  g.fillStyle = '#f6ecd2'; g.fillRect(0, 0, W, H);
  // districts: soft pastel blobs
  const blob = (x: number, z: number, rx: number, rz: number, col: string) => { g.beginPath(); for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2, w = 1 + 0.12 * Math.sin(a * 3 + x);
    g.lineTo(X(x) + Math.cos(a) * rx * MAP_PX * w, Y(z) + Math.sin(a) * rz * MAP_PX * w); } g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.setLineDash([16, 10]); g.strokeStyle = 'rgba(36,23,38,.45)'; g.stroke(); g.setLineDash([]); };
  blob(77.6, 1.6, 1.7, 1.1, '#ffd98a'); blob(82.4, -1.2, 1.9, 1.2, '#b8f0a0'); blob(79.4, -1.6, 1.5, 0.9, '#ffc0d8'); blob(80.6, 1.9, 1.4, 0.8, '#bfe0ff'); blob(83.6, 1.4, 1.1, 0.9, '#e0ccff'); blob(76.6, -1.8, 1.1, 0.9, '#c8f0e8');
  // river (Ciliwung) + roads
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(X(78.8), Y(3.4)); g.bezierCurveTo(X(79.6), Y(1.5), X(78.6), Y(0.2), X(79.8), Y(-1.0)); g.bezierCurveTo(X(80.6), Y(-2.0), X(79.6), Y(-2.8), X(80.4), Y(-3.6));
  g.lineWidth = 62; g.strokeStyle = INK; g.stroke(); g.lineWidth = 48; g.strokeStyle = '#6ac8ff'; g.stroke();
  const road = (pts: [number, number][], w = 40) => { g.beginPath(); pts.forEach(([x, z], i) => i ? g.lineTo(X(x), Y(z)) : g.moveTo(X(x), Y(z))); g.lineWidth = w + 14; g.strokeStyle = INK; g.stroke(); g.lineWidth = w; g.strokeStyle = '#ffffff'; g.stroke(); };
  road([[75, 0.6], [85, -0.2]]); road([[76.2, 3.4], [77.4, -3.6]]); road([[80.9, 3.4], [80.3, -3.6]], 34); road([[75, -2.4], [85, -2.0]], 30); road([[75, 2.6], [85, 2.4]], 30); road([[83.4, 3.4], [83.0, -3.6]], 30);
  road([[77.7, 1.35], [78.7, 0.95], [79.55, 0.25], [80.4, -0.05], [81.25, -0.55], [82.1, -1.05]], 46);
  // labels
  const label = (t: string, x: number, z: number, fs: number, col: string, rot = 0) => { g.save(); g.translate(X(x), Y(z)); g.rotate(rot); outlined(g, t, 0, 0, fs, col, '#fffaf0', 0.2); g.restore(); };
  label('SETIABUDI', 77.3, 2.25, 92, '#e2312b', -0.04); label('PULOGADUNG', 82.6, -2.15, 92, '#1f8a5a', -0.04);
  label('MENTENG', 79.3, -1.55, 54, '#7a5ae0'); label('MATRAMAN', 80.9, 1.95, 50, '#2f6fd0'); label('RAWAMANGUN', 83.7, 1.4, 44, '#7a3bd0'); label('SENAYAN', 76.4, -1.85, 46, '#1f7f8a');
  label('KALI CILIWUNG', 80.15, -2.75, 34, '#1f6fa0', 1.2);
  // compass rose + title cartouche
  const cx = X(84.1), cz = Y(-2.9); g.beginPath(); g.arc(cx, cz, 70, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); ink(g, 8);
  g.beginPath(); g.moveTo(cx, cz - 60); g.lineTo(cx + 18, cz); g.lineTo(cx, cz + 60); g.lineTo(cx - 18, cz); g.closePath(); g.fillStyle = '#e2312b'; g.fill(); ink(g, 5); outlined(g, 'U', cx, cz - 92, 44, INK, '#fffaf0', 0.1);
  rrect(g, X(75.3), Y(2.75), 520, 110, 20); g.fillStyle = '#fffaf0'; g.fill(); ink(g, 8); outlined(g, 'PETA JAKARTA', X(75.3) + 260, Y(2.75) + 58, 62, INK, '#fffaf0', 0.05);
  // paper edge + creases
  g.strokeStyle = 'rgba(120,90,40,.22)'; g.lineWidth = 6; for (const x of [W / 3, (2 * W) / 3]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
  g.lineWidth = 18; g.strokeStyle = INK; g.strokeRect(0, 0, W, H);
  return c; }
function drawDesk() { const [c, g] = cv(512, 512); const cols = ['#b8743a', '#a8662e', '#c27e40'];
  for (let r = 0; r < 4; r++) { g.fillStyle = cols[r % 3]; g.fillRect(0, r * 128, 512, 128); g.strokeStyle = 'rgba(70,35,12,.3)'; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) { const y = r * 128 + 10 + rnd() * 108; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 8, 340, y - 8, 512, y + 2); g.stroke(); } g.fillStyle = 'rgba(50,25,10,.6)'; g.fillRect(0, r * 128, 512, 4); }
  return c; }

// golf
function drawFairway() { const [c, g] = cv(512, 512); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#5cc85a' : '#4cb44e'; g.fillRect(0, i * 64, 512, 64); }
  for (let k = 0; k < 900; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(20,90,30,.16)' : 'rgba(220,255,180,.14)'; g.fillRect(rnd() * 512, rnd() * 512, 2, 5); } return c; }
function drawSand() { const [c, g] = cv(256, 256); g.fillStyle = '#f2dc9a'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 600; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(180,140,60,.25)' : 'rgba(255,250,220,.4)'; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 0, 7); g.fill(); } return c; }
function drawFlag() { const [c, g] = cv(256, 160); g.clearRect(0, 0, 256, 160); g.beginPath(); g.moveTo(6, 6); g.quadraticCurveTo(130, 30, 250, 70); g.quadraticCurveTo(130, 110, 6, 150); g.closePath(); g.fillStyle = '#e2312b'; g.fill(); ink(g, 9);
  outlined(g, '9', 90, 80, 64, '#ffffff', INK, 0.2); return c; }
// prapatan
function drawAsphalt() { const [c, g] = cv(512, 512); g.fillStyle = '#4a4a58'; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 1400; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.08)'; g.fillRect(rnd() * 512, rnd() * 512, 2, 2); }
  g.fillStyle = '#f6f2e6'; for (let x = 20; x < 512; x += 64) g.fillRect(x, 200, 36, 112);   // zebra crossing
  g.fillStyle = '#ffd23a'; for (let x = 0; x < 512; x += 96) { g.fillRect(x, 92, 54, 10); g.fillRect(x, 410, 54, 10); }   // lane dashes
  return c; }
function drawWarung() { const [c, g] = cv(1024, 512); g.fillStyle = '#1fb0a8'; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#18968f'; for (let y = 0; y < 512; y += 40) g.fillRect(0, y, 1024, 4);
  // red rolling shutter (left), open counter with snacks (right)
  g.fillStyle = '#d8322a'; g.fillRect(70, 170, 380, 342); g.fillStyle = '#b8261f'; for (let y = 178; y < 512; y += 18) g.fillRect(70, y, 380, 6); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(70, 170, 380, 342);
  g.fillStyle = '#3a2a22'; g.fillRect(540, 170, 420, 342); g.fillStyle = '#fff4d6'; g.fillRect(540, 330, 420, 30);
  const cols = ['#ffd23a', '#e2312b', '#2f6fd0', '#2faa5a', '#ff8a2a', '#7a5ae0'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { g.fillStyle = cols[(i + r * 2) % cols.length]; rrect(g, 556 + i * 44, 186 + r * 46, 34, 40, 6); g.fill(); ink(g, 3); }
  for (let i = 0; i < 7; i++) { g.fillStyle = cols[(i + 3) % cols.length]; g.fillRect(560 + i * 56, 380, 6, 70); g.beginPath(); g.moveTo(548 + i * 56, 450); g.lineTo(578 + i * 56, 450); g.lineTo(563 + i * 56, 500); g.closePath(); g.fill(); }   // hanging sachets
  g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(540, 170, 420, 342);
  rrect(g, 120, 40, 780, 100, 18); g.fillStyle = '#ffd23a'; g.fill(); ink(g, 9); outlined(g, 'WARUNG BU EDAH', 510, 92, fitFont(g, 'WARUNG BU EDAH', 74, 720), '#e2312b', '#fffaf0', 0.12);
  return c; }
function drawChess() { const [c, g] = cv(256, 256); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#3a2a22' : '#f2dcae'; g.fillRect(i * 32, j * 32, 32, 32); }
  g.lineWidth = 10; g.strokeStyle = '#8a4a26'; g.strokeRect(0, 0, 256, 256); return c; }
function drawRondaSign() { const [c, g] = cv(512, 128); rrect(g, 4, 4, 504, 120, 16); g.fillStyle = '#fffaf0'; g.fill(); ink(g, 8); outlined(g, 'POS RONDA RT 05', 256, 66, fitFont(g, 'POS RONDA RT 05', 64, 470), '#1f6fa0', '#fffaf0', 0.05); return c; }
// lorong
function drawStone() { const [c, g] = cv(512, 512); g.fillStyle = '#4a4650'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) for (let k = -1; k < 4; k++) { const x = k * 170 + (r % 2) * 85, y = r * 64, sh = 0.55 + rnd() * 0.35;
    g.fillStyle = `rgb(${Math.round(150 * sh)},${Math.round(142 * sh)},${Math.round(150 * sh)})`; g.fillRect(x + 4, y + 4, 162, 56);
    g.fillStyle = 'rgba(255,240,220,.1)'; g.fillRect(x + 4, y + 4, 162, 6); }
  return c; }
function drawArch() { const [c, g] = cv(256, 400); g.clearRect(0, 0, 256, 400); g.beginPath(); g.moveTo(20, 400); g.lineTo(20, 130); g.quadraticCurveTo(20, 10, 128, 10); g.quadraticCurveTo(236, 10, 236, 130); g.lineTo(236, 400); g.closePath();
  const v = g.createLinearGradient(0, 0, 0, 400); v.addColorStop(0, '#9fc8ff'); v.addColorStop(1, '#3a5a9a'); g.fillStyle = v; g.fill(); ink(g, 14);
  g.strokeStyle = '#2a2630'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 14); g.lineTo(128, 400); g.moveTo(20, 200); g.lineTo(236, 200); g.stroke(); return c; }

// ---------- FX cards ----------
function drawMiliar() { const [c, g] = cv(760, 560); g.clearRect(0, 0, 760, 560);
  for (let s = 0; s < 3; s++) for (let i = 0; i < 6; i++) { const x = 150 + s * 230, y = 500 - i * 30; rrect(g, x - 100, y - 30, 200, 42, 8); g.fillStyle = i % 2 ? '#e8505a' : '#f06a72'; g.fill(); ink(g, 6); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - 12, y - 30, 24, 42); }
  note(g, 240, 260, 300, 150, -0.22); note(g, 520, 250, 300, 150, 0.2); note(g, 380, 300, 320, 155, -0.03);
  outlined(g, 'MILIARAN!', 380, 90, fitFont(g, 'MILIARAN!', 130, 720), '#ffd23a', INK, 0.2); return c; }
function drawStamp(t1: string, t2: string) { const [c, g] = cv(720, 360); g.clearRect(0, 0, 720, 360); g.save(); g.translate(360, 180); g.rotate(-0.12);
  const R = '#e2312b'; rrect(g, -330, -150, 660, 300, 26); g.fillStyle = 'rgba(255,250,240,.92)'; g.fill(); g.lineWidth = 18; g.strokeStyle = R; g.stroke(); rrect(g, -300, -122, 600, 244, 16); g.lineWidth = 6; g.stroke();
  outlined(g, t1, 0, -40, fitFont(g, t1, 120, 560), R, '#fffaf0', 0.02); outlined(g, t2, 0, 66, fitFont(g, t2, 120, 560), R, '#fffaf0', 0.02); g.restore(); return c; }
function drawTwist() { const [c, g] = cv(900, 560); g.clearRect(0, 0, 900, 560);
  g.beginPath(); const n = 16; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.7 : 0.98; g.lineTo(450 + Math.cos(a) * r * 430, 280 + Math.sin(a) * r * 265); }
  g.closePath(); g.fillStyle = '#ffe066'; g.fill(); ink(g, 12);
  g.save(); g.translate(450, 280); g.rotate(-0.06);
  rrect(g, -380, 20, 760, 140, 26); g.fillStyle = '#e2312b'; g.fill(); ink(g, 10);
  outlined(g, 'REBUTAN', 0, -70, fitFont(g, 'REBUTAN', 150, 640), '#ffffff', INK, 0.2);
  outlined(g, 'KHOTIB JUMAT!', 0, 92, fitFont(g, 'KHOTIB JUMAT!', 104, 700), '#ffe066', INK, 0.18); g.restore(); return c; }
function drawDust() { const [c, g] = cv(512, 340); g.clearRect(0, 0, 512, 340);
  for (const [x, y, r] of [[120, 220, 90], [230, 160, 110], [350, 210, 95], [420, 250, 70], [260, 260, 100], [90, 270, 60]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#f4ead6'; g.fill(); ink(g, 9); }
  for (const [x, y, r] of [[120, 220, 82], [230, 160, 102], [350, 210, 87], [420, 250, 62], [260, 260, 92], [90, 270, 52]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#f4ead6'; g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round'; for (const [x, y] of [[200, 150], [300, 200], [170, 250]]) { g.beginPath(); g.arc(x, y, 22, 0.3, 4.5); g.stroke(); }
  g.fillStyle = '#ffd23a'; for (const [x, y] of [[60, 120], [470, 140], [400, 60]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 12 : 30; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); ink(g, 5); }
  return c; }
function drawKartu() { const [c, g] = cv(720, 420); g.clearRect(0, 0, 720, 420); g.save(); g.translate(360, 210); g.rotate(-0.08);
  rrect(g, -300, -150, 600, 300, 22); g.fillStyle = '#fffaf0'; g.fill(); ink(g, 12); g.fillStyle = '#1f6fa0'; g.fillRect(-296, -146, 70, 292);
  outlined(g, 'KARTU NAMA', 30, -78, fitFont(g, 'KARTU NAMA', 84, 470), '#e2312b', '#fffaf0', 0.04);
  for (const [y, w] of [[10, 380], [56, 300], [98, 340]]) { rrect(g, -190, y, w, 22, 10); g.fillStyle = '#c8c4bc'; g.fill(); }
  g.restore(); return c; }
function drawJangan() { const [c, g] = cv(640, 520); g.clearRect(0, 0, 640, 520); g.lineCap = 'round';
  for (const [w, col] of [[110, INK], [80, '#e2312b']] as [number, string][]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(170, 60); g.lineTo(470, 340); g.moveTo(470, 60); g.lineTo(170, 340); g.stroke(); }
  outlined(g, 'JANGAN!', 320, 450, fitFont(g, 'JANGAN!', 120, 600), '#ffffff', INK, 0.2); return c; }
function drawKebet() { const [c, g] = cv(900, 560); g.clearRect(0, 0, 900, 560);
  g.beginPath(); const n = 16; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.7 : 0.98; g.lineTo(450 + Math.cos(a) * r * 430, 280 + Math.sin(a) * r * 265); }
  g.closePath(); g.fillStyle = '#ffe066'; g.fill(); ink(g, 12);
  g.save(); g.translate(450, 280); g.rotate(-0.06); rrect(g, -380, 20, 760, 140, 26); g.fillStyle = '#e2312b'; g.fill(); ink(g, 10);
  outlined(g, 'NGEBETIN', 0, -70, fitFont(g, 'NGEBETIN', 150, 640), '#ffffff', INK, 0.2);
  outlined(g, 'BAJU GINI!', 0, 92, fitFont(g, 'BAJU GINI!', 104, 700), '#ffe066', INK, 0.18); g.restore(); return c; }
const CARD: Record<Exclude<FxKind, 'star'>, {w: number; draw: () => HTMLCanvasElement; nd?: number}> = {
  q: {w: 0.26, draw: drawQ, nd: 0.3}, hah: {w: 0.9, draw: () => drawBurst('HAH?!', '#e2312b', '#ffffff', '#ffe066')},
  wk: {w: 0.9, draw: () => drawBurst('WKWKWK', '#ffffff', INK, '#ff5f96')}, ha: {w: 0.9, draw: () => drawBurst('HAHAHA', '#ffd23a', INK, '#7a5ae0')},
  plak: {w: 0.8, draw: () => drawBurst('PLAK!', '#ffffff', INK, '#e2312b')}, buk: {w: 0.7, draw: () => drawBurst('BUK!', '#ffd23a', INK, '#2f6fd0')},
  miliar: {w: 1.15, draw: drawMiliar}, kasus: {w: 1.05, draw: () => drawStamp('KENA', 'KASUS!')}, twist: {w: 1.55, draw: drawTwist},
  tag: {w: 0.95, draw: () => drawTag('KHOTIB JUMAT', '#1f8a5a', '#ffffff')}, hmm: {w: 0.62, draw: () => drawText('HMM...?', '#ffd23a', 640, 220)},
  jauh: {w: 0.85, draw: () => drawBurst('JAUH!', '#ffffff', INK, '#ff8a2a')}, khilaf: {w: 0.9, draw: () => drawText('KHILAF...', '#7fd2ff', 760, 240)},
  tear: {w: 0.07, draw: drawTear, nd: 0.45}, sweat: {w: 0.07, draw: drawSweat, nd: 0.45}, dust: {w: 1.1, draw: drawDust},
  kartu: {w: 0.9, draw: drawKartu}, jangan: {w: 0.75, draw: drawJangan}, kebet: {w: 1.5, draw: drawKebet},
  pucat: {w: 0.95, draw: () => drawTag('MERAH PUCAT', '#d98a84', '#ffffff')}, gerah: {w: 0.8, draw: () => drawBurst('GERAH!', '#ffffff', INK, '#ff8a2a')},
  ctar: {w: 0.7, draw: () => drawBurst('CTAR!', '#ffffff', INK, '#e2312b')}, davinci: {w: 1.25, draw: () => drawText('DA VINCI CODE?!', '#ffd23a', 900, 240)},
  golfc: {w: 0.9, draw: () => drawBurst('MAIN GOLF!', '#ffffff', INK, '#2faa5a')}, relasi: {w: 0.85, draw: () => drawText('RELASI', '#7fd2ff', 640, 220)},
  perempatan: {w: 1.05, draw: () => drawTag('BAPAK-BAPAK PEREMPATAN', '#1f6fa0', '#ffffff')}, kaya: {w: 0.9, draw: () => drawBurst('ORANG KAYA!', '#ffd23a', INK, '#2f6fd0')},
};

export type MajelisMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon, basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
  const clamp = (c: HTMLCanvasElement) => { const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const card = (c: HTMLCanvasElement) => basic({map: clamp(c), alphaTest: 0.42, side: THREE.DoubleSide});
  const glowT = tx(drawGlow());
  const add = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({color: c, map: glowT, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const shadeT = (() => { const [c, g] = cv(4, 128); const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, 'rgba(20,10,30,.55)'); v.addColorStop(1, 'rgba(20,10,30,0)'); g.fillStyle = v; g.fillRect(0, 0, 4, 128); return clamp(c); })();
  const fx: Record<string, THREE.Material> = {}; for (const [k, v] of Object.entries(CARD)) fx[k] = card(v.draw());
  fx.star = new THREE.MeshBasicMaterial({map: tx(drawStar()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  const fxAspect: Record<string, number> = {}; for (const [k, v] of Object.entries(CARD)) { const c = (fx[k] as THREE.MeshBasicMaterial).map!.image as HTMLCanvasElement; fxAspect[k] = c.height / c.width; void v; }
  return {
    shade: new THREE.MeshBasicMaterial({map: shadeT, transparent: true, depthWrite: false, toneMapped: false, fog: false}),
    warmGlow: add('#ffcf8a', 0.42), lampGlow: add('#ffb85a', 0.75), sunPatch: add('#ffd890', 0.5), white: toon({color: '#f4f2ee'}), dark: toon({color: '#2a2630'}),
    // studio
    lattice: toon({map: tx(drawLattice(), 6, 2)}), panels: toon({map: tx(drawPanels('#a8283e', '#6a1424', 'rgba(255,170,180,.3)'), 8, 1)}),
    panelsBack: toon({map: tx(drawPanels('#a8283e', '#6a1424', 'rgba(255,170,180,.3)'), 1, 1)}),
    floor: toon({map: tx(drawPlanks(['#c98a4a', '#b9783c', '#d49656', '#c2803f']), 3, 4)}), kilim: toon({map: clamp(drawKilim())}),
    ceiling: toon({color: '#5a3a6a'}), skirting: toon({color: '#2a1d1a'}), gold: toon({color: '#e8b84a'}), brass: toon({color: '#d8a23a'}),
    pine: toon({map: tx(drawPine(), 3, 1)}), pineEdge: toon({color: '#d9a866'}), tableLeg: toon({color: '#3a2a22'}),
    sofa: toon({color: '#e8a52a'}), sofaSeat: toon({color: '#f6bc3a'}), sofaFrame: toon({color: '#6a3a22'}), pillow: [toon({color: '#1f8a8a'}), toon({color: '#c8322a'}), toon({color: '#7a5ae0'}), toon({color: '#1f8a8a'})],
    tea: toon({color: '#c86a1a'}), glass: toon({color: '#f4eadc', transparent: true, opacity: 0.6}), saucer: toon({color: '#fffaf0'}), plate: toon({color: '#2f8ab0'}), date: toon({color: '#5a2414'}),
    tissue: toon({color: '#2f6fd0'}), tissueTop: toon({color: '#ffffff'}), shelf: toon({color: '#8a4a26'}), books: toon({map: clamp(drawBooks()), alphaTest: 0.5}),
    onAir: basic({map: clamp(drawOnAir())}), onAirGlow: add('#ff3a4a', 0.55),
    // penjara
    bricks: toon({map: tx(drawBricks('#3f78b8', '#24466e', 'rgba(255,255,255,.14)'), 3, 2)}), wainscot: toon({color: '#1f5a7a'}), concrete: toon({map: tx(drawConcrete(), 3, 2)}), corridor: toon({map: tx(drawChecker('#5a8ac8', '#d8e4f4'), 10, 5)}),
    bars: toon({color: '#3a3f4e'}), barsHi: toon({color: '#5a6278'}), bunk: toon({color: '#6a7a8e'}), blanket: toon({map: clamp(drawBlanket())}), mattress: toon({color: '#f4ead6'}),
    tally: basic({map: clamp(drawTally()), transparent: true, depthWrite: false}), window: basic({color: '#bfe8ff'}), bucket: toon({color: '#8a9ab0'}), cellCeil: toon({color: '#2a3a58'}),
    // travel
    coral: toon({map: tx(drawCoral(), 4, 1)}), tilesT: toon({map: tx(drawChecker('#1fa8a0', '#f6ead0'), 6, 5)}), counter: toon({color: '#1f9a96'}), counterTop: toon({color: '#fff6e0'}),
    plateT: basic({map: clamp(drawPlate())}), poster: toon({map: clamp(drawPoster())}), clocks: toon({map: clamp(drawClocks()), alphaTest: 0.4}), travelCeil: toon({color: '#fff0d8'}),
    suit: [toon({color: '#e2312b'}), toon({color: '#2f6fd0'}), toon({color: '#ffd23a'}), toon({color: '#7a5ae0'})], cash: toon({color: '#e8505a'}), cashBand: toon({color: '#f6e6a0'}),
    pot: toon({color: '#e8783a'}), plant: toon({color: '#2faa5a'}),
    // masjid
    sky: basic({map: clamp(drawSky())}), paving: toon({map: tx(drawPaving(), 14, 9)}), facade: toon({map: clamp(drawFacade())}), wallW: toon({color: '#fbf6ea'}), green: toon({color: '#1f9a5a'}),
    dome: toon({color: '#2fb06a'}), fence: toon({color: '#1f8a5a'}), fenceWall: toon({color: '#f4ead6'}), gateSign: basic({map: clamp(drawGateSign())}), board: toon({map: clamp(drawBoard())}),
    trunk: toon({color: '#8a5a32'}), leaf: toon({map: clamp(drawLeaf()), alphaTest: 0.5, side: THREE.DoubleSide}), grass: toon({color: '#5ac85a'}), curb: toon({color: '#d8d2c4'}),
    // peta
    map: toon({map: clamp(drawMap())}), desk: toon({map: tx(drawDesk(), 4, 4)}), dash: toon({color: '#e2312b'}), pinA: toon({color: '#e2312b'}), pinB: toon({color: '#2faa5a'}), pinHead: toon({color: '#fffaf0'}),
    pencil: toon({color: '#ffd23a'}), pencilWood: toon({color: '#f2c890'}), lead: toon({color: '#2a2630'}), eraser: toon({color: '#ff8fb8'}), ferrule: toon({color: '#c8ccd6'}), mug: toon({color: '#2f6fd0'}), mugIn: toon({color: '#4a2a1a'}),
    // golf
    fairway: toon({map: tx(drawFairway(), 6, 6)}), putting: toon({color: '#7ad86a'}), sand: toon({map: tx(drawSand(), 2, 2)}), hole: toon({color: '#1a1a1e'}),
    flag: basic({map: clamp(drawFlag()), alphaTest: 0.4, side: THREE.DoubleSide}), pole: toon({color: '#fbfaf6'}), treeTop: toon({color: '#2f9a4a'}), treeTop2: toon({color: '#46b85a'}),
    cart: toon({color: '#fbfaf6'}), cartRoof: toon({color: '#2fb0a0'}), tyre: toon({color: '#26242c'}), bag: toon({color: '#e2312b'}), club: toon({color: '#c8ccd6'}), ball: toon({color: '#ffffff'}),
    // prapatan
    asphalt: toon({map: tx(drawAsphalt(), 4, 2)}), sidewalk: toon({map: tx(drawChecker('#e8d8b8', '#d8c4a0'), 20, 3)}), warung: toon({map: clamp(drawWarung())}), roofTile: toon({color: '#c8502a'}),
    ronda: toon({map: tx(drawPlanks(['#b8743a', '#a8662e', '#c27e40']), 1, 1)}), rondaPost: toon({color: '#7a4a26'}), rondaRoof: toon({color: '#2f6fd0'}), rondaSign: basic({map: clamp(drawRondaSign())}),
    chess: toon({map: clamp(drawChess())}), pieceW: toon({color: '#fff6e0'}), pieceB: toon({color: '#2a2630'}), tlBox: toon({color: '#2a2a32'}),
    tlRed: basic({color: '#ff3a3a'}), tlOff: toon({color: '#3a3a42'}), tlGreen: basic({color: '#3aff7a'}), coffee: toon({color: '#fffaf0'}), coffeeIn: toon({color: '#4a2a1a'}),
    // lorong
    stone: toon({map: tx(drawStone(), 5, 2)}), stoneFloor: toon({map: tx(drawStone(), 6, 4)}), archWin: basic({map: clamp(drawArch()), alphaTest: 0.4}), iron: toon({color: '#2a2630'}),
    candle: toon({color: '#f6ecd2'}), flame: basic({color: '#ffd23a'}), candleGlow: add('#ffb84a', 0.85), bench: toon({color: '#6a4228'}),
    fx, fxAspect,
  };
}
export const useMajelisMats = () => useMemo(() => makeMats(), []);

// ---------- pieces ----------
const FLOOR: V3 = [-Math.PI / 2, 0, 0];
/** cutaway room shell: floor, back + side walls, optional ceiling, dark upper-wall gradients */
const Shell: React.FC<{r: RoomBox; wall: THREE.Material; side?: THREE.Material; floor: THREE.Material; ceil?: THREE.Material; m: MajelisMats}> = ({r, wall, side, floor, ceil, m}) => {
  const W = r.x1 - r.x0, D = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
  return (<>
    <Plane p={[cx, 0, cz]} s={[W, D]} m={floor} r={FLOOR} />
    <Plane p={[cx, r.h / 2, r.z0]} s={[W, r.h]} m={wall} />
    <Plane p={[r.x0, r.h / 2, cz]} s={[D, r.h]} m={side ?? wall} r={[0, Math.PI / 2, 0]} />
    <Plane p={[r.x1, r.h / 2, cz]} s={[D, r.h]} m={side ?? wall} r={[0, -Math.PI / 2, 0]} />
    {ceil && <mesh position={[cx, r.h, cz]} rotation={[Math.PI / 2, 0, 0]} material={ceil}><planeGeometry args={[W, D]} /></mesh>}
    <mesh position={[cx, r.h - 0.45, r.z0 + 0.012]} material={m.shade}><planeGeometry args={[W, 0.9]} /></mesh>
    <mesh position={[r.x0 + 0.012, r.h - 0.45, cz]} rotation={[0, Math.PI / 2, 0]} material={m.shade}><planeGeometry args={[D, 0.9]} /></mesh>
    <mesh position={[r.x1 - 0.012, r.h - 0.45, cz]} rotation={[0, -Math.PI / 2, 0]} material={m.shade}><planeGeometry args={[D, 0.9]} /></mesh>
  </>);
};
const TeaGlass: React.FC<{m: MajelisMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl p={[0, 0.006, 0]} r={0.06} h={0.012} m={m.saucer} />
  <Cyl p={[0, 0.05, 0]} r={0.032} rr={0.038} h={0.08} m={m.tea} />
  <Cyl p={[0, 0.058, 0]} r={0.035} rr={0.041} h={0.1} m={m.glass} /></group>);
const Lantern: React.FC<{m: MajelisMats; p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl p={[0, 0.5, 0]} r={0.006} h={1.0} m={m.dark} seg={6} />
  <Cyl p={[0, -0.02, 0]} r={0.13} rr={0.05} h={0.12} m={m.brass} seg={8} />
  <Cyl p={[0, -0.2, 0]} r={0.1} rr={0.14} h={0.26} m={m.brass} seg={8} />
  <mesh position={[0, -0.2, 0.02]} material={m.lampGlow} scale={[0.9, 0.9, 1]}><planeGeometry args={[1, 1]} /></mesh>
  <Cyl p={[0, -0.36, 0]} r={0.04} rr={0.1} h={0.08} m={m.brass} seg={8} /></group>);

// ---------- STUDIO ----------
const Studio: React.FC<{m: MajelisMats; f: number}> = ({m, f}) => {
  const r = STUDIO, H = r.h, W = r.x1 - r.x0, tw = TABLE.x1 - TABLE.x0, td = TABLE.z1 - TABLE.z0, tcx = (TABLE.x0 + TABLE.x1) / 2, tcz = (TABLE.z0 + TABLE.z1) / 2, ty = TABLE.h;
  const pulse = 0.85 + 0.15 * Math.sin(f * 0.12);
  return (<>
    <Shell r={r} wall={m.lattice} side={m.panels} floor={m.floor} ceil={m.ceiling} m={m} />
    <Plane p={[0, 0.006, -0.4]} s={[6.4, 2.6]} m={m.kilim} r={FLOOR} />
    <Box p={[0, 0.06, r.z0 + 0.02]} s={[W, 0.12, 0.06]} m={m.skirting} cast={false} />
    {/* gold framed columns + maroon foam panels on the back wall ends */}
    {[-3.1, 3.1].map((x) => <Box key={x} p={[x, 1.45, r.z0 + 0.04]} s={[1.2, 2.3, 0.08]} m={m.panelsBack} cast={false} />)}
    {[-2.45, -2.42 + 4.84].map((x) => <Box key={'c' + x} p={[x, H / 2, r.z0 + 0.06]} s={[0.12, H, 0.1]} m={m.gold} cast={false} />)}
    <Box p={[0, H - 0.1, r.z0 + 0.08]} s={[W, 0.12, 0.14]} m={m.gold} cast={false} />
    {/* ON AIR sign */}
    <group position={[0, 2.55, r.z0 + 0.1]}>
      <Box p={[0, 0, -0.02]} s={[1.0, 0.33, 0.06]} m={m.dark} />
      <mesh position={[0, 0, 0.012]} material={m.onAir}><planeGeometry args={[0.95, 0.3]} /></mesh>
      <mesh position={[0, 0, 0.03]} material={m.onAirGlow} scale={[2.4 * pulse, 1.2 * pulse, 1]}><planeGeometry args={[1, 1]} /></mesh></group>
    {/* warm wash behind the hosts */}
    <mesh position={[0, 1.35, r.z0 + 0.12]} material={m.warmGlow} scale={[5.6, 2.6, 1]}><planeGeometry args={[1, 1]} /></mesh>
    {/* book shelf (left) + plants */}
    <group position={[-3.1, 0, r.z0 + 0.28]}>
      {[0.55, 1.05, 1.55].map((y) => <group key={y}><Box p={[0, y, 0]} s={[1.0, 0.04, 0.34]} m={m.shelf} />
        <mesh position={[0, y + 0.15, 0.1]} material={m.books}><planeGeometry args={[0.92, 0.26]} /></mesh></group>)}
      {[-0.5, 0.5].map((x) => <Box key={x} p={[x, 0.9, 0]} s={[0.04, 1.8, 0.34]} m={m.shelf} />)}</group>
    <Plant m={m as any} p={[3.2, 0, -1.85]} />
    <Lantern m={m} p={[-2.1, 2.55, -1.3]} /><Lantern m={m} p={[2.1, 2.55, -1.3]} />
    {/* long mustard sofa behind the four seats */}
    <group position={[0, 0, SOFA_Z]}>
      <Box p={[0, 0.2, 0]} s={[4.7, 0.4, 0.62]} m={m.sofa} />
      <Box p={[0, 0.43, 0.02]} s={[4.6, 0.07, 0.6]} m={m.sofaSeat} />
      <Box p={[0, 0.72, -0.27]} s={[4.7, 0.62, 0.16]} m={m.sofa} />
      {[-2.42, 2.42].map((x) => <Box key={x} p={[x, 0.52, 0]} s={[0.16, 0.36, 0.66]} m={m.sofaFrame} />)}
      {[-1.62, -0.54, 0.54, 1.62].map((x, i) => <Box key={x} p={[x * 0.98, 0.7, -0.16]} s={[0.36, 0.3, 0.1]} r={[-0.15, 0, (i - 1.5) * 0.05]} m={m.pillow[i]} />)}
      <Box p={[0, 0.03, 0.28]} s={[4.7, 0.06, 0.04]} m={m.sofaFrame} cast={false} /></group>
    {/* long low pine table */}
    <group position={[tcx, 0, tcz]}>
      <Box p={[0, ty - 0.03, 0]} s={[tw, 0.06, td]} m={m.pine} />
      <Box p={[0, ty - 0.08, 0]} s={[tw - 0.08, 0.05, td - 0.06]} m={m.pineEdge} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <Box key={i} p={[sx * (tw / 2 - 0.08), (ty - 0.1) / 2, sz * (td / 2 - 0.07)]} s={[0.06, ty - 0.1, 0.06]} m={m.tableLeg} />)}
      {[-1.6, -0.5, 0.55, 1.6].map((x) => <TeaGlass key={x} m={m} p={[x, ty, -0.06]} />)}
      <group position={[0.02, ty, 0.04]}><Cyl p={[0, 0.012, 0]} r={0.16} rr={0.18} h={0.024} m={m.plate} />
        {Array.from({length: 7}, (_, i) => <mesh key={i} position={[Math.cos(i * 0.9) * 0.09 * (i ? 1 : 0), 0.04, Math.sin(i * 0.9) * 0.06 * (i ? 1 : 0)]} rotation={[0, i, 0]} scale={[0.035, 0.022, 0.02]} material={m.date} castShadow><sphereGeometry args={[1, 10, 8]} /></mesh>)}</group>
      <group position={[-1.05, ty, 0.02]}><Box p={[0, 0.05, 0]} s={[0.22, 0.1, 0.12]} m={m.tissue} /><Box p={[0, 0.115, 0]} s={[0.06, 0.04, 0.03]} m={m.tissueTop} /></group>
    </group>
  </>);
};

// ---------- PENJARA ----------
const Penjara: React.FC<{m: MajelisMats; st: MajelisState}> = ({m, st}) => {
  const r = PENJARA, cx = (r.x0 + r.x1) / 2, bz = CELL_BARS_Z, bars: number[] = [];
  for (let i = 0; i < 20; i++) { const x = 16.2 + i * 0.3; if (x < 18.1 || (x > 19.7 && x < 21.9)) bars.push(x); }
  const dx = (1 - st.door) * 1.25;   // the door panel slides right behind the fixed bars
  return (<>
    <Shell r={r} wall={m.bricks} floor={m.concrete} ceil={m.cellCeil} m={m} />
    <Plane p={[cx, 0, 4.06]} s={[14, 7]} m={m.corridor} r={FLOOR} />
    <Box p={[cx, r.h + 0.05, r.z1 + 0.1]} s={[r.x1 - r.x0 + 0.4, 0.4, 0.3]} m={m.wainscot} cast={false} />
    <Box p={[cx, 0.45, r.z0 + 0.03]} s={[r.x1 - r.x0, 0.9, 0.05]} m={m.wainscot} cast={false} />
    {/* barred window high on the back wall + its sun patch on the floor */}
    <mesh position={[20.6, 2.25, r.z0 + 0.02]} material={m.window}><planeGeometry args={[0.7, 0.5]} /></mesh>
    {[-0.24, -0.08, 0.08, 0.24].map((x) => <Box key={x} p={[20.6 + x, 2.25, r.z0 + 0.05]} s={[0.03, 0.54, 0.03]} m={m.bars} />)}
    <mesh position={[20.0, 0.008, -0.6]} rotation={[-Math.PI / 2, 0, 0.5]} material={m.sunPatch}><planeGeometry args={[0.9, 1.7]} /></mesh>
    <mesh position={[20.5, 1.6, r.z0 + 0.03]} material={m.sunPatch} scale={[0.9, 0.9, 1]}><planeGeometry args={[1, 1]} /></mesh>
    <mesh position={[16.9, 1.5, r.z0 + 0.03]} material={m.tally}><planeGeometry args={[0.7, 0.35]} /></mesh>
    {/* bunk with a mattress + orange blanket */}
    <group position={[18.6, 0, -1.55]}>
      <Box p={[0, 0.2, 0]} s={[2.4, 0.06, 0.8]} m={m.bunk} />
      {[-1.15, 1.15].map((x) => [-0.35, 0.35].map((z) => <Box key={x + ':' + z} p={[x, 0.1, z]} s={[0.06, 0.2, 0.06]} m={m.bunk} />))}
      <Box p={[0, 0.3, 0]} s={[2.3, 0.14, 0.76]} m={m.mattress} />
      <Box p={[0.35, 0.375, 0.0]} s={[1.5, 0.02, 0.78]} m={m.blanket} /></group>
    <Cyl p={[21.3, 0.18, -1.7]} r={0.16} rr={0.19} h={0.36} m={m.bucket} />
    {/* the front bars: fixed bars + a sliding door panel, rails top and bottom */}
    {bars.map((x) => <Cyl key={x} p={[x, 1.4, bz]} r={0.022} h={2.8} m={m.bars} seg={8} />)}
    {[0.12, 1.25, 2.6].map((y) => <Box key={y} p={[cx, y, bz]} s={[r.x1 - r.x0, 0.06, 0.06]} m={m.barsHi} />)}
    <group position={[dx, 0, 0]}>
      {[18.35, 18.65, 18.95, 19.25, 19.55].map((x) => <Cyl key={x} p={[x, 1.4, bz - 0.08]} r={0.022} h={2.6} m={m.bars} seg={8} />)}
      {[0.3, 1.25, 2.4].map((y) => <Box key={y} p={[18.965, y, bz - 0.08]} s={[1.3, 0.05, 0.05]} m={m.barsHi} />)}
      <Box p={[19.5, 1.25, bz - 0.02]} s={[0.12, 0.2, 0.08]} m={m.dark} /></group>
  </>);
};

// ---------- TRAVEL ----------
const Travel: React.FC<{m: MajelisMats; st: MajelisState}> = ({m, st}) => {
  const r = TRAVEL, c = COUNTER, n = Math.round(st.cash * 9);
  return (<>
    <Shell r={r} wall={m.coral} floor={m.tilesT} ceil={m.travelCeil} m={m} />
    <mesh position={[38.2, 2.05, r.z0 + 0.02]} material={m.poster}><planeGeometry args={[0.95, 1.26]} /></mesh>
    <mesh position={[40.4, 2.25, r.z0 + 0.02]} material={m.clocks}><planeGeometry args={[1.5, 0.59]} /></mesh>
    <Box p={[39, 0.06, r.z0 + 0.02]} s={[6, 0.12, 0.05]} m={m.dark} cast={false} />
    {/* counter */}
    <Box p={[(c.x0 + c.x1) / 2, c.h / 2, (c.z0 + c.z1) / 2]} s={[c.x1 - c.x0, c.h, c.z1 - c.z0]} m={m.counter} />
    <Box p={[(c.x0 + c.x1) / 2, c.h + 0.02, (c.z0 + c.z1) / 2]} s={[c.x1 - c.x0 + 0.08, 0.04, c.z1 - c.z0 + 0.08]} m={m.counterTop} />
    <mesh position={[(c.x0 + c.x1) / 2, 0.4, c.z1 + 0.003]} material={m.plateT}><planeGeometry args={[1.5, 0.31]} /></mesh>
    {/* cash piling up on the counter */}
    {Array.from({length: n}, (_, i) => { const col = i % 3, row = Math.floor(i / 3); return (<group key={i} position={[38.55 + col * 0.24, c.h + 0.04 + row * 0.05, -0.42]}>
      <Box p={[0, 0.02, 0]} s={[0.2, 0.045, 0.1]} m={m.cash} /><Box p={[0, 0.02, 0]} s={[0.04, 0.05, 0.105]} m={m.cashBand} cast={false} /></group>); })}
    {/* stacked suitcases + a plant */}
    <group position={[41.15, 0, -1.55]}>
      <Box p={[0, 0.3, 0]} s={[0.6, 0.6, 0.3]} m={m.suit[0]} /><Box p={[0.05, 0.78, 0]} s={[0.5, 0.36, 0.26]} m={m.suit[1]} /><Box p={[-0.02, 1.08, 0]} s={[0.42, 0.24, 0.24]} m={m.suit[2]} />
      <Box p={[0, 1.24, 0]} s={[0.16, 0.06, 0.03]} m={m.dark} /></group>
    <group position={[36.6, 0, -1.65]}><Cyl p={[0, 0.25, 0]} r={0.2} rr={0.24} h={0.5} m={m.pot} /><mesh position={[0, 0.9, 0]} material={m.plant} castShadow><sphereGeometry args={[0.42, 12, 10]} /></mesh></group>
  </>);
};

// ---------- MASJID (exterior) ----------
const Palm: React.FC<{m: MajelisMats; p: V3; h?: number}> = ({m, p, h = 3.6}) => (<group position={p}>
  <Cyl p={[0, h / 2, 0]} r={0.12} rr={0.09} h={h} m={m.trunk} seg={8} />
  {Array.from({length: 8}, (_, i) => { const a = i * 0.785; return <mesh key={i} position={[Math.cos(a) * 0.55, h + 0.05, Math.sin(a) * 0.55]} rotation={[0, -a, -0.5]} material={m.leaf} castShadow><planeGeometry args={[1.3, 0.55]} /></mesh>; })}
</group>);
const Masjid: React.FC<{m: MajelisMats}> = ({m}) => {
  const fz = -1.5;
  return (<>
    <mesh position={[60, 7, -16]} material={m.sky}><planeGeometry args={[80, 26]} /></mesh>
    <Plane p={[60, 0, -2]} s={[40, 30]} m={m.paving} r={FLOOR} />
    <Plane p={[60, 0.004, -3.6]} s={[12, 3.6]} m={m.grass} r={FLOOR} />
    <Box p={[60, 0.05, 1.55]} s={[20, 0.1, 0.18]} m={m.curb} />
    {/* the mosque: white facade with arches, green trims, a big green dome with a gold finial, a minaret */}
    <Box p={[60, 2.0, -6.2]} s={[8.4, 4.0, 3.0]} m={m.wallW} />
    <mesh position={[60, 2.0, -4.69]} material={m.facade}><planeGeometry args={[8.4, 4.0]} /></mesh>
    <Box p={[60, 4.1, -6.2]} s={[8.8, 0.2, 3.3]} m={m.green} />
    <Cyl p={[60, 4.45, -6.2]} r={1.75} h={0.5} m={m.wallW} seg={24} />
    <mesh position={[60, 4.7, -6.2]} material={m.dome} castShadow><sphereGeometry args={[1.75, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <Cyl p={[60, 6.65, -6.2]} r={0.03} h={0.5} m={m.gold} seg={6} /><mesh position={[60, 6.5, -6.2]} material={m.gold}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
    {[56.6, 63.4].map((x) => <group key={x}><Cyl p={[x, 4.5, -5.0]} r={0.35} h={0.6} m={m.wallW} seg={12} /><mesh position={[x, 4.8, -5.0]} material={m.dome}><sphereGeometry args={[0.35, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh></group>)}
    <group position={[65.6, 0, -5.2]}>
      <Cyl p={[0, 3.6, 0]} r={0.38} rr={0.32} h={7.2} m={m.wallW} seg={12} />
      {[2.4, 5.0].map((y) => <Cyl key={y} p={[0, y, 0]} r={0.5} h={0.14} m={m.green} seg={12} />)}
      <mesh position={[0, 7.6, 0]} material={m.dome}><coneGeometry args={[0.4, 0.9, 12]} /></mesh><Cyl p={[0, 8.2, 0]} r={0.02} h={0.4} m={m.gold} seg={6} /></group>
    {/* fence + gate (the camera side is the street) */}
    {[[53.5, 58.85], [61.15, 66.5]].map(([a, b]) => <group key={a}>
      <Box p={[(a + b) / 2, 0.3, fz]} s={[b - a, 0.6, 0.22]} m={m.fenceWall} />
      {Array.from({length: Math.floor((b - a) / 0.22)}, (_, i) => <Box key={i} p={[a + 0.11 + i * 0.22, 0.95, fz]} s={[0.035, 0.7, 0.035]} m={m.fence} />)}
      <Box p={[(a + b) / 2, 1.3, fz]} s={[b - a, 0.06, 0.06]} m={m.fence} /></group>)}
    {[58.85, 61.15].map((x) => <Box key={x} p={[x, 1.25, fz]} s={[0.34, 2.5, 0.34]} m={m.fenceWall} />)}
    {[58.85, 61.15].map((x) => <Box key={'k' + x} p={[x, 2.55, fz]} s={[0.42, 0.14, 0.42]} m={m.green} />)}
    <Box p={[60, 2.62, fz]} s={[2.6, 0.5, 0.12]} m={m.green} />
    <mesh position={[60, 2.62, fz + 0.065]} material={m.gateSign}><planeGeometry args={[2.0, 0.5]} /></mesh>
    {/* JADWAL KHOTIB JUMAT board on two posts, just outside the fence */}
    <group position={BOARD}>
      {[-0.45, 0.45].map((x) => <Box key={x} p={[x, 0.75, -0.02]} s={[0.06, 1.5, 0.06]} m={m.trunk} />)}
      <Box p={[0, 1.42, -0.04]} s={[1.08, 0.88, 0.05]} m={m.trunk} />
      <mesh position={[0, 1.42, -0.012]} material={m.board}><planeGeometry args={[1.0, 0.81]} /></mesh></group>
    <Palm m={m} p={[55.0, 0, -2.6]} /><Palm m={m} p={[64.9, 0, -2.4]} h={3.2} />
  </>);
};

// ---------- PETA (the giant map on a desk) ----------
const Peta: React.FC<{m: MajelisMats; st: MajelisState}> = ({m, st}) => {
  const W = MAP.x1 - MAP.x0, D = MAP.z1 - MAP.z0, dashes: {p: V3; a: number}[] = [];
  for (let u = 0.01; u < st.route; u += 0.028) { const a = routeAt(u), b = routeAt(u + 0.01); dashes.push({p: [a[0], 0.014, a[2]], a: Math.atan2(-(b[2] - a[2]), b[0] - a[0])}); }
  const pin = (p: V3, k: number, mat: THREE.Material) => k > 0.01 && <group position={[p[0], 0, p[2]]} scale={k}>
    <mesh position={[0, 0.42, 0]} rotation={[Math.PI, 0, 0]} material={mat} castShadow><coneGeometry args={[0.11, 0.5, 14]} /></mesh>
    <mesh position={[0, 0.72, 0]} material={mat} castShadow><sphereGeometry args={[0.2, 16, 12]} /></mesh>
    <mesh position={[0, 0.76, 0.12]} material={m.pinHead}><sphereGeometry args={[0.07, 10, 8]} /></mesh></group>;
  const a = ROUTE[0], b = ROUTE[ROUTE.length - 1];
  return (<>
    <Plane p={[80, -0.01, 0]} s={[60, 40]} m={m.desk} r={FLOOR} />
    <Plane p={[(MAP.x0 + MAP.x1) / 2, 0.004, (MAP.z0 + MAP.z1) / 2]} s={[W, D]} m={m.map} r={FLOOR} />
    {dashes.map((d, i) => <mesh key={i} position={d.p} rotation={[-Math.PI / 2, 0, d.a]} material={m.dash}><planeGeometry args={[0.16, 0.06]} /></mesh>)}
    {pin([a[0] - 0.25, 0, a[1] + 0.12], st.pinA, m.pinA)}{pin([b[0] + 0.25, 0, b[1] - 0.1], st.pinB, m.pinB)}
    {/* a giant pencil lying on the map + a giant mug at the back */}
    <group position={[84.0, 0.16, 1.9]} rotation={[0, 0.5, Math.PI / 2]}>
      <Cyl p={[0, 0, 0]} r={0.16} h={3.0} m={m.pencil} seg={6} />
      <mesh position={[0, 1.72, 0]} material={m.pencilWood}><coneGeometry args={[0.16, 0.44, 6]} /></mesh>
      <mesh position={[0, 1.89, 0]} material={m.lead}><coneGeometry args={[0.06, 0.12, 6]} /></mesh>
      <Cyl p={[0, -1.6, 0]} r={0.165} h={0.2} m={m.ferrule} seg={12} /><Cyl p={[0, -1.82, 0]} r={0.16} h={0.26} m={m.eraser} seg={12} /></group>
    <group position={[76.2, 0, -4.6]}>
      <Cyl p={[0, 0.7, 0]} r={0.75} h={1.4} m={m.mug} seg={24} /><Cyl p={[0, 1.38, 0]} r={0.66} h={0.04} m={m.mugIn} seg={24} />
      <mesh position={[0.86, 0.72, 0]} rotation={[0, 0, Math.PI / 2]} material={m.mug} castShadow><torusGeometry args={[0.3, 0.08, 8, 18, Math.PI]} /></mesh></group>
  </>);
};


// ---------- GOLF ----------
const Tree: React.FC<{m: MajelisMats; p: V3; s?: number}> = ({m, p, s = 1}) => (<group position={p} scale={s}>
  <Cyl p={[0, 0.8, 0]} r={0.14} rr={0.18} h={1.6} m={m.trunk} seg={8} />
  <mesh position={[0, 2.1, 0]} material={m.treeTop} castShadow><sphereGeometry args={[0.95, 14, 10]} /></mesh>
  <mesh position={[0.45, 2.5, 0.3]} material={m.treeTop2} castShadow><sphereGeometry args={[0.6, 12, 8]} /></mesh></group>);
const Golf: React.FC<{m: MajelisMats}> = ({m}) => (<>
  <mesh position={[105, 7, -22]} material={m.sky}><planeGeometry args={[90, 28]} /></mesh>
  <Plane p={[105, 0, -6]} s={[60, 40]} m={m.fairway} r={FLOOR} />
  <mesh position={[GOLF_FLAG[0], 0.006, GOLF_FLAG[2]]} rotation={FLOOR} material={m.putting}><circleGeometry args={[2.4, 40]} /></mesh>
  <mesh position={[GOLF_FLAG[0], 0.01, GOLF_FLAG[2]]} rotation={FLOOR} material={m.hole}><circleGeometry args={[0.09, 20]} /></mesh>
  <Cyl p={[GOLF_FLAG[0], 1.1, GOLF_FLAG[2]]} r={0.025} h={2.2} m={m.pole} seg={8} />
  <mesh position={[GOLF_FLAG[0] + 0.33, 1.95, GOLF_FLAG[2]]} material={m.flag}><planeGeometry args={[0.66, 0.42]} /></mesh>
  <mesh position={[101.6, 0.008, -2.6]} rotation={FLOOR} scale={[1.6, 0.9, 1]} material={m.sand}><circleGeometry args={[1, 32]} /></mesh>
  <Tree m={m} p={[98.6, 0, -5.5]} s={1.1} /><Tree m={m} p={[100.6, 0, -8]} /><Tree m={m} p={[110.8, 0, -6.2]} s={1.2} /><Tree m={m} p={[113, 0, -3.5]} s={0.9} />
  {/* golf cart + a golf bag + a ball on its tee */}
  <group position={[109.2, 0, -1.6]} rotation={[0, -0.35, 0]}>
    <Box p={[0, 0.55, 0]} s={[1.5, 0.5, 0.95]} m={m.cart} /><Box p={[-0.2, 0.9, 0]} s={[0.5, 0.35, 0.9]} m={m.cartRoof} />
    {[[-0.7, -0.45], [-0.7, 0.45], [0.55, -0.45], [0.55, 0.45]].map(([x, z], i) => <Cyl key={i} p={[x, 1.25, z]} r={0.025} h={1.3} m={m.pole} seg={6} />)}
    <Box p={[-0.05, 1.92, 0]} s={[1.6, 0.08, 1.05]} m={m.cartRoof} />
    {[[-0.5, -0.5], [-0.5, 0.5], [0.5, -0.5], [0.5, 0.5]].map(([x, z], i) => <mesh key={i} position={[x, 0.2, z]} rotation={[Math.PI / 2, 0, 0]} material={m.tyre} castShadow><cylinderGeometry args={[0.2, 0.2, 0.14, 14]} /></mesh>)}</group>
  <group position={[107.6, 0, -0.9]} rotation={[0, 0, -0.18]}>
    <Cyl p={[0, 0.45, 0]} r={0.17} h={0.9} m={m.bag} seg={12} />
    {[-0.07, 0, 0.07].map((x, i) => <Cyl key={i} p={[x, 1.05, (i - 1) * 0.04]} r={0.018} h={0.4} m={m.club} seg={6} />)}</group>
  <mesh position={[103.9, 0.05, 0.55]} material={m.ball} castShadow><sphereGeometry args={[0.045, 12, 10]} /></mesh>
</>);

// ---------- PRAPATAN ----------
const Prapatan: React.FC<{m: MajelisMats; f: number}> = ({m, f}) => {
  const R = RONDA, cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2, red = Math.floor(f / 90) % 2 === 0;
  return (<>
    <mesh position={[125, 7, -20]} material={m.sky}><planeGeometry args={[80, 26]} /></mesh>
    <Plane p={[125, 0, 4]} s={[50, 12]} m={m.asphalt} r={FLOOR} />
    <Plane p={[125, 0.06, -1.8]} s={[50, 3.6]} m={m.sidewalk} r={FLOOR} />
    <Box p={[125, 0.03, 0.02]} s={[50, 0.12, 0.2]} m={m.curb} />
    {/* the warung + its roof */}
    <Box p={[124.5, 1.6, -4.2]} s={[9.2, 3.2, 1.2]} m={m.wallW} />
    <mesh position={[124.5, 1.6, -3.59]} material={m.warung}><planeGeometry args={[9, 3.2]} /></mesh>
    <mesh position={[124.5, 3.45, -3.4]} rotation={[0.45, 0, 0]} material={m.roofTile} castShadow><planeGeometry args={[9.8, 1.4]} /></mesh>
    <Box p={[133, 2.2, -5]} s={[5, 4.4, 1.2]} m={m.coral} /><Box p={[116.2, 2.6, -5]} s={[5, 5.2, 1.2]} m={m.dome} />
    {/* pos ronda: plank platform on posts, a blue roof, its sign; a chess board with pieces and two glasses of coffee */}
    <Box p={[cx, R.h - 0.03, cz]} s={[R.x1 - R.x0, 0.06, R.z1 - R.z0]} m={m.ronda} />
    {[[R.x0 + 0.08, R.z0 + 0.08], [R.x1 - 0.08, R.z0 + 0.08], [R.x0 + 0.08, R.z1 - 0.08], [R.x1 - 0.08, R.z1 - 0.08]].map(([x, z], i) => <Box key={i} p={[x, 1.2, z]} s={[0.1, 2.4, 0.1]} m={m.rondaPost} />)}
    <mesh position={[cx, 2.5, cz]} rotation={[-Math.PI / 2 + 0.12, 0, 0]} material={m.rondaRoof} castShadow><planeGeometry args={[3.2, 1.5]} /></mesh>
    <mesh position={[cx, 2.25, R.z1 + 0.02]} material={m.rondaSign}><planeGeometry args={[1.6, 0.4]} /></mesh>
    <group position={[cx, R.h, cz - 0.05]}>
      <Box p={[0, 0.02, 0]} s={[0.5, 0.04, 0.5]} m={m.chess} />
      {Array.from({length: 10}, (_, i) => <Cyl key={i} p={[-0.2 + (i % 5) * 0.1, 0.09, i < 5 ? 0.18 : -0.18]} r={0.025} rr={0.035} h={0.1} m={i < 5 ? m.pieceW : m.pieceB} seg={8} />)}
      {[[0.1, 0.05, 1], [-0.1, -0.05, 0]].map(([x, z, w], i) => <Cyl key={'k' + i} p={[x, 0.11, z]} r={0.03} rr={0.04} h={0.14} m={w ? m.pieceW : m.pieceB} seg={8} />)}
      {[-0.42, 0.42].map((x) => <group key={x} position={[x, 0, 0.1]}><Cyl p={[0, 0.006, 0]} r={0.06} h={0.012} m={m.saucer} /><Cyl p={[0, 0.05, 0]} r={0.035} h={0.08} m={m.coffeeIn} /></group>)}</group>
    {/* traffic light on the corner */}
    <group position={[128.4, 0, -0.35]}>
      <Cyl p={[0, 1.4, 0]} r={0.05} h={2.8} m={m.tlBox} seg={8} />
      <Box p={[0, 2.95, 0]} s={[0.3, 0.8, 0.24]} m={m.tlBox} />
      {[0.25, 0, -0.25].map((y, i) => <mesh key={i} position={[0, 2.95 + y, 0.125]} material={i === 0 && red ? m.tlRed : i === 2 && !red ? m.tlGreen : m.tlOff}><circleGeometry args={[0.09, 16]} /></mesh>)}</group>
    <Tree m={m} p={[120.4, 0, -2.4]} s={1.1} />
  </>);
};

// ---------- LORONG ----------
const Candle: React.FC<{m: MajelisMats; p: V3; f: number}> = ({m, p, f}) => { const fl = 0.85 + 0.15 * Math.sin(f * 0.7 + p[0] * 3);
  return (<group position={p}>
    <Cyl p={[0, 0.6, 0]} r={0.03} h={1.2} m={m.iron} seg={6} /><Cyl p={[0, 1.22, 0]} r={0.12} rr={0.06} h={0.05} m={m.iron} seg={10} />
    <Cyl p={[0, 1.33, 0]} r={0.035} h={0.18} m={m.candle} seg={10} />
    <mesh position={[0, 1.46, 0.01]} scale={[0.035, 0.07 * fl, 1]} material={m.flame}><circleGeometry args={[1, 10]} /></mesh>
    <mesh position={[0, 1.44, 0.03]} material={m.candleGlow} scale={[0.9 * fl, 0.9 * fl, 1]}><planeGeometry args={[1, 1]} /></mesh></group>); };
const Lorong: React.FC<{m: MajelisMats; f: number}> = ({m, f}) => { const r = LORONG;
  return (<>
    <Shell r={r} wall={m.stone} floor={m.stoneFloor} ceil={m.dark} m={m} />
    <mesh position={[143, 2.1, r.z0 + 0.02]} material={m.archWin}><planeGeometry args={[1.1, 1.72]} /></mesh>
    <mesh position={[143, 0.008, -1.2]} rotation={[-Math.PI / 2, 0, 0]} material={m.sunPatch} scale={[0.6, 0.4, 1]}><planeGeometry args={[1.4, 2.4]} /></mesh>
    <Candle m={m} p={[141.4, 0, -1.6]} f={f} /><Candle m={m} p={[144.6, 0, -1.6]} f={f} /><Candle m={m} p={[139.6, 0, -1.9]} f={f} /><Candle m={m} p={[146.4, 0, -1.9]} f={f} />
    <Box p={[145.6, 0.22, -1.9]} s={[1.6, 0.06, 0.4]} m={m.bench} />{[145.0, 146.2].map((x) => <Box key={x} p={[x, 0.1, -1.9]} s={[0.06, 0.2, 0.36]} m={m.bench} />)}
  </>); };

/** the current room (only one is drawn per frame) */
export const MajelisSet: React.FC<{m: MajelisMats; f: number; st: MajelisState}> = ({m, f, st}) => (<>
  {st.room === 'studio' && <Studio m={m} f={f} />}
  {st.room === 'penjara' && <Penjara m={m} st={st} />}
  {st.room === 'travel' && <Travel m={m} st={st} />}
  {st.room === 'masjid' && <Masjid m={m} />}
  {st.room === 'peta' && <Peta m={m} st={st} />}
  {st.room === 'golf' && <Golf m={m} />}
  {st.room === 'prapatan' && <Prapatan m={m} f={f} />}
  {st.room === 'lorong' && <Lorong m={m} f={f} />}
</>);
/** comic cards (camera-facing, depth-tested, in open air in front of the set) */
export const MajelisFx: React.FC<{m: MajelisMats; st: MajelisState; cam: THREE.Vector3}> = ({m, st, cam}) => (<>
  {st.fx.map((e, i) => {
    if (e.kind === 'star') return <Bill key={i} p={e.p} m={m.fx.star} w={0.3 * (e.s ?? 1)} h={0.3 * (e.s ?? 1)} cam={cam} k={e.k} rz={e.rz ?? 0} ro={45} nd={0.3} />;
    const C = CARD[e.kind], w = C.w * (e.s ?? 1);
    return <Bill key={i} p={e.p} m={m.fx[e.kind]} w={w} h={w * m.fxAspect[e.kind]} cam={cam} k={e.k} rz={e.rz ?? 0} nd={C.nd ?? 0} />;
  })}
</>);
/** practical lights per room (the engine adds the sun / sky / interior lamp) */
export const MajelisLights: React.FC<{room: MRoom}> = ({room}) => (<>
  {room === 'studio' && <>
    <pointLight position={[-2.1, 2.1, -1.0]} intensity={5} distance={5} decay={1.4} color={'#ffbf6a'} />
    <pointLight position={[2.1, 2.1, -1.0]} intensity={5} distance={5} decay={1.4} color={'#ffbf6a'} />
    <pointLight position={[0, 1.6, 2.6]} intensity={9} distance={7} decay={1.4} color={'#fff2e0'} />
  </>}
  {room === 'penjara' && <>
    <pointLight position={[20.4, 2.2, -1.2]} intensity={7} distance={5} decay={1.4} color={'#ffd890'} />
    <pointLight position={[18.6, 1.5, 2.2]} intensity={7} distance={6} decay={1.4} color={'#dfe8ff'} />
  </>}
  {room === 'lorong' && <>
    <pointLight position={[141.4, 1.6, -1.3]} intensity={6} distance={5} decay={1.4} color={'#ffb85a'} />
    <pointLight position={[144.6, 1.6, -1.3]} intensity={6} distance={5} decay={1.4} color={'#ffb85a'} />
    <pointLight position={[143, 1.8, 2.4]} intensity={5} distance={7} decay={1.4} color={'#b8c8ff'} />
  </>}
  {room === 'travel' && <>
    <pointLight position={[39, 2.5, 1.4]} intensity={9} distance={7} decay={1.4} color={'#fff4e0'} />
    <pointLight position={[37.2, 2.0, -1.0]} intensity={4} distance={4} decay={1.5} color={'#ffcf8a'} />
  </>}
</>);

/** solids x0 x1 y0 y1 z0 z1 name (camera / occlusion + logic). Seats, the cell bars and the map are not solids. */
type B = [number, number, number, number, number, number, string];
const shellBoxes = (r: RoomBox, n: string, ceil = true): B[] => [
  [r.x0 - 0.2, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0 - 0.2, r.z0 + 0.02, `${n} wall back`],
  [r.x0 - 0.2, r.x0 + 0.02, -0.2, r.h + 0.2, r.z0, r.z1, `${n} wall left`],
  [r.x1 - 0.02, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0, r.z1, `${n} wall right`],
  ...(ceil ? [[r.x0, r.x1, r.h - 0.02, r.h + 0.2, r.z0, r.z1, `${n} ceiling`] as B] : [])];
export function majelisSolids(): B[] {
  return [...shellBoxes(STUDIO, 'studio'), ...shellBoxes(TRAVEL, 'travel'),
    [PENJARA.x0 - 0.2, PENJARA.x1 + 0.2, -0.2, PENJARA.h + 0.2, PENJARA.z0 - 0.2, PENJARA.z0 + 0.02, 'cell wall back'],
    [TABLE.x0, TABLE.x1, 0, TABLE.h, TABLE.z0, TABLE.z1, 'long table'],
    [COUNTER.x0, COUNTER.x1, 0, COUNTER.h, COUNTER.z0, COUNTER.z1, 'travel counter'],
    [55.8, 64.2, 0, 4.2, -7.7, -4.7, 'mosque'], [65.2, 66.0, 0, 8, -5.6, -4.8, 'minaret'],
    [53.5, 58.7, 0, 1.35, -1.62, -1.38, 'fence left'], [61.3, 66.5, 0, 1.35, -1.62, -1.38, 'fence right'],
    [BOARD[0] - 0.56, BOARD[0] + 0.56, 0.95, 1.9, BOARD[2] - 0.08, BOARD[2] + 0.02, 'khotib board'],
    [75.6, 76.8, 0, 1.4, -5.2, -4.0, 'giant mug'],
    [108.3, 110.1, 0, 2.0, -2.3, -0.9, 'golf cart'], [119.9, 129.1, 0, 3.2, -4.8, -3.6, 'warung'], [RONDA.x0, RONDA.x1, 0, RONDA.h, RONDA.z0, RONDA.z1, 'pos ronda'],
    ...shellBoxes(LORONG, 'lorong')];
}
export const majelisLogicSolids = (): B[] => majelisSolids().filter((b) => !b[6].includes('ceiling'));
