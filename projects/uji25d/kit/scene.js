// Eh Kok Bisa — the room from the sample, written as a scene for the vendored 2.5D kit.
// The engine, the look parameters and the person drawing are the kit's own; nothing here imitates them.
//   node cartoon/make.mjs projects/uji25d/kit/scene.js out/still.png --at 0.4
import {makeLook} from '/cartoon/look.js';
import {drawPerson} from '/cartoon/person.js';

const L = makeLook({bg: '#e9dcc4', fog: '#eadbc0', fogDensity: 0.012, exposure: 0.92, focus: 2.25, blur: 6.0,
                    bloom: [0.28, 0.45, 0.95], seed: 23});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, mix, smooth} = L;
camera.position.set(0, 1.34, 3.25);

const FONT = '"Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", "DejaVu Sans", sans-serif';

// ---------- painted textures, drawn with the kit's own brush and pen ----------
const floorTex = tex(1024, 1024, (g, w, h) => {                       // light grey ceramic tiles with grout
  const n = 4, t = w / n;
  g.fillStyle = '#d8d4cb'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = shade((i + j) % 2 ? '#ece9e1' : '#e6e2d9', (rnd() - 0.5) * 0.03);
    g.fillRect(i * t + 6, j * t + 6, t - 12, t - 12);
  }
  brush(g, w, h, '#ffffff', 40, 70, 0.06);
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 8, '#b6b0a2'); line(g, 0, i * t, w, i * t, 8, '#b6b0a2'); }
}, [5, 5]);
const wallTex = tex(1024, 1024, (g, w, h) => {                        // flat cream wall, painted, no glow
  g.fillStyle = '#efe7d4'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#f9f2df', 60, 90, 0.13);
  brush(g, w, h, '#e4d9c0', 40, 80, 0.08);
}, [4, 1.5]);
const lisTex = tex(512, 128, (g, w, h) => {                           // the ochre wood strip on the wall
  g.fillStyle = '#c9a35c'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#d8b473', 30, 40, 0.40);
  for (let i = 0; i < 9; i++) { const y = rnd() * h; line(g, 0, y, w, y + (rnd() - 0.5) * 6, 3, '#a8813f'); }
}, [4, 1]);
const benchTex = tex(1024, 256, (g, w, h) => {                        // the low wooden bench: four planks
  g.fillStyle = '#d3a76c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) {
    const y = i * h / 4;
    g.fillStyle = shade(i % 2 ? '#cd9f66' : '#dbaf76', 0.01); g.fillRect(0, y + 4, w, h / 4 - 8);
    line(g, 0, y, w, y, 6, '#8a5f30');
  }
  brush(g, w, h, '#e2ba86', 40, 50, 0.25);
  brush(g, w, h, '#a9763f', 30, 40, 0.18);
});
const dayTex = tex(512, 384, (g, w, h) => {                           // the daylight in the window: bright cream, green low down
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#f7f3e3'); grd.addColorStop(0.45, '#fdfaee'); grd.addColorStop(0.80, '#e9efd6'); grd.addColorStop(1, '#dbe4c4');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(206,186,146,0.26)'; g.fillRect(w * 0.08, h * 0.24, w * 0.26, h * 0.58);
  g.fillStyle = 'rgba(196,206,170,0.22)'; g.fillRect(w * 0.56, h * 0.20, w * 0.34, h * 0.60);
  line(g, w * 0.5, 0, w * 0.5, h, 8); line(g, 0, h * 0.5, w, h * 0.5, 8);
});
const signTex = tex(640, 400, (g, w, h) => {                          // EH KOK / BISA, two lines, teal rule under
  g.fillStyle = '#1F2340'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#2b3055', 22, 60, 0.35);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
  g.font = `900 128px ${FONT}`;
  g.fillText('EH KOK', w / 2, h * 0.30); g.fillText('BISA', w / 2, h * 0.62);
  g.fillStyle = '#2ec4b6'; g.fillRect(w * 0.14, h * 0.85, w * 0.72, h * 0.07);
  line(g, 8, 8, w - 8, 8, 12); line(g, w - 8, 8, w - 8, h - 8, 14); line(g, w - 8, h - 8, 8, h - 8, 14); line(g, 8, h - 8, 8, 8, 11);
});
const canTex = tex(512, 512, (g, w, h) => {                           // the red can: SODA, 330 ml
  g.fillStyle = '#c0272d'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#d43a3f', 20, 60, 0.30);
  g.fillStyle = '#f4efe4'; g.fillRect(w * 0.10, h * 0.30, w * 0.80, h * 0.40);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c0272d';
  g.font = `900 92px ${FONT}`; g.fillText('SODA', w / 2, h * 0.44);
  g.font = `800 50px ${FONT}`; g.fillText('330 ml', w / 2, h * 0.61);
});

// ---------- materials ----------
const M = {
  floor: paint({map: floorTex, roughness: 0.6}), wall: paint({map: wallTex}), lis: paint({map: lisTex}),
  ceil: new THREE.MeshBasicMaterial({color: '#efe9da'}),
  bench: paint({map: benchTex, roughness: 0.8}), wood: paint({color: '#d3a76c', roughness: 0.8}),
  woodD: paint({color: '#b5885a', roughness: 0.85}), frame: paint({color: '#f7f4ec', roughness: 0.7}),
  day: new THREE.MeshBasicMaterial({map: dayTex, toneMapped: false}),
  sign: paint({map: signTex, emissive: '#ffffff', emissiveMap: signTex, emissiveIntensity: 0.10}),
  can: paint({map: canTex, roughness: 0.5, metalness: 0.1}), chrome: paint({color: '#b9bec4', metalness: 0.4, roughness: 0.35}),
  sugar: paint({color: '#f8f5ec', roughness: 0.9}),
};
M.day.color.setScalar(0.78);

// ---------- the room ----------
const WALL_Z = -3.5, SIDE_X = -3.7, LIS_Y = 1.16;
add(new THREE.PlaneGeometry(12, 12), M.floor, [0, 0, -1], [-Math.PI / 2, 0, 0], false);
box(9, 7.0, 0.2, M.wall, [0, 3.5, WALL_Z - 0.1], 0.01);      // no ceiling: the wall runs past the top of every framing
box(0.2, 7.0, 12, M.wall, [SIDE_X - 0.1, 3.5, -1], 0.01);
box(9, 0.16, 0.05, M.lis, [0, LIS_Y, WALL_Z + 0.02], 0.008);
box(0.05, 0.16, 12, M.lis, [SIDE_X + 0.02, LIS_Y, -1], 0.008);

// the window: white frame, daylight inside it
const WX = -1.6, WY = 2.0, WW = 1.7, WH = 1.35, WZ = WALL_Z + 0.01;
add(new THREE.PlaneGeometry(WW, WH), M.day, [WX, WY, WZ + 0.02], [0, 0, 0], false);
box(WW + 0.2, 0.11, 0.14, M.frame, [WX, WY + WH / 2 + 0.05, WZ], 0.01);
box(WW + 0.2, 0.11, 0.14, M.frame, [WX, WY - WH / 2 - 0.05, WZ], 0.01);
box(WW + 0.34, 0.09, 0.26, M.frame, [WX, WY - WH / 2 - 0.14, WZ + 0.06], 0.01);
box(0.10, WH + 0.10, 0.10, M.frame, [WX - WW / 2 - 0.05, WY, WZ], 0.01);
box(0.10, WH + 0.10, 0.10, M.frame, [WX + WW / 2 + 0.05, WY, WZ], 0.01);
box(0.07, WH, 0.08, M.frame, [WX, WY, WZ + 0.02], 0.01);
box(WW, 0.07, 0.08, M.frame, [WX, WY, WZ + 0.02], 0.01);

// the bench: one low wooden bench, planks on top, apron, four legs
const BX = 0.65, BZ = -2.6, BW = 2.9, BD = 0.72, BH = 0.56;
box(BW, 0.10, BD, M.bench, [BX, BH, BZ], 0.01);
box(BW - 0.1, 0.16, BD - 0.1, M.woodD, [BX, BH - 0.13, BZ], 0.01);
for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.10, BH - 0.10, 0.10, M.woodD, [BX + sx * (BW / 2 - 0.12), (BH - 0.10) / 2, BZ + sz * (BD / 2 - 0.12)], 0.01);

// props: the can, the sugar cubes, the sign. Nothing else.
const canX = BX - 1.20, canZ = BZ + 0.08, TOP = BH + 0.05;
add(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 24), M.can, [canX, TOP + 0.12, canZ]);
add(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 24), M.chrome, [canX, TOP + 0.25, canZ], [0, 0, 0], false);
const CUBE = 0.135, CUBE_Y = TOP + CUBE / 2, SX0 = BX - 0.62, SZ = BZ + 0.06;
for (let i = 0; i < 3; i++) box(CUBE, CUBE, CUBE, M.sugar, [SX0 + i * (CUBE + 0.012), CUBE_Y, SZ], 0.012);
for (let i = 0; i < 2; i++) box(CUBE, CUBE, CUBE, M.sugar, [SX0 + 0.07 + i * (CUBE + 0.012), CUBE_Y + CUBE + 0.006, SZ], 0.012);
box(CUBE, CUBE, CUBE, M.sugar, [SX0 + 0.14, CUBE_Y + 2 * (CUBE + 0.006), SZ], 0.012);
box(0.90, 0.55, 0.03, M.sign, [1.05, 2.50, WALL_Z + 0.02], 0.01);
// the plain wooden chair the friend sits on: seat, back, four legs
const CX = -1.02, CZ = -2.35, SEAT = 0.50;
box(0.46, 0.07, 0.44, M.wood, [CX, SEAT, CZ], 0.01);
box(0.46, 0.44, 0.06, M.wood, [CX, SEAT + 0.26, CZ - 0.19], 0.01);
for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.06, SEAT - 0.04, 0.06, M.woodD, [CX + sx * 0.18, (SEAT - 0.04) / 2, CZ + sz * 0.17], 0.01);


// ---------- light: warm daylight through the window ----------
scene.add(new THREE.HemisphereLight('#fff4e2', '#a0937f', 1.15));
const sun = new THREE.DirectionalLight('#ffe9c6', 1.35);
sun.position.set(-2.6, 4.2, -6.0); sun.target.position.set(0.6, 0.6, -2.0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -4; sun.shadow.camera.right = 4; sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -6;
sun.shadow.bias = -0.0015; sun.shadow.radius = 5; scene.add(sun, sun.target);
const daylight = new THREE.PointLight('#fff0d2', 2.6, 7, 1.7);       // the glow the window throws into the room
daylight.position.set(WX, WY, WALL_Z + 0.9); scene.add(daylight);
const fill = new THREE.PointLight('#fff6e6', 1.6, 8, 1.8);
fill.position.set(0.7, 2.5, -1.2); scene.add(fill);

// ---------- the people: the kit's own person, teal top on the host ----------
const host = L.person({seed: 5, hat: false, hair: '#2b211c', top: '#2ec4b6', topShade: '#1f9a8e', apron: null,
                       buttons: false, zip: true, face: 'happy', holding: 'none'}, [0.55, 0, -1.25], 1.70, 0.26);
// the kit person is only drawn standing: for the friend the straight legs are wiped off the same canvas and
// bent ones drawn back on with the kit's own brush line, so the knees bend without touching person.js
const seatedCanvas = (looks) => {
  const c = document.createElement('canvas');
  drawPerson(Object.assign({}, looks, {into: c}));
  const g = c.getContext('2d');
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(500, 1770, 400, 330); g.restore();
  const leg = (hx, kx, ax) => {
    line(g, hx, 1760, kx, 1905, 17, L.INK);          // thigh, seen end-on as the friend faces the lens
    line(g, kx, 1905, ax, 2005, 17, L.INK);          // shin, hanging
    line(g, ax, 2005, ax + 42, 2016, 15, L.INK);     // foot
  };
  leg(645, 622, 638); leg(755, 780, 772);
  return c;
};
const friend = L.person(seatedCanvas({seed: 12, hat: false, hair: '#3b2a1c', top: '#e8a13a', topShade: '#c4832a', apron: null,
                                      buttons: false, face: 'smirk', holding: 'none'}), [CX, 0, CZ + 0.03], 1.62, 0.24);
friend.position.y += 0.225;          // the kit person is drawn standing: ride the cut-out up so the hips sit on the seat and the feet dangle
const air = L.dust(24, [-2.2, 0.5, -3.4], [1.6, 2.4, 0.6], '#fff4dc', 0.02, 0.5);

// ---------- the clip: a wide that creeps in, then a medium on the host ----------
L.play({
  seconds: 4, fps: 24, fade: 0.2, captions: [],
  shots: [
    {from: 0, to: 2, zoom: {start: 1.0, punches: [[0, 0.05]]}, focusOn: () => [0.0, 1.2, -2.4],
     camera(t, k) {
       k = smooth(k);
       camera.position.set(...mix([-0.10, 1.12, 3.60], [-0.07, 1.14, 3.42], k));
       camera.lookAt(0.02, 1.50, -2.40);
       L.face(host);
       L.act(host, {blink: t > 1.10 && t < 1.18});
     }},
    {from: 2, to: 4, zoom: {start: 1.02, punches: [[2.0, 0.07]]}, focusOn: () => host.position.toArray(),
     camera(t, k) {
       k = smooth(k);
       camera.position.set(...mix([0.22, 1.14, 1.55], [0.26, 1.15, 1.42], k));
       camera.lookAt(0.50, 1.06, -1.25);
       L.face(host);
       L.act(host, {tilt: 3 * Math.sin(t * 4)});
     }},
  ],
  world(t) { air.position.y = t * 0.02; air.rotation.y = t * 0.02; },
});
