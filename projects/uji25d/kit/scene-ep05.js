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

const poster = box(0.58, 0.29, 0.03, M.poster, [-0.42, 2.16, -1.78], 0.012);
poster.visible = false;            // this set does not carry the channel plate
// ---------- the set: kamar tidur ----------
const wallTexX = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#2f3d5c'; g.fillRect(0, 0, w, h);
  brush(g, w, h, 'rgba(255,255,255,0.16)', 110, 70, 0.28); brush(g, w, h, 'rgba(0,0,0,0.10)', 70, 55, 0.18);
}, [2, 1]);
const floorTexX = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#6d5140'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 6, 6); }
}, [3, 1]);
M.wall.map = wallTexX; M.wall.needsUpdate = true;
M.floor.map = floorTexX; M.floor.needsUpdate = true;
add(new THREE.PlaneGeometry(9, 12), M.floor, [0, 0, -2], [-Math.PI / 2, 0, 0], false);
box(7, 3.2, 0.2, M.wall, [0, 1.6, -1.9], 0.01);
box(0.2, 3.2, 5, M.wall, [-3.4, 1.6, -0.6], 0.01);
const nightTex = tex(512, 512, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#0d1730'); grd.addColorStop(1, '#31456b');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,235,0.85)'; g.fillRect(rnd() * w, rnd() * h * 0.7, 3, 3); }
  g.fillStyle = '#f6f0cf'; g.beginPath(); g.arc(w * 0.72, h * 0.24, w * 0.08, 0, 7); g.fill();
});
add(new THREE.PlaneGeometry(1.05, 0.86), new THREE.MeshBasicMaterial({map: nightTex, toneMapped: false}), [0.95, 1.92, -1.78], [0, 0, 0], false);
for (const dx of [-0.55, 0, 0.55]) box(0.06, 0.94, 0.1, M.frame, [0.95 + dx, 1.92, -1.76], 0.012);
box(1.2, 0.06, 0.1, M.frame, [0.95, 2.4, -1.76], 0.012); box(1.2, 0.08, 0.14, M.frame, [0.95, 1.44, -1.74], 0.012);
box(1.5, 0.22, 0.95, paint({color: '#4a3a52', roughness: 0.7}), [-1.45, 0.24, -1.30], 0.008, [0, 0.06, 0]);
box(1.4, 0.1, 0.85, paint({color: '#8d7ba8', roughness: 0.7}), [-1.45, 0.39, -1.30], 0.008, [0, 0.06, 0]);
box(0.34, 0.12, 0.22, paint({color: '#f2ece0', roughness: 0.7}), [-0.95, 0.48, -1.48], 0.008, [0, 0.1, 0]);
box(0.36, 0.42, 0.32, paint({color: '#7a5a3c', roughness: 0.7}), [-2.30, 0.21, -1.25], 0.008, [0, 0, 0]);
add(new THREE.CylinderGeometry(0.09, 0.11, 0.05, 30), paint({color: '#f2ece0', roughness: 0.6}), [-2.30, 0.45, -1.25], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 30), paint({color: '#c3c8cc', roughness: 0.6}), [-2.30, 0.54, -1.25], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.14, 0.1, 0.16, 30), paint({color: '#ecad40', roughness: 0.6}), [-2.30, 0.66, -1.25], [0, 0, 0]);
add(new THREE.SphereGeometry(0.055, 18, 12), new THREE.MeshBasicMaterial({color: '#ffe6b0', toneMapped: false}), [-2.30, 0.62, -1.25], [0, 0, 0], false);

// ---------- the surface ----------
const TT = 0.6;
box(0.62, 0.09, 0.50, paint({color: '#7a5a3c', roughness: 0.65}), [-0.05, TT - 0.045, 0.30], 0.015);
for (const dx of [-0.26, 0.26]) for (const dz of [-0.18, 0.18]) box(0.05, TT - 0.09, 0.05, M.navy, [-0.05 + dx, (TT - 0.09) / 2, 0.30 + dz], 0.01);

box(0.1, 0.008, 0.17, paint({color: '#1f2340', roughness: 0.7}), [-0.14, TT + 0.004, 0.34], 0.006, [0, 0.18, 0]);
add(new THREE.PlaneGeometry(0.088, 0.15), paint({map: labelTex(["01.00"], '#101528', '#f2ece0'), roughness: 0.6}), [-0.14, TT + 0.009, 0.34], [-Math.PI / 2, 0.18, 0], false);
add(new THREE.CylinderGeometry(0.045, 0.038, 0.1, 32), paint({color: '#f2ece0', roughness: 0.55}), [0.20, TT + 0.05, 0.32], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.046, 0.046, 0.006, 32), paint({color: '#6b4a2f', roughness: 0.55}), [0.20, TT + 0.101, 0.32], [0, 0, 0]);
box(0.022, 0.045, 0.012, paint({color: '#f2ece0', roughness: 0.7}), [0.252, TT + 0.055, 0.32], 0.006, [0, 0, 0]);

// a plant in the corner, for depth on the right
add(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 20), paint({color: '#c0703f', roughness: 0.8}), [1.55, 0.12, -1.15]);
for (const [dx, dy, dz, r, col] of [[0, 0.42, 0, 0.16, '#4d8a4a'], [-0.1, 0.34, 0.06, 0.12, '#5f9c58'], [0.1, 0.36, -0.05, 0.12, '#427a40'], [0.02, 0.55, 0.02, 0.1, '#6aa862']])
  add(new THREE.SphereGeometry(r, 16, 12), paint({color: col, roughness: 0.9}), [1.55 + dx, dy + 0.1, -1.15 + dz]);

// a hanging lamp, its warm pool of light over the table
add(new THREE.CylinderGeometry(0.018, 0.018, 0.6, 8), M.chrome, [-0.05, 2.9, 0.3], [0, 0, 0], false);
const lampShade = add(new THREE.ConeGeometry(0.2, 0.18, 24, 1, true), M.mustard, [-0.05, 2.56, 0.3], [Math.PI, 0, 0], false);
const bulb = add(new THREE.SphereGeometry(0.05, 20, 14), M.lamp, [-0.05, 2.52, 0.3], [0, 0, 0], false);

scene.add(new THREE.HemisphereLight('#c9d8ff', '#3a3348', 1.0));
const sun = new THREE.DirectionalLight('#cfd8ff', 0.62); sun.position.set(2.0, 3.4, 2.4); sun.target.position.set(0.2, 0.9, 0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -3; sun.shadow.camera.right = 3; sun.shadow.camera.top = 4; sun.shadow.camera.bottom = -2; sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);
const win = new THREE.PointLight('#ffeecb', 1.6, 5, 1.7); win.position.set(0.9, 1.9, -1.3); scene.add(win);
const warm = new THREE.PointLight('#ffc98a', 1.95, 3.2, 1.8); warm.position.set(-0.05, 2.45, 0.35); scene.add(warm);
const fill = new THREE.PointLight('#a8c0e8', 2.3, 4.5, 2.0); fill.position.set(0.95, 1.3, 2.0); scene.add(fill);
const fill2 = new THREE.PointLight('#ffd9a8', 0.95, 4.5, 2.0); fill2.position.set(-0.05, 1.15, 1.3); scene.add(fill2);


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
  prop1(k, t = 0, a = 1) { camera.position.set(...mix([-0.42, 1.01, 1.02], [-0.38, 1.05, 1.06], smooth(k)));
    camera.lookAt(-0.14, 0.7, 0.34); camera.position.y += drift(t, a * 2.1) * 0.4; },
  prop2(k, t = 0, a = 1) { camera.position.set(...mix([0.02, 1.03, 0.98], [0.06, 1.07, 1.02], smooth(k)));
    camera.lookAt(0.2, 0.72, 0.32); camera.position.y += drift(t, a * 2.1) * 0.4; },
  friendSide(k, t = 0, a = 1) { camera.position.set(...mix([0.92, 1.10, 2.58], [0.84, 1.09, 2.40], smooth(k)));
    camera.lookAt(...mix([0.24, 0.96, 0.40], [0.16, 0.94, 0.36], smooth(k)));
    camera.position.y += drift(t, a * 1.8); },
  friendFace(k, t = 0, a = 1) { camera.position.set(...mix([-0.02, 1.22, 0.72], [0.02, 1.21, 0.60], smooth(k)));
    camera.lookAt(-0.19, 1.06, -0.42); camera.position.x += drift(t, a * 2.0) * 0.6; },
  leftTwo(k, t = 0, a = 1) { camera.position.set(...mix([-0.95, 1.16, 2.20], [-0.86, 1.15, 2.02], smooth(k)));
    camera.lookAt(...mix([0.24, 0.98, -0.10], [0.30, 0.98, -0.14], smooth(k)));
    camera.position.y += drift(t, a * 1.4); },
};

// ---------- the Short: 56.68 s, built from the delivered VO ----------
L.play({
  seconds: 56.68,
  fps: 24,
  captions: [
    [0.00, 1.22, 'Eh, kok bisa?'],
    [1.74, 2.70, 'Tidur lima jam'],
    [2.82, 3.32, 'bukan hemat'],
    [3.36, 5.00, 'waktu. Itu utang.'],
    [5.28, 6.38, 'CDC, pusat'],
    [6.42, 6.82, 'pengendalian'],
    [6.86, 7.44, 'penyakit Amerika,'],
    [7.48, 8.00, 'bilang'],
    [8.30, 9.02, 'orang dewasa'],
    [9.06, 9.41, 'delapan'],
    [9.43, 10.14, 'belas sampai enam'],
    [10.18, 11.16, 'puluh tahun butuh'],
    [11.20, 11.90, 'tujuh jam atau'],
    [11.94, 12.80, 'lebih tiap malam.'],
    [13.06, 13.68, 'Tujuh jam benar'],
    [13.72, 14.50, 'benar tidur,'],
    [14.62, 15.14, 'bukan tujuh jam'],
    [15.18, 15.86, 'di kasur.'],
    [16.16, 16.74, 'Dan tidur yang'],
    [16.78, 17.52, 'cukup bukan cuma'],
    [17.56, 17.94, 'soal nggak'],
    [17.98, 18.54, 'ngantuk.'],
    [18.68, 19.66, 'CDC bilang tidur'],
    [19.70, 20.36, 'cukup bikin kamu'],
    [20.40, 20.75, 'lebih jarang'],
    [20.78, 21.24, 'sakit,'],
    [21.44, 21.98, 'berat badan lebih'],
    [22.02, 22.42, 'stabil,'],
    [22.84, 23.70, 'stres turun, dan'],
    [23.74, 24.09, 'suasana'],
    [24.11, 24.84, 'hati lebih baik.'],
    [25.24, 25.59, 'Yang lebih'],
    [25.61, 26.00, 'serius:'],
    [26.32, 26.84, 'kurang tidur'],
    [26.88, 27.24, 'menaikkan'],
    [27.28, 27.86, 'risiko diabetes'],
    [27.90, 28.48, 'tipe dua,'],
    [28.52, 29.14, 'penyakit'],
    [29.18, 30.12, 'jantung, tekanan'],
    [30.16, 30.64, 'darah tinggi,'],
    [30.68, 31.34, 'dan stroke.'],
    [31.68, 32.46, 'Sekarang hitung'],
    [32.50, 32.84, 'sendiri.'],
    [33.18, 33.74, 'Kamu bangun jam'],
    [33.78, 34.08, 'enam.'],
    [34.40, 35.16, 'Tidur tujuh jam'],
    [35.20, 36.00, 'berarti mulai jam'],
    [36.04, 36.74, 'sebelas malam.'],
    [36.80, 37.78, 'Tidur lima jam'],
    [37.82, 38.48, 'berarti mulai jam'],
    [38.52, 38.96, 'satu.'],
    [39.14, 39.64, 'Dan yang paling'],
    [39.68, 40.46, 'nggak masuk akal:'],
    [40.50, 42.02, 'jam satu itu kamu'],
    [42.06, 43.14, 'masih pegang HP.'],
    [43.50, 44.16, 'Yang ngeri bukan'],
    [44.20, 44.58, 'satu malam'],
    [44.62, 45.22, 'begadang.'],
    [45.48, 46.36, 'Yang ngeri, kamu'],
    [46.40, 47.10, 'kurang tidur tiap'],
    [47.14, 47.54, 'hari'],
    [47.70, 48.28, 'dan nyebutnya'],
    [48.32, 49.94, 'kuat. Jadi besok,'],
    [49.98, 50.50, 'pasang'],
    [50.54, 51.36, 'alarm buat tidur.'],
    [51.52, 51.87, 'Bukan buat'],
    [51.89, 52.50, 'bangun.'],
    [52.90, 53.72, 'Eh, kok bisa?'],
    [54.08, 54.64, 'Ya bisa.'],
    [55.04, 55.86, 'Besok ada lagi'],
    [55.90, 56.44, 'yang lebih aneh.'],
  ],
  shots: [
    {from: 0.00, to: 1.80, zoom: {start: 1.02, punches: [[0.00, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wideLow(k, t, 1.0); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 1.80, to: 3.88, zoom: {start: 1.03, punches: [[1.80, 0.06]]}, focusOn: () => [-0.14, 0.7, 0.34],
     camera(t, k) { CAM.prop1(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 3.88, to: 12.76, zoom: {start: 1.04, punches: [[3.88, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.4); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 12.76, to: 15.82, zoom: {start: 1.05, punches: [[12.76, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 15.82, to: 18.50, zoom: {start: 1.02, punches: [[15.82, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.2); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'angry', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 18.50, to: 24.80, zoom: {start: 1.03, punches: [[18.50, 0.06]]}, focusOn: () => [0.2, 0.72, 0.32],
     camera(t, k) { CAM.prop2(k, t, 1.4); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 24.80, to: 31.30, zoom: {start: 1.04, punches: [[24.80, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.0); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 31.30, to: 32.80, zoom: {start: 1.05, punches: [[31.30, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 32.80, to: 36.70, zoom: {start: 1.02, punches: [[32.80, 0.1]]}, focusOn: () => [-0.14, 0.7, 0.34],
     camera(t, k) { CAM.prop1(k, t, 1.4); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 36.70, to: 38.92, zoom: {start: 1.03, punches: [[36.70, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendFace(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 38.92, to: 43.10, zoom: {start: 1.04, punches: [[38.92, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 43.10, to: 45.18, zoom: {start: 1.05, punches: [[43.10, 0.06]]}, focusOn: () => [0.2, 0.72, 0.32],
     camera(t, k) { CAM.prop2(k, t, 1.4); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 45.18, to: 49.10, zoom: {start: 1.02, punches: [[45.18, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.0); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'angry', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 49.10, to: 51.32, zoom: {start: 1.03, punches: [[49.10, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 51.32, to: 52.84, zoom: {start: 1.04, punches: [[51.32, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.4); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    // the closing: the host alone, centred, the plate held in frame and still to the last frame
    {from: 52.84, to: 56.68, zoom: {start: 1.00, creep: 0, punches: []}, focusOn: () => host.position.toArray(),
     camera(t, k) { camera.position.set(0.62, 1.24, 2.62);
       camera.lookAt(0.62, 1.12, 0.5);
       L.face(host);
       L.act(host, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
  ],
  world(t) {
    friend.visible = t < 52.84;
    
    air.position.y = t * 0.02; air.rotation.y = t * 0.015;
    lampShade.rotation.z = Math.sin(t * 1.1) * 0.012;
    bulb.position.y = 2.52 + Math.sin(t * 1.1) * 0.006;
  },
});
