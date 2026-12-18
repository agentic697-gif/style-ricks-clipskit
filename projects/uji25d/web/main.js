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

// ---------- painted textures: bright, a few colours, brush marks ----------
const floorTex = cv(512, 512, (g, w, h) => {
  g.fillStyle = '#d7d2c4'; g.fillRect(0, 0, w, h);
  const n = 4, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = ['#dcd7ca', '#d4cfc1', '#d9d4c6', '#dedacd'][(i * 3 + j) % 4];
    g.fillRect(i * t + 2, j * t + 2, t - 4, t - 4);
    for (let k = 0; k < 3; k++) brush(g, i * t + 6 + rnd() * (t - 20), j * t + 6 + rnd() * (t - 20), i * t + 20 + rnd() * (t - 20), j * t + 10 + rnd() * (t - 20), 1.4, '#c6c0b1', 0.18);
  }
  g.strokeStyle = '#b3ada0'; g.lineWidth = 4;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * t, 0); g.lineTo(i * t, h); g.moveTo(0, i * t); g.lineTo(w, i * t); g.stroke(); }
});
floorTex.repeat.set(4, 4);
const wallTex = cv(512, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f5f1e6'); gr.addColorStop(1, '#eae4d4');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 34; i++) { const x = rnd() * w, y = rnd() * h; brush(g, x, y, x + 26 + rnd() * 60, y + (rnd() - 0.5) * 20, 1.3, '#d5cfbd', 0.13); }
});
const posterTex = cv(384, 512, (g, w, h) => {
  g.fillStyle = '#fdf7e8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2ec4b6'; g.fillRect(0, 0, w, 86);
  g.fillStyle = '#1F2340'; g.font = '900 44px "Noto Sans", sans-serif'; g.textAlign = 'center'; g.fillText('OTOT', w / 2, 60);
  // a simple muscle diagram: two bellies with tendon ends
  for (const cx of [w * 0.32, w * 0.68]) {
    g.fillStyle = '#e2585f'; g.beginPath(); g.ellipse(cx, 250, 54, 120, 0, 0, 6.283); g.fill();
    g.strokeStyle = '#c9484f'; g.lineWidth = 6;
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(cx - 44, 250 + i * 30); g.lineTo(cx + 44, 250 + i * 30); g.stroke(); }
    g.fillStyle = '#f2e6c8'; g.fillRect(cx - 16, 96, 32, 40); g.fillRect(cx - 16, 366, 32, 40);
  }
  g.fillStyle = '#1F2340'; g.font = '700 30px "Noto Sans", sans-serif'; g.fillText('serat otot', w / 2, 450);
});
const rugTex = cv(256, 256, (g, w, h) => {
  g.fillStyle = '#2ec4b6'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#1f9e93'; g.lineWidth = 14; g.strokeRect(18, 18, w - 36, h - 36);
  g.strokeStyle = '#8fe0d8'; g.lineWidth = 6; g.strokeRect(44, 44, w - 88, h - 88);
});

// ---------- materials ----------
const M = {
  floor: toon({ map: floorTex }), wall: toon({ map: wallTex }),
  wood: toon({ color: '#c98f52' }), woodD: toon({ color: '#a5713c' }), woodL: toon({ color: '#e0ad72' }),
  white: toon({ color: '#f7f2e6' }), teal: toon({ color: '#2ec4b6' }), navy: toon({ color: '#26324a' }),
  metal: toon({ color: '#9aa7ad' }), glass: new THREE.MeshBasicMaterial({ color: '#d6ecff' }),
  bulb: new THREE.MeshBasicMaterial({ color: '#ffe9b8' }), leaf: toon({ color: '#4f9c58' }),
  pot: toon({ color: '#d4703f' }), rug: toon({ map: rugTex }),
  bottle: toon({ color: '#7fd3ea' }), foam: toon({ color: '#e2585f' }), clay: toon({ color: '#d4703f' }),
};

// ---------- the room ----------
const add = (geo, mat, x, y, z, opts = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (opts.rot) m.rotation.set(...opts.rot); m.castShadow = opts.cast ?? true; m.receiveShadow = true; scene.add(m); return m; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
add(new THREE.PlaneGeometry(16, 16), M.floor, 0, 0, 0, { rot: [-Math.PI / 2, 0, 0] });
add(new THREE.PlaneGeometry(16, 8), M.wall, 0, 4, -3.6);
add(new THREE.PlaneGeometry(16, 0.18), toon({ color: '#d9a441' }), 0, 1.15, -3.58, { cast: false });  // ochre wall band, as in the kit

// window with a real frame, mullions and a sill
const WX = -2.0, WY = 2.05, WW = 1.9, WH = 1.5, WZ = -3.55;
add(box(WW, WH, 0.06), M.glass, WX, WY, WZ - 0.02, { cast: false });
add(box(WW + 0.18, 0.12, 0.18), M.white, WX, WY + WH / 2 + 0.06, WZ);          // head
add(box(WW + 0.18, 0.12, 0.18), M.white, WX, WY - WH / 2 - 0.06, WZ);          // sill base
add(box(WW + 0.26, 0.07, 0.3), M.woodL, WX, WY - WH / 2 - 0.15, WZ + 0.06);    // sill
add(box(0.12, WH + 0.12, 0.18), M.white, WX - WW / 2 - 0.06, WY, WZ);          // jambs
add(box(0.12, WH + 0.12, 0.18), M.white, WX + WW / 2 + 0.06, WY, WZ);
add(box(0.07, WH, 0.08), M.white, WX, WY, WZ, { cast: false });                // mullions
add(box(WW, 0.07, 0.08), M.white, WX, WY, WZ, { cast: false });

// table with legs and an apron
const TX = 0.5, TZ = -1.45, TW = 2.5, TD = 1.1, TH = 0.95;
add(box(TW, 0.09, TD), M.wood, TX, TH, TZ);
add(box(TW - 0.3, 0.16, TD - 0.3), M.woodD, TX, TH - 0.13, TZ);
for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.1, TH - 0.1, 0.1), M.woodD, TX + sx * (TW / 2 - 0.14), (TH - 0.1) / 2, TZ + sz * (TD / 2 - 0.14));

// chair (seat, back, four legs)
const CX = -1.15, CZ = 0.1;
add(box(0.62, 0.09, 0.62), M.teal, CX, 0.52, CZ);
add(box(0.62, 0.62, 0.08), M.teal, CX, 0.83, CZ - 0.27);
for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.07, 0.5, 0.07), M.woodD, CX + sx * 0.24, 0.25, CZ + sz * 0.24);

// props on the table: bottle, foam roller, mug
add(new THREE.CylinderGeometry(0.075, 0.075, 0.34, 14), M.bottle, TX - 0.55, TH + 0.21, TZ + 0.1);
add(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 12), M.navy, TX - 0.55, TH + 0.4, TZ + 0.1);
add(new THREE.CylinderGeometry(0.13, 0.13, 0.62, 16), M.foam, TX + 0.1, TH + 0.18, TZ - 0.05, { rot: [0, 0, Math.PI / 2] });
add(new THREE.CylinderGeometry(0.1, 0.09, 0.17, 14), M.clay, TX - 0.95, TH + 0.13, TZ + 0.3);

// plant in the corner: pot + leaves, the cheap way to add a second colour to a room
add(new THREE.CylinderGeometry(0.24, 0.19, 0.42, 14), M.pot, 1.95, 0.21, -2.75);
const leafGeo = new THREE.SphereGeometry(0.17, 10, 8); leafGeo.scale(0.55, 1.9, 0.4);
for (let i = 0; i < 6; i++) {
  const a = i / 6 * 6.283 + 0.4, lean = 0.34 + (i % 2) * 0.1;
  const L = add(leafGeo, M.leaf, 1.95 + Math.cos(a) * 0.12, 0.78 + (i % 3) * 0.09, -2.75 + Math.sin(a) * 0.12, { cast: false });
  L.rotation.set(Math.sin(a) * lean, a, -Math.cos(a) * lean);
}

// wall poster and hanging lamp
add(new THREE.PlaneGeometry(0.9, 1.2), toon({ map: posterTex }), 1.55, 2.35, -3.52);
add(box(0.03, 1.15, 0.03), M.metal, 0.05, 3.15, -1.7, { cast: false });
add(new THREE.ConeGeometry(0.32, 0.3, 20, 1, true), M.metal, 0.05, 2.55, -1.7);
const bulb = add(new THREE.SphereGeometry(0.09, 12, 10), M.bulb, 0.05, 2.45, -1.7, { cast: false });

// ---------- light ----------
const hemi = new THREE.HemisphereLight('#eef4ff', '#cfc7b6', 1.35); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2.8); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0007; sun.shadow.normalBias = 0.015; sun.shadow.radius = 1;
sun.position.set(-3.6, 5.2, 2.4); sun.target.position.set(-0.4, 1.0, -1.6); scene.add(sun, sun.target);
const lamp = new THREE.PointLight('#fff2d6', 1.1, 6, 2); lamp.position.set(0.05, 2.4, -1.7); scene.add(lamp);
scene.fog = new THREE.FogExp2('#eef2f6', 0.012);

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
const FRIEND = { outfit: 'tee', top: '#e8a13a', pants: '#3a4a5a', shoes: '#241d1a', hair: '#3b2a1c', hairStyle: 'hair', skin: '#f0cfae' };
const host = makeActor(HOST, { expr: 'smile', look: -0.2, L: 'hip', R: 'point', weight: 0.9, blink: 0 }, 1.62);
host.grp.position.set(0.85, 0, 0.45);
const friend = makeActor(FRIEND, { expr: 'nervous', look: 0.3, L: 'hip', R: 'hang', pose: 'sit', weight: 0.9, blink: 0 }, 1.56);
friend.grp.position.set(CX, 0.52, CZ + 0.02);     // seated on the chair: the pose origin is the seat
friend.blob.position.set(0, 0.012 - 0.52, 0.06);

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

const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 4.8 },
  ink: { value: INK_V3 }, exposure: { value: 1.02 }, sat: { value: 1.04 }, vig: { value: 0.05 }, haze: { value: new THREE.Color('#eef2f6') }, dbg: { value: 0 } };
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
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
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
      c = mix(c, haze, clamp(hz, 0., 0.08));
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
  focus: { value: 4.4 }, cinf: { value: 2.2 }, near: { value: 1 }, bstr: { value: 0.26 } };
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
    return { pos: [-0.35 + 0.08 * u, 1.6 + 0.05 * u, 5.6 - 0.45 * u], look: [-0.15 + 0.08 * u, 1.16, -0.5], fov: 52 - 1 * u };
  }
  return { pos: [0.55 + 0.15 * u, 1.5 + 0.02 * u, 4.6 - 0.3 * u], look: [0.8 + 0.08 * u, 1.25, -0.2], fov: 40 - 2 * u };  // medium on the host
};

window.renderFrame = (f) => {
  const C = camAt(f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look);
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  for (const a of [host, friend]) a.mesh.lookAt(camera.position.x, a.mesh.getWorldPosition(new THREE.Vector3()).y, camera.position.z);
  dofU.focus.value = Math.hypot(C.pos[0] - (f >= 48 ? 0.85 : 0.2), C.pos[2] - 0.1);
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
