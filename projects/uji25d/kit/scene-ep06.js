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

// ---------- the set: dapur ----------
const wallTexX = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#dfe9df'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 4;
  for (let i = 0; i <= 8; i++) { line(g, i * w / 8, 0, i * w / 8, h, 4); line(g, 0, i * h / 8, w, i * h / 8, 4); }
  brush(g, w, h, 'rgba(255,255,255,0.10)', 40, 60, 0.2);
}, [3, 2]);
const floorTexX = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#b9a892'; g.fillRect(0, 0, w, h);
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
box(1.5, 0.82, 0.55, paint({color: '#cfc7b6', roughness: 0.7}), [1.45, 0.41, -1.35], 0.008, [0, 0, 0]);
box(1.56, 0.06, 0.6, paint({color: '#3a3f45', roughness: 0.7}), [1.45, 0.85, -1.35], 0.008, [0, 0, 0]);
add(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 30), paint({color: '#22262b', roughness: 0.6}), [1.20, 0.885, -1.35], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 30), paint({color: '#22262b', roughness: 0.6}), [1.72, 0.885, -1.35], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.19, 0.17, 0.17, 30), paint({color: '#9aa3ab', roughness: 0.6}), [1.20, 0.98, -1.35], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 30), paint({color: '#c3c8cc', roughness: 0.6}), [1.20, 1.07, -1.35], [0, 0, 0]);
box(1.2, 0.05, 0.22, paint({color: '#a9743f', roughness: 0.7}), [1.45, 1.55, -1.80], 0.008, [0, 0, 0]);
add(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 30), paint({color: '#e9e2d4', roughness: 0.6}), [1.05, 1.66, -1.80], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.05, 0.05, 0.13, 30), paint({color: '#c0402e', roughness: 0.6}), [1.25, 1.64, -1.80], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.045, 0.045, 0.11, 30), paint({color: '#ecad40', roughness: 0.6}), [1.42, 1.63, -1.80], [0, 0, 0]);
// the poster stays the channel marker on every set
poster.position.set(-0.42, 2.16, -1.78);

const poster = box(0.58, 0.29, 0.03, M.poster, [-0.42, 2.16, -1.78], 0.012);

// ---------- the surface ----------
const TT = 0.6;
box(1.05, 0.08, 0.58, paint({color: '#d8d2c4', roughness: 0.45}), [-0.05, TT - 0.04, 0.30], 0.012);
box(1.02, TT - 0.08, 0.55, paint({color: '#b9b2a4', roughness: 0.7}), [-0.05, (TT - 0.08) / 2, 0.30], 0.008);

add(new THREE.CylinderGeometry(0.045, 0.045, 0.13, 32), paint({color: '#e9e2d4', roughness: 0.55}), [-0.16, TT + 0.065, 0.33], [0, 0, 0]);
add(new THREE.CylinderGeometry(0.048, 0.048, 0.02, 32), paint({color: '#c3c8cc', roughness: 0.55}), [-0.16, TT + 0.14, 0.33], [0, 0, 0]);
box(0.16, 0.19, 0.06, paint({color: '#e8b23a', roughness: 0.7}), [0.16, TT + 0.095, 0.32], 0.006, [0, -0.2, 0]);
add(new THREE.PlaneGeometry(0.14, 0.17), paint({map: labelTex(["MI", "INSTAN"], '#c0402e', '#f7f1e6'), roughness: 0.6}), [0.176, TT + 0.095, 0.352], [0, -0.2, 0], false);

// a plant in the corner, for depth on the right
add(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 20), paint({color: '#c0703f', roughness: 0.8}), [1.55, 0.12, -1.15]);
for (const [dx, dy, dz, r, col] of [[0, 0.42, 0, 0.16, '#4d8a4a'], [-0.1, 0.34, 0.06, 0.12, '#5f9c58'], [0.1, 0.36, -0.05, 0.12, '#427a40'], [0.02, 0.55, 0.02, 0.1, '#6aa862']])
  add(new THREE.SphereGeometry(r, 16, 12), paint({color: col, roughness: 0.9}), [1.55 + dx, dy + 0.1, -1.15 + dz]);

// a hanging lamp, its warm pool of light over the table
add(new THREE.CylinderGeometry(0.018, 0.018, 0.6, 8), M.chrome, [-0.05, 2.9, 0.3], [0, 0, 0], false);
const lampShade = add(new THREE.ConeGeometry(0.2, 0.18, 24, 1, true), M.mustard, [-0.05, 2.56, 0.3], [Math.PI, 0, 0], false);
const bulb = add(new THREE.SphereGeometry(0.05, 20, 14), M.lamp, [-0.05, 2.52, 0.3], [0, 0, 0], false);

scene.add(new THREE.HemisphereLight('#fff6e2', '#8b8272', 0.95));
const sun = new THREE.DirectionalLight('#ffe6bd', 1.05); sun.position.set(2.0, 3.4, 2.4); sun.target.position.set(0.2, 0.9, 0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -3; sun.shadow.camera.right = 3; sun.shadow.camera.top = 4; sun.shadow.camera.bottom = -2; sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);
const win = new THREE.PointLight('#ffeecb', 1.6, 5, 1.7); win.position.set(0.9, 1.9, -1.3); scene.add(win);
const warm = new THREE.PointLight('#ffd9a0', 1.2, 3.2, 1.8); warm.position.set(-0.05, 2.45, 0.35); scene.add(warm);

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
  prop1(k, t = 0, a = 1) { camera.position.set(...mix([-0.46, 1.02, 1.0], [-0.42, 1.06, 1.04], smooth(k)));
    camera.lookAt(-0.16, 0.72, 0.33); camera.position.y += drift(t, a * 2.1) * 0.4; },
  prop2(k, t = 0, a = 1) { camera.position.set(...mix([-0.02, 1.03, 1.0], [0.02, 1.07, 1.04], smooth(k)));
    camera.lookAt(0.16, 0.73, 0.32); camera.position.y += drift(t, a * 2.1) * 0.4; },
  friendSide(k, t = 0, a = 1) { camera.position.set(...mix([0.92, 1.10, 2.58], [0.84, 1.09, 2.40], smooth(k)));
    camera.lookAt(...mix([0.24, 0.96, 0.40], [0.16, 0.94, 0.36], smooth(k)));
    camera.position.y += drift(t, a * 1.8); },
  friendFace(k, t = 0, a = 1) { camera.position.set(...mix([-0.02, 1.22, 0.72], [0.02, 1.21, 0.60], smooth(k)));
    camera.lookAt(-0.19, 1.06, -0.42); camera.position.x += drift(t, a * 2.0) * 0.6; },
  leftTwo(k, t = 0, a = 1) { camera.position.set(...mix([-0.95, 1.16, 2.20], [-0.86, 1.15, 2.02], smooth(k)));
    camera.lookAt(...mix([0.24, 0.98, -0.10], [0.30, 0.98, -0.14], smooth(k)));
    camera.position.y += drift(t, a * 1.4); },
};

// ---------- the Short: 67.40 s, built from the delivered VO ----------
L.play({
  seconds: 67.40,
  fps: 24,
  captions: [
    [0.00, 1.16, 'Eh, kok bisa?'],
    [1.68, 2.78, 'Mi instan bukan'],
    [2.82, 3.70, 'cuma gurih.'],
    [3.86, 4.42, 'Bumbunya'],
    [4.46, 4.81, 'yang bikin'],
    [4.83, 5.34, 'masalah.'],
    [5.62, 6.38, 'WHO bilang'],
    [6.60, 7.04, 'rata rata orang'],
    [7.08, 7.70, 'di dunia makan'],
    [7.74, 8.24, 'empat ribu dua'],
    [8.28, 8.63, 'ratus tujuh puluh'],
    [8.65, 10.08, 'delapan miligram'],
    [10.12, 11.12, 'natrium sehari.'],
    [11.34, 11.84, 'Itu setara'],
    [11.88, 12.30, 'sebelas'],
    [12.34, 13.14, 'gram garam.'],
    [13.50, 14.58, 'Dua kali lipat'],
    [14.62, 16.24, 'batas. Batasnya'],
    [16.28, 16.63, 'lima gram'],
    [16.65, 17.26, 'garam sehari.'],
    [17.42, 18.22, 'Kurang dari satu'],
    [18.26, 18.82, 'sendok teh.'],
    [19.14, 19.66, 'Bukan lima gram'],
    [19.70, 20.12, 'natrium.'],
    [20.36, 21.62, 'Lima gram garam.'],
    [22.10, 23.00, 'Dan natrium nggak'],
    [23.04, 23.74, 'cuma di garam.'],
    [24.10, 25.16, 'Kecap, saus,'],
    [25.48, 26.12, 'bumbu instan,'],
    [26.40, 27.00, 'keripik,'],
    [27.16, 27.84, 'makanan kemasan.'],
    [27.88, 29.02, 'WHO bilang'],
    [29.26, 30.18, 'di banyak negara,'],
    [30.32, 30.84, 'sebagian besar'],
    [30.88, 31.64, 'natrium datang'],
    [31.68, 32.18, 'dari makanan'],
    [32.22, 32.74, 'olahan.'],
    [33.30, 34.10, 'Kelebihan natrium'],
    [34.14, 34.84, 'menaikkan tekanan'],
    [34.88, 35.90, 'darah. Tekanan'],
    [35.94, 36.62, 'darah tinggi itu'],
    [36.78, 37.13, 'pintu masuk'],
    [37.15, 37.50, 'penyakit'],
    [37.52, 37.94, 'jantung,'],
    [38.14, 38.92, 'kanker lambung,'],
    [39.06, 39.41, 'dan penyakit'],
    [39.43, 40.78, 'ginjal. Dan tahun'],
    [40.82, 41.17, 'dua ribu'],
    [41.19, 41.36, 'dua puluh tiga,'],
    [41.92, 42.62, 'satu koma tujuh'],
    [42.66, 43.34, 'juta kematian di'],
    [43.38, 44.02, 'dunia berhubungan'],
    [44.06, 44.56, 'dengan natrium'],
    [44.60, 45.56, 'yang kebanyakan.'],
    [46.32, 47.54, 'Yang bikin susah,'],
    [47.98, 48.42, 'kamu nggak pernah'],
    [48.46, 49.16, 'lihat garamnya.'],
    [49.52, 50.06, 'Kamu cuma lihat'],
    [50.10, 50.68, 'bungkusnya.'],
    [51.24, 51.82, 'Yang ngeri'],
    [52.14, 52.54, 'bukan satu'],
    [52.58, 53.06, 'bungkus.'],
    [53.52, 54.12, 'Yang ngeri,'],
    [54.36, 54.94, 'kamu makan yang'],
    [54.98, 55.88, 'sama tiap hari'],
    [56.20, 56.64, 'dan nyebutnya'],
    [56.68, 57.02, 'hemat.'],
    [57.62, 58.30, 'Jadi besok,'],
    [58.48, 58.83, 'sebelum'],
    [58.85, 59.20, 'tuang bumbu'],
    [59.24, 60.18, 'kedua, ingat.'],
    [60.44, 61.26, 'Yang kamu tabur'],
    [61.30, 62.04, 'bukan rasa.'],
    [62.34, 63.28, 'Itu tekanan'],
    [63.32, 64.68, 'darah. Eh,'],
    [64.80, 65.14, 'kok bisa?'],
    [65.44, 65.90, 'Ya bisa.'],
    [66.20, 66.70, 'Besok ada lagi'],
    [66.74, 67.28, 'yang lebih aneh.'],
  ],
  shots: [
    {from: 0.00, to: 1.80, zoom: {start: 1.02, punches: [[0.00, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wideLow(k, t, 1.0); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 1.80, to: 3.66, zoom: {start: 1.03, punches: [[1.80, 0.06]]}, focusOn: () => [-0.16, 0.72, 0.33],
     camera(t, k) { CAM.prop1(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 3.66, to: 5.30, zoom: {start: 1.04, punches: [[3.66, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.4); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 5.30, to: 11.08, zoom: {start: 1.05, punches: [[5.30, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 11.08, to: 13.10, zoom: {start: 1.02, punches: [[11.08, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.2); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'angry', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 13.10, to: 15.20, zoom: {start: 1.03, punches: [[13.10, 0.06]]}, focusOn: () => [0.16, 0.73, 0.32],
     camera(t, k) { CAM.prop2(k, t, 1.4); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 15.20, to: 17.22, zoom: {start: 1.04, punches: [[15.20, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.0); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 17.22, to: 18.78, zoom: {start: 1.05, punches: [[17.22, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 18.78, to: 21.58, zoom: {start: 1.02, punches: [[18.78, 0.1]]}, focusOn: () => [-0.16, 0.72, 0.33],
     camera(t, k) { CAM.prop1(k, t, 1.4); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 21.58, to: 23.70, zoom: {start: 1.03, punches: [[21.58, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendFace(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 23.70, to: 27.94, zoom: {start: 1.04, punches: [[23.70, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 27.94, to: 32.70, zoom: {start: 1.05, punches: [[27.94, 0.06]]}, focusOn: () => [0.16, 0.73, 0.32],
     camera(t, k) { CAM.prop2(k, t, 1.4); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 32.70, to: 35.16, zoom: {start: 1.02, punches: [[32.70, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.0); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'angry', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 35.16, to: 39.80, zoom: {start: 1.03, punches: [[35.16, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 39.80, to: 45.52, zoom: {start: 1.04, punches: [[39.80, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.friendSide(k, t, 1.4); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 45.52, to: 49.12, zoom: {start: 1.05, punches: [[45.52, 0.06]]}, focusOn: () => [-0.16, 0.72, 0.33],
     camera(t, k) { CAM.prop1(k, t, 1.0); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 49.12, to: 50.64, zoom: {start: 1.02, punches: [[49.12, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2); L.face(host); L.face(friend); friendFace('smirk');
       L.act(host, {face: 'shock', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 50.64, to: 53.02, zoom: {start: 1.03, punches: [[50.64, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    {from: 53.02, to: 56.98, zoom: {start: 1.04, punches: [[53.02, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.0); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'down', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.3)}); }},
    {from: 56.98, to: 60.14, zoom: {start: 1.05, punches: [[56.98, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.wideLow(k, t, 1.2); L.face(host); L.face(friend); friendFace('tired');
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.4)}); }},
    {from: 60.14, to: 62.00, zoom: {start: 1.02, punches: [[60.14, 0.1]]}, focusOn: () => [-0.16, 0.72, 0.33],
     camera(t, k) { CAM.prop1(k, t, 1.4); L.face(host); L.face(friend); friendFace('down');
       L.act(host, {face: 'angry', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.1)}); }},
    {from: 62.00, to: 64.74, zoom: {start: 1.03, punches: [[62.00, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.0); L.face(host); L.face(friend); friendFace('shock');
       L.act(host, {face: 'tired', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.2)}); }},
    // the closing: the host alone, centred, the plate held in frame and still to the last frame
    {from: 64.74, to: 67.40, zoom: {start: 1.00, creep: 0, punches: []}, focusOn: () => host.position.toArray(),
     camera(t, k) { camera.position.set(0.62, 1.24, 2.62);
       camera.lookAt(0.62, 1.12, 0.5);
       L.face(host);
       L.act(host, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
  ],
  world(t) {
    friend.visible = t < 64.74;
    poster.position.set(t < 64.74 ? -0.42 : 0.62, t < 64.74 ? 2.16 : 2.42, -1.78);
    air.position.y = t * 0.02; air.rotation.y = t * 0.015;
    lampShade.rotation.z = Math.sin(t * 1.1) * 0.012;
    bulb.position.y = 2.52 + Math.sin(t * 1.1) * 0.006;
  },
});
