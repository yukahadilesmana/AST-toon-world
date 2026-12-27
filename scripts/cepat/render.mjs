// render.mjs SLUG OUTDIR WORKERS PIECE [a-b,a-b,...]: bundle once, then N workers render pieces of PIECE frames (own browser per piece, near-lossless h264, no sound).
// Finished pieces are kept, so a restart only loses the ones in progress. With ranges only those frames are made (repairs).
import {createRequire} from 'module'; import path from 'path'; import fs from 'fs'; import {pathToFileURL, fileURLToPath} from 'url';
const E = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../engine'), rq = createRequire(E + '/x.js'), im = (m) => import(pathToFileURL(rq.resolve(m)));
const B = await im('@remotion/bundler'), R0 = await im('@remotion/renderer'), {renderMedia, selectComposition} = R0.default ?? R0, bundle = B.bundle ?? B.default.bundle;
const [slug, out, nw = '3', len = '72', ranges] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true}); process.chdir(E); const t0 = Date.now(), pad = (n) => String(n).padStart(5, '0');
const say = (s) => fs.appendFileSync(path.join(out, 'log.txt'), `${new Date().toISOString().slice(11, 19)} ${s}\n`);
const SV = path.join(out, 'bundle'); fs.rmSync(SV, {recursive: true, force: true});
const serveUrl = await bundle({entryPoint: E + '/' + (process.env.TOON_ENTRY ?? 'src/index.ts'), outDir: SV, publicDir: E + '/public', webpackOverride: (c) => ({...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve(E, 'src/videos', slug)}}})});
const opts = {browserExecutable: process.env.TOON_BROWSER, timeoutInMilliseconds: 600000, inputProps: {voice: false}, logLevel: 'error'};
const composition = await selectComposition({serveUrl, id: 'Video', ...opts}), N = composition.durationInFrames; say(`bundle ${((Date.now() - t0) / 1000).toFixed(1)}s, ${N} frames ${composition.width}x${composition.height}`);
const L = ranges ? ranges.split(',').map((r) => r.split('-').map(Number)) : Array.from({length: Math.ceil(N / +len)}, (_, i) => [i * +len, Math.min(N, (i + 1) * +len) - 1]);
let i = 0, bad = 0;
await Promise.all(Array.from({length: Math.min(+nw, L.length)}, async (_, w) => { await new Promise((r) => setTimeout(r, w * 5000)); while (i < L.length) { const [a, b] = L[i++], f = path.join(out, `p${pad(a)}_${pad(b)}.mp4`), tmp = path.join(out, `tmp_${pad(a)}.mp4`); if (fs.existsSync(f)) continue; let ok = false;
  for (let k = 0; k < 3 && !ok; k++) { const t = Date.now(); try { await renderMedia({composition, serveUrl, codec: 'h264', crf: 11, x264Preset: 'veryfast', imageFormat: 'png', pixelFormat: 'yuv420p', colorSpace: 'bt709', muted: true, concurrency: 1, frameRange: [a, b], outputLocation: tmp, ...opts}); fs.renameSync(tmp, f); ok = true; say(`JADI ${a}-${b} ${((Date.now() - t) / 1000 / (b - a + 1)).toFixed(2)} s/f (${fs.readdirSync(out).filter((q) => /^p\d+/.test(q)).length}/${L.length})`); } catch (e) { say(`ULANG ${a}-${b}: ${String(e.message ?? e).split('\n').slice(0, 3).join(' | ').slice(0, 300)}`); } }
  if (!ok) bad++; } }));
say(bad ? `GAGAL ${bad}` : `SELESAI ${((Date.now() - t0) / 60000).toFixed(1)} min`); process.exit(bad ? 1 : 0);
