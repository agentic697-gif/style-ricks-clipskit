// ep14 "Sirsak dan mitos kanker" — four sets in one world: warung 0, dapur 24, kamar 48, klinik 72.
// The tree is gone by decision: the story runs through the warung, the kitchen, the sickroom and the clinic.
// Built set by set; shots whose set is not built yet fall back to the warung wide.
import {makeLook} from '/cartoon/look.js';
import {drawPerson} from '/cartoon/person.js';

const L = makeLook({W: 1080, H: 1920, fov: 52, bg: '#12182a', fog: '#1a2233', fogDensity: 0.014,
                    focus: 2.6, blur: 6.5, bloom: [0.5, 0.5, 0.8], lineWidth: 2.6, seed: 29});
const {THREE, scene, camera, add, box, tex, paint, rnd, dust, mix, smooth, at} = L;
const F = '"Arial Rounded MT Bold", "Nunito", "Arial Black", sans-serif';

// ---------------------------------------------------------------- painted textures
const woodTex = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#c08a52'; g.fillRect(0, 0, w, h);
  L.brush(g, w, h, '#d39c60', 60, 90, 0.25); L.brush(g, w, h, '#a9743f', 40, 70, 0.2);
  for (let i = 0; i <= 4; i++) L.line(g, 0, i * h / 4, w, i * h / 4 + (rnd() - 0.5) * 8, 5);
}, [3, 1]);

const clothTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#b8493a';
  for (let i = 0; i < 4; i++) g.fillRect(i * w / 4 + w / 8, 0, w / 8, h);
  L.brush(g, w, h, 'rgba(0,0,0,0.07)', 60, 40, 0.2);
});

const wallTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#e2d6bc'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { g.fillStyle = ['#d8cbaf', '#eee3cc', '#cfc2a4'][i % 3]; g.globalAlpha = 0.5;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 8 + rnd() * 24, 6 + rnd() * 16, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}, [2, 1]);

const floorTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#8d8474'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { g.fillStyle = ['#9a9080', '#7e7566', '#a89e8c'][i % 3]; g.globalAlpha = 0.4;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 12, 2 + rnd() * 7, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 0.35; g.strokeStyle = '#6f6759'; g.lineWidth = 3;
  for (let i = 0; i < 5; i++) { const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (rnd() - 0.5) * 30); g.stroke(); }
  g.globalAlpha = 1;
}, [3, 3]);

const bottleTex = tex(256, 512, (g, w, h) => {
  g.fillStyle = '#8a5a2b'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f4e6c8'; g.fillRect(w * 0.12, h * 0.30, w * 0.76, h * 0.34);
  const hi = g.createLinearGradient(w * 0.1, 0, w * 0.34, 0);
  hi.addColorStop(0, 'rgba(255,255,255,0)'); hi.addColorStop(0.55, 'rgba(255,250,232,0.8)'); hi.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = hi; g.fillRect(w * 0.08, h * 0.06, w * 0.26, h * 0.88);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#8a5a2b';
  g.font = `900 48px ${F}`; g.fillText('JAMU', w / 2, h * 0.47);
});

const sachetTex = tex(256, 320, (g, w, h) => {
  g.fillStyle = '#2f7a52'; g.fillRect(0, 0, w, h);
  L.brush(g, w, h, '#3d9666', 40, 60, 0.4);
  g.fillStyle = '#f4e6c8'; g.fillRect(w * 0.10, h * 0.24, w * 0.80, h * 0.40);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2f5a3c';
  g.font = `900 40px ${F}`; g.fillText('SIRSAK', w / 2, h * 0.40);
  g.font = `900 26px ${F}`; g.fillText('serbuk', w / 2, h * 0.55);
  g.strokeStyle = '#1f4a30'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
});

const leafShape = new THREE.Shape();
leafShape.moveTo(0, -0.5);
leafShape.quadraticCurveTo(0.34, -0.14, 0.075, 0.32);
leafShape.quadraticCurveTo(0.02, 0.46, 0, 0.52);
leafShape.quadraticCurveTo(-0.02, 0.46, -0.055, 0.34);
leafShape.quadraticCurveTo(-0.34, -0.14, 0, -0.5);
const leafGeo = new THREE.SphereGeometry(0.5, 14, 8);
leafGeo.scale(0.60, 0.09, 1.0);          // baked: 0.60 wide, 1.0 long, thin, so uniform scale keeps the leaf shape

const leafTexA = tex(128, 256, (g, w, h) => {
  g.fillStyle = '#4d8038'; g.fillRect(0, 0, w, h);
  const grd = g.createLinearGradient(0, 0, w, 0);
  grd.addColorStop(0, 'rgba(126,170,88,0.55)'); grd.addColorStop(0.5, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(126,170,88,0.55)');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#a9c98c'; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w / 2, h - 6); g.stroke();
  g.lineWidth = 2;
  for (let y = 24; y < h - 20; y += 20) for (const sd of [-1, 1]) {
    g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + sd * 24, y + 8, w / 2 + sd * 46, y + 22); g.stroke();
  }
});
const leafTexB = tex(128, 256, (g, w, h) => {
  g.fillStyle = '#427034'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#9dbe82'; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w / 2, h - 6); g.stroke();
  g.lineWidth = 2;
  for (let y = 20; y < h - 20; y += 22) for (const sd of [-1, 1]) {
    g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + sd * 22, y + 8, w / 2 + sd * 44, y + 20); g.stroke();
  }
});

// a fan of flat leaves: tips radiate outward, each leaf overlapping the next
const leafFan = (cx, cy, cz, n, s, spread = 1) => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.35;
    const m = add(leafGeo, i % 2 ? M.leafA : M.leafB,
      [cx + Math.cos(a) * 0.035 * spread, cy + i * 0.0035, cz + Math.sin(a) * 0.035 * spread],
      [1.5708 - 0.05 * (i % 3), a, 0]);
    m.scale.set(s, s, s);
  }
};

// ---------------------------------------------------------------- materials
const M = {
  wood: new THREE.MeshPhysicalMaterial({map: woodTex, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.35}),
  cloth: paint({map: clothTex, roughness: 0.95}),
  wall: paint({map: wallTex, roughness: 0.95}),
  floor: new THREE.MeshPhysicalMaterial({map: floorTex, roughness: 0.62, clearcoat: 0.2, clearcoatRoughness: 0.5}),
  bottle: paint({map: bottleTex, roughness: 0.16, metalness: 0.0}),
  sachet: paint({map: sachetTex, roughness: 0.75}),
  glass: paint({color: '#dfeef2', roughness: 0.08, metalness: 0.12}),
  cream: paint({color: '#efe6d2', roughness: 0.9}),
  navy: paint({color: '#232a45', roughness: 0.8}),
  mustard: paint({color: '#e0a83e', roughness: 0.85}),
  metal: paint({color: '#cfd4d8', metalness: 0.5, roughness: 0.3}),
  leafA: paint({map: leafTexA, roughness: 0.88}),
  leafB: paint({map: leafTexB, roughness: 0.88}),
  sack: paint({color: '#cdb894', roughness: 0.95}),
  basket: paint({color: '#c9a06a', roughness: 0.92}),
  fruit: paint({color: '#3f6b28', roughness: 0.8}),
  paper: paint({color: '#f6f1e2', roughness: 0.9}),
};

// ---------------------------------------------------------------- contact shadows
const contactTex = tex(256, 128, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2);
  r.addColorStop(0, 'rgba(22,14,8,0.62)'); r.addColorStop(0.55, 'rgba(22,14,8,0.26)'); r.addColorStop(1, 'rgba(22,14,8,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
const contactMat = (op) => new THREE.MeshBasicMaterial({map: contactTex, transparent: true, opacity: op, depthWrite: false});
const contact = (x, y, z, rx, rz = rx, op = 0.5) =>
  add(new THREE.PlaneGeometry(rx * 2, rz * 2), contactMat(op), [x, y, z], [-Math.PI / 2, 0, 0], false);

// ---------------------------------------------------------------- SET 1: warung jamu
const COUNT = {x: 0, z: -0.85, top: 0.86, w: 2.5, d: 0.72};
add(new THREE.PlaneGeometry(11, 11), M.floor, [0, 0, 0.4], [-Math.PI / 2, 0, 0], false);
const warungBack = box(5.6, 2.9, 0.2, M.wall, [0, 1.45, -2.45], 0.01); warungBack.receiveShadow = false;   // plaster, no shadow banding
box(5.6, 0.5, 0.16, M.wood, [0, 0.25, -2.40], 0.01);                                  // skirting
const warungL = box(0.2, 2.9, 3.2, M.wall, [-2.75, 1.45, -0.9], 0.01); warungL.receiveShadow = false;
const warungR = box(0.2, 2.9, 3.2, M.wall, [2.75, 1.45, -0.9], 0.01); warungR.receiveShadow = false;
box(5.8, 0.12, 3.4, paint({color: '#c9bfa8', roughness: 0.95}), [0, 2.92, -0.9], 0.01); // ceiling

// counter: front panel, top slab, and the goods on it
box(COUNT.w, COUNT.top - 0.06, COUNT.d, M.wood, [COUNT.x, (COUNT.top - 0.06) / 2, COUNT.z], 0.012);
box(COUNT.w + 0.14, 0.09, COUNT.d + 0.10, M.wood, [COUNT.x, COUNT.top, COUNT.z], 0.014);
contact(COUNT.x, 0.008, COUNT.z, 1.32, 0.52, 0.4);

// shelves on the back wall: bottles, stacked sachets, jars
for (const sy of [1.42, 1.86]) {
  box(3.9, 0.08, 0.34, M.wood, [0, sy, -2.24], 0.006);
  for (const ex of [-1.95, 1.95]) box(0.05, 0.30, 0.26, M.wood, [ex, sy - 0.17, -2.26], 0.006);
}
for (let i = 0; i < 11; i++) {
  const x = -1.75 + i * 0.35, sy = i % 2 ? 1.86 : 1.42;
  if (i % 3 === 2) {
    for (let k = 0; k < 3; k++) box(0.22, 0.09, 0.14, M.sachet, [x, sy + 0.09 + k * 0.10, -2.24], 0.004);
  } else {
    add(new THREE.CylinderGeometry(0.062, 0.066, 0.24, 16), M.bottle, [x, sy + 0.16, -2.24]);
    add(new THREE.CylinderGeometry(0.028, 0.028, 0.05, 12), M.navy, [x, sy + 0.30, -2.24]);
    contact(x, sy + 0.045, -2.24, 0.075, 0.065, 0.5);
  }
}
// a price board and a hanging bunch of dried leaves
const boardTex = tex(256, 180, (g, w, h) => {
  g.fillStyle = '#2f4034'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d9c9a8'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  g.strokeStyle = '#f2ece0'; g.lineWidth = 5;
  for (const [y, a, b] of [[52, 40, 150], [92, 40, 190], [132, 40, 130]]) { g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.stroke(); }
  g.fillStyle = '#e0a83e'; g.beginPath(); g.arc(206, 132, 16, 0, 7); g.fill();
});
box(0.50, 0.36, 0.03, paint({map: boardTex, roughness: 0.9}), [-1.85, 2.05, -2.32], 0.006, [0.05, 0.18, -0.03]);
for (let i = 0; i < 12; i++) {
  const m = add(leafGeo, i % 2 ? M.leafA : M.leafB,
    [1.35 + (i % 4) * 0.05, 1.95 - Math.floor(i / 4) * 0.16, -2.16], [0.15, 0.4, 0.1 + (i % 3) * 0.12]);
  m.scale.set(0.28, 0.28, 0.28);
}

// the channel poster on the wall, and a bunch of leaves hung from the beam
const posterTex = tex(512, 256, (g, w, h) => {
  g.fillStyle = '#1f2340'; g.fillRect(0, 0, w, h);
  L.brush(g, w, h, '#2a3055', 30, 80, 0.35);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 74px ${F}`; g.fillStyle = '#ffffff'; g.fillText('EH KOK', w / 2, h * 0.38);
  g.fillStyle = '#2ec4b6'; g.fillText('BISA', w / 2, h * 0.68);
  g.fillStyle = '#e0a83e'; g.fillRect(w * 0.2, h * 0.82, w * 0.6, 10);
  L.line(g, 6, 6, w - 6, 6, 10); L.line(g, w - 6, 6, w - 6, h - 6, 12); L.line(g, w - 6, h - 6, 6, h - 6, 12); L.line(g, 6, h - 6, 6, 6, 10);
});
box(0.66, 0.34, 0.03, paint({map: posterTex, roughness: 0.85}), [1.55, 2.10, -2.33], 0.008, [0.04, -0.22, 0.02]);
box(0.014, 0.55, 0.014, M.navy, [-1.95, 2.20, -0.30], 0.003);
for (let i = 0; i < 10; i++) {
  const m = add(leafGeo, i % 2 ? M.leafA : M.leafB, [-1.95 + (rnd() - 0.5) * 0.12, 1.86 - rnd() * 0.16, -0.30 + (rnd() - 0.5) * 0.12], [2.6 + rnd() * 0.5, rnd() * 3, 0]);
  m.scale.set(0.27, 0.27, 0.27);
}
// two stacked baskets on the floor by the counter
for (const [bx, by] of [[-1.62, 0.10], [-1.62, 0.28]]) {
  add(new THREE.CylinderGeometry(0.20, 0.17, 0.17, 16), M.basket, [bx, by, -1.10]);
  add(new THREE.TorusGeometry(0.20, 0.014, 8, 18), M.basket, [bx, by + 0.085, -1.10], [Math.PI / 2, 0, 0]);
}

// what sits on the counter: a basket of leaves, a tied bundle, a jar of capsules, a bottle, a sachet
const BASKET = {x: -0.62, z: -0.80};
add(new THREE.CylinderGeometry(0.19, 0.16, 0.20, 18, 1, true), M.basket, [BASKET.x, COUNT.top + 0.10, BASKET.z]);
add(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 18), M.basket, [BASKET.x, COUNT.top + 0.015, BASKET.z]);
add(new THREE.TorusGeometry(0.19, 0.014, 8, 20), M.basket, [BASKET.x, COUNT.top + 0.20, BASKET.z], [Math.PI / 2, 0, 0]);
for (let i = 0; i < 12; i++) {
  const m = add(leafGeo, i % 2 ? M.leafA : M.leafB,
    [BASKET.x + (rnd() - 0.5) * 0.26, COUNT.top + 0.15 + rnd() * 0.05, BASKET.z + (rnd() - 0.5) * 0.26],
    [1.57 + (rnd() - 0.5) * 0.5, rnd() * 3, 0]);
  m.scale.set(0.30, 0.30, 0.30);
}

const BUNDLE = {x: -0.18, z: -0.70};
// the bundle: a neat overlapping pile, all face-up, so it never reads as crossed blades
for (let i = 0; i < 18; i++) {
  const m = add(leafGeo, i % 2 ? M.leafA : M.leafB,
    [BUNDLE.x - 0.09 + (i % 3) * 0.09, COUNT.top + 0.012 + Math.floor(i / 3) * 0.014, BUNDLE.z - 0.05 + (i % 2) * 0.10],
    [1.5708, 0.55 + (i % 4) * 0.22, 0]);
  m.scale.set(0.34, 0.34, 0.34);
}

const JAR = {x: 0.52, z: -0.82};
add(new THREE.CylinderGeometry(0.052, 0.052, 0.13, 18, 1, true), paint({color: '#dcebee', roughness: 0.10, metalness: 0.12, transparent: true, opacity: 0.5}), [JAR.x, COUNT.top + 0.075, JAR.z]);
add(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 18), M.navy, [JAR.x, COUNT.top + 0.152, JAR.z]);
for (let i = 0; i < 9; i++)
  add(new THREE.CapsuleGeometry(0.011, 0.024, 4, 8), paint({color: i % 2 ? '#e6dcc0' : '#cfc4a4', roughness: 0.85}),
    [JAR.x + (rnd() - 0.5) * 0.050, COUNT.top + 0.028 + Math.floor(i / 3) * 0.026, JAR.z + (rnd() - 0.5) * 0.050], [rnd(), rnd(), rnd()]);
add(new THREE.CylinderGeometry(0.070, 0.070, 0.26, 16), M.bottle, [0.86, COUNT.top + 0.13, -0.86]);
add(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 12), M.navy, [0.86, COUNT.top + 0.28, -0.86]);
for (let i = 0; i < 3; i++) box(0.20, 0.08, 0.12, M.sachet, [-0.28 + i * 0.02, COUNT.top + 0.05 + i * 0.085, -0.96], 0.004);
// a sirsak fruit in the basket, and one on the counter as a sample
const FRUIT1 = add(new THREE.IcosahedronGeometry(0.11, 1), M.fruit, [BASKET.x + 0.06, COUNT.top + 0.20, BASKET.z + 0.02], [0.2, 0.6, 0.1]);
FRUIT1.scale.set(1, 1.3, 1);
const FRUIT2 = add(new THREE.IcosahedronGeometry(0.10, 1), M.fruit, [0.34, COUNT.top + 0.12, -0.62], [0.3, 1.2, 0.1]);
FRUIT2.scale.set(1, 1.25, 1);
contact(0.34, COUNT.top + 0.004, -0.62, 0.12, 0.10, 0.45);

// a sack of leaves on the floor, a bench, and the awning over the counter
box(0.55, 0.40, 0.42, M.sack, [1.55, 0.20, -1.55], 0.05);
for (let i = 0; i < 4; i++) {
  const m = add(leafGeo, i % 2 ? M.leafA : M.leafB,
    [1.55 + (rnd() - 0.5) * 0.3, 0.42, -1.55 + (rnd() - 0.5) * 0.24], [1.57 + (rnd() - 0.5) * 0.4, rnd() * 3, 0]);
  m.scale.set(0.29, 0.29, 0.29);
}
box(1.1, 0.08, 0.34, M.wood, [-1.75, 0.44, 0.55], 0.01);
for (const sx of [-1, 1]) box(0.07, 0.44, 0.28, M.wood, [-1.75 + sx * 0.45, 0.22, 0.55], 0.008);
box(3.2, 0.06, 1.9, M.cloth, [0.05, 2.55, -0.35], 0.008, [-0.12, 0, 0]);
for (const lx of [-0.75, 0.75]) {
  box(0.014, 0.42, 0.014, M.navy, [lx, 2.34, -0.30], 0.003);
  add(new THREE.CylinderGeometry(0.09, 0.15, 0.13, 16, 1, true), M.mustard, [lx, 2.10, -0.30]);
  add(new THREE.SphereGeometry(0.045, 12, 10), paint({color: '#f8e6bc', roughness: 0.6}), [lx, 2.02, -0.30]);
}

// ---------------------------------------------------------------- SET 2: dapur Indonesia (x = 24)
const DX = 24;
const KIT = {x: DX - 0.60, z: -1.62, top: 0.90, surf: 0.94};      // the cooking counter
const TAB = {x: DX + 1.05, z: 0.35, top: 0.74};       // the eating table
const tileFloorTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#9a9184'; g.fillRect(0, 0, w, h);
  const s2 = 128;
  for (let y = 0; y < h; y += s2) for (let x = 0; x < w; x += s2) {
    g.fillStyle = ['#a49a8b', '#93897c', '#ada395', '#8b8175'][((x / s2) + (y / s2) * 2) % 4];
    g.fillRect(x + 3, y + 3, s2 - 6, s2 - 6);
  }
  g.globalAlpha = 0.25;
  for (let i = 0; i < 400; i++) { g.fillStyle = '#7a7166'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 10, 2 + rnd() * 6, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}, [3, 3]);
const tileWallTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#cfc9b8'; g.fillRect(0, 0, w, h);
  const s2 = 64;
  for (let y = 0; y < h; y += s2) for (let x = 0; x < w; x += s2) {
    g.fillStyle = ['#eae3cf', '#e2dac4', '#f0e9d6', '#dcd4be'][((x / s2) * 3 + (y / s2)) % 4];
    g.fillRect(x + 2, y + 2, s2 - 4, s2 - 4);
  }
  g.globalAlpha = 0.18;
  for (let i = 0; i < 200; i++) { g.fillStyle = '#b6ae98'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 4 + rnd() * 12, 3 + rnd() * 8, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}, [4, 1]);

add(new THREE.PlaneGeometry(9, 9), new THREE.MeshPhysicalMaterial({map: tileFloorTex, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5}), [DX, 0, 0.6], [-Math.PI / 2, 0, 0], false);
box(6.4, 1.15, 0.2, paint({map: tileWallTex, roughness: 0.6}), [DX, 0.575, -2.25], 0.01);          // tiled dado
box(6.4, 1.75, 0.2, paint({map: wallTex, roughness: 0.95}), [DX, 2.02, -2.25], 0.01);              // plaster above
box(0.2, 1.15, 4.6, paint({map: tileWallTex, roughness: 0.6}), [DX - 3.1, 0.575, 0.0], 0.01);
box(0.2, 1.75, 4.6, paint({map: wallTex, roughness: 0.95}), [DX - 3.1, 2.02, 0.0], 0.01);
box(0.2, 2.9, 4.6, paint({map: wallTex, roughness: 0.95}), [DX + 3.1, 1.45, 0.0], 0.01);
box(6.6, 0.12, 4.8, paint({color: '#d8cfba', roughness: 0.95}), [DX, 2.92, 0.0], 0.01);
// window with the morning behind it
box(0.06, 1.00, 1.30, new THREE.MeshBasicMaterial({color: '#ffeec4', toneMapped: false}), [DX - 3.02, 1.74, -1.05], 0.01);
box(0.09, 1.14, 1.44, M.cream, [DX - 3.07, 1.74, -1.05], 0.01);
box(0.09, 1.06, 0.07, M.wood, [DX - 3.03, 1.74, -1.05], 0.008);
box(0.09, 0.07, 1.34, M.wood, [DX - 3.03, 1.74, -1.05], 0.008);

// the counter: plain wooden bench, no laminate cabinet
box(2.70, KIT.top - 0.06, 0.70, M.wood, [KIT.x, (KIT.top - 0.06) / 2, KIT.z], 0.012);
box(2.84, 0.08, 0.80, M.wood, [KIT.x, KIT.top, KIT.z], 0.012);
// the LPG stove standing on the bench: two burners, knobs, and the green cylinder beside it with its hose
const STOVE = {x: KIT.x - 0.42, z: KIT.z + 0.02};
box(0.66, 0.11, 0.44, paint({color: '#b9b3a4', roughness: 0.55, metalness: 0.2}), [STOVE.x, KIT.top + 0.10, STOVE.z], 0.02);
for (const bx of [-0.15, 0.15]) {
  add(new THREE.CylinderGeometry(0.10, 0.10, 0.025, 20), paint({color: '#2a2d33', roughness: 0.7}), [STOVE.x + bx, KIT.top + 0.17, STOVE.z]);
  for (let k = 0; k < 3; k++) add(new THREE.TorusGeometry(0.085, 0.006, 6, 14), paint({color: '#3d3a34', roughness: 0.8}), [STOVE.x + bx, KIT.top + 0.185, STOVE.z], [Math.PI / 2, 0, k * 1.05]);
}
for (const kx of [-0.22, 0.22]) add(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12), paint({color: '#1f232b', roughness: 0.6}), [STOVE.x + kx, KIT.top + 0.06, STOVE.z + 0.23], [Math.PI / 2, 0, 0]);
const GAS = {x: KIT.x - 1.62, z: KIT.z + 0.34};
add(new THREE.CylinderGeometry(0.145, 0.145, 0.52, 20), paint({color: '#2f8a4a', roughness: 0.5}), [GAS.x, 0.26, GAS.z]);
add(new THREE.CylinderGeometry(0.075, 0.075, 0.10, 14), paint({color: '#d9c9a8', roughness: 0.8}), [GAS.x, 0.56, GAS.z]);
add(new THREE.TorusGeometry(0.145, 0.012, 6, 20), paint({color: '#276e3c', roughness: 0.6}), [GAS.x, 0.50, GAS.z], [Math.PI / 2, 0, 0]);
add(new THREE.CylinderGeometry(0.013, 0.013, 0.52, 8), paint({color: '#c8543a', roughness: 0.7}), [GAS.x + 0.20, 0.52, GAS.z - 0.14], [0.5, 0, 0.55]);
// the wok on the left burner, the kettle on the right
const POT = {x: STOVE.x - 0.15, z: STOVE.z, top: KIT.top + 0.30};
const wok = add(new THREE.SphereGeometry(0.19, 20, 12, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58),
  paint({color: '#2f2b26', roughness: 0.75, metalness: 0.25}), [POT.x, KIT.top + 0.34, POT.z], [0, 0, 0]);
wok.scale.set(1, 0.85, 1);
add(new THREE.TorusGeometry(0.19, 0.010, 6, 20), paint({color: '#3b352e', roughness: 0.8}), [POT.x, KIT.top + 0.40, POT.z], [Math.PI / 2, 0, 0]);
const KETTLE = {x: STOVE.x + 0.17, z: STOVE.z + 0.02};
add(new THREE.CylinderGeometry(0.095, 0.105, 0.19, 18), paint({color: '#c2c6cb', metalness: 0.5, roughness: 0.35}), [KETTLE.x, KIT.top + 0.28, KETTLE.z]);
add(new THREE.CylinderGeometry(0.017, 0.017, 0.14, 10), paint({color: '#c2c6cb', metalness: 0.5, roughness: 0.35}), [KETTLE.x + 0.13, KIT.top + 0.30, KETTLE.z], [0, 0, 0.8]);
add(new THREE.TorusGeometry(0.07, 0.011, 8, 16, Math.PI), paint({color: '#c2c6cb', metalness: 0.5, roughness: 0.35}), [KETTLE.x, KIT.top + 0.39, KETTLE.z]);
// glass of the dark brew, and the plate of seeds
const GLASS = {x: KIT.x + 0.52, z: KIT.z + 0.24};
add(new THREE.CylinderGeometry(0.045, 0.038, 0.13, 18, 1, true), paint({color: '#e6f2f4', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.45}), [GLASS.x, KIT.top + 0.07, GLASS.z]);
add(new THREE.TorusGeometry(0.045, 0.005, 6, 20), paint({color: '#f2fbfd', roughness: 0.05}), [GLASS.x, KIT.top + 0.135, GLASS.z], [Math.PI / 2, 0, 0]);
add(new THREE.CylinderGeometry(0.041, 0.041, 0.008, 18), paint({color: '#3f2a19', roughness: 0.3}), [GLASS.x, KIT.top + 0.115, GLASS.z]);
add(new THREE.CylinderGeometry(0.039, 0.034, 0.085, 18), paint({color: '#4a3320', roughness: 0.4}), [GLASS.x, KIT.top + 0.05, GLASS.z]);
const SEEDPLATE = {x: KIT.x + 0.95, z: KIT.z + 0.10};
add(new THREE.CylinderGeometry(0.135, 0.105, 0.040, 24, 1, true), paint({color: '#efe8d4', roughness: 0.65}), [SEEDPLATE.x, KIT.surf + 0.020, SEEDPLATE.z]);
add(new THREE.CylinderGeometry(0.120, 0.120, 0.008, 24), paint({color: '#fbf7ea', roughness: 0.6}), [SEEDPLATE.x, KIT.surf + 0.012, SEEDPLATE.z]);
contact(SEEDPLATE.x, KIT.surf + 0.030, SEEDPLATE.z, 0.115, 0.115, 0.35);
add(new THREE.TorusGeometry(0.133, 0.009, 8, 26), paint({color: '#f2ecdb', roughness: 0.6}), [SEEDPLATE.x, KIT.surf + 0.040, SEEDPLATE.z], [Math.PI / 2, 0, 0]);
// sirsak seeds: dark brown, flat, teardrop, about 1.5 cm, some with white fibre still on them
const seedMat = paint({color: '#3a2416', roughness: 0.30, metalness: 0.05});
const fibreMat = paint({color: '#f2efe0', roughness: 0.9});
for (let i = 0; i < 6; i++) {
  const a = i * 1.9, rr = 0.030 + (i % 3) * 0.018;
  const sd = add(new THREE.CapsuleGeometry(0.0085, 0.019, 6, 10), seedMat,
    [SEEDPLATE.x + Math.cos(a) * rr, KIT.surf + 0.030, SEEDPLATE.z + Math.sin(a) * rr], [1.45 + (i % 2) * 0.15, a, 0.15]);
  sd.scale.set(1.0, 1.0, 0.72);
  add(new THREE.ConeGeometry(0.0085, 0.012, 8), seedMat,
    [SEEDPLATE.x + Math.cos(a) * rr + Math.sin(a) * 0.024, KIT.surf + 0.030, SEEDPLATE.z + Math.sin(a) * rr + Math.cos(a) * 0.024], [0, a, Math.PI / 2]);
  if (i % 2 === 0) {
    const fb = add(new THREE.SphereGeometry(0.007, 8, 6), fibreMat,
      [SEEDPLATE.x + Math.cos(a) * rr + 0.006, KIT.surf + 0.032, SEEDPLATE.z + Math.sin(a) * rr + 0.004]);
    fb.scale.set(0.9, 0.6, 1.1);
  }
}
// open wooden shelves with glasses and jars, no cabinet doors
for (const sy of [1.52, 1.90]) {
  box(1.9, 0.07, 0.30, M.wood, [KIT.x - 0.10, sy, KIT.z - 0.22], 0.006);
  for (const ex of [-0.90, 0.90]) box(0.05, 0.26, 0.22, M.wood, [KIT.x - 0.10 + ex, sy - 0.15, KIT.z - 0.24], 0.006);
}
for (let i = 0; i < 6; i++)
  add(new THREE.CylinderGeometry(0.040, 0.034, 0.115, 14), M.glass, [KIT.x - 0.88 + i * 0.29, 1.62, KIT.z - 0.22]);
for (let i = 0; i < 3; i++)
  add(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 14), paint({color: '#d8cfb8', roughness: 0.7}), [KIT.x - 0.62 + i * 0.34, 1.99, KIT.z - 0.22]);
// the eating table with its chairs, the plate of cut fruit, the glass, the pill bottle
box(1.90, 0.08, 0.95, M.wood, [TAB.x, TAB.top - 0.04, TAB.z], 0.014);
for (const sx of [-1, 1]) for (const sz of [-1, 1])
  box(0.07, TAB.top - 0.08, 0.07, M.wood, [TAB.x + sx * 0.86, (TAB.top - 0.08) / 2, TAB.z + sz * 0.40], 0.006);
contact(TAB.x, 0.008, TAB.z, 1.02, 0.56, 0.35);
for (const [sx, sz] of [[-0.88, -0.10], [0.88, -0.10]]) {
  box(0.36, 0.06, 0.32, M.wood, [TAB.x + sx, 0.42, TAB.z + sz], 0.01);
  for (const dx2 of [-1, 1]) for (const dz2 of [-1, 1]) box(0.05, 0.39, 0.05, M.wood, [TAB.x + sx + dx2 * 0.14, 0.195, TAB.z + sz + dz2 * 0.12], 0.006);
}
for (const cx of [-0.72, 0.06, 0.82]) {
  box(0.38, 0.05, 0.36, M.wood, [TAB.x + cx, 0.40, TAB.z - 0.62], 0.01);
  box(0.38, 0.42, 0.05, M.wood, [TAB.x + cx, 0.62, TAB.z - 0.80], 0.01);
  for (const dx2 of [-1, 1]) for (const dz2 of [-1, 1]) box(0.05, 0.40, 0.05, M.wood, [TAB.x + cx + dx2 * 0.15, 0.20, TAB.z - 0.62 + dz2 * 0.14], 0.006);
}
const PLATE = {x: TAB.x - 0.26, z: TAB.z - 0.04};
add(new THREE.CylinderGeometry(0.15, 0.15, 0.018, 22), M.cream, [PLATE.x, TAB.top + 0.012, PLATE.z]);
// the flesh is painted on the cut face: white, fibrous, seeds sitting in it
const fleshTex = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#f7f4e6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 200; i++) {                     // fibres
    g.strokeStyle = ['rgba(226,220,196,0.9)', 'rgba(255,255,255,0.9)', 'rgba(214,208,182,0.8)'][i % 3];
    g.lineWidth = 1 + rnd() * 2;
    const x = rnd() * w, y = rnd() * h, a = rnd() * 3.14, L = 8 + rnd() * 26;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
  }
  for (let i = 0; i < 7; i++) {                       // seeds set in the flesh
    const x = 24 + rnd() * (w - 48), y = 24 + rnd() * (h - 48);
    g.save(); g.translate(x, y); g.rotate(rnd() * 3);
    g.fillStyle = '#2f1d10'; g.beginPath(); g.ellipse(0, 0, 7, 4.5, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(-2, -1.5, 2.4, 1.4, 0, 0, 7); g.fill();
    g.restore();
  }
});
for (let i = 0; i < 4; i++) {
  const px = PLATE.x + (rnd() - 0.5) * 0.16, pz = PLATE.z + (rnd() - 0.5) * 0.13;
  const slice = add(new THREE.CylinderGeometry(0.048 + rnd() * 0.012, 0.048, 0.016, 16),
    paint({map: fleshTex, roughness: 0.9}), [px, TAB.top + 0.024, pz], [0, rnd() * 3, (rnd() - 0.5) * 0.3]);
  slice.scale.set(1, 1, 0.78 + rnd() * 0.3);
}
const TGLASS = {x: TAB.x + 0.36, z: TAB.z + 0.08};
add(new THREE.CylinderGeometry(0.045, 0.038, 0.13, 18), M.glass, [TGLASS.x, TAB.top + 0.075, TGLASS.z]);
const PILL = {x: TAB.x + 0.12, z: TAB.z + 0.22};
add(new THREE.CylinderGeometry(0.045, 0.045, 0.13, 16), paint({color: '#e8e2d2', roughness: 0.6}), [PILL.x, TAB.top + 0.075, PILL.z]);
add(new THREE.CylinderGeometry(0.048, 0.048, 0.025, 16), M.navy, [PILL.x, TAB.top + 0.152, PILL.z]);
box(0.13, 0.09, 0.02, M.cream, [PILL.x, TAB.top + 0.075, PILL.z + 0.047], 0.003);
// a rattan basket of leaves, a mat, and a plastic chair
const DBASKET = {x: DX - 1.95, z: -0.70};
add(new THREE.CylinderGeometry(0.21, 0.18, 0.22, 18, 1, true), M.basket, [DBASKET.x, 0.11, DBASKET.z]);
add(new THREE.TorusGeometry(0.21, 0.014, 8, 20), M.basket, [DBASKET.x, 0.22, DBASKET.z], [Math.PI / 2, 0, 0]);
leafFan(DBASKET.x, 0.20, DBASKET.z, 6, 0.30, 1.0);
box(0.95, 0.02, 0.58, paint({color: '#8a6f4a', roughness: 0.95}), [DX - 1.30, 0.012, -0.20], 0.006);
box(0.36, 0.04, 0.36, paint({color: '#cfd6d8', roughness: 0.6}), [DX + 1.55, 0.44, -0.55], 0.03);
for (const dx2 of [-1, 1]) for (const dz2 of [-1, 1]) box(0.04, 0.44, 0.04, paint({color: '#cfd6d8', roughness: 0.6}), [DX + 1.55 + dx2 * 0.14, 0.22, -0.55 + dz2 * 0.14], 0.02);
box(0.36, 0.34, 0.04, paint({color: '#cfd6d8', roughness: 0.6}), [DX + 1.55, 0.62, -0.73], 0.03);
box(0.34, 0.02, 0.30, paint({color: '#b8493a', roughness: 0.9}), [KIT.x + 1.34, KIT.top + 0.055, KIT.z + 0.08], 0.006);
add(new THREE.CylinderGeometry(0.15, 0.11, 0.12, 18), paint({color: '#8fa3a8', roughness: 0.5}), [KIT.x + 1.34, KIT.top + 0.13, KIT.z - 0.22]);

// ---------------------------------------------------------------- SET 3: kamar (x = 48)
const KX = 48;
const BED = {x: KX - 0.55, z: -1.10, top: 0.56};
add(new THREE.PlaneGeometry(8, 8), new THREE.MeshPhysicalMaterial({map: tileFloorTex, roughness: 0.6, clearcoat: 0.2}), [KX, 0, 0.4], [-Math.PI / 2, 0, 0], false);
const kWall = box(5.0, 2.9, 0.2, paint({map: wallTex, roughness: 0.95}), [KX, 1.45, -2.20], 0.01); kWall.receiveShadow = false;
const kWallL = box(0.2, 2.9, 4.2, paint({map: wallTex, roughness: 0.95}), [KX - 2.5, 1.45, -0.20], 0.01); kWallL.receiveShadow = false;
const kWallR = box(0.2, 2.9, 4.2, paint({map: wallTex, roughness: 0.95}), [KX + 2.5, 1.45, -0.20], 0.01); kWallR.receiveShadow = false;
box(5.2, 0.12, 4.4, paint({color: '#d6cdb8', roughness: 0.95}), [KX, 2.92, -0.20], 0.01);
// window with a curtain, evening light
box(0.06, 1.10, 1.30, new THREE.MeshBasicMaterial({color: '#ffd9a0', toneMapped: false}), [KX - 2.38, 1.80, -1.10], 0.01);
box(0.09, 1.24, 1.44, M.cream, [KX - 2.44, 1.80, -1.10], 0.01);
box(0.10, 1.30, 0.36, paint({color: '#b8493a', roughness: 0.95}), [KX - 2.36, 1.80, -1.66], 0.02);
box(0.10, 1.30, 0.36, paint({color: '#b8493a', roughness: 0.95}), [KX - 2.36, 1.80, -0.54], 0.02);
// the bed: frame, mattress, blanket, pillow, headboard
box(1.05, 0.36, 2.00, M.wood, [BED.x, 0.18, BED.z], 0.02);
box(1.00, 0.16, 1.94, paint({color: '#f2efe2', roughness: 0.95}), [BED.x, 0.42, BED.z], 0.05);
box(1.06, 0.10, 1.36, paint({color: '#7fa8b8', roughness: 0.95}), [BED.x, 0.53, BED.z + 0.24], 0.05);
box(0.62, 0.14, 0.34, paint({color: '#f8f5ea', roughness: 0.95}), [BED.x, 0.55, BED.z - 0.78], 0.07);
box(1.10, 0.70, 0.08, M.wood, [BED.x, 0.62, BED.z - 0.98], 0.02);
contact(BED.x, 0.008, BED.z, 0.60, 1.05, 0.4);
// nightstand with the medicine and a glass
const STAND = {x: BED.x + 0.85, z: BED.z - 0.72, top: 0.52};
box(0.44, STAND.top, 0.40, M.wood, [STAND.x, STAND.top / 2, STAND.z], 0.012);
box(0.48, 0.04, 0.44, M.wood, [STAND.x, STAND.top, STAND.z], 0.01);
add(new THREE.CylinderGeometry(0.042, 0.042, 0.12, 14), paint({color: '#e8e2d2', roughness: 0.6}), [STAND.x - 0.10, STAND.top + 0.08, STAND.z + 0.04]);
add(new THREE.CylinderGeometry(0.045, 0.045, 0.022, 14), M.navy, [STAND.x - 0.10, STAND.top + 0.15, STAND.z + 0.04]);
add(new THREE.CylinderGeometry(0.040, 0.034, 0.11, 16), M.glass, [STAND.x + 0.10, STAND.top + 0.075, STAND.z - 0.02]);
// a chair by the bed, a small rug, and the calendar on the wall
box(0.40, 0.05, 0.38, M.wood, [BED.x + 1.05, 0.42, BED.z + 0.75], 0.01);
box(0.40, 0.42, 0.05, M.wood, [BED.x + 1.05, 0.63, BED.z + 0.93], 0.01);
for (const dx2 of [-1, 1]) for (const dz2 of [-1, 1]) box(0.05, 0.40, 0.05, M.wood, [BED.x + 1.05 + dx2 * 0.16, 0.20, BED.z + 0.75 + dz2 * 0.15], 0.006);
box(0.80, 0.02, 0.55, paint({color: '#8a6f4a', roughness: 0.95}), [BED.x + 0.10, 0.012, BED.z + 1.05], 0.006);
const calTex = tex(256, 320, (g, w, h) => {
  g.fillStyle = '#f6f1e2'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#b8493a'; g.fillRect(0, 0, w, 56);
  g.fillStyle = '#f6f1e2'; g.font = `900 30px ${F}`; g.textAlign = 'center'; g.fillText('DESEMBER', w / 2, 40);
  g.strokeStyle = '#9a917e'; g.lineWidth = 2;
  for (let i = 0; i < 5; i++) { const y = 90 + i * 42; g.beginPath(); g.moveTo(12, y); g.lineTo(w - 12, y); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = 22 + i * 40; g.beginPath(); g.moveTo(x, 70); g.lineTo(x, h - 16); g.stroke(); }
  g.strokeStyle = '#c8543a'; g.lineWidth = 5;
  for (const [x, y] of [[62, 132], [142, 174], [102, 258]]) { g.beginPath(); g.arc(x, y, 13, 0, 7); g.stroke(); }
});
box(0.42, 0.52, 0.03, paint({map: calTex, roughness: 0.9}), [KX + 1.60, 1.62, -2.06], 0.006);

// a door frame on the right wall, a clock, and the glass Pak Hasan is handed
box(0.10, 2.10, 0.10, M.wood, [KX + 2.36, 1.05, 0.10], 0.01);
box(0.10, 2.10, 0.10, M.wood, [KX + 2.36, 1.05, 1.70], 0.01);
box(0.10, 0.12, 1.70, M.wood, [KX + 2.36, 2.10, 0.90], 0.01);
add(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 24), paint({color: '#f4efe2', roughness: 0.6}), [KX + 0.70, 2.28, -2.06], [Math.PI / 2, 0, 0]);
add(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8), paint({color: '#2b2b2b', roughness: 0.7}), [KX + 0.70, 2.33, -2.04], [0, 0, 0.4]);
const glassK = add(new THREE.CylinderGeometry(0.040, 0.034, 0.11, 16), M.glass, [BED.x + 0.24, 0.96, BED.z + 0.40]);
glassK.visible = false;
// ---------------------------------------------------------------- SET 4: klinik (x = 72)
const CX = 72;
const DESK = {x: CX - 0.20, z: -0.60, top: 0.76};
add(new THREE.PlaneGeometry(9, 9), new THREE.MeshPhysicalMaterial({map: tileFloorTex, roughness: 0.45, clearcoat: 0.3}), [CX, 0, 0.4], [-Math.PI / 2, 0, 0], false);
const cWall = box(6.0, 2.9, 0.2, paint({color: '#eef0ea', roughness: 0.9}), [CX, 1.45, -2.30], 0.01); cWall.receiveShadow = false;
const cWallL = box(0.2, 2.9, 4.6, paint({color: '#eef0ea', roughness: 0.9}), [CX - 3.0, 1.45, -0.10], 0.01); cWallL.receiveShadow = false;
const cWallR = box(0.2, 2.9, 4.6, paint({color: '#eef0ea', roughness: 0.9}), [CX + 3.0, 1.45, -0.10], 0.01); cWallR.receiveShadow = false;
box(6.2, 0.12, 4.8, paint({color: '#e4e7e2', roughness: 0.95}), [CX, 2.92, -0.10], 0.01);
box(6.0, 0.9, 0.16, paint({color: '#cfd8d4', roughness: 0.8}), [CX, 0.45, -2.20], 0.01);
// the desk with the microscope, a folder, a pen and a lamp
box(1.70, DESK.top - 0.05, 0.80, paint({color: '#dfe4e0', roughness: 0.6}), [DESK.x, (DESK.top - 0.05) / 2, DESK.z], 0.012);
box(1.78, 0.06, 0.86, paint({color: '#f2f4f0', roughness: 0.5}), [DESK.x, DESK.top, DESK.z], 0.012);
contact(DESK.x, 0.008, DESK.z, 0.92, 0.46, 0.32);
const MICRO = {x: DESK.x - 0.42, z: DESK.z - 0.10};
const MB = DESK.top + 0.03;
box(0.22, 0.035, 0.28, paint({color: '#3b424b', roughness: 0.5, metalness: 0.25}), [MICRO.x, MB + 0.017, MICRO.z], 0.014);
box(0.06, 0.30, 0.08, paint({color: '#4d5560', roughness: 0.45, metalness: 0.3}), [MICRO.x - 0.07, MB + 0.17, MICRO.z - 0.06], 0.012, [0, 0, 0.10]);
box(0.16, 0.014, 0.14, paint({color: '#20252b', roughness: 0.55}), [MICRO.x + 0.02, MB + 0.135, MICRO.z + 0.03], 0.008);
add(new THREE.CylinderGeometry(0.030, 0.030, 0.20, 14), paint({color: '#5b636d', roughness: 0.4, metalness: 0.3}), [MICRO.x + 0.04, MB + 0.255, MICRO.z - 0.03], [0, 0, -0.30]);
add(new THREE.CylinderGeometry(0.024, 0.024, 0.09, 14), paint({color: '#2b3138', roughness: 0.5}), [MICRO.x + 0.10, MB + 0.355, MICRO.z - 0.03], [0, 0, -0.30]);
add(new THREE.CylinderGeometry(0.013, 0.010, 0.07, 10), paint({color: '#767f8a', roughness: 0.35, metalness: 0.4}), [MICRO.x - 0.01, MB + 0.175, MICRO.z - 0.02], [0, 0, -0.30]);
for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(0.026, 0.026, 0.020, 12), paint({color: '#20252b', roughness: 0.6}), [MICRO.x - 0.07 + sx * 0.048, MB + 0.10, MICRO.z - 0.06], [0, 0, Math.PI / 2]);
// a rack of petri dishes behind it
for (let i = 0; i < 3; i++) {
  add(new THREE.CylinderGeometry(0.048, 0.048, 0.016, 18), paint({color: '#eef3f2', roughness: 0.3}), [MICRO.x + 0.44, DESK.top + 0.012 + i * 0.018, MICRO.z - 0.14 + i * 0.01]);
}
box(0.14, 0.012, 0.14, paint({color: '#cfd8d4', roughness: 0.7}), [MICRO.x + 0.44, DESK.top + 0.006, MICRO.z - 0.13], 0.006);
const FOLDER = {x: DESK.x + 0.34, z: DESK.z + 0.10};
box(0.34, 0.02, 0.26, paint({color: '#c9a227', roughness: 0.85}), [FOLDER.x, DESK.top + 0.045, FOLDER.z], 0.004);
box(0.32, 0.01, 0.24, paint({color: '#f8f5ea', roughness: 0.9}), [FOLDER.x, DESK.top + 0.062, FOLDER.z], 0.003);
box(0.02, 0.01, 0.16, paint({color: '#2f4d7a', roughness: 0.8}), [FOLDER.x - 0.06, DESK.top + 0.070, FOLDER.z], 0.002);
const noteK = add(new THREE.PlaneGeometry(0.20, 0.13), paint({color: '#f8f5ea', roughness: 0.9}), [DESK.x + 0.10, DESK.top + 0.10, DESK.z + 0.24]);
noteK.visible = false;
// the examination bed and a chair
box(0.90, 0.52, 1.85, paint({color: '#e8ece6', roughness: 0.6}), [CX + 1.75, 0.26, -0.90], 0.04);
box(0.94, 0.10, 1.90, paint({color: '#7fa8b8', roughness: 0.9}), [CX + 1.75, 0.56, -0.90], 0.05);
box(0.40, 0.05, 0.38, paint({color: '#cfd8d4', roughness: 0.7}), [DESK.x + 0.55, 0.42, DESK.z + 0.85], 0.01);
box(0.40, 0.40, 0.05, paint({color: '#cfd8d4', roughness: 0.7}), [DESK.x + 0.55, 0.62, DESK.z + 1.03], 0.01);
for (const dx2 of [-1, 1]) for (const dz2 of [-1, 1]) box(0.05, 0.40, 0.05, paint({color: '#cfd8d4', roughness: 0.7}), [DESK.x + 0.55 + dx2 * 0.16, 0.20, DESK.z + 0.85 + dz2 * 0.15], 0.006);
// a glass cabinet with jars, and a poster
box(1.10, 1.50, 0.32, paint({color: '#dfe4e0', roughness: 0.6}), [CX - 2.20, 1.30, -2.00], 0.01);
for (const sy of [0.90, 1.35, 1.80]) box(1.00, 0.05, 0.28, paint({color: '#f2f4f0', roughness: 0.5}), [CX - 2.20, sy, -1.98], 0.004);
for (let i = 0; i < 6; i++)
  add(new THREE.CylinderGeometry(0.035, 0.035, 0.11, 12), paint({color: i % 2 ? '#d8e4e8' : '#e8e2d2', roughness: 0.4}), [CX - 2.60 + i * 0.16, 0.97 + Math.floor(i / 3) * 0.45, -1.94]);
const posterKlinik = tex(256, 340, (g, w, h) => {
  g.fillStyle = '#f2f4f0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2f6fb0'; g.fillRect(0, 0, w, 44);
  g.fillStyle = '#ffffff'; g.font = `900 22px ${F}`; g.textAlign = 'center'; g.fillText('PERIKSA DINI', w / 2, 30);
  g.strokeStyle = '#8fa3a8'; g.lineWidth = 4;
  g.beginPath(); g.arc(w / 2, h * 0.45, 58, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(w / 2 - 58, h * 0.45); g.lineTo(w / 2 + 58, h * 0.45); g.stroke();
  g.beginPath(); g.moveTo(w / 2, h * 0.45 - 58); g.lineTo(w / 2, h * 0.45 + 58); g.stroke();
  g.fillStyle = '#2f6fb0'; g.fillRect(28, h * 0.74, w - 56, 8);
  g.fillStyle = '#6b7a80'; g.fillRect(28, h * 0.82, w - 90, 6);
});
box(0.50, 0.66, 0.03, paint({map: posterKlinik, roughness: 0.9}), [CX + 1.30, 1.90, -2.16], 0.006);

// ---------------------------------------------------------------- the seven diagram cards
const cardCanvas = (draw) => { const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  g.fillStyle = '#1f2340'; g.fillRect(0, 0, 512, 640);
  L.brush(g, 512, 640, '#2a3055', 26, 80, 0.35);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  draw(g);
  return c;
};
const CARD = {
  cawan: L.texture(cardCanvas(g => {
    g.fillStyle = '#7ee0ff'; g.font = `900 54px ${F}`; g.fillText('DI CAWAN', 256, 74);
    g.strokeStyle = '#e9d6b4'; g.lineWidth = 10;
    g.beginPath(); g.ellipse(256, 330, 150, 52, 0, 0, 7); g.stroke();
    g.beginPath(); g.ellipse(256, 300, 150, 52, 0, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(106, 300); g.lineTo(106, 330); g.moveTo(406, 300); g.lineTo(406, 330); g.stroke();
    g.fillStyle = '#59a04c';
    for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(190 + (i % 4) * 42, 320 + Math.floor(i / 4) * 24, 15, 10, rnd() * 3, 0, 7); g.fill(); }
    g.strokeStyle = '#e05a4a'; g.lineWidth = 12; g.beginPath(); g.moveTo(150, 470); g.lineTo(362, 566); g.moveTo(362, 470); g.lineTo(150, 566); g.stroke();
    g.fillStyle = '#f2ece0'; g.font = `900 34px ${F}`; g.fillText('uji laboratorium', 256, 612);
  })),
  tahap: L.texture(cardCanvas(g => {
    g.fillStyle = '#7ee0ff'; g.font = `900 50px ${F}`; g.fillText('TIGA TAHAP', 256, 70);
    const box2 = (x, y, w, h, col, dashed) => { g.strokeStyle = col; g.lineWidth = 8; g.setLineDash(dashed ? [14, 10] : []);
      g.strokeRect(x, y, w, h); g.setLineDash([]); };
    box2(52, 150, 180, 150, '#e9d6b4'); box2(262, 150, 180, 150, '#e9d6b4'); box2(52, 380, 180, 150, '#e05a4a', true);
    g.fillStyle = '#f2ece0'; g.font = `900 34px ${F}`;
    g.fillText('cawan', 142, 340); g.fillText('tikus', 352, 340); g.fillText('manusia', 142, 570);
    g.fillStyle = '#8d93b0'; g.font = `900 30px ${F}`; g.fillText('?', 142, 460);
    g.strokeStyle = '#8d93b0'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(240, 225); g.lineTo(256, 225); g.stroke();
    g.beginPath(); g.moveTo(352, 310); g.lineTo(352, 350); g.lineTo(150, 350); g.lineTo(150, 372); g.stroke();
  })),
  angka: L.texture(cardCanvas(g => {
    g.fillStyle = '#e0a83e'; g.font = `900 150px ${F}`; g.fillText('10.000x', 256, 220);
    g.fillStyle = '#f2ece0'; g.font = `900 40px ${F}`; g.fillText('kata iklan', 256, 330);
    g.fillStyle = '#7ee0ff'; g.font = `900 44px ${F}`; g.fillText('dari cawan', 256, 420);
    g.fillStyle = '#e05a4a'; g.font = `900 44px ${F}`; g.fillText('bukan dari pasien', 256, 500);
    g.strokeStyle = '#8d93b0'; g.lineWidth = 6; g.beginPath(); g.moveTo(90, 560); g.lineTo(422, 560); g.stroke();
  })),
  damping: L.texture(cardCanvas(g => {
    g.fillStyle = '#7ee0ff'; g.font = `900 50px ${F}`; g.fillText('PENDAMPING', 256, 70);
    g.strokeStyle = '#e9d6b4'; g.lineWidth = 7; g.strokeRect(48, 140, 196, 380); g.strokeRect(268, 140, 196, 380);
    g.fillStyle = '#f2ece0'; g.font = `900 32px ${F}`;
    g.fillText('pengobatan', 146, 190); g.fillText('utama', 146, 230);
    g.fillText('herbal', 366, 190); g.fillText('pendamping', 366, 230);
    g.fillStyle = '#e0a83e'; g.beginPath(); g.arc(366, 330, 46, 0, 7); g.fill();
    g.fillStyle = '#1f2340'; g.font = `900 26px ${F}`; g.fillText('sirsak', 366, 330);
    g.fillStyle = '#e05a4a'; g.font = `900 30px ${F}`; g.fillText('bukan pengganti', 256, 600);
  })),
  kutipan: L.texture(cardCanvas(g => {
    g.fillStyle = '#e0a83e'; g.font = `900 60px ${F}`; g.fillText('"', 256, 70);
    g.fillStyle = '#f2ece0'; g.font = `900 40px ${F}`;
    g.fillText('jamu tidak bisa', 256, 200); g.fillText('disebut', 256, 256);
    g.fillStyle = '#7ee0ff'; g.fillText('menyembuhkan', 256, 320); g.fillText('kanker', 256, 376);
    g.fillStyle = '#8d93b0'; g.font = `900 26px ${F}`;
    g.fillText('Balai Besar Tanaman Obat', 256, 500); g.fillText('Kementerian Kesehatan', 256, 540);
  })),
  saraf: L.texture(cardCanvas(g => {
    g.fillStyle = '#7ee0ff'; g.font = `900 52px ${F}`; g.fillText('SARAF', 256, 70);
    g.strokeStyle = '#e9d6b4'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(110, 560); g.bezierCurveTo(200, 460, 150, 330, 256, 240); g.stroke();
    g.fillStyle = '#e9d6b4'; g.beginPath(); g.ellipse(276, 210, 84, 66, 0, 0, 7); g.fill();
    g.strokeStyle = '#43291c'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#e05a4a'; g.beginPath(); g.arc(256, 300, 26, 0, 7); g.fill();
    g.strokeStyle = '#e05a4a'; g.lineWidth = 8;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(256, 300); g.lineTo(190 + i * 32, 360 + (i % 2) * 26); g.stroke(); }
    g.fillStyle = '#f2ece0'; g.font = `900 30px ${F}`; g.fillText('gerakan melambat', 256, 600);
  })),
  risiko: L.texture(cardCanvas(g => {
    g.fillStyle = '#7ee0ff'; g.font = `900 50px ${F}`; g.fillText('RISIKO', 256, 70);
    g.fillStyle = '#8d93b0'; g.fillRect(110, 430, 90, 110);
    g.fillStyle = '#e05a4a'; g.fillRect(300, 180, 90, 360);
    g.fillStyle = '#f2ece0'; g.font = `900 28px ${F}`;
    g.fillText('obat', 155, 580); g.fillText('alternatif', 345, 580);
    g.fillStyle = '#e0a83e'; g.font = `900 44px ${F}`; g.fillText('2,5x', 345, 150);
  })),
};
const cardMesh = add(new THREE.PlaneGeometry(0.66, 0.83), new THREE.MeshBasicMaterial({map: CARD.cawan, toneMapped: false}),
  [CX + 0.10, 1.72, -1.05], [0, 0, 0], false);
const cardBack = box(0.70, 0.87, 0.04, paint({color: '#1b1f3a', roughness: 0.95}), [CX + 0.10, 1.72, -1.08], 0.008);
const cardLegs = [];
for (const lx of [-0.26, 0.26]) cardLegs.push(box(0.032, 1.30, 0.032, paint({color: '#2a2f4e', roughness: 0.9}), [CX + 0.10 + lx, 0.65, -1.06], 0.004));
const showCard = (key) => { cardMesh.material.map = CARD[key]; cardMesh.material.needsUpdate = true;
  cardMesh.visible = cardBack.visible = true; cardLegs.forEach(l => { l.visible = true; }); };
const hideCard = () => { cardMesh.visible = cardBack.visible = false; cardLegs.forEach(l => { l.visible = false; }); };

// ---------------------------------------------------------------- light rigs
const rig = (sunPos, sunTarget, sunCol, hemiSky, hemiGround, hemiI, sunI, extra = []) => {
  const hemi = new THREE.HemisphereLight(hemiSky, hemiGround, hemiI);
  const sun = new THREE.DirectionalLight(sunCol, sunI);
  sun.position.set(...sunPos); sun.target.position.set(...sunTarget);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -4; sun.shadow.camera.right = 4; sun.shadow.camera.top = 4.6; sun.shadow.camera.bottom = -2.4;
  sun.shadow.camera.near = 0.5; sun.shadow.camera.far = 18; sun.shadow.bias = -0.0015; sun.shadow.radius = 4;
  scene.add(hemi, sun, sun.target);
  const fills = extra.map(([col, inten, pos, dist]) => { const p = new THREE.PointLight(col, inten, dist, 1.7); p.position.set(...pos); scene.add(p); return p; });
  return {hemi, sun, fills};
};
const RIGS = {
  kamar: rig([KX + 2.4, 4.2, 2.8], [KX, 1.1, -1.0], '#ffdcae', '#ffeccd', '#5f5142', 0.8, 1.1,
    [['#ffcf94', 1.5, [KX - 1.6, 1.90, -1.20], 4.2], ['#ffd9a0', 0.9, [BED.x + 0.4, 1.60, BED.z - 0.2], 3.0]]),
  klinik: rig([CX + 2.6, 4.4, 3.0], [CX, 1.2, -0.8], '#f2f6ff', '#f4f8ff', '#7d8478', 1.15, 1.0,
    [['#eaf2ff', 0.5, [CX - 1.5, 2.45, 0.10], 7.0], ['#fff4e0', 0.35, [DESK.x + 0.3, 1.70, DESK.z + 0.8], 4.5]]),
  dapur: rig([DX + 3.0, 4.4, 3.2], [DX, 1.2, -1.0], '#ffe9c8', '#fff6e6', '#6f6250', 0.95, 1.35,
    [['#ffe0b0', 1.5, [DX - 2.4, 1.75, -0.30], 4.6], ['#ffd9a0', 1.2, [DX - 0.6, 1.90, -1.30], 3.4]]),
  warung: rig([2.2, 4.4, 3.4], [0, 1.1, -0.9], '#ffe2b4', '#fff4de', '#6b5a44', 0.85, 1.25,
    [['#ffd39a', 1.9, [-0.75, 2.05, -0.30], 4.2], ['#ffd39a', 1.9, [0.75, 2.05, -0.30], 4.2], ['#cfe0ff', 0.35, [0, 1.6, 2.4], 5.0]]),
};
const MOOD = {
  kamar: {sky: '#2a2620', fog: '#3a342c', density: 0.020},
  klinik: {sky: '#c9d2cc', fog: '#d3dad4', density: 0.012},
  dapur: {sky: '#3a352c', fog: '#4a4438', density: 0.018},
  warung: {sky: '#2b2a26', fog: '#3a352c', density: 0.020},
};
const useSet = (name) => {
  for (const k of Object.keys(RIGS)) {
    const on = k === name;
    RIGS[k].hemi.visible = on; RIGS[k].sun.visible = on; RIGS[k].fills.forEach(f => { f.visible = on; });
  }
  const m = MOOD[name] || MOOD.warung;
  scene.fog.color.set(m.fog); scene.fog.density = m.density; scene.background.set(m.sky);
};

// ---------------------------------------------------------------- cast
const decorate = (canvas, o = {}) => {
  const g = canvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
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
  // arms in the kit's own style: a thin dark line from the shoulder, a bend at the elbow, a small hand
  if (o.arms !== false) {
    g.save(); g.translate(200, 100);
    if (o.lean) { g.translate(500, 1965); g.rotate(o.lean * Math.PI / 180); g.translate(-500, -1965); }
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const sd of [-1, 1]) {
      if (sd === 1 && o.pose && o.pose.reach) continue;      // that arm is already drawn reaching
      if (sd === -1 && o.pose && o.pose.reachL) continue;
      const sx = 500 + sd * 100, sy = 1190, ex = 500 + sd * 152, ey = 1330, wx = 500 + sd * 138, wy = 1442;
      g.strokeStyle = '#43291c'; g.lineWidth = 17;
      g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(ex, ey, wx, wy); g.stroke();
      g.beginPath(); g.arc(wx, wy, 13, 0, 7); g.fillStyle = '#43291c'; g.fill();
    }
    g.restore();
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
const castCanvas = (looks, deco, pose) => decorate(drawPerson(Object.assign({}, looks, {into: document.createElement('canvas')})), Object.assign({pose: pose || {}}, deco));

const LOOK = {
  sari:  {seed: 71, hat: false, hair: '#3a2a20', top: '#8e3b5a', topShade: '#6d2c45', apron: null, buttons: false, zip: false, collar: null, holding: 'none'},
  yati:  {seed: 83, hat: false, hair: '#33251c', top: '#4a6f7a', topShade: '#365560', apron: null, buttons: false, zip: false, collar: null, holding: 'none'},
  hasan: {seed: 97, hat: false, hair: '#5b5b5b', top: '#7d6f8f', topShade: '#5d5270', apron: null, buttons: true, zip: false, collar: null, holding: 'none'},
  bagas: {seed: 109, hat: false, hair: '#241a14', top: '#3a5a8c', topShade: '#2a4269', apron: '#e6d3ad', buttons: false, zip: false, collar: null, holding: 'none'},
  ratna: {seed: 131, hat: false, hair: '#4a3a2c', top: '#f2efe6', topShade: '#d9d4c6', apron: null, buttons: false, zip: false, collar: null, holding: 'none'},
};
const DECO = {
  sari:  {skin: '#e8b98c', bun: '#3a2a20', glasses: true},
  yati:  {skin: '#d9a878', bun: '#33251c'},
  hasan: {skin: '#c99a6e'},
  bagas: {skin: '#d9a878', cap: '#2f6fb0'},
  ratna: {skin: '#e0b48c'},
};
const HEIGHT = {sari: 2.92, yati: 2.74, hasan: 2.84, bagas: 2.76, ratna: 2.64};   // every one a different height, one pair of glasses in the cast
const WHO = {}, FEET = {};
const faceCache = new Map();
const faceTex = (who, face) => {
  const key = `${who}-${face}`;
  if (!faceCache.has(key)) faceCache.set(key, L.texture(castCanvas(Object.assign({}, LOOK[who], {face}), DECO[who])));
  return faceCache.get(key);
};
const canvasPt = (mesh, h, w) => {
  const meshH = h * 2100 / 2000, meshW = h * 1400 / 2000;
  const gy = mesh.position.y - meshH / 2;
  return [((w[0] - mesh.position.x) / meshW + 0.5) * 1400, (1 - (w[1] - gy) / meshH) * 2100];
};
const poseCache = new Map();
const poseTex = (who, face, pose) => {
  const key = `${who}-${face}-${JSON.stringify(pose)}`;
  if (!poseCache.has(key)) poseCache.set(key, L.texture(castCanvas(Object.assign({}, LOOK[who], {face}, pose), DECO[who], pose)));
  return poseCache.get(key);
};
const setTex = (mesh, t) => { mesh.material.map = t; mesh.material.emissiveMap = t; mesh.material.needsUpdate = true;
  mesh.userData.tex = t; if (mesh.userData.depthMat) mesh.userData.depthMat.uniforms.map.value = t; };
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
const clearStage = () => { for (const k of Object.keys(WHO)) { WHO[k].visible = false; FEET[k].visible = false; } };

// ---------------------------------------------------------------- cameras
const drift = (t, a) => Math.sin(t * a) * 0.005;
let lastLook = [0, 1, 0];
const cam = (pos, look, t = 0, a = 1.8) => {
  camera.position.set(pos[0], pos[1] + drift(t, a), pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  lastLook = look;
};
const CAM = {
  wide(k, t) { cam(mix([0.10, 1.58, 4.10], [0.05, 1.56, 3.82], smooth(k)), [-0.20, 1.14, -0.90], t, 1.6); },
  counter(k, t) { cam(mix([0.58, 1.26, 0.86], [0.56, 1.25, 0.70], smooth(k)), [-0.10, 0.94, -0.74], t, 1.9); },
  shelf(k, t) { cam(mix([0.14, 1.14, 0.36], [0.12, 1.13, 0.24], smooth(k)), [-0.05, 0.99, -0.80], t, 1.9); },
  sachets(k, t) { cam(mix([0.32, 1.30, -0.42], [0.32, 1.29, -0.55], smooth(k)), [0.34, 1.22, -2.00], t, 2.0); },
  basket(k, t) { cam(mix([-0.44, 1.22, 0.52], [-0.46, 1.21, 0.40], smooth(k)), [-0.62, 0.94, -0.80], t, 2.0); },
  handover(k, t) { cam(mix([0.20, 1.50, 3.35], [0.15, 1.49, 3.10], smooth(k)), [-0.10, 1.04, -0.95], t, 1.8); },
  sariTH(k, t) { cam(mix([1.30, 1.58, 3.70], [1.26, 1.57, 3.44], smooth(k)), [0.95, 1.36, 0.35], t, 1.9); },
  jar(k, t) { cam(mix([0.74, 1.02, -0.16], [0.74, 1.01, -0.24], smooth(k)), [0.56, 0.94, -0.84], t, 2.0); },
  money(k, t) { cam(mix([0.16, 1.34, 1.34], [0.14, 1.33, 1.18], smooth(k)), [-0.14, 1.02, -0.80], t, 1.9); },
  // dapur
  pot(k, t) { cam(mix([DX + 1.75, 1.56, 2.90], [DX + 1.68, 1.54, 2.62], smooth(k)), [DX - 1.05, 0.98, -1.25], t, 1.7); },
  sip(k, t) { cam(mix([DX + 0.35, 1.52, 2.30], [DX + 0.31, 1.51, 2.06], smooth(k)), [DX - 0.52, 1.22, -1.10], t, 1.8); },
  dregs(k, t) { cam(mix([GLASS.x + 0.20, 1.16, GLASS.z + 0.78], [GLASS.x + 0.18, 1.15, GLASS.z + 0.66], smooth(k)), [GLASS.x, KIT.top + 0.07, GLASS.z], t, 2.0); },
  seeds(k, t) { cam(mix([SEEDPLATE.x + 0.10, 1.20, SEEDPLATE.z + 0.62], [SEEDPLATE.x + 0.09, 1.19, SEEDPLATE.z + 0.52], smooth(k)), [SEEDPLATE.x, KIT.surf + 0.04, SEEDPLATE.z], t, 2.0); },
  pills(k, t) { cam(mix([TAB.x + 0.26, 1.10, TAB.z + 0.92], [TAB.x + 0.25, 1.09, TAB.z + 0.80], smooth(k)), [TAB.x + 0.24, TAB.top + 0.09, TAB.z + 0.16], t, 2.0); },
  family(k, t) { cam(mix([TAB.x + 0.10, 1.56, TAB.z + 3.30], [TAB.x + 0.10, 1.54, TAB.z + 3.04], smooth(k)), [TAB.x, 1.02, TAB.z - 0.20], t, 1.7); },
  plate(k, t) { cam(mix([PLATE.x + 0.06, 1.08, PLATE.z + 0.66], [PLATE.x + 0.06, 1.07, PLATE.z + 0.54], smooth(k)), [PLATE.x, TAB.top + 0.05, PLATE.z], t, 2.0); },
  endPull(k, t) { cam(mix([PLATE.x - 0.30, 1.02, PLATE.z + 0.60], [DX + 2.35, 1.60, 2.10], smooth(k)), [DX - 1.10, 1.02, -1.45], t, 1.9); },
  // kamar
  bedSide(k, t) { cam(mix([KX + 0.62, 1.54, 2.60], [KX + 0.58, 1.53, 2.34], smooth(k)), [KX - 0.05, 1.12, -0.62], t, 1.9); },
  doorTH(k, t) { cam(mix([KX + 0.06, 1.58, 4.05], [KX + 0.08, 1.57, 3.78], smooth(k)), [KX + 1.28, 1.36, 0.92], t, 1.9); },
  bedHold(k, t) { cam(mix([KX + 0.30, 1.46, 2.55], [KX + 0.28, 1.45, 2.30], smooth(k)), [KX - 0.02, 1.06, -0.58], t, 2.0); },
  calendar(k, t) { cam(mix([KX + 1.60, 1.64, -1.02], [KX + 1.60, 1.63, -1.12], smooth(k)), [KX + 1.60, 1.62, -2.06], t, 2.0); },
  // klinik
  desk(k, t) { cam(mix([CX + 0.30, 1.52, 2.45], [CX + 0.28, 1.51, 2.18], smooth(k)), [CX - 0.52, 1.06, -0.78], t, 1.8); },
  micro(k, t) { cam(mix([MICRO.x + 0.28, 1.02, MICRO.z + 0.62], [MICRO.x + 0.26, 1.01, MICRO.z + 0.50], smooth(k)), [MICRO.x + 0.02, 0.90, MICRO.z], t, 2.0); },
  thSari(k, t) { cam(mix([CX + 0.48, 1.58, 3.95], [CX + 0.50, 1.57, 3.68], smooth(k)), [CX + 0.52, 1.34, 0.55], t, 1.9); },
  card(k, t) { cam(mix([CX + 0.10, 1.50, 0.70], [CX + 0.10, 1.50, 0.63], smooth(k)), [CX + 0.10, 1.50, -1.05], t, 1.9); },
  sariCard(k, t) { cam(mix([CX + 0.46, 1.44, 2.70], [CX + 0.46, 1.43, 2.48], smooth(k)), [CX + 0.46, 1.30, -0.70], t, 1.8); },
  folder(k, t) { cam(mix([CX - 0.16, 1.50, 2.55], [CX - 0.16, 1.49, 2.34], smooth(k)), [CX - 0.16, 1.10, -0.76], t, 1.8); },
  examHand(k, t) { cam(mix([CX - 0.36, 1.36, 2.60], [CX - 0.36, 1.35, 2.38], smooth(k)), [CX - 0.36, 1.04, -0.73], t, 1.9); },
  note(k, t) { cam(mix([CX - 0.30, 1.50, 2.65], [CX - 0.30, 1.49, 2.44], smooth(k)), [CX - 0.30, 1.10, -0.77], t, 1.8); },
  exitWide(k, t) { cam(mix([0.50, 1.74, 5.40], [0.46, 1.72, 5.05], smooth(k)), [0.55, 1.10, -0.50], t, 1.6); },
};

// ---------------------------------------------------------------- the 40 shots, retimed to the 105.76 s VO
const SHOT_AT = [
  ['W0', 0.0, 1.645],
  ['W1', 1.645, 3.615],
  ['D1', 3.615, 5.586],
  ['K1', 5.586, 7.44],
  ['K2', 7.44, 10.77],
  ['W2', 10.77, 13.584],
  ['W3', 13.584, 15.594],
  ['W4', 15.594, 17.47],
  ['D2', 17.47, 20.24],
  ['D3', 20.24, 22.087],
  ['W5', 22.087, 24.065],
  ['W6', 24.065, 26.549],
  ['W7', 26.549, 29.98],
  ['C1', 29.98, 32.464],
  ['C2', 32.464, 34.534],
  ['C3', 34.534, 36.88],
  ['C4', 36.88, 39.569],
  ['C5', 39.569, 42.725],
  ['C6', 42.725, 45.453],
  ['W8', 45.453, 48.18],
  ['C7', 48.18, 50.733],
  ['C8', 50.733, 53.73],
  ['C9', 53.73, 56.216],
  ['C10', 56.216, 58.91],
  ['W9', 58.91, 61.526],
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
  ['W10', 95.025, 98.097],
  ['W11', 98.097, 101.425],
  ['D8', 101.425, 105.76]
];
const SECONDS = 105.76;

const stage = {};
const run = (key, t, k) => { const f = stage[key]; if (f) f(t, k); else { useSet('warung'); clearStage(); CAM.wide(k, t); } };

// kamar shots
stage.K1 = (t, k) => { useSet('kamar'); clearStage(); glassK.visible = false;
  // he takes the glass himself, held close to his chest: no arm crossing the frame
  person('hasan', BED.x + 0.02, BED.z + 0.52, 'smirk', {lean: 3, tilt: 3, reachWorld: [BED.x + 0.24, 0.96, BED.z + 0.40]});
  WHO.hasan.position.y -= 0.26;
  person('yati', BED.x + 0.78, BED.z + 0.92, 'smirk', {lean: -3, tilt: 4});
  glassK.visible = true;
  CAM.bedSide(k, t); };
stage.K2 = (t, k) => { useSet('kamar'); clearStage(); glassK.visible = false;
  person('hasan', BED.x + 0.02, BED.z + 0.52, 'smirk', {lean: 4, tilt: 3}); WHO.hasan.position.y -= 0.26;
  person('sari', KX + 1.30, 1.05, 'smirk', {lean: 2, tilt: 2});
  CAM.doorTH(k, t); };
stage.K3 = (t, k) => { useSet('kamar'); clearStage(); glassK.visible = false;
  person('hasan', BED.x + 0.02, BED.z + 0.52, 'smirk', {lean: 6, tilt: 4}); WHO.hasan.position.y -= 0.26;
  person('yati', BED.x + 0.92, BED.z + 0.58, 'smirk', {lean: -4, tilt: 8, reachWorld: [BED.x + 0.30, 0.84, BED.z + 0.46]});
  CAM.bedHold(k, t); };
stage.K4 = (t, k) => { useSet('kamar'); clearStage(); CAM.calendar(k, t); };

// klinik shots
stage.C1 = (t, k) => { useSet('klinik'); clearStage(); hideCard();
  person('ratna', DESK.x - 0.42, DESK.z - 0.72, 'smirk', {lean: 5, tilt: 4, reachWorld: [MICRO.x + 0.02, DESK.top + 0.10, MICRO.z + 0.06]});
  CAM.desk(k, t); };
stage.C2 = (t, k) => { useSet('klinik'); clearStage(); hideCard();
  person('ratna', DESK.x - 0.42, DESK.z - 0.72, 'smirk', {lean: 5, tilt: 4, reachWorld: [MICRO.x + 0.02, DESK.top + 0.10, MICRO.z + 0.06]});
  CAM.micro(k, t); };
stage.C3 = (t, k) => { useSet('klinik'); clearStage(); showCard('cawan'); CAM.card(k, t); };
stage.C4 = (t, k) => { useSet('klinik'); clearStage(); hideCard();
  person('ratna', DESK.x - 0.42, DESK.z - 0.72, 'smirk', {lean: 6, tilt: 4, reachWorld: [FOLDER.x, DESK.top + 0.08, FOLDER.z]});
  person('sari', CX + 0.52, 0.55, 'smirk', {lean: 2, tilt: 2});
  CAM.thSari(k, t); };
stage.C5 = (t, k) => { useSet('klinik'); clearStage(); showCard('tahap'); CAM.card(k, t); };
stage.C6 = (t, k) => { useSet('klinik'); clearStage(); showCard('angka');
  person('sari', CX + 0.92, -0.55, 'smirk', {lean: 2, tilt: 3, reachWorld: [CX + 0.50, 1.36, -1.02]});
  CAM.sariCard(k, t); };
stage.C7 = (t, k) => { useSet('klinik'); clearStage(); hideCard();
  person('ratna', DESK.x - 0.42, DESK.z - 0.62, 'smirk', {lean: 6, tilt: 5, reachWorld: [FOLDER.x - 0.02, DESK.top + 0.16, FOLDER.z]});
  person('sari', CX + 0.50, -0.30, 'smirk', {lean: 2, tilt: 3, reachWorld: [FOLDER.x + 0.10, DESK.top + 0.12, FOLDER.z + 0.06]});
  CAM.folder(k, t); };
stage.C8 = (t, k) => { useSet('klinik'); clearStage(); showCard('damping'); CAM.card(k, t); };
stage.C9 = (t, k) => { useSet('klinik'); clearStage(); hideCard();
  person('sari', CX + 0.52, 0.55, 'smirk', {lean: 2, tilt: 2});
  CAM.thSari(k, t); };
stage.C10 = (t, k) => { useSet('klinik'); clearStage(); showCard('kutipan'); CAM.card(k, t); };
stage.C11 = (t, k) => { useSet('klinik'); clearStage(); hideCard();
  person('ratna', DESK.x - 0.44, DESK.z - 0.58, 'smirk', {lean: 6, tilt: 5, reachWorld: [CX - 0.08, 0.98, -0.70]});
  person('hasan', CX - 0.08, -0.28, 'smirk', {lean: 3, tilt: 4, reachWorld: [CX - 0.08, 1.00, -0.66]});
  CAM.examHand(k, t); };
stage.C12 = (t, k) => { useSet('klinik'); clearStage(); hideCard();
  person('sari', CX + 0.52, 0.55, 'smirk', {lean: 2, tilt: 2});
  CAM.thSari(k, t); };
stage.C13 = (t, k) => { useSet('klinik'); clearStage(); showCard('saraf'); CAM.card(k, t); };
stage.C14 = (t, k) => { useSet('klinik'); clearStage(); hideCard();
  person('sari', CX + 0.52, 0.55, 'smirk', {lean: 2, tilt: 3, reachWorld: [CX + 0.18, 0.94, -0.52]});
  CAM.thSari(k, t); };
stage.C15 = (t, k) => { useSet('klinik'); clearStage(); showCard('risiko'); CAM.card(k, t); };
stage.C16 = (t, k) => { useSet('klinik'); clearStage(); hideCard(); noteK.visible = false;
  person('ratna', DESK.x - 0.44, DESK.z - 0.62, 'smirk', {lean: 5, tilt: 5, reachWorld: [DESK.x + 0.06, DESK.top + 0.14, DESK.z + 0.20]});
  person('sari', CX + 0.25, -0.32, 'smirk', {lean: 2, tilt: 3, reachWorld: [DESK.x + 0.14, DESK.top + 0.16, DESK.z + 0.22]});
  noteK.visible = true;
  CAM.note(k, t); };

// dapur shots
stage.D1 = (t, k) => { useSet('dapur'); clearStage();
  person('yati', DX - 0.12, -0.95, 'smirk', {lean: 3, tilt: 3});
  CAM.pot(k, t); };
stage.D2 = (t, k) => { useSet('dapur'); clearStage();
  person('yati', DX - 0.52, -1.02, 'smirk', {lean: 2, tilt: 5, reachWorld: [GLASS.x - 0.02, KIT.top + 0.13, GLASS.z]});
  CAM.sip(k, t); };
stage.D3 = (t, k) => { useSet('dapur'); clearStage(); CAM.dregs(k, t); };
stage.D4 = (t, k) => { useSet('dapur'); clearStage(); CAM.seeds(k, t); };
stage.D5 = (t, k) => { useSet('dapur'); clearStage(); CAM.pills(k, t); };
stage.D6 = (t, k) => { useSet('dapur'); clearStage();
  // seated: sunk to the table's height, a chair back behind each, bodies turned a little
  person('hasan', TAB.x - 0.72, TAB.z - 0.42, 'smirk', {lean: 5, tilt: 4}); WHO.hasan.position.y -= 0.42;
  person('sari', TAB.x + 0.06, TAB.z - 0.46, 'smirk', {lean: 2, tilt: 3}); WHO.sari.position.y -= 0.40;
  person('yati', TAB.x + 0.82, TAB.z - 0.40, 'smirk', {lean: -5, tilt: 4}); WHO.yati.position.y -= 0.42;
  CAM.family(k, t); };
stage.D7 = (t, k) => { useSet('dapur'); clearStage(); CAM.plate(k, t); };
stage.D8 = (t, k) => { useSet('dapur'); clearStage(); CAM.endPull(k, t); };

// warung shots
stage.W0 = (t, k) => { useSet('warung'); clearStage();
  person('yati', -0.46, 0.34, 'smirk', {lean: 2, tilt: 2});
  person('bagas', 0.34, -1.42, 'smirk', {lean: 2, tilt: 2});
  CAM.wide(k, t); };
stage.W1 = (t, k) => { useSet('warung'); clearStage(); CAM.counter(k, t); };
stage.W2 = (t, k) => { useSet('warung'); clearStage(); CAM.shelf(k, t); };
stage.W3 = (t, k) => { useSet('warung'); clearStage(); CAM.sachets(k, t); };
stage.W4 = (t, k) => { useSet('warung'); clearStage(); CAM.basket(k, t); };
stage.W5 = (t, k) => { useSet('warung'); clearStage();
  person('yati', -0.46, 0.34, 'smirk', {lean: 2, tilt: 2});
  person('bagas', 0.34, -1.42, 'smirk', {lean: 1, tilt: 3});
  CAM.handover(k, t); };
stage.W6 = (t, k) => { useSet('warung'); clearStage();
  person('bagas', 0.10, -1.30, 'smirk', {lean: 6, tilt: 3, reachWorld: [-0.05, 0.98, -0.74]});
  CAM.counter(k, t); };
stage.W7 = (t, k) => { useSet('warung'); clearStage();
  person('sari', 0.95, 0.35, 'smirk', {lean: 2, tilt: 2});
  CAM.sariTH(k, t); };
stage.W8 = (t, k) => { useSet('warung'); clearStage(); CAM.jar(k, t); };
stage.W9 = (t, k) => { useSet('warung'); clearStage();
  person('yati', -0.40, 0.28, 'smirk', {lean: 3, tilt: 2, reachWorld: [0.02, 1.00, -0.72]});
  person('bagas', 0.30, -1.38, 'smirk', {lean: 3, tilt: 2, reachWorld: [0.06, 1.00, -0.74]});
  CAM.money(k, t); };
stage.W10 = (t, k) => { useSet('warung'); clearStage();
  person('sari', 0.95, 0.35, 'smirk', {lean: 2, tilt: 2});
  CAM.sariTH(k, t); };
stage.W11 = (t, k) => { useSet('warung'); clearStage();
  person('sari', 0.55 + 0.60 * Math.min(1, (t - 98.1) / 2.4), 0.55, 'smirk', {walk: (t - 98.1) * 2.6});
  CAM.exitWide(k, t); };

const SHOTS = SHOT_AT.map(([key, from, to]) => ({
  from, to,
  zoom: {start: 1.03, punches: [[from, 0.06]]},
  camera(t, k) { run(key, t, k); },
  focusOn() { return lastLook; },
}));

L.play({fade: 0, seconds: SECONDS, fps: 24, shots: SHOTS,
  captions: [
    [0.00, 1.27, "Eh, kok bisa?"],
    [1.98, 3.09, "Lima belas lembar"],
    [3.13, 3.91, "daun sirsak,"],
    [3.95, 5.53, "direbus jadi tiga gelas,"],
    [5.57, 7.16, "diminum habis tiap hari."],
    [7.68, 9.43, "Katanya, itu membunuh kanker"],
    [9.47, 10.39, "di dalam tubuh."],
    [11.11, 13.47, "Kabar ini bukan baru. Daun, buah,"],
    [13.51, 14.49, "kapsul sirsak,"],
    [14.53, 16.17, "semuanya pernah disebut"],
    [16.21, 17.04, "obat kanker."],
    [17.86, 19.15, "Rasa pahit dianggap"],
    [19.19, 19.92, "tanda obat."],
    [19.96, 22.01, "Itu kepercayaan turun-temurun,"],
    [22.05, 23.62, "bukan hasil uji klinis."],
    [24.47, 25.60, "Yang benar: sirsak"],
    [25.64, 26.76, "buah yang bergizi."],
    [26.80, 27.86, "Yang tidak benar:"],
    [27.90, 29.55, "bahwa ia mengobati kanker."],
    [30.37, 31.47, "Bukti yang dipakai"],
    [31.51, 32.43, "dari cawan: sel"],
    [32.47, 33.38, "kanker di cawan"],
    [33.42, 34.15, "memang mati."],
    [34.19, 34.85, "Tapi sel di"],
    [34.89, 36.50, "cawan bukan tubuh manusia."],
    [37.22, 38.04, "Sampai hari ini"],
    [38.08, 38.78, "belum ada uji"],
    [38.82, 39.86, "klinis pada manusia"],
    [39.90, 41.18, "yang membuktikan sirsak"],
    [41.22, 42.32, "menyembuhkan kanker."],
    [43.09, 44.10, "Angka sepuluh ribu"],
    [44.14, 44.97, "kali lebih kuat"],
    [45.01, 46.13, "dari kemoterapi juga"],
    [46.17, 46.77, "dari cawan,"],
    [46.81, 47.82, "bukan dari pasien."],
    [48.50, 50.04, "Kementerian Kesehatan menaruh"],
    [50.08, 50.91, "sirsak di daftar"],
    [50.95, 51.89, "herbal pendamping,"],
    [51.93, 53.36, "bukan pengganti pengobatan."],
    [54.06, 55.06, "Balai Besar Tanaman"],
    [55.10, 56.32, "Obat mengingatkan: jamu"],
    [56.36, 57.31, "tidak bisa disebut"],
    [57.35, 58.40, "menyembuhkan kanker."],
    [59.38, 60.26, "Ada harga yang"],
    [60.30, 61.24, "jarang disebut."],
    [61.28, 62.55, "Biji sirsak beracun,"],
    [62.59, 64.51, "daunnya bisa mengganggu saraf."],
    [65.16, 66.31, "Efek yang tercatat:"],
    [66.35, 67.37, "gerakan melambat,"],
    [67.41, 68.00, "otot kaku,"],
    [68.04, 69.44, "keseimbangan terganggu."],
    [70.23, 71.26, "Diminum bersama obat"],
    [71.30, 72.16, "darah tinggi atau"],
    [72.20, 72.70, "obat gula,"],
    [72.74, 73.66, "tekanan bisa turun"],
    [73.70, 74.35, "terlalu jauh."],
    [75.16, 76.24, "Yang paling mahal"],
    [76.28, 77.15, "bukan daunnya,"],
    [77.19, 78.40, "tapi waktu: menunda"],
    [78.44, 80.04, "pengobatan yang terbukti."],
    [80.79, 81.57, "Pada pasien yang"],
    [81.61, 82.79, "memilih alternatif saja,"],
    [82.83, 83.81, "risiko meninggal dua"],
    [83.85, 84.83, "setengah kali lipat."],
    [85.79, 87.65, "Jadi sirsak silakan dimakan."],
    [87.69, 88.53, "Sebagai buah,"],
    [88.57, 89.88, "bukan sebagai resep."],
    [90.67, 91.36, "Kalau tetap mau"],
    [91.40, 92.18, "minum rebusannya,"],
    [92.22, 92.96, "bilang ke dokter"],
    [93.00, 93.59, "yang merawat."],
    [93.63, 94.41, "Jangan diam-diam."],
    [95.60, 96.65, "Mitos sirsak bukan"],
    [96.69, 97.44, "soal buahnya."],
    [97.48, 98.65, "Mitosnya soal janji:"],
    [98.69, 99.56, "satu gelas bisa"],
    [99.60, 101.08, "menggantikan rumah sakit."],
    [101.73, 103.26, "Eh, kok bisa? Ya bisa."],
    [103.30, 104.26, "Besok ada lagi"],
    [104.30, 105.40, "yang lebih aneh."],
  ],
  world: () => {}});
console.log('scene-sirsak: ' + SHOTS.length + ' shots, ' + SECONDS.toFixed(2) + ' s, ' + Math.round(SECONDS * 24) + ' frames');
