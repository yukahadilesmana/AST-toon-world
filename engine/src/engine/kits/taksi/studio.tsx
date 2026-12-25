// ENGINE kit "taksi", set 1 (2026-12-25): the dark podcast studio of the user's clip, rebuilt for a tall 9:16 frame.
//   back wall   black louvres, slotted and boarded panels, wire grid; trio poster and gold poster on the left, the wide hero screen, small framed logo above it, two small posters, then the corner
//   right wall  (turned towards the camera) nine-portrait poster, tour poster, above them the big logo board; red light behind the sofa
//   front       black L-sofa with a loose cushion and a fat armrest, long wooden table with slab legs: two tablets, three green boxes, three black mugs, black box under it; warm parquet
// Origin STX; ground y 0, seat top y KURSI_Y (persons use floor: true + a sofa lap card, chars/hdtaksi). State = pure function of the frame.
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';
import * as D from '../taburai/draw';
import {G_PLANE} from '../taburai/parts';
import {memo, rep, clamp, merge, kotak, pipa, silinder, kilap, warna, em, krom, ENV} from '../balapan/mobil';
import {hh, susun, datar, tegak} from '../balapan/sirkuit';
import {jaring} from '../balapan/bentuk';
import {Rakit, ubinS, gbrS, potS, serat, putar, taruh} from '../sekut/warung';
import * as B from './gambar';

export const STX = 5200, KURSI_Y = 0.3;
/** the four seats, left to right as in the clip */
export const KUR_A: V3 = [STX - 0.97, KURSI_Y, 0.34], KUR_B: V3 = [STX - 0.33, KURSI_Y, -0.08], KUR_C: V3 = [STX + 0.32, KURSI_Y, -0.08], KUR_D: V3 = [STX + 0.97, KURSI_Y, 0.28];
export type StudioT = {tab: number; layar: number; goyang: number; merah: number; meja: boolean; lampu: number; loncat: number};
export const STUDIOT0 = (): StudioT => ({tab: 0, layar: 1, goyang: 0, merah: 1, meja: true, lampu: 1, loncat: 0});

// ---------- materials ----------
const pan = (k: number) => () => ubinS('txPan' + k, () => B.panelHD(k), 0.2), hitam = () => warna('#23222b', 0.03, 0.3), gelap = () => warna('#121118', 0.02, 0.16), kain = () => memo('StxKain', () => lookToon({map: rep(B.kainSofaHD())}, 0.1)), parket = () => memo('StxPrk', () => kilap(lookToon({map: rep(B.parketHD())}, 0.5), 0.03, 0.3)), kayu = () => ubinS('txKayu', () => B.kayuMuda(), 0.4), kayuM = () => ubinS('txKayuM', () => D.woodHD('#a27448', 6, 3), 0.4), kawat = () => potS('txKwt', B.kawatHD, 0.3), hijauP = () => em('#38e07a');
const gb = (k: string, f: () => HTMLCanvasElement, gl = 0.25) => () => gbrS('tx' + k, f, gl), layar = (k: string, f: () => HTMLCanvasElement) => () => memo('Stxl' + k, () => new THREE.MeshBasicMaterial({map: clamp(f()), toneMapped: false, fog: false}));

// ================================================================ the room
const ZB = -1.45, HA = 4.05, XS = 0.36, SUD = 0.34, XL = -2.5, ZF = 6.5;
type U4 = [[number, number], [number, number], [number, number], [number, number]];
const uvM = (w: number, h: number): U4 => [[0, 0], [w, 0], [w, h], [0, h]];
/** one wall field w x h of panels and posts, foot at (0,0), face at z 0; pola = panel kinds from left to right, bottom row then top row */
const bidang = (w: number, pola: [number, number][]) => susun((add) => { const n = pola.length, pw = w / n, y1 = 1.98; const L: Record<number, THREE.BufferGeometry[]> = {0: [], 1: [], 2: [], 3: []}, SL: THREE.BufferGeometry[] = [], TG: THREE.BufferGeometry[] = [];
  pola.forEach(([a, b], i) => { const x0 = i * pw + 0.035, x1 = (i + 1) * pw - 0.035; for (const [k, ya, yb] of [[a, 0.1, y1 - 0.03], [b, y1 + 0.03, HA - 0.06]] as [number, number, number][]) { if (k === 3) { for (let y = ya + 0.03; y < yb - 0.01; y += 0.046) SL.push(kotak([x1 - x0, 0.05, 0.011], [(x0 + x1) / 2, y, 0.012], [0.62, 0, 0], 0.002)); L[0].push(tegak(x0, x1, ya, yb, -0.02, uvM((x1 - x0) / 0.9, (yb - ya) / 1.8))); } else L[k].push(tegak(x0, x1, ya, yb, 0.0, uvM((x1 - x0) / 0.62, (yb - ya) / 1.6))); } TG.push(kotak([0.07, HA, 0.075], [i * pw, HA / 2, 0.012], [0, 0, 0], 0.006)); }); TG.push(kotak([0.07, HA, 0.075], [w, HA / 2, 0.012], [0, 0, 0], 0.006), kotak([w, 0.1, 0.07], [w / 2, 0.05, 0.012], [0, 0, 0], 0.006), kotak([w, 0.065, 0.075], [w / 2, y1, 0.014], [0, 0, 0], 0.006), kotak([w, 0.07, 0.08], [w / 2, HA - 0.035, 0.016], [0, 0, 0], 0.006));
  for (const k of [0, 1, 2]) if (L[k].length) add(merge(L[k]), pan(k), {bayang: false}); if (SL.length) add(merge(SL), () => ubinS('txBilah', () => D.woodHD('#34333f', 6, 3), 0.3)); add(merge(TG), () => ubinS('txTiang', () => D.woodHD('#2c2b36', 5, 3), 0.3));
  // bolts on the rails
  add(merge(pola.flatMap((_, i) => [0.05, y1, HA - 0.04].flatMap((y) => [0.07, pw - 0.07].map((d) => taruh(silinder(0.0075, 0.0075, 0.008, [0, 0, 0], [Math.PI / 2, 0, 0]), [i * pw + d, y, 0.054]))))), krom); });
const dindingB = bidang(XS - XL, [[1, 3], [3, 0], [2, 3], [3, 2], [1, 3]]), dindingR = bidang(2.75, [[3, 2], [2, 3], [3, 0], [1, 3], [3, 2]]), dindingS = bidang(ZF + 1.45, [[2, 3], [3, 1], [1, 3], [3, 2], [2, 3], [3, 1]]);
const lantai = susun((add) => { add(datar(XL - 0.2, 3.4, ZB - 0.1, ZF, 0, 2.2, 2.2), parket, {bayang: false}); });
const atap = susun((add) => { add(merge([kotak([6.2, 0.05, 8], [0.4, HA + 0.02, 2.5])]), gelap, {bayang: false}); add(merge([-1.6, -0.55, 0.5, 1.55].map((x) => kotak([0.07, 0.09, 7.6], [x, HA - 0.03, 2.4], [0, 0, 0], 0.006)).concat([-0.8, 0.5, 1.8].map((z) => kotak([6, 0.06, 0.06], [0.4, HA - 0.1, z], [0, 0, 0], 0.005)))), hitam);
  // rail with spot lamps
  const S: [number, number, number, number][] = [[-1.18, -0.2, 0.55, 0.25], [-0.42, -0.2, 0.5, 0.08], [0.36, -0.2, 0.5, -0.08], [1.1, -0.2, 0.55, -0.25]]; add(merge([kotak([3.3, 0.035, 0.05], [0, HA - 0.16, -0.2], [0, 0, 0], 0.005), ...S.flatMap(([x, z, rx, rz]) => [silinder(0.013, 0.013, 0.13, [x, HA - 0.23, z]), taruh(putar([[0, 0.1], [0.045, 0.1], [0.056, 0.085], [0.06, -0.09], [0.068, -0.1], [0.052, -0.098], [0.046, 0.0], [0, 0.0]], 32), [x, HA - 0.36, z + 0.02], 0, 1, -rx * 0.6, rz)])]), hitam); add(merge(S.map(([x, z, rx, rz]) => taruh(silinder(0.045, 0.045, 0.006, [0, -0.05, 0]), [x, HA - 0.36, z + 0.02], 0, 1, -rx * 0.6, rz))), () => em('#fff3d0'), {bayang: false}); });

// ================================================================ frames
/** wooden picture frame w x h (outer), rail b; centre 0,0, back at z 0 */
const bingkai = (w: number, h: number, b: number, mG: () => THREE.Material, mF: () => THREE.Material = kayu, tebal = 0.034) => susun((add) => { add(merge([serat([w, b, tebal], [0, h / 2 - b / 2, tebal / 2], 0, 0.004), serat([w, b, tebal], [0, -h / 2 + b / 2, tebal / 2], 0, 0.004), serat([b, h - 2 * b, tebal], [-w / 2 + b / 2, 0, tebal / 2], 1, 0.004), serat([b, h - 2 * b, tebal], [w / 2 - b / 2, 0, tebal / 2], 1, 0.004)]), mF); add(tegak(-w / 2 + b * 0.8, w / 2 - b * 0.8, -h / 2 + b * 0.8, h / 2 - b * 0.8, tebal * 0.55, [[0, 0], [1, 0], [1, 1], [0, 1]]), mG, {bayang: false}); });
const pTrio = bingkai(0.44, 0.59, 0.02, gb('Trio', B.posterTrio)), pEmas = bingkai(0.4, 0.5, 0.02, gb('Emas', B.posterEmas)), pLogoK = bingkai(0.62, 0.385, 0.02, gb('LogoK', () => B.papanLogo(1800))), pJub0 = bingkai(0.27, 0.355, 0.016, gb('J0', () => B.posterJubah(1))), pJub1 = bingkai(0.27, 0.355, 0.016, gb('J1', () => B.posterJubah(0))), pSembilan = bingkai(0.54, 0.865, 0.02, gb('S9', B.posterSembilan)), pTur = bingkai(0.54, 0.76, 0.02, gb('Tur', B.posterTur)), papan = bingkai(1.22, 0.755, 0.02, gb('Papan', () => B.papanLogo(3600)), () => warna('#0d0c12', 0.03, 0.3), 0.05);
const LW = 1.16, LH = 0.68, layarG = susun((add) => { add(merge([serat([LW + 0.05, 0.026, 0.05], [0, LH / 2 + 0.013, 0.025], 0, 0.004), serat([LW + 0.05, 0.026, 0.05], [0, -LH / 2 - 0.013, 0.025], 0, 0.004), serat([0.026, LH, 0.05], [-LW / 2 - 0.012, 0, 0.025], 1, 0.004), serat([0.026, LH, 0.05], [LW / 2 + 0.012, 0, 0.025], 1, 0.004)]), kayu); add(kotak([LW, LH, 0.03], [0, 0, 0.012]), gelap); add(tegak(-LW / 2, LW / 2, -LH / 2, LH / 2, 0.0285, [[0, 0], [1, 0], [1, 1], [0, 1]]), layar('Layar', B.layarHD), {bayang: false}); });
const lakban = susun((add) => add(merge([[-1.42, 2.12, 0.5], [-1.36, 2.6, 0.2], [-0.92, 1.66, 0], [-0.36, 1.665, 0.04], [0.03, 2.35, 1.5], [0.05, 2.02, 1.6]].map(([x, y, r]) => { const q = kotak([0.075, 0.021, 0.004], [0, 0, 0]); return taruh(q, [x, y, ZB + 0.062], 0, 1, 0, r); })), () => warna('#2fd36b', 0.03, 0.2)));

// ================================================================ sofa
const bantal = (w: number, h: number, d: number, p: V3, rx = 0, ry = 0, rz = 0, pw = 0.3) => { const g = jaring(36, 24, (i, j) => { const a = i / 36 * Math.PI * 2, b = (j / 24 - 0.5) * Math.PI, e = (c: number, n: number) => Math.sign(c) * Math.pow(Math.abs(c), n), cb = e(Math.cos(b), pw), sb = e(Math.sin(b), 0.36); return [w / 2 * e(Math.cos(a), pw) * cb, h / 2 * sb, d / 2 * e(Math.sin(a), pw) * cb] as V3; }, (q) => { const k = 0.3; return Math.abs(q[1]) > h * 0.46 && h < d ? [q[0] / k, q[2] / k] : [(q[0] + q[2]) / k, q[1] / k]; }, {pusat: [0, 0, 0]}); const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)); g.applyMatrix4(m); g.translate(...p); return g; };
const PLI = 0.0065, sofa = susun((add) => { add(merge([bantal(1.28, 0.17, 0.92, [0, 0.085, -0.58], 0, 0, 0, 0.16), bantal(0.63, 0.15, 0.86, [-0.315, 0.225, -0.55], 0, 0, 0, 0.2), bantal(0.63, 0.15, 0.86, [0.315, 0.225, -0.55], 0, 0, 0, 0.2),
    bantal(1.02, 0.17, 1.34, [-1.13, 0.085, -0.36], 0, 0, 0, 0.16), bantal(1.0, 0.15, 1.3, [-1.13, 0.225, -0.35], 0, 0, 0, 0.2), bantal(1.02, 0.17, 1.26, [1.13, 0.085, -0.4], 0, 0, 0, 0.16), bantal(0.8, 0.15, 1.22, [1.03, 0.225, -0.38], 0, 0, 0, 0.2),
    bantal(3.3, 0.74, 0.26, [0, 0.4, -1.12], -0.05, 0, 0, 0.18), ...[-1.13, -0.36, 0.36, 1.13].map((x) => bantal(x < -1 || x > 1 ? 0.78 : 0.72, 0.42, 0.24, [x, 0.52, -0.96], -0.16, 0, 0, 0.26)), bantal(0.3, 0.58, 1.5, [1.62, 0.29, -0.36], 0, 0, 0, 0.2), bantal(0.2, 0.5, 1.4, [-1.7, 0.27, -0.4], 0, 0, 0, 0.22)]), kain);
  add(bantal(0.66, 0.62, 0.2, [-1.46, 0.62, 0.0], -0.2, 0.62, 0.16, 0.44), kain);
  // piping + seams
  const G = (P: V3[]) => pipa(P, PLI, 40); add(merge([G([[-0.62, 0.295, -0.125], [-0.3, 0.297, -0.121], [0, 0.295, -0.125], [0.3, 0.297, -0.121], [0.62, 0.295, -0.125]]), G([[-0.62, 0.163, -0.122], [0, 0.163, -0.118], [0.62, 0.163, -0.122]]), G([[-1.61, 0.295, 0.294], [-1.13, 0.297, 0.299], [-0.65, 0.295, 0.294]]), G([[-1.61, 0.163, 0.305], [-1.13, 0.163, 0.31], [-0.65, 0.163, 0.305]]), G([[0.65, 0.295, 0.224], [1.03, 0.297, 0.229], [1.42, 0.295, 0.224]]), G([[0.65, 0.163, 0.225], [1.03, 0.163, 0.229], [1.42, 0.163, 0.225]]), G([[1.5, 0.05, 0.388], [1.492, 0.5, 0.384], [1.55, 0.565, 0.372], [1.69, 0.565, 0.372], [1.75, 0.5, 0.384], [1.745, 0.05, 0.388]])]), () => warna('#3f3d4c', 0.02, 0.14));
  add(merge([[-1.55, 0.24], [-0.72, 0.24], [0.72, 0.18], [1.7, 0.32], [-0.5, -0.2], [0.5, -0.2]].map(([x, z]) => silinder(0.022, 0.017, 0.05, [x, 0.024, z]))), hitam); });

// ================================================================ table and what stands on it
const TY = 0.405, meja = susun((add) => { add(merge([serat([1.42, 0.036, 0.15], [0, TY - 0.018, -0.15], 0, 0.005), serat([1.42, 0.036, 0.15], [0, TY - 0.018, 0.002], 0, 0.005), serat([1.42, 0.036, 0.15], [0, TY - 0.018, 0.154], 0, 0.005)]), kayuM); add(merge([-0.5, 0.5].flatMap((x) => [serat([0.052, TY - 0.05, 0.085], [x, (TY - 0.036) / 2 - 0.004, 0.165], 1, 0.004), serat([0.052, TY - 0.05, 0.085], [x, (TY - 0.036) / 2 - 0.004, -0.165], 1, 0.004), serat([0.052, 0.05, 0.42], [x, 0.028, 0], 2, 0.004)]).concat([serat([0.96, 0.05, 0.03], [0, TY - 0.062, -0.165], 0, 0.003), serat([0.96, 0.05, 0.03], [0, TY - 0.062, 0.165], 0, 0.003)])), kayuM); });
const tablet = (mG: () => THREE.Material) => susun((add) => { add(kotak([0.335, 0.245, 0.016], [0, 0.1225, 0], [0, 0, 0], 0.007), hitam); add(tegak(-0.15, 0.15, 0.0175, 0.2275, 0.0088, [[0, 0], [1, 0], [1, 1], [0, 1]]), mG, {bayang: false}); add(merge([kotak([0.13, 0.012, 0.09], [0, 0.006, -0.03], [0, 0, 0], 0.004), kotak([0.045, 0.13, 0.008], [0, 0.062, -0.034], [-0.4, 0, 0], 0.003)]), krom); });
const TAB = [0, 1, 2, 3].map((k) => tablet(layar('Tab' + k, () => B.tabletHD(k)))), tabK = tablet(layar('TabK', B.tabletKacang));
const kotakH = susun((add) => { const w = 0.142, h = 0.05, d = 0.045; add(merge([tegak(-w / 2, w / 2, 0, h, d / 2, [[0, 0], [1, 0], [1, 1], [0, 1]]), (() => { const g = tegak(-w / 2, w / 2, 0, d, 0, [[0, 0], [1, 0], [1, 1], [0, 1]]); g.rotateX(-Math.PI / 2); g.translate(0, h, d / 2); return g; })()]), gb('KtkH', B.kotakHijau, 0.5)); add(kotak([w - 0.001, h - 0.001, d - 0.001], [0, h / 2, 0]), () => warna('#0b6e34', 0.04, 0.4)); });
const mug = susun((add) => { add(putar([[0, 0], [0.032, 0], [0.036, 0.004], [0.037, 0.082], [0.0345, 0.085], [0.0325, 0.008], [0, 0.008]], 44), gb('Mug', B.mugHitam, 0.7)); const h: V3[] = []; for (let i = 0; i <= 12; i++) { const a = -1.3 + i / 12 * 2.6; h.push([0.031 + Math.cos(a) * 0.024, 0.043 + Math.sin(a) * 0.026, 0]); } add(pipa(h, 0.0052, 24), hitam); add(silinder(0.0325, 0.0325, 0.002, [0, 0.074, 0]), () => warna('#5a2c10', 0.05, 0.4)); });
const kotakB = susun((add) => { add(kotak([0.3, 0.17, 0.2], [0, 0.085, 0], [0, 0, 0], 0.012), hitam); add(merge([-0.13, 0.13].flatMap((x) => [0.02, 0.15].map((y) => kotak([0.03, 0.03, 0.206], [x, y, 0], [0, 0, 0], 0.006)))), krom); add(kotak([0.1, 0.02, 0.01], [0, 0.11, 0.103], [0, 0, 0], 0.004), krom); });
const kabel = susun((add) => add(merge([pipa([[-1.9, 0.012, 1.4], [-1.2, 0.012, 1.62], [-0.7, 0.012, 1.34], [-0.25, 0.012, 1.55], [0.02, 0.012, 1.1]], 0.0095, 90), pipa([[2.1, 0.012, 1.0], [1.5, 0.012, 1.5], [0.95, 0.012, 1.2], [0.5, 0.012, 1.46], [0.12, 0.012, 1.12]], 0.0095, 90)]), gelap));

// ================================================================ light
const aditif = (k: string, f: () => HTMLCanvasElement) => memo('StxA' + k, () => new THREE.MeshBasicMaterial({map: clamp(f()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}));
const kolam = () => aditif('kol', () => B.kolamCahaya()), merahG = () => aditif('mrh', () => { const [c, g] = D.clr(512, 512), q = g.createLinearGradient(0, 512, 0, 0); q.addColorStop(0, 'rgba(255,24,52,.85)'); q.addColorStop(0.3, 'rgba(236,16,44,.5)'); q.addColorStop(0.75, 'rgba(180,8,34,.14)'); q.addColorStop(1, 'rgba(160,6,30,0)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); return c; });
const kerucut = () => aditif('kcr', () => { const [c, g] = D.clr(512, 1024), q = g.createLinearGradient(0, 0, 0, 1024); q.addColorStop(0, 'rgba(255,214,176,.17)'); q.addColorStop(0.6, 'rgba(255,214,176,.035)'); q.addColorStop(1, 'rgba(255,232,190,0)'); g.beginPath(); g.moveTo(236, 0); g.lineTo(276, 0); g.lineTo(500, 1024); g.lineTo(12, 1024); g.closePath(); g.fillStyle = q; g.fill(); return c; });

export const StudioTaksi: React.FC<{f: number; st: StudioT; cam: THREE.Vector3}> = ({f, st, cam}) => { if (Math.abs(cam.x - STX) > 14) return null; ENV.envMode.value = 1; const gy = st.goyang, r = (i: number, k = 0.03) => gy * k * Math.sin(f * 1.9 + i * 2.1), L = (i: number, h = 0.05) => st.loncat * h * (0.5 + 0.5 * hh(i, 3)), t = f / 30;
  return (<group position={[STX, 0, 0]}>
    <Rakit k="txLan" f={lantai} /><Rakit k="txAtp" f={atap} /><Rakit k="txDb" f={dindingB} p={[XL, 0, ZB]} /><group position={[XS, 0, ZB]} rotation={[0, -SUD, 0]}><Rakit k="txDr" f={dindingR} /><mesh geometry={G_PLANE} material={kawat()} position={[0.95, 1.1, 0.06]} scale={[1.8, 1.35, 1]} />
      <Rakit k="txP9" f={pSembilan} p={[0.38, 2.1, 0.075]} r={[0, 0, r(1)]} /><Rakit k="txPt" f={pTur} p={[0.99, 2.14, 0.075]} r={[0, 0, r(2)]} /><Rakit k="txPp" f={papan} p={[0.72, 3.04, 0.075]} r={[0.05, 0, r(3, 0.012)]} />
      <mesh geometry={G_PLANE} material={merahG()} position={[0.95, 1.16, 0.1]} scale={[2.0, 1.15 * st.merah, 1]} renderOrder={2} /></group>
    <group position={[XL, 0, ZB]} rotation={[0, Math.PI / 2, 0]}><group position={[-ZF - 1.45, 0, 0]}><Rakit k="txDs" f={dindingS} /></group></group>
    <Rakit k="txPtr" f={pTrio} p={[-1.42, 2.98, ZB + 0.055]} r={[0, 0, r(4) + 0.012]} /><Rakit k="txPem" f={pEmas} p={[-1.45, 2.3, ZB + 0.055]} r={[0, 0, r(5) - 0.01]} /><Rakit k="txPlk" f={pLogoK} p={[-0.55, 2.93, ZB + 0.055]} r={[0, 0, r(6)]} /><Rakit k="txPj0" f={pJub0} p={[0.17, 2.68, ZB + 0.055]} r={[0, 0, r(7) + 0.015]} /><Rakit k="txPj1" f={pJub1} p={[0.17, 2.24, ZB + 0.055]} r={[0, 0, r(8) - 0.012]} />
    <Rakit k="txLyr" f={layarG} p={[-0.6, 2.1, ZB + 0.055]} r={[0, 0, r(9, 0.01)]} /><Rakit k="txLkb" f={lakban} />
    <Rakit k="txSofa" f={sofa} />
    <mesh geometry={G_PLANE} material={merahG()} position={[0.1, 1.05, ZB + 0.12]} scale={[1.5, 0.8 * st.merah, 1]} renderOrder={2} />
    {[-1.18, -0.42, 0.36, 1.1].map((x, i) => <mesh key={i} geometry={G_PLANE} material={kerucut()} position={[x + [0.05, 0.02, -0.02, -0.05][i], HA - 0.95, -0.12]} scale={[0.62, 1.15 * st.lampu, 1]} renderOrder={3} />)}
    <mesh geometry={G_PLANE} material={kolam()} position={[0, 0.006, 1.5]} rotation={[-Math.PI / 2, 0, 0]} scale={[4.6, 3.6, 1]} renderOrder={1} />
    {st.meja && <group position={[0, 0, 1.0]} rotation={[0, 0.07, 0]}><Rakit k="txMeja" f={meja} />
      <Rakit k={'txTb' + (st.tab % 4)} f={TAB[st.tab % 4]} p={[-0.47, TY + L(1), 0.04]} r={[-0.13, 0.2, r(11, 0.05)]} /><Rakit k="txTbk" f={tabK} p={[0.47, TY + L(2), 0.0]} r={[-0.13, -0.18, r(12, 0.05)]} />
      {[-0.17, 0.0, 0.17].map((x, i) => <Rakit key={i} k="txKh" f={kotakH} p={[x, TY + L(3 + i) + (i === 1 ? 0.004 : 0), 0.1 + (i === 1 ? 0.02 : 0)]} r={[0, [0.12, -0.05, -0.16][i], r(13 + i, 0.06)]} />)}
      {[-0.14, 0.05, 0.2].map((x, i) => <Rakit key={i} k="txMug" f={mug} p={[x, TY + L(7 + i), -0.13]} r={[0, [0.2, -0.3, 0.4][i], r(17 + i, 0.06)]} />)}
      <Rakit k="txKb" f={kotakB} p={[0.16, 0, -0.04]} r={[0, 0.16, 0]} /></group>}
    <Rakit k="txKbl" f={kabel} /><mesh geometry={G_PLANE} material={hijauP()} position={[0.28, 0.13, 1.07]} scale={[0.02, 0.008, 1]} />{Math.sin(t * 3) > 2 && null}
  </group>); };
/** boxes for the logic / framing checkers */
export const studioTaksiSolids = () => [{p: [STX, 0.15, -0.55], s: [3.3, 0.3, 0.9]}, {p: [STX, 0.4, -1.1], s: [3.3, 0.8, 0.3]}, {p: [STX, 0.2, 1.0], s: [1.42, 0.4, 0.46]}] as {p: V3; s: V3}[];
