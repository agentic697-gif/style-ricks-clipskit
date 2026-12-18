// Episode 3 "Duduk" for Eh Kok Bisa. Same look as episode 2 (room, host, seated friend, channel plate).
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

// ---------- the room ----------
add(new THREE.PlaneGeometry(9, 12), M.floor, [0, 0, -2], [-Math.PI / 2, 0, 0], false);
box(7, 3.2, 0.2, M.wall, [0, 1.6, -1.9], 0.01);
box(0.2, 3.2, 5, M.wall, [-3.4, 1.6, -0.6], 0.01);
box(4.2, 0.1, 0.02, M.mustard, [0.1, 1.06, -1.79], 0.004);        // a mustard stripe on the wall

// window, high on the back wall right
add(new THREE.PlaneGeometry(1.05, 0.86), M.glass, [0.95, 1.92, -1.78], [0, 0, 0], false);
for (const dx of [-0.55, 0, 0.55]) box(0.06, 0.94, 0.1, M.frame, [0.95 + dx, 1.92, -1.76], 0.012);
box(1.2, 0.06, 0.1, M.frame, [0.95, 2.4, -1.76], 0.012); box(1.2, 0.08, 0.14, M.frame, [0.95, 1.44, -1.74], 0.012);
box(1.2, 0.05, 0.1, M.frame, [0.95, 1.92, -1.76], 0.012);

// the poster, left of the window
const poster = box(0.58, 0.29, 0.03, M.poster, [-0.42, 2.16, -1.78], 0.012);

// ---------- the side table ----------
const TT = 0.6;                                                    // the table top
box(1.0, 0.07, 0.56, M.wood, [-0.05, TT - 0.035, 0.3], 0.015);
for (const dx of [-0.44, 0.44]) for (const dz of [-0.22, 0.22]) box(0.06, TT - 0.07, 0.06, M.navy, [-0.05 + dx, (TT - 0.07) / 2, 0.3 + dz], 0.012);

// ---------- the chair: a small wooden chair standing on the table ----------
const CH = {x: -0.08, z: 0.33, seat: TT + 0.105};
box(0.20, 0.016, 0.17, M.wood, [CH.x, CH.seat, CH.z], 0.008);                       // seat
box(0.20, 0.13, 0.014, M.wood, [CH.x, CH.seat + 0.073, CH.z - 0.083], 0.008);       // back
box(0.014, 0.13, 0.014, M.navy, [CH.x - 0.088, CH.seat + 0.073, CH.z - 0.083], 0.004);
box(0.014, 0.13, 0.014, M.navy, [CH.x + 0.088, CH.seat + 0.073, CH.z - 0.083], 0.004);
for (const sx of [-1, 1]) for (const sz of [-1, 1])
  box(0.014, 0.105, 0.014, M.wood, [CH.x + sx * 0.088, TT + 0.052, CH.z + sz * 0.072], 0.004);

// ---------- the clock: a desk clock, hands that run the wrong way ----------
const CK = {x: 0.29, y: TT + 0.125, z: 0.30};
add(new THREE.CylinderGeometry(0.082, 0.082, 0.04, 36), M.navy, [CK.x, CK.y, CK.z], [Math.PI / 2, 0, 0]);
add(new THREE.CylinderGeometry(0.09, 0.09, 0.018, 36), M.mustard, [CK.x, CK.y, CK.z + 0.006], [Math.PI / 2, 0, 0]);
add(new THREE.CircleGeometry(0.076, 44), new THREE.MeshBasicMaterial({map: dialTex, toneMapped: false}), [CK.x, CK.y, CK.z + 0.021], [0, 0, 0], false);
const hourHand = add(new THREE.BoxGeometry(0.011, 0.046, 0.005).translate(0, 0.021, 0), M.navy, [CK.x, CK.y, CK.z + 0.026], [0, 0, 0], false);
const minHand = add(new THREE.BoxGeometry(0.007, 0.066, 0.005).translate(0, 0.030, 0), M.navy, [CK.x, CK.y, CK.z + 0.030], [0, 0, 0], false);
for (const sx of [-1, 1]) box(0.016, 0.055, 0.016, M.navy, [CK.x + sx * 0.055, TT + 0.027, CK.z - 0.02], 0.004);
box(0.05, 0.016, 0.03, M.navy, [CK.x, TT + 0.008, CK.z - 0.02], 0.004);
box(0.10, 0.012, 0.05, M.mustard, [CK.x, TT + 0.052, CK.z - 0.02], 0.004);           // the clock's base

// a plant in the corner, for depth on the right
add(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 20), paint({color: '#c0703f', roughness: 0.8}), [1.55, 0.12, -1.15]);
for (const [dx, dy, dz, r, col] of [[0, 0.42, 0, 0.16, '#4d8a4a'], [-0.1, 0.34, 0.06, 0.12, '#5f9c58'], [0.1, 0.36, -0.05, 0.12, '#427a40'], [0.02, 0.55, 0.02, 0.1, '#6aa862']])
  add(new THREE.SphereGeometry(r, 16, 12), paint({color: col, roughness: 0.9}), [1.55 + dx, dy + 0.1, -1.15 + dz]);

// a hanging lamp, its warm pool of light over the table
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
  // the chair on the table, shallow focus
  chair(k, t = 0, a = 1) { camera.position.set(...mix([-0.52, 1.01, 1.02], [-0.47, 1.00, 0.92], smooth(k)));
    camera.lookAt(-0.08, 0.74, 0.33); camera.position.y += drift(t, a * 2.1) * 0.4; },
  // the clock, close: the hands run backwards in world()
  clock(k, t = 0, a = 1) { camera.position.set(...mix([0.16, 1.03, 0.98], [0.20, 1.02, 0.88], smooth(k)));
    camera.lookAt(0.29, 0.75, 0.31); camera.position.y += drift(t, a * 2.3) * 0.4; },
  // both props, the friend behind them
  props(k, t = 0, a = 1) { camera.position.set(...mix([-0.34, 1.10, 1.42], [-0.28, 1.09, 1.28], smooth(k)));
    camera.lookAt(0.06, 0.80, 0.32); camera.position.y += drift(t, a * 1.9) * 0.5; },
  friendSide(k, t = 0, a = 1) { camera.position.set(...mix([0.92, 1.10, 2.58], [0.84, 1.09, 2.40], smooth(k)));
    camera.lookAt(...mix([0.24, 0.96, 0.40], [0.16, 0.94, 0.36], smooth(k)));
    camera.position.y += drift(t, a * 1.8); },
  friendFace(k, t = 0, a = 1) { camera.position.set(...mix([-0.02, 1.22, 0.72], [0.02, 1.21, 0.60], smooth(k)));
    camera.lookAt(-0.19, 1.06, -0.42); camera.position.x += drift(t, a * 2.0) * 0.6; },
  leftTwo(k, t = 0, a = 1) { camera.position.set(...mix([-0.95, 1.16, 2.20], [-0.86, 1.15, 2.02], smooth(k)));
    camera.lookAt(...mix([0.24, 0.98, -0.10], [0.30, 0.98, -0.14], smooth(k)));
    camera.position.y += drift(t, a * 1.4); },
};

// ---------- the Short: 72.68 s, twenty-five shots ----------
L.play({
  seconds: 72.68,
  fps: 24,
  captions: [
    [0.00, 1.22, 'Eh, kok bisa?'],
    [1.88, 2.76, 'Kursi ini bukan'],
    [2.80, 3.66, 'tempat istirahat.'],
    [3.94, 4.96, 'Ini mesin waktu'],
    [5.00, 5.78, 'yang jalan'],
    [5.82, 6.36, 'ke belakang.'],
    [6.94, 7.54, 'Organisasi'],
    [7.58, 8.00, 'Kesehatan'],
    [8.04, 8.62, 'Dunia bilang,'],
    [8.96, 9.31, 'tiga puluh satu'],
    [9.33, 9.76, 'persen'],
    [9.80, 10.58, 'orang dewasa'],
    [10.62, 11.38, 'di dunia kurang'],
    [11.42, 12.70, 'gerak. Itu satu'],
    [12.74, 13.36, 'koma delapan'],
    [13.40, 14.02, 'miliar orang.'],
    [14.52, 15.38, 'Batas minimalnya'],
    [15.42, 15.77, 'cuma seratus lima'],
    [15.79, 16.64, 'puluh menit'],
    [16.68, 17.18, 'seminggu.'],
    [17.50, 17.98, 'Dua puluh satu'],
    [18.02, 19.12, 'menit sehari.'],
    [19.46, 20.18, 'Kurang dari satu'],
    [20.22, 20.80, 'video ini.'],
    [21.32, 21.68, 'Dan ini'],
    [21.72, 22.07, 'bukan cuma'],
    [22.09, 22.62, 'soal kamu.'],
    [23.08, 24.30, 'WHO bilang kurang'],
    [24.34, 24.86, 'gerak bikin'],
    [24.90, 25.36, 'dunia keluar dua'],
    [25.40, 25.96, 'puluh tujuh'],
    [26.00, 26.58, 'miliar'],
    [26.62, 27.40, 'dolar per tahun'],
    [27.44, 27.82, 'buat biaya'],
    [27.86, 28.38, 'kesehatan.'],
    [28.42, 29.72, 'Dan orang yang'],
    [29.76, 30.11, 'kurang'],
    [30.13, 30.64, 'gerak punya'],
    [30.68, 31.40, 'risiko kematian'],
    [31.44, 32.14, 'dua puluh sampai'],
    [32.18, 33.28, 'tiga puluh persen'],
    [33.32, 33.92, 'lebih tinggi.'],
    [34.34, 34.92, 'Bukan dua puluh'],
    [34.96, 35.31, 'persen'],
    [35.33, 36.08, 'lebih capek.'],
    [36.12, 37.06, 'Dua puluh persen'],
    [37.10, 38.30, 'lebih cepat mati.'],
    [39.00, 39.84, 'Duduk itu bukan'],
    [39.88, 40.46, 'cuma soal kurang'],
    [40.50, 40.94, 'gerak.'],
    [41.16, 42.22, 'WHO bilang diam'],
    [42.26, 42.80, 'yang lama'],
    [42.84, 43.46, 'berhubungan'],
    [43.50, 43.96, 'dengan kematian'],
    [44.00, 44.35, 'yang lebih'],
    [44.37, 45.60, 'tinggi: jantung,'],
    [45.90, 46.48, 'kanker,'],
    [46.78, 47.32, 'dan diabetes tipe'],
    [47.36, 48.86, 'dua. Dan ini'],
    [48.90, 49.42, 'bukan soal'],
    [49.46, 50.14, 'orang malas.'],
    [50.48, 51.34, 'Ini soal kursi'],
    [51.38, 52.06, 'yang kamu duduki'],
    [52.10, 52.90, 'delapan jam tiap'],
    [52.94, 54.10, 'hari. Di kantor,'],
    [54.34, 54.86, 'di mobil,'],
    [55.22, 55.62, 'di rumah.'],
    [56.32, 56.88, 'Yang ngeri bukan'],
    [56.92, 57.38, 'duduknya.'],
    [57.72, 58.52, 'Yang ngeri, kamu'],
    [58.56, 59.30, 'duduk sambil'],
    [59.34, 59.68, 'nunggu'],
    [59.70, 60.44, 'badan kamu rusak,'],
    [60.64, 61.14, 'dan nggak'],
    [61.18, 61.50, 'ada yang'],
    [61.52, 61.84, 'ngasih tahu.'],
    [62.56, 63.76, 'Jadi besok, tiap'],
    [63.80, 64.50, 'lima puluh menit,'],
    [64.54, 65.06, 'berdiri'],
    [65.10, 65.82, 'dua menit.'],
    [65.88, 66.70, 'Bukan olahraga.'],
    [67.00, 67.40, 'Cuma'],
    [67.44, 68.06, 'berhenti mati'],
    [68.10, 68.66, 'pelan pelan.'],
    [69.16, 70.16, 'Eh, kok bisa?'],
    [70.56, 71.06, 'Ya bisa.'],
    [71.50, 72.02, 'Besok ada lagi'],
    [72.06, 72.56, 'yang lebih aneh.'],
  ],
  shots: [
    {from: 0.00, to: 1.80, zoom: {start: 1.02, punches: [[0, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wideLow(k, t, 1); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: -2 + 3 * Math.sin(t * 2.6)}); }},
    // the chair on the table: this is not a place to rest
    {from: 1.80, to: 3.80, zoom: {start: 1.04, punches: [[1.8, 0.12]]}, focusOn: () => [CH.x, 0.74, CH.z],
     camera(t, k) { CAM.chair(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'shock', lean: 2, tilt: 2 * Math.sin(t * 2.2)}); }},
    // the clock: a time machine that runs backwards
    {from: 3.80, to: 6.60, zoom: {start: 1.06, punches: [[3.8, 0.10]]}, focusOn: () => [CK.x, 0.75, CK.z],
     camera(t, k) { CAM.clock(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'tired', lean: 2 + 2 * k, tilt: 3 - 4 * Math.sin(t * 2.1)}); }},
    {from: 6.60, to: 11.90, zoom: {start: 1.02, punches: [[6.6, 0.10], [8.9, 0.05]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'down', tilt: 4 * Math.sin(t * 2.4)}); }},
    {from: 11.90, to: 14.20, zoom: {start: 1.04, punches: [[11.9, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'smirk', lean: 3, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 14.20, to: 17.30, zoom: {start: 1.02, punches: [[14.2, 0.08]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'tired', lean: 2 + 2 * k, tilt: 3 * Math.sin(t * 2.0), armL: -12}); }},
    {from: 17.30, to: 19.30, zoom: {start: 1.03, punches: [[17.3, 0.11]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'down', tilt: 2 * Math.sin(t * 2.4)}); }},
    {from: 19.30, to: 21.10, zoom: {start: 1.05, punches: [[19.3, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 4 * k, tilt: -3 + 4 * Math.sin(t * 2.8), blink: t > 20.6 && t < 20.7}); }},
    {from: 21.10, to: 22.90, zoom: {start: 1.02, punches: [[21.1, 0.08]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendFace(k, t, 1); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 2, tilt: 2 * Math.sin(t * 2.2)}); }},
    {from: 22.90, to: 25.70, zoom: {start: 1.04, punches: [[22.9, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'shock', lean: 2 + 3 * k, tilt: -4 + 5 * Math.sin(t * 2.5), armL: -14}); }},
    {from: 25.70, to: 28.60, zoom: {start: 1.02, punches: [[25.7, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.3); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', tilt: 3 * Math.sin(t * 2.6)}); }},
    {from: 28.60, to: 34.10, zoom: {start: 1.02, punches: [[28.6, 0.12], [31.4, 0.05]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'shock', lean: 1, tilt: 2 * Math.sin(t * 1.7), blink: t > 33.2 && t < 33.3}); }},
    {from: 34.10, to: 36.00, zoom: {start: 1.03, punches: [[34.1, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendFace(k, t, 1); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 2, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 36.00, to: 39.00, zoom: {start: 1.03, punches: [[36.0, 0.09]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend);
       L.act(host, {face: 'angry', lean: 2, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    // after the pause: back to the chair
    {from: 39.00, to: 41.00, zoom: {start: 1.03, punches: [[39.0, 0.09]]}, focusOn: () => [CH.x, 0.74, CH.z],
     camera(t, k) { CAM.chair(k, t, 1.6); L.face(host); L.face(friend);
       L.act(host, {face: 'down', tilt: 3 * Math.sin(t * 2.2)}); }},
    {from: 41.00, to: 44.60, zoom: {start: 1.02, punches: [[41.0, 0.09]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'shock', lean: 2, tilt: -3 + 4 * Math.sin(t * 2.4)}); }},
    {from: 44.60, to: 48.20, zoom: {start: 1.03, punches: [[44.6, 0.11]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1, tilt: 2 * Math.sin(t * 2.0), armL: -10}); }},
    {from: 48.20, to: 50.30, zoom: {start: 1.04, punches: [[48.2, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'tired', lean: 2 + 2 * k, tilt: 3 * Math.sin(t * 1.9)}); }},
    {from: 50.30, to: 53.40, zoom: {start: 1.02, punches: [[50.3, 0.08]]}, focusOn: () => [CK.x, 0.75, CK.z],
     camera(t, k) { CAM.clock(k, t, 1.1); L.face(host); L.face(friend);
       L.act(host, {face: 'tired', lean: 2, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 53.40, to: 56.00, zoom: {start: 1.03, punches: [[53.4, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.leftTwo(k, t, 1); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'down', tilt: 2 * Math.sin(t * 2.2)}); }},
    {from: 56.00, to: 58.40, zoom: {start: 1.04, punches: [[56.0, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 2 + 2 * k, tilt: 3 * Math.sin(t * 1.9)}); }},
    {from: 58.40, to: 62.30, zoom: {start: 1.02, punches: [[58.4, 0.09]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.2); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'tired', lean: 1, tilt: 2 * Math.sin(t * 2.0)}); }},
    {from: 62.30, to: 66.70, zoom: {start: 1.02, punches: [[62.3, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1); L.face(host); L.face(friend); friendFace('happy');
       L.act(host, {face: 'smirk', lean: 2, tilt: 2 + 3 * Math.sin(t * 2.1), armL: -8}); }},
    {from: 66.70, to: 69.00, zoom: {start: 1.03, punches: [[66.7, 0.09]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'smirk', lean: 1, tilt: 2 * Math.sin(t * 2.0)}); }},
    // the closing: the host alone, centred, the plate above, the tagline in beats
    {from: 69.00, to: 72.68, zoom: {start: 1.00, creep: 0.06, punches: []}, focusOn: () => host.position.toArray(),
     camera(t, k) { camera.position.set(...mix([0.62, 1.27, 2.40], [0.62, 1.26, 2.18], smooth(k)));
       camera.lookAt(0.62, 1.15, 0.5);
       camera.position.y += drift(t, 1.4);
       L.face(host);
       L.act(host, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
  ],
  world(t) {
    friend.visible = t < 69.00;
    poster.position.set(t < 69.00 ? -0.42 : 0.62, t < 69.00 ? 2.16 : 2.55, -1.78);
    air.position.y = t * 0.02; air.rotation.y = t * 0.015;
    lampShade.rotation.z = Math.sin(t * 1.1) * 0.012;
    bulb.position.y = 2.52 + Math.sin(t * 1.1) * 0.006;
    hourHand.rotation.z = -t * 0.42; minHand.rotation.z = -t * 2.6;      // the wrong way round
  },
});
