// 2.5D test scene, round 2 — one real room, two characters, two shots.
// Ported from vendor/sen-yapardin-2.5d/cartoon/look.js: painted set, ink lines on the set only,
// haze, depth blur, bloom, contact shadows, and a camera that keeps moving.
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';

const W = 1080, H = 1920, FPS = 24, TOTAL = 96;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, W / H, 0.05, 120);
const INK_HEX = '#2e211d';                       // exactly the ink rick.js draws with
const INK_V3 = new THREE.Color(INK_HEX);

// ---------- helpers ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (o) => new THREE.MeshToonMaterial({ gradientMap: grad, ...o });
const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const rnd = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const brush = (g, x1, y1, x2, y2, w, col = INK_HEX, op = 0.4) => {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  g.save(); g.globalAlpha = op; g.fillStyle = col; g.beginPath();
  const steps = 10, a = [], b = [];
  for (let i = 0; i <= steps; i++) { const t = i / steps, ww = w * (0.55 + 0.45 * Math.sin(Math.PI * t)) / 2;
    a.push([x1 + dx * t + nx * ww, y1 + dy * t + ny * ww]); b.push([x1 + dx * t - nx * ww, y1 + dy * t - ny * ww]); }
  g.moveTo(...a[0]); for (const p of a.slice(1)) g.lineTo(...p); for (const p of b.reverse()) g.lineTo(...p); g.closePath(); g.fill(); g.restore();
};

// ---------- painted textures: warm daylight, brightest at the window, tan further away ----------
// measured on the sample: wall at the window (230,227,212), middle (206,190,154), shade (181,163,123)
const mottle = (g, w, h, n, rgb, op, rmin, rmax) => {
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, r = rmin + rnd() * (rmax - rmin);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${rgb},${op})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
  }
};
const floorTex = cv(512, 512, (g, w, h) => {
  const n = 4, t = w / n;
  g.fillStyle = '#c9c4b4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = ['#ded9cb', '#d9d4c5', '#dcd7c8', '#e1dccf'][(i + j * 3) % 4];
    g.fillRect(i * t + 3, j * t + 3, t - 6, t - 6);
    g.fillStyle = 'rgba(255,255,255,0.30)'; g.fillRect(i * t + 3, j * t + 3, t - 6, 5);
  }
});
floorTex.repeat.set(6, 6);
// the daylight wash on the tiles: one soft radial from the window foot, multiplied over the floor
const floorWash = cv(1024, 1024, (g, w, h) => {
  const s = w / 18, cx = (-1.75 + 9) * s, cy = (-3.4 + 9) * s;     // window foot in texture space
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 9.5 * s);
  gr.addColorStop(0.00, '#ffffff'); gr.addColorStop(0.20, '#fffdf6'); gr.addColorStop(0.48, '#fdf8ec');
  gr.addColorStop(0.74, '#fbf4e4'); gr.addColorStop(1.00, '#f8f0dd');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
// the cream wall: near white at the window, warm tan away from it (unlit, so the measured colours land as painted)
const WALL_PX = 114;
const wallTex = cv(Math.round(18 * WALL_PX), Math.round(7 * WALL_PX), (g, w, h) => {
  // bright cream around the window, warming to tan as the wall runs away from it (u 0.40 is the window)
  const lin = g.createLinearGradient(0, 0, w, 0);
  lin.addColorStop(0.00, '#ded3b5'); lin.addColorStop(0.22, '#efeadb'); lin.addColorStop(0.40, '#f6f3e7');
  lin.addColorStop(0.50, '#eae4d1'); lin.addColorStop(0.60, '#ddd1b0'); lin.addColorStop(0.72, '#cebd98');
  lin.addColorStop(0.85, '#c5b38b'); lin.addColorStop(1.00, '#c0ae86');
  g.fillStyle = lin; g.fillRect(0, 0, w, h);
  const vert = g.createLinearGradient(0, 0, 0, h);
  vert.addColorStop(0.00, 'rgba(255,253,244,0.34)'); vert.addColorStop(0.45, 'rgba(255,255,255,0)');
  vert.addColorStop(1.00, 'rgba(198,180,146,0.16)');
  g.fillStyle = vert; g.fillRect(0, 0, w, h);
  const cx = (-1.75 + 9) * WALL_PX, cy = (7 - 2.0) * WALL_PX;      // the hot spot the window throws on the wall
  const hot = g.createRadialGradient(cx, cy, 0, cx, cy, 2.6 * WALL_PX);
  hot.addColorStop(0, 'rgba(255,253,246,0.55)'); hot.addColorStop(1, 'rgba(255,253,246,0)');
  g.fillStyle = hot; g.fillRect(0, 0, w, h);
  mottle(g, w, h, 30, '150,130,92', 0.035, 60, 210);
  mottle(g, w, h, 12, '255,252,240', 0.05, 80, 260);
});
const wallTex2 = cv(Math.round(18 * WALL_PX), Math.round(7 * WALL_PX), (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, '#e8e2ce'); gr.addColorStop(0.5, '#d8cba8'); gr.addColorStop(1, '#c6b48d');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  mottle(g, w, h, 20, '150,130,92', 0.035, 60, 210);
});
// the window pane: bright cream-white daylight, a soft green tint low in the glass
const glassTex = cv(512, 384, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0.00, '#fffdf6'); gr.addColorStop(0.34, '#fffefb'); gr.addColorStop(0.62, '#fbf8ec');
  gr.addColorStop(0.84, '#eef1df'); gr.addColorStop(1.00, '#e4ebd5');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(206,190,152,0.20)'; g.fillRect(w * 0.09, h * 0.26, w * 0.25, h * 0.56);
  g.fillStyle = 'rgba(198,205,174,0.18)'; g.fillRect(w * 0.56, h * 0.20, w * 0.33, h * 0.62);
});
const benchTex = cv(512, 256, (g, w, h) => {
  g.fillStyle = '#dcb277'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { const y = i * h / 4; g.fillStyle = i % 2 ? '#d8ad71' : '#e0b87e'; g.fillRect(0, y + 2, w, h / 4 - 4); g.fillStyle = 'rgba(138,96,50,0.40)'; g.fillRect(0, y, w, 2); }
  for (let i = 0; i < 12; i++) { const x = rnd() * w; g.fillStyle = 'rgba(160,112,60,0.18)'; g.fillRect(x, rnd() * h, 40 + rnd() * 90, 2); }
});
const signTex = cv(640, 400, (g, w, h) => {
  g.fillStyle = '#1F2340'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 132px "Noto Sans", sans-serif';
  g.fillText('EH KOK', w / 2, h * 0.30); g.fillText('BISA', w / 2, h * 0.62);
  g.fillStyle = '#2ec4b6'; g.fillRect(w * 0.14, h * 0.85, w * 0.72, h * 0.075);
});
const canTex = cv(256, 256, (g, w, h) => {
  g.fillStyle = '#c0272d'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f4efe4'; g.fillRect(28, 74, w - 56, 108);
  g.fillStyle = '#c0272d'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 40px "Noto Sans", sans-serif'; g.fillText('SODA', w / 2, 112);
  g.font = '700 22px "Noto Sans", sans-serif'; g.fillText('330 ml', w / 2, 156);
});

// ---------- materials ----------
const M = {
  floor: toon({ map: floorTex, color: '#ffffff' }), bench: toon({ map: benchTex, color: '#ffffff' }),
  wall: new THREE.MeshBasicMaterial({ map: wallTex }), wall2: new THREE.MeshBasicMaterial({ map: wallTex2 }),
  wood: toon({ color: '#d2a068' }), woodD: toon({ color: '#a97b48' }), lis: toon({ color: '#c9a55e' }),
  white: new THREE.MeshBasicMaterial({ color: '#f7f4ec' }), glass: new THREE.MeshBasicMaterial({ map: glassTex }),
  sign: new THREE.MeshBasicMaterial({ map: signTex }), can: toon({ map: canTex }), canTop: toon({ color: '#b9bec5' }),
  sugar: toon({ color: '#e9e4d6' }),
};

// ---------- the room: cream wall with a wood lis, pale window, light grey tiles, one low wooden bench ----------
const add = (geo, mat, x, y, z, opts = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (opts.rot) m.rotation.set(...opts.rot); m.castShadow = opts.cast ?? true; m.receiveShadow = true; scene.add(m); return m; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const WALL_Z = -3.4, WALL_X = -3.6, LIS_Y = 1.16;
add(new THREE.PlaneGeometry(18, 18), M.floor, 0, 0, 0, { rot: [-Math.PI / 2, 0, 0], cast: false });
{ // the daylight wash, multiplied over the tiles so the floor is warm near the window and still ceramic
  const wash = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshBasicMaterial({ map: floorWash, transparent: true, blending: THREE.MultiplyBlending, depthWrite: false }));
  wash.rotation.x = -Math.PI / 2; wash.position.set(0, 0.002, 0); wash.userData.ndSkip = true; wash.renderOrder = 1; scene.add(wash);
}
add(new THREE.PlaneGeometry(18, 7), M.wall, 0, 3.5, WALL_Z, { cast: false });
add(new THREE.PlaneGeometry(18, 7), M.wall2, WALL_X, 3.5, 0, { rot: [0, Math.PI / 2, 0], cast: false });
add(box(18, 0.17, 0.05), M.lis, 0, LIS_Y, WALL_Z + 0.03, { cast: false });
add(box(0.05, 0.17, 18), M.lis, WALL_X + 0.03, LIS_Y, 0, { cast: false });

const WX = -1.75, WY = 2.0, WW = 1.7, WH = 1.35, WZ = WALL_Z + 0.02;
add(new THREE.PlaneGeometry(WW, WH), M.glass, WX, WY, WZ + 0.01, { cast: false });
add(box(WW + 0.2, 0.11, 0.14), M.white, WX, WY + WH / 2 + 0.05, WZ);
add(box(WW + 0.2, 0.11, 0.14), M.white, WX, WY - WH / 2 - 0.05, WZ);
add(box(WW + 0.34, 0.08, 0.24), M.white, WX, WY - WH / 2 - 0.14, WZ + 0.06);
add(box(0.09, WH + 0.1, 0.09), M.white, WX - WW / 2 - 0.045, WY, WZ);
add(box(0.09, WH + 0.1, 0.09), M.white, WX + WW / 2 + 0.045, WY, WZ);
add(box(0.06, WH, 0.07), M.white, WX, WY, WZ + 0.02, { cast: false });
add(box(WW, 0.06, 0.07), M.white, WX, WY, WZ + 0.02, { cast: false });

const BX = 0.75, BZ = -2.55, BW = 2.9, BD = 0.72, BH = 0.74;
add(box(BW, 0.1, BD), M.bench, BX, BH, BZ);
add(box(BW - 0.1, 0.16, BD - 0.1), M.woodD, BX, BH - 0.13, BZ);
for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.1, BH - 0.1, 0.1), M.woodD, BX + sx * (BW / 2 - 0.12), (BH - 0.1) / 2, BZ + sz * (BD / 2 - 0.12));

add(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 20), M.can, BX - 1.0, BH + 0.17, BZ + 0.06);
add(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 20), M.canTop, BX - 1.0, BH + 0.3, BZ + 0.06, { cast: false });
const CUBE = 0.135;
const cube = (x, y, z) => add(box(CUBE, CUBE, CUBE), M.sugar, x, y, z);
const TOPY = BH + 0.05 + CUBE / 2;                        // the cube bottom sits on the bench top
for (let i = 0; i < 3; i++) cube(BX + 0.45 + i * (CUBE + 0.012), TOPY, BZ + 0.06);
for (let i = 0; i < 2; i++) cube(BX + 0.52 + i * (CUBE + 0.012), TOPY + CUBE + 0.006, BZ + 0.06);
cube(BX + 0.59, TOPY + 2 * (CUBE + 0.006), BZ + 0.06);
add(box(0.85, 0.52, 0.03), M.sign, 1.05, 2.62, WALL_Z + 0.03);   // the small wall sign: EH KOK / BISA, two lines as in the sample

const CX = -0.78, CZ = -0.55, CH_ = 0.5;                    // seat height stays: the dangling feet still reach the floor
add(box(0.44, 0.06, 0.42), M.wood, CX, CH_, CZ);
add(box(0.44, 0.42, 0.06), M.wood, CX, CH_ + 0.25, CZ - 0.18);
for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.06, CH_ - 0.04, 0.06), M.woodD, CX + sx * 0.17, (CH_ - 0.04) / 2, CZ + sz * 0.16);

// ---------- light: warm daylight from the window, crisp shadow on the tiles ----------
// the wall is unlit and carries the painted daylight gradient, so the measured colours land exactly as painted
const hemi = new THREE.HemisphereLight('#ffffff', '#d6cfc0', 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff8ee', 2.9); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0007; sun.shadow.normalBias = 0.015; sun.shadow.radius = 1;
sun.position.set(-3.0, 4.6, 2.4); sun.target.position.set(0.2, 0.9, -1.6); scene.add(sun, sun.target);
// warm bounce from the window side: keeps the shade side warm instead of grey, and the shadow soft-edged but firm
const bounce = new THREE.DirectionalLight('#fff2dc', 0.6);
bounce.position.set(-4.2, 2.2, -5.0); bounce.target.position.set(0.4, 0.6, -0.4); scene.add(bounce, bounce.target);
scene.fog = null;

// ---------- characters: cut-outs drawn by rick.js, unlit so the set light cannot tint them ----------
const CW = 700, CH = 1400, FEET_PX = 1360;       // feet 40 px above the canvas bottom
const cardNdMat = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const thinCtx = (g, k) => new Proxy(g, {
  set: (t, p, v) => { t[p] = (p === 'lineWidth' && typeof v === 'number') ? v * k : v; return true; },
  get: (t, p) => { const v = t[p]; return typeof v === 'function' ? v.bind(t) : v; },
});
const makeActor = (looks, pose, height) => {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH;
  const g = c.getContext('2d');
  const originRow = (pose && pose.pose === 'sit') ? FEET_PX - 168 * 1.95 : FEET_PX;   // a seated body hangs 168 units below the seat
  g.translate(CW / 2, originRow); g.scale(1.95, 1.95);
  T.rick(thinCtx(g, 1.0), looks, pose);   // native rick.js weight: same ink and same thickness as the set
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const h = height, w = h * CW / CH;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5 }));
  mesh.castShadow = true;          // the cut-out casts its own firm shadow on the tiles, as in the sample
  mesh.userData.nd = cardNdMat(tex);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.62, w * 0.3), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.userData.ndSkip = true;
  const grp = new THREE.Group(); grp.add(mesh); grp.add(blob);
  mesh.position.y = h * (originRow / CH) - h / 2;
  blob.position.set(0, 0.012, 0.06);
  scene.add(grp);
  return { grp, mesh, blob, h };
};
const blobTex = cv(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(45,30,20,0.8)'); gr.addColorStop(0.55, 'rgba(45,30,20,0.3)'); gr.addColorStop(1, 'rgba(45,30,20,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

const HOST = { outfit: 'hoodie', top: '#2ec4b6', pants: '#26343c', shoes: '#1b2228', hair: '#2b211c', hairStyle: 'hair', skin: '#f0cfae' };
const FRIEND = { outfit: 'tee', top: '#e8a13a', pants: '#e8a13a', shoes: '#241d1a', hair: '#3b2a1c', hairStyle: 'hair', skin: '#f0cfae' };
const host = makeActor(HOST, { expr: 'smile', look: -0.35, L: 'hang', R: 'hang', weight: 0.9, blink: 0 }, 1.62);
host.grp.position.set(0.62, 0, -1.15);
const friend = makeActor(FRIEND, { expr: 'nervous', look: 0.3, L: 'hang', R: 'hang', pose: 'sit', weight: 0.9, blink: 0 }, 1.56);
friend.grp.position.set(CX, CH_ + 0.035, CZ + 0.01);     // seated on the chair: the pose origin is the seat
friend.blob.position.set(0, 0.012 - (CH_ + 0.035), 0.06);

// ---------- ink pass: set only, in the same brown rick.js draws with ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});

// ---------- render targets and passes ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const bw = W >> 1, bh = H >> 1;
const rtB1 = new THREE.WebGLRenderTarget(bw, bh, { type: THREE.HalfFloatType }), rtB2 = new THREE.WebGLRenderTarget(bw, bh, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fsScene = (mat) => { const s = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); q.frustumCulled = false; s.add(q); return s; };
const vsQuad = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 2.7 },
  ink: { value: INK_V3 }, exposure: { value: 1.0 }, sat: { value: 1.0 }, vig: { value: 0.0 }, haze: { value: new THREE.Color('#f4f1e6') }, dbg: { value: 0 } };
const inkScene = fsScene(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: vsQuad,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, exposure, dbg; uniform vec3 ink, haze; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .6, 1.3);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.022, .065, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(40., 140., d)*.75);
  }
  void main(){
    vec4 nc = texture2D(nd, vUv); bool isCard = dot(nc.rgb, nc.rgb) < .01 && nc.a > .0001;
    vec3 c = texture2D(col, vUv).rgb;
    if (!isCard) {
      float e = edgeAt(vUv, px);
      if (dbg > .5) { gl_FragColor = vec4(vec3(e), 1.); return; }
      c = mix(c, ink, clamp(e * 1.5, 0., 1.));
      float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
      float d = texture2D(nd, vUv).a; float hz = 1. - exp(-0.02 * 0.02 * d * d * 7.0);
      c = mix(c, haze, 0.0);
      vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
      c *= exposure;
    }
    gl_FragColor = vec4(c,1.); }` }));

const brightU = { src: { value: rtInk.texture }, thr: { value: 0.92 } };
const brightScene = fsScene(new THREE.ShaderMaterial({ uniforms: brightU, vertexShader: vsQuad,
  fragmentShader: `uniform sampler2D src; uniform float thr; varying vec2 vUv;
  void main(){ vec3 c = texture2D(src, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(thr, thr + .18, l), 1.); }` }));
const blurU = { src: { value: null }, dir: { value: new THREE.Vector2(1, 0) }, res: { value: new THREE.Vector2(bw, bh) } };
const blurScene = fsScene(new THREE.ShaderMaterial({ uniforms: blurU, vertexShader: vsQuad,
  fragmentShader: `uniform sampler2D src; uniform vec2 dir, res; varying vec2 vUv;
  void main(){ vec3 a = vec3(0.); float ws = 0.;
    for (int i=-6;i<=6;i++){ float fi = float(i); float w = exp(-fi*fi/18.);
      a += texture2D(src, vUv + dir*fi/res).rgb * w; ws += w; }
    gl_FragColor = vec4(a/ws, 1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, bloom: { value: rtB1.texture }, res: { value: new THREE.Vector2(W, H) },
  focus: { value: 4.4 }, cinf: { value: 1.1 }, near: { value: 1 }, bstr: { value: 0.0 } };
const dofScene = fsScene(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: vsQuad,
  fragmentShader: `uniform sampler2D src, nd, bloom; uniform vec2 res; uniform float focus, cinf, near, bstr; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv); vec3 base;
    if (c0 < .6) base = texture2D(src, vUv).rgb;
    else { vec3 acc = vec3(0.); float wsum = 0.;
      for (int i=0;i<40;i++){ float fi = float(i); float r = sqrt((fi+.5)/40.); float a = fi*2.39996;
        vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
        float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
        acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
      base = acc/max(wsum,1e-3); }
    base += texture2D(bloom, vUv).rgb * bstr;
    gl_FragColor = vec4(base, 1.); }` }));
dofScene.children[0].material.toneMapped = false;

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0;
      if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

// ---------- two shots ----------
const ease = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const SHOTS = [{ a: 0, b: 47 }, { a: 48, b: 95 }];
const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[1];
const camAt = (f) => {
  const S = shotAt(f), u = ease((f - S.a) / Math.max(1, S.b - S.a));
  if (S.a === 0) {   // wide: see the whole room, then creep toward the host
    return { pos: [-0.15 + 0.04 * u, 1.34 + 0.02 * u, 3.95 - 0.3 * u], look: [-0.15 + 0.04 * u, 1.2, -1.7], fov: 50 - 1 * u };
  }
  return { pos: [0.3 + 0.1 * u, 1.34 + 0.02 * u, 2.1 - 0.2 * u], look: [0.5 + 0.08 * u, 1.3, -1.3], fov: 40 - 2 * u };  // medium on the host
};

window.renderFrame = (f) => {
  const C = camAt(f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look);
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  for (const a of [host, friend]) a.mesh.lookAt(camera.position.x, a.mesh.getWorldPosition(new THREE.Vector3()).y, camera.position.z);
  dofU.focus.value = Math.hypot(C.pos[0] - (f >= 48 ? 0.62 : -0.2), C.pos[2] + 1.15);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled;
  renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  renderer.setRenderTarget(rtB1); renderer.render(brightScene, fsCam);
  blurU.src.value = rtB1.texture; blurU.dir.value.set(1, 0); renderer.setRenderTarget(rtB2); renderer.render(blurScene, fsCam);
  blurU.src.value = rtB2.texture; blurU.dir.value.set(0, 1); renderer.setRenderTarget(rtB1); renderer.render(blurScene, fsCam);
  if (window.DEBUG_INK) { const m = new THREE.MeshBasicMaterial({ map: rtInk.texture }); renderer.setRenderTarget(null); renderer.render(fsScene(m), fsCam); return true; }
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
