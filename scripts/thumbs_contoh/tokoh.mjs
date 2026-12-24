// tokoh.mjs OUTDIR name,name|all LIST.ts STORY_SLUG FONTPKG: transparent poster plates straight from the cast's canvas code (window.LIST = {name: () => canvas}), in headless Chromium.
// No 3D render and no green screen: 30 plates of 3220 x 3220 px in about 10 s. FONTPKG = the folder with node_modules/@fontsource/archivo-black (jersey numbers and signs need the real font).
import {createRequire} from 'module'; import fs from 'fs'; import os from 'os'; import path from 'path'; import http from 'http'; import {fileURLToPath} from 'url';
const E = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../engine'), rq = createRequire(E + '/x.js'), esb = rq('esbuild');
const {chromium} = (() => { for (const d of [E + '/', '/opt/node22/lib/']) try { return createRequire(d)('playwright'); } catch { /* next */ } throw new Error('playwright not found'); })();
const [out, names = 'all', src, slug, fontpkg] = process.argv.slice(2); if (!src || !slug || !fontpkg) { console.log('usage: node tokoh.mjs OUTDIR names|all LIST.ts STORY_SLUG FONTPKG'); process.exit(1); }
fs.mkdirSync(out, {recursive: true}); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tokoh_')), js = path.join(tmp, 'tokoh.js');
await esb.build({entryPoints: [path.resolve(src)], bundle: true, outfile: js, format: 'iife', jsx: 'automatic', loader: {'.woff2': 'dataurl', '.png': 'dataurl', '.webp': 'dataurl'}, alias: {'@story': `${E}/src/videos/${slug}`}, nodePaths: [E + '/node_modules'], define: {'process.env.NODE_ENV': '"production"'}, logLevel: 'error'});
const FONT = path.join(path.resolve(fontpkg), 'node_modules/@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2');
const html = `<!doctype html><meta charset=utf-8><style>@font-face{font-family:'Archivo Black';src:url(/font.woff2)}</style><body><span style="font-family:'Archivo Black'">7</span><script src="/tokoh.js"></script>`;
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/tokoh.js' ? js : u === '/font.woff2' ? FONT : path.join(E, 'public', path.normalize(u)); if (u === '/') { r.setHeader('content-type', 'text/html'); r.end(html); } else if (fs.existsSync(f)) r.end(fs.readFileSync(f)); else { r.statusCode = 404; r.end(); } }).listen(0, '127.0.0.1');
await new Promise((k) => srv.once('listening', k)); const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.evaluate(async () => { await document.fonts.load('40px "Archivo Black"'); await document.fonts.ready; });
const all = await p.evaluate(() => Object.keys(window.LIST)), L = names === 'all' ? all : names.split(',');
await p.evaluate((n) => { window.LIST[n](); }, L[0]); await p.waitForTimeout(400);   // the first drawing starts the loading of textures
for (const n of L) { const d = await p.evaluate((q) => window.LIST[q]().toDataURL('image/png'), n); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(d.split(',')[1], 'base64')); }
console.log('ok', L.length); await b.close(); srv.close(); fs.rmSync(tmp, {recursive: true, force: true});
