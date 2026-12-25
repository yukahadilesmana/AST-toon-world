// loncat.ts: finds one-frame glitches in the STAGING before anything is rendered (seconds, no pictures).
//   cd engine && npx tsx --tsconfig src/videos/<slug>/tsconfig.json src/engine/check/loncat.ts
// Inside one camera shot (a cut = the camera jumps) it reports, for everything that is in the picture:
//   MUNCUL / HILANG   a person who pops in or out in the middle of a shot
//   LONCAT            a person, ball, cone or effect card that moves > 0.3 m in one frame although it was not already moving that fast
//   KEDIP             a pose, face, body view (front / side / back + left / right, as rig.tsx picks it from the movement), big-screen text or effect card that lasts < 4 frames
//   ANGKA             any number of the staging (angle, size, opening, tear ...) that is far off for one or two frames: a decaying shake used before its start, a clamp that is missing
// Things on purpose (a smoke puff, a kid running in from outside) can be ignored: read the list, look at the frames.
import * as THREE from 'three';
import {TOTAL} from '../core/clock';
import {stage, velocities} from '../core/staging';
import {camAt, applyCam, oldF, ASPECT} from '../camera/camera';
type V3 = [number, number, number];
const cam = new THREE.PerspectiveCamera(40, ASPECT, 0.05, 200), pos: V3[] = [], qs: THREE.Quaternion[] = [], vm: THREE.Matrix4[] = [], kunci: string[] = [];
for (let f = 0; f < TOTAL; f++) { const c = camAt(f / 30); applyCam(cam, c); kunci.push(c.key); cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); pos.push(cam.position.toArray() as V3); qs.push(cam.quaternion.clone()); vm.push(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); }
const dl = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lompat = (f: number) => dl(pos[f], pos[f - 1]) + 2 * qs[f].angleTo(qs[f - 1]);
const potong = Array.from({length: TOTAL}, (_, f) => { if (f === 0) return true; const d = lompat(f), s = Math.max(f > 1 ? lompat(f - 1) : 0, f < TOTAL - 1 ? lompat(f + 1) : 0); return kunci[f] !== kunci[f - 1] ? d > 0.12 && d > 2 * s : d > 0.6 && d > 5 * s; });
const v = new THREE.Vector3(), tampak = (f: number, p: V3, m = 0.15) => { v.set(...p).applyMatrix4(vm[f]); return v.z < 1 && Math.abs(v.x) < 1 + m && Math.abs(v.y) < 1 + m; };
type It = {id: string; p: V3; tanda: string[]; orang: boolean; besar: number};
/** the view a person is drawn in: the same rule as Character in rig.tsx (moving across the picture = side view, facing the way he moves) */
const hadap = (q: any, u: THREE.Vector3 | null, c: V3) => { const yaw = Math.atan2(c[0] - q.p[0], c[2] - q.p[2]), auto = !q.view || q.view === 'auto'; let w = auto ? 'front' : q.view, d = q.dir ?? 1; const pilih = (x: number, z: number) => { if (auto) w = Math.abs(x) > 0.6 ? 'side' : z >= 0 ? 'front' : 'back'; if (q.dir === undefined) d = x >= 0 ? 1 : -1; };
  if (q.face !== undefined && auto) pilih(Math.sin(q.face - yaw), Math.cos(q.face - yaw)); const n = u ? Math.hypot(u.x, u.z) : 0; if (u && n > 0.0015) pilih((u.x * Math.cos(yaw) - u.z * Math.sin(yaw)) / n, (u.x * Math.sin(yaw) + u.z * Math.cos(yaw)) / n); return w === 'side' ? `side ${d > 0 ? 'right' : 'left'}` : w; };
const daftar = (f: number): Map<string, It> => {
  const st: any = stage(oldF(f / 30)), gerak = velocities(oldF(f / 30), st), M = new Map<string, It>(), put = (i: It) => { let k = i.id, n = 1; while (M.has(k)) k = `${i.id}#${++n}`; M.set(k, i); };
  for (const [i, q] of st.people.entries()) put({id: q.who, p: [q.p[0], q.p[1] + 0.9 - 0.6 * Math.max(+(q.lie ?? 0), q.floor ? 1 : 0), q.p[2]], tanda: [q.act, q.expr, hadap(q, gerak[i], pos[f])], orang: true, besar: 1});
  for (const key of Object.keys(st)) { const T = st[key]; if (!T || typeof T !== 'object' || Array.isArray(T) || key === 'things') continue;
    if (typeof T.layar === 'string') put({id: 'layar', p: [NaN, 0, 0], tanda: [T.layar], orang: false, besar: 1});
    for (const k of Object.keys(T)) { const L = T[k]; if (Array.isArray(L) && L.length === 3 && L.every((n: unknown) => typeof n === 'number')) put({id: k, p: L as V3, tanda: [], orang: false, besar: 1}); else if (Array.isArray(L)) L.forEach((q: any, i: number) => { const p = Array.isArray(q) ? q : q?.p; if (Array.isArray(p) && p.length === 3) put({id: `${k}:${q.id ?? ''}${q.t ? `"${q.t}"` : ''}${q.id ? '' : i}`, p: p as V3, tanda: [], orang: false, besar: q.k ?? 1}); }); } }
  return M; };
const A = Array.from({length: TOTAL}, (_, f) => daftar(f)), out: string[] = [], lap = (f: number, k: string, m: string) => out.push(`${k.padEnd(7)} f${f}  ${(f / 30).toFixed(2)}s  ${m}`);
const ujung = (f: number, d: 1 | -1) => { let g = f; while (d < 0 ? !potong[g] : g + 1 < TOTAL && !potong[g + 1]) g += d; return g; };
for (let f = 1; f < TOTAL; f++) { if (potong[f]) continue; const a = A[f - 1], b = A[f];
  for (const [id, q] of b) { const o = a.get(id); if (id.startsWith('fx:') && q.besar > 0.8 && tampak(f, q.p)) { const dasar = id.split('#')[0]; let dekat = 9; for (const [j, r] of a) if (j.split('#')[0] === dasar) dekat = Math.min(dekat, dl(r.p, q.p)); if (dekat > 0.4 && !/puff|shine|rmp|sweat|ngengat/.test(id)) lap(f, 'MUNCUL', `card ${id} at full size (k ${q.besar.toFixed(2)}) without growing in`); }
    if (!o) { if (q.orang && tampak(f, q.p, 0.05)) lap(f, 'MUNCUL', id); continue; }
    if (Number.isFinite(q.p[0]) && (q.orang || !id.startsWith('fx:'))) { const d = dl(o.p, q.p), oo = !potong[f - 1] && A[f - 2]?.get(id), nn = f + 1 < TOTAL && !potong[f + 1] && A[f + 1].get(id), biasa = Math.max(oo ? dl(oo.p, o.p) : 0, nn ? dl(q.p, nn.p) : 0); if (d > 0.3 && d > 2.2 * biasa && (tampak(f, q.p) || tampak(f - 1, o.p))) lap(f, 'LONCAT', `${id} ${d.toFixed(2)} m`); }
    q.tanda.forEach((t, i) => { if (t === o.tanda[i]) return; const akhir = ujung(f, 1); let n = 0; while (f + n <= akhir && A[f + n].get(id)?.tanda[i] === t) n++; if (n < 4 && f + n <= akhir && (!q.orang || tampak(f, q.p))) lap(f, 'KEDIP', `${id} ${o.tanda[i]} -> ${t} only ${n} frames`); if (n < 4 && f + n > akhir && (!q.orang || tampak(f, q.p))) lap(f, 'KEDIP', `${id} ${t} only ${n} frames before the cut`); }); }
  for (const [id, q] of a) if (!b.has(id)) { if (q.orang && tampak(f - 1, q.p, 0.05)) lap(f, 'HILANG', id); else if (!q.orang && Number.isFinite(q.p[0]) && q.besar > 0.3 && !/puff|sweat|rmp/.test(id)) { let n = 0; while (f - 1 - n >= 0 && !potong[f - n] && A[f - 1 - n].has(id)) n++; if (n < 4) lap(f, 'KEDIP', `${id} card only ${n} frames`); } } }
for (let f = 0; f < TOTAL; f++) if (potong[f]) { const g = ujung(f, 1); for (const [id, q] of A[f]) if (!q.orang || tampak(f, q.p)) q.tanda.forEach((t, i) => { let n = 0; while (f + n <= g && A[f + n].get(id)?.tanda[i] === t) n++; if (n < 4 && f + n <= g && A[f + n].has(id)) lap(f, 'KEDIP', `${id} ${t} only ${n} frames after the cut -> ${A[f + n].get(id)!.tanda[i]}`); }); if (g - f + 1 < 8) lap(f, 'KEDIP', `shot of only ${g - f + 1} frames`); }
// ---- ANGKA: every number of the state, one value per frame
const daun = (o: any, k: string, M: Map<string, number>, dalam = 0): void => { if (typeof o === 'number') { if (Number.isFinite(o)) M.set(k, o); } else if (o && typeof o === 'object' && dalam < 6) for (const q of Object.keys(o)) daun(o[q], `${k}.${q}`, M, dalam + 1); };
const N = Array.from({length: TOTAL}, (_, f) => { const st: any = stage(oldF(f / 30)), M = new Map<string, number>(), ke: Record<string, number> = {}; for (const q of st.people) { const n = (ke[q.who] = (ke[q.who] ?? 0) + 1); daun({...q, lf: undefined, f: undefined, seed: undefined}, n > 1 ? `${q.who}#${n}` : q.who, M); } for (const k of Object.keys(st)) if (k !== 'people' && k !== 'things' && st[k] && typeof st[k] === 'object') daun({...st[k], fx: undefined}, k, M); return M; });
const BATAS = 0.22;
for (let a = 0; a < TOTAL; a = ujung(a, 1) + 1) { const b = ujung(a, 1); if (b - a < 5) continue; for (const k of N[a + 2].keys()) for (let f = a; f <= b; f++) { const x = N[f].get(k); if (x === undefined) continue; const g = (n: number) => (n < a || n > b ? undefined : N[n].get(k)), at = f === a ? 1 : f === b ? -1 : 0;
  if (at) { const y = g(f + at), z = g(f + 2 * at), w = g(f + 3 * at); if (y === undefined || z === undefined || w === undefined) continue; const d = Math.abs(x - y); if (d > BATAS && d > 4 * Math.max(Math.abs(y - z), Math.abs(z - w))) lap(f, 'ANGKA', `${k} ${x.toFixed(2)} on the ${at > 0 ? 'first' : 'last'} frame of the shot, then ${y.toFixed(2)}`); }
  else { const p = g(f - 1), q = g(f + 1); if (p === undefined || q === undefined) continue; const d = Math.min(Math.abs(x - p), Math.abs(x - q)); if ((x - p) * (x - q) > 0 && d > BATAS && d > 4 * Math.abs(p - q)) lap(f, 'ANGKA', `${k} ${p.toFixed(2)} -> ${x.toFixed(2)} -> ${q.toFixed(2)}`); } } }
console.log(`${potong.filter(Boolean).length} shots, ${TOTAL} frames, ${out.length} to look at`); out.sort((a, b) => +a.slice(9).split(' ')[0] - +b.slice(9).split(' ')[0]); for (const l of out.slice(0, 120)) console.log(l);
