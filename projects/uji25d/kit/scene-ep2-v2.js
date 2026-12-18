// Sample for "Eh Kok Bisa" (Indonesian health Shorts), in the Sen Yapardin 2.5D hand-drawn cartoon look.
// One 330 ml can of soda carries 35 g of sugar; here it stands next to the same sugar stacked as cubes.
//   python3 run.py cartoon /tmp/proj/scene.js --stills 0.4,2.4,4.3,6.0 --out /tmp/proj/out
//   python3 run.py cartoon /tmp/proj/scene.js --video --out /tmp/proj/out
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
const canTex = tex(256, 384, (g, w, h) => {           // the can's label, drawn on a flat panel on its front
  g.fillStyle = '#c8322b'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#d94a3f', 24, 50, 0.3);
  g.fillStyle = '#f7f1e6'; g.fillRect(0, h * 0.3, w, h * 0.34);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#c8322b'; g.font = `900 62px ${F}`; g.fillText('SODA', w / 2, h * 0.44);
  g.fillStyle = '#f7f1e6'; g.font = `900 26px ${F}`; g.fillText('330 ml', w / 2, h * 0.8);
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
  can: paint({color: '#c8322b', roughness: 0.45, metalness: 0.15}), chrome: paint({color: '#c3c8cc', metalness: 0.45, roughness: 0.3}),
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

// ---------- the side table: low, so the props sit at the host's hip ----------
const TT = 0.6;                                                    // the table top
box(1.0, 0.07, 0.56, M.wood, [-0.05, TT - 0.035, 0.3], 0.015);
for (const dx of [-0.44, 0.44]) for (const dz of [-0.22, 0.22]) box(0.06, TT - 0.07, 0.06, M.navy, [-0.05 + dx, (TT - 0.07) / 2, 0.3 + dz], 0.012);

// the can, standing on the table
add(new THREE.CylinderGeometry(0.052, 0.052, 0.16, 28), M.can, [-0.13, TT + 0.08, 0.44]);
add(new THREE.PlaneGeometry(0.078, 0.115), paint({map: canTex, roughness: 0.5}), [-0.13, TT + 0.08, 0.4935], [0, 0, 0], false);
add(new THREE.CylinderGeometry(0.038, 0.045, 0.02, 24), M.chrome, [-0.13, TT + 0.17, 0.44]);

// the sugar: nine cubes, three rows
const CUBE = 0.07;
for (let row = 0; row < 3; row++) {
  const count = 4 - row;
  for (let i = 0; i < count; i++) {
    const m = paint({color: shade('#f4efe2', (rnd() - 0.5) * 0.07), roughness: 0.9});
    box(CUBE, CUBE, CUBE, m, [0.06 + (i - (count - 1) / 2) * CUBE * 1.05, TT + CUBE / 2 + row * CUBE, 0.28], 0.014, [0, (rnd() - 0.5) * 0.14, 0]);
  }
}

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
// the kit draws only standing figures, so the straight legs are wiped off the same canvas and bent ones are
// drawn back on with the kit's own brush line; person.js is not touched.
const CHX = -0.20, CHZ = -0.45, SEAT = 0.39;                 // the kit figure's own hip sits at 0.387, so the seat is at 0.39
box(0.46, 0.06, 0.40, M.wood, [CHX, SEAT - 0.03, CHZ], 0.01);              // seat
box(0.46, 0.46, 0.05, M.wood, [CHX, SEAT + 0.23, CHZ - 0.175], 0.01);      // back
for (const sx of [-1, 1]) for (const sz of [-1, 1])
  box(0.05, SEAT - 0.06, 0.05, M.wood, [CHX + sx * 0.19, (SEAT - 0.06) / 2, CHZ + sz * 0.16], 0.008);

const seatedCanvas = (looks) => {
  const c = document.createElement('canvas');
  drawPerson(Object.assign({}, looks, {into: c}));
  const g = c.getContext('2d');
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(470, 1690, 460, 410); g.restore();
  const leg = (hx, kx, ax) => {
    line(g, hx, 1700, kx, 1830, 17, L.INK);           // thigh, foreshortened: the knee comes toward the lens
    line(g, kx, 1830, ax, 2030, 17, L.INK);           // shin, down to the floor
    line(g, ax, 2030, ax + 44, 2044, 15, L.INK);      // foot
  };
  leg(645, 618, 622); leg(757, 784, 780);
  return c;
};
const friend = L.person(seatedCanvas({seed: 31, hat: false, hair: '#3b2a1c', top: '#e2a53c', topShade: '#bf832a',
                                      apron: null, buttons: false, zip: true, face: 'smirk', holding: 'none'}),
                        [CHX, 0, CHZ + 0.02], 1.76, 0.24);

const air = L.dust(34, [-1.6, 0.4, -1.4], [1.4, 2.5, 1.0], '#fff3d8', 0.02, 0.5);

// ---------- the friend's face: swap the drawn canvas, never act() (act would redraw the legs standing) ----------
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

// ---------- the camera: framings inside the room, each one always moving ----------
const drift = (t, a) => Math.sin(t * a) * 0.006;                       // a hand-held breath, never a still frame
const CAM = {
  // the sample's own two-shot, host right, friend at the table
  wide(k, t = 0, a = 1) { camera.position.set(...mix([0.62, 1.12, 2.62], [0.54, 1.09, 2.40], smooth(k)));
    camera.lookAt(...mix([0.42, 1.00, 0.45], [0.28, 0.94, 0.40], smooth(k)));
    camera.position.y += drift(t, a * 1.7); },
  // a wider, lower two-shot for the opens and the close
  wideLow(k, t = 0, a = 1) { camera.position.set(...mix([0.70, 1.00, 3.05], [0.62, 1.02, 2.80], smooth(k)));
    camera.lookAt(...mix([0.34, 0.98, 0.30], [0.24, 0.96, 0.26], smooth(k)));
    camera.position.y += drift(t, a * 1.5); },
  // the host's face, close
  face(k, t = 0, a = 1) { camera.position.set(...mix([0.62, 1.30, 1.78], [0.62, 1.29, 1.66], smooth(k)));
    camera.lookAt(0.62, 1.04, 0.5); camera.position.x += drift(t, a * 1.9) * 0.6; },
  // the host, medium
  medium(k, t = 0, a = 1) { camera.position.set(...mix([0.62, 1.26, 2.10], [0.58, 1.25, 1.94], smooth(k)));
    camera.lookAt(0.58, 1.02, 0.5); camera.position.y += drift(t, a * 1.6); },
  // the sugar and the can, shallow focus
  sugar(k, t = 0, a = 1) { camera.position.set(...mix([-0.56, 1.14, 1.12], [-0.50, 1.13, 1.00], smooth(k)));
    camera.lookAt(0.07, 0.80, 0.30); camera.position.y += drift(t, a * 2.1) * 0.4; },
  // the can and the sugar on the table, the friend behind them, the caption below the can
  can(k, t = 0, a = 1) { camera.position.set(...mix([-0.74, 1.00, 1.04], [-0.68, 0.99, 0.94], smooth(k)));
    camera.lookAt(-0.12, 0.70, 0.42); camera.position.y += drift(t, a * 2.3) * 0.4; },
  // over the friend's shoulder, host in the middle distance
  friendSide(k, t = 0, a = 1) { camera.position.set(...mix([0.92, 1.10, 2.58], [0.84, 1.09, 2.40], smooth(k)));
    camera.lookAt(...mix([0.24, 0.96, 0.40], [0.16, 0.94, 0.36], smooth(k)));
    camera.position.y += drift(t, a * 1.8); },
  // the friend, close: the reaction shot
  friendFace(k, t = 0, a = 1) { camera.position.set(...mix([-0.02, 1.22, 0.72], [0.02, 1.21, 0.60], smooth(k)));
    camera.lookAt(-0.19, 1.06, -0.42); camera.position.x += drift(t, a * 2.0) * 0.6; },
  // from the left, both of them, the window behind
  leftTwo(k, t = 0, a = 1) { camera.position.set(...mix([-0.95, 1.16, 2.20], [-0.86, 1.15, 2.02], smooth(k)));
    camera.lookAt(...mix([0.24, 0.98, -0.10], [0.30, 0.98, -0.14], smooth(k)));
    camera.position.y += drift(t, a * 1.4); },
};

// ---------- the Short: 70.32 s, nineteen shots, captions per phrase ----------
L.play({
  seconds: 70.32,
  fps: 24,
  captions: [
    [0.00, 1.02, 'Eh, kok bisa?'], [1.80, 2.44, 'Satu kaleng'], [2.82, 3.90, 'soda 330 ml'],
    [4.20, 6.22, '35 gram gula'], [6.58, 7.66, '1 sendok teh'], [7.78, 8.22, '= 4 gram'],
    [8.60, 9.62, 'hampir 9'], [9.62, 10.24, 'sendok teh'], [10.48, 11.76, 'habis 4 menit'],
    [12.34, 13.92, 'batasnya 50 gram'], [14.36, 15.66, 'Kemenkes: sama'], [16.20, 17.80, '1 kaleng 70%'],
    [18.16, 19.20, '2 kaleng lewat'], [19.58, 20.58, 'belum makan'], [21.16, 22.04, 'batas idealnya'],
    [22.04, 22.70, 'cuma 25 gram'], [23.12, 24.10, '1 kaleng lewat'], [24.70, 25.90, 'sebelum buka'],
    [26.20, 26.60, 'tanya dulu'], [27.18, 28.52, 'haus, atau'], [28.52, 29.06, 'cuma bosan?'],
    [29.04, 30.38, 'yang numpuk'], [30.38, 31.02, 'bukan kalori'], [31.72, 32.48, '1 minuman'],
    [32.48, 33.06, 'sehari'], [33.38, 34.36, '5-7 tahun'], [34.82, 35.48, 'bikin hati'],
    [35.48, 36.02, 'kamu berlemak'], [36.58, 37.32, 'sel berhenti'], [37.32, 37.82, 'dengar insulin'],
    [38.28, 39.22, 'pankreas lembur'], [39.22, 39.74, 'sampai kalah'], [40.02, 41.00, 'diabetes tipe 2'],
    [41.54, 42.52, 'bukan cuma gula'], [42.52, 43.16, 'darah tinggi'], [43.72, 45.26, 'WHO: kebutaan'],
    [45.64, 46.30, 'gagal ginjal'], [46.62, 47.34, 'serangan jantung'], [47.62, 48.04, 'strok'],
    [48.22, 48.92, 'amputasi kaki'], [49.68, 51.22, '1 dari 2 orang'], [51.66, 52.48, 'kerusakan saraf'],
    [52.96, 53.70, 'kaki mati rasa'], [54.22, 54.92, 'luka jadi borok'], [55.24, 56.00, 'ujungnya amputasi'],
    [56.82, 57.20, 'yang ngeri'], [57.20, 57.82, 'bukan satu'], [57.82, 58.86, 'yang ngeri,'],
    [59.14, 60.30, 'kamu minum tiap'], [60.30, 60.60, 'dan nggak'], [60.60, 61.12, 'pernah ngitung'],
    [61.52, 62.44, 'Jadi besok'], [62.60, 63.12, 'sebelum buka'], [63.62, 63.82, 'ingat'],
    [64.38, 65.08, 'yang kamu'], [65.08, 65.58, 'bukan minuman'], [66.10, 66.62, 'itu utang'],
    [67.24, 67.98, 'Eh, kok bisa?'], [68.38, 68.70, 'Ya bisa.'], [69.12, 69.70, 'Besok ada lagi'],
    [69.70, 70.32, 'yang lebih aneh.'],
  ],
  shots: [
    {from: 0.00, to: 2.60, zoom: {start: 1.02, punches: [[0, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wideLow(k, t, 1); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: -2 + 3 * Math.sin(t * 2.6)}); }},
    {from: 2.60, to: 4.60, zoom: {start: 1.04, punches: [[2.6, 0.12]]}, focusOn: () => [-0.13, 0.74, 0.44],
     camera(t, k) { CAM.can(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'shock', lean: 2, tilt: 2 * Math.sin(t * 2.2)}); }},
    {from: 4.60, to: 7.40, zoom: {start: 1.06, punches: [[4.6, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'tired', lean: 2 + 2 * k, tilt: 3 - 4 * Math.sin(t * 2.1), blink: t > 6.5 && t < 6.6}); }},
    {from: 7.40, to: 12.00, zoom: {start: 1.02, punches: [[7.4, 0.10], [9.9, 0.06]]}, focusOn: () => [0.06, 0.74, 0.28],
     camera(t, k) { CAM.sugar(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'down', tilt: 4 * Math.sin(t * 2.4)}); }},
    {from: 12.00, to: 14.30, zoom: {start: 1.04, punches: [[12.0, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'smirk', lean: 3, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 14.30, to: 18.00, zoom: {start: 1.02, punches: [[14.3, 0.08]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 2 + 2 * k, tilt: 3 * Math.sin(t * 2.0)}); }},
    {from: 18.00, to: 21.10, zoom: {start: 1.03, punches: [[18.0, 0.11]]}, focusOn: () => [-0.13, 0.74, 0.44],
     camera(t, k) { CAM.can(k, t, 1.2); L.face(host); L.face(friend);
       L.act(host, {face: 'down', tilt: 2 * Math.sin(t * 2.4)}); }},
    {from: 21.10, to: 24.60, zoom: {start: 1.05, punches: [[21.1, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'shock', lean: 1 + 4 * k, tilt: -3 + 4 * Math.sin(t * 2.8), blink: t > 23.7 && t < 23.8}); }},
    {from: 24.60, to: 27.20, zoom: {start: 1.02, punches: [[24.6, 0.08]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'smirk', lean: 2, tilt: 2 * Math.sin(t * 2.2)}); }},
    {from: 27.20, to: 31.40, zoom: {start: 1.04, punches: [[27.2, 0.10], [29.4, 0.05]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'shock', lean: 2 + 3 * k, tilt: -4 + 5 * Math.sin(t * 2.5), armL: -14}); }},
    {from: 31.40, to: 36.40, zoom: {start: 1.02, punches: [[31.4, 0.10]]}, focusOn: () => [0.06, 0.74, 0.28],
     camera(t, k) { CAM.sugar(k, t, 1.3); L.face(host); L.face(friend);
       L.act(host, {face: 'down', tilt: 3 * Math.sin(t * 2.6)}); }},
    {from: 36.40, to: 41.00, zoom: {start: 1.02, punches: [[36.4, 0.12]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1, tilt: 2 * Math.sin(t * 1.7), blink: t > 40.0 && t < 40.1}); }},
    {from: 41.00, to: 45.30, zoom: {start: 1.03, punches: [[41.0, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'angry', lean: 2, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 45.30, to: 49.40, zoom: {start: 1.03, punches: [[45.3, 0.09]]}, focusOn: () => [0.06, 0.74, 0.28],
     camera(t, k) { CAM.sugar(k, t, 1.6); L.face(host); L.face(friend);
       L.act(host, {face: 'down', tilt: 3 * Math.sin(t * 2.2)}); }},
    {from: 49.40, to: 53.80, zoom: {start: 1.02, punches: [[49.4, 0.09]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'shock', lean: 2, tilt: -3 + 4 * Math.sin(t * 2.4)}); }},
    {from: 53.80, to: 57.00, zoom: {start: 1.03, punches: [[53.8, 0.11]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1); L.face(host); L.face(friend);
       L.act(host, {face: 'tired', lean: 1, tilt: 2 * Math.sin(t * 2.0), armL: -10}); }},
    {from: 57.00, to: 61.30, zoom: {start: 1.04, punches: [[57.0, 0.10]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 2 + 2 * k, tilt: 3 * Math.sin(t * 1.9)}); }},
    {from: 61.30, to: 63.90, zoom: {start: 1.02, punches: [[61.3, 0.08]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.1); L.face(host); L.face(friend);
       L.act(host, {face: 'smirk', lean: 2, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    // the closing: the host alone, centred, a warm closed smile, the plate above, the tagline in beats
    {from: 63.90, to: 70.32, zoom: {start: 1.00, creep: 0.06, punches: []}, focusOn: () => host.position.toArray(),
     camera(t, k) { camera.position.set(...mix([0.62, 1.27, 2.40], [0.62, 1.26, 2.18], smooth(k)));
       camera.lookAt(0.62, 1.15, 0.5);
       camera.position.y += drift(t, 1.4);
       L.face(host);
       L.act(host, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
  ],
  world(t) {
    friend.visible = t < 63.90;
    poster.position.set(t < 63.90 ? -0.42 : 0.62, t < 63.90 ? 2.16 : 2.55, -1.78);
    air.position.y = t * 0.02; air.rotation.y = t * 0.015;
    lampShade.rotation.z = Math.sin(t * 1.1) * 0.012;
    bulb.position.y = 2.52 + Math.sin(t * 1.1) * 0.006;
  },
});
