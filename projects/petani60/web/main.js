import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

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
const DECK = 0.35;                 // top of the main pematang (bund); the farmer stands here
const world = new THREE.Group(); scene.add(world);

// still paddy water: the kit's water shader, slowed down and darkened for a field at dawn
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#1b3326') }, shal: { value: new THREE.Color('#31553f') }, glint: { value: new THREE.Color('#ffd9a0') } };
const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true, transparent: true, depthWrite: false,
  vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz*vec2(.16,.2) + vec2(0., -t*.05);
      float n = noise(p) * .6 + noise(p*2.7 + 11.) * .4;
      vec3 c = mix(deep, shal, .3 + .5*n);
      float streak = smoothstep(.75, .82, noise(vW.xz*vec2(.9,.05) + vec2(0., -t*.1)));
      c = mix(c, glint, streak*.3);
      gl_FragColor = vec4(c, 0.70);
      #include <fog_fragment>
    }`,
});
const water = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), waterMat);
const bed = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshBasicMaterial({ color: '#1a241c' }));
bed.rotation.x = -Math.PI / 2; bed.position.y = -0.9; bed.userData.ndSkip = true; scene.add(bed);
water.renderOrder = 3;
water.rotation.x = -Math.PI / 2; water.position.y = -0.07; water.userData.nd = waterNd; water.receiveShadow = false; scene.add(water);

// field materials (same toon/material recipe as the kit)
const swayU = { t: { value: 0 } };
const addSway = (mat, amt) => {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = swayU.t;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>\n  float hh = max(0.0, position.y);\n  float ph = uTime * 1.35 - (instanceMatrix[3][0] * 0.34 + instanceMatrix[3][2] * 0.24);\n  float wv = sin(ph) * 0.62 + sin(ph * 1.9 + 1.7) * 0.38;\n  float amp = ${amt} * pow(hh, 1.35);\n  transformed.x += wv * amp;\n  transformed.z += (cos(ph * 0.8 + 0.6) * 0.55 + sin(ph * 2.3) * 0.25) * amp * 0.85;`);
  };
};
const F = {
  soil: texM(P.dirt(31), 3, 3), bundTop: texM(P.grass(33), 5, 5),
  riceA: toon({ color: '#ffffff', vertexColors: true, side: THREE.DoubleSide }), riceB: toon({ color: '#ffffff', vertexColors: true, side: THREE.DoubleSide }), weed: toon({ color: '#ffffff', vertexColors: true, side: THREE.DoubleSide }),
  trunk: toon({ color: '#6a4a32' }), leafA: toon({ color: '#4f7a38' }), leafB: toon({ color: '#3f6b32' }),
  hillNear: toon({ color: '#6f8f6a' }), hillFar: toon({ color: '#7d8fa0' }),
  thatch: texM(P.roof(34), 2, 2), post: toon({ color: '#6b4a2f' }),
};
addSway(F.riceA, '0.075'); addSway(F.riceB, '0.062'); addSway(F.weed, '0.045');


// ---------- rice: a clump is a fan of long thin curved leaves plus drooping panicles ----------
function bladeFan(seed, nBlades, nPan, o = {}) {
  const r = P.rng(seed), pos = [], col = [], idx = [];
  const cBase = new THREE.Color(o.base || '#3d6a2c'), cTip = new THREE.Color(o.tip || '#b4d271'), cGrain = new THREE.Color(o.grain || '#cdbc78');
  const strip = (pts, w0, w1, c0, c1) => {
    const start = pos.length / 3;
    for (let i = 0; i < pts.length; i++) {
      const t = i / (pts.length - 1), p = pts[i];
      const q = pts[Math.min(i + 1, pts.length - 1)], op = pts[Math.max(i - 1, 0)];
      let dx = q[0] - op[0], dz = q[2] - op[2];
      let l = Math.hypot(dx, dz);
      if (l < 1e-5) { dx = 1; dz = 0; l = 1; }
      dx /= l; dz /= l;
      const sx = -dz, sz = dx, w = (w0 * (1 - t) + w1 * t) * 0.5;
      pos.push(p[0] + sx * w, p[1], p[2] + sz * w, p[0] - sx * w, p[1], p[2] - sz * w);
      const c = c0.clone().lerp(c1, Math.pow(t, 0.8));
      col.push(c.r, c.g, c.b, c.r, c.g, c.b);
      if (i > 0) { const a = start + (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
  };
  for (let b = 0; b < nBlades; b++) {
    const az = (b / nBlades) * Math.PI * 2 + r() * 0.9;
    const lean = 0.22 + r() * 0.52, h = (o.hMin || 0.6) + r() * (o.hVar || 0.5), segs = 3;
    const pts = [];
    for (let j = 0; j <= segs; j++) {
      const t = j / segs, out = lean * Math.pow(t, 1.7);
      pts.push([Math.cos(az) * out, h * t - 0.18 * lean * Math.pow(t, 3), Math.sin(az) * out]);
    }
    const k = 0.8 + r() * 0.35;
    strip(pts, 0.028 + r() * 0.014, 0.004, cBase.clone().multiplyScalar(k), cTip.clone().multiplyScalar(0.88 + r() * 0.26));
  }
  for (let k = 0; k < nPan; k++) {
    const az = r() * Math.PI * 2, lean = 0.10 + r() * 0.18, h = (o.hMin || 0.6) + 0.22 + r() * 0.3;
    const stem = [];
    for (let j = 0; j <= 3; j++) { const t = j / 3; stem.push([Math.cos(az) * lean * t * t, h * t, Math.sin(az) * lean * t * t]); }
    strip(stem, 0.012, 0.009, cBase.clone().multiplyScalar(0.95), cTip.clone().multiplyScalar(0.9));
    const tip = stem[3], head = [];
    for (let j = 0; j <= 3; j++) {
      const t = j / 3;
      head.push([tip[0] + Math.cos(az) * (0.03 + 0.13 * t), tip[1] - 0.02 - 0.19 * t * t, tip[2] + Math.sin(az) * (0.03 + 0.13 * t)]);
    }
    strip(head, 0.019, 0.009, cGrain, cGrain.clone().multiplyScalar(0.8));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// pematang: raised dirt paths with a lumpy, slightly sloped top
const BUND_H = 0.35, BUND_W = 1.0;
const bundTopGeo = (w, d, seed) => {
  const g = new THREE.PlaneGeometry(w, d, Math.max(6, Math.round(w / 0.6)), Math.max(2, Math.round(d / 0.35)));
  const p = g.attributes.position, r = P.rng(seed);
  for (let i = 0; i < p.count; i++) {
    const px = p.getX(i), py = p.getY(i);
    p.setZ(i, Math.sin(px * 2.3 + seed) * 0.013 + Math.cos(py * 3.7 + seed * 0.7) * 0.011 + (r() - 0.5) * 0.016 + py * 0.012);
  }
  g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g;
};
const bund = (x, z, w, d, seed = 1) => {
  add(tbox(w, BUND_H, d, 2), F.soil, x, BUND_H / 2 - 0.02, z, world);
  add(bundTopGeo(w, d * 0.98, seed), F.bundTop, x, BUND_H - 0.004, z, world, { cast: false });
};
bund(0, 0, 40, BUND_W, 3);
for (const z of [-6.5, 6.5]) bund(0, z, 40, BUND_W * 0.8, 5 + z);
for (const x of [-11, 11]) bund(x, 0, BUND_W * 0.7, 13.6, 9 + x);
for (const x of [-20, 20]) bund(x, 0, BUND_W * 0.7, 13.6, 13 + x);

// the paddy: clumps of leaves, per-clump colour, swayed by a travelling wind wave
const riceRefl = new THREE.Group(); riceRefl.scale.set(1, -1, 1); riceRefl.position.y = -0.14; world.add(riceRefl);
{
  const geoA = bladeFan(11, 10, 2), geoB = bladeFan(29, 11, 2);
  const mtx = new THREE.Matrix4(), qt = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), eu = new THREE.Euler(), cc = new THREE.Color();
  const r = P.rng(17), MAX = 1500;
  const a = new THREE.InstancedMesh(geoA, F.riceA, MAX), b = new THREE.InstancedMesh(geoB, F.riceB, MAX);
  let ia = 0, ib = 0;
  const inPlot = (x, z) => !(Math.abs(z) < 0.95 || Math.abs(Math.abs(z) - 6.5) < 0.8 || Math.abs(Math.abs(x) - 11) < 0.7 || Math.abs(Math.abs(x) - 20) < 0.7);
  for (let z = -13.6; z <= 13.6; z += 0.62) for (let x = -22; x <= 22; x += 0.6) {
    const px = x + (r() - 0.5) * 0.3, pz = z + (r() - 0.5) * 0.3;
    if (!inPlot(px, pz)) continue;
    const s = 0.85 + r() * 0.4;
    pos.set(px, -0.06, pz); eu.set(0, r() * 6.283, 0); qt.setFromEuler(eu); sc.set(s, s * (0.9 + r() * 0.3), s);
    mtx.compose(pos, qt, sc);
    const yellow = r() < 0.22;
    if (r() < 0.5) {
      if (ia >= MAX) continue;
      a.setMatrixAt(ia, mtx);
      cc.setHSL(yellow ? 0.15 : 0.235 + (r() - 0.5) * 0.045, yellow ? 0.42 : 0.4 + r() * 0.22, (yellow ? 0.55 : 0.5) + r() * 0.14);
      a.setColorAt(ia, cc); ia++;
    } else {
      if (ib >= MAX) continue;
      b.setMatrixAt(ib, mtx);
      cc.setHSL(yellow ? 0.16 : 0.21 + (r() - 0.5) * 0.05, yellow ? 0.45 : 0.45 + r() * 0.2, (yellow ? 0.58 : 0.46) + r() * 0.16);
      b.setColorAt(ib, cc); ib++;
    }
  }
  a.count = ia; b.count = ib;
  for (const m of [a, b]) {
    m.castShadow = false; m.receiveShadow = false; m.userData.ndSkip = true; world.add(m);
    const rf = new THREE.InstancedMesh(m.geometry, m.material, m.count);
    rf.instanceMatrix = m.instanceMatrix; if (m.instanceColor) rf.instanceColor = m.instanceColor;
    rf.castShadow = rf.receiveShadow = false; rf.userData.ndSkip = true; riceRefl.add(rf);
  }
  window.__rice = { ia, ib };
}

// short grass tufts and clods along the bund edges
{
  const r = P.rng(23);
  const tuft = bladeFan(41, 5, 0, { hMin: 0.16, hVar: 0.22, base: '#4a7333', tip: '#a8c46a' });
  const inst = new THREE.InstancedMesh(tuft, F.weed, 420);
  const clod = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06, 0), F.soil, 240);
  const mtx = new THREE.Matrix4(), qt = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), eu = new THREE.Euler();
  for (let i = 0; i < 420; i++) {
    const x = -3 + r() * 12, z = (r() < 0.5 ? -1 : 1) * (0.56 + r() * 0.3);
    eu.set(0, r() * 6.283, 0); qt.setFromEuler(eu); sc.setScalar(0.7 + r() * 0.7);
    pos.set(x, BUND_H - 0.01, z); mtx.compose(pos, qt, sc); inst.setMatrixAt(i, mtx);
  }
  for (let i = 0; i < 240; i++) {
    const x = -4 + r() * 14, z = (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.42);
    eu.set(r() * 3, r() * 6.283, r() * 3); qt.setFromEuler(eu); sc.set(1 + r() * 1.4, 0.6 + r() * 0.7, 1 + r() * 1.4);
    pos.set(x, BUND_H - 0.015, z); mtx.compose(pos, qt, sc); clod.setMatrixAt(i, mtx);
  }
  for (const m of [inst, clod]) { m.castShadow = false; m.userData.ndSkip = true; world.add(m); }
}

// one tree on the far bund, a saung (field hut) behind it, hills on the horizon
{
  const tree = new THREE.Group(); tree.position.set(-9.5, 0, -8.6); world.add(tree);
  add(new THREE.CylinderGeometry(0.2, 0.33, 3.2, 8), F.trunk, 0, 1.6, 0, tree);
  for (const [x, y, z, s, m] of [[0, 3.9, 0, 1.45, F.leafA], [-1.15, 3.3, 0.45, 1.05, F.leafB], [1.05, 3.4, -0.3, 1.0, F.leafB], [0.15, 4.7, 0.2, 0.95, F.leafA]]) {
    const c = add(new THREE.SphereGeometry(1, 12, 10), m, x, y, z, tree); c.scale.setScalar(s);
  }
  const hut = new THREE.Group(); hut.position.set(12.5, 0, -9.5); world.add(hut);
  add(tbox(3.2, 0.22, 2.6, 2), F.soil, 0, 0.9, 0, hut);
  for (const [x, z] of [[-1.4, -1.1], [1.4, -1.1], [-1.4, 1.1], [1.4, 1.1]]) add(new THREE.CylinderGeometry(0.09, 0.09, 2.4, 6), F.post, x, 1.1, z, hut);
  add(new THREE.ConeGeometry(2.9, 1.1, 4), F.thatch, 0, 2.85, 0, hut).rotation.y = Math.PI / 4;
  const r = P.rng(29);
  for (let i = 0; i < 7; i++) {
    const a = r() * Math.PI * 2, d = 55 + r() * 45;
    const h = add(new THREE.SphereGeometry(16 + r() * 12, 16, 8), i % 2 ? F.hillNear : F.hillFar, Math.cos(a) * d, -7, Math.sin(a) * d, world, { cast: false });
    h.scale.set(1.6, 0.42 + r() * 0.2, 1.2);
  }
}

// mist banks drifting over the water (2D soft cards, the kit's radial texture)
const mists = [];
{
  const r = P.rng(41), mistTex = P.tex(P.radial('255,246,232', 0.5));
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.4, depthWrite: false, fog: false }));
    m.rotation.x = -Math.PI / 2;
    const x = (r() - 0.5) * 36, z = (r() - 0.5) * 26;
    m.position.set(x, 0.3 + r() * 0.45, z); m.scale.setScalar(5 + r() * 10);
    m.userData = { x0: x, z0: z, ndSkip: true }; m.renderOrder = 3; scene.add(m); mists.push(m);
  }
}

// the sun's road on the water, fades in as the sun clears the hills
const sunPath = add(new THREE.PlaneGeometry(1.4, 22), new THREE.MeshBasicMaterial({ color: '#ffcf9a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), -0.5, -0.05, -12, scene, { cast: false });
sunPath.rotation.x = -Math.PI / 2; sunPath.userData.ndSkip = true;

// the sun itself: a disc and a halo that rise with S.sunUp (the sky shader alone only gave a gradient)
const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.MeshBasicMaterial({ color: '#fff6dc', transparent: true, opacity: 0.9, fog: false, depthWrite: false }));
sunDisc.userData.ndSkip = true; sunDisc.renderOrder = 4; scene.add(sunDisc);
const sunHalo = new THREE.Mesh(new THREE.CircleGeometry(17, 48), new THREE.MeshBasicMaterial({ color: '#ffd9a4', transparent: true, opacity: 0.3, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }));
sunHalo.userData.ndSkip = true; sunHalo.renderOrder = 3; scene.add(sunHalo);

const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 10; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 90 + r() * 120, Math.sin(a) * d); m.scale.setScalar(150 + r() * 130); m.userData.x0 = m.position.x;
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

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
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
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
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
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
  const t = f / 30;
  waterU.t.value = t;
  swayU.t.value = t;
  clouds.forEach((c, i) => { c.position.x = (c.userData.x0 || 0) + t * 0.85; });
  // mist banks drift and breathe over the water
  mists.forEach((m, i) => {
    m.position.x = m.userData.x0 + Math.sin(t * 0.22 + i * 1.7) * 1.5;
    m.position.z = m.userData.z0 + Math.cos(t * 0.17 + i) * 0.9;
    m.material.opacity = S.mist * (0.5 + 0.5 * Math.sin(t * 0.6 + i * 2.1));
  });
  // the sun's reflection on the water grows as the sun comes up
  sunPath.material.opacity = 0.26 * S.sunUp;
  sunPath.scale.x = 0.8 + 0.5 * S.sunUp;
  // the disc itself climbs the horizon
  {
    const az = 305 * Math.PI / 180, el = (1.5 + 13 * S.sunUp) * Math.PI / 180, dist = 420;
    sunDisc.position.set(Math.cos(el) * Math.cos(az) * dist, Math.sin(el) * dist, Math.cos(el) * Math.sin(az) * dist);
    sunHalo.position.copy(sunDisc.position);
    sunDisc.quaternion.copy(camera.quaternion); sunHalo.quaternion.copy(camera.quaternion);
    // only once the sun is really up: before that the sky is just a gradient
    const vis = Math.max(0, Math.min(1, (S.sunUp - 0.55) / 0.35));
    sunDisc.material.opacity = 0.9 * vis;
    sunHalo.material.opacity = 0.22 * vis;
    sunDisc.visible = sunHalo.visible = vis > 0.01;
  }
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
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
