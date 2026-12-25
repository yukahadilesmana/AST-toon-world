// ENGINE kits/kuda/horse v2 "HD" (2026-12-22, for "Saya punya kuda, bapak punya anak"): a 3D toon horse with a big goofy head.
// v1 looked soft (user: "kayak kurang HD, kayak blur"): colours lived on the mesh vertices, so every border was an airbrush gradient, there was no
// texture, and the ink line was half as thick as the people's. v2:
//   - the body parts are meshes of smooth signed-distance shapes (sdf + surface nets) with real muscles, joints, cheeks, carved nostrils;
//   - the coat is computed PER PIXEL in the parts' own space (furMat): hair strokes + hair relief in the light, colour zones with sharp hairy borders
//     (socks, belly, blaze, muzzle), baked contact shade / creases / ridges, a stepped toon ramp, clean hard shadows (no dither);
//   - mane, forelock, tail, ear tufts, fetlock feathers, lashes are separate tapered locks (locks + hairMat) with strands and a little wind;
//   - a constant-width ink hull (HULL) around every part = the line weight of the people.
// Everything is a pure function of HorseP (deterministic).
//   Local space: feet on y = 0, belly centre at x = 0, head toward +x, length ~1.35 m, back at y ~1.16, top of the head ~1.95 (ears).
//   Pose: gait (stand / walk / gallop) + phase, neck (+ down / - up), nyaw (turn), head pitch, mouth 0..1, lids, brows, look, ears, tail,
//   hoof (near front leg raised), sit 0..1 (like a dog), rear, shiver. Costume: peci, propeller beanie, knit beanie, crown, garland, scarf,
//   saddle, bridle, sunglasses. headless = the body of a centaur (put a noLegs person on horsePts(h).waist).
import React from 'react';
import * as THREE from 'three';
import {lookToon, lookColor} from '../../look/look';
import type {V3} from '../../core/clock';

export type HorseP = {
  p: V3; ry: number; s?: number; f?: number;
  gait?: 'stand' | 'walk' | 'gallop'; ph?: number; amp?: number;
  neck?: number; nyaw?: number; head?: number; hyaw?: number; mouth?: number;
  eyes?: 'open' | 'happy' | 'closed'; lid?: number; brow?: number; browUp?: number; look?: [number, number]; /** both eyes together to one side: + = toward +z (its right) */ gaze?: number; ears?: number; tail?: number;
  hoof?: number; hoofSide?: 1 | -1; sit?: number; rear?: number; shiver?: number;
  hat?: 'peci' | 'baling' | 'beanie' | 'crown'; garland?: boolean; scarf?: boolean; saddle?: string; bridle?: boolean; shades?: boolean;
  headless?: boolean; rider?: {legs: string; boot: string};
  coat?: 'brown' | 'white';
};

const TAU = Math.PI * 2, pos = (x: number) => Math.max(0, x), lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rng = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);

// ---------- signed-distance shapes ----------
type Sdf = (x: number, y: number, z: number) => number;
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const uni = (k: number, ...fs: Sdf[]): Sdf => (x, y, z) => { let d = fs[0](x, y, z); for (let i = 1; i < fs.length; i++) d = smin(d, fs[i](x, y, z), k); return d; };
/** a minus b, with a soft lip of size k */
const sub = (k: number, a: Sdf, b: Sdf): Sdf => (x, y, z) => -smin(-a(x, y, z), b(x, y, z), k);
const sph = (cx: number, cy: number, cz: number, r: number): Sdf => (x, y, z) => Math.hypot(x - cx, y - cy, z - cz) - r;
const cap = (a: V3, b: V3, ra: number, rb: number): Sdf => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.min(1, Math.max(0, (px * d[0] + py * d[1] + pz * d[2]) / L2)); return Math.hypot(px - t * d[0], py - t * d[1], pz - t * d[2]) - (ra + (rb - ra) * t); }; };
const ell = (c: V3, r: V3, rz = 0): Sdf => { const C = Math.cos(rz), S = Math.sin(rz), rm = Math.min(...r);
  return (x, y, z) => { const px = x - c[0], py = y - c[1], qx = (px * C + py * S) / r[0], qy = (-px * S + py * C) / r[1], qz = (z - c[2]) / r[2];
    const k0 = Math.hypot(qx, qy, qz), k1 = Math.hypot(qx / r[0], qy / r[1], qz / r[2]); return k1 < 1e-9 ? -rm : k0 * (k0 - 1) / k1; }; };
/** both sides: a shape written for z > 0 mirrored to z < 0 */
const mir = (f: Sdf): Sdf => (x, y, z) => f(x, y, Math.abs(z));
const at = (f: Sdf, x0: number, y0: number, z0: number): Sdf => (x, y, z) => f(x - x0, y - y0, z - z0);

/** colour zones of a point: [light field (< -0.7 dark topline .. > 0.95 cream belly), white (m inside), muzzle (m inside), mouth / nostril (m inside)] */
type Zone = (x: number, y: number, z: number, n: V3) => [number, number, number, number];
const NOZ = -1;
/** a drawn muscle line on the side of a part: points in the part's x / y plane, half width (m). The shadow crescent falls on its left side */
type Line = {p: [number, number][]; w: number; sh?: number};
const lineField = (L: Line[]) => { const S = L.map((l) => { const c = new THREE.CatmullRomCurve3(l.p.map(([x, y]) => new THREE.Vector3(x, y, 0))), P = c.getPoints(28); return {P, w: l.w, sh: l.sh ?? 1}; });
  return (x: number, y: number, nz: number): [number, number, number] => { let best = 1e9, sd = 1, hw = 0, sh = 0; for (const l of S) for (let i = 0; i < l.P.length - 1; i++) { const a = l.P[i], b = l.P[i + 1], dx = b.x - a.x, dy = b.y - a.y, t = Math.min(1, Math.max(0, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy))), ex = x - a.x - t * dx, ey = y - a.y - t * dy, d = Math.hypot(ex, ey);
      if (d < best) { best = d; sd = dx * ey - dy * ex < 0 ? -1 : 1; const u = (i + t) / (l.P.length - 1); hw = l.w * Math.pow(Math.max(0, 4 * u * (1 - u)), 0.6); sh = l.sh; } }
    if (best > Math.max(0.02, hw * 9)) hw = 0; return [best > 1 ? 1 : best * sd, hw * sm(0.12, 0.4, Math.abs(nz)), sh]; }; };
/** naive surface nets: one smooth vertex per boundary cell, moved onto the surface, normals from the gradient. Attributes: zone (see Zone),
 *  aux = [open 0..1 (contact shade, also against `near`), crease 0..1, ridge 0..1, 0]; flat = the usual curvature of the part (1/m) */
function mesh(f: Sdf, lo: V3, hi: V3, h: number, zone: Zone, flat = 10, near?: Sdf, lines: Line[] = [], hw: (x: number, y: number) => number = () => 1, dirW?: Sdf): THREE.BufferGeometry {
  const lf = lineField(lines), Ln: number[] = [], No: number[] = [];
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const V = new Float32Array(nx * ny * nz), id = (i: number, j: number, k: number) => i + nx * (j + ny * k), B = 4, R = B * h * 0.87 * 1.7;
  for (let k0 = 0; k0 < nz; k0 += B) for (let j0 = 0; j0 < ny; j0 += B) for (let i0 = 0; i0 < nx; i0 += B) {   // blocks far from the surface keep one value
    const d = f(lo[0] + (i0 + 1.5) * h, lo[1] + (j0 + 1.5) * h, lo[2] + (k0 + 1.5) * h), far = Math.abs(d) > R;
    for (let k = k0; k < Math.min(nz, k0 + B); k++) for (let j = j0; j < Math.min(ny, j0 + B); j++) for (let i = i0; i < Math.min(nx, i0 + B); i++) V[id(i, j, k)] = far ? d : f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h); }
  const cell = new Int32Array(nx * ny * nz).fill(-1), P: number[] = [], N: number[] = [], Z: number[] = [], A: number[] = [], I: number[] = [];
  const CO = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const c = new Float32Array(8), e = h * 0.4, e2 = 0.016;
  const grad = (x: number, y: number, z: number): V3 => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), d = f(x, y, z + e) - f(x, y, z - e), L = Math.hypot(a, b, d) || 1; return [a / L, b / L, d / L]; };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let q = 0; q < 8; q++) { c[q] = V[id(i + CO[q][0], j + CO[q][1], k + CO[q][2])]; if (c[q] < 0) m |= 1 << q; }
    if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of ED) { if ((c[a] < 0) === (c[b] < 0)) continue; const t = c[a] / (c[a] - c[b]); sx += CO[a][0] + (CO[b][0] - CO[a][0]) * t; sy += CO[a][1] + (CO[b][1] - CO[a][1]) * t; sz += CO[a][2] + (CO[b][2] - CO[a][2]) * t; n++; }
    let x = lo[0] + (i + sx / n) * h, y = lo[1] + (j + sy / n) * h, z = lo[2] + (k + sz / n) * h, g = grad(x, y, z);
    for (let r = 0; r < 2; r++) { const d = Math.max(-h, Math.min(h, f(x, y, z))) * 0.8; x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; g = grad(x, y, z); }
    let occ = 0, occN = 0; for (const [d, w] of [[0.03, 0.4], [0.075, 0.35], [0.15, 0.25]]) { const X = x + g[0] * d, Y = y + g[1] * d, Zz = z + g[2] * d, q = f(X, Y, Zz), o = Math.min(1, Math.max(0, (d - q) / d)); occ += w * o; if (near) occN += w * Math.max(0, Math.min(1, (d - near(X, Y, Zz)) / d) - o); } No.push(occN, dirW ? dirW(x, y, z) : 0);
    const lap = (f(x + e2, y, z) + f(x - e2, y, z) + f(x, y + e2, z) + f(x, y - e2, z) + f(x, y, z + e2) + f(x, y, z - e2) - 6 * f(x, y, z)) / (e2 * e2);
    Ln.push(...lf(x, y, g[2])); cell[id(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(...g); Z.push(...zone(x, y, z, g)); A.push(1 - occ, Math.min(1, Math.max(0, (flat * 0.35 - lap) / (flat * 1.6))), Math.min(1, Math.max(0, (lap - flat * 1.5) / (flat * 2.4))), hw(x, y));
  }
  const quad = (a: number, b: number, d: number, g: number, flip: boolean) => { if (a < 0 || b < 0 || d < 0 || g < 0) return; if (flip) I.push(a, d, b, a, g, d); else I.push(a, b, d, a, d, g); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s0 = V[id(i, j, k)] < 0;
    if (s0 !== V[id(i + 1, j, k)] < 0) quad(cell[id(i, j - 1, k - 1)], cell[id(i, j, k - 1)], cell[id(i, j, k)], cell[id(i, j - 1, k)], !s0);
    if (s0 !== V[id(i, j + 1, k)] < 0) quad(cell[id(i - 1, j, k - 1)], cell[id(i - 1, j, k)], cell[id(i, j, k)], cell[id(i, j, k - 1)], !s0);
    if (s0 !== V[id(i, j, k + 1)] < 0) quad(cell[id(i - 1, j - 1, k)], cell[id(i, j - 1, k)], cell[id(i, j, k)], cell[id(i - 1, j, k)], !s0);
  }
  const G = new THREE.BufferGeometry(), F = (a: number[], k: number) => new THREE.Float32BufferAttribute(a, k);
  G.setAttribute('position', F(P, 3)); G.setAttribute('normal', F(N, 3)); G.setAttribute('zone', F(Z, 4)); G.setAttribute('aux', F(A, 4)); G.setAttribute('line', F(Ln, 3)); if (near || dirW) G.setAttribute('nocc', F(No, 2)); G.setAttribute('rest', G.attributes.position); G.setAttribute('restN', G.attributes.normal); G.setIndex(I);
  return G;
}
/** give a stock geometry the attributes of the coat shader (one zone everywhere) */
const plain = (g: THREE.BufferGeometry, z: [number, number, number, number] = [0, NOZ, NOZ, NOZ]) => { const n = g.attributes.position.count, Z: number[] = [], A: number[] = [], Ln: number[] = []; for (let i = 0; i < n; i++) { Z.push(...z); A.push(1, 0, 0, 0); Ln.push(1, 0, 0); } g.setAttribute('line', new THREE.Float32BufferAttribute(Ln, 3)); g.setAttribute('rest', g.attributes.position); g.setAttribute('restN', g.attributes.normal); g.setAttribute('zone', new THREE.Float32BufferAttribute(Z, 4)); g.setAttribute('aux', new THREE.Float32BufferAttribute(A, 4)); return g; };

// ---------- hair locks ----------
/** one tapered lock: a path, the direction its flat side faces, half width, half thickness, tone 0 dark .. 1 light */
type Lock = {p: V3[]; out: V3; w: number; t: number; tone: number; flow?: number};
function locks(L: Lock[], seg = 11, ring = 8): THREE.BufferGeometry {
  const P: number[] = [], N: number[] = [], U: number[] = [], T: number[] = [], W: number[] = [], I: number[] = [];
  L.forEach((l, q) => { const c = new THREE.CatmullRomCurve3(l.p.map((p) => new THREE.Vector3(...p))), o0 = P.length / 3, uo = ((q * 0.6180339) % 1), out = new THREE.Vector3(...l.out);
    for (let j = 0; j <= seg; j++) { const u = j / seg, C = c.getPoint(u), d = c.getTangent(u), S = new THREE.Vector3().crossVectors(d, out).normalize(), O = new THREE.Vector3().crossVectors(S, d).normalize();
      const k = (0.55 + 0.45 * sm(0, 0.3, u)) * Math.pow(Math.max(0, 1 - Math.pow(u, 2.2)), 0.75) + 0.012, w = l.w * k, t = l.t * k;
      for (let i = 0; i <= ring; i++) { const a = (i / ring) * TAU, x = Math.cos(a), y = Math.sin(a); P.push(C.x + S.x * x * w + O.x * y * t, C.y + S.y * x * w + O.y * y * t, C.z + S.z * x * w + O.z * y * t);
        const n = new THREE.Vector3().addScaledVector(S, x / w).addScaledVector(O, y / t).normalize(); N.push(n.x, n.y, n.z); U.push(uo + 0.5 * (x * 0.5 + 0.5) + (y < 0 ? 0.5 : 0), u); T.push(l.tone); W.push(l.flow ?? 1); } }
    for (let j = 0; j < seg; j++) for (let i = 0; i < ring; i++) { const a = o0 + j * (ring + 1) + i, b = a + 1, d = a + ring + 1, e = d + 1; I.push(a, d, b, b, d, e); } });
  const g = new THREE.BufferGeometry(), F = (a: number[], k: number) => new THREE.Float32BufferAttribute(a, k);
  g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('uv', F(U, 2)); g.setAttribute('tone', F(T, 1)); g.setAttribute('flow', F(W, 1)); g.setIndex(I); return g;
}

// ---------- painted textures (canvas, crisp strokes) ----------
const cv = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', {willReadFrequently: true})!]; };
const tex = (c: HTMLCanvasElement, srgb = false) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
/** a leaf-shaped hair from (x, y) along angle a, wrapped at the tile borders */
const hair = (g: CanvasRenderingContext2D, W: number, H: number, x: number, y: number, L: number, w: number, b: number, a: number) => { const C = Math.cos(a), S = Math.sin(a), Q = (u: number, v: number): [number, number] => [x + u * C - v * S, y + u * S + v * C];
  const ex = x + L * C, ey = y + L * S, m = w * 2 + Math.abs(b) * 2; for (const ox of [0, Math.min(x, ex) < m ? W : 0, Math.max(x, ex) > W - m ? -W : 0].filter((v, i, r) => r.indexOf(v) === i)) for (const oy of [0, Math.min(y, ey) < m ? H : 0, Math.max(y, ey) > H - m ? -H : 0].filter((v, i, r) => r.indexOf(v) === i)) {
    g.save(); g.translate(ox, oy); g.beginPath(); g.moveTo(...Q(0, 0)); g.quadraticCurveTo(...Q(L * 0.3, b - w), ...Q(L, b * 1.7)); g.quadraticCurveTo(...Q(L * 0.42, b + w), ...Q(0, 0)); g.fill(); g.restore(); } };
/** coat hair: 1024 px = one tile, hairs run along +u. R = stroke tone (0.5 = none), G / B = slope of the hair relief along u / v */
function furTex() {
  const N = 1024, [c, g] = cv(N, N), r = rng(41); g.fillStyle = '#808080'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 380; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.17)' : 'rgba(255,255,255,.17)'; hair(g, N, N, r() * N, r() * N, 130 + 130 * r(), 10 + 9 * r(), (r() - 0.5) * 28, (r() - 0.5) * 0.3); }
  for (let i = 0; i < 1900; i++) { g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${(0.3 + 0.42 * r()).toFixed(2)})` : `rgba(255,255,255,${(0.28 + 0.42 * r()).toFixed(2)})`; hair(g, N, N, r() * N, r() * N, 50 + 95 * r(), 2.6 + 3.6 * r(), (r() - 0.5) * 18, (r() - 0.5) * 0.36); }
  const im = g.getImageData(0, 0, N, N), d = im.data, h = new Float32Array(N * N); for (let i = 0; i < N * N; i++) h[i] = d[i * 4];
  const cl = (v: number) => Math.min(255, Math.max(0, v)), q = (x: number, y: number) => h[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; d[i + 1] = cl(128 + (q(x + 2, y) - q(x - 2, y)) * 0.5); d[i + 2] = cl(128 + (q(x, y + 2) - q(x, y - 2)) * 0.5); }
  g.putImageData(im, 0, 0); return tex(c);
}
/** strands of a lock: u across, v along (root 0 -> tip 1) */
function strandTex() { const W = 512, H = 512, [c, g] = cv(W, H), r = rng(97); g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 150; i++) { g.fillStyle = r() < 0.55 ? `rgba(0,0,0,${(0.25 + 0.4 * r()).toFixed(2)})` : `rgba(255,255,255,${(0.22 + 0.4 * r()).toFixed(2)})`; hair(g, W, H, r() * W, r() * H, 260 + 240 * r(), 3 + 8 * r(), (r() - 0.5) * 26, Math.PI / 2 + (r() - 0.5) * 0.06); } return tex(c); }
/** iris: dark ring, streaks, a wide horse pupil, two hard highlights */
function irisTex() { const N = 512, [c, g] = cv(N, N), m = N / 2, r = rng(5); g.fillStyle = '#140a0c'; g.beginPath(); g.arc(m, m, m - 2, 0, 7); g.fill();
  const v = g.createRadialGradient(m, m * 1.25, 20, m, m, m * 0.86); v.addColorStop(0, '#e08a3c'); v.addColorStop(0.45, '#a8541f'); v.addColorStop(0.8, '#5e2a14'); v.addColorStop(1, '#2c120c'); g.fillStyle = v; g.beginPath(); g.arc(m, m, m * 0.85, 0, 7); g.fill();
  for (let i = 0; i < 90; i++) { const a = r() * TAU, r0 = m * (0.4 + 0.12 * r()), r1 = m * (0.62 + 0.22 * r()); g.strokeStyle = r() < 0.5 ? 'rgba(255,190,110,.5)' : 'rgba(40,14,8,.55)'; g.lineWidth = 2 + 4 * r(); g.beginPath(); g.moveTo(m + Math.cos(a) * r0, m + Math.sin(a) * r0); g.lineTo(m + Math.cos(a) * r1, m + Math.sin(a) * r1); g.stroke(); }
  g.fillStyle = '#07040a'; g.beginPath(); g.ellipse(m, m, m * 0.5, m * 0.46, 0, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(m * 0.68, m * 0.58, m * 0.25, m * 0.21, -0.5, 0, 7); g.fill(); g.beginPath(); g.arc(m * 1.34, m * 1.36, m * 0.11, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,214,160,.55)'; g.beginPath(); g.ellipse(m, m * 1.6, m * 0.42, m * 0.12, 0, 0, 7); g.fill(); return tex(c, true); }
/** hoof wall (u = round the hoof, toe at 0.5): coronet band at the top, growth rings, fibres, small window highlights, a dark lower edge */
function hoofTex() { const W = 1024, H = 160, [c, g] = cv(W, H), r = rng(23); g.fillStyle = '#583b3b'; g.fillRect(0, 0, W, H); g.fillStyle = '#8a6a5e'; g.fillRect(0, 0, W, 24); g.fillStyle = '#1a0f14'; g.fillRect(0, 24, W, 6);
  g.fillStyle = '#45292e'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, 104 + 5 * Math.sin((x / W) * TAU * 3) + 5 * r()); g.lineTo(W, H); g.fill();
  for (let i = 0; i < 120; i++) { g.strokeStyle = i % 3 ? 'rgba(20,10,14,.3)' : 'rgba(190,146,132,.28)'; g.lineWidth = 1.5 + 1.5 * r(); const x = r() * W, y = 30 + 70 * r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4 * (r() - 0.5), y + 16 + 44 * r()); g.stroke(); }
  for (let k = 0; k < 4; k++) { const y = 48 + k * 25 + 5 * r(); g.strokeStyle = k % 2 ? 'rgba(20,10,14,.55)' : 'rgba(176,132,120,.45)'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= W; x += 16) { const yy = y + 3 * Math.sin((x / W) * TAU * 3 + k); if (x) g.lineTo(x, yy); else g.moveTo(x, yy); } g.stroke(); }
  g.fillStyle = 'rgba(255,232,218,.5)'; for (const u of [0.17, 0.4, 0.63, 0.86]) { const x = u * W; g.beginPath(); g.moveTo(x, 42); g.lineTo(x + 17, 42); g.lineTo(x + 21, 92); g.lineTo(x + 8, 92); g.fill(); g.fillRect(x + 25, 46, 5, 32); } g.fillStyle = '#1a0f14'; g.fillRect(0, H - 9, W, 9); return tex(c, true); }
/** the sole: horn with radial fibres and the V-shaped frog (toe = right) */
function soleTex() { const N = 256, m = N / 2, [c, g] = cv(N, N), r = rng(29); g.fillStyle = '#7a574e'; g.fillRect(0, 0, N, N); for (let i = 0; i < 150; i++) { const a = r() * TAU, d = 30 + 60 * r(); g.strokeStyle = i % 2 ? 'rgba(40,20,22,.3)' : 'rgba(214,170,150,.28)'; g.lineWidth = 1.5 + 2 * r(); g.beginPath(); g.moveTo(m + d * Math.cos(a), m + d * Math.sin(a)); g.lineTo(m + (d + 26) * Math.cos(a), m + (d + 26) * Math.sin(a)); g.stroke(); }
  g.beginPath(); g.moveTo(m + 34, m); g.quadraticCurveTo(m - 20, m - 16, m - 92, m - 50); g.lineTo(m - 100, m - 14); g.quadraticCurveTo(m - 62, m, m - 100, m + 14); g.lineTo(m - 92, m + 50); g.quadraticCurveTo(m - 20, m + 16, m + 34, m); g.closePath(); g.fillStyle = '#4a2c30'; g.fill(); g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = '#1f0f14'; g.stroke(); g.lineWidth = 5; g.strokeStyle = 'rgba(214,160,146,.45)'; g.beginPath(); g.moveTo(m - 78, m - 30); g.quadraticCurveTo(m - 30, m - 12, m + 6, m - 3); g.stroke(); return tex(c, true); }
/** the horseshoe: steel, a groove with four nails on each side; the lowest strip = plain steel for the rims */
function steelTex() { const W = 1024, H = 128, [c, g] = cv(W, H), r = rng(37); g.fillStyle = '#a9b4c1'; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(60,72,88,.2)'; g.fillRect(r() * W, r() * H * 0.86, 20 + 70 * r(), 2 + 2 * r()); }
  g.fillStyle = '#e6edf4'; g.fillRect(0, 0, W, 9); for (const [x0, x1] of [[0.14, 0.42], [0.58, 0.86]]) { g.fillStyle = '#4c5866'; g.fillRect(x0 * W, 40, (x1 - x0) * W, 34); for (let k = 0; k < 4; k++) { const x = (x0 + (x1 - x0) * (k + 0.5) / 4) * W; g.fillStyle = '#1f1a24'; g.fillRect(x - 17, 38, 34, 38); g.fillStyle = '#eef3f8'; g.fillRect(x - 11, 44, 22, 26); } } g.fillStyle = '#c3cdd8'; g.fillRect(0, H * 0.91, W, H * 0.09); return tex(c, true); }
/** leather strap / panel: grain, darker edges, light stitches along both long edges */
function leatherTex(base: string, edge: string, st: string) { const W = 512, H = 128, [c, g] = cv(W, H), r = rng(61); g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 320; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.13)' : 'rgba(255,210,160,.12)'; g.beginPath(); g.ellipse(r() * W, r() * H, 3 + 9 * r(), 2 + 4 * r(), r() * 3, 0, 7); g.fill(); }
  g.fillStyle = edge; g.fillRect(0, 0, W, 13); g.fillRect(0, H - 13, W, 13); g.fillStyle = 'rgba(255,220,170,.5)'; g.fillRect(0, H * 0.42, W, 7);
  g.strokeStyle = st; g.lineWidth = 6; g.lineCap = 'round'; g.setLineDash([20, 22]); for (const y of [25, H - 25]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.setLineDash([]); return tex(c, true); }
/** knitted wool: rows of V stitches; band = colour of every 5th block of rows (stripes) */
function knitTex(a: string, dark: string, light: string, band?: [string, string, string], nBand = 0) {   /* nBand < 0: stripes of columns */ const N = 512, [c, g] = cv(N, N), nx = 14, ny = 16, w = N / nx, h = N / ny; g.fillStyle = dark; g.fillRect(0, 0, N, N);
  for (let j = -1; j <= ny; j++) for (let i = 0; i < nx; i++) { const alt = !!band && (nBand < 0 ? i < -nBand : ((j + ny) % ny) < nBand), col = alt ? band![0] : a, lt = alt ? band![2] : light; if (alt) { g.fillStyle = band![1]; g.fillRect(i * w, j * h, w, h); }
    for (const s of [-1, 1]) { g.save(); g.translate((i + 0.5 + s * 0.24) * w, (j + 0.5) * h); g.rotate(s * 0.5); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, w * 0.225, h * 0.72, 0, 0, 7); g.fill(); g.fillStyle = lt; g.beginPath(); g.ellipse(-w * 0.05, -h * 0.06, w * 0.07, h * 0.42, 0, 0, 7); g.fill(); g.restore(); } } return tex(c, true); }
/** racing saddle cloth: piping, stitches, weave, a white disc with the start number */
function clothTex(base: string, num: string) { const W = 1024, H = 512, [c, g] = cv(W, H); g.fillStyle = base; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.10)'; for (let x = -H; x < W; x += 34) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 14, 0); g.lineTo(x + 14 + H, H); g.lineTo(x + H, H); g.fill(); } g.fillStyle = 'rgba(0,0,0,.12)'; for (let x = 0; x < W + H; x += 34) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 9, 0); g.lineTo(x + 9 - H, H); g.lineTo(x - H, H); g.fill(); }
  for (const [y0, y1] of [[0, 34], [H - 34, H]]) { g.fillStyle = '#ffd23a'; g.fillRect(0, y0, W, y1 - y0); g.fillStyle = '#b87a10'; g.fillRect(0, y0 === 0 ? 34 : y0 - 6, W, 6); } for (const x of [0, W - 34]) { g.fillStyle = '#ffd23a'; g.fillRect(x, 0, 34, H); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.setLineDash([22, 18]); g.strokeRect(56, 56, W - 112, H - 112); g.setLineDash([]);
  if (num) for (const [x, a] of [[W * 0.2, Math.PI / 2], [W * 0.8, -Math.PI / 2]]) { g.save(); g.translate(x, H * 0.775); g.scale(0.47, 0.44); g.rotate(a); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#15101c'; g.stroke(); g.fillStyle = '#15101c'; g.font = '900 178px "Archivo Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 0, 12); g.restore(); } return tex(c, true); }
/** sunglass lens: a dark gradient, a horizon, two hard glints */
function lensTex() { const N = 256, [c, g] = cv(N, N), v = g.createLinearGradient(0, 0, 0, N); v.addColorStop(0, '#1b1030'); v.addColorStop(0.45, '#3b2a78'); v.addColorStop(0.62, '#8a3f86'); v.addColorStop(0.78, '#ff8a4a'); v.addColorStop(1, '#ffd27a'); g.fillStyle = v; g.fillRect(0, 0, N, N);
  g.fillStyle = 'rgba(20,10,30,.55)'; g.fillRect(0, N * 0.6, N, 5); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.moveTo(52, 28); g.lineTo(96, 28); g.lineTo(40, 168); g.lineTo(8, 168); g.fill(); g.beginPath(); g.moveTo(116, 28); g.lineTo(132, 28); g.lineTo(74, 168); g.lineTo(60, 168); g.fill(); return tex(c, true); }

// ---------- materials ----------
/** stepped toon ramp (4 flat tones with short, clean transitions): the coat reads as painted planes instead of an airbrush gradient */
const RAMP = (() => { const N = 256, d = new Uint8Array(N * 4); for (let i = 0; i < N; i++) { const x = i / (N - 1), v = 0.3 + 0.24 * sm(0.36, 0.4, x) + 0.27 * sm(0.55, 0.59, x) + 0.19 * sm(0.79, 0.83, x), b = Math.round(255 * v); d.set([b, b, b, 255], i * 4); }
  const t = new THREE.DataTexture(d, N, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
/** clean shadow edge: 12 fixed taps + a steep curve, instead of the engine's 5 noisy taps (those left dots all over the socks) */
const SHADOW = /* glsl */ `
#if defined( USE_SHADOWMAP ) && defined( SHADOWMAP_TYPE_PCF )
float hShadow(sampler2DShadow sm, vec2 sz, float si, float bias, float rad, vec4 c) { c.xyz /= c.w; c.z += bias;
  if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0) return 1.0;
  vec2 r = max(rad * 0.6, 1.5) / sz; float s = 0.0;
  for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, q = sqrt((float(i) + 0.5) / 12.0); s += texture(sm, vec3(c.xy + vec2(cos(a), sin(a)) * q * r, c.z)); }
  return mix(1.0, smoothstep(0.3, 0.7, s / 12.0), si); }
#endif
`;
const crispShadow = (fs: string) => fs.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + SHADOW).replace(/(?:getShadow|softShadow)\( (directional|spot)ShadowMap\[ i \]/g, 'hShadow( $1ShadowMap[ i ]');
type U = Record<string, THREE.IUniform>;
/** hook more code into a look material (keeps the look's own patch) */
function hook<T extends THREE.Material>(m: T, key: string, u: U, fn: (sh: {vertexShader: string; fragmentShader: string}) => void): T { const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); Object.assign(sh.uniforms, u); fn(sh); }; m.customProgramCacheKey = () => key; return m; }
const col = (c: string) => new THREE.Color(c);
type Pal = {coat: string; deep: string; lite: string; belly: string; white: string; muz: string; muzD: string; inn: string; ink: string; h0: string; h1: string; h2: string};
const PAL: Record<'brown' | 'white', Pal> = {
  brown: {coat: '#935b3b', deep: '#54301f', lite: '#b67a4e', belly: '#d2a67c', white: '#f4e8d6', muz: '#dfc1a3', muzD: '#a5765f', inn: '#33131b', ink: '#2a130f', h0: '#23130f', h1: '#4c2a1d', h2: '#93603f'},
  white: {coat: '#ece4d6', deep: '#a89a92', lite: '#fbf6ec', belly: '#fff7ea', white: '#ffffff', muz: '#eec0aa', muzD: '#b98a80', inn: '#33131b', ink: '#5a4438', h0: '#8a7048', h1: '#cbb283', h2: '#f2e2ba'},
};
const FUR_V = 'attribute vec4 zone; attribute vec4 aux; attribute vec3 line; attribute vec2 nocc; attribute vec3 rest; attribute vec3 restN; varying vec3 vBN; varying vec3 vLine; varying vec2 vNocc; varying vec4 vZone; varying vec4 vAux; varying vec3 vOP; varying vec3 vON;\n';
const FUR_F = /* glsl */ `
varying vec4 vZone; varying vec4 vAux; varying vec3 vLine; varying vec2 vNocc; varying vec3 vBN; uniform vec2 furDir2; varying vec3 vOP; varying vec3 vON; uniform float hLeg;
uniform sampler2D furT; uniform vec3 furDir; uniform vec4 furK; uniform mat3 normalMatrix;
uniform vec3 cCoat, cDeep, cLite, cBelly, cWhite, cMuz, cMuzD, cIn, cInk;
float hTri(float x) { return abs(fract(x) - 0.5) * 2.0; }
float hAA(float x) { float w = fwidth(x) * 0.8 + 1e-5; return smoothstep(-w, w, x); }
`;
// furDir.xy = the way the hair lies on the side of the part, z = tiles per metre; furK = stroke strength, relief, hairy border (m), contact shade
const FUR_BODY = /* glsl */ `
  vec3 hN = normalize(vON), hW = pow(abs(hN), vec3(6.0)); hW /= (hW.x + hW.y + hW.z);
  vec2 hd = furDir.xy, hq = vOP.xy + 0.016 * vec2(sin(vOP.y * 13.0 + vOP.x * 5.0), sin(vOP.x * 11.0 - vOP.y * 4.0));
  float hs = hd.x < 0.0 ? -1.0 : 1.0;
  vec2 uS = vec2(dot(hq, hd), dot(hq, vec2(-hd.y, hd.x))) * furDir.z; vec3 tS = texture2D(furT, uS).rgb - 0.5;
  #ifdef HORSE_DUAL
  { vec2 h2 = furDir2, u2 = vec2(dot(hq, h2), dot(hq, vec2(-h2.y, h2.x))) * furDir.z + 0.23; vec3 t2 = texture2D(furT, u2).rgb - 0.5; if (vNocc.y + tS.r * 0.9 > 0.5) { hd = h2; uS = u2; tS = t2; } }
  #endif
  vec2 uF = vec2(-vOP.y + 0.012 * sin(vOP.z * 17.0), vOP.z + 0.012 * sin(vOP.y * 14.0)) * furDir.z + 0.37;
  vec2 uT = vec2(vOP.x * hs, vOP.z + 0.012 * sin(vOP.x * 13.0)) * furDir.z + 0.71;
  vec3 tF = texture2D(furT, uF).rgb - 0.5, tT = texture2D(furT, uT).rgb - 0.5;
  float hTone = tS.r * hW.z + tF.r * hW.x + tT.r * hW.y;
  vec3 hG = (tS.g * vec3(hd, 0.0) + tS.b * vec3(-hd.y, hd.x, 0.0)) * hW.z + (tF.g * vec3(0.0, -1.0, 0.0) + tF.b * vec3(0.0, 0.0, 1.0)) * hW.x + (tT.g * vec3(hs, 0.0, 0.0) + tT.b * vec3(0.0, 0.0, 1.0)) * hW.y;
  vec2 uB = hW.z > 0.45 ? uS : (hW.x > hW.y ? uF : uT);
  float hJ = (hTri(uB.y * 8.0 + hTone * 0.5) * 0.6 + hTri(uB.y * 21.0 + 0.3) * 0.4 - 0.5) * furK.z;
  float hUp = smoothstep(0.075, 0.115, hTone), hDn = smoothstep(0.075, 0.115, -hTone), hb = vZone.x + hTone * 0.7 + hJ * 4.0;
  vec3 hc = mix(cCoat, mix(cCoat, cDeep, 0.5), hAA(-0.72 - hb)); hc = mix(hc, cLite, hAA(hb - 0.5)); hc = mix(hc, cBelly, hAA(hb - 0.95));
  hc *= 1.0 + furK.x * (hUp * 0.3 - hDn * 0.34);
  vec3 hw = cWhite * (1.0 + furK.x * (hUp * 0.05 - hDn * 0.25)); hc = mix(hc, hw, hAA(vZone.y + hJ));
  vec3 hz = cMuz;
  #ifndef HORSE_DUAL
  if (vNocc.y > 0.5) { float hF = hN.y * 0.75 + hN.x * 0.3 + hTone * 0.55 + hJ * 4.0; hz = mix(hz, hz * vec3(0.9, 0.79, 0.74), hAA(-0.16 - hF)); hz = mix(hz, hz * vec3(1.07, 1.09, 1.1), hAA(hF - 0.6)); }
  #endif
  hz *= 1.0 + furK.x * (hUp * 0.07 - hDn * 0.3); hz = mix(hz, cMuzD, hAA(vZone.w + 0.0105 + hTone * 0.006)); hc = mix(hc, hz, hAA(vZone.z + hJ * 0.7));
  float hA = clamp(vAux.x - vNocc.x * hLeg + hTone * 0.2, 0.0, 1.0); vec3 hOc = mix(vec3(1.0), vec3(0.46, 0.33, 0.4), furK.w); hc *= mix(hOc, vec3(1.0), 0.45 * hAA(hA - 0.42) + 0.3 * hAA(hA - 0.62) + 0.25 * smoothstep(0.55, 0.95, hA));
  hc *= 1.0 - 0.16 * smoothstep(0.2, 0.9, vAux.y) + 0.1 * smoothstep(0.25, 0.9, vAux.z);
  float hCr = vLine.y * 8.0 * vLine.z * (1.0 + hTone * 1.6) - vLine.x; hc = mix(hc, hc * vec3(0.66, 0.55, 0.56), hAA(hCr) * step(0.0, vLine.x) * step(0.0004, vLine.y));
  hc = mix(hc, cInk, hAA(vLine.y * (1.0 + hTone * 1.2) - abs(vLine.x + hTone * 0.003)) * step(0.0004, vLine.y));
  hc = mix(hc, cIn, hAA(vZone.w));
  #ifndef HORSE_DUAL
  if (vNocc.y > 0.5) { vec3 hInk = mix(cMuzD, cInk, 0.55); float az = abs(vOP.z);
    float q1 = 0.0018 * smoothstep(-0.0895, -0.0865, vOP.y) * smoothstep(-0.05, -0.07, vOP.y); hc = mix(hc, hInk, hAA(q1 - az) * step(0.35, hN.x) * step(0.0002, q1));
    for (int i = 0; i < 3; i++) { float k = float(i), W = 0.043 - 0.007 * k, q = vOP.x - (0.318 + 0.024 * k) + 5.0 * az * az, w = 0.0019 * (1.0 - az * az / (W * W)) + hTone * 0.0012; hc = mix(hc, mix(cMuzD, cInk, 0.25), hAA(w - abs(q)) * step(az, W) * step(0.25, hN.y)); }
    float hl = vOP.y + 0.0985 - 0.0115 * exp(-az * az / 0.00013), hlw = min(1.7 * fwidth(vOP.y), 0.0023) * smoothstep(0.092, 0.06, az); hc = mix(hc, cInk, hAA(hlw - abs(hl)) * step(0.36, vOP.x) * step(0.12, hN.x)); }
  #endif
  diffuseColor.rgb = hc;
`;
/** strength of the legs' contact shade on the body (0 = sitting: the front legs moved away) */
const LEGK = {value: 1};
let FURT: THREE.Texture | null = null, STR: THREE.Texture | null = null;
function furMat(P: Pal, dir: [number, number], k: [number, number, number, number], tiles = 2.2, gloss = 0.4, dir2?: [number, number]) {
  const L = Math.hypot(...dir), u: U = {furT: {value: (FURT ??= furTex())}, furDir: {value: new THREE.Vector3(dir[0] / L, dir[1] / L, tiles)}, furK: {value: new THREE.Vector4(...k)},
    cCoat: {value: col(P.coat)}, cDeep: {value: col(P.deep)}, cLite: {value: col(P.lite)}, cBelly: {value: col(P.belly)}, cWhite: {value: col(P.white)}, cMuz: {value: col(P.muz)}, cMuzD: {value: col(P.muzD)}, cIn: {value: col(P.inn)}, cInk: {value: col(P.ink)}, hLeg: LEGK, furDir2: {value: new THREE.Vector2(...(dir2 ?? [0, -1])).normalize()}};
  const m = lookToon({color: '#ffffff'}, gloss); m.gradientMap = RAMP;
  return hook(m, 'horsefur2' + (dir2 ? 'd' : ''), u, (sh) => { if (dir2) sh.fragmentShader = '#define HORSE_DUAL\n' + sh.fragmentShader; sh.vertexShader = FUR_V + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vZone = zone; vAux = aux; vLine = line; vNocc = nocc; vOP = rest; vON = restN; vBN = normal;');
    sh.fragmentShader = crispShadow(FUR_F + sh.fragmentShader).replace('#include <color_fragment>', '#include <color_fragment>\n' + FUR_BODY).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal = normalize(normalMatrix * (normalize(vBN) + normalize(hN - furK.y * hG) - hN));').replace('premSpec * premGloss', 'premSpec * premGloss * (diffuseColor.rgb * 1.9 + 0.1) * smoothstep(-0.06, 0.08, hTone)'); });
}
/** wind on the locks: x = streaming back (m at the tip), y = time (rad), z = idle sway */
const WIND = {value: new THREE.Vector3()};
const WIND_V = /* glsl */ `
  { float wk = uv.y * uv.y * flow; transformed += vec3(-1.0, 0.32, 0.0) * hWind.x * wk * (0.8 + 0.4 * sin(hWind.y + tone * 9.0 + uv.y * 4.0))
      + vec3(0.016 * sin(hWind.y * 0.7 + tone * 11.0), 0.0, 0.026 * sin(hWind.y * 0.9 + tone * 7.0 + uv.y * 3.0)) * wk * hWind.z; }`;
function hairMat(P: {h0: string; h1: string; h2: string}, root = 0.5) {
  const u: U = {strT: {value: (STR ??= strandTex())}, hWind: WIND, cH0: {value: col(P.h0)}, cH1: {value: col(P.h1)}, cH2: {value: col(P.h2)}, hRoot: {value: root}}, m = lookToon({color: '#ffffff'}, 0.45); m.gradientMap = RAMP;
  return hook(m, 'horsehair2', u, (sh) => { sh.vertexShader = 'attribute float tone; attribute float flow; uniform vec3 hWind; varying vec2 vHUv; varying float vTone;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vHUv = uv; vTone = tone;' + WIND_V);
    sh.fragmentShader = crispShadow('varying vec2 vHUv; varying float vTone; uniform sampler2D strT; uniform vec3 cH0, cH1, cH2; uniform float hRoot;\n' + sh.fragmentShader).replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
  float hS = texture2D(strT, vHUv * vec2(1.0, 0.8)).r - 0.5; vec3 hc = mix(cH0, cH1, smoothstep(0.1, 0.6, vTone + hS * 0.9)); hc = mix(hc, cH2, smoothstep(0.62, 0.72, vTone * 0.75 + hS * 1.5));
  hc = mix(hc, cH0 * 0.7, smoothstep(0.12, 0.17, -hS) * 0.75); hc *= mix(hRoot, 1.0, smoothstep(0.0, 0.28, vHUv.y + hS * 0.12)); diffuseColor.rgb = hc;`).replace('premSpec * premGloss', 'premSpec * premGloss * (diffuseColor.rgb * 2.6 + 0.03) * smoothstep(-0.1, 0.1, hS)'); });
}
/** ink hull: back faces pushed out by a constant number of pixels (1080 x 1920), a little thinner far away. wind = follow the locks */
function hullMat(px: number, wind = false, bias = 0.0003) {
  const m = new THREE.MeshBasicMaterial({color: col('#170a0e'), side: THREE.BackSide});
  m.onBeforeCompile = (sh) => { sh.uniforms.hPx = {value: px}; if (wind) sh.uniforms.hWind = WIND;
    sh.vertexShader = 'uniform float hPx; attribute vec4 aux;\n' + (wind ? 'attribute float tone; attribute float flow; uniform vec3 hWind;\n' : '') + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + (wind ? WIND_V : '')).replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 hn = projectionMatrix * vec4(normalMatrix * normal, 0.0); vec2 hp = hn.xy * vec2(1080.0, 1920.0); float hl = length(hp); float hw = hPx * aux.w * smoothstep(0.25, 0.72, length(normalize(normalMatrix * normal).xy)) * mix(1.0, 0.6, smoothstep(3.5, 13.0, gl_Position.w));
    if (hl > 1e-6) gl_Position.xy += hp / hl * hw * 2.0 / vec2(1080.0, 1920.0) * gl_Position.w;${wind || !bias ? '' : ` gl_Position.z += ${bias} * gl_Position.w;`} }`); };
  m.customProgramCacheKey = () => 'horsehull' + (wind ? 'w' : '') + bias; return m;
}

// ---------- the parts ----------
const PIV = {rump: [-0.4, 0.92] as [number, number], neck: [0.42, 1.03] as [number, number], head: [0.24, 0.5] as [number, number], jaw: [0.05, -0.06] as [number, number], front: [0.33, 0.75, 0.145] as V3, hind: [-0.4, 0.75, 0.15] as V3, tail: [-0.62, 1.07] as [number, number]};
const UP = 0.32;   // upper leg length (knee pivot)
type Parts = Record<'body' | 'torsoH' | 'head' | 'jaw' | 'upF' | 'loF' | 'upH' | 'loH' | 'mane' | 'fore' | 'tail' | 'ear' | 'feather' | 'dots' | 'lash' | 'brow' | 'shutH' | 'shutC' | 'flap' | 'tooth' | 'rib' | 'ribW' | 'noseband' | 'cheekL' | 'browband' | 'cloth' | 'girth' | 'seat', THREE.BufferGeometry>;
/** straight line through the neck: t 0 (withers) .. 1 (poll) in neck space */
const NP = (t: number): [number, number] => t < 0.52 ? [-0.02 + 0.15 * t / 0.52, -0.03 + 0.29 * t / 0.52] : [0.13 + 0.11 * (t - 0.52) / 0.48, 0.26 + 0.24 * (t - 0.52) / 0.48];
/** radii of the eyelid (m, before the eye's own scale) */
const LID: V3 = [0.068, 0.095, 0.081];
let CACHE: Parts | null = null;
function parts(): Parts {
  if (CACHE) return CACHE;
  const upF: Sdf = uni(0.035, cap([0, 0.03, 0], [0.004, -0.285, 0], 0.118, 0.052), ell([0.03, -0.09, 0.012], [0.068, 0.13, 0.078]), ell([-0.045, -0.07, 0], [0.06, 0.11, 0.075]), ell([0.012, -0.32, 0], [0.055, 0.046, 0.054]));
  const upH: Sdf = uni(0.035, cap([0.012, 0.03, 0], [-0.026, -0.285, 0], 0.128, 0.05), ell([0.045, -0.085, 0.01], [0.064, 0.13, 0.078]), ell([-0.045, -0.1, 0], [0.07, 0.13, 0.076]), ell([-0.026, -0.322, 0], [0.054, 0.046, 0.05]));
  const loF: Sdf = uni(0.016, cap([0.012, 0.0, 0], [0.015, -0.27, 0], 0.049, 0.037), cap([-0.024, -0.02, 0], [-0.022, -0.27, 0], 0.028, 0.026), ell([0.002, -0.298, 0], [0.057, 0.042, 0.053]), ell([0.018, -0.345, 0], [0.051, 0.03, 0.05]));
  const loH: Sdf = uni(0.016, cap([-0.026, 0.0, 0], [0.012, -0.27, 0], 0.047, 0.037), cap([-0.066, 0.014, 0], [-0.026, -0.27, 0], 0.026, 0.026), ell([0.002, -0.298, 0], [0.057, 0.042, 0.053]), ell([0.018, -0.345, 0], [0.051, 0.03, 0.05]));
  const legsN: Sdf = (x, y, z) => { const a = Math.abs(z); return Math.min(upF(x - PIV.front[0], y - PIV.front[1], a - PIV.front[2]), upH(x - PIV.hind[0], y - PIV.hind[1], a - PIV.hind[2])); };
  const base = uni(0.11, cap([-0.3, 0.92, 0], [0.26, 0.9, 0], 0.252, 0.246), ell([-0.02, 0.86, 0], [0.4, 0.24, 0.256]), sph(0.36, 0.94, 0, 0.238), sph(0.47, 0.9, 0, 0.158), ell([-0.4, 0.97, 0], [0.266, 0.256, 0.25]),
    mir(ell([0.34, 0.82, 0.13], [0.14, 0.215, 0.108])), mir(ell([-0.4, 0.82, 0.135], [0.178, 0.245, 0.125])), sph(0.28, 1.1, 0, 0.112));
  // muscles: shoulder blade, point of the shoulder, triceps, chest, barrel, point of the hip, croup, thigh, stifle, tail head
  const musc = uni(0.034, base, mir(ell([0.265, 0.975, 0.196], [0.07, 0.17, 0.07], 0.36)), mir(ell([0.405, 0.862, 0.162], [0.07, 0.118, 0.074], -0.3)), mir(ell([0.2, 0.845, 0.206], [0.09, 0.09, 0.062], 0.5)), mir(ell([0.508, 0.85, 0.072], [0.072, 0.105, 0.078])),
    mir(ell([-0.04, 0.9, 0.196], [0.19, 0.17, 0.078])), mir(ell([-0.225, 1.085, 0.165], [0.05, 0.045, 0.045])), mir(ell([-0.41, 1.075, 0.135], [0.2, 0.128, 0.112], 0.22)), mir(ell([-0.5, 0.87, 0.165], [0.1, 0.195, 0.1], -0.22)), mir(ell([-0.292, 0.83, 0.196], [0.085, 0.13, 0.076], 0.35)), sph(-0.6, 1.07, 0, 0.068));
  const torsoF = sub(0.05, musc, mir(ell([-0.185, 0.985, 0.305], [0.05, 0.1, 0.05])));
  const neckBase = uni(0.08, cap([-0.02, -0.03, 0], [0.13, 0.26, 0], 0.182, 0.143), cap([0.13, 0.26, 0], [0.24, 0.5, 0], 0.143, 0.12));
  // neck: the long upper muscle, the lower one, the groove between them, the windpipe
  const neckF = uni(0.032, neckBase, mir(ell([0.045, 0.27, 0.088], [0.06, 0.215, 0.058], -0.46)), mir(ell([0.155, 0.17, 0.098], [0.045, 0.23, 0.05], -0.42)), cap([0.12, 0.02, 0], [0.29, 0.4, 0], 0.045, 0.056));
  const nostril = mir(ell([0.497, 0.022, 0.06], [0.034, 0.031, 0.017], 0.35));
  const headF = sub(0.012, uni(0.022, uni(0.075, ell([0.06, 0.075, 0], [0.168, 0.155, 0.134]), mir(ell([0.08, 0.0, 0.045], [0.125, 0.125, 0.082])), cap([0.1, 0.065, 0], [0.34, 0.0, 0], 0.11, 0.086), ell([0.39, -0.02, 0], [0.124, 0.096, 0.11]), sph(-0.02, -0.03, 0, 0.124), mir(ell([0.14, 0.17, 0.085], [0.07, 0.058, 0.056]))),
    mir(ell([0.03, -0.018, 0.076], [0.104, 0.115, 0.056])), mir(cap([0.13, 0.062, 0.112], [0.27, 0.038, 0.082], 0.02, 0.014)), cap([0.16, 0.152, 0], [0.37, 0.072, 0], 0.03, 0.026), mir(ell([0.462, 0.022, 0.054], [0.048, 0.046, 0.04], 0.3)), mir(ell([0.415, -0.085, 0.045], [0.07, 0.034, 0.055]))), nostril);
  const jawF = uni(0.022, uni(0.06, cap([0.03, -0.02, 0], [0.29, -0.04, 0], 0.062, 0.058), ell([0.315, -0.045, 0], [0.076, 0.05, 0.072])), mir(ell([0.335, -0.032, 0.03], [0.05, 0.034, 0.044])), sph(0.315, -0.084, 0, 0.034));
  const body: Zone = (x, y, z, n) => { const leg = Math.max(sm(0.2, 0.08, Math.abs(x - 0.33)), sm(0.22, 0.08, Math.abs(x + 0.4))) * sm(0.05, 0.13, Math.abs(z)); return [(0.86 - y) * 1.7 - n[1] * 0.85 + 0.35 * sm(0.42, 0.55, x) * sm(0.95, 0.8, y) - 1.0 * leg * sm(0.86, 0.72, y), NOZ, NOZ, NOZ]; };
  const LINES: Line[] = [{p: [[0.24, 0.735], [0.158, 0.8], [0.122, 0.91], [0.15, 1.02], [0.21, 1.11]], w: 0.0056}, {p: [[0.42, 0.765], [0.452, 0.85], [0.42, 0.95], [0.35, 1.05]], w: 0.0044}, {p: [[-0.3, 0.68], [-0.232, 0.76], [-0.2, 0.87], [-0.228, 1.0]], w: 0.0056},
    {p: [[-0.4, 0.675], [-0.475, 0.77], [-0.512, 0.89], [-0.5, 1.01]], w: 0.0044}, {p: [[-0.1, 0.79], [-0.132, 0.865], [-0.128, 0.94]], w: 0.0024, sh: 0.7}, {p: [[-0.035, 0.775], [-0.066, 0.855], [-0.06, 0.935]], w: 0.0026, sh: 0.7}, {p: [[0.03, 0.765], [0.0, 0.845], [0.006, 0.92]], w: 0.0024, sh: 0.7}];
  const neckZ: Zone = (x, y, z, n) => { const s = (x - 0.24) * 0.89 - (y - 0.5) * 0.46; return [-0.25 + (3.2 * (s - 0.03) + 0.3 * n[0]) * sm(-0.02, 0.2, y), NOZ, NOZ, NOZ]; };   // darker crest, lighter throat
  const nkB = at(neckF, PIV.neck[0], PIV.neck[1], 0), bodyF = uni(0.1, torsoF, nkB), onNk: Sdf = (x, y, z) => sm(-0.045, 0.045, torsoF(x, y, z) - nkB(x, y, z));
  const bodyZ: Zone = (x, y, z, n) => { const k = onNk(x, y, z), a = body(x, y, z, n)[0], b = neckZ(x - PIV.neck[0], y - PIV.neck[1], z, n)[0]; return [a + (b - a) * k, NOZ, NOZ, NOZ]; };
  const nosF = nostril;
  const headZ: Zone = (x, y, z, n) => { const w = 0.024 + 0.034 * Math.exp(-Math.pow((x - 0.115) / 0.055, 2)) + 0.02 * sm(0.26, 0.36, x);
    return [-0.15 - 0.55 * n[1] + (x < 0.02 ? -0.35 : 0) + 0.9 * sm(0.0, -0.1, y), Math.min(w - Math.abs(z), (n[1] - 0.12) * 0.12, x - 0.035), x + 0.12 * y - 0.292 - 0.012 * Math.cos(z * 40), Math.max(0.006 - nosF(x, y, z), Math.min((-n[1] - 0.8) * 0.1, 0.066 - Math.abs(z), x - 0.12, 0.452 - x))]; };
  const jawZ: Zone = (x, y, z, n) => [0.7, NOZ, x - 0.225 - 0.012 * Math.cos(z * 50), Math.min((n[1] - 0.72) * 0.12, 0.056 - Math.abs(z), 0.36 - x)];
  const legU: Zone = (x, y, z, n) => [-0.15 - 0.75 * sm(-0.22, -0.33, y) + 0.3 * sm(0.0, 0.12, y), NOZ, NOZ, NOZ], legL: Zone = (x, y) => [-0.95 + 0.5 * sm(-0.02, -0.12, y), -0.125 - y, NOZ, NOZ];

  // ---- hair ----
  const rnd = rng(1234), R = (a: number, b: number) => a + (b - a) * rnd(), nr = (t: number) => t < 0.52 ? 0.198 - 0.048 * t / 0.52 : 0.15 - 0.022 * (t - 0.52) / 0.48;
  /** a point on the neck: t along it, angle a from the crest (0) round to the side (pi / 2), off = distance from the skin */
  const onNeck = (t: number, a: number, sd: number, off: number): V3 => { const [x, y] = NP(Math.max(-0.12, Math.min(1.05, t))), r = nr(Math.min(1, Math.max(0, t))) + off; return [x - 0.89 * r * Math.cos(a), y + 0.46 * r * Math.cos(a), sd * r * Math.sin(a) * 0.97]; };
  const TN = [0.08, 0.5, 0.15, 0.95, 0.42, 0.12, 0.6], tn = () => TN[Math.floor(rnd() * TN.length)];
  const maneL: Lock[] = [];
  for (const sd of [1, -1]) for (let i = 0; i < 17; i++) { const t0 = 0.05 + i * 0.0595 + R(-0.012, 0.012), a1 = R(1.45, 1.95), dr = R(0.15, 0.22);
    maneL.push({p: [onNeck(t0 + 0.02, 0.0, sd, -0.012), onNeck(t0 + 0.02, 0.36, sd, 0.034), onNeck(t0 - dr * 0.25, a1 * 0.52, sd, 0.034), onNeck(t0 - dr * 0.7, a1 * 0.8, sd, 0.02), onNeck(t0 - dr, a1, sd, R(0.03, 0.05))], out: [-0.1, 0.05, sd], w: R(0.034, 0.045), t: R(0.015, 0.019), tone: tn(), flow: 0.8}); }
  for (let i = 0; i < 17; i++) { const t0 = 0.1 + i * 0.058, sd = i % 2 ? 1 : -1; maneL.push({p: [onNeck(t0 + 0.05, 0, 1, -0.024), onNeck(t0 + 0.02, 0.1, sd, 0.036), onNeck(t0 - 0.045, 0.26, sd, 0.044), onNeck(t0 - 0.115, 0.42, sd, R(0.03, 0.05))], out: [-0.89, 0.46, sd * 0.35], w: R(0.034, 0.042), t: 0.017, tone: tn(), flow: 0.7}); }
  const topY = (x: number, z: number) => { let y = 0.36; while (y > -0.1 && headF(x, y, z) > 0.002) y -= Math.max(0.0015, headF(x, y, z) * 0.7); return y; };
  const foreL: Lock[] = []; for (let i = 0; i < 11; i++) { const z0 = (i / 10 - 0.5) * 0.1, L = R(0.19, 0.25) * (1 - Math.abs(z0) * 4), sp = R(0.0, 0.035) * Math.sign(z0 || 1), lift = 0.02 + 0.012 * (i % 3), q = (u: number, k: number): V3 => { const x = -0.05 + L * u, z = z0 * (1 + 0.25 * u) + sp * u * u; return [x, topY(Math.max(-0.02, x), z) + k, z]; };
    foreL.push({p: [q(0, 0.0), q(0.25, lift + 0.018), q(0.55, lift + 0.006), q(0.8, lift - 0.004), q(1, 0.018)], out: [0.25, 1, z0 * 4], w: R(0.023, 0.03), t: 0.014, tone: tn(), flow: 0.45}); }
  const tailL: Lock[] = []; for (let i = 0; i < 30; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 30), dx = Math.cos(a) * r, dz = Math.sin(a) * r, L = R(0.8, 1.08), c = R(-0.025, 0.025);
    tailL.push({p: [[0.015, 0.004 + 0.02 * dx, 0.02 * dz], [-0.07 + 0.02 * dx, 0.012 + 0.012 * dx, 0.034 * dz], [-0.15 + 0.04 * dx, -0.1, 0.06 * dz], [-0.178 + 0.062 * dx, -0.27 * L, 0.08 * dz + c * 0.5], [-0.155 + 0.066 * dx, -0.45 * L, 0.074 * dz + c], [-0.095 + 0.055 * dx + R(-0.02, 0.02), -0.64 * L, 0.045 * dz + c * 1.6]], out: [dx - 0.35, 0.1, dz], w: R(0.034, 0.047), t: R(0.017, 0.023), tone: tn(), flow: 1}); }
  // a skirt of overlapping locks all round the fetlock, longer behind, ending on the hoof
  const feaL: Lock[] = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU + R(-0.05, 0.05), C = Math.cos(a), S = Math.sin(a), back = 0.5 - 0.5 * C, L = 0.055 + 0.042 * back + R(-0.006, 0.008), q = (r: number, u: number): V3 => [0.004 + C * r, -0.292 - L * u, S * r * 0.94]; feaL.push({p: [q(0.047, -0.25), q(0.063, 0.2), q(0.075 + 0.006 * back, 0.65), q(0.08 + 0.012 * back, 1)], out: [C, 0.2, S], w: R(0.0135, 0.0175), t: 0.0085, tone: tn(), flow: 0.05}); }
  const ruffL: Lock[] = []; for (const [n, r0, y0, len, ph] of [[24, 0.15, -0.045, 0.115, 0], [20, 0.146, -0.022, 0.085, 0.5]]) for (let i = 0; i < n; i++) { const a = ((i + ph) / n) * TAU + R(-0.04, 0.04), C = Math.cos(a), S = Math.sin(a), L = len * R(0.88, 1.15), q = (r: number, y: number): V3 => [C * r, y, S * r * 0.97]; ruffL.push({p: [q(r0, y0), q(r0 + 0.05, y0 - 0.01), q(r0 + 0.068, y0 - L * 0.5), q(r0 + 0.062 + R(-0.004, 0.012), y0 - L)], out: [C, 0.45, S], w: R(0.026, 0.033), t: 0.015, tone: tn(), flow: 0.05}); }
  // eye pieces on the lid (an ellipsoid LID): lashes in unit space of the lid (its rim = the circle y = 0), brows and closed eyes in metres
  const lashL: Lock[] = []; for (let i = 0; i < 3; i++) { const a = 0.5 + i * 0.32, C = Math.cos(a), S = Math.sin(a), q = (k: number, y: number): V3 => [C * k, y, S * k]; lashL.push({p: [q(0.98, 0.0), q(1.1, 0.03), q(1.2, 0.12), q(1.26 + 0.03 * i, 0.27)], out: [0, 1, 0], w: 0.062, t: 0.045, tone: 0, flow: 0}); }
  const lidX = (y: number, z: number) => LID[0] * Math.sqrt(Math.max(0.02, 1 - (y / LID[1]) ** 2 - (z / LID[2]) ** 2)), onLid = (y: number, z: number, k: number): V3 => [lidX(y, z) + k, y, z];
  const browL: Lock[] = [{p: [[0.034, -0.012, -0.052], [0.045, 0.004, -0.022], [0.044, 0.006, 0.016], [0.026, -0.012, 0.062]], out: [1, 0.7, 0], w: 0.0135, t: 0.009, tone: 0.1, flow: 0}, {p: [[0.033, -0.002, -0.038], [0.039, 0.013, -0.01], [0.036, 0.013, 0.022], [0.021, 0.0, 0.057]], out: [1, 0.7, 0], w: 0.0105, t: 0.008, tone: 0.5, flow: 0}];
  const shut = (c: number, k: number): Lock[] => [{p: [-0.06, -0.034, 0, 0.034, 0.062].map((z) => onLid(c + k * (z / 0.06) ** 2, z, 0.002)), out: [1, 0, 0], w: 0.0078, t: 0.0055, tone: 0, flow: 0}];
  // whisker dots: little domes on both sides of the muzzle
  const dotG = (() => { const P: number[] = [], N: number[] = [], I: number[] = []; for (const sd of [1, -1]) for (const [x, y, r] of [[0.4, -0.052, 5.2], [0.372, -0.024, 4.6], [0.43, -0.078, 4.6], [0.352, -0.062, 4.4], [0.388, -0.092, 4.8], [0.336, -0.03, 3.6]]) { let z = 0.2; while (z > 0 && headF(x, y, z) > 0) z -= 0.0008; const n = new THREE.Vector3(headF(x + 0.004, y, z) - headF(x - 0.004, y, z), headF(x, y + 0.004, z) - headF(x, y - 0.004, z), headF(x, y, z + 0.004) - headF(x, y, z - 0.004)).normalize(), u = new THREE.Vector3(0, 1, 0).cross(n).normalize(), v = n.clone().cross(u), o = P.length / 3, R0 = r / 1000;
      P.push(x + n.x * 0.0022, y + n.y * 0.0022, (z + n.z * 0.0022) * sd); N.push(n.x, n.y, n.z * sd); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, q = u.clone().multiplyScalar(Math.cos(a) * R0).addScaledVector(v, Math.sin(a) * R0); P.push(x + q.x + n.x * 0.0009, y + q.y + n.y * 0.0009, (z + q.z + n.z * 0.0009) * sd); N.push(n.x, n.y, n.z * sd); } for (let i = 0; i < 12; i++) I.push(o, o + 1 + i, o + 1 + (i + 1) % 12); }
    for (const sd of [1, -1]) for (const [y, z, r] of [[-0.052, 0.022, 3.6], [-0.07, 0.036, 4.2], [-0.088, 0.024, 3.8], [-0.066, 0.058, 4.2], [-0.088, 0.05, 4.4], [-0.076, 0.074, 4.0]]) { let x = 0.62; while (x > 0.2 && headF(x, y, z) > 0) x -= 0.0008; const n = new THREE.Vector3(headF(x + 0.004, y, z) - headF(x - 0.004, y, z), headF(x, y + 0.004, z) - headF(x, y - 0.004, z), headF(x, y, z + 0.004) - headF(x, y, z - 0.004)).normalize(), v = new THREE.Vector3(0, 0, 1).cross(n).normalize(), u = v.clone().cross(n), o = P.length / 3, R0 = r / 1000;
      P.push(x + n.x * 0.0022, y + n.y * 0.0022, (z + n.z * 0.0022) * sd); N.push(n.x, n.y, n.z * sd); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, q = u.clone().multiplyScalar(Math.cos(a) * R0).addScaledVector(v, Math.sin(a) * R0); P.push(x + q.x + n.x * 0.0009, y + q.y + n.y * 0.0009, (z + q.z + n.z * 0.0009) * sd); N.push(n.x, n.y, n.z * sd); } for (let i = 0; i < 12; i++) I.push(o, o + 1 + i, o + 1 + (i + 1) % 12); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; })();

  // ---- tack: straps and cloth that follow the skin ----
  /** a strap round a shape: cut plane through c with normal n, `up` = where the seam starts, w = width, off = height over the skin */
  const strap = (f: Sdf, c: V3, n: V3, up: V3, w: number, off: number, a0 = 0, a1 = TAU, N = 72): THREE.BufferGeometry => { const nn = new THREE.Vector3(...n).normalize(), e1 = new THREE.Vector3(...up).addScaledVector(nn, -new THREE.Vector3(...up).dot(nn)).normalize(), e2 = nn.clone().cross(e1), P: number[] = [], Uv: number[] = [], I: number[] = []; let len = 0, last: THREE.Vector3 | null = null;
    for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N, d = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)), C = new THREE.Vector3(...c), edge = (k: number) => { const o = C.clone().addScaledVector(nn, k); let r = 0.42; for (let q = 0; q < 60; q++) { const p = o.clone().addScaledVector(d, r), v = f(p.x, p.y, p.z); if (v < 0.0008) break; r -= Math.max(0.0008, v * 0.75); } return o.addScaledVector(d, r); };
      const A = edge(-w / 2), B = edge(w / 2), M = A.clone().add(B).multiplyScalar(0.5); if (last) len += M.distanceTo(last); last = M;
      for (const [p, k, v] of [[A, -0.004, 0], [A, off, 0.02], [B, off, 0.98], [B, -0.004, 1]] as [THREE.Vector3, number, number][]) { const q = p.clone().addScaledVector(d, k); P.push(q.x, q.y, q.z); Uv.push(len / (w * 4), v); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { const q = i * 4 + j; I.push(q, q + 4, q + 1, q + 1, q + 4, q + 5); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
  /** a strap that follows a path drawn on the side of a shape (x / y), z > 0 side */
  const band = (f: Sdf, path: [number, number][], w: number, off: number, N = 34): THREE.BufferGeometry => { const c = new THREE.CatmullRomCurve3(path.map(([x, y]) => new THREE.Vector3(x, y, 0))), P: number[] = [], Uv: number[] = [], I: number[] = []; let len = 0, last: THREE.Vector3 | null = null;
    const on = (x: number, y: number) => { let z = 0.26; for (let q = 0; q < 80; q++) { const v = f(x, y, z); if (v < 0.0008) break; z -= Math.max(0.0008, v * 0.7); } const e = 0.004, n = new THREE.Vector3(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize(); return {p: new THREE.Vector3(x, y, z), n}; };
    for (let i = 0; i <= N; i++) { const q = c.getPointAt(i / N), d = c.getTangentAt(i / N), sx = -d.y * w / 2, sy = d.x * w / 2, A = on(q.x + sx, q.y + sy), B = on(q.x - sx, q.y - sy), M = A.p.clone().add(B.p).multiplyScalar(0.5); if (last) len += M.distanceTo(last); last = M;
      for (const [o, k, v] of [[A, -0.004, 0], [A, off, 0.02], [B, off, 0.98], [B, -0.004, 1]] as [typeof A, number, number][]) { P.push(o.p.x + o.n.x * k, o.p.y + o.n.y * k, o.p.z + o.n.z * k); Uv.push(len / (w * 4), v); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { const q = i * 4 + j; I.push(q, q + 1, q + 4, q + 1, q + 5, q + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
  /** a cloth over the back: x range, angle range (from the top down both sides) */
  const drape = (f: Sdf, x0: number, x1: number, am: number, off: number, NX = 22, NA = 60): THREE.BufferGeometry => { const P: number[] = [], Uv: number[] = [], I: number[] = [];
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NA; j++) { const x = x0 + (x1 - x0) * i / NX, a = -am + 2 * am * j / NA, C = Math.cos(a), S = Math.sin(a); let r = 0.5; for (let q = 0; q < 60; q++) { const v = f(x, 0.9 + C * r, S * r); if (v < 0.0008) break; r -= Math.max(0.0008, v * 0.75); } const e = i === 0 || i === NX || j === 0 || j === NA ? -0.006 : off + 0.004 * Math.sin(j * 0.9 + i * 0.4) * sm(0.6, 1, Math.abs(a) / am); P.push(x, 0.9 + C * (r + e), S * (r + e)); Uv.push(j / NA, i / NX); }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) { const q = i * (NA + 1) + j; I.push(q, q + 1, q + NA + 1, q + 1, q + NA + 2, q + NA + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
  // the scarf's tail: a flat ribbon lying on the chest, from under the ring down between the front legs (angles round the chest centre)
  const ribbon = (z0: number, z1: number, spans: [number, number][], off: number) => { const P: number[] = [], Uv: number[] = [], I: number[] = [], N = 20, cx = 0.36, cy = 0.92;
    for (const [a0, a1] of spans) { const o = P.length / 3; for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; for (let j = 0; j < 7; j++) { const z = z0 + (z1 - z0) * j / 6; let r = 0.6; while (r > 0.05 && torsoF(cx + r * Math.cos(a), cy + r * Math.sin(a), z) > 0) r -= 0.002;
        r += j === 0 || j === 6 ? off * 0.35 : off; P.push(cx + r * Math.cos(a), cy + r * Math.sin(a), z); Uv.push(j / 6 * 0.5, i / N * 2); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < 6; j++) { const q = o + i * 7 + j; I.push(q, q + 1, q + 7, q + 1, q + 8, q + 7); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
  const box = (c: V3, r: V3, k: number): Sdf => (x, y, z) => { const qx = Math.abs(x - c[0]) - r[0] + k, qy = Math.abs(y - c[1]) - r[1] + k, qz = Math.abs(z - c[2]) - r[2] + k; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - k; };
  const none: Zone = () => [0, NOZ, NOZ, NOZ];
  CACHE = {
    rib: ribbon(0.02, 0.125, [[0.5, -0.92]], 0.022), ribW: ribbon(0.017, 0.128, [[-0.62, -0.69], [-0.77, -0.84]], 0.027),
    torsoH: mesh(uni(0.09, torsoF, cap([0.36, 0.98, 0], [0.41, 1.1, 0], 0.2, 0.17)), [-0.76, 0.5, -0.38], [0.72, 1.44, 0.38], 0.0145, body, 9, legsN, LINES),
    body: mesh(bodyF, [-0.76, 0.5, -0.38], [0.95, 1.72, 0.38], 0.0142, bodyZ, 9, legsN, [...LINES, {p: [[0.52, 0.97], [0.585, 1.15], [0.645, 1.31], [0.695, 1.43]], w: 0.0044}], undefined, onNk),
    head: mesh(headF, [-0.2, -0.22, -0.22], [0.58, 0.28, 0.22], 0.0088, headZ, 18, undefined, [{p: [[0.055, -0.13], [0.118, -0.098], [0.15, -0.04], [0.143, 0.03]], w: 0.0044, sh: 0.7}, {p: [[0.19, 0.022], [0.25, 0.018], [0.3, 0.03]], w: 0.0026, sh: 0.6}, {p: [[0.43, -0.03], [0.418, 0.018], [0.44, 0.066]], w: 0.0032, sh: 0.6}], undefined, () => 1),
    jaw: mesh(jawF, [-0.08, -0.16, -0.13], [0.44, 0.08, 0.13], 0.0088, jawZ, 30, undefined, [], (x) => sm(0.02, 0.12, x)),
    upF: mesh(upF, [-0.18, -0.42, -0.18], [0.18, 0.18, 0.18], 0.0115, legU, 22, undefined, [{p: [[0.012, -0.24], [-0.004, -0.17], [0.012, -0.08]], w: 0.0034}, {p: [[0.044, -0.348], [0.03, -0.32], [0.042, -0.292]], w: 0.0026, sh: 0.4}], (_x, y) => sm(-0.03, -0.13, y)), upH: mesh(upH, [-0.18, -0.42, -0.18], [0.18, 0.2, 0.18], 0.0115, legU, 22, undefined, [{p: [[-0.03, -0.26], [-0.004, -0.18], [0.004, -0.09]], w: 0.0036}], (_x, y) => sm(-0.03, -0.13, y)),
    loF: mesh(loF, [-0.1, -0.4, -0.1], [0.12, 0.1, 0.1], 0.0085, legL, 40, undefined, [{p: [[-0.012, -0.04], [-0.008, -0.14], [-0.006, -0.25]], w: 0.0026, sh: 0.6}]), loH: mesh(loH, [-0.12, -0.4, -0.1], [0.12, 0.1, 0.1], 0.0085, legL, 40, undefined, [{p: [[-0.046, -0.03], [-0.03, -0.14], [-0.012, -0.25]], w: 0.0026, sh: 0.6}]),
    mane: locks(maneL).translate(PIV.neck[0], PIV.neck[1], 0), fore: locks(foreL), tail: locks(tailL, 14), feather: locks(feaL, 7, 6), ruff: locks(ruffL, 9, 8), dots: dotG, lash: locks(lashL, 7, 6), brow: locks(browL, 10, 8), shutH: locks(shut(0.022, -0.046), 14, 8), shutC: locks(shut(-0.022, 0.034), 14, 8), flap: drape(torsoF, -0.112, 0.1, 0.98, 0.024, 16, 50),
    ear: mesh(sub(0.014, ell([0, 0.075, 0], [0.036, 0.104, 0.052]), ell([0.036, 0.075, 0], [0.026, 0.082, 0.034])), [-0.07, -0.06, -0.08], [0.07, 0.21, 0.08], 0.0062, (x, y, z, n) => [n[0] > 0 ? 0.2 : -0.5, NOZ, 0.0045 - ell([0.036, 0.075, 0], [0.026, 0.082, 0.034])(x, y, z), NOZ], 34),
    tooth: mesh(box([0, 0, 0], [0.014, 0.036, 0.027], 0.011), [-0.03, -0.05, -0.04], [0.03, 0.05, 0.04], 0.0046, none, 120),
    noseband: strap(headF, [0.262, 0.015, 0], [0.96, 0.27, 0], [0, 1, 0], 0.026, 0.0075), browband: strap(headF, [0.026, 0.09, 0], [1, -0.1, 0], [0, 1, 0], 0.022, 0.0075, -1.38, 1.38),
    cheekL: band(headF, [[0.292, -0.03], [0.225, -0.018], [0.13, 0.0], [0.045, 0.05], [0.004, 0.12], [-0.012, 0.185]], 0.023, 0.0075),
    cloth: drape(torsoF, -0.27, 0.2, 1.28, 0.012), girth: strap(torsoF, [0.0, 0.88, 0], [1, 0, 0], [0, 1, 0], 0.05, 0.02),
    seat: mesh(uni(0.05, ell([-0.02, 1.183, 0], [0.165, 0.032, 0.11]), ell([0.122, 1.208, 0], [0.028, 0.04, 0.042], -0.3), ell([-0.168, 1.208, 0], [0.026, 0.038, 0.092], 0.45), ell([-0.02, 1.17, 0], [0.13, 0.035, 0.135])), [-0.26, 1.05, -0.24], [0.22, 1.32, 0.24], 0.0105, none, 30),
  };
  return CACHE;
}
/** the neck bends the skin: 0 at the chest .. 1 at the poll (s = metres along the neck from its pivot) */
const bendW = (x: number, y: number) => sm(-0.12, 0.24, (x - PIV.neck[0]) * 0.43 + (y - PIV.neck[1]) * 0.9);
/** a copy of a rest-pose geometry with its own positions / normals (everything else shared), bent in place by bendTo */
function bendable(src: THREE.BufferGeometry) { const g = new THREE.BufferGeometry(), P = src.attributes.position.array as Float32Array, N = src.attributes.normal.array as Float32Array, W = new Float32Array(P.length / 3); for (let i = 0; i < W.length; i++) W[i] = bendW(P[i * 3], P[i * 3 + 1]);
  for (const k of Object.keys(src.attributes)) g.setAttribute(k, k === 'position' || k === 'normal' ? (src.attributes[k] as THREE.BufferAttribute).clone() : src.attributes[k]); g.setIndex(src.index); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0.1, 1.1, 0), 1.8); return {g, P, N, W}; }
function bendTo(b: ReturnType<typeof bendable>, ny: number, nk: number) { const p = b.g.attributes.position as THREE.BufferAttribute, n = b.g.attributes.normal as THREE.BufferAttribute, Q = p.array as Float32Array, M = n.array as Float32Array, {P, N, W} = b, X0 = PIV.neck[0], Y0 = PIV.neck[1];
  for (let i = 0, j = 0; i < W.length; i++, j += 3) { const w = W[i], c = Math.cos(nk * w), s = -Math.sin(nk * w), C = Math.cos(ny * w), S = Math.sin(ny * w), x = P[j] - X0, y = P[j + 1] - Y0, z = P[j + 2], x1 = c * x - s * y; Q[j] = C * x1 + S * z + X0; Q[j + 1] = s * x + c * y + Y0; Q[j + 2] = -S * x1 + C * z;
    const a = N[j], d = N[j + 1], e = N[j + 2], a1 = c * a - s * d; M[j] = C * a1 + S * e; M[j + 1] = s * a + c * d; M[j + 2] = -S * a1 + C * e; } p.needsUpdate = n.needsUpdate = true; return b.g; }
type Coat = {body: THREE.Material; head: THREE.Material; leg: THREE.Material; hair: THREE.Material; feather: THREE.Material; ear: THREE.Material; lid: THREE.Material};
const COATS = new Map<string, Coat>();
const coatOf = (kind: 'brown' | 'white'): Coat => { const hit = COATS.get(kind); if (hit) return hit; const P = PAL[kind], c: Coat = {body: furMat(P, [-1, -0.32], [1, 1.5, 0.034, 1], 2.2, 0.4, [-0.5, -0.86]), head: furMat(P, [1, -0.3], [0.8, 1.2, 0.02, 0.9], 2.8), leg: furMat(P, [-0.08, -1], [0.9, 1.3, 0.03, 0.8], 2.6), lid: furMat(P, [1, -0.3], [0.8, 0.5, 0.15, 0.8], 0.24, 0.25), ear: furMat({...P, muz: '#e39a86'}, [0, 1], [0.8, 1.1, 0.008, 0.25], 3.2),
  hair: hairMat(P), feather: hairMat({h0: '#a8917c', h1: '#ead9c0', h2: '#fffaf0'}, 0.85)}; COATS.set(kind, c); return c; };
let MATS: ReturnType<typeof mk> | null = null;
function mk() {
  const t = (c: string, gloss = 0) => { const m = lookToon({color: c}, gloss); m.gradientMap = RAMP; return hook(m, 'horseplain2', {}, (sh) => { sh.fragmentShader = crispShadow(sh.fragmentShader); }); }, m = new Map<string, THREE.Material>();
  const map = (x: THREE.Texture, gloss = 0) => { const q = lookToon({color: '#ffffff', map: x}, gloss); q.gradientMap = RAMP; q.side = THREE.DoubleSide; return hook(q, 'horsemap2', {}, (sh) => { sh.fragmentShader = crispShadow(sh.fragmentShader); }); }, clothM = new Map<string, THREE.Material>();
  const raw = <Q extends THREE.MeshToonMaterial>(q: Q, c: string) => { q.color.set(c); return q; };
  const flat = (c: string) => new THREE.MeshBasicMaterial({color: col(c)}), rep = (x: THREE.Texture, a: number, b: number) => { x.repeat.set(a, b); return x; };
  return {hoof: map(hoofTex(), 0.1), sole: map(soleTex()), steel: map(steelTex(), 0.5), white: t('#ffffff', 0.6), eye: flat('#fbf7f2'), iris: new THREE.MeshBasicMaterial({map: irisTex()}), ink: t('#120c14', 1), dark: flat('#1a0b0f'), dot: new THREE.MeshBasicMaterial({color: col('#4a2a22'), side: THREE.DoubleSide}), leather: map(leatherTex('#3a2220', '#1a0f10', '#ffc46a'), 0.05), seat: raw(t('#7a3b22', 0.25), '#6a2f1c'), boot: raw(t('#17141c', 0.8), '#1c1418'), panel: map(leatherTex('#7c3a22', '#45200f', '#ffcf8a'), 0.35), frame: raw(t('#17141c', 0.7), '#0d0a10'), tooth: hook(t('#fff8e6', 0.5), 'horsetooth', {}, (sh) => { sh.vertexShader = 'varying float vTY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vTY = position.y;'); sh.fragmentShader = 'varying float vTY;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb *= mix(vec3(1.0), vec3(0.7, 0.55, 0.5), smoothstep(-0.008, 0.012, vTY)) * mix(1.0, 0.93, smoothstep(-0.02, -0.0215, vTY));'); }), gold: t('#ffc62a', 1), black: t('#17141c', 0.5), tongue: t('#f0707e', 0.7),
    lens: new THREE.MeshBasicMaterial({map: lensTex()}), knitR: map(rep(knitTex('#e2312b', '#8f1418', '#ff7a66'), 1, 1)), knitS: map(rep(knitTex('#e2312b', '#8f1418', '#ff7a66', ['#fff8ea', '#c9b8a4', '#ffffff'], -5), 6, 1.4)), knitB: map(rep(knitTex('#2f7fe0', '#174a92', '#7ab8ff'), 3, 1.6)), knitW: map(rep(knitTex('#fff8ea', '#c4b6a6', '#ffffff'), 4, 0.6)),
    hull: hullMat(4.4), hullS: hullMat(3), hullF: hullMat(2.2), hullR: hullMat(3.4, false, -0.00003), hullH: hullMat(2.8, true), hullT: hullMat(2.0, true),
    cloth: (c: string) => { if (!clothM.has(c)) clothM.set(c, map(clothTex(c, '1'))); return clothM.get(c)!; },
    of: (c: string) => { if (!m.has(c)) m.set(c, t(c)); return m.get(c)!; }};
}
const mats = () => (MATS ??= mk());
/** the iris: a cap of the unit eyeball round +x (half angle 0.68), a little proud of it, with a flat texture */
const domeG = (() => { const P: number[] = [], Uv: number[] = [], I: number[] = [], R = 10, N = 36; for (let i = 0; i <= R; i++) for (let j = 0; j <= N; j++) { const r = i / R, a = (j / N) * TAU, q = Math.sin(r * 0.68) / Math.sin(0.68), y = q * Math.sin(a), z = q * Math.cos(a), k = 1.012 + 0.03 * (1 - r * r), e = Math.sin(r * 0.68) * k; P.push(Math.cos(r * 0.68) * k, e * Math.sin(a), e * Math.cos(a)); Uv.push(0.5 - z * 0.5, 0.5 + y * 0.5); }
  for (let i = 0; i < R; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j; I.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); g.setIndex(I); g.computeVertexNormals(); return g; })();
/** hoof (y up, toe = +x): a closed horn wall with a rounded lower edge (one smooth skin, so its ink hull has no gaps), a sole and a steel shoe */
const hoofX = (x: number, y: number) => x - y * 0.2 * (x > 0 ? 1.25 : 0.4);
const buf = (P: number[], Uv: number[], I: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (Uv.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
const hoofG = (() => { const P: number[] = [], Uv: number[] = [], I: number[] = [], N = 44, rows = [[0.05, 0.056, 1], [0.06, 0.055, 0.985], [0.0655, 0.042, 0.88], [0.0735, 0.014, 0.6], [0.0815, -0.014, 0.33], [0.0885, -0.038, 0.09], [0.0896, -0.0435, 0.04], [0.0866, -0.0468, 0]];
  for (const [r, y, v] of rows) for (let j = 0; j <= N; j++) { const a = (j / N) * TAU - Math.PI; P.push(hoofX(r * Math.cos(a), y), y, r * Math.sin(a)); Uv.push(j / N, v); }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = buf(P, Uv, I), n = g.attributes.normal as THREE.BufferAttribute; for (let i = 0; i < rows.length; i++) { const a = i * (N + 1), b = a + N, q = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, q.x, q.y, q.z); n.setXYZ(b, q.x, q.y, q.z); } return g; })();
const soleG = (() => { const P = [0.004, -0.0466, 0], Uv = [0.5, 0.5], I: number[] = [], N = 44; for (let j = 0; j <= N; j++) { const a = (j / N) * TAU - Math.PI, x = 0.0866 * Math.cos(a), z = 0.0866 * Math.sin(a); P.push(hoofX(x, -0.0466), -0.0466, z); Uv.push(0.5 + x / 0.19, 0.5 + z / 0.19); if (j < N) I.push(0, j + 1, j + 2); } return buf(P, Uv, I); })();
const shoe = (hull: boolean) => { const E = 2.6, N = 48, P: number[] = [], Uv: number[] = [], I: number[] = [], pt = (k: number, j: number): V3 => { const a = -E + (2 * E * j) / N, e = Math.abs(a) / E, r = k < 2 ? 0.0912 : 0.0585 + 0.006 * e ** 3, y = k === 0 || k === 3 ? -0.0452 : -0.0556; return [hoofX(r * Math.cos(a), -0.05), y, r * Math.sin(a)]; };
  if (hull) { for (let k = 0; k < 4; k++) for (let j = 0; j <= N; j++) P.push(...pt(k, j)); for (let k = 0; k < 4; k++) for (let j = 0; j < N; j++) { const a = k * (N + 1) + j, b = ((k + 1) % 4) * (N + 1) + j; I.push(a, a + 1, b, a + 1, b + 1, b); } const q = [0, 1, 2, 3].map((k) => k * (N + 1)); I.push(q[0], q[1], q[2], q[0], q[2], q[3], q[0] + N, q[2] + N, q[1] + N, q[0] + N, q[3] + N, q[2] + N); return buf(P, [], I); }
  for (let k = 0; k < 3; k++) { const o = P.length / 3; for (const [q, v] of [[k, k === 1 ? 1 : 0.04], [k + 1, k === 1 ? 0.1 : 0.04]]) for (let j = 0; j <= N; j++) { P.push(...pt(q, j)); Uv.push(j / N, v); } for (let j = 0; j < N; j++) { const a = o + j, b = a + N + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } }
  for (const j of [0, N]) { const o = P.length / 3; for (let k = 0; k < 4; k++) { P.push(...pt(k, j)); Uv.push(0.5, 0.04); } if (j) I.push(o, o + 2, o + 1, o, o + 3, o + 2); else I.push(o, o + 1, o + 2, o, o + 2, o + 3); } return buf(P, Uv, I); };
const shoeG = shoe(false), shoeH = shoe(true);
/** wayfarer lens outline (y up, x across), as a flat shape; k > 1 = the frame around it */
const lensS = (k: number) => { const s = new THREE.Shape(), w = 0.092 * k, h = 0.066 * k; s.moveTo(-w, h * 0.72); s.quadraticCurveTo(-w, h, -w * 0.72, h); s.lineTo(w * 0.8, h * 1.02); s.quadraticCurveTo(w * 1.04, h, w * 1.02, h * 0.62); s.quadraticCurveTo(w * 0.95, -h * 0.75, w * 0.42, -h); s.quadraticCurveTo(-w * 0.45, -h * 1.12, -w * 0.8, -h * 0.55); s.quadraticCurveTo(-w * 0.98, -h * 0.1, -w, h * 0.72); return s; };
const lensG = (() => { const g = new THREE.ShapeGeometry(lensS(0.9), 18), p = g.attributes.position as THREE.BufferAttribute, u: number[] = []; for (let i = 0; i < p.count; i++) u.push(p.getX(i) / 0.184 + 0.5, p.getY(i) / 0.132 + 0.5); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g; })();
const frameG = new THREE.ExtrudeGeometry(lensS(1.12), {depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 3, curveSegments: 18});
const G = {ball: new THREE.SphereGeometry(1, 28, 20), lidF: plain(new THREE.SphereGeometry(1, 32, 22), [-0.1, NOZ, NOZ, NOZ]), bit: new THREE.TorusGeometry(1, 0.2, 12, 36), lidU: plain(new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, Math.PI / 2), [-0.1, NOZ, NOZ, NOZ]), lidD: plain(new THREE.SphereGeometry(1, 28, 14, 0, TAU, Math.PI / 2, Math.PI / 2), [0.7, NOZ, NOZ, NOZ]),
  belt: new THREE.LatheGeometry([[0.93, -0.5], [0.985, -0.5], [1, -0.42], [1, 0.42], [0.985, 0.5], [0.93, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 48), buck: new THREE.TorusGeometry(1, 0.3, 10, 4).rotateZ(Math.PI / 4).scale(1.1, 1.1, 1).rotateY(Math.PI / 2),
  arc: new THREE.TorusGeometry(1, 0.17, 10, 26, Math.PI), ring: new THREE.TorusGeometry(1, 0.1, 12, 40), fat: new THREE.TorusGeometry(1, 0.34, 18, 48), cyl: new THREE.CylinderGeometry(1, 1, 1, 28), box: new THREE.BoxGeometry(1, 1, 1), rim: new THREE.TorusGeometry(0.985, 0.075, 8, 48), rimD: new THREE.TorusGeometry(0.985, 0.036, 8, 48),
  hatDome: new THREE.SphereGeometry(1, 32, 16, 0, TAU, 0, Math.PI / 2)};

// ---------- pose ----------
type LegA = {hip: number; knee: number; splay: number};
function pose(h: HorseP) {
  const f = h.f ?? 0, ph = h.ph ?? 0, a = h.amp ?? 1, g = h.gait ?? 'stand', sit = h.sit ?? 0, jit = (h.shiver ?? 0) * Math.sin(f * 2.3), br = Math.sin(f * 0.09);
  let bob = 0, pitch = h.rear ?? 0, nk = h.neck ?? 0;
  const L: LegA[] = [0, 1, 2, 3].map(() => ({hip: 0, knee: 0, splay: 0}));   // front near (+z), front far, hind near, hind far
  if (g === 'gallop') { const o = [0, 0.55, 3.0, 3.45];
    L.forEach((l, i) => { const q = ph + o[i]; l.hip = (i < 2 ? 0.12 : -0.08) + 0.82 * a * Math.sin(q); l.knee = -1.25 * a * Math.pow(pos(Math.cos(q + 0.5)), 1.5) - 0.06; l.splay = (i % 2 ? 1 : -1) * (i > 1 ? 0.3 * pos(Math.sin(l.hip)) : 0.16 * pos(-Math.sin(l.hip))); });
    bob = 0.075 * a * Math.abs(Math.sin(ph * 0.5 + 0.4)); pitch += 0.07 * a * Math.sin(ph + 0.9); nk += 0.13 * a * Math.sin(ph + 0.4) + 0.1; }
  else if (g === 'walk') { const o = [0, Math.PI, Math.PI, 0]; L.forEach((l, i) => { const q = ph + o[i]; l.hip = 0.36 * a * Math.sin(q); l.knee = -0.6 * a * pos(Math.cos(q + 0.3)); }); bob = 0.012 * a * Math.cos(2 * ph); nk += 0.045 * a * Math.sin(2 * ph); }
  else { L[0].hip = 0.03; L[1].hip = -0.04; L[2].hip = -0.05; L[3].hip = 0.04; nk += 0.018 * br; }
  if (h.hoof) { const i = (h.hoofSide ?? 1) === 1 ? 0 : 1; L[i].hip = lerp(L[i].hip, 1.42, h.hoof); L[i].knee = lerp(L[i].knee, -0.42, h.hoof); }
  if (pitch > 0.12) for (const i of [0, 1]) { const k = Math.min(1, (pitch - 0.12) / 0.4); L[i].hip = lerp(L[i].hip, 0.7 + 0.5 * i, k); L[i].knee = lerp(L[i].knee, -1.35, k); }
  if (pitch > 0) for (const i of [2, 3]) L[i].hip -= pitch;   // the hind hooves stay under the body
  const th = 0.8 * sit;
  if (sit) { for (const i of [0, 1]) { const raised = h.hoof && i === ((h.hoofSide ?? 1) === 1 ? 0 : 1); L[i].hip = raised ? L[i].hip - th * 0.7 : lerp(L[i].hip, -th, sit); L[i].splay = (i ? 1 : -1) * -0.06 * sit; if (!raised) L[i].knee = 0; }
    for (const i of [2, 3]) { L[i].hip = lerp(L[i].hip, 1.72 - th, sit); L[i].knee = lerp(L[i].knee, -0.72, sit); L[i].splay = (i === 2 ? -1 : 1) * 0.55 * sit; } }
  return {bob: bob + 0.004 * jit, pitch, th, sitY: lerp(PIV.rump[1], 0.335, sit), L, neck: nk + 0.45 * sit + 0.02 * jit, nyaw: h.nyaw ?? 0, head: (h.head ?? 0) + 0.58 * sit + 0.02 * jit, hyaw: h.hyaw ?? 0, jx: 0.008 * jit};
}
const M4 = () => new THREE.Matrix4(), TR = (x: number, y: number, z = 0) => M4().makeTranslation(x, y, z), RZ = (a: number) => M4().makeRotationZ(a), RY = (a: number) => M4().makeRotationY(a);
function chain(h: HorseP) {
  const q = pose(h), s = h.s ?? 1;
  const root = TR(h.p[0], h.p[1], h.p[2]).multiply(RY(h.ry)).multiply(M4().makeScale(s, s, s));
  const body = root.clone().multiply(TR(q.jx, q.bob)).multiply(TR(PIV.rump[0], q.sitY)).multiply(RZ(q.th + q.pitch)).multiply(TR(-PIV.rump[0], -PIV.rump[1]));
  const neck = body.clone().multiply(TR(PIV.neck[0], PIV.neck[1])).multiply(RY(q.nyaw)).multiply(RZ(-q.neck));
  const head = neck.clone().multiply(TR(PIV.head[0], PIV.head[1])).multiply(RY(q.hyaw)).multiply(RZ(-0.3 - q.head + 0.75 * q.neck));
  return {q, root, body, neck, head};
}
/** world points of the horse: mouth (lips), top (between the ears), eye centre, seat (saddle), waist (where a centaur's torso starts), hoof (the raised near hoof), chin, bit */
export function horsePts(h: HorseP) {
  const {q, body, head} = chain(h), at4 = (m: THREE.Matrix4, x: number, y: number, z = 0): V3 => { const v = new THREE.Vector3(x, y, z).applyMatrix4(m); return [v.x, v.y, v.z]; };
  const i = (h.hoofSide ?? 1) === 1 ? 0 : 1, sd = i ? -1 : 1, l = q.L[i];
  const leg = body.clone().multiply(TR(PIV.front[0], PIV.front[1], sd * PIV.front[2])).multiply(RY(l.splay)).multiply(RZ(l.hip)).multiply(TR(0, -UP)).multiply(RZ(l.knee));
  return {mouth: at4(head, 0.5, -0.1), top: at4(head, 0.02, 0.27), eye: at4(head, 0.14, 0.13), chin: at4(head, 0.36, -0.2), bit: at4(head, 0.292, -0.066, 0.122), seat: at4(body, -0.02, 1.2), waist: at4(body, 0.415, 1.26), hoof: at4(leg, 0.02, -0.42), face: at4(head, 0.24, 0.02), back: at4(body, 0, 1.16)};
}

// ---------- component ----------
/** layer of things without screen-space ink (= NOINK in look/ink.ts): the hulls and the windy locks bring their own line */
const NO = 1 << 3;
type M = THREE.Material;
/** a part with its ink hull */
const Pt: React.FC<{g: THREE.BufferGeometry; m: M; o?: M | null}> = ({g, m, o}) => (<><mesh geometry={g} material={m} castShadow receiveShadow layers-mask={NO} />{o && <mesh geometry={g} material={o} layers-mask={NO} />}</>);
const Hair: React.FC<{g: THREE.BufferGeometry; m: M; o: M; cast?: boolean}> = ({g, m, o, cast = true}) => (<><mesh geometry={g} material={m} castShadow={cast} receiveShadow layers-mask={NO} frustumCulled={false} /><mesh geometry={g} material={o} layers-mask={NO} frustumCulled={false} /></>);
const Leg: React.FC<{A: Parts; hind: boolean; at: V3; l: LegA; c: Coat; m: ReturnType<typeof mats>}> = ({A, hind, at: p, l, c, m}) => (
  <group position={p} rotation={[0, l.splay, 0]}><group rotation={[0, 0, l.hip]}>
    <Pt g={hind ? A.upH : A.upF} m={c.leg} o={m.hull} />
    <group position={[0, -UP, 0]} rotation={[0, 0, l.knee]}><Pt g={hind ? A.loH : A.loF} m={c.leg} o={m.hull} />
      <group position={[0.02, -0.375, 0]}><Pt g={hoofG} m={m.hoof} o={m.hull} /><mesh geometry={soleG} material={m.sole} receiveShadow layers-mask={NO} /><mesh geometry={shoeG} material={m.steel} receiveShadow layers-mask={NO} /><mesh geometry={shoeH} material={m.hullF} layers-mask={NO} /></group><Hair g={A.feather} m={c.feather} o={m.hullT} cast={false} /></group></group></group>);
const Eye: React.FC<{sd: 1 | -1; h: HorseP; A: Parts; m: ReturnType<typeof mats>; c: Coat}> = ({sd, h, A, m, c}) => {
  if (h.shades) return null;
  const mode = h.eyes ?? 'open', lid = h.lid ?? 0.12, up = lerp(1.12, -0.3, lid), dn = lerp(1.15, 0.3, lid), lk = h.look ?? [0, 0];
  return (<group position={[0.15, 0.142, sd * 0.092]} rotation={[0, -sd * 0.86, 0]} scale={1.2}><mesh geometry={G.ball} material={m.hull} scale={LID} layers-mask={NO} />
    {mode === 'open' ? <><mesh geometry={G.ball} material={m.eye} scale={[0.062, 0.088, 0.074]} layers-mask={NO} />
      <group scale={[0.062, 0.088, 0.074]}><group rotation={[0, sd * lk[0] - (h.gaze ?? 0), lk[1] - 0.04]}><mesh geometry={domeG} material={m.iris} layers-mask={NO} /></group></group>
      <group scale={LID}><group rotation={[0, 0, up]}><mesh geometry={G.lidU} material={c.lid} receiveShadow layers-mask={NO} /><mesh geometry={G.rim} material={m.dark} rotation={[Math.PI / 2, 0, 0]} layers-mask={NO} /><group scale={[1, 1, sd]}><Hair g={A.lash} m={m.dark} o={m.hullT} cast={false} /></group></group>
        <group rotation={[0, 0, -dn]}><mesh geometry={G.lidD} material={c.lid} receiveShadow layers-mask={NO} /><mesh geometry={G.rimD} material={m.dark} rotation={[Math.PI / 2, 0, 0]} layers-mask={NO} /></group></group></>
      : <><mesh geometry={G.lidF} material={c.lid} scale={LID} receiveShadow layers-mask={NO} /><group scale={[1, 1, sd]}><Hair g={mode === 'happy' ? A.shutH : A.shutC} m={m.dark} o={m.hullT} cast={false} /></group></>}
    <group position={[0, 0.079 + 0.017 * (h.browUp ?? 0), 0]} rotation={[sd * 0.5 * (h.brow ?? 0), 0, 0]}><group scale={[1, 1, sd]}><Hair g={A.brow} m={c.hair} o={m.hullT} cast={false} /></group></group>
  </group>);
};
/** a curved tube between two world points (reins, noodles): sag > 0 hangs down */
export const Rope: React.FC<{a: V3; b: V3; sag?: number; r?: number; m: THREE.Material; wob?: number; out?: number}> = ({a, b, sag = 0.15, r = 0.012, m, wob = 0, out = 0}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mid = A.clone().add(B).multiplyScalar(0.5); mid.y -= sag * 2; mid.x += wob; mid.z += wob * 0.6 + out;
  const cu = new THREE.QuadraticBezierCurve3(A, mid, B); return <mesh material={m} castShadow><tubeGeometry args={[cu, 20, r, 7, false]} /></mesh>;
};
export const Horse: React.FC<{h: HorseP}> = ({h}) => {
  const kind = h.coat ?? 'brown', A = parts(), m = mats(), c = coatOf(kind), q = pose(h), f = h.f ?? 0, s = h.s ?? 1, mo = h.mouth ?? 0, er = h.ears ?? 0;
  const skin = React.useMemo(() => ({body: bendable(A.body), mane: bendable(A.mane)}), [A]); if (!h.headless) { bendTo(skin.body, q.nyaw, q.neck); bendTo(skin.mane, q.nyaw, q.neck); }
  const F = PIV.front, H = PIV.hind, tw = (h.tail ?? 0) + 1.2 * (h.sit ?? 0) + 0.12 * Math.sin(f * 0.13), run = h.gait === 'gallop';
  LEGK.value = 1 - (h.sit ?? 0); WIND.value.set(run ? 0.17 : 0.012, run ? (h.ph ?? 0) * 1.0 : f * 0.11, 1 + (h.shiver ?? 0));   // one horse per picture
  const kW = bendW(PIV.neck[0] + 0.058, PIV.neck[1] + 0.125), tw2 = 0.05 * Math.pow(pos(Math.sin(f * 0.11 + 1)), 8);
  return (<group position={h.p} rotation={[0, h.ry, 0]} scale={s}>
    <group position={[PIV.rump[0] + q.jx, q.sitY + q.bob, 0]} rotation={[0, 0, q.th + q.pitch]}><group position={[-PIV.rump[0], -PIV.rump[1], 0]}>
      <Pt g={h.headless ? A.torsoH : skin.body.g} m={c.body} o={m.hull} />{!h.headless && <Hair g={skin.mane.g} m={c.hair} o={m.hullH} />}
      <Leg A={A} hind={false} at={[F[0], F[1], F[2]]} l={q.L[0]} c={c} m={m} /><Leg A={A} hind={false} at={[F[0], F[1], -F[2]]} l={q.L[1]} c={c} m={m} />
      <Leg A={A} hind at={[H[0], H[1], H[2]]} l={q.L[2]} c={c} m={m} /><Leg A={A} hind at={[H[0], H[1], -H[2]]} l={q.L[3]} c={c} m={m} />
      <group position={[PIV.tail[0], PIV.tail[1], 0]} rotation={[tw, 0, run ? -0.95 : -0.12]}><Hair g={A.tail} m={c.hair} o={m.hullH} /></group>
      {h.headless && <group position={[0.415, 1.255, 0]} rotation={[0, 0, -0.06]}><mesh geometry={G.fat} material={m.of('#b79a7e')} position={[0, -0.075, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.15, 0.147, 0.1]} receiveShadow layers-mask={NO} /><Hair g={A.ruff} m={c.feather} o={m.hullT} />
        <group position={[0, 0.02, 0]} scale={[0.182, 0.056, 0.178]}><Pt g={G.belt} m={m.seat} o={m.hullS} /></group><group position={[0.184, 0.02, 0]} scale={[0.012, 0.034, 0.042]}><Pt g={G.buck} m={m.gold} o={m.hullS} /></group></group>}
      {/* saddle: a cloth with the start number, a girth, a leather seat with flaps */}
      {h.saddle && <><Pt g={A.girth} m={m.leather} o={m.hullS} /><Pt g={A.cloth} m={m.cloth(h.saddle)} o={m.hullS} /><Pt g={A.flap} m={m.panel} o={m.hullS} /><Pt g={A.seat} m={m.seat} o={m.hullS} /></>}
      {h.rider && [-1, 1].map((sd) => { const T = new THREE.Vector3(-0.02, 1.2, sd * 0.16), K = new THREE.Vector3(0.18, 1.0, sd * 0.34), B = new THREE.Vector3(0.02, 0.76, sd * 0.34);
        const seg = (a: THREE.Vector3, b: THREE.Vector3, r: number, mt: THREE.Material) => { const d = b.clone().sub(a), L = d.length(), qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return <group position={a.clone().add(b).multiplyScalar(0.5)} quaternion={qn} scale={[r, L, r]}><Pt g={G.cyl} m={mt} o={hl} /></group>; };
        const lg = m.of(h.rider!.legs), bt = m.boot, hl = m.hullR;
        return <group key={sd}>{seg(T, K, 0.048, lg)}{seg(K, B, 0.042, bt)}<group position={K} scale={0.05}><Pt g={G.ball} m={lg} o={hl} /></group><group position={T} scale={0.052}><Pt g={G.ball} m={lg} o={hl} /></group><group position={[0.055, 0.735, sd * 0.34]} scale={[0.085, 0.036, 0.042]}><Pt g={G.ball} m={bt} o={hl} /></group>
          <mesh geometry={G.ring} material={m.gold} position={[0.04, 0.745, sd * 0.34]} rotation={[0, Math.PI / 2, 0]} scale={[0.055, 0.055, 0.055]} /></group>; })}
      {h.scarf && <><mesh geometry={A.rib} material={m.knitR} castShadow receiveShadow /><mesh geometry={A.ribW} material={m.knitW} /></>}
      {/* what it wears round the neck (turns with the skin there: weight kW), then the head on the end of the neck */}
      {!h.headless && (h.garland || h.scarf) && <group position={[PIV.neck[0], PIV.neck[1], 0]} rotation={[0, q.nyaw * kW, 0]}><group rotation={[0, 0, -q.neck * kW]}>
        {h.garland && <group position={[0.055, 0.12, 0]} rotation={[0, 0, -0.42]}>{Array.from({length: 20}, (_, i) => { const a = (i / 20) * TAU, r = i % 5 === 0 ? 0.052 : 0.04; return <mesh key={'g' + i} geometry={G.ball} material={m.of(i % 5 === 0 ? '#ff4a7a' : '#fffdf0')} position={[Math.cos(a) * 0.205, -0.03 + 0.05 * Math.cos(a), Math.sin(a) * 0.2]} scale={r} castShadow />; })}</group>}
        {h.scarf && <group position={[0.058, 0.125, 0]} rotation={[0, 0, -0.72]}>
          <mesh geometry={G.fat} material={m.knitS} rotation={[Math.PI / 2, 0, 0]} scale={[0.185, 0.172, 0.17]} castShadow receiveShadow />
          <mesh geometry={G.ball} material={m.knitR} position={[0.205, -0.02, 0.075]} scale={[0.05, 0.062, 0.062]} castShadow /></group>}
      </group></group>}
      {!h.headless && <group position={[PIV.neck[0], PIV.neck[1], 0]} rotation={[0, q.nyaw, 0]}><group rotation={[0, 0, -q.neck]}>
        <group position={[PIV.head[0], PIV.head[1], 0]} rotation={[0, q.hyaw, 0]}><group rotation={[0, 0, -0.3 - q.head + 0.75 * q.neck]}>
          <Pt g={A.head} m={c.head} o={m.hull} /><mesh geometry={A.dots} material={m.dot} layers-mask={NO} />{h.hat !== 'beanie' && <Hair g={A.fore} m={c.hair} o={m.hullH} />}
          <group position={[PIV.jaw[0], PIV.jaw[1], 0]} rotation={[0, 0, -0.62 * mo]}><Pt g={A.jaw} m={c.head} o={m.hull} />
            {mo > 0.08 && <mesh geometry={G.ball} material={m.tongue} layers-mask={NO} position={[0.235, 0.02, 0]} rotation={[0, 0, -0.1]} scale={[0.125, 0.018, 0.04]} />}
            {mo > 0.22 && [-1, 1].map((sd) => <group key={sd} position={[0.352, 0.016, sd * 0.024]} rotation={[Math.PI, 0, 0]} scale={[1, 0.62, 0.88]}><mesh geometry={A.tooth} material={m.tooth} layers-mask={NO} /><mesh geometry={A.tooth} material={m.hullS} layers-mask={NO} /></group>)}</group>
          {/* buck teeth, eyes, ears */}
          {[-1, 1].map((sd) => <group key={'t' + sd} position={[0.45, -0.112, sd * 0.0282]} rotation={[0, -sd * 0.18, 0.1]}><mesh geometry={A.tooth} material={m.tooth} castShadow layers-mask={NO} /><mesh geometry={A.tooth} material={m.hullS} layers-mask={NO} /></group>)}
          <Eye sd={1} h={h} A={A} m={m} c={c} /><Eye sd={-1} h={h} A={A} m={m} c={c} />
          {[-1, 1].map((sd) => <group key={'e' + sd} position={[-0.005, 0.195, sd * 0.085]} rotation={[sd * (0.32 + 0.5 * er + tw2), 0, 0.12 + 1.0 * er]}><Pt g={A.ear} m={c.ear} o={m.hull} /></group>)}
          {h.bridle && <>{[A.noseband, A.browband].map((g, i) => <Pt key={i} g={g} m={m.leather} o={m.hullS} />)}{[1, -1].map((sd) => <group key={'c' + sd} scale={[1, 1, sd]}><Pt g={A.cheekL} m={m.leather} o={m.hullS} /></group>)}
            {[-1, 1].map((sd) => <group key={sd} position={[0.3, -0.045, sd * 0.11]} scale={[0.03, 0.03, 0.05]}><Pt g={G.bit} m={m.gold} o={m.hullS} /></group>)}{[-1, 1].map((sd) => <group key={'st' + sd} position={[0.006, 0.118, sd * 0.139]} rotation={[0, sd * 0.1, 0]} scale={[0.017, 0.017, 0.011]}><Pt g={G.ball} m={m.gold} o={m.hullS} /></group>)}</>}
          {h.shades && <group position={[0.205, 0.128, 0]} rotation={[0, 0, 0.1]}>{[-1, 1].map((sd) => <group key={sd} position={[0, 0, sd * 0.122]} rotation={[0, Math.PI / 2 - sd * 0.5, 0]} scale={[-sd * 1.16, 1.16, 1]}><mesh geometry={frameG} material={m.frame} castShadow layers-mask={NO} /><mesh geometry={lensG} material={m.lens} position={[0, 0, 0.0262]} layers-mask={NO} /></group>)}
            <mesh geometry={G.box} material={m.frame} position={[0.058, 0.042, 0]} scale={[0.034, 0.036, 0.09]} layers-mask={NO} />
            {[-1, 1].map((sd) => { const a = new THREE.Vector3(-0.05, 0.05, sd * 0.222), b = new THREE.Vector3(-0.235, 0.062, sd * 0.132), d = b.clone().sub(a), qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.clone().normalize()); return <group key={'a' + sd} position={a.clone().add(b).multiplyScalar(0.5)} quaternion={qn} scale={[d.length() + 0.01, 0.034, 0.018]}><mesh geometry={G.box} material={m.frame} castShadow layers-mask={NO} /></group>; })}</group>}
          {h.hat === 'peci' && <group position={[-0.005, 0.235, 0]} rotation={[0, 0, 0.16]}><mesh material={m.black} position={[0, 0.06, 0]} scale={[1.15, 1, 0.92]} castShadow><cylinderGeometry args={[0.1, 0.112, 0.13, 32]} /></mesh><mesh geometry={G.ring} material={m.of('#3a3644')} position={[0, 0.005, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.129, 0.103, 0.06]} /></group>}
          {h.hat === 'beanie' && <group position={[-0.012, 0.205, 0]} rotation={[0, 0, 0.12]}><group position={[0, 0.02, 0]} scale={[0.128, 0.142, 0.116]}><Pt g={G.hatDome} m={m.knitB} o={m.hullR} /></group>
            <group position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.112, 0.1, 0.075]}><Pt g={G.fat} m={m.knitW} o={m.hullR} /></group><group position={[0, 0.185, 0]} scale={0.052}><Pt g={G.ball} m={m.white} o={m.hullR} /></group></group>}
          {h.hat === 'baling' && <group position={[0.0, 0.205, 0]} rotation={[0, 0, 0.12]}><mesh geometry={G.hatDome} material={m.of('#e2312b')} position={[0, 0.0, 0]} scale={[0.115, 0.1, 0.105]} castShadow />
            {[0, 1.57, 3.14, 4.71].map((a) => <mesh key={a} geometry={G.ball} material={m.of('#ffd23a')} position={[Math.cos(a + 0.78) * 0.075, 0.055, Math.sin(a + 0.78) * 0.07]} scale={0.027} />)}
            <mesh geometry={G.cyl} material={m.gold} position={[0, 0.145, 0]} scale={[0.009, 0.1, 0.009]} />
            <group position={[0, 0.2, 0]} rotation={[0, f * 0.9, 0]}>{[0, Math.PI].map((a) => <mesh key={a} geometry={G.ball} material={m.of('#ffd23a')} position={[Math.cos(a) * 0.085, 0, Math.sin(a) * 0.085]} rotation={[0.35, -a, 0]} scale={[0.088, 0.009, 0.032]} castShadow />)}<mesh geometry={G.ball} material={m.of('#e2312b')} scale={0.02} /></group></group>}
          {h.hat === 'crown' && <group position={[0.0, 0.235, 0]} rotation={[0, 0, 0.12]}><mesh geometry={G.cyl} material={m.gold} position={[0, 0.03, 0]} scale={[0.105, 0.07, 0.098]} castShadow />{Array.from({length: 7}, (_, i) => { const a = (i / 7) * TAU; return <mesh key={i} material={m.gold} position={[Math.cos(a) * 0.09, 0.095, Math.sin(a) * 0.084]} castShadow><coneGeometry args={[0.03, 0.08, 8]} /></mesh>; })}</group>}
        </group></group>
      </group></group>}
    </group></group>
  </group>);
};
