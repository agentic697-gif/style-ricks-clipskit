// 2.5D test scene — painted set + rick.js character + creeping camera.
// Port of the useful parts of vendor/sen-yapardin-2.5d (look.js): painted 3D set, ink lines on every edge,
// haze, depth blur, bloom, contact shadow, and a camera that never stands still.
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';

const W = 1080, H = 1920, FPS = 24, TOTAL = 72;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, W / H, 0.05, 120);
const rx = (a) => a * Math.PI / 180;
const INK = '#2e211d';

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (o) => new THREE.MeshToonMaterial({ gradientMap: grad, ...o });
const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const brush = (g, x1, y1, x2, y2, w, col = INK, op = 0.55) => {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  g.save(); g.globalAlpha = op; g.fillStyle = col; g.beginPath();
  const steps = 10, a = [], b = [];
  for (let i = 0; i <= steps; i++) { const t = i / steps, ww = w * (0.55 + 0.45 * Math.sin(Math.PI * t)) / 2;
    a.push([x1 + dx * t + nx * ww, y1 + dy * t + ny * ww]); b.push([x1 + dx * t - nx * ww, y1 + dy * t - ny * ww]); }
  g.moveTo(...a[0]); for (const p of a.slice(1)) g.lineTo(...p); for (const p of b.reverse()) g.lineTo(...p); g.closePath(); g.fill(); g.restore();
};

// painted textures: flat colour, soft shading, a few freehand brush lines
const floorTex = cv(512, 512, (g, w, h) => {
  g.fillStyle = '#c89a68'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { const y = i * h / 8; g.fillStyle = i % 2 ? '#b1814f' : '#c2925f'; g.fillRect(0, y, w, h / 8 - 2); brush(g, 0, y + h / 8 - 1, w, y + h / 8 - 1, 3, '#7a5230', 0.5); }
  for (let i = 0; i < 26; i++) { const x = rnd() * w, y = rnd() * h; brush(g, x, y, x + 40 + rnd() * 90, y + (rnd() - 0.5) * 4, 1.6, '#8a6038', 0.25); }
  for (let i = 0; i < 60; i++) { g.globalAlpha = 0.05; g.fillStyle = '#5a3a20'; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 3, 0, 6.283); g.fill(); }
});
floorTex.repeat.set(3, 3);
const wallTex = cv(512, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f2e2c4'); gr.addColorStop(1, '#e2cba4');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { const x = rnd() * w, y = rnd() * h; brush(g, x, y, x + 30 + rnd() * 70, y + (rnd() - 0.5) * 26, 1.4, '#b99a6a', 0.18); }
  g.globalAlpha = 0.5; g.strokeStyle = '#c2a271'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h * 0.72); g.lineTo(w, h * 0.72); g.stroke(); g.globalAlpha = 1;
});
const M = {
  floor: toon({ map: floorTex }), wall: toon({ map: wallTex }),
  wood: toon({ color: '#8a5c34' }), woodD: toon({ color: '#6e4726' }),
  cloth: toon({ color: '#3f6f6a' }), metal: toon({ color: '#7d8a90' }),
  glass: new THREE.MeshBasicMaterial({ color: '#cfe6ff' }),
  bulb: new THREE.MeshBasicMaterial({ color: '#ffe4a8' }),
  rug: toon({ color: '#a8544a' }),
};

// ---------- the set ----------
const add = (geo, mat, x, y, z, opts = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; scene.add(m); return m; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
add(new THREE.PlaneGeometry(14, 14), M.floor, 0, 0, 0).rotation.x = -Math.PI / 2;
add(new THREE.PlaneGeometry(14, 7), M.wall, 0, 3.5, -3.2);
add(box(3.4, 0.9, 0.7), M.wood, -1.5, 0.45, -2.2);                 // counter
add(box(3.5, 0.08, 0.78), M.woodD, -1.5, 0.92, -2.2);
add(box(0.7, 1.2, 0.6), M.woodD, 1.6, 0.6, -2.4);                  // crate
add(box(0.6, 0.5, 0.5), M.wood, 1.55, 1.35, -2.4);
add(new THREE.PlaneGeometry(1.5, 1.1), M.glass, -1.5, 1.9, -3.15);  // window
add(box(1.66, 1.26, 0.08), M.woodD, -1.5, 1.9, -3.22);
add(new THREE.PlaneGeometry(3.2, 2.2), M.rug, 0.4, 0.012, -0.6).rotation.x = -Math.PI / 2;
// hanging lamp + its cord
const cord = add(box(0.03, 1.1, 0.03), M.metal, 0.9, 3.0, -1.4); cord.castShadow = false;
add(new THREE.ConeGeometry(0.34, 0.3, 20, 1, true), M.metal, 0.9, 2.42, -1.4);
const bulb = add(new THREE.SphereGeometry(0.1, 12, 10), M.bulb, 0.9, 2.32, -1.4); bulb.castShadow = false;
// a small painted sign on the wall (the kit's trick: painted props carry the eye)
const signTex = cv(256, 128, (g, w, h) => {
  g.fillStyle = '#f3e6c8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a4026'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#3a2a1a'; g.font = '900 44px "Noto Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('UJI 2.5D', w / 2, h / 2);
});
add(new THREE.PlaneGeometry(1.0, 0.5), toon({ map: signTex }), 1.4, 2.6, -3.1);

// ---------- lights: warm key through the window, cool fill, lamp glow ----------
const hemi = new THREE.HemisphereLight('#cfd8ff', '#8a6a44', 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffe6c4', 2.05); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02; sun.shadow.radius = 2;
sun.position.set(-4.5, 5.2, 1.6); sun.target.position.set(-0.5, 0.8, -1.6); scene.add(sun, sun.target);
const lamp = new THREE.PointLight('#ffcf8a', 2.7, 6, 2); lamp.position.set(0.9, 2.28, -1.4); scene.add(lamp);
scene.fog = new THREE.FogExp2('#efdcbe', 0.022);                    // haze, warm, thickens with distance

// ---------- character: rick.js drawn to a card, standing in the set ----------
const HOST = { outfit: 'hoodie', top: '#2ec4b6', pants: '#26343c', shoes: '#1b2228', hair: '#2b211c', hairStyle: 'hair', skin: '#f0cfae' };
const cardCanvas = document.createElement('canvas'); cardCanvas.width = 700; cardCanvas.height = 1400;
const cg = cardCanvas.getContext('2d');
cg.translate(350, 1360); cg.scale(1.95, 1.95);
T.rick(cg, HOST, { expr: 'smile', look: -0.1, L: 'hip', R: 'point', blink: 0, headTilt: 2 });
const cardTex = new THREE.CanvasTexture(cardCanvas); cardTex.colorSpace = THREE.SRGBColorSpace;
const cardMat = new THREE.MeshToonMaterial({ gradientMap: grad, map: cardTex, alphaTest: 0.5, transparent: false });
const CHAR_H = 2.55, CHAR_W = CHAR_H * 700 / 1400;
const character = new THREE.Mesh(new THREE.PlaneGeometry(CHAR_W, CHAR_H), cardMat);
character.position.set(0.15, CHAR_H / 2 - CHAR_H * (40 / 1400), 0.35);   // canvas feet sit 40 px above its bottom edge
character.castShadow = false; character.receiveShadow = false;
scene.add(character);

// contact shadow: a soft dark blob under the feet, the trick that pins a flat cut-out into a painted set
const blobTex = cv(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(40,26,16,0.85)'); gr.addColorStop(0.55, 'rgba(40,26,16,0.34)'); gr.addColorStop(1, 'rgba(40,26,16,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.62), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
blob.rotation.x = -Math.PI / 2; blob.position.set(0.15, 0.014, 0.42); blob.userData.ndSkip = true; scene.add(blob);

// ---------- ink: the set is drawn again as normals+depth, and a brown line goes down wherever either jumps ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
character.userData.nd = cardNd(cardTex);

// ---------- passes ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const bw = W >> 1, bh = H >> 1;
const rtB1 = new THREE.WebGLRenderTarget(bw, bh, { type: THREE.HalfFloatType }), rtB2 = new THREE.WebGLRenderTarget(bw, bh, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fsScene = (mat) => { const s = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); q.frustumCulled = false; s.add(q); return s; };
const vsQuad = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 4.6 },
  exposure: { value: 1.12 }, sat: { value: 1.06 }, vig: { value: 0.2 }, haze: { value: new THREE.Color('#e7cfae') }, dbg: { value: 0 } };
const inkScene = fsScene(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: vsQuad,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, exposure, dbg; uniform vec3 haze; varying vec2 vUv;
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
      c = mix(c, vec3(.02,.014,.012), clamp(e * 1.45, 0., 1.));
      float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
      // haze: distance fog in screen space, warm, only on the set
      float d = texture2D(nd, vUv).a; float hz = 1. - exp(-0.055 * 0.055 * d * d * 7.0);
      c = mix(c, haze, clamp(hz, 0., 0.18));
      vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
      c *= exposure;
    }
    gl_FragColor = vec4(c,1.); }` }));

// bloom: bright pass at half res, two separable blurs, added back in the final composite
const brightU = { src: { value: rtInk.texture }, thr: { value: 0.90 } };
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
  focus: { value: 4.4 }, cinf: { value: 2.4 }, near: { value: 1 }, bstr: { value: 0.30 } };
const dofScene = fsScene(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: vsQuad,
  fragmentShader: `uniform sampler2D src, nd, bloom; uniform vec2 res; uniform float focus, cinf, near, bstr; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    vec3 base;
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
    if (on) { o.userData.mat0 = o.material; if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; } o.material = o.userData.nd || ndMat; }
    else { o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; } }
  });
};

// ---------- the shot: a camera that never stands still (slow creep in, tiny punch, handheld drift) ----------
const ease = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const camAt = (f) => {
  const u = ease(f / (TOTAL - 1));
  const z = 4.9 - 0.85 * u;                    // creep in
  const x = -0.55 + 0.30 * u;                  // drift across
  const y = 1.32 + 0.05 * u;
  const fov = 46 - 3.4 * u;                    // punch-in
  const hx = Math.sin(f * 0.11) * 0.012 + Math.sin(f * 0.037) * 0.018;
  const hy = Math.cos(f * 0.09) * 0.010 + Math.sin(f * 0.029) * 0.012;
  return { pos: [x + hx, y + hy, z], look: [0.15 + 0.06 * u, 1.30 + 0.04 * u, 0.3], fov };
};

window.renderFrame = (f) => {
  const C = camAt(f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look);
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  // the character is a cut-out: keep it facing the camera
  character.lookAt(camera.position.x, character.position.y, camera.position.z);
  dofU.focus.value = Math.hypot(C.pos[0] - character.position.x, C.pos[2] - character.position.z);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normals + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled;
  renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  // ink + grade + haze
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // bloom
  renderer.setRenderTarget(rtB1); renderer.render(brightScene, fsCam);
  blurU.src.value = rtB1.texture; blurU.dir.value.set(1, 0); renderer.setRenderTarget(rtB2); renderer.render(blurScene, fsCam);
  blurU.src.value = rtB2.texture; blurU.dir.value.set(0, 1); renderer.setRenderTarget(rtB1); renderer.render(blurScene, fsCam);
  if (window.DEBUG_ND) { const m = new THREE.MeshBasicMaterial({ map: rtNd.texture }); renderer.setRenderTarget(null); renderer.render(fsScene(m), fsCam); return true; }
  if (window.DEBUG_DEPTH) { const m = new THREE.ShaderMaterial({ uniforms: { nd: { value: rtNd.texture } }, vertexShader: vsQuad,
    fragmentShader: `uniform sampler2D nd; varying vec2 vUv; void main(){ float a = texture2D(nd, vUv).a; gl_FragColor = vec4(vec3(a*0.08), 1.); }` });
    renderer.setRenderTarget(null); renderer.render(fsScene(m), fsCam); return true; }
  if (window.DEBUG_INK) { const m = new THREE.MeshBasicMaterial({ map: rtInk.texture }); renderer.setRenderTarget(null); renderer.render(fsScene(m), fsCam); return true; }
  // final: depth blur + bloom
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.setDbg = (v) => { inkU.dbg.value = v; };
window.TOTAL = TOTAL;
window.ready = true;
