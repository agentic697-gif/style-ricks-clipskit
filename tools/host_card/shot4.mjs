import { chromium } from 'playwright';
const [,, outdir, base] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=swiftshader'] });
const jobs = [
  ['av-a', 'portrait.html?w=800&h=800&s=2.0&ty=1420&bg=%23ECAD40&e=shock', 800, 800],
  ['av-b', 'portrait.html?w=800&h=800&s=2.1&ty=1450&bg=%23ECAD40&e=smile', 800, 800],
  ['banner', 'banner.html', 2048, 1152],
];
for (const [name, qs, w, h] of jobs) {
  const pg = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const url = `${base}/${qs}${qs.includes('?') ? '&' : '?'}r=${Math.random()}`;
  const r = await pg.goto(url);
  await pg.waitForFunction('window.ready === true', { timeout: 20000 });
  await pg.screenshot({ path: `${outdir}/${name}.png` });
  console.log('shot', name, r.status());
  await pg.close();
}
await b.close();
