// ENGINE kit "balapan", shape side (2026-12-23, made for "Bedul balapan lawan Ferrari demi restu mertua"): surfaces from feature lines. A car body is a loft:
// feature lines y(x), z(x) from the sill to the centre line, smooth between them, sharp where a line is a crease, cut out over the wheels (exact arcs), bent in plan at
// nose and tail, painted by projecting big canvases in body metres (see mobil_cat.ts). Everything is built once and kept.
import * as THREE from 'three';
export type V3 = [number, number, number];
export type P2 = [number, number];
/** smooth curve without overshoot through [x, value] keys */
export function kurva(...keys: P2[]): (x: number) => number {
  const k = [...keys].sort((a, b) => a[0] - b[0]), n = k.length; if (n === 1) return () => k[0][1];
  const h: number[] = [], d: number[] = [], m: number[] = []; for (let i = 0; i < n - 1; i++) { h.push(k[i + 1][0] - k[i][0]); d.push((k[i + 1][1] - k[i][1]) / h[i]); }
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]);
  return (x) => { if (x <= k[0][0]) return k[0][1]; if (x >= k[n - 1][0]) return k[n - 1][1]; let i = 0; while (x > k[i + 1][0]) i++; const t = (x - k[i][0]) / h[i], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * k[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * k[i + 1][1] + (t3 - t2) * h[i] * m[i + 1]; }; }
export const lin = (a: number, b: number, t: number) => a + (b - a) * t;
export const halus = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** uv of a canvas that covers [x0, x1] x [y0, y1] metres */
export const petaS = (x0: number, x1: number, y0: number, y1: number) => (p: V3): P2 => [(p[0] - x0) / (x1 - x0), (p[1] - y0) / (y1 - y0)];          // side view, nose to the right
export const petaA = (x0: number, x1: number, z0: number, z1: number) => (p: V3): P2 => [(p[0] - x0) / (x1 - x0), (p[2] - z0) / (z1 - z0)];          // from above, nose to the right, +z up
export const petaD = (w: number, y0: number, y1: number) => (p: V3): P2 => [(w - p[2]) / (2 * w), (p[1] - y0) / (y1 - y0)];                          // looking at the nose
export const petaB = (w: number, y0: number, y1: number) => (p: V3): P2 => [(w + p[2]) / (2 * w), (p[1] - y0) / (y1 - y0)];                          // looking at the tail

type Opt = {bengkok?: (p: V3) => V3; lipat?: number[]; cermin?: boolean; pusat?: V3; uvPos?: boolean; ganda?: boolean};
/** grid surface (nu x nv cells) -> non-indexed geometry with smooth normals; `lipat` = sharp rows j; `cermin` = also the mirrored half (z -> -z); `bengkok` = plan-view bend
 *  applied after the uv were taken; `bagi` can send cells to different geometries (one per canvas) */
export function jaringN(nu: number, nv: number, at: (i: number, j: number) => V3, bagi: (i: number, j: number) => [string, (p: V3, i: number, j: number) => P2], o: Opt = {}): Record<string, THREE.BufferGeometry> {
  const Q: V3[][] = [], P: V3[][] = []; for (let i = 0; i <= nu; i++) { Q.push([]); P.push([]); for (let j = 0; j <= nv; j++) { const q = at(i, j); Q[i].push(q); P[i].push(o.bengkok ? o.bengkok(q) : q); } }
  const cuts = [0, ...(o.lipat ?? []).filter((j) => j > 0 && j < nv).sort((a, b) => a - b), nv], sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const c0 = o.pusat ?? [0, 0.5, 0]; let sg = 0; const F: V3[][] = []; for (let i = 0; i < nu; i++) { F.push([]); for (let j = 0; j < nv; j++) { const n = cross(sub(P[i + 1][j + 1], P[i][j]), sub(P[i][j + 1], P[i + 1][j])); F[i].push(n); const m = P[i][j]; sg += n[0] * (m[0] - c0[0]) + n[1] * (m[1] - c0[1]) + n[2] * (m[2] - c0[2]); } }
  const fl = sg < 0 ? -1 : 1, out: Record<string, {p: number[]; n: number[]; u: number[]}> = {};
  for (let c = 0; c + 1 < cuts.length; c++) { const j0 = cuts[c], j1 = cuts[c + 1], N: V3[][] = [];
    for (let i = 0; i <= nu; i++) { N.push([]); for (let j = j0; j <= j1; j++) { let x = 0, y = 0, z = 0; for (const [a, b] of [[i - 1, j - 1], [i - 1, j], [i, j - 1], [i, j]]) if (a >= 0 && a < nu && b >= j0 && b < j1) { const n = F[a][b]; x += n[0]; y += n[1]; z += n[2]; }
      if (o.cermin && Math.abs(P[i][j][2]) < 1e-5) z = 0; const l = Math.hypot(x, y, z) || 1; N[i].push([x / l * fl, y / l * fl, z / l * fl]); } }
    for (let i = 0; i < nu; i++) for (let j = j0; j < j1; j++) { const [ke, uv] = bagi(i, j), G = out[ke] ?? (out[ke] = {p: [], n: [], u: []}), I: [number, number][] = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
      for (const tri of [[0, 1, 2], [0, 2, 3]]) { const t = tri.map((k) => I[k]), a = P[t[0][0]][t[0][1]], b = P[t[1][0]][t[1][1]], d = P[t[2][0]][t[2][1]], ar = cross(sub(b, a), sub(d, a)); if (Math.hypot(...ar) < 1e-9) continue;
        const s = ar[0] * F[i][j][0] + ar[1] * F[i][j][1] + ar[2] * F[i][j][2] >= 0 ? fl : -fl;
        for (const mir of o.cermin ? [1, -1] : [1]) { const seq = s * mir > 0 ? t : [t[0], t[2], t[1]]; for (const [a2, b2] of seq) { const v = P[a2][b2], n = N[a2][b2 - j0], q = Q[a2][b2]; G.p.push(v[0], v[1], v[2] * mir); G.n.push(n[0], n[1], n[2] * mir); G.u.push(...uv([o.uvPos ? v[0] : q[0], q[1], q[2] * mir], a2, b2)); } } } } }
  return Object.fromEntries(Object.entries(out).map(([k, g]) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2)); return [k, b]; })); }
/** one surface, one canvas */
export const jaring = (nu: number, nv: number, at: (i: number, j: number) => V3, uv: (p: V3, i: number, j: number) => P2, o: Opt = {}) => jaringN(nu, nv, at, () => ['a', uv], o).a;

/** a feature line of a body; lipat = crease */
export type Garis = {y: (x: number) => number; z: (x: number) => number; lipat?: boolean};
export type Badan = {irisan: (x: number) => P2[]; zPada: (x: number, y: number) => number; yPada: (x: number, z: number) => number; baris: number[]};
/** the cross-section machine of a loft: dense [z, y] points of the half section at x */
export function badan(G: Garis[], sub: number[]): Badan {
  const baris = [0]; sub.forEach((s, i) => baris.push(baris[i] + s));
  const irisan = (x: number): P2[] => { const P = G.map((g) => [g.z(x), g.y(x)] as P2), n = P.length, d = (a: P2, b: P2) => Math.max(1e-4, Math.hypot(a[0] - b[0], a[1] - b[1])), T = (k: number, side: 1 | -1): P2 => { const pv = k > 0 && !(G[k].lipat && side > 0), nx = k < n - 1 && !(G[k].lipat && side < 0);
      if (pv && nx) { const a = d(P[k - 1], P[k]), b = d(P[k], P[k + 1]), f = (i: 0 | 1) => ((P[k][i] - P[k - 1][i]) / a * b + (P[k + 1][i] - P[k][i]) / b * a) / (a + b); return [f(0), f(1)]; }
      const [a, b] = nx ? [P[k], P[k + 1]] : [P[k - 1], P[k]], l = d(a, b); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const o: P2[] = [P[0]]; for (let k = 0; k < n - 1; k++) { const a = P[k], b = P[k + 1], l = d(a, b), ta = T(k, 1), tb = T(k + 1, -1); for (let s = 1; s <= sub[k]; s++) { const t = s / sub[k], t2 = t * t, t3 = t2 * t, h = (i: 0 | 1) => (2 * t3 - 3 * t2 + 1) * a[i] + (t3 - 2 * t2 + t) * l * ta[i] + (-2 * t3 + 3 * t2) * b[i] + (t3 - t2) * l * tb[i]; o.push([h(0), h(1)]); } }
    return o; };
  const zPada = (x: number, y: number) => { const q = irisan(x); if (y <= q[0][1]) return q[0][0]; for (let i = 1; i < q.length; i++) if (q[i][1] >= y) { const t = (y - q[i - 1][1]) / Math.max(1e-6, q[i][1] - q[i - 1][1]); return lin(q[i - 1][0], q[i][0], t); } return q[q.length - 1][0]; };
  /** height of the skin over the plan point (x, z), looking from above */
  const yPada = (x: number, z: number) => { const q = irisan(x), a = Math.abs(z); for (let i = q.length - 1; i > 0; i--) if (q[i][0] <= a && q[i - 1][0] >= a) { const t = (a - q[i][0]) / Math.max(1e-6, q[i - 1][0] - q[i][0]); return lin(q[i][1], q[i - 1][1], t); } return q[q.length - 1][1]; };
  return {irisan, zPada, yPada, baris}; }
/** wheel cut-out: bottom edge of the skin at x (exact arcs), and the stations that make the arcs round */
export type Roda = {x: number; y: number; r: number};
export const potongan = (R: Roda[]) => (x: number) => { let y = -9; for (const w of R) { const d = Math.abs(x - w.x); if (d < w.r) y = Math.max(y, w.y + Math.sqrt(w.r * w.r - d * d)); } return y; };
export function stasiun(x0: number, x1: number, n: number, R: Roda[] = [], extra: number[] = []) { const s = new Set<number>(); const add = (x: number) => { if (x >= Math.min(x0, x1) - 1e-6 && x <= Math.max(x0, x1) + 1e-6) s.add(+x.toFixed(4)); }; for (let i = 0; i <= n; i++) add(lin(x0, x1, i / n)); extra.forEach(add);
  for (const w of R) for (let k = 0; k <= 26; k++) { const a = Math.PI * k / 26; add(w.x + Math.cos(a) * w.r); } return [...s].sort((a, b) => a - b).filter((v, i, L) => i === 0 || v - L[i - 1] > 0.0008); }
/** the lofted skin; panels = feature-line ranges with their canvas */
export function kulit(B: Badan, G: Garis[], xs: number[], panel: {a: number; b: number; ke: string; uv: (p: V3) => P2}[], o: {potong?: (x: number) => number; bengkok?: (p: V3) => V3; pusat?: V3} = {}) {
  const S = xs.map((x) => { const q = B.irisan(x), c = o.potong ? o.potong(x) : -9; let k = 0; while (k < q.length - 1 && q[k][1] < c) k++; if (k > 0) { const t = (c - q[k - 1][1]) / Math.max(1e-6, q[k][1] - q[k - 1][1]), I: P2 = [lin(q[k - 1][0], q[k][0], t), c]; for (let i = 0; i < k; i++) q[i] = I; } return q; });
  const J = B.baris[panel[panel.length - 1].b], j0 = B.baris[panel[0].a], lip = G.map((g, k) => g.lipat ? B.baris[k] - j0 : -1).filter((j) => j > 0);
  return jaringN(xs.length - 1, J - j0, (i, j) => [xs[i], S[i][j + j0][1], S[i][j + j0][0]], (_i, j) => { const q = panel.find((p) => j + j0 >= B.baris[p.a] && j + j0 < B.baris[p.b]) ?? panel[panel.length - 1]; return [q.ke, q.uv]; }, {cermin: true, lipat: lip, bengkok: o.bengkok, pusat: o.pusat}); }
/** wheel-arch flare: a raised lip that follows the arc, bulge b, width w, turned in at the edge */
export function bibir(z: (x: number, y: number) => number, R: Roda, w: number, b: number, a0: number, a1: number, yMin: number, uv: (p: V3) => P2, o: {n?: number; dalam?: number; bengkok?: (p: V3) => V3} = {}) { const n = o.n ?? 44, prof: [number, number][] = [[w, 0.001], [w * 0.985, b * 0.5], [w * 0.8, b * 0.86], [w * 0.5, b], [w * 0.2, b * 0.98], [0.004, b * 0.9], [-0.002, b * 0.62], [-0.004, -(o.dalam ?? 0.05)]];
  return jaring(n, prof.length - 1, (i, j) => { const a = lin(a0, a1, i / n) * Math.PI / 180, r = R.r + prof[j][0], x = R.x + Math.cos(a) * r, y = Math.max(yMin, R.y + Math.sin(a) * r), rb = R.r + w, xb = R.x + Math.cos(a) * Math.max(r, R.r + 0.004), yb = Math.max(yMin, R.y + Math.sin(a) * Math.max(r, R.r + 0.004)); void rb; return [x, y, z(xb, yb) + prof[j][1]]; }, uv, {cermin: true, lipat: [1, 5], bengkok: o.bengkok, pusat: [R.x, 0.3, 0]}); }
/** sweep a closed section [out, up] along a plan path (x, y, z); out points to the left of the path; ends are capped */
export function sapu(path: V3[], sec: P2[], o: {tutup?: boolean; skala?: (u: number) => [number, number]; smooth?: number; uvS?: number; lipat?: boolean} = {}) { const cv = o.smooth ? new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)), false, 'centripetal').getPoints(o.smooth).map((v) => [v.x, v.y, v.z] as V3) : path, n = cv.length, m = sec.length, P: V3[][] = []; let L = 0; const len: number[] = [];
  for (let i = 0; i < n; i++) { const a = cv[Math.max(0, i - 1)], b = cv[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, ox = dz / l, oz = -dx / l, [k1, k2] = o.skala ? o.skala(i / (n - 1)) : [1, 1]; if (i) L += Math.hypot(cv[i][0] - cv[i - 1][0], cv[i][1] - cv[i - 1][1], cv[i][2] - cv[i - 1][2]); len.push(L); P.push(sec.map(([u, v]) => [cv[i][0] + ox * u * k1, cv[i][1] + v * k2, cv[i][2] + oz * u * k1])); }
  const p: number[] = [], u: number[] = [], S = o.uvS ?? 1, tri = (a: V3, b: V3, c: V3, ua: P2, ub: P2, uc: P2) => { p.push(...a, ...b, ...c); u.push(...ua, ...ub, ...uc); }; const per: number[] = [0]; for (let j = 0; j < m; j++) { const a = sec[j], b = sec[(j + 1) % m]; per.push(per[j] + Math.hypot(a[0] - b[0], a[1] - b[1])); }
  let ar = 0; for (let j = 0; j < m; j++) { const a = sec[j], b = sec[(j + 1) % m]; ar += a[0] * b[1] - b[0] * a[1]; } const f = ar > 0;
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j < m; j++) { const k = (j + 1) % m, A = P[i][j], B = P[i][k], C = P[i + 1][k], D = P[i + 1][j], ua: P2 = [len[i] / S, per[j] / S], ub: P2 = [len[i] / S, per[j + 1] / S], uc: P2 = [len[i + 1] / S, per[j + 1] / S], ud: P2 = [len[i + 1] / S, per[j] / S]; if (f) { tri(A, B, C, ua, ub, uc); tri(A, C, D, ua, uc, ud); } else { tri(A, C, B, ua, uc, ub); tri(A, D, C, ua, ud, uc); } }
  if (o.tutup !== false) for (const [i, s] of [[0, f ? -1 : 1], [n - 1, f ? 1 : -1]] as const) for (let j = 1; j + 1 < m; j++) { const A = P[i][0], B = P[i][j], C = P[i][j + 1]; if (s > 0) tri(A, B, C, [0, 0], [0.1, 0], [0.1, 0.1]); else tri(A, C, B, [0, 0], [0.1, 0.1], [0.1, 0]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g; }
/** rounded rectangle section w x h (centre 0) for `sapu` */
export const kotakB = (w: number, h: number, r: number, n = 3): P2[] => { const o: P2[] = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i <= n; i++) { const a = (a0 + 90 * i / n) * Math.PI / 180; o.push([sx * (w / 2 - r) + Math.cos(a) * r, sy * (h / 2 - r) + Math.sin(a) * r]); } return o; };
/** lathe round the z axis (wheels): profile [radius, z] walked from the front centre outwards and then back (normals point out); uv u round, v along; `datar` = planar uv of a round picture with radius `datar` */
export function bubut(prof: P2[], n = 72, datar = 0, lipat = true) { const m = prof.length - 1, p: number[] = [], u: number[] = [], nn: number[] = []; const N = prof.slice(0, -1).map((a, i) => { const b = prof[i + 1], dr = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dr, dz) || 1; return [-dz / l, dr / l] as P2; });
  const nv = (j: number, seg: number): P2 => { if (lipat) { const a = N[seg], o = j === seg ? N[seg - 1] : N[seg + 1]; if (o && a[0] * o[0] + a[1] * o[1] > 0.8) { const x = a[0] + o[0], y = a[1] + o[1], l = Math.hypot(x, y); return [x / l, y / l]; } return a; } return N[seg]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = (k: number, q: number) => { const a = k / n * Math.PI * 2, [r, z] = prof[q], [nr, nz] = nv(q, j); p.push(Math.cos(a) * r, Math.sin(a) * r, z); nn.push(Math.cos(a) * nr, Math.sin(a) * nr, nz); if (datar) u.push(0.5 + Math.cos(a) * r / datar / 2, 0.5 + Math.sin(a) * r / datar / 2); else u.push(k / n, q / m); }; for (const [a, b] of [[i, j], [i + 1, j + 1], [i + 1, j], [i, j], [i, j + 1], [i + 1, j + 1]]) v(a, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g; }
/** a picture that lies on the skin of a side (s = 1 left, -1 right), readable from outside */
export const tempel = (z: (x: number, y: number) => number, cx: number, cy: number, w: number, h: number, s: 1 | -1, up = 0.004, n = 14) => jaring(n, n, (i, j) => { const x = cx + (i / n - 0.5) * w, y = cy + (j / n - 0.5) * h; return [x, y, s * (z(x, y) + up)]; }, (_p, i, j) => [s > 0 ? i / n : 1 - i / n, j / n], {pusat: [cx, cy, 0]});
