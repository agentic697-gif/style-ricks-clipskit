// ep21 "Dengkur: yang berbahaya saat suaranya berhenti" — kamar malam, kamar mandi, ruang tamu, klinik.
// Tidak ada merek, tidak ada logo. Jam, timbangan, HP, bantal tanpa tulisan.
import {makeLook} from '/cartoon/look.js';
import {drawPerson} from '/cartoon/person.js';

const L = makeLook({W: 1080, H: 1920, fov: 52, bg: '#0d111c', fog: '#121a2a', fogDensity: 0.020,
                    focus: 2.4, blur: 6.0, bloom: [0.5, 0.5, 0.8], lineWidth: 2.6, seed: 31});
const {THREE, scene, camera, add, box, tex, paint, rnd, dust, mix, smooth, at} = L;
const F = '"Arial Rounded MT Bold", "Nunito", "Arial Black", sans-serif';

// ---------------------------------------------------------------- textures
const woodTex = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#9a6a3f'; g.fillRect(0, 0, w, h);
  L.brush(g, w, h, '#b07c4c', 60, 90, 0.25); L.brush(g, w, h, '#84582f', 40, 70, 0.2);
  for (let i = 0; i <= 4; i++) L.line(g, 0, i * h / 4, w, i * h / 4 + (rnd() - 0.5) * 8, 5);
}, [3, 1]);
const wallTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#cfd6d8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) { g.fillStyle = ['#cbd2d5', '#d3dadd'][i % 2]; g.globalAlpha = 0.16;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 26 + rnd() * 60, 20 + rnd() * 44, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}, [2, 1]);
const tileTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#e6e2d6'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c9c3b4'; g.lineWidth = 4;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke();
    g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); }
}, [4, 4]);
const blanketTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#4f7f92'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3d6879';
  for (let i = 0; i < 8; i++) g.fillRect(i * w / 8, 0, w / 16, h);
  L.brush(g, w, h, 'rgba(255,255,255,0.06)', 50, 50, 0.3);
}, [2, 2]);
const contactTex = tex(256, 128, (g, w, h) => {
  const rg = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
  rg.addColorStop(0, 'rgba(0,0,0,0.55)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg; g.fillRect(0, 0, w, h);
});
const contactMat = (op) => new THREE.MeshBasicMaterial({map: contactTex, transparent: true, opacity: op, depthWrite: false});
const contact = (x, y, z, rx, rz = rx, op = 0.5) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(rx * 2, rz * 2), contactMat(op));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 2; scene.add(m); return m;
};
const M = {
  wood: paint({map: woodTex, roughness: 0.72}),
  wall: paint({map: wallTex, roughness: 0.95}),
  tile: paint({map: tileTex, roughness: 0.55, clearcoat: 0.25}),
  blanket: paint({map: blanketTex, roughness: 0.95}),
  cream: paint({color: '#efe8d8', roughness: 0.9}),
  dark: paint({color: '#2a2f3a', roughness: 0.7}),
  skin: paint({color: '#e2b391', roughness: 0.85}),
  glass: paint({color: '#dfeef2', roughness: 0.1, transparent: true, opacity: 0.35}),
  metal: paint({color: '#8d949c', roughness: 0.45}),
};

// ---------------------------------------------------------------- SET KAMAR (x = 0)
const KX = 0;
const BED = {x: -0.95, z: -1.45, top: 0.58, w: 1.52, l: 2.02};
add(new THREE.PlaneGeometry(7, 7), paint({map: tileTex, roughness: 0.6, clearcoat: 0.2}), [KX, 0, -0.4], [-Math.PI / 2, 0, 0], false);
box(6.2, 2.9, 0.2, M.wall, [KX, 1.45, -2.70], 0.01);
box(0.2, 2.9, 5.2, M.wall, [KX - 3.05, 1.45, -0.3], 0.01);
box(0.2, 2.9, 5.2, M.wall, [KX + 3.05, 1.45, -0.3], 0.01);
box(6.4, 0.14, 5.4, paint({color: '#d8d2c2', roughness: 0.95}), [KX, 2.95, -0.3], 0.01);
// window with curtain on the back wall, night outside
box(1.20, 1.05, 0.06, new THREE.MeshBasicMaterial({color: '#243a5c', toneMapped: false}), [KX + 1.75, 1.80, -2.58], 0.01);
box(1.34, 1.19, 0.09, M.cream, [KX + 1.75, 1.80, -2.62], 0.01);
box(0.42, 1.30, 0.10, paint({color: '#a8543f', roughness: 0.95}), [KX + 1.02, 1.80, -2.50], 0.02);
box(0.42, 1.30, 0.10, paint({color: '#a8543f', roughness: 0.95}), [KX + 2.48, 1.80, -2.50], 0.02);
// the bed
box(BED.w + 0.08, 0.34, BED.l + 0.06, M.wood, [BED.x, 0.17, BED.z], 0.02);
box(BED.w, 0.16, BED.l, paint({color: '#f4f0e4', roughness: 0.95}), [BED.x, 0.42, BED.z], 0.05);
box(BED.w + 0.12, 0.74, 0.09, M.wood, [BED.x, 0.64, BED.z - BED.l / 2 - 0.02], 0.02);
box(BED.w + 0.04, 0.11, 1.30, M.blanket, [BED.x, 0.55, BED.z + 0.30], 0.06);
const pillowL = box(0.58, 0.13, 0.34, paint({color: '#f8f5ea', roughness: 0.95}), [BED.x - 0.36, 0.56, BED.z - 0.80], 0.07);
const pillowR = box(0.58, 0.13, 0.34, paint({color: '#f8f5ea', roughness: 0.95}), [BED.x + 0.36, 0.56, BED.z - 0.80], 0.07);
contact(BED.x, 0.008, BED.z, 0.75, 1.15, 0.4);
// a round wall clock over the bed: the time marker for the silent shots
const wallClockTex = tex(512, 512, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.beginPath(); g.arc(256, 256, 238, 0, 7); g.fillStyle = '#f4efe2'; g.fill();
  g.lineWidth = 30; g.strokeStyle = '#2a2f3a'; g.stroke();
  g.fillStyle = '#2a2f3a';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
    g.beginPath(); g.arc(256 + Math.sin(a) * 196, 256 - Math.cos(a) * 196, i % 3 === 0 ? 11 : 6, 0, 7); g.fill(); }
});
add(new THREE.PlaneGeometry(0.40, 0.40), new THREE.MeshLambertMaterial({map: wallClockTex, transparent: true}),
  [BED.x, 2.12, -2.575], [0, 0, 0], false);
const wallHour = add(new THREE.PlaneGeometry(0.020, 0.115), new THREE.MeshBasicMaterial({color: '#2a2f3a', toneMapped: false}),
  [BED.x, 2.12, -2.565], [0, 0, 0], false);
wallHour.geometry.translate(0, 0.052, 0);
const wallMin = add(new THREE.PlaneGeometry(0.015, 0.150), new THREE.MeshBasicMaterial({color: '#2a2f3a', toneMapped: false}),
  [BED.x, 2.12, -2.560], [0, 0, 0], false);
wallMin.geometry.translate(0, 0.070, 0);
const setWallClock = (hh, mm) => { wallHour.rotation.z = -((hh % 12) + mm / 60) / 12 * Math.PI * 2;
  wallMin.rotation.z = -(mm / 60) * Math.PI * 2; };
setWallClock(21, 40);

// nightstand with the clock and a glass
const STAND = {x: -1.78, z: -0.52, top: 0.56};
box(0.46, STAND.top, 0.42, M.wood, [STAND.x, STAND.top / 2, STAND.z], 0.012);
box(0.50, 0.04, 0.46, M.wood, [STAND.x, STAND.top, STAND.z], 0.01);
add(new THREE.CylinderGeometry(0.042, 0.036, 0.12, 16), M.glass, [STAND.x + 0.15, STAND.top + 0.08, STAND.z - 0.12]);


// the alarm clock (hands drawn; the second hand moves with t)
const clockFace = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#20242c'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill();
  g.strokeStyle = '#20242c'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke();
  g.fillStyle = '#20242c';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath();
    g.arc(128 + Math.sin(a) * 86, 128 - Math.cos(a) * 86, i % 3 === 0 ? 7 : 4, 0, 7); g.fill(); }
  g.strokeStyle = '#20242c'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 68); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(168, 150); g.stroke();
});
const CLOCK = {x: STAND.x + 0.02, y: STAND.top + 0.09, z: STAND.z - 0.02};
box(0.105, 0.070, 0.048, paint({color: '#20242c', roughness: 0.6}), [CLOCK.x, CLOCK.y - 0.055, CLOCK.z], 0.008);
const clockFaceMesh = add(new THREE.PlaneGeometry(0.076, 0.076), new THREE.MeshLambertMaterial({map: clockFace, color: '#b9b2a2'}),
  [CLOCK.x, CLOCK.y - 0.055, CLOCK.z + 0.026], [0, 0, 0], false);
const secondHand = add(new THREE.PlaneGeometry(0.005, 0.031), new THREE.MeshLambertMaterial({color: '#8c2f24'}),
  [CLOCK.x, CLOCK.y - 0.045, CLOCK.z + 0.029], [0, 0, 0], false);
// standing fan, upper corner (head drawn on a disc so it reads as a fan)
const fanTex = tex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const cx = 128, cy = 128;
  g.strokeStyle = '#aab3bd'; g.lineWidth = 5;
  [118, 90, 58].forEach(r => { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); });
  for (let i = 0; i < 3; i++) {
    g.save(); g.translate(cx, cy); g.rotate(i * Math.PI * 2 / 3);
    g.fillStyle = '#c6cfd8'; g.beginPath(); g.ellipse(0, -60, 33, 56, 0, 0, 7); g.fill();
    g.restore();
  }
  g.fillStyle = '#5d6672'; g.beginPath(); g.arc(cx, cy, 21, 0, 7); g.fill();
});
const FAN = {x: KX + 0.06, z: -2.34};
box(0.36, 0.05, 0.36, M.dark, [FAN.x, 0.03, FAN.z], 0.02);
add(new THREE.CylinderGeometry(0.030, 0.030, 1.85, 14), M.dark, [FAN.x, 0.96, FAN.z]);
const fanHead = new THREE.Group(); fanHead.position.set(FAN.x, 1.92, FAN.z); fanHead.rotation.y = -0.55; scene.add(fanHead);
const fanDisc = new THREE.Mesh(new THREE.CircleGeometry(0.22, 40),
  new THREE.MeshLambertMaterial({map: fanTex, transparent: true, side: THREE.DoubleSide}));
fanHead.add(fanDisc);
const fanMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.10, 14), M.dark);
fanMotor.rotation.x = Math.PI / 2; fanMotor.position.z = -0.07; fanHead.add(fanMotor);
// a small sofa for the wife
const SOFA = {x: KX + 1.55, z: 0.15, top: 0.44};
box(1.20, 0.20, 0.58, paint({color: '#6b5f7a', roughness: 0.95}), [SOFA.x, SOFA.top - 0.10, SOFA.z], 0.03);
box(1.20, 0.46, 0.14, paint({color: '#6b5f7a', roughness: 0.95}), [SOFA.x, SOFA.top + 0.23, SOFA.z - 0.28], 0.03);
for (const sx of [-1, 1]) box(0.14, 0.30, 0.58, paint({color: '#6b5f7a', roughness: 0.95}), [SOFA.x + sx * 0.58, SOFA.top + 0.06, SOFA.z], 0.03);
contact(SOFA.x, 0.008, SOFA.z, 0.70, 0.40, 0.35);
// door frame on the right wall
box(0.10, 2.10, 0.10, M.wood, [KX + 3.00, 1.05, -1.20], 0.01);
box(0.10, 2.10, 0.10, M.wood, [KX + 3.00, 1.05, 0.20], 0.01);
box(0.10, 0.12, 1.50, M.wood, [KX + 3.00, 2.10, -0.50], 0.01);

// ---------------------------------------------------------------- SET KAMAR MANDI (x = 30)
const MX = 30;
add(new THREE.PlaneGeometry(4, 4), paint({map: tileTex, roughness: 0.4, clearcoat: 0.35}), [MX, 0, -0.2], [-Math.PI / 2, 0, 0], false);
box(4.2, 2.6, 0.16, M.tile, [MX, 1.30, -2.20], 0.01);
box(0.16, 2.6, 3.6, M.tile, [MX - 2.05, 1.30, -0.4], 0.01);
box(0.16, 2.6, 3.6, M.tile, [MX + 2.05, 1.30, -0.4], 0.01);
const SCALE = {x: MX - 0.30, z: -0.55};
box(0.42, 0.06, 0.36, paint({color: '#e8eaec', roughness: 0.5}), [SCALE.x, 0.03, SCALE.z], 0.02);
const scaleTex = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#dfe4e8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#b9c2c9'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
  g.fillStyle = '#222a33'; g.beginPath(); g.roundRect(40, 138, 176, 84, 12); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#8ef0c8'; g.font = '900 62px ' + F; g.fillText('82,4', 128, 182);
  g.strokeStyle = '#c94a3a'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 182); g.lineTo(176, 158); g.stroke();
  g.fillStyle = '#8a949c'; g.font = '900 26px ' + F; g.fillText('kg', 128, 106);
});
add(new THREE.PlaneGeometry(0.86, 0.62), paint({color: '#4a5a60', roughness: 0.95}), [SCALE.x, 0.004, SCALE.z], [-Math.PI / 2, 0, 0], false);
add(new THREE.PlaneGeometry(0.34, 0.28), new THREE.MeshBasicMaterial({map: scaleTex, toneMapped: false}),
  [SCALE.x, 0.062, SCALE.z], [-Math.PI / 2, 0, 0], false);

// ---------------------------------------------------------------- SET RUANG (x = 60) — siang
const RX = 60;
add(new THREE.PlaneGeometry(5.4, 5.4), paint({map: tileTex, roughness: 0.55}), [RX, 0, -0.4], [-Math.PI / 2, 0, 0], false);
box(5.4, 2.9, 0.2, M.wall, [RX, 1.45, -2.40], 0.01);
box(0.2, 2.9, 4.6, M.wall, [RX - 2.7, 1.45, -0.3], 0.01);
box(0.2, 2.9, 4.6, M.wall, [RX + 2.7, 1.45, -0.3], 0.01);
box(1.30, 0.70, 0.06, new THREE.MeshBasicMaterial({color: '#dfeaf2', toneMapped: false}), [RX - 1.40, 1.75, -2.28], 0.01);
const RS = {x: RX + 0.20, z: -1.10, top: 0.44};
const TT = 0.74;
box(1.12, 0.06, 0.64, M.wood, [RS.x - 0.05, TT, RS.z + 0.64], 0.02);
for (const [dx, dz] of [[-0.48, -0.26], [0.48, -0.26], [-0.48, 0.26], [0.48, 0.26]])
  box(0.06, TT, 0.06, M.wood, [RS.x - 0.05 + dx, TT / 2, RS.z + 0.64 + dz], 0.006);
add(new THREE.CylinderGeometry(0.045, 0.038, 0.10, 16), paint({color: '#f0efe8', roughness: 0.6}),
  [RS.x + 0.24, TT + 0.08, RS.z + 0.66], [0, 0, 0], false);
box(1.40, 0.22, 0.62, paint({color: '#7a6a5a', roughness: 0.95}), [RS.x, RS.top - 0.11, RS.z], 0.03);
box(1.40, 0.50, 0.16, paint({color: '#7a6a5a', roughness: 0.95}), [RS.x, RS.top + 0.25, RS.z - 0.30], 0.03);
const RT = {x: RX + 0.20, z: -0.30, top: 0.40};
box(0.80, 0.05, 0.44, M.wood, [RT.x, RT.top, RT.z], 0.02);
for (const dx of [-0.32, 0.32]) box(0.06, RT.top, 0.06, M.wood, [RT.x + dx, RT.top / 2, RT.z], 0.006);
const CUP = {x: RT.x + 0.16, z: RT.z + 0.02};
add(new THREE.CylinderGeometry(0.040, 0.034, 0.085, 16), paint({color: '#f2ece0', roughness: 0.7}), [CUP.x, RT.top + 0.045, CUP.z]);
box(0.60, 0.34, 0.05, paint({color: '#20242c', roughness: 0.5}), [RX - 0.60, 1.30, -2.30], 0.01);

// ---------------------------------------------------------------- SET KLINIK (x = 90)
const CX = 90;
const DESK = {x: CX - 0.20, z: -0.60, top: 0.76};
add(new THREE.PlaneGeometry(6, 6), paint({map: tileTex, roughness: 0.5}), [CX, 0, -0.3], [-Math.PI / 2, 0, 0], false);
box(6.0, 2.9, 0.2, paint({color: '#eef0ea', roughness: 0.9}), [CX, 1.45, -2.30], 0.01);
box(0.2, 2.9, 4.6, paint({color: '#eef0ea', roughness: 0.9}), [CX - 3.0, 1.45, -0.10], 0.01);
box(0.2, 2.9, 4.6, paint({color: '#eef0ea', roughness: 0.9}), [CX + 3.0, 1.45, -0.10], 0.01);
box(1.60, 0.06, 0.80, paint({color: '#f4f2ea', roughness: 0.6}), [DESK.x, DESK.top, DESK.z], 0.02);
for (const dx of [-0.70, 0.70]) box(0.07, DESK.top, 0.07, M.metal, [DESK.x + dx, DESK.top / 2, DESK.z - 0.30], 0.006);
for (const dx of [-0.70, 0.70]) box(0.07, DESK.top, 0.07, M.metal, [DESK.x + dx, DESK.top / 2, DESK.z + 0.30], 0.006);


// ---------------------------------------------------------------- SET WARUNG (x = 120) — malam, lampu gantung
const WX = 120;
const WT = {x: WX, z: -0.60, top: 0.74};
const earthTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#6b5a45'; g.fillRect(0, 0, w, h);
  L.brush(g, w, h, '#7d6a52', 70, 90, 0.3); L.brush(g, w, h, '#54462f', 50, 70, 0.25);
  for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#5d4c38' : '#73604a'; g.globalAlpha = 0.5;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 8 + rnd() * 26, 5 + rnd() * 14, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}, [3, 3]);
const bambooTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#c9a86a'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 42) { g.fillStyle = (x / 42) % 2 ? '#d6b877' : '#c19f61'; g.fillRect(x, 0, 40, h);
    g.strokeStyle = '#9a7c47'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let i = 0; i < 26; i++) { g.strokeStyle = 'rgba(120,96,58,0.5)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, i * 20 + rnd() * 8); g.lineTo(w, i * 20 + rnd() * 8); g.stroke(); }
}, [4, 2]);
const warungSign = tex(512, 256, (g, w, h) => {
  g.fillStyle = '#2e4a3a'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#e8dcc0'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = '#f4ecd8'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 92px ' + F; g.fillText('WARUNG', 256, 108);
  g.font = '900 40px ' + F; g.fillStyle = '#cfe3c9'; g.fillText('BUKA SAMPAI MALAM', 256, 188);
});
add(new THREE.PlaneGeometry(6.4, 6.4), paint({map: earthTex, roughness: 0.95}), [WX, 0, -0.4], [-Math.PI / 2, 0, 0], false);
box(6.4, 2.7, 0.2, paint({map: bambooTex, roughness: 0.9}), [WX, 1.35, -2.55], 0.01);
box(0.2, 2.7, 5.0, paint({map: bambooTex, roughness: 0.9}), [WX - 3.1, 1.35, -0.4], 0.01);
box(0.2, 2.7, 5.0, paint({map: bambooTex, roughness: 0.9}), [WX + 3.1, 1.35, -0.4], 0.01);
box(6.6, 0.12, 5.2, paint({color: '#3a2d20', roughness: 0.9}), [WX, 2.76, -0.4], 0.01);
// roof beams
for (const bz of [-1.9, -1.1, -0.3, 0.5]) box(6.4, 0.10, 0.10, paint({color: '#4a3a26', roughness: 0.9}), [WX, 2.62, bz], 0.006);
// the sign over the back wall
add(new THREE.PlaneGeometry(1.30, 0.65), new THREE.MeshLambertMaterial({map: warungSign}), [WX + 1.45, 1.95, -2.44], [0, 0, 0], false);
// hanging bulb with a cone shade
const bulb = add(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({color: '#ffe4b0', toneMapped: false}), [WX - 0.72, 2.02, -1.05]);
add(new THREE.ConeGeometry(0.30, 0.22, 20, 1, true), paint({color: '#2f6b52', roughness: 0.7, side: THREE.DoubleSide}), [WX - 0.72, 2.14, -1.05]);
add(new THREE.CylinderGeometry(0.008, 0.008, 0.56, 6), paint({color: '#20242c'}), [WX - 0.72, 2.56, -1.05]);
// shelf with bottles, back wall
box(1.9, 0.05, 0.28, M.wood, [WX - 1.35, 1.55, -2.40], 0.01);
box(1.9, 0.05, 0.28, M.wood, [WX - 1.35, 1.05, -2.40], 0.01);
for (const [bx, by, col] of [[-1.95, 1.66, '#7fae7a'], [-1.70, 1.64, '#c98b5e'], [-1.45, 1.66, '#8fa9c9'], [-1.18, 1.65, '#c9a24f'],
                             [-1.90, 1.16, '#a86f5a'], [-1.62, 1.17, '#6f9a8a'], [-1.32, 1.15, '#b9a06a'], [-1.05, 1.17, '#8a7fae']]) {
  add(new THREE.CylinderGeometry(0.048, 0.042, 0.20, 12), paint({color: col, roughness: 0.5, transparent: true, opacity: 0.85}), [WX + bx, by + 0.10, -2.40]);
}
// the table
box(1.34, 0.07, 0.84, M.wood, [WT.x, WT.top, WT.z], 0.02);
for (const [dx, dz] of [[-0.58, -0.34], [0.58, -0.34], [-0.58, 0.34], [0.58, 0.34]])
  box(0.08, WT.top, 0.08, M.wood, [WT.x + dx, WT.top / 2, WT.z + dz], 0.006);
// two benches
for (const bz of [0.24, -1.34]) {
  box(1.30, 0.08, 0.34, M.wood, [WT.x, 0.46, bz], 0.02);
  for (const dx of [-0.52, 0.52]) box(0.07, 0.46, 0.30, M.wood, [WT.x + dx, 0.23, bz], 0.006);
}
contact(WT.x, 0.008, WT.z, 0.9, 0.9, 0.5);
// props on the table: an empty plate, a spoon, a blister of painkillers, a glass
const PLATE = {x: WT.x - 0.30, z: WT.z + 0.06};
const plateMesh = add(new THREE.CylinderGeometry(0.135, 0.125, 0.018, 32), paint({color: '#f4f1e8', roughness: 0.5}),
  [PLATE.x, WT.top + 0.05, PLATE.z], [0, 0, 0], false);
const SPOON = {x: PLATE.x + 0.10, y: WT.top + 0.10, z: PLATE.z + 0.02};
const spoonBowl = add(new THREE.CylinderGeometry(0.034, 0.030, 0.012, 18), M.metal, [SPOON.x, SPOON.y, SPOON.z], [0.25, 0, 0.15], false);
const spoonHandle = add(new THREE.BoxGeometry(0.020, 0.012, 0.15), M.metal, [SPOON.x - 0.03, SPOON.y + 0.02, SPOON.z + 0.08], [0.25, 0, 0.15], false);
const blisterTex = tex(256, 128, (g, w, h) => {
  g.fillStyle = '#d9dde2'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#b6bcc4'; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) {
    const cx = 28 + i * 50, cy = 36 + j * 56;
    g.fillStyle = '#eef1f4'; g.beginPath(); g.arc(cx, cy, 19, 0, 7); g.fill();
    g.strokeStyle = '#c3c9d1'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#f7f9fb'; g.beginPath(); g.arc(cx - 4, cy - 5, 11, 0, 7); g.fill();
  }
});
const BLIS = {x: WT.x + 0.34, z: WT.z + 0.14};
const blisterMesh = add(new THREE.BoxGeometry(0.22, 0.014, 0.11), new THREE.MeshLambertMaterial({map: blisterTex}),
  [BLIS.x, WT.top + 0.048, BLIS.z], [0, -0.35, 0], false);
const glassW = add(new THREE.CylinderGeometry(0.045, 0.038, 0.11, 18), M.glass, [WT.x + 0.52, WT.top + 0.09, WT.z - 0.18], [0, 0, 0], false);
const wHandTex = (kind) => tex(1024, 640, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const SK = '#d9a878', SKD = '#bf8a60', INK = '#8a5c3c';
  g.lineCap = 'round'; g.lineJoin = 'round';
  const rp = (x, y, ww, hh, r, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot);
    g.beginPath(); if (g.roundRect) g.roundRect(-ww / 2, -hh / 2, ww, hh, r); else g.rect(-ww / 2, -hh / 2, ww, hh); };
  const shape = (path, fill) => { path(); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = 13; g.stroke(); g.restore(); };
  const limb = (x1, y1, x2, y2, wd) => { g.strokeStyle = INK; g.lineWidth = wd + 26;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = SK; g.lineWidth = wd; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  if (kind === 'held') {
    limb(40, 700, 330, 450, 150);
    shape(() => rp(400, 430, 240, 200, 74), SK);
    for (let i = 0; i < 4; i++) shape(() => rp(548 + i * 4, 368 + i * 54, 156, 46, 23, -0.06), SK);
    shape(() => rp(450, 315, 150, 54, 27, -0.34), SK);
    g.strokeStyle = INK; g.lineWidth = 46; g.beginPath(); g.moveTo(420, 505); g.lineTo(950, 468); g.stroke();
    g.strokeStyle = '#b9bfc6'; g.lineWidth = 24; g.beginPath(); g.moveTo(420, 505); g.lineTo(950, 468); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 6;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(470 + i * 42, 428); g.lineTo(474 + i * 42, 472); g.stroke(); }
  } else {
    limb(1000, 700, 700, 450, 150);
    shape(() => rp(560, 440, 240, 195, 70), SK);
    shape(() => rp(372, 415, 250, 160, 60), SKD);
    for (let i = 0; i < 4; i++) shape(() => rp(440 + i * 4, 372 + i * 54, 196, 46, 23, 0.05), SK);
    shape(() => rp(520, 566, 156, 56, 28, 0.24), SK);
  }
});
const wHandHeld = add(new THREE.PlaneGeometry(0.54, 0.34),
  new THREE.MeshBasicMaterial({map: wHandTex('held'), transparent: true, toneMapped: false}),
  [WT.x - 0.17, WT.top + 0.22, WT.z + 0.17], [-0.52, 0.07, 0.02], false);
const wHandGrip = add(new THREE.PlaneGeometry(0.46, 0.29),
  new THREE.MeshBasicMaterial({map: wHandTex('grip'), transparent: true, toneMapped: false}),
  [WT.x + 0.11, WT.top + 0.23, WT.z + 0.19], [-0.52, -0.10, 0], false);
const wHands = (on) => { wHandHeld.visible = wHandGrip.visible = on; };
wHands(false);

// ---------------------------------------------------------------- SET LAMBUNG (x = 150) — the inside of a stomach, built from ribbed walls, not organic shapes
const LX = 150, LY = 1.25, LZ = -0.55, LR = 1.90;
const gutTex = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#8c3a3f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) {
    const x = i * (w / 30), wd = w / 30 + 1;
    const grd = g.createLinearGradient(x, 0, x + wd, 0);
    grd.addColorStop(0, '#5e1f26'); grd.addColorStop(0.30, '#a04a50'); grd.addColorStop(0.55, '#c47077');
    grd.addColorStop(0.80, '#8c3a41'); grd.addColorStop(1, '#511a21');
    g.fillStyle = grd; g.fillRect(x, 0, wd, h);
  }
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = 'rgba(255,214,206,' + (0.04 + rnd() * 0.10).toFixed(3) + ')';
    g.lineWidth = 1 + rnd() * 5; const x = rnd() * w;
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 26, h * 0.32, x - 24, h * 0.68, x + 12, h); g.stroke();
  }
  const vg = g.createLinearGradient(0, 0, 0, h);
  vg.addColorStop(0, 'rgba(34,6,10,0.62)'); vg.addColorStop(0.45, 'rgba(34,6,10,0)'); vg.addColorStop(1, 'rgba(34,6,10,0.68)');
  g.fillStyle = vg; g.fillRect(0, 0, w, h);
}, [3, 1]);
add(new THREE.CylinderGeometry(LR, LR * 0.94, 2.90, 48, 1, true),
  new THREE.MeshLambertMaterial({map: gutTex, side: THREE.BackSide}), [LX, LY, LZ], [0, 0, 0], false);
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2, fx = LX + Math.sin(a) * (LR - 0.05), fz = LZ + Math.cos(a) * (LR - 0.05);
  add(new THREE.CylinderGeometry(0.085, 0.085, 2.55, 10, 1, false),
    paint({color: i % 2 ? '#a84e55' : '#96434a', roughness: 0.75}), [fx, LY, fz], [0, 0, 0], false);
}
// acid pool on the floor of the chamber
const acidMat = paint({color: '#a8dfb4', roughness: 0.15, transparent: true, opacity: 0.72, emissive: '#3f7a52'});
add(new THREE.CylinderGeometry(LR * 0.93, LR * 0.93, 0.10, 40), acidMat, [LX, 0.07, LZ], [0, 0, 0], false);
// the protective mucus sheet, just inside the wall
const mucusTex = tex(512, 512, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, 'rgba(232,244,236,0.55)'); grd.addColorStop(0.5, 'rgba(206,232,214,0.30)');
  grd.addColorStop(1, 'rgba(232,244,236,0.55)');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) { g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2 + rnd() * 3;
    g.beginPath(); g.moveTo(0, i * 18); g.bezierCurveTo(w * 0.3, i * 18 + 10, w * 0.6, i * 18 - 10, w, i * 18); g.stroke(); }
}, [4, 2]);
const mucusMesh = add(new THREE.CylinderGeometry(LR * 0.90, LR * 0.90, 2.70, 48, 1, true),
  new THREE.MeshBasicMaterial({map: mucusTex, transparent: true, opacity: 0.5, side: THREE.BackSide, toneMapped: false}),
  [LX, LY, LZ], [0, 0, 0], false);
// the ulcer: a dark disc with a raised rim, on the far wall
const ULC = {x: LX + 0.16, y: 1.12, z: LZ - LR + 0.06};
add(new THREE.CircleGeometry(0.30, 44), new THREE.MeshBasicMaterial({color: '#4a161c', toneMapped: false}), [ULC.x, ULC.y, ULC.z], [0, 0, 0], false);
add(new THREE.TorusGeometry(0.30, 0.055, 12, 44), paint({color: '#c07076', roughness: 0.45}), [ULC.x, ULC.y, ULC.z + 0.006], [0, 0, 0], false);
const ulcerDeep = add(new THREE.CircleGeometry(0.17, 34), new THREE.MeshBasicMaterial({color: '#1d0709', toneMapped: false}), [ULC.x, ULC.y, ULC.z + 0.003], [0, 0, 0], false);
// the corkscrew bacterium (a helix of tube, geometric not organic)
const helixPts = [];
for (let i = 0; i <= 140; i++) { const u = i / 140, a = u * Math.PI * 2 * 5.2;
  helixPts.push(new THREE.Vector3(Math.cos(a) * 0.048, u * 0.34 - 0.17, Math.sin(a) * 0.048)); }
const BUG = {x: LX - 0.34, y: 1.16, z: LZ - LR + 0.30};
const bugMesh = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 140, 0.014, 8, false),
  paint({color: '#2f6f63', roughness: 0.55}), [BUG.x, BUG.y, BUG.z], [0, 0, 0.35], false);
const tails = [];
for (const [dx, dy] of [[-0.03, -0.20], [0.02, -0.21], [0.05, -0.19]]) {
  const tp = []; for (let i = 0; i <= 30; i++) { const u = i / 30;
    tp.push(new THREE.Vector3(dx + Math.sin(u * 7) * 0.035, dy - u * 0.14, Math.cos(u * 7) * 0.035)); }
  tails.push(add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tp), 30, 0.007, 6, false),
    paint({color: '#2f6f63', roughness: 0.55}), [BUG.x, BUG.y, BUG.z], [0, 0, 0.35], false));
}
// acid bubbles rising
const BUBBLES = [];
for (let i = 0; i < 14; i++) {
  const b = add(new THREE.SphereGeometry(0.022 + rnd() * 0.028, 10, 8), paint({color: '#d8f0dc', roughness: 0.2, transparent: true, opacity: 0.75}),
    [LX - 0.7 + rnd() * 1.4, 0.1 + rnd() * 1.6, LZ - 0.9 + rnd() * 1.4], [0, 0, 0], false);
  b.userData.ph = rnd() * 6.28; b.userData.sp = 0.18 + rnd() * 0.22; BUBBLES.push(b);
}
// the red pulse that stands in for chilli: a soft ring of colour, never a splash
const pulseTex = tex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const grd = g.createRadialGradient(128, 128, 6, 128, 128, 124);
  grd.addColorStop(0, 'rgba(255,120,90,0.85)'); grd.addColorStop(0.55, 'rgba(240,80,70,0.35)');
  grd.addColorStop(1, 'rgba(240,80,70,0)');
  g.fillStyle = grd; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
});
const pulseMesh = add(new THREE.PlaneGeometry(0.9, 0.9),
  new THREE.MeshBasicMaterial({map: pulseTex, transparent: true, opacity: 0, toneMapped: false, blending: THREE.AdditiveBlending}),
  [ULC.x, ULC.y, ULC.z + 0.10], [0, 0, 0], false);

// ---------------------------------------------------------------- SET LAB 1984 (x = 180) — the clinic redressed for 1984
const BX = 180;
const LABD = {x: BX, z: -0.55, top: 0.90};
add(new THREE.PlaneGeometry(5.6, 5.6), paint({map: tileTex, roughness: 0.45, clearcoat: 0.2}), [BX, 0, -0.35], [-Math.PI / 2, 0, 0], false);
box(5.6, 2.9, 0.2, paint({color: '#e6e6da', roughness: 0.9}), [BX, 1.45, -2.35], 0.01);
box(0.2, 2.9, 4.6, paint({color: '#e6e6da', roughness: 0.9}), [BX - 2.8, 1.45, -0.30], 0.01);
box(0.2, 2.9, 4.6, paint({color: '#e6e6da', roughness: 0.9}), [BX + 2.8, 1.45, -0.30], 0.01);
// bench
box(1.90, 0.07, 0.72, paint({color: '#cfd6cf', roughness: 0.5}), [LABD.x, LABD.top, LABD.z], 0.02);
for (const [dx, dz] of [[-0.82, -0.28], [0.82, -0.28], [-0.82, 0.28], [0.82, 0.28]])
  box(0.06, LABD.top, 0.06, M.metal, [LABD.x + dx, LABD.top / 2, LABD.z + dz], 0.004);
// the 1984 wall calendar
const cal1984 = tex(256, 320, (g, w, h) => {
  g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#b83a3a'; g.fillRect(0, 0, w, 92);
  g.fillStyle = '#f8f2e2'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 62px ' + F; g.fillText('1984', 128, 50);
  g.strokeStyle = '#8d8577'; g.lineWidth = 2;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
    const x = 18 + c * 32, y = 112 + r * 32;
    g.strokeRect(x, y, 30, 30);
    if ((r * 7 + c) % 11 === 3) { g.fillStyle = '#b83a3a'; g.fillRect(x + 6, y + 6, 18, 18); }
  }
  g.fillStyle = '#5c564a'; g.font = '900 20px ' + F; g.fillText('OKTOBER', 128, 300);
});
add(new THREE.PlaneGeometry(0.52, 0.65), new THREE.MeshLambertMaterial({map: cal1984}), [BX - 1.55, 1.90, -2.24], [0, 0, 0], false);
// lightbox with the endoscopy photo
const scopeTex = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#0d0f0c'; g.fillRect(0, 0, w, h);
  const grd = g.createRadialGradient(128, 128, 10, 128, 128, 118);
  grd.addColorStop(0, '#c9748a'); grd.addColorStop(0.55, '#8a4a62'); grd.addColorStop(1, '#241820');
  g.fillStyle = grd; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill();
  for (const [px, py, r] of [[96, 118, 17], [150, 132, 22], [118, 168, 13], [168, 96, 9]]) {
    g.fillStyle = 'rgba(196,52,52,0.85)'; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(240,180,180,0.6)'; g.lineWidth = 3; g.stroke();
  }
  g.strokeStyle = 'rgba(230,235,225,0.5)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(20, 236); g.lineTo(236, 236); g.stroke();
});
const lightbox = add(new THREE.BoxGeometry(0.62, 0.52, 0.06), paint({color: '#e9ece6', roughness: 0.6}), [BX + 1.30, 1.62, -2.28], [0, 0, 0], false);
const scopePhoto = add(new THREE.PlaneGeometry(0.40, 0.40), new THREE.MeshBasicMaterial({map: scopeTex, toneMapped: false}), [BX + 1.30, 1.64, -2.24], [0, 0, 0], false);
// a flask and a glass of cloudy broth
const FLASK = {x: LABD.x - 0.44, z: LABD.z - 0.06};
add(new THREE.SphereGeometry(0.115, 20, 16), M.glass, [FLASK.x, LABD.top + 0.14, FLASK.z], [0, 0, 0], false);
add(new THREE.CylinderGeometry(0.038, 0.045, 0.14, 16), M.glass, [FLASK.x, LABD.top + 0.28, FLASK.z], [0, 0, 0], false);
add(new THREE.SphereGeometry(0.098, 18, 14), paint({color: '#c9c98f', roughness: 0.35, transparent: true, opacity: 0.85}), [FLASK.x, LABD.top + 0.115, FLASK.z], [0, 0, 0], false);
const BROTH = {x: LABD.x + 0.18, z: LABD.z + 0.10};
const brothGlass = add(new THREE.CylinderGeometry(0.052, 0.044, 0.135, 20), M.glass, [BROTH.x, LABD.top + 0.075, BROTH.z], [0, 0, 0], false);
const brothFill = add(new THREE.CylinderGeometry(0.045, 0.039, 0.095, 20), paint({color: '#cfc793', roughness: 0.4, transparent: true, opacity: 0.9}), [BROTH.x, LABD.top + 0.058, BROTH.z], [0, 0, 0], false);
// the Nobel plaque and medal
const plaqueTex = tex(512, 256, (g, w, h) => {
  g.fillStyle = '#2b2a26'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d8b45a'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24);
  g.fillStyle = '#e8cf8a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 74px ' + F; g.fillText('NOBEL', 256, 96);
  g.font = '900 74px ' + F; g.fillText('2005', 256, 176);
});
add(new THREE.BoxGeometry(0.74, 0.38, 0.05), paint({color: '#2b2a26', roughness: 0.6}), [BX, 1.42, -1.72], [0, 0, 0], false);
add(new THREE.PlaneGeometry(0.72, 0.36), new THREE.MeshLambertMaterial({map: plaqueTex}), [BX, 1.42, -1.69], [0, 0, 0], false);
const medal = add(new THREE.CylinderGeometry(0.105, 0.105, 0.020, 32), paint({color: '#d8b45a', roughness: 0.35, metalness: 0.7}), [BX + 0.62, 1.02, -1.62], [Math.PI / 2, 0, 0], false);
add(new THREE.BoxGeometry(0.09, 0.16, 0.006), paint({color: '#8c2f3a', roughness: 0.8}), [BX + 0.62, 1.16, -1.62], [0, 0, 0], false);
// a chair and a coat stand so the room is not empty
box(0.44, 0.05, 0.44, M.wood, [BX - 1.15, 0.46, -0.20], 0.02);
for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]])
  box(0.05, 0.46, 0.05, M.wood, [BX - 1.15 + dx, 0.23, -0.20 + dz], 0.004);
box(0.42, 0.42, 0.05, M.wood, [BX - 1.15, 0.68, -0.40], 0.02);
contact(LABD.x, 0.008, LABD.z, 1.0, 0.8, 0.4);

// ---------------------------------------------------------------- lights
const rig = (sunPos, sunTarget, sunCol, hemiSky, hemiGround, hemiI, sunI, extra = []) => {
  const g = new THREE.Group();
  const hemi = new THREE.HemisphereLight(hemiSky, hemiGround, hemiI); g.add(hemi);
  const sun = new THREE.DirectionalLight(sunCol, sunI);
  sun.position.set(...sunPos); sun.target.position.set(...sunTarget); g.add(sun); g.add(sun.target);
  const fills = extra.map(([col, inten, pos, dist]) => {
    const l = new THREE.PointLight(col, inten, dist); l.position.set(...pos); g.add(l); return l;
  });
  scene.add(g); return {group: g, hemi, sun, fills};
};
const RIGS = {
  kamar: rig([KX + 1.2, 3.6, 1.6], [KX - 0.8, 0.8, -1.6], '#9db4de', '#56688f', '#333c52', 3.05, 1.10,
    [['#5f7bb8', 0.85, [KX + 1.75, 1.80, -2.30], 3.6],
     ['#ffe2b8', 1.05, [KX + 0.55, 2.45, -0.90], 5.2]]),
  mandi: rig([MX + 1.0, 3.4, 1.2], [MX - 0.3, 0.3, -0.6], '#eaf2ff', '#dfe8f2', '#7f8a90', 0.48, 0.34,
    [['#ffffff', 0.34, [MX - 0.4, 2.3, -0.4], 4.0]]),
  ruang: rig([RX + 2.4, 4.2, 2.8], [RX, 1.1, -1.2], '#ffe9c4', '#fff6e6', '#6f6455', 1.05, 1.45,
    [['#fff0d0', 1.1, [RX - 1.3, 1.9, -1.9], 5.0]]),
  klinik: rig([CX + 2.6, 4.4, 3.0], [CX, 1.2, -0.8], '#f2f6ff', '#f4f8ff', '#7d8478', 0.90, 0.78,
    [['#eaf2ff', 0.38, [CX - 1.5, 2.45, 0.10], 7.0]]),
  warung: rig([WX + 1.9, 3.1, 1.7], [WX, 1.0, -1.3], '#ffcf8a', '#ffe4c0', '#3a2a1e', 0.72, 0.95,
    [['#ffb066', 1.75, [WX - 0.72, 2.02, -1.05], 4.6],
     ['#ffd9a0', 0.55, [WX - 1.60, 1.70, -2.20], 3.4]]),
  lambung: rig([LX + 0.7, 3.4, 1.4], [LX, 1.10, -1.6], '#ffd0c4', '#ffe2d8', '#5a2428', 1.05, 0.85,
    [['#ffb49c', 1.35, [LX + 0.2, 2.30, -0.90], 5.2],
     ['#ff9f88', 0.60, [LX - 0.9, 1.20, -1.60], 3.6]]),
  lab: rig([BX + 1.7, 3.5, 1.5], [BX, 1.10, -1.2], '#e8f2ff', '#eef4ff', '#4a5258', 0.92, 0.90,
    [['#dfe9ff', 1.05, [BX - 0.55, 2.45, -1.05], 5.2],
     ['#ffffff', 0.55, [BX + 1.30, 1.65, -2.10], 3.0]]),
  pagi: rig([KX + 2.4, 4.6, 2.6], [KX - 0.7, 0.9, -1.6], '#fff2d6', '#eaf1ff', '#948c7c', 0.86, 0.80,
    [['#fff6e4', 0.55, [KX + 1.55, 2.30, -1.10], 6.5],
     ['#e8f0ff', 0.55, [KX - 1.40, 2.10, -2.20], 5.0]]),
};
const MOOD = {
  kamar: {sky: '#141a26', fog: '#1a2230', density: 0.022},
  mandi: {sky: '#dfe6ea', fog: '#e6ecef', density: 0.014},
  ruang: {sky: '#c8d4d0', fog: '#d6ded9', density: 0.012},
  klinik: {sky: '#c9d2cc', fog: '#d3dad4', density: 0.012},
  warung: {sky: '#1a1310', fog: '#241a12', density: 0.020},
  lambung: {sky: '#2a0d10', fog: '#3a1216', density: 0.016},
  lab: {sky: '#c6cfd4', fog: '#d4dde1', density: 0.013},
  pagi: {sky: '#cfdae6', fog: '#dae2ea', density: 0.010},
};
const useSet = (name) => {
  for (const k of Object.keys(RIGS)) {
    const on = k === name;
    RIGS[k].hemi.visible = on; RIGS[k].sun.visible = on; RIGS[k].fills.forEach(f => { f.visible = on; });
  }
  const m = MOOD[name] || MOOD.kamar;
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
  marshall: {seed: 137, hat: false, hair: '#3a2f28', top: '#f7f4ee', topShade: '#ccd2da', apron: null, buttons: true, zip: false, collar: '#e9edf2', holding: 'none'},
};
const DECO = {
  sari:  {skin: '#e8b98c', bun: '#3a2a20', glasses: true},
  yati:  {skin: '#d9a878', bun: '#33251c'},
  hasan: {skin: '#c99a6e'},
  bagas: {skin: '#d9a878', cap: '#2f6fb0'},
  ratna: {skin: '#e0b48c'},
  marshall: {skin: '#e0b48c', glasses: true},
};
const HEIGHT = {sari: 2.92, yati: 2.74, hasan: 2.84, bagas: 2.76, ratna: 2.64, marshall: 2.80};   // every one a different height, one pair of glasses in the cast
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

const clearStage = () => { for (const k of Object.keys(WHO)) { WHO[k].visible = false; FEET[k].visible = false; }
  for (const k of Object.keys(SLEEP_HEADS)) SLEEP_HEADS[k].visible = false;
  if (typeof NUM !== 'undefined') NUM.forEach(m => { m.visible = false; }); };

// ---------------------------------------------------------------- the sleepers: two billboards lowered behind the blanket, heads on pillows
const HEADZ = -1.95;
const MANX = BED.x - 0.34, WIFEX = BED.x + 0.36;
const pillowMan = box(0.80, 0.24, 0.50, paint({color: '#f8f5ea', roughness: 0.95}), [MANX, 0.655, HEADZ + 0.30], 0.09);
const pillowWife = box(0.80, 0.26, 0.50, paint({color: '#f8f5ea', roughness: 0.95}), [WIFEX, 0.700, HEADZ + 0.34], 0.09);
// blanket edge at the chins so the two sleepers read as lying under it, not sitting behind the bed
const chinBlanket = box(1.54, 0.32, 0.34, M.blanket, [BED.x, 0.50, HEADZ + 0.62], 0.12);
const mound = box(1.46, 0.22, 1.62, M.blanket, [BED.x, 0.58, -1.05], 0.10);
const moundFoot = box(1.42, 0.24, 0.44, M.blanket, [BED.x, 0.58, -0.30], 0.08);
const sideMound = box(1.06, 0.30, 1.50, M.blanket, [BED.x + 0.16, 0.66, -1.06], 0.10);
sideMound.visible = false;
const lapBlanket = box(1.34, 0.56, 0.52, M.blanket, [BED.x, 0.62, HEADZ + 0.70], 0.10);
lapBlanket.visible = false;
// a drawn hand (skin, fingers) for the wife's arm on his shoulder
const handTex = tex(320, 320, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#d9a878'; g.strokeStyle = '#8a5c3c'; g.lineWidth = 7;
  g.beginPath(); g.roundRect ? g.roundRect(60, 150, 190, 110, 42) : g.rect(60, 150, 190, 110); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) {
    const x = 76 + i * 44;
    g.beginPath(); g.roundRect ? g.roundRect(x, 78, 38, 110, 19) : g.rect(x, 78, 38, 110); g.fill(); g.stroke();
  }
  g.beginPath(); g.roundRect ? g.roundRect(36, 168, 60, 42, 20) : g.rect(36, 168, 60, 42); g.fill(); g.stroke();
});
const handMesh = add(new THREE.PlaneGeometry(0.30, 0.30), new THREE.MeshBasicMaterial({map: handTex, transparent: true, toneMapped: false}),
  [MANX + 0.46, 0.98, HEADZ + 0.62], [0, 0, -0.55], false);
handMesh.visible = false;

// ---------------------------------------------------------------- two side-profile heads drawn for this episode (the kit's figures only stand)
// The parent asked for these by name: a head lying on a pillow is what says "tidur" without a word.
const INKC = '#43291c';
const sideHeadCanvas = (who) => {
  const c = document.createElement('canvas'); c.width = 760; c.height = 760;
  const g = c.getContext('2d');
  const man = who === 'hasan';
  const hair = man ? '#5b5b5b' : '#33251c';
  const skin = man ? '#c99a6e' : '#d9a878';
  const cloth = man ? '#7d6f8f' : '#4a6f7a';
  const cx = 330, cy = 356, rx = 226, ry = 218;
  const P = (dx, dy) => [cx + rx * dx, cy + ry * dy];
  const ink = (wd) => { g.strokeStyle = INKC; g.lineWidth = wd; g.lineCap = 'round'; g.lineJoin = 'round'; };
  // a closed Catmull-Rom loop through the key points, so the head is round instead of faceted
  const loop = (key, n = 12) => {
    const out = [], K = key.length;
    for (let i = 0; i < K; i++) {
      const p0 = key[(i - 1 + K) % K], p1 = key[i], p2 = key[(i + 1) % K], p3 = key[(i + 2) % K];
      for (let j = 0; j < n; j++) {
        const t = j / n, t2 = t * t, t3 = t2 * t;
        out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                  0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    return out;
  };
  const trace = (pts) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); };

  // shoulder and clothes under the jaw
  g.beginPath(); g.moveTo(cx - 128, cy + ry * 0.60); g.quadraticCurveTo(cx - 196, 760, cx - 216, 760);
  g.lineTo(cx + 300, 760); g.quadraticCurveTo(cx + 236, cy + ry * 0.94, cx + 84, cy + ry * 0.76); g.closePath();
  g.fillStyle = cloth; g.fill(); ink(15); g.stroke();
  // neck
  g.beginPath(); g.moveTo(cx - 40, cy + ry * 0.72); g.lineTo(cx + 92, cy + ry * 0.64);
  g.lineTo(cx + 100, cy + ry * 1.04); g.lineTo(cx - 36, cy + ry * 1.04); g.closePath();
  g.fillStyle = skin; g.fill(); ink(15); g.stroke();

  // the head in profile, nose to the right
  const head = loop(man ? [
    P(-0.98, 0.34), P(-1.01, -0.16), P(-0.86, -0.62), P(-0.44, -0.92), P(0.02, -1.00), P(0.44, -0.86),
    P(0.64, -0.58), P(0.70, -0.28), P(0.68, -0.10), P(0.84, 0.02), P(0.93, 0.13), P(0.85, 0.21),
    P(0.79, 0.25), P(0.84, 0.30), P(0.77, 0.34), P(0.85, 0.41), P(0.78, 0.56), P(0.62, 0.74),
    P(0.32, 0.89), P(-0.10, 0.94), P(-0.56, 0.82), P(-0.88, 0.62)
  ] : [
    // three-quarter toward the camera: rounded brow, a small nose, a soft chin. No beak.
    P(-0.98, 0.34), P(-1.01, -0.16), P(-0.86, -0.62), P(-0.44, -0.92), P(0.02, -1.00), P(0.44, -0.86),
    P(0.62, -0.62), P(0.70, -0.34), P(0.71, -0.16), P(0.79, -0.05), P(0.81, 0.05), P(0.74, 0.12),
    P(0.70, 0.18), P(0.73, 0.26), P(0.70, 0.40), P(0.60, 0.60), P(0.34, 0.80), P(-0.10, 0.92),
    P(-0.56, 0.82), P(-0.88, 0.62)
  ], 10);
  trace(head); g.fillStyle = '#f4f3f4'; g.fill();
  g.save(); trace(head); g.clip();
  const shade = g.createRadialGradient(cx - rx * 0.20, cy - ry * 0.36, rx * 0.22, cx, cy, rx * 1.10);
  shade.addColorStop(0, 'rgba(255,255,255,0)'); shade.addColorStop(0.60, 'rgba(206,198,222,0.14)'); shade.addColorStop(1, 'rgba(156,146,182,0.70)');
  g.fillStyle = shade; g.fillRect(0, 0, 760, 760);
  g.restore();
  trace(head); ink(15); g.stroke();

  // hair: a cap over the crown, a hairline that dips at the temple
  const cap = loop([
    P(-1.02, 0.10), P(-1.02, -0.34), P(-0.72, -0.80), P(-0.20, -1.00), P(0.28, -0.94), P(0.56, -0.72),
    P(0.40, -0.54), P(0.10, -0.60), P(-0.30, -0.56), P(-0.66, -0.26)
  ], 10);
  trace(cap); g.fillStyle = hair; g.fill(); ink(15); g.stroke();
  g.save(); trace(cap); g.clip();
  for (const [a0, a1, wd] of [[-0.92, -0.28, 14], [-0.62, -0.10, 9]]) {
    g.beginPath(); g.moveTo(cx + rx * a0, cy - ry * 0.58);
    g.quadraticCurveTo(cx + rx * (a0 + 0.42), cy - ry * 0.98, cx + rx * a1, cy - ry * 0.76);
    g.strokeStyle = 'rgba(255,232,205,0.20)'; g.lineWidth = wd; g.lineCap = 'round'; g.stroke();
  }
  g.restore();
  if (man) {

  } else {
    g.beginPath(); g.arc(cx - rx * 0.42, cy - ry * 1.04, rx * 0.32, 0, 7); g.fillStyle = hair; g.fill(); ink(15); g.stroke();
    g.beginPath(); g.moveTo(cx - rx * 0.70, cy - ry * 0.84);
    g.quadraticCurveTo(cx - rx * 0.42, cy - ry * 1.14, cx - rx * 0.14, cy - ry * 0.88);
    g.strokeStyle = 'rgba(255,232,205,0.22)'; g.lineWidth = 10; g.stroke();
  }

  // brow
  if (man) {
    g.beginPath(); g.moveTo(cx + rx * 0.26, cy - ry * 0.28);
    g.quadraticCurveTo(cx + rx * 0.44, cy - ry * 0.36, cx + rx * 0.64, cy - ry * 0.28); ink(17); g.stroke();
    g.beginPath(); g.moveTo(cx + rx * 0.32, cy + ry * 0.00);
    g.quadraticCurveTo(cx + rx * 0.48, cy + ry * 0.10, cx + rx * 0.64, cy - ry * 0.01); ink(16); g.stroke();
    g.beginPath(); g.moveTo(cx + rx * 0.64, cy - ry * 0.01); g.lineTo(cx + rx * 0.70, cy + ry * 0.04); ink(11); g.stroke();
    g.beginPath(); g.ellipse(cx + rx * 0.805, cy + ry * 0.325, rx * 0.062, ry * 0.052, 0.2, 0, 7);
    g.fillStyle = '#3a2420'; g.fill(); ink(10); g.stroke();
    g.beginPath(); g.arc(cx + rx * 0.88, cy + ry * 0.215, rx * 0.026, 0, 7); g.fillStyle = '#3a2420'; g.fill();
  } else {
    // two eyes on a face turned three-quarters to the camera: near eye larger, far eye smaller
    for (const [ex, ey, ex2, ey2] of [[0.16, 0.03, 0.072, 0.100], [0.500, 0.05, 0.052, 0.072]]) {
      g.beginPath(); g.ellipse(cx + rx * ex, cy + ry * ey, rx * ex2, ry * ey2, -0.06, 0, 7);
      g.fillStyle = '#2b2118'; g.fill();
      g.beginPath(); g.moveTo(cx + rx * (ex - ex2 * 1.7), cy + ry * (ey - ey2 * 0.70));
      g.quadraticCurveTo(cx + rx * ex, cy + ry * (ey - ey2 * 1.55), cx + rx * (ex + ex2 * 1.7), cy + ry * (ey - ey2 * 0.60));
      ink(13); g.stroke();
    }
    // brows over both eyes
    g.beginPath(); g.moveTo(cx + rx * 0.07, cy - ry * 0.23);
    g.quadraticCurveTo(cx + rx * 0.20, cy - ry * 0.30, cx + rx * 0.34, cy - ry * 0.22); ink(14); g.stroke();
    g.beginPath(); g.moveTo(cx + rx * 0.43, cy - ry * 0.15);
    g.quadraticCurveTo(cx + rx * 0.53, cy - ry * 0.21, cx + rx * 0.62, cy - ry * 0.14); ink(13); g.stroke();
    // nose: a short soft line, not a silhouette
    g.beginPath(); g.moveTo(cx + rx * 0.47, cy + ry * 0.05);
    g.quadraticCurveTo(cx + rx * 0.54, cy + ry * 0.16, cx + rx * 0.43, cy + ry * 0.20); ink(14); g.stroke();
    // mouth closed
    g.beginPath(); g.moveTo(cx + rx * 0.16, cy + ry * 0.37);
    g.quadraticCurveTo(cx + rx * 0.32, cy + ry * 0.42, cx + rx * 0.48, cy + ry * 0.35); ink(14); g.stroke();
  }
  return c;
};
const sideHeadTex = (who) => { const k = 'side-' + who; if (!sideCache.has(k)) sideCache.set(k, sideHeadCanvas(who)); return sideCache.get(k); };
const sideCache = new Map();
const SLEEP_HEADS = {};
const sideHead = (who, x, z, cy) => {
  const c = sideHeadTex(who), H = 1.75;
  const hgt = H * c.height / 2000;                 // the sprite's real height in metres
  const headOff = (0.532 - 0.5) * hgt;             // the drawn head's centre sits this far above the sprite's centre
  let m = SLEEP_HEADS[who];
  if (!m) { m = L.person(c, [x, cy - headOff, z], H, 0.20); SLEEP_HEADS[who] = m; }
  m.visible = true;
  m.position.set(x, cy - headOff, z);              // cy is the height of the head's centre
  return m;
};
const faceCam = (m) => { m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z); };

const SLEEP = {x: BED.x, headZ: HEADZ};
const manIn = (face = 'tired') => { const m = person('hasan', MANX, HEADZ - 0.16, face); m.position.y = HEIGHT.hasan / 2 - 0.30; return m; };
const wifeIn = (face = 'down') => { const m = person('yati', WIFEX, HEADZ - 0.16, face); m.position.y = HEIGHT.yati / 2 - 0.30; return m; };
const hugPillow = box(0.46, 0.14, 0.30, paint({color: '#f8f5ea', roughness: 0.95}), [WIFEX + 0.10, 1.02, HEADZ + 0.30], 0.06);
hugPillow.visible = false;

// ---------------------------------------------------------------- cameras
const drift = (t, a) => Math.sin(t * a) * 0.005;
let lastLook = [0, 1, 0];
const cam = (pos, look, t = 0, a = 1.8) => {
  camera.position.set(pos[0], pos[1] + drift(t, a), pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  lastLook = look;
};
const shot = (pos, look, t, k, a = 1.9) => cam(mix(pos, [pos[0], pos[1] - 0.02, pos[2] - 0.12], smooth(k)), look, t, a);

// ---------------------------------------------------------------- cards
const cardCanvas = (draw) => { const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  g.fillStyle = '#1f2340'; g.fillRect(0, 0, 512, 640);
  L.brush(g, 512, 640, '#2a3055', 26, 80, 0.35);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.save(); g.scale(1, 0.76); draw(g); g.restore();
  return c;
};
const CARD = {
  tukak: L.texture(cardCanvas(g => {
    g.fillStyle = '#8d93b0'; g.font = `900 40px ${F}`; g.fillText('TUKAK', 256, 120);
    g.fillStyle = '#f2ece0'; g.font = `900 60px ${F}`; g.fillText('LUKA TERBUKA', 256, 226);
    g.fillStyle = '#2ec4b6'; g.font = `900 44px ${F}`; g.fillText('DI DINDING LAMBUNG', 256, 316);
    g.fillStyle = '#f2ece0'; g.font = `900 38px ${F}`; g.fillText('atau usus dua belas jari', 256, 400);
    g.fillStyle = '#8d93b0'; g.font = `900 26px ${F}`; g.fillText('NIDDK', 256, 560);
  })),
  miliar: L.texture(cardCanvas(g => {
    g.fillStyle = '#f2ece0'; g.font = `900 132px ${F}`; g.fillText('4,4', 256, 140);
    g.fillStyle = '#2ec4b6'; g.font = `900 56px ${F}`; g.fillText('miliar orang', 256, 250);
    g.fillStyle = '#f2ece0'; g.font = `900 38px ${F}`; g.fillText('membawa H. pylori', 256, 336);
    g.fillStyle = '#8d93b0'; g.font = `900 26px ${F}`; g.fillText('GASTROENTEROLOGY, 2017', 256, 560);
  })),
  risiko: L.texture(cardCanvas(g => {
    g.fillStyle = '#f2ece0'; g.font = `900 126px ${F}`; g.fillText('4-5', 256, 140);
    g.fillStyle = '#2ec4b6'; g.font = `900 50px ${F}`; g.fillText('kali lebih tinggi', 256, 248);
    g.fillStyle = '#f2ece0'; g.font = `900 36px ${F}`; g.fillText('pada pemakai NSAID rutin', 256, 336);
    g.fillStyle = '#8d93b0'; g.font = `900 24px ${F}`; g.fillText('ARTHRITIS RES. & THERAPY, 2013', 256, 560);
  })),
};
const cardMesh = add(new THREE.PlaneGeometry(0.62, 0.775), new THREE.MeshBasicMaterial({map: CARD.aha, toneMapped: false}),
  [CX + 1.10, 1.62, -0.70], [0, 0, 0], false);
const cardBack = box(0.66, 0.82, 0.04, paint({color: '#1b1f3a', roughness: 0.95}), [CX + 1.10, 1.62, -0.73], 0.008);
const cardLegs = [];
for (const lx of [-0.26, 0.26]) cardLegs.push(box(0.032, 1.30, 0.032, paint({color: '#2a2f4e', roughness: 0.9}), [CX + 1.10 + lx, 0.65, -0.71], 0.004));
const prog = (a, b, t) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const CARD_D = {near: 1.50, far: 1.66, camY: 1.86, lookY: 1.58};
const cardPush = (t, a, b) => cardCam(t, CARD_D.far - (CARD_D.far - CARD_D.near) * prog(a, b, t));
const cardCam = (t, d = CARD_D.near) => cam([CX + 1.10, CARD_D.camY, -0.70 + d], [CX + 1.10, CARD_D.lookY, -0.70], t, 1.1);
const numTex = (n) => tex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#f6efe0'; g.font = '900 210px ' + F; g.fillText(n, 128, 138);
});
const NUM = [1, 2, 3].map(n => add(new THREE.PlaneGeometry(0.34, 0.34),
  new THREE.MeshBasicMaterial({map: numTex(n), transparent: true, toneMapped: false}),
  [BED.x - 0.62 + 0.62 * (n - 1), 1.62 + (n === 2 ? 0.10 : 0), -1.62 - 0.08 * (n - 1)], [0, 0, 0], false));
NUM.forEach(m => { m.visible = false; });
const showNums = (n) => { NUM.forEach((m, i) => { m.visible = i < n; }); };
const showCard = (key) => { cardMesh.material.map = CARD[key]; cardMesh.material.needsUpdate = true;
  cardMesh.visible = cardBack.visible = true; cardLegs.forEach(l => { l.visible = true; }); };
const hideCard = () => { cardMesh.visible = cardBack.visible = false; cardLegs.forEach(l => { l.visible = false; }); };

// ---------------------------------------------------------------- stages
const stage = {};
const nightFill = new THREE.PointLight('#ffd6a2', 1.25, 4.2);
nightFill.position.set(KX + 0.30, 1.95, -1.10); nightFill.visible = false; scene.add(nightFill);
const run = (key, t, k) => { nightFill.visible = false; const f = stage[key]; if (f) f(t, k); else { useSet('warung'); clearStage(); cam([WX + 1.2, 1.4, 1.8], [WX, 1.0, -0.8], t, 1.6); } };
const SPOON_AT = [WX - 0.10, 1.02, 0.26];
const seat = (who, x, z, face, pose) => { const m = person(who, x, z, face, pose); m.position.y = HEIGHT[who] / 2 - 0.32; return m; };
const spoonTo = (x, y, z) => {
  spoonBowl.position.set(x, y, z); spoonBowl.rotation.set(0.25, 0, 0.15);
  spoonHandle.position.set(x - 0.03, y + 0.02, z + 0.08); spoonHandle.rotation.set(0.25, 0, 0.15);
};
const hideWarungProps = () => { plateMesh.visible = spoonBowl.visible = spoonHandle.visible = blisterMesh.visible = glassW.visible = false; };
const showWarungProps = () => { plateMesh.visible = spoonBowl.visible = spoonHandle.visible = blisterMesh.visible = glassW.visible = true; };
const pulse = (on, a = 0) => { pulseMesh.visible = on; pulseMesh.material.opacity = a; };
const bugs = (on) => { bugMesh.visible = on; tails.forEach(t => { t.visible = on; }); };

// 1 frame nol: warung, dua tangan di meja, sendok berhenti
stage.P1 = (t, k) => { useSet('warung'); clearStage(); hideCard(); showWarungProps(); bugs(false); pulse(false);
  seat('hasan', WX - 0.44, 0.30, 'tired');
  seat('bagas', WX + 0.30, 0.26, 'angry');
  wHands(true); spoonTo(SPOON_AT[0], SPOON_AT[1], SPOON_AT[2]);
  cam([WX + 0.42, 1.86, 2.85], [WX - 0.04, 1.02, -0.85], t, 1.5); };
// 2 close: pergelangan ditahan, blister diangkat
stage.P2 = (t, k) => { useSet('warung'); clearStage(); hideCard(); showWarungProps(); bugs(false); pulse(false);
  wHands(true); spoonTo(SPOON_AT[0], SPOON_AT[1], SPOON_AT[2]);
  blisterMesh.position.set(WX + 0.16, WT.top + 0.14 + 0.10 * k, WT.z + 0.30);
  blisterMesh.rotation.set(-0.9, -0.45, 0.12);
  cam([WX + 0.04, 1.16, 0.94], [WX - 0.04, 0.98, 0.14], t, 1.6); };
// 3 medium: dua wajah, blister di tangan
stage.P3 = (t, k) => { useSet('warung'); clearStage(); hideCard(); showWarungProps(); bugs(false); pulse(false);
  seat('hasan', WX - 0.44, 0.30, 'tired');
  seat('bagas', WX + 0.30, 0.26, 'angry');
  wHands(true); spoonTo(SPOON_AT[0], SPOON_AT[1], SPOON_AT[2]);
  blisterMesh.position.set(WX + 0.02, 1.06, 0.30); blisterMesh.rotation.set(-0.6, -0.35, 0.1);
  cam([WX + 0.30, 1.62, 1.72], [WX - 0.10, 1.10, -0.55], t, 1.5); };
// 4 medium close: sendok di piring, blister di sebelahnya
stage.P4 = (t, k) => { useSet('warung'); clearStage(); hideCard(); showWarungProps(); bugs(false); pulse(false); wHands(false);
  spoonTo(PLATE.x + 0.02, WT.top + 0.06, PLATE.z + 0.02);
  blisterMesh.position.set(BLIS.x, WT.top + 0.048, BLIS.z); blisterMesh.rotation.set(0, -0.35, 0);
  cam([WX + 0.06, 1.06, 0.88], [WX + 0.02, 0.80, -0.52], t, 1.5); };
// 5 wide lambung
stage.P5 = (t, k) => { useSet('lambung'); clearStage(); hideCard(); hideWarungProps(); bugs(false); pulse(false);
  BUBBLES.forEach(b => { b.position.y = 0.12 + ((t * b.userData.sp + b.userData.ph) % 1.7); });
  cam([LX + 0.02, 0.98, LZ + 1.02], [LX - 0.06, 1.34, LZ - 1.85], t, 1.4); };
// 6 close lendir
stage.P6 = (t, k) => { useSet('lambung'); clearStage(); hideCard(); hideWarungProps(); bugs(false); pulse(false);
  BUBBLES.forEach(b => { b.position.y = 0.10 + ((t * b.userData.sp + b.userData.ph) % 1.7); });
  cam([LX + 0.18, 0.86, LZ + 0.30], [LX + 0.10, 1.30, LZ - 1.85], t, 1.35); };
// 7 medium: lendir jebol
stage.P7 = (t, k) => { useSet('lambung'); clearStage(); hideCard(); hideWarungProps(); bugs(false); pulse(false);
  mucusMesh.material.opacity = 0.5 - 0.18 * Math.min(1, Math.max(0, (t % 4) / 2));
  cam([LX - 0.28, 1.18, LZ + 0.20], [ULC.x, ULC.y, LZ - 1.85], t, 1.4); };
// 8 kartu tukak
stage.P8 = (t, k) => { useSet('klinik'); clearStage(); hideWarungProps(); bugs(false); pulse(false); showCard('tukak'); cardCam(t); };
// 9 Sari medium close
stage.P9 = (t, k) => { useSet('klinik'); clearStage(); hideCard(); hideWarungProps(); bugs(false); pulse(false);
  person('sari', CX + 0.52, 0.55, 'smirk');
  cam([CX + 0.48, 1.58, 3.95], [CX + 0.52, 1.34, 0.55], t, 1.9); };
// 10 close bakteri
stage.P10 = (t, k) => { useSet('lambung'); clearStage(); hideCard(); hideWarungProps(); bugs(true); pulse(false);
  mucusMesh.material.opacity = 0.5;
  bugMesh.rotation.y = t * 2.2; bugMesh.rotation.z = 0.35;
  tails.forEach((m, i) => { m.rotation.y = t * 2.2 + i * 0.3; });
  cam([BUG.x + 0.20, BUG.y + 0.04, LZ - 0.55], [BUG.x, BUG.y, LZ - 1.90], t, 1.4); };
// 11 kartu 4,4 miliar
stage.P11 = (t, k) => { useSet('klinik'); clearStage(); hideWarungProps(); bugs(false); pulse(false); showCard('miliar'); cardPush(t, 0, 1); };
// 12 medium: dinding berluka
stage.P12 = (t, k) => { useSet('lambung'); clearStage(); hideCard(); hideWarungProps(); bugs(true); pulse(false);
  bugMesh.rotation.y = t * 0.8; tails.forEach(m => { m.rotation.y = t * 0.8; });
  cam([LX + 0.62, 1.16, LZ + 0.25], [ULC.x - 0.10, ULC.y, LZ - 1.85], t, 1.4); };
// 13 close blister di meja rumah
stage.P13 = (t, k) => { useSet('ruang'); clearStage(); hideCard(); hideWarungProps(); bugs(false); pulse(false); wHands(false);
  const m = person('hasan', RT.x - 0.62, RT.z + 0.34, 'down', {reachWorld: [RT.x + 0.02, RT.top + 0.06, RT.z + 0.04]});
  m.scale.set(0.86, 0.86, 1); m.position.y = (HEIGHT.hasan * 0.86) / 2 - 0.06; faceCam(m);
  blisterMesh.visible = true;
  blisterMesh.position.set(RT.x + 0.02, RT.top + 0.02, RT.z + 0.04); blisterMesh.rotation.set(-0.15, -0.2, 0);
  cam([RT.x + 0.14, 0.64, RT.z + 0.58], [RT.x + 0.02, 0.42, RT.z], t, 1.4); };
// 14 kartu risiko
stage.P14 = (t, k) => { useSet('klinik'); clearStage(); hideWarungProps(); bugs(false); pulse(false); showCard('risiko'); cardPush(t, 0, 1); };
// 15 kamar: duduk di tepi kasur jam dua pagi
stage.P15 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); hideWarungProps(); bugs(false); pulse(false);
  nightFill.visible = true; nightFill.intensity = 0.85; setWallClock(2, 10);
  mound.visible = chinBlanket.visible = true;
  const m = person('hasan', BED.x - 0.06, HEADZ + 0.44, 'tired'); m.scale.set(0.72, 0.72, 1);
  m.position.y = 0.34 + (HEIGHT.hasan * 0.72) / 2; lapBlanket.visible = true; faceCam(m);
  cam([0.34, 1.42, 0.38], [-0.74, 1.14, -1.46], t, 1.4); };
// 16 close denyut merah
stage.P16 = (t, k) => { useSet('lambung'); clearStage(); hideCard(); hideWarungProps(); bugs(false);
  const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.4));
  pulse(true, a); pulseMesh.scale.setScalar(0.85 + 0.18 * Math.sin(t * 2.4));
  cam([ULC.x + 0.08, ULC.y + 0.03, LZ - 0.62], [ULC.x, ULC.y, LZ - 1.95], t, 1.5); };
// 17 warung: meringis, sendok di tangan
stage.P17 = (t, k) => { useSet('warung'); clearStage(); hideCard(); showWarungProps(); bugs(false); pulse(false); wHands(false);
  seat('hasan', WX - 0.44, 0.30, 'angry');
  seat('bagas', WX + 0.30, 0.26, 'down');
  spoonTo(SPOON_AT[0], SPOON_AT[1], SPOON_AT[2]);
  blisterMesh.position.set(BLIS.x, WT.top + 0.048, BLIS.z); blisterMesh.rotation.set(0, -0.35, 0);
  cam([WX + 0.34, 1.34, 1.05], [WX - 0.18, 1.02, -0.50], t, 1.5); };
// 18 lab: dokter mengangkat gelas
stage.P18 = (t, k) => { useSet('lab'); clearStage(); hideCard(); hideWarungProps(); bugs(false); pulse(false);
  brothGlass.position.set(BROTH.x, 1.34, BROTH.z); brothFill.position.set(BROTH.x, 1.325, BROTH.z);
  person('marshall', BX - 0.10, -0.55, 'smirk', {reachWorld: [BROTH.x, 1.34, BROTH.z]});
  cam([BX + 0.16, 1.46, 1.60], [BX - 0.06, 1.08, -0.62], t, 1.5); };
// 19 lab wide: dia sendirian, tidak ada yang melihat
stage.P19 = (t, k) => { useSet('lab'); clearStage(); hideCard(); hideWarungProps(); bugs(false); pulse(false);
  brothGlass.position.set(BROTH.x, 1.34, BROTH.z); brothFill.position.set(BROTH.x, 1.325, BROTH.z);
  person('marshall', BX - 0.75, -0.35, 'down', {reachWorld: [BROTH.x, 1.34, BROTH.z]});
  person('ratna', BX + 0.95, -1.05, 'smirk');
  person('yati', BX + 1.22, -0.92, 'smirk');
  person('bagas', BX + 1.10, -0.70, 'smirk');
  cam([BX + 1.30, 1.66, 2.05], [BX + 0.30, 1.02, -0.80], t, 1.5); };
// 20 lab: foto endoskopi
stage.P20 = (t, k) => { useSet('lab'); clearStage(); hideCard(); hideWarungProps(); bugs(false); pulse(false);
  person('marshall', BX + 0.95, -1.05, 'tired');
  cam([BX + 1.02, 1.56, -1.32], [BX + 1.30, 1.62, -2.26], t, 1.4); };
// 21 lab: plakat dan medali
stage.P21 = (t, k) => { useSet('lab'); clearStage(); hideCard(); hideWarungProps(); bugs(false); pulse(false);
  cam([BX + 0.30, 1.46, -0.55], [BX + 0.02, 1.34, -1.72], t, 1.3); };
// 22 klinik: Sari menunjuk blister
stage.P22 = (t, k) => { useSet('klinik'); clearStage(); hideCard(); hideWarungProps(); bugs(false); pulse(false);
  person('sari', CX + 0.30, -0.62, 'smirk');
  blisterMesh.visible = true;
  blisterMesh.position.set(DESK.x + 0.34, DESK.top + 0.03, DESK.z + 0.16); blisterMesh.rotation.set(-0.2, -0.2, 0);
  cam([CX + 0.42, 1.52, 1.10], [CX + 0.10, 1.16, -0.60], t, 1.6); };
// 23 klinik: pasien menyerahkan blister
stage.P23 = (t, k) => { useSet('klinik'); clearStage(); hideCard(); hideWarungProps(); bugs(false); pulse(false);
  person('sari', CX + 0.30, -0.62, 'down');
  const m = person('hasan', CX - 0.52, 0.30, 'tired', {reachWorld: [DESK.x + 0.26, DESK.top + 0.08, DESK.z + 0.22]});
  m.scale.set(0.84, 0.84, 1); m.position.y = (HEIGHT.hasan * 0.84) / 2 - 0.08; faceCam(m);
  blisterMesh.visible = true;
  blisterMesh.position.set(DESK.x + 0.30, DESK.top + 0.04, DESK.z + 0.18); blisterMesh.rotation.set(-0.2, -0.2, 0);
  cam([CX + 1.05, 1.44, 1.62], [CX - 0.05, 1.06, -0.40], t, 1.5); };
// 24 warung: meja, sendok, blister, tangan lepas
stage.P24 = (t, k) => { useSet('warung'); clearStage(); hideCard(); showWarungProps(); bugs(false); pulse(false); wHands(false);
  seat('bagas', WX + 0.72, 0.30, 'smirk');
  spoonTo(PLATE.x + 0.02, WT.top + 0.06, PLATE.z + 0.02);
  blisterMesh.position.set(BLIS.x, WT.top + 0.048, BLIS.z); blisterMesh.rotation.set(0, -0.35, 0);
  cam([WX + 0.10, 1.16, 0.86], [WX - 0.02, 0.80, -0.55], t, 1.4); };

// ---------------------------------------------------------------- lines
const LINES = [
  "Sendok sambal itu berhenti di tengah jalan, karena tangan temanmu menahannya.",
  "Jangan. Nanti lambungmu bolong.",
  "Di tangan yang satu lagi, dia masih memegang sesuatu yang dia minum tiap hari tanpa mikir.",
  "Dan benda itu jauh lebih berbahaya buat lambungnya daripada cabe.",
  "Di dalam lambung ada lapisan lendir yang melindungi dindingnya dari asamnya sendiri.",
  "Asam itu cukup kuat untuk merusak dinding perutmu sendiri, kalau tidak ada yang menahannya.",
  "Tukak terjadi waktu lapisan pelindung itu jebol di satu titik, dan asam mulai mencerna dinding di bawahnya.",
  "Hasilnya luka terbuka di dinding lambung. Itu yang disebut tukak.",
  "Yang paling sering menjebol lapisan itu cuma dua.",
  "Pertama, bakteri Helicobacter pylori. Bentuknya sekrup, dan dia berputar masuk ke dalam lendir.",
  "Sekitar empat miliar empat ratus juta orang di dunia membawa bakteri ini. Lebih dari separuh penduduk bumi.",
  "Sebagian besar tidak pernah merasa apa-apa, sampai lukanya terbentuk.",
  "Kedua, obat anti nyeri NSAID. Dijual bebas, dan sering diminta sendiri ke apotek.",
  "Orang yang minum NSAID rutin punya risiko tukak empat sampai lima kali lebih tinggi.",
  "Dan yang bikin dia berbahaya: lebih dari separuh yang sampai berdarah tidak pernah merasa sakit sebelumnya.",
  "Terus kalau pedas bukan penyebabnya, kenapa makan pedas bikin perih?",
  "Karena lukanya sudah ada. Pedas cuma menyentuh luka yang sudah terbuka.",
  "Tahun seribu sembilan ratus delapan puluh empat, seorang dokter Australia minum segelas biakan bakteri itu.",
  "Waktu itu tidak ada yang percaya bakteri bisa hidup di dalam asam lambung.",
  "Tiga hari kemudian dia mual. Hari kedelapan, endoskopi menunjukkan gastritis berat.",
  "Tahun dua ribu lima, dia dan Robin Warren dapat Nobel Kedokteran.",
  "Jadi kalau kamu minum obat nyeri rutin dan perutmu nyeri, itu yang perlu kamu bicarakan dengan dokter. Jangan setop obat dari dokter sendiri.",
  "Ini bukan diagnosis dari video. Kalau nyeri lambungmu menetap, periksa.",
  "Eh, kok bisa? Bisa. Yang bikin lambung bolong bukan cabe di sendokmu.",
];
const KEYS = ['P1','P2','P3','P4','P5','P6','P7','P8','P9','P10','P11','P12','P13','P14','P15','P16','P17','P18','P19','P20','P21','P22','P23','P24'];
const RATE = 2.95;
let ACC = 0.30;
const TIMING = LINES.map((l) => { const dur = Math.max(1.7, l.split(/\s+/).length / RATE); const a = ACC; ACC += dur; return [a, ACC]; });
const CAPTIONS = LINES.map((txt, i) => [TIMING[i][0], TIMING[i][1], txt]);
const SECONDS = TIMING[TIMING.length - 1][1] + 0.30;
const SHOT_AT = KEYS.map((k, i) => [k, CAPTIONS[i][0], CAPTIONS[i][1]]);
const SHOTS = SHOT_AT.map(([key, from, to]) => ({
  from, to,
  zoom: {start: 1.03, punches: [[from, 0.05]]},
  camera(t, k) { run(key, t, k); },
  focusOn() { return lastLook; },
}));
const CAPFIT = CAPTIONS.map(([a, b, tx]) => [a, b, tx, tx.length <= 36 ? 92 : Math.max(46, Math.round(92 * 36 / tx.length))]);
L.play({fade: 0, seconds: SECONDS, fps: 24, shots: SHOTS, captions: CAPFIT, world: () => {}});
console.log('scene-pedas22: ' + SHOTS.length + ' shots, ' + SECONDS.toFixed(2) + ' s');
