// ENGINE kit "taksi": any word as solid raised letters (Archivo Black 'ab' or the luxurious Playfair Black 'pf'), crisp bevel, optional ink shell behind it.
import React from 'react';
import * as THREE from 'three';
import type {V3} from '../../core/clock';
import {lookToon} from '../../look/look';
import {memo, kilap, em, clamp, nyala} from '../balapan/mobil';
import {timbul} from '../balapan/gedung';
import {clr} from '../taburai/draw';
import {GLIF_AB, GLIF_PF, TINGGI, type Glif} from './aksara3';
export type HurufK = 'ab' | 'pf';
const CG = new Map<string, {f: THREE.BufferGeometry; t: THREE.BufferGeometry | null; cx: number}>();
const G = (k: HurufK): Record<string, Glif> => k === 'ab' ? GLIF_AB : GLIF_PF;
const huruf = (k: HurufK, c: string, d: number, tinta: number) => { const key = `${k}${c}${d}:${tinta}`; let q = CG.get(key); if (!q) { const g = G(k)[c], cap = TINGGI[k], s = 1 / cap, f = timbul(g.C, s, d, 0.018); f.computeBoundingBox(); const b = f.boundingBox!, cx = (b.min.x + b.max.x) / 2, P = f.attributes.position, u = f.attributes.uv; for (let i = 0; i < P.count; i++) u.setXY(i, P.getX(i) * 0.7, P.getY(i)); f.translate(-cx, -0.5, -d / 2); let t: THREE.BufferGeometry | null = null; if (tinta > 0) { t = timbul(g.C, s, d * 0.7, tinta); t.translate(-cx, -0.5, -d / 2 - 0.05); } q = {f, t, cx}; CG.set(key, q); } return q; };
/** width of a word in cap heights */
export const lebar3 = (t: string, k: HurufK = 'ab', sp = 0.03) => { let w = 0; for (const c of t) w += c === ' ' ? 0.36 : G(k)[c].w / TINGGI[k] + sp; return w - sp; };
export type Tulis3P = {t: string; p: V3; h: number; m: [THREE.Material, THREE.Material]; font?: HurufK; ry?: number; rx?: number; rz?: number; sp?: number; dalam?: number; tinta?: number; s?: (i: number) => number; o?: (i: number) => V3; r?: (i: number) => V3; mi?: (i: number) => [THREE.Material, THREE.Material]};
/** p = centre of the word, h = cap height in metres; s / o / r per letter: size, offset in cap heights, turn; mi = materials per letter */
export const Tulis3: React.FC<Tulis3P> = ({t, p, h, m, font = 'ab', ry = 0, rx = 0, rz = 0, sp = 0.03, dalam = 0.22, tinta = 0, s, o, r, mi}) => { if (h < 0.005) return null; const W = lebar3(t, font, sp); let x = -W / 2; return (<group position={p} rotation={[rx, ry, rz]} scale={h}>{[...t].map((c, i) => { if (c === ' ') { x += 0.36; return null; } const q = huruf(font, c, dalam, tinta), X = x + q.cx; x += G(font)[c].w / TINGGI[font] + sp; const z = s ? s(i) : 1, d = o ? o(i) : [0, 0, 0]; return z < 0.02 ? null : <group key={i} position={[X + d[0], d[1], d[2]]} rotation={r ? r(i) : [0, 0, 0]} scale={z}>{q.t && <mesh geometry={q.t} material={em('#17101f')} />}<mesh geometry={q.f} material={mi ? mi(i) : m} castShadow /></group>; })}</group>); };
const lapis = (S: [number, string][]) => { const [c, g] = clr(256, 512), q = g.createLinearGradient(0, 512, 0, 0); S.forEach(([k, v]) => q.addColorStop(k, v)); g.fillStyle = q; g.fillRect(0, 0, 256, 512); g.fillStyle = 'rgba(255,255,255,.34)'; for (const [x, w] of [[30, 26], [80, 9], [170, 34]]) { g.beginPath(); g.moveTo(x, 512); g.lineTo(x + w, 512); g.lineTo(x + w + 60, 0); g.lineTo(x + 60, 0); g.closePath(); g.fill(); } return c; };
/** faces + sides: gold (lit or glowing), white, red, taxi yellow */
export const CAT3: Record<'emas' | 'emasN' | 'putih' | 'merah' | 'kuning' | 'biru' | 'padam', () => [THREE.Material, THREE.Material]> = {
  emas: () => [memo('t3em', () => { const m = kilap(lookToon({map: clamp(lapis([[0, '#b8720e'], [0.3, '#f6c33e'], [0.5, '#fff2b4'], [0.62, '#e39d1e'], [1, '#ffe07a']]))}, 0.9), 0.16, 0.6); (m as THREE.Material & {map: THREE.Texture}).map.wrapS = THREE.RepeatWrapping; return m; }), memo('t3emS', () => kilap(lookToon({color: '#a8660c'}, 0.8), 0.14, 0.6))],
  emasN: () => [nyalaR('t3en', () => lapis([[0, '#ffb01e'], [0.35, '#ffe27a'], [0.52, '#fffbe6'], [0.66, '#ffd04a'], [1, '#fff0a8']])), em('#c8780e')],
  putih: () => [nyalaR('t3pt', () => lapis([[0, '#d5dcf2'], [0.4, '#ffffff'], [1, '#ffffff']])), em('#6a74a8')],
  merah: () => [nyalaR('t3mr', () => lapis([[0, '#c40a1e'], [0.45, '#ff3b44'], [1, '#ff8a6a']])), em('#7a0412')],
  kuning: () => [nyalaR('t3kn', () => lapis([[0, '#ff9a14'], [0.45, '#ffd93a'], [1, '#fff6a8']])), em('#a8480a')],
  biru: () => [nyalaR('t3br', () => lapis([[0, '#1a6ce0'], [0.45, '#49b6ff'], [1, '#c8f0ff']])), em('#0d3a8c')],
  padam: () => [memo('t3pd', () => lookToon({color: '#7a5a24'}, 0.5)), memo('t3pdS', () => lookToon({color: '#4a3414'}, 0.4))]};
const nyalaR = (k: string, f: () => HTMLCanvasElement) => { const m = nyala(k, f); if (m.map) m.map.wrapS = THREE.RepeatWrapping; return m; };
