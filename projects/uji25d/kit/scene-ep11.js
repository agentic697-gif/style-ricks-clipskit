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

// ---------- the set: meja obat ----------
const wallTexX = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#f2f5f2'; g.fillRect(0, 0, w, h);
  brush(g, w, h, 'rgba(255,255,255,0.16)', 110, 70, 0.28); brush(g, w, h, 'rgba(0,0,0,0.10)', 70, 55, 0.18);
}, [2, 1]);
const floorTexX = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#dcdcd6'; g.fillRect(0, 0, w, h);
  const n = 4, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade((i + j) % 2 ? '#ffffff' : '#e8e8e8', (rnd() - 0.5) * 0.05); g.fillRect(i * t, j * t, t, t); }
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 5); line(g, 0, i * t, w, i * t, 5); }
}, [5, 1]);
M.wall.map = wallTexX; M.wall.needsUpdate = true;
M.floor.map = floorTexX; M.floor.needsUpdate = true;
add(new THREE.PlaneGeometry(9, 12), M.floor, [0, 0, -2], [-Math.PI / 2, 0, 0], false);
box(7, 3.2, 0.2, M.wall, [0, 1.6, -1.9], 0.01);
box(0.2, 3.2, 5, M.wall, [-3.4, 1.6, -0.6], 0.01);
add(new THREE.PlaneGeometry(1.05, 0.86), M.glass, [0.95, 1.92, -1.78], [0, 0, 0], false);
for (const dx of [-0.55, 0, 0.55]) box(0.06, 0.94, 0.1, M.frame, [0.95 + dx, 1.92, -1.76], 0.012);
box(1.2, 0.06, 0.1, M.frame, [0.95, 2.4, -1.76], 0.012); box(1.2, 0.08, 0.14, M.frame, [0.95, 1.44, -1.74], 0.012);
box(1.2, 0.05, 0.1, M.frame, [0.95, 1.92, -1.76], 0.012);
box(1.4, 0.05, 0.24, paint({color: '#e6e2d6', roughness: 0.7}), [1.30, 1.58, -1.80], 0.008, [0, 0, 0]);
add(new THREE.CylinderGeometry(0.05, 0.05, 0.13, 30), paint({color: '#e9e2d4', roughness: 0.6}), [0.85, 1.67, -1.80], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.045, 0.045, 0.11, 30), paint({color: '#2ec4b6', roughness: 0.6}), [1.05, 1.66, -1.80], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 30), paint({color: '#c0402e', roughness: 0.6}), [1.25, 1.665, -1.80], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 30), paint({color: '#ecad40', roughness: 0.6}), [1.45, 1.655, -1.80], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 30), paint({color: '#f2ece0', roughness: 0.6}), [1.65, 1.675, -1.80], [0, 0, 0]);
box(0.6, 0.06, 0.42, paint({color: '#dfe4e0', roughness: 0.7}), [1.30, 0.90, -1.50], 0.008, [0, 0, 0]);
box(0.06, 0.88, 0.06, paint({color: '#c3c8cc', roughness: 0.7}), [1.05, 0.44, -1.60], 0.008, [0, 0, 0]);
box(0.06, 0.88, 0.06, paint({color: '#c3c8cc', roughness: 0.7}), [1.55, 0.44, -1.60], 0.008, [0, 0, 0]);
// the poster stays the channel marker on every set
poster.position.set(-0.42, 2.16, -1.78);

const poster = box(0.58, 0.29, 0.03, M.poster, [-0.42, 2.16, -1.78], 0.012);

// ---------- the surface ----------
const TT = 0.6;
box(1.00, 0.08, 0.56, paint({color: '#e9e4d8', roughness: 0.6}), [-0.05, TT - 0.04, 0.30], 0.012);
for (const dx of [-0.44, 0.44]) for (const dz of [-0.22, 0.22]) box(0.05, TT - 0.08, 0.05, paint({color: '#b8bcc0', metalness: 0.3, roughness: 0.4}), [-0.05 + dx, (TT - 0.08) / 2, 0.30 + dz], 0.01);

add(new THREE.CylinderGeometry(0.055, 0.055, 0.13, 32), paint({color: '#e9e2d4', roughness: 0.55}), [-0.13, TT + 0.065, 0.32], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.058, 0.058, 0.022, 32), paint({color: '#2ec4b6', roughness: 0.55}), [-0.13, TT + 0.14, 0.32], [0, 0, 0]);
add(new THREE.CapsuleGeometry(0.02, 0.045, 8, 18), paint({color: '#f0d24a', roughness: 0.55}), [0.10, TT + 0.022, 0.30], [0, 0.3, Math.PI / 2]);
add(new THREE.CapsuleGeometry(0.02, 0.045, 8, 18), paint({color: '#f6f1e6', roughness: 0.55}), [0.17, TT + 0.022, 0.35], [0, -0.4, Math.PI / 2]);

// a plant in the corner, for depth on the right
add(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 20), paint({color: '#c0703f', roughness: 0.8}), [1.55, 0.12, -1.15]);
for (const [dx, dy, dz, r, col] of [[0, 0.42, 0, 0.16, '#4d8a4a'], [-0.1, 0.34, 0.06, 0.12, '#5f9c58'], [0.1, 0.36, -0.05, 0.12, '#427a40'], [0.02, 0.55, 0.02, 0.1, '#6aa862']])
  add(new THREE.SphereGeometry(r, 16, 12), paint({color: col, roughness: 0.9}), [1.55 + dx, dy + 0.1, -1.15 + dz]);

// a hanging lamp, its warm pool of light over the table
add(new THREE.CylinderGeometry(0.018, 0.018, 0.6, 8), M.chrome, [-0.05, 2.9, 0.3], [0, 0, 0], false);
const lampShade = add(new THREE.ConeGeometry(0.2, 0.18, 24, 1, true), M.mustard, [-0.05, 2.56, 0.3], [Math.PI, 0, 0], false);
const bulb = add(new THREE.SphereGeometry(0.05, 20, 14), M.lamp, [-0.05, 2.52, 0.3], [0, 0, 0], false);

scene.add(new THREE.HemisphereLight('#ffffff', '#8b8f8b', 1.1));
const sun = new THREE.DirectionalLight('#f2f8ff', 0.95); sun.position.set(2.0, 3.4, 2.4); sun.target.position.set(0.2, 0.9, 0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -3; sun.shadow.camera.right = 3; sun.shadow.camera.top = 4; sun.shadow.camera.bottom = -2; sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);
const win = new THREE.PointLight('#ffeecb', 1.6, 5, 1.7); win.position.set(0.9, 1.9, -1.3); scene.add(win);
const warm = new THREE.PointLight('#ffe9cc', 0.7, 3.2, 1.8); warm.position.set(-0.05, 2.45, 0.35); scene.add(warm);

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
  prop1(k, t = 0, a = 1) { camera.position.set(...mix([-0.44, 1.01, 0.99], [-0.4, 1.05, 1.03], smooth(k)));
    camera.lookAt(-0.13, 0.71, 0.32); camera.position.y += drift(t, a * 2.1) * 0.4; },
  prop2(k, t = 0, a = 1) { camera.position.set(...mix([-0.02, 1.0, 0.98], [0.02, 1.04, 1.02], smooth(k)));
    camera.lookAt(0.14, 0.67, 0.33); camera.position.y += drift(t, a * 2.1) * 0.4; },
  friendSide(k, t = 0, a = 1) { camera.position.set(...mix([0.92, 1.10, 2.58], [0.84, 1.09, 2.40], smooth(k)));
    camera.lookAt(...mix([0.24, 0.96, 0.40], [0.16, 0.94, 0.36], smooth(k)));
    camera.position.y += drift(t, a * 1.8); },
  friendFace(k, t = 0, a = 1) { camera.position.set(...mix([-0.02, 1.22, 0.72], [0.02, 1.21, 0.60], smooth(k)));
    camera.lookAt(-0.19, 1.06, -0.42); camera.position.x += drift(t, a * 2.0) * 0.6; },
  leftTwo(k, t = 0, a = 1) { camera.position.set(...mix([-0.95, 1.16, 2.20], [-0.86, 1.15, 2.02], smooth(k)));
    camera.lookAt(...mix([0.24, 0.98, -0.10], [0.30, 0.98, -0.14], smooth(k)));
    camera.position.y += drift(t, a * 1.4); },
};

// ---------- the Short: 55.84 s, built from the delivered VO ----------
L.play({
  seconds: 55.84,
  fps: 24,
  captions: [
    [0.00, 1.02, 'Eh, kok bisa?'],
    [1.72, 2.70, 'Antibiotik bukan'],
    [2.74, 3.62, 'obat flu.'],
    [3.80, 4.80, 'Tapi kamu minum'],
    [4.84, 5.48, 'tiap kali hidung'],
    [5.52, 7.36, 'meler. WHO bilang'],
    [7.60, 8.04, 'resistensi'],
    [8.08, 8.44, 'bakteri'],
    [8.48, 9.04, 'berhubungan'],
    [9.08, 9.32, 'dengan'],
    [9.34, 10.00, 'lebih dari empat'],
    [10.04, 11.06, 'koma tujuh juta'],
    [11.10, 11.78, 'kematian di dunia'],
    [11.82, 12.17, 'tahun dua ribu'],
    [12.19, 12.66, 'dua puluh satu.'],
    [13.44, 13.98, 'Dan ini'],
    [14.02, 14.52, 'bukan cerita'],
    [14.56, 15.22, 'masa depan.'],
    [15.62, 15.97, 'Antara dua ribu'],
    [15.99, 16.78, 'delapan belas dan'],
    [16.82, 17.17, 'dua ribu'],
    [17.19, 17.40, 'dua puluh tiga,'],
    [18.08, 18.66, 'resistensi naik'],
    [18.70, 19.05, 'di lebih'],
    [19.07, 19.42, 'dari empat'],
    [19.44, 20.22, 'puluh persen'],
    [20.26, 20.61, 'kombinasi'],
    [20.64, 21.14, 'kuman dan'],
    [21.18, 21.70, 'antibiotik'],
    [21.74, 22.42, 'yang dipantau.'],
    [22.68, 23.32, 'Naiknya'],
    [23.36, 23.96, 'lima sampai'],
    [24.00, 25.58, 'lima belas persen'],
    [25.62, 26.12, 'per tahun.'],
    [26.80, 27.54, 'Yang bikin'],
    [27.58, 27.93, 'masalah'],
    [27.95, 28.76, 'bukan cuma satu'],
    [28.80, 29.20, 'orang yang minum'],
    [29.24, 29.98, 'antibiotik salah.'],
    [30.46, 31.12, 'Masalahnya,'],
    [31.28, 31.90, 'kuman yang kebal'],
    [31.94, 33.12, 'itu pindah.'],
    [33.16, 34.20, 'Ke keluarga kamu.'],
    [34.46, 35.26, 'Ke rumah sakit.'],
    [35.68, 36.44, 'WHO bilang'],
    [36.50, 36.86, 'infeksi'],
    [36.90, 37.36, 'yang kebal obat'],
    [37.40, 37.86, 'jadi lebih sulit'],
    [37.90, 38.44, 'diobati,'],
    [38.58, 39.54, 'lebih lama, dan'],
    [39.58, 40.24, 'lebih mahal.'],
    [40.70, 41.18, 'Yang ngeri bukan'],
    [41.22, 41.94, 'satu resep.'],
    [42.16, 42.68, 'Yang ngeri,'],
    [42.88, 43.32, 'obatnya'],
    [43.36, 44.24, 'habis satu'],
    [44.28, 44.94, 'per satu,'],
    [45.12, 46.30, 'dan infeksi biasa'],
    [46.50, 46.90, 'balik jadi'],
    [46.94, 47.50, 'berbahaya.'],
    [47.92, 48.66, 'Jadi besok,'],
    [48.76, 49.24, 'kalau dokter'],
    [49.28, 49.56, 'bilang'],
    [49.58, 49.88, 'nggak perlu'],
    [49.90, 50.48, 'antibiotik,'],
    [50.68, 52.22, 'jangan minta. Eh,'],
    [52.40, 52.80, 'kok bisa?'],
    [53.26, 53.76, 'Ya bisa.'],
    [54.18, 54.98, 'Besok ada lagi'],
    [55.02, 55.58, 'yang lebih aneh.'],
  ],
  shots: [
    {from: 0.00, to: 1.80, zoom: {start: 1.02, punches: [[0.00, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wideLow(k, t, 1.0); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 1.80, to: 3.58, zoom: {start: 1.03, punches: [[1.80, 0.06]]}, focusOn: () => [-0.13, 0.71, 0.32],
     camera(t, k) { CAM.prop1(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 3.58, to: 6.04, zoom: {start: 1.04, punches: [[3.58, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.4); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 6.04, to: 12.62, zoom: {start: 1.05, punches: [[6.04, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 12.62, to: 15.18, zoom: {start: 1.02, punches: [[12.62, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.2); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'angry', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 15.18, to: 22.38, zoom: {start: 1.03, punches: [[15.18, 0.06]]}, focusOn: () => [0.14, 0.67, 0.33],
     camera(t, k) { CAM.prop2(k, t, 1.4); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 22.38, to: 26.08, zoom: {start: 1.04, punches: [[22.38, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.0); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 26.08, to: 29.94, zoom: {start: 1.05, punches: [[26.08, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 29.94, to: 33.10, zoom: {start: 1.02, punches: [[29.94, 0.1]]}, focusOn: () => [-0.13, 0.71, 0.32],
     camera(t, k) { CAM.prop1(k, t, 1.4); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 33.10, to: 35.22, zoom: {start: 1.03, punches: [[33.10, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendFace(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 35.22, to: 40.20, zoom: {start: 1.04, punches: [[35.22, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 40.20, to: 41.90, zoom: {start: 1.05, punches: [[40.20, 0.06]]}, focusOn: () => [0.14, 0.67, 0.33],
     camera(t, k) { CAM.prop2(k, t, 1.4); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 41.90, to: 47.46, zoom: {start: 1.02, punches: [[41.90, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.0); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'angry', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 47.46, to: 52.34, zoom: {start: 1.03, punches: [[47.46, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    // the closing: the host alone, centred, the plate held in frame and still to the last frame
    {from: 52.34, to: 55.84, zoom: {start: 1.00, creep: 0, punches: []}, focusOn: () => host.position.toArray(),
     camera(t, k) { camera.position.set(0.62, 1.24, 2.62);
       camera.lookAt(0.62, 1.12, 0.5);
       L.face(host);
       L.act(host, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
  ],
  world(t) {
    friend.visible = t < 52.34;
    poster.position.set(t < 52.34 ? -0.42 : 0.62, t < 52.34 ? 2.16 : 2.42, -1.78);
    air.position.y = t * 0.02; air.rotation.y = t * 0.015;
    lampShade.rotation.z = Math.sin(t * 1.1) * 0.012;
    bulb.position.y = 2.52 + Math.sin(t * 1.1) * 0.006;
  },
});
