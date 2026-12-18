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

// ---------- the set: pojok musik ----------
const wallTexX = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#5d6b7a'; g.fillRect(0, 0, w, h);
  brush(g, w, h, 'rgba(255,255,255,0.16)', 110, 70, 0.28); brush(g, w, h, 'rgba(0,0,0,0.10)', 70, 55, 0.18);
}, [2, 1]);
const floorTexX = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#8a6236'; g.fillRect(0, 0, w, h);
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
box(0.34, 0.56, 0.26, paint({color: '#22262b', roughness: 0.7}), [1.42, 0.28, -1.30], 0.008, [0, 0, 0]);
add(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 30), paint({color: '#5b636b', roughness: 0.6}), [1.42, 0.40, -1.16], [Math.PI / 2, 0, 0]);
add(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 30), paint({color: '#5b636b', roughness: 0.6}), [1.42, 0.20, -1.16], [Math.PI / 2, 0, 0]);
box(0.05, 0.34, 0.05, paint({color: '#3a3f45', roughness: 0.7}), [1.10, 0.17, -1.45], 0.008, [0, 0, 0]);
add(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 30), paint({color: '#22262b', roughness: 0.6}), [1.10, 0.40, -1.45], [0, 0, Math.PI / 2]);
add(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 30), paint({color: '#22262b', roughness: 0.6}), [1.10, 0.40, -1.30], [0, 0, Math.PI / 2]);
box(0.6, 0.4, 0.03, paint({color: '#1f2340', roughness: 0.7}), [-1.90, 1.75, -1.78], 0.008, [0, 0, 0]);
box(0.55, 0.05, 0.24, paint({color: '#8a6236', roughness: 0.7}), [1.42, 1.30, -1.78], 0.008, [0, 0, 0]);
// the poster stays the channel marker on every set
poster.position.set(-0.42, 2.16, -1.78);

const poster = box(0.58, 0.29, 0.03, M.poster, [-0.42, 2.16, -1.78], 0.012);

// ---------- the surface ----------
const TT = 0.6;
box(1.00, 0.07, 0.56, M.wood, [-0.05, TT - 0.035, 0.3], 0.015);
for (const dx of [-0.44, 0.44]) for (const dz of [-0.22, 0.22]) box(0.06, TT - 0.07, 0.06, M.navy, [-0.05 + dx, (TT - 0.07) / 2, 0.3 + dz], 0.012);

add(new THREE.SphereGeometry(0.03, 20, 14), paint({color: '#f6f1e6', roughness: 0.6}), [-0.14, TT + 0.035, 0.30]);
box(0.014, 0.052, 0.014, paint({color: '#f6f1e6', roughness: 0.7}), [-0.14, TT + 0.070, 0.32], 0.006, [0.3, 0, 0]);
add(new THREE.SphereGeometry(0.03, 20, 14), paint({color: '#f6f1e6', roughness: 0.6}), [-0.05, TT + 0.035, 0.35]);
box(0.014, 0.052, 0.014, paint({color: '#f6f1e6', roughness: 0.7}), [-0.05, TT + 0.070, 0.37], 0.006, [0.3, 0, 0]);
box(0.09, 0.008, 0.16, paint({color: '#1f2340', roughness: 0.7}), [0.20, TT + 0.004, 0.33], 0.006, [0, 0.2, 0]);
add(new THREE.PlaneGeometry(0.08, 0.14), paint({map: labelTex(["80%"], '#101528', '#f2ece0'), roughness: 0.6}), [0.20, TT + 0.009, 0.33], [-Math.PI / 2, 0.2, 0], false);

// a plant in the corner, for depth on the right
add(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 20), paint({color: '#c0703f', roughness: 0.8}), [1.55, 0.12, -1.15]);
for (const [dx, dy, dz, r, col] of [[0, 0.42, 0, 0.16, '#4d8a4a'], [-0.1, 0.34, 0.06, 0.12, '#5f9c58'], [0.1, 0.36, -0.05, 0.12, '#427a40'], [0.02, 0.55, 0.02, 0.1, '#6aa862']])
  add(new THREE.SphereGeometry(r, 16, 12), paint({color: col, roughness: 0.9}), [1.55 + dx, dy + 0.1, -1.15 + dz]);

// a hanging lamp, its warm pool of light over the table
add(new THREE.CylinderGeometry(0.018, 0.018, 0.6, 8), M.chrome, [-0.05, 2.9, 0.3], [0, 0, 0], false);
const lampShade = add(new THREE.ConeGeometry(0.2, 0.18, 24, 1, true), M.mustard, [-0.05, 2.56, 0.3], [Math.PI, 0, 0], false);
const bulb = add(new THREE.SphereGeometry(0.05, 20, 14), M.lamp, [-0.05, 2.52, 0.3], [0, 0, 0], false);

scene.add(new THREE.HemisphereLight('#e6ecf5', '#3a3f47', 0.8));
const sun = new THREE.DirectionalLight('#dfe8ff', 0.75); sun.position.set(2.0, 3.4, 2.4); sun.target.position.set(0.2, 0.9, 0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -3; sun.shadow.camera.right = 3; sun.shadow.camera.top = 4; sun.shadow.camera.bottom = -2; sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);
const win = new THREE.PointLight('#ffeecb', 1.6, 5, 1.7); win.position.set(0.9, 1.9, -1.3); scene.add(win);
const warm = new THREE.PointLight('#ffd9a0', 1.3, 3.2, 1.8); warm.position.set(-0.05, 2.45, 0.35); scene.add(warm);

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
  prop1(k, t = 0, a = 1) { camera.position.set(...mix([-0.42, 1.0, 0.98], [-0.38, 1.04, 1.02], smooth(k)));
    camera.lookAt(-0.1, 0.68, 0.32); camera.position.y += drift(t, a * 2.1) * 0.4; },
  prop2(k, t = 0, a = 1) { camera.position.set(...mix([0.02, 1.02, 1.0], [0.06, 1.06, 1.04], smooth(k)));
    camera.lookAt(0.2, 0.69, 0.33); camera.position.y += drift(t, a * 2.1) * 0.4; },
  friendSide(k, t = 0, a = 1) { camera.position.set(...mix([0.92, 1.10, 2.58], [0.84, 1.09, 2.40], smooth(k)));
    camera.lookAt(...mix([0.24, 0.96, 0.40], [0.16, 0.94, 0.36], smooth(k)));
    camera.position.y += drift(t, a * 1.8); },
  friendFace(k, t = 0, a = 1) { camera.position.set(...mix([-0.02, 1.22, 0.72], [0.02, 1.21, 0.60], smooth(k)));
    camera.lookAt(-0.19, 1.06, -0.42); camera.position.x += drift(t, a * 2.0) * 0.6; },
  leftTwo(k, t = 0, a = 1) { camera.position.set(...mix([-0.95, 1.16, 2.20], [-0.86, 1.15, 2.02], smooth(k)));
    camera.lookAt(...mix([0.24, 0.98, -0.10], [0.30, 0.98, -0.14], smooth(k)));
    camera.position.y += drift(t, a * 1.4); },
};

// ---------- the Short: 64.16 s, built from the delivered VO ----------
L.play({
  seconds: 64.16,
  fps: 24,
  captions: [
    [0.00, 1.44, 'Eh, kok bisa?'],
    [2.04, 2.60, 'Volume delapan'],
    [2.64, 2.99, 'puluh'],
    [3.01, 3.76, 'persen, satu'],
    [3.80, 4.48, 'jam sehari.'],
    [4.78, 5.42, 'Kedengarannya'],
    [5.46, 6.60, 'nggak berbahaya.'],
    [6.98, 8.60, 'WHO bilang lebih'],
    [8.64, 10.10, 'dari satu miliar'],
    [10.14, 10.76, 'anak muda'],
    [10.80, 11.44, 'berisiko'],
    [11.48, 11.83, 'kehilangan'],
    [11.85, 12.20, 'pendengaran'],
    [12.24, 13.16, 'permanen karena'],
    [13.20, 13.72, 'cara dengar yang'],
    [13.76, 14.30, 'nggak aman.'],
    [14.78, 15.42, 'Dan sekarang'],
    [15.46, 15.86, 'sudah'],
    [15.90, 16.25, 'ada empat ratus'],
    [16.27, 17.34, 'tiga puluh juta'],
    [17.38, 18.06, 'orang di dunia'],
    [18.10, 18.74, 'yang butuh'],
    [18.78, 19.48, 'rehabilitasi'],
    [19.52, 20.02, 'karena gangguan'],
    [20.06, 20.62, 'pendengaran.'],
    [20.74, 21.84, 'Itu lebih dari'],
    [21.88, 22.42, 'lima persen'],
    [22.46, 23.26, 'penduduk dunia.'],
    [23.68, 24.56, 'Dan yang paling'],
    [24.60, 25.44, 'kena bukan orang'],
    [25.48, 25.86, 'tua.'],
    [26.36, 27.08, 'Yang paling kena'],
    [27.12, 27.68, 'justru'],
    [27.72, 28.07, 'yang paling'],
    [28.09, 28.50, 'sering pakai'],
    [28.54, 28.98, 'headphone.'],
    [29.86, 30.46, 'Telinga'],
    [30.50, 31.10, 'nggak ngasih'],
    [31.14, 31.64, 'tanda.'],
    [32.02, 32.96, 'Nggak ada sakit,'],
    [33.14, 34.16, 'nggak ada darah.'],
    [34.20, 34.64, 'Yang datang'],
    [34.68, 35.03, 'duluan'],
    [35.05, 36.10, 'cuma kebiasaan:'],
    [36.62, 37.10, 'minta orang'],
    [37.14, 37.49, 'ngulang'],
    [37.51, 38.00, 'omongannya.'],
    [38.82, 39.50, 'WHO bilang'],
    [39.54, 40.08, 'gangguan'],
    [40.12, 40.64, 'pendengaran yang'],
    [40.68, 41.22, 'nggak ditangani'],
    [41.26, 42.00, 'bikin komunikasi'],
    [42.04, 42.68, 'terganggu,'],
    [42.90, 43.64, 'daya ingat ikut'],
    [43.68, 44.82, 'kena, dan orang'],
    [44.86, 45.50, 'pelan pelan'],
    [45.54, 46.34, 'menarik diri.'],
    [46.92, 47.86, 'Yang ngeri bukan'],
    [47.90, 48.86, 'satu lagu.'],
    [48.90, 49.90, 'Yang ngeri, kamu'],
    [49.94, 50.76, 'dengar keras tiap'],
    [50.80, 51.28, 'hari selama'],
    [51.32, 51.67, 'bertahun'],
    [51.69, 52.74, 'tahun, dan baru'],
    [52.78, 53.76, 'sadar pas sudah'],
    [53.80, 54.56, 'nggak bisa balik.'],
    [55.28, 55.92, 'Jadi besok,'],
    [55.96, 56.66, 'turunin'],
    [56.70, 57.12, 'volume dua'],
    [57.16, 57.58, 'tingkat,'],
    [57.62, 58.72, 'dan istirahatkan'],
    [58.76, 59.58, 'telinga tiap satu'],
    [59.62, 59.98, 'jam.'],
    [60.22, 61.40, 'Eh, kok bisa?'],
    [61.70, 62.26, 'Ya bisa.'],
    [62.60, 63.40, 'Besok ada lagi'],
    [63.44, 64.00, 'yang lebih aneh.'],
  ],
  shots: [
    {from: 0.00, to: 1.80, zoom: {start: 1.02, punches: [[0.00, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wideLow(k, t, 1.0); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 1.80, to: 4.44, zoom: {start: 1.03, punches: [[1.80, 0.06]]}, focusOn: () => [-0.1, 0.68, 0.32],
     camera(t, k) { CAM.prop1(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 4.44, to: 6.56, zoom: {start: 1.04, punches: [[4.44, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.4); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 6.56, to: 14.26, zoom: {start: 1.05, punches: [[6.56, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 14.26, to: 20.58, zoom: {start: 1.02, punches: [[14.26, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.2); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'angry', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 20.58, to: 23.22, zoom: {start: 1.03, punches: [[20.58, 0.06]]}, focusOn: () => [0.2, 0.69, 0.33],
     camera(t, k) { CAM.prop2(k, t, 1.4); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 23.22, to: 25.82, zoom: {start: 1.04, punches: [[23.22, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.0); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 25.82, to: 28.94, zoom: {start: 1.05, punches: [[25.82, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 28.94, to: 31.60, zoom: {start: 1.02, punches: [[28.94, 0.1]]}, focusOn: () => [-0.1, 0.68, 0.32],
     camera(t, k) { CAM.prop1(k, t, 1.4); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 31.60, to: 34.26, zoom: {start: 1.03, punches: [[31.60, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendFace(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 34.26, to: 37.96, zoom: {start: 1.04, punches: [[34.26, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 37.96, to: 46.30, zoom: {start: 1.05, punches: [[37.96, 0.06]]}, focusOn: () => [0.2, 0.69, 0.33],
     camera(t, k) { CAM.prop2(k, t, 1.4); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 46.30, to: 48.84, zoom: {start: 1.02, punches: [[46.30, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.0); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'angry', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 48.84, to: 54.52, zoom: {start: 1.03, punches: [[48.84, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 54.52, to: 60.16, zoom: {start: 1.04, punches: [[54.52, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.4); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    // the closing: the host alone, centred, the plate held in frame and still to the last frame
    {from: 60.16, to: 64.16, zoom: {start: 1.00, creep: 0, punches: []}, focusOn: () => host.position.toArray(),
     camera(t, k) { camera.position.set(0.62, 1.24, 2.62);
       camera.lookAt(0.62, 1.12, 0.5);
       L.face(host);
       L.act(host, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
  ],
  world(t) {
    friend.visible = t < 60.16;
    poster.position.set(t < 60.16 ? -0.42 : 0.62, t < 60.16 ? 2.16 : 2.42, -1.78);
    air.position.y = t * 0.02; air.rotation.y = t * 0.015;
    lampShade.rotation.z = Math.sin(t * 1.1) * 0.012;
    bulb.position.y = 2.52 + Math.sin(t * 1.1) * 0.006;
  },
});
