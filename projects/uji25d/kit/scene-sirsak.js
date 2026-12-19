// ep14 "Sirsak dan mitos kanker" — five sets in one world.
// Sets sit 24 m apart on X: halaman 0, dapur 24, warung 48, kamar 72, klinik 96.
// Built set by set; shots whose set is not built yet fall back to a placeholder.
import {makeLook} from '/cartoon/look.js';
import {drawPerson} from '/cartoon/person.js';

const L = makeLook({W: 1080, H: 1920, fov: 52, bg: '#101828', fog: '#16233a', fogDensity: 0.016,
                    focus: 2.6, blur: 6.5, bloom: [0.5, 0.5, 0.8], lineWidth: 2.6, seed: 23});
const {THREE, scene, camera, add, box, tex, paint, rnd, dust, mix, smooth, at, ease} = L;

// ---------------------------------------------------------------- painted textures
const soilTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#6d5a41'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = ['#7b6649', '#63513a', '#84714f', '#5a4a35'][i % 4];
    g.globalAlpha = 0.35; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 12, 2 + rnd() * 6, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 0.5;
  for (let i = 0; i < 60; i++) { g.fillStyle = '#4f6b3a'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 10 + rnd() * 26, 6 + rnd() * 14, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}, [3, 3]);

const barkTex = tex(256, 512, (g, w, h) => {
  g.fillStyle = '#6a4a33'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = ['#5a3d29', '#7a573c', '#4c331f'][i % 3]; g.lineWidth = 3 + rnd() * 7; g.globalAlpha = 0.6;
    const x = rnd() * w; g.beginPath(); g.moveTo(x, 0);
    for (let y = 0; y < h; y += 40) g.lineTo(x + (rnd() - 0.5) * 14, y);
    g.stroke();
  }
  g.globalAlpha = 1;
}, [2, 1]);

const leafBlobTex = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#4a7d3d'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 120; i++) {
    const x = rnd() * w, y = rnd() * h, r = 11 + rnd() * 15, a = rnd() * 3.14;
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = ['#548b45', '#436f37', '#5f9a4e'][i % 3];
    g.beginPath(); g.ellipse(0, 0, r, r * 0.42, 0, 0, 7); g.fill();
    g.restore();
  }
}, [2, 2]);

const fruitTex = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#4e7a2e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = ['#3d6423', '#5c8c37', '#33531d'][i % 3]; g.globalAlpha = 0.85;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 4 + rnd() * 7, 3 + rnd() * 5, rnd() * 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}, [2, 2]);

const woodTex = tex(512, 256, (g, w, h) => {
  g.fillStyle = '#a9805a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = ['#8e6a47', '#b98f66', '#7a5a3c'][i % 3]; g.lineWidth = 2 + rnd() * 6; g.globalAlpha = 0.6;
    const y = rnd() * h; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x < w; x += 32) g.lineTo(x, y + (rnd() - 0.5) * 8);
    g.stroke();
  }
  g.globalAlpha = 1;
}, [1, 1]);

const bambooTex = tex(128, 256, (g, w, h) => {
  g.fillStyle = '#b9a468'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 42) { g.strokeStyle = '#8e7b48'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let i = 0; i < 30; i++) { g.strokeStyle = '#9c8850'; g.globalAlpha = 0.5; g.lineWidth = 2; const x = rnd() * w;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.globalAlpha = 1;
}, [1, 2]);

const wallTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#e6dcc6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) { g.fillStyle = ['#ded2ba', '#efe6d2', '#d3c7ad'][i % 3]; g.globalAlpha = 0.5;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 8 + rnd() * 26, 6 + rnd() * 18, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}, [2, 2]);

const skyTex = tex(1024, 512, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#8fb6d8'); grd.addColorStop(0.55, '#cfd9d2'); grd.addColorStop(1, '#f4dfb4');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (const [cx, cy, s] of [[220, 150, 1.0], [640, 110, 0.75], [860, 210, 0.6]]) {
    g.fillStyle = 'rgba(255,255,255,0.72)';
    for (const [dx, dy, r] of [[0, 0, 60], [56, 10, 44], [-58, 12, 40], [22, -26, 40], [-24, -22, 34]])
      { g.beginPath(); g.ellipse(cx + dx * s, cy + dy * s, r * s, r * s * 0.66, 0, 0, 7); g.fill(); }
  }
});

// ---------------------------------------------------------------- materials
const M = {
  soil: new THREE.MeshStandardMaterial({map: soilTex, roughness: 0.95}),
  wood: new THREE.MeshPhysicalMaterial({map: woodTex, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.35}),
  bark: paint({map: barkTex, roughness: 0.95}),
  leaf: paint({map: leafBlobTex, roughness: 0.9}),
  fruit: paint({map: fruitTex, roughness: 0.72}),
  bamboo: paint({map: bambooTex, roughness: 0.9}),
  wall: paint({map: wallTex, roughness: 0.95}),
  cream: paint({color: '#efe6d2', roughness: 0.9}),
  navy: paint({color: '#232a45', roughness: 0.8}),
  stone: paint({color: '#8d8778', roughness: 0.95}),
  glass: paint({color: '#dfeef2', roughness: 0.08, metalness: 0.12}),
  cloth: paint({color: '#b9c6c9', roughness: 0.95}),
};

// ---------------------------------------------------------------- contact shadows
const contactTex = tex(256, 128, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2);
  r.addColorStop(0, 'rgba(26,16,8,0.60)'); r.addColorStop(0.55, 'rgba(26,16,8,0.26)'); r.addColorStop(1, 'rgba(26,16,8,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
const contactMat = (op) => new THREE.MeshBasicMaterial({map: contactTex, transparent: true, opacity: op, depthWrite: false});
const contact = (x, y, z, rx, rz = rx, op = 0.5) =>
  add(new THREE.PlaneGeometry(rx * 2, rz * 2), contactMat(op), [x, y, z], [-Math.PI / 2, 0, 0], false);

// ---------------------------------------------------------------- SET 1: halaman sirsak
const TX = -1.35, TZ = -1.35;                       // the tree
const TBL = {x: 1.15, z: 0.10, top: 0.74};          // the wooden table

add(new THREE.PlaneGeometry(16, 16), M.soil, [0, 0, -1], [-Math.PI / 2, 0, 0], false);
const sky = add(new THREE.PlaneGeometry(26, 12), new THREE.MeshBasicMaterial({map: skyTex, toneMapped: false, fog: false}),
  [0, 4.2, -7.6], [0, 0, 0], false);

box(3.4, 3.0, 0.18, M.wall, [-3.0, 1.5, -1.2], 0.01);                                        // house wall
box(0.62, 1.9, 0.1, paint({color: '#6b4a33', roughness: 0.9}), [-2.6, 0.95, -1.10], 0.01);   // door
box(0.74, 1.14, 0.06, M.navy, [-3.5, 1.66, -1.10], 0.01);                                    // window glass
box(0.86, 1.26, 0.05, M.cream, [-3.5, 1.66, -1.13], 0.01);                                   // window frame

for (let i = 0; i < 11; i++) {                                                               // bamboo fence
  const x = -1.4 + i * 0.36;
  add(new THREE.CylinderGeometry(0.045, 0.05, 1.42 + (i % 3) * 0.06, 12), M.bamboo, [x, 0.71, -3.5]);
}
for (const y of [0.55, 1.10]) add(new THREE.CylinderGeometry(0.035, 0.035, 4.2, 10), M.bamboo, [0.35, y, -3.46], [0, 0, Math.PI / 2]);

add(new THREE.CylinderGeometry(0.15, 0.26, 2.2, 14), M.bark, [TX, 1.1, TZ]);                 // trunk
for (const [dx, dy, dz, len, rot] of [[0.55, 0.75, 0.15, 1.15, [0, 0, -0.95]],
                                      [-0.5, 0.6, 0.2, 1.0, [0, 0, 0.95]],
                                      [0.15, 0.7, -0.45, 1.0, [0.8, 0, 0.1]]])
  add(new THREE.CylinderGeometry(0.055, 0.10, len, 10), M.bark, [TX + dx * 0.5, 1.95 + dy * 0.4, TZ + dz * 0.5], rot);

for (const [x, y, z, r] of [[TX + 0.55, 2.42, TZ + 0.10, 0.62], [TX - 0.55, 2.34, TZ + 0.25, 0.56],
                            [TX + 0.05, 2.68, TZ - 0.35, 0.66], [TX + 0.95, 2.10, TZ - 0.15, 0.46],
                            [TX - 0.95, 2.06, TZ - 0.05, 0.44], [TX + 0.25, 2.14, TZ + 0.62, 0.48],
                            [TX - 0.15, 2.92, TZ + 0.15, 0.42]]) {
  const c = add(new THREE.IcosahedronGeometry(r, 2), M.leaf, [x, y, z], [rnd(), rnd() * 3, rnd()]);
  c.scale.set(1, 0.78, 1);
}
const branchFruit = [];                                                                      // fruit hanging on the tree
for (const [x, y, z, s] of [[TX + 1.05, 1.55, TZ + 0.95, 0.16], [TX - 0.85, 1.60, TZ + 0.85, 0.145],
                            [TX + 0.10, 1.48, TZ - 0.50, 0.13]]) {
  const f = add(new THREE.IcosahedronGeometry(1, 1), M.fruit, [x, y, z], [rnd(), rnd(), rnd()]);
  f.scale.set(s, s * 1.35, s); branchFruit.push(f);
  add(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), M.bark, [x, y + s * 1.5, z]);
}

box(1.30, 0.07, 0.72, M.wood, [TBL.x, TBL.top - 0.035, TBL.z], 0.012);                        // table
for (const sx of [-1, 1]) for (const sz of [-1, 1])
  box(0.07, TBL.top - 0.07, 0.07, M.wood, [TBL.x + sx * 0.56, (TBL.top - 0.07) / 2, TBL.z + sz * 0.28], 0.006);
contact(TBL.x, 0.008, TBL.z, 0.72, 0.42, 0.35);

const basketAt = (x, z, s = 1) => {                                                           // woven basket
  add(new THREE.CylinderGeometry(0.17 * s, 0.14 * s, 0.22 * s, 18, 1, true), paint({color: '#c9a06a', roughness: 0.92}), [x, 0.11 * s, z]);
  add(new THREE.CylinderGeometry(0.14 * s, 0.14 * s, 0.03, 18), paint({color: '#b08a56', roughness: 0.9}), [x, 0.015 * s, z]);
  add(new THREE.TorusGeometry(0.17 * s, 0.014 * s, 8, 20), paint({color: '#b08a56', roughness: 0.9}), [x, 0.22 * s, z], [Math.PI / 2, 0, 0]);
  add(new THREE.TorusGeometry(0.15 * s, 0.012 * s, 8, 18, Math.PI), paint({color: '#b08a56', roughness: 0.9}), [x, 0.22 * s, z]);
  contact(x, 0.006, z, 0.20 * s, 0.20 * s, 0.45);
};
const BASKET = {x: TX + 0.42, z: TZ + 0.92};
basketAt(BASKET.x, BASKET.z, 1.0);
for (let i = 0; i < 7; i++) {                                                                 // leaves already picked
  const l = add(new THREE.IcosahedronGeometry(0.075, 1), M.leaf,
    [BASKET.x + (rnd() - 0.5) * 0.16, 0.20 + rnd() * 0.03, BASKET.z + (rnd() - 0.5) * 0.16], [rnd(), rnd() * 3, rnd()]);
  l.scale.set(1.5, 0.4, 1);
}
const leafPile = [];                                                                          // the seven leaves on the table for the counting insert
for (let i = 0; i < 7; i++) {
  const l = add(new THREE.IcosahedronGeometry(0.055, 1), M.leaf,
    [TBL.x - 0.42 + (i % 4) * 0.16, TBL.top + 0.015, TBL.z - 0.06 + Math.floor(i / 4) * 0.14], [0.2, rnd() * 3, 0.1]);
  l.scale.set(1.6, 0.35, 1); leafPile.push(l);
}
for (const [x, z, r] of [[-0.2, 1.2, 0.07], [0.55, 1.9, 0.05], [-2.2, 1.6, 0.06], [1.9, -0.9, 0.055]]) {
  const s = add(new THREE.IcosahedronGeometry(r, 0), M.stone, [x, r * 0.6, z], [rnd(), rnd(), rnd()]);
}
for (let i = 0; i < 16; i++) {                                                                // grass clumps, solid so they carry a line
  const x = -3.4 + rnd() * 6.4, z = -3.2 + rnd() * 5.0;
  if (Math.hypot(x - TX, z - TZ) < 0.9 || Math.hypot(x - TBL.x, z - TBL.z) < 0.9) continue;
  for (let k = 0; k < 4; k++) {
    const b = add(new THREE.ConeGeometry(0.03, 0.16 + rnd() * 0.10, 5), paint({color: '#5f8c46', roughness: 0.95}),
      [x + (rnd() - 0.5) * 0.12, 0.08, z + (rnd() - 0.5) * 0.12], [0, rnd() * 3, (rnd() - 0.5) * 0.5]);
  }
}

// the fruit Sari holds, and the glass she carries: props that follow the pose
const tableFruit = add(new THREE.IcosahedronGeometry(1, 1), M.fruit, [TBL.x - 0.24, TBL.top + 0.15, TBL.z - 0.04], [0.2, 0.9, 0.1]);
tableFruit.scale.set(0.155, 0.20, 0.155);
contact(TBL.x - 0.24, TBL.top + 0.002, TBL.z - 0.04, 0.15, 0.13, 0.4);
const heldFruit = add(new THREE.IcosahedronGeometry(1, 1), M.fruit, [0, -9, 0], [0.3, 0.6, 0.1]);
heldFruit.scale.set(0.15, 0.19, 0.15); heldFruit.visible = false;

// ---------------------------------------------------------------- light rigs (one per set; only the active set's is on)
const rig = (sunPos, sunTarget, sunCol, hemiSky, hemiGround, hemiI, sunI, extra = []) => {
  const hemi = new THREE.HemisphereLight(hemiSky, hemiGround, hemiI);
  const sun = new THREE.DirectionalLight(sunCol, sunI);
  sun.position.set(...sunPos); sun.target.position.set(...sunTarget);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -4; sun.shadow.camera.right = 4; sun.shadow.camera.top = 4.6; sun.shadow.camera.bottom = -2.4;
  sun.shadow.camera.near = 0.5; sun.shadow.camera.far = 18; sun.shadow.bias = -0.0015; sun.shadow.radius = 4;
  scene.add(hemi, sun, sun.target);
  const fills = extra.map(([col, inten, pos, dist]) => { const p = new THREE.PointLight(col, inten, dist, 1.7); p.position.set(...pos); scene.add(p); return p; });
  return {hemi, sun, fills};
};
const RIGS = {
  halaman: rig([TX + 3.4, 4.6, 3.6], [TX, 1.2, TZ], '#ffe6bd', '#fff6e2', '#6d5a3c', 0.78, 2.15,
    [['#ffd9a0', 1.6, [TBL.x - 0.4, 2.1, 1.6], 6.0], ['#cfe3ff', 0.5, [TX - 1.2, 1.6, -0.6], 4.0]]),
};
const MOOD = {
  halaman: {sky: '#aec3c4', fog: '#c3cfc4', density: 0.012},
};
const useSet = (name) => {
  for (const k of Object.keys(RIGS)) {
    const on = k === name;
    RIGS[k].hemi.visible = on; RIGS[k].sun.visible = on; RIGS[k].fills.forEach(f => { f.visible = on; });
  }
  const m = MOOD[name] || MOOD.halaman;
  scene.fog.color.set(m.fog); scene.fog.density = m.density; scene.background.set(m.sky);
};

// ---------------------------------------------------------------- cast
const decorate = (canvas, o = {}) => {
  const g = canvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (o.lean) { g.translate(200, 100); g.translate(500, 1965); g.rotate(o.lean * Math.PI / 180); g.translate(-500, -1965); g.translate(-200, -100); }
  if (o.skin) {
    g.save(); g.beginPath(); g.ellipse(700, 860, 252, 224, 0, 0, 7); g.clip();
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = o.skinA ?? 0.42; g.fillStyle = o.skin;
    g.fillRect(440, 620, 520, 480); g.restore();
  }
  if (o.cap) {
    g.fillStyle = o.cap;
    g.beginPath(); g.ellipse(700, 712, 252, 150, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.ellipse(700, 716, 252, 44, 0, Math.PI, 0); g.fill();
    g.strokeStyle = '#43291c'; g.lineWidth = 8;
    g.beginPath(); g.ellipse(700, 712, 252, 150, 0, Math.PI, 0); g.stroke();
    g.beginPath(); g.moveTo(448, 712); g.lineTo(952, 712); g.stroke();
    g.beginPath(); g.ellipse(760, 706, 196, 34, -0.06, 0, Math.PI); g.fillStyle = '#1f4f8c'; g.fill(); g.stroke();
  }
  if (o.bun) { g.fillStyle = o.bun; g.beginPath(); g.arc(700, 618, 76, 0, 7); g.fill(); g.strokeStyle = '#43291c'; g.lineWidth = 9; g.stroke(); }
  if (o.scarf) {
    const t = document.createElement('canvas'); t.width = 1400; t.height = 2100;
    const q = t.getContext('2d');
    q.fillStyle = o.scarf;
    q.beginPath(); q.ellipse(700, 860, 288, 264, 0, 0, 7); q.fill();
    q.beginPath(); q.moveTo(508, 1042); q.quadraticCurveTo(700, 1000, 892, 1042);
    q.quadraticCurveTo(930, 1200, 908, 1330); q.quadraticCurveTo(700, 1372, 492, 1330);
    q.quadraticCurveTo(470, 1200, 508, 1042); q.closePath(); q.fill();
    q.globalCompositeOperation = 'destination-out';
    q.beginPath(); q.ellipse(700, 878, 240, 214, 0, 0, 7); q.fill();
    g.drawImage(t, 0, 0);
    g.strokeStyle = 'rgba(67,41,28,0.45)'; g.lineWidth = 9;
    g.beginPath(); g.ellipse(700, 878, 240, 214, 0, 0, 7); g.stroke();
  }
  if (o.glasses && !canvas.__g) {
    canvas.__g = 1;
    const S2 = canvas.width / 1400, cx = 700 * S2, cy = 890 * S2, rx = 56 * S2, ry = 48 * S2, sep = 64 * S2;
    g.strokeStyle = '#2b2118'; g.lineWidth = 11 * S2; g.lineCap = 'round';
    for (const sd of [-1, 1]) {
      g.beginPath(); g.ellipse(cx + sd * sep, cy, rx, ry, 0, 0, 7); g.fillStyle = '#efc9a4'; g.fill(); g.stroke();
      g.beginPath(); g.arc(cx + sd * sep, cy, 10 * S2, 0, 7); g.fillStyle = '#2b2118'; g.fill();
    }
    g.beginPath(); g.moveTo(cx - sep + rx, cy); g.lineTo(cx + sep - rx, cy); g.stroke();
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * (sep + rx), cy - 4 * S2); g.lineTo(cx + sd * (sep + rx + 46 * S2), cy - 12 * S2); g.stroke(); }
  }
  return canvas;
};
const castCanvas = (looks, deco) => decorate(drawPerson(Object.assign({}, looks, {into: document.createElement('canvas')})), deco);

const LOOK = {
  sari:  {seed: 71, hat: false, hair: '#3a2a20', top: '#8e3b5a', topShade: '#6d2c45', apron: null, buttons: false, zip: false, collar: null, holding: 'none'},
  yati:  {seed: 83, hat: false, hair: '#33251c', top: '#4a6f7a', topShade: '#365560', apron: null, buttons: false, zip: false, collar: null, holding: 'none'},
  hasan: {seed: 97, hat: false, hair: '#5b5b5b', top: '#7d6f8f', topShade: '#5d5270', apron: null, buttons: true, zip: false, collar: null, holding: 'none'},
  bagas: {seed: 109, hat: false, hair: '#241a14', top: '#3a5a8c', topShade: '#2a4269', apron: null, buttons: false, zip: false, collar: null, holding: 'none'},
  ratna: {seed: 131, hat: false, hair: '#2b1f18', top: '#f2efe6', topShade: '#d9d4c6', apron: null, buttons: false, zip: false, collar: null, holding: 'none'},
};
const DECO = {
  sari:  {skin: '#e8b98c', bun: '#3a2a20', glasses: true},
  yati:  {skin: '#d9a878', bun: '#33251c'},
  hasan: {skin: '#c99a6e'},
  bagas: {skin: '#d9a878', cap: '#2f6fb0'},
  ratna: {skin: '#e0b48c', bun: '#2b1f18', glasses: true},
};
const HEIGHT = {sari: 2.92, yati: 2.74, hasan: 2.80, bagas: 2.76, ratna: 2.82};   // plane height: the drawn figure is 68% of it
const WHO = {}, FEET = {};
const faceCache = new Map();
const faceTex = (who, face) => {
  const key = `${who}-${face}`;
  if (!faceCache.has(key)) faceCache.set(key, L.texture(castCanvas(Object.assign({}, LOOK[who], {face}), DECO[who])));
  return faceCache.get(key);
};
// where a place in the world lands on a person's canvas (the kit's own conversion, used by ep13)
const canvasPt = (mesh, h, w) => {
  const meshH = h * 2100 / 2000, meshW = h * 1400 / 2000;
  const gy = mesh.position.y - meshH / 2;
  return [((w[0] - mesh.position.x) / meshW + 0.5) * 1400, (1 - (w[1] - gy) / meshH) * 2100];
};
const poseCache = new Map();
const poseTex = (who, face, pose) => {
  const key = `${who}-${face}-${JSON.stringify(pose)}`;
  if (!poseCache.has(key)) poseCache.set(key, L.texture(castCanvas(Object.assign({}, LOOK[who], {face}, pose), DECO[who])));
  return poseCache.get(key);
};
const setTex = (mesh, t) => { mesh.material.map = t; mesh.material.emissiveMap = t; mesh.material.needsUpdate = true;
  mesh.userData.tex = t; if (mesh.userData.depthMat) mesh.userData.depthMat.uniforms.map.value = t; };
const paintDeco = (mesh, deco) => {
  const t = mesh.material.map;
  if (!t || !t.image || !t.image.getContext) return;
  delete t.image.__g;
  decorate(t.image, deco);
  t.needsUpdate = true;
  if (mesh.userData.depthMat) mesh.userData.depthMat.uniforms.map.value = t;
};
// place someone: face is one of the kit's expressions, pose may carry reach in world coords (L.act converts it)
const person = (who, x, z, face = 'smirk', pose = null) => {
  if (!WHO[who]) {
    WHO[who] = L.person(Object.assign({}, LOOK[who]), [x, 0, z], HEIGHT[who], 0.18);
    setTex(WHO[who], faceTex(who, face));
    FEET[who] = contact(x, 0.008, z, 0.30, 0.18, 0.42);
  }
  const m = WHO[who];
  m.visible = true;
  m.position.set(x, HEIGHT[who] / 2, z);
  if (pose) {
    const pt = (world) => canvasPt(m, HEIGHT[who], world);
    const cv = {};
    if (pose.reachWorld) cv.reach = pt(pose.reachWorld);
    if (pose.reachLWorld) cv.reachL = pt(pose.reachLWorld);
    for (const k of ['lean', 'tilt', 'bob', 'walk', 'wave', 'armL']) if (pose[k] != null) cv[k] = pose[k];
    setTex(m, poseTex(who, face, cv));
  } else setTex(m, faceTex(who, face));
  FEET[who].position.set(x, 0.008, z); FEET[who].visible = true;
  return m;
};
const clearStage = () => {
  for (const k of Object.keys(WHO)) { WHO[k].visible = false; FEET[k].visible = false; }
  heldFruit.visible = false;
};

// ---------------------------------------------------------------- cameras
const drift = (t, a) => Math.sin(t * a) * 0.005;
const cam = (pos, look, t = 0, a = 1.8) => {
  camera.position.set(pos[0], pos[1] + drift(t, a), pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
};
const CAM = {
  // the shot zoom multiplies the lens by ~1.25, so every distance below is a quarter more than the plain geometry
  yardWide(k, t) { cam(mix([0.95, 1.72, 5.90], [0.88, 1.70, 5.55], smooth(k)), [0.05, 1.15, 0.25], t, 1.6); },
  yatiPick(k, t) { cam(mix([0.55, 1.68, 3.45], [0.48, 1.66, 3.20], smooth(k)), [-0.50, 1.45, -0.20], t, 1.7); },
  handClose(k, t) { cam(mix([0.42, 1.62, 1.62], [0.38, 1.61, 1.48], smooth(k)), [-0.34, 1.52, -0.05], t, 2.0); },
  tableInsert(k, t) { cam(mix([1.15, 1.06, 1.18], [1.15, 1.05, 1.06], smooth(k)), [1.02, 0.84, 0.04], t, 2.0); },
  bagasPick(k, t) { cam(mix([0.80, 1.66, 3.55], [0.74, 1.64, 3.30], smooth(k)), [-0.28, 1.42, -0.18], t, 1.8); },
  sariHold(k, t) { cam(mix([1.52, 1.66, 4.75], [1.46, 1.65, 4.48], smooth(k)), [1.15, 1.35, 0.80], t, 1.9); },
};

// ---------------------------------------------------------------- the 40 shots, retimed to the 105.76 s VO
const SHOT_AT = [
  ['A1', 0.0, 1.645],
  ['A2', 1.645, 3.615],
  ['D1', 3.615, 5.586],
  ['K1', 5.586, 7.44],
  ['K2', 7.44, 10.77],
  ['W1', 10.77, 13.584],
  ['W2', 13.584, 15.594],
  ['A4', 15.594, 17.47],
  ['D2', 17.47, 20.24],
  ['D3', 20.24, 22.087],
  ['W4', 22.087, 24.065],
  ['A5', 24.065, 26.549],
  ['A6', 26.549, 29.98],
  ['C1', 29.98, 32.464],
  ['C2', 32.464, 34.534],
  ['C3', 34.534, 36.88],
  ['C4', 36.88, 39.569],
  ['C5', 39.569, 42.725],
  ['C6', 42.725, 45.453],
  ['W5', 45.453, 48.18],
  ['C7', 48.18, 50.733],
  ['C8', 50.733, 53.73],
  ['C9', 53.73, 56.216],
  ['C10', 56.216, 58.91],
  ['W6', 58.91, 61.526],
  ['D4', 61.526, 64.855],
  ['C11', 64.855, 67.255],
  ['C12', 67.255, 69.855],
  ['D5', 69.855, 72.413],
  ['C13', 72.413, 74.775],
  ['K3', 74.775, 77.605],
  ['K4', 77.605, 80.435],
  ['C14', 80.435, 82.98],
  ['C15', 82.98, 85.33],
  ['D6', 85.33, 87.812],
  ['D7', 87.812, 90.295],
  ['C16', 90.295, 95.025],
  ['A7', 95.025, 98.097],
  ['A8', 98.097, 101.425],
  ['D8', 101.425, 105.76]
];
const SECONDS = 105.76;

const stage = {};
const run = (key, t, k) => { const f = stage[key]; if (f) f(t, k); else { useSet('halaman'); clearStage(); CAM.yardWide(k, t); } };

stage.A1 = (t, k) => { useSet('halaman'); clearStage();
  person('yati', -0.62, -0.24, 'smirk', {lean: 3, tilt: 3, reachWorld: [-0.34, 1.52, -0.02]});
  heldFruit.position.set(-0.34, 1.50, 0.00); heldFruit.visible = true;
  CAM.yatiPick(k, t); };
stage.A2 = (t, k) => { useSet('halaman'); clearStage();
  person('yati', -0.62, -0.24, 'smirk', {lean: 3, tilt: 3, reachWorld: [-0.34, 1.52, -0.02]});
  heldFruit.position.set(-0.34, 1.50, 0.00); heldFruit.visible = true;
  CAM.handClose(k, t); };
stage.A4 = (t, k) => { useSet('halaman'); clearStage(); CAM.tableInsert(k, t); };
stage.A5 = (t, k) => { useSet('halaman'); clearStage();
  person('bagas', -0.10, -0.10, 'smirk', {lean: 2, tilt: 2, reachWorld: [-0.30, 1.50, -0.02]});
  heldFruit.position.set(-0.30, 1.48, 0.00); heldFruit.visible = true;
  CAM.bagasPick(k, t); };
stage.A6 = (t, k) => { useSet('halaman'); clearStage();
  person('sari', 1.15, 0.62, 'smirk', {lean: 2, tilt: 2, reachWorld: [1.15, 1.32, 0.98]});
  heldFruit.position.set(1.15, 1.30, 0.96); heldFruit.visible = true;
  CAM.sariHold(k, t); };
stage.A7 = (t, k) => { useSet('halaman'); clearStage();
  person('sari', 1.05, 0.70, 'smirk', {lean: 2, tilt: 2, reachWorld: [1.05, 1.32, 1.04]});
  CAM.sariHold(k, t); };
stage.A8 = (t, k) => { useSet('halaman'); clearStage();
  person('sari', 0.30 + 0.55 * Math.min(1, (t - 98.1) / 2.4), 0.95, 'smirk', {walk: (t - 98.1) * 2.6});
  CAM.yardWide(k, t); };

const SHOTS = SHOT_AT.map(([key, from, to], i) => ({
  from, to,
  zoom: {start: 1.03, punches: [[from, 0.06]]},
  camera(t, k) { run(key, t, k); },
}));

L.play({fade: 0, seconds: SECONDS, fps: 24, shots: SHOTS, captions: [], world: () => {}});
console.log('scene-sirsak: ' + SHOTS.length + ' shots, ' + SECONDS.toFixed(2) + ' s, ' + Math.round(SECONDS * 24) + ' frames');
