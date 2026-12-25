// ENGINE kit "balapan", the two cars (2026-12-23): RAHAYU (a yellow 1978 three-door hatchback after the user's photo) and the red SF90 XX (after the user's photo).
// Real lofted bodies (bentuk.ts) with painted panels (mobil_cat.ts), see-through glass, cabins, spinning wheels, and a paint shader that mirrors sky, clouds, the
// skyline and the road with crisp edges. Nose = +x, y up, z = the car's left side; ground y = 0; about 0.92 x the real length, true width and height.
import React from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {lookToon} from '../../look/look';
import * as D from '../taburai/draw';
import * as C from './mobil_cat';
import {kurva as K, lin, halus, petaS, petaA, petaD, petaB, jaring, badan, kulit, potongan, stasiun, bibir, sapu, kotakB, bubut, tempel, type Garis, type Roda, type V3, type P2} from './bentuk';

// ---------- materials ----------
const cache = new Map<string, THREE.Material>();
export const memo = <M extends THREE.Material>(k: string, f: () => M): M => { let m = cache.get(k); if (!m) { m = f(); cache.set(k, m); } return m as M; };
export const clamp = (c: HTMLCanvasElement) => { const t = D.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
export const rep = (c: HTMLCanvasElement, n = 1) => { const t = D.tx(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n, n); return t; };
/** what the paint mirrors: 0 open sky over a race track, 1 studio with long light boxes */
export const ENV = {envSky: {value: new THREE.Color('#c4e4ff')}, envTop: {value: new THREE.Color('#4f9cf0')}, envHor: {value: new THREE.Color('#2f3a52')}, envGnd: {value: new THREE.Color('#4d4a58')}, envMode: {value: 0}, envGeser: {value: 0}};
const ENV_GLSL = /* glsl */ `
uniform vec3 envSky; uniform vec3 envTop; uniform vec3 envHor; uniform vec3 envGnd; uniform float envMode; uniform float envGeser; uniform vec2 envF;
vec3 envAt(vec3 R) {
  if (envMode > 0.5) { vec3 c = mix(vec3(0.05, 0.05, 0.07), vec3(0.20, 0.21, 0.26), smoothstep(-0.2, 0.9, R.y));
    float a = smoothstep(0.26, 0.28, R.y) * (1.0 - smoothstep(0.42, 0.44, R.y)), b = smoothstep(0.62, 0.64, R.y) * (1.0 - smoothstep(0.82, 0.84, R.y)); return c + vec3(1.0, 0.98, 0.94) * (a * 0.95 + b * 0.7); }
  float az = atan(R.z, R.x) + envGeser, city = 0.075 + 0.035 * step(0.0, sin(az * 9.0)) + 0.028 * step(0.2, sin(az * 23.0 + 1.3)) + 0.02 * sin(az * 3.0);
  vec3 sky = mix(envSky, envTop, smoothstep(0.06, 0.8, R.y)); float cl = texture2D(premNoise, R.xz / (abs(R.y) + 0.45) * 0.2 + vec2(envGeser * 0.1, 0.13)).g;
  sky = mix(sky, vec3(1.0), smoothstep(0.52, 0.58, cl) * 0.42 * smoothstep(0.08, 0.3, R.y)); vec3 c = mix(envHor, sky, smoothstep(city - 0.007, city + 0.007, R.y)); return mix(envGnd, c, smoothstep(-0.012, 0.004, R.y)); }
`;
/** mirror-like paint: a = reflection seen straight on, b = at a grazing angle */
export function kilap<M extends THREE.Material>(m: M, a: number, b: number): M { const prev = m.onBeforeCompile, F = {value: new THREE.Vector2(a, b)}, tembus = m.transparent; m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); Object.assign(sh.uniforms, ENV, {envF: F});
  sh.fragmentShader = sh.fragmentShader.replace('void main() {', ENV_GLSL + 'void main() {').replace('#include <opaque_fragment>', `{ vec3 wN = inverseTransformDirection(normal, viewMatrix), wV = normalize(cameraPosition - vPremW); float nv = saturate(dot(wN, wV)), fr = (envF.x + (envF.y - envF.x) * pow(1.0 - nv, 3.0))${tembus ? '' : ' * mix(0.42, 1.0, smoothstep(0.015, 0.09, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b))))'}; outgoingLight = mix(outgoingLight, envAt(reflect(-wV, wN)), fr);${tembus ? ' diffuseColor.a = min(1.0, diffuseColor.a + fr * 0.8);' : ''} }
  #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'prem2kilap' + (tembus ? 't' : ''); m.needsUpdate = true; return m; }
const cat = (k: string, f: () => HTMLCanvasElement) => memo('c' + k, () => kilap(lookToon({map: clamp(f())}, 0.7), 0.05, 0.62));
const catM = (k: string, f: () => HTMLCanvasElement) => memo('m' + k, () => kilap(lookToon({map: clamp(f())}, 0.8), 0.04, 0.46));
const catL = (k: string, f: () => HTMLCanvasElement) => memo('l' + k, () => kilap(lookToon({map: clamp(f()), alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide}, 0.7), 0.05, 0.5));
const kaca = (k: string, f: () => HTMLCanvasElement) => memo('k' + k, () => kilap(lookToon({map: clamp(f()), transparent: true, depthWrite: false, alphaTest: 0.02, side: THREE.FrontSide}, 0.5), 0.05, 0.3));
export const gam = (k: string, f: () => HTMLCanvasElement, gl = 0.3) => memo('g' + k, () => lookToon({map: clamp(f())}, gl));
export const gamL = (k: string, f: () => HTMLCanvasElement, gl = 0.3) => memo('h' + k, () => lookToon({map: clamp(f()), alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide}, gl));
export const nyala = (k: string, f: () => HTMLCanvasElement) => memo('n' + k, () => new THREE.MeshBasicMaterial({map: clamp(f()), toneMapped: false, fog: false}));
export const warna = (c: string, a = 0.05, b = 0.6) => memo('w' + c + a + b, () => kilap(lookToon({color: c}, 0.8), a, b));
export const em = (c: string) => memo('e' + c, () => new THREE.MeshBasicMaterial({color: c, toneMapped: false, fog: false}));
export const krom = () => memo('krom', () => kilap(lookToon({color: '#d5dbe6'}, 1.2), 0.34, 0.9)), besi = () => memo('besi', () => kilap(lookToon({color: '#7d8392'}, 1), 0.22, 0.7));
const hitam = () => memo('hitam', () => kilap(lookToon({map: rep(C.plastik('#1d1e25'), 3)}, 0.4), 0.03, 0.28)), dalam = () => memo('dalam', () => lookToon({map: rep(C.plastik('#2a2228'), 2), side: THREE.DoubleSide})), gelap = () => memo('gelap', () => new THREE.MeshBasicMaterial({color: '#09090d', side: THREE.DoubleSide, toneMapped: false}));
export const karbon = () => memo('karbon', () => kilap(lookToon({map: rep(C.karbon(), 5)}, 0.6), 0.04, 0.45)), jok = () => memo('jok', () => lookToon({map: rep(C.tartan(), 1)})), kulitM = () => memo('kulitM', () => lookToon({map: rep(C.plastik('#9c1420'), 2)}, 0.3)), karet = () => memo('karet', () => lookToon({map: (() => { const t = rep(C.banTapak()); t.repeat.set(5, 1); return t; })()}));

// ---------- parts list ----------
export type Bagian = {g: THREE.BufferGeometry; m: () => THREE.Material; ke?: 'bemper' | 'lampuOn' | 'lampuOff' | 'rem' | 'kaca' | 'depan'; bayang?: boolean; urut?: number};
export const merge = (L: THREE.BufferGeometry[]) => mergeGeometries(L.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }))!;
export const kotak = (s: V3, p: V3, r: V3 = [0, 0, 0], rd = 0) => { const g = rd > 0 ? new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(rd, Math.min(...s) / 2 - 0.0005)) : new THREE.BoxGeometry(...s); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r))); g.translate(...p); return g; };
export const pipa = (pts: V3[], r: number, n = 24, tutup = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), tutup), n, r, 10, tutup);
export const silinder = (r0: number, r1: number, h: number, p: V3, r: V3 = [0, 0, 0], buka = false) => { const g = new THREE.CylinderGeometry(r0, r1, h, 32, 1, buka); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r))); g.translate(...p); return g; };
/** inner side of a wheel arch: the upper half of a tube along z */
export const ceruk = (r: number, h: number, p: V3) => { const g = new THREE.CylinderGeometry(r, r, h, 36, 1, true, Math.PI / 2 - 0.12, Math.PI + 0.24); g.rotateX(Math.PI / 2); g.translate(...p); return g; };
export const cermin = (f: (s: 1 | -1) => THREE.BufferGeometry) => merge([f(1), f(-1)]);
const keX = (g: THREE.BufferGeometry) => g.rotateY(Math.PI / 2);   // a lathe that looks to +z -> looks to +x

// ================================================================ RAHAYU
const RR: Roda[] = [{x: 1.11, y: 0.3, r: 0.313}, {x: -1.11, y: 0.3, r: 0.313}];
const RG: Garis[] = [
  {y: K([-1.64, 0.2], [-1.45, 0.18], [1.45, 0.18], [1.72, 0.2]), z: K([-1.65, 0.7], [-1.3, 0.738], [1.3, 0.738], [1.72, 0.69])},
  {y: () => 0.43, z: K([-1.65, 0.745], [-1.3, 0.788], [1.3, 0.788], [1.72, 0.738]), lipat: true},
  {y: K([-1.65, 0.704], [1.72, 0.692]), z: K([-1.65, 0.752], [-1.3, 0.803], [1.2, 0.803], [1.72, 0.745]), lipat: true},
  {y: K([-1.65, 0.73], [-1.625, 0.8], [-1.585, 0.872], [-1.5, 0.885], [0.45, 0.885], [0.72, 0.872], [1.3, 0.818], [1.72, 0.754]), z: K([-1.65, 0.722], [-1.3, 0.758], [1.2, 0.758], [1.72, 0.716]), lipat: true},
  {y: K([0.7, 0.897], [1.3, 0.842], [1.6, 0.794], [1.72, 0.757]), z: K([0.7, 0.62], [1.72, 0.58])}, {y: K([0.7, 0.918], [1.3, 0.864], [1.6, 0.81], [1.72, 0.76]), z: () => 0.32}, {y: K([0.7, 0.926], [1.3, 0.872], [1.6, 0.816], [1.72, 0.761]), z: () => 0}];
const rBend = (p: V3): V3 => [p[0] - 0.1 * Math.pow(Math.abs(p[2]) / 0.74, 6) * halus(1.4, 1.72, p[0]) + 0.07 * Math.pow(Math.abs(p[2]) / 0.75, 6) * halus(-1.35, -1.65, p[0]), p[1], p[2]];
const rDagu = K([0.19, 1.59], [0.25, 1.655], [0.33, 1.698], [0.42, 1.718], [0.56, 1.722], [0.754, 1.704]), rPantat = K([0.19, -1.54], [0.26, -1.6], [0.4, -1.64], [0.56, -1.65], [0.72, -1.645], [0.8, -1.625], [0.885, -1.585]);
const rPot = (x: number) => Math.max(potongan(RR)(x), x > 1.58 ? K([1.59, 0.19], [1.655, 0.25], [1.698, 0.33], [1.72, 0.44])(x) : -9, x < -1.53 ? K([-1.65, 0.5], [-1.64, 0.4], [-1.6, 0.26], [-1.54, 0.19])(x) : -9);
const xA = (t: number) => lin(0.7, 0.14, t) + 0.012 * Math.sin(Math.PI * t), xC = K([0, -1.585], [0.5, -1.405], [1, -1.17]), yAtap = K([-1.17, 1.262], [-0.8, 1.283], [-0.4, 1.293], [0, 1.281], [0.14, 1.268]), zAtap = K([-1.17, 0.556], [-0.4, 0.58], [0.14, 0.572]);
const rahayu = (): Bagian[] => { const B = badan(RG, [6, 7, 6, 4, 6, 6]), T = tempel, L: Bagian[] = [], add = (g: THREE.BufferGeometry, m: () => THREE.Material, o: Partial<Bagian> = {}) => { L.push({g, m, bayang: true, ...o}); };
  add(kulit(B, RG, stasiun(-1.65, 1.72, 60, RR, [1.59, 1.62, 1.655, 1.68, 1.7, -1.54, -1.56, -1.585, -1.6, -1.625, -1.64]), [{a: 0, b: 3, ke: 's', uv: petaS(C.RS.x0, C.RS.x1, C.RS.y0, C.RS.y1)}], {potong: rPot, bengkok: rBend}).s, () => cat('rs', C.rhSisi));
  add(kulit(B, RG, stasiun(0.7, 1.72, 26), [{a: 3, b: 6, ke: 'k', uv: petaA(C.RA.x0, C.RA.x1, -C.RA.z, C.RA.z)}], {bengkok: rBend}).k, () => cat('rk', C.rhKap));
  const muka = (y0: number, y1: number, zw: number, nu: number, nv: number, up: number, uv: (p: V3) => P2, prof = rDagu) => jaring(nu, nv, (i, j) => { const y = lin(y0, y1, j / nv); return [prof(y) + up, y, lin(-zw, zw, i / nu)]; }, uv, {bengkok: rBend});
  add(muka(0.19, 0.756, 0.745, 48, 18, 0, petaD(C.RD.w, C.RD.y0, C.RD.y1)), () => cat('rd', C.rhDepan)); add(muka(C.RGR.y0, C.RGR.y1, 0.665, 30, 4, 0.009, petaD(C.RGR.w, C.RGR.y0, C.RGR.y1)), () => cat('rgr', C.rhGrill));
  add(muka(0.19, 0.886, 0.75, 48, 20, 0, petaB(C.RB.w, C.RB.y0, C.RB.y1), rPantat), () => cat('rb', C.rhBelakang));
  // flares over the wheels
  add(merge(RR.map((r) => bibir(B.zPada, r, 0.072, 0.034, -16, 196, 0.182, petaS(C.RS.x0, C.RS.x1, C.RS.y0, C.RS.y1), {n: 56}))), () => cat('rs', C.rhSisi));
  // greenhouse: sides, windscreen, tailgate, roof
  const sisi = (d: number) => jaring(44, 12, (i, j) => { const t = j / 12, s = i / 44, x0 = lin(xA(0), xC(0), s), x1 = lin(xA(1), xC(1), s); return [lin(xA(t), xC(t), s), lin(RG[3].y(x0), yAtap(x1), t), lin(RG[3].z(x0), zAtap(x1), t) + 0.014 * Math.sin(Math.PI * t) - d]; }, petaS(C.RG.x0, C.RG.x1, C.RG.y0, C.RG.y1), {cermin: true, pusat: [-0.4, 1, 0]});
  add(sisi(0), () => catL('rj', () => C.rhJendela(false))); add(sisi(0.006), () => kaca('rj', () => C.rhJendela(true)), {ke: 'kaca', bayang: false});
  const kacaD = (d: number, bel: boolean) => jaring(28, 12, (i, j) => { const u = -1 + 2 * i / 28, t = j / 12, b = 1 - u * u, xe = bel ? xC(t) : xA(t), z = u * (lin(RG[3].z(bel ? -1.585 : 0.7), zAtap(bel ? -1.17 : 0.14), t) + 0.014 * Math.sin(Math.PI * t)); return [bel ? xe - 0.035 * b + d : xe + 0.055 * b * (1 - 0.25 * t) - d, lin(bel ? 0.873 + 0.012 * b : 0.873 + 0.05 * b, yAtap(bel ? -1.17 : 0.14) + 0.024 * b, t), z]; }, (p, _i, j) => [(C.RK.w + (bel ? p[2] : -p[2])) / (2 * C.RK.w), (j / 12 * (bel ? 0.565 : 0.678) - C.RK.l0) / (C.RK.l1 - C.RK.l0)], {pusat: [-0.4, 0.9, 0]});
  add(kacaD(0, false), () => catL('rkd', () => C.rhBingkai(false, false))); add(kacaD(0.008, false), () => kaca('rkd', () => C.rhBingkai(false, true)), {ke: 'kaca', bayang: false}); add(kacaD(0, true), () => catL('rkb', () => C.rhBingkai(true, false))); add(kacaD(0.008, true), () => kaca('rkb', () => C.rhBingkai(true, true)), {ke: 'kaca', bayang: false});
  add(jaring(26, 24, (i, j) => { const s = i / 26, u = -1 + 2 * j / 24, b = 1 - u * u, x = lin(0.14 + 0.041 * b, -1.17 - 0.035 * b, s), xe = lin(0.14, -1.17, s); return [x, yAtap(xe) + lin(0.024, 0.05, Math.sin(Math.PI * s)) * (1 - Math.pow(Math.abs(u), 2.4)), u * zAtap(xe)]; }, petaA(C.RT.x0, C.RT.x1, -C.RT.z, C.RT.z), {pusat: [-0.5, 0.9, 0]}), () => cat('rt', C.rhAtap));
  add(cermin((s) => pipa([...Array.from({length: 7}, (_, i) => { const t = 0.05 + 0.95 * i / 6; return [xA(t) + 0.002, lin(0.873, 1.268, t) + 0.002, s * (lin(0.758, 0.572, t) + 0.014 * Math.sin(Math.PI * t) + 0.004)] as V3; }), ...Array.from({length: 9}, (_, i) => { const x = lin(0.06, -1.17, i / 8); return [x, yAtap(x) + 0.003, s * (zAtap(x) + 0.006)] as V3; }), ...[0.75, 0.45].map((t) => [xC(t) - 0.002, lin(0.873, 1.262, t), s * (lin(0.722, 0.556, t) + 0.018)] as V3)], 0.0085, 60)), () => warna(C.KUNING));
  // lamps, emblem
  const lens = (r: number, d: number) => keX(bubut([[0, d], [r * 0.4, d * 0.94], [r * 0.72, d * 0.68], [r * 0.92, d * 0.28], [r, 0]], 48, r, true)), HL: V3[] = [[1.717, 0.6455, 0.565], [1.717, 0.6455, -0.565]];
  for (const [o, m] of [['lampuOff', () => gam('hl0', () => C.lampuBulat(false), 1)], ['lampuOn', () => nyala('hl1', () => C.lampuBulat(true))]] as const) add(merge(HL.map((p) => lens(0.084, 0.03).translate(...p))), m, {ke: o, bayang: false});
  add(merge(HL.flatMap((p) => [keX(new THREE.TorusGeometry(0.087, 0.0075, 10, 48)).translate(...p), keX(bubut([[0.087, 0], [0.093, -0.03]], 40)).translate(...p)])), krom); add(keX(bubut([[0, 0.012], [0.05, 0.011], [0.056, 0]], 48, 0.0575)).translate(1.723 + 0.004, 0.6455, 0), () => gamL('emb', C.emblem, 1.2), {bayang: false});
  // bumpers with a groove, indicators, plate
  const bp: V3[] = [[1.58, 0.487, -0.812], [1.69, 0.487, -0.79], [1.762, 0.487, -0.66], [1.785, 0.487, 0], [1.762, 0.487, 0.66], [1.69, 0.487, 0.79], [1.58, 0.487, 0.812]], bx = (z: number) => 1.785 - 0.023 * Math.pow(Math.abs(z) / 0.66, 2);
  add(sapu(bp, kotakB(0.05, 0.08, 0.012), {smooth: 48}), hitam, {ke: 'bemper'}); add(sapu(bp.slice(1, -1), kotakB(0.012, 0.012, 0.004).map(([a, b]) => [a + 0.027, b + 0.022] as P2), {smooth: 40}), () => warna('#5d6170', 0.2, 0.7), {ke: 'bemper'});
  add(cermin((s) => jaring(6, 1, (i, j) => { const z = s * lin(0.525, 0.685, i / 6); return [bx(z) + 0.0285, 0.458 + j * 0.05, z]; }, (_p, i, j) => [i / 6, j], {pusat: [1, 0.48, 0]})), () => gam('sein', C.sein, 0.8), {ke: 'bemper', bayang: false});
  add(kotak([0.012, 0.112, 0.34], [1.813, 0.485, 0], [0, 0, 0], 0.004), hitam, {ke: 'bemper'}); add(jaring(1, 1, (i, j) => [1.8205, 0.434 + j * 0.104, 0.165 - i * 0.33], (_p, i, j) => [i, j]), () => gam('platR', () => C.plat('B 1987 DUL')), {ke: 'bemper', bayang: false});
  const bb: V3[] = [[-1.5, 0.497, 0.815], [-1.62, 0.497, 0.795], [-1.695, 0.497, 0.66], [-1.715, 0.497, 0], [-1.695, 0.497, -0.66], [-1.62, 0.497, -0.795], [-1.5, 0.497, -0.815]]; add(sapu(bb, kotakB(0.052, 0.084, 0.012), {smooth: 48}), hitam); add(sapu(bb.slice(1, -1), kotakB(0.012, 0.012, 0.004).map(([a, b]) => [a + 0.028, b + 0.024] as P2), {smooth: 40}), () => warna('#5d6170', 0.2, 0.7));
  add(cermin((s) => merge([kotak([0.03, 0.142, 0.262], [-1.632, 0.655, s * 0.575], [0, s * 0.05, 0], 0.008)])), hitam); for (const s of [1, -1] as const) add(jaring(5, 1, (i, j) => { const q = i / 5; return [-1.6535 + 0.012 * q * q, 0.588 + j * 0.134, s * lin(0.448, 0.702, q)]; }, (_p, i, j) => [1 - i / 5, j], {pusat: [-1, 0.6, 0]}), () => gam('ekor', C.lampuEkor, 0.9), {bayang: false});
  add(jaring(1, 1, (i, j) => [-1.6535, 0.606 + j * 0.112, -0.17 + i * 0.34], (_p, i, j) => [i, j], {pusat: [-1, 0.6, 0]}), () => gam('platR', () => C.plat('B 1987 DUL')), {bayang: false});
  // handles, fuel cap (right side), wipers, stickers
  add(cermin((s) => { const z = B.zPada(-0.27, 0.795); return merge([kotak([0.135, 0.03, 0.012], [-0.27, 0.795, s * (z + 0.004)], [0, 0, 0], 0.005), kotak([0.118, 0.017, 0.018], [-0.265, 0.799, s * (z + 0.022)], [0, 0, 0], 0.007), kotak([0.02, 0.026, 0.026], [-0.215, 0.797, s * (z + 0.012)], [0, 0, 0], 0.006)]); }), hitam);
  add(merge([bubut([[0, 0.016], [0.034, 0.016], [0.041, 0.01], [0.044, 0]], 36).rotateY(Math.PI).translate(-0.98, 0.79, -B.zPada(-0.98, 0.79)), kotak([0.05, 0.012, 0.012], [-0.98, 0.79, -B.zPada(-0.98, 0.79) - 0.017], [0, 0, 0.4], 0.004)]), hitam);
  add(merge([0.12, -0.42].flatMap((z) => [pipa([[0.755, 0.915, z], [0.69, 0.945, z + 0.03], [0.6, 1.0, z + 0.26]], 0.006, 14), pipa([[0.70, 0.94, z + 0.08], [0.52, 1.055, z + 0.44]], 0.0075, 8)])), hitam); add(merge([pipa([[-1.602, 0.9, 0.12], [-1.575, 0.93, 0.05], [-1.49, 1.02, -0.2]], 0.006, 12), pipa([[-1.6, 0.915, 0.0], [-1.42, 1.09, -0.36]], 0.0075, 8)]), hitam);
  for (const s of [1, -1] as const) add(T(B.zPada, 0.12, 0.6, 0.2, 0.322, s, 0.0045), () => memo('stiker', () => new THREE.MeshBasicMaterial({map: clamp(C.stiker()), transparent: true, alphaTest: 0.05, toneMapped: true})), {bayang: false, urut: 2});
  // exhaust: silencer and a fat polished pipe on the left
  add(merge([silinder(0.026, 0.026, 1.0, [-0.75, 0.2, 0.36], [0, 0, Math.PI / 2]), new THREE.SphereGeometry(1, 28, 16).scale(0.2, 0.062, 0.1).translate(-1.36, 0.205, 0.38)]), besi); add(merge([silinder(0.052, 0.042, 0.27, [-1.675, 0.2, 0.4], [0, 0, Math.PI / 2], true), new THREE.TorusGeometry(0.053, 0.0075, 10, 34).rotateY(Math.PI / 2).translate(-1.81, 0.2, 0.4)]), krom); add(merge([silinder(0.048, 0.038, 0.24, [-1.672, 0.2, 0.4], [0, 0, Math.PI / 2], true), silinder(0.046, 0.046, 0.004, [-1.74, 0.2, 0.4], [0, 0, Math.PI / 2])]), gelap, {bayang: false});
  // underside, wheel wells, cabin
  add(merge([kotak([3.0, 0.05, 1.0], [0, 0.215, 0]), ...RR.flatMap((r) => [1, -1].map((s) => ceruk(0.326, 0.4, [r.x, r.y, s * 0.55]))), ...RR.map((r) => kotak([0.6, 0.5, 0.62], [r.x, 0.5, 0]))]), gelap, {bayang: false});
  add(merge([cermin((s) => kotak([2.2, 0.64, 0.02], [-0.42, 0.565, s * 0.7])), kotak([0.02, 0.62, 1.4], [0.71, 0.56, 0]), kotak([0.02, 0.6, 1.4], [-1.5, 0.57, 0]), kotak([2.2, 0.02, 1.4], [-0.4, 0.27, 0]), kotak([0.52, 0.03, 1.36], [-1.28, 0.86, 0], [0, 0, 0.02])]), dalam);
  add(merge([kotak([0.3, 0.15, 1.36], [0.5, 0.8, 0], [0, 0, 0.08], 0.03), kotak([0.16, 0.05, 0.42], [0.43, 0.885, 0.33], [0, 0, 0.1], 0.02)]), hitam);
  const jokG = (x: number, z: number, w: number) => merge([kotak([0.46, 0.13, w], [x, 0.44, z], [0, 0, 0.1], 0.05), kotak([0.13, 0.5, w], [x - 0.27, 0.69, z], [0, 0, 0.2], 0.05), kotak([0.09, 0.15, w * 0.62], [x - 0.36, 1.0, z], [0, 0, 0.2], 0.035)]); add(merge([jokG(-0.12, 0.34, 0.46), jokG(-0.12, -0.34, 0.46), kotak([0.42, 0.14, 1.24], [-0.98, 0.46, 0], [0, 0, 0.1], 0.05), kotak([0.13, 0.44, 1.24], [-1.24, 0.68, 0], [0, 0, 0.24], 0.05)]), jok);
  add(merge([new THREE.TorusGeometry(0.17, 0.013, 12, 40).rotateY(Math.PI / 2 ).rotateZ(-0.42).translate(0.26, 0.9, 0.34), silinder(0.045, 0.045, 0.02, [0.265, 0.9, 0.34], [0, 0, Math.PI / 2 - 0.42]), pipa([[0.27, 0.9, 0.34], [0.45, 0.82, 0.34]], 0.014, 6), pipa([[0.262, 0.9, 0.18], [0.262, 0.9, 0.5]], 0.009, 4)]), hitam);
  return L; };

// ================================================================ SF90 XX
const FR: Roda[] = [{x: 1.22, y: 0.342, r: 0.367}, {x: -1.22, y: 0.352, r: 0.377}];
const FG: Garis[] = [
  {y: K([-2.14, 0.3], [-1.9, 0.2], [-1.6, 0.135], [1.7, 0.125], [2.14, 0.135]), z: K([-2.14, 0.9], [-1.22, 0.965], [-0.2, 0.915], [0.5, 0.915], [1.22, 0.955], [1.8, 0.945], [2.14, 0.93])},
  {y: K([-2.14, 0.42], [-1.22, 0.32], [0, 0.3], [1.22, 0.32], [2.14, 0.26]), z: K([-2.14, 0.915], [-1.22, 0.985], [-0.3, 0.9], [0.5, 0.895], [1.22, 0.97], [1.8, 0.955], [2.14, 0.935])},
  {y: K([-2.14, 0.6], [-1.22, 0.55], [0, 0.5], [1.22, 0.52], [2.14, 0.39]), z: K([-2.14, 0.925], [-1.22, 1.0], [-0.6, 0.965], [-0.2, 0.925], [0.5, 0.915], [1.22, 0.985], [1.8, 0.96], [2.14, 0.935])},
  {y: K([-2.14, 0.76], [-1.22, 0.8], [-0.6, 0.77], [0, 0.73], [0.6, 0.73], [1.22, 0.71], [1.8, 0.6], [2.14, 0.485]), z: K([-2.14, 0.9], [-1.22, 0.975], [-0.6, 0.93], [0, 0.895], [0.6, 0.885], [1.22, 0.945], [1.8, 0.925], [2.14, 0.905])},
  {y: K([-2.14, 0.845], [-1.7, 0.885], [-1.22, 0.92], [-0.8, 0.895], [-0.3, 0.83], [0.3, 0.8], [0.8, 0.79], [1.22, 0.8], [1.6, 0.735], [1.9, 0.645], [2.14, 0.545]), z: K([-2.14, 0.83], [-1.22, 0.84], [-0.6, 0.8], [0, 0.775], [0.6, 0.78], [1.22, 0.8], [1.7, 0.8], [2.14, 0.8])},
  {y: K([-2.14, 0.855], [-1.7, 0.885], [-1.22, 0.9], [-0.8, 0.9], [0, 0.86], [0.7, 0.8], [1, 0.76], [1.22, 0.708], [1.6, 0.632], [1.9, 0.578], [2.14, 0.533]), z: () => 0.5},
  {y: K([-2.14, 0.86], [-1.7, 0.895], [-1.22, 0.93], [-0.8, 0.95], [0, 0.9], [0.8, 0.815], [1.1, 0.785], [1.3, 0.75], [1.6, 0.69], [1.9, 0.62], [2.14, 0.535]), z: () => 0}];
const fBend = (p: V3): V3 => { const q = Math.abs(p[2]) / 0.95; return [p[0] - 0.36 * Math.pow(q, 2.3) * halus(1.45, 2.14, p[0]) + 0.17 * Math.pow(q, 2.6) * halus(-1.6, -2.14, p[0]), p[1], p[2]]; };
const KX0 = -1.42, KX1 = 1.06, kPX = 2860, kPY = 2400;
const kW = (x: number) => x > 0.56 ? 0.7 * Math.sqrt(Math.max(0, (KX1 - x) / 0.5)) : K([0.56, 0.7], [0.2, 0.715], [-0.2, 0.705], [-0.6, 0.66], [-1, 0.56], [KX0, 0.42])(x), kT = K([1.06, 0.79], [0.9, 0.865], [0.7, 0.945], [0.45, 1.045], [0.2, 1.125], [-0.05, 1.17], [-0.3, 1.185], [-0.6, 1.165], [-0.9, 1.105], [-1.2, 1.02], [KX0, 0.93]);
const kTitik = (x: number, z: number): [number, number] => { const w = Math.max(1e-4, kW(x)), f = Math.acos(Math.pow(Math.min(1, Math.abs(z) / w), 1 / 0.72)), v = z >= 0 ? f / Math.PI : 1 - f / Math.PI; return [(x - KX0) / (KX1 - KX0) * kPX, (1 - v) * kPY]; };
const sf90 = (): Bagian[] => { const B = badan(FG, [5, 6, 6, 5, 7, 7]), L: Bagian[] = [], add = (g: THREE.BufferGeometry, m: () => THREE.Material, o: Partial<Bagian> = {}) => { L.push({g, m, bayang: true, ...o}); }, uS = petaS(C.FS.x0, C.FS.x1, C.FS.y0, C.FS.y1);
  const Kt = kulit(B, FG, stasiun(-2.14, 2.14, 84, FR), [{a: 0, b: 4, ke: 's', uv: uS}, {a: 4, b: 6, ke: 'a', uv: petaA(C.FA.x0, C.FA.x1, -C.FA.z, C.FA.z)}], {potong: potongan(FR), bengkok: fBend}); add(Kt.s, () => catM('fs', C.sfSisi)); add(Kt.a, () => catM('fa', C.sfAtas));
  add(merge(FR.map((r) => bibir(B.zPada, r, 0.05, 0.014, -20, 200, 0.14, uS, {n: 56, dalam: 0.06, bengkok: fBend}))), () => catM('fs', C.sfSisi));
  // nose and tail
  const dY = [0.115, 0.15, 0.2, 0.28, 0.36, 0.42, 0.46, 0.5], dX = [0.1, 0.095, 0.062, 0.05, 0.062, 0.085, 0.085, 0.06], hid = (up: number, j0: number, j1: number, zw: number, uv: (p: V3) => P2) => jaring(56, (j1 - j0) * 3 + 1, (i, j) => { const z = lin(-zw, zw, i / 56); if (j > (j1 - j0) * 3) return [2.108, B.yPada(2.108, z) + 0.0022, z]; const q = Math.min(j / 3 + j0, dY.length), a = Math.min(Math.floor(q), dY.length - 1), t = q - a, top = B.yPada(2.14, z) + 0.0015, y1 = a + 1 < dY.length ? dY[a + 1] : top, x1 = a + 1 < dY.length ? dX[a + 1] : 0; return [2.14 + lin(dX[a], x1, halus(0, 1, t)) * (1 - Math.pow(Math.abs(z) / 0.95, 4)) + up, lin(dY[a], y1, t), z]; }, uv, {bengkok: fBend});
  add(hid(0, 0, dY.length, 0.934, petaD(C.FD0.w, C.FD0.y0, C.FD0.y1)), () => catM('fd', C.sfDepan));
  const bY = [0.3, 0.42, 0.5, 0.7, 0.8, 0.838], bX = [0, 0.03, -0.015, -0.03, 0.0, 0.055], pant = (z: number, y: number, up = 0) => { let a = 0; while (a < bY.length - 2 && y > bY[a + 1]) a++; const t = Math.min(1, (y - bY[a]) / (bY[a + 1] - bY[a])); return fBend([-2.14 - lin(bX[a], bX[a + 1], halus(0, 1, t)) * (1 - Math.pow(Math.abs(z) / 0.95, 4)) - up, y, z]); };
  add(jaring(56, 25, (i, j) => { const z = lin(-0.922, 0.922, i / 56); if (j > 24) return [-2.105, B.yPada(-2.105, z) + 0.0022, z]; const top = B.yPada(-2.14, z) + 0.0015, tp = Math.min(0.838, top - 0.012), y = j > 21 ? lin(tp, top, (j - 21) / 3) : lin(0.3, tp, j / 21); return [-2.14 - (j > 21 ? lin(0.055, 0, (j - 21) / 3) : (() => { let a = 0; while (a < bY.length - 2 && y > bY[a + 1]) a++; const t = Math.min(1, (y - bY[a]) / (bY[a + 1] - bY[a])); return lin(bX[a], bX[a + 1], halus(0, 1, t)); })()) * (1 - Math.pow(Math.abs(z) / 0.95, 4)), y, z]; }, petaB(C.FB.w, C.FB.y0, C.FB.y1), {bengkok: fBend}), () => catM('fb', C.sfBelakang));
  // light bar, pipes, diffuser
  add(jaring(50, 1, (i, j) => { const z = lin(-0.86, 0.86, i / 50), p = pant(z, 0.752 + j * 0.026 - 0.012 * Math.pow(Math.abs(z) / 0.86, 3), 0.014); return p; }, (_p, i, j) => [i / 50, j], {pusat: [0, 0.6, 0]}), () => em('#ff1f1f'), {bayang: false, urut: 1}); add(jaring(50, 1, (i, j) => pant(lin(-0.88, 0.88, i / 50), 0.742 + j * 0.046 - 0.012 * Math.pow(Math.abs(i / 25 - 1), 3), 0.01), (_p, i, j) => [i / 50, j], {pusat: [0, 0.6, 0]}), gelap, {bayang: false}); add(jaring(50, 1, (i, j) => pant(lin(-0.86, 0.86, i / 50), 0.7625 + j * 0.006 - 0.012 * Math.pow(Math.abs(i / 25 - 1), 3), 0.0165), (_p, i, j) => [i / 50, j], {pusat: [0, 0.6, 0]}), () => em('#ffd9cf'), {bayang: false, urut: 2});
  add(cermin((s) => merge([silinder(0.078, 0.072, 0.19, [-2.15, 0.615, s * 0.105], [0, 0, Math.PI / 2], true), new THREE.TorusGeometry(0.079, 0.0095, 12, 40).rotateY(Math.PI / 2).translate(-2.245, 0.615, s * 0.105)])), krom); add(cermin((s) => silinder(0.072, 0.062, 0.16, [-2.15, 0.615, s * 0.105], [0, 0, Math.PI / 2], true)), gelap, {bayang: false}); add(cermin((s) => silinder(0.066, 0.066, 0.004, [-2.12, 0.615, s * 0.105], [0, 0, Math.PI / 2])), gelap, {bayang: false});
  add(merge([kotak([0.62, 0.02, 1.36], [-1.93, 0.215, 0], [0, 0, -0.32]), ...[-0.55, -0.33, -0.11, 0.11, 0.33, 0.55].map((z) => kotak([0.44, 0.2, 0.014], [-1.99, 0.2, z], [0, 0, -0.3], 0.004)), kotak([0.05, 0.02, 1.4], [-2.185, 0.305, 0], [0, 0, 0], 0.006)]), karbon);
  // splitter, skirts, wing
  const sp: V3[] = Array.from({length: 25}, (_, i) => { const z = lin(-0.955, 0.955, i / 24), q = fBend([2.235 - 0.09 * Math.pow(Math.abs(z) / 0.955, 4), 0.108, z]); return q; }); add(sapu(sp, [[0.045, 0], [0.04, 0.012], [-0.3, 0.016], [-0.3, -0.004]]), karbon); add(cermin((s) => { const q = fBend([2.13, 0.16, s * 0.955]); return kotak([0.3, 0.11, 0.014], [q[0] - 0.07, 0.165, q[2]], [0, s * -0.55, 0], 0.004); }), karbon);
  add(cermin((s) => { const p: V3[] = [[0.84, 0.115, s * 0.965], [0.4, 0.105, s * 0.975], [-0.4, 0.105, s * 0.975], [-0.72, 0.125, s * 0.99], [-0.83, 0.2, s * 1.0]]; return sapu(s > 0 ? p : p.slice().reverse(), s > 0 ? [[0.035, 0], [0.035, 0.016], [-0.1, 0.02], [-0.1, -0.004]] : [[0.035, 0], [0.035, 0.016], [-0.1, 0.02], [-0.1, -0.004]], {smooth: 24}); }), karbon);
  const sy = (z: number) => 1.115 - 0.018 * Math.pow(Math.abs(z) / 0.82, 2); add(sapu(Array.from({length: 21}, (_, i) => { const z = lin(0.82, -0.82, i / 20); return [-2.05, sy(z), z] as V3; }), [[0.17, 0.055], [0.165, 0.064], [0.05, 0.034], [-0.09, 0.012], [-0.15, -0.008], [-0.14, -0.018], [-0.05, -0.01], [0.06, 0.012]]), karbon); add(sapu(Array.from({length: 11}, (_, i) => { const z = lin(0.8, -0.8, i / 10); return [-2.05, sy(z), z] as V3; }), [[0.176, 0.05], [0.18, 0.078], [0.172, 0.078], [0.168, 0.05]]), hitam);
  add(cermin((s) => merge([kotak([0.36, 0.11, 0.016], [-2.08, 1.105, s * 0.826], [0, 0, 0.12], 0.006), kotak([0.3, 0.014, 0.05], [-2.09, 1.052, s * 0.806], [0, 0, 0.12], 0.005)])), karbon); add(cermin((s) => merge([kotak([0.12, 0.29, 0.018], [-1.98, 0.99, s * 0.36], [0, 0, 0.28], 0.006), kotak([0.2, 0.02, 0.05], [-1.95, 0.872, s * 0.36], [0, 0, 0.02], 0.006)])), karbon);
  // headlamps: three light blades in the black bed, sensor glass, badges
  const atas = (x: number, z: number, up = 0.007): V3 => { const q = Math.min(2.138, x); return fBend([x, B.yPada(q, z) + up, z]); };
  add(cermin((s) => merge([0, 1, 2].map((k) => jaring(8, 1, (i, j) => { const q = i / 8; return atas(2.118 - k * 0.05 - j * 0.026, s * lin(0.655 + k * 0.03, 0.852 - k * 0.004, q)); }, (_p, i, j) => [i / 8, j], {pusat: [1.6, 0.2, 0]})))), () => em('#f6fcff'), {bayang: false, urut: 1});
  add(cermin((s) => jaring(10, 1, (i, j) => { const q = i / 10; return atas(lin(2.112, 2.018, q) - j * 0.011, s * lin(0.462, 0.655, q)); }, (_p, i, j) => [i / 10, j], {pusat: [1.6, 0.2, 0]})), () => em('#dff1ff'), {bayang: false, urut: 1});
  add(silinder(0.012, 0.02, 0.05, [-0.42, 1.19, 0], [0, 0, 0.5]), hitam);
  add(jaring(1, 1, (i, j) => { const y = 0.522 + j * 0.05; return [2.186 - 0.075 * j, y + 0.006, 0.02 - i * 0.04]; }, (_p, i, j) => [i, j], {pusat: [1, 0.4, 0]}), () => gamL('kudaP', C.kudaPerak, 1), {bayang: false}); for (const s of [1, -1] as const) add(tempel(B.zPada, 0.795, 0.635, 0.082, 0.11, s, 0.006, 6), () => gamL('perisai', C.perisai, 0.6), {bayang: false});
  add(jaring(1, 1, (i, j) => [-2.137, 0.392 + j * 0.076, -0.15 + i * 0.3], (_p, i, j) => [i, j], {pusat: [-1, 0.4, 0]}), () => gam('platF', () => C.plat('SF 90 XX')), {bayang: false});
  // mirrors
  add(cermin((s) => { const m = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(0.08, 0.056, 0.115).translate(0.6, 0.905, s * 0.955); return merge([m]); }), () => warna(C.MERAH, 0.05, 0.46)); add(cermin((s) => merge([new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, Math.PI * 0.54, Math.PI * 0.46).scale(0.079, 0.052, 0.113).translate(0.6, 0.905, s * 0.955), kotak([0.07, 0.12, 0.022], [0.6, 0.83, s * 0.9], [0, 0, 0], 0.008), kotak([0.05, 0.022, 0.12], [0.6, 0.79, s * 0.85], [0, 0, 0], 0.008), kotak([0.01, 0.07, 0.16], [0.528, 0.9, s * 0.955], [0, 0, 0], 0.004)])), hitam);
  // canopy: frame with openings, glass, cabin
  const xs = [...Array.from({length: 13}, (_, i) => KX1 - 0.5 * Math.pow(i / 12, 2)), ...Array.from({length: 26}, (_, i) => lin(0.56, KX0, (i + 1) / 26))], nv = 40, dom = (d: number) => jaring(xs.length - 1, nv, (i, j) => { const x = xs[i], f = j / nv * Math.PI, w = Math.max(0.0008, kW(x) - d), yb = B.yPada(x, Math.min(kW(x), 0.8)) - 0.03, c = Math.cos(f); return [x, yb + (kT(x) - d - yb) * Math.pow(Math.max(0, Math.sin(f)), 0.8), Math.sign(c) * Math.pow(Math.abs(c), 0.72) * w]; }, (_p, i, j) => [(xs[i] - KX0) / (KX1 - KX0), j / nv], {pusat: [-0.2, 0.7, 0]});
  add(dom(0), () => memo('kubah', () => kilap(lookToon({map: clamp(C.sfKubah(false, kPX, kPY, kTitik, 1150)), alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide}, 0.8), 0.06, 0.7))); add(dom(0.008), () => kaca('kubah', () => C.sfKubah(true, kPX, kPY, kTitik, 1150)), {ke: 'kaca', bayang: false});
  add(merge([kotak([0.34, 0.1, 1.2], [0.62, 0.83, 0], [0, 0, 0.12], 0.04), kotak([0.2, 0.05, 0.36], [0.5, 0.9, 0.32], [0, 0, 0.1], 0.02), new THREE.TorusGeometry(0.13, 0.014, 12, 36).rotateY(Math.PI / 2).rotateZ(-0.35).translate(0.36, 0.9, 0.32)]), hitam);
  add(cermin((s) => merge([kotak([0.12, 0.4, 0.4], [-0.3, 0.83, s * 0.3], [0, 0, 0.32], 0.05), kotak([0.08, 0.11, 0.22], [-0.37, 1.02, s * 0.3], [0, 0, 0.3], 0.03)])), kulitM);
  add(merge([kotak([3.6, 0.05, 1.3], [0, 0.155, 0]), ...FR.flatMap((r) => [1, -1].map((s) => ceruk(r.r + 0.012, 0.42, [r.x, r.y, s * 0.72]))), ...FR.map((r) => kotak([0.7, 0.36, 1.02], [r.x, 0.36, 0]))]), gelap, {bayang: false});
  return L; };

// ---------- wheels (look to +z) ----------
type RodaP = {R: number; w: number; rim: number; tulisan: string; muka: () => HTMLCanvasElement; km: string; kaliper: string; hitam: boolean};
export const roda = (o: RodaP): {putar: Bagian[]; diam: Bagian[]} => { const {R, w, rim} = o, h = w / 2, lip = o.hitam ? () => warna('#23242c', 0.12, 0.6) : krom;
  const sis: P2[] = [[rim - 0.002, h - 0.012], [rim + 0.012, h - 0.001], [lin(rim, R, 0.55), h], [R - 0.012, h - 0.012]], tap: P2[] = [[R - 0.012, h - 0.012], [R - 0.003, h - 0.024], [R, h - 0.045], [R, -h + 0.045], [R - 0.004, -h + 0.02], [rim + 0.01, -h]];
  const bibirV: P2[] = [[rim - 0.038, h - 0.062], [rim - 0.034, h - 0.044], [rim - 0.018, h - 0.036], [rim - 0.012, h - 0.006], [rim - 0.004, h + 0.002], [rim + 0.004, h - 0.003], [rim + 0.002, h - 0.014]], rf = rim - 0.036, z0 = h - 0.058, muka: P2[] = o.hitam ? [[0, z0 + 0.03], [0.05, z0 + 0.03], [0.07, z0 + 0.012], [rf * 0.55, z0 - 0.012], [rf * 0.85, z0 + 0.006], [rf, z0 + 0.02]] : [[0, z0 + 0.024], [0.034, z0 + 0.022], [0.046, z0 + 0.008], [rf * 0.55, z0 - 0.012], [rf * 0.85, z0 - 0.006], [rf, z0 + 0.004]];
  const baut = o.hitam ? null : merge(Array.from({length: 28}, (_, i) => { const a = i / 28 * Math.PI * 2, r = rim - 0.0255; return new THREE.SphereGeometry(0.0036, 8, 6).translate(Math.cos(a) * r, Math.sin(a) * r, h - 0.0385); }));
  return {putar: [{g: bubut(sis, 80, R), m: () => gam('bs' + o.km, () => C.banSisi(o.tulisan, rim / R), 0.05)}, {g: bubut(tap, 80), m: karet}, {g: bubut(bibirV, 80), m: lip}, {g: bubut([[rim - 0.038, h - 0.062], [rim - 0.05, -h + 0.02]], 48), m: () => memo('laras', () => lookToon({color: '#3a3d49', side: THREE.DoubleSide}, 0.6))},
    {g: bubut(muka, 80, rf), m: () => gamL('v' + o.km, o.muka, o.hitam ? 0.5 : 1.1)}, {g: bubut(muka, 60, rf).translate(0, 0, -0.011), m: () => memo('vb' + o.km, () => lookToon({map: clamp(o.muka()), color: o.hitam ? '#4a4c58' : '#7d8494', alphaTest: 0.5, side: THREE.DoubleSide}))}, ...(baut ? [{g: baut, m: () => warna('#ffd98a', 0.3, 0.8)}] : [])] as Bagian[],
    diam: [{g: bubut([[0, z0 - 0.045], [rf * 0.98, z0 - 0.047]], 60, rf * 1.0), m: () => gam('cak' + o.kaliper, () => C.cakram(o.kaliper), 0.6)}]}; };
let RAKIT: Partial<Record<Jenis, {badan: Bagian[]; roda: {putar: Bagian[]; diam: Bagian[]; p: V3; depan: boolean}[]}>> = {};
export type Jenis = 'rahayu' | 'sf90' | 'lx' | 'taksi';
/** bodies and wheels made in other kits (kits/bhap/mobilL.ts registers the open wedge supercar 'lx') */
export const LAIN: Partial<Record<Jenis, () => {badan: Bagian[]; roda: {putar: Bagian[]; diam: Bagian[]; p: V3; depan: boolean}[]}>> = {};
const rakit = (k: Jenis) => RAKIT[k] ?? (RAKIT[k] = (() => { if (LAIN[k]) return LAIN[k]!(); if (k === 'rahayu') { const r = roda({R: 0.285, w: 0.19, rim: 0.214, tulisan: 'YAPPER STUDIO', muka: C.velgJala, km: 'r', kaliper: '', hitam: false}); return {badan: rahayu(), roda: [[1.11, 0.728], [1.11, -0.728], [-1.11, 0.728], [-1.11, -0.728]].map(([x, z]) => ({...r, p: [x, 0.285, z] as V3, depan: x > 0}))}; }
  const a = roda({R: 0.336, w: 0.25, rim: 0.272, tulisan: 'YAPPER STUDIO', muka: C.velgSF, km: 'f', kaliper: '#ffd60a', hitam: true}), b = roda({R: 0.346, w: 0.31, rim: 0.272, tulisan: 'YAPPER STUDIO', muka: C.velgSF, km: 'f', kaliper: '#ffd60a', hitam: true}); return {badan: sf90(), roda: [{...a, p: [1.22, 0.336, 0.86] as V3, depan: true}, {...a, p: [1.22, 0.336, -0.86] as V3, depan: true}, {...b, p: [-1.22, 0.346, 0.84] as V3, depan: false}, {...b, p: [-1.22, 0.346, -0.84] as V3, depan: false}]}; })());

// ---------- the car ----------
export type MobilP = {k: Jenis; p: V3; ry?: number; s?: number;
  putar?: number; setir?: number;                    // wheel spin (rad, forward positive), steering (rad, left positive)
  oleng?: number; angguk?: number; naik?: number;    // body roll (rad, + leans to its left side), pitch (rad, + nose up), lift (m)
  lampu?: boolean; bemper?: number;                  // headlights on; Rahayu's front bumper: 0 on .. 1 hanging on one side .. 2 on the ground
  rx?: number; rz?: number;                          // the whole car (jump, crash)
  tutup?: THREE.Material | null};                    // a material that covers the glass (soot)
const Mesh: React.FC<{b: Bagian}> = ({b}) => <mesh geometry={b.g} material={b.m()} castShadow={b.bayang ?? true} receiveShadow renderOrder={b.urut} />;
/** a point of the car (x forward, y up, z left) in the world */
export const titikMobil = (v: MobilP, x: number, y: number, z: number): V3 => { const s = v.s ?? 1, c = Math.cos(v.ry ?? 0), n = Math.sin(v.ry ?? 0); return [v.p[0] + (x * c + z * n) * s, v.p[1] + y * s, v.p[2] + (-x * n + z * c) * s]; };
export const Mobil: React.FC<{v: MobilP; children?: React.ReactNode}> = ({v, children}) => { const R = rakit(v.k), s = v.s ?? 1, bm = v.bemper ?? 0, a1 = Math.min(1, bm), a2 = Math.max(0, bm - 1), camber = v.k === 'rahayu' ? 0.055 : 0.03, ceper = v.k === 'rahayu' ? -0.022 : 0;
  return (<group position={v.p} rotation={[v.rx ?? 0, v.ry ?? 0, v.rz ?? 0]} scale={s}>
    {R.roda.map((w, i) => <group key={i} position={w.p} rotation={[0, (w.depan ? v.setir ?? 0 : 0) + (w.p[2] < 0 ? Math.PI : 0), 0]}><group rotation={[-camber, 0, 0]}><group rotation={[0, 0, (w.p[2] < 0 ? 1 : -1) * (v.putar ?? 0)]}>{w.putar.map((b, j) => <Mesh key={j} b={b} />)}</group>{w.diam.map((b, j) => <Mesh key={'d' + j} b={b} />)}</group></group>)}
    <group position={[0, 0.3 + ceper + (v.naik ?? 0), 0]} rotation={[v.oleng ?? 0, 0, v.angguk ?? 0]}><group position={[0, -0.3, 0]}>
      {R.badan.filter((b) => b.ke !== 'bemper' && b.ke !== (v.lampu ? 'lampuOff' : 'lampuOn')).map((b, i) => <Mesh key={i} b={b.ke === 'kaca' && v.tutup ? {...b, m: () => v.tutup!} : b} />)}
      <group position={[1.7 + 0.12 * a2, 0.487 - 0.42 * a2, 0.78]} rotation={[-0.285 * a1 * (1 - a2) + 0.03 * a2, 0.12 * a2, -0.1 * a1 * (1 - a2)]}><group position={[-1.7, -0.487, -0.78]}>{R.badan.filter((b) => b.ke === 'bemper').map((b, i) => <Mesh key={i} b={b} />)}</group></group>
      {children}
    </group></group>
  </group>); };
