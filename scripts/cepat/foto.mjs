// [TOON_CAP=0] foto.mjs SLUG OUTDIR SCALE FRAMES [WORKERS] (TOON_CAP=0 = without captions): bundle once, then render the frames with N browsers side by side (much faster than several stills.mjs)
import {createRequire} from 'module'; import path from 'path'; import fs from 'fs'; import {pathToFileURL, fileURLToPath} from 'url';
const E = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../engine'), rq = createRequire(E + '/x.js'), im = (m) => import(pathToFileURL(rq.resolve(m)));
const {bundle} = await im('@remotion/bundler'), R = await im('@remotion/renderer'); const {renderStill, selectComposition, openBrowser} = R.default ?? R;
const [slug, out, scale, frames, nw = '3'] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true}); process.chdir(E);
const webpackOverride = (c) => ({...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve(E, 'src/videos', slug)}}});
const b = (await im('@remotion/bundler')); const t0 = Date.now();
const serveUrl = await (b.bundle ?? b.default.bundle)({entryPoint: E + '/' + (process.env.TOON_ENTRY ?? 'src/index.ts'), webpackOverride, publicDir: E + '/public'});
const opts = {browserExecutable: process.env.TOON_BROWSER, timeoutInMilliseconds: 600000, inputProps: {voice: false, cap: process.env.TOON_CAP !== '0'}, logLevel: 'error'};
const composition = await selectComposition({serveUrl, id: 'Video', ...opts}); console.log('bundle', ((Date.now() - t0) / 1000).toFixed(1));
const L = frames.split(',').map(Number); let i = 0;
try { await Promise.all(Array.from({length: Math.min(+nw, L.length)}, async () => { const br = await openBrowser('chrome', {browserExecutable: process.env.TOON_BROWSER}); while (i < L.length) { const f = L[i++], t = Date.now(); try { await renderStill({composition, serveUrl, output: path.join(out, `f${String(f).padStart(5, '0')}.png`), frame: f, scale: Number(scale), puppeteerInstance: br, ...opts}); console.log(f, ((Date.now() - t) / 1000).toFixed(1) + 's'); } catch (e) { console.log('GAGAL', f, String(e.message ?? e).split('\n').slice(0, 4).join(' | ').slice(0, 400)); } } await br.close({silent: true}); })); }
finally { if (path.basename(serveUrl).startsWith('remotion-webpack-bundle')) fs.rmSync(serveUrl, {recursive: true, force: true}); }
process.exit(0);
