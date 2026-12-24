// ENGINE kit "tebet", shared base (2026-12-24): materials, the baked crowd (scripts/cepat/bake_penonton.mjs), confetti, cones. Used by tebet.tsx and lapangan.tsx.
import React from 'react';
import * as THREE from 'three';
import {staticFile} from 'remotion';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';
import * as B from '../taburai/draw';
import {CROWD} from './crowdmap';
import {col, Cyl, TB, G_PLANE} from '../taburai/parts';

// ---------- materials ----------
type Mt = THREE.Material;
const cache = new Map<string, Mt>();
export const memo = <X extends Mt>(k: string, f: () => X): X => { let m = cache.get(k); if (!m) { m = f(); cache.set(k, m); } return m as X; };
export const basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({toneMapped: false, fog: false, ...o});
export const rep = (c: HTMLCanvasElement) => { const t = B.tx(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export const clamp = (c: HTMLCanvasElement) => { const t = B.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
export const tile = (k: string, f: () => HTMLCanvasElement, gl = 0, c = '#ffffff') => memo('t' + k, () => lookToon({map: rep(f()), color: c}, gl));
export const pic = (k: string, f: () => HTMLCanvasElement, gl = 0) => memo('p' + k, () => lookToon({map: clamp(f())}, gl));
export const picE = (k: string, f: () => HTMLCanvasElement) => memo('q' + k, () => basic({map: clamp(f())}));
/** crisp unlit / lit cut-outs that write depth, smooth edges (MSAA) */
export const spr = (k: string, f: () => HTMLCanvasElement, c = '#ffffff') => memo('s' + k, () => basic({map: clamp(f()), color: c, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide}));
export const lit = (k: string, f: () => HTMLCanvasElement, c = '#ffffff') => memo('l' + k, () => lookToon({map: clamp(f()), color: c, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide}));
export const hh = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
export const yawTo = (cam: THREE.Vector3, p: V3) => Math.atan2(cam.x - p[0], cam.z - p[2]);
// ---------- the crowd ----------
const SHEET: THREE.Texture[] = [];
/** loads the baked fans before the first frame (story: `export const preload = loadCrowdTb`) */
export const loadCrowdTb = (): Promise<void> => typeof document === 'undefined' ? Promise.resolve() : Promise.all(Array.from({length: CROWD.sheets}, (_, i) => new Promise<void>((ok, no) => { const m = new Image(); m.onload = () => { const t = new THREE.Texture(m); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; SHEET[i] = t; ok(); }; m.onerror = () => no(new Error('crowd sheet ' + i)); m.src = staticFile(`kit_tebet/crowd${i}.webp`); }))).then(() => undefined);
const sheetM = (i: number) => memo('sheet' + i, () => new THREE.MeshBasicMaterial({map: SHEET[i], alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, toneMapped: false, vertexColors: true}));
const CELL = new Map(CROWD.cells.map((c) => [`${c[0]}${c[1]}:${c[2]}`, c]));
export type Fan = {x: number; y: number; z: number; face: number; a: boolean; h: number; ph: number; r: number; dekat: boolean; tint: number};
const CG = new Map<string, THREE.BufferGeometry>();
export type Pose = (q: Fan) => [number, boolean];
/** draws baked fans (one mesh per sheet, rebuilt for every frame, every fan turns to the camera). look(q) = look index 0..15, pose(q) = [front pose 0..4, jumping] */
export const Penonton: React.FC<{k: string; list: Fan[]; x0: number; f: number; cam: THREE.Vector3; look: (q: Fan) => number; pose: Pose; rgb?: [number, number, number]; skip?: (q: Fan) => boolean; s?: number}> = ({k: kk, list, x0, f, cam, look, pose, rgb = [1, 1, 1], skip, s: sc = 1}) => { const n = CROWD.sheets, P: number[][] = Array.from({length: n}, () => []), U: number[][] = P.map(() => []), C: number[][] = P.map(() => []), t = f / 30, NN = CROWD.N, pp = CROWD.ppm / sc;
  for (const q of list) { const wx = x0 + q.x, dx = cam.x - wx, dz = cam.z - q.z, d = Math.hypot(dx, dz); if (d > 44 || d < 0.9 || skip?.(q)) continue; const yaw = Math.atan2(dx, dz), a = q.face - yaw, fx = Math.sin(a), side = Math.abs(fx) > 0.62 || Math.cos(a) < 0, i = look(q), [pz, on] = pose(q), c = CELL.get(side ? `s${i}:0` : `f${i}:${pz}`); if (!c) continue;
    const [, , , s, x, y, w, h, ax, ay] = c, jump = on ? 0.13 * Math.abs(Math.sin(t * (5.6 + q.ph * 1.6) + q.ph * 6.28)) : 0.006 * Math.sin(t * 2 + q.ph * 6.28), lean = (on ? 0.05 : pz === 3 ? 0.03 : 0.016) * Math.sin(t * (on ? 5 : pz === 3 ? 9 : 1.7) + q.ph * 6.28), fl = side && fx > 0 ? -1 : 1, cs = Math.cos(yaw), sn = Math.sin(yaw), cl = Math.cos(lean), sl = Math.sin(lean);
    const pt = (px: number, py: number): V3 => { const X = px / pp * fl, Y = py / pp, X2 = X * cl - Y * sl, Y2 = X * sl + Y * cl; return [wx + X2 * cs, q.y + jump + Y2, q.z - X2 * sn]; }, A = pt(-ax, ay), Bq = pt(w - ax, ay), Cq = pt(w - ax, ay - h), Dq = pt(-ax, ay - h), u0 = x / NN, u1 = (x + w) / NN, v1 = 1 - y / NN, v0 = 1 - (y + h) / NN;
    P[s].push(...A, ...Dq, ...Bq, ...Dq, ...Cq, ...Bq); U[s].push(u0, v1, u0, v0, u1, v1, u0, v0, u1, v0, u1, v1); for (let j = 0; j < 6; j++) C[s].push(q.tint * rgb[0], q.tint * rgb[1], q.tint * rgb[2]); }
  return <>{P.map((p, i) => { if (!p.length || !SHEET[i]) return null; const id = kk + i; let g = CG.get(id); if (!g) { g = new THREE.BufferGeometry(); CG.set(id, g); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U[i], 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C[i], 3)); return <mesh key={i} geometry={g} material={sheetM(i)} frustumCulled={false} layers={3} />; })}</>; };

const geos = new Map<string, THREE.BufferGeometry>();
export const gmemo = <G extends THREE.BufferGeometry>(k: string, f: () => G): G => { let g = geos.get(k); if (!g) { g = f(); geos.set(k, g); } return g as G; };
export const kertas = (c: string) => memo('kf' + c, () => basic({color: c, side: THREE.DoubleSide}));
export const Konfeti: React.FC<{f: number; n: number; p: V3; w?: number; h?: number; d?: number; k?: number; C?: string[]}> = ({f, n, p, w = 5, h = 5, d = 4, k = 1, C = ['#e2202f', '#ffd23a', '#0f8a4a', '#ffffff', '#ffb21c', '#ff5a7a']}) => (<group position={p}>{Array.from({length: Math.round(n)}, (_, i) => { const v = 0.8 + 0.9 * hh(i, 1), t = f / 30, y = h - ((hh(i, 2) * h + v * t) % h), x = (hh(i, 3) - 0.5) * w + 0.2 * Math.sin(t * 2.2 + i), z = (hh(i, 4) - 0.5) * d, s = (0.6 + 0.7 * hh(i, 5)) * k; return <mesh key={i} geometry={G_PLANE} position={[x, y, z]} rotation={[t * (3 + 4 * hh(i, 6)) + i, t * (2 + 3 * hh(i, 7)), i]} scale={[0.05 * s, 0.085 * s, 1]} material={kertas(C[i % C.length])} />; })}</group>);
export const Kerucut: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (<group position={p} scale={s}><TB p={[0, 0.02, 0]} s={[0.3, 0.04, 0.3]} rd={0.012} m={col('#ff5a1c', 0.4)} /><Cyl p={[0, 0.2, 0]} r={0.105} rt={0.022} h={0.34} m={col('#ff6a1c', 0.5)} /><Cyl p={[0, 0.17, 0]} r={0.089} rt={0.066} h={0.075} m={col('#ffffff', 0.4)} /><Cyl p={[0, 0.275, 0]} r={0.06} rt={0.045} h={0.045} m={col('#ffffff', 0.4)} /></group>);

