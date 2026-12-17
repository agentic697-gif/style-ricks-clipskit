import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt, fadeAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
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
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#000') }, shal: { value: new THREE.Color('#000') }, glint: { value: new THREE.Color('#000') } };
const clouds = []; const snowU = { t: { value: 0 } }; const lamps = [];
const MT = {
  snow: texM(P.plaster(21, 212), 30, 30, '#eaf2ff'),
  asphalt: texM(P.dirt(9), 6, 6, '#5a5f6a'),
  plaster: texM(P.plaster(8, 38), 2, 2, '#d8cfbc'),
  timber: texM(P.beam(4, [30, 34, 30]), 1, 3, '#6d5439'),
  plank: texM(P.planks(3), 1, 2),
  plankD: texM(P.planks(9), 1, 2, '#bda184'),
  metal: toon({ color: '#b9c2cc' }),
  metalD: toon({ color: '#6c7681' }),
  glassWarm: new THREE.MeshBasicMaterial({ color: '#ffd08a' }),
  glassCold: new THREE.MeshBasicMaterial({ color: '#a8cbee' }),
  lamp: new THREE.MeshBasicMaterial({ color: '#ffd79a' }),
  tree: toon({ color: '#26403a' }), treeFar: toon({ color: '#35495e' }), trunk: toon({ color: '#3a2c22' }),
  print: toon({ color: '#7286a4' }),
  car: toon({ color: '#7d2f2f' }), carD: toon({ color: '#5a2323' }),
  sheet: toon({ color: '#dfe3ea' }), cloth: toon({ color: '#b8afa0' }),
  hay: texM(P.grass(13), 3, 3, '#d9c078'),
};
const signTex = (lines, o = {}) => {
  const cw = 512, ch = o.h || 256, c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d');
  g.fillStyle = o.bg || '#eadfc4'; g.fillRect(0, 0, cw, ch);
  g.strokeStyle = o.edge || '#4a3a2a'; g.lineWidth = 16; g.strokeRect(8, 8, cw - 16, ch - 16);
  g.fillStyle = o.fg || '#33241a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const n = lines.length, lh = ch / (n + 0.35);
  lines.forEach((t, i) => { g.font = `700 ${Math.min(o.size || 78, lh * 0.8)}px Verdana, "DejaVu Sans", sans-serif`; g.fillText(t, cw / 2, lh * (i + 0.66)); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const sign = (lines, x, y, z, w = 1.4, rotY = 0, o = {}) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; world.add(g);
  const h = w * (o.h || 256) / 512;
  add(new THREE.BoxGeometry(w, h, 0.07), toon({ map: signTex(lines, o) }), 0, 0, 0, g);
  add(new THREE.BoxGeometry(w + 0.09, h + 0.09, 0.05), MT.timber, 0, 0, -0.055, g);
  for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(0.055, 0.065, y - h / 2 + 0.2, 7), MT.timber, sx * w * 0.3, -(y - h / 2 + 0.2) / 2 - h / 2 + 0.1, -0.02, g);
  return g;
};
const lamp = (x, y, z, base = 2.6) => {
  add(new THREE.SphereGeometry(0.1, 10, 8), MT.lamp, x, y, z, world).castShadow = false;
  const li = new THREE.PointLight('#ffcf8a', base, 16, 2); li.position.set(x, y, z); scene.add(li);
  lamps.push({ light: li, base, seed: x + z });
};
// ---- the forest road ----
{
  add(new THREE.PlaneGeometry(240, 240), MT.snow, 0, 0, 0, world).rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(7, 120), MT.asphalt, 0, 0.02, 0, world).rotation.x = -Math.PI / 2;
  const r = P.rng(311);
  for (let i = 0; i < 40; i++) {
    const side = i % 2 ? 1 : -1, x = side * (5 + r() * 22), z = -50 + r() * 100, h = 6 + r() * 6;
    add(new THREE.CylinderGeometry(0.18, 0.26, h * 0.45, 6), MT.trunk, x, h * 0.22, z, world);
    add(new THREE.ConeGeometry(h * 0.3, h, 7), i % 3 ? MT.tree : MT.treeFar, x, h * 0.62, z, world);
  }
  for (let i = 0; i < 8; i++) add(new THREE.SphereGeometry(1.6 + r() * 1.6, 10, 7), MT.snow, -10 + r() * 20, 0.1, -30 + r() * 60, world).scale.set(1.8, 0.4, 1.3);
}
// the sedan, stopped on the shoulder
const CAR = [1.6, 0, 2.0];
{
  const g = new THREE.Group(); g.position.set(CAR[0], 0, CAR[2]); g.rotation.y = 0.25; world.add(g);
  add(tbox(1.9, 0.62, 4.3, 1), MT.car, 0, 0.55, 0, g);
  add(tbox(1.7, 0.55, 2.1, 1), MT.carD, 0, 1.12, -0.2, g);
  add(tbox(1.55, 0.42, 0.06, 1), MT.glassCold, 0, 1.15, 0.9, g).rotation.x = 0.25;
  add(tbox(1.55, 0.42, 0.06, 1), MT.glassCold, 0, 1.15, -1.3, g).rotation.x = -0.25;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const wh = add(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 12), MT.metalD, sx * 0.9, 0.34, sz * 1.4, g); wh.rotation.z = Math.PI / 2;
  }
  add(tbox(0.9, 0.1, 0.06, 1), MT.metal, 0, 0.62, 2.16, g);
}
// Forest Service trailer, out in the trees
const TR = [40, 0, 0];
{
  const g = new THREE.Group(); g.position.set(TR[0], 0, 0); g.rotation.y = -0.3; world.add(g);
  add(tbox(2.6, 2.2, 6.0, 1.4), MT.plaster, 0, 1.1, 0, g);
  add(tbox(2.8, 0.14, 6.2, 1), MT.metalD, 0, 2.24, 0, g);
  add(tbox(0.06, 0.9, 1.0, 1), MT.glassCold, 1.32, 1.45, 1.2, g);
  add(tbox(0.8, 1.7, 0.08, 1), MT.plankD, 1.31, 0.85, -1.4, g);
  for (const sz of [-1, 1]) { const w2 = add(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 10), MT.metalD, 1.4, 0.3, sz * 2.2, g); w2.rotation.z = Math.PI / 2; }
}
// inside the trailer
const IN = 80;
{
  const g = new THREE.Group(); g.position.set(IN, 0, 0); world.add(g);
  add(tbox(2.6, 0.2, 6.0, 1.4), MT.plank, 0, -0.1, 0, g);
  add(tbox(2.6, 2.2, 0.2, 1.4), MT.plank, 0, 1.1, -3.0, g);
  for (const sx of [-1, 1]) add(tbox(0.2, 2.2, 6.0, 1.4), MT.plank, sx * 1.3, 1.1, 0, g);
  add(tbox(2.6, 0.2, 6.0, 1.4), MT.plank, 0, 2.2, 0, g);
  // the bunk under eight sheets
  add(tbox(1.0, 0.4, 2.0, 1), MT.timber, -0.4, 0.35, -1.6, g);
  add(tbox(1.05, 0.16, 2.05, 1), MT.sheet, -0.4, 0.6, -1.6, g);
  add(tbox(1.0, 0.14, 1.9, 1), MT.sheet, -0.4, 0.72, -1.6, g).rotation.z = 0.04;
  // the locker and the tank
  add(tbox(0.7, 1.6, 0.5, 1), MT.metal, 1.0, 0.8, -2.4, g);
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.9, 12), MT.metalD, 1.05, 0.45, 0.6, g);
  add(tbox(0.4, 0.08, 0.3, 1), MT.metalD, 1.0, 0.9, 0.6, g);
  // stove, table, chair
  add(tbox(0.6, 0.7, 0.6, 1), MT.metalD, -0.9, 0.35, 0.9, g);
  add(tbox(1.2, 0.08, 0.7, 1), MT.plankD, -0.2, 0.75, 1.9, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(tbox(0.08, 0.75, 0.08, 1), MT.timber, -0.2 + sx * 0.5, 0.37, 1.9 + sz * 0.25, g);
  add(tbox(0.5, 0.06, 0.5, 1), MT.plankD, 0.7, 0.45, 2.4, g);
  lamp(-0.6, 1.85, 0.4, 2.4);
}
// signs
sign(['YUBA COUNTY', 'FEB 1978'], -4.2, 1.35, 4.6, 1.5, 0.4, { size: 74 });
sign(['SEVENTY MILES', 'WRONG WAY'], 4.6, 1.2, -3.2, 1.5, -0.5, { size: 62 });
sign(['FOREST SERVICE', 'TRAILER 19 MI'], 37.6, 1.25, 3.4, 1.5, 0.35, { size: 58 });
sign(['FOOD: 1 YEAR', 'OPENED: NEVER'], IN + 0.9, 1.5, -1.2, 1.4, -0.4, { size: 56, bg: '#cfc0a0' });
sign(['NO BONES', 'NO SHOE'], 8.0, 1.3, 6.4, 1.3, 0.2, { size: 62, bg: '#c9b48c' });
// falling snow
{
  const r = P.rng(71); const geo = new THREE.PlaneGeometry(0.045, 0.045);
  const mat = new THREE.MeshBasicMaterial({ color: '#f2f7ff', transparent: true, opacity: 0.92, fog: false });
  mat.onBeforeCompile = (sh) => { sh.uniforms.uTime = snowU.t; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      float x0 = instanceMatrix[3][0], z0 = instanceMatrix[3][2];
      float ph = fract(sin(x0 * 12.9898 + z0 * 78.233) * 43758.5453);
      float fall = mod(ph * 9.0 - uTime * 1.15, 9.0);
      transformed.y = fall + position.y;
      transformed.x += sin(uTime * 0.8 + ph * 6.283) * 0.3;`); };
  const N = 800, inst = new THREE.InstancedMesh(geo, mat, N);
  const mtx = new THREE.Matrix4(), qt = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3(), eu = new THREE.Euler();
  for (let i = 0; i < N; i++) { pos.set(-40 + r() * 100, 0, -30 + r() * 60); eu.set(0, r() * 6.283, 0); qt.setFromEuler(eu); mtx.compose(pos, qt, sc); inst.setMatrixAt(i, mtx); }
  inst.userData.ndSkip = true; inst.castShadow = false; inst.frustumCulled = false; world.add(inst); window.__snow = inst;
}
{
  const r = P.rng(83);
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ map: P.tex(P.radial('190,205,235', 0.5)), transparent: true, opacity: 0.45, depthWrite: false, fog: false }));
    m.position.set(-90 + i * 60, 55 + r() * 20, -150 - r() * 40); m.userData.x0 = m.position.x; m.userData.seed = i;
    m.renderOrder = -1; m.userData.ndSkip = true; scene.add(m); clouds.push(m);
  }
}

// ---------- helmet prop (3D) ----------
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
{
  const inGeo = new THREE.SphereGeometry(0.98, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  const uv = inGeo.attributes.uv, pos = inGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 - pos.getX(i) / 2.1, 0.5 - pos.getZ(i) / 2.1);
  add(inGeo, M.helmIn, 0, 0, 0, helmet);
  add(new THREE.SphereGeometry(1.0, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), M.helmOut, 0, 0, 0, helmet);
  const band = add(new THREE.TorusGeometry(1.0, 0.07, 8, 48), toon({ color: '#a88a4a' }), 0, 0.02, 0, helmet); band.rotation.x = Math.PI / 2;
  const crest = add(new THREE.CylinderGeometry(1.3, 1.3, 0.22, 32, 1, false, 0, Math.PI), toon({ color: '#8d4b3f' }), 0, 0.95, 0, helmet);
  crest.rotation.z = Math.PI / 2; crest.rotation.y = Math.PI / 2; crest.scale.set(1, 1, 0.6);
}

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  exp: { value: 1 }, sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, exp; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec4 nc = texture2D(nd, vUv);
    bool isCard = dot(nc.rgb, nc.rgb) < .01 && nc.a > .0001;
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    if (isCard) { if (flash < -0.5) c = vec3(0.); }
    else {
      c = mix(c, vec3(.012,.01,.014), e);
      if (flash < -0.5) c = vec3(e);
      float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
      c = c*gain + lift;
      vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
      c = mix(c, vec3(1.), flash);
      c *= exp;
    }
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 }, fade: { value: 0 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near, fade; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb * (1. - fade), 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3) * (1. - fade), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.exp.value = L.exp ?? 1; inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  snowU.t.value = f / 30; waterU.t.value = f / 30;
  for (const L of lamps) L.light.intensity = L.base * (0.88 + 0.12 * Math.sin(f * 0.31 + L.seed) + 0.06 * Math.sin(f * 1.7 + L.seed * 2.3));
  for (const c of clouds) c.position.x = c.userData.x0 + Math.sin(f * 0.008 + c.userData.seed) * 8;
  if (window.__snow) window.__snow.visible = S.snow !== false;
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const helmetState = (h) => {
  helmet.visible = !!h; if (!h) return;
  helmet.position.set(h.x, h.y, h.z); helmet.rotation.set(h.rx || 0, h.ry || 0, h.rz || 0); helmet.scale.setScalar(h.s || 0.17);
};

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  helmetState(W_.helmet);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1; dofU.fade.value = fadeAt(f);
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
