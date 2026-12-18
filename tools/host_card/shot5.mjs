import { chromium } from 'playwright';
const [,, outdir, base] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=swiftshader'] });
const jobs = [
  ['frame-v2-1080x1920', 'portrait.html?w=1080&h=1920&s=2.55&ty=1905&bg=%23ECAD40&e=shock&look=0.15', 1080, 1920],
  ['banner2', 'banner.html', 2048, 1152],
];
for (const [name, qs, w, h] of jobs) {
  const pg = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const url = `${base}/${qs}${qs.includes('?') ? '&' : '?'}r=${Math.random()}`;
  await pg.goto(url);
  await pg.waitForFunction('window.ready === true', { timeout: 20000 });
  await pg.screenshot({ path: `${outdir}/${name}.png` });
  console.log('shot', name);
  await pg.close();
}
await b.close();
