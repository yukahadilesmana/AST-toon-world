// loads the packed meshes of scripts/sinema/orang.py simpan() and the painted textures
import * as THREE from 'three'; import {staticFile} from 'remotion';
export type Pak = Record<string, Float32Array | Uint32Array>;
export const muat = async (p: string): Promise<Pak> => {
  const b = await (await fetch(staticFile(p))).arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o: Pak = {};
  for (const k in h) o[k] = h[k].t === 'u' ? new Uint32Array(b, 4 + n + h[k].o, h[k].n) : new Float32Array(b, 4 + n + h[k].o, h[k].n);
  return o;
};
export const gambar = (p: string, srgb = false, ulang = true) => new Promise<THREE.Texture>((ok, no) => new THREE.TextureLoader().load(staticFile(p), (t) => { t.wrapS = t.wrapT = ulang ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = 4; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; ok(t); }, undefined, no));
/** geometry from a pack; pre = prefix ('gigia_'); every extra attribute that exists is attached */
export const geo = (P: Pak, pre = '') => {
  const g = new THREE.BufferGeometry(), n = P[pre + 'pos'].length / 3, A = (k: string, a: string) => { const v = P[pre + k] as Float32Array; if (v) g.setAttribute(a, new THREE.BufferAttribute(v, v.length / n)); };
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P[pre + 'pos'] as Float32Array), 3)); if (P[pre + 'nor']) g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P[pre + 'nor'] as Float32Array), 3));
  A('rest', 'rest'); A('ao', 'ao'); A('rnor', 'rnor'); if (P[pre + 'rest'] && !P[pre + 'rnor']) A('nor', 'rnor'); A('mask', 'mask'); A('uv', 'uv'); A('tan', 'tangent'); A('bump', 'bump'); A('lebar', 'lebar'); if (P[pre + 'idx']) g.setIndex(new THREE.BufferAttribute(P[pre + 'idx'] as Uint32Array, 1)); return g;
};
/** CPU morphs: position = base + sum(w * m_name), normals likewise */
export const morf = (g: THREE.BufferGeometry, P: Pak, W: Record<string, number>, pre = '') => {
  const key = JSON.stringify(W); if ((g as any).__k === key) return; (g as any).__k = key;
  for (const [a, b, m] of [['position', 'pos', 'm_'], ['normal', 'nor', 'n_']] as const) {
    const at = g.getAttribute(a) as THREE.BufferAttribute; if (!at || !P[pre + b]) continue; const o = at.array as Float32Array; o.set(P[pre + b] as Float32Array);
    for (const k in W) { const d = P[pre + m + k], w = W[k]; if (!d || !w) continue; for (let i = 0; i < o.length; i++) o[i] += d[i] * w; } at.needsUpdate = true;
  }
};
/** all the painted textures of kit_horor by name */
export const tekstur = async () => { const T: Record<string, THREE.Texture> = {}; await Promise.all(['pori', 'kain', 'kain_b', 'selimut', 'besi', 'besi_b', 'besi_r', 'papan', 'papan_b', 'kayu', 'kayu_b', 'tembok', 'tembok_b'].map(async (k) => { T[k] = await gambar(`kit_horor/${k}.png`); })); T.iris = await gambar('kit_horor/iris.png', true, false); return T; };
