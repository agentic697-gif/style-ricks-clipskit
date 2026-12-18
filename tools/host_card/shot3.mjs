import { chromium } from 'playwright';
const [,, outdir, base] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=swiftshader'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
for (const [name, qs] of [['v4-shock', 'v=4&p=excited&e=shock'], ['v4-smile', 'v=4&p=excited&e=smile'], ['v4-shock-clear', 'v=4&p=excited&e=shock&bg=none']]) {
  await pg.goto(`${base}?${qs}&r=${Math.random()}`);
  await pg.waitForFunction('window.ready === true', { timeout: 20000 });
  await pg.screenshot({ path: `${outdir}/${name}.png`, omitBackground: name.includes('clear') });
  console.log('shot', name);
}
await b.close();
