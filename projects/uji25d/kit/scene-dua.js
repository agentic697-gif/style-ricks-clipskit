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
box(0.58, 0.29, 0.03, M.poster, [-0.42, 2.16, -1.78], 0.012);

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

// ---------- the Short: four framings ----------
L.play({
  seconds: 6.5,
  fps: 24,
  captions: [[0.2, 1.0, 'Satu kaleng'], [1.05, 1.7, 'soda.'], [1.95, 2.85, '35 gram'], [2.85, 3.5, 'gula.'],
             [3.7, 4.5, 'Belum makan'], [4.5, 4.95, 'apa pun.'], [5.2, 6.4, 'Itu baru satu.']],
  shots: [
    // 1. medium close-up: the host reacts (the face sits above the caption line)
    {from: 0, to: 1.7, zoom: {start: 1.14, punches: [[0, 0.16], [0.95, 0.1]]}, focusOn: () => host.position.toArray(),
     camera(t, k) {
       camera.position.set(...mix([0.62, 1.3, 1.78], [0.62, 1.29, 1.69], smooth(k)));
       camera.lookAt(0.62, 1.04, 0.5);
       L.face(host); L.face(friend);
       L.act(host, {face: 'shock', lean: 2 + 4 * k, tilt: -3 + 4 * Math.sin(t * 3), blink: t > 1.25 && t < 1.34});
     }},
    // 2. pull back into a two-shot: the sugar appears beside the can
    {from: 1.7, to: 3.5, zoom: {start: 1.16, punches: [[1.7, -0.2, 0.8], [2.9, 0.12]]}, focusOn: () => [-0.05, 0.75, 0.3],
     camera(t, k) {
       camera.position.set(...mix([0.6, 1.12, 2.62], [0.56, 1.1, 2.82], smooth(k)));
       camera.lookAt(...mix([0.46, 1.0, 0.45], [0.33, 0.8, 0.4], smooth(k)));
       L.face(host); L.face(friend);
       L.act(host, {face: 'tired', lean: 4, tilt: 5 - 3 * Math.sin(t * 2.4)});
     }},
    // 3. insert on the sugar and the can, shallow focus, the host soft behind
    {from: 3.5, to: 5.15, zoom: {start: 1.05, punches: [[3.55, 0.12], [4.6, 0.06]]}, focusOn: () => [-0.02, 0.72, 0.35],
     camera(t, k) {
       camera.position.set(...mix([0.28, 0.94, 1.5], [0.24, 0.92, 1.38], smooth(k)));
       camera.lookAt(-0.01, 0.68, 0.35);
       L.face(host); L.face(friend);
       L.act(host, {face: 'down', tilt: 3 * Math.sin(t * 2.2), blink: t > 4.7 && t < 4.79});
     }},
    // 4. back to the face: a smirk and a wave
    {from: 5.15, to: 6.5, zoom: {start: 1.0, punches: [[5.15, 0.12], [5.9, 0.06]]}, focusOn: () => host.position.toArray(),
     camera(t, k) {
       camera.position.set(...mix([0.62, 1.28, 2.05], [0.6, 1.27, 1.92], smooth(k)));
       camera.lookAt(0.6, 1.02, 0.5);
       L.face(host); L.face(friend);
       L.act(host, {face: 'smirk', lean: 1 + 3 * k, tilt: 3 + 5 * Math.sin(t * 2.6), armL: -30 - 6 * Math.sin(t * 3.4), blink: t > 6.02 && t < 6.11});
     }},
  ],
  world(t) {
    air.position.y = t * 0.035; air.rotation.y = t * 0.02;
    lampShade.rotation.z = Math.sin(t * 1.1) * 0.012;
    bulb.position.y = 2.52 + Math.sin(t * 1.1) * 0.006;
  },
});
