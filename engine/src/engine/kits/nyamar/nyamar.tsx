// ENGINE kit "nyamar" (2026-12-23, made for "Pemain nyamar jadi penonton": a player hides from the referee among his own fans). Painters: draw.ts; the crowd is
// baked from the real character painters (public/kit_nyamar/crowdN.webp + crowdmap.ts; load it with `export const preload = loadCrowd` in the story's set.tsx).
//   STADION (NYS 1040)  a sunny football ground: near stand on -z (7 rows, blue seats, orange crowd, railing, LED boards at z 0.35), the pitch on +z with the goal
//                       at z 15, far + side stands, roof, floodlights, scoreboard. Row r: floor y FY(r), front edge ZF(r), a standing fan at ZP(r).
//   KOLONG  (NYK 1110)  the hideout under the seats: seat bottoms as the ceiling, legs of the fans, light shafts, popcorn.
//   LOKER   (NYB 1140)  the locker room: open locker 10, bench, the bag "BAJU GANTI" with the disguise floating out of it.
//   PAPAN   (NYP 1170)  the scoreboard close up: score + racing clock, or "DICARI! No. 10".
// All state comes in NyState (a pure function of the frame, set in stage.ts). Ground y = 0. Yellow is kept for the card.
import React from 'react';
import * as THREE from 'three';
import {staticFile} from 'remotion';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Overlay} from '../../render/overlay';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';
import {toonSprite} from '../../chars/sprite2d';
import * as B from '../taburai/draw';
import {rumputHD} from '../grindboys/draw2';
import * as D from './draw';
import {CROWD} from './crowdmap';
import {T, col, em, glow, beam, card, sky, Box, TB, TP, Cyl, Ball, Pl, Tor, Tube, FLOOR, Sky, G_PLANE, G_BALL} from '../taburai/parts';

export const NYS = 1040, NYK = 1110, NYB = 1140, NYP = 1170;
/** the stand: floor height, front edge and standing place of row r */
export const FY = (r: number) => 0.42 + 0.42 * r, ZF = (r: number) => -0.55 - 0.95 * r, ZP = (r: number) => -0.93 - 0.95 * r, ROWS = 7, SEAT = 0.74;
const LORONG = [-4.62, 4.62];

// ---------- materials ----------
type Mt = THREE.Material;
const cache = new Map<string, Mt>();
const memo = <X extends Mt>(k: string, f: () => X): X => { let m = cache.get(k); if (!m) { m = f(); cache.set(k, m); } return m as X; };
const basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
const rep = (c: HTMLCanvasElement) => { const t = B.tx(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const clamp = (c: HTMLCanvasElement) => { const t = B.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const tile = (k: string, f: () => HTMLCanvasElement, gl = 0, c = '#ffffff') => memo('t' + k, () => lookToon({map: rep(f()), color: c}, gl));
const pic = (k: string, f: () => HTMLCanvasElement, gl = 0) => memo('p' + k, () => lookToon({map: clamp(f())}, gl));
const picE = (k: string, f: () => HTMLCanvasElement) => memo('q' + k, () => basic({map: clamp(f())}));
/** crisp unlit cut-out that writes depth, smooth edges (MSAA) */
const spr = (k: string, f: () => HTMLCanvasElement) => memo('s' + k, () => basic({map: clamp(f()), alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide}));
const lit = (k: string, f: () => HTMLCanvasElement) => memo('l' + k, () => lookToon({map: clamp(f()), alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide}));
const M = {
  rumput: () => tile('rmA', rumputHD, 0, '#8f9c86'), rumputB: () => tile('rmB', rumputHD, 0, '#b9c4a6'), sintetis: () => tile('rmC', rumputHD, 0, '#6f8a86'), kursi: () => memo('kursi', () => lookToon({map: clamp(D.kursiAtlas()), alphaTest: 0.5, alphaToCoverage: true}, 0.2)), plastik: () => col('#2463e6', 0.45), jaring: () => memo('jaring', () => basic({map: rep(D.jaringHD()), alphaTest: 0.35, alphaToCoverage: true, side: THREE.DoubleSide})),
  led: () => memo('led', () => basic({map: rep(D.ledHD())})), bola: () => memo('bola', () => lookToon({map: rep(D.bolaHD())}, 0.3)), spandukA: () => lit('spA', () => D.spandukHD('YAPPER STUDIO', D.OR, '#ffffff')), spandukB: () => lit('spB', () => D.spandukHD('AYO MENANG!', D.NV, '#ffffff', 2400)), spandukC: () => lit('spC', () => D.spandukHD('No. 10 IDOLA!', '#ffffff', '#e4283c', 2400)), bendera: (k: number, ph: number) => spr(`bd${k}${ph}`, () => D.benderaHD(k, ph)), nomor: (t: string) => lit('no' + t, () => D.nomorHD(t)),
  loker: (n: string) => pic('lok' + n, () => D.lokerHD(n, n === '10' ? '#2a4bb8' : Number(n) % 2 ? '#2a4bb8' : '#ee6a12', n === '10'), 0.25), karet: () => tile('karet', D.karetHD), kursiB: () => lit('kursiB', () => D.kursiBelakangHD()), badan: (k: number) => lit('bdn' + k, () => D.badanHD(k)), lutut: (k: number) => lit('ltt' + k, () => D.lututHD(k)), kursi5: () => lit('kursi5', () => D.kursiHD('5')), betonG: () => tile('betG', () => B.groundHD('#8f8cae', true)), bawah: (k: number) => lit('bw' + k, () => D.bawahKursiHD(k)), kaki: (k: number) => spr('kk' + k, () => D.kakiHD(k)), debu: () => card('debu', D.debuHD, true),
  beton: () => tile('bet', () => B.groundHD('#d9d3cf', true)), betonK: () => tile('betK', () => B.groundHD('#b9b3c4', true)), navy: () => tile('nvN', () => B.plasterHD('#2c3563', 0.8, 0)), oranye: () => tile('orN', () => B.plasterHD('#ff7a1c', 0.6, 0)), seng: () => tile('sng', () => B.corrHD('#e9edf6')), sengN: () => tile('sngN', () => B.corrHD('#333e70')),
};
/** things of the disguise that float or lie about (metres w x h, anchor = centre) */
export type BarangId = 'baju' | 'wig' | 'kumis' | 'lalat1' | 'lalat2' | 'popcorn' | 'gelas' | 'tas' | 'jersey' | 'semak' | 'jangkrik' | 'siluet';
const BR: Record<BarangId, [number, number, () => HTMLCanvasElement]> = {baju: [0.56, 0.52, D.bajuLipatHD], wig: [1.06, 1.02, D.wigHD], kumis: [0.27, 0.13, D.kumisBesarHD], lalat1: [0.08, 0.09, () => D.lalatHD(1)], lalat2: [0.08, 0.09, () => D.lalatHD(2)], popcorn: [0.12, 0.12, D.popHD], gelas: [0.24, 0.32, D.gelasHD], tas: [0.72, 0.62, D.tasBukaHD], jersey: [1.0, 0.75, D.jerseyHD], semak: [0.64, 0.64, D.semakHD], jangkrik: [0.5, 0.36, D.jangkrikHD], siluet: [0.9, 1.6, D.siluetHD]};
export type Barang = {id: BarangId; p: V3; s?: number; rz?: number; fl?: boolean};

// ---------- state ----------
export type FxId = 'gol' | 'hap' | 'poof' | 'prit' | 'plek' | 'plop' | 'krik' | 'tik' | 'q' | 'excl' | 'puff' | 'speed' | 'shine' | 'glow' | 'glowW' | 'pusing' | 'panah' | 'n1' | 'n2' | 'sweat' | 'silang' | 'web' | 'lama' | 'kep0' | 'kep1' | 'kep2' | 'kep3' | 'hilang' | 'krek';
export type FxItem = {id: FxId; p: V3; k: number; s?: number; rz?: number; ro?: number; fl?: boolean};
export type NyState = {
  fx: FxItem[]; barang: Barang[];
  sorak: number;                                    // how much of the crowd is jumping, 0..1
  lubang: [number, number, number, number][];       // no baked fans in these boxes of the near stand: [x0, x1, row0, row1] (metres from NYS)
  konf: number; bola: V3 | null; putar: number;     // confetti amount, the ball (world), its spin
  jam: string; merah: boolean; dicari: boolean; kedip: boolean;   // scoreboard: clock text, red clock, "DICARI" screen, its blink
  tas: V3 | null;                                   // the bag standing on the grass / the bench
  papanM?: THREE.Material;                          // another picture on the scoreboards (kits/wancoylive), 4 : 3 stretched to the board
  tribun: number;                                   // rows of the near stand that are drawn (7 = all; 1 = only row 0, for a camera that stands among the fans; 0 = none)
};
export const NY0 = (): NyState => ({fx: [], barang: [], sorak: 0.12, lubang: [], konf: 0, bola: null, putar: 0, jam: '67:12', merah: false, dicari: false, kedip: true, tas: null, tribun: 7});
type SetP = {f: number; st: NyState; cam: THREE.Vector3};
const hh = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);

// ---------- the crowd ----------
const SHEET: THREE.Texture[] = [];
/** loads the baked fans before the first frame (story: `export const preload = loadCrowd`) */
export const loadCrowd = (): Promise<void> => typeof document === 'undefined' ? Promise.resolve() : Promise.all(Array.from({length: CROWD.sheets}, (_, i) => new Promise<void>((ok, no) => { const m = new Image(); m.onload = () => { const t = new THREE.Texture(m); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; SHEET[i] = t; ok(); }; m.onerror = () => no(new Error('crowd sheet ' + i)); m.src = staticFile(`kit_nyamar/crowd${i}.webp`); }))).then(() => undefined);
const sheetM = (i: number) => memo('sheet' + i, () => new THREE.MeshBasicMaterial({map: SHEET[i], alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, toneMapped: false, vertexColors: true}));
const CELL = new Map(CROWD.cells.map((c) => [`${c[0]}${c[1]}:${c[2]}`, c]));
type Fan = {x: number; y: number; z: number; face: number; i: number; ph: number; r: number; near: boolean; tint: number};
const FANS: Fan[] = (() => { const o: Fan[] = []; let n = 0, last = -1; const add = (x: number, y: number, z: number, face: number, r: number, near: boolean, tint: number) => { n++; if (hh(n, 1) < (near ? 0.05 : 0.09)) return; let i = Math.floor(hh(n, 2) * 16); if (i === last) i = (i + 5) % 16; last = i; const j = ((n % 3) - 1) * 0.055; o.push({x: x + (hh(n, 3) - 0.5) * 0.1 + Math.abs(Math.sin(face)) * j, y, z: z + Math.abs(Math.cos(face)) * j, face, i, ph: hh(n, 4), r, near, tint}); };
  for (let r = 0; r < ROWS; r++) for (let k = -12; k <= 12; k++) { const x = k * SEAT; if (LORONG.some((a) => Math.abs(x - a) < 0.5)) continue; add(x, FY(r), ZP(r), 0, r, true, 1 - 0.012 * r); }
  for (let r = 0; r < 10; r++) for (let k = -19; k <= 19; k++) { const x = k * 0.72; if (Math.abs(x) > 4.4 && Math.abs(x) < 5.2) continue; add(x, 0.9 + 0.46 * r, 19 + 0.95 * r, Math.PI, r, false, 0.97); }
  for (const s of [-1, 1]) for (let r = 0; r < 8; r++) for (let k = 0; k < 25; k++) add(s * (15.2 + 0.95 * r), 0.9 + 0.46 * r, 0.6 + k * 0.72, -s * Math.PI / 2, r, false, 0.95);
  for (let r = 0; r < 3; r++) for (let k = -4; k <= 4; k++) add(NYP - NYS + k * 0.7, -0.62 + 0.42 * r, 0.9 - 0.8 * r, 0, r, false, 1);   // a few heads under the close-up scoreboard
  return o; })();
const CG: THREE.BufferGeometry[] = [];
/** one mesh per sheet, rebuilt for every frame: every fan turns to the camera, jumps or stands */
const Penonton: React.FC<SetP> = ({f, st, cam}) => { const P: number[][] = Array.from({length: CROWD.sheets}, () => []), U: number[][] = P.map(() => []), C: number[][] = P.map(() => []), t = f / 30, N = CROWD.N, pp = CROWD.ppm;
  for (const q of FANS) { const wx = NYS + q.x, dx = cam.x - wx, dz = cam.z - q.z, d = Math.hypot(dx, dz); if (d > 60 || d < 1.5) continue; if (q.near && q.r >= st.tribun) continue; if (q.near && st.lubang.some(([a, b, r0, r1]) => q.x > a && q.x < b && q.r >= r0 && q.r <= r1)) continue;
    const yaw = Math.atan2(dx, dz), a = q.face - yaw, fx = Math.sin(a), fz = Math.cos(a), v = Math.abs(fx) > 0.6 ? 's' : fz >= 0 ? 'f' : 'b', on = hh(q.i * 31 + Math.round(q.ph * 997), 5) < st.sorak * 1.1, k = v === 'f' ? (on ? Math.floor((f + q.ph * 40) / 7) % 2 : 2) : 0, c = CELL.get(`${v}${q.i}:${k}`); if (!c) continue;
    const [, , , s, x, y, w, h, ax, ay] = c, jump = on ? 0.13 * Math.abs(Math.sin(t * (5.6 + q.ph * 1.6) + q.ph * 6.28)) : 0.006 * Math.sin(t * 2 + q.ph * 6.28), lean = (on ? 0.05 : 0.016) * Math.sin(t * (on ? 5 : 1.7) + q.ph * 6.28), fl = v === 's' && fx > 0 ? -1 : 1, cs = Math.cos(yaw), sn = Math.sin(yaw), cl = Math.cos(lean), sl = Math.sin(lean);
    const pt = (px: number, py: number): V3 => { const X = px / pp * fl, Y = py / pp, X2 = X * cl - Y * sl, Y2 = X * sl + Y * cl; return [wx + X2 * cs, q.y + jump + Y2, q.z - X2 * sn]; }, A = pt(-ax, ay), Bq = pt(w - ax, ay), Cq = pt(w - ax, ay - h), Dq = pt(-ax, ay - h), u0 = x / N, u1 = (x + w) / N, v1 = 1 - y / N, v0 = 1 - (y + h) / N;
    P[s].push(...A, ...Dq, ...Bq, ...Dq, ...Cq, ...Bq); U[s].push(u0, v1, u0, v0, u1, v1, u0, v0, u1, v0, u1, v1); for (let j = 0; j < 6; j++) C[s].push(q.tint, q.tint, q.tint); }
  return <>{P.map((p, i) => { if (!p.length || !SHEET[i]) return null; const g = CG[i] ?? (CG[i] = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U[i], 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C[i], 3)); return <mesh key={i} geometry={g} material={sheetM(i)} frustumCulled={false} layers={3} />; })}</>; };
/** the head of fan i as a quad (cut from the baked sheet): [geometry, sheet] */
const kepG = new Map<number, [THREE.BufferGeometry, number]>();
const kepala = (i: number) => { let r = kepG.get(i); if (!r) { const [, , , s, x, y, w, , , ay] = CELL.get(`f${i}:2`)!, hh0 = ay - 0.825 * CROWD.ppm, N = CROWD.N, g = new THREE.PlaneGeometry(w / CROWD.ppm, hh0 / CROWD.ppm), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, (x + (u.getX(k) > 0.5 ? w : 0)) / N, 1 - (y + (u.getY(k) > 0.5 ? 0 : hh0)) / N); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(12).fill(1), 3)); r = [g, s]; kepG.set(i, r); } return r; };

// ---------- merged seats ----------
const geos = new Map<string, THREE.BufferGeometry>();
const gmemo = (k: string, f: () => THREE.BufferGeometry) => { let g = geos.get(k); if (!g) { g = f(); geos.set(k, g); } return g; };
const seats: [number, number, number][] = []; for (let r = 0; r < ROWS; r++) for (let k = -12; k <= 12; k++) { const x = k * SEAT; if (!LORONG.some((a) => Math.abs(x - a) < 0.5)) seats.push([x, r, (k + 12) % 8]); }
const TILT = 0.14, plastikG = (R: number) => gmemo('plastik' + R, () => { const back = new RoundedBoxGeometry(0.6, 0.5, 0.055, 2, 0.026), pan = new RoundedBoxGeometry(0.58, 0.075, 0.42, 2, 0.034), leg = new THREE.BoxGeometry(0.06, 0.36, 0.05), L: THREE.BufferGeometry[] = []; for (const [x, r] of seats) { if (r >= R) continue; L.push(back.clone().rotateX(-TILT).translate(x, FY(r) + 0.66, ZF(r) - 0.82), pan.clone().rotateX(0.05).translate(x, FY(r) + 0.385, ZF(r) - 0.62), leg.clone().translate(x, FY(r) + 0.18, ZF(r) - 0.78)); } return mergeGeometries(L.map((g) => g.index ? g.toNonIndexed() : g))!; });
const belakangG = (R: number) => gmemo('belakang' + R, () => { const L: THREE.BufferGeometry[] = []; for (const [x, r] of seats) if (r < R) L.push(new THREE.PlaneGeometry(0.585, 0.49).rotateY(Math.PI).rotateX(-TILT).translate(x, FY(r) + 0.656, ZF(r) - 0.852)); return mergeGeometries(L)!; });
const punggungG = (R: number) => gmemo('punggung' + R, () => { const L: THREE.BufferGeometry[] = []; for (const [x, r, n] of seats) { if (r >= R) continue; const g = new THREE.PlaneGeometry(0.585, 0.49), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, ((n % 4) + u.getX(i)) / 4, 1 - (Math.floor(n / 4) + 1 - u.getY(i)) / 2); L.push(g.rotateX(-TILT).translate(x, FY(r) + 0.664, ZF(r) - 0.788)); } return mergeGeometries(L)!; });
const ledG = (w: number) => gmemo('led' + w, () => { const g = new THREE.PlaneGeometry(w, 0.62), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, u.getX(i) * w / 15.1); return g; });

// ---------- parts ----------
export const Bola: React.FC<{p: V3; r?: number; a?: number}> = ({p, r = 0.115, a = 0}) => <mesh geometry={G_BALL} position={p} rotation={[a, 0.5, a * 0.6]} scale={[r, r, r]} material={M.bola()} castShadow />;
const kertas = (c: string) => memo('kf' + c, () => basic({color: c, side: THREE.DoubleSide})), KC = ['#ff7a1c', '#ffffff', '#20307a', '#ff9a4a', '#5a78ff', '#ffffff'];
/** falling paper in a box w x h x d around p */
export const Konfeti: React.FC<{f: number; n: number; p: V3; w?: number; h?: number; d?: number; k?: number}> = ({f, n, p, w = 5, h = 5, d = 4, k = 1}) => (<group position={p}>{Array.from({length: Math.round(n)}, (_, i) => { const v = 0.8 + 0.9 * hh(i, 1), t = f / 30, y = h - ((hh(i, 2) * h + v * t) % h), x = (hh(i, 3) - 0.5) * w + 0.2 * Math.sin(t * 2.2 + i), z = (hh(i, 4) - 0.5) * d, s = (0.6 + 0.7 * hh(i, 5)) * k; return <mesh key={i} geometry={G_PLANE} position={[x, y, z]} rotation={[t * (3 + 4 * hh(i, 6)) + i, t * (2 + 3 * hh(i, 7)), i]} scale={[0.05 * s, 0.085 * s, 1]} material={kertas(KC[i % KC.length])} />; })}</group>);
const Gawang: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => { const w = 4.4, h = 1.75, d = 1.35, W = col('#ffffff', 0.3), J = M.jaring(); return (<group position={p} rotation={[0, ry, 0]}>{[-1, 1].map((s) => <React.Fragment key={s}><Cyl p={[s * w / 2, h / 2, 0]} r={0.062} h={h} m={W} /><Tube pts={[[s * w / 2, h, 0], [s * w / 2, h - 0.04, -d * 0.45], [s * w / 2, 0, -d]]} r={0.026} m={W} /><Cyl p={[s * w / 2, 0.03, -d / 2]} r={0.026} h={d} m={W} r3={[Math.PI / 2, 0, 0]} /><TP p={[s * w / 2, h / 2, -d / 2]} s={[d, h]} t={0.9} m={J} r={[0, Math.PI / 2, 0]} /></React.Fragment>)}<Cyl p={[0, h, 0]} r={0.062} h={w + 0.12} m={W} r3={[0, 0, Math.PI / 2]} /><Cyl p={[0, 0.03, -d]} r={0.026} h={w} m={W} r3={[0, 0, Math.PI / 2]} /><TP p={[0, h / 2, -d * 0.74]} s={[w, h * 1.06]} t={0.9} m={J} r={[-0.36, 0, 0]} /></group>); };
const Lampu: React.FC<{p: V3; ry?: number; s?: number}> = ({p, ry = 0, s = 1}) => (<group position={p} rotation={[0, ry, 0]} scale={s}><Cyl p={[0, -4.6, 0]} r={0.13} h={9.2} m={col('#e9edf6', 0.3)} /><TB p={[0, 0.6, 0]} s={[2.8, 1.7, 0.2]} rd={0.05} m={col('#3a4470', 0.4)} />{Array.from({length: 15}, (_, k) => <Ball key={k} p={[-1.08 + (k % 5) * 0.54, 0.1 + Math.floor(k / 5) * 0.5, 0.12]} r={[0.19, 0.19, 0.06]} m={em('#fffbe6')} cast={false} />)}</group>);
/** the LED scoreboard; the canvas is repainted when its state changes */
let skC: HTMLCanvasElement | null = null, skT: THREE.CanvasTexture | null = null, skK = '', muka: HTMLCanvasElement | null = null;
const skorM = (st: NyState): THREE.Material => { if (st.papanM) return st.papanM; const k = st.dicari ? 'd' + st.kedip : st.jam + st.merah; if (!skC) { skC = document.createElement('canvas'); [skC.width, skC.height] = D.SKOR_WH; skT = new THREE.CanvasTexture(skC); skT.colorSpace = THREE.SRGBColorSpace; skT.anisotropy = 8; } if (k !== skK) { skK = k; const g = skC.getContext('2d')!; if (st.dicari) { muka ??= toonSprite({who: 'nyP', p: [0, 0, 0], act: 'idle', expr: 'smug', lf: 40, turn: 0, look: 0}, 40, 'front', 1, 1180, 0.66, 0.765, 0.33, 1.46); D.dicariHD(g, muka, st.kedip); } else D.skorHD(g, st.jam, st.merah); skT!.needsUpdate = true; } return memo('skor', () => basic({map: skT!})); };
const Papan: React.FC<{p: V3; w: number; ry?: number; st: NyState; f: number}> = ({p, w, ry = 0, st, f}) => { const h = w * 1200 / 1760; return (<group position={p} rotation={[0, ry, 0]}><TB p={[0, 0, -0.16]} s={[w + 0.34, h + 0.34, 0.26]} rd={0.05} m={col('#1d2342', 0.4)} /><Box p={[0, h / 2 + 0.12, -0.02]} s={[w + 0.34, 0.07, 0.05]} m={em('#ff7a1c')} /><Box p={[0, -h / 2 - 0.12, -0.02]} s={[w + 0.34, 0.07, 0.05]} m={em('#ff7a1c')} /><Pl p={[0, 0, -0.024]} s={[w, h]} m={skorM(st)} />{Array.from({length: 9}, (_, i) => <Ball key={i} p={[-w / 2 + i * w / 8, h / 2 + 0.25, -0.1]} r={0.055} m={em((i + Math.floor(f / 8)) % 2 ? '#ffffff' : '#ffb070')} cast={false} />)}</group>); };
const Awan: React.FC<{f: number; z: number}> = ({f, z}) => <>{([[-15, 15, 0, 15], [9, 18, 1, 18], [24, 13, 2, 14], [-31, 20, 1, 17]] as [number, number, number, number][]).map(([x, y, k, w], i) => <Pl key={i} p={[x + 0.02 * f / 30, y, z]} s={[w, w * 0.443]} m={T.cloudD(k)} r={z > 0 ? [0, Math.PI, 0] : undefined} ro={-20} />)}</>;
const LANGIT = () => sky('nyLangit', [[0, '#1f78e0'], [0.34, '#3c98f0'], [0.52, '#8fd0fb'], [0.62, '#d6f0ff'], [1, '#e8f6ff']]);
const FLAG: [number, number, number][] = [[-2.55, 3, 0], [2.3, 4, 1], [-0.8, 5, 1], [6.4, 2, 0], [-6.6, 3, 1], [3.7, 5, 0], [-3.9, 5, 1]];

// ---------- STADION ----------
export const Stadion: React.FC<SetP> = ({f, st, cam}) => { const L = M.led(), lm = L.map!, t = f / 30, putih = em('#f6fff2'); lm.offset.x = (f * 0.0009) % 1; const far = (x: number, z: number, ry: number, w: number, k: number) => <group key={k} position={[x, 0, z]} rotation={[0, ry, 0]}><TB p={[0, 0.31, -0.07]} s={[w, 0.66, 0.1]} m={col('#1c2340')} /><mesh geometry={ledG(w)} position={[0, 0.34, 0]} material={L} /><TB p={[0, 0.45, -0.75]} s={[w, 0.9, 0.5]} t={1} m={M.betonK()} />{Array.from({length: 10}, (_, r) => <TB key={r} p={[0, 0.67 + 0.46 * r, -1.28 - 0.95 * r]} s={[w, 0.46, 0.96]} t={1.2} m={r % 2 ? M.betonK() : M.navy()} cast={false} />)}<TB p={[0, 6.7, -11]} s={[w, 3.6, 0.3]} t={1.4} m={M.navy()} cast={false} /><TB p={[0, 8.5, -8.4]} s={[w, 0.42, 6]} t={1.2} m={M.sengN()} cast={false} /><Box p={[0, 8.42, -5.36]} s={[w, 0.5, 0.1]} m={em('#ff7a1c')} cast={false} /></group>; return (<group position={[NYS, 0, 0]}>
  <Sky m={LANGIT()} /><Awan f={f} z={46} /><Awan f={f} z={-34} />
  {/* the pitch */}
  {Array.from({length: 11}, (_, i) => <TP key={i} p={[0, 0, 2.95 + i * 1.5]} s={[30, 1.5]} m={i % 2 ? M.rumput() : M.rumputB()} t={1.25} r={FLOOR} />)}<TP p={[0, 0, 1.05]} s={[30, 2.3]} m={M.sintetis()} t={1.1} r={FLOOR} />
  <TP p={[0, 0.004, -0.12]} s={[18.6, 0.92]} m={M.betonK()} t={1.1} r={FLOOR} />
  <Pl p={[0, 0.006, 2.2]} s={[30, 0.1]} m={putih} r={FLOOR} ro={1} /><Pl p={[-5.6, 0.006, 8.6]} s={[0.1, 12.8]} m={putih} r={FLOOR} ro={1} /><Pl p={[0, 0.006, 15]} s={[30, 0.1]} m={putih} r={FLOOR} ro={1} />{[-3.6, 4.4].map((x) => <Pl key={x} p={[x, 0.006, 13.4]} s={[0.1, 3.2]} m={putih} r={FLOOR} ro={1} />)}<Pl p={[0.4, 0.006, 11.8]} s={[8.1, 0.1]} m={putih} r={FLOOR} ro={1} /><mesh position={[0.4, 0.007, 8.6]} rotation={FLOOR} material={putih} renderOrder={1}><ringGeometry args={[1.9, 2.0, 64]} /></mesh><mesh position={[-5.6, 0.007, 2.2]} rotation={FLOOR} material={putih} renderOrder={1}><ringGeometry args={[0.72, 0.8, 32, 1, 0, Math.PI / 2]} /></mesh>
  <Cyl p={[-5.6, 0.45, 2.2]} r={0.018} h={0.9} m={col('#ffffff')} /><Pl p={[-5.38, 0.78, 2.2]} s={[0.44, 0.3]} m={M.bendera(1, Math.floor(f / 5) % 4)} />
  <Gawang p={[0.4, 0, 15]} ry={Math.PI} />
  {/* far and side stands */}{far(0, 18.2, Math.PI, 28, 0)}{far(-14.4, 9, Math.PI / 2, 20, 1)}{far(14.4, 9, -Math.PI / 2, 20, 2)}<Lampu p={[-11, 12.6, 31]} ry={Math.PI} s={1.25} /><Lampu p={[11, 12.6, 31]} ry={Math.PI} s={1.25} /><Papan p={[-5.2, 11.4, 27.4]} w={5.4} ry={Math.PI} st={st} f={f} />
  {/* near stand: LED boards, wall, railing, seven rows of seats */}
  <TB p={[0, 0.31, 0.3]} s={[18.6, 0.64, 0.08]} m={col('#1c2340')} /><mesh geometry={ledG(18.6)} position={[0, 0.33, 0.345]} material={L} />{Array.from({length: 13}, (_, i) => <Box key={i} p={[-9 + i * 1.5, 0.24, 0.16]} s={[0.05, 0.48, 0.05]} r={[0.35, 0, 0]} m={col('#8a94b8')} />)}
  {Array.from({length: st.tribun}, (_, r) => <React.Fragment key={r}><TB p={[0, FY(r) / 2, ZF(r) - 0.475]} s={[18.6, FY(r), 0.95]} t={1.1} m={M.beton()} cast={false} /><Box p={[0, FY(r) - 0.032, ZF(r) + 0.004]} s={[18.6, 0.066, 0.012]} m={col(r % 2 ? '#ffffff' : '#ff7a1c')} cast={false} />{LORONG.map((x) => <React.Fragment key={x}><TB p={[x, FY(r) + 0.105, ZF(r) - 0.72]} s={[0.92, 0.21, 0.46]} t={0.8} m={M.betonK()} cast={false} /><Box p={[x, FY(r) + 0.19, ZF(r) - 0.488]} s={[0.92, 0.045, 0.012]} m={col('#ffffff')} cast={false} /><Pl p={[x, FY(r) - 0.2, ZF(r) + 0.012]} s={[0.4, 0.21]} m={M.nomor('ABCDEFG'[r])} /></React.Fragment>)}</React.Fragment>)}
  {st.tribun > 0 && <><mesh geometry={plastikG(st.tribun)} material={M.plastik()} castShadow receiveShadow /><mesh geometry={punggungG(st.tribun)} material={M.kursi()} receiveShadow />{st.tribun < 7 && <mesh geometry={belakangG(st.tribun)} material={M.kursiB()} receiveShadow />}</>}
  <Cyl p={[0, FY(0) + 0.5, -0.5]} r={0.034} h={18.6} m={col('#ff7a1c', 0.6)} r3={[0, 0, Math.PI / 2]} />{[0.17, 0.33].map((y) => <Cyl key={y} p={[0, FY(0) + y, -0.5]} r={0.015} h={18.6} m={col('#dfe5f4', 0.6)} r3={[0, 0, Math.PI / 2]} cast={false} />)}{Array.from({length: 13}, (_, i) => <Cyl key={i} p={[-9.0 + i * 1.5 + 0.75, FY(0) + 0.24, -0.5]} r={0.026} h={0.5} m={col('#20307a', 0.5)} />)}
  <Pl p={[-3.0, 0.72, -0.452]} s={[1.9, 0.36]} m={M.spandukB()} /><Pl p={[3.15, 0.72, -0.452]} s={[1.9, 0.36]} m={M.spandukC()} />
  {/* back wall, banner, roof with lamps */}
  {st.tribun === 7 && <><TB p={[0, 4.7, ZF(7) - 0.1]} s={[18.6, 4.2, 0.24]} t={1.4} m={M.navy()} cast={false} /><Pl p={[0, 5.25, ZF(7) + 0.05]} s={[6.6, 1.232]} m={M.spandukA()} />{[-6.6, 6.6].map((x) => <Pl key={x} p={[x, 5.25, ZF(7) + 0.05]} s={[4.4, 1.03]} m={x < 0 ? M.spandukC() : M.spandukB()} />)}
  <TB p={[0, 7.0, -4.9]} s={[18.8, 0.2, 5.4]} t={1.2} r={[0.1, 0, 0]} m={M.seng()} cast={false} /><Box p={[0, 7.32, -2.2]} s={[18.8, 0.46, 0.12]} m={col('#ff7a1c', 0.3)} cast={false} />{Array.from({length: 7}, (_, i) => <React.Fragment key={i}><TB p={[-8.4 + i * 2.8, 6.92, -4.7]} s={[0.14, 0.24, 5.2]} r={[0.1, 0, 0]} m={col('#20307a', 0.3)} cast={false} /><Cyl p={[-8.4 + i * 2.8, 5.0, ZF(7) + 0.1]} r={0.075} h={4.2} m={col('#e9edf6', 0.3)} cast={false} /></React.Fragment>)}{Array.from({length: 6}, (_, i) => <Box key={i} p={[-7 + i * 2.8, 6.95, -2.7]} s={[1.1, 0.07, 0.24]} m={em('#fffbe6')} cast={false} />)}</>}
  {/* flags over the crowd */}
  {st.tribun === 7 && FLAG.map(([x, r, k], i) => { const a = 0.2 * Math.sin(t * 2.6 + i * 1.7), Y = FY(r) + 1.02, Z = ZP(r) - 0.3, yaw = yawTo(cam, [NYS + x, 0, Z]); return Math.hypot(cam.x - NYS - x, cam.z - Z) < 2.2 || Math.cos(yaw) < 0.2 ? null : <group key={i} position={[x, Y, Z]} rotation={[0, yaw, a]}><Cyl p={[0, 0.5, 0]} r={0.016} h={1.5} m={col('#d9a05a')} cast={false} /><Pl p={[0.5, 0.92, 0.005]} s={[1.0, 0.69]} m={M.bendera(k, (Math.floor(f / 4) + i) % 4)} /></group>; })}
  <Penonton_ f={f} st={st} cam={cam} />
  {st.konf > 0 && <><Konfeti f={f} n={150 * st.konf} p={[0, 0, 3.6]} w={6} d={7} h={4.6} /><Konfeti f={f + 77} n={90 * st.konf} p={[0, 1.2, -3]} w={8} d={5} h={5} /></>}
</group>); };
const Penonton_: React.FC<SetP> = (p) => <group position={[-NYS, 0, 0]}><Penonton {...p} /></group>;

// ---------- KOLONG KURSI ----------
export const Kolong: React.FC<SetP> = ({f, st}) => { const t = f / 30; return (<group position={[NYK, 0, 0]}>
  <TP p={[0, 0, 0.6]} s={[7, 5]} m={M.betonG()} t={1.3} r={FLOOR} /><TB p={[0, 1.9, -1.06]} s={[7, 3.8, 0.12]} t={1.3} m={M.navy()} /><Box p={[0, 1.02, -0.99]} s={[7, 0.075, 0.02]} m={col('#ff7a1c')} /><Pl p={[0.02, 0.72, -0.995]} s={[0.5, 0.262]} m={M.nomor('A7')} />
  {/* seats: the middle one is empty, fans sit left and right of it */}
  {[-2, -1, 0, 1, 2].map((i) => <group key={i} position={[i * 1.06, 1.38, -0.5]}><Pl p={[0, 0.83, -0.18]} s={[0.98, 0.82]} m={M.kursi5()} r={[-0.1, 0, 0]} /><group rotation={[0.72, 0, 0]}><Pl p={[0, 0, 0]} s={[1.0, 0.62]} m={M.bawah((i + 5) % 3)} /></group><TB p={[0, 0.245, 0.3]} s={[0.98, 0.13, 0.15]} rd={0.06} m={M.plastik()} /></group>)}
  <Cyl p={[0, 1.2, -0.62]} r={0.05} h={7} m={col('#aab4cc', 0.6)} r3={[0, 0, Math.PI / 2]} />
  {([[-0.98, 0, 0, 0.0], [1.0, 1, 1, 0.02], [-2.16, 2, 2, -0.05], [2.18, 2, 0, -0.03]] as [number, number, number, number][]).map(([x, k, b, z], i) => { const sw = 0.012 * Math.sin(t * 2.2 + i * 2), up = 0.012 * Math.abs(Math.sin(t * 3.1 + i)); return <React.Fragment key={i}><Pl p={[x + sw * 0.6, 2.42 + up, z - 0.24]} s={[1.32, 1.5675]} m={M.badan(b)} r={[0, 0, 0.01 * Math.sin(t * 1.8 + i)]} /><Pl p={[x + sw, 1.645 + up, z - 0.004]} s={[1.02, 0.4657]} m={M.lutut(k)} /><Pl p={[x + sw, 0.80 + up, z + 0.012]} s={[0.93, 1.53]} m={M.kaki(k)} r={[0, 0, 0.012 * Math.sin(t * 2.4 + i)]} /></React.Fragment>; })}
  {([[-0.53, 0.16], [0.53, -0.12], [-1.55, 0.2], [1.55, -0.18]] as [number, number][]).map(([x, a], i) => <mesh key={i} geometry={G_PLANE} position={[x + a * 1.2, 0.86, -0.3 + 0.06 * (i % 2)]} rotation={[0, 0, a]} scale={[0.42, 1.8, 1]} material={memo('cahaya', () => new THREE.MeshBasicMaterial({map: clamp(B.drawBeam('#fff0b8')), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, side: THREE.DoubleSide}))} renderOrder={3} />)}
  {/* popcorn on the floor and falling */}{Array.from({length: 26}, (_, i) => <Pl key={i} p={[(hh(i, 1) - 0.5) * 2.6, 0.035, 0.05 + hh(i, 2) * 0.9]} s={[0.1, 0.1]} m={spr('popL', D.popHD)} r={[-0.5, 0, i]} />)}{Array.from({length: 7}, (_, i) => { const q = (t * 0.55 + hh(i, 3)) % 1, s = i % 2 ? 1 : -1, x = s * (0.36 + 0.24 * hh(i, 4)); return <Pl key={'j' + i} p={[x, 1.5 - 1.46 * q * q, 0.1 + 0.25 * hh(i, 5)]} s={[0.1, 0.1]} m={spr('popL', D.popHD)} r={[0, 0, q * 7 + i]} />; })}
  <Pl p={[0.6, 0.18, 0.42]} s={[0.27, 0.36]} m={spr('gelasL', D.gelasHD)} r={[0, 0, 0.05]} />
  {st.tas && <Pl p={[st.tas[0] - NYK, st.tas[1] + 0.21, st.tas[2]]} s={[0.72, 0.62]} m={spr('br-tas', D.tasBukaHD)} />}
</group>); };

// ---------- LOKER ----------
export const Loker: React.FC<SetP> = ({f, st}) => (<group position={[NYB, 0, 0]}>
  <TP p={[0, 0, 0.8]} s={[7, 5]} m={M.karet()} t={0.9} r={FLOOR} /><TB p={[0, 2.6, -1.62]} s={[7, 5.4, 0.1]} t={1.1} m={M.navy()} /><TB p={[0, 2.86, -1.56]} s={[7, 1.1, 0.03]} t={0.8} m={T.tiles()} /><Box p={[0, 3.44, -1.545]} s={[7, 0.07, 0.03]} m={col('#ff7a1c')} /><Pl p={[0, 3.98, -1.53]} s={[3.5, 0.653]} m={M.spandukA()} />
  {['8', '7', '10', '9', '4', '1'].map((n, i) => { const x = -2.45 + i * 0.86; return <group key={n} position={[x, 0, 0]}><TB p={[0, 1.075, -1.3]} s={[0.85, 2.15, 0.5]} rd={0.02} m={col(n === '10' || Number(n) % 2 ? '#2a4bb8' : '#ee6a12', 0.3)} /><Pl p={[0, 1.075, -1.046]} s={[0.82, 2.05]} m={M.loker(n)} /></group>; })}
  <TB p={[0, 2.24, -1.3]} s={[5.4, 0.1, 0.62]} rd={0.02} t={0.6} m={T.woodL()} /><Ball p={[-1.35, 2.42, -1.2]} r={0.14} m={M.bola()} /><Ball p={[1.55, 2.42, -1.2]} r={0.14} m={M.bola()} r3={[1, 2, 0]} />{[0, 1, 2].map((i) => <TB key={i} p={[0.35, 2.33 + i * 0.075, -1.2]} s={[0.5 - i * 0.03, 0.07, 0.34]} rd={0.03} m={col(['#ffffff', '#ff7a1c', '#5ab8f0'][i])} />)}
  {/* bench in front of him */}<TB p={[0, 0.42, 0.42]} s={[2.6, 0.07, 0.42]} rd={0.02} t={0.7} m={T.woodL()} />{[-0.9, 0.9].map((x) => <TB key={x} p={[x, 0.2, 0.42]} s={[0.08, 0.4, 0.34]} rd={0.015} m={col('#20307a', 0.4)} />)}
  {st.tas && <Pl p={[st.tas[0] - NYB, st.tas[1] + 0.29, st.tas[2]]} s={[0.94, 0.81]} m={spr('br-tas', D.tasBukaHD)} />}
  <mesh geometry={G_PLANE} position={[0, 2.5, -1.0]} scale={[4.4, 2.2, 1]} material={memo('nyLok', () => new THREE.MeshBasicMaterial({map: clamp(B.drawBeam('#fff0b8')), transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}))} renderOrder={4} />{void f}
</group>);

// ---------- PAPAN SKOR (close) ----------
export const PapanDekat: React.FC<SetP> = ({f, st, cam}) => (<group position={[NYP, 0, 0]}>
  <Sky m={LANGIT()} /><Awan f={f} z={-34} />{[-1.5, 1.5].map((x) => <TB key={x} p={[x, 0.4, -0.5]} s={[0.2, 3.4, 0.2]} m={col('#e9edf6', 0.3)} />)}{[0.2, 0.8].map((y) => <Tube key={y} pts={[[-1.5, y, -0.5], [0, y + 0.3, -0.5], [1.5, y, -0.5]]} r={0.03} m={col('#aab4cc', 0.4)} />)}
  <Papan p={[0, 2.62, 0]} w={3.1} st={st} f={f} /><Lampu p={[-2.6, 5.4, -3.4]} s={0.9} /><Lampu p={[2.7, 5.6, -3.4]} s={0.9} /><TB p={[0, 0.12, -1.9]} s={[12, 1.7, 0.3]} t={1.4} m={M.navy()} /><Box p={[0, 0.98, -1.74]} s={[12, 0.1, 0.05]} m={em('#ff7a1c')} />
  {/* the three rows stand on concrete steps, a railing wall with the LED strip in front (nobody floats in the sky) */}{[0, 1, 2].map((r) => <React.Fragment key={'u' + r}><TB p={[0, -1.62 + 0.42 * r, 0.9 - 0.8 * r]} s={[12, 2, 0.8]} t={1.1} m={M.beton()} cast={false} /><Box p={[0, -0.652 + 0.42 * r, 1.304 - 0.8 * r]} s={[12, 0.066, 0.012]} m={col(r % 2 ? '#ffffff' : '#ff7a1c')} cast={false} /></React.Fragment>)}
  <TB p={[0, -0.62, 1.5]} s={[12, 0.86, 0.08]} m={col('#1c2340')} /><mesh geometry={ledG(12)} position={[0, -0.52, 1.545]} material={M.led()} /><Cyl p={[0, -0.17, 1.5]} r={0.034} h={12} m={col('#ff7a1c', 0.6)} r3={[0, 0, Math.PI / 2]} />
  <group position={[-NYP, 0, 0]}><Penonton f={f} st={st} cam={cam} /></group>
  {st.dicari && <><Konfeti f={0} n={0} p={[0, 0, 0]} /><mesh geometry={G_PLANE} position={[0, 2.62, -0.45]} scale={[7.4, 6.2, 1]} material={glow('255,70,80')} renderOrder={6} /></>}
</group>);

// ---------- comic cards + THE SET ----------
export const FX_SIZE: Record<FxId, [number, number]> = {gol: [1.75, 0.74], hap: [1.15, 0.52], poof: [1.25, 0.56], prit: [1.5, 0.62], plek: [1.15, 0.52], plop: [1.15, 0.52], krik: [1.05, 0.42], tik: [1.5, 0.42], q: [0.4, 0.42], excl: [0.28, 0.42], puff: [0.5, 0.38], speed: [1.4, 0.59], shine: [0.26, 0.26], glow: [1, 1], glowW: [1, 1], pusing: [0.4, 0.4], panah: [0.44, 0.6], n1: [0.23, 0.25], n2: [0.23, 0.25], sweat: [0.09, 0.122], silang: [0.34, 0.34], web: [0.5, 0.5], lama: [1.3, 0.56], kep0: [1, 1], kep1: [1, 1], kep2: [1, 1], kep3: [1, 1], hilang: [1.5, 0.6], krek: [1.25, 0.56]};
const FX_M: Partial<Record<FxId, () => THREE.Material>> = {
  gol: () => card('nyGol', () => B.drawBurst('GOOOL!', 1750, 740, '#e2221f', '#ffffff', 370, 17)), hap: () => card('nyHap', () => B.drawBurst('HAP!', 1150, 520, '#ff7a1c', '#ffffff', 260, 13)), poof: () => card('nyPoof', () => B.drawBurst('POOF!', 1250, 560, '#ffffff', '#ff4f8b', 250, 14)), prit: () => card('nyPrit', () => B.drawBurst('PRIIIT!', 1500, 620, '#19b4c4', '#ffffff', 280, 16)), plek: () => card('nyPlek', () => B.drawBurst('PLEK!', 1150, 520, '#ff7a1c', '#ffffff', 240, 13)), plop: () => card('nyPlop', () => B.drawBurst('PLOP!', 1150, 520, '#8a3ae0', '#ffffff', 235, 13)),
  krik: () => card('nyKrik', () => B.drawPill('KRIK... KRIK...', 1050, 420, '#2a2f7a', '#ffffff', 135)), tik: () => card('nyTik', () => B.drawPill('TIK TOK TIK TOK', 1500, 420, '#17141b', '#ffffff', 170)), q: () => card('nyQ', () => B.drawT('?', 400, 420, '#ffffff', 370)), excl: () => card('nyEx', () => B.drawT('!', 280, 420, '#ff4a3a', 370)), puff: () => spr('kepul', D.kepulHD), speed: () => card('speed', B.drawSpeed), shine: () => card('shine', B.drawShine), glow: () => glow('255,214,120'), glowW: () => glow('255,255,255'), pusing: () => card('nyPus', D.pusingHD), panah: () => card('nyPan', D.panahBawahHD), n1: () => card('n1', () => B.drawNote('#ff7a1c', false)), n2: () => card('n2', () => B.drawNote('#ff5f9a', true)), sweat: () => card('sweat', B.drawSweat), silang: () => card('silang', B.drawCross), web: () => T.web(), lama: () => card('nyLama', () => B.drawBurst('LAMA...', 1300, 560, '#8a3ae0', '#ffffff', 230, 14)), hilang: () => card('nyHil', () => B.drawBurst('HILANG!', 1500, 600, '#2a2f7a', '#ffffff', 250, 15)), krek: () => card('nyKrek', () => B.drawBurst('KREK!', 1250, 560, '#ffffff', '#ff4f8b', 250, 14)),
};
export const NyFx: React.FC<{cam: THREE.Vector3; fx: FxItem[]}> = ({cam, fx}) => { const bill = (e: FxItem, i: number) => { if (e.k <= 0.002) return null; const s = (e.s ?? 1) * e.k, y = yawTo(cam, e.p), ro = (e.ro ?? 40) + i * 0.01; if (e.id.startsWith('kep')) { if (!SHEET.length) return null; const [g, sh] = kepala([0, 1, 2, 4][Number(e.id[3])]); return <mesh key={i} geometry={g} position={e.p} rotation={[0, y, e.rz ?? 0]} scale={[s, s, 1]} material={sheetM(sh)} renderOrder={ro} />; } return <mesh key={i} geometry={G_PLANE} position={e.p} rotation={[0, y, e.rz ?? 0]} scale={[FX_SIZE[e.id][0] * s * (e.fl ? -1 : 1), FX_SIZE[e.id][1] * s, 1]} material={FX_M[e.id]!()} renderOrder={ro} />; }, top = (e: FxItem) => !e.id.startsWith('kep') && (FX_M[e.id]!() as THREE.MeshBasicMaterial).depthTest === false; return <><Overlay>{fx.map((e, i) => top(e) ? bill(e, i) : null)}</Overlay>{fx.map((e, i) => top(e) ? null : bill(e, i))}</>; };
const near = (cam: THREE.Vector3, x: number) => Math.abs(cam.x - x) < 26;
export const NySet: React.FC<SetP> = (p) => { const {cam, st} = p; return (<>{near(cam, NYS) && <Stadion {...p} />}{Math.abs(cam.x - NYK) < 13 && <Kolong {...p} />}{Math.abs(cam.x - NYB) < 13 && <Loker {...p} />}{Math.abs(cam.x - NYP) < 13 && <PapanDekat {...p} />}
  {st.bola && near(cam, st.bola[0]) && <Bola p={st.bola} a={st.putar} />}{st.tas && near(cam, NYS) && <Pl p={[st.tas[0], st.tas[1] + 0.21, st.tas[2]]} s={[0.72, 0.62]} m={spr('br-tas', D.tasBukaHD)} r={[0, yawTo(cam, st.tas), 0]} />}
  {st.barang.map((b, i) => { const [w, h, d] = BR[b.id], s = b.s ?? 1; return s < 0.01 || Math.abs(cam.x - b.p[0]) > 14 ? null : <mesh key={'b' + i} geometry={G_PLANE} position={b.p} rotation={[0, yawTo(cam, b.p), b.rz ?? 0]} scale={[w * s * (b.fl ? -1 : 1), h * s, 1]} material={spr('br-' + b.id, d)} />; })}</>); };

type Bx = [number, number, number, number, number, number, string];
/** checker boxes [x0, x1, y0, y1, z0, z1, name] */
export function nySolids(): Bx[] { return [[NYS - 9.3, NYS + 9.3, 0, 0.62, 0.26, 0.36, 'LED boards'], [NYS - 9.3, NYS + 9.3, 2.9, 6.8, -7.4, -7.2, 'back wall'], [NYS - 14, NYS + 14, 0, 6, 18.2, 19, 'far stand'], [NYK - 3.5, NYK + 3.5, 0, 1.64, -1.12, -1.0, 'concrete step'], [NYB - 3, NYB + 3, 0, 2.2, -1.55, -1.05, 'lockers'], [NYB - 1.3, NYB + 1.3, 0, 0.45, 0.22, 0.62, 'bench']]; }
export const nyLogicSolids = (): Bx[] => nySolids();
