// ENGINE render/cover: TikTok cover (thumbnail) mode. `treel.py cover` renders one frame with inputProps.cover = CoverSpec:
// no captions, no camera kicks / flashes, the story Overlay gets cover=true (hide chat / watermark there), and this title block.
// TikTok shows a 9:16 cover full screen, but the profile grid crops it to 3:4 = y 240..1680 at 1080x1920, and lays the view
// count over the bottom of that tile. So every title / face / handle must sit in the SAFE zone below (checked by treel.py cover).
import React from 'react';
import {getInputProps} from 'remotion';

export const GRID = {top: 240, bottom: 1680};         // the 3:4 profile-grid tile, px @1080x1920
export const SAFE = {top: 290, bottom: 1520};         // keep the title, faces and handle inside this band (view count sits below 1520)
export type CoverLine = {text: string; color?: string; size?: number};
export type CoverSpec = {
  name: string; t: number;
  lines?: CoverLine[];                               // big title lines, top to bottom ('yellow' / 'white' / any CSS colour)
  banner?: {text: string; color?: string; size?: number};   // tilted sticker under the title
  handle?: string;                                   // the user's own @handle, small, under the banner
  bottom?: number;                                   // bottom of the text block, px @1080 (default SAFE.bottom)
  tilt?: number;                                     // title tilt, degrees (default 2)
  shade?: boolean;                                   // darken the lower half so the title pops (default true)
};
export const coverSpec = (): CoverSpec | null => ((getInputProps() as any)?.cover ?? null);

const INK = '#18101e', YEL = '#ffd63a', RED = '#ff2d55', FONT = '"Archivo Black", Impact, sans-serif';
const col = (c?: string) => (c === 'yellow' ? YEL : c === 'red' ? RED : c === 'white' || !c ? '#fff' : c);
let ctx: CanvasRenderingContext2D | null = null;
/** largest font size (px @1080) <= px at which text fits maxW */
const fit = (text: string, px: number, maxW: number) => {
  if (typeof document === 'undefined') return px;
  ctx = ctx ?? document.createElement('canvas').getContext('2d');
  let p = px;
  while (p > 24 && ctx) { ctx.font = `400 ${p}px ${FONT}`; if (ctx.measureText(text).width <= maxW) break; p -= 2; }
  return p;
};

export const CoverText: React.FC<{spec: CoverSpec; width: number; height: number}> = ({spec, width, height}) => {
  const k = width / 1080, tilt = spec.tilt ?? 2, bottom = (spec.bottom ?? SAFE.bottom) * k;
  const lines = spec.lines ?? [];
  const big = (l: CoverLine, i: number) => {
    const px = fit(l.text, l.size ?? (i === 0 ? 112 : 180), 960);
    return (<div key={i} style={{fontSize: px * k, lineHeight: 1.04, color: col(l.color), whiteSpace: 'nowrap', transform: `rotate(${-tilt}deg)`,
      WebkitTextStroke: `${(px > 140 ? 16 : 14) * 2 * k}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${12 * k}px ${18 * k}px rgba(0,0,0,.55)`}}>{l.text}</div>);
  };
  const b = spec.banner, bpx = b ? fit(b.text, b.size ?? 70, 860) : 0;
  return (<>
    {spec.shade !== false && <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(20,8,40,0) 52%, rgba(20,8,40,.62) 100%)'}} />}
    <div style={{position: 'absolute', left: 0, right: 0, bottom: height - bottom, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT}}>
      {lines.map(big)}
      {b && <div style={{marginTop: 26 * k, padding: `${20 * k}px ${42 * k}px`, background: col(b.color ?? 'red'), color: b.color === 'yellow' ? INK : '#fff',
        border: `${10 * k}px solid ${INK}`, borderRadius: 22 * k, fontSize: bpx * k, lineHeight: 1.1, whiteSpace: 'nowrap', transform: `rotate(${tilt * 1.5}deg)`,
        boxShadow: `0 ${14 * k}px ${16 * k}px rgba(0,0,0,.45)`}}>{b.text}</div>}
      {spec.handle && <div style={{marginTop: 30 * k, fontSize: 42 * k, color: '#fff', WebkitTextStroke: `${14 * k}px ${INK}`, paintOrder: 'stroke fill',
        textShadow: `0 ${5 * k}px ${8 * k}px rgba(0,0,0,.5)`}}>{spec.handle}</div>}
    </div>
  </>);
};
