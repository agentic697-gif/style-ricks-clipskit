// Eh Kok Bisa episode, built by tools/ehk_scene.py. Same look as episode 2 (room, host, seated friend, channel plate).
// Props for this episode: a small chair standing on the side table, and a desk clock whose hands run backwards.
//   node tools/kit_render.mjs projects/uji25d/kit/scene-ep3.js /tmp/p3 0-3
import {makeLook} from '/cartoon/look.js';
import {drawPerson} from '/cartoon/person.js';

const L = makeLook({bg: '#e6d9c0', fog: '#e8d8bc', fogDensity: 0.021, exposure: 0.91, focus: 2.0, blur: 6.5,
                    bloom: [0.24, 0.45, 0.95], lineWidth: 2.4, seed: 41});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, at, mix, smooth} = L;
const F = '"Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", "DejaVu Sans", sans-serif';

// ---------- painted textures ----------
const floorTex = tex(1024, 1024, (g, w, h) => {          // big warm tiles
  const n = 4, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade((i + j) % 2 ? '#ded2bb' : '#c8b99e', (rnd() - 0.5) * 0.05); g.fillRect(i * t, j * t, t, t); }
  brush(g, w, h, '#ffffff', 40, 60, 0.07);
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 5); line(g, 0, i * t, w, i * t, 5); }
}, [5, 5]);
const wallTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#efe3ca'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#f8eed6', 110, 70, 0.28); brush(g, w, h, '#dccbaa', 70, 55, 0.18);
}, [2, 1]);
const labelTex = (lines, bg = '#c0402e', fg = '#f7f1e6') => tex(512, 512, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  brush(g, w, h, 'rgba(255,255,255,0.10)', 40, 90, 0.3);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
  const n = lines.length, size = n > 1 ? 108 : 150;
  lines.forEach((ln, i) => { g.font = `900 ${size}px ${F}`; g.fillText(ln, w / 2, h * (0.5 + (i - (n - 1) / 2) * 0.24)); });
  line(g, 0, 3, w, 3, 6); line(g, 0, h - 3, w, h - 3, 6);
});
const woodTex = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#c08a52'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#d39c60', 60, 90, 0.25); brush(g, w, h, '#a9743f', 40, 70, 0.2);
  for (let i = 0; i <= 4; i++) line(g, 0, i * h / 4, w, i * h / 4 + (rnd() - 0.5) * 8, 5);
}, [3, 1]);
const dialTex = tex(512, 512, (g, w, h) => {             // the clock face
  g.fillStyle = '#f6efe0'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.48, 0, 7); g.fill();
  g.strokeStyle = '#1f2340'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.stroke();
  g.strokeStyle = '#1f2340'; g.lineWidth = 8;
  for (let i = 0; i < 12; i++) {                          // hour ticks
    const a = i * Math.PI / 6, r0 = w * 0.37, r1 = w * 0.44;
    g.beginPath(); g.moveTo(w / 2 + Math.sin(a) * r0, h / 2 - Math.cos(a) * r0);
    g.lineTo(w / 2 + Math.sin(a) * r1, h / 2 - Math.cos(a) * r1); g.stroke();
  }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1f2340'; g.font = `900 64px ${F}`;
  g.fillText('12', w / 2, h * 0.18); g.fillText('6', w / 2, h * 0.82);
  g.fillText('3', w * 0.82, h / 2); g.fillText('9', w * 0.18, h / 2);
  g.fillStyle = '#c8322b'; g.beginPath(); g.arc(w / 2, h / 2, 12, 0, 7); g.fill();
});
const winTex = tex(1024, 768, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#c6e3f4'); grd.addColorStop(0.62, '#f4e7c8'); grd.addColorStop(1, '#e8cfa0');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c9a06a'; g.fillRect(w * 0.06, h * 0.46, w * 0.3, h * 0.54);
  g.fillStyle = '#a9bfa0'; g.fillRect(w * 0.62, h * 0.4, w * 0.3, h * 0.6);
  for (const [x, y] of [[0.12, 0.56], [0.24, 0.56], [0.68, 0.5], [0.8, 0.5]]) { g.fillStyle = '#fff6dc'; g.fillRect(w * x, h * y, w * 0.07, h * 0.1); }
  g.fillStyle = '#f6e6b8'; g.beginPath(); g.arc(w * 0.88, h * 0.16, w * 0.06, 0, 7); g.fill();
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

// ---------- materials ----------
const M = {
  floor: paint({map: floorTex, roughness: 0.6}), wall: paint({map: wallTex}), wood: paint({map: woodTex, roughness: 0.65}),
  navy: paint({color: '#1f2340', roughness: 0.75}), cream: paint({color: '#f2ece0', roughness: 0.85}),
  chrome: paint({color: '#c3c8cc', metalness: 0.45, roughness: 0.3}),
  glass: new THREE.MeshBasicMaterial({map: winTex, toneMapped: false}), poster: paint({map: posterTex, roughness: 0.8}),
  frame: paint({color: '#e9e2d4', roughness: 0.7}), lamp: new THREE.MeshBasicMaterial({color: '#fff3d6', toneMapped: false}),
  mustard: paint({color: '#ecad40', roughness: 0.8}),
};
M.glass.color.setScalar(0.98); M.lamp.color.multiplyScalar(1.15);

// ---------- the set: teras ----------
const wallTexX = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#cfd8dd'; g.fillRect(0, 0, w, h);
  brush(g, w, h, 'rgba(0,0,0,0.10)', 90, 70, 0.3); brush(g, w, h, 'rgba(255,255,255,0.10)', 60, 50, 0.2);
}, [1, 1]);
const floorTexX = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#9c968c'; g.fillRect(0, 0, w, h);
  brush(g, w, h, 'rgba(0,0,0,0.10)', 120, 90, 0.3); brush(g, w, h, 'rgba(255,255,255,0.08)', 80, 60, 0.2);
}, [3, 1]);
M.wall.map = wallTexX; M.wall.needsUpdate = true;
M.floor.map = floorTexX; M.floor.needsUpdate = true;
add(new THREE.PlaneGeometry(9, 12), M.floor, [0, 0, -2], [-Math.PI / 2, 0, 0], false);

const cityTex = tex(1024, 512, (g, w, h) => {
const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#f5b47a'); grd.addColorStop(0.55, '#f7d9a8'); grd.addColorStop(1, '#c9d6d8');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (const [x, ww, hh, col] of [[0.02,0.16,0.42,'#8f8f96'],[0.20,0.12,0.30,'#a3a3aa'],[0.34,0.18,0.50,'#83838c'],[0.55,0.13,0.34,'#9a9aa2'],[0.70,0.20,0.46,'#8a8a93'],[0.92,0.12,0.36,'#9d9da5']]) {
    g.fillStyle = col; g.fillRect(w * x, h * (1 - hh), w * ww, h * hh);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) { g.fillStyle = 'rgba(255,240,200,0.55)'; if ((i + j) % 3) g.fillRect(w * x + 10 + i * (w * ww / 6), h * (1 - hh) + 14 + j * (h * hh / 7), w * ww / 12, h * hh / 14); }
  }
  g.fillStyle = '#6f7a6a'; g.fillRect(0, h * 0.93, w, h * 0.07);
});
add(new THREE.PlaneGeometry(6.4, 3.2), new THREE.MeshBasicMaterial({map: cityTex, toneMapped: false}), [0.1, 1.55, -2.55], [0, 0, 0], false);
box(2.6, 1.3, 0.09, paint({color: '#8a6236', roughness: 0.7}), [0.10, 2.05, -1.86], 0.008, [0, 0, 0]);
box(0.1, 2.7, 0.1, paint({color: '#6f4c28', roughness: 0.7}), [-1.10, 1.35, -1.88], 0.008, [0, 0, 0]);
box(0.1, 2.7, 0.1, paint({color: '#6f4c28', roughness: 0.7}), [1.30, 1.35, -1.88], 0.008, [0, 0, 0]);
box(3.6, 0.1, 0.1, paint({color: '#4a4f55', roughness: 0.7}), [0, 1.02, -1.72], 0.008, [0, 0, 0]);
box(3.6, 0.08, 0.08, paint({color: '#4a4f55', roughness: 0.7}), [0, 0.66, -1.72], 0.008, [0, 0, 0]);
box(0.1, 1.05, 0.1, paint({color: '#4a4f55', roughness: 0.7}), [-1.70, 0.52, -1.72], 0.008, [0, 0, 0]);
box(0.1, 1.05, 0.1, paint({color: '#4a4f55', roughness: 0.7}), [1.70, 0.52, -1.72], 0.008, [0, 0, 0]);
add(new THREE.CylinderGeometry(0.06, 0.05, 2.4, 30), paint({color: '#3f444a', roughness: 0.6}), [1.95, 1.20, -1.40], [0, 0, 0]);
add(new THREE.SphereGeometry(0.09, 18, 12), new THREE.MeshBasicMaterial({color: '#ffe9b0', toneMapped: false}), [1.95, 2.42, -1.40], [0, 0, 0], false);
box(0.44, 0.06, 0.4, paint({color: '#8a6236', roughness: 0.7}), [-0.20, 0.44, -1.20], 0.008, [0, 0, 0]);
box(0.44, 0.42, 0.05, paint({color: '#8a6236', roughness: 0.7}), [-0.20, 0.66, -1.40], 0.008, [0, 0, 0]);
box(0.06, 0.42, 0.06, paint({color: '#6f4c28', roughness: 0.7}), [-0.40, 0.21, -1.32], 0.008, [0, 0, 0]);
box(0.06, 0.42, 0.06, paint({color: '#6f4c28', roughness: 0.7}), [0.00, 0.21, -1.32], 0.008, [0, 0, 0]);
// the poster stays the channel marker on every set
poster.position.set(-0.42, 2.16, -1.78);

const poster = box(0.58, 0.29, 0.03, M.poster, [-0.42, 2.16, -1.78], 0.012);

// ---------- the surface ----------
const TT = 0.6;
box(0.95, 0.08, 0.52, paint({color: '#8a6236', roughness: 0.7}), [-0.05, TT - 0.04, 0.30], 0.012);
for (const dx of [-0.40, 0.40]) for (const dz of [-0.20, 0.20]) box(0.07, TT - 0.08, 0.07, paint({color: '#4a4f55', roughness: 0.6}), [-0.05 + dx, (TT - 0.08) / 2, 0.30 + dz], 0.01);

add(new THREE.CylinderGeometry(0.012, 0.012, 0.17, 32), paint({color: '#f6f1e6', roughness: 0.55}), [-0.12, TT + 0.012, 0.30], [0, 0.25, Math.PI / 2]);
add(new THREE.SphereGeometry(0.014, 20, 14), paint({color: '#c0402e', roughness: 0.6}), [-0.035, TT + 0.012, 0.258]);
add(new THREE.CylinderGeometry(0.09, 0.08, 0.022, 32), paint({color: '#8f9aa3', roughness: 0.55}), [0.14, TT + 0.011, 0.32], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.05, 0.05, 0.024, 32), paint({color: '#6f7a83', roughness: 0.55}), [0.14, TT + 0.013, 0.32], [0, 0, 0]);

// a plant in the corner, for depth on the right
add(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 20), paint({color: '#c0703f', roughness: 0.8}), [1.55, 0.12, -1.15]);
for (const [dx, dy, dz, r, col] of [[0, 0.42, 0, 0.16, '#4d8a4a'], [-0.1, 0.34, 0.06, 0.12, '#5f9c58'], [0.1, 0.36, -0.05, 0.12, '#427a40'], [0.02, 0.55, 0.02, 0.1, '#6aa862']])
  add(new THREE.SphereGeometry(r, 16, 12), paint({color: col, roughness: 0.9}), [1.55 + dx, dy + 0.1, -1.15 + dz]);

// a hanging lamp, its warm pool of light over the table
add(new THREE.CylinderGeometry(0.018, 0.018, 0.6, 8), M.chrome, [-0.05, 2.9, 0.3], [0, 0, 0], false);
const lampShade = add(new THREE.ConeGeometry(0.2, 0.18, 24, 1, true), M.mustard, [-0.05, 2.56, 0.3], [Math.PI, 0, 0], false);
const bulb = add(new THREE.SphereGeometry(0.05, 20, 14), M.lamp, [-0.05, 2.52, 0.3], [0, 0, 0], false);

scene.add(new THREE.HemisphereLight('#ffe9cc', '#5a5148', 1.05));
const sun = new THREE.DirectionalLight('#ffc98a', 1.35); sun.position.set(2.0, 3.4, 2.4); sun.target.position.set(0.2, 0.9, 0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -3; sun.shadow.camera.right = 3; sun.shadow.camera.top = 4; sun.shadow.camera.bottom = -2; sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);
const win = new THREE.PointLight('#ffeecb', 1.6, 5, 1.7); win.position.set(0.9, 1.9, -1.3); scene.add(win);
const warm = new THREE.PointLight('#ffb877', 0.8, 3.2, 1.8); warm.position.set(-0.05, 2.45, 0.35); scene.add(warm);

// ---------- the host ----------
const host = L.person({seed: 12, hat: false, hair: '#4a3126', top: '#2ec4b6', topShade: '#1e8e86', apron: null, buttons: false,
                       zip: true, collar: null, face: 'shock', holding: 'none'}, [0.62, 0, 0.5], 1.76, 0.3);
// ---------- the friend: a wooden chair and a second person, seated ----------
const CHX = -0.20, CHZ = -0.45, SEAT = 0.39;
box(0.46, 0.06, 0.40, M.wood, [CHX, SEAT - 0.03, CHZ], 0.01);
box(0.46, 0.46, 0.05, M.wood, [CHX, SEAT + 0.23, CHZ - 0.175], 0.01);
for (const sx of [-1, 1]) for (const sz of [-1, 1])
  box(0.05, SEAT - 0.06, 0.05, M.wood, [CHX + sx * 0.19, (SEAT - 0.06) / 2, CHZ + sz * 0.16], 0.008);

const seatedCanvas = (looks) => {
  const c = document.createElement('canvas');
  drawPerson(Object.assign({}, looks, {into: c}));
  const g = c.getContext('2d');
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(470, 1690, 460, 410); g.restore();
  const leg = (hx, kx, ax) => {
    line(g, hx, 1700, kx, 1830, 17, L.INK);
    line(g, kx, 1830, ax, 2030, 17, L.INK);
    line(g, ax, 2030, ax + 44, 2044, 15, L.INK);
  };
  leg(645, 618, 622); leg(757, 784, 780);
  return c;
};
const friend = L.person(seatedCanvas({seed: 31, hat: false, hair: '#3b2a1c', top: '#e2a53c', topShade: '#bf832a',
                                      apron: null, buttons: false, zip: true, face: 'smirk', holding: 'none'}),
                        [CHX, 0, CHZ + 0.02], 1.76, 0.24);

const air = L.dust(34, [-1.6, 0.4, -1.4], [1.4, 2.5, 1.0], '#fff3d8', 0.02, 0.5);

// ---------- the friend's face ----------
const friendLook = face => ({seed: 31, hat: false, hair: '#3b2a1c', top: '#e2a53c', topShade: '#bf832a',
                             apron: null, buttons: false, zip: true, face, holding: 'none'});
const friendTex = {};
for (const f of ['smirk', 'tired', 'shock', 'happy', 'down', 'angry']) friendTex[f] = L.texture(seatedCanvas(friendLook(f)));
let curFriendFace = null;
const friendFace = f => {
  if (f === curFriendFace) return;
  curFriendFace = f;
  const t = friendTex[f];
  friend.material.map = t; friend.material.emissiveMap = t; friend.material.needsUpdate = true;
  friend.userData.tex = t; friend.userData.depthMat.uniforms.map.value = t;
};

// ---------- the camera ----------
const drift = (t, a) => Math.sin(t * a) * 0.006;
const CAM = {
  wide(k, t = 0, a = 1) { camera.position.set(...mix([0.62, 1.12, 2.62], [0.54, 1.09, 2.40], smooth(k)));
    camera.lookAt(...mix([0.42, 1.00, 0.45], [0.28, 0.94, 0.40], smooth(k)));
    camera.position.y += drift(t, a * 1.7); },
  wideLow(k, t = 0, a = 1) { camera.position.set(...mix([0.70, 1.00, 3.05], [0.62, 1.02, 2.80], smooth(k)));
    camera.lookAt(...mix([0.34, 0.98, 0.30], [0.24, 0.96, 0.26], smooth(k)));
    camera.position.y += drift(t, a * 1.5); },
  face(k, t = 0, a = 1) { camera.position.set(...mix([0.62, 1.30, 1.78], [0.62, 1.29, 1.66], smooth(k)));
    camera.lookAt(0.62, 1.04, 0.5); camera.position.x += drift(t, a * 1.9) * 0.6; },
  medium(k, t = 0, a = 1) { camera.position.set(...mix([0.62, 1.26, 2.10], [0.58, 1.25, 1.94], smooth(k)));
    camera.lookAt(0.58, 1.02, 0.5); camera.position.y += drift(t, a * 1.6); },
  prop1(k, t = 0, a = 1) { camera.position.set(...mix([-0.44, 1.0, 0.98], [-0.4, 1.04, 1.02], smooth(k)));
    camera.lookAt(-0.1, 0.68, 0.29); camera.position.y += drift(t, a * 2.1) * 0.4; },
  prop2(k, t = 0, a = 1) { camera.position.set(...mix([-0.06, 1.02, 0.96], [-0.02, 1.06, 1.0], smooth(k)));
    camera.lookAt(0.14, 0.69, 0.32); camera.position.y += drift(t, a * 2.1) * 0.4; },
  friendSide(k, t = 0, a = 1) { camera.position.set(...mix([0.92, 1.10, 2.58], [0.84, 1.09, 2.40], smooth(k)));
    camera.lookAt(...mix([0.24, 0.96, 0.40], [0.16, 0.94, 0.36], smooth(k)));
    camera.position.y += drift(t, a * 1.8); },
  friendFace(k, t = 0, a = 1) { camera.position.set(...mix([-0.02, 1.22, 0.72], [0.02, 1.21, 0.60], smooth(k)));
    camera.lookAt(-0.19, 1.06, -0.42); camera.position.x += drift(t, a * 2.0) * 0.6; },
  leftTwo(k, t = 0, a = 1) { camera.position.set(...mix([-0.95, 1.16, 2.20], [-0.86, 1.15, 2.02], smooth(k)));
    camera.lookAt(...mix([0.24, 0.98, -0.10], [0.30, 0.98, -0.14], smooth(k)));
    camera.position.y += drift(t, a * 1.4); },
};

// ---------- the Short: 66.64 s, built from the delivered VO ----------
L.play({
  seconds: 66.64,
  fps: 24,
  captions: [
    [0.00, 1.18, 'Eh, kok bisa?'],
    [2.08, 2.48, 'Kamu nggak'],
    [2.52, 3.10, 'merokok.'],
    [3.18, 4.00, 'Tapi kamu tetap'],
    [4.04, 5.82, 'kena. WHO bilang'],
    [5.86, 6.68, 'tembakau'],
    [6.72, 7.38, 'membunuh lebih'],
    [7.42, 8.48, 'dari tujuh juta'],
    [8.52, 9.40, 'orang tiap tahun.'],
    [9.82, 10.80, 'Dari jumlah itu,'],
    [11.20, 11.98, 'lebih dari satu'],
    [12.02, 12.70, 'koma enam juta'],
    [12.74, 13.48, 'adalah orang yang'],
    [13.52, 14.32, 'bukan perokok,'],
    [14.50, 15.22, 'kena asap orang'],
    [15.26, 15.64, 'lain.'],
    [16.56, 17.44, 'Asap rokok orang'],
    [17.48, 18.06, 'lain bukan cuma'],
    [18.10, 18.46, 'bau.'],
    [18.90, 20.36, 'WHO bilang asap'],
    [20.40, 20.82, 'itu bikin'],
    [20.86, 21.21, 'penyakit'],
    [21.23, 21.94, 'jantung koroner'],
    [21.98, 23.00, 'dan kanker paru.'],
    [23.42, 24.12, 'Dan ini'],
    [24.16, 24.58, 'bukan soal'],
    [24.62, 25.14, 'satu rumah.'],
    [25.64, 26.62, 'WHO bilang ada'],
    [26.66, 27.01, 'satu koma'],
    [27.03, 27.54, 'dua miliar'],
    [27.58, 28.28, 'orang di dunia'],
    [28.32, 28.67, 'yang pakai'],
    [28.69, 29.66, 'tembakau, delapan'],
    [29.70, 30.48, 'puluh persen'],
    [30.52, 31.18, 'di antaranya di'],
    [31.22, 31.57, 'negara'],
    [31.59, 32.20, 'berpendapatan'],
    [32.24, 33.12, 'menengah.'],
    [33.16, 33.90, 'Dan yang paling'],
    [33.94, 34.48, 'nggak adil,'],
    [34.86, 35.21, 'yang paling'],
    [35.23, 35.58, 'banyak kena'],
    [35.60, 36.10, 'biasanya yang'],
    [36.14, 36.56, 'paling nggak bisa'],
    [36.60, 37.08, 'pindah.'],
    [37.66, 38.32, 'Anak di rumah.'],
    [39.06, 39.41, 'Orang yang'],
    [39.43, 39.78, 'kerjanya'],
    [39.80, 40.70, 'di dekat perokok.'],
    [42.38, 42.76, 'Sekarang hitung.'],
    [43.34, 43.86, 'Satu orang'],
    [43.90, 44.25, 'merokok'],
    [44.27, 44.92, 'di ruang tamu.'],
    [45.36, 46.02, 'Empat orang lain'],
    [46.06, 46.50, 'ikut hirup'],
    [46.54, 47.08, 'asapnya.'],
    [47.62, 48.15, 'Nggak ada satu'],
    [48.19, 48.86, 'pun dari empat'],
    [48.90, 49.36, 'itu yang pernah'],
    [49.40, 50.04, 'bilang ya.'],
    [50.78, 51.70, 'Yang ngeri bukan'],
    [51.74, 52.36, 'asapnya.'],
    [52.82, 53.52, 'Yang ngeri,'],
    [53.80, 54.32, 'kamu nggak pernah'],
    [54.36, 54.84, 'ngitung berapa'],
    [54.88, 55.44, 'banyak yang kamu'],
    [55.48, 56.34, 'hirup tanpa kamu'],
    [56.38, 56.84, 'pilih.'],
    [57.34, 58.30, 'Jadi besok,'],
    [58.50, 58.94, 'kalau ada yang'],
    [58.98, 59.46, 'nyalain di dekat'],
    [59.50, 59.90, 'kamu,'],
    [60.16, 60.86, 'jangan cuma geser'],
    [60.90, 62.14, 'kursi. Bilang.'],
    [62.56, 63.68, 'Eh, kok bisa?'],
    [64.12, 64.66, 'Ya bisa.'],
    [65.18, 65.80, 'Besok ada lagi'],
    [65.84, 66.36, 'yang lebih aneh.'],
  ],
  shots: [
    {from: 0.00, to: 1.80, zoom: {start: 1.02, punches: [[0.00, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wideLow(k, t, 1.0); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 1.80, to: 3.06, zoom: {start: 1.03, punches: [[1.80, 0.06]]}, focusOn: () => [-0.1, 0.68, 0.29],
     camera(t, k) { CAM.prop1(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 3.06, to: 9.36, zoom: {start: 1.04, punches: [[3.06, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.4); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 9.36, to: 15.60, zoom: {start: 1.05, punches: [[9.36, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 15.60, to: 18.42, zoom: {start: 1.02, punches: [[15.60, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.2); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'angry', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 18.42, to: 22.96, zoom: {start: 1.03, punches: [[18.42, 0.06]]}, focusOn: () => [0.14, 0.69, 0.32],
     camera(t, k) { CAM.prop2(k, t, 1.4); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 22.96, to: 25.10, zoom: {start: 1.04, punches: [[22.96, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.0); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 25.10, to: 33.22, zoom: {start: 1.05, punches: [[25.10, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 33.22, to: 37.04, zoom: {start: 1.02, punches: [[33.22, 0.1]]}, focusOn: () => [-0.1, 0.68, 0.29],
     camera(t, k) { CAM.prop1(k, t, 1.4); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 37.04, to: 40.66, zoom: {start: 1.03, punches: [[37.04, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendFace(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 40.66, to: 42.72, zoom: {start: 1.04, punches: [[40.66, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 42.72, to: 44.88, zoom: {start: 1.05, punches: [[42.72, 0.06]]}, focusOn: () => [0.14, 0.69, 0.32],
     camera(t, k) { CAM.prop2(k, t, 1.4); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 44.88, to: 47.04, zoom: {start: 1.02, punches: [[44.88, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.0); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'angry', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 47.04, to: 50.00, zoom: {start: 1.03, punches: [[47.04, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 50.00, to: 52.32, zoom: {start: 1.04, punches: [[50.00, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.4); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 52.32, to: 56.80, zoom: {start: 1.05, punches: [[52.32, 0.06]]}, focusOn: () => [-0.1, 0.68, 0.29],
     camera(t, k) { CAM.prop1(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 56.80, to: 61.30, zoom: {start: 1.02, punches: [[56.80, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 61.30, to: 62.50, zoom: {start: 1.03, punches: [[61.30, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    // the closing: the host alone, centred, the plate held in frame and still to the last frame
    {from: 62.50, to: 66.64, zoom: {start: 1.00, creep: 0, punches: []}, focusOn: () => host.position.toArray(),
     camera(t, k) { camera.position.set(0.62, 1.24, 2.62);
       camera.lookAt(0.62, 1.12, 0.5);
       L.face(host);
       L.act(host, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
  ],
  world(t) {
    friend.visible = t < 62.50;
    poster.position.set(t < 62.50 ? -0.42 : 0.62, t < 62.50 ? 2.16 : 2.42, -1.78);
    air.position.y = t * 0.02; air.rotation.y = t * 0.015;
    lampShade.rotation.z = Math.sin(t * 1.1) * 0.012;
    bulb.position.y = 2.52 + Math.sin(t * 1.1) * 0.006;
  },
});
