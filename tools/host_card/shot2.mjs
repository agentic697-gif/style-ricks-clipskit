import { chromium } from 'playwright';
const [,, outdir, base] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=swiftshader'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
for (const p of ['neutral', 'excited']) {
  await pg.goto(`${base}?v=2&p=${p}&bg=none&r=${Math.random()}`);
  await pg.waitForFunction('window.ready === true', { timeout: 20000 });
  await pg.screenshot({ path: `${outdir}/clear-v2-${p}.png`, omitBackground: true });
  console.log('shot', p);
}
await b.close();
