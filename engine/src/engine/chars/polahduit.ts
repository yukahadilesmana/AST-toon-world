// ENGINE chars/polahduit (2026-12-26, "Wancoy dikasih duit sama temennya"): acts of the money story, same rules as polahbali (tL / tR = [x outward, y above the hips],
// pL / pR = turn of the hand: 0 fingers down, + outward, PI = up). pointUp drives them: a phase 0..1 (dtPompa, dtCap, dtColek, dtSelip, dtParkir, dtMarsal) or side * reach
// (dtSodor, dtTolak, dtTarik: + = screen right, - = screen left). Front view.
import type {HandK} from './charparts';
export type PolahDT = 'dtPompa' | 'dtSodor' | 'dtTolak' | 'dtLipat' | 'dtPancing' | 'dtParkir' | 'dtMarsal' | 'dtCap' | 'dtUkur' | 'dtColek' | 'dtSelip' | 'dtTarik' | 'dtSurat' | 'dtSerah';
type A3 = [number, number, number];
type P = {x: number; y: number; tilt: number; tsy: number; sh: number; hd: number; hy: number; turn: number; look: number; lookY: number; brow: number; aL: A3; aR: A3; hL: HandK; hR: HandK; swing: number; tL?: [number, number]; tR?: [number, number]; pL?: number; pR?: number; eL?: [number, number, number]; eR?: [number, number, number]; dpL?: boolean; dpR?: boolean};
type C = {f: number; lf: number; s: number; pointUp: number};
export function polahDT<T extends P, X extends C>(h: {idle: (c: X) => T; armIK: (x: number, y: number, b: 1 | -1) => A3}): Record<PolahDT, (c: X) => T> {
  const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); }, S = Math.sin, lp = (a: number, b: number, k: number) => a + (b - a) * k, N = (c: X, d = 1) => typeof c.pointUp === 'number' ? c.pointUp : d;
  const L = (p: T, x: number, y: number, k: HandK, r?: number, d = false) => { p.aL = h.armIK(x, y, 1); if (r !== undefined) { p.aL[2] = r - p.aL[0] - p.aL[1]; p.pL = r; } p.tL = [x, y]; p.hL = k; p.dpL = d; };
  const R = (p: T, x: number, y: number, k: HandK, r?: number, d = false) => { p.aR = h.armIK(x, y, 1); if (r !== undefined) { p.aR[2] = r - p.aR[0] - p.aR[1]; p.pR = r; } p.tR = [x, y]; p.hR = k; p.dpR = d; };
  /** a gesture written for the screen-right arm, mirrored for a < 0 */
  const dua = (p: T, a: number, A: [number, number, HandK, number?, boolean?], B: [number, number, HandK, number?, boolean?], eA?: [number, number, number], eB?: [number, number, number]) => { if (a >= 0) { R(p, ...A); L(p, ...B); p.eR = eA; p.eL = eB; } else { L(p, ...A); R(p, ...B); p.eL = eA; p.eR = eB; } };
  const duduk = (c: X): T => { const p = h.idle(c), b = S(c.f * 0.065 + c.s); p.x *= 0.35; p.tilt *= 0.5; p.sh = 0.003 * b; return p; };
  return {
    // both fists on the T-bar of a floor pump, k = 1 the bar is down
    dtPompa: (c) => { const p = h.idle(c), k = sm(N(c, 0)); p.x = 0; L(p, 0.052, lp(0.272, 0.05, k), 'fist', 0.12, true); R(p, 0.052, lp(0.272, 0.05, k), 'fist', 0.12, true); p.eL = [lp(0.3, 0.27, k), lp(0.3, 0.18, k), 1]; p.eR = [lp(0.3, 0.27, k), lp(0.3, 0.18, k), 1]; p.hy = -0.03 * k; p.sh = 0.012 - 0.03 * k; p.lookY = -0.014; p.tilt = 0.012 * S(c.f * 0.2); return p; },
    // holds something out: |a| = how far
    dtSodor: (c) => { const p = h.idle(c), a = N(c), e = sm(Math.abs(a)), sg = a < 0 ? -1 : 1; dua(p, a, [lp(0.27, 0.475, e), lp(0.25, 0.36, e), 'grip', lp(1.1, 1.62, e)], [0.232, 0.055, 'fist', 0.08], [lp(0.3, 0.32, e), lp(0.2, 0.27, e), 0.8]); p.tilt += -0.06 * sg * e; p.hd += 0.05 * sg * e; return p; },
    // "no no": flat palm out, the other hand on the hip, chin up
    dtTolak: (c) => { const p = h.idle(c), a = N(c), sg = a < 0 ? -1 : 1, e = sm(c.lf / 7), w = S(c.f * 0.55) * e; dua(p, a, [lp(0.26, 0.4, e) + 0.022 * w, lp(0.12, 0.5, e), 'palm', 3.0 - 0.24 * w, true], [0.2, 0.05, 'flat', -0.5], [0.345, 0.27, 0.9], [0.34, 0.19, 1]); p.tilt += 0.045 * sg * e; p.hd += 0.07 * sg * e; p.hy += 0.008 * e; return p; },
    dtLipat: (c) => { const p = h.idle(c), b = 0.004 * S(c.f * 0.09 + c.s); L(p, -0.012, 0.236 + b, 'flat', -1.42); R(p, 0.012, 0.182 + b, 'flat', -1.42); p.eL = [0.262, 0.165, 1]; p.eR = [0.262, 0.135, 1]; return p; },
    // two fists on the butt of a rod that leaves up to the screen left
    dtPancing: (c) => { const p = h.idle(c), b = 0.012 * S(c.f * 0.16); p.x = 0; R(p, 0.012, 0.165 + b, 'fist', -1.2, true); L(p, 0.168, 0.262 + b, 'fist', 1.75, true); p.eR = [0.26, 0.15, 1]; p.eL = [0.3, 0.2, 1]; p.tilt += 0.04; return p; },
    // parking man: 0 = "come, come" (both hands wave), 1 = "stop" (two palms up)
    dtParkir: (c) => { const p = h.idle(c), k = sm(N(c, 0)), w = S(c.f * 0.5), q = S(c.f * 1.5) * 0.006 * k; L(p, lp(0.36, 0.345, k) + q, lp(0.4 + 0.055 * w, 0.62, k), k > 0.5 ? 'palm' : 'open', lp(2.35 + 0.35 * w, 2.98, k), k > 0.5); R(p, lp(0.36, 0.345, k) - q, lp(0.4 + 0.055 * w, 0.62, k), k > 0.5 ? 'palm' : 'open', lp(2.35 + 0.35 * w, 2.98, k), k > 0.5); p.eL = [0.35, 0.3, k * 0.9]; p.eR = [0.35, 0.3, k * 0.9]; p.hy = 0.012 * k; p.sh = 0.008 * k; return p; },
    // airport marshaller with two light sticks: 0 = "keep coming", 1 = both sticks straight up
    dtMarsal: (c) => { const p = h.idle(c), k = sm(N(c, 0)), w = S(c.f * 0.38), q = S(c.f * 1.4) * 0.005 * k; L(p, lp(0.35 + 0.02 * w, 0.225, k) + q, lp(0.44 + 0.08 * w, 0.8, k), 'fist', lp(2.4, 3.0, k), k > 0.5); R(p, lp(0.35 + 0.02 * w, 0.225, k) - q, lp(0.44 + 0.08 * w, 0.8, k), 'fist', lp(2.4, 3.0, k), k > 0.5); return p; },
    // a rubber stamp: 0 lifted, 1 down on the desk in front of him
    dtCap: (c) => { const p = h.idle(c), k = sm(N(c, 0)); p.x = 0; R(p, lp(0.27, 0.13, k), lp(0.46, 0.215, k), 'fist', lp(2.3, 0.3, k), true); p.eR = [0.32, lp(0.26, 0.3, k), 0.8]; L(p, 0.2, 0.17, 'flat', -0.7, true); p.eL = [0.31, 0.2, 0.9]; p.hy = -0.014 * k; p.tilt += -0.03 * k; return p; },
    dtUkur: (c) => { const p = h.idle(c), a = N(c), e = sm(c.lf / 7), b = 0.01 * S(c.f * 0.3); dua(p, a, [lp(0.28, 0.46, e), lp(0.2, 0.43, e) + b, 'point', 1.6], [0.2, 0.045, 'flat', -0.5], undefined, [0.34, 0.19, 1]); p.tilt += -0.04 * (a < 0 ? -1 : 1) * e; return p; },
    // sitter: one finger pokes at his own hip pocket (screen right)
    dtColek: (c) => { const p = duduk(c), a = N(c, 0), k = sm(Math.abs(a)), kr = a < 0, [A, C] = kr ? [R, L] : [L, R]; A(p, 0.298, 0.03 + 0.004 * S(c.f * 0.065 + c.s), 'flat', 0.24); C(p, lp(0.38, 0.318, k), lp(0.36, 0.205, k), 'point', lp(-0.1, -0.12, k), true); p[kr ? 'eL' : 'eR'] = [0.39, lp(0.34, 0.33, k), 0.7]; p.tilt += -0.03 * k * (kr ? -1 : 1); return p; },
    // sitter: slips a note into his own hip pocket (screen right)
    dtSelip: (c) => { const p = duduk(c), k = sm(N(c, 0)); L(p, 0.298, 0.03, 'flat', 0.24); R(p, lp(0.385, 0.325, k), lp(0.38, 0.17, k), 'grip', lp(2.1, 0.5, k), true); p.eR = [0.36, lp(0.24, 0.3, k), 0.8]; p.tilt += -0.02 * k; return p; },
    // holds on to something at the side with both hands and leans away from it
    dtTarik: (c) => { const p = h.idle(c), a = N(c), sg = a < 0 ? -1 : 1, q = S(c.f * 1.7) * 0.006; if (Math.abs(a) > 1) { // |a| 1..2: holds the edge of something with the outer fist, the other hand on the wrist; the reach stays put while the body heaves back
      const k = cl(Math.abs(a) - 1), th = 0.05 + 0.2 * k, X = 0.4, Y = 0.44 + 0.2 * k, ax = X * Math.cos(th) + Y * S(th), ay = -X * S(th) + Y * Math.cos(th); p.tilt = th * sg; p.x = 0; dua(p, a, [ax, ay, 'grip', 1.62, true], [-0.19, 0.35 + 0.05 * k, 'grip', -1.5, true], [lp(0.34, 0.36, k), 0.3, 0.8], [0.1, 0.22, 0.6]); p.hd += -0.05 * sg - 0.03 * sg * k; return p; }
      dua(p, a, [0.43 + q, 0.44, 'grip', 1.62, true], [-0.2 + q, 0.4, 'grip', -1.62, true], [0.33, 0.34, 0.8], [0.1, 0.24, 0.6]); p.tilt += 0.16 * sg; p.hd += -0.05 * sg; p.x += -0.02 * sg; return p; },
    // a letter shown at the chest, the other hand on a child's shoulder (screen left)
    dtSurat: (c) => { const p = h.idle(c), e = sm(c.lf / 9), b = 0.005 * S(c.f * 0.12); R(p, lp(0.24, 0.27, e), lp(0.12, 0.3, e) + b, 'grip', lp(0.4, 2.3, e)); L(p, lp(0.24, 0.375, e), lp(0.06, 0.13, e), 'flat', lp(0.1, 0.95, e)); return p; },
    // both hands offer something in front of the belly
    dtSerah: (c) => { const p = h.idle(c), b = 0.008 * S(c.f * 0.16); L(p, 0.1, 0.27 + b, 'grip', -1.4); R(p, 0.1, 0.27 + b, 'grip', -1.4); p.eL = [0.28, 0.2, 1]; p.eR = [0.28, 0.2, 1]; return p; },
  }; }
