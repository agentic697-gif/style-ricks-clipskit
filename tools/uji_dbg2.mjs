import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const root = '/home/sandbox/work/repo/projects/uji25d/web';
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('console', m => { if (m.type() === 'error') console.log('ERR', m.text().slice(0, 800)); });
await pg.goto(`http://localhost:${srv.address().port}/index.html`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 60000 });
for (const [name, flags] of [['normal', {}], ['edge', { DEBUG_INK: 1, __dbg: 1 }], ['ink', { DEBUG_DEPTH: 0, __dbg: 0 }]]) {
  const d = await pg.evaluate((flags) => { Object.assign(window, flags); if (window.setDbg) window.setDbg(flags.__dbg || 0); window.renderFrame(36); return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, flags);
  fs.writeFileSync(`/tmp/uji-${name}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
  console.log('shot', name);
}
await b.close(); srv.close();
