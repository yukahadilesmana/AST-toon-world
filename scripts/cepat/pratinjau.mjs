// pratinjau.mjs SLUG OUTDIR SCALE NTH WORKERS [a-b,a-b,...]: quick look at the MOTION before the real render: every NTH frame, small, as jpg (fNNNNN.jpg).
// N browsers side by side, each takes the next piece of 60 frames. Then: python3 scripts/cepat/lembar_gerak.py OUTDIR ... for contact sheets.
import {createRequire} from 'module'; import path from 'path'; import fs from 'fs'; import {pathToFileURL, fileURLToPath} from 'url';
const E = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../engine'), rq = createRequire(E + '/x.js'), im = (m) => import(pathToFileURL(rq.resolve(m)));
const B = await im('@remotion/bundler'), R0 = await im('@remotion/renderer'), {renderFrames, selectComposition, openBrowser} = R0.default ?? R0, bundle = B.bundle ?? B.default.bundle;
const [slug, out0, scale = '0.3', nth = '3', nw = '3', ranges] = process.argv.slice(2), out = path.resolve(out0); fs.mkdirSync(out, {recursive: true}); process.chdir(E); const t0 = Date.now();
const serveUrl = await bundle({entryPoint: E + '/src/index.ts', publicDir: E + '/public', webpackOverride: (c) => ({...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve(E, 'src/videos', slug)}}})});
const opts = {timeoutInMilliseconds: 600000, inputProps: {voice: false}, logLevel: 'error'}, browserExecutable = process.env.TOON_BROWSER;
const composition = await selectComposition({serveUrl, id: 'Video', browserExecutable, ...opts}), N = composition.durationInFrames; console.log('bundle', ((Date.now() - t0) / 1000).toFixed(1));
const P = (ranges ? ranges.split(',').map((r) => r.split('-').map(Number)) : [[0, N - 1]]).flatMap(([a, b]) => { const L = [], S = 60 - (60 % +nth); for (let x = a; x <= b; x += S) L.push([x, Math.min(b, x + S - 1)]); return L; }); let i = 0;
try { await Promise.all(Array.from({length: Math.min(+nw, P.length)}, async (_, w) => { await new Promise((r) => setTimeout(r, w * 1500)); const br = await openBrowser('chrome', {browserExecutable});
  while (i < P.length) { const [a, b] = P[i++], t = Date.now(); let n = 0; await renderFrames({composition, serveUrl, puppeteerInstance: br, imageFormat: 'jpeg', jpegQuality: 88, scale: +scale, everyNthFrame: +nth, frameRange: [a, b], concurrency: 1, muted: true, outputDir: null, onStart: () => {}, onFrameUpdate: () => {}, onFrameBuffer: (buf, f) => { n++; fs.writeFileSync(path.join(out, 'f' + String(f).padStart(5, '0') + '.jpg'), buf); }, ...opts}); console.log(`${a}-${b} ${((Date.now() - t) / 1000 / Math.max(1, n)).toFixed(2)} s/f`); }
  await br.close({silent: true}); })); }
finally { if (path.basename(serveUrl).startsWith('remotion-webpack-bundle')) fs.rmSync(serveUrl, {recursive: true, force: true}); }
console.log('SELESAI', ((Date.now() - t0) / 1000).toFixed(0) + ' s'); process.exit(0);
