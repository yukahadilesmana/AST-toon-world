// ENGINE kit "trafford": small things of the story, for any football comedy: the ball (plain or golden), the cute ghost of maghrib, a dashed outline for a missing player,
// gloves left in the grass, a falling armband, the detective board with the real motorbike on the middle photo, the "home is far" sign, a setting sun, cards and comic words for <Efek>.
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {G_PLANE, Pl, Box, Cyl} from '../taburai/parts';
import {FXT, KATA, atas, solid, lookQ} from '../balapan/sirkuit';
import '../balapan/adegan';
import '../sekut/fx';
import '../taksi/cerita';
import {suaraHD} from '../tebet/draw';
import {pusingHD, jangkrikHD} from '../nyamar/draw';
import {banTF} from '../../chars/hdtrafford';
import type {PersonP} from '../../chars/rig';
import * as C from './gambarC';
import {JupiterMX, type MotorP} from './jupiter';
import {type V3, memo, gmemo, clampT, rep, kertas, warna, cat, nyala, setWaktu} from './dasar';
export const DTX = 7350;
Object.assign(KATA, {plak: ['PLAK!!', '#fff27a', '#ff5a2a', 460], plakS: ['PLAK!', '#ffffff', '#ffd23a', 420], priit: ['PRIIIT!!', '#ffffff', '#ffd23a', 420], poof: ['POOF!', '#ffffff', '#ff9ad0', 440], golT: ['GOL!!', '#fff27a', '#ff8a1a', 460], hosh: ['HOSH... HOSH...', '#ffffff', '#8fd8ff', 340], brem: ['BRRRMMM!!', '#fff27a', '#ff6a1a', 400], seruM: ['!', '#fff27a', '#ff4a2a', 520], tanyaM: ['?', '#ffffff', '#ffd23a', 520], tingT: ['TING!', '#fff27a', '#ffb21e', 420], stopT: ['EH?!', '#ffffff', '#ff7a5a', 440]});
Object.assign(FXT, {debuR: {m: (v: number) => solid('tfDb' + v % 4, () => C.debuLari(v % 4, ['#fffdf4', '#e2d2b6', '#7a6550'])), w: 1, h: 1}, napas: {m: (v: number) => solid('tfNp' + v % 4, () => C.debuLari(v % 4, ['#ffffff', '#cfe6f7', '#5b7fa0'])), w: 1, h: 1}, asapA: {m: (v: number) => solid('tfAb' + v % 4, () => C.debuLari(v % 4, ['#d9d7e3', '#a5a2b6', '#3e3b4c'])), w: 1, h: 1}, rumputC: {m: (v: number) => solid('tfRp' + v % 3, () => C.rumputTerbang(v % 3)), w: 1, h: 1}, suaraO: {m: (v: number) => atas('tfSr' + v, () => suaraHD(['#ffffff', '#ff8ac8', '#ffd23a'][v % 3])), w: 0.8, h: 1, top: true}, spiral: {m: () => atas('tfSpr', pusingHD), w: 1, h: 1, top: true}, jangkrikT: {m: () => solid('tfJkr', jangkrikHD), w: 1100 / 792, h: 1}, kacaB: {m: () => atas('tfKcb', C.kacaBesar), w: 1, h: 1, top: true}} as typeof FXT);
// ---------------------------------------------------------------- the ball
const G_BOLA = new THREE.SphereGeometry(1, 56, 40), INK_M = () => memo('tfInkB', () => new THREE.MeshBasicMaterial({color: '#17101f', side: THREE.BackSide, toneMapped: false, fog: false}));
/** r = radius (m), a = how far it has rolled (rad) in the direction dir (0 = +x, rad towards -z); gerak = true while it flies: only spin */
export const BolaOT: React.FC<{p: V3; r?: number; a?: number; dir?: number; emas?: boolean}> = ({p, r = 0.125, a = 0, dir = 0, emas = false}) => (<group position={p} rotation={[0, dir, 0]}><group rotation={[0, 0, -a]}><mesh geometry={G_BOLA} rotation={[0.42, 0.5, 0.2]} scale={r} castShadow material={emas ? memo('tfBolaE', () => { const m = lookToon({map: rep(C.bolaOT()), color: '#ffd23a'}, 0.9); (m as any).fog = false; return m; }) : memo('tfBolaP', () => { const m = lookToon({map: rep(C.bolaOT())}, 0.5); (m as any).fog = false; return m; })} /></group><mesh geometry={G_BOLA} scale={r * 1.045} material={INK_M()} /></group>);
// ---------------------------------------------------------------- the ghost of maghrib
export type PocP = {p: V3; s?: number; rz?: number; sy?: number; k?: number; fl?: boolean};
export const Pocong: React.FC<PocP & {cam: THREE.Vector3}> = ({p, s = 1, rz = 0, sy = 1, k = 0, fl = false, cam}) => s < 0.01 ? null : <group position={p} rotation={[0, Math.atan2(cam.x - p[0], cam.z - p[2]), 0]}><group rotation={[0, 0, rz]} scale={[s * (fl ? -1 : 1) * (2 - sy), s * sy, s]}><mesh geometry={G_PLANE} position={[0, C.POC.H / 2 - 0.02, 0]} scale={[C.POC.W, C.POC.H, 1]} material={kertas('pocong' + k, () => C.pocongOT(k))} /></group></group>;
// ---------------------------------------------------------------- a missing player
export type SilP = {p: V3; s: number; nama: string; no: string};
export const Siluet: React.FC<SilP & {cam: THREE.Vector3}> = ({p, s, nama, no, cam}) => s < 0.01 ? null : <group position={p} rotation={[0, Math.atan2(cam.x - p[0], cam.z - p[2]), 0]} scale={s}><mesh geometry={G_PLANE} position={[0, C.SIL.H / 2 - 0.02, 0]} scale={[C.SIL.W, C.SIL.H, 1]} material={memo('tfSil' + nama + no, () => new THREE.MeshBasicMaterial({map: clampT(C.siluetOT(nama, no)), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false}))} renderOrder={6} /></group>;
// ---------------------------------------------------------------- gloves, armband
/** the pair lies in the grass, a little propped up towards the lens */
export const Sarung: React.FC<{p: V3; ry?: number; s?: number; miring?: number}> = ({p, ry = 0, s = 1, miring = 1.0}) => <group position={p} rotation={[0, ry, 0]} scale={s}><Pl p={[0, 0.012 + Math.cos(miring) * C.SRG.H / 2, -Math.sin(miring) * C.SRG.H / 2 * 0]} s={[C.SRG.W, C.SRG.H]} r={[-miring, 0, 0]} m={kertas('sarungOT', C.sarungOT)} /></group>;
const gCincin = () => gmemo('tfCincin', () => { const g = new THREE.CylinderGeometry(0.068, 0.068, 0.056, 40, 1, true); g.scale(1, 1, 0.72); return g; }), banM = (dalam: boolean) => memo('tfBanM' + dalam, () => { if (dalam) return new THREE.MeshBasicMaterial({color: '#b9adc0', side: THREE.BackSide, toneMapped: false, fog: false}); const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const g = c.getContext('2d')!; g.scale(2048 / 0.4, 256 / 0.056); g.translate(0, 0.028); for (const x of [0.1, 0.3]) { g.save(); g.translate(x, 0); banTF(g, 0.1, '#17101f', false); g.restore(); } const m = new THREE.MeshBasicMaterial({map: clampT(c), side: THREE.FrontSide, toneMapped: false, fog: false}); return m; });
/** the captain's armband as a loose ring (r .068 m) */
export const BanLepas: React.FC<{p: V3; r?: V3; s?: number}> = ({p, r = [0, 0, 0], s = 1}) => <group position={p} rotation={r} scale={s}><mesh geometry={gCincin()} material={banM(false)} castShadow /><mesh geometry={gCincin()} material={banM(true)} /></group>;
// ---------------------------------------------------------------- the investigation
export type DetP = {A: PersonP; B: PersonP; nama: [string, string]; label: [string, string, string, string]; kaca?: V3; ks?: number; motor?: Partial<MotorP>};
/** the cork board stands at DTX (middle at y 0, 2.4 x 4.27 m, looks to +z); the bike on the middle photo is the real model */
export const Detektif: React.FC<DetP & {cam: THREE.Vector3}> = ({A, B, nama, label, kaca, ks = 1.1, motor = {}, cam}) => { setWaktu(0); return (<group position={[DTX, 0, 0]}><mesh geometry={G_PLANE} scale={[C.DET.W, C.DET.H, 1]} material={memo('tfDet', () => new THREE.MeshBasicMaterial({map: clampT(C.papanDetektif(A, B, nama, label)), toneMapped: false, fog: false}))} />
  <Pl p={[0, 0, -0.1]} s={[9, 12]} m={nyala('#3a2230')} /><group position={[C.FOTO_M.x, C.FOTO_M.y - 0.3, 0.26]} rotation={[0, 0, 0.02]}><JupiterMX v={{p: [0.02, 0, 0], s: 0.86, lampu: true, ...motor}} /></group>
  {kaca && <group position={kaca} quaternion={lookQ([DTX + kaca[0], kaca[1], kaca[2]], cam, 0)}><mesh geometry={G_PLANE} scale={[ks, ks, 1]} material={memo('tfKcM', () => new THREE.MeshBasicMaterial({map: clampT(C.kacaBesar()), transparent: true, depthWrite: false, toneMapped: false, fog: false}))} renderOrder={9} /></group>}</group>); };
// ---------------------------------------------------------------- the way home, the setting sun
/** road sign on two posts, plate 1.5 x .95 m, foot at p */
export const RambuPulang: React.FC<{p: V3; ry?: number; s?: number; teks?: [string, string]}> = ({p, ry = 0, s = 1, teks = ['RUMAH', '27 KM']}) => <group position={p} rotation={[0, ry, 0]} scale={s}>{[-0.5, 0.5].map((x) => <Cyl key={x} p={[x, 0.95, -0.04]} r={0.036} h={1.9} m={warna('#8c92a4', 0.6)} />)}<Box p={[0, 1.55, -0.02]} s={[1.46, 0.9, 0.03]} m={warna('#4a5068', 0.4)} /><Pl p={[0, 1.55, 0.006]} s={[1.5, 0.95]} m={cat('rmbP' + teks.join(), () => ({map: clampT(C.rambuPulang(...teks)), vertexColors: false, alphaTest: 0.5}), 0.35)} /></group>;
/** a big flat sun with crisp rings */
export const Surya: React.FC<{p: V3; r: number; cam: THREE.Vector3; senja?: number}> = ({p, r, cam, senja = 1}) => <group position={p} quaternion={lookQ(p, cam, 0)}><mesh geometry={G_PLANE} scale={[r * 4, r * 4, 1]} renderOrder={-18} material={memo('tfSurya' + (senja > 0.5), () => { const c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d')!, M = 1024, S = senja > 0.5; for (const [q, a] of [[1000, 0.16], [820, 0.24], [670, 0.36]] as [number, number][]) { g.beginPath(); g.arc(M, M, q, 0, 7); g.fillStyle = S ? `rgba(255,190,90,${a})` : `rgba(255,246,190,${a})`; g.fill(); } const v = g.createLinearGradient(0, M - 512, 0, M + 512); v.addColorStop(0, S ? '#fff0a0' : '#fffbe0'); v.addColorStop(0.55, S ? '#ffc24a' : '#fff0a0'); v.addColorStop(1, S ? '#ff7a3a' : '#ffd95a'); g.beginPath(); g.arc(M, M, 512, 0, 7); g.fillStyle = v; g.fill(); return new THREE.MeshBasicMaterial({map: clampT(c), transparent: true, depthWrite: false, toneMapped: false, fog: false}); })} /></group>;
