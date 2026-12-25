// Z-fight audit (debug only): render a still with --props '{"exp":"zaudit"}' (stills.mjs: TOON_PROPS + TOON_LOG=1).
// It walks the visible scene once per frame and logs every pair of flat faces from DIFFERENT meshes that lie in the same plane
// (gap < 5 mm, same facing) and overlap: those pairs flicker ("glitch") in the render because the depth test cannot pick one.
import React from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';

const GAP = 0.005, MAXTRI = 600;
type Tri = {m: THREE.Mesh; n: THREE.Vector3; d: number; p: THREE.Vector3[]};
const visible = (o: THREE.Object3D | null): boolean => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
const label = (m: THREE.Mesh) => { const g = m.geometry as any, p = new THREE.Vector3(); m.getWorldPosition(p);
  const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as any;
  const col = mat?.map ? 'tex' : mat?.color ? '#' + mat.color.getHexString() : '?';
  const prm = g.parameters ? Object.values(g.parameters).slice(0, 3).map((v: any) => (typeof v === 'number' ? +v.toFixed(2) : v)).join('x') : '';
  return `${g.type}(${prm}) ${col} @[${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}]`; };
/** 2D separating-axis test on two triangles projected into their shared plane; true when they overlap by more than 1 mm */
function overlap(a: THREE.Vector2[], b: THREE.Vector2[]) {
  for (const T of [a, b]) for (let i = 0; i < 3; i++) {
    const e = T[(i + 1) % 3].clone().sub(T[i]), ax = new THREE.Vector2(-e.y, e.x).normalize();
    const pa = a.map((v) => v.dot(ax)), pb = b.map((v) => v.dot(ax));
    if (Math.min(Math.max(...pa), Math.max(...pb)) - Math.max(Math.min(...pa), Math.min(...pb)) < 0.001) return false;
  }
  return true;
}
export function auditScene(scene: THREE.Scene): string[] {
  scene.updateMatrixWorld(true);
  const tris: Tri[] = [];
  scene.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || !visible(m)) return;
    const mt = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material;   // see-through decals (ink strokes, blob shadows) do not write depth: skip
    if (!mt || mt.transparent || !mt.depthWrite || !mt.depthTest || !mt.colorWrite) return;
    const g = m.geometry as THREE.BufferGeometry, pos = g.getAttribute('position'); if (!pos) return;
    const idx = g.index, nt = (idx ? idx.count : pos.count) / 3; if (nt > MAXTRI) return;
    for (let t = 0; t < nt; t++) {
      const p = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(pos, idx ? idx.getX(t * 3 + k) : t * 3 + k).applyMatrix4(m.matrixWorld));
      const n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])); if (n.length() < 1e-6) continue; n.normalize();
      if (n.y < -0.9 && Math.max(p[0].y, p[1].y, p[2].y) < 0.02) continue;   // bottom faces on the ground are never seen
      tris.push({m, n, d: n.dot(p[0]), p});
    } });
  const out = new Map<string, string>();
  const key = (t: Tri) => `${Math.round(t.n.x * 20)},${Math.round(t.n.y * 20)},${Math.round(t.n.z * 20)}`;
  const buckets = new Map<string, Tri[]>(); for (const t of tris) { const k = key(t); (buckets.get(k) ?? buckets.set(k, []).get(k)!).push(t); }
  for (const list of buckets.values()) {
    list.sort((a, b) => a.d - b.d);
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length && list[j].d - list[i].d < GAP; j++) {
      const A = list[i], B = list[j]; if (A.m === B.m || A.n.dot(B.n) < 0.999) continue;
      const u = Math.abs(A.n.y) < 0.9 ? new THREE.Vector3(0, 1, 0).cross(A.n).normalize() : new THREE.Vector3(1, 0, 0).cross(A.n).normalize(), v = A.n.clone().cross(u);
      const P = (q: THREE.Vector3[]) => q.map((x) => new THREE.Vector2(x.dot(u), x.dot(v)));
      if (!overlap(P(A.p), P(B.p))) continue;
      const la = label(A.m), lb = label(B.m), k = la < lb ? la + ' | ' + lb : lb + ' | ' + la;
      if (!out.has(k)) out.set(k, `ZFIGHT gap ${((B.d - A.d) * 1000).toFixed(1)}mm  ${k}`);
    }
  }
  return [...out.values()];
}
export const ZAudit: React.FC<{f: number}> = ({f}) => {
  const {scene} = useThree(), done = React.useRef(-1);
  useFrame(() => { if (done.current === f) return; done.current = f;
    const r = auditScene(scene); console.log(`ZAUDIT frame ${f}: ${r.length} pair(s)`); r.forEach((s) => console.log(s)); });
  return null;
};
