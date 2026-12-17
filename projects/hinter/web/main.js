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
const DECK = 0;                       // every set stands on y = 0
const world = new THREE.Group(); scene.add(world);
// palette plumbing the post/light code expects
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#000') }, shal: { value: new THREE.Color('#000') }, glint: { value: new THREE.Color('#000') } };
const clouds = [];                    // night clouds, billboarded in renderFrame
const snowU = { t: { value: 0 } };
const lamps = [];                     // lantern point lights, flickered per frame

const MT = {
  snow: texM(P.plaster(21, 212), 30, 30, '#e9f1ff'),
  drift: toon({ color: '#eef4ff' }),
  plaster: texM(P.plaster(8, 38), 2, 2, '#dbd0b8'),
  timber: texM(P.beam(4, [30, 34, 30]), 1, 3, '#6d5439'),
  plank: texM(P.planks(3), 1, 2),
  plankD: texM(P.planks(9), 1, 2, '#bda184'),
  roof: texM(P.roof(11), 3, 3, '#8f5f4c'),
  roofSnow: toon({ color: '#f2f7ff' }),
  stone: texM(P.stone(6), 2, 2),
  dirt: texM(P.dirt(7), 3, 3),
  hay: texM((() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#d7bd78'; g.fillRect(0, 0, 256, 256);
    const r = P.rng(97);
    for (let i = 0; i < 460; i++) { const x = r() * 256, y = r() * 256, a = r() * Math.PI, l = 6 + r() * 24;
      g.strokeStyle = ['#c8a95c', '#ecdc9c', '#b9974c', '#e2cc86'][i % 4]; g.lineWidth = 1 + r() * 1.8;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    return c; })(), 3, 3),
  cloth: toon({ color: '#b8afa0' }),
  darkWood: toon({ color: '#4a3624' }),
  iron: toon({ color: '#6a6f78' }),
  glassWarm: new THREE.MeshBasicMaterial({ color: '#ffcf8a' }),
  glassCold: new THREE.MeshBasicMaterial({ color: '#a8cbee' }),
  lamp: new THREE.MeshBasicMaterial({ color: '#ffd79a' }),
  tree: toon({ color: '#26403a' }),
  treeFar: toon({ color: '#35495e' }),
  trunk: toon({ color: '#3a2c22' }),
  print: toon({ color: '#7286a4' }),
  crust: toon({ color: '#cfdcee' }),
};

// painted lettering for the signs that sit in the world
const signTex = (lines, o = {}) => {
  const cw = 512, ch = o.h || 256, c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d');
  g.fillStyle = o.bg || '#eadfc4'; g.fillRect(0, 0, cw, ch);
  g.strokeStyle = o.edge || '#4a3a2a'; g.lineWidth = 16; g.strokeRect(8, 8, cw - 16, ch - 16);
  g.fillStyle = o.fg || '#33241a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const n = lines.length, lh = ch / (n + 0.35);
  lines.forEach((t, i) => {
    g.font = `700 ${Math.min(o.size || 78, lh * 0.8)}px Verdana, "DejaVu Sans", sans-serif`;
    g.fillText(t, cw / 2, lh * (i + 0.66));
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const sign = (lines, x, y, z, w = 1.4, rotY = 0, o = {}) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; world.add(g);
  const h = w * (o.h || 256) / 512;
  add(new THREE.BoxGeometry(w, h, 0.07), toon({ map: signTex(lines, o) }), 0, 0, 0, g);
  add(new THREE.BoxGeometry(w + 0.09, h + 0.09, 0.05), MT.darkWood, 0, 0, -0.055, g);
  for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(0.055, 0.065, y - h / 2 + 0.2, 7), MT.darkWood, sx * w * 0.3, -(y - h / 2 + 0.2) / 2 - h / 2 + 0.1, -0.02, g);
  return g;
};
const lamp = (x, y, z, base = 2.6) => {
  const g = new THREE.Group(); g.position.set(x, y, z); world.add(g);
  add(new THREE.SphereGeometry(0.11, 10, 8), MT.lamp, 0, 0, 0, g).castShadow = false;
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 6), MT.iron, 0, 0.2, 0, g);
  const li = new THREE.PointLight('#ffcf8a', base, 16, 2); li.position.set(x, y, z); scene.add(li);
  lamps.push({ light: li, base, seed: x * 0.7 + z });
  return g;
};

// ---------- exterior: a Bavarian farmhouse in snow ----------
const HW = 12, HD = 8, HH = 4.0, HCZ = -8;
const houseG = new THREE.Group(); world.add(houseG);
{
  add(new THREE.PlaneGeometry(240, 240), MT.snow, 0, 0, 0, world).rotation.x = -Math.PI / 2;
  add(tbox(HW, HH, HD, 1.5), MT.plaster, 0, HH / 2, HCZ, houseG);
  for (const y of [0.2, HH - 0.2]) add(tbox(HW + 0.26, 0.36, HD + 0.26, 1), MT.timber, 0, y, HCZ, houseG);
  for (let i = -2; i <= 2; i++) add(tbox(0.3, HH, 0.34, 1), MT.timber, i * 2.6, HH / 2, HCZ + HD / 2 + 0.02, houseG);
  for (const s of [-1, 1]) for (const i of [-1, 1]) { const b = add(tbox(0.24, 2.4, 0.3, 1), MT.timber, s * 4.6, HH / 2, HCZ + i * 2.6, houseG); b.rotation.z = 0; }
  // steep gable roof with a snow cap
  for (const s of [-1, 1]) {
    const r = add(tbox(8.6, 0.32, HD + 2.4, 1), MT.roof, s * 3.5, HH + 1.42, HCZ, houseG); r.rotation.z = s * 0.6;
    const sn = add(tbox(8.6, 0.18, HD + 2.5, 1), MT.roofSnow, s * 3.52, HH + 1.6, HCZ, houseG); sn.rotation.z = s * 0.6; sn.castShadow = false;
  }
  // lit windows on the front, cold ones on the side
  const win = (x, y, w, h, mat) => {
    add(tbox(w + 0.22, h + 0.22, 0.14, 1), MT.timber, x, y, HCZ + HD / 2 + 0.04, houseG);
    add(new THREE.PlaneGeometry(w, h), mat, x, y, HCZ + HD / 2 + 0.12, houseG).castShadow = false;
    add(tbox(w, 0.06, 0.06, 1), MT.timber, x, y, HCZ + HD / 2 + 0.14, houseG);
    add(tbox(0.06, h, 0.06, 1), MT.timber, x, y, HCZ + HD / 2 + 0.14, houseG);
  };
  win(-3.6, 2.5, 1.1, 1.2, MT.glassWarm); win(3.6, 2.5, 1.1, 1.2, MT.glassWarm); win(-3.6, 1.05, 0.8, 0.8, MT.glassWarm);
  add(new THREE.PlaneGeometry(1.0, 1.0), MT.glassCold, HW / 2 + 0.06, 2.4, HCZ - 1.4, houseG).rotation.y = Math.PI / 2;
  // door
  const doorPivot = new THREE.Group(); doorPivot.position.set(0.5, 0, HCZ + HD / 2 + 0.05); houseG.add(doorPivot);
  add(tbox(1.25, 2.15, 0.1, 1), MT.plankD, 0, 1.07, 0, doorPivot);
  // chimney + stone step
  add(tbox(0.8, 2.8, 0.8, 1), MT.stone, 3.4, HH + 1.5, HCZ - 2.2, houseG);
  add(tbox(2.2, 0.18, 1.0, 1), MT.stone, 0.5, 0.06, HCZ + HD / 2 + 0.6, houseG);
  window.__doorPivot = doorPivot;
}

// barn to the west
{
  const g = new THREE.Group(); g.position.set(-16, 0, -7); world.add(g);
  add(tbox(9, 3.4, 6.4, 1.4), MT.plank, 0, 1.7, 0, g);
  for (const s of [-1, 1]) { const r = add(tbox(5.4, 0.28, 7.0, 1), MT.roof, s * 2.2, 3.4 + 0.9, 0, g); r.rotation.z = s * 0.6;
    const sn = add(tbox(5.4, 0.16, 7.1, 1), MT.roofSnow, s * 2.22, 3.4 + 1.04, 0, g); sn.rotation.z = s * 0.6; sn.castShadow = false; }
  add(tbox(2.6, 2.6, 0.12, 1), MT.plankD, 0, 1.3, 3.24, g);
  add(tbox(0.12, 2.6, 0.14, 1), MT.timber, 0, 1.3, 3.3, g);
}

// fence along the lane, conifers at the tree line
{
  for (let i = -4; i <= 4; i++) add(tbox(0.14, 1.05, 0.14, 1), MT.darkWood, i * 2.1, 0.52, 5.2, world);
  for (const y of [0.45, 0.85]) add(tbox(18, 0.09, 0.09, 1), MT.darkWood, 0, y, 5.2, world);
  const r = P.rng(31);
  for (let i = 0; i < 22; i++) {
    const x = -46 + i * 4.4 + r() * 2.4, z = -26 - r() * 16, h = 5 + r() * 4.5;
    add(new THREE.CylinderGeometry(0.16, 0.24, h * 0.5, 6), MT.trunk, x, h * 0.25, z, world);
    add(new THREE.ConeGeometry(h * 0.3, h, 7), i % 3 ? MT.tree : MT.treeFar, x, h * 0.62, z, world);
  }
  for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(1.6 + r() * 1.4, 10, 7), MT.drift, -12 + r() * 26, 0.1, 1 + r() * 8, world).scale.set(1.7, 0.42, 1.3);
}

// footprints: in from the trees, ending at the door, none coming back
const prints = [];
{
  const r = P.rng(41), n = 26, g = new THREE.CircleGeometry(0.15, 8);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), x = -1.9 + t * 2.4 + Math.sin(t * 5.4) * 0.55, z = 13.5 - t * 14.6;
    const m = add(g, MT.print, x + (i % 2 ? 0.13 : -0.13), 0.014, z, world, { cast: false });
    m.rotation.set(-Math.PI / 2, 0, (i % 2 ? 1 : -1) * 0.35 + r() * 0.2); m.scale.set(0.72, 1.35, 1);
    m.userData.ndSkip = true; prints.push(m);
  }
}

// signs in the world (the spec wants 3-6 of them carrying a fact or a joke)
sign(['BAVARIA', 'MARCH 1922'], 5.6, 1.35, 3.4, 1.5, -0.5, { bg: '#e6d9b8', size: 82 });
sign(['NO FOOTPRINTS', 'GOING BACK'], 2.5, 1.15, -3.1, 1.5, 0.12, { bg: '#dfd2ae', size: 62 });
sign(['POLICE', 'NOT CALLED'], -5.6, 1.2, 2.2, 1.3, 0.6, { bg: '#c9b48c', size: 66 });
sign(['MOTOR', 'REPAIR'], -11.4, 1.25, 3.0, 1.2, -0.4, { bg: '#d8c8a4', size: 70 });
sign(['QUESTIONED', '100+', 'CHARGED', '0'], 4.4, 1.5, 2.0, 1.6, -0.35, { bg: '#cfc0a0', size: 62 });

// ---------- interior: the living room ----------
const RX = 40;
{
  const g = new THREE.Group(); g.position.set(RX, 0, 0); world.add(g);
  add(tbox(9, 0.2, 7, 1.5), MT.plank, 0, -0.1, 0, g);
  add(tbox(9, 3.2, 0.2, 1.5), MT.plank, 0, 1.6, -3.5, g);
  add(tbox(0.2, 3.2, 7, 1.5), MT.plank, -4.5, 1.6, 0, g);
  add(tbox(0.2, 3.2, 7, 1.5), MT.plank, 4.5, 1.6, 0, g);
  add(tbox(9, 0.2, 7, 1.5), MT.plank, 0, 3.2, 0, g);
  for (const z of [-3.4, -1.2, 1.0, 3.2]) add(tbox(9, 0.14, 0.14, 1), MT.darkWood, 0, 3.05, z, g);
  // window: cold light from outside
  add(tbox(0.14, 1.5, 1.3, 1), MT.timber, 4.42, 1.95, -1.4, g);
  add(new THREE.PlaneGeometry(1.1, 1.25), MT.glassCold, 4.36, 1.95, -1.4, g).rotation.y = -Math.PI / 2;
  add(tbox(0.08, 1.25, 0.06, 1), MT.timber, 4.34, 1.95, -1.4, g);
  add(tbox(0.08, 0.06, 1.1, 1), MT.timber, 4.34, 1.95, -1.4, g);
  // table, chairs, bread
  add(tbox(1.9, 0.1, 1.05, 1), MT.plankD, 0.2, 0.78, -0.4, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(tbox(0.1, 0.78, 0.1, 1), MT.darkWood, 0.2 + sx * 0.8, 0.39, -0.4 + sz * 0.4, g);
  for (const [cx, cz, ry] of [[-1.35, -0.4, 0.2], [1.75, -0.9, -0.3]]) {
    add(tbox(0.55, 0.08, 0.55, 1), MT.plankD, cx, 0.46, cz, g);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(tbox(0.07, 0.46, 0.07, 1), MT.darkWood, cx + sx * 0.22, 0.23, cz + sz * 0.22, g);
    add(tbox(0.55, 0.6, 0.07, 1), MT.plankD, cx, 0.75, cz - 0.25, g);
  }
  add(new THREE.CapsuleGeometry(0.16, 0.2, 6, 10), toon({ color: '#c99a58' }), 0.5, 0.92, -0.5, g).rotation.z = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 10), toon({ color: '#e8dcc4' }), -0.3, 0.9, -0.3, g);
  // pantry shelf with jars, a hook with nothing on it
  add(tbox(1.6, 0.08, 0.34, 1), MT.plankD, -2.6, 1.5, -3.3, g);
  for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 9), toon({ color: ['#8a9a6a', '#a86a4a', '#6a7a8a'][i] }), -3.1 + i * 0.45, 1.64, -3.3, g);
  add(new THREE.TorusGeometry(0.07, 0.018, 6, 10), MT.iron, -2.2, 2.1, -3.36, g);
  // cot in the corner
  add(tbox(0.95, 0.4, 1.5, 1), MT.darkWood, 2.9, 0.2, -2.3, g);
  add(tbox(0.85, 0.16, 1.35, 1), toon({ color: '#c8ccd8' }), 2.9, 0.45, -2.3, g);
  for (const sz of [-1, 1]) add(tbox(0.06, 0.5, 1.5, 1), MT.darkWood, 2.42, 0.45, -2.3 + 0, g);
  lamp(0.2, 1.75, -1.5, 3.0);
}

// ---------- attic over the stable ----------
const AX = 80;
{
  const g = new THREE.Group(); g.position.set(AX, 0, 0); world.add(g);
  add(tbox(7, 0.2, 6, 1.5), MT.plank, 0, -0.1, 0, g);
  for (const s of [-1, 1]) { const r = add(tbox(4.6, 0.2, 6.2, 1), MT.plank, s * 1.9, 2.3, 0, g); r.rotation.z = s * 0.72; }
  for (const z of [-2.6, -0.6, 1.4, 3.0]) { const b = add(tbox(7.6, 0.16, 0.16, 1), MT.timber, 0, 2.05, z, g); b.rotation.z = 0; }
  for (const s of [-1, 1]) { const b = add(tbox(0.16, 0.16, 6.2, 1), MT.timber, s * 2.6, 1.15, 0, g); }
  add(new THREE.CircleGeometry(0.55, 20), MT.glassCold, 0, 1.9, -3.0, g);
  add(new THREE.TorusGeometry(0.56, 0.06, 6, 18), MT.darkWood, 0, 1.9, -3.02, g);
  // hay: bales and loose piles
  const r = P.rng(53);
  for (let i = 0; i < 5; i++) {
    const x = -2.4 + (i % 3) * 1.7, y = 0.32 + Math.floor(i / 3) * 0.62, z = -1.8 + r() * 0.5;
    add(tbox(1.5, 0.6, 0.9, 1), MT.hay, x, y, z, g);
  }
  for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(0.5, 9, 6), MT.hay, -2.6 + r() * 4.6, 0.14, -2.2 + r() * 3.6, g).scale.set(1.5, 0.34, 1.2);
  // the hollow in the hay, shaped like a body
  const hollow = add(new THREE.CircleGeometry(0.62, 18), toon({ color: '#8a7440' }), 1.3, 0.66, 0.2, g);
  hollow.rotation.x = -Math.PI / 2; hollow.scale.set(1.6, 0.62, 1); hollow.castShadow = false;
  // the mattock, leaning where it was found
  const mt = new THREE.Group(); mt.position.set(-2.2, 0, 1.4); mt.rotation.z = 0.34; g.add(mt);
  add(new THREE.CylinderGeometry(0.045, 0.05, 1.15, 8), MT.darkWood, 0, 0.58, 0, mt);
  add(tbox(0.42, 0.1, 0.12, 1), MT.iron, 0.1, 1.12, 0, mt);
  lamp(2.0, 1.85, -2.2, 2.2);
}

// ---------- inside the barn: hay, a stall, and what the hay covers ----------
const BX = -60;
{
  const g = new THREE.Group(); g.position.set(BX, 0, 0); world.add(g);
  add(tbox(10, 0.2, 7, 1.5), MT.dirt, 0, -0.1, 0, g);
  add(tbox(10, 3.4, 0.2, 1.4), MT.plank, 0, 1.7, -3.5, g);
  add(tbox(0.2, 3.4, 7, 1.4), MT.plank, -5, 1.7, 0, g);
  add(tbox(0.2, 3.4, 7, 1.4), MT.plank, 5, 1.7, 0, g);
  for (const s of [-1, 1]) { const r = add(tbox(6.4, 0.2, 7.4, 1), MT.plank, s * 2.5, 3.9, 0, g); r.rotation.z = s * 0.55; }
  // stall rails
  for (const z of [-2.4, -0.2]) add(tbox(0.12, 1.2, 0.12, 1), MT.darkWood, 2.6, 0.6, z, g);
  for (const y of [0.55, 1.0]) add(tbox(0.1, 0.1, 2.3, 1), MT.darkWood, 2.6, y, -1.3, g);
  add(tbox(1.6, 0.35, 0.6, 1), MT.hay, 2.4, 0.17, -1.3, g);
  // hay bales and the four shapes the hay covers
  const r = P.rng(67);
  for (let i = 0; i < 4; i++) add(tbox(1.6, 0.65, 0.95, 1), MT.hay, -3.4 + i * 1.75, 0.33, -2.6, g);
  for (let i = 0; i < 4; i++) {
    const x = -3.0 + i * 1.55, z = 0.7 + (i % 2) * 0.5;
    const lump = add(new THREE.SphereGeometry(0.5, 12, 8), MT.cloth, x, 0.22, z, g);
    lump.scale.set(1.35, 0.42, 0.62); lump.rotation.y = 0.2 * i;
    add(tbox(1.5, 0.18, 0.85, 1), MT.hay, x, 0.38, z, g).rotation.y = 0.2 * i;
  }
  lamp(-3.6, 1.9, 2.2, 2.4);
}

// falling snow: instanced flakes, animated in the vertex shader
{
  const r = P.rng(71);
  const geo = new THREE.PlaneGeometry(0.045, 0.045);
  const mat = new THREE.MeshBasicMaterial({ color: '#f2f7ff', transparent: true, opacity: 0.92, fog: false });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = snowU.t;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      float x0 = instanceMatrix[3][0], z0 = instanceMatrix[3][2];
      float ph = fract(sin(x0 * 12.9898 + z0 * 78.233) * 43758.5453);
      float fall = mod(ph * 9.0 - uTime * 1.15, 9.0);
      transformed.y = fall + position.y;
      transformed.x += sin(uTime * 0.8 + ph * 6.283) * 0.3;
      transformed.z += cos(uTime * 0.6 + ph * 4.0) * 0.2;
    `);
  };
  const N = 900, inst = new THREE.InstancedMesh(geo, mat, N);
  const mtx = new THREE.Matrix4(), qt = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3(), eu = new THREE.Euler();
  for (let i = 0; i < N; i++) {
    pos.set(-26 + r() * 52, 0, -22 + r() * 42);
    eu.set(0, r() * 6.283, 0); qt.setFromEuler(eu);
    mtx.compose(pos, qt, sc); inst.setMatrixAt(i, mtx);
  }
  inst.userData.ndSkip = true; inst.castShadow = false; inst.frustumCulled = false; world.add(inst);
  window.__snow = inst;
}

// night clouds: soft cards high above, billboarded to the camera
{
  const r = P.rng(83);
  for (let i = 0; i < 5; i++) {
    const t = P.tex(P.radial('190,205,235', 0.5));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.5, depthWrite: false, fog: false }));
    m.position.set(-90 + i * 55, 55 + r() * 20, -150 - r() * 40); m.userData.x0 = m.position.x; m.userData.seed = i;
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
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() }, exp: { value: 1 },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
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
    bool isCard = dot(nc.rgb, nc.rgb) < .01 && nc.a > .0001;      // 2D character card: drawn colours stay pure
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
  snowU.t.value = f / 30;
  waterU.t.value = f / 30;
  // lanterns breathe
  for (const L of lamps) L.light.intensity = L.base * (0.88 + 0.12 * Math.sin(f * 0.31 + L.seed) + 0.06 * Math.sin(f * 1.7 + L.seed * 2.3));
  // the door swings open when a shot asks for it
  if (window.__doorPivot) window.__doorPivot.rotation.y = -1.35 * Math.max(0, Math.min(1, S.door || 0));
  // clouds crawl
  for (const c of clouds) { c.position.x = c.userData.x0 + Math.sin(f * 0.008 + c.userData.seed) * 8; }
  // falling snow only in the exterior shots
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
