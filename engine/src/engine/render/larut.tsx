// Soft cuts: a short dissolve instead of a sweeping wipe (waves, cloth and curtains over every cut made the user dizzy). The picture of the other shot stands still while it fades; captions stay sharp above it.
// Use it in the story's Hud. Plates = the last picture before and the first picture after every cut, without captions, in engine/public/<dir>:
//   TOON_CAP=0 node ../scripts/cepat/foto.mjs SLUG public/<dir> 1 <c-1,c,...> 4     (-> fNNNNN.png; make them again when a shot changes at its edge)
import React from 'react';
import {Img, staticFile} from 'remotion';
/** first frame of the new shot, half length in frames: 5 = another place, 2 = same place (longer shows every face twice), 0 = plain cut. Punchlines and funny reactions want the plain cut (user: not every change has to be smooth) */
export type Potong = [number, number];
/** the plate on top at frame n and how strong it is, or null */
export const larutAt = (n: number, L: Potong[]): {f: number; a: number} | null => {
  for (const [c, h] of L) { const e = n - c; if (e < -h || e >= h) continue; const x = (e + h + 0.5) / (2 * h), k = x * x * (3 - 2 * x); return e < 0 ? {f: c, a: k} : {f: c - 1, a: 1 - k}; }
  return null;
};
export const Larut: React.FC<{n: number; cuts: Potong[]; dir: string; width: number; height: number}> = ({n, cuts, dir, width, height}) => {
  const q = larutAt(n, cuts); if (!q) return null;
  return <Img src={staticFile(`${dir}/f${String(q.f).padStart(5, '0')}.png`)} style={{position: 'absolute', left: 0, top: 0, width, height, opacity: q.a}} />;
};
