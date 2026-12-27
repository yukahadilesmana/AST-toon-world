// Cut-out character RIG + frame-driven animation library (deterministic: everything is a pure function of the frame).
// Hierarchy:  root(yaw to camera, flip, squash) > hips(ground-solved) > legs(thigh>shin>foot)
//                                               > torso(lean/tilt) > body, arms(upper>fore>hand>prop), neck>head>face/hat
// Limbs use an ink layer + fill layer per segment (all inks below all fills) so joints read as one continuous stroke.
import React from 'react';
import * as THREE from 'three';
import {kupasTex, lemasTex, melarTex, pegangKupas, pegangMelar} from './topengmc';   // WANCOY MC: rubber masks
import {susunLengan, MAJU, jalurKaki, type Potong} from './lentur';   // BALI
import {polahBA, type PolahBA} from './polahbali';   // BALI
import {polahTF, type PolahTF} from './polahtrafford';   // OLD TRAFFORD
import {polahDT, type PolahDT} from './polahduit';   // DUIT
import {lenturTex, kakiTex, kiperTex, banTex, bahuL, pinggulL, lapBelakang, bodyDims, CART_K, SK, LOOKS, FACE, HURUF, Who, View, Expr, Vis, HandK, EXPR, PartTex, InkFill, limbTex, sleeveTex, elbowTex, handTex, footTex, bodyTex, headTex, hatTex, taliTex, hbLimbTex, eyesTex, browsTex, mulutK, mouthTex, accTex, basketTex, sweatTex, guitarTex, gitarTali, gitarTangan, watchTex, phoneTex, bottleTex, roboTex, phonesTex, micTex, mikBHTex, oborTex, axeTex, patchTex, cushionTex, hdLimbTex, hdSkinTex, hdSleeveTex, hdHandTex, hdShoeTex, sarungTex, propTex, PropK, crLimbTex, crShinTex, nikeTex, crBandTex, crTapeTex, tempelTex, pinggangTex, wlSleeveTex, wlLegTex, silaTex, silaKulitTex, adaKulit, rokTex, alisTex, jelagaTex, clothTex, lapTex, heldTex, overTex, armbandTex, type HeldK, type OverK, cuffTex, shineTex, watchColTex, strapTex} from './charparts';

type V3 = [number, number, number];
export type ActName = PolahTF | PolahDT | PolahBA | 'idle' | 'walk' | 'talk' | 'push' | 'point' | 'cross' | 'flex' | 'shrug' | 'slump' | 'bounce' | 'cheer' | 'tired' | 'tiredWalk'
  | 'wink' | 'lookSide' | 'think' | 'present' | 'proud' | 'eureka' | 'pull' | 'wave' | 'run' | 'cycle' | 'squat' | 'lift' | 'tug' | 'stop' | 'salute' | 'ears' | 'drive' | 'laugh' | 'ngakak' | 'comb' | 'nod' | 'swag' | 'knock' | 'give' | 'strum' | 'gitaris' | 'whisper' | 'scratch' | 'flaunt' | 'shoo'
  | 'robot' | 'bot' | 'aim' | 'cry' | 'write' | 'peel' | 'shock' | 'hang' | 'call' | 'buka' | 'shout'
  | 'sholat' | 'torch' | 'peer' | 'sprawl' | 'chest' | 'nyender'
  | 'gigil' | 'tutup' | 'peluk' | 'potong' | 'gambreng' | 'jabat' | 'makan' | 'suap' | 'kendali'
  | 'dansa' | 'goyang' | 'izin' | 'tampol' | 'cekik' | 'gulat' | 'ngopi'
  | 'doa_r1' | 'lipat' | 'gelas' | 'tunduk' | 'dongak' | 'gebrak' | 'bibir' | 'semprot' | 'kipas' | 'piala' | 'gendong' | 'dorong' | 'intip' | 'ajak' | 'meja' | 'pialas' | 'siu'
  | 'pesawat' | 'lompat' | 'lepasbaju' | 'pasangwig' | 'tempel' | 'lalat' | 'sst' | 'pluit' | 'lup' | 'kartu_r1' | 'sodor' | 'tepuk' | 'popcorn' | 'tasdepan' | 'geleng' | 'curiga' | 'silau'
  | 'pangku' | 'lututk' | 'kibar' | 'kibarb' | 'kibar2' | 'tunjuk' | 'lemes' | 'mohon' | 'damai' | 'pointL' | 'pipi' | 'kasmaran' | 'pencet' | 'pegangdua' | 'tepokp' | 'nyetir' | 'jinjit' | 'guling' | 'toahd' | 'ketokjam' | 'angkatb' | 'kibarl' | 'pamer'
  | 'dompet' | 'seruput' | 'keselek' | 'batuk' | 'tameng' | 'lempar'
  // acts from this branch (studio talk shows, kebet, azan, doa, referee / medics ...)
  | 'facepalm' | 'slap' | 'kebet' | 'azan' | 'pusing' | 'ketik' | 'banting' | 'ngecat' | 'usir' | 'gebuk' | 'baca' | 'doa' | 'angkat' | 'kartu' | 'peluit' | 'toa' | 'cidera' | 'kolaps' | 'tendang' | 'tandu'
  // HAJI BOLOT HD
  | 'serut' | 'denger' | 'silat' | 'nguap'
  // WANCOY MC
  // MANGAH
  | 'gemes' | 'nelpon' | 'pegangtopi' | 'ngendap' | 'ngeden' | 'gigit' | 'teh'
  | 'gotong' | 'kupas' | 'tarik' | 'pamertopeng' | 'pungut' | 'misi' | 'tuasin';
export type PersonP = {
  who: Who; p: V3; act?: ActName; expr?: Expr;
  from?: {act: ActName; expr?: Expr}; k?: number;     // cross-fade from a previous action (k: 0 = from, 1 = act)
  lf?: number;                                         // frames since `act` started (pop-in gestures)
  talk?: boolean; view?: View | 'auto'; dir?: 1 | -1; look?: number; turn?: number; pace?: number; seed?: number;
  basket?: boolean; sweat?: boolean; pointUp?: boolean | number;   // point: true/1 = arm straight up, 0.5 = diagonal up-forward
  /** WAPRES: kentrung across the belly (use act 'strum') / smartphone held upright in the right hand */
  guitar?: boolean; phone?: boolean;
  /** OBOR: corded handheld mic in the screen-left ('L') or screen-right ('R') hand, held under the chin (the act keeps the other arm);
   *  obor = a burning bamboo torch in the right hand (raised high unless the act places it); sitX = seated with crossed legs (front view):
   *  1 = knee over knee, 2 = ankle on the knee */
  mic?: 'L' | 'R'; obor?: boolean; sitX?: 1 | 2;
  /** MONYET: an axe in the right fist, raised over the head (swinging) unless the act places the arm */
  axe?: boolean;
  /** SENTAUR: noLegs = only the upper body (a rider whose legs the horse draws, the centaur's torso): no legs, no blob shadow; bantal = a
   *  yellow sofa cushion hugged in front of the belly (act 'peluk') */
  noLegs?: boolean; bantal?: boolean | 'muka';
  /** KEJAR SETORAN: roll = the upper body tips over sideways round the hips (rad, + = clockwise on screen): lying on the sofa in tears; bantal 'muka' = the cushion pressed on the face */
  roll?: number;
  /** SENTAUR: draw the FRONT view mirrored (gesture arm on screen-left, mic 'L' + watch on screen-right); side / back views stay as they are */
  flipF?: boolean;
  /** ROBOT: mineral-water bottle - 1 strapped along the right forearm (arm cannon), 2 held upright in the right hand;
   *  robo = robot-eye glow 0..1 (the shades light up red) */
  bottle?: 1 | 2; robo?: number;
  /** ROBOT: world yaw the person faces while not walking (0 = +z, PI = -z): the view (front / side / back) then follows the camera */
  face?: number;
  /** seated on a chair (front: thighs foreshortened; side: thighs forward), hip at ~0.5 m */
  sit?: boolean;
  /** KAKATUA: sitting cross-legged (bersila) on the floor: hips ~0.13 m up, knees out, a sarung lap card over the shins */
  sila?: boolean;
  /** lying on the floor on one side, facing the camera (0 standing .. 1 flat); lieDir 1 = head to the left of frame, -1 = right */
  lie?: number; lieDir?: 1 | -1;
  /** lowers a lying body by so many metres (slim HD players: 0.05, so the back touches the grass) */
  rebah?: number;
  /** TENDEAN: lesehan - sitting cross-legged on the floor / a mat (hips ~0.17 m above p, knees out, shins crossed under) */
  floor?: boolean;
  /** TENDEAN: walking up/down stairs or a ladder (y follows the slope): the FLOOR gate skips this person */
  climb?: boolean;
  /** GRIND BOYS: a drawn HD prop: 'semprot' (bug spray) / 'kipas' (bamboo fan) / 'remote' / 'botol' in the right hand, 'tumbler' between both hands
   *  (act 'gelas'), 'piala' = the cup between both hands (act 'piala', pointUp 0..1 = how high) */
  prop?: PropK;
  /** LIVE REACTION: a second prop in the left (screen-left) hand */
  propL?: PropK;
  /** PEMAIN NYAMAR: things stuck on the face (scales 0..1): the fake moustache (kumisR = tilt, kumisY = how far it has slipped, m), the two fake moles,
   *  a whistle in the mouth, a card stuck on the forehead, a beard (0..1 = length, 1 = down to the floor) */
  tempel?: {kumis?: number; kumisR?: number; kumisY?: number; lalat?: [number, number]; peluit?: number; kartu?: number; janggut?: number; /** MANGAH: soot on the face (0 / 1), a grenade pin between the teeth */ jelaga?: number; pin?: number};
  /** MANGAH: act 'gemes': where the pinching fingertips go, [metres to screen-left of the hips, height above them] */
  raih?: [number, number];
  /** WANCOY MC: a rubber mask over the whole head, peeled off by k 0..1 (chars/topengmc; front view): who = the face on the mask, his own head comes out underneath.
   *  Act 'kupas' with the same pointUp moves the hand along. At k >= 1 the mask is gone: hand it over to `lemas` */
  topeng?: {who: Who; k: number; expr?: Expr; kumis?: number};
  /** WANCOY MC: his right cheek pulled out like rubber by k 0..1 (front view); the puller stands next to him with act 'tarik' */
  melar?: number;
  /** the whole person drawn smaller (0..1 = share of the normal size): shrinking with shame or fear */
  kecil?: number;
  /** WANCOY MC: a limp mask hanging from the right fist */
  lemas?: {who: Who; sway?: number; expr?: Expr; kumis?: number};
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
  /** HAJI BOLOT HD: a hood (hat 'hoodHD') pulled shut 0..1 (use with act 'serut', turn 0, look 0) */
  tudung?: number;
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
  /** BALI: hand targets [x outward, y above the hips], hand angles (0 = fingers down, + outward), arms in front of the face */ tL?: [number, number]; tR?: [number, number]; /** wanted elbow + weight */ eL?: [number, number, number]; eR?: [number, number, number]; pL?: number; pR?: number; dpL?: boolean; dpR?: boolean;
  /** front view: length factors [upper arm, forearm] of an arm that comes towards the lens (foreshortened) */ uvL?: [number, number]; uvR?: [number, number];
  /** GITAR: [x, y] of the pickups (hips = 0,0), angle of the neck, place of the fretting hand along the neck */ gt?: [number, number, number, number];
  /** SUAP: the spoon [x, y, angle, 0 loaded / 1 empty / 2 bowl in the mouth], the plate and the hand under it [x, y, wrist x, wrist y, angle of the hand], the face of the moment (torso frame) */ sd?: [number, number, number, number]; pr?: [number, number, number, number, number]; wajah?: Expr;
};
const NUM: (keyof Pose)[] = ['x', 'y', 'sq', 'lean', 'tilt', 'tsy', 'sh', 'hd', 'hy', 'turn', 'look', 'lookY', 'brow', 'hat', 'stL', 'stR', 'sweat', 'swing', 'clothA'];
const base = (): Pose => ({x: 0, y: 0, sq: 1, lean: 0, tilt: 0, tsy: 1, sh: 0, hd: 0, hy: 0, turn: 0, look: 0, lookY: 0, brow: 0, hat: 0,
  aL: [0.08, 0.06, 0], aR: [0.08, 0.06, 0], lL: [0.03, 0, 0, 0], lR: [0.03, 0, 0, 0], stL: 1, stR: 1, hL: 'fist', hR: 'fist', expr: 'neutral', vis: 'M', blink: false, sweat: 0, swing: 0, clothA: 0});
function blend(a: Pose, b: Pose, k: number): Pose {
  const o = {...(k < 0.5 ? a : b)} as Pose;
  for (const n of NUM) (o as any)[n] = lerp(a[n] as number, b[n] as number, k);
  const la = <T extends number[]>(x: T, y: T) => x.map((v, i) => lerp(v, y[i], k)) as T;
  o.aL = la(a.aL, b.aL); o.aR = la(a.aR, b.aR); o.lL = la(a.lL, b.lL); o.lR = la(a.lR, b.lR);
  // BALI: hands move in a straight line between two acts (targets), whatever the elbows do
  const kaki = (p: Pose, k: 'L' | 'R'): [number, number] => { const t = k === 'L' ? p.tL : p.tR; if (t) return t; const q = k === 'L' ? p.aL : p.aR, st = k === 'L' ? p.stL : p.stR, u = (k === 'L' ? p.uvL : p.uvR) ?? [1, 1]; return [SK.SX + Math.sin(q[0]) * SK.UA * st * u[0] + Math.sin(q[0] + q[1]) * SK.FA * st * u[1], SK.SY - Math.cos(q[0]) * SK.UA * st * u[0] - Math.cos(q[0] + q[1]) * SK.FA * st * u[1]]; }, sud = (p: Pose, k: 'L' | 'R') => (k === 'L' ? p.pL : p.pR) ?? (k === 'L' ? p.aL : p.aR).reduce((x, y) => x + y, 0), putar = (x: number, y: number) => x + Math.atan2(Math.sin(y - x), Math.cos(y - x)) * k;
  if (a.tL || b.tL) { const x = kaki(a, 'L'), y = kaki(b, 'L'); o.tL = [lerp(x[0], y[0], k), lerp(x[1], y[1], k)]; o.pL = putar(sud(a, 'L'), sud(b, 'L')); } if (a.tR || b.tR) { const x = kaki(a, 'R'), y = kaki(b, 'R'); o.tR = [lerp(x[0], y[0], k), lerp(x[1], y[1], k)]; o.pR = putar(sud(a, 'R'), sud(b, 'R')); }
  { const e2 = (x?: [number, number, number], y?: [number, number, number]): [number, number, number] | undefined => !x && !y ? undefined : x && y ? [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)] : x ? [x[0], x[1], x[2] * (1 - k)] : [y![0], y![1], y![2] * k]; o.eL = e2(a.eL, b.eL); o.eR = e2(a.eR, b.eR); }
  return o;
}

type Ctx = {f: number; t: number; lf: number; s: number; view: View; pace: number; dir: number; pointUp: number; scale: number; micL?: boolean; satu?: boolean; who?: Who; raih?: [number, number]; prop?: string};
const blinkAt = (f: number, s: number) => {
  const per = 78 + Math.floor(hash(s * 3.1) * 64), ph = (f + Math.floor(hash(s + 9) * per)) % per, cyc = Math.floor((f + Math.floor(hash(s + 9) * per)) / per);
  return ph < 3 || (hash(cyc * 1.7 + s) > 0.65 && ph >= 6 && ph < 8);
};
// hands-to-target helpers (front view, torso frame relative to hips)
const armIK = (tx: number, ty: number, bend: 1 | -1, side: View = 'front'): Arm => {
  const sx = side === 'side' ? 0.02 : SK.SX; const [a, b] = ik(tx, ty, sx, SK.SY, SK.UA, SK.FA, bend); return [a, b, 0];
};
/** SENTAUR: the bare mic arm (front view), seen from the shoulder: elbow [ex out, ey], fist [fx, fy] under the chin, hem = part of the upper arm the sleeve covers */
const micArm = ([ex, ey, fx, fy, hem]: number[]) => { const dx = fx - ex, dy = fy - ey, a0 = Math.atan2(ex, -ey); let a1 = Math.atan2(dx, -dy) - a0; a1 = Math.atan2(Math.sin(a1), Math.cos(a1));
  return {a: [a0, a1, 0] as Arm, uk: Math.hypot(ex, ey) / SK.UA, vk: Math.hypot(dx, dy) / SK.FA, hem}; };
export const MICA = micArm([0.088, -0.148, -0.09, 0.004, 0.6]);
const HIP_HAND: Arm = armIK(0.2, 0.03, 1);
/** front view: an arm given by its elbow [ex, ey] and hand [hx, hy] (hip coordinates, x outward); the bones are foreshortened to fit, so the elbow stays out at the side and never folds over the chest */
const siku = (ex: number, ey: number, hx: number, hy: number): {a: Arm; uv: [number, number]} => { const ux = ex - SK.SX, uy = ey - SK.SY, dx = hx - ex, dy = hy - ey, a0 = Math.atan2(ux, -uy); let a1 = Math.atan2(dx, -dy) - a0; a1 = Math.atan2(Math.sin(a1), Math.cos(a1)); return {a: [a0, a1, 0], uv: [Math.hypot(ux, uy) / SK.UA, Math.hypot(dx, dy) / SK.FA]}; };

/** BALAPAN v2: a normal right-handed guitarist seen from the front (PersonP.guitar + act 'gitaris'): the guitar's place on the belly (x, y from the hips), the angle of the neck
 *  (it points to screen-right and up), k = how much his neck arm is seen shortened (it reaches toward the viewer) */
export const GTR = {x: -0.052, y: 0.128, a: 0.4, k: 0.84};
/** where his left hand sits on the neck at frame f (metres from the middle of the guitar body): it holds a chord, then slides to the next one */
export const fretR = (f: number) => { const C = [0.402, 0.402, 0.336, 0.368], q = f / 13, i = Math.floor(q), u = sm((q - i) * 3.4); return lerp(C[((i - 1) % 4 + 4) % 4], C[(i % 4 + 4) % 4], u); };
/** a point of the guitar (along the neck, across it: + = toward the head) in the torso frame */
const diGitar = (r: number, n: number): [number, number] => [GTR.x + r * Math.cos(GTR.a) - n * Math.sin(GTR.a), GTR.y + r * Math.sin(GTR.a) + n * Math.cos(GTR.a)];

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
  ...polahBA<Pose, Ctx>({idle: (c) => idle(c), armIK: (x, y, b) => armIK(x, y, b)}),   // BALI
  ...polahTF<Pose, Ctx>({idle: (c) => idle(c), armIK, T: SK.T, S: SK.S, FH: SK.FH}),   // OLD TRAFFORD
  ...polahDT<Pose, Ctx>({idle: (c) => idle(c), armIK: (x, y, b) => armIK(x, y, b)}),   // DUIT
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
    const up = c.pointUp;   // 0 = straight out, 1 = straight up, in between = a diagonal (thumbnail: point at something up and to the side)
    p.aR = [(1.52 + 1.23 * up) * e + jab, 0.04 + 0.1 * (1 - e) + (0.01 - 0.1 * (1 - e)) * up, 0]; p.hR = 'point';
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
    const n = cl(c.pointUp); p.aL = [0.35 + (0.3 - 0.42 * n) * k, 0.4 + (1.0 + 0.75 * n) * k, 0.3]; p.aR = [...p.aL]; p.hL = p.hR = 'open';   // pointUp 0..1 = narrower: hands up beside the shoulders (somebody sits close by)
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
    const p = idle(c), e = sm(c.lf / 8), side = c.view === 'side';
    p.aR = blendArm(p.aR, side ? armIK(0.236, 0.452, -1, 'side') : armIK(0.04, SK.NECK + SK.HC - SK.RY * 0.92, 1), e); p.aL = blendArm(p.aL, side ? armIK(0.2, 0.2, -1, 'side') : armIK(-0.13, 0.17, 1), e);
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
  // ---- PEMAIN NYAMAR (2026-12-23) ----
  pesawat: (c) => {   // goal celebration: running with both arms spread like a plane, banking left and right (front / back; side = leaning into the sprint)
    const pace = c.pace * 1.7, p = walk(c, 1.4, pace), ph = TAU * pace * c.t + c.s * 2, e = backOut(c.lf / 7), b = Math.sin(c.t * 5.2 + c.s);
    if (c.view === 'side') { p.lean = 0.26; p.aR = [-1.9 + 0.12 * b, 0.1, 0]; p.aL = [-2.1 - 0.12 * b, 0.1, 0]; }
    else { p.aR = blendArm(p.aR, [1.66 + 0.2 * b, 0.06, 0], e); p.aL = blendArm(p.aL, [1.66 - 0.2 * b, 0.06, 0], e); p.tilt = -0.09 * b * e; p.hd = 0.06 * b; }
    p.stR = p.stL = 1 + 0.16 * e; p.hR = p.hL = 'open'; p.y = 0.045 * Math.abs(Math.sin(ph)); p.brow = 0.012; return p; },
  lompat: (c) => {   // a flying dive: arms stretched ahead, legs trailing (side view: add PersonP.roll ~1.1)
    const p = idle(c), k = Math.sin(c.f * 0.9 + c.s); p.look = 0; p.stR = p.stL = 1.18; p.hR = p.hL = 'open'; p.brow = 0.014;
    if (c.view === 'side') { p.aR = [2.72 + 0.05 * k, 0.06, 0]; p.aL = [2.95 - 0.05 * k, 0.04, 0]; p.lL = [-0.3 + 0.1 * k, -0.75 - 0.15 * k, -0.4, 0]; p.lR = [-0.1 - 0.1 * k, -0.42 + 0.15 * k, -0.4, 0]; p.hd = 0.2; }
    else { p.aR = [2.5 + 0.08 * k, 0.2, 0]; p.aL = [2.5 - 0.08 * k, 0.2, 0]; p.lL = [0.34, -0.3 - 0.1 * k, 0, 0.1]; p.lR = [0.3, -0.42 + 0.1 * k, 0, 0.22]; p.tsy = 1.04; }
    return p; },
  lepasbaju: (c) => {   // pulling a shirt over the head (prop 'jersey'); pointUp 0 = hands at the hem .. 1 = the shirt held high
    const p = idle(c), k = sm(c.pointUp), st = lerp(1.0, 2.1, k), ty = lerp(0.12, 1.2, k), tx = lerp(0.1, 0.24, k), j = 0.02 * Math.sin(c.f * 1.1) * k * (1 - k) * 4;
    const A = (d: number): Arm => { const [a0, a1] = ik(tx, ty + d, SK.SX, SK.SY, SK.UA * st, SK.FA * st, k > 0.3 ? -1 : 1); return [a0, a1, 0]; };
    p.aR = A(j); p.aL = A(-j); p.stR = p.stL = st; p.hR = p.hL = 'fist'; p.tilt = 0.05 * Math.sin(c.f * 0.5) * (1 - k); p.tsy = 1 + 0.03 * k; p.brow = 0.01; return p; },
  pasangwig: (c) => {   // putting on the wig (prop 'wig'); pointUp 1 = held over the head .. 0 = pressed down on the head
    const p = idle(c), k = sm(c.pointUp), st = lerp(1.35, 2.1, k), y = lerp(0.68, 1.36, k); const A = (): Arm => { const [a0, a1] = ik(0.335, y, SK.SX, SK.SY, SK.UA * st, SK.FA * st, -1); return [a0, a1, 0]; };
    p.aR = A(); p.aL = A(); p.stR = p.stL = st; p.hR = p.hL = 'fist'; p.lookY = 0.012 * k; p.hy = -0.012 * (1 - k) * pos(Math.sin(c.f * 0.7)); return p; },
  tempel: (c) => {   // sticking the fake moustache on: pointUp 1 = the hand pressed on the upper lip .. 0 = beside the face
    const p = idle(c), k = sm(c.pointUp), a = armIK(lerp(0.32, 0.055, k), lerp(0.5, 0.585, k), -1); a[2] = lerp(0.2, 0.9, k); p.aR = a; p.hR = 'open'; p.aL = HIP_HAND; p.hd = -0.07 * k; p.lookY = -0.004 * k; return p; },
  lalat: (c) => {   // a finger on the cheek (sticking on a mole); pointUp 0..1 = cheek .. chin
    const p = idle(c), k = c.pointUp, e = sm(c.lf / 5), a = armIK(lerp(0.185, -0.02, k), lerp(0.565, 0.44, k), k > 0.5 ? 1 : -1); a[2] = lerp(-Math.PI + 0.62, -Math.PI + 0.35, k) - a[0] - a[1]; p.aR = blendArm(p.aR, a, e); p.hR = 'point'; p.aL = HIP_HAND; p.hd = lerp(-0.08, 0.06, k) * e; return p; },
  sst: (c) => {   // a finger on the lips
    const p = idle(c), e = sm(c.lf / 6), a = armIK(0.012, 0.485, 1); a[2] = -Math.PI - 0.04 - a[0] - a[1]; p.aR = blendArm(p.aR, a, e); p.hR = 'point'; p.hd = -0.05 * e; p.brow = -0.004; return p; },
  pluit: (c) => {   // blowing the whistle (tempel.peluit), one hand holding it, the other arm out; the head trembles with the blast
    const p = idle(c), e = backOut(c.lf / 6), q = Math.sin(c.f * 1.9); p.aR = blendArm(p.aR, armIK(0.135, 0.515, -1), e); p.hR = 'fist'; p.aL = blendArm(p.aL, [1.55, 0.12, 0], e); p.hL = 'open'; p.hd = 0.012 * q; p.hy = 0.004 * q; p.lean = -0.04 * e; p.brow = -0.006; return p; },
  lup: (c) => {   // a magnifier held in front of the eye (prop 'kaca' / 'kacam'), leaning in
    const p = idle(c), e = sm(c.lf / 7), side = c.view === 'side', u = 0.02 * Math.sin(c.t * 2.1 + c.s); p.aR = blendArm(p.aR, side ? armIK(0.3, 0.47 + u, -1, 'side') : armIK(0.075 + u, 0.49, -1), e); p.hR = 'fist'; p.aL = side ? [-0.5, -0.5, 0] : HIP_HAND; if (side) p.lean = 0.2 * e; else p.hd = -0.06 * e; p.brow = 0.012; return p; },
  kartu_r1: (c) => {   // the card: pointUp 0 = the hand in the chest pocket .. 1 = the card high over the head
    const p = idle(c), k = sm(c.pointUp), st = lerp(1, 1.72, k), side = c.view === 'side'; p.aR = blendArm(side ? armIK(0.1, 0.26, -1, 'side') : armIK(0.075, 0.27, 1), [side ? 2.7 : 2.86, 0.06, 0], k); p.stR = st; p.hR = 'fist'; p.aL = HIP_HAND; if (side) p.aL = [-0.35, -0.4, 0]; p.tsy = 1 + 0.03 * k; p.lean = -0.05 * k; p.hd = -0.03 * k; p.brow = -0.006; return p; },
  sodor: (c) => {   // holding a card out to somebody at the side (screen right; dir -1 = left), leaning over
    const p = idle(c), e = backOut(c.lf / 6); p.aR = blendArm(p.aR, c.view === 'side' ? [1.72, 0.08, 0] : [1.86, 0.1, 0], e); p.stR = 1 + 0.3 * e; p.hR = 'fist'; p.aL = HIP_HAND; if (c.view === 'side') p.aL = [-0.4, -0.35, 0]; p.tilt = -0.09 * e; p.look = 0.9 * e; p.turn = 0.4 * e; p.lean = 0.05 * e; return p; },
  tepuk: (c) => {   // clapping in front of the chest
    const p = idle(c), q = Math.abs(Math.sin(c.f * 0.62 + c.s)), a = armIK(0.028 + 0.11 * q, 0.34, 1); a[2] = -Math.PI + 0.5 - a[0] - a[1]; p.aR = a; p.aL = [...a] as Arm; p.hR = p.hL = 'open'; p.y = 0.012 * (1 - q); p.hd = 0.03 * Math.sin(c.f * 0.31); return p; },
  gotong: (c) => {   // a heavy road case carried in front of the belly by its handles (prop 'mcBoks'): bent knees, leaning back, trembling arms; pointUp 0..1 = how high; walks while pace > 0
    const side = c.view === 'side', p = (c.pace ?? 0) > 0.05 ? walk(c, side ? 0.62 : 0.8) : idle(c), k = c.pointUp, j = 0.004 * Math.sin(c.f * 1.7 + c.s) + 0.003 * Math.sin(c.f * 2.3), hy = lerp(0.055, 0.2, k) + j; if (side) { const a = armIK(0.2, hy + 0.02, -1, 'side'); p.aR = a; p.aL = [...a] as Arm; p.lean = -0.13; } else { const a = siku(0.215, 0.19, 0.262, hy); p.aR = [...a.a] as Arm; p.uvR = a.uv; p.aL = [...a.a] as Arm; p.uvL = a.uv; }
    p.hR = p.hL = side ? 'fist' : 'none'; p.y -= 0.004; p.sh += j; p.hd += 0.02 * Math.sin(c.f * 0.9); return p; },
  kupas: (c) => {   // pulling his own rubber mask off from the chin upwards: pointUp = the k of PersonP.topeng (0 .. about 0.8, then hand the mask over to `lemas`); the hand follows the mask
    const p = idle(c), k = cl(c.pointUp, 0, 1), h = pegangKupas(k, c.who ?? 'mcJ'), hx = h[0], hy = SK.NECK + SK.HC + h[1], u = sm(k / 0.5), v = sm((k - 0.45) / 0.4), a = siku(lerp(lerp(0.1, 0.31, u), 0.32, v), lerp(lerp(0.27, 0.5, u), 0.72, v), hx, hy); p.aR = a.a; p.uvR = a.uv; p.hR = 'fist'; p.aL = HIP_HAND; p.hd = -0.07 * Math.sin(k * Math.PI) + 0.012 * Math.sin(c.f * 1.6) * Math.sin(k * Math.PI); p.lean = -0.04 * k; p.tsy = 1 + 0.02 * k; p.blink = false; return p; },
  tuasin: (c) => {   // pulling a big lever that stands at his side (screen right; flipF = left): the fist holds the knob, pointUp 1 = up .. 0 = pulled down (0.365 m travel), the body goes along
    const p = idle(c), k = c.pointUp, a = armIK(0.385, lerp(0.285, 0.65, k), -1); p.aR = a; p.hR = 'fist'; p.aL = HIP_HAND; p.tilt = lerp(-0.13, 0.05, k); p.hy = lerp(-0.035, 0, k); p.look = 0.85; p.turn = 0.4; p.lL = [0.12, -0.24 * (1 - k), 0, 0]; p.lR = [0.12, -0.24 * (1 - k), 0, 0]; p.brow = -0.006; return p; },
  misi: (c) => {   // hanging face down on a rope over something precious (view 'side' + roll ~1.5): both arms reach "forward" (= down after the roll), fingers spread and trembling, legs apart; pointUp 0..1 = how far the hands reach
    const p = idle(c), k = c.pointUp, q = 0.018 * Math.sin(c.f * 0.95), w = Math.sin(c.t * 2.1); p.aR = [1.5 + q + 0.05 * w, 0.12, 0]; p.aL = [1.24 - q - 0.05 * w, 0.24, 0]; p.stR = p.stL = lerp(0.8, 1.3, k); p.hR = p.hL = 'open'; p.lL = [-0.34 + 0.05 * w, -0.3, -0.5, 0]; p.lR = [0.16 - 0.05 * w, -0.24, -0.5, 0]; p.hd = 0.12 + 0.03 * w; p.brow = -0.004; return p; },
  tarik: (c) => {   // pinching the cheek of the neighbour (screen right; dir -1 = left) and pulling: pointUp = the k of his `melar`
    const p = idle(c), k = c.pointUp, e = backOut(c.lf / 6); if (c.view === 'side') { p.aR = blendArm(p.aR, armIK(lerp(0.4, 0.3, k), 0.62, -1, 'side'), e); p.stR = 1.05; p.aL = [-0.5, -0.5, 0]; p.lean = 0.1 - 0.34 * k; p.lL = [0.42, -0.12, 0, 0]; p.lR = [-0.24, -0.1, 0, 0]; } else { p.aR = blendArm(p.aR, [1.98, 0.08, 0], e); p.stR = 1.05; p.aL = HIP_HAND; p.tilt = lerp(-0.1, 0.16, k) * e; p.look = 0.9; p.turn = 0.42; } p.hR = 'fist'; p.sh = 0.003 * Math.sin(c.f * 1.9) * k; return p; },
  pamertopeng: (c) => {   // showing the limp mask (PersonP.lemas) next to his own head: the fist up at the side; pointUp 0..1 = how high
    const p = idle(c), e = backOut(c.lf / 7), k = c.pointUp, a = siku(0.33, 0.3, lerp(0.34, 0.47, k), lerp(0.42, 0.72, k)); p.aR = blendArm(p.aR, a.a, e); p.uvR = [lerp(1, a.uv[0], e), lerp(1, a.uv[1], e)]; p.hR = 'fist'; p.aL = HIP_HAND; p.tilt += 0.04 * e; p.look = 0.25 + 0.35 * Math.sin(c.t * 2.1); p.hd += 0.04 * Math.sin(c.t * 3.1); return p; },
  pungut: (c) => {   // bent down with both hands on something low in front of him (picking up a case); pointUp 0 = down .. 1 = standing
    const p = idle(c), k = sm(c.pointUp), side = c.view === 'side'; if (side) { p.lean = lerp(0.95, 0, k); p.aR = blendArm([1.35, 0.1, 0], armIK(0.2, 0.08, -1, 'side'), k); p.aL = [...p.aR] as Arm; p.lL = [lerp(0.7, 0.1, k), lerp(-1.1, -0.1, k), 0, 0]; p.lR = [lerp(0.5, -0.1, k), lerp(-1.0, -0.1, k), 0, 0]; } else { p.lean = 0; p.tsy = lerp(0.78, 1, k); p.lL = p.lR = [lerp(0.4, 0.03, k), 0, 0, lerp(0.42, 0, k)]; const a = siku(0.22, 0.14, 0.262, lerp(-0.2, 0.055, k)); p.aR = [...a.a] as Arm; p.uvR = a.uv; p.aL = [...a.a] as Arm; p.uvL = a.uv; } p.hR = p.hL = side ? 'fist' : 'none'; return p; },
  popcorn: (c) => {   // eating popcorn: the left arm hugs the bucket (prop 'popcorn' at the belly), the right hand goes bucket -> mouth
    const p = idle(c), u = Math.pow(0.5 - 0.5 * Math.cos(c.f * 0.2 + c.s), 1.4), l = armIK(-0.02, 0.17, 1); p.aL = l; p.hL = 'open'; p.aR = armIK(lerp(0.05, 0.03, u), lerp(0.33, 0.5, u), 1); p.hR = 'fist'; p.hd = 0.03 * Math.sin(c.f * 0.2); p.lookY = -0.004; return p; },
  tasdepan: (c) => {   // the duffel bag held by its handles in front of the body (prop 'tas'); pointUp 0..1 = how high
    const p = idle(c), k = c.pointUp, a = armIK(0.05, lerp(0.2, 0.42, k) + 0.058, 1); p.aR = a; p.aL = [...a] as Arm; p.hR = p.hL = 'fist'; p.tsy = 1 + 0.02 * k; p.y = 0.02 * k * Math.abs(Math.sin(c.f * 0.4)); return p; },
  geleng: (c) => {   // "enggak": shaking the head, a flat hand waving no
    const p = idle(c), e = backOut(c.lf / 6), q = Math.sin(c.f * 0.62); p.turn = 0.5 * q * e; p.look = 0.4 * q; p.hd = 0.05 * q; p.aR = blendArm(p.aR, [1.15 + 0.22 * q, 1.25, 0], e); p.hR = 'open'; p.aL = blendArm(p.aL, c.pointUp ? [1.15 - 0.22 * q, 1.25, 0] : HIP_HAND, e); p.hL = c.pointUp ? 'open' : 'fist'; return p; },
  silau: (c) => {   // searching the stand: the flat hand over the brow like a visor, in front of the face, the head sweeping left and right
    const p = idle(c), e = backOut(c.lf / 7), sw = Math.sin(c.f * 0.13 + c.s), a = armIK(0.035, 0.765, -1); a[2] = 0.95; p.aR = blendArm(p.aR, a, e); p.hR = 'open'; p.aL = HIP_HAND; p.look = 0.9 * sw; p.turn = 0.3 * sw; p.hd = -0.05 * sw; p.lookY = 0.004; return p; },
  curiga: (c) => {   // leaning in and squinting, hands behind the back (inspecting someone)
    const p = idle(c), e = sm(c.lf / 8), q = Math.sin(c.t * 1.9 + c.s); if (c.view === 'side') { p.lean = 0.3 * e; p.aR = [-0.75, -0.5, 0]; p.aL = [-0.85, -0.5, 0]; p.hd = -0.06 * e + 0.03 * q; } else { p.aR = p.aL = [0.3, -0.75, 0]; p.hd = 0.1 * q * e; p.hy = -0.02 * e; } p.brow = -0.008; return p; },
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
  // ---- WAPRES (Bedul jadi wapres, 2026-12-09) ----
  strum: (c) => {   // GITAR (PersonP.guitar): a right-handed player seen from the front. Body on the belly, neck rising to the screen right; screen-right arm: elbow down, hand from below round the neck; screen-left arm: elbow out,
    // forearm over the body, pick on the strings. One stroke per 6.4 frames, the down stroke crosses the strings when lf is a multiple of 6.4; pointUp 1..0 = jump with the pick hand lifted for the first stroke
    const p = idle(c), T = 6.4, w = TAU * c.lf / T, air = c.pointUp, q = c.lf / (2 * T), n = Math.floor(q), ch = lerp((n + 1) & 1, n & 1, sm((q - n) * 2 * T / 3.5)), b = pos(Math.sin(w / 2));
    const gx = -0.04, gy = 0.12 + 0.004 * Math.sin(w / 2), A = 0.593 + 0.016 * Math.sin(w + 0.5) + 0.05 * air, ca = Math.cos(A), sa = Math.sin(A), at = (u: number, v: number): [number, number] => [gx + u * ca - v * sa, gy + u * sa + v * ca];
    const s = 0.4 - 0.045 * ch, k = at(s, -0.058), r = siku(lerp(0.206, 0.192, ch), lerp(0.18, 0.17, ch), k[0], k[1]); p.gt = [gx, gy, A, s]; p.aR = r.a; p.uvR = r.uv; p.hR = 'none';
    const u = lerp(-Math.sin(w), 1.75, air), t = at(0.002, 0.043 * u), ex = lerp(0.284, 0.316, air), ey = lerp(0.215 + 0.01 * u, 0.268, air), l = siku(ex, ey, -t[0] + 0.087, t[1] + 0.034), h = -0.37 + (0.24 * Math.cos(w)) * (1 - air) + 0.12 * air + Math.PI / 2;
    let a2 = -h - l.a[0] - l.a[1]; a2 = Math.atan2(Math.sin(a2), Math.cos(a2)); p.aL = [l.a[0], l.a[1], a2]; p.uvL = l.uv; p.hL = 'petik';
    p.hd = 0.07 * Math.sin(w / 2) * (1 - air) - 0.05 * air; p.hy = -0.006 * b; p.y = 0.01 * b * (1 - air); p.tsy = 1 + 0.008 * b; p.tilt = 0.035 + 0.02 * Math.sin(w / 4);
    p.lL = [lerp(0.15, 0.5, air), lerp(-0.02, -0.85, air), 0, 0]; p.lR = [lerp(0.13, 0.42, air), lerp(0, -0.6, air), 0, 0.05 * b * (1 - air)];
    return p;
  },
  gitaris: (c) => {   // BALAPAN v2: plays a real guitar: the left hand comes from BELOW and wraps the neck (its fingers are drawn with the guitar), the right forearm lies over the body and the hand strums over the pickups
    const p = idle(c), e = sm(c.lf / 6), w = Math.sin(c.f * 0.86 + c.s), b = pos(Math.sin(c.f * 0.43 + c.s)), k = GTR.k, [fx, fy] = diGitar(fretR(c.f), -0.06), [px, py] = diGitar(-0.05 + 0.004 * w, 0.058 + 0.0235 * w);
    const [u, v] = ik(fx, fy, SK.SX, SK.SY, SK.UA * k, SK.FA * k, -1); p.aR = blendArm(p.aR, [u, v, 0], e); p.stR = lerp(1, k, e); p.hR = 'none';
    const [q, r] = ik(-px, py, SK.SX, SK.SY, SK.UA * 0.95, SK.FA * 0.95, 1); p.aL = blendArm(p.aL, [q, r, 0.36 - 0.24 * w], e); p.stL = lerp(1, 0.95, e); p.hL = 'petik_r1';
    p.x = 0; p.tilt = 0.014 * Math.sin(c.f * 0.215 + c.s); p.hd = 0.07 * Math.sin(c.f * 0.43 + c.s); p.hy = -0.008 * b; p.y = 0.006 * b; p.lL = [0.15, 0, 0, 0]; p.lR = [0.15, 0, 0, 0.05 * b];
    return p;
  },
  whisper: (c) => {   // bisik-bisik: leans toward the screen right, hand beside the mouth (just outside the head disc), knees soft
    const p = idle(c), e = sm(c.lf / 7), hy = SK.NECK + SK.HC - SK.RY * 0.42;
    p.aR = blendArm(p.aR, armIK(0.29, hy, -1), e); p.hR = 'open'; p.aL = blendArm(p.aL, [0.3, 0.55, 0], e); p.hL = 'open';
    p.tilt = -0.11 * e; p.hd = -0.1 * e + 0.015 * Math.sin(c.f * 0.4); p.hy = -0.015 * e; p.y = -0.012 * e; p.look = 0.8; p.turn = 0.3;
    return p;
  },
  shout: (c) => {   // MESSI (2026-12-20): calling across the pitch - both hands cupped beside the mouth (just outside the head disc), a small pump on each call
    const p = idle(c), e = backOut(c.lf / 7), hy = SK.NECK + SK.HC - SK.RY * 0.74, pump = pos(Math.sin(c.f * 0.33 + c.s));
    p.aR = blendArm(p.aR, armIK(0.25, hy, -1), e); p.aL = blendArm(p.aL, armIK(0.25, hy, -1), e); p.hR = p.hL = 'open';
    p.y = 0.01 * pump * e; p.lookY = 0.012 * e; p.tilt = 0.012 * Math.sin(c.f * 0.17 + c.s);
    return p;
  },
  scratch: (c) => {   // salah tingkah: right hand scratching the back of the head, shoulders up, shy sway and foot twist
    const p = idle(c), e = backOut(c.lf / 7), r = Math.sin(c.f * 1.3 + c.s);
    p.aR = blendArm(p.aR, armIK(0.275 + 0.008 * r, SK.NECK + SK.HC + 0.09 + 0.018 * r, -1), e); p.hR = 'open';
    p.aL = blendArm(p.aL, [0.22, 0.5, 0], e); p.hL = 'open';
    p.sh = 0.02 * e; p.hd = (0.11 + 0.03 * Math.sin(c.f * 0.22)) * e; p.tilt = 0.035 * Math.sin(c.f * 0.16 + c.s); p.x = 0.012 * Math.sin(c.f * 0.16 + c.s); p.lookY = -0.008;
    p.lL = [0.05, 0, 0, 0.06 * pos(Math.sin(c.f * 0.3))];
    return p;
  },
  flaunt: (c) => {   // pamer jam: left wrist raised beside the face (watch toward the camera), right hand on the hip, chin up
    const p = idle(c), e = backOut(c.lf / 7);
    p.aL = blendArm(p.aL, armIK(0.3, SK.NECK + SK.HC - 0.09, -1), e); p.hL = 'fist';
    p.aR = HIP_HAND; p.hd = -0.07 * e + 0.015 * Math.sin(c.t * 1.4); p.tsy = 1.025; p.lookY = 0.004; p.turn = 0.1;
    p.lL = [0.07, 0, 0, 0]; p.lR = [0.05, 0, 0, 0];
    return p;
  },
  buka: (c) => {   // "kemeja dibuka segini": both fists grab the open shirt at the collar and pull it wider, chest out, chin up (BP, 2026-12-15)
    const p = idle(c), e = backOut(c.lf / 7), u = 0.5 - 0.5 * Math.cos(Math.min(1, c.lf / 14) * Math.PI), y = SK.NECK - 0.13 - 0.02 * u;
    p.aR = blendArm(p.aR, armIK(0.02 + 0.13 * u, y, -1), e); p.aL = blendArm(p.aL, armIK(0.02 + 0.13 * u, y, 1), e); p.hR = p.hL = 'fist';
    p.tsy = 1.035; p.hd = -0.06 * e + 0.012 * Math.sin(c.t * 1.6); p.lookY = -0.006; p.turn = 0.05;
    return p; },
  // ---- OBOR (podcast-obor, 2026-12-21) ----
  sholat: (c) => {   // standing in prayer (sedekap): right hand over left on the chest, head bowed a little, still
    const p = idle(c), e = sm(c.lf / 8);
    if (c.view === 'side') { p.aR = blendArm(p.aR, armIK(0.12, 0.27, -1, 'side'), e); p.aL = blendArm(p.aL, armIK(0.1, 0.25, -1, 'side'), e); }
    else { p.aR = blendArm(p.aR, armIK(-0.03, 0.27, 1), e); p.aL = blendArm(p.aL, armIK(-0.01, 0.245, 1), e); }
    p.hR = p.hL = 'fist'; p.hd = 0.05 * e; p.lookY = -0.014 * e; p.x *= 0.3; p.tilt *= 0.3; p.look = 0; p.turn = 0;
    p.lL = [0.04, 0, 0, 0]; p.lR = [0.04, 0, 0, 0];
    return p; },
  torch: (c) => {   // a burning torch (obor: true) raised high in the right hand, chest out, a small proud bob
    const p = idle(c), e = backOut(c.lf / 8), b = Math.sin(c.f * 0.2 + c.s);
    p.aR = blendArm(p.aR, c.view === 'side' ? [2.35 + 0.05 * b, 0.3, 0] : [2.5 + 0.05 * b, 0.32, 0], e); p.hR = 'fist';
    p.tsy = 1.03; p.hd = -0.04 * e; p.lookY = 0.008;
    return p; },
  peer: (c) => {   // "gelap ya": squinting round - left hand flat over the brow like a visor, the torch held out in front, head turning side to side
    const p = idle(c), e = backOut(c.lf / 7), sw = Math.sin(c.f * 0.16 + c.s);
    p.aL = blendArm(p.aL, armIK(0.25, SK.NECK + SK.HC + 0.07, -1), e); p.hL = 'open';
    p.aR = blendArm(p.aR, [1.4, 0.55, 0], e); p.hR = 'fist';
    p.look = 0.9 * sw; p.turn = 0.35 * sw; p.hd = -0.05 * sw; p.lookY = 0.006;
    return p; },
  sprawl: (c) => {   // "di rumah aja bego": leans back laughing, one arm flung wide along the sofa back, head thrown back
    const p = idle(c), e = sm(c.lf / 7), b = Math.abs(Math.sin(c.f * 0.55 + c.s));
    p.aR = blendArm(p.aR, [1.75 + 0.06 * b, 0.25, 0.1], e); p.hR = 'open';
    p.tilt = -0.1 * e; p.hd = (-0.1 - 0.04 * b) * e; p.lookY = 0.02; p.tsy = 1 + 0.03 * b; p.sh = 0.015 * b; p.brow = 0.014;
    return p; },
  // ---- MONYET (podcast-monyet, 2026-12-21) ----
  // ---- SENTAUR (podcast-sentaur, 2026-12-22) ----
  gigil: (c) => {   // menggigil: hugs himself, shoulders up to the ears, the whole body jittering, knees knocking
    const p = idle(c), e = sm(c.lf / 7), j = Math.sin(c.f * 2.3 + c.s), j2 = Math.sin(c.f * 1.9 + c.s * 2);
    p.aR = blendArm(p.aR, armIK(-0.13 + 0.006 * j, 0.28, 1), e); p.aL = blendArm(p.aL, armIK(-0.11 - 0.006 * j, 0.24, 1), e); p.hR = p.hL = 'open';
    p.sh = 0.035 * e; p.hy = (-0.03 + 0.004 * j2) * e; p.x = 0.011 * j * e; p.hd = 0.035 * j2 * e; p.tsy = 0.975; p.brow = 0.012;
    p.lL = [0.02, 0, 0, 0.03 * pos(j)]; p.lR = [0.02, 0, 0, 0.03 * pos(-j)];
    return p; },
  tutup: (c) => {   // laughing with a hand over the forehead / eyes (the rig draws this arm in front of the head), the head rocking back
    const p = idle(c), e = backOut(c.lf / 7), b = Math.abs(Math.sin(c.f * 0.55 + c.s)), r = Math.sin(c.f * 0.17 + c.s);
    p.aR = blendArm(p.aR, armIK(0.09, SK.NECK + SK.HC + 0.075 + 0.006 * b, -1), e); p.hR = 'open';
    p.aL = blendArm(p.aL, armIK(-0.03, 0.12, 1), e); p.hL = 'open';
    p.tsy = 1 + 0.03 * b; p.sh = 0.02 * b; p.hd = (0.1 + 0.05 * r) * e; p.tilt = (0.05 + 0.03 * r) * e; p.lookY = 0.016;
    return p; },
  peluk: (c) => {   // hugging the cushion (bantal: true) and laughing: both arms round it, body bouncing, the head thrown back
    const p = idle(c), e = sm(c.lf / 7), b = Math.abs(Math.sin(c.f * 0.6 + c.s)), r = Math.sin(c.f * 0.16 + c.s);
    p.aR = blendArm(p.aR, armIK(-0.03, 0.2 + 0.01 * b, 1), e); p.aL = blendArm(p.aL, armIK(-0.02, 0.13 + 0.01 * b, 1), e); p.hR = p.hL = 'open';
    p.tsy = 1 + 0.03 * b; p.sh = 0.02 * b; p.hy = 0.01 * b; p.hd = (0.1 * r - 0.05) * e; p.tilt = 0.06 * r * e; p.lookY = 0.022; p.brow = 0.014;
    return p; },
  potong: (c) => {   // "setengah orang": the flat right hand slices sideways at chest height, up, then again lower
    const p = idle(c), e = backOut(c.lf / 6), u = (c.lf % 34) / 34, sw = Math.sin(TAU * u), y = 0.3 + 0.1 * Math.sin(TAU * c.lf / 68);
    p.aR = blendArm(p.aR, armIK(0.21 + 0.13 * sw, y, -1), e); p.aR = [p.aR[0], p.aR[1], 0.9 * e]; p.hR = 'open';
    p.hd = 0.05 * sw; p.tilt = -0.02 * sw; p.brow = 0.01;
    return p; },
  // ---- KEJAR SETORAN (2026-12-22) ----
  dansa: (c) => {   // ballroom with a partner on the right: the outer arm up and out, the inner arm round the partner's back, swaying from foot to foot
    const p = idle(c), e = sm(c.lf / 6), w = Math.sin(c.t * 4.2 + c.s), b = Math.abs(Math.cos(c.t * 4.2 + c.s));
    p.aR = blendArm(p.aR, [1.42 + 0.08 * w, 0.12, 0], e); p.aL = blendArm(p.aL, [1.9 + 0.12 * w, 0.32, 0], e); p.hR = 'open'; p.hL = 'fist'; p.tilt = 0.09 * w * e; p.hd = -0.13 * w * e; p.x = 0.03 * w; p.y = 0.03 * b; p.lookY = 0.012;
    p.lL = [0.1 + 0.22 * pos(w), -0.34 * pos(w), 0, 0.12 * pos(w)]; p.lR = [0.1 + 0.22 * pos(-w), -0.34 * pos(-w), 0, 0.12 * pos(-w)]; return p; },
  goyang: (c) => {   // dancing on the sofa with an invisible partner: the free arm stretched out, the wrist rolling, shoulders swinging
    const p = idle(c), e = backOut(c.lf / 8), w = Math.sin(c.t * 6.4 + c.s), v = Math.sin(c.t * 3.2 + c.s);
    p.aR = blendArm(p.aR, [1.28 + 0.34 * w, 0.36 - 0.42 * v, 0.3 * w], e); p.hR = 'open'; p.tilt = 0.085 * w * e; p.hd = -0.16 * w * e; p.x = 0.024 * w; p.sh = 0.02 * Math.abs(w); p.tsy = 1 + 0.02 * Math.abs(v); p.lookY = 0.014; p.brow = 0.014; return p; },
  izin: (c) => {   // "mau pulang, bang": a small careful raised hand, shoulders up, knees together, ready to duck
    const p = idle(c), e = backOut(c.lf / 9), j = 0.03 * Math.sin(c.f * 0.9 + c.s);
    if (c.view === 'side') { p.aR = blendArm(p.aR, [2.35 + j, 0.5, 0], e); p.aL = armIK(0.12, 0.12, 1, 'side'); } else { p.aR = blendArm(p.aR, [1.62 + j, 1.25, 0.1], e); p.aL = blendArm(p.aL, armIK(0.02, 0.16, 1), e); }
    p.hR = 'open'; p.sh = 0.024 * e; p.hy = -0.012 * e; p.tsy = 0.985; p.tilt = -0.03 * e; p.brow = 0.016; p.lL = [0.0, 0.05, 0, 0]; p.lR = [0.0, 0.05, 0, 0]; return p; },
  tampol: (c) => {   // "lo gue tampol": the open hand cocked back over the shoulder, shaking, then swings through every 1.1 s
    const p = idle(c), e = backOut(c.lf / 6), ph = (c.lf % 34) / 34, sw = ph > 0.7 ? Math.sin((ph - 0.7) / 0.3 * Math.PI) : 0, j = 0.05 * Math.sin(c.f * 1.7);
    p.aR = blendArm(p.aR, [2.35 - 1.1 * sw + j * (1 - sw), 0.75 - 0.6 * sw, 0], e); p.hR = 'open'; p.aL = blendArm(p.aL, HIP_HAND, e); p.lean = (c.view === 'side' ? 0.12 : 0.04) * sw; p.tilt = -0.07 * e + 0.16 * sw; p.hd = 0.05 * e; p.brow = -0.006; p.x = 0.02 * sw; return p; },
  cekik: (c) => {   // "abis lo": squeezes an invisible neck in the crook of the arm, both arms working
    const p = idle(c), e = backOut(c.lf / 7), q = Math.sin(c.f * 0.7 + c.s); p.aR = blendArm(p.aR, armIK(0.03 + 0.012 * q, 0.34 + 0.01 * q, -1), e); p.hR = 'fist'; p.tilt = 0.05 * q * e; p.sh = 0.02 + 0.012 * q; p.hd = 0.05 * q; p.tsy = 0.985; return p; },
  gulat: (c) => {   // two wrestlers locked up: both arms forward high, a wide stance, straining
    const p = idle(c), q = Math.sin(c.f * 0.55 + c.s), e = sm(c.lf / 5); if (c.view === 'side') { p.aR = [1.75 + 0.1 * q, 0.2, 0]; p.aL = [1.95 - 0.1 * q, 0.1, 0]; p.lean = (0.2 + 0.04 * q) * e; p.lL = [-0.5, -0.05, 0.2, 0]; p.lR = [0.42, -0.45, 0, 0]; } else { p.aR = [1.6 + 0.1 * q, 0.9, 0]; p.aL = [1.6 - 0.1 * q, 0.9, 0]; p.lL = [0.35, -0.2, 0, 0]; p.lR = [0.35, -0.2, 0, 0]; }
    p.hR = p.hL = 'open'; p.hd = 0.05 * q; p.x = 0.015 * q; p.brow = -0.008; return p; },
  ngopi: (c) => {   // nongkrong: a cup in the right hand near the mouth, the other arm loose, now and then a sip
    const p = idle(c), u = 0.5 + 0.5 * Math.sin(c.t * 1.5 + c.s), k = sm((u - 0.6) / 0.3); p.aR = c.view === 'side' ? armIK(0.24 - 0.06 * k, 0.28 + 0.15 * k, -1, 'side') : armIK(0.15 - 0.05 * k, 0.24 + 0.17 * k, -1); p.hR = 'fist'; p.hd += -0.05 * k; return p; },
  // ---- GRIND BOYS (2026-12-22) ----
  doa_r1: (c) => {   // hands raised in prayer: open palms in front of the chest, the head a little bowed, a slow breath
    const p = idle(c), e = sm(c.lf / 9), b = Math.sin(c.t * 2.2 + c.s), a = armIK(0.082, 0.322 + 0.006 * b, 1); a[2] = -Math.PI - 0.16 - a[0] - a[1];
    p.aR = blendArm(p.aR, a, e); p.aL = blendArm(p.aL, a, e); p.hR = p.hL = 'palm'; p.hy = -0.012 * e; p.lookY = -0.006 * e; p.hd *= 0.5; p.tilt *= 0.4; return p; },
  lipat: (c) => {   // hands folded on the table (upright clasp in the middle)
    const p = idle(c), y = 0.19, a = armIK(0.0, y, 1), b = armIK(0.02, y, 1); a[2] = -a[0] - a[1]; p.aR = a; p.aL = b; p.hR = 'clasp'; p.hL = 'none'; p.hd *= 0.8; return p; },
  gelas: (c) => {   // both hands round the tumbler (PersonP.prop 'tumbler')
    const p = idle(c), a = armIK(0.066, 0.186, 1); a[2] = -1.5 - a[0] - a[1]; p.aR = a; p.aL = [...a] as Arm; p.hR = p.hL = 'grip'; return p; },
  tunduk: (c) => {   // laughing with the head bowed over the table, shoulders shaking
    const p = idle(c), e = sm(c.lf / 7), b = Math.abs(Math.sin(c.f * 0.6 + c.s)), w = Math.sin(c.f * 0.19 + c.s), a = armIK(0.0, 0.18, 1), l = armIK(0.02, 0.18, 1); a[2] = -a[0] - a[1];
    p.aR = blendArm(p.aR, a, e); p.aL = blendArm(p.aL, l, e); p.hR = 'clasp'; p.hL = 'none'; p.hy = (-0.052 - 0.012 * b) * e; p.lookY = -0.03 * e; p.hd = (0.07 * w + 0.05) * e; p.sh = 0.022 * b * e; p.tsy = 1 - 0.02 * e + 0.02 * b; p.brow = 0.01; return p; },
  dongak: (c) => {   // head thrown back laughing: the face slides up, the shoulders bounce, one hand on the belly
    const p = idle(c), e = backOut(c.lf / 8), b = Math.abs(Math.sin(c.f * 0.58 + c.s)), w = Math.sin(c.f * 0.21 + c.s);
    p.lookY = (0.048 + 0.006 * b) * e; p.hy = (0.018 + 0.012 * b) * e; p.hd = (-0.13 + 0.06 * w) * e; p.tilt = (-0.05 + 0.03 * w) * e; p.sh = 0.02 * b; p.tsy = 1 + 0.03 * b; p.brow = 0.014; const l = armIK(0.01, 0.16, 1); p.aL = blendArm(p.aL, l, e); p.hL = 'flat'; p.aR = blendArm(p.aR, [0.62 + 0.16 * b, 0.9 + 0.3 * b, 0], e); p.hR = 'open'; return p; },
  gebrak: (c) => {   // laughing and slapping the table: up, slam, a little rest (every 20 frames)
    const p = idle(c), q = c.lf % 20, up = q < 7 ? sm(q / 6) : q < 10 ? 1 - sm((q - 7) / 2.4) : 0, hit = q >= 9 && q < 15 ? (15 - q) / 6 : 0, b = Math.abs(Math.sin(c.f * 0.6)), D = armIK(0.2, 0.16, 1); D[2] = 0.25 - D[0] - D[1];
    p.aR = blendArm(D, [2.25, 0.62, 0.2], up); p.hR = up > 0.4 ? 'open' : 'flat'; const l = armIK(0.1, 0.17, 1); l[2] = -0.2 - l[0] - l[1]; p.aL = l; p.hL = 'flat'; p.y = -0.012 * hit; p.sh = 0.018 * b; p.hd = 0.1 * Math.sin(c.f * 0.2 + c.s) + 0.05 * hit; p.hy = -0.014 * hit; p.tilt = -0.045 * up + 0.03 * hit; p.lookY = 0.012 - 0.02 * hit; p.brow = 0.014; return p; },
  bibir: (c) => {   // listening: fist under the chin, the index finger resting along the cheek (drawn in front of the face)
    const p = idle(c), e = sm(c.lf / 9), t = 0.006 * Math.sin(c.t * 3.1 + c.s), a = armIK(0.088, 0.436 + t, 1); a[2] = -Math.PI - 0.42 - a[0] - a[1]; p.aR = blendArm(p.aR, a, e); p.hR = 'point'; const l = armIK(0.02, 0.17, 1); l[2] = -1.5 - l[0] - l[1]; p.aL = blendArm(p.aL, l, e); p.hL = 'flat'; p.hd = (-0.05 + 0.015 * Math.sin(c.t * 1.3)) * e; return p; },
  semprot: (c) => {   // bug spray at arm's length (prop 'semprot'), sweeping; pointUp 0..1 = the other hand lifts the curtain
    const p = idle(c), e = backOut(c.lf / 7), w = Math.sin(c.f * 0.24 + c.s), j = 0.004 * Math.sin(c.f * 1.9), side = c.view === 'side';
    if (side) { p.aR = blendArm(p.aR, armIK(0.31, 0.37 + 0.05 * w + j, -1, 'side'), e); p.aL = blendArm(armIK(0.1, 0.05, 1, 'side'), armIK(0.34, 0.56, -1, 'side'), sm(c.pointUp)); p.lean = 0.12 * e; } else { p.aR = blendArm(p.aR, armIK(0.34, 0.36 + 0.05 * w + j, -1), e); p.aL = blendArm(HIP_HAND, [1.9, 0.6, 0], sm(c.pointUp)); }
    p.hR = 'grip'; p.hL = 'fist'; p.hd = -0.03; return p; },
  kipas: (c) => {   // too hot: fanning the face with a bamboo fan (prop 'kipas'), slumped
    const p = idle(c), e = sm(c.lf / 8), w = Math.sin(c.f * 0.62 + c.s), a = armIK(0.265 + 0.028 * w, 0.4 + 0.01 * w, -1); p.aR = blendArm(p.aR, a, e); p.hR = 'grip'; p.aL = blendArm(p.aL, armIK(0.13, 0.08, 1), e); p.hL = 'fist'; p.swing = 0.42 * w; p.hy = -0.016 * e; p.hd = (-0.07 + 0.02 * w) * e; p.tsy = 0.985; p.tilt = 0.025 * e; p.lookY = -0.004; return p; },
  piala: (c) => {   // the World Cup trophy (prop 'piala', PersonP.pointUp 0..1 = how high): from the chest up over the head, elbows out around the head
    const p = idle(c), k = sm(c.pointUp), b = Math.sin(c.f * 0.4 + c.s), st = lerp(1.0, 2.14, k), ty = lerp(0.075, 1.13, k), tx = lerp(0.056, 0.062, k); const A = (s0: number): Arm => { const [a0, a1] = ik(tx, ty + s0, SK.SX, SK.SY, SK.UA * st, SK.FA * st, k > 0.35 ? -1 : 1); return [a0, a1, 0]; };
    p.aR = A(0); p.aL = A(-0.012); p.stR = p.stL = st; p.hR = p.hL = 'grip'; p.tsy = 1 + 0.025 * k; p.y = 0.03 * k * Math.abs(b); p.hd = 0.045 * b * k; p.lookY = 0.012 * k; p.brow = 0.008 * k; p.lL = [0.12 * k, 0, 0, 0]; p.lR = [0.12 * k, 0, 0, 0]; return p; },
  pointL: (c) => {   // KELUARGA BHAP: 'point' to screen-left with the other arm (so printed caps and shirts stay readable, no flipF needed)
    const p = ACTS.point(c), a = p.aR, h = p.hR; p.aR = HIP_HAND; p.hR = 'fist'; p.aL = a; p.hL = h; p.turn = -p.turn; p.look = -p.look; p.tilt = 0.03; return p; },
  damai: (c) => {   // KELUARGA BHAP: peace sign beside the face (screen right), the other hand lifts a trophy (propL); pointUp 1 = the trophy pumps up
    const p = idle(c), e = backOut(c.lf / 7), b = Math.sin(c.f * 0.3 + c.s), [a0, a1] = ik(0.325, 0.6 + 0.008 * b, SK.SX, SK.SY, SK.UA * 1.06, SK.FA * 1.06, -1), [b0, b1] = ik(0.425, 0.33 + 0.12 * c.pointUp + 0.014 * b, SK.SX, SK.SY, SK.UA * 1.06, SK.FA * 1.06, -1);
    p.aR = blendArm(p.aR, [a0, a1, Math.PI - a0 - a1 - 0.1], e); p.hR = 'damai'; p.aL = blendArm(p.aL, [b0, b1, 0], e); p.hL = 'fist'; p.stR = p.stL = 1.06; p.hd = 0.04 + 0.02 * b; p.tilt = -0.02 * e; p.swing = 0.01 * b; return p; },
  pialas: (c) => {   // the trophy raised beside his face with one hand (screen right), the other fist pumping
    const p = idle(c), b = Math.sin(c.f * 0.3 + c.s), [a0, a1] = ik(0.405, 0.63 + 0.008 * b, SK.SX, SK.SY, SK.UA * 1.12, SK.FA * 1.12, -1); p.aR = [a0, a1, 0]; p.stR = 1.12; p.hR = 'grip'; p.aL = [0.72 + 0.05 * b, 2.05 + 0.1 * b, 0]; p.hL = 'fist'; p.hd = -0.03 + 0.012 * b; p.lookY = 0.006; p.swing = 0.008 * b; return p; },
  siu: (c) => {   // his goal celebration: pointUp 0 = in the air (legs tucked, arms in), 1 = landed (legs wide, chest out, arms flung down and back)
    const p = idle(c), k = sm(c.pointUp), q = Math.max(0, 1 - c.lf / 7) * k; if (c.view === 'side') { p.aR = blendArm([2.5, 0.5, 0], [-0.62, -0.05, 0], k); p.aL = blendArm([2.2, 0.6, 0], [-0.75, -0.05, 0], k); p.lR = [0.5 * (1 - k) + 0.32 * k, -0.9 * (1 - k), 0, 0]; p.lL = [0.2 * (1 - k) - 0.32 * k, -0.7 * (1 - k), 0, 0]; } else { const up: Arm = [0.5, 2.2, 0], dn: Arm = [0.82, 0.1, 0.16]; p.aR = blendArm(up, dn, k); p.aL = blendArm(up, dn, k); p.lL = [lerp(0.16, 0.46, k), lerp(-0.3, 0, k), 0, 0]; p.lR = [lerp(0.16, 0.46, k), lerp(-0.3, 0, k), 0, 0]; }
    p.hR = p.hL = k > 0.5 ? 'open' : 'fist'; p.tsy = 1 + 0.035 * k - 0.06 * q; p.hd = 0; p.tilt = 0; p.lookY = 0.022 * k; p.hy = 0.012 * k; p.brow = 0.01; p.y = -0.03 * q; return p; },
  gendong: (c) => {   // carrying the whole household on the back: bent double, tiny heavy steps, knees shaking
    const p = walk(c, 0.62, 1.05), j = 0.012 * Math.sin(c.f * 1.7); if (c.view === 'side') { p.lean = 0.5 + j; p.aR = armIK(0.16, 0.3, -1, 'side'); p.aL = armIK(0.13, 0.31, -1, 'side'); p.hd = -0.34 + j; p.lL[1] -= 0.22; p.lL[0] += 0.12; p.lR[1] -= 0.22; p.lR[0] += 0.12; } else { p.aR = armIK(0.1, 0.33, 1); p.aL = armIK(0.1, 0.33, 1); p.hy = -0.03; } p.hR = p.hL = 'fist'; p.sweat = 1; return p; },
  dorong: (c) => {   // pushing a motorbike by the handlebar (side view), leaning in; pointUp 1 = from behind, both hands down on its seat
    const p = walk(c, 0.8), d = typeof c.pointUp === 'number' ? c.pointUp : 0; if (c.view === 'side') { p.aR = armIK(0.35 + 0.01 * d, 0.4 - 0.112 * d, -1, 'side'); p.aL = armIK(0.31 - 0.055 * d, 0.42 - 0.162 * d, -1, 'side'); p.y *= 1 - 0.75 * d; p.lean = 0.24; p.hd = -0.12; } else { p.aR = armIK(0.2, 0.36, 1); p.aL = armIK(0.2, 0.36, 1); } p.hR = p.hL = 'grip'; return p; },
  intip: (c) => {   // peeking into a fridge that is hardly open: bent forward, one hand on the door, the other reaching in
    const p = idle(c), e = sm(c.lf / 8), w = Math.sin(c.f * 0.3 + c.s); if (c.view === 'side') { p.lean = 0.2 * e; p.aR = blendArm(p.aR, armIK(0.33 + 0.02 * w, 0.42, -1, 'side'), e); p.aL = blendArm(p.aL, armIK(0.28, 0.3, -1, 'side'), e); p.hd = -0.1; } else { p.aR = blendArm(p.aR, armIK(0.3, 0.4 + 0.01 * w, -1), e); p.aL = blendArm(p.aL, HIP_HAND, e); p.tilt = 0.08 * e; } p.hR = 'open'; p.hL = 'grip'; return p; },
  ajak: (c) => {   // "terus gua sama dia...": points at the neighbour (screen-left hand), then taps the own chest
    const p = idle(c), q = (c.lf % 34) / 34, k = q < 0.5 ? 1 : 0, e = backOut(c.lf / 7), h = backOut((q < 0.5 ? q : q - 0.5) * 34 / 6), A: Arm = [1.32, 0.12, 0], B = armIK(0.0, 0.31, 1); p.aL = blendArm(k ? B : A, k ? A : B, h).map((v, i) => lerp([0.08, 0.06, 0][i], v, e)) as Arm; p.hL = k ? 'point' : 'flat'; const l = armIK(0.1, 0.17, 1); l[2] = -0.2 - l[0] - l[1]; p.aR = l; p.hR = 'flat'; p.tilt = -0.05 * e; p.hd = 0.05 * k; return p; },
  meja: (c) => {   // talking behind the table: the left hand rests on it, the right one counts and chops the points
    const p = idle(c), B = 15, q = c.f + c.s * 7, bi = Math.floor(q / B), bt = (q % B) / B, G: [number, number, HandK][] = [[0.3, 1.75, 'open'], [0.55, 1.5, 'open'], [0.2, 1.95, 'point'], [0.7, 1.7, 'open'], [0.42, 1.3, 'open'], [0.5, 1.95, 'point']];
    const g0 = G[Math.floor(hash(bi - 1 + c.s) * G.length)], g1 = G[Math.floor(hash(bi + c.s) * G.length)], e = backOut(bt * 2.6); p.aR = [lerp(g0[0], g1[0], e), lerp(g0[1], g1[1], e), 0.12]; p.hR = g1[2]; const l = armIK(0.07, 0.175, 1); l[2] = -0.5 - l[0] - l[1]; p.aL = l; p.hL = 'flat'; p.tilt += 0.018 * Math.sin(q * 0.09); return p; },
  gambreng: (c) => {   // hompimpa / gambreng: the right hand held out into the middle, pumping, then flipping
    const p = idle(c), e = backOut(c.lf / 7), b = Math.sin(c.f * 0.55), fl = Math.sin(c.f * 0.9 + c.s);
    p.aR = blendArm(p.aR, c.view === 'side' ? armIK(0.36, 0.2 + 0.05 * b, -1, 'side') : [1.12 + 0.12 * b, 0.35, 0.3 * fl], e); p.hR = 'open';
    p.aL = blendArm(p.aL, HIP_HAND, e); p.hd = 0.05 * b; p.lookY = -0.006; p.y = 0.008 * pos(b);
    return p; },
  jabat: (c) => {   // shaking hands (two people facing each other in side view): the arm straight out at waist height, pumping
    const p = idle(c), e = backOut(c.lf / 8), b = Math.sin(c.f * 0.5);
    p.aR = blendArm(p.aR, c.view === 'side' ? armIK(0.35, 0.17 + 0.04 * b, -1, 'side') : [0.95 + 0.1 * b, 0.45, 0], e); p.hR = 'fist'; p.hd = 0.03 * b; p.lean = c.view === 'side' ? 0.05 * e : 0;
    return p; },
  suap: (c) => { if (c.view !== 'front') return ACTS.makan(c); const p = idle(c); p.tilt *= 0.5; p.x *= 0.5; return p; },   // eating rice from a plate like a person does: see applySuap (it needs the final head turn, so it runs after the gaze)
  makan: (c) => {   // eating noodles from a bowl in the left hand: the right hand (chopsticks) travels bowl -> mouth, slurping
    const p = idle(c), e = sm(c.lf / 7), u = 0.5 - 0.5 * Math.cos(c.f * 0.17 + c.s), side = c.view === 'side';
    p.aL = blendArm(p.aL, side ? armIK(0.2, 0.22, -1, 'side') : armIK(-0.02, 0.2, 1), e); p.hL = 'open';
    p.aR = blendArm(p.aR, side ? armIK(0.2 + 0.02 * u, 0.25 + 0.17 * u, -1, 'side') : armIK(0.07, 0.24 + 0.15 * u, -1), e); p.hR = 'fist';
    p.hy = -0.014 * (1 - u) * e; p.hd = 0.03 * Math.sin(c.f * 0.17); p.lookY = -0.008;
    return p; },
  kendali: (c) => {   // holding the reins (riders): both fists together in front of the belly, bouncing with the gallop
    const p = idle(c), b = Math.sin(c.f * 0.9), side = c.view === 'side';
    p.aR = side ? armIK(0.27, 0.2 + 0.03 * b, -1, 'side') : armIK(0.05, 0.2 + 0.02 * b, 1); p.aL = side ? armIK(0.25, 0.21 + 0.03 * b, -1, 'side') : armIK(0.05, 0.19 + 0.02 * b, 1); p.hR = p.hL = 'fist';
    p.lean = side ? 0.24 + 0.04 * b : 0; p.hd = side ? -0.12 : 0.03 * b; p.y = 0.012 * pos(b);
    return p; },
  nyender: (c) => {   // leaning on a truck: the left arm up and out resting on the rail (hand ~1 m up), right hand on the hip, hip out, relaxed
    const p = idle(c), e = sm(c.lf / 10), b = Math.sin(c.f * 0.08 + c.s);
    p.aL = blendArm(p.aL, armIK(0.36, 0.6, -1), e); p.hL = 'open';
    p.aR = blendArm(p.aR, HIP_HAND, e); p.hR = 'fist';
    p.tilt = 0.07 * e; p.x = 0.02 * e; p.hd = 0.02 * b; p.lookY = 0.004;
    return p; },
  chest: (c) => {   // "kalau islam gitu": right hand pressed on the chest, chin up, small proud nods
    const p = idle(c), e = backOut(c.lf / 7), n = pos(Math.sin(c.f * 0.3 + c.s));
    p.aR = blendArm(p.aR, c.micL ? armIK(0.052, 0.27, 1) : armIK(-0.02, 0.3, 1), e); p.hR = 'open';
    p.hd = (-0.05 + 0.04 * n) * e; p.tsy = 1.03; p.lookY = 0.006;
    return p; },
  call: (c) => {   // nelpon: phone (phone: true) held at the right ear, free hand gestures as he talks, small angry head bobs
    const p = idle(c), e = backOut(c.lf / 7), q = c.f + c.s * 5;
    p.aR = blendArm(p.aR, armIK(0.335, SK.NECK + SK.HC - 0.03, -1), e); p.hR = 'fist';   // just outside the head disc: the phone shows
    const g = Math.sin(q * 0.21), up = pos(Math.sin(q * 0.13));
    p.aL = blendArm(p.aL, [0.35 + 0.35 * up, 0.7 + 0.55 * up + 0.1 * g, 0.2], e); p.hL = 'open';
    p.hd = (-0.06 + 0.025 * Math.sin(q * 0.33)) * e; p.tilt = -0.03 * e + 0.015 * g; p.turn = 0.12;
    return p;
  },
  // ---- ROBOT (robot-robotan di kelas, 2026-12-14) ----
  robot: (c) => {   // robot walk: stiff legs in small steps that SNAP between quarter poses, forearms locked at 90 deg (forward in side view,
                    // out to the sides in front view), the head clicks left / right
    const p = idle(c), pace = c.pace * 0.8, ph = TAU * pace * c.t + c.s * 2, q = Math.round(ph / (Math.PI / 2)) * (Math.PI / 2);
    const st = Math.sin(q), up = pos(Math.cos(2 * q));
    if (c.view === 'side') { p.lR = [0.24 * st, -0.02, 0, 0]; p.lL = [-0.24 * st, -0.02, 0, 0]; p.aR = [0.1 * st, 1.5, 0]; p.aL = [-0.1 * st, 1.5, 0]; }
    else { p.lR = [0.035, 0, 0, 0.2 * pos(st)]; p.lL = [0.035, 0, 0, 0.2 * pos(-st)]; p.aR = [0.16 + 0.12 * st, 1.45, 0]; p.aL = [0.16 - 0.12 * st, 1.45, 0]; }
    p.y = 0.012 * up; p.hd = 0.07 * (Math.sin(q * 0.5 + 0.4) > 0 ? 1 : -1); p.tilt = 0; p.x = 0; p.lean = 0; p.tsy = 1; p.sh = 0; p.hy = 0; p.look = 0;
    p.hL = p.hR = 'fist';
    return p;
  },
  bot: (c) => {   // standing robot: forearms out at right angles; every ~0.4 s one joint snaps to a new angle, the head clicks
    const p = idle(c), k = Math.floor((c.f + c.s * 13) / 12), r1 = hash(k + c.s), r2 = hash(k * 1.7 + c.s), r3 = hash(k * 2.3 + c.s);
    if (c.view === 'side') { p.aR = [0.1 + 0.3 * (r1 - 0.5), 1.5, 0]; p.aL = [-0.1 + 0.3 * (r2 - 0.5), 1.5, 0]; }
    else { p.aR = [0.16 + 0.2 * (r1 - 0.5), 1.45 + (r2 > 0.6 ? 0.5 : 0), 0]; p.aL = [0.16 + 0.2 * (r2 - 0.5), 1.45 + (r3 > 0.6 ? 0.5 : 0), 0]; }
    p.hd = (r3 - 0.5) * 0.24; p.x = 0; p.tilt = 0; p.tsy = 1; p.sh = 0; p.hy = 0; p.look = 0; p.lL = [0.035, 0, 0, 0]; p.lR = [0.035, 0, 0, 0]; p.hL = p.hR = 'fist';
    return p;
  },
  aim: (c) => {   // arm cannon (PersonP.bottle = 1 rides on the right forearm): right arm locked straight out at shoulder height, the left hand
                  // steadies it, a kick of recoil on every shot once it is up
    const p = idle(c), e = backOut(c.lf / 7), kick = c.lf > 8 ? Math.pow(pos(Math.sin(c.f * 1.05 + c.s)), 4) : 0;
    if (c.view === 'side') { p.aR = blendArm(p.aR, [1.55 - 0.18 * kick, 0.02, 0], e); p.aL = blendArm(p.aL, armIK(0.2, 0.3, -1, 'side'), e); p.lean = -0.05 * kick; }
    else { p.aR = blendArm(p.aR, [1.55 - 0.15 * kick, 0.03, 0], e); p.aL = blendArm(p.aL, armIK(0.2, 0.33, -1), e); p.tilt = 0.04 * kick; }
    p.hR = 'fist'; p.hL = 'open'; p.brow = 0.01; p.hd = -0.04 * e + 0.03 * kick; p.lL = [0.09, 0, 0, 0]; p.lR = [0.06, 0, 0, 0];
    return p;
  },
  cry: (c) => {   // nangis: both fists rubbing the eyes just outside the head disc, shoulders heaving, head down a little
    const p = idle(c), e = sm(c.lf / 8), sob = Math.pow(pos(Math.sin(c.f * 0.42 + c.s)), 2), hy = SK.NECK + SK.HC + 0.01, rub = 0.012 * Math.sin(c.f * 0.9);
    p.aR = blendArm(p.aR, armIK(0.28 + rub, hy + rub, -1), e); p.aL = blendArm(p.aL, armIK(0.28 - rub, hy - rub, -1), e); p.hR = p.hL = 'fist';
    p.sh = 0.02 * sob; p.tsy = 1 - 0.012 * sob; p.hd = 0.05 * Math.sin(c.f * 0.21); p.hy = -0.012 * e - 0.008 * sob; p.lookY = -0.01;
    return p;
  },
  write: (c) => {   // nulis di papan: right hand up on the board (side: forward-up, front: up-out) with small scribbles, left hand low
    const p = idle(c), e = backOut(c.lf / 8), sx = 0.02 * Math.sin(c.f * 0.8 + c.s), sy = 0.015 * Math.sin(c.f * 1.3 + c.s);
    if (c.view === 'side') { p.aR = blendArm(p.aR, armIK(0.33 + sx, SK.SY + 0.2 + sy, -1, 'side'), e); p.aL = blendArm(p.aL, armIK(0.12, 0.2, -1, 'side'), e); }
    else { p.aR = blendArm(p.aR, armIK(0.33 + sx, SK.SY + 0.2 + sy, -1), e); p.aL = blendArm(p.aL, [0.3, 0.9, 0], e); }
    p.hR = 'fist'; p.hL = 'open'; p.hd = -0.05; p.lookY = 0.006;
    return p;
  },
  peel: (c) => {   // nyopot label: both hands together in front of the belly, the right hand tugging outward
    const p = idle(c), e = sm(c.lf / 8), tug = 0.035 * pos(Math.sin(c.f * 0.35 + c.s));
    if (c.view === 'side') { p.aR = blendArm(p.aR, armIK(0.24 + tug, 0.2, -1, 'side'), e); p.aL = blendArm(p.aL, armIK(0.2, 0.18, -1, 'side'), e); }
    else { p.aR = blendArm(p.aR, armIK(0.08 + tug, 0.17, 1), e); p.aL = blendArm(p.aL, armIK(0.03, 0.15, 1), e); }
    p.hR = 'fist'; p.hL = 'fist'; p.hd = 0.06; p.lookY = -0.012;
    return p;
  },
  shock: (c) => {   // melongo: jolts back, both open hands up beside the shoulders, chest up
    const p = idle(c), e = backOut(c.lf / 6);
    p.aR = blendArm(p.aR, [1.05, 1.25, 0], e); p.aL = blendArm(p.aL, [1.05, 1.25, 0], e); p.hR = p.hL = 'open';
    p.lean = -0.08 * e; p.y = 0.02 * e * pos(1 - c.lf / 10); p.brow = 0.02; p.tsy = 1.03;
    return p;
  },
  hang: (c) => {   // nunduk (dimarahin): hands clasped low in front, head down, shoulders up, a small guilty sway
    const p = idle(c), e = sm(c.lf / 10);
    p.aR = blendArm(p.aR, armIK(0.03, 0.06, 1), e); p.aL = blendArm(p.aL, armIK(0.01, 0.05, 1), e); p.hR = p.hL = 'fist';
    p.hy = -0.03 * e; p.hd = 0.07 * e; p.lookY = -0.016 * e; p.sh = 0.015 * e; p.x = 0.008 * Math.sin(c.f * 0.12 + c.s);
    return p;
  },
  shoo: (c) => {   // ngusir: arm thrown out pointing away with angry flicks, leaning in
    const p = idle(c), e = backOut(c.lf / 6), fl = Math.pow(pos(Math.sin(c.f * 0.55 + c.s)), 3);
    p.aR = blendArm(p.aR, [1.5 + 0.22 * fl, 0.06 + 0.32 * fl, 0], e); p.hR = 'point';
    p.aL = HIP_HAND; p.tilt = -0.05 * e; p.hd = -0.07 * e; p.brow = 0.01; p.y = 0.01 * fl; p.look = 0.7; p.turn = 0.3;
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
  // ---- LIVE REACTION (2026-12-23): floor sitters + the man who wants to go home ----
  pangku: (c) => {   // sitting cross-legged and listening: the forearms rest on the thighs, the hands loose on the knees, slow breath
    const p = idle(c), b = Math.sin(c.f * 0.07 + c.s), w = c.lf < 0 ? 0 : 1; p.aL = armIK(0.262, 0.012 + 0.004 * b, 1); p.aR = armIK(0.258, 0.01 - 0.004 * b, 1); p.aL[2] = -0.5 * w; p.aR[2] = -0.5 * w; p.hL = p.hR = 'flat'; p.x *= 0.4; p.tilt *= 0.6; return p; },
  lututk: (c) => {   // one knee up, both arms round it
    const p = idle(c), b = Math.sin(c.f * 0.06 + c.s); const S = (tx: number, ty: number, st: number): Arm => { const [a, q] = ik(tx, ty, SK.SX, SK.SY, SK.UA * st, SK.FA * st, 1); return [a, q, 0]; }; p.stL = 0.66; p.stR = 0.86; p.aL = S(0.205, 0.128 + 0.004 * b, 0.66); p.aR = S(-0.14, 0.16 + 0.004 * b, 0.86); p.hL = 'fist'; p.hR = 'flat'; p.aR[2] = 0.35; p.tilt = 0.03 + 0.01 * b; p.x = -0.006; return p; },
  kibar: (c) => {   // waving the flag: the right arm high, swinging; the left fist pumps
    const p = idle(c), e = backOut(c.lf / 7), w = Math.sin(c.f * 0.3 + c.s); p.aR = blendArm(p.aR, [2.62 + 0.08 * w, 0.42 + 0.06 * w, 0], e); p.hR = 'fist'; p.swing = 0.13 + 0.12 * w; p.aL = blendArm(p.aL, [0.5, 1.7 + 0.25 * w, 0], e); p.hL = 'fist'; p.y = 0.02 * Math.abs(w); p.tilt = 0.03 * w; p.hd = -0.04 * w; return p; },
  kibarb: (c) => {   // BALAPAN v2: the flag in a fist BESIDE the head (in 'kibar' the head hides the hand); the arm stays still, so the pole (its own prop, z just behind the body) keeps sitting in the fist
    const p = idle(c), e = backOut(c.lf / 7), w = Math.sin(c.f * 0.3 + c.s); p.aR = blendArm(p.aR, [2.3, 0.55, 0], e); p.hR = 'fist'; p.aL = blendArm(p.aL, [0.5, 1.7 + 0.25 * w, 0], e); p.hL = 'fist'; p.y = 0; p.x = 0; p.tilt = 0; p.tsy = 1; p.hd = -0.035 * w; return p; },
  kibarl: (c) => {   // the lonely fan: his flag in the left hand flies over his own head, the right fist knocks on his chest ("gue doang")
    const p = idle(c), e = backOut(c.lf / 7), w = Math.sin(c.f * 0.3 + c.s), n = Math.pow(pos(Math.sin(c.f * 0.42 + c.s)), 3); p.aL = blendArm(p.aL, [2.62 + 0.07 * w, 0.34 + 0.05 * w, 0], e); p.hL = 'fist'; p.swing = 0.05 + 0.1 * w; p.aR = blendArm(p.aR, armIK(0.05, 0.215 + 0.02 * n, 1), e); p.hR = 'fist'; p.y = 0.02 * Math.abs(w); p.tilt = 0.025 * w; p.hd = -0.03 * w; return p; },
  pamer: (c) => {   // showing off the car key in front of the chest: it swings and jingles, the other hand rests on the knee
    const p = idle(c), e = backOut(c.lf / 7), w = Math.sin(c.f * 0.62 + c.s); p.aR = blendArm(p.aR, armIK(0.13, 0.245 + 0.008 * w, 1), e); p.hR = 'fist'; p.swing = 0.26 * w; p.aL = blendArm(p.aL, armIK(0.262, 0.012, 1), e); p.hL = 'flat'; p.aL[2] = -0.5 * e; p.tilt = 0.012 * w; p.hd = -0.02 * w; return p; },
  kibar2: (c) => {   // two flags, one in each hand, begging the screen
    const p = idle(c), e = backOut(c.lf / 7), w = Math.sin(c.f * 0.34 + c.s); p.aR = blendArm(p.aR, [2.5 + 0.1 * w, 0.44 - 0.06 * w, 0], e); p.aL = blendArm(p.aL, [2.56 - 0.1 * w, 0.4 + 0.06 * w, 0], e); p.hL = p.hR = 'fist'; p.swing = 0.08 + 0.12 * w; p.y = 0.02 * Math.abs(w); p.tilt = 0.025 * w; p.hy = 0.006 * w; return p; },
  tunjuk: (c) => {   // pointing straight at the viewer: the big foreshortened hand (prop 'tunjuk') in front of the chest, a dead-calm face
    const p = idle(c), e = backOut(c.lf / 6), n = Math.pow(pos(Math.sin(c.f * 0.32 + c.s)), 4); p.aR = blendArm(p.aR, armIK(0.04, 0.335 + 0.016 * n, 1), e); p.hR = 'none'; p.aL = blendArm(p.aL, armIK(0.2, 0.05, 1), e); p.hL = 'flat'; p.tilt = 0; p.x = 0; p.hd = 0.02 * n; p.lookY = -0.004; return p; },
  ketokjam: (c) => {   // tapping the wristwatch: the left forearm lies across the chest, the right index finger taps it
    const p = idle(c), e = backOut(c.lf / 7), n = Math.pow(pos(Math.sin(c.f * 0.5 + c.s)), 3); p.aL = blendArm(p.aL, armIK(0.015, 0.275, 1), e); p.hL = 'fist'; p.aR = blendArm(p.aR, armIK(0.05, 0.322 - 0.02 * n, 1), e); p.hR = 'point'; p.aR[2] = 0.5 * e; p.tilt = 0; p.x = 0; p.hd = 0.02 * n; p.lookY = -0.004; return p; },
  toahd: (c) => {   // RONALDO TEBET HD: shouting through the HD megaphone (prop 'toa'): the mouthpiece at the corner of the mouth, the elbow out, the other palm thrown up
    const p = idle(c), e = backOut(c.lf / 6), w = Math.sin(c.f * 0.35 + c.s), q = Math.sin(c.f * 1.1), side = c.view === 'side', sk = siku(0.33, 0.37, 0.118, 0.508 + 0.003 * q); if (!side) p.uvR = [lerp(1, sk.uv[0], e), lerp(1, sk.uv[1], e)];
    p.aR = blendArm(p.aR, side ? armIK(0.25, 0.52, -1, 'side') : sk.a, e); p.hR = 'fist'; p.aL = blendArm(p.aL, side ? [-0.5, 0.5, 0] : [1.95 + 0.2 * w, 0.4, 0], e); p.hL = 'open'; p.tilt = 0.022 * w; p.tsy = 1.02 + 0.01 * w; p.hd = 0.02 * w; return p; },
  angkatb: (c) => {   // both arms straight up, holding a board over the head (the fourth official), a small proud bounce
    const p = idle(c), e = backOut(c.lf / 8), w = Math.sin(c.f * 0.12 + c.s); p.aR = blendArm(p.aR, [2.68, 0.2, 0], e); p.aL = blendArm(p.aL, [2.68, 0.2, 0], e); p.hL = p.hR = 'grip'; p.sh = 0.02 * e; p.tsy = 1.02; p.y = 0.006 * Math.abs(w); p.tilt = 0.012 * w; p.lookY = 0.004; return p; },
  lemes: (c) => {   // out of energy: the cheek sinks into the fist, the other arm lies on the desk, slow nods
    const p = idle(c), e = sm(c.lf / 10), n = Math.pow(pos(Math.sin(c.f * 0.06 + c.s)), 6); p.aR = blendArm(p.aR, armIK(0.232, SK.NECK + 0.1 - 0.012 * n, -1), e); p.hR = 'fist'; p.aL = blendArm(p.aL, armIK(0.05, 0.13, 1), e); p.hL = 'flat'; p.tilt = -0.12 * e; p.hd = (-0.16 - 0.06 * n) * e; p.hy = (-0.02 - 0.014 * n) * e; p.sh = -0.012 * e; p.lookY = -0.01 * e; p.brow = -0.004; return p; },
  mohon: (c) => {   // please, please: both palms together in front of the mouth, shaking
    const p = idle(c), e = backOut(c.lf / 7), q = Math.sin(c.f * 0.8), sk = siku(0.252, 0.232 + 0.006 * q, 0.02, 0.362 + 0.012 * q), A = c.view === 'side' ? armIK(0.022, 0.4 + 0.012 * q, 1) : sk.a; if (c.view !== 'side') { p.uvR = [lerp(1, sk.uv[0], e), lerp(1, sk.uv[1], e)]; p.uvL = p.uvR; } p.aR = blendArm(p.aR, A, e); p.aL = blendArm(p.aL, A, e); p.hL = p.hR = 'palm'; const r = -(p.aR[0] + p.aR[1]) + Math.PI - 0.16; p.aR[2] = r; p.aL[2] = -(p.aL[0] + p.aL[1]) + Math.PI - 0.16; p.hy = -0.012 * e; p.hd = 0.03 * q; p.lookY = 0.008; return p; },
  pipi: (c) => {   // oh no: both palms pressed on the cheeks, in front of the head, the head trembling (posters, big shocks); pointUp 0..1 = how high the hands sit
    const p = idle(c), e = backOut(c.lf / 6), q = Math.sin(c.f * 1.2), sk = siku(0.335, 0.335, 0.222, 0.575 + 0.03 * c.pointUp + 0.003 * q); p.uvR = [lerp(1, sk.uv[0], e), lerp(1, sk.uv[1], e)]; p.uvL = p.uvR; p.aR = blendArm(p.aR, sk.a, e); p.aL = blendArm(p.aL, sk.a, e); p.hL = p.hR = 'open'; p.aR[2] = -(p.aR[0] + p.aR[1]) + Math.PI + 0.12; p.aL[2] = p.aR[2]; p.hd = 0.02 * q; p.hy = 0.01 * e; p.brow = 0.024; p.tsy = 1.02; return p; },
  kasmaran: (c) => {   // smitten: both palms on the cheeks, head and body swaying slowly, feet dangling (floating on a nice smell); keeps the arms out of the neighbours' faces
    const p = idle(c), e = Math.min(1, backOut(c.lf / 8)), q = Math.sin(c.t * 4.6 + c.s), sk = siku(0.325, 0.29, 0.222, 0.505); p.uvR = [lerp(1, sk.uv[0], e), lerp(1, sk.uv[1], e)]; p.uvL = p.uvR; p.aR = blendArm(p.aR, sk.a, e); p.aL = blendArm(p.aL, sk.a, e); p.hL = p.hR = 'open'; p.aR[2] = lerp(p.aR[2], -(sk.a[0] + sk.a[1]) + Math.PI + 0.12, e); p.aL[2] = p.aR[2];
    p.hd = 0.05 * q * e; p.tilt = 0.035 * q * e; p.brow = 0.016 * e; p.lL = [0.1 + 0.07 * q * e, -0.34 * e, 0, 0]; p.lR = [0.1 - 0.07 * q * e, -0.5 * e, 0, 0]; return p; },
  pencet: (c) => {   // the car key held out: the arm forward and up, a small press on every beat
    const p = idle(c), e = backOut(c.lf / 7), n = Math.pow(pos(Math.sin(c.f * 0.4 + c.s)), 6); p.aR = blendArm(p.aR, c.view === 'side' ? [1.72 + 0.06 * n, 0.12, 0] : [1.35, 1.0 + 0.1 * n, 0], e); p.hR = 'fist'; p.aL = blendArm(p.aL, HIP_HAND, e); p.tilt = -0.02 * e; p.hd = -0.03 + 0.03 * n; return p; },
  pegangdua: (c) => {   // both hands grabbing the edges of something in front (a monitor), shaking it
    const p = idle(c), e = backOut(c.lf / 5), q = Math.sin(c.f * 1.1); p.aR = blendArm(p.aR, armIK(0.33, 0.23 + 0.008 * q, 1), e); p.aL = blendArm(p.aL, armIK(0.33, 0.23 - 0.008 * q, 1), e); p.hL = p.hR = 'grip'; p.x = 0.007 * q; p.hd = 0.025 * q; p.hy = -0.01; p.sh = 0.012; return p; },
  tepokp: (c) => {   // laughing and slapping the own thigh, the other hand holding the belly
    const p = idle(c), q = c.f * 0.62 + c.s * 5, b = Math.abs(Math.sin(q)), s = pos(Math.sin(q * 0.5)); p.aR = armIK(0.27, 0.02 + 0.2 * s, 1); p.hR = 'open'; p.aL = armIK(0.03, 0.12, 1); p.hL = 'open'; p.y = 0.004 * b; p.sh = 0.016 * b; p.tsy = 1 - 0.014 * b; p.tilt = 0.05 * Math.sin(q * 0.25); p.hd = 0.09 * Math.sin(q * 0.5); p.hy = -0.008 * b; p.lookY = 0.006 * b; return p; },
  nyetir: (c) => {   // hands on a steering wheel in front of the chest (front view), small corrections
    const p = idle(c), w = Math.sin(c.f * 0.12 + c.s); p.aR = armIK(0.13, 0.2 + 0.014 * w, 1); p.aL = armIK(0.13, 0.2 - 0.014 * w, 1); p.hL = p.hR = 'grip'; p.tilt = 0.012 * w; p.y = 0.004 * Math.abs(Math.sin(c.f * 0.9)); return p; },
  jinjit: (c) => {   // tiptoe: high slow knees, elbows up, hands dangling (side view: the sneaking walk of a cartoon)
    const p = walk(c, 0.95, c.pace * 0.6), ph = TAU * c.pace * 0.6 * c.t + c.s * 2; if (c.view === 'side') { p.aR = [0.85 + 0.16 * Math.sin(ph), 1.05, -1.3]; p.aL = [0.7 - 0.16 * Math.sin(ph), 1.15, -1.3]; p.lean = 0.16; } else { p.aR = [0.75, 1.2, -1.0]; p.aL = [0.75, 1.2, -1.0]; } p.hL = p.hR = 'open'; if (c.prop) p.hR = 'fist'; p.y = 0.02 * Math.abs(Math.sin(ph)); p.hd = -0.05; return p; },
  guling: (c) => {   // rolling on the grass, holding the shin (use with roll): curled up, both hands down on the near leg
    const p = idle(c), q = Math.sin(c.f * 0.5 + c.s); p.lR = [1.35 + 0.08 * q, -1.6, 0, 0]; p.lL = [0.85 - 0.06 * q, -1.25, 0, 0]; p.aR = c.view === 'side' ? armIK(0.3, 0.02, -1, 'side') : armIK(0.2, 0.02, 1); p.aL = c.view === 'side' ? armIK(0.27, 0.0, -1, 'side') : armIK(0.1, 0.02, 1); p.hL = p.hR = 'fist'; p.lean = 0.22; p.hd = -0.12 + 0.1 * q; return p; },
  // ---- SEKUT (2026-12-23, Bedul ketemu mantan di podcast warung kopi) ----
  dompet: (c) => {   // both hands hold something open in front of the belly (prop skDompet / skKado); pointUp 0..1 = how high; swing = shaking it empty
    const p = idle(c), e = backOut(c.lf / 7), k = c.pointUp, q = Math.sin(c.f * 0.16 + c.s), a = armIK(0.142, lerp(0.175, 0.4, k) + 0.004 * q, 1); a[2] = -Math.PI + 0.5 - a[0] - a[1]; p.aR = blendArm(p.aR, a, e); p.aL = blendArm(p.aL, a, e); p.hR = p.hL = 'grip'; p.lookY = -0.02 * (1 - k) * e; p.hy = -0.012 * (1 - k) * e; p.hd *= 0.5; p.tilt *= 0.5; return p; },
  seruput: (c) => {   // the glass in the right hand (prop skKopi): pointUp 0 = held at the chest .. 1 = at the lips, head tipped back a little
    const p = idle(c), e = sm(c.lf / 6), k = sm(c.pointUp), side = c.view === 'side', sk = siku(lerp(0.268, 0.262, k), lerp(0.235, 0.335, k), lerp(0.1, 0.03, k), lerp(0.262, 0.485, k)), a = side ? armIK(lerp(0.31, 0.262, k), lerp(0.3, 0.512, k), -1, 'side') : sk.a; if (!side) p.uvR = [lerp(1, sk.uv[0], e), lerp(1, sk.uv[1], e)]; p.aR = blendArm(p.aR, a, e); p.hR = 'grip'; p.swing = (side ? 0.55 : 0.12) * k; p.hd = (side ? -0.1 : -0.03) * k * e; p.lookY = 0.008 * k; p.aL = blendArm(p.aL, side ? [0.55, 0.62, 0] : armIK(0.07, 0.16, 1), e); p.hL = 'flat'; return p; },
  keselek: (c) => {   // something went down the wrong way: both hands at the throat, stiff, trembling, the head pushed up; pointUp = strength 0..1
    const p = idle(c), e = backOut(c.lf / 5), k = c.pointUp || 1, q = Math.sin(c.f * 2.1) * k, side = c.view === 'side', sR = siku(0.262, 0.27 + 0.006 * q, 0.05, 0.415), sL = siku(0.255, 0.262 - 0.006 * q, 0.036, 0.392); if (!side) { p.uvR = [lerp(1, sR.uv[0], e), lerp(1, sR.uv[1], e)]; p.uvL = [lerp(1, sL.uv[0], e), lerp(1, sL.uv[1], e)]; } p.aR = blendArm(p.aR, side ? armIK(0.13, 0.43, -1, 'side') : sR.a, e); p.aL = blendArm(p.aL, side ? armIK(0.1, 0.415, -1, 'side') : sL.a, e); p.hR = p.hL = 'fist'; p.x = 0.008 * q; p.hd = 0.022 * q; p.hy = 0.016 * e; p.sh = 0.02 * e; p.tsy = 1 + 0.02 * e; p.brow = 0.014; return p; },
  batuk: (c) => {   // coughing: pointUp 1 = the whole body thrown forward, 0 = the breath between two coughs; the fist in front of the chest
    const p = idle(c), k = c.pointUp, side = c.view === 'side', j = Math.sin(c.f * 2.3) * k; p.aR = side ? armIK(0.2, lerp(0.36, 0.26, k), -1, 'side') : armIK(0.12, lerp(0.3, 0.22, k), 1); p.aL = side ? armIK(0.06, 0.15, -1, 'side') : armIK(0.02, 0.15, 1); p.hR = 'fist'; p.hL = 'flat'; p.lean = side ? lerp(-0.1, 0.24, k) : 0; p.hd = side ? lerp(-0.08, 0.16, k) + 0.01 * j : 0.03 * j; p.hy = lerp(0.012, -0.05, k); p.lookY = lerp(0.012, -0.03, k); p.sh = 0.018 * k; p.tsy = 1 - 0.03 * k; p.brow = 0.014; return p; },
  tameng: (c) => {   // a tray held up in front of the face as a shield (prop skNampan), the other hand calm on the lap; pointUp 0..1 = lifted
    const p = idle(c), k = backOut(c.pointUp), side = c.view === 'side'; p.aR = side ? armIK(lerp(0.2, 0.335, k), lerp(0.12, 0.5, k), -1, 'side') : armIK(lerp(0.2, 0.16, k), lerp(0.1, 0.46, k), -1); p.hR = 'grip'; p.aL = side ? [0.42, 0.7, 0] : armIK(0.05, 0.1, 1); p.hL = 'flat'; p.hd = -0.03 * k; p.lean = side ? -0.05 * k : 0; return p; },
  // ---- MANGAH (2026-12-25) ----
  gemes: (c) => {   // "gemes": the screen-left arm goes out to a neighbour's cheek and pinches it (raih = [outward x, y] of the fingertips from the hips; pointUp 0..1 = how far), trembling with joy, the other fist at the chest
    const p = idle(c), k = sm(c.pointUp), q = Math.sin(c.f * 1.7) * k, T = 0.075 * k, [rx, ry] = c.raih ?? [0.5, 0.6], X = -lerp(0.2, rx, k), Y = lerp(0.2, ry, k) + 0.004 * q, cx = X * Math.cos(T) + Y * Math.sin(T), cy = -X * Math.sin(T) + Y * Math.cos(T), d = Math.hypot(-cx - SK.SX, cy - SK.SY), st = Math.max(1, (d - 0.05) / (SK.UA + SK.FA) * 1.03), g0 = Math.max(0.06, d - 0.062) / Math.max(d, 1e-3), [a, b] = ik(SK.SX + (-cx - SK.SX) * g0, SK.SY + (cy - SK.SY) * g0, SK.SX, SK.SY, SK.UA * st, SK.FA * st, -1);
    p.aL = [a, b, Math.atan2(-cx - SK.SX, -(cy - SK.SY)) - a - b]; p.stL = st; p.hL = 'cubit'; p.aR = blendArm(p.aR, armIK(0.085, 0.235 + 0.006 * q, 1), k); p.hR = 'fist'; p.tilt = T; p.x = 0; p.sh = 0.016 * k; p.hd = 0.045 * k + 0.014 * q; p.hy = -0.004; p.look = -0.8 * k; p.turn = -0.5 * k; return p; },
  nelpon: (c) => {   // the telephone of thumb and little finger at the ear and the mouth
    const p = idle(c), e = backOut(c.lf / 7), q = Math.sin(c.f * 0.33 + c.s), sk = siku(0.352, 0.36, 0.272, 0.607 + 0.004 * q); p.uvR = [lerp(1, sk.uv[0], e), lerp(1, sk.uv[1], e)]; p.aR = blendArm(p.aR, sk.a, e); p.aR[2] = lerp(0, 1.5 * Math.PI - 0.12 - sk.a[0] - sk.a[1], Math.min(1, e)); p.hR = 'telp'; p.aL = blendArm(p.aL, armIK(0.255, 0.014, 1), e); p.aL[2] = -0.5 * e; p.hL = 'flat'; p.hd = -0.045 * e + 0.018 * q; p.tilt = 0; p.x = 0; return p; },
  pegangtopi: (c) => {   // both hands at the cap / the hair, elbows out, settling it (pointUp 0..1 = pulled down over the brows)
    const p = idle(c), e = backOut(c.lf / 7), q = Math.sin(c.f * 0.4 + c.s), k = c.pointUp, sk = siku(0.415, 0.585, 0.268, 0.86 - 0.02 * k + 0.004 * q); p.uvR = [lerp(1, sk.uv[0], e), lerp(1, sk.uv[1], e)]; p.uvL = p.uvR; p.aR = blendArm(p.aR, sk.a, e); p.aL = blendArm(p.aL, sk.a, e); p.aR[2] = lerp(0, Math.PI + 0.62 - sk.a[0] - sk.a[1], Math.min(1, e)); p.aL[2] = p.aR[2]; p.hL = p.hR = 'open'; p.hat = -0.012 * k * e; p.hd = 0.02 * q; p.tilt = 0; p.x = 0; return p; },
  ngendap: (c) => {   // the mime of sneaking past: both fists at the chest, tiny alternating steps of the hands, shoulders up, eyes to both sides
    const p = idle(c), e = backOut(c.lf / 7), q = Math.sin(c.f * 0.3 + c.s), n = Math.sin(c.f * 0.11 + c.s), R = siku(0.285, 0.21, 0.1, 0.285 + 0.026 * q), L = siku(0.285, 0.21, 0.1, 0.285 - 0.026 * q); p.uvR = [lerp(1, R.uv[0], e), lerp(1, R.uv[1], e)]; p.uvL = [lerp(1, L.uv[0], e), lerp(1, L.uv[1], e)]; p.aR = blendArm(p.aR, R.a, e); p.aL = blendArm(p.aL, L.a, e); p.hL = p.hR = 'fist'; p.sh = 0.022 * e; p.hy = -0.014 * e; p.tilt = 0.045 * q * e; p.x = 0.01 * q * e; p.hd = -0.04 * q * e; p.look = cl(n * 2.4, -1, 1); p.turn = 0.4 * cl(n * 2.4, -1, 1); return p; },
  ngeden: (c) => {   // straining: fists clenched beside the hips, elbows out, shoulders up, the whole body shaking; pointUp 0..1 = how hard
    const p = idle(c), k = sm(c.pointUp), q = Math.sin(c.f * 2.35), r = Math.sin(c.f * 1.9 + 1), sk = siku(lerp(0.25, 0.318, k), lerp(0.18, 0.235, k), lerp(0.215, 0.212, k), lerp(0.03, 0.085, k) + 0.004 * r * k); p.aL = p.aR = sk.a; p.uvL = p.uvR = sk.uv; p.hL = p.hR = 'fist'; p.sh = 0.03 * k; p.x = 0.006 * q * k; p.y = 0.004 * Math.abs(r) * k; p.tsy = 1 - 0.022 * k + 0.008 * q * k; p.hy = -0.008 * k; p.hd = 0.016 * r * k; p.tilt = 0.008 * q * k; p.lookY = -0.006 * k; p.look = 0; p.turn = 0; p.blink = false; return p; },
  gigit: (c) => {   // the pin of a grenade between the teeth (prop gmGranatP -> gmGranat, tempel.pin): pointUp 0 = at the mouth .. 1 = pulled away to the side
    const p = idle(c), k = backOut(c.pointUp), q = Math.sin(c.f * 1.8) * (1 - cl(c.pointUp)), sk = siku(lerp(0.292, 0.4, k), lerp(0.335, 0.4, k), lerp(0.055, 0.345, k), lerp(0.555, 0.6, k) + 0.003 * q); p.aR = sk.a; p.uvR = sk.uv; p.hR = 'grip'; p.aL = HIP_HAND; p.hd = lerp(0.02 * q, 0.09, k); p.hy = 0.004; p.tilt = 0.03 * k; p.sh = 0.012; p.look = 0; p.turn = -0.12 * k; p.blink = false; return p; },
  teh: (c) => {   // the slow strut of a gang boss with a cup and saucer (prop gmTeh) held at the chest: long weight shifts, the coat swings
    const pc = c.pace * 0.5, p = walk(c, 0.92, pc), ph = TAU * pc * c.t + c.s * 2, side = c.view === 'side', sk = siku(0.272, 0.2, 0.118, 0.262); if (!side) p.uvR = sk.uv; p.aR = side ? armIK(0.2, 0.27, -1, 'side') : sk.a; p.hR = 'grip'; p.aL = side ? p.aL : [0.3 + 0.12 * Math.sin(ph), 0.3 + 0.14 * Math.sin(ph + 0.4), 0]; p.tilt = -0.045 * Math.sin(ph); p.x = 0.024 * Math.sin(ph); p.hd = 0.05 * Math.sin(ph - 0.5); p.swing = 0.05 * Math.sin(ph); p.look = 0; p.turn = 0; p.lookY = -0.004; return p; },
  lempar: (c) => {   // throwing over the table: pointUp 0 = wound up over the head .. 1 = let go, the arm straight ahead
    const p = idle(c), k = sm(c.pointUp), side = c.view === 'side'; p.aR = side ? [lerp(3.25, 1.5, k), lerp(0.5, 0.05, k), 0] : [lerp(2.9, 1.2, k), lerp(0.4, 0.2, k), 0]; p.hR = k > 0.4 ? 'open' : 'fist'; p.aL = side ? [lerp(0.9, -0.5, k), 0.5, 0] : HIP_HAND; p.hL = 'fist'; p.lean = side ? lerp(-0.22, 0.2, k) : 0; p.hd = side ? lerp(-0.08, 0.04, k) : 0; p.tsy = 1.02; p.brow = 0.008; return p; },
  // ---- HAJI BOLOT HD ----
  serut: (c) => {   // pulling the drawstring of a hood (hat hoodHD, PersonP.tudung): both fists outward; with a mic in one hand the other fist pulls both cords down. pointUp 0..1 = how far
    const p = idle(c), k = backOut(c.pointUp), j = 0.003 * Math.sin(c.f * 1.3) * cl(c.pointUp), q = c.satu ? siku(lerp(0.27, 0.32, k), lerp(0.19, 0.14, k), lerp(0.02, 0.05, k), lerp(0.27, 0.095, k) + j) : siku(lerp(0.28, 0.345, k), lerp(0.19, 0.185, k), lerp(0.062, 0.158, k), lerp(0.262, 0.085, k) + j);
    p.aL = p.aR = q.a; p.uvL = p.uvR = q.uv; p.hL = p.hR = 'fist'; p.sh = 0.018 * cl(c.pointUp); p.hd = 0.012 * Math.sin(c.f * 0.9) * cl(c.pointUp); p.tilt = 0; return p; },
  denger: (c) => {   // hard of hearing: the hand cupped behind the ear, the whole body leaning toward the sound
    const p = idle(c), e = backOut(c.lf / 8), w = Math.sin(c.f * 0.12 + c.s); if (c.view === 'side') { p.aR = blendArm(p.aR, armIK(-0.02, SK.NECK + SK.HC + 0.01, 1, 'side'), e); p.hR = 'open'; p.lean = 0.2 * e; p.hd = -0.05; return p; }
    const q = siku(0.375, 0.43, 0.3, SK.NECK + SK.HC - 0.03 + 0.004 * w); p.aR = blendArm(p.aR, [q.a[0], q.a[1], 0.25], e); p.uvR = q.uv; p.hR = 'open'; p.aL = HIP_HAND; p.tilt = (-0.1 + 0.012 * w) * e; p.hd = -0.07 * e; p.brow = 0.008; p.y = 0.006 * w; return p; },
  silat: (c) => {   // martial-arts drill: a snappy pose every 14 frames (low stance + side palm, knee up + high guard, the mirror of both)
    const p = idle(c), B = 14, i = Math.floor(c.lf / B), t = backOut((c.lf - i * B) / 5), W: Leg = [0.98, -0.98, 0, 0];
    const P: {l: Arm; r: Arm; ll: Leg; lr: Leg; t: number; y: number}[] = [{l: [0.62, 1.5, 0], r: [1.52, 0.04, 0.3], ll: W, lr: W, t: -0.06, y: 0}, {l: [1.15, 1.35, 0], r: [2.5, 0.35, 0], ll: [0.06, 0, 0, 0], lr: [1.15, -1.75, 0.2, 0], t: 0.05, y: 0.03}, {l: [1.52, 0.04, 0.3], r: [0.62, 1.5, 0], ll: W, lr: W, t: 0.06, y: 0}, {l: [2.5, 0.35, 0], r: [1.15, 1.35, 0], ll: [1.15, -1.75, 0.2, 0], lr: [0.06, 0, 0, 0], t: -0.05, y: 0.03}];
    const a = P[(i + 3) % 4], b = P[i % 4], ll = (x: Leg, y: Leg): Leg => x.map((v, n) => lerp(v, y[n], t)) as Leg; p.aL = blendArm(a.l, b.l, t); p.aR = blendArm(a.r, b.r, t); p.lL = ll(a.ll, b.ll); p.lR = ll(a.lr, b.lr); p.tilt = lerp(a.t, b.t, t); p.y = lerp(a.y, b.y, t); p.hL = i % 2 ? 'flat' : i % 4 === 0 ? 'fist' : 'palm'; p.hR = i % 2 ? 'flat' : i % 4 === 0 ? 'palm' : 'fist'; p.brow = -0.004; p.hd = -0.5 * p.tilt; p.look = 0; return p; },
  nguap: (c) => {   // a big yawn: the palm before the mouth, the other arm stretched to the sky, the head tipping back
    const p = idle(c), w = 0.5 + 0.5 * Math.sin(c.f * 0.09 + c.s), e = sm(c.lf / 8), q = siku(0.27, 0.36, 0.045, SK.NECK + SK.HC - 0.13 + 0.006 * w); p.aR = blendArm(p.aR, q.a, e); p.uvR = q.uv; p.hR = 'palm'; p.aL = blendArm(p.aL, [2.08 + 0.1 * w, 0.3, 0], e); p.hL = 'fist'; p.stL = 1.24; p.tsy = 1.0 + 0.03 * w; p.lookY = 0.016 * w; p.hd = 0.07 + 0.03 * w; p.brow = 0.012 * w; return p; },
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
/** HAJI BOLOT HD: where a hand is in the torso frame (front view) */
export const tanganDi = (p: Pose, s: 1 | -1): [number, number] => { const a = s > 0 ? p.aR : p.aL, uv = (s > 0 ? p.uvR : p.uvL) ?? [1, 1], st = s > 0 ? p.stR : p.stL, U = SK.UA * st * uv[0], F = SK.FA * st * uv[1]; return [s * (SK.SX + Math.sin(a[0]) * U + Math.sin(a[0] + a[1]) * F), SK.SY * p.tsy + p.sh - Math.cos(a[0]) * U - Math.cos(a[0] + a[1]) * F]; };
/** the two cords of the hood: eyelet n, free end e (hanging, or in the pulling fist), angle and length */
export const taliDi = (p: Pose, c: PersonP, f: number): {n: [number, number]; e: [number, number]; r: number; L: number; kepal: boolean}[] => ([-1, 1] as const).map((s) => { const hs: 1 | -1 | 0 = c.act === 'serut' ? (c.mic ? (c.mic === 'L' ? 1 : -1) : s) : 0, n: [number, number] = [s * 0.05, 0.392 + p.hy], q: [number, number] = [s * 0.06 + 0.006 * Math.sin(f * 0.11 + s), 0.262 + p.hy], h = hs ? tanganDi(p, hs) : q, k = hs ? cl((typeof c.pointUp === 'number' ? c.pointUp : 1) * 4) : 0, e: [number, number] = [lerp(q[0], h[0], k), lerp(q[1], h[1], k)], dx = e[0] - n[0], dy = e[1] - n[1]; return {n, e, r: Math.atan2(dx, -dy), L: Math.hypot(dx, dy), kepal: k > 0.5}; });
/** SUAP (front view): the hand on screen-right carries the plate (fingers under it, thumb on the rim), the hand on screen-left = his own right hand takes the spoon plate -> mouth -> plate;
 *  the elbows stay out at their own sides, the arms never cross, the bowl of the spoon really lands in the mouth. Phase = pointUp 0..1 from the story (0 / not set = a loop of 2.1 s):
 *  0-.2 scoop, .22-.42 lift (mouth opens at .3), .46-.57 spoon in the closed mouth, .57-.84 spoon back down, .57-1 chewing. pointUp 1..2 = stopped at phase pointUp - 1 with the face of the story (startled in the middle of a bite; lf = frames since then) */
const SUAP = {x: -0.004, y: 0.238, k: 0.88, L: 0.114, cubit: 0.067};
const kunciS = (u: number, K: number[][]) => { let i = 0; while (i < K.length - 2 && u >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = sm((u - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };
function applySuap(p: Pose, c: PersonP, f: number, s: number) {
  const L = LOOKS[c.who], hk = L.headK ?? 1, pu = typeof c.pointUp === 'number' ? c.pointUp : 0, henti = pu >= 1, u = pu > 0 ? pu % 1 : (f / 64 + hash(s)) % 1, jalan = !c.talk && !henti;
  const m = sm((u - 0.2) / 0.16) * (1 - sm((u - 0.57) / 0.16)) * (henti ? 1 - sm((c.lf ?? 99) / 5) : 1), kunyah = jalan && (u >= 0.575 || u < 0.1);
  p.turn = lerp(p.turn, -0.1, 0.75 * m); p.look = lerp(p.look, -0.4, 0.9 * m); p.hd = lerp(p.hd, 0.045, 0.75 * m); p.hy -= 0.014 * m;
  if (kunyah) { p.hy += 0.0035 * Math.sin(f * 0.62); p.hd += 0.012 * Math.sin(f * 0.31); }
  if (jalan) { if (u >= 0.3 && u < 0.455) { p.wajah = 'mangap'; p.vis = u < 0.335 ? 'M' : 'A'; } else if (u >= 0.455 && u < 0.575) { p.wajah = 'emut'; p.vis = 'M'; } else if (kunyah) { p.wajah = u >= 0.575 && u < 0.8 ? 'kunyah' : 'kunyahW'; p.vis = (['M', 'E', 'A', 'E'] as const)[Math.floor(f / 4) % 4]; } }
  if (p.wajah) p.expr = p.wajah;
  const nY = SK.NECK * p.tsy + p.sh * 0.6 + p.hy, ax = (0.16 * p.turn + 0.016 * p.look) * hk, ay = (SK.HC + p.lookY - 0.112) * hk, C = Math.cos(p.hd), D = Math.sin(p.hd), mx = ax * C - ay * D, my = nY + ax * D + ay * C;   // where the mouth is
  const X = SUAP.x, Y = SUAP.y + p.sh * 0.5 + 0.0025 * Math.sin(f * 0.11 + s), R = [X - 0.052, Y + 0.088, -0.42, -0.1, 0.325, 0.272], M = [mx + 0.012, my - 0.004, 0.3, 0.6, 0.31, 0.342];
  // bowl of the spoon x, y, angle of the spoon, direction of the hand, elbow (outward, up)
  const q = kunciS(u, [[0, ...R], [0.07, X - 0.062, Y + 0.042, -0.74, -0.3, 0.325, 0.262], [0.15, X - 0.02, Y + 0.05, -0.3, -0.06, 0.322, 0.268], [0.22, X - 0.018, Y + 0.106, 0.06, 0.2, 0.322, 0.285], [0.42, mx - 0.016, my - 0.014, 0.36, 0.62, 0.313, 0.342], [0.47, ...M], [0.565, ...M], [0.64, mx - 0.092, my - 0.06, 0.24, 0.5, 0.318, 0.334], [0.84, ...R], [1, ...R]]);
  q[0] -= 0.034 * Math.sin(Math.PI * cl((u - 0.22) / 0.2)) + 0.02 * Math.sin(Math.PI * cl((u - 0.64) / 0.2));
  const [bx, by, r, h, ex, ey] = q, gx = bx - SUAP.L * Math.cos(r), gy = by - SUAP.L * Math.sin(r), xl = L.jari ? 0.0115 : 0, wx = gx - SUAP.cubit * Math.cos(h) + xl * Math.sin(h), wy = gy - SUAP.cubit * Math.sin(h) - xl * Math.cos(h);
  const e = c.from && (c.k ?? 1) < 1 ? sm(c.k ?? 1) : 1, l = siku(ex, ey, -wx, wy); l.a[2] = -(h + Math.PI / 2) - l.a[0] - l.a[1]; p.aL = blendArm(p.aL, l.a, e); p.uvL = [lerp(1, l.uv[0], e), lerp(1, l.uv[1], e)]; p.stL = 1; p.hL = L.jari ? 'cubit' : 'fist';
  const vx = X + 0.18, vy = Y - 0.027, hr = 3.3, a = siku(0.32, 0.245 + 0.3 * (Y - SUAP.y), vx, vy); a.a[2] = hr + Math.PI / 2 - a.a[0] - a.a[1]; p.aR = blendArm(p.aR, a.a, e); p.uvR = [lerp(1, a.uv[0], e), lerp(1, a.uv[1], e)]; p.stR = 1; p.hR = L.jari ? 'sangga' : 'flat';
  p.sd = [gx, gy, r, u >= 0.12 && u < 0.455 ? 0 : u >= 0.455 && u < 0.575 ? 2 : 1]; p.pr = [X, Y, vx, vy, hr + Math.PI / 2];
}
export function computePose(c: PersonP, f: number, view: View, dir: number, cam?: THREE.Vector3): Pose {
  const L = LOOKS[c.who], s = c.seed ?? (c.who.length * 1.37 + c.p[0] * 3.1 + c.p[2] * 1.7);
  const ctx: Ctx = {f, t: f / 30, lf: c.lf ?? f, s, view, pace: c.pace ?? 1.45, dir, pointUp: typeof c.pointUp === 'number' ? c.pointUp : c.pointUp ? 1 : 0, scale: L.scale ?? 1, micL: c.mic === 'L' && !!L.limbs, satu: !!c.mic, who: c.topeng?.who ?? c.who, raih: c.raih, prop: c.prop};
  let p = ACTS[c.act ?? 'idle'](ctx); p.expr = c.expr ?? 'neutral';
  if (c.from && (c.k ?? 1) < 1) {
    const q = ACTS[c.from.act]({...ctx, lf: 999}); q.expr = c.from.expr ?? p.expr;
    p = blend(q, p, sm(c.k ?? 1));
  }
  // SENTAUR v3: standing in side view (idle / jabat / gambreng) = legs apart; before, the near leg covered the far one and the toon stood on one leg
  if (view === 'side' && !c.sit && L.limbs && L.limbs.fa === FACE && (!c.act || c.act === 'idle' || c.act === 'jabat' || c.act === 'gambreng')) { p.lL = [0.21, -0.03, 0, 0]; p.lR = [-0.2, -0.03, 0, 0]; p.y -= 0.007; }
  if (c.talk) { p.vis = viseme(f, s); p.hd += 0.03 * Math.sin(f * 0.37 + s); p.hy += 0.005 * Math.abs(Math.sin(f * 0.5 + s)); p.brow += 0.012 * Math.pow(pos(Math.sin(f * 0.21 + s)), 3); }
  if (c.hold && cam) applyGrip(p, c, view, dir, cam, L.scale ?? 1);
  if (c.basket && !c.hold) applyCarry(p, c, view, L.scale ?? 1);
  if (c.sila) { p.lL = [1.42, -2.55, 0, 0]; p.lR = [1.42, -2.55, 0, 0]; }   // KAKATUA: folded legs (hidden under the lap card)
  // FIX 2026-12-15: side view = the body faces local +x, so the thighs go FORWARD (+x), shins hang down (were bent backwards through the chair back)
  // FIX 2026-12-18: this comment used to sit at the end of the line below and swallowed the front-view else branch
  // TENDEAN 2026-12-18: a driver (sit + inCar) stretches the legs forward into the footwell (no shins hanging through the car floor)
  if (c.sit) { if (c.inCar && view === 'side') { p.lL = [1.5, -0.3, 0.25, 0]; p.lR = [1.46, -0.25, 0.25, 0]; } else if (view === 'side') { p.lL = [1.45, -1.4, 0, 0]; p.lR = [1.4, -1.35, 0, 0]; } else { p.lL = [0.16, 0, 0, 0.82]; p.lR = [0.16, 0, 0, 0.82]; }
    // FACES: hips stay on the chair seat (0.5 m) with the short legs dangling, independent of leg length
    const dr = (l: Leg) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH; p.y += SEAT_HIP - Math.max(dr(p.lL), dr(p.lR)); }
  if (c.sit && c.sitX && c.flipF && view === 'front') { p.lL = c.sitX === 2 ? [1.95, -3.5, 0.0, 0.45] : [-1.0, 0.75, 0.0, 0.3]; }   // SENTAUR: the mirrored sitter crosses the other leg
  else if (c.sit && c.sitX && view !== 'side') { p.lR = c.sitX === 2 ? [1.95, -3.5, 0.0, 0.45] : [-1.0, 0.75, 0.0, 0.3]; }   // OBOR: crossed legs (front)
  if (c.axe && c.act !== 'nyender') { const sw = Math.sin(f * 0.42 + s); p.aR = view === 'side' ? [2.75 + 0.25 * sw, 0.5, 0] : [2.55 + 0.15 * sw, 0.45, 0]; p.hR = 'fist'; }   // MONYET: axe raised overhead
  if (c.obor && c.act !== 'peer' && c.act !== 'torch') { p.aR = view === 'side' ? [2.2, 0.35, 0] : [2.45, 0.32, 0]; p.hR = 'fist'; }   // OBOR: torch held up while walking etc.
  if (c.prop && (c.prop.startsWith('gm') || c.prop.startsWith('ba')) && (p.hR === 'open' || p.hR === 'flat')) p.hR = 'grip';   // MANGAH: a thing in the hand is held, it never floats under an open palm (shock, shrug with a dipper)
  if (c.mic) {   // OBOR: corded handheld mic under the chin; side view: the near arm holds it out in front of the mouth
    if (view === 'side') { p.aR = L.mikBH ? armIK(0.19, 0.345, -1, 'side') : armIK(0.2, 0.43, -1, 'side'); p.hR = 'fist'; }
    else if (L.hat === 'hoodHD') { const q = siku(0.315, 0.165, 0.072, 0.318); if (c.mic === 'L') { p.aL = q.a; p.uvL = q.uv; p.hL = 'fist'; } else { p.aR = q.a; p.uvR = q.uv; p.hR = 'fist'; } }   // HAJI BOLOT HD: the fist stays below the hem of the hood
    else { const a: Arm = c.mic === 'L' && L.limbs && L.limbs.fa === FACE ? MICA.a : L.mikBH ? armIK(0.088, 0.315, -1) : armIK(0.05, 0.4, -1); if (c.mic === 'L') { p.aL = a; p.hL = 'fist'; } else { p.aR = a; p.hR = 'fist'; } }
  }
  if (c.floor) {   // TENDEAN lesehan: thighs out (front) / forward (side), shins folded back under, hips low on the mat
    if (view === 'side') { p.lL = [1.5, -2.75, 0.3, 0]; p.lR = [1.42, -2.6, 0.3, 0]; } else { p.lL = [1.28, -2.45, 0.4, 0]; p.lR = [1.28, -2.45, 0.4, 0]; }
    const dr = (l: Leg) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH; p.y += (view === 'front' ? pinggulL(L) : FLOOR_HIP) - Math.max(dr(p.lL), dr(p.lR)); }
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
  if (c.act === 'suap' && view === 'front') applySuap(p, c, f, s);
  if (c.sweat) p.sweat = 1;
  return p;
}

const SEAT_HIP = 0.5;
const FLOOR_HIP = 0.17;   // TENDEAN lesehan   // chair seat (street.tsx: top at 0.47) + cushion of the body sack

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
const isFace = (k: string) => /^(head|eyes|brows|mouth|acc|skin.*fill)/.test(k);
const tintOf = (m: THREE.MeshBasicMaterial, k: string) => { const far = k.endsWith('#far'); if (isFace(k)) m.color.copy(WHITE).lerp(TINT, FACE_LIT).multiplyScalar(far ? 0.93 : 1); else m.color.copy(TINT).multiplyScalar(far ? FAR : 1); };
/** global light tint of all characters (mood: warm store -> blue night) */
export function setCharTint(c: THREE.Color) { TINT.copy(c); mats.forEach((m, k) => tintOf(m, k)); }
function mat(p: PartTex, far = false) {
  const k = p.key + (far ? '#far' : ''); let m = mats.get(k);
  if (!m) { m = new THREE.MeshBasicMaterial({map: p.tex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, toneMapped: !isFace(k)}); tintOf(m, k); mats.set(k, m); }   // FACES: toneMapped off -> no tone-map grey on white faces
  return m;
}
/** ROBOT: additive red halo around the glowing robot eyes (PersonP.robo); one material per opacity step */
const roboMats = new Map<number, THREE.MeshBasicMaterial>();
let roboT: THREE.Texture | null = null;
function roboGlow(k: number) {
  const q = Math.round(Math.min(1, k) * 10) / 10; let m = roboMats.get(q);
  if (!m) {
    if (!roboT) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; const v = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      v.addColorStop(0, 'rgba(255,90,70,1)'); v.addColorStop(0.35, 'rgba(255,40,30,.45)'); v.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); roboT = new THREE.CanvasTexture(c); }
    m = new THREE.MeshBasicMaterial({map: roboT, transparent: true, opacity: q, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}); roboMats.set(q, m);
  }
  return m;
}
/** BALI: the ribbon of a bendy arm: one strip of the straight arm picture laid along the sections; the buffers are reused, frame after frame */
const PITA_IDX = (n: number) => { const I: number[] = []; for (let i = 0; i < n; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); return I; };
const Pita: React.FC<{t: PartTex; J: Potong[]; z: number; far?: boolean; datar?: boolean}> = ({t, J, z, far, datar}) => {
  const g = React.useMemo(() => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(J.length * 6), 3)); q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(J.length * 4), 2)); q.setIndex(PITA_IDX(J.length - 1)); return q; }, [J.length]);
  const P = g.attributes.position as THREE.BufferAttribute, U = g.attributes.uv as THREE.BufferAttribute, a = t.ax, b = t.w - t.ax; J.forEach((j, i) => { const m = a * (j.km ?? 1), n = b * (j.kp ?? 1); const zz = datar ? 0 : j.z ?? 0; P.setXYZ(i * 2, j.x - j.nx * m, j.y - j.ny * m, zz); P.setXYZ(i * 2 + 1, j.x + j.nx * n, j.y + j.ny * n, zz); const v = 1 - (j.s + t.ay) / t.h; U.setXY(i * 2, 0, v); U.setXY(i * 2 + 1, 1, v); }); P.needsUpdate = true; U.needsUpdate = true;
  return <mesh geometry={g} material={mat(t, far)} position={[0, 0, z]} layers={NOINK} frustumCulled={false} />; };

const Part: React.FC<{p: PartTex; x?: number; y?: number; z?: number; sx?: number; sy?: number; far?: boolean}> = ({p, x = 0, y = 0, z = 0, sx = 1, sy = 1, far}) =>
  <mesh geometry={unit} material={mat(p, far)} position={[(p.w / 2 - p.ax) * sx + x, (p.ay - p.h / 2) * sy + y, z]} scale={[p.w * sx, p.h * sy, 1]} layers={NOINK} />;
const IF: React.FC<{t: InkFill; sy?: number; far?: boolean; z?: number}> = ({t, sy = 1, far, z = 0}) => <><Part p={t.ink} sy={sy} far={far} z={z} /><Part p={t.fill} sy={sy} far={far} z={z + 0.0015} /></>;

/** GITAR: strap, thumb behind the neck, the guitar itself (neck to the screen right) and the fingers over the neck. g = Pose.gt, n = wrist below the middle of the neck */
const Gitar: React.FC<{g: [number, number, number, number]; z: number; hd: boolean; jari: InkFill; jempol?: InkFill; n: number}> = ({g, z, hd, jari, jempol, n}) => (<>
  {hd && <Part p={strapTex()} z={z + 0.0038} />}
  <group position={[g[0], g[1], z]} rotation={[0, 0, g[2]]}>
    {jempol && <group position={[g[3], n, 0.0046]} rotation={[0, 0, Math.PI]}><IF t={jempol} /></group>}
    <Part p={guitarTex(hd)} sx={-1} z={0.0072} />
    <group position={[g[3], n, 0.0082]} rotation={[0, 0, Math.PI]}><IF t={jari} /></group>
  </group></>);

const ZT: Record<View, {lL: number; lR: number; body: number; aL: number; aR: number; head: number}> = {
  front: {lL: 0, lR: 0.0004, body: 0.012, aL: 0.02, aR: 0.026, head: 0.036},
  side: {lL: -0.009, lR: 0.004, body: 0.012, aL: -0.004, aR: 0.026, head: 0.036},
  back: {lL: 0, lR: 0.0004, body: 0.012, aL: 0.003, aR: 0.006, head: 0.036},
};

/** PEMAIN NYAMAR: acts whose right hand is drawn in front of the face / whose prop is drawn between both hands */
/** trophies carried between both hands (act 'piala' / 'pialas') */
export const PIALA = (k?: string) => k === 'piala' || k === 'rtPialaE';
export const DEPAN = new Set(['nelpon', 'pegangtopi', 'gigit', 'pipi', 'kasmaran', 'tunjuk', 'mohon', 'lepasbaju', 'pasangwig', 'tempel', 'lalat', 'sst', 'pluit', 'lup', 'popcorn', 'silau', 'seruput', 'keselek', 'nguap', 'kupas']), DUA = new Set(['lepasbaju', 'pasangwig', 'popcorn', 'tasdepan', 'dompet', 'gotong', 'pungut']);
export const Character: React.FC<{c: PersonP; f: number; cam: THREE.Vector3; vel?: THREE.Vector3 | null}> = ({c, f, cam, vel}) => {
  const L = LOOKS[c.who], S = (L.scale ?? 1) * (c.kecil ?? 1), hk = L.headK ?? 1, big = !!L.bigArms;
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]);
  // ---- view from motion relative to the camera: across = side view (facing the way it moves), toward = front, away = back
  let view: View = c.view && c.view !== 'auto' ? c.view : 'front', dir = c.dir ?? 1;
  if (c.face !== undefined && (!c.view || c.view === 'auto')) { const r = c.face - yaw, fx = Math.sin(r), fz = Math.cos(r); view = Math.abs(fx) > 0.6 ? 'side' : fz >= 0 ? 'front' : 'back'; if (c.dir === undefined) dir = fx >= 0 ? 1 : -1; }   // ROBOT: standing / seated facing a world yaw
  const sp = vel ? Math.hypot(vel.x, vel.z) : 0;
  if (vel && sp > 0.0015) {
    const vx = (vel.x * Math.cos(yaw) - vel.z * Math.sin(yaw)) / sp, vz = (vel.x * Math.sin(yaw) + vel.z * Math.cos(yaw)) / sp;
    if (!c.view || c.view === 'auto') view = Math.abs(vx) > 0.6 ? 'side' : vz >= 0 ? 'front' : 'back';
    if (c.dir === undefined) dir = vx >= 0 ? 1 : -1;
  }
  if (view !== 'side' && c.dir === undefined) dir = c.flipF && view === 'front' ? -1 : 1;
  const p = computePose(c, f, view, dir, cam);
  const side = view === 'side', back = view === 'back', sg = side ? 1 : -1, Z = (c.act === 'facepalm' || c.act === 'peluit' || c.act === 'toa' || c.act === 'toahd') && view !== 'back' ? {...ZT[view], aL: c.act === 'facepalm' ? 0.06 : ZT[view].aL, aR: 0.066} : ZT[view];   // USTADZ: hands over the face are drawn in front of the head
  const gt = !!c.guitar && c.act === 'gitaris' && view === 'front';   // BALAPAN v2: the guitar lies over the neck arm, the strumming arm lies over the guitar
  const gtr = !!c.guitar && !!p.gt && !side && !back;   // GITAR: fretting arm behind the guitar, strumming arm in front of it
  // ---- textures (cached)
  const lc = L.limbs, WL = !!L.jsy, celana = (WL || !!L.panjang) && !!lc?.shin && lc.shin !== FACE, sila = !!c.floor && !!L.sila && view === 'front' && !c.noLegs, thigh = celana ? wlLegTex(false, SK.T, lc!.thigh!, L.panjang) : L.jari && lc?.thigh ? (lc.thigh === FACE ? hdSkinTex('skT', SK.T) : hdLimbTex('T', SK.T, lc.thigh)) : lc?.thigh ? limbTex(lc.thigh === FACE ? 'skT' : 'jean', SK.T, undefined, lc.thigh) : L.legs ? limbTex('jean', SK.T, undefined, L.legs) : limbTex('leg', SK.T, undefined, L.limbCol), HF = !!L.jari, CR = !!L.cr, PT = CR || !!L.por, mirT = dir < 0, shin = celana ? wlLegTex(true, SK.S, lc!.shin!, L.panjang) : PT ? crShinTex(SK.S) : HF && lc?.shin === FACE ? hdSkinTex('skS', SK.S, lc.sock, L.sockY, L.second) : lc?.shin ? limbTex('skS', SK.S, undefined, lc.shin, lc.sock) : L.legs ? limbTex('jshin', SK.S, undefined, L.legs) : limbTex('shin', SK.S, undefined, L.limbCol),   /* SHAPE: tapered lower segments */ foot = L.sepatu && L.sepatu !== 'nike' ? hdShoeTex(side, L.sepatu, L.shoe ?? '#2a1d1a', L.shoeB ?? '#ffffff') : footTex(side ? 'side' : 'front', L.shoe ?? '#2a1d1a', L.outfit === 'dress');
  const bareA = lc?.fa === FACE, slv = lc && bareA && lc.ua !== FACE ? (WL ? wlSleeveTex(SK.UA, L.jsy!) : HF ? hdSleeveTex(SK.UA, lc.ua, L.lengan, L.hdBody === 'nyp') : sleeveTex(SK.UA, lc.ua)) : null, ua = PT ? null as never : L.lenganHB ? hbLimbTex('U', SK.UA, lc!.ua, L.lenganHB) : HF && lc ? (bareA ? hdSkinTex('skU', SK.UA) : hdLimbTex('U', SK.UA, lc.ua, undefined, !!L.knit)) : lc ? (bareA ? limbTex('skU', SK.UA, FACE, FACE) : limbTex('slU', SK.UA, FACE, lc.ua)) : limbTex(big ? 'bigU' : 'arm', SK.UA, FACE, big ? undefined : L.limbCol), fa = PT ? null as never : L.lenganHB ? hbLimbTex('F', SK.FA, lc!.fa, L.lenganHB, L.cuff) : HF && lc ? (bareA ? hdSkinTex('skF', SK.FA) : hdLimbTex('F', SK.FA, lc.fa, L.cuff, !!L.knit)) : lc ? limbTex(lc.fa === FACE ? 'skF' : 'slF', SK.FA, FACE, lc.fa) : limbTex(big ? 'bigF' : 'fore', SK.FA, FACE, big ? undefined : L.limbCol);
  const ex = EXPR[p.expr], eyeK = p.blink && ex.e !== 'closed' && ex.e !== 'happy' ? (ex.e === 'wink' ? 'wink' : 'blink') : ex.e;
  // ---- ground solve: the lower foot stays on the floor
  const drop = (l: Leg) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y;
  const torsoRot = -p.lean + p.tilt;
  const shinZ = lc?.thigh && lc?.shin && lc.thigh !== lc.shin ? -0.002 : 0;   // SENTAUR v3: bare shins come out from under the shorts (were in one plane with them: stripes at the knee)
  // BALI: a leg without a knee joint: the shoe first, the hem falls over it
  const tungkai = (l: Leg, s: number, x: number, z: number, far: boolean) => { const t = kakiTex(c.who, view, s < 0 ? -1 : 1, mirT), J = jalurKaki(x, s * l[0], s * l[1], SK.T * (1 - l[3]), SK.S), e = J[J.length - 1], zk = t.kulit ? 0 : 0.0036; return (<><group position={[e.x, e.y, z]} rotation={[0, 0, s * l[2]]}><IF t={foot} far={far} z={0.0002} /></group><Pita t={t.tinta} J={J} z={z + zk - 0.0004} far={far} /><Pita t={t.isi} J={J} z={z + zk + 0.0011} far={far} /></>); };
  const leg = (l: Leg, s: number, x: number, z: number, far: boolean) => L.lentur ? tungkai(l, s, x, z, far) : (
    <group position={[x, 0, z]} rotation={[0, 0, s * l[0]]}>
      <IF t={PT ? crLimbTex('T', SK.T, back ? 'polos' : (side ? !far : s < 0) !== (mirT && !side) ? 'crest' : CR ? 'tujuh' : 'polos', mirT) : thigh} sy={1 - l[3]} far={far} />
      <group position={[0, -SK.T * (1 - l[3]), 0]} rotation={[0, 0, s * l[1]]}>
        <IF t={shin} far={far} z={shinZ} />
        <group position={[0, -SK.S, 0]} rotation={[0, 0, -s * (l[0] + l[1]) + s * l[2]]}><IF t={CR ? nikeTex(side, side ? far : s < 0, mirT) : foot} far={far} z={0.0002} />{L.shine && <Part p={shineTex(side ? 'side' : 'front')} far={far} z={0.004} />}</group>
      </group>
    </group>);
  // BALI: the bendy arm (Look.lentur): same pose, same hand, no joints
  const lengan = (a: Arm, s: number, x: number, z: number, far: boolean, st: number, hand: HandK, watch: boolean, phone: boolean, mic: number, prop?: PropK, uv?: [number, number], held?: HeldK) => {
    const lt = lenturTex(c.who, side ? far !== mirT : (s > 0) !== (back || mirT), mirT), kiri = s < 0 || (side && far), q = susunLengan({a, s, x0: x, y0: SK.SY, st, uv, ua: SK.UA, fa: SK.FA, bahu: bahuL(c.who), side, geser: SK.SY * (p.tsy - 1) + p.sh, keluar: c.floor || c.sit ? 0 : bodyDims(L, 'front').wb / 2 + 0.034, t: side ? undefined : kiri ? p.tL : p.tR, putar: side ? undefined : kiri ? p.pL : p.pR, siku: side ? undefined : kiri ? p.eL : p.eR}), hm = !side && (s < 0) !== (hand === 'palm' || hand === 'petik_r1') ? -1 : 1, comp = -(torsoRot + s * q.tot), zb = back || side ? z - 0.0006 : Z.body - 0.0006;
    return (<>
      {([['U', q.U], ['F', q.F]] as const).map(([r, J]) => <React.Fragment key={r}><Pita t={lt[r].belakang} J={J} z={zb} far={far} datar />{!back && !side && <Pita t={lt[r].tinta} J={J} z={z} far={far} />}<Pita t={lt[r].kulit} J={J} z={z + 0.0015} far={far} />{lt[r].kain && <Pita t={lt[r].kain!} J={J} z={z + 0.0021} far={far} />}</React.Fragment>)}
      {q.tekuk > 0.02 && <group position={[q.e[0], q.e[1], z + (lt.panjang ? 0.0024 : 0.0018)]} rotation={[0, 0, q.bis]} ><group scale={[q.tekuk, q.tekuk, 1]}><Part p={lt.siku} far={far} /></group><Part p={lt.lipat} sx={q.rapat} sy={q.tekuk} far={far} /></group>}
      {L.banTF && (side ? far !== mirT : (s > 0) !== (back || mirT)) && (() => { const j = q.U.find((o) => o.s >= 0.108) ?? q.U[q.U.length - 1]; return <group position={[j.x, j.y, z + 0.0027]} rotation={[0, 0, Math.atan2(j.ny, j.nx)]}><Part p={banTex(0.0462, mirT)} far={far} /></group>; })()}
      {watch && <group position={[q.jam.x, q.jam.y, z + 0.0046 + MAJU]} rotation={[0, 0, q.jam.r]}><Part p={watchTex(true, L.wrist)} far={far} /></group>}
      <group position={[q.h[0], q.h[1], z + MAJU]} rotation={[0, 0, s * q.tot]}>
        {prop && <group rotation={[0, 0, comp + p.swing]}><Part p={propTex(prop)} z={prop === 'baKlp' ? -0.0012 : 0.0031} far={far} /></group>}
        {hand !== 'none' && <group scale={[hm, 1, 1]}><IF t={L.sarungT ? kiperTex(hand, L.accent) : hdHandTex(hand)} far={far} z={0.0034} /></group>}
        {held && <group rotation={[0, 0, comp]}><Part p={heldTex(held)} y={held === 'phone' ? 0.04 : 0.03} z={0.0032} far={far} /></group>}
        {phone && <group rotation={[0, 0, comp]}><Part p={phoneTex()} y={0.01} z={0.0014} far={far} /></group>}
        {mic !== 0 && <group rotation={[0, 0, comp + mic]}><Part p={micTex(true, !c.bantal, !!L.hd, L.mikMC)} z={0.046} /></group>}
      </group></>); };
  const arm = (a: Arm, s: number, x: number, z: number, far: boolean, st: number, hand: HandK, basket: boolean, watch = false, phone = false, bottle = 0, mic = 0, obor = false, axe = false, prop?: PropK, uv?: [number, number], cloth = false, held?: HeldK, ourW = false) => {
    if (L.lentur) return lengan(a, s, x, z, far, st, hand, watch, phone, mic, prop, uv, held);   // BALI
    const ht = HF ? hdHandTex(hand) : handTex(hand, big, FACE, lc?.hand, L.limbCol), hm = HF && !side && (s < 0) !== (hand === 'palm' || hand === 'petik_r1') ? -1 : 1, comp = -(torsoRot + s * (a[0] + a[1] + a[2])), mf = mic !== 0 && bareA && !side && !back, ma = MICA, uk = mf ? ma.uk : uv && !side ? uv[0] : 1, vk = mf ? ma.vk : uv && !side ? uv[1] : 1;   // SENTAUR mf: a bare mic arm (MICA): the forearm + hand lie in front of the sleeve, elbowTex hides the forearm's ink line inside the elbow
    const q = PT ? Math.max(1, Math.round(st * 8) / 8) : 1, uaT = PT ? crLimbTex('U', SK.UA * q) : ua, faT = PT ? hdSkinTex('skF', SK.FA * q) : fa, slF = PT ? crLimbTex('F', SK.FA * q) : null;   // CR7
    return (
      <group position={[x, SK.SY * p.tsy + p.sh, z]} rotation={[0, 0, s * a[0]]}>
        {(!mf || ma.hem < 1) && <IF t={uaT} sy={st * uk / q} far={far} />}{slv && <><Part p={slv.ink} sy={mf ? st * uk * ma.hem / 0.6 : st * uk} far={far} z={0.0018} /><Part p={slv.fill} sy={mf ? st * uk * ma.hem / 0.6 : st * uk} far={far} z={0.0021} /></>}
        {ourW && L.armband && <Part p={armbandTex(L.armband)} y={-SK.UA * st * uk * 0.5} far={far} z={0.0032} />}
        {mf && ma.hem < 1 && <Part p={elbowTex(SK.UA, ma.hem, FACE)} sy={st * uk} far={far} z={0.0034} />}
        {!!L.patch && s === -1 && <Part p={patchTex(1, L.patch)} sy={st} z={lc ? 0.0018 : 0.0011} far={far} />}
        {CR && (side ? far : (s > 0) !== (back || mirT)) && <Part p={crBandTex(mirT)} y={-0.112 * st} z={0.0023} far={far} />}
        <group position={[0, -SK.UA * st * uk, 0]} rotation={[0, 0, s * a[1]]}>
          <IF t={faT} sy={st * vk / q} far={far} z={mf ? 0.0026 : lc ? 0.0011 : 0} />
          {L.cuff && !L.hd && !L.jari && <Part p={cuffTex(L.cuff)} y={-SK.FA * st * vk * 0.93} far={far} z={0.0035} />}
          {ourW && L.watchCol && <Part p={watchColTex(L.watchCol)} y={-SK.FA * st * vk * (L.cuff ? 0.78 : 0.86)} far={far} z={0.004} />}
          {slF && <><Part p={slF.ink} sy={st * vk / q} z={0.0021} far={far} /><Part p={slF.fill} sy={st * vk / q} z={0.0036} far={far} />{CR && (side ? far : (s > 0) !== (back || mirT)) && <Part p={crTapeTex()} y={-SK.FA * st * vk + 0.024} z={0.0042} far={far} />}</>}
          {watch && <Part p={watchTex(!!lc, L.wrist)} y={-SK.FA * st * vk + (mf ? 0.062 : HF && !bareA ? 0.017 : lc ? 0.046 : 0.034)} z={mf ? 0.0048 : HF ? 0.0052 : lc ? 0.0033 : 0.0009} far={far} />}
          {!!L.patch && s === 1 && x >= 0 && <Part p={patchTex(0, L.patch)} z={lc ? 0.0036 : 0.0011} far={far} />}
          {bottle === 1 && <Part p={bottleTex(1)} x={0.028} y={-0.012} z={0.0013} far={far} />}
          <group position={[0, -SK.FA * st * vk, 0]} rotation={[0, 0, s * a[2]]}>
            {prop && <group rotation={[0, 0, comp + p.swing]}><Part p={propTex(prop)} z={0.0029} far={far} /></group>}
            {!mf && hand !== 'none' && (HF ? <group scale={[hm, 1, 1]}><IF t={ht} far={far} z={0.0032} /></group> : <IF t={ht} far={far} z={!lc ? 0.0004 : bareA ? 0.0014 : 0.0027} />)}
            {ourW && c.lemas && <group rotation={[0, 0, comp + p.swing]}><Part p={lemasTex(c.lemas.who, c.lemas.sway ?? 0, c.lemas.expr ?? 'sad', {kumis: c.lemas.kumis})} y={0.012} z={0.0028} /></group>}
            {held && <group rotation={[0, 0, comp]}><Part p={heldTex(held)} y={held === 'phone' ? 0.04 : held === 'whistle' || held === 'toa' ? 0 : 0.03} z={held === 'phone' || held === 'whistle' || held === 'toa' ? 0.003 : -0.0012} far={far} /></group>}
            {basket && <group rotation={[0, 0, comp + p.swing]}><Part p={basketTex()} z={-0.0012} far={far} /></group>}
            {cloth && L.held && <group rotation={[0, 0, comp + p.clothA]}><Part p={clothTex(L.held[0], L.held[1])} z={-0.0008} far={far} /></group>}
            {phone && <group rotation={[0, 0, comp]}><Part p={phoneTex()} y={0.01} z={0.0012} far={far} /></group>}
            {bottle === 2 && <group rotation={[0, 0, comp]}><Part p={bottleTex(2)} y={0.0} z={0.0012} far={far} /></group>}
            {mic !== 0 && <group rotation={[0, 0, comp + mic]}><Part p={L.mikBH ? mikBHTex(!c.bantal) : micTex(!!lc, !c.bantal, !!L.hd, L.mikMC)} z={0.046} /></group>}
            {obor && <group rotation={[0, 0, comp + (side ? 0.12 : 0.06)]}><Part p={oborTex(Math.floor(f / 2) % 3)} z={0.0014} far={far} /></group>}
            {axe && <Part p={axeTex()} z={-0.0012} far={far} />}
          </group>
        </group>
      </group>);
  };
  const micW = bareA && c.mic === 'L' && !side && !back;   // SENTAUR: the watch sits on the mic wrist (as in the clip)
  const shx = side ? [-0.025, 0.02] : [-SK.SX, SK.SX], hipx = side ? [-0.012, 0.012] : [-SK.HX, SK.HX];
  const turn = side ? 1.15 : p.turn, rx = SK.RX * hk, ry = SK.RY * hk;
  const hat = hatTex(c.who, view, c.tudung, mirT);
  // WANCOY MC: the whole head as one picture: a mask that is being peeled, or a cheek pulled like rubber
  const penuh = side || back ? null : c.topeng && c.topeng.k < 0.999 ? kupasTex(c.topeng.who, c.topeng.k, c.topeng.expr ?? 'happy', {kumis: c.topeng.kumis}, {who: c.who, expr: p.expr}) : (c.melar ?? 0) > 0.02 ? melarTex(c.who, c.melar!, p.expr, {kumis: c.tempel?.kumis}) : null;
  const drip = (f * 0.004) % 0.09;
  return (
    <group position={c.p} rotation={[0, yaw, 0]}>
      {!c.noLegs && <mesh geometry={blobGeo} material={blobMat} rotation={[-Math.PI / 2, 0, 0]} position={[-(c.lie ?? 0) * (c.lieDir ?? 1) * 0.74 * S, sila ? 0.012 : 0.006, 0]} scale={[((sila ? 0.43 : 0.27) + 0.6 * (c.lie ?? 0)) * S, ((sila ? 0.2 : 0.15) + 0.05 * (c.lie ?? 0)) * S, 1]} />}
      <group rotation={[0, 0, (c.lie ?? 0) * (c.lieDir ?? 1) * Math.PI / 2]} position={[0, (c.lie ?? 0) * (0.27 - (c.rebah ?? 0)) * S, 0]}><group scale={[dir * S / Math.sqrt(p.sq), S * p.sq, S]}>
        <group position={[0, hipY, 0]} rotation={[0, 0, -(c.roll ?? 0) * dir]}>
          {sila && adaKulit(L.sila) && <Part p={silaKulitTex(L.sila as 'txA')} x={0} y={FLOOR_HIP - hipY} z={Z.body + 0.003} />}
          {sila && <Part p={silaTex(L.sila!, L.pants!)} x={0} y={pinggulL(L) - hipY} z={lapBelakang(L) ? Z.body - 0.004 : Z.body + 0.0035} />}
          {!c.noLegs && !sila && leg(p.lL, sg, hipx[0], c.sit && c.sitX && c.flipF && view === 'front' ? Z.body + 0.004 : Z.lL, side)}
          {!c.noLegs && !sila && leg(p.lR, 1, hipx[1], c.sit && c.sitX && !side && !(c.flipF && view === 'front') ? Z.body + 0.004 : Z.lR, false)}
          {!!L.sarungHD && !c.noLegs && <Part p={sarungTex(L.sarungHD, side)} z={0.0098} />}
          {c.sila && !side && <Part p={lapTex(c.who)} y={0.035} z={Z.body + 0.004} sx={L.wide ?? 1} />}
          <group position={[p.x, 0, 0]} rotation={[0, 0, torsoRot]}>
            <Part p={bodyTex(c.who, view, dir < 0 && (!side || HURUF(L.hdBody)) && (!!L.num || !!L.hd), !!c.noLegs && !!L.phones && !!L.limbs)} z={Z.body} sy={p.tsy} />{!!L.rokGM && !c.noLegs && <Part p={rokTex(c.who, side)} z={Z.body + 0.0008} />}{L.hdBody === 'nyd' && <Part p={pinggangTex(c.who, view, dir < 0 && !side)} z={Z.body + 0.0006} sy={p.tsy} />}
            {c.over && <Part p={overTex(c.over)} y={1.06} z={0.03} />}
            {gt && <><Part p={gitarTali()} x={GTR.x} y={GTR.y} z={Z.body + 0.0004} /><group position={[GTR.x, GTR.y, 0]} rotation={[0, 0, GTR.a]}><Part p={gitarTangan('telapak')} x={fretR(f)} z={0.0182} /><Part p={guitarTex(true)} sx={-1} z={0.0186} /><Part p={gitarTangan('jari')} x={fretR(f)} z={0.019} /></group></>}
            {c.guitar && !gt && (side ? <group position={[-0.075, 0.2, Z.body - 0.006]} rotation={[0, 0, 1.15]}><Part p={guitarTex(!!L.hd)} /></group>
              : !back && <Gitar g={p.gt ?? [-0.04, 0.12, 0.593, 0.4]} z={Z.body} hd={!!L.hd} jari={HF ? hdHandTex('kunci') : handTex('fist', big, FACE, lc?.hand)} jempol={HF ? hdHandTex('jempol') : undefined} n={HF ? -0.058 : -0.012} />)}
            {arm(p.aL, sg, shx[0], ((c.act === 'serut' && c.mic !== 'L') || (L.hat === 'hoodHD' && c.mic === 'L') || c.act === 'pipi' || c.act === 'pegangtopi' || c.act === 'kasmaran' || c.act === 'piala' || c.act === 'lepasbaju' || c.act === 'pasangwig' || c.act === 'suap' || !!p.dpL) && !back ? 0.0505 : gt ? 0.0205 : gtr ? Z.body + 0.0112 : Z.aL, side, p.stL, p.hL, false, !!L.watch && !L.jamKanan && (micW || !(lc && c.mic === 'L')), false, 0, c.mic === 'L' && !side ? -0.3 : 0, false, false, c.propL, p.uvL, false, c.inHand?.l)}
            {c.bantal && c.bantal !== 'muka' && !back && <Part p={cushionTex(!!L.hd)} x={side ? 0.13 : 0.01} y={0.17} z={Z.body + 0.006} sx={side ? 0.6 : 1} />}{c.bantal === 'muka' && <Part p={cushionTex(true)} x={0.02} y={0.66} z={0.0445} />}
            {arm(p.aR, 1, shx[1], ((c.act === 'serut' && c.mic !== 'R') || (L.hat === 'hoodHD' && c.mic === 'R') || c.act === 'tutup' || c.act === 'bibir' || c.act === 'kipas' || c.act === 'piala' || DEPAN.has(c.act ?? '') || !!p.dpR) && !back ? 0.052 : gt ? 0.0128 : gtr ? Z.body + 0.0006 : Z.aR, false, p.stR, p.hR, !!c.basket, !!L.watch && !!L.jamKanan || !!lc && !!L.watch && c.mic === 'L' && !micW, !!c.phone, c.bottle ?? 0, c.mic && (side || c.mic === 'R') ? (side ? 0.15 : 0.3) : 0, !!c.obor, !!c.axe, c.prop === 'tumbler' || PIALA(c.prop) || DUA.has(c.act ?? '') ? undefined : c.prop, p.uvR, !!L.held && !back, c.inHand?.r, true)}
            {L.hat === 'hoodHD' && view === 'front' && taliDi(p, c, f).map((t, i) => (<React.Fragment key={'tali' + i}><group position={[t.n[0], t.n[1], 0.0472]} rotation={[0, 0, t.r]}><Part p={taliTex('tali')} sy={t.L / 0.2} />{!t.kepal && <Part p={taliTex('ujung')} y={-t.L} z={0.0006} />}</group>{t.kepal && <group position={[t.e[0], t.e[1], 0.0472]} rotation={[0, 0, 0.12 * (i ? 1 : -1)]}><Part p={taliTex('tali')} sy={0.34} /><Part p={taliTex('ujung')} y={-0.068} z={0.0006} /></group>}<Part p={taliTex('mata')} x={t.n[0]} y={t.n[1]} z={0.0479} /></React.Fragment>))}
            {p.pr && <><Part p={propTex('txPiring')} x={p.pr[0]} y={p.pr[1] - 0.045 * SUAP.k} z={Z.aR + 0.0056} sx={SUAP.k} sy={SUAP.k} />{HF && <group position={[p.pr[2], p.pr[3], Z.aR + 0.0062]} rotation={[0, 0, p.pr[4]]}><IF t={hdHandTex('sanggaJ')} /></group>}</>}
            {p.sd && <group position={[p.sd[0], p.sd[1], 0.0505 + 0.0028]} rotation={[0, 0, p.sd[2]]}><Part p={propTex((['txSuapA', 'txSuapB', 'txSuapC'] as const)[p.sd[3]])} /></group>}
            {c.prop === 'jersey' && c.act === 'lepasbaju' && <Part p={propTex('jersey')} y={lerp(0.36, 1.23, sm(typeof c.pointUp === 'number' ? c.pointUp : 1))} z={back ? 0.001 : 0.0475} />}
            {c.prop === 'wig' && c.act === 'pasangwig' && <Part p={propTex('wig')} y={lerp(SK.NECK + SK.HC, 1.38, sm(typeof c.pointUp === 'number' ? c.pointUp : 1))} z={0.0475} />}
            {(c.prop === 'mcBoks' || c.prop === 'mcBoksK') && (c.act === 'gotong' || c.act === 'pungut') && !back && (() => { const yb = (c.act === 'pungut' ? lerp(-0.2, 0.055, sm(typeof c.pointUp === 'number' ? c.pointUp : 1)) : lerp(0.055, 0.2, typeof c.pointUp === 'number' ? c.pointUp : c.pointUp ? 1 : 0)) + p.sh; return <><Part p={propTex(c.prop)} x={side ? 0.29 : 0} y={yb - 0.035} z={side ? 0.0245 : 0.0312} />{!side && [-1, 1].map((q) => <group key={q} position={[q * 0.262, yb, 0.0318]} scale={[q < 0 ? -1 : 1, 1, 1]}><IF t={HF ? hdHandTex('fist') : handTex('fist', big, FACE, lc?.hand, L.limbCol)} /></group>)}</>; })()}
            {c.prop === 'popcorn' && c.act === 'popcorn' && !back && <Part p={propTex('popcorn')} x={side ? 0.17 : 0.0} y={0.2} z={Z.body + 0.004} />}
            {(c.prop === 'skDompet' || c.prop === 'skKado') && c.act === 'dompet' && !back && <group position={[side ? 0.16 : 0, lerp(0.175, 0.4, typeof c.pointUp === 'number' ? c.pointUp : 0) + 0.004 * Math.sin(f * 0.16 + (c.seed ?? 0)), Z.body + 0.006]} rotation={[0, 0, p.swing]}><Part p={propTex(c.prop)} sx={side ? 0.5 : 1} /></group>}
            {c.prop === 'tas' && c.act === 'tasdepan' && <Part p={propTex('tas')} x={side ? 0.14 : 0} y={lerp(0.2, 0.42, typeof c.pointUp === 'number' ? c.pointUp : 1)} z={Z.body + 0.006} />}
            {c.prop === 'tumbler' && !back && <Part p={propTex('tumbler')} x={side ? 0.2 : 0} y={0.205} z={Z.body + 0.006} />}
            {PIALA(c.prop) && <Part p={propTex(c.prop!)} x={c.act === 'pialas' ? 0.405 : 0} y={c.act === 'pialas' ? 0.6 + p.swing : lerp(0.02, 1.085, sm(typeof c.pointUp === 'number' ? c.pointUp : 1))} z={c.act === 'pialas' ? Z.aR - 0.001 : 0.0475} />}
            <group position={[0, SK.NECK * p.tsy + p.sh * 0.6 + p.hy, Z.head]} rotation={[0, 0, p.hd]}>
              <group position={[0, SK.HC * hk + (CR ? 0.036 : 0), 0]}>
                {penuh ? <Part p={penuh} z={0.002} /> : <>
                <Part p={headTex(c.who, view)} />{(c.tempel?.jelaga ?? 0) > 0.5 && !back && <Part p={jelagaTex(c.who)} z={0.0014} />}
                {/* FACES: 3/4 turn - features slide up to ~0.16 m*turn toward the look side and compress; eyes sit low and close under the brows */}
                {!back && <group position={[(side ? 0.12 : 0.16) * turn * hk, p.lookY * hk, 0.002]} scale={[hk * (1 - 0.22 * Math.min(1, Math.abs(turn))), hk, 1]}>
                  <Part p={eyesTex(eyeK, p.look * 2.2, !!L.cantik)} x={p.look * 0.024} y={-0.004} z={0.001} />
                  <Part p={L.alisGM ? alisTex(ex.b, L.alisGM) : browsTex(ex.b, CR, !!L.cantik)} sx={L.alisGM && side ? 0.8 : 1} x={p.look * 0.014} y={(CR ? 0.057 : 0.066) + p.brow} z={0.0015} />
                  <Part p={mouthTex(mulutK(c.who, ex.m), p.vis)} x={p.look * 0.016 + (side ? 0.012 : 0)} y={-0.112} z={0.001} />
                  <Part p={accTex(c.who, side)} z={0.002} />
                  {c.tempel && <>{(c.tempel.janggut ?? 0) > 0.02 && <Part p={tempelTex('janggut')} y={-0.15} sx={lerp(0.5, 0.78, c.tempel.janggut!)} sy={c.tempel.janggut!} z={0.0042} />}
                    {(c.tempel.lalat?.[0] ?? 0) > 0.02 && <Part p={tempelTex('lalat1')} x={0.128} y={-0.052} sx={c.tempel.lalat![0]} sy={c.tempel.lalat![0]} z={0.0031} />}{(c.tempel.lalat?.[1] ?? 0) > 0.02 && <Part p={tempelTex('lalat2')} x={-0.082} y={-0.168} sx={c.tempel.lalat![1]} sy={c.tempel.lalat![1]} z={0.0031} />}
                    {(c.tempel.kumis ?? 0) > 0.02 && <group position={[0, -0.078 - (c.tempel.kumisY ?? 0), 0.0036]} rotation={[0, 0, c.tempel.kumisR ?? 0]}><Part p={tempelTex('kumis')} sx={c.tempel.kumis!} sy={c.tempel.kumis!} /></group>}
                    {(c.tempel.pin ?? 0) > 0.02 && <Part p={tempelTex('pin')} y={-0.122} sx={c.tempel.pin!} sy={c.tempel.pin!} z={0.0036} />}
                    {(c.tempel.peluit ?? 0) > 0.02 && <Part p={tempelTex('peluit')} y={-0.112} sx={c.tempel.peluit!} sy={c.tempel.peluit!} z={0.0034} />}
                    {(c.tempel.kartu ?? 0) > 0.02 && <group position={[0.01, 0.112, 0.0062]} rotation={[0, 0, -0.14]}><Part p={tempelTex('kartu')} sx={c.tempel.kartu!} sy={c.tempel.kartu!} /></group>}</>}
                  {(c.robo ?? 0) > 0.35 && <Part p={roboTex()} z={0.0025} />}
                  {(c.robo ?? 0) > 0.02 && <mesh geometry={unit} material={roboGlow(c.robo!)} position={[0, -0.006, 0.003]} scale={[0.56, 0.3, 1]} layers={NOINK} />}
                </group>}
                {hat && <Part p={hat} y={L.hat === 'hoodHD' ? 0 : p.hat} x={side ? 0.01 : 0} z={0.006} />}
                {L.phones && <Part p={phonesTex(c.who, view)} z={0.007} />}
                </>}
                {p.sweat > 0.5 && !back && <Part p={sweatTex()} x={rx * 0.92} y={ry * 0.45 - drip} z={0.008} />}
              </group>
            </group>
          </group>
        </group>
      </group></group>
    </group>
  );
};
