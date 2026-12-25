// ENGINE chars/hdpaint (2026-12-22, made for "Kejar Setoran vs Warung Taburai"): the HD paint layer of the toon people (Look.hd).
// The user asked for deep, sharp texture on everything: hair drawn strand by strand, T-shirts with weave, seams and folds, headphones and mics
// with real parts. Pure canvas code (crisp strokes, no blur), shared by BOTH character tiers (chars/ and chars_full/ charparts).
// Coordinates: metres, y down; hair in units of the head radii (rx, ry), face centre = 0,0.
type G = CanvasRenderingContext2D;
type P2 = [number, number];
const rng = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);

/** closed smooth path through the midpoints of Q (units rx, ry); sharp = straight segments (spiky fringe) */
export function smoothPath(g: G, Q: P2[], rx: number, ry: number) { const n = Q.length, M = (i: number): P2 => [(Q[i % n][0] + Q[(i + 1) % n][0]) / 2 * rx, (Q[i % n][1] + Q[(i + 1) % n][1]) / 2 * ry];
  const [sx, sy] = M(n - 1); g.moveTo(sx, sy); for (let i = 0; i < n; i++) { const [x, y] = M(i); g.quadraticCurveTo(Q[i][0] * rx, Q[i][1] * ry, x, y); } g.closePath(); }
const cat = (P: P2[], u: number): P2 => { const n = P.length - 1, q = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(q), t = q - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
  const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); return [f(0), f(1)]; };
/** a tapered strand along a polyline (in metres) */
function strand(g: G, pts: P2[], w: number, col: string) { const L: P2[] = [], R: P2[] = [], n = pts.length - 1;
  for (let i = 0; i <= n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, k = w * 0.5 * Math.pow(Math.sin(Math.PI * (0.06 + 0.94 * i / n) ** 0.8), 0.8); L.push([pts[i][0] - dy / l * k, pts[i][1] + dx / l * k]); R.push([pts[i][0] + dy / l * k, pts[i][1] - dx / l * k]); }
  g.beginPath(); g.moveTo(...L[0]); for (const p of L.slice(1)) g.lineTo(...p); for (const p of R.reverse()) g.lineTo(...p); g.closePath(); g.fillStyle = col; g.fill(); }
/** a lock field: strands between two guide lines A and B (units rx, ry) */
type Field = {a: P2[]; b: P2[]; n: number};
export type HairHD = 'lepas' | 'poni' | 'jabrik';
type Def = {path: P2[]; fields: Field[]; shine: [P2, P2, P2][]};
const mirX = (P: P2[]): P2[] => P.map(([x, y]) => [-x, y]);
const DEF: Record<HairHD, Record<'front' | 'side' | 'back', Def>> = {
  // the guest: shoulder-length wavy hair, off-centre parting, two curtains past the cheeks, ends flicking out
  lepas: {
    front: {path: [[-1.0, 1.2], [-1.2, 1.38], [-1.36, 1.12], [-1.2, 0.74], [-1.34, 0.4], [-1.2, 0.02], [-1.25, -0.42], [-1.06, -0.84], [-0.74, -1.14], [-0.34, -1.27], [0.1, -1.2], [0.48, -1.26], [0.86, -1.06], [1.12, -0.74], [1.24, -0.3], [1.19, 0.08], [1.33, 0.46], [1.19, 0.82], [1.36, 1.16], [1.2, 1.4], [1.0, 1.22],
      [0.9, 1.0], [1.0, 0.7], [0.84, 0.36], [0.93, 0.06], [0.78, -0.26], [0.58, -0.5], [0.34, -0.66], [0.17, -0.96], [0.03, -0.66], [-0.24, -0.5], [-0.56, -0.42], [-0.8, -0.2], [-0.93, 0.1], [-0.82, 0.4], [-0.99, 0.72], [-0.88, 1.0]],
      fields: [{a: [[0.14, -0.98], [-0.1, -0.64], [-0.62, -0.38], [-0.9, 0.06], [-0.86, 0.42], [-0.98, 0.76], [-0.92, 1.18]], b: [[0.12, -1.22], [-0.62, -1.2], [-1.12, -0.7], [-1.22, -0.02], [-1.3, 0.42], [-1.2, 0.78], [-1.26, 1.32]], n: 96}, {a: [[0.18, -0.98], [0.4, -0.62], [0.72, -0.34], [0.9, 0.06], [0.86, 0.42], [0.99, 0.76], [0.92, 1.18]], b: [[0.16, -1.22], [0.62, -1.2], [1.12, -0.7], [1.22, -0.02], [1.3, 0.46], [1.2, 0.82], [1.27, 1.34]], n: 84}],
      shine: [[[-0.92, -0.7], [-0.62, -1.02], [-0.18, -1.08]], [[-1.06, -0.3], [-1.02, -0.52], [-0.94, -0.66]], [[0.4, -1.1], [0.78, -0.98], [0.98, -0.6]], [[-1.16, 0.2], [-1.12, 0.4], [-1.18, 0.56]], [[1.1, 0.2], [1.12, 0.4], [1.18, 0.56]]]},
    side: {path: [[1.0, -0.62], [0.72, -0.5], [0.46, -0.26], [0.24, 0.06], [0.32, 0.4], [0.12, 0.76], [0.26, 1.08], [0.08, 1.34], [-0.16, 1.18], [-0.38, 1.38], [-0.62, 1.2], [-0.9, 1.36], [-1.04, 1.08], [-1.26, 0.94], [-1.12, 0.52], [-1.27, 0.1], [-1.14, -0.4], [-1.08, -0.82], [-0.7, -1.14], [-0.2, -1.27], [0.32, -1.22], [0.78, -1.04], [1.06, -0.82]],
      fields: [{a: [[0.86, -0.78], [0.5, -0.4], [0.24, 0.0], [0.26, 0.4], [0.12, 0.8], [0.12, 1.24]], b: [[0.5, -1.16], [-0.2, -0.9], [-0.44, -0.2], [-0.34, 0.4], [-0.44, 0.84], [-0.36, 1.3]], n: 66}, {a: [[0.5, -1.16], [-0.2, -0.9], [-0.44, -0.2], [-0.34, 0.4], [-0.44, 0.84], [-0.36, 1.3]], b: [[0.2, -1.24], [-0.74, -1.1], [-1.14, -0.4], [-1.18, 0.3], [-1.14, 0.8], [-0.98, 1.24]], n: 84}],
      shine: [[[0.5, -1.02], [0.0, -1.12], [-0.4, -0.92]], [[-0.62, -0.92], [-0.92, -0.66], [-0.98, -0.3]], [[-0.2, 0.2], [-0.12, 0.4], [-0.24, 0.62]]]},
    back: {path: [[-1.0, 1.22], [-1.22, 1.36], [-1.32, 1.05], [-1.18, 0.7], [-1.3, 0.35], [-1.2, 0.0], [-1.22, -0.4], [-1.05, -0.82], [-0.72, -1.12], [-0.3, -1.26], [0.1, -1.22], [0.48, -1.24], [0.86, -1.04], [1.1, -0.72], [1.22, -0.3], [1.19, 0.08], [1.3, 0.45], [1.18, 0.8], [1.32, 1.12], [1.2, 1.36], [0.96, 1.22], [0.72, 1.4], [0.44, 1.24], [0.16, 1.42], [-0.14, 1.24], [-0.44, 1.42], [-0.72, 1.22]],
      fields: [{a: [[0.1, -1.1], [-0.02, -0.3], [0.04, 0.4], [-0.04, 0.8], [0.02, 1.3]], b: [[0.0, -1.2], [-1.0, -0.8], [-1.2, 0.0], [-1.24, 0.6], [-1.16, 1.28]], n: 90}, {a: [[0.12, -1.1], [0.0, -0.3], [0.06, 0.4], [-0.02, 0.8], [0.04, 1.3]], b: [[0.2, -1.2], [1.0, -0.8], [1.2, 0.0], [1.24, 0.6], [1.16, 1.28]], n: 90}],
      shine: [[[-0.8, -0.6], [-0.4, -0.86], [0.1, -0.8]], [[0.3, -0.84], [0.7, -0.66], [0.84, -0.3]]]},
  },
  // host A: a thick short mop with a choppy fringe over the forehead
  poni: {
    front: {path: [], fields: [{a: [[-0.05, -1.24], [-0.3, -0.9], [-0.42, -0.62], [-0.46, -0.32]], b: [[-0.2, -1.28], [-0.92, -1.0], [-1.08, -0.5], [-1.0, -0.04]], n: 70}, {a: [[-0.05, -1.24], [0.06, -0.9], [0.1, -0.62], [0.12, -0.32]], b: [[-0.05, -1.24], [-0.3, -0.9], [-0.42, -0.62], [-0.46, -0.32]], n: 46}, {a: [[-0.02, -1.24], [0.06, -0.9], [0.1, -0.62], [0.12, -0.32]], b: [[0.1, -1.26], [0.46, -0.94], [0.58, -0.62], [0.62, -0.34]], n: 46}, {a: [[0.05, -1.24], [0.46, -0.94], [0.58, -0.62], [0.62, -0.34]], b: [[0.2, -1.28], [0.92, -1.0], [1.08, -0.5], [1.0, -0.04]], n: 60}],
      shine: [[[-0.86, -0.72], [-0.6, -1.0], [-0.2, -1.08]], [[0.16, -1.1], [0.6, -1.04], [0.86, -0.72]]]},
    side: {path: [], fields: [{a: [[-0.2, -1.2], [0.4, -0.9], [0.7, -0.66], [0.92, -0.36]], b: [[-0.2, -1.2], [0.1, -0.7], [0.1, -0.3], [0.04, 0.06]], n: 60}, {a: [[-0.2, -1.2], [0.1, -0.7], [0.1, -0.3], [0.04, 0.06]], b: [[-0.2, -1.2], [-0.9, -0.9], [-1.08, -0.2], [-0.9, 0.46]], n: 80}], shine: [[[0.5, -0.98], [0.1, -1.1], [-0.4, -0.98]], [[-0.7, -0.8], [-0.94, -0.5], [-0.96, -0.16]]]},
    back: {path: [], fields: [{a: [[0.0, -1.1], [-0.02, -0.5], [0.0, 0.1], [0.0, 0.7]], b: [[-0.1, -1.24], [-0.94, -0.8], [-1.06, -0.2], [-0.8, 0.5]], n: 80}, {a: [[0.0, -1.1], [0.02, -0.5], [0.0, 0.1], [0.0, 0.7]], b: [[0.1, -1.24], [0.94, -0.8], [1.06, -0.2], [0.8, 0.5]], n: 80}], shine: [[[-0.7, -0.6], [-0.36, -0.84], [0.1, -0.8]]]},
  },
  // host B: clipped sides, the top brushed straight up off a high forehead
  jabrik: {
    front: {path: [], fields: [{a: [[-0.86, -0.56], [-0.9, -0.8], [-0.78, -1.08]], b: [[0.86, -0.56], [0.9, -0.8], [0.78, -1.08]], n: 4}, {a: [[-0.72, -0.72], [-0.66, -0.98], [-0.5, -1.3]], b: [[0.0, -0.78], [0.04, -1.06], [0.0, -1.5]], n: 64}, {a: [[0.0, -0.78], [0.04, -1.06], [0.0, -1.5]], b: [[0.72, -0.72], [0.66, -0.98], [0.58, -1.32]], n: 64}, {a: [[-0.92, -0.5], [-0.95, -0.3], [-0.95, -0.06]], b: [[-1.03, -0.7], [-1.05, -0.4], [-1.0, -0.06]], n: 26}, {a: [[0.92, -0.5], [0.95, -0.3], [0.95, -0.06]], b: [[1.03, -0.7], [1.05, -0.4], [1.0, -0.06]], n: 26}],
      shine: [[[-0.5, -0.92], [-0.44, -1.1], [-0.34, -1.24]], [[-0.24, -0.92], [-0.18, -1.14], [-0.1, -1.3]], [[0.14, -0.94], [0.2, -1.14], [0.24, -1.28]], [[0.44, -0.9], [0.48, -1.06], [0.5, -1.18]]]},
    side: {path: [], fields: [{a: [[0.68, -0.76], [0.84, -1.0], [0.86, -1.3]], b: [[0.1, -0.62], [0.0, -0.94], [0.16, -1.3]], n: 56}, {a: [[0.1, -0.62], [0.0, -0.94], [0.16, -1.3]], b: [[-0.6, -0.3], [-0.9, -0.6], [-0.7, -1.02]], n: 60}, {a: [[0.0, -0.4], [0.02, -0.1], [0.0, 0.08]], b: [[-0.9, -0.5], [-1.0, 0.0], [-0.74, 0.46]], n: 60}], shine: [[[0.5, -1.0], [0.6, -1.18], [0.66, -1.32]], [[0.1, -0.96], [0.16, -1.12], [0.24, -1.26]], [[-0.7, -0.8], [-0.9, -0.5], [-0.94, -0.2]]]},
    back: {path: [], fields: [{a: [[-0.9, -0.2], [-0.7, -0.8], [-0.4, -1.3]], b: [[0.0, 0.0], [0.0, -0.8], [0.0, -1.44]], n: 70}, {a: [[0.0, 0.0], [0.0, -0.8], [0.0, -1.44]], b: [[0.9, -0.2], [0.7, -0.8], [0.4, -1.3]], n: 70}, {a: [[-0.9, -0.2], [-0.9, 0.1], [-0.6, 0.5]], b: [[0.9, -0.2], [0.9, 0.1], [0.6, 0.5]], n: 70}], shine: [[[-0.4, -0.9], [-0.36, -1.06], [-0.3, -1.2]], [[0.1, -0.94], [0.12, -1.1], [0.14, -1.26]]]},
  },
};
/** spiky / mixed outlines (drawn with a few curves instead of the midpoint spline) */
const seg = (g: G, rx: number, ry: number, P: P2[], first = false) => P.forEach(([x, y], i) => first && i === 0 ? g.moveTo(x * rx, y * ry) : g.lineTo(x * rx, y * ry));
function outline(g: G, st: HairHD, v: 'front' | 'side' | 'back', rx: number, ry: number) {
  const D = DEF[st][v]; if (D.path.length) { smoothPath(g, D.path, rx, ry); return; }
  const q = (cx: number, cy: number, x: number, y: number) => g.quadraticCurveTo(cx * rx, cy * ry, x * rx, y * ry);
  if (st === 'poni') {
    if (v === 'front') { g.moveTo(-1.0 * rx, 0.06 * ry); q(-1.13, -0.3, -1.06, -0.68); q(-1.0, -0.98, -0.78, -1.08); q(-0.62, -1.26, -0.38, -1.22); q(-0.2, -1.36, 0.04, -1.27); q(0.26, -1.36, 0.46, -1.21); q(0.74, -1.2, 0.84, -1.02); q(1.04, -0.92, 1.07, -0.66); q(1.13, -0.3, 1.0, 0.06);
      q(0.9, -0.12, 0.88, -0.34); for (const [cx, cy, x, y] of [[0.82, -0.3, 0.72, -0.28], [0.7, -0.42, 0.62, -0.5], [0.56, -0.38, 0.42, -0.3], [0.4, -0.44, 0.32, -0.54], [0.24, -0.38, 0.1, -0.27], [0.08, -0.44, -0.02, -0.55], [-0.1, -0.4, -0.26, -0.29], [-0.26, -0.44, -0.36, -0.54], [-0.42, -0.38, -0.58, -0.28], [-0.58, -0.42, -0.68, -0.5], [-0.74, -0.36, -0.86, -0.28]]) q(cx, cy, x, y); q(-0.9, -0.12, -1.0, 0.06); }
    else if (v === 'side') { g.moveTo(0.97 * rx, -0.3 * ry); q(0.84, -0.44, 0.76, -0.56); q(0.66, -0.4, 0.52, -0.34); q(0.5, -0.5, 0.42, -0.58); q(0.24, -0.4, 0.1, -0.3); q(0.12, -0.06, 0.05, 0.14); q(-0.06, 0.06, -0.08, -0.1); q(-0.3, -0.14, -0.38, 0.1); q(-0.36, 0.36, -0.46, 0.58); g.lineTo(-0.66 * rx, 0.5 * ry); g.lineTo(-0.84 * rx, 0.6 * ry); q(-1.06, 0.3, -1.1, -0.1); q(-1.16, -0.66, -0.82, -1.0); q(-0.62, -1.24, -0.34, -1.22); q(-0.1, -1.36, 0.14, -1.26); q(0.4, -1.32, 0.56, -1.14); q(0.86, -1.08, 0.94, -0.84); q(1.12, -0.62, 0.97, -0.3); }
    else { g.moveTo(-0.62 * rx, 0.62 * ry); g.lineTo(-0.92 * rx, 0.4 * ry); q(-1.14, -0.1, -1.05, -0.6); q(-0.9, -1.0, -0.6, -1.14); q(-0.3, -1.34, 0.0, -1.26); q(0.34, -1.34, 0.62, -1.12); q(0.94, -0.96, 1.05, -0.6); q(1.14, -0.1, 0.92, 0.4); g.lineTo(0.62 * rx, 0.62 * ry); g.lineTo(0.3 * rx, 0.7 * ry); g.lineTo(0.0, 0.8 * ry); g.lineTo(-0.3 * rx, 0.7 * ry); }
  } else {   // jabrik
    if (v === 'front') { g.moveTo(-0.97 * rx, 0.0); q(-1.08, -0.34, -1.02, -0.7); q(-0.98, -0.94, -0.8, -1.04); for (const [cx, cy, x, y] of [[-0.72, -1.2, -0.6, -1.32], [-0.52, -1.22, -0.44, -1.2], [-0.36, -1.36, -0.22, -1.46], [-0.18, -1.36, -0.12, -1.32], [-0.02, -1.44, 0.12, -1.54], [0.14, -1.42, 0.2, -1.34], [0.3, -1.4, 0.44, -1.44], [0.44, -1.3, 0.5, -1.22], [0.6, -1.26, 0.72, -1.26], [0.74, -1.12, 0.82, -1.04]]) q(cx, cy, x, y); q(0.98, -0.94, 1.02, -0.7); q(1.08, -0.34, 0.97, 0.0);
      q(0.9, -0.2, 0.9, -0.44); q(0.88, -0.62, 0.72, -0.7); q(0.46, -0.72, 0.3, -0.8); q(0.0, -0.7, -0.3, -0.8); q(-0.5, -0.72, -0.72, -0.7); q(-0.88, -0.62, -0.9, -0.44); q(-0.9, -0.2, -0.97, 0.0); }
    else if (v === 'side') { g.moveTo(0.74 * rx, -0.72 * ry); q(0.4, -0.62, 0.2, -0.46); q(0.08, -0.2, 0.06, 0.12); q(-0.06, 0.04, -0.08, -0.1); q(-0.3, -0.14, -0.38, 0.1); q(-0.36, 0.34, -0.48, 0.54); g.lineTo(-0.84 * rx, 0.54 * ry); q(-1.04, 0.24, -1.07, -0.2); q(-1.08, -0.76, -0.72, -1.04); for (const [cx, cy, x, y] of [[-0.6, -1.2, -0.44, -1.2], [-0.34, -1.14, -0.26, -1.2], [-0.12, -1.34, 0.04, -1.36], [0.1, -1.26, 0.2, -1.3], [0.34, -1.46, 0.5, -1.48], [0.54, -1.38, 0.64, -1.4], [0.78, -1.5, 0.94, -1.44]]) q(cx, cy, x, y); q(1.04, -1.1, 0.9, -0.9); q(0.84, -0.78, 0.74, -0.72); }
    else { g.moveTo(-0.6 * rx, 0.56 * ry); g.lineTo(-0.9 * rx, 0.34 * ry); q(-1.08, -0.1, -1.02, -0.66); q(-0.94, -0.96, -0.72, -1.12); for (const [cx, cy, x, y] of [[-0.6, -1.3, -0.44, -1.34], [-0.34, -1.26, -0.28, -1.28], [-0.14, -1.46, 0.02, -1.5], [0.08, -1.36, 0.16, -1.34], [0.3, -1.42, 0.46, -1.38], [0.54, -1.24, 0.72, -1.12]]) q(cx, cy, x, y); q(0.94, -0.96, 1.02, -0.66); q(1.08, -0.1, 0.9, 0.34); g.lineTo(0.6 * rx, 0.56 * ry); g.lineTo(0.0, 0.72 * ry); }
  }
  g.closePath(); }
/** hair of an HD head: dark base, ~200 tapered strands along the flow, two tones of shine. inkEdge strokes the outline (the tier's own ink) */
export function hairHD(g: G, st: HairHD, rx: number, ry: number, v: 'front' | 'side' | 'back', col: string, inkEdge: (P: () => void) => void) {
  const D = DEF[st][v], r = rng(st.length * 131 + v.length * 17), P = () => { g.beginPath(); outline(g, st, v, rx, ry); };
  P(); g.fillStyle = col; g.fill(); g.save(); P(); g.clip();
  const tones = ['rgba(6,4,10,.9)', 'rgba(72,66,88,.85)', 'rgba(6,4,10,.75)', 'rgba(104,96,124,.75)', 'rgba(50,45,62,.95)', 'rgba(134,126,156,.6)'];
  for (const F of D.fields) for (let k = 0; k < F.n; k++) { const s = (k + r()) / F.n, u0 = r() * 0.55, u1 = Math.min(1.04, u0 + 0.35 + 0.5 * r()), pts: P2[] = [], wob = (r() - 0.5) * 0.05, ph = r() * 6;
    for (let i = 0; i <= 12; i++) { const u = u0 + (u1 - u0) * i / 12, a = cat(F.a, u), b = cat(F.b, u), w = wob * Math.sin(ph + u * 5); pts.push([(a[0] + (b[0] - a[0]) * s + w) * rx, (a[1] + (b[1] - a[1]) * s) * ry]); }
    strand(g, pts, 0.0036 + 0.0062 * r(), tones[Math.floor(r() * tones.length)]); }
  // shine: bundles of short bright strands following the crown
  for (const [a, c, b] of D.shine) for (let k = 0; k < 7; k++) { const o = (k - 3) * 0.022, pts: P2[] = [], e0 = 0.12 * r(), e1 = 1 - 0.12 * r(); for (let i = 0; i <= 10; i++) { const t = e0 + (e1 - e0) * i / 10, q = 1 - t; pts.push([(q * q * a[0] + 2 * q * t * c[0] + t * t * b[0] + o * 0.6) * rx, (q * q * a[1] + 2 * q * t * c[1] + t * t * b[1] + o) * ry]); }
    strand(g, pts, 0.004 + 0.004 * r(), k % 2 ? 'rgba(226,224,244,.8)' : 'rgba(160,156,190,.8)'); }
  g.restore(); inkEdge(P);
}

// ---------- clothes ----------
/** T-shirt relief, clipped to the body by the caller: knit rows, folds (dark groove + light ridge), shoulder seams, hem stitches. y0 / y1 = top / bottom, hw = half width */
export function teeHD(g: G, y0: number, y1: number, hw: number, view: 'front' | 'side' | 'back', dark: boolean, seed = 5) {
  const r = rng(seed * 97 + 13), hi = dark ? '255,255,255' : '255,255,255', lo = '0,0,0';
  // knit: tiny V stitches
  g.lineWidth = 0.0013; for (let y = y0; y < y1; y += 0.0058) { g.beginPath(); for (let x = -hw * 1.2; x < hw * 1.2; x += 0.0058) { g.moveTo(x, y); g.lineTo(x + 0.0029, y + 0.0034); g.lineTo(x + 0.0058, y); } g.strokeStyle = `rgba(${Math.round(y * 1e4) % 2 ? hi : lo},${dark ? 0.085 : 0.06})`; g.stroke(); }
  // folds
  const F = (a: P2, c: P2, b: P2, w: number, k: number) => { const pts = (o: number): P2[] => Array.from({length: 13}, (_, i) => { const t = i / 12, q = 1 - t; return [q * q * a[0] + 2 * q * t * c[0] + t * t * b[0] + o * 0.4, q * q * a[1] + 2 * q * t * c[1] + t * t * b[1] + o] as P2; }); strand(g, pts(0), w, `rgba(${lo},${(dark ? 0.62 : 0.22) * k})`); strand(g, pts(w * 0.72), w * 0.62, `rgba(${hi},${(dark ? 0.2 : 0.5) * k})`); };
  const H = y1 - y0;
  if (view === 'front') for (const s of [-1, 1]) { F([s * hw * 0.98, y0 + H * 0.3], [s * hw * 0.66, y0 + H * 0.36], [s * hw * 0.42, y0 + H * 0.5], 0.013, 1); F([s * hw * 1.0, y0 + H * 0.38], [s * hw * 0.74, y0 + H * 0.47], [s * hw * 0.56, y0 + H * 0.62], 0.011, 0.9); F([s * hw * 0.36, y0 + H * 0.1], [s * hw * 0.5, y0 + H * 0.17], [s * hw * 0.78, y0 + H * 0.2], 0.008, 0.7);
    F([s * hw * 1.0, y0 + H * 0.68], [s * hw * 0.6, y0 + H * 0.78], [s * hw * 0.16, y0 + H * 0.75], 0.014, 1); F([s * hw * 1.0, y0 + H * 0.8], [s * hw * 0.52, y0 + H * 0.9], [s * hw * 0.05, y0 + H * 0.86], 0.012, 0.9); F([s * hw * 0.92, y0 + H * 0.56], [s * hw * 0.7, y0 + H * 0.64], [s * hw * 0.44, y0 + H * 0.65], 0.008, 0.7); }
  else { F([-hw * 0.9, y0 + H * 0.4], [-hw * 0.2, y0 + H * 0.52], [hw * 0.7, y0 + H * 0.46], 0.012, 1); F([-hw, y0 + H * 0.66], [-hw * 0.1, y0 + H * 0.8], [hw * 0.8, y0 + H * 0.7], 0.014, 1); F([-hw * 0.9, y0 + H * 0.82], [0, y0 + H * 0.92], [hw * 0.9, y0 + H * 0.82], 0.011, 0.9); F([hw * 0.2, y0 + H * 0.2], [hw * 0.0, y0 + H * 0.36], [-hw * 0.3, y0 + H * 0.4], 0.009, 0.8); }
  for (let i = 0; i < 14; i++) { const x = (r() - 0.5) * 2 * hw, y = y0 + H * (0.25 + 0.7 * r()), L = 0.02 + 0.03 * r(), a = (r() - 0.5) * 0.9; strand(g, [[x, y], [x + L * 0.5 * Math.cos(a), y + L * 0.5 * Math.sin(a) + 0.003], [x + L * Math.cos(a), y + L * Math.sin(a)]], 0.0045, r() > 0.5 ? `rgba(${hi},${dark ? 0.13 : 0.4})` : `rgba(${lo},${dark ? 0.5 : 0.14})`); }
  // shoulder seams + hem: twin needle stitches
  const st = (x0: number, yy0: number, x1: number, yy1: number) => { g.setLineDash([0.0052, 0.0036]); g.beginPath(); g.moveTo(x0, yy0); g.lineTo(x1, yy1); g.lineWidth = 0.0019; g.strokeStyle = `rgba(${hi},${dark ? 0.34 : 0.7})`; g.stroke(); g.setLineDash([]); };
  if (view !== 'side') for (const s of [-1, 1]) { st(s * hw * 0.3, y0 + 0.022, s * hw * 0.86, y0 + 0.05); st(s * hw * 0.3, y0 + 0.027, s * hw * 0.86, y0 + 0.055); }
  for (const o of [0.018, 0.025]) st(-hw * 1.2, y1 - o, hw * 1.2, y1 - o);
}
/** host A's chest print: a round green-to-teal brushed badge with our own lettering (ASIK!) - never a real brand */
export function badgeHD(g: G, x: number, y: number, R: number, txt: string) {
  g.save(); g.translate(x, y); const r = rng(77); g.save(); g.beginPath(); g.ellipse(0, 0, R * 1.12, R, 0, 0, 7); g.clip();
  for (let i = 0; i < 46; i++) { const yy = -R + (2 * R * i) / 45, u = i / 45, c = [Math.round(60 + (30 - 60) * u), Math.round(224 + (190 - 224) * u), Math.round(120 + (220 - 120) * u)], w = R * (1.0 + 0.12 * r()); g.beginPath(); g.moveTo(-w * (0.9 + 0.2 * r()), yy + 0.003 * (r() - 0.5)); g.lineTo(w * (0.9 + 0.2 * r()), yy - R * 0.16); g.lineWidth = R * 0.05 * (0.5 + r()); g.strokeStyle = `rgba(${c.join(',')},${0.7 + 0.3 * r()})`; g.stroke(); }
  g.restore(); g.beginPath(); g.ellipse(0, 0, R * 1.1, R * 0.98, 0, 0, 7); g.lineWidth = R * 0.07; g.strokeStyle = '#2fe6a6'; g.stroke(); g.beginPath(); g.ellipse(0, 0, R * 0.96, R * 0.84, 0, 0, 7); g.lineWidth = R * 0.03; g.strokeStyle = '#0c1a1c'; g.stroke();
  g.save(); g.scale(R / 100, R / 100); g.font = '64px "Archivo Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.rotate(-0.08); g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = '#0b1218'; g.strokeText(txt, 0, 4); g.fillStyle = '#eafff6'; g.fillText(txt, 0, 4); g.restore(); g.restore(); }
/** host B's chest print: three tiny pineapples (yellow, red, green) in a column, embroidered */
export function pinesHD(g: G, x: number, y: number, s: number) { [['#ffcf2f', 0], ['#ff5a3a', 1], ['#35d07a', 2]].forEach(([c, i]) => { const yy = y + (i as number) * s * 2.7; g.beginPath(); g.ellipse(x, yy, s * 0.72, s, 0, 0, 7); g.fillStyle = c as string; g.fill(); g.lineWidth = s * 0.16; g.strokeStyle = 'rgba(0,0,0,.55)'; for (const a of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(x + a * s - s * 0.5, yy - s * 0.7); g.lineTo(x + a * s + s * 0.5, yy + s * 0.7); g.moveTo(x + a * s + s * 0.5, yy - s * 0.7); g.lineTo(x + a * s - s * 0.5, yy + s * 0.7); g.stroke(); }
    for (const a of [-0.6, 0, 0.6]) { g.beginPath(); g.moveTo(x - s * 0.22, yy - s * 0.86); g.lineTo(x + a * s * 0.9, yy - s * 1.75); g.lineTo(x + s * 0.22, yy - s * 0.86); g.closePath(); g.fillStyle = '#7be06a'; g.fill(); } }); }

// ---------- gear ----------
/** over-ear headphones, front / back or side: padded band with stitches, steel yoke, leather cushions with a seam, a matte cup with rings */
export function phonesHD(g: G, side: boolean, rx: number, ry: number, top: number, INK: string, acc?: string) {
  const band = (path: () => void) => { g.lineCap = 'round'; path(); g.lineWidth = 0.047; g.strokeStyle = INK; g.stroke(); path(); g.lineWidth = 0.032; g.strokeStyle = '#2d2c35'; g.stroke(); path(); g.lineWidth = 0.021; g.strokeStyle = '#43414e'; g.stroke(); path(); g.setLineDash([0.007, 0.006]); g.lineWidth = 0.0028; g.strokeStyle = '#a9a6b8'; g.stroke(); g.setLineDash([]); g.lineCap = 'butt'; };
  const ring = (x: number, y: number, w: number, h: number, c: string, lw = 0, lc = INK) => { g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fillStyle = c; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = lc; g.stroke(); } };
  if (side) { const ex = -rx * 0.18, ey = ry * 0.1; band(() => { g.beginPath(); g.moveTo(ex - 0.01, ey - 0.06); g.quadraticCurveTo(ex - rx * 0.08, -top * 0.95, ex + rx * 0.06, -top); });
    g.beginPath(); g.moveTo(ex - 0.03, ey + 0.004); g.lineTo(ex - 0.02, ey - 0.13); g.lineTo(ex + 0.012, ey - 0.13); g.lineTo(ex + 0.026, ey + 0.004); g.closePath(); g.fillStyle = acc ?? '#8d8b9c'; g.fill(); g.lineWidth = 0.007; g.strokeStyle = INK; g.stroke();
    ring(ex, ey, 0.071, 0.088, '#1c1b22', 0.011); ring(ex, ey, 0.056, 0.071, '#34323d', 0.004, '#0c0b10'); ring(ex, ey, 0.04, 0.05, '#23222a', acc ? 0.0075 : 0.0036, acc ?? '#6d6a7e'); ring(ex, ey, 0.024, 0.03, acc ?? '#3c3a47', 0.003, acc ? INK : '#8f8ca2');
    g.beginPath(); g.ellipse(ex, ey, 0.049, 0.062, 0, 3.6, 4.9); g.lineWidth = 0.007; g.strokeStyle = 'rgba(255,255,255,.6)'; g.stroke(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; ring(ex + Math.cos(a) * 0.0135, ey + Math.sin(a) * 0.0165, 0.0021, 0.0021, '#0d0c12'); } return; }
  const cx = rx * 0.99, cy = 0.012; band(() => { g.beginPath(); g.moveTo(-cx + 0.002, cy - 0.066); g.bezierCurveTo(-cx - 0.03, -top * 1.3, cx + 0.03, -top * 1.3, cx - 0.002, cy - 0.066); });
  for (const s of [-1, 1]) { const x = s * cx; g.beginPath(); g.moveTo(x - 0.011, cy - 0.12); g.lineTo(x + 0.011, cy - 0.12); g.lineTo(x + 0.013 + s * 0.006, cy - 0.05); g.lineTo(x - 0.013 + s * 0.006, cy - 0.05); g.closePath(); g.fillStyle = acc ?? '#9d9aae'; g.fill(); g.lineWidth = 0.006; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#2a2932'; for (const y of [-0.105, -0.092, -0.079]) g.fillRect(x - 0.006, cy + y, 0.012, 0.0028);
    ring(x - s * 0.014, cy, 0.029, 0.08, '#3b3945', 0.01); ring(x + s * 0.012, cy, 0.031, 0.078, '#1c1b22', 0.01);
    g.beginPath(); g.ellipse(x - s * 0.014, cy, 0.018, 0.064, 0, 0, 7); g.setLineDash([0.005, 0.005]); g.lineWidth = 0.0024; g.strokeStyle = 'rgba(210,206,228,.6)'; g.stroke(); g.setLineDash([]);
    g.beginPath(); g.ellipse(x + s * 0.013, cy, 0.021, 0.06, 0, s > 0 ? 3.5 : 3.7, s > 0 ? 4.6 : 5.4); g.lineWidth = 0.0058; g.strokeStyle = 'rgba(255,255,255,.62)'; g.stroke(); g.beginPath(); g.ellipse(x + s * 0.014, cy + 0.004, 0.013, 0.043, 0, 0, 7); g.lineWidth = acc ? 0.0062 : 0.003; g.strokeStyle = acc ?? '#6d6a7e'; g.stroke(); }
}
/** corded dynamic mic, upright, the fist at 0,0 (drawn by the caller): steel mesh ball with a chrome ring, a knurled neck, a switch, a cable with a plug */
export function micHD(g: G, INK: string, cord: boolean) {
  if (cord) { const c = () => { g.beginPath(); g.moveTo(0, 0.05); g.bezierCurveTo(0.004, 0.11, 0.05, 0.12, 0.034, 0.18); }; c(); g.lineWidth = 0.014; g.strokeStyle = INK; g.stroke(); c(); g.lineWidth = 0.0065; g.strokeStyle = '#3a3844'; g.stroke(); c(); g.setLineDash([0.004, 0.006]); g.lineWidth = 0.0024; g.strokeStyle = '#8c89a0'; g.stroke(); g.setLineDash([]); }
  g.beginPath(); g.moveTo(-0.013, 0.05); g.lineTo(-0.0165, -0.078); g.lineTo(0.0165, -0.078); g.lineTo(0.013, 0.05); g.closePath(); g.fillStyle = '#26252e'; g.fill(); g.lineWidth = 0.0085; g.strokeStyle = INK; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.34)'; g.fillRect(-0.0095, -0.072, 0.0036, 0.112); g.fillStyle = '#c9c6d6'; g.fillRect(0.001, -0.056, 0.0066, 0.013); g.fillStyle = '#e2312b'; g.fillRect(0.0022, -0.054, 0.0042, 0.0046);
  g.beginPath(); g.rect(-0.0205, -0.094, 0.041, 0.018); g.fillStyle = '#b9b6c8'; g.fill(); g.lineWidth = 0.0075; g.strokeStyle = INK; g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-0.016, -0.091, 0.012, 0.0045); g.fillStyle = 'rgba(30,26,40,.5)'; for (let x = -0.017; x < 0.018; x += 0.0045) g.fillRect(x, -0.084, 0.0016, 0.007);
  g.beginPath(); g.arc(0, -0.121, 0.0345, 0, 7); g.fillStyle = '#4a4856'; g.fill(); g.lineWidth = 0.01; g.strokeStyle = INK; g.stroke();
  g.save(); g.beginPath(); g.arc(0, -0.121, 0.031, 0, 7); g.clip(); g.lineWidth = 0.0016; for (let i = -14; i <= 14; i++) { const o = i * 0.0056; g.strokeStyle = 'rgba(214,211,230,.9)'; g.beginPath(); g.moveTo(o - 0.04, -0.161); g.lineTo(o + 0.04, -0.081); g.stroke(); g.strokeStyle = 'rgba(18,16,26,.9)'; g.beginPath(); g.moveTo(o + 0.04, -0.161); g.lineTo(o - 0.04, -0.081); g.stroke(); }
  g.beginPath(); g.arc(0.006, -0.111, 0.034, 0, 7); g.arc(-0.006, -0.126, 0.03, 0, 7, true); g.fillStyle = 'rgba(10,8,16,.42)'; g.fill(); g.beginPath(); g.ellipse(-0.012, -0.135, 0.0085, 0.0058, -0.7, 0, 7); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(); g.restore();
  g.beginPath(); g.moveTo(-0.034, -0.119); g.quadraticCurveTo(0, -0.107, 0.034, -0.119); g.lineWidth = 0.0066; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.0036; g.strokeStyle = '#d9d6e6'; g.stroke(); }
/** hugged cushion: yellow canvas weave, a black dashed border, our own fat black lettering, piping and corner tufts (drawn round 0,0, about 0.46 x 0.4 m) */
export function cushionHD(g: G, INK: string) {
  const P = () => { g.beginPath(); g.moveTo(-0.215, -0.185); g.quadraticCurveTo(0, -0.145, 0.215, -0.185); g.quadraticCurveTo(0.245, -0.192, 0.228, -0.16); g.quadraticCurveTo(0.19, 0, 0.228, 0.16); g.quadraticCurveTo(0.24, 0.198, 0.2, 0.186); g.quadraticCurveTo(0, 0.15, -0.2, 0.186); g.quadraticCurveTo(-0.24, 0.198, -0.228, 0.16); g.quadraticCurveTo(-0.19, 0, -0.228, -0.16); g.quadraticCurveTo(-0.245, -0.192, -0.215, -0.185); g.closePath(); };
  P(); g.lineWidth = 0.02; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#f2cf1c'; g.fill(); g.save(); P(); g.clip(); const r = rng(9);
  g.lineWidth = 0.0014; for (let i = -60; i < 60; i++) { g.strokeStyle = i % 2 ? 'rgba(150,104,0,.26)' : 'rgba(255,246,150,.5)'; g.beginPath(); g.moveTo(i * 0.0046, -0.21); g.lineTo(i * 0.0046, 0.21); g.stroke(); g.strokeStyle = i % 2 ? 'rgba(150,104,0,.2)' : 'rgba(255,246,150,.4)'; g.beginPath(); g.moveTo(-0.26, i * 0.0046); g.lineTo(0.26, i * 0.0046); g.stroke(); }
  g.beginPath(); g.moveTo(-0.26, 0.21); g.lineTo(-0.26, 0.09); g.quadraticCurveTo(0, 0.15, 0.26, 0.05); g.lineTo(0.26, 0.21); g.closePath(); g.fillStyle = 'rgba(176,118,0,.34)'; g.fill();
  for (const [a, c, b, w] of [[[-0.2, -0.16], [-0.13, -0.1], [-0.12, -0.05], 0.011], [[0.2, -0.16], [0.14, -0.11], [0.13, -0.06], 0.01], [[-0.2, 0.16], [-0.14, 0.1], [-0.1, 0.1], 0.011], [[0.2, 0.16], [0.14, 0.11], [0.12, 0.06], 0.011], [[-0.06, 0.16], [0, 0.12], [0.07, 0.15], 0.008]] as [P2, P2, P2, number][]) { const pts: P2[] = Array.from({length: 11}, (_, i) => { const t = i / 10, q = 1 - t; return [q * q * a[0] + 2 * q * t * c[0] + t * t * b[0], q * q * a[1] + 2 * q * t * c[1] + t * t * b[1]]; }); strand(g, pts, w, 'rgba(120,74,0,.62)'); strand(g, pts.map(([x, y]) => [x + 0.004, y + 0.005]), w * 0.6, 'rgba(255,248,170,.8)'); }
  g.save(); g.scale(0.001, 0.001); g.rotate(-0.1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17141b'; (['YAPPER', 'STUDIO'] as const).forEach((t, i) => { const F = (n: number) => `${n}px "Archivo Black", Impact, sans-serif`; g.font = F(100); const fs = 100 * 352 / g.measureText(t).width; g.font = F(fs); g.fillText(t, 0, i ? 46 : -44); }); g.fillStyle = 'rgba(255,240,140,.2)'; for (let i = 0; i < 90; i++) g.fillRect(-170 + 340 * r(), -100 + 200 * r(), 8 + 14 * r(), 1.6); g.restore();
  g.restore(); g.save(); g.scale(0.86, 0.84); P(); g.restore(); g.setLineDash([0.011, 0.008]); g.lineWidth = 0.0036; g.strokeStyle = '#2a2016'; g.stroke(); g.setLineDash([]); P(); g.lineWidth = 0.0125; g.strokeStyle = INK; g.stroke(); }
