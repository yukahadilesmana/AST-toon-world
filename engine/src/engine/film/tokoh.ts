// a close-up head from scripts/sinema/tokoh.py: skin, teeth, eyes that look around, hair, brows, lashes, shirt
import * as THREE from 'three'; import {geo, morf, Pak} from './muat'; import {kulit, benda, rambut, gigiB} from './bahan';
export type Tekstur = Record<string, THREE.Texture>;
export class Kepala {
  g = new THREE.Group(); G: Record<string, THREE.BufferGeometry> = {}; mata: THREE.Mesh[] = []; M: Record<string, THREE.Mesh> = {};
  constructor(public P: Pak, T: Tekstur, o: {hantu?: boolean; tone?: number; mata?: boolean} = {}) {
    const add = (k: string, m: THREE.Material, bay = true) => { if (!P[(k === 'kulit' ? '' : k + '_') + 'pos']) return; const g = geo(P, k === 'kulit' ? '' : k + '_'), me = new THREE.Mesh(g, m); this.G[k] = g; this.M[k] = me; me.castShadow = bay; me.receiveShadow = true; me.frustumCulled = false; this.g.add(me); };
    add('kulit', kulit(T.pori, {hantu: o.hantu, tone: o.tone ?? (o.hantu ? 0.5 : 0.3), lingkar: o.hantu ? 0.55 : 0.72})); add('gigia', gigiB(o.hantu ? 1 : 0), false); add('gigib', gigiB(o.hantu ? 1 : 0), false); add('lidah', benda({tone: o.hantu ? 0.012 : 0.09, rough: 0.35, ao: false}), false);
    add('r', rambut(o.hantu ? 0.0025 : 0.004, o.hantu ? 0.45 : 0.28)); add('a', rambut(0.004, 0.12), false); add('k', benda({tone: 0.055, map: T.kain, bump: T.kain_b, bumpScale: 1.2, rough: 0.95, ao: false, dua: true}));
    const E = P.mata as Float32Array; if (o.mata !== false && !o.hantu) for (const i of [0, 4]) { const r = E[i + 3], e = new THREE.SphereGeometry(r, 96, 72), p = e.getAttribute('position'), u = e.getAttribute('uv') as THREE.BufferAttribute, k0 = r * 2; for (let k = 0; k < p.count; k++) u.setXY(k, 0.5 + p.getX(k) / k0, 0.5 + p.getY(k) / k0);
      for (let k = 0; k < p.count; k++) { const x = p.getX(k) / r, y = p.getY(k) / r, z = p.getZ(k); if (z > 0) p.setZ(k, z + r * 0.10 * Math.max(0, 1 - (x * x + y * y) / 0.27)); } e.computeVertexNormals();
      const me = new THREE.Mesh(e, new THREE.MeshPhysicalMaterial({map: T.iris, color: '#d8d8d8', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03, bumpMap: T.iris, bumpScale: 0.6})); me.position.set(E[i], E[i + 1], E[i + 2]); me.receiveShadow = true; this.mata.push(me); this.g.add(me); }
    if (o.hantu) for (const i of [0, 4]) { const me = new THREE.Mesh(new THREE.SphereGeometry(E[i + 3] * 1.25, 32, 24), new THREE.MeshBasicMaterial({color: '#000'})); me.position.set(E[i], E[i + 1], E[i + 2] - 0.022); this.g.add(me); }
  }
  /** morph weights + where the eyes look (local metres, relative to the eyes' midpoint) */
  mimik(W: Record<string, number>, lihat?: [number, number, number]) { morf(this.G.kulit, this.P, W); if (this.G.a) morf(this.G.a, this.P, W, 'a_'); if (this.G.gigib) morf(this.G.gigib, this.P, W, 'gigib_'); if (lihat) for (const e of this.mata) { const m = this.tengah(); e.lookAt(this.g.localToWorld(new THREE.Vector3(m.x + lihat[0], m.y + lihat[1], m.z + lihat[2]))); } }
  tengah() { const E = this.P.mata as Float32Array; return new THREE.Vector3((E[0] + E[4]) / 2, (E[1] + E[5]) / 2, (E[2] + E[6]) / 2); }
}
