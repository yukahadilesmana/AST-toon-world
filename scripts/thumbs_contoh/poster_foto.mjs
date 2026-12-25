// poster_foto.mjs FILE.html OUT.png [SCALE]: one 1080x1920 screenshot (used by poster_alat.py)
import {createRequire} from 'module'; const {chromium} = createRequire('/opt/node22/lib/')('playwright');
const [html, png, s = '1'] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1080, height: 1920}, deviceScaleFactor: +s});
await p.goto('file://' + html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.screenshot({path: png, clip: {x: 0, y: 0, width: 1080, height: 1920}}); await b.close();
