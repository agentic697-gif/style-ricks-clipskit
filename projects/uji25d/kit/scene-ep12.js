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

// ---------- the set: meja rias ----------
const wallTexX = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#efcfc0'; g.fillRect(0, 0, w, h);
  brush(g, w, h, 'rgba(255,255,255,0.16)', 110, 70, 0.28); brush(g, w, h, 'rgba(0,0,0,0.10)', 70, 55, 0.18);
}, [2, 1]);
const floorTexX = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#a9793f'; g.fillRect(0, 0, w, h);
  brush(g, w, h, 'rgba(255,255,255,0.12)', 60, 90, 0.25); brush(g, w, h, 'rgba(0,0,0,0.14)', 40, 70, 0.2);
  for (let i = 0; i <= 8; i++) line(g, 0, i * h / 8, w, i * h / 8 + (rnd() - 0.5) * 8, 5);
}, [3, 1]);
M.wall.map = wallTexX; M.wall.needsUpdate = true;
M.floor.map = floorTexX; M.floor.needsUpdate = true;
add(new THREE.PlaneGeometry(9, 12), M.floor, [0, 0, -2], [-Math.PI / 2, 0, 0], false);
box(7, 3.2, 0.2, M.wall, [0, 1.6, -1.9], 0.01);
box(0.2, 3.2, 5, M.wall, [-3.4, 1.6, -0.6], 0.01);
add(new THREE.PlaneGeometry(1.05, 0.86), M.glass, [0.95, 1.92, -1.78], [0, 0, 0], false);
for (const dx of [-0.55, 0, 0.55]) box(0.06, 0.94, 0.1, M.frame, [0.95 + dx, 1.92, -1.76], 0.012);
box(1.2, 0.06, 0.1, M.frame, [0.95, 2.4, -1.76], 0.012); box(1.2, 0.08, 0.14, M.frame, [0.95, 1.44, -1.74], 0.012);
box(1.2, 0.05, 0.1, M.frame, [0.95, 1.92, -1.76], 0.012);
box(0.95, 0.75, 0.05, paint({color: '#f2ece0', roughness: 0.7}), [-0.20, 1.35, -1.77], 0.008, [0, 0, 0]);
add(new THREE.PlaneGeometry(0.85, 0.66), paint({color: '#dfeef2', roughness: 0.8}), [-0.20, 1.35, -1.73], [0, 0, 0], false);
add(new THREE.SphereGeometry(0.035, 18, 12), new THREE.MeshBasicMaterial({color: '#fff3d6', toneMapped: false}), [-0.60, 1.70, -1.70], [0, 0, 0], false);
add(new THREE.SphereGeometry(0.035, 18, 12), new THREE.MeshBasicMaterial({color: '#fff3d6', toneMapped: false}), [-0.40, 1.74, -1.70], [0, 0, 0], false);
add(new THREE.SphereGeometry(0.035, 18, 12), new THREE.MeshBasicMaterial({color: '#fff3d6', toneMapped: false}), [-0.20, 1.76, -1.70], [0, 0, 0], false);
add(new THREE.SphereGeometry(0.035, 18, 12), new THREE.MeshBasicMaterial({color: '#fff3d6', toneMapped: false}), [0.00, 1.74, -1.70], [0, 0, 0], false);
add(new THREE.SphereGeometry(0.035, 18, 12), new THREE.MeshBasicMaterial({color: '#fff3d6', toneMapped: false}), [0.20, 1.70, -1.70], [0, 0, 0], false);
add(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 30), paint({color: '#f2ece0', roughness: 0.6}), [-0.80, 1.00, -1.55], [0, 0, 0]);
box(0.02, 0.16, 0.02, paint({color: '#2ec4b6', roughness: 0.7}), [-0.80, 1.12, -1.55], 0.008, [0.1, 0, 0.1]);
add(new THREE.CylinderGeometry(0.026, 0.026, 0.12, 30), paint({color: '#f6f1e6', roughness: 0.6}), [-0.62, 1.02, -1.55], [0, 0, Math.PI / 2]);
// the poster stays the channel marker on every set
poster.position.set(-0.42, 2.16, -1.78);

const poster = box(0.58, 0.29, 0.03, M.poster, [-0.42, 2.16, -1.78], 0.012);

// ---------- the surface ----------
const TT = 0.6;
box(1.00, 0.07, 0.56, M.wood, [-0.05, TT - 0.035, 0.3], 0.015);
for (const dx of [-0.44, 0.44]) for (const dz of [-0.22, 0.22]) box(0.06, TT - 0.07, 0.06, M.navy, [-0.05 + dx, (TT - 0.07) / 2, 0.3 + dz], 0.012);

box(0.028, 0.014, 0.2, paint({color: '#2ec4b6', roughness: 0.7}), [-0.13, TT + 0.010, 0.33], 0.006, [0, 0.22, 0]);
box(0.03, 0.022, 0.055, paint({color: '#f6f1e6', roughness: 0.7}), [-0.087, TT + 0.022, 0.40], 0.006, [0, 0.22, 0]);
add(new THREE.CylinderGeometry(0.028, 0.028, 0.13, 32), paint({color: '#f6f1e6', roughness: 0.55}), [0.16, TT + 0.014, 0.31], [0, 0.3, Math.PI / 2]);
add(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 32), paint({color: '#ecad40', roughness: 0.55}), [0.225, TT + 0.014, 0.33], [0, 0.3, Math.PI / 2]);

// a plant in the corner, for depth on the right
add(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 20), paint({color: '#c0703f', roughness: 0.8}), [1.55, 0.12, -1.15]);
for (const [dx, dy, dz, r, col] of [[0, 0.42, 0, 0.16, '#4d8a4a'], [-0.1, 0.34, 0.06, 0.12, '#5f9c58'], [0.1, 0.36, -0.05, 0.12, '#427a40'], [0.02, 0.55, 0.02, 0.1, '#6aa862']])
  add(new THREE.SphereGeometry(r, 16, 12), paint({color: col, roughness: 0.9}), [1.55 + dx, dy + 0.1, -1.15 + dz]);

// a hanging lamp, its warm pool of light over the table
add(new THREE.CylinderGeometry(0.018, 0.018, 0.6, 8), M.chrome, [-0.05, 2.9, 0.3], [0, 0, 0], false);
const lampShade = add(new THREE.ConeGeometry(0.2, 0.18, 24, 1, true), M.mustard, [-0.05, 2.56, 0.3], [Math.PI, 0, 0], false);
const bulb = add(new THREE.SphereGeometry(0.05, 20, 14), M.lamp, [-0.05, 2.52, 0.3], [0, 0, 0], false);

scene.add(new THREE.HemisphereLight('#fff2e6', '#8b7a6a', 1.0));
const sun = new THREE.DirectionalLight('#ffe6c4', 1.05); sun.position.set(2.0, 3.4, 2.4); sun.target.position.set(0.2, 0.9, 0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -3; sun.shadow.camera.right = 3; sun.shadow.camera.top = 4; sun.shadow.camera.bottom = -2; sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);
const win = new THREE.PointLight('#ffeecb', 1.6, 5, 1.7); win.position.set(0.9, 1.9, -1.3); scene.add(win);
const warm = new THREE.PointLight('#ffd9a0', 1.6, 3.2, 1.8); warm.position.set(-0.05, 2.45, 0.35); scene.add(warm);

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
    camera.lookAt(-0.12, 0.67, 0.34); camera.position.y += drift(t, a * 2.1) * 0.4; },
  prop2(k, t = 0, a = 1) { camera.position.set(...mix([-0.02, 1.0, 0.98], [0.02, 1.04, 1.02], smooth(k)));
    camera.lookAt(0.16, 0.67, 0.31); camera.position.y += drift(t, a * 2.1) * 0.4; },
  friendSide(k, t = 0, a = 1) { camera.position.set(...mix([0.92, 1.10, 2.58], [0.84, 1.09, 2.40], smooth(k)));
    camera.lookAt(...mix([0.24, 0.96, 0.40], [0.16, 0.94, 0.36], smooth(k)));
    camera.position.y += drift(t, a * 1.8); },
  friendFace(k, t = 0, a = 1) { camera.position.set(...mix([-0.02, 1.22, 0.72], [0.02, 1.21, 0.60], smooth(k)));
    camera.lookAt(-0.19, 1.06, -0.42); camera.position.x += drift(t, a * 2.0) * 0.6; },
  leftTwo(k, t = 0, a = 1) { camera.position.set(...mix([-0.95, 1.16, 2.20], [-0.86, 1.15, 2.02], smooth(k)));
    camera.lookAt(...mix([0.24, 0.98, -0.10], [0.30, 0.98, -0.14], smooth(k)));
    camera.position.y += drift(t, a * 1.4); },
};

// ---------- the Short: 74.08 s, built from the delivered VO ----------
L.play({
  seconds: 74.08,
  fps: 24,
  captions: [
    [0.00, 1.12, 'Eh, kok bisa?'],
    [1.74, 2.56, 'Gigi berlubang'],
    [2.60, 4.04, 'bukan soal manis.'],
    [4.18, 5.62, 'Soal berapa lama.'],
    [6.04, 6.84, 'WHO bilang'],
    [7.04, 7.58, 'gigi berlubang'],
    [7.62, 7.96, 'yang nggak'],
    [7.98, 8.33, 'dirawat'],
    [8.35, 9.04, 'adalah kondisi'],
    [9.08, 9.84, 'kesehatan paling'],
    [9.88, 10.92, 'umum di dunia.'],
    [11.10, 12.20, 'Nomor satu.'],
    [12.50, 13.02, 'Dari semua'],
    [13.06, 13.64, 'penyakit.'],
    [13.96, 14.76, 'Penyebabnya tiga,'],
    [15.12, 16.20, 'dan semuanya ada'],
    [16.24, 16.98, 'di tangan kamu:'],
    [17.44, 18.10, 'gula bebas,'],
    [18.34, 19.12, 'fluoride,'],
    [19.36, 19.82, 'dan plak'],
    [19.86, 20.21, 'yang nggak'],
    [20.23, 20.78, 'dibersihin.'],
    [21.16, 22.02, 'Gula bebas itu'],
    [22.06, 22.86, 'bukan cuma gula'],
    [22.90, 24.46, 'pasir. Madu,'],
    [24.76, 26.28, 'sirup, jus buah,'],
    [26.38, 27.26, 'semuanya masuk'],
    [27.30, 27.72, 'hitungan.'],
    [27.76, 28.84, 'Dan yang lebih'],
    [28.88, 29.68, 'jauh dari gigi:'],
    [30.02, 30.96, 'kanker mulut.'],
    [31.28, 31.63, 'Tahun dua ribu'],
    [31.65, 32.10, 'dua puluh dua,'],
    [32.72, 33.07, 'tiga ratus'],
    [33.09, 33.44, 'delapan'],
    [33.46, 33.94, 'puluh sembilan'],
    [33.98, 34.88, 'ribu kasus baru,'],
    [35.26, 35.61, 'seratus delapan'],
    [35.63, 35.98, 'puluh'],
    [36.00, 36.88, 'delapan ribu'],
    [36.92, 37.44, 'kematian.'],
    [37.86, 38.82, 'Dan yang paling'],
    [38.86, 39.52, 'sering kelewat,'],
    [39.96, 40.82, 'sisa makanan yang'],
    [40.86, 42.20, 'nempel semalaman.'],
    [42.66, 43.58, 'Kamu sikat pagi,'],
    [43.74, 44.18, 'tapi nggak sikat'],
    [44.22, 44.70, 'malam.'],
    [45.08, 46.08, 'Delapan jam mulut'],
    [46.12, 47.70, 'kamu jadi dapur.'],
    [48.28, 49.12, 'WHO bilang'],
    [49.34, 49.98, 'kalau dibiarkan,'],
    [50.28, 50.82, 'lubangnya jadi'],
    [50.86, 51.32, 'sakit,'],
    [51.56, 52.36, 'jadi infeksi,'],
    [52.72, 53.96, 'dan ujungnya gigi'],
    [54.00, 55.08, 'hilang. Tujuh'],
    [55.12, 55.66, 'persen orang'],
    [55.70, 56.44, 'dewasa di dunia'],
    [56.48, 57.30, 'sudah kehilangan'],
    [57.34, 58.72, 'semua giginya.'],
    [59.08, 59.96, 'Yang ngeri bukan'],
    [60.00, 60.58, 'satu permen.'],
    [60.96, 61.52, 'Yang ngeri,'],
    [61.72, 62.14, 'kamu tidur'],
    [62.18, 62.53, 'delapan'],
    [62.55, 63.40, 'jam dengan sisa'],
    [63.44, 63.79, 'gula di'],
    [63.81, 65.28, 'gigi, tiap malam.'],
    [65.66, 67.02, 'Jadi besok, sikat'],
    [67.06, 68.48, 'malam dulu. Pagi'],
    [68.70, 69.34, 'boleh nanti.'],
    [70.10, 70.86, 'Eh, kok bisa?'],
    [71.24, 71.84, 'Ya bisa.'],
    [72.22, 73.26, 'Besok ada lagi'],
    [73.30, 73.88, 'yang lebih aneh.'],
  ],
  shots: [
    {from: 0.00, to: 1.80, zoom: {start: 1.02, punches: [[0.00, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wideLow(k, t, 1.0); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 1.80, to: 4.00, zoom: {start: 1.03, punches: [[1.80, 0.06]]}, focusOn: () => [-0.12, 0.67, 0.34],
     camera(t, k) { CAM.prop1(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 4.00, to: 5.58, zoom: {start: 1.04, punches: [[4.00, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.4); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 5.58, to: 10.88, zoom: {start: 1.05, punches: [[5.58, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 10.88, to: 13.60, zoom: {start: 1.02, punches: [[10.88, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.2); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'angry', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 13.60, to: 20.74, zoom: {start: 1.03, punches: [[13.60, 0.06]]}, focusOn: () => [0.16, 0.67, 0.31],
     camera(t, k) { CAM.prop2(k, t, 1.4); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 20.74, to: 23.40, zoom: {start: 1.04, punches: [[20.74, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.0); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 23.40, to: 27.82, zoom: {start: 1.05, punches: [[23.40, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 27.82, to: 30.92, zoom: {start: 1.02, punches: [[27.82, 0.1]]}, focusOn: () => [-0.12, 0.67, 0.34],
     camera(t, k) { CAM.prop1(k, t, 1.4); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 30.92, to: 37.40, zoom: {start: 1.03, punches: [[30.92, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendFace(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 37.40, to: 42.16, zoom: {start: 1.04, punches: [[37.40, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 42.16, to: 44.66, zoom: {start: 1.05, punches: [[42.16, 0.06]]}, focusOn: () => [0.16, 0.67, 0.31],
     camera(t, k) { CAM.prop2(k, t, 1.4); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 44.66, to: 47.66, zoom: {start: 1.02, punches: [[44.66, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.0); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'angry', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 47.66, to: 54.36, zoom: {start: 1.03, punches: [[47.66, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 54.36, to: 58.68, zoom: {start: 1.04, punches: [[54.36, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.4); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 58.68, to: 60.54, zoom: {start: 1.05, punches: [[58.68, 0.06]]}, focusOn: () => [-0.12, 0.67, 0.34],
     camera(t, k) { CAM.prop1(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 60.54, to: 65.24, zoom: {start: 1.02, punches: [[60.54, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 65.24, to: 67.56, zoom: {start: 1.03, punches: [[65.24, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 67.56, to: 70.04, zoom: {start: 1.04, punches: [[67.56, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.0); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    // the closing: the host alone, centred, the plate held in frame and still to the last frame
    {from: 70.04, to: 74.08, zoom: {start: 1.00, creep: 0, punches: []}, focusOn: () => host.position.toArray(),
     camera(t, k) { camera.position.set(0.62, 1.24, 2.62);
       camera.lookAt(0.62, 1.12, 0.5);
       L.face(host);
       L.act(host, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
  ],
  world(t) {
    friend.visible = t < 70.04;
    poster.position.set(t < 70.04 ? -0.42 : 0.62, t < 70.04 ? 2.16 : 2.42, -1.78);
    air.position.y = t * 0.02; air.rotation.y = t * 0.015;
    lampShade.rotation.z = Math.sin(t * 1.1) * 0.012;
    bulb.position.y = 2.52 + Math.sin(t * 1.1) * 0.006;
  },
});
