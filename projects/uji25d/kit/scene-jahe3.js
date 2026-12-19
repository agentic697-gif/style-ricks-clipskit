// Pilot "Jahe" built on the ep2 rig: same look, same light, same depth layers.
// Pasar pagi: floor in perspective, back los + morning sky, midground gerobak, foreground sacks and steam.
// Cast: Sari (host), Bu Lastri (penjual jamu), Rina (ibu hamil).
//   node tools/kit_render.mjs projects/uji25d/kit/scene-jahe2.js /tmp/pj 0-3
import {makeLook} from '/cartoon/look.js';
import {drawPerson} from '/cartoon/person.js';

const L = makeLook({bg: '#e6d9c0', fog: '#e8d8bc', fogDensity: 0.021, exposure: 0.91, focus: 2.0, blur: 6.5,
                    bloom: [0.24, 0.45, 0.95], lineWidth: 2.4, seed: 41});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, at, mix, smooth} = L;
const F = '"Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", "DejaVu Sans", sans-serif';

// ---------- painted textures ----------
const floorTex = tex(1024, 1024, (g, w, h) => {          // warm market paving, big tiles
  const n = 4, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = shade((i + j) % 2 ? '#d8c8ac' : '#c2b096', (rnd() - 0.5) * 0.06); g.fillRect(i * t, j * t, t, t);
  }
  brush(g, w, h, '#ffffff', 40, 60, 0.06);
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 5); line(g, 0, i * t, w, i * t, 5); }
}, [6, 6]);
const losTex = tex(1024, 512, (g, w, h) => {             // the far row of stalls, painted flat for depth
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#f6e7c4'); grd.addColorStop(1, '#d9c3a0');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  // a timber back wall: plank courses, uprights, and goods hung on it. No colour bands.
  for (let y = h * 0.06; y < h; y += h * 0.085) {          // plank courses
    g.fillStyle = 'rgba(120,92,58,0.16)'; g.fillRect(0, y, w, 3);
    g.fillStyle = 'rgba(255,246,214,0.10)'; g.fillRect(0, y + 3, w, 2);
  }
  for (let i = 0; i <= 6; i++) {                           // uprights that hold the wall up
    const x = i * w / 6;
    g.fillStyle = 'rgba(96,72,44,0.42)'; g.fillRect(x - 6, 0, 12, h);
    g.fillStyle = 'rgba(255,246,214,0.12)'; g.fillRect(x + 6, 0, 3, h);
  }
  g.fillStyle = 'rgba(255,246,214,0.22)'; g.fillRect(0, 0, w, h * 0.3);
}, [1, 1]);
const skyTex = tex(512, 512, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#bfe0f2'); grd.addColorStop(0.55, '#f7e6bf'); grd.addColorStop(1, '#f3d9a6');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,250,225,0.9)'; g.beginPath(); g.arc(w * 0.7, h * 0.2, w * 0.07, 0, 7); g.fill();
});
const woodTex = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#c08a52'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#d39c60', 60, 90, 0.25); brush(g, w, h, '#a9743f', 40, 70, 0.2);
  for (let i = 0; i <= 4; i++) line(g, 0, i * h / 4, w, i * h / 4 + (rnd() - 0.5) * 8, 5);
}, [3, 1]);
const clothTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c9543f';
  for (let i = 0; i < 4; i++) g.fillRect(i * w / 4 + w / 8, 0, w / 8, h);
  brush(g, w, h, 'rgba(0,0,0,0.06)', 60, 40, 0.2);
});
const bottleTex = tex(256, 512, (g, w, h) => {
  g.fillStyle = '#8a5a2b'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f4e6c8'; g.fillRect(w * 0.12, h * 0.3, w * 0.76, h * 0.34);
  // wet glass: a sharp highlight up the left side and a thin one on the right
  const hi = g.createLinearGradient(w * 0.1, 0, w * 0.34, 0);
  hi.addColorStop(0, 'rgba(255,255,255,0)'); hi.addColorStop(0.55, 'rgba(255,250,232,0.85)'); hi.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = hi; g.fillRect(w * 0.08, h * 0.06, w * 0.26, h * 0.88);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(w * 0.78, h * 0.12, w * 0.045, h * 0.72);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#8a5a2b';
  g.font = `900 52px ${F}`; g.fillText('JAMU', w / 2, h * 0.47);
});
const posterTex = tex(512, 256, (g, w, h) => {
  g.fillStyle = '#1f2340'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#2a3055', 30, 80, 0.35);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 74px ${F}`; g.fillStyle = '#ffffff'; g.fillText('EH KOK', w / 2, h * 0.38);
  g.fillStyle = '#2ec4b6'; g.fillText('BISA', w / 2, h * 0.68);
  g.fillStyle = '#ecad40'; g.fillRect(w * 0.2, h * 0.82, w * 0.6, 10);
  line(g, 6, 6, w - 6, 6, 10); line(g, w - 6, 6, w - 6, h - 6, 12); line(g, w - 6, h - 6, 6, h - 6, 12); line(g, 6, h - 6, 6, 6, 10);
});
const organTex = tex(512, 640, (g, w, h) => {
  g.fillStyle = '#1f2340'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#2a3055', 30, 80, 0.3);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#7ee0ff'; g.font = `900 52px ${F}`; g.fillText('JALUR MUAL', w / 2, h * 0.10);
  // oesophagus: a tube coming down from the top
  g.strokeStyle = '#e9d6b4'; g.lineWidth = 34; g.lineCap = 'round';
  g.beginPath(); g.moveTo(w * 0.50, h * 0.18); g.lineTo(w * 0.50, h * 0.40); g.stroke();
  // the stomach: a J-shaped bag
  g.fillStyle = '#e9d6b4'; g.strokeStyle = '#43291c'; g.lineWidth = 7;
  g.beginPath();
  g.moveTo(w * 0.44, h * 0.38);
  g.bezierCurveTo(w * 0.30, h * 0.40, w * 0.26, h * 0.56, w * 0.34, h * 0.64);
  g.bezierCurveTo(w * 0.42, h * 0.72, w * 0.62, h * 0.70, w * 0.64, h * 0.58);
  g.bezierCurveTo(w * 0.66, h * 0.48, w * 0.58, h * 0.42, w * 0.56, h * 0.38);
  g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(67,41,28,0.45)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(w * 0.34, h * 0.52); g.quadraticCurveTo(w * 0.46, h * 0.60, w * 0.58, h * 0.50); g.stroke();
  // intestine leaving the bottom
  g.strokeStyle = '#e9d6b4'; g.lineWidth = 26; g.lineCap = 'round';
  g.beginPath(); g.moveTo(w * 0.56, h * 0.68);
  g.bezierCurveTo(w * 0.64, h * 0.78, w * 0.44, h * 0.80, w * 0.50, h * 0.88);
  g.bezierCurveTo(w * 0.56, h * 0.94, w * 0.38, h * 0.94, w * 0.34, h * 0.90); g.stroke();
  // ginger in, signal out
  g.strokeStyle = '#ecad40'; g.lineWidth = 9;
  g.beginPath(); g.moveTo(w * 0.10, h * 0.30); g.lineTo(w * 0.30, h * 0.44); g.stroke();
  g.beginPath(); g.moveTo(w * 0.30, h * 0.44); g.lineTo(w * 0.24, h * 0.42); g.moveTo(w * 0.30, h * 0.44); g.lineTo(w * 0.27, h * 0.50); g.stroke();
  g.strokeStyle = '#7ee0ff';
  g.beginPath(); g.moveTo(w * 0.66, h * 0.40); g.lineTo(w * 0.80, h * 0.22); g.stroke();
  g.beginPath(); g.moveTo(w * 0.80, h * 0.22); g.lineTo(w * 0.72, h * 0.24); g.moveTo(w * 0.80, h * 0.22); g.lineTo(w * 0.80, h * 0.31); g.stroke();
  g.fillStyle = '#ecad40'; g.font = `900 30px ${F}`; g.fillText('jahe', w * 0.13, h * 0.26);
  g.fillStyle = '#7ee0ff'; g.fillText('sinyal mual', w * 0.76, h * 0.20);
  g.fillStyle = '#f2ece0'; g.font = `900 34px ${F}`; g.fillText('lambung', w * 0.24, h * 0.70);
});

// ---------- materials ----------
const M = {
  floor: new THREE.MeshPhysicalMaterial({map: floorTex, roughness: 0.40, metalness: 0.0, clearcoat: 0.35, clearcoatRoughness: 0.35}),
  los: paint({map: losTex, roughness: 0.9}),
  sky: new THREE.MeshBasicMaterial({map: skyTex, toneMapped: false}),
  wood: new THREE.MeshPhysicalMaterial({map: woodTex, roughness: 0.44, metalness: 0.0, clearcoat: 0.55, clearcoatRoughness: 0.30}),
  cloth: paint({map: clothTex, roughness: 0.9}),
  bottle: paint({map: bottleTex, roughness: 0.14, metalness: 0.0}), poster: paint({map: posterTex, roughness: 0.8}),
  card: new THREE.MeshBasicMaterial({map: organTex, toneMapped: false}),
  navy: paint({color: '#1f2340', roughness: 0.75}), cream: paint({color: '#f2ece0', roughness: 0.85}),
  chrome: paint({color: '#cfd4d8', metalness: 0.50, roughness: 0.30}),
  mustard: paint({color: '#ecad40', roughness: 0.8}),
  ginger: paint({color: '#d8a15c', roughness: 0.8}),
  sack: paint({color: '#d9c9a8', roughness: 0.95}),
};

// ---------- the market: floor, far los, sky, midground gerobak ----------
add(new THREE.PlaneGeometry(14, 16), M.floor, [0, 0, -3], [-Math.PI / 2, 0, 0], false);
box(11, 3.4, 0.2, M.los, [0, 1.7, -5.2], 0.01);                 // the far row of stalls
add(new THREE.PlaneGeometry(11, 2.2), M.sky, [0, 4.3, -5.4], [0, 0, 0], false);   // morning sky above it
box(0.58, 0.29, 0.03, M.poster, [-1.15, 2.55, -5.08], 0.012);    // the channel poster, far wall

// the gerobak: counter with a painted front, awning over it, posts
const GX = -0.95, GZ = -0.45, TOP = 0.95;
box(1.66, 0.10, 0.70, M.wood, [GX, TOP - 0.05, GZ], 0.014);
box(1.56, 0.82, 0.62, M.wood, [GX, (TOP - 0.10) / 2, GZ], 0.012);
box(2.1, 0.06, 1.5, M.cloth, [GX, 3.18, GZ + 0.25], 0.008, [-0.1, 0, 0]);
box(0.07, 2.5, 0.07, M.wood, [GX - 1.38, 1.25, GZ + 0.85], 0.006);
// jamu bottles on the counter
for (let i = 0; i < 5; i++) {
  const x = GX - 0.72 + i * 0.16;
  add(new THREE.CylinderGeometry(0.045, 0.05, 0.20, 18), M.bottle, [x, TOP + 0.10, GZ + 0.05]);
  add(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 12), M.navy, [x, TOP + 0.23, GZ + 0.05]);
}
// baskets of ginger
for (const [bx, bz] of [[GX + 0.45, GZ + 0.12], [GX + 0.78, GZ - 0.06]]) {
  add(new THREE.CylinderGeometry(0.15, 0.12, 0.11, 20), paint({color: '#c9a06a', roughness: 0.85}), [bx, TOP + 0.05, bz]);
  for (let i = 0; i < 7; i++) add(new THREE.CapsuleGeometry(0.018, 0.045, 6, 10), M.ginger,
    [bx + (rnd() - 0.5) * 0.18, TOP + 0.11 + rnd() * 0.03, bz + (rnd() - 0.5) * 0.14], [0, rnd() * 3, 1.2 + rnd() * 0.6]);
}
// the kettle and a glass on the clear patch
const kettle = add(new THREE.CylinderGeometry(0.10, 0.11, 0.20, 20), M.chrome, [GX - 0.30, TOP + 0.10, GZ + 0.02]);
add(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 10), M.chrome, [GX - 0.44, TOP + 0.12, GZ + 0.02], [0, 0, 0.7]);
const steam = L.dust(18, [GX - 0.34, TOP + 0.20, GZ], [GX - 0.16, TOP + 0.62, GZ + 0.1], '#fff6e0', 0.05, 0.3);
const glass = add(new THREE.CylinderGeometry(0.045, 0.035, 0.12, 18), paint({color: '#dfeef2', roughness: 0.07, metalness: 0.15}), [GX + 0.02, TOP + 0.05, GZ + 0.10]);
const ladle = add(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 12), M.chrome, [GX - 0.16, TOP + 0.26, GZ + 0.02], [0, 0, -0.375]);
const ladleBowl = add(new THREE.SphereGeometry(0.072, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), M.chrome, [GX - 0.24, TOP + 0.16, GZ + 0.02]);
ladleBowl.scale.set(1, 0.66, 1);


// ---------- set dressing: every wall surface earns its place ----------
// a dark back row behind the los, so the wall is not a flat plane
box(13, 4.2, 0.2, paint({color: '#6d6250', roughness: 0.95}), [0, 2.1, -6.6], 0.01);
for (const [bx, bw, bh] of [[-3.4, 1.5, 1.5], [3.9, 1.7, 1.9], [-1.2, 1.1, 1.2]])
  box(bw, bh, 0.5, paint({color: '#5d5343', roughness: 0.95}), [bx, bh / 2, -6.2], 0.01);
// a hand-written price board, small and tilted
const chalkTex = tex(256, 180, (g, w, h) => {
  g.fillStyle = '#2f4034'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d9c9a8'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  g.strokeStyle = '#f2ece0'; g.lineWidth = 5;
  for (const [y, a, b] of [[52, 40, 150], [92, 40, 190], [132, 40, 130]]) { g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.stroke(); }
  g.fillStyle = '#ecad40'; g.beginPath(); g.arc(206, 132, 16, 0, 7); g.fill();
});
const boardTex = chalkTex;
box(0.44, 0.32, 0.03, paint({map: boardTex, roughness: 0.9}), [-2.42, 1.42, -4.88], 0.006, [0.06, 0.22, -0.04]);

// a bunch of ginger hung up to dry, on the back wall
box(0.012, 0.60, 0.012, M.navy, [0.98, 2.18, -4.74], 0.002);
for (let i = 0; i < 8; i++) add(new THREE.CapsuleGeometry(0.032, 0.10, 6, 10), M.ginger,
  [0.98 + (rnd() - 0.5) * 0.22, 1.76 + rnd() * 0.18, -4.74 + (rnd() - 0.5) * 0.07], [rnd() * 0.6, rnd() * 3, 0.9 + rnd() * 0.5]);
add(new THREE.CylinderGeometry(0.055, 0.045, 0.05, 14), paint({color: '#8a6b42', roughness: 0.9}), [0.98, 1.95, -4.74]);
// wooden shelves on the far wall, stocked with jars and bottles that have labels and caps
for (const sy of [1.46, 1.90]) {
  box(3.6, 0.09, 0.30, M.wood, [1.05, sy, -4.92], 0.006);
  for (const ex of [-1.78, 1.78]) box(0.05, 0.30, 0.22, M.wood, [1.05 + ex, sy - 0.16, -4.94], 0.006);
}
for (let i = 0; i < 9; i++) {
  const x = -0.72 + i * 0.34, sy = i % 2 ? 1.90 : 1.46;
  const tall = i % 3 === 0;
  add(new THREE.CylinderGeometry(0.075, 0.078, tall ? 0.26 : 0.19, 16), M.bottle, [x, sy + (tall ? 0.175 : 0.14), -4.92]);
  add(new THREE.CylinderGeometry(0.040, 0.040, 0.045, 12), M.navy, [x, sy + (tall ? 0.325 : 0.255), -4.92]);
  box(0.09, 0.075, 0.014, M.cream, [x, sy + (tall ? 0.175 : 0.14), -4.855], 0.002);
}
// ginger piled in baskets on the floor, shape readable
for (const [bx, bz, n] of [[-2.05, -4.35, 9], [-1.62, -4.28, 8], [2.35, -4.32, 9]]) {
  add(new THREE.CylinderGeometry(0.20, 0.16, 0.15, 20), paint({color: '#c9a06a', roughness: 0.85}), [bx, 0.08, bz]);
  for (let i = 0; i < n; i++) add(new THREE.CapsuleGeometry(0.020, 0.055, 6, 10), M.ginger,
    [bx + (rnd() - 0.5) * 0.26, 0.16 + rnd() * 0.05, bz + (rnd() - 0.5) * 0.22], [rnd(), rnd() * 3, 1.1 + rnd() * 0.7]);
}
// a hanging burlap divider, so the wall is broken into depth
box(0.06, 2.6, 0.06, M.wood, [3.18, 1.30, -4.80], 0.005);
// two warm lamps over the gerobak
for (const lx of [GX - 0.55, GX + 0.55]) {
  box(0.014, 0.52, 0.014, M.navy, [lx, 2.72, GZ + 0.30], 0.003);
  add(new THREE.CylinderGeometry(0.10, 0.17, 0.14, 18, 1, true), M.mustard, [lx, 2.39, GZ + 0.30]);
  add(new THREE.SphereGeometry(0.05, 12, 10), paint({color: '#f6e2b4', roughness: 0.6}), [lx, 2.31, GZ + 0.30]);
}


// ---------- gloss + contact: props catch the light, faces stay matte ----------
const contactTex = tex(256, 128, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2);
  r.addColorStop(0, 'rgba(24,12,8,0.62)'); r.addColorStop(0.55, 'rgba(24,12,8,0.28)'); r.addColorStop(1, 'rgba(24,12,8,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
const contactMat = (op) => new THREE.MeshBasicMaterial({map: contactTex, transparent: true, opacity: op, depthWrite: false});
const contact = (x, y, z, rx, rz = rx, op = 0.5) =>
  add(new THREE.PlaneGeometry(rx * 2, rz * 2), contactMat(op), [x, y, z], [-Math.PI / 2, 0, 0], false);
// what sits on the counter
contact(GX, 0.008, GZ + 0.02, 1.02, 0.56, 0.34);                              // the gerobak on the floor
for (let i = 0; i < 5; i++) contact(GX - 0.72 + i * 0.16, TOP + 0.002, GZ + 0.05, 0.060, 0.055, 0.55);
contact(GX - 0.30, TOP + 0.002, GZ + 0.02, 0.115, 0.115, 0.5);                // the kettle
for (const [bx, bz] of [[GX + 0.45, GZ + 0.12], [GX + 0.78, GZ - 0.06]]) contact(bx, TOP + 0.002, bz, 0.17, 0.17, 0.45);
// what sits on the shelves and the floor
for (let i = 0; i < 9; i++) { const sy = i % 2 ? 1.90 : 1.46; contact(-0.72 + i * 0.34, sy + 0.047, -4.92, 0.090, 0.075, 0.55); }
for (const [bx, bz] of [[-2.05, -4.35], [-1.62, -4.28], [2.35, -4.32]]) contact(bx, 0.008, bz, 0.24, 0.24, 0.45);
contact(-2.45, 0.008, 0.83, 0.28, 0.26, 0.45);                              // the stool
// a contact shadow that travels with each character
const foot = (w) => contact(0, 0.010, 0, w, w * 0.55, 0.42);
const footS = foot(0.30), footL = foot(0.30), footR = foot(0.30);
const followFoot = (mesh, sh) => { sh.position.x = mesh.position.x; sh.position.z = mesh.position.z; sh.visible = mesh.visible; };

// a hand that actually grips: a palm on the side of the glass with fingers across the front
const gripMat = paint({color: '#e8b98c', roughness: 0.85});
const makeGrip = () => {
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.040, 16, 12), gripMat);
  palm.scale.set(1.05, 1.15, 0.92); g.add(palm);
  const crease = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.040, 6, 8), paint({color: '#b9835a', roughness: 0.9}));
  crease.rotation.z = Math.PI / 2; crease.position.set(0, -0.004, 0.036); g.add(crease);
  return g;
};
const gripGlass = makeGrip(), gripLadle = makeGrip();
scene.add(gripGlass); scene.add(gripLadle);

// the stool for the seller, in the open at the left of the gerobak
const SX = -2.45, SZ = 0.95, SEAT = 0.34;
box(0.44, 0.06, 0.40, M.wood, [SX, SEAT - 0.03, SZ - 0.12], 0.01);
for (const sx of [-1, 1]) for (const sz of [-1, 1])
  box(0.05, SEAT - 0.06, 0.05, M.wood, [SX + sx * 0.18, (SEAT - 0.06) / 2, SZ - 0.12 + sz * 0.16], 0.008);

// foreground layer: sacks near the lens, so the frame has a front

// ---------- light: ep2's rig, unchanged ----------
scene.add(new THREE.HemisphereLight('#fff2dc', '#8b7a63', 0.95));
const fill = new THREE.DirectionalLight('#fff4e2', 0.45); fill.position.set(0.4, 1.9, 4.2); fill.target.position.set(-0.3, 1.2, 0); scene.add(fill); scene.add(fill.target);
const sun = new THREE.DirectionalLight('#ffe6bd', 1.2); sun.position.set(2.6, 3.4, 2.4); sun.target.position.set(-0.4, 0.9, -0.4);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -4; sun.shadow.camera.right = 4; sun.shadow.camera.top = 4; sun.shadow.camera.bottom = -2; sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);
const win = new THREE.PointLight('#ffeecb', 2.0, 6, 1.7); win.position.set(0.6, 2.4, -3.4); scene.add(win);
const warm = new THREE.PointLight('#ffd9a0', 1.6, 3.4, 1.8); warm.position.set(GX, 2.2, GZ + 0.5); scene.add(warm);

// ---------- the cast ----------
const decorate = (canvas, o = {}) => {
  const g = canvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (o.lean) {                                   // draw in the same rotation the body was drawn in
    g.translate(200, 100); g.translate(500, 1965); g.rotate(o.lean * Math.PI / 180); g.translate(-500, -1965); g.translate(-200, -100);
  }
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
    q.beginPath(); q.ellipse(700, 860, 288, 264, 0, 0, 7); q.fill();                       // the head cover
    q.beginPath(); q.moveTo(508, 1042); q.quadraticCurveTo(700, 1000, 892, 1042);
    q.quadraticCurveTo(930, 1200, 908, 1330); q.quadraticCurveTo(700, 1372, 492, 1330);
    q.quadraticCurveTo(470, 1200, 508, 1042); q.closePath(); q.fill();                       // the drape on the chest
    q.globalCompositeOperation = 'destination-out';
    q.beginPath(); q.ellipse(700, 878, 240, 214, 0, 0, 7); q.fill();                       // the face opening
    g.drawImage(t, 0, 0);
    g.strokeStyle = 'rgba(67,41,28,0.45)'; g.lineWidth = 9;
    g.beginPath(); g.ellipse(700, 878, 240, 214, 0, 0, 7); g.stroke();
  }
  if (o.glasses && !canvas.__g) {
    canvas.__g = 1;
    const S2 = canvas.width / 1400, cx = 700 * S2, cy = 890 * S2, rx = 56 * S2, ry = 48 * S2, sep = 64 * S2;
    g.strokeStyle = '#2b2118'; g.lineWidth = 11 * S2; g.lineCap = 'round';
    for (const sd of [-1, 1]) {
      g.beginPath(); g.ellipse(cx + sd * sep, cy, rx, ry, 0, 0, 7);      // clear the eye ring, then the lens rim
      g.fillStyle = '#efc9a4'; g.fill();
      g.stroke();
      g.beginPath(); g.arc(cx + sd * sep, cy, 10 * S2, 0, 7); g.fillStyle = '#2b2118'; g.fill();   // pupil
    }
    g.beginPath(); g.moveTo(cx - sep + rx, cy); g.lineTo(cx + sep - rx, cy); g.stroke();            // bridge
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * (sep + rx), cy - 4 * S2); g.lineTo(cx + sd * (sep + rx + 46 * S2), cy - 12 * S2); g.stroke(); }
  }
  if (o.bump) {
    g.save(); g.beginPath(); g.ellipse(700, 1320, 196, 148, 0, 0, 7); g.fillStyle = o.bump; g.fill(); g.clip();
    const sh2 = g.createRadialGradient(640, 1220, 20, 700, 1300, 190);
    sh2.addColorStop(0, 'rgba(255,255,255,0.35)'); sh2.addColorStop(1, 'rgba(0,0,0,0.18)');
    g.fillStyle = sh2; g.fillRect(520, 1100, 380, 400); g.restore();
    g.beginPath(); g.ellipse(700, 1320, 196, 148, 0, 0, 7); g.strokeStyle = 'rgba(67,41,28,0.30)'; g.lineWidth = 5; g.stroke();
  }
  return canvas;
};
const cast = (looks, deco) => decorate(drawPerson(Object.assign({into: document.createElement('canvas')}, looks)), deco);

const sariLook = {seed: 71, hat: false, hair: '#3a2a20', top: '#8e3b5a', topShade: '#6d2c45', apron: '#e9d6b4', buttons: false, zip: false, collar: null, holding: 'none'};
const lastriLook = {seed: 83, hat: false, hair: '#2f231b', top: '#3f6b4a', topShade: '#2e5038', apron: '#d9c9a8', buttons: false, zip: false, collar: null, holding: 'none'};
const rinaLook = {seed: 97, hat: false, hair: '#2b1f18', top: '#c9a227', topShade: '#a8851d', apron: null, buttons: false, zip: false, collar: null, holding: 'none'};
const sariDeco = {skin: '#e8b98c', bun: '#3a2a20', glasses: true};
const lastriDeco = {skin: '#d9a878', scarf: '#e2a53c'};
const rinaDeco = {skin: '#e8b98c', bun: '#2b1f18', bump: '#c9a227'};

const sari = L.person(Object.assign({}, sariLook), [0.55, 0.94, 0.75], 2.06, 0.28);
const lastri = L.person(Object.assign({}, lastriLook), [GX - 0.05, 0.94, GZ - 0.12], 2.06, 0.24);
const rina = L.person(Object.assign({}, rinaLook), [1.05, 0.92, 0.10], 2.02, 0.24);

// the rig redraws the canvas every time act() is called; paint the decorations back on afterwards
const paintDeco = (mesh, deco) => {
  const t = mesh.material.map;
  if (!t || !t.image || !t.image.getContext) return;
  delete t.image.__g;
  decorate(t.image, deco);
  t.needsUpdate = true;
  if (mesh.userData.depthMat) mesh.userData.depthMat.uniforms.map.value = t;
};
const DECO = new Map();
const actD = (mesh, pose) => { L.act(mesh, pose); paintDeco(mesh, DECO.get(mesh) || {}); };
const onceSeen = new Set();
const once = (key, fn) => { if (!onceSeen.has(key)) { onceSeen.add(key); fn(); } };
const canvasPt = (mesh, h, w) => {
  const meshH = h * 2100 / 2000, meshW = h * 1400 / 2000;
  const gy = mesh.position.y - meshH / 2;
  return [((w[0] - mesh.position.x) / meshW + 0.5) * 1400, (1 - (w[1] - gy) / meshH) * 2100];
};
const faceCache = new Map();
const faceOf = (who, looks, deco, face) => {
  const key = `${who}-${face}`;
  if (!faceCache.has(key)) faceCache.set(key, L.texture(cast(Object.assign({}, looks, {face}), deco)));
  return faceCache.get(key);
};
const setTex = (mesh, t) => { mesh.material.map = t; mesh.material.emissiveMap = t; mesh.material.needsUpdate = true;
  mesh.userData.tex = t; mesh.userData.depthMat.uniforms.map.value = t; };
let curSari = null, curLastri = null, curRina = null;
DECO.set(sari, sariDeco); DECO.set(lastri, lastriDeco); DECO.set(rina, rinaDeco);
paintDeco(sari, sariDeco); paintDeco(lastri, lastriDeco); paintDeco(rina, rinaDeco);
const sariFace = f => { if (f !== curSari) { curSari = f; setTex(sari, faceOf('sari', sariLook, sariDeco, f)); } };
const lastriFace = f => { if (f !== curLastri) { curLastri = f; setTex(lastri, faceOf('lastri', lastriLook, lastriDeco, f)); } };
const rinaFace = f => { if (f !== curRina) { curRina = f; setTex(rina, faceOf('rina', rinaLook, rinaDeco, f)); } };

// seated Bu Lastri: wipe the straight legs off the canvas and draw bent ones with the kit's own brush line
const seatedCanvas = (looks, deco) => {
  const c = cast(Object.assign({}, looks, {lean: 9}), Object.assign({}, deco, {lean: 9})), g = c.getContext('2d');
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(560, 1580, 300, 520); g.restore();
  g.lineCap = 'round'; g.strokeStyle = '#3b4a5a'; g.lineWidth = 34;
  const leg = (hx, ax) => {
    g.beginPath(); g.moveTo(hx, 1660); g.lineTo(hx + (ax - hx) * 0.5, 1800); g.lineTo(ax, 2032); g.stroke();
    g.beginPath(); g.ellipse(ax + 22, 2046, 44, 16, 0, 0, 7); g.fillStyle = '#5b3a24'; g.fill();
  };
  leg(672, 640); leg(762, 800);
  return c;
};
// a pose canvas drawn straight by the rig, so the arm really goes where we say
const poseCache = new Map();
const poseTex = (who, looks, deco, face, pose) => {
  const key = `${who}-${face}-${JSON.stringify(pose)}`;
  if (!poseCache.has(key)) poseCache.set(key, L.texture(cast(Object.assign({}, looks, {face}, pose), deco)));
  return poseCache.get(key);
};
const sitCache = new Map();
const sitTex = (who, looks, deco, face) => {
  const key = `${who}-sit-${face}`;
  if (!sitCache.has(key)) sitCache.set(key, L.texture(seatedCanvas(Object.assign({}, looks, {face}), deco)));
  return sitCache.get(key);
};
let sitting = false;
const setSit = (on) => { if (on !== sitting) { sitting = on; } };

const air = L.dust(30, [-1.8, 0.4, -2.0], [1.8, 2.6, 1.2], '#fff3d8', 0.02, 0.5);
const palmMat = paint({color: '#e0ae83', roughness: 0.9});
const palmA = add(new THREE.SphereGeometry(0.042, 16, 12), palmMat, [0, -9, 0]);
const palmB = add(new THREE.SphereGeometry(0.042, 16, 12), palmMat, [0, -9, 0]);
const marker = add(new THREE.SphereGeometry(0.02, 12, 10), paint({color: '#ff0000', roughness: 1}), [0, -9, 0]);
marker.visible = false;
const organBack = add(new THREE.BoxGeometry(0.47, 0.585, 0.035), paint({color: '#1b1f3a', roughness: 0.95, metalness: 0}),
  [1.15, 1.42, 0.145], [0, -0.32, 0], false);
const organ = add(new THREE.PlaneGeometry(0.46, 0.575), M.card, [1.15, 1.42, 0.172], [0, -0.32, 0], false);
for (const lx of [-0.17, 0.17]) box(0.028, 1.16, 0.028, paint({color: '#2a2f4e', roughness: 0.9}), [1.15 + lx, 0.58, 0.19], 0.004);
const organLegs = scene.children.slice(-2);
for (const lg of organLegs) lg.visible = false;
organ.visible = false;


// ---------- the recurring asker: the young neighbour in a cap ----------
const tatangLook = {seed: 109, hat: false, hair: '#241a14', top: '#3a5a8c', topShade: '#2a4269', apron: null, buttons: false, zip: false, collar: null, holding: 'none'};
const tatangDeco = {skin: '#d9a878', cap: '#2f6fb0'};
const tatang = L.person(Object.assign({}, tatangLook), [1.45, 0.92, -0.30], 2.02, 0.24);
DECO.set(tatang, tatangDeco); paintDeco(tatang, tatangDeco);
const tatangFoot = contact(0, 0.010, 0, 0.30, 0.17, 0.42);
const putTatang = (x, z, face, pose) => { tatang.position.set(x, 0.92, z);
  setTex(tatang, pose ? poseTex('tatang', tatangLook, tatangDeco, face, pose) : faceOf('tatang', tatangLook, tatangDeco, face)); };
tatang.visible = false;

// ---------- benda bukti: the bottle the claim hangs on ----------
const bukti = add(new THREE.CylinderGeometry(0.062, 0.066, 0.24, 18), M.bottle, [GX + 0.30, TOP + 0.12, GZ + 0.16]);
const buktiCap = add(new THREE.CylinderGeometry(0.030, 0.030, 0.05, 12), M.navy, [GX + 0.30, TOP + 0.265, GZ + 0.16]);
bukti.visible = false; buktiCap.visible = false;

// ---------- cameras ----------
const drift = (t, a) => Math.sin(t * a) * 0.006;
const CAM = {
  wide(k, t = 0, a = 1) { camera.position.set(...mix([0.22, 1.30, 3.62], [0.17, 1.29, 3.48], smooth(k)));
    camera.lookAt(...mix([0.18, 1.36, 0.50], [0.18, 1.35, 0.46], smooth(k))); camera.position.y += drift(t, a * 1.6); },
  medium(k, t = 0, a = 1) { camera.position.set(...mix([0.55, 1.26, 2.25], [0.50, 1.25, 2.10], smooth(k)));
    camera.lookAt(0.52, 1.02, 0.55); camera.position.y += drift(t, a * 1.7); },
  face(k, t = 0, a = 1) { camera.position.set(...mix([0.55, 1.38, 1.98], [0.55, 1.37, 1.86], smooth(k)));
    camera.lookAt(0.55, 1.02, 0.62); camera.position.x += drift(t, a * 1.9) * 0.6; },
  pour(k, t = 0, a = 1) { camera.position.set(...mix([GX + 0.30, 1.36, 3.72], [GX + 0.35, 1.35, 3.56], smooth(k)));
    camera.lookAt(GX + 0.04, 1.20, 0.44); camera.position.y += drift(t, a * 2.2) * 0.4; },
  hand(k, t = 0, a = 1) { camera.position.set(...mix([0.80, 1.46, 4.45], [0.84, 1.45, 4.28], smooth(k)));
    camera.lookAt(0.80, 1.06, 1.05); camera.position.y += drift(t, a * 2.1) * 0.4; },
  sit(k, t = 0, a = 1) { camera.position.set(...mix([0.24, 1.28, 3.30], [0.18, 1.27, 3.14], smooth(k)));
    camera.lookAt(0.06, 1.12, 0.42); camera.position.y += drift(t, a * 1.9) * 0.4; },
  organ(k, t = 0, a = 1) { camera.position.set(...mix([1.12, 1.40, 2.16], [1.12, 1.39, 2.04], smooth(k)));
    camera.lookAt(1.12, 1.38, 0.15); camera.position.y += drift(t, a * 2.2) * 0.3; },
  stall(k, t = 0, a = 1) { camera.position.set(...mix([0.06, 1.34, 2.70], [0.12, 1.33, 2.54], smooth(k)));
    camera.lookAt(-0.30, 1.10, 0.34); camera.position.y += drift(t, a * 2.0) * 0.4; },
  seller(k, t = 0, a = 1) { camera.position.set(...mix([-0.16, 1.36, 2.10], [-0.10, 1.35, 1.96], smooth(k)));
    camera.lookAt(-0.36, 1.08, 0.50); camera.position.y += drift(t, a * 1.8) * 0.3; },
  pregnant(k, t = 0, a = 1) { camera.position.set(...mix([0.82, 1.28, 2.62], [0.86, 1.27, 2.46], smooth(k)));
    camera.lookAt(0.86, 1.00, 0.12); camera.position.x += drift(t, a * 1.9) * 0.5; },
  ask(k, t = 0, a = 1) { camera.position.set(...mix([1.30, 1.28, 2.45], [1.34, 1.27, 2.30], smooth(k)));
    camera.lookAt(1.35, 1.02, -0.28); camera.position.y += drift(t, a * 1.9) * 0.4; },
  bukti(k, t = 0, a = 1) { camera.position.set(...mix([GX + 0.42, 1.24, 1.05], [GX + 0.44, 1.23, 0.92], smooth(k)));
    camera.lookAt(GX + 0.30, 1.07, GZ + 0.16); camera.position.y += drift(t, a * 2.0) * 0.3; },
};

// ---------- staging helpers ----------
const put = (who, name, looks, deco, x, y, z, face, pose) => {
  who.position.set(x, y, z);
  setTex(who, pose ? poseTex(name, looks, deco, face, pose) : faceOf(name, looks, deco, face));
};
const hideProps = () => { organ.visible = false; organ.scale.set(1, 1, 1); organ.position.set(1.15, 1.42, 0.172);
  organBack.visible = false; organBack.scale.set(1, 1, 1); organBack.position.set(1.15, 1.42, 0.145); glass.visible = false; gripGlass.visible = false;
  ladle.visible = false; ladleBowl.visible = false; gripLadle.visible = false;
  bukti.visible = false; buktiCap.visible = false; };
const stage = (o = {}) => {
  hideProps();
  sari.visible = o.sari !== false; lastri.visible = o.lastri !== false; rina.visible = !!o.rina;
  tatang.visible = !!o.tatang;
  put(sari, 'sari', sariLook, sariDeco, o.sx ?? 0.52, 0.94, o.sz ?? 0.28, o.fS || 'smirk', o.pS || {lean: 2, tilt: 2});
  put(lastri, 'lastri', lastriLook, lastriDeco, o.lx ?? -0.28, o.ly ?? 0.94, o.lz ?? 0.48, o.fL || 'smirk', o.pL || null);
  if (o.rina) put(rina, 'rina', rinaLook, rinaDeco, o.rx ?? 1.05, 0.92, o.rz ?? 0.10, o.fR || 'tired', o.pR || {lean: -2, tilt: 2});
  if (o.tatang) putTatang(o.tx ?? 1.45, o.tz ?? -0.30, o.fT || 'shock', null);
  if (o.seated) { lastri.position.set(-2.42, 0.76, 0.92); setTex(lastri, sitTex('lastri', lastriLook, lastriDeco, o.fL || 'tired')); }
  if (o.bukti) { bukti.visible = true; buktiCap.visible = true; }
  for (const lg of organLegs) lg.visible = !!o.organ;
  if (o.organ) { organ.visible = true; organBack.visible = true; organ.scale.set(1.12, 1.12, 1); organ.position.set(1.12, 1.44, 0.172);
    organBack.scale.set(1.12, 1.12, 1); organBack.position.set(1.12, 1.44, 0.145); }
  followFoot(sari, footS); followFoot(lastri, footL); followFoot(rina, footR); followFoot(tatang, tatangFoot);
};
const pourStage = (t, o = {}) => {
  hideProps();
  sari.visible = false; rina.visible = false; tatang.visible = false; lastri.visible = true;
  const pour = Math.min(1, Math.max(0, (t - (o.t0 ?? 4.5)) / 1.2));
  lastri.position.set(-0.86, 0.94, 0.36);
  setTex(lastri, poseTex('lastri', lastriLook, lastriDeco, o.fL || 'smirk', {reach: [965, 1287], armL: 22}));
  glass.visible = true; gripGlass.visible = true;
  glass.position.set(-0.740, 0.700, 0.52); glass.scale.set(1.35, 1.35, 1.35);
  gripGlass.position.set(-0.678, 0.702, 0.52);
  ladle.visible = true; ladleBowl.visible = true; gripLadle.visible = false;
  ladle.rotation.z = -0.375 - 0.10 * pour;
  ladle.position.set(-0.665, 0.733, 0.52);
  ladleBowl.position.set(-0.652, 0.766, 0.52);
  ladleBowl.rotation.z = 2.10 - 0.35 * pour;
};
const handoffStage = (t, o = {}) => {
  hideProps();
  rina.visible = false; tatang.visible = false; lastri.visible = true; sari.visible = true;
  const p = Math.min(1, Math.max(0, (t - (o.t0 ?? 24.3)) / 1.4));
  lastri.position.set(1.02, 0.94, 1.02);
  sari.position.set(0.46, 0.94, 1.26);
  glass.visible = true; gripGlass.visible = true; gripLadle.visible = true; glass.scale.set(1.3, 1.3, 1.3);
  glass.position.set(0.800 + 0.02 * p, 0.905 + 0.02 * p, 1.16 + 0.03 * p);
  const gp = [0.820, 0.907, 1.19];
  setTex(lastri, poseTex('lastri', lastriLook, lastriDeco, 'smirk', {reach: canvasPt(lastri, 2.06, [gp[0] - 0.035, gp[1], gp[2]])}));
  setTex(sari, poseTex('sari', sariLook, sariDeco, 'smirk', {reach: canvasPt(sari, 2.06, [gp[0] + 0.035, gp[1] - 0.01, gp[2]])}));
  gripGlass.position.set(glass.position.x - 0.030, glass.position.y + 0.004, glass.position.z);
  gripLadle.position.set(glass.position.x + 0.030, glass.position.y - 0.006, glass.position.z);
  followFoot(sari, footS); followFoot(lastri, footL); followFoot(rina, footR); followFoot(tatang, tatangFoot);
};

// ---------- the Short: full episode, retimed to the 72.28 s VO ----------
L.play({
  fade: 0,
  seconds: 72.28,
  fps: 24,
  captions: [
    [0.0, 0.77, "Eh, kok bisa?"],
    [0.82, 2.0, "Wedang jahe ini"],
    [2.05, 3.71, "bukan obat segala."],
    [3.76, 4.26, "Tapi bukan"],
    [4.31, 5.49, "berarti nggak ada"],
    [5.54, 6.42, "gunanya."],
    [6.47, 7.55, "Di pasar pagi,"],
    [7.6, 8.0, "jahe dijual"],
    [8.0, 8.98, "sebagai obat"],
    [9.04, 10.22, "masuk angin, obat"],
    [10.27, 11.04, "pegal, sampai"],
    [11.09, 12.66, "obat segala rasa."],
    [12.71, 13.71, "Itu kepercayaan"],
    [13.76, 14.6, "turun-temurun,"],
    [14.65, 16.09, "bukan bukti medis."],
    [16.14, 17.09, "Satu rimpang,"],
    [17.14, 17.61, "sepuluh klaim."],
    [17.66, 18.24, "Bukti yang"],
    [18.29, 19.25, "benar-benar kuat"],
    [19.3, 20.33, "cuma satu: mual."],
    [20.38, 21.46, "Mekanisme yang"],
    [21.52, 22.33, "diajukan tiga"],
    [22.38, 23.15, "langkah: jahe"],
    [23.2, 23.7, "bikin lambung"],
    [23.75, 24.8, "kosong lebih"],
    [24.85, 25.97, "cepat, tekanan di"],
    [26.02, 26.85, "lambung turun,"],
    [26.9, 27.67, "sinyal mual ke"],
    [27.72, 29.11, "otak ikut mereda."],
    [29.16, 30.14, "Bukti paling kuat"],
    [30.19, 30.75, "untuk mual"],
    [30.8, 31.57, "kehamilan."],
    [31.62, 32.6, "NIH bilang jahe"],
    [32.65, 33.63, "mungkin membantu"],
    [33.68, 34.45, "mual dan muntah"],
    [34.5, 35.06, "saat hamil."],
    [35.11, 35.96, "Cochrane meninjau"],
    [36.01, 37.53, "uji-ujinya dan"],
    [37.58, 38.85, "menyimpulkan hal"],
    [38.9, 39.58, "yang sama, dengan"],
    [39.63, 40.81, "catatan kualitas"],
    [40.86, 41.89, "buktinya masih rendah."],
    [41.94, 43.07, "Untuk masuk"],
    [43.12, 43.64, "angin, untuk"],
    [43.69, 44.91, "kolesterol, untuk"],
    [44.96, 46.15, "obat segala,"],
    [46.2, 47.18, "buktinya lemah"],
    [47.23, 48.25, "atau tidak ada."],
    [48.3, 49.44, "Dan jahe bukan"],
    [49.49, 50.26, "tanpa efek"],
    [50.31, 50.72, "samping."],
    [50.77, 51.7, "NIH bilang jahe"],
    [51.75, 52.93, "bisa bikin perut"],
    [52.98, 53.64, "tidak nyaman,"],
    [53.69, 54.52, "heartburn, dan diare."],
    [54.57, 55.54, "Kalau sedang"],
    [55.59, 56.83, "hamil atau sedang"],
    [56.88, 57.84, "minum obat, tanya"],
    [57.89, 59.01, "dokter dulu."],
    [59.06, 60.49, "Yang ngeri bukan jahe."],
    [60.54, 61.27, "Yang ngeri, kamu"],
    [61.32, 62.78, "minum obat segala"],
    [62.83, 63.81, "yang belum tentu"],
    [63.86, 64.51, "ada isinya."],
    [64.56, 66.07, "Jadi besok, minum"],
    [66.12, 66.7, "jahe kalau mual."],
    [66.75, 68.65, "Bukan karena mitos."],
    [68.7, 69.42, "Eh, kok bisa?"],
    [69.47, 69.97, "Ya bisa."],
    [70.02, 71.2, "Besok ada lagi"],
    [71.25, 72.07, "yang lebih aneh."],
  ],
  shots: [
    {from: 0.00, to: 2.01, zoom: {start: 1.03, punches: [[0.00, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.0); stage({fS: 'shock', pS: '{lean: 3, tilt: -2}'}); }},
    {from: 2.01, to: 4.02, zoom: {start: 1.03, punches: [[2.01, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2); stage({fS: 'smirk'}); }},
    {from: 4.02, to: 6.02, zoom: {start: 1.03, punches: [[4.02, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.stall(k, t, 1.4); pourStage(t, {t0: 4.4}); }},
    {from: 6.02, to: 8.03, zoom: {start: 1.03, punches: [[6.02, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.pour(k, t, 1.0); pourStage(t, {t0: 5.6}); }},
    {from: 8.03, to: 10.04, zoom: {start: 1.03, punches: [[8.03, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.seller(k, t, 1.2); stage({fS: 'down', fL: 'smirk'}); }},
    {from: 10.04, to: 12.05, zoom: {start: 1.03, punches: [[10.04, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4); stage({fS: 'tired'}); }},
    {from: 12.05, to: 14.05, zoom: {start: 1.03, punches: [[12.05, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.organ(k, t, 1.0); stage({sari: false, fS: 'smirk', organ: true}); }},
    {from: 14.05, to: 16.06, zoom: {start: 1.03, punches: [[14.05, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2); stage({fS: 'smirk', pS: '{lean: 3, tilt: 4}'}); }},
    {from: 16.06, to: 18.07, zoom: {start: 1.03, punches: [[16.06, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.organ(k, t, 1.4); stage({sari: false, fS: 'smirk', organ: true}); }},
    {from: 18.07, to: 20.08, zoom: {start: 1.03, punches: [[18.07, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.0); stage({fS: 'shock'}); }},
    {from: 20.08, to: 22.09, zoom: {start: 1.03, punches: [[20.08, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.ask(k, t, 1.2); stage({fS: 'shock', tatang: true, fT: 'shock'}); }},
    {from: 22.09, to: 24.09, zoom: {start: 1.03, punches: [[22.09, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.pregnant(k, t, 1.4); stage({fS: 'smirk', rina: true, fR: 'tired'}); }},
    {from: 24.09, to: 26.10, zoom: {start: 1.03, punches: [[24.09, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.hand(k, t, 1.0); handoffStage(t, {t0: 24.3}); }},
    {from: 26.10, to: 28.11, zoom: {start: 1.03, punches: [[26.10, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); stage({fS: 'smirk', fL: 'tired'}); }},
    {from: 28.11, to: 30.12, zoom: {start: 1.03, punches: [[28.11, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.organ(k, t, 1.4); stage({sari: false, fS: 'tired', fL: 'tired', organ: true}); }},
    {from: 30.12, to: 32.12, zoom: {start: 1.03, punches: [[30.12, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.0); stage({fS: 'tired'}); }},
    {from: 32.12, to: 34.13, zoom: {start: 1.03, punches: [[32.12, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.seller(k, t, 1.2); stage({fS: 'tired', fL: 'smirk'}); }},
    {from: 34.13, to: 36.14, zoom: {start: 1.03, punches: [[34.13, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4); stage({fS: 'tired'}); }},
    {from: 36.14, to: 38.15, zoom: {start: 1.03, punches: [[36.14, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.0); stage({fS: 'angry'}); }},
    {from: 38.15, to: 40.16, zoom: {start: 1.03, punches: [[38.15, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.stall(k, t, 1.2); stage({fS: 'angry', fL: 'tired'}); }},
    {from: 40.16, to: 42.16, zoom: {start: 1.03, punches: [[40.16, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4); stage({fS: 'smirk'}); }},
    {from: 42.16, to: 44.17, zoom: {start: 1.03, punches: [[42.16, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.0); stage({fS: 'smirk', bukti: true}); }},
    {from: 44.17, to: 46.18, zoom: {start: 1.03, punches: [[44.17, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.bukti(k, t, 1.2); stage({sari: false, lastri: false, fS: 'tired', bukti: true}); }},
    {from: 46.18, to: 48.19, zoom: {start: 1.03, punches: [[46.18, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4); stage({fS: 'shock'}); }},
    {from: 48.19, to: 50.19, zoom: {start: 1.03, punches: [[48.19, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.organ(k, t, 1.0); stage({sari: false, fS: 'smirk', fL: 'tired', organ: true}); }},
    {from: 50.19, to: 52.20, zoom: {start: 1.03, punches: [[50.19, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2); stage({fS: 'smirk', fL: 'tired'}); }},
    {from: 52.20, to: 54.21, zoom: {start: 1.03, punches: [[52.20, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4); stage({fS: 'angry'}); }},
    {from: 54.21, to: 56.22, zoom: {start: 1.03, punches: [[54.21, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.stall(k, t, 1.0); stage({fS: 'angry', fL: 'tired'}); }},
    {from: 56.22, to: 58.23, zoom: {start: 1.03, punches: [[56.22, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); stage({fS: 'smirk', fL: 'tired'}); }},
    {from: 58.23, to: 60.23, zoom: {start: 1.03, punches: [[58.23, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.4); stage({fS: 'smirk', fL: 'tired'}); }},
    {from: 60.23, to: 62.24, zoom: {start: 1.03, punches: [[60.23, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.sit(k, t, 1.0); stage({fS: 'smirk', fL: 'tired'}); }},
    {from: 62.24, to: 64.25, zoom: {start: 1.03, punches: [[62.24, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.sit(k, t, 1.2); stage({fS: 'smirk', fL: 'tired'}); }},
    {from: 64.25, to: 66.26, zoom: {start: 1.03, punches: [[64.25, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4); stage({fS: 'smirk', fL: 'tired'}); }},
    {from: 66.26, to: 68.26, zoom: {start: 1.03, punches: [[66.26, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.0); stage({fS: 'smirk', fL: 'tired'}); }},
    {from: 68.26, to: 70.27, zoom: {start: 1.03, punches: [[68.26, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.2); stage({fS: 'smirk', fL: 'tired'}); }},
    {from: 70.27, to: 72.28, zoom: {start: 1.03, punches: [[70.27, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.4); stage({fS: 'smirk', fL: 'tired'}); }},
  ],
  world(t) {
    air.position.y = t * 0.02; air.rotation.y = t * 0.015;
    followFoot(sari, footS); followFoot(lastri, footL); followFoot(rina, footR); followFoot(tatang, tatangFoot);
  },
});
