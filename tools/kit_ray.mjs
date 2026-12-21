// Render frames of a Sen Yapardin 2.5D kit scene, in shards, so a long Short can be split across machines.
//   node tools/kit_render.mjs <scene.js> <outdir> <frames: "a-b" or "1,2,3"> [quality]
// Serves the same roots the kit's own make.mjs serves (/cartoon, /three, /scene), drives the page through
// window.renderFrame(f) exactly like make.mjs does, and writes f0000.jpg, f0001.jpg, ... into outdir.
// Set RESUME=1 to skip frames already on disk.
import { chromium } from 'playwright';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');
const kit = path.join(repo, 'vendor/sen-yapardin-2.5d/cartoon');
const three = path.join(repo, 'vendor/sen-yapardin-2.5d/web/node_modules/three');

const [sceneArg, outdir, spec, qual = '0.95'] = process.argv.slice(2);
if (!sceneArg || !outdir || !spec) { console.error('usage: node kit_render.mjs <scene.js> <outdir> <a-b|1,2,3> [quality]'); process.exit(2); }
const sceneFile = path.resolve(sceneArg);
if (!fs.existsSync(sceneFile)) { console.error('no scene at ' + sceneFile); process.exit(2); }
if (!fs.existsSync(path.join(three, 'package.json'))) { console.error('three.js missing in ' + three); process.exit(3); }
fs.mkdirSync(outdir, { recursive: true });

let frames = [];
for (const part of String(spec).split(',')) {
  if (part.includes('-')) { const [a, b] = part.split('-').map(Number); for (let f = a; f <= b; f++) frames.push(f); }
  else frames.push(Number(part));
}

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const roots = { '/cartoon/': kit, '/three/': three, '/scene/': path.dirname(sceneFile) };
const srv = http.createServer((req, res) => {
  try {
    const asked = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const prefix = Object.keys(roots).find(p => asked.startsWith(p));
    const file = path.join(roots[prefix], asked.slice(prefix.length));
    if (!prefix || !file.startsWith(roots[prefix])) throw 0;
    const body = fs.readFileSync(file);
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const port = srv.address().port;

const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--hide-scrollbars'],
});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error') console.log('PAGE', m.text().slice(0, 500)); });
page.on('pageerror', e => console.log('ERR', e.message.slice(0, 800)));
await page.goto(`http://127.0.0.1:${port}/cartoon/page.html?scene=/scene/${encodeURIComponent(path.basename(sceneFile))}`);
await page.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
const meta = await page.evaluate(() => ({ fps: window.FPS || 30, frames: window.FRAMES || 1 }));
console.log(`scene ready: ${meta.frames} frames at ${meta.fps} fps (${(meta.frames / meta.fps).toFixed(1)} s)`);

const frames2 = frames;
for (const f of frames2) {
  const out = await page.evaluate(async (fr) => {
    await window.renderFrame(fr);
    const C = window.CARTOON;
    const T = await import('three');
    const rc = new T.Raycaster();
    const dir = new T.Vector3();
    C.camera.getWorldDirection(dir);
    const res = [];
    const cast = (origin, d, label) => {
      rc.set(origin, d.clone().normalize()); rc.far = 60;
      const hits = rc.intersectObjects(C.scene.children, true).filter(h => h.object.visible && h.object.type !== 'Points');
      const h = hits[0];
      if (!h) { res.push([label, 'NOTHING', '', '', '', '']); return; }
      const o = h.object;
      const col = o.material && o.material.color ? '#' + o.material.color.getHexString() : (o.material && o.material.map ? 'tex' : '?');
      res.push([label, h.distance.toFixed(2), o.type, o.geometry ? o.geometry.type : '', col,
        o.position.toArray().map(v => v.toFixed(2)).join(',')]);
    };
    cast(C.camera.position.clone(), dir.clone(), 'center');
    const wp = new T.Vector3(-0.10, 1.00, -1.00);
    cast(C.camera.position.clone(), wp.clone().sub(C.camera.position), 'towarung');
    const wp2 = new T.Vector3(-0.34, 1.30, -0.30);
    cast(C.camera.position.clone(), wp2.clone().sub(C.camera.position), 'tosari');
    return {cam: C.camera.position.toArray().map(v => v.toFixed(2)).join(','), dir: dir.toArray().map(v => v.toFixed(2)).join(','), res};
  }, f);
  console.log('FRAME ' + f + ' cam=' + out.cam + ' dir=' + out.dir);
  for (const r of out.res) console.log('   ' + r.join(' | '));
}
await browser.close();
srv.close();
