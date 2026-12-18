import { chromium } from 'playwright';
const [,, outdir, base] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=swiftshader'] });
const pg = await b.newPage({ viewport: { width: 2048, height: 1152 }, deviceScaleFactor: 1 });
await pg.goto(`${base}/banner.html?r=${Math.random()}`);
await pg.waitForFunction('window.ready === true', { timeout: 20000 });
await pg.screenshot({ path: `${outdir}/banner-v3.png` });
console.log('shot banner v3');
await b.close();
