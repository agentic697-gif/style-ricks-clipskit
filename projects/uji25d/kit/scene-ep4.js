// Episode 4 "Sosis" for Eh Kok Bisa. Same look as episode 2 (room, host, seated friend, channel plate).
// Props for this episode: a plate of sausages on the side table and a pack of processed meat with the class 1 badge.
//   node tools/kit_render.mjs projects/uji25d/kit/scene-ep4.js /tmp/p4 0-3
import {makeLook} from '/cartoon/look.js';
import {drawPerson} from '/cartoon/person.js';

const L = makeLook({bg: '#e6d9c0', fog: '#e8d8bc', fogDensity: 0.021, exposure: 0.91, focus: 2.0, blur: 6.5,
                    bloom: [0.24, 0.45, 0.95], lineWidth: 2.4, seed: 41});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, at, mix, smooth} = L;
const F = '"Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", "DejaVu Sans", sans-serif';

// ---------- painted textures ----------
const floorTex = tex(1024, 1024, (g, w, h) => {
  const n = 4, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade((i + j) % 2 ? '#ded2bb' : '#c8b99e', (rnd() - 0.5) * 0.05); g.fillRect(i * t, j * t, t, t); }
  brush(g, w, h, '#ffffff', 40, 60, 0.07);
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 5); line(g, 0, i * t, w, i * t, 5); }
}, [5, 5]);
const wallTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#efe3ca'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#f8eed6', 110, 70, 0.28); brush(g, w, h, '#dccbaa', 70, 55, 0.18);
}, [2, 1]);
const woodTex = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#c08a52'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#d39c60', 60, 90, 0.25); brush(g, w, h, '#a9743f', 40, 70, 0.2);
  for (let i = 0; i <= 4; i++) line(g, 0, i * h / 4, w, i * h / 4 + (rnd() - 0.5) * 8, 5);
}, [3, 1]);
const packTex = tex(512, 640, (g, w, h) => {              // the processed meat pack's label
  g.fillStyle = '#c0402e'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#d4513c', 40, 90, 0.3);
  g.fillStyle = '#f7f1e6'; g.fillRect(0, h * 0.30, w, h * 0.30);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#c0402e'; g.font = `900 64px ${F}`; g.fillText('OLAHAN', w / 2, h * 0.45);
  g.fillStyle = '#f7f1e6'; g.font = `900 34px ${F}`; g.fillText('DAGING', w / 2, h * 0.70);
  g.fillStyle = '#1f2340'; g.beginPath(); g.arc(w * 0.78, h * 0.14, w * 0.13, 0, 7); g.fill();
  g.fillStyle = '#f7f1e6'; g.font = `900 84px ${F}`; g.fillText('1', w * 0.78, h * 0.145);
  line(g, 0, 3, w, 3, 6); line(g, 0, h - 3, w, h - 3, 6);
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
  plate: paint({color: '#f6f1e6', roughness: 0.5}), plateIn: paint({color: '#e8e0d0', roughness: 0.6}),
  sausage: paint({color: '#a8503a', roughness: 0.55}), sausageHot: paint({color: '#b85a3c', roughness: 0.55}),
  pack: paint({color: '#c0402e', roughness: 0.6}),
};
M.glass.color.setScalar(0.98); M.lamp.color.multiplyScalar(1.15);

// ---------- the room ----------
add(new THREE.PlaneGeometry(9, 12), M.floor, [0, 0, -2], [-Math.PI / 2, 0, 0], false);
box(7, 3.2, 0.2, M.wall, [0, 1.6, -1.9], 0.01);
box(0.2, 3.2, 5, M.wall, [-3.4, 1.6, -0.6], 0.01);
box(4.2, 0.1, 0.02, M.mustard, [0.1, 1.06, -1.79], 0.004);

add(new THREE.PlaneGeometry(1.05, 0.86), M.glass, [0.95, 1.92, -1.78], [0, 0, 0], false);
for (const dx of [-0.55, 0, 0.55]) box(0.06, 0.94, 0.1, M.frame, [0.95 + dx, 1.92, -1.76], 0.012);
box(1.2, 0.06, 0.1, M.frame, [0.95, 2.4, -1.76], 0.012); box(1.2, 0.08, 0.14, M.frame, [0.95, 1.44, -1.74], 0.012);
box(1.2, 0.05, 0.1, M.frame, [0.95, 1.92, -1.76], 0.012);

const poster = box(0.58, 0.29, 0.03, M.poster, [-0.42, 2.16, -1.78], 0.012);

// ---------- the side table ----------
const TT = 0.6;
box(1.0, 0.07, 0.56, M.wood, [-0.05, TT - 0.035, 0.3], 0.015);
for (const dx of [-0.44, 0.44]) for (const dz of [-0.22, 0.22]) box(0.06, TT - 0.07, 0.06, M.navy, [-0.05 + dx, (TT - 0.07) / 2, 0.3 + dz], 0.012);

// ---------- the plate of sausages ----------
const PL = {x: -0.10, z: 0.31};
add(new THREE.CylinderGeometry(0.20, 0.185, 0.014, 40), M.plate, [PL.x, TT + 0.007, PL.z]);
add(new THREE.CylinderGeometry(0.155, 0.155, 0.012, 40), M.plateIn, [PL.x, TT + 0.014, PL.z]);
const SAUS = [[-0.055, 0.020, 0.30, 0.14], [0.020, -0.030, 0.42, -0.10], [0.070, 0.030, 0.34, 0.30], [-0.010, 0.055, 0.22, -0.35]];
for (let i = 0; i < SAUS.length; i++) {
  const [dx, dz, yaw, tilt] = SAUS[i];
  add(new THREE.CapsuleGeometry(0.026, 0.15, 8, 18), i % 2 ? M.sausageHot : M.sausage,
      [PL.x + dx, TT + 0.045, PL.z + dz], [0, yaw, Math.PI / 2 + tilt * 0.12]);
}

// ---------- the pack, standing next to the plate, class 1 badge on the corner ----------
const PK = {x: 0.29, y: TT + 0.105, z: 0.31};
box(0.15, 0.21, 0.05, M.pack, [PK.x, PK.y, PK.z], 0.008, [0, -0.22, 0]);
add(new THREE.PlaneGeometry(0.135, 0.19), paint({map: packTex, roughness: 0.55}), [PK.x + 0.012, PK.y, PK.z + 0.030], [0, -0.22, 0], false);

// a plant in the corner
add(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 20), paint({color: '#c0703f', roughness: 0.8}), [1.55, 0.12, -1.15]);
for (const [dx, dy, dz, r, col] of [[0, 0.42, 0, 0.16, '#4d8a4a'], [-0.1, 0.34, 0.06, 0.12, '#5f9c58'], [0.1, 0.36, -0.05, 0.12, '#427a40'], [0.02, 0.55, 0.02, 0.1, '#6aa862']])
  add(new THREE.SphereGeometry(r, 16, 12), paint({color: col, roughness: 0.9}), [1.55 + dx, dy + 0.1, -1.15 + dz]);

// a hanging lamp over the table
add(new THREE.CylinderGeometry(0.018, 0.018, 0.6, 8), M.chrome, [-0.05, 2.9, 0.3], [0, 0, 0], false);
const lampShade = add(new THREE.ConeGeometry(0.2, 0.18, 24, 1, true), M.mustard, [-0.05, 2.56, 0.3], [Math.PI, 0, 0], false);
const bulb = add(new THREE.SphereGeometry(0.05, 20, 14), M.lamp, [-0.05, 2.52, 0.3], [0, 0, 0], false);

// ---------- light ----------
scene.add(new THREE.HemisphereLight('#fff2dc', '#8b7a63', 0.95));
const sun = new THREE.DirectionalLight('#ffe6bd', 1.2); sun.position.set(2.0, 3.4, 2.4); sun.target.position.set(0.2, 0.9, 0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -3; sun.shadow.camera.right = 3; sun.shadow.camera.top = 4; sun.shadow.camera.bottom = -2; sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);
const win = new THREE.PointLight('#ffeecb', 2.0, 5, 1.7); win.position.set(0.9, 1.9, -1.3); scene.add(win);
const warm = new THREE.PointLight('#ffd9a0', 1.6, 3.0, 1.8); warm.position.set(-0.05, 2.45, 0.35); scene.add(warm);

// ---------- the host ----------
const host = L.person({seed: 12, hat: false, hair: '#4a3126', top: '#2ec4b6', topShade: '#1e8e86', apron: null, buttons: false,
                       zip: true, collar: null, face: 'shock', holding: 'none'}, [0.62, 0, 0.5], 1.76, 0.3);
// ---------- the friend, seated ----------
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
  // the plate of sausages, shallow focus
  plate(k, t = 0, a = 1) { camera.position.set(...mix([-0.50, 1.02, 1.04], [-0.45, 1.01, 0.94], smooth(k)));
    camera.lookAt(PL.x, 0.71, PL.z); camera.position.y += drift(t, a * 2.1) * 0.4; },
  // the pack with the class 1 badge
  pack(k, t = 0, a = 1) { camera.position.set(...mix([0.06, 1.03, 1.00], [0.10, 1.02, 0.90], smooth(k)));
    camera.lookAt(0.29, 0.73, 0.31); camera.position.y += drift(t, a * 2.3) * 0.4; },
  // plate and pack together, the friend behind them
  props(k, t = 0, a = 1) { camera.position.set(...mix([-0.42, 1.10, 1.46], [-0.36, 1.09, 1.32], smooth(k)));
    camera.lookAt(0.02, 0.80, 0.32); camera.position.y += drift(t, a * 1.9) * 0.5; },
  friendSide(k, t = 0, a = 1) { camera.position.set(...mix([0.92, 1.10, 2.58], [0.84, 1.09, 2.40], smooth(k)));
    camera.lookAt(...mix([0.24, 0.96, 0.40], [0.16, 0.94, 0.36], smooth(k)));
    camera.position.y += drift(t, a * 1.8); },
  friendFace(k, t = 0, a = 1) { camera.position.set(...mix([-0.02, 1.22, 0.72], [0.02, 1.21, 0.60], smooth(k)));
    camera.lookAt(-0.19, 1.06, -0.42); camera.position.x += drift(t, a * 2.0) * 0.6; },
  leftTwo(k, t = 0, a = 1) { camera.position.set(...mix([-0.95, 1.16, 2.20], [-0.86, 1.15, 2.02], smooth(k)));
    camera.lookAt(...mix([0.24, 0.98, -0.10], [0.30, 0.98, -0.14], smooth(k)));
    camera.position.y += drift(t, a * 1.4); },
};

// ---------- the Short: 77.16 s, twenty-three shots ----------
L.play({
  seconds: 77.16,
  fps: 24,
  captions: [
    [0.00, 1.14, 'Eh, kok bisa?'],
    [1.66, 2.40, 'Sosis ini bukan'],
    [2.44, 3.18, 'cuma makanan.'],
    [3.64, 4.62, 'Ini kategori.'],
    [5.38, 5.73, 'Tahun dua ribu'],
    [5.75, 7.06, 'lima belas, badan'],
    [7.10, 8.06, 'kanker milik WHO,'],
    [8.10, 9.40, 'namanya IARC,'],
    [9.44, 10.42, 'ngumpulin bukti'],
    [10.46, 10.96, 'soal daging'],
    [11.00, 11.48, 'olahan.'],
    [11.84, 12.20, 'Kesimpulannya'],
    [12.24, 13.22, 'satu: daging'],
    [13.26, 14.34, 'olahan bikin'],
    [14.38, 15.08, 'kanker.'],
    [15.14, 16.30, 'Kategori satu.'],
    [16.62, 17.10, 'Kategori'],
    [17.14, 17.56, 'yang sama'],
    [17.60, 18.40, 'dengan rokok.'],
    [19.08, 19.90, 'Dan kategori satu'],
    [19.94, 20.88, 'itu bukan soal'],
    [20.92, 21.72, 'seberapa bahaya.'],
    [21.98, 23.04, 'Itu soal seberapa'],
    [23.08, 24.24, 'yakin ilmuwannya.'],
    [24.28, 25.44, 'Rokok dan sosis'],
    [25.48, 26.32, 'sama sama satu,'],
    [26.52, 27.20, 'tapi risikonya'],
    [27.24, 27.96, 'beda jauh.'],
    [28.36, 29.16, 'Tapi jangan panik'],
    [29.20, 29.52, 'dulu.'],
    [29.86, 30.64, 'Ini bukan berarti'],
    [30.68, 31.18, 'sosis sama'],
    [31.22, 31.60, 'bahayanya'],
    [31.64, 32.28, 'dengan rokok.'],
    [32.70, 33.34, 'Yang mereka'],
    [33.38, 33.72, 'hitung'],
    [33.74, 34.34, 'lebih spesifik:'],
    [34.74, 35.38, 'tiap lima puluh'],
    [35.42, 35.84, 'gram daging'],
    [35.88, 36.64, 'olahan sehari,'],
    [36.88, 37.23, 'risiko'],
    [37.25, 37.62, 'kanker usus'],
    [37.66, 38.22, 'besar naik'],
    [38.26, 38.63, 'delapan'],
    [38.67, 39.44, 'belas persen.'],
    [39.48, 40.78, 'Dan IARC sendiri'],
    [40.82, 41.17, 'bilang,'],
    [41.20, 41.82, 'untuk satu'],
    [41.86, 42.54, 'orang risikonya'],
    [42.58, 43.24, 'masih kecil.'],
    [43.66, 44.80, 'Tapi risikonya'],
    [44.84, 46.08, 'naik terus, tiap'],
    [46.12, 46.80, 'lima puluh gram,'],
    [46.84, 48.70, 'tiap hari, tanpa'],
    [48.74, 49.34, 'kamu ngitung.'],
    [50.10, 50.45, 'Karena'],
    [50.47, 50.90, 'daging olahan'],
    [50.94, 51.68, 'ada di mana mana.'],
    [52.04, 53.73, 'Sosis. Nugget.'],
    [53.77, 55.20, 'Kornet. Ham.'],
    [55.70, 56.28, 'Kamu nggak pernah'],
    [56.32, 56.96, 'bilang mau makan'],
    [57.00, 57.66, 'daging olahan.'],
    [57.98, 58.60, 'Kamu cuma bilang'],
    [58.64, 59.42, 'mau sarapan.'],
    [60.18, 60.90, 'Yang bikin ngeri'],
    [60.94, 62.14, 'bukan satu sosis.'],
    [62.60, 63.42, 'Yang bikin ngeri,'],
    [63.60, 64.22, 'kamu makan yang'],
    [64.26, 65.22, 'sama tiap hari'],
    [65.26, 65.86, 'dan nggak pernah'],
    [65.90, 66.48, 'nganggap itu'],
    [66.52, 67.12, 'kebiasaan.'],
    [67.54, 68.16, 'Jadi besok,'],
    [68.20, 68.62, 'sebelum'],
    [68.66, 69.64, 'nambah, ingat:'],
    [70.02, 70.37, 'yang kamu'],
    [70.39, 70.74, 'panggang'],
    [70.76, 71.46, 'bukan camilan.'],
    [71.84, 72.80, 'Itu utang.'],
    [73.38, 74.40, 'Eh, kok bisa?'],
    [74.86, 75.36, 'Ya bisa.'],
    [75.72, 76.38, 'Besok ada lagi'],
    [76.42, 76.94, 'yang lebih aneh.'],
  ],
  shots: [
    {from: 0.00, to: 1.50, zoom: {start: 1.02, punches: [[0, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wideLow(k, t, 1); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: -2 + 3 * Math.sin(t * 2.6)}); }},
    // the plate: this is not just food
    {from: 1.50, to: 3.40, zoom: {start: 1.04, punches: [[1.5, 0.12]]}, focusOn: () => [PL.x, 0.71, PL.z],
     camera(t, k) { CAM.plate(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'shock', lean: 2, tilt: 2 * Math.sin(t * 2.2)}); }},
    // this is a category
    {from: 3.40, to: 5.20, zoom: {start: 1.05, punches: [[3.4, 0.10]]}, focusOn: () => [PK.x, 0.73, PK.z],
     camera(t, k) { CAM.pack(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'tired', lean: 2 + 2 * k, tilt: 3 - 4 * Math.sin(t * 2.1)}); }},
    {from: 5.20, to: 8.20, zoom: {start: 1.02, punches: [[5.2, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'down', tilt: 4 * Math.sin(t * 2.4)}); }},
    {from: 8.20, to: 11.70, zoom: {start: 1.04, punches: [[8.2, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'smirk', lean: 3, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    // the verdict
    {from: 11.70, to: 15.10, zoom: {start: 1.02, punches: [[11.7, 0.12], [13.4, 0.05]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'shock', lean: 1, tilt: 2 * Math.sin(t * 1.7), blink: t > 14.6 && t < 14.7}); }},
    // class 1, same as cigarettes
    {from: 15.10, to: 18.60, zoom: {start: 1.03, punches: [[15.1, 0.11]]}, focusOn: () => [PK.x, 0.73, PK.z],
     camera(t, k) { CAM.pack(k, t, 1.2); L.face(host); L.face(friend);
       L.act(host, {face: 'down', tilt: 2 * Math.sin(t * 2.4)}); }},
    {from: 18.60, to: 21.90, zoom: {start: 1.03, punches: [[18.6, 0.09]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 2, tilt: 3 * Math.sin(t * 2.2)}); }},
    {from: 21.90, to: 24.40, zoom: {start: 1.02, punches: [[21.9, 0.09]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend);
       L.act(host, {face: 'smirk', lean: 2, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 24.40, to: 28.20, zoom: {start: 1.02, punches: [[24.4, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.leftTwo(k, t, 1); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', tilt: 2 * Math.sin(t * 2.2)}); }},
    // don't panic yet
    {from: 28.20, to: 32.50, zoom: {start: 1.04, punches: [[28.2, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'smirk', lean: 2, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 32.50, to: 34.60, zoom: {start: 1.03, punches: [[32.5, 0.09]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'tired', lean: 1, tilt: 2 * Math.sin(t * 2.0)}); }},
    // the number: 50 g a day, 18 percent
    {from: 34.60, to: 38.90, zoom: {start: 1.03, punches: [[34.6, 0.11]]}, focusOn: () => [PL.x, 0.71, PL.z],
     camera(t, k) { CAM.plate(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'down', tilt: 3 * Math.sin(t * 2.2)}); }},
    {from: 38.90, to: 43.40, zoom: {start: 1.02, punches: [[38.9, 0.09]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'tired', lean: 2 + 2 * k, tilt: 3 * Math.sin(t * 1.9)}); }},
    {from: 43.40, to: 49.40, zoom: {start: 1.03, punches: [[43.4, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'shock', lean: 2, tilt: -3 + 4 * Math.sin(t * 2.4), armL: -12}); }},
    {from: 49.40, to: 52.00, zoom: {start: 1.04, punches: [[49.4, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1, tilt: 2 * Math.sin(t * 2.0)}); }},
    // sosis. nugget. kornet. ham.
    {from: 52.00, to: 55.50, zoom: {start: 1.03, punches: [[52.0, 0.12], [53.9, 0.06]]}, focusOn: () => [PL.x, 0.71, PL.z],
     camera(t, k) { CAM.plate(k, t, 1.5); L.face(host); L.face(friend);
       L.act(host, {face: 'down', tilt: 2 * Math.sin(t * 2.6)}); }},
    {from: 55.50, to: 59.60, zoom: {start: 1.02, punches: [[55.5, 0.09]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.2); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'tired', lean: 1, tilt: 2 * Math.sin(t * 2.0)}); }},
    {from: 59.60, to: 62.40, zoom: {start: 1.03, punches: [[59.6, 0.09]]}, focusOn: () => [PL.x, 0.71, PL.z],
     camera(t, k) { CAM.plate(k, t, 1.3); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'down', tilt: 3 * Math.sin(t * 2.2)}); }},
    {from: 62.40, to: 67.30, zoom: {start: 1.02, punches: [[62.4, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'angry', lean: 2, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 67.30, to: 70.00, zoom: {start: 1.03, punches: [[67.3, 0.09]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'smirk', lean: 1, tilt: 2 * Math.sin(t * 2.0)}); }},
    {from: 70.00, to: 73.30, zoom: {start: 1.02, punches: [[70.0, 0.08]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.1); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 2, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    // the closing: the host alone, centred, the plate above, the tagline in beats
    {from: 73.30, to: 77.16, zoom: {start: 1.00, creep: 0.06, punches: []}, focusOn: () => host.position.toArray(),
     camera(t, k) { camera.position.set(...mix([0.62, 1.27, 2.40], [0.62, 1.26, 2.18], smooth(k)));
       camera.lookAt(0.62, 1.15, 0.5);
       camera.position.y += drift(t, 1.4);
       L.face(host);
       L.act(host, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
  ],
  world(t) {
    friend.visible = t < 73.30;
    poster.position.set(t < 73.30 ? -0.42 : 0.62, t < 73.30 ? 2.16 : 2.55, -1.78);
    air.position.y = t * 0.02; air.rotation.y = t * 0.015;
    lampShade.rotation.z = Math.sin(t * 1.1) * 0.012;
    bulb.position.y = 2.52 + Math.sin(t * 1.1) * 0.006;
  },
});
