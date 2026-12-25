// ENGINE kit "balapan", the map of the race track (2026-12-23, "Bedul balapan" v2: the race has to travel round a real circuit). Pure maths, no 3D code.
// One closed lap, clockwise, 974 m: s = metres driven from the origin, o = metres to the right of the centre line. On the start straight s = x and o = z, so the start
// line (x 4.2), the grandstand (left) and the pits (right) of sirkuit.tsx keep their places. A right turn bends towards +z.
import type {V3} from './bentuk';
type Ruas = ['L', number] | ['B', number, number];
/** start straight · T1 right · short · T2 left · short · T3 right · back straight · S left / right · approach · HAIRPIN right · infield · T7 left · chicane right / left · straight · final corner right · start straight */
const RUAS: Ruas[] = [['L', 122], ['B', 30, 118], ['L', 14], ['B', 34, -78], ['L', 10], ['B', 38, 140], ['L', 151.46415883565254], ['B', 66, -34], ['B', 66, 34], ['L', 56], ['B', 17, 180], ['L', 24], ['B', 22, -96], ['L', 14], ['B', 26, 38], ['B', 26, -38], ['L', 56.51584597504772], ['B', 30, 96], ['L', 72]];
export const PETA = (() => { let x = 0, z = 0, h = 0, s = 0; return RUAS.map((r) => { const L = r[0] === 'L' ? r[1] : r[1] * Math.abs(r[2]) * Math.PI / 180, k = r[0] === 'L' ? 0 : Math.sign(r[2]) / r[1], q = {s, L, x, z, h, k}; if (k) { const h2 = h + k * L; x += (Math.sin(h2) - Math.sin(h)) / k; z -= (Math.cos(h2) - Math.cos(h)) / k; h = h2; } else { x += Math.cos(h) * L; z += Math.sin(h) * L; } s += L; return q; }); })();
export const PANJANG = PETA[PETA.length - 1].s + PETA[PETA.length - 1].L;
export const bungkus = (s: number) => ((s % PANJANG) + PANJANG) % PANJANG;
export type Titik = {x: number; z: number; h: number; k: number};
/** centre line at s: place, heading (0 = +x, clockwise seen from above), curvature (right +) */
export const titikS = (s: number): Titik => { s = bungkus(s); let i = PETA.length - 1; while (i > 0 && PETA[i].s > s) i--; const q = PETA[i], u = s - q.s, h = q.h + q.k * u; return q.k ? {x: q.x + (Math.sin(h) - Math.sin(q.h)) / q.k, z: q.z - (Math.cos(h) - Math.cos(q.h)) / q.k, h, k: q.k} : {x: q.x + Math.cos(h) * u, z: q.z + Math.sin(h) * u, h, k: 0}; };
/** world point at s, o metres to the right, y up */
export const dunia = (s: number, o = 0, y = 0): V3 => { const q = titikS(s); return [q.x - Math.sin(q.h) * o, y, q.z + Math.cos(q.h) * o]; };
/** ry of a car that drives along the track */
export const yawS = (s: number) => -titikS(s).h;
/** world vector from track parts: forward, up, right */
export const arahS = (s: number, maju: number, naik = 0, kanan = 0): V3 => { const h = titikS(s).h; return [Math.cos(h) * maju - Math.sin(h) * kanan, naik, Math.sin(h) * maju + Math.cos(h) * kanan]; };
/** borders of the track parts between s0 and s1, arcs in short steps */
export const bagiS = (s0: number, s1: number, lurus = 8, tikung = 1.1): number[] => { const L: number[] = [s0]; for (const q of PETA) { const a = Math.max(s0, q.s), b = Math.min(s1, q.s + q.L); if (b - a < 1e-6) continue; const n = Math.max(1, Math.ceil((b - a) / (q.k ? tikung : lurus))); for (let i = 1; i <= n; i++) L.push(a + (b - a) * i / n); } return L.filter((v, i) => !i || v - L[i - 1] > 1e-4); };
/** smooth step 0..1 between a and b */
export const mulusS = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** a value along the track through keys [s, value], smooth and without overshoot */
export const lewat = (K: [number, number][]) => (s: number) => { s = bungkus(s); if (s <= K[0][0]) return K[0][1]; const n = K.length; if (s >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (s > K[i + 1][0]) i++; return K[i][1] + (K[i + 1][1] - K[i][1]) * mulusS(s, K[i][0], K[i + 1][0]); };
/** names of the places (s) used by the story */
export const T1 = [122, PETA[2].s] as const, HAIRPIN = [PETA[10].s, PETA[11].s] as const, CHICANE = [PETA[14].s, PETA[16].s] as const, AKHIR = [PETA[17].s, PETA[18].s] as const;
/** the straight-on at the hairpin: where the Ferrari leaves the track (heading -x) */
export const LEPAS = titikS(HAIRPIN[0]);
/** distance of the guard rail from the centre line: left (outside of the lap), right (infield) */
export const BATAS_KI = lewat([[0, 10.7], [92, 10.7], [116, 12], [134, 25], [168, 25], [190, 14], [205, 11], [240, 11], [262, 15], [282, 25], [318, 25], [345, 14], [365, 12.5], [500, 12.5], [540, 13], [558, 19], [580, 15], [612, 15], [636, 31], [664, 31], [690, 15], [706, 11], [748, 11], [765, 12.5], [845, 12.5], [866, 24], [890, 24], [906, 12], [920, 10.7], [975, 10.7]]);
export const BATAS_KA = lewat([[0, 10.6], [122, 10.6], [190, 10.5], [206, 13], [220, 23], [236, 17], [250, 11], [345, 10.5], [365, 12], [498, 12], [512, 18], [530, 17], [548, 11.5], [600, 11.5], [634, 9.5], [686, 9.5], [706, 12], [718, 20], [740, 20], [752, 12], [850, 11.5], [904, 10.6], [975, 10.6]]);
/** the line the cars take: wide in, tight at the apex, wide out (right +) */
export const garisBalap = (() => { const N = 490, d = PANJANG / N, K = Array.from({length: N}, (_, i) => titikS(i * d).k), G = (sg: number) => K.map((_, i) => { let a = 0, w = 0; const n = Math.ceil(3 * sg / d); for (let j = -n; j <= n; j++) { const q = Math.exp(-0.5 * Math.pow(j * d / sg, 2)); a += q * K[(i + j + N) % N]; w += q; } return a / w; }), A = G(9), B = G(30), O = A.map((a, i) => Math.max(-3.5, Math.min(3.5, 128 * a - 92 * B[i]))); return (s: number) => { const u = bungkus(s) / d, i = Math.floor(u) % N, f = u - Math.floor(u); return O[i] + (O[(i + 1) % N] - O[i]) * f; }; })();
/** distance of a world point from the centre line */
const CUPLIK = Array.from({length: 490}, (_, i) => titikS(i * PANJANG / 490));
export const jarakTrek = (x: number, z: number) => { let m = 1e9; for (const q of CUPLIK) m = Math.min(m, Math.hypot(q.x - x, q.z - z)); return m; };
/** inside the lap? */
export const diDalam = (x: number, z: number) => { let c = false; for (let i = 0, j = CUPLIK.length - 1; i < CUPLIK.length; j = i++) { const a = CUPLIK[i], b = CUPLIK[j]; if ((a.z > z) !== (b.z > z) && x < (b.x - a.x) * (z - a.z) / (b.z - a.z) + a.x) c = !c; } return c; };
