// ENGINE kit "trafford": shared tools (materials, a quad builder with vertex colours, the path round the pitch, the time of day).
// The big painted surfaces of the ground are unlit on purpose (their shade is painted / in the vertex colours): crisp from every side, no shadow-map edges 40 m away.
import * as THREE from 'three';
import * as B from '../taburai/draw';
import {lookToon} from '../../look/look';
export type V3 = [number, number, number];
export type P2 = [number, number];
export type RGB = [number, number, number];
const cache = new Map<string, THREE.Material>(), geos = new Map<string, THREE.BufferGeometry>();
export const memo = <M extends THREE.Material>(k: string, f: () => M): M => { let m = cache.get(k); if (!m) { m = f(); cache.set(k, m); } return m as M; };
export const gmemo = (k: string, f: () => THREE.BufferGeometry) => { let g = geos.get(k); if (!g) { g = f(); geos.set(k, g); } return g; };
export const rep = (c: HTMLCanvasElement) => { const t = B.tx(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export const clampT = (c: HTMLCanvasElement) => { const t = B.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
export const hh = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
export const lin = (a: number, b: number, t: number) => a + (b - a) * t;
// ---------- the time of day: 0 = day, 1 = maghrib (floodlights on), 2 = night
type Redup = {m: THREE.MeshBasicMaterial; dasar: THREE.Color; k: number};
const REDUP: Redup[] = [], C0 = new THREE.Color('#ffffff'), C1 = new THREE.Color('#cfb2bb'), C2 = new THREE.Color('#5c6694'), tmp = new THREE.Color();
export const waktuC = (w: number, out = new THREE.Color()) => w <= 1 ? out.copy(C0).lerp(C1, w) : out.copy(C1).lerp(C2, Math.min(1, w - 1));
/** an unlit painted material; k = how much of the evening tint it takes (0 = a light, 1 = full) */
export const cat = (key: string, o: () => THREE.MeshBasicMaterialParameters, k = 1) => memo('cat:' + key, () => { const m = new THREE.MeshBasicMaterial({toneMapped: false, fog: false, vertexColors: true, ...o()}), r = {m, dasar: m.color.clone(), k}; REDUP.push(r); if (kini >= 0) redup(r); return m; });
let kini = -1;
const redup = (r: Redup) => { r.m.color.copy(r.dasar).multiply(C0.clone().lerp(tmp, r.k)); };
export const setWaktu = (w: number) => { if (w === kini) return; kini = w; waktuC(w, tmp); REDUP.forEach(redup); };
/** lit surfaces near the people (they take shadows) */
export const kena = (key: string, f: () => HTMLCanvasElement, gl = 0, o: THREE.MeshToonMaterialParameters = {}) => memo('kena:' + key, () => { const m = lookToon({map: rep(f()), ...o}, gl); (m as any).fog = false; return m; });
export const warna = (c: string, gl = 0.2) => memo('wrn:' + c + gl, () => { const m = lookToon({color: c}, gl); (m as any).fog = false; return m; });
export const nyala = (c: string) => memo('nyl:' + c, () => new THREE.MeshBasicMaterial({color: c, toneMapped: false, fog: false}));
export const kertas = (key: string, f: () => HTMLCanvasElement, o: THREE.MeshBasicMaterialParameters = {}) => memo('krt:' + key, () => { const m = new THREE.MeshBasicMaterial({map: clampT(f()), toneMapped: false, fog: false, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, ...o}); return m; });
// ---------- quads with colours
export class Bidang { p: number[] = []; u: number[] = []; c: number[] = [];
  /** a b c d = bottom left, bottom right, top right, top left seen from the front; uv = u0 v0 u1 v1; w = colour (or [bottom, top]) */
  q(a: V3, b: V3, c: V3, d: V3, uv: [number, number, number, number] = [0, 0, 1, 1], w: RGB | [RGB, RGB] = [1, 1, 1]) { const lo = (Array.isArray(w[0]) ? w[0] : w) as RGB, hi = (Array.isArray(w[0]) ? w[1] : w) as RGB, [u0, v0, u1, v1] = uv; this.p.push(...a, ...b, ...c, ...a, ...c, ...d); this.u.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); this.c.push(...lo, ...lo, ...hi, ...lo, ...hi, ...hi); return this; }
  kotak(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, t = 1, w: RGB = [1, 1, 1]) { const g = (k: number): RGB => [w[0] * k, w[1] * k, w[2] * k], X = (x1 - x0) / t, Y = (y1 - y0) / t, Z = (z1 - z0) / t; this.q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, X, Y], g(1)); this.q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, X, Y], g(0.72)); this.q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [0, 0, Z, Y], g(0.84)); this.q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [0, 0, Z, Y], g(0.84)); this.q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 0, X, Z], g(1.0)); this.q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, 0, X, Z], g(0.5)); return this; }
  g() { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); b.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); b.computeVertexNormals(); return b; } }
/** round tubes as thin prisms, all in one mesh (roof trusses); shade by the direction of the face */
export class Pipa { p: number[] = []; c: number[] = [];
  t(a: V3, b: V3, r: number, n = 6, w: RGB = [1, 1, 1]) { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length(); if (L < 1e-4) return this; D.divideScalar(L); const U = new THREE.Vector3(0, 1, 0); if (Math.abs(D.y) > 0.9) U.set(1, 0, 0); const X = new THREE.Vector3().crossVectors(D, U).normalize(), Y = new THREE.Vector3().crossVectors(X, D); for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2, P = (q: number, l: number): V3 => [A.x + (X.x * Math.cos(q) + Y.x * Math.sin(q)) * r + D.x * l, A.y + (X.y * Math.cos(q) + Y.y * Math.sin(q)) * r + D.y * l, A.z + (X.z * Math.cos(q) + Y.z * Math.sin(q)) * r + D.z * l], ny = X.y * Math.cos(am) + Y.y * Math.sin(am), nx = X.x * Math.cos(am) + Y.x * Math.sin(am), nz = X.z * Math.cos(am) + Y.z * Math.sin(am), k = Math.max(0.42, Math.min(1.04, 0.76 + 0.3 * ny + 0.14 * nx + 0.1 * nz)), q0 = P(a1, 0), q1 = P(a0, 0), q2 = P(a0, L), q3 = P(a1, L); this.p.push(...q0, ...q1, ...q2, ...q0, ...q2, ...q3); for (let j = 0; j < 6; j++) this.c.push(w[0] * k, w[1] * k, w[2] * k); } return this; }
  g() { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(this.p.length / 3 * 2), 2)); b.computeVertexNormals(); return b; } }
export const rgb = (h: string): RGB => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
