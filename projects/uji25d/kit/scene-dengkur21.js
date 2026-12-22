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
  pagi: rig([KX + 2.4, 4.6, 2.6], [KX - 0.7, 0.9, -1.6], '#fff2d6', '#eaf1ff', '#948c7c', 0.86, 0.80,
    [['#fff6e4', 0.55, [KX + 1.55, 2.30, -1.10], 6.5],
     ['#e8f0ff', 0.55, [KX - 1.40, 2.10, -2.20], 5.0]]),
};
const MOOD = {
  kamar: {sky: '#141a26', fog: '#1a2230', density: 0.022},
  mandi: {sky: '#dfe6ea', fog: '#e6ecef', density: 0.014},
  ruang: {sky: '#c8d4d0', fog: '#d6ded9', density: 0.012},
  klinik: {sky: '#c9d2cc', fog: '#d3dad4', density: 0.012},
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
  aha: L.texture(cardCanvas(g => {
    g.fillStyle = '#f2ece0'; g.font = `900 104px ${F}`; g.fillText('34%', 124, 152);
    g.fillStyle = '#2ec4b6'; g.font = `900 104px ${F}`; g.fillText('17%', 388, 152);
    g.fillStyle = '#8d93b0'; g.font = `900 34px ${F}`; g.fillText('pria', 124, 234);
    g.fillStyle = '#8d93b0'; g.font = `900 34px ${F}`; g.fillText('wanita', 388, 234);
    g.fillStyle = '#f2ece0'; g.font = `900 40px ${F}`; g.fillText('umur paruh baya', 256, 330);
    g.fillStyle = '#8d93b0'; g.font = `900 26px ${F}`; g.fillText('AMERICAN HEART ASSOCIATION, 2021', 256, 560);
  })),
  lancet: L.texture(cardCanvas(g => {
    g.fillStyle = '#f2ece0'; g.font = `900 150px ${F}`; g.fillText('936', 256, 150);
    g.fillStyle = '#2ec4b6'; g.font = `900 52px ${F}`; g.fillText('juta orang', 256, 246);
    g.fillStyle = '#f2ece0'; g.font = `900 36px ${F}`; g.fillText('dewasa 30 sampai 69', 256, 340);
    g.fillStyle = '#8d93b0'; g.font = `900 26px ${F}`; g.fillText('THE LANCET, 2019', 256, 560);
  })),
  s7: L.texture(cardCanvas(g => {
    g.fillStyle = '#f2ece0'; g.font = `900 58px ${F}`; g.fillText('OKSIGEN', 256, 128);
    g.fillStyle = '#f2ece0'; g.font = `900 58px ${F}`; g.fillText('DI DARAH', 256, 200);
    g.fillStyle = '#e0a83e'; g.fillRect(226, 250, 60, 130);
    g.beginPath(); g.moveTo(256, 450); g.lineTo(170, 350); g.lineTo(342, 350); g.closePath(); g.fill();
    g.fillStyle = '#8d93b0'; g.font = '900 26px sans-serif'; g.fillText('NHLBI', 256, 560);
  })),
  s10: L.texture(cardCanvas(g => {
    g.fillStyle = '#f2ece0'; g.font = `900 48px ${F}`; g.fillText('BERTAHUN-TAHUN', 256, 170);
    g.fillStyle = '#2ec4b6'; g.font = `900 54px ${F}`; g.fillText('SETIAP MALAM', 256, 262);
    g.fillStyle = '#8d93b0'; g.font = `900 26px ${F}`; g.fillText('NHLBI', 256, 560);
  })),
  s11: L.texture(cardCanvas(g => {
    g.fillStyle = '#f2ece0'; g.font = `900 40px ${F}`; g.fillText('TEKANAN DARAH TINGGI', 256, 140);
    g.fillStyle = '#f2ece0'; g.font = `900 44px ${F}`; g.fillText('GAGAL JANTUNG', 256, 226);
    g.fillStyle = '#f2ece0'; g.font = `900 44px ${F}`; g.fillText('STROKE', 256, 312);
    g.fillStyle = '#8d93b0'; g.font = `900 26px ${F}`; g.fillText('AHA 2021', 256, 560);
  })),
  ukur: L.texture(cardCanvas(g => {
    g.fillStyle = '#f2ece0'; g.font = `900 66px ${F}`; g.fillText('DIUKUR', 256, 170);
    g.fillStyle = '#2ec4b6'; g.font = `900 58px ${F}`; g.fillText('BUKAN DITEBAK', 256, 262);
    g.fillStyle = '#8d93b0'; g.font = `900 26px ${F}`; g.fillText('TES TIDUR', 256, 560);
  })),
  t1: L.texture(cardCanvas(g => {
    g.fillStyle = '#8d93b0'; g.font = `900 44px ${F}`; g.fillText('TANDANYA', 256, 120);
    g.fillStyle = '#f2ece0'; g.font = `900 220px ${F}`; g.fillText('1', 256, 330);
  })),
  t2: L.texture(cardCanvas(g => {
    g.fillStyle = '#8d93b0'; g.font = `900 44px ${F}`; g.fillText('TANDANYA', 256, 120);
    g.fillStyle = '#f2ece0'; g.font = `900 190px ${F}`; g.fillText('1  2', 256, 330);
  })),
  t3: L.texture(cardCanvas(g => {
    g.fillStyle = '#8d93b0'; g.font = `900 44px ${F}`; g.fillText('TANDANYA', 256, 120);
    g.fillStyle = '#f2ece0'; g.font = `900 160px ${F}`; g.fillText('1  2  3', 256, 330);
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
const run = (key, t, k) => { nightFill.visible = false; const f = stage[key]; if (f) f(t, k); else { useSet('kamar'); clearStage(); cam([1.6, 1.3, 1.6], [-0.6, 0.7, -1.5], t, 1.7); } };
const SW = {x: 0.62, z: -1.55};
const wifeSit = (face = 'smirk') => { const m = person('yati', SW.x, SW.z, face); m.position.y = HEIGHT.yati / 2 - 0.30; return m; };
const HX2 = BED.x + 0.40;
const hubSit = (x, z, face = 'smirk') => { const m = person('hasan', x, z, face); m.position.y = HEIGHT.hasan / 2 - 0.42; faceCam(m); return m; };
const sitBed = (x, z = HEADZ + 0.42, face = 'tired') => { const m = person('hasan', x, z, face); m.scale.set(0.72, 0.72, 1);
  m.position.y = 0.34 + (HEIGHT.hasan * 0.72) / 2; lapBlanket.visible = true; faceCam(m); return m; };
const nightFill = new THREE.PointLight('#ffd6a2', 1.25, 4.2);
nightFill.position.set(KX + 0.30, 1.95, -1.10); nightFill.visible = false; scene.add(nightFill);
const spin = (t) => { fanDisc.rotation.z = -t * 9.0; secondHand.rotation.z = -t * 0.30; };

// 1 frame nol: kamar dengan kedalaman
stage.K1 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); spin(t);
  const hb = sideHead('hasan', MANX, HEADZ + 0.10, 0.90), hi = sideHead('yati', WIFEX, HEADZ + 0.10, 1.06);
  cam([-2.06, 0.74, 0.94], [-0.96, 0.98, -1.88], t, 1.10); faceCam(hb); faceCam(hi); };
// 2 close mulut terbuka
stage.K2 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); spin(t);
  const hb = sideHead('hasan', MANX, HEADZ + 0.10, 0.90), hi = sideHead('yati', WIFEX, HEADZ + 0.10, 1.06);
  cam([-1.48, 1.55, -0.05], [-1.03, 0.94, -1.86], t, 1.0); faceCam(hb); faceCam(hi); };
// 3 istri di sofa memeluk bantal
stage.K3 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); setWallClock(21, 40); nightFill.visible = true;
  const w = person('yati', SOFA.x - 0.04, SOFA.z - 0.06, 'tired'); w.scale.set(0.74, 0.74, 1);
  w.position.y = 0.34 + (HEIGHT.yati * 0.74) / 2; faceCam(w);
  cam([3.10, 1.78, 2.85], [-0.60, 1.02, -1.85], t, 1.35); };
// 4 wide malam, kipas berputar, dengkur berhenti
stage.K4 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); spin(t); manIn('tired'); wifeIn('down'); hugPillow.visible = true;
  cam([1.95, 1.62, 1.60], [-0.90, 0.80, -1.95], t, 1.35); };
// 5 tangan istri di dada suami, jari menghitung
stage.K5 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); spin(t); nightFill.visible = true; nightFill.intensity = 0.65;
  const hb = sideHead('hasan', MANX, HEADZ + 0.10, 0.90), hi = sideHead('yati', WIFEX, HEADZ + 0.10, 1.02);
  cam([-0.10, 1.42, -0.02], [-0.60, 1.08, -1.86], t, 1.4); faceCam(hb); faceCam(hi); };
// 6 jam weker
stage.K6 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); nightFill.visible = true; nightFill.intensity = 1.05;
  const hb = sideHead('hasan', MANX, HEADZ + 0.10, 0.92);
  cam([-0.88, 1.36, -0.02], [-1.30, 1.06, -1.86], t, 1.25); faceCam(hb); };
// 7 wajah bapak, megap
stage.K7 = (t, k) => { useSet('klinik'); clearStage(); showCard('s7'); cardCam(t); };
// 8 istri terjaga di kasur
stage.K8 = (t, k) => { clearStage(); hideCard();
  if (t < 33.65) { useSet('kamar'); spin(t);
    const hb = sideHead('hasan', MANX, HEADZ + 0.10, 0.92), hi = sideHead('yati', WIFEX, HEADZ + 0.10, 1.02);
    cam([-0.92, 1.32, -0.32], [-1.24, 0.94, -1.86], t, 1.4); faceCam(hb); faceCam(hi);
  } else { useSet('pagi'); spin(t); mound.visible = chinBlanket.visible = true;
    sitBed(BED.x + 0.26, HEADZ + 0.44, 'tired');
    cam([1.95, 1.60, 1.55], [-0.70, 1.00, -1.55], t, 1.5); } };
// 9 wajah istri menatap langit-langit
stage.K9 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); nightFill.visible = true; nightFill.intensity = 0.45;
  wallMin.rotation.z = -t * 2.6; wallHour.rotation.z = -t * 0.22;
  cam([BED.x + 0.03, 2.09, -2.03], [BED.x, 2.12, -2.575], t, 1.2); };
// 10 pagi, bapak duduk di tepi kasur
stage.K10 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); spin(t); nightFill.visible = true; nightFill.intensity = 0.95;
  wallMin.rotation.z = -t * 1.55; wallHour.rotation.z = -t * 0.13;
  const hb = sideHead('hasan', MANX, HEADZ + 0.10, 0.90), hi = sideHead('yati', WIFEX, HEADZ + 0.10, 1.06);
  cam([1.62, 1.34, 0.78], [-0.92, 0.96, -1.86], t, 1.4); faceCam(hb); faceCam(hi); };
// 11 Sari klinik medium close
stage.K11 = (t, k) => { useSet('klinik'); clearStage(); showCard('s11'); cardCam(t); };
// 12 kartu AHA
stage.K12 = (t, k) => { useSet('klinik'); clearStage(); showCard('aha'); cardPush(t, 48.32, 56.857); };
// 13 pagi, istri di sofa, bapak masih dengkur
stage.K13 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); spin(t); nightFill.visible = true; nightFill.intensity = 0.95;
  const m = person('yati', WIFEX, HEADZ + 0.44, 'tired'); m.scale.set(0.72, 0.72, 1);
  m.position.y = 0.34 + (HEIGHT.yati * 0.72) / 2; lapBlanket.visible = true; faceCam(m);
  cam([0.16, 1.42, 0.20], [-0.55, 1.10, -1.35], t, 1.45); };
// 14 kartu Lancet
stage.K14 = (t, k) => { useSet('klinik'); clearStage(); showCard('lancet'); cardPush(t, 61.659, 69.096); };
// 15 Sari close, tandanya tiga
stage.K15 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); nightFill.visible = true; nightFill.intensity = 0.85;
  showNums(t < 69.9 ? 1 : t < 70.5 ? 2 : 3);
  cam([1.85, 1.46, 0.95], [-0.90, 1.10, -1.80], t, 1.4); };
// 16 bapak tersentak duduk di kasur
stage.K16 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); spin(t);
  mound.visible = chinBlanket.visible = true; nightFill.visible = true; nightFill.intensity = 0.55; sitBed(BED.x - 0.06, HEADZ + 0.44, 'shock');
  cam([0.30, 1.40, 0.35], [-0.72, 1.16, -1.44], t, 1.5); };
// 17 ruang tamu siang, kepala terkulai, kopi
stage.K17 = (t, k) => { useSet('ruang'); clearStage(); hideCard();
  const m = person('hasan', RS.x - 0.05, RS.z - 0.10, 'tired'); m.position.y = HEIGHT.hasan / 2 - 0.30;
  cam([RS.x - 1.30, 1.32, RS.z + 1.32], [RS.x - 0.05, 1.02, RS.z + 0.05], t, 1.5); faceCam(m); };
// 18 bapak bangun, memegang kepala
stage.K18 = (t, k) => { useSet('pagi'); clearStage(); hideCard(); spin(t);
  mound.visible = chinBlanket.visible = true; sitBed(BED.x + 0.24, HEADZ + 0.44, 'tired');
  cam([0.24, 1.36, 0.28], [-0.70, 1.12, -1.44], t, 1.4); };
// 19 tidur miring, dua bantal
stage.K19 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); spin(t); nightFill.visible = true; nightFill.intensity = 0.75;
  sideMound.visible = true; mound.visible = chinBlanket.visible = true;
  const hb = sideHead('hasan', MANX + 0.10, HEADZ + 0.10, 1.14);
  cam([-0.66, 1.34, -0.52], [-1.24, 1.02, -1.85], t, 1.45); faceCam(hb); };
// 20 timbangan kamar mandi
stage.K20 = (t, k) => { useSet('mandi'); clearStage(); hideCard();
  cam([SCALE.x + 0.30, 0.46, SCALE.z + 0.40], [SCALE.x, 0.07, SCALE.z], t, 1.35); };
// 21 Sari dengan oksimeter
stage.K21 = (t, k) => { useSet('klinik'); clearStage(); showCard('ukur'); cardCam(t); };
// 22 istri merekam dengkur pakai HP
stage.K22 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); spin(t);
  const m = person('yati', SW.x, SW.z, 'smirk'); m.position.y = HEIGHT.yati / 2 - 0.30;
  cam([SW.x + 1.40, 1.34, SW.z + 1.55], [SW.x, 1.02, SW.z + 0.10], t, 1.45); };
// 23 pagi, siap keluar
stage.K23 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); spin(t);
  person('yati', KX + 0.55, -0.55, 'smirk');
  hubSit(KX + 1.30, -0.55, 'smirk');
  nightFill.visible = true; nightFill.intensity = 2.30;
  cam([0.95, 1.82, 2.55], [0.95, 1.10, -0.60], t, 1.5); };
// 24 bantal, jam, kasur kosong
stage.K24 = (t, k) => { useSet('kamar'); clearStage(); hideCard(); spin(t); nightFill.visible = true; nightFill.intensity = 1.75;
  cam([0.35, 1.05, -0.30], [-1.00, 0.62, -2.05], t, 1.35); };

// ---------------------------------------------------------------- lines
const LINES = [
  "Dengkur itu biasa. Bapak-bapak ada, ibu-ibu juga ada. Bener, nggak?",
  "Tapi ada satu jenis dengkur yang bikin jantung dan otak kerja lembur tiap malam, dan yang punya nggak pernah sadar.",
  "Bukan yang paling keras. Malah yang paling sunyi.",
  "Dengkur yang tengah malam berhenti. Suaranya hilang lima detik, sepuluh detik, kadang setengah menit.",
  "Yang tidur di sebelah biasanya tahu lebih dulu, karena dia yang menunggu napas berikutnya.",
  "Dengkur yang berhenti bukan dengkur yang selesai. Itu napas yang berhenti.",
  "Setiap kali napas berhenti, oksigen di darah turun.",
  "Tubuh panik. Jantung dipacu, tekanan darah naik, otak terbangun sebentar. Paginya kamu tidak ingat apa-apa.",
  "Dalam satu malam, itu bisa terjadi ratusan kali.",
  "Kalau bertahun-tahun begitu, jantung dan pembuluh darah yang bayar.",
  "Bukan cuma capek. Ini berhubungan dengan tekanan darah tinggi, gagal jantung, dan stroke.",
  "American Heart Association menghitung sekitar tiga puluh empat persen pria dan tujuh belas persen wanita umur paruh baya memenuhi kriteria ini.",
  "Sebagian besar belum pernah diperiksa, karena tidak ada yang bilang ke mereka.",
  "Lancet dua ribu sembilan belas: sembilan ratus tiga puluh enam juta orang dewasa umur tiga puluh sampai enam puluh sembilan tahun di dunia.",
  "Tandanya tiga.",
  "Satu: dengkurnya berhenti, lalu tersedak atau megap seperti kehabisan udara.",
  "Dua: ngantuk berat di siang hari, walaupun jam tidurnya cukup.",
  "Tiga: kepala pusing atau badan tidak segar saat bangun.",
  "Yang bisa menolong tergantung sebabnya. Tidur miring kadang mengurangi, kalau dengkurnya memang tergantung posisi.",
  "Kalau berat badannya berlebih, menurunkan berat badan membantu.",
  "Tapi yang paling menentukan satu hal: napasnya benar-benar berhenti atau tidak. Itu diukur, bukan ditebak.",
  "Karena itu, ini bukan diagnosis dari video.",
  "Kalau dengkurnya berhenti-berhenti, atau kamu ngantuk berat tiap siang, periksa ke dokter.",
  "Eh, kok bisa? Bisa. Yang berbahaya bukan suaranya, tapi saat suaranya berhenti.",
];
const KEYS = ['K1','K2','K3','K4','K5','K6','K7','K8','K9','K10','K11','K12','K13','K14','K15','K16','K17','K18','K19','K20','K21','K22','K23','K24'];
// provisional timing from word count; replaced by the real VO timings once the voice is recorded
const RATE = 2.45;
const TIMING = [
  [0.3, 4.213],
  [4.213, 10.26],
  [10.26, 12.75],
  [12.75, 18.263],
  [18.263, 23.599],
  [23.599, 27.511],
  [27.511, 30.535],
  [30.535, 36.76],
  [36.76, 39.961],
  [39.961, 43.518],
  [43.518, 48.32],
  [48.32, 56.857],
  [56.857, 61.659],
  [61.659, 69.096],
  [69.096, 71.085],
  [71.085, 75.887],
  [75.887, 79.088],
  [79.088, 82.289],
  [82.289, 88.514],
  [88.514, 92.249],
  [92.249, 98.474],
  [98.474, 101.32],
  [101.32, 106.122],
  [106.122, 110.39]
];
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
console.log('scene-dengkur21: ' + SHOTS.length + ' shots, ' + SECONDS.toFixed(2) + ' s');
