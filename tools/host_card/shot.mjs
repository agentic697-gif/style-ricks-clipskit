import { chromium } from 'playwright';
const [,, outdir, base] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=swiftshader'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
for (const v of [1, 2, 3]) for (const p of ['neutral', 'excited']) {
  await pg.goto(`${base}?v=${v}&p=${p}&r=${Math.random()}`);
  await pg.waitForFunction('window.ready === true', { timeout: 20000 });
  await pg.screenshot({ path: `${outdir}/host-v${v}-${p}.png` });
  console.log('shot', v, p);
}
await b.close();
