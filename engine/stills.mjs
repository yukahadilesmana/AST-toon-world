// Storyboard stills: bundle once, render chosen frames as PNGs (no video render).
// usage (run from this engine folder): node stills.mjs <story slug> <outDir> <frames comma> [lite|full] [scale]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
import {fileURLToPath} from 'url';
import fs from 'fs';
import webpack from 'webpack';

const [slug, out, frames, look = 'lite', scale = '0.5'] = process.argv.slice(2);
if (!slug || !out || !frames) { console.error('usage: node stills.mjs <slug> <outDir> <frames> [lite|full] [scale]'); process.exit(2); }
const here = path.dirname(fileURLToPath(import.meta.url));   // fileURLToPath: folders with spaces (%20) work
fs.mkdirSync(out, {recursive: true});
// same webpack override as remotion.config.ts (the bundle() API does not read that file)
const webpackOverride = (c) => {
  const plugins = look === 'full'
    ? [...(c.plugins ?? []), new webpack.NormalModuleReplacementPlugin(/(^|\/)chars\/(rig|charparts|faceLight)$/, (r) => { r.request = r.request.replace(/chars\/(rig|charparts|faceLight)$/, 'chars_full/$1'); })]
    : c.plugins;
  return {...c, plugins, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve(here, 'src/videos', slug)}}};
};
const serveUrl = await bundle({entryPoint: path.join(here, 'src/index.ts'), webpackOverride, publicDir: path.join(here, 'public')});
// browser: TOON_BROWSER or REMOTION_BROWSER, else the Chrome headless shell pre-installed on cloud machines, else Remotion downloads one
const browserExecutable = process.env.TOON_BROWSER || process.env.REMOTION_BROWSER || (fs.existsSync('/opt/pw-browsers/chromium_headless_shell') ? '/opt/pw-browsers/chromium_headless_shell' : null);
const opts = {...(browserExecutable ? {browserExecutable} : {}), chromiumOptions: process.platform === 'darwin' ? {gl: 'angle'} : {}, timeoutInMilliseconds: 600000, inputProps: {voice: false, ...(process.env.TOON_EXP ? {exp: process.env.TOON_EXP} : {}), ...JSON.parse(process.env.TOON_PROPS || '{}')}, ...(process.env.TOON_LOG ? {onBrowserLog: (l) => console.log('[browser]', l.text)} : {})};   // TOON_LOG=1: print the page's console (z-fight audit)   // TOON_PROPS: extra input props (treel.py cover)
const composition = await selectComposition({serveUrl, id: 'Video', ...opts});
// FIX 2026-12-18: bundle() writes a ~320 MB webpack bundle to the OS temp dir on every run and nothing removed it:
// 193 stale bundles (38 GB) filled a cloud session's disk. Remove this run's bundle when the stills are done (or fail).
try {
  for (const f of frames.split(',').map(Number)) {
    const t = Date.now(), fr = Math.max(0, Math.min(composition.durationInFrames - 1, f));
    await renderStill({composition, serveUrl, output: path.join(out, `f${String(fr).padStart(5, '0')}.png`), frame: fr, scale: Number(scale), ...opts});
    console.log('frame', fr, ((Date.now() - t) / 1000).toFixed(1) + 's');
  }
} finally {
  if (path.basename(serveUrl).startsWith('remotion-webpack-bundle')) fs.rmSync(serveUrl, {recursive: true, force: true});
}
