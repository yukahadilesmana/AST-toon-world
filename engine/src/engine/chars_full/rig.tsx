// Cut-out character RIG + frame-driven animation library (deterministic: everything is a pure function of the frame).
// Hierarchy:  root(yaw to camera, flip, squash) > hips(ground-solved) > legs(thigh>shin>foot)
//                                               > torso(lean/tilt) > body, arms(upper>fore>hand>prop), neck>head>face/hat
// Limbs use an ink layer + fill layer per segment (all inks below all fills) so joints read as one continuous stroke.
import React from 'react';
import * as THREE from 'three';
import {faceMaterial, type FaceDims} from './faceLight';   // FACE-AGENT
import {CART_K, SHAPES, SK, LOOKS, FACE, Who, View, Expr, Vis, HandK, EXPR, PartTex, InkFill, limbTex, handTex, footTex, bodyTex, headTex, hatTex, eyesTex, browsTex, mouthTex, accTex, basketTex, clothTex, lapTex, sweatTex, heldTex, overTex, armbandTex, type HeldK, type OverK, watchTex, cuffTex, shineTex, setInkFlip} from './charparts';   // LINE-AGENT: setInkFlip

type V3 = [number, number, number];
export type ActName = 'idle' | 'walk' | 'talk' | 'push' | 'point' | 'cross' | 'flex' | 'shrug' | 'slump' | 'bounce' | 'cheer' | 'tired' | 'tiredWalk'
  | 'wink' | 'lookSide' | 'think' | 'present' | 'proud' | 'eureka' | 'pull' | 'wave' | 'run' | 'cycle' | 'squat' | 'lift' | 'tug' | 'stop' | 'salute' | 'ears' | 'drive' | 'laugh' | 'ngakak' | 'comb' | 'nod' | 'swag' | 'knock' | 'give' | 'facepalm' | 'slap' | 'kebet' | 'azan'
  | 'pusing' | 'ketik' | 'banting' | 'ngecat' | 'usir' | 'gebuk' | 'baca'
  | 'doa' | 'angkat' | 'kartu' | 'peluit' | 'toa' | 'cidera' | 'kolaps' | 'tendang' | 'tandu';
export type PersonP = {
  who: Who; p: V3; act?: ActName; expr?: Expr;
  from?: {act: ActName; expr?: Expr}; k?: number;     // cross-fade from a previous action (k: 0 = from, 1 = act)
  lf?: number;                                         // frames since `act` started (pop-in gestures)
  talk?: boolean; view?: View | 'auto'; dir?: 1 | -1; look?: number; turn?: number; pace?: number; seed?: number;
  basket?: boolean; sweat?: boolean; pointUp?: boolean;
  /** seated on a chair (front: thighs foreshortened; side: thighs forward), hip at ~0.5 m */
  sit?: boolean;
  /** KAKATUA: sitting cross-legged (bersila) on the floor: hips ~0.13 m up, knees out, a sarung lap card over the shins */
  sila?: boolean;
  /** lying on the floor on one side, facing the camera (0 standing .. 1 flat); lieDir 1 = head to the left of frame, -1 = right */
  lie?: number; lieDir?: 1 | -1;
  /** background extra (culled far from camera) / sitting inside a car (checker: exempt from person-car overlap) */
  bg?: boolean; inCar?: boolean;
  /** cart held with both hands: world cart centre p, yaw ry (handle at local x=-0.3), scale sc, id = index in carts[], k = grip weight 0..1 */
  hold?: {p: V3; ry: number; sc?: number; id?: number; k?: number};
  /** FACES: gaze target - a world point (scene partner's position / prop) or 'cam' (addressing the viewer). Drives pupils, a 3/4 face
   *  turn (features slide 10-20 % HW toward it) and a head roll. Explicit `look` / `turn` still win. */
  gaze?: V3 | 'cam';
  /** HAJI BOLOT: a hand mic / a phone held upright in the right (r) or left (l) fist */
  inHand?: {r?: HeldK; l?: HeldK};
  /** RONALDO TEBET: a card held above the head with both hands (use act 'angkat'): the cup, the substitution board */
  over?: OverK;
};
/** pick the action for a local frame from a list of [startFrame, act, expr]; cross-fades over `fade` frames */
export function seq(lf: number, list: [number, ActName, Expr?][], fade = 6): Pick<PersonP, 'act' | 'expr' | 'from' | 'k' | 'lf'> {
  let i = 0; while (i + 1 < list.length && list[i + 1][0] <= lf) i++;
  const [a, act, expr] = list[i], prev = i > 0 ? list[i - 1] : null;
  return {act, expr, lf: lf - a, from: prev ? {act: prev[1], expr: prev[2]} : undefined, k: prev ? cl((lf - a) / fade) : 1};
}

// ---------- math ----------
const TAU = Math.PI * 2;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const backOut = (t: number) => { t = cl(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pos = (x: number) => Math.max(0, x);
/** 2-bone IK in the limb's "+x side" frame. Returns [upper rotation, elbow rotation]; bend +1 = elbow on the CCW side */
function ik(tx: number, ty: number, sx: number, sy: number, L1: number, L2: number, bend: 1 | -1): [number, number] {
  const dx = tx - sx, dy = ty - sy, d = cl(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3);
  const base = Math.atan2(dx, -dy);
  const A = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const B = Math.acos(cl((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  return [base + bend * A, -bend * (Math.PI - B)];
}

// ---------- pose ----------
type Arm = [number, number, number];          // shoulder, elbow, wrist. front/back: + = outward/upward (mirrored per side); side: + = forward
type Leg = [number, number, number, number];  // hip, knee, ankle, lift (front-view foreshortening 0..1)
export type Pose = {
  x: number; y: number; sq: number; lean: number; tilt: number; tsy: number; sh: number;
  hd: number; hy: number; turn: number; look: number; lookY: number; brow: number; hat: number;
  aL: Arm; aR: Arm; lL: Leg; lR: Leg; stL: number; stR: number; hL: HandK; hR: HandK;
  expr: Expr; vis: Vis; blink: boolean; sweat: number; swing: number; clothA: number;
};
const NUM: (keyof Pose)[] = ['x', 'y', 'sq', 'lean', 'tilt', 'tsy', 'sh', 'hd', 'hy', 'turn', 'look', 'lookY', 'brow', 'hat', 'stL', 'stR', 'sweat', 'swing', 'clothA'];
const base = (): Pose => ({x: 0, y: 0, sq: 1, lean: 0, tilt: 0, tsy: 1, sh: 0, hd: 0, hy: 0, turn: 0, look: 0, lookY: 0, brow: 0, hat: 0,
  aL: [0.08, 0.06, 0], aR: [0.08, 0.06, 0], lL: [0.03, 0, 0, 0], lR: [0.03, 0, 0, 0], stL: 1, stR: 1, hL: 'fist', hR: 'fist', expr: 'neutral', vis: 'M', blink: false, sweat: 0, swing: 0, clothA: 0});
function blend(a: Pose, b: Pose, k: number): Pose {
  const o = {...(k < 0.5 ? a : b)} as Pose;
  for (const n of NUM) (o as any)[n] = lerp(a[n] as number, b[n] as number, k);
  const la = <T extends number[]>(x: T, y: T) => x.map((v, i) => lerp(v, y[i], k)) as T;
  o.aL = la(a.aL, b.aL); o.aR = la(a.aR, b.aR); o.lL = la(a.lL, b.lL); o.lR = la(a.lR, b.lR);
  return o;
}

type Ctx = {f: number; t: number; lf: number; s: number; view: View; pace: number; dir: number; pointUp: boolean; scale: number};
const blinkAt = (f: number, s: number) => {
  const per = 78 + Math.floor(hash(s * 3.1) * 64), ph = (f + Math.floor(hash(s + 9) * per)) % per, cyc = Math.floor((f + Math.floor(hash(s + 9) * per)) / per);
  return ph < 3 || (hash(cyc * 1.7 + s) > 0.65 && ph >= 6 && ph < 8);
};
// hands-to-target helpers (front view, torso frame relative to hips)
const armIK = (tx: number, ty: number, bend: 1 | -1, side: View = 'front'): Arm => {
  const sx = side === 'side' ? 0.02 : SK.SX; const [a, b] = ik(tx, ty, sx, SK.SY, SK.UA, SK.FA, bend); return [a, b, 0];
};
const HIP_HAND: Arm = armIK(0.2, 0.03, 1);

/** R21 space gym: seatless-bike crank relative to the hips (forward x, down y, radius) and the hip height on the bike */
export const CRANK: [number, number, number] = [0.12, -0.27, 0.07];
export const CYC_HIP = 0.6;
/** ARED squat depth 0..1 for frame f (shared with the set, which places the bar) */
export const squatK = (f: number) => 0.5 - 0.5 * Math.cos((TAU * f) / 45);
function legSide(ph: number, amp: number, knee = 0.9): Leg {
  const th = amp * Math.sin(ph), sw = pos(Math.cos(ph));
  return [th, -(0.05 + knee * sw * sw), -0.45 * pos(-Math.sin(ph)) * pos(Math.cos(ph) + 0.2), 0];
}
const legFront = (ph: number, lift = 0.3): Leg => [0.035, 0, 0, lift * Math.pow(pos(Math.cos(ph)), 2)];

function idle(c: Ctx): Pose {
  const p = base(), t = c.t, s = c.s;
  const br = Math.sin((TAU * t) / 3.3 + s), ws = Math.sin((TAU * t) / 6.4 + s * 2.3);
  p.tsy = 1 + 0.014 * br; p.sh = 0.005 * br; p.hy = 0.004 * br;
  p.x = 0.01 * ws; p.tilt = -0.02 * ws; p.hd = 0.03 * Math.sin((TAU * t) / 4.7 + s * 1.7) + 0.02 * ws;
  const la = Math.sin((TAU * t) / 3.3 + s - 0.7);           // arms follow the breath with a lag
  p.aL = [0.09 + 0.02 * la, 0.08 + 0.02 * la, 0]; p.aR = [0.09 + 0.02 * la, 0.08 + 0.02 * la, 0];
  p.lL = [0.035, 0, 0, 0.035 * pos(ws)]; p.lR = [0.035, 0, 0, 0.035 * pos(-ws)];
  if (c.view === 'side') { p.lL = [0.06, -0.06, 0, 0]; p.lR = [-0.05 + 0.02 * ws, -0.04, 0, 0]; p.aL = [-0.08, 0.15, 0]; p.aR = [0.06 + 0.02 * la, 0.18, 0]; }
  const g = Math.floor((c.f + s * 40) / 70); p.look = (hash(g + s) - 0.5) * 0.8 * (hash(g * 3 + s) > 0.5 ? 1 : 0);   // occasional glances
  p.blink = blinkAt(c.f, s);
  return p;
}
function walk(c: Ctx, amp = 1, pace = c.pace): Pose {
  const p = idle(c), ph = TAU * pace * c.t + c.s * 2;
  p.look = 0;
  if (c.view === 'side') {
    p.lR = legSide(ph, 0.44 * amp); p.lL = legSide(ph + Math.PI, 0.44 * amp);
    p.aR = [-0.55 * amp * Math.sin(ph - 0.3), 0.18 + 0.45 * pos(-Math.sin(ph - 0.7)), 0];
    p.aL = [0.55 * amp * Math.sin(ph - 0.3), 0.18 + 0.45 * pos(Math.sin(ph - 0.7)), 0];
    p.lean = 0.06 * amp; p.hd = -0.035 * Math.sin(2 * ph - 0.9);
  } else {
    p.lR = legFront(ph, 0.3 * amp); p.lL = legFront(ph + Math.PI, 0.3 * amp);
    p.x = 0.018 * Math.sin(ph); p.tilt = -0.035 * Math.sin(ph);
    p.aR = [0.12 + 0.07 * Math.sin(ph - 0.3), 0.22 + 0.18 * Math.sin(ph + 0.2), 0]; p.aL = [0.12 - 0.07 * Math.sin(ph - 0.3), 0.22 - 0.18 * Math.sin(ph + 0.2), 0];
    p.hd = 0.045 * Math.sin(ph - 0.6);
  }
  p.y = 0.014 * amp * pos(Math.cos(2 * ph));           // spring at the passing position
  p.hat = 0.012 * Math.sin(2 * ph - 1.5);             // hat lags the head bob (follow-through)
  p.hy = -0.006 * Math.cos(2 * ph - 0.8);
  p.tsy = 1 + 0.018 * Math.cos(2 * ph + 0.4);
  return p;
}
const ACTS: Record<ActName, (c: Ctx) => Pose> = {
  idle,
  walk: (c) => walk(c),
  stop: (c) => { const p = idle(c), e = backOut(c.lf / 8); p.aR = blendArm(p.aR, [1.5, 0.62, 0], e); p.hR = 'open'; p.aL = HIP_HAND; p.lean = -0.04 * e; p.brow = 0.01; return p; },   // BADAK: palm-out 'stop!'
  tug: (c) => { const p = idle(c), j = 0.05 * Math.sin(c.t * 9 + c.s); p.lean = -0.16 + j * 0.4; p.aR = [1.35 + j, 0.18, 0]; p.aL = [1.28 + j, 0.24, 0]; p.hR = p.hL = 'fist'; p.hd = -0.08 + j; return p; },   // MONGOL: tug of war (use view 'side')
  pull: (c) => { const p = walk(c); if (c.view !== 'side') { p.aR = [0.42, -0.08, 0]; p.hR = 'fist'; } else p.aL = [-0.7, 0.1, 0]; return p; },
  talk: (c) => {
    const p = idle(c), B = 16, q = c.f + c.s * 7, bi = Math.floor(q / B), bt = (q % B) / B;
    const G: [number, number][] = [[0.35, 1.3], [0.65, 1.75], [0.25, 0.8], [0.5, 1.05], [0.8, 2.0], [0.4, 1.55]];
    const g0 = G[Math.floor(hash(bi - 1 + c.s) * G.length)], g1 = G[Math.floor(hash(bi + c.s) * G.length)], e = backOut(bt * 2.4);
    p.aR = [lerp(g0[0], g1[0], e), lerp(g0[1], g1[1], e), 0.25]; p.hR = 'open';
    const h2 = Math.sin(q * 0.11); p.aL = h2 > 0.3 ? HIP_HAND : [0.2 + 0.15 * pos(Math.sin(q * 0.17)), 0.6 + 0.6 * pos(Math.sin(q * 0.17)), 0]; p.hL = h2 > 0.3 ? 'fist' : 'open';
    p.lean = 0; p.tilt += 0.02 * Math.sin(q * 0.09);
    return p;
  },
  push: (c) => {
    const p = walk(c, 0.9), hy = (1.05 / c.scale) - (SK.T + SK.S + SK.FH);   // FACES: handle height relative to the (shorter) hip
    if (c.view === 'side') { p.aR = armIK(0.36, hy, -1, 'side'); p.aL = armIK(0.34, hy + 0.01, -1, 'side'); p.lean = 0.13; }
    else if (c.view === 'front') { p.aR = armIK(0.13, 0.27, 1); p.aL = armIK(0.13, 0.27, 1); p.tilt *= 0.5; }
    else { p.aR = armIK(0.16, 0.3, 1); p.aL = armIK(0.16, 0.3, 1); }
    p.hd *= 0.6; p.hR = p.hL = 'fist'; return p;
  },
  point: (c) => {
    const p = idle(c), e = backOut(c.lf / 9), jab = 0.07 * Math.pow(pos(Math.sin(c.f * 0.26 + c.s)), 6);
    p.aR = c.pointUp ? [2.75 * e + jab, 0.05, 0] : [1.52 * e + jab, 0.04 + 0.1 * (1 - e), 0]; p.hR = 'point';
    p.aL = HIP_HAND; p.turn = 0.25 * e; p.look = 0.8 * e; p.tilt -= 0.03 * e; p.brow = 0.008;
    return p;
  },
  cross: (c) => {
    const p = idle(c), e = sm(c.lf / 8);
    p.aR = blendArm(p.aR, armIK(-0.11, 0.24, 1), e); p.aL = blendArm(p.aL, armIK(-0.08, 0.21, 1), e);
    p.hd = 0.07 + 0.02 * Math.sin(c.t * 2); p.tilt = 0.025;
    p.lR = [0.06, 0, 0, 0.07 * Math.pow(pos(Math.sin(c.f * 0.55)), 2)];   // impatient foot tap
    return p;
  },
  flex: (c) => {
    const p = idle(c), e = backOut(c.lf / 8), pumpL = Math.pow(pos(Math.sin(c.f * 0.2)), 2), pumpR = Math.pow(pos(Math.sin(c.f * 0.2 + Math.PI)), 2);
    p.aL = blendArm(p.aL, [1.4 + 0.08 * pumpL, 1.9 - 0.25 * pumpL, 0], e); p.aR = blendArm(p.aR, [1.4 + 0.08 * pumpR, 1.9 - 0.25 * pumpR, 0], e);
    p.tilt = 0.04 * (pumpL - pumpR); p.tsy = 1.03 + 0.015 * (pumpL + pumpR); p.hd = -0.05 * (pumpL - pumpR);
    p.lL = [0.12, 0, 0, 0]; p.lR = [0.12, 0, 0, 0]; p.y = 0.008 * (pumpL + pumpR);
    return p;
  },
  shrug: (c) => {
    const p = idle(c), u = (c.lf % 40) / 40, k = sm(u / 0.2) * (1 - sm((u - 0.7) / 0.25));
    p.sh = 0.045 * k; p.hy = -0.03 * k; p.hd = 0.13 * k; p.brow = 0.02 * k;
    p.aL = [0.35 + 0.3 * k, 0.4 + 1.0 * k, 0.3]; p.aR = [0.35 + 0.3 * k, 0.4 + 1.0 * k, 0.3]; p.hL = p.hR = 'open';
    return p;
  },
  slump: (c) => {
    const p = idle(c), sigh = Math.pow(pos(Math.sin((TAU * c.t) / 2.8 + c.s)), 4);
    p.tsy = 0.96 + 0.025 * sigh; p.sh = -0.025 + 0.02 * sigh; p.hy = -0.03; p.lookY = -0.025; p.hd = 0.05;
    p.aL = [0.02, 0.03, 0]; p.aR = [0.02, 0.03, 0]; p.stL = p.stR = 1.05;
    p.lL = [0.04, 0, 0, 0.05]; p.lR = [0.04, 0, 0, 0.05]; p.tilt = 0.02 * Math.sin(c.t);
    return p;
  },
  bounce: (c) => {
    const p = idle(c), P = 17, u = ((c.f + c.s * 5) % P) / P, air = u < 0.72 ? Math.sin((Math.PI * u) / 0.72) : 0, land = u >= 0.72 ? Math.sin((Math.PI * (u - 0.72)) / 0.28) : 0;
    p.y = 0.13 * air; p.sq = 1 + 0.07 * air - 0.12 * land;
    const arm = 2.35 + 0.25 * Math.sin(TAU * u - 0.8);           // arms lag the body (overlap)
    p.aL = [arm, 0.25 + 0.2 * land, 0]; p.aR = [arm, 0.25 + 0.2 * land, 0]; p.hL = p.hR = 'open';
    p.lL = [0.06, 0, 0, 0.18 * air]; p.lR = [0.06, 0, 0, 0.18 * air]; p.hat = 0.025 * land; p.brow = 0.012;
    return p;
  },
  cheer: (c) => {
    const p = idle(c), w = Math.sin(c.f * 0.4 + c.s), e = backOut(c.lf / 8);
    p.aL = blendArm(p.aL, [2.5 + 0.12 * w, 0.3, 0], e); p.aR = blendArm(p.aR, [2.5 - 0.12 * w, 0.3, 0], e); p.hL = p.hR = 'open';
    p.y = 0.02 * pos(Math.sin(c.f * 0.4)); p.hd = 0.05 * w; return p;
  },
  tired: (c) => {
    const p = idle(c), pant = Math.sin((TAU * c.t) / 1.05 + c.s);
    p.tsy = 0.98 + 0.026 * pant; p.sh = 0.012 * pant - 0.02; p.hy = -0.02 + 0.008 * pant;
    p.aR = [0.0, 0.0, 0]; p.stR = 1.16; p.aL = [0.05, 0.04, 0]; p.stL = 1.04;
    p.tilt = -0.1 + 0.01 * Math.sin(c.t * 1.7); p.hd = 0.13; p.lookY = -0.012; p.x = -0.02 + 0.008 * Math.sin((TAU * c.t) / 1.6);
    p.lL = [0.06, 0, 0, 0.06]; p.lR = [0.02, 0, 0, 0.02]; p.sweat = 1; p.swing = 0.04 * Math.sin((TAU * c.t) / 1.6 + 1);
    if (c.view === 'side') { p.lean = 0.12; p.tilt = 0; p.hd = -0.1; p.aR = [-0.04, 0, 0]; p.lL = [0.05, -0.12, 0, 0]; p.lR = [-0.05, -0.12, 0, 0]; }
    return p;
  },
  tiredWalk: (c) => {
    const pace = c.pace * 0.62, p = walk(c, 0.72, pace), ph = TAU * pace * c.t + c.s * 2;
    p.tsy = 0.98 + 0.02 * Math.cos(2 * ph); p.sweat = 1; p.stR = 1.16; p.lookY = -0.015;
    if (c.view === 'side') { p.lean = 0.17; p.hd = -0.12 - 0.03 * Math.sin(2 * ph); p.aR = [-0.12 + 0.05 * Math.sin(ph), 0.02, 0]; p.aL = [0.3 * Math.sin(ph - 0.3), 0.15, 0]; }
    else { p.tilt = -0.09 + 0.03 * Math.sin(ph); p.hd = 0.12; p.aR = [0.0, 0.0, 0]; }
    p.swing = 0.12 * Math.sin(ph - 0.8);                 // basket swings behind the step
    p.y *= 0.4; return p;
  },
  wink: (c) => {
    const p = idle(c), e = backOut(c.lf / 7);
    p.aR = blendArm(p.aR, [0.8, 1.55, 0], e); p.hR = e > 0.4 ? 'thumb' : 'fist'; p.aL = HIP_HAND;
    p.hd = 0.11 * sm(c.lf / 6) + 0.02 * Math.sin(c.t * 2); p.turn = 0.12; p.look = 0.25; p.tilt = 0.03;
    p.y = 0.03 * Math.sin(Math.PI * cl(c.lf / 7)) * (c.lf < 7 ? 1 : 0);
    return p;
  },
  lookSide: (c) => { const p = idle(c), d = c.dir; p.turn = 0.4 * d; p.look = 0.9 * d; p.hd = -0.05 * d + 0.02 * Math.sin(c.t * 1.3); return p; },
  think: (c) => {
    const p = idle(c), e = sm(c.lf / 8);
    p.aR = blendArm(p.aR, armIK(0.04, SK.NECK + SK.HC - SK.RY * 0.92, 1), e); p.aL = blendArm(p.aL, armIK(-0.13, 0.17, 1), e);
    p.hd = 0.09 + 0.025 * Math.sin(c.f * 0.15); p.look = 0.7; p.lookY = 0.012; p.turn = 0.12;
    return p;
  },
  baca: (c) => {   // HAJI BOLOT: reads a phone held up at the chest in the left fist (right hand steadies it), head bowed to the screen
    const p = idle(c), e = sm(c.lf / 7);
    p.aL = blendArm(p.aL, armIK(0.075, 0.2, 1), e); p.aR = blendArm(p.aR, armIK(0.02, 0.12, 1), e); p.hL = p.hR = 'fist';
    p.hd = 0.05 + 0.015 * Math.sin(c.f * 0.11); p.lookY = -0.016; p.look = 0.1;
    return p;
  },
  present: (c) => {
    const p = idle(c), e = backOut(c.lf / 9), w = Math.sin(c.f * 0.18 + c.s);
    p.aL = blendArm(p.aL, [1.05 + 0.08 * w, 0.5, 0.2], e); p.aR = blendArm(p.aR, [1.05 - 0.08 * w, 0.5, 0.2], e); p.hL = p.hR = 'open';
    p.tsy = 1.02; p.hd = 0.06 * w; p.y = 0.04 * Math.sin(Math.PI * cl(c.lf / 9)) * (c.lf < 9 ? 1 : 0);
    return p;
  },
  proud: (c) => {
    const p = idle(c), b = pos(Math.sin((TAU * c.t) / 1.3 + c.s));
    p.aL = HIP_HAND; p.aR = HIP_HAND; p.tsy = 1.03 + 0.01 * b; p.y = 0.012 * b; p.hd = 0.06; p.lL = [0.09, 0, 0, 0]; p.lR = [0.09, 0, 0, 0];
    return p;
  },
  eureka: (c) => {
    const p = idle(c), e = backOut(c.lf / 7);
    p.aR = blendArm(p.aR, [2.95, 0.05, 0], e); p.hR = 'point'; p.aL = HIP_HAND;
    p.y = 0.09 * Math.sin(Math.PI * cl(c.lf / 9)) * (c.lf < 9 ? 1 : 0); p.sq = 1 + 0.06 * Math.sin(Math.PI * cl(c.lf / 9));
    p.lookY = 0.015; p.look = 0.4; p.brow = 0.015; p.hat = 0.03 * Math.sin(Math.PI * cl((c.lf - 4) / 8));
    return p;
  },
  wave: (c) => { const p = idle(c), e = backOut(c.lf / 8); p.aR = blendArm(p.aR, [2.3, 0.35 + 0.4 * Math.sin(c.f * 0.55), 0], e); p.hR = 'open'; p.hd = 0.05; return p; },
  // ---- KOTA (Bedul jemput pacar, 2026-12-07) ----
  salute: (c) => {   // guard's salute: right hand flat at the brow (just outside the head disc), elbow out, standing tall
    const p = idle(c), e = backOut(c.lf / 7);
    if (c.view === 'side') p.aR = blendArm(p.aR, armIK(0.26, SK.NECK + SK.HC + 0.05, -1, 'side'), e);
    else p.aR = blendArm(p.aR, armIK(0.27, SK.NECK + SK.HC + 0.06, -1), e);
    p.hR = 'open'; p.aL = [0.03, 0.02, 0]; p.tsy = 1.03; p.lookY = 0.01; p.hd = 0.02 * Math.sin(c.t * 1.5);
    p.lL = [0.02, 0, 0, 0]; p.lR = [0.02, 0, 0, 0]; p.y = 0.025 * Math.sin(Math.PI * cl(c.lf / 7)) * (c.lf < 7 ? 1 : 0);
    return p;
  },
  ears: (c) => {   // both hands over the ears (too loud!), head shaking
    const p = idle(c), e = backOut(c.lf / 6), j = Math.sin(c.f * 1.1 + c.s), ty = SK.NECK + SK.HC - 0.01;
    p.aR = blendArm(p.aR, armIK(0.275, ty, -1), e); p.aL = blendArm(p.aL, armIK(0.275, ty, -1), e); p.hL = p.hR = 'open';
    p.hd = 0.06 * j; p.tsy = 0.97; p.sh = 0.02; p.x = 0.01 * j; p.brow = 0.02;
    return p;
  },
  drive: (c) => {   // seated driver: both hands on the steering wheel, small steering wiggle
    const p = idle(c), w = 0.02 * Math.sin(c.t * 1.3 + c.s);
    if (c.view === 'side') { p.aR = armIK(0.3, 0.3 + w, -1, 'side'); p.aL = armIK(0.28, 0.31 - w, -1, 'side'); }
    else { p.aR = armIK(0.12, 0.24 + w, 1); p.aL = armIK(0.12, 0.24 - w, 1); }
    p.hL = p.hR = 'fist'; p.tilt = 2 * w; return p;
  },
  laugh: (c) => {   // belly laugh: quick shoulder bobs, head rocking, one hand on the belly, the other flapping
    const p = idle(c), b = Math.abs(Math.sin(c.f * 0.5 + c.s)), w = Math.sin(c.f * 0.25 + c.s);
    p.tsy = 1 + 0.025 * b; p.sh = 0.015 * b; p.hy = 0.008 * b; p.hd = 0.07 * w; p.lookY = 0.01; p.brow = 0.012;
    p.aL = armIK(0.0, 0.12, 1); p.hL = 'open'; p.aR = [0.45 + 0.2 * b, 0.9 + 0.35 * b, 0]; p.hR = 'open';
    return p;
  },
  ngakak: (c) => {   // PODCAST (2026-12-07): helpless laughter - body bouncing and rocking side to side, head thrown about, one hand slapping the knee / table, the other on the belly
    const p = idle(c), b = Math.abs(Math.sin(c.f * 0.62 + c.s)), r = Math.sin(c.f * 0.17 + c.s), slap = Math.pow(pos(Math.sin(c.f * 0.52 + c.s * 3)), 3), e = sm(c.lf / 6);
    p.tsy = 1 + 0.035 * b; p.sh = 0.022 * b; p.hy = 0.012 * b; p.hd = (0.12 * r + 0.04 * b) * e; p.tilt = 0.07 * r * e; p.x = 0.02 * r * e; p.lookY = 0.022; p.brow = 0.016;
    p.aL = blendArm(p.aL, armIK(-0.03, 0.1, 1), e); p.hL = 'open';
    p.aR = blendArm(p.aR, [0.95 - 0.7 * slap, 0.7 + 0.5 * slap, 0], e); p.hR = 'open';
    return p;
  },
  // ---- USTADZ (ustad_berantem, 2026-12-09) ----
  facepalm: (c) => {   // laughing helplessly behind both hands: palms over the face, head bowed, shoulders shaking
    const p = idle(c), e = backOut(c.lf / 7), b = Math.abs(Math.sin(c.f * 0.6 + c.s)), ty = SK.NECK + SK.HC - 0.03;
    p.aR = blendArm(p.aR, armIK(0.1, ty, -1), e); p.aL = blendArm(p.aL, armIK(0.1, ty, -1), e); p.hL = p.hR = 'open';
    p.lookY = 0.02 * e; p.hd = 0.05 * Math.sin(c.f * 0.2 + c.s); p.tsy = 0.98 + 0.03 * b; p.sh = 0.02 * b; p.hy = -0.01 * e + 0.008 * b; p.brow = 0.014;
    return p;
  },
  slap: (c) => {   // comic slap fight: wind up, swing the open hand at the partner's face, recoil when the partner swings (dir -1 = half a cycle later)
    const p = idle(c), P = 16, ph = ((c.lf / P) + (c.dir < 0 ? 0.5 : 0)) % 1, e = sm(c.lf / 4);
    const swing = ph < 0.22 ? sm(ph / 0.22) : ph < 0.4 ? 1 - sm((ph - 0.22) / 0.18) : 0;     // my strike
    const hit = ph >= 0.5 && ph < 0.75 ? Math.sin(((ph - 0.5) / 0.25) * Math.PI) : 0;          // the partner's strike lands on me
    if (c.view === 'side') { p.aR = blendArm(p.aR, armIK(0.05 + 0.33 * swing, 0.52 + 0.14 * (1 - swing), -1, 'side'), e); p.lean = (0.08 * swing - 0.12 * hit) * e; }
    else { p.aR = blendArm(p.aR, [1.9 - 0.7 * swing, 0.5 + 0.3 * swing, 0], e); p.tilt = 0.08 * hit; }
    p.aL = blendArm(p.aL, [0.5, 0.9, 0], e); p.hR = 'open'; p.hL = 'fist';
    p.hd = (-0.22 * hit + 0.05 * swing) * e; p.x = -0.02 * hit; p.brow = 0.02;
    return p;
  },
  azan: (c) => {   // WANCOY AZAN: calling the azan - right palm cupped behind the ear, left hand open at the chest, chin up, a slow sway
    const p = idle(c), e = backOut(c.lf / 7), w = Math.sin(c.t * 1.6 + c.s), ty = SK.NECK + SK.HC - 0.02;
    p.aR = blendArm(p.aR, armIK(0.29, ty, -1), e); p.hR = 'open';
    p.aL = blendArm(p.aL, armIK(0.06, 0.2, 1), e); p.hL = 'open';
    p.hd = -0.07 + 0.03 * w; p.lookY = 0.018; p.tsy = 1.03; p.tilt = 0.015 * w; p.brow = 0.012;
    return p;
  },
  kebet: (c) => {   // BAPAK KEBET: shirtless, whipping his own shirt against his belly to cool off - the hand rises over the shoulder
    // (the shirt trails up behind it), snaps down onto the belly, the shirt wraps across it and flops; the body jolts on each hit
    const p = idle(c), P = 15, ph = (c.lf / P) % 1, e = sm(c.lf / 5);
    const up = armIK(0.24, SK.SY + 0.3, -1), hit = armIK(0.02, 0.19, -1);
    let k: number, a: number;
    if (ph < 0.5) { k = sm(ph / 0.5); a = -0.5 + 3.0 * k; }
    else if (ph < 0.64) { const u = (ph - 0.5) / 0.14; k = 1 - u * u; a = 2.5 - 1.0 * u; }
    else { const u = (ph - 0.64) / 0.36; k = 0; a = -0.9 + 0.4 * u + 0.25 * Math.sin(u * 14) * (1 - u); }
    const imp = ph >= 0.62 && ph < 0.8 ? Math.sin(((ph - 0.62) / 0.18) * Math.PI) : 0;
    p.aR = blendArm(p.aR, blendArm(hit, up, k), e); p.hR = 'fist'; p.aL = HIP_HAND; p.hL = 'fist'; p.clothA = a * e;
    p.tsy = 1 + 0.035 * imp; p.sq = 1 - 0.03 * imp; p.hd = 0.05 * imp; p.tilt = -0.03 * imp; p.brow = 0.01;
    return p;
  },
  // ---- OPE (Ope mau nikah, 2026-12-08) ----
  comb: (c) => {   // cool guy slicks his mane back: right hand sweeps from the temple over the top of the head, left hand on the hip, chin up
    const p = idle(c), e = backOut(c.lf / 7), u = 0.5 - 0.5 * Math.cos(Math.min(1, c.lf / 22) * Math.PI), hy = SK.NECK + SK.HC;
    p.aR = blendArm(p.aR, armIK(0.25 - 0.12 * u, hy + SK.RY * (0.25 + 0.8 * u), -1), e); p.hR = 'open'; p.aL = HIP_HAND;
    p.hd = -0.08 * e + 0.015 * Math.sin(c.t * 1.4); p.tsy = 1.025; p.lookY = -0.004; p.turn = 0.1; p.lL = [0.07, 0, 0, 0]; p.lR = [0.05, 0, 0, 0];
    return p;
  },
  // ---- KERJAAN SOMBONG (2026-12-21) ----
  pusing: (c) => {   // laughing in disbelief with both hands on the (big) head, rocking
    const p = idle(c), e = backOut(c.lf / 7), b = Math.abs(Math.sin(c.f * 0.55 + c.s)), r = Math.sin(c.f * 0.16 + c.s), ty = SK.NECK + SK.HC + 0.065;
    p.aR = blendArm(p.aR, armIK(0.24, ty, -1), e); p.aL = blendArm(p.aL, armIK(0.24, ty, -1), e); p.hL = p.hR = 'open';
    p.tsy = 1 + 0.03 * b; p.sh = 0.02 * b; p.hy = 0.01 * b; p.hd = 0.1 * r * e; p.tilt = 0.05 * r * e; p.brow = 0.016;
    return p;
  },
  ketik: (c) => {   // "ngetik pakai sarung tinju": both fists pounding an imaginary keyboard in turn
    const p = idle(c), e = backOut(c.lf / 6), ph = c.f * 0.85 + c.s, uL = pos(Math.sin(ph)), uR = pos(Math.sin(ph + Math.PI));
    p.aL = blendArm(p.aL, armIK(0.11, 0.2 + 0.08 * uL, 1), e); p.aR = blendArm(p.aR, armIK(0.11, 0.2 + 0.08 * uR, 1), e); p.hL = p.hR = 'fist';
    p.tsy = 1 - 0.01 * (uL + uR); p.hd = 0.04 * Math.sin(ph * 0.5); p.brow = 0.012;
    return p;
  },
  banting: (c) => {   // slaps something down in front ("set!", "tak!"): the hand rises, slams down at lf 8 and stays there
    const p = idle(c), up = sm(c.lf / 5), dn = sm((c.lf - 5) / 3), hit = Math.max(0, 1 - Math.abs(c.lf - 8) / 3);
    p.aR = blendArm(p.aR, armIK(0.24, 0.12 + 0.4 * up - 0.52 * dn, 1), sm(c.lf / 3)); p.hR = 'open';
    p.lean = 0.05 * dn; p.hd = 0.04 * hit; p.tsy = 1 - 0.02 * hit; p.brow = 0.012;
    return p;
  },
  ngecat: (c) => {   // "ngecat es batu": short brush strokes with the right fist, the left hand holds the thing being painted
    const p = idle(c), e = backOut(c.lf / 6), st = Math.sin(c.f * 0.7 + c.s);
    p.aR = blendArm(p.aR, armIK(0.2, 0.36 + 0.1 * st, 1), e); p.hR = 'fist';
    p.aL = blendArm(p.aL, armIK(0.16, 0.28, 1), e); p.hL = 'open';
    p.hd = 0.05 + 0.02 * st; p.look = 0.2;
    return p;
  },
  usir: (c) => {   // "ngusir ombak": shooing something away, both palms flicking out and down
    const p = idle(c), e = backOut(c.lf / 5), fl = pos(Math.sin(c.f * 0.8 + c.s));
    p.aL = blendArm(p.aL, armIK(0.3 + 0.06 * fl, 0.16 + 0.05 * fl, 1), e); p.aR = blendArm(p.aR, armIK(0.3 + 0.06 * fl, 0.16 + 0.05 * fl, 1), e); p.hL = p.hR = 'open';
    p.lean = 0.04 * fl; p.hd = 0.05 * Math.sin(c.f * 0.4); p.brow = 0.012;
    return p;
  },
  gebuk: (c) => {   // "gebukin sapi": both fists raised beside the head, brought down hard in front every 18 frames (first blow at lf 9)
    const p = idle(c), e = sm(c.lf / 5), q = (c.lf + 6) % 18, u = q < 12 ? sm(q / 12) : 1 - sm((q - 12) / 3), hit = q >= 15 ? 1 : 0;
    const a = armIK(0.12 + 0.18 * u, 0.06 + 0.6 * u, 1);
    p.aR = blendArm(p.aR, a, e); p.aL = blendArm(p.aL, a, e); p.hL = p.hR = 'fist';
    p.lean = 0.06 * hit; p.tsy = 1 - 0.025 * hit; p.hd = 0.03 * hit; p.brow = 0.02;
    return p;
  },
  nod: (c) => {   // "iya iya iya": quick eager nods, palms a little open
    const p = idle(c), n = pos(Math.sin(c.f * 0.95 + c.s)), e = sm(c.lf / 5);
    p.hy = -0.016 * n * e; p.lookY = (0.004 + 0.012 * n) * e; p.tsy = 1 - 0.008 * n; p.hd = 0.03 * Math.sin(c.f * 0.3);
    p.aR = blendArm(p.aR, [0.55, 0.85, 0.2], e); p.aL = blendArm(p.aL, [0.4, 0.5, 0.1], e); p.hR = 'open';
    return p;
  },
  swag: (c) => {   // slow cocky strut: long lazy steps, chest out, leaning back, head bobbing to the beat
    const p = walk(c, 1.15, c.pace * 0.8), ph = TAU * c.pace * 0.8 * c.t + c.s * 2;
    p.lean = c.view === 'side' ? -0.04 : p.lean; p.tsy *= 1.02; p.hd = 0.06 * Math.sin(ph - 0.6); p.tilt = -0.05 * Math.sin(ph);
    if (c.view !== 'side') { p.aR = [0.2 + 0.12 * Math.sin(ph - 0.3), 0.25 + 0.15 * Math.sin(ph + 0.2), 0]; p.aL = [0.2 - 0.12 * Math.sin(ph - 0.3), 0.25 - 0.15 * Math.sin(ph + 0.2), 0]; }
    return p;
  },
  knock: (c) => {   // knocks on a door: right fist forward at shoulder height, three quick raps
    const p = idle(c), e = backOut(c.lf / 6), r = pos(Math.sin(c.f * 0.9)) * (c.lf % 40 < 22 ? 1 : 0);
    if (c.view === 'side') p.aR = blendArm(p.aR, armIK(0.3 + 0.03 * r, 0.02, -1, 'side'), e); else p.aR = blendArm(p.aR, armIK(0.3 + 0.03 * r, -0.02, -1), e);
    p.hR = 'fist'; p.hd = 0.03; p.look = 0.3;
    return p;
  },
  give: (c) => {   // hands something over: right arm reaching forward-out, palm up
    const p = idle(c), e = backOut(c.lf / 8);
    if (c.view === 'side') p.aR = blendArm(p.aR, armIK(0.36, -0.08, -1, 'side'), e); else p.aR = blendArm(p.aR, [1.15, 0.35, 0.2], e);
    p.hR = 'open'; p.hd = 0.04; p.tsy = 1.01;
    return p;
  },
  // ---- R21 space-gym actions (engine v1.2) ----
  run: (c) => {   // treadmill run in place: bigger stride, bent pumping arms, forward lean
    const pace = c.pace * 1.7, p = walk(c, 1.4, pace), ph = TAU * pace * c.t + c.s * 2;
    if (c.view === 'side') { p.lean = 0.16; p.aR = [0.8 * Math.sin(ph - 0.3), 1.5, 0]; p.aL = [-0.8 * Math.sin(ph - 0.3), 1.5, 0]; }
    else { p.aR = [0.25 + 0.15 * Math.sin(ph), 1.3, 0]; p.aL = [0.25 - 0.15 * Math.sin(ph), 1.3, 0]; }
    p.y = 0.03 * Math.abs(Math.sin(ph)); p.hL = p.hR = 'fist'; return p;
  },
  cycle: (c) => {   // seatless bike: feet clipped to pedals on a crank circle (2-bone leg IK), hips held at CYC_HIP, hands on the bar
    const p = idle(c), ph = TAU * 1.05 * c.t + c.s, T = SK.T, S = SK.S;
    const leg = (a: number): Leg => {
      const fx = CRANK[0] + CRANK[2] * Math.cos(a), fy = CRANK[1] + CRANK[2] * Math.sin(a), d = cl(Math.hypot(fx, fy), 0.05, T + S - 1e-3);
      const b = Math.atan2(fx, -fy), A = Math.acos(cl((T * T + d * d - S * S) / (2 * T * d), -1, 1)), l0 = b + A;
      const kx = T * Math.sin(l0), ky = -T * Math.cos(l0), sh = Math.atan2(fx - kx, -(fy - ky));
      return [l0, sh - l0, 0, 0];
    };
    p.lL = leg(ph); p.lR = leg(ph + Math.PI);
    const dr = (l: Leg) => SK.T * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
    p.y = CYC_HIP - Math.max(dr(p.lL), dr(p.lR));
    if (c.view === 'side') { p.lean = 0.22; p.aR = armIK(0.3, 0.3, -1, 'side'); p.aL = armIK(0.28, 0.31, -1, 'side'); }
    else { p.aR = armIK(0.16, 0.28, 1); p.aL = armIK(0.16, 0.28, 1); }
    p.hL = p.hR = 'fist'; p.tilt = 0.015 * Math.sin(ph * 2); return p;
  },
  squat: (c) => {   // ARED squat: bar on the shoulders (hands up beside the head), knees bend on a 1.5 s cycle (squatK)
    const p = idle(c), k = squatK(c.f + c.s * 9);
    p.lL = [0.12 + 0.1 * k, 0, 0, 0.5 * k]; p.lR = [0.12 + 0.1 * k, 0, 0, 0.5 * k];
    p.aL = armIK(0.27, SK.SY + 0.07, -1); p.aR = armIK(0.27, SK.SY + 0.07, -1); p.hL = p.hR = 'fist';
    p.tsy = 1 - 0.03 * k; p.hd = 0.02 * Math.sin(c.t * 2); p.lookY = -0.01 * k; p.sweat = 0.6;
    return p;
  },
  lift: (c) => {   // one-arm curl: right forearm up holding a dumbbell, small pumps
    const p = idle(c), e = backOut(c.lf / 8), pump = Math.pow(pos(Math.sin(c.f * 0.22)), 2);
    p.aR = blendArm(p.aR, [0.35 + 0.1 * pump, 2.2 - 0.3 * pump, 0], e); p.hR = 'fist'; p.aL = HIP_HAND;
    p.tilt = -0.03 * e; p.tsy = 1.02; return p;
  },
  // ---- RONALDO TEBET (2026-12-23) ----
  doa: (c) => {   // praying: both open palms raised in front of the chest, head tipped, small rocking
    const p = idle(c), e = sm(c.lf / 9), w = Math.sin(c.f * 0.12 + c.s);
    p.aL = blendArm(p.aL, armIK(0.042, 0.37 + 0.008 * w, 1), e); p.aR = blendArm(p.aR, armIK(0.042, 0.37 - 0.008 * w, 1), e); p.hL = p.hR = 'open';
    p.hd = 0.05 * w; p.lookY = 0.012; p.look = 0; p.tilt = 0.012 * w; return p;
  },
  angkat: (c) => {   // both hands above the head on something held up high (PersonP.over), stretched arms, a proud bounce
    const p = idle(c), e = backOut(c.lf / 9), b = pos(Math.sin(c.f * 0.3 + c.s)), st = 1.9;
    const [u, k] = ik(0.2, 1.1, SK.SX, SK.SY, SK.UA * st, SK.FA * st, 1); const a: Arm = [u, k, 0];
    p.aL = blendArm(p.aL, a, e); p.aR = blendArm(p.aR, a, e); p.stL = p.stR = 1 + (st - 1) * e; p.hL = p.hR = 'fist'; p.y = 0.035 * b; p.sq = 1 + 0.02 * b; p.hd = 0.03 * Math.sin(c.f * 0.15); return p;
  },
  kartu: (c) => {   // the referee's straight-up card arm, chest out
    const p = idle(c), e = backOut(c.lf / 7); p.aR = blendArm(p.aR, [2.62, 0.18, 0], e); p.stR = 1.12; p.hR = 'fist'; p.aL = blendArm(p.aL, [0.9, 0.5, 0], e); p.hL = 'point'; p.tsy = 1.03; p.lean = -0.03; p.hd = -0.05; p.brow = -0.006;
    p.y = 0.03 * Math.sin(Math.PI * cl(c.lf / 8)) * (c.lf < 8 ? 1 : 0); return p;
  },
  peluit: (c) => {   // whistle at the mouth, the other palm straight out: stop
    const p = idle(c), e = sm(c.lf / 5), v = 0.004 * Math.sin(c.f * 1.9); p.aR = blendArm(p.aR, c.view === 'side' ? armIK(0.27, SK.NECK + SK.HC - 0.12 + v, -1, 'side') : armIK(0.05, SK.NECK + SK.HC - 0.135 + v, 1), e); p.hR = 'fist';
    p.aL = blendArm(p.aL, [1.75, 0.35, 0], backOut(c.lf / 8)); p.hL = 'open'; p.sq = 1 + 0.02 * Math.abs(Math.sin(c.f * 0.6)); p.hd = 0.03; return p;
  },
  toa: (c) => {   // shouting through a megaphone held beside the mouth
    const p = idle(c), e = sm(c.lf / 6), w = Math.sin(c.f * 0.35 + c.s); p.aR = blendArm(p.aR, c.view === 'side' ? armIK(0.3, SK.NECK + SK.HC - 0.12, -1, 'side') : armIK(0.215, SK.NECK + SK.HC - 0.13 + 0.006 * w, 1), e); p.hR = 'fist';
    p.aL = blendArm(p.aL, [1.9 + 0.25 * w, 0.4, 0], e); p.hL = 'open'; p.tilt = 0.03 * w; p.tsy = 1.02 + 0.01 * w; p.turn = 0.18; return p;
  },
  cidera: (c) => {   // hurt, holding the bent knee (use view 'side' with lie 1: on his back, knee up), rocking in pain
    const p = idle(c), w = Math.sin(c.f * 0.28); p.lR = [1.25 + 0.06 * w, -1.9, 0, 0]; p.lL = [0.35, -0.5, 0, 0]; p.aR = armIK(0.3, 0.12, -1, 'side'); p.aL = armIK(0.28, 0.08, -1, 'side'); p.hL = p.hR = 'fist'; p.hd = -0.12 + 0.05 * w; p.lean = 0.05 * w; p.sweat = 1; return p;
  },
  kolaps: (c) => {   // out cold (use view 'side' with lie): arms flopped, legs loose, a slow breath
    const p = idle(c), b = Math.sin((TAU * c.t) / 2.6); p.lR = [0.16, -0.3, 0, 0]; p.lL = [-0.02, -0.06, 0, 0]; p.aR = [2.2 + 0.02 * b, 0.5, 0]; p.aL = [0.35, 0.2, 0]; p.hL = p.hR = 'open'; p.tsy = 1 + 0.015 * b; p.hd = -0.08; p.look = 0; return p;
  },
  tendang: (c) => {   // side view: wind up, strike, follow through (12 frames)
    const p = idle(c), a = sm(c.lf / 5), b = sm((c.lf - 5) / 4), h = lerp(lerp(-0.1, -0.85, a), 1.25, b), kn = lerp(lerp(-0.1, -1.3, a), -0.12, b); p.lR = [h, kn, 0, 0]; p.lL = [-0.12, -0.16, 0, 0];
    p.aR = [lerp(0.5, -0.9, b), 0.5, 0]; p.aL = [lerp(-0.6, 0.9, b), 0.6, 0]; p.lean = lerp(0.12, -0.16, b); p.y = 0.02 * b; return p;
  },
  tandu: (c) => {   // stretcher bearer walking, both arms down on the poles
    const p = walk(c, 0.8); if (c.view === 'side') { p.aR = [0.34, 0.1, 0]; p.aL = [0.3, 0.1, 0]; } else { p.aR = [0.3, 0.1, 0]; p.aL = [0.3, 0.1, 0]; } p.hL = p.hR = 'fist'; p.stL = p.stR = 1.02; return p;
  },
};
function blendArm(a: Arm, b: Arm, k: number): Arm { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }


/** both hands on the cart handle bar (world), solved per view by 2-bone IK; weight c.hold.k blends from the action's own arms */
function applyGrip(p: Pose, c: PersonP, view: View, dir: number, cam: THREE.Vector3, S: number) {
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]), h = c.hold!, sc = (h.sc ?? 1) * CART_K, k = h.k ?? 1; if (k <= 0) return;
  const side = view === 'side', sq = Math.sqrt(p.sq), sx = dir * S / sq, sy = S * p.sq;
  const drop = (l: Leg) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y, tr = -p.lean + p.tilt;
  const right = [Math.cos(yaw), -Math.sin(yaw)], r = h.ry;
  const hx = h.p[0] - 0.3 * sc * Math.cos(r), hz = h.p[2] + 0.3 * sc * Math.sin(r), bz = [Math.sin(r), Math.cos(r)];
  const local = (t: number): [number, number] => {
    let wx = hx + bz[0] * t * sc, wz = hz + bz[1] * t * sc, wy = 1.0 * sc;
    // billboard parallax: slide the handle point along the camera ray onto the character's (vertical) plane -> hand and bar coincide on screen
    const nx = Math.sin(yaw), nz = Math.cos(yaw), den = (wx - cam.x) * nx + (wz - cam.z) * nz;
    if (Math.abs(den) > 1e-4) { const k2 = Math.min(3, Math.max(0.3, ((c.p[0] - cam.x) * nx + (c.p[2] - cam.z) * nz) / den)); wx = cam.x + (wx - cam.x) * k2; wz = cam.z + (wz - cam.z) * k2; wy = cam.y + (wy - cam.y) * k2; }
    wx -= c.p[0]; wz -= c.p[2];
    const x = (wx * right[0] + wz * right[1]) / sx - p.x, y = (wy + 0.03) / sy - hipY;
    return [x * Math.cos(-tr) - y * Math.sin(-tr), x * Math.sin(-tr) + y * Math.cos(-tr)];
  };
  let a = local(-0.12), b = local(0.12);
  if (a[0] > b[0]) [a, b] = [b, a];                       // a = left-most (screen), b = right-most
  if (side) { a = b = local(0); }
  const solve = (t: [number, number], s: number, shx: number, st: number): Arm => {
    const [u, e] = ik(s * t[0], t[1], s * shx, SK.SY * p.tsy + p.sh, SK.UA * st, SK.FA * st, side ? -1 : 1); return [u, e, 0];
  };
  const hL = solve(a, side ? 1 : -1, side ? -0.025 : -SK.SX, p.stL), hR = solve(b, 1, side ? 0.02 : SK.SX, p.stR);
  p.aL = blendArm(p.aL, hL, k); p.aR = blendArm(p.aR, hR, k); p.hL = p.hR = 'fist';
}

/** ENGINE v1.1 CARRY: a carried basket never goes into the floor. If the hanging hand would put the basket bottom (hand - 0.34,
 *  same point as camera.charPts basket) below 2 cm, the carrying arm bends (2-bone IK) to lift the hand just enough. */
function applyCarry(p: Pose, c: PersonP, view: View, S: number) {
  const side = view === 'side', sy = S * p.sq, tr = -p.lean + p.tilt;
  const drop = (l: Leg) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y;
  const rot = (x: number, y: number, a: number): [number, number] => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const shx = side ? 0.02 : SK.SX, shY = SK.SY * p.tsy + p.sh, a = p.aR, st = p.stR;
  // FK of the right hand (hip-relative, same as camera.charPts)
  const sh = rot(shx, shY, tr); let ang = tr + a[0];
  const el = rot(0, -SK.UA * st, ang); ang += a[1];
  const wr = rot(0, -SK.FA * st, ang); ang += a[2];
  const hd = rot(0, -0.035, ang);
  const hx = sh[0] + el[0] + wr[0] + hd[0], hy = hipY + sh[1] + el[1] + wr[1] + hd[1];
  const need = 0.34 + (0.02 - c.p[1]) / sy;
  if (hy >= need) return;
  // target wrist point in the torso frame, relative to the hips
  const ty = need + 0.035 - hipY, t = rot(hx, ty, -tr);
  const [u, e] = ik(t[0], t[1], shx, shY, SK.UA * st, SK.FA * st, side ? -1 : 1);
  p.aR = [u, e, 0];
}

function viseme(f: number, s: number): Vis {
  const k = Math.floor((f + s * 5) / 3), h = hash(k * 7.13 + s);
  if (Math.floor((f + s * 11) / 3) % 6 === 5) return 'M';
  return h < 0.12 ? 'M' : h < 0.55 ? 'A' : h < 0.8 ? 'E' : 'O';
}
export function computePose(c: PersonP, f: number, view: View, dir: number, cam?: THREE.Vector3): Pose {
  const L = LOOKS[c.who], s = c.seed ?? (c.who.length * 1.37 + c.p[0] * 3.1 + c.p[2] * 1.7);
  const ctx: Ctx = {f, t: f / 30, lf: c.lf ?? f, s, view, pace: c.pace ?? 1.45, dir, pointUp: !!c.pointUp, scale: L.scale ?? 1};
  let p = ACTS[c.act ?? 'idle'](ctx); p.expr = c.expr ?? 'neutral';
  if (c.from && (c.k ?? 1) < 1) {
    const q = ACTS[c.from.act]({...ctx, lf: 999}); q.expr = c.from.expr ?? p.expr;
    p = blend(q, p, sm(c.k ?? 1));
  }
  if (c.talk) { p.vis = viseme(f, s); p.hd += 0.03 * Math.sin(f * 0.37 + s); p.hy += 0.005 * Math.abs(Math.sin(f * 0.5 + s)); p.brow += 0.012 * Math.pow(pos(Math.sin(f * 0.21 + s)), 3); }
  if (c.hold && cam) applyGrip(p, c, view, dir, cam, L.scale ?? 1);
  if (c.basket && !c.hold) applyCarry(p, c, view, L.scale ?? 1);
  if (c.sila) { p.lL = [1.42, -2.55, 0, 0]; p.lR = [1.42, -2.55, 0, 0]; }   // KAKATUA: folded legs (hidden under the lap card)
  if (c.sit) { if (view === 'side') { p.lL = [-1.45, 1.4, 0, 0]; p.lR = [-1.4, 1.35, 0, 0]; } else { p.lL = [0.16, 0, 0, 0.82]; p.lR = [0.16, 0, 0, 0.82]; }
    // FACES: hips stay on the chair seat (0.5 m) with the short legs dangling, independent of leg length
    const dr = (l: Leg) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH; p.y += SEAT_HIP - Math.max(dr(p.lL), dr(p.lR)); }
  // FACES: gaze -> pupils + 3/4 turn + head roll (ref: 7/10 faces look off-lens toward the partner/object, heads tilt 5-15 deg)
  if (view !== 'side') {
    let g: number | null = null;
    if (c.gaze === 'cam') g = 0;
    else if (c.gaze && cam) { const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]), dx = (c.gaze[0] - c.p[0]) * Math.cos(yaw) - (c.gaze[2] - c.p[2]) * Math.sin(yaw);
      g = cl(dx / 0.9, -1, 1) * dir * (view === 'back' ? -1 : 1); }
    const a = c.from && (c.k ?? 1) < 1 ? sm(c.k ?? 1) : 1;
    if (g !== null) { p.look = lerp(p.look, g, a); p.turn = lerp(p.turn, 0.55 * g, a); p.hd += -0.13 * g + (c.gaze === 'cam' ? 0.05 * (hash(s) - 0.5) : 0); }
    else { const d0 = hash(s * 1.9) > 0.5 ? 1 : -1; p.turn += 0.22 * d0; p.look += 0.35 * d0; p.hd += -0.05 * d0; }   // never dead-front symmetric
  }
  if (c.look !== undefined) p.look = c.look;
  if (c.turn !== undefined) p.turn = c.turn;
  if (c.sweat) p.sweat = 1;
  return p;
}

const SEAT_HIP = 0.5;   // chair seat (street.tsx: top at 0.47) + cushion of the body sack

// ---------- rendering ----------
const NOINK = 3;
const unit = new THREE.PlaneGeometry(1, 1);
const blobGeo = new THREE.CircleGeometry(1, 28);
const blobMat = new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.26, depthWrite: false});
const mats = new Map<string, THREE.MeshBasicMaterial>();
const TINT = new THREE.Color('#ffffff');
const FAR = 0.74;
/** FACES: heads + face layers take only FACE_LIT of the scene tint (ref faces stay white in every light) */
const FACE_LIT = 0.2, WHITE = new THREE.Color('#ffffff');
const isFace = (k: string) => /^(head|eyes|brows|mouth|acc)/.test(k);
const tintOf = (m: THREE.MeshBasicMaterial, k: string) => { const far = k.endsWith('#far'); if (isFace(k)) m.color.copy(WHITE).lerp(TINT, FACE_LIT).multiplyScalar(far ? 0.93 : 1); else m.color.copy(TINT).multiplyScalar(far ? FAR : 1); };
/** global light tint of all characters (mood: warm store -> blue night) */
export function setCharTint(c: THREE.Color) { TINT.copy(c); mats.forEach((m, k) => tintOf(m, k)); }
/** FACE-AGENT: head + hat cards get the per-frame face light (faceLight.ts): head-centred texture frame, head radii, hat brim */
const BRIM: Record<string, {y: number; R: number}> = {fedora: {y: 0.58, R: 1.42}, boater: {y: 0.58, R: 1.34}, cap: {y: 0.36, R: 1.28}, cloche: {y: 0.32, R: 1.15}};
function faceDims(p: PartTex): FaceDims | null {
  const m = /^(head|hat):([a-z0-9]+):(front|side|back)(\|inkM)?$/.exec(p.key); if (!m) return null;   // v17: mirrored rigs (|inkM) get the face light too
  const who = m[2] as Who, L = LOOKS[who], k = L.headK ?? 1, S = SHAPES[who];
  const brim = m[1] === 'head' && L.hat && m[3] !== 'back' ? BRIM[L.hat] : undefined;
  return {w: p.w, h: p.h, ax: p.ax, ay: p.ay, rx: SK.RX * k * S.w, ry: SK.RY * k * S.h, kind: m[1] as 'head' | 'hat', brim};
}
function mat(p: PartTex, far = false) {
  const k = p.key + (far ? '#far' : ''); let m = mats.get(k);
  if (!m) {
    const fd = faceDims(p);   // FACE-AGENT
    m = fd ? faceMaterial(p.tex, fd, !isFace(k)) as unknown as THREE.MeshBasicMaterial
      : new THREE.MeshBasicMaterial({map: p.tex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, toneMapped: !isFace(k)});   // FACES: toneMapped off -> no tone-map grey on white faces
    tintOf(m, k); mats.set(k, m);
  }
  return m;
}
const Part: React.FC<{p: PartTex; x?: number; y?: number; z?: number; sx?: number; sy?: number; far?: boolean}> = ({p, x = 0, y = 0, z = 0, sx = 1, sy = 1, far}) =>
  <mesh geometry={unit} material={mat(p, far)} position={[(p.w / 2 - p.ax) * sx + x, (p.ay - p.h / 2) * sy + y, z]} scale={[p.w * sx, p.h * sy, 1]} layers={NOINK} />;
const IF: React.FC<{t: InkFill; sy?: number; far?: boolean; z?: number}> = ({t, sy = 1, far, z = 0}) => <><Part p={t.ink} sy={sy} far={far} z={z} /><Part p={t.fill} sy={sy} far={far} z={z + 0.0015} /></>;

const ZT: Record<View, {lL: number; lR: number; body: number; aL: number; aR: number; head: number}> = {
  front: {lL: 0, lR: 0.0004, body: 0.012, aL: 0.02, aR: 0.026, head: 0.036},
  side: {lL: -0.009, lR: 0.004, body: 0.012, aL: -0.004, aR: 0.026, head: 0.036},
  back: {lL: 0, lR: 0.0004, body: 0.012, aL: 0.003, aR: 0.006, head: 0.036},
};

export const Character: React.FC<{c: PersonP; f: number; cam: THREE.Vector3; vel?: THREE.Vector3 | null}> = ({c, f, cam, vel}) => {
  const L = LOOKS[c.who], S = L.scale ?? 1, hk = L.headK ?? 1, big = !!L.bigArms;
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]);
  // ---- view from motion relative to the camera: across = side view (facing the way it moves), toward = front, away = back
  let view: View = c.view && c.view !== 'auto' ? c.view : 'front', dir = c.dir ?? 1;
  const sp = vel ? Math.hypot(vel.x, vel.z) : 0;
  if (vel && sp > 0.0015) {
    const vx = (vel.x * Math.cos(yaw) - vel.z * Math.sin(yaw)) / sp, vz = (vel.x * Math.sin(yaw) + vel.z * Math.cos(yaw)) / sp;
    if (!c.view || c.view === 'auto') view = Math.abs(vx) > 0.6 ? 'side' : vz >= 0 ? 'front' : 'back';
    if (c.dir === undefined) dir = vx >= 0 ? 1 : -1;
  }
  if (view !== 'side' && c.dir === undefined) dir = 1;
  const p = computePose(c, f, view, dir, cam);
  const side = view === 'side', back = view === 'back', sg = side ? 1 : -1, Z = (c.act === 'facepalm' || c.act === 'peluit' || c.act === 'toa') && view !== 'back' ? {...ZT[view], aL: c.act === 'facepalm' ? 0.06 : ZT[view].aL, aR: 0.066} : ZT[view];   // USTADZ: hands over the face are drawn in front of the head
  setInkFlip(dir);   // LINE-AGENT: mirrored rigs (dir < 0) get textures whose heavy ink side stays at the screen lower-right
  // ---- textures (cached)
  const thigh = limbTex('leg', SK.T, undefined, L.limbCol), shin = limbTex('shin', SK.S, undefined, L.limbCol),   /* SHAPE: tapered lower segments */ foot = footTex(side ? 'side' : 'front', L.shoe ?? '#2a1d1a', L.outfit === 'dress');
  const ua = limbTex(big ? 'bigU' : 'arm', SK.UA, FACE, L.limbCol), fa = limbTex(big ? 'bigF' : 'fore', SK.FA, FACE, L.limbCol);
  const ex = EXPR[p.expr], eyeK = p.blink && ex.e !== 'closed' && ex.e !== 'happy' ? (ex.e === 'wink' ? 'wink' : 'blink') : ex.e;
  // ---- ground solve: the lower foot stays on the floor
  const drop = (l: Leg) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y;
  const torsoRot = -p.lean + p.tilt;
  const leg = (l: Leg, s: number, x: number, z: number, far: boolean) => (
    <group position={[x, 0, z]} rotation={[0, 0, s * l[0]]}>
      <IF t={thigh} sy={1 - l[3]} far={far} />
      <group position={[0, -SK.T * (1 - l[3]), 0]} rotation={[0, 0, s * l[1]]}>
        <IF t={shin} far={far} />
        <group position={[0, -SK.S, 0]} rotation={[0, 0, -s * (l[0] + l[1]) + s * l[2]]}><IF t={foot} far={far} z={0.0002} />{L.shine && <Part p={shineTex(side ? 'side' : 'front')} far={far} z={0.004} />}</group>
      </group>
    </group>);
  const arm = (a: Arm, s: number, x: number, z: number, far: boolean, st: number, hand: HandK, basket: boolean, watch = false, cloth = false, held?: HeldK) => {
    const ht = handTex(hand, big, FACE, L.limbCol), comp = -(torsoRot + s * (a[0] + a[1] + a[2]));
    return (
      <group position={[x, SK.SY * p.tsy + p.sh, z]} rotation={[0, 0, s * a[0]]}>
        <IF t={ua} sy={st} far={far} />
        {watch && L.armband && <Part p={armbandTex(L.armband)} y={-SK.UA * st * 0.5} far={far} z={0.0032} />}
        <group position={[0, -SK.UA * st, 0]} rotation={[0, 0, s * a[1]]}>
          <IF t={fa} sy={st} far={far} />
          {L.cuff && <Part p={cuffTex(L.cuff)} y={-SK.FA * st * 0.93} far={far} z={0.0035} />}
          {watch && L.watchCol && <Part p={watchTex(L.watchCol)} y={-SK.FA * st * (L.cuff ? 0.78 : 0.86)} far={far} z={0.004} />}
          <group position={[0, -SK.FA * st, 0]} rotation={[0, 0, s * a[2]]}>
            <IF t={ht} far={far} z={0.0004} />
            {held && <group rotation={[0, 0, comp]}><Part p={heldTex(held)} y={held === 'phone' ? 0.04 : held === 'whistle' || held === 'toa' ? 0 : 0.03} z={held === 'phone' || held === 'whistle' || held === 'toa' ? 0.003 : -0.0012} far={far} /></group>}
            {basket && <group rotation={[0, 0, comp + p.swing]}><Part p={basketTex()} z={-0.0012} far={far} /></group>}
            {cloth && L.held && <group rotation={[0, 0, comp + p.clothA]}><Part p={clothTex(L.held[0], L.held[1])} z={-0.0008} far={far} /></group>}
          </group>
        </group>
      </group>);
  };
  const shx = side ? [-0.025, 0.02] : [-SK.SX, SK.SX], hipx = side ? [-0.012, 0.012] : [-SK.HX, SK.HX];
  const turn = side ? 1.15 : p.turn, rx = SK.RX * hk, ry = SK.RY * hk;
  const hat = hatTex(c.who, view);
  const drip = (f * 0.004) % 0.09;
  const el = (   // LINE-AGENT: built while setInkFlip(dir) is active, then reset
    <group position={c.p} rotation={[0, yaw, 0]}>
      <mesh geometry={blobGeo} material={blobMat} rotation={[-Math.PI / 2, 0, 0]} position={[-(c.lie ?? 0) * (c.lieDir ?? 1) * 0.74 * S, 0.006, 0]} scale={[(0.27 + 0.6 * (c.lie ?? 0)) * S, (0.15 + 0.05 * (c.lie ?? 0)) * S, 1]} />
      <group rotation={[0, 0, (c.lie ?? 0) * (c.lieDir ?? 1) * Math.PI / 2]} position={[0, (c.lie ?? 0) * 0.27 * S, 0]}><group scale={[dir * S / Math.sqrt(p.sq), S * p.sq, S]}>
        <group position={[0, hipY, 0]}>
          {leg(p.lL, sg, hipx[0], Z.lL, side)}
          {leg(p.lR, 1, hipx[1], Z.lR, false)}
          {c.sila && !side && <Part p={lapTex(c.who)} y={0.035} z={Z.body + 0.004} sx={L.wide ?? 1} />}
          <group position={[p.x, 0, 0]} rotation={[0, 0, torsoRot]}>
            <Part p={bodyTex(c.who, view)} z={Z.body} sy={p.tsy} />
            {c.over && <Part p={overTex(c.over)} y={1.06} z={0.03} />}
            {arm(p.aL, sg, shx[0], Z.aL, side, p.stL, p.hL, false, false, false, c.inHand?.l)}
            {arm(p.aR, 1, shx[1], Z.aR, false, p.stR, p.hR, !!c.basket, true, !!L.held && !back, c.inHand?.r)}
            <group position={[0, SK.NECK * p.tsy + p.sh * 0.6 + p.hy, Z.head]} rotation={[0, 0, p.hd]}>
              <group position={[0, SK.HC * hk, 0]}>
                <Part p={headTex(c.who, view)} />
                {/* FACES: 3/4 turn - features slide up to ~0.16 m*turn toward the look side and compress; eyes sit low and close under the brows */}
                {!back && <group position={[(side ? 0.12 : 0.16) * turn * hk, p.lookY * hk, 0.002]} scale={[hk * (1 - 0.22 * Math.min(1, Math.abs(turn))), hk, 1]}>
                  <Part p={eyesTex(eyeK, p.look * 2.2)} x={p.look * 0.024} y={-0.004} z={0.001} />
                  <Part p={browsTex(ex.b)} x={p.look * 0.014} y={0.066 + p.brow} z={0.0015} />
                  <Part p={mouthTex(ex.m, p.vis)} x={p.look * 0.016 + (side ? 0.012 : 0)} y={-0.112} z={0.001} />
                  <Part p={accTex(c.who)} z={0.002} />
                </group>}
                {hat && <Part p={hat} y={p.hat} x={side ? 0.01 : 0} z={0.006} />}
                {p.sweat > 0.5 && !back && <Part p={sweatTex()} x={rx * 0.92} y={ry * 0.45 - drip} z={0.008} />}
              </group>
            </group>
          </group>
        </group>
      </group></group>
    </group>
  );
  setInkFlip(1);   // LINE-AGENT
  return el;
};
