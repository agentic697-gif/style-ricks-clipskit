// Pilot: "Jahe, wedang yang bukan obat segala" for Eh Kok Bisa.
// Set: pasar pagi (gerobak jamu, kain tenda, keranjang jahe, botol jamu, latar los lain).
// Cast: Sari (host, kacamata, sanggul, celemek), Bu Lastri (penjual jamu, kerudung), Rina (ibu hamil).
// Layer organ: kartu "JALUR MUAL" (lambung + panah) yang muncul di beat mual.
//   node tools/kit_render.mjs projects/uji25d/kit/scene-jahe.js /tmp/pj 0-3
import {makeLook} from '/cartoon/look.js';
import {drawPerson} from '/cartoon/person.js';

const L = makeLook({bg: '#f3e3c4', fog: '#f6e6c8', fogDensity: 0.016, exposure: 0.95, focus: 2.0, blur: 6.0,
                    bloom: [0.26, 0.46, 0.92], lineWidth: 2.4, seed: 47});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, at, mix, smooth} = L;
const F = '"Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", "DejaVu Sans", sans-serif';

// ---------- painted textures ----------
const groundTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#b7a084'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#c9b295', 120, 90, 0.3); brush(g, w, h, '#9c8770', 80, 70, 0.22);
  for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(90,74,58,${0.05 + rnd() * 0.08})`; g.fillRect(rnd() * w, rnd() * h, 8, 5); }
}, [4, 4]);
const skyTex = tex(1024, 512, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#f7d9a0'); grd.addColorStop(0.45, '#fbe9c8'); grd.addColorStop(1, '#e8dcc4');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,247,220,0.85)'; g.beginPath(); g.arc(w * 0.72, h * 0.22, w * 0.07, 0, 7); g.fill();
});
const clothTex = tex(512, 512, (g, w, h) => {          // striped awning cloth
  g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d4553f';
  for (let i = 0; i < 4; i++) g.fillRect(i * w / 4 + w / 8, 0, w / 8, h);
  brush(g, w, h, 'rgba(0,0,0,0.06)', 60, 40, 0.2);
});
const bottleTex = tex(256, 512, (g, w, h) => {         // jamu bottle label
  g.fillStyle = '#8a5a2b'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f4e6c8'; g.fillRect(w * 0.12, h * 0.3, w * 0.76, h * 0.34);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#8a5a2b';
  g.font = `900 52px ${F}`; g.fillText('JAMU', w / 2, h * 0.47);
});
const organTex = tex(512, 640, (g, w, h) => {          // the organ / flow card
  g.fillStyle = '#1f2340'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#2a3055', 30, 80, 0.3);
  g.strokeStyle = '#2ec4b6'; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#f7f1e6'; g.font = `900 44px ${F}`; g.fillText('JALUR MUAL', w / 2, 54);
  // oesophagus
  g.strokeStyle = '#e8c9a0'; g.lineWidth = 34; g.lineCap = 'round';
  g.beginPath(); g.moveTo(w * 0.5, 100); g.lineTo(w * 0.5, 210); g.stroke();
  // stomach: a J-shaped blob
  g.fillStyle = '#e8c9a0';
  g.beginPath();
  g.moveTo(w * 0.5, 205);
  g.bezierCurveTo(w * 0.18, 240, w * 0.12, 400, w * 0.34, 450);
  g.bezierCurveTo(w * 0.55, 490, w * 0.74, 430, w * 0.70, 330);
  g.bezierCurveTo(w * 0.68, 265, w * 0.58, 225, w * 0.5, 205);
  g.closePath(); g.fill();
  g.strokeStyle = '#8a5a2b'; g.lineWidth = 7; g.stroke();
  // arrows: ginger in, stomach, signal up to the brain
  const arrow = (x0, y0, x1, y1, col) => {
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    const a = Math.atan2(y1 - y0, x1 - x0), s = 20;
    g.beginPath(); g.moveTo(x1, y1);
    g.lineTo(x1 - s * Math.cos(a - 0.5), y1 - s * Math.sin(a - 0.5));
    g.lineTo(x1 - s * Math.cos(a + 0.5), y1 - s * Math.sin(a + 0.5)); g.closePath(); g.fill();
  };
  arrow(w * 0.24, 150, w * 0.44, 165, '#ecad40');
  arrow(w * 0.5, 330, w * 0.5, 120, '#2ec4b6');
  g.fillStyle = '#ecad40'; g.font = `900 30px ${F}`; g.fillText('jahe', w * 0.2, 122);
  g.fillStyle = '#2ec4b6'; g.font = `900 26px ${F}`; g.fillText('sinyal mual', w * 0.72, 150);
  g.fillStyle = '#f7f1e6'; g.font = `900 30px ${F}`; g.fillText('lambung', w * 0.5, 530);
  g.fillStyle = '#9aa3ab'; g.font = `700 22px ${F}`; g.fillText('bukan angin', w * 0.5, 580);
});

// ---------- materials ----------
const M = {
  ground: paint({map: groundTex, roughness: 0.85}), wood: paint({color: '#a9743f', roughness: 0.7}),
  woodDark: paint({color: '#7d5228', roughness: 0.75}), navy: paint({color: '#1f2340', roughness: 0.75}),
  cream: paint({color: '#f2ece0', roughness: 0.85}), cloth: paint({map: clothTex, roughness: 0.9}),
  glass: new THREE.MeshBasicMaterial({map: skyTex, toneMapped: false}),
  bottle: paint({map: bottleTex, roughness: 0.5}),
  amber: paint({color: '#c8862f', roughness: 0.35}), ginger: paint({color: '#d9a55f', roughness: 0.7}),
  leaf: paint({color: '#4d8a4a', roughness: 0.9}), mustard: paint({color: '#ecad40', roughness: 0.8}),
  card: new THREE.MeshBasicMaterial({map: organTex, toneMapped: false}),
};

// ---------- the set: pasar pagi ----------
add(new THREE.PlaneGeometry(9, 12), M.ground, [0, 0, -2], [-Math.PI / 2, 0, 0], false);
add(new THREE.PlaneGeometry(9, 4.2), M.glass, [0, 1.9, -3.6], [0, 0, 0], false);          // morning sky
// the los behind: three stalls with awnings
for (const [x, w, col] of [[-2.4, 1.5, '#c9c0a8'], [-0.4, 1.6, '#bfb49c'], [1.9, 1.5, '#cfc6ae']]) {
  box(w, 1.9, 0.5, paint({color: col, roughness: 0.85}), [x, 0.95, -2.9], 0.01);
  box(w + 0.25, 0.06, 0.85, M.cloth, [x, 2.05, -2.65], 0.008, [-0.18, 0, 0]);
  for (const dx of [-w / 2, w / 2]) box(0.05, 2.05, 0.05, M.woodDark, [x + dx, 1.02, -2.6], 0.006);
}
// the jamu counter
box(1.7, 0.08, 0.62, M.wood, [-0.95, 0.86, -0.30], 0.012);
box(1.6, 0.80, 0.55, M.woodDark, [-0.95, 0.42, -0.30], 0.01);
for (const dx of [-0.7, 0.7]) box(0.08, 0.86, 0.08, M.woodDark, [-0.95 + dx, 0.43, -0.55], 0.008);
// awning over the counter
box(2.0, 0.05, 1.1, M.cloth, [-0.95, 2.42, -0.15], 0.008, [-0.12, 0, 0]);
for (const dx of [-0.9, 0.9]) box(0.06, 2.45, 0.06, M.woodDark, [-0.95 + dx, 1.22, 0.30], 0.006);
// jamu bottles on the counter
for (let i = 0; i < 5; i++) {
  const x = -1.74 + i * 0.155;
  add(new THREE.CylinderGeometry(0.045, 0.05, 0.20, 18), M.bottle, [x, 1.00, -0.20]);
  add(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 12), M.navy, [x, 1.12, -0.20]);
}
// baskets of ginger
for (const [bx, bz] of [[-0.35, -0.12], [-0.15, 0.05]]) {
  add(new THREE.CylinderGeometry(0.15, 0.12, 0.11, 20), paint({color: '#c9a06a', roughness: 0.85}), [bx, 0.96, bz]);
  for (let i = 0; i < 7; i++) {
    add(new THREE.CapsuleGeometry(0.018, 0.045, 6, 10), M.ginger,
        [bx + (rnd() - 0.5) * 0.18, 1.02 + rnd() * 0.03, bz + (rnd() - 0.5) * 0.14], [0, rnd() * 3, 1.2 + rnd() * 0.6]);
  }
}
// a hanging bunch of plastic bags
for (let i = 0; i < 3; i++) add(new THREE.PlaneGeometry(0.10, 0.14), paint({color: '#e9e2d4', roughness: 0.6}), [0.10 + i * 0.03, 1.85 - i * 0.02, 0.28], [0, 0.2, 0], false);
// sacks, ground baskets, a hanging dacin scale, crates: the market's clutter
for (const [sx, sz, r] of [[-1.95, -0.55, 0.18], [-1.75, -0.35, 0.15]]) {
  add(new THREE.CylinderGeometry(r, r * 0.9, 0.34, 18), paint({color: '#d9c9a8', roughness: 0.9}), [sx, 0.17, sz]);
  box(0.10, 0.05, 0.10, paint({color: '#b8a582', roughness: 0.9}), [sx, 0.35, sz], 0.006);
}
for (const [bx, bz] of [[0.95, 0.45], [1.25, 0.30]]) {
  add(new THREE.CylinderGeometry(0.13, 0.10, 0.10, 18), paint({color: '#c9a06a', roughness: 0.85}), [bx, 0.05, bz]);
  for (let i = 0; i < 5; i++) add(new THREE.CapsuleGeometry(0.016, 0.04, 6, 10), M.ginger,
      [bx + (rnd() - 0.5) * 0.14, 0.11, bz + (rnd() - 0.5) * 0.12], [0, rnd() * 3, 1.2 + rnd() * 0.5]);
}
box(0.55, 0.05, 0.05, M.woodDark, [-0.95, 2.05, -0.05], 0.006);
add(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8), paint({color: '#8f9aa3', roughness: 0.5}), [-0.75, 1.83, -0.05], [0, 0, 0], false);
add(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 18), paint({color: '#8f9aa3', metalness: 0.3, roughness: 0.5}), [-0.75, 1.60, -0.05], [0, 0, 0]);
box(0.30, 0.22, 0.24, paint({color: '#a9743f', roughness: 0.8}), [-1.85, 0.11, -0.95], 0.008);
box(0.30, 0.22, 0.24, paint({color: '#b98a52', roughness: 0.8}), [-1.60, 0.11, -0.85], 0.008, [0, 0.3, 0]);
// a plant and a stool for depth
add(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 20), paint({color: '#c0703f', roughness: 0.8}), [1.95, 0.12, -1.35]);
for (const [dx, dy, dz, r, col] of [[0, 0.42, 0, 0.16, '#4d8a4a'], [-0.1, 0.34, 0.06, 0.12, '#5f9c58'], [0.1, 0.36, -0.05, 0.12, '#427a40']])
  add(new THREE.SphereGeometry(r, 16, 12), paint({color: col, roughness: 0.9}), [1.95 + dx, dy + 0.1, -1.35 + dz]);
box(0.34, 0.05, 0.34, M.wood, [1.45, 0.42, 0.10], 0.01);
for (const dx of [-0.13, 0.13]) for (const dz of [-0.13, 0.13]) box(0.04, 0.42, 0.04, M.woodDark, [1.45 + dx, 0.21, 0.10 + dz], 0.006);

// ---------- the organ / flow card ----------
const organ = add(new THREE.PlaneGeometry(0.46, 0.575), M.card, [0.98, 1.38, 0.12], [0, -0.30, 0], false);
organ.visible = false;

// ---------- light: morning sun from the right, soft bounce ----------
scene.add(new THREE.HemisphereLight('#fff4dc', '#8a7a66', 1.05));
const sun = new THREE.DirectionalLight('#ffe3b0', 1.35); sun.position.set(3.2, 3.2, 2.2); sun.target.position.set(-0.4, 0.9, -0.4);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -4; sun.shadow.camera.right = 4; sun.shadow.camera.top = 4; sun.shadow.camera.bottom = -2; sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);
const bounce = new THREE.PointLight('#ffd9a0', 1.1, 4.5, 2.0); bounce.position.set(0.2, 1.2, 1.6); scene.add(bounce);

// ---------- characters: the kit draws them, then this pass adds the differences ----------
const decorate = (canvas, o = {}) => {
  const g = canvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (o.skin) {                                     // warmer skin: multiply over the head oval only
    g.save(); g.beginPath(); g.ellipse(700, 860, 252, 224, 0, 0, 7); g.clip();
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = o.skinA ?? 0.42; g.fillStyle = o.skin;
    g.fillRect(440, 620, 520, 480); g.restore();
  }
  if (o.bun) {                                      // a hair bun on top
    g.fillStyle = o.bun; g.beginPath(); g.arc(700, 618, 76, 0, 7); g.fill();
    g.strokeStyle = '#43291c'; g.lineWidth = 9; g.stroke();
  }
  if (o.scarf) {                                    // headscarf: a ring that leaves the face open
    g.beginPath();
    g.ellipse(700, 852, 352, 328, 0, 0, 7);
    g.ellipse(700, 872, 250, 224, 0, 0, 7);
    g.fillStyle = o.scarf; g.fill('evenodd');
    g.beginPath(); g.moveTo(404, 900); g.lineTo(404, 1180); g.lineTo(996, 1180); g.lineTo(996, 900);
    g.lineTo(880, 1000); g.lineTo(700, 1070); g.lineTo(520, 1000); g.closePath();
    g.fillStyle = o.scarf; g.fill();
    g.strokeStyle = 'rgba(67,41,28,0.55)'; g.lineWidth = 8; g.stroke();
  }
  if (o.glasses) {                                  // round glasses over the eyes
    g.strokeStyle = '#2b2118'; g.lineWidth = 11;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(700 + s * 70, 892, 58, 46, 0, 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(642, 888); g.lineTo(758, 888); g.stroke();
    g.beginPath(); g.moveTo(582, 880); g.lineTo(536, 872); g.stroke();
    g.beginPath(); g.moveTo(818, 880); g.lineTo(864, 872); g.stroke();
  }
  if (o.bump) {                                     // a pregnant belly over the body
    g.save();
    g.beginPath(); g.ellipse(700, 1320, 196, 148, 0, 0, 7);
    g.fillStyle = o.bump; g.fill();
    g.clip();
    const sh2 = g.createRadialGradient(640, 1220, 20, 700, 1300, 190);
    sh2.addColorStop(0, 'rgba(255,255,255,0.35)'); sh2.addColorStop(1, 'rgba(0,0,0,0.18)');
    g.fillStyle = sh2; g.fillRect(520, 1100, 380, 400);
    g.restore();
    g.beginPath(); g.ellipse(700, 1320, 196, 148, 0, 0, 7);
    g.strokeStyle = 'rgba(67,41,28,0.30)'; g.lineWidth = 5; g.stroke();
  }
  return canvas;
};
const cast = (looks, deco) => decorate(drawPerson(Object.assign({into: document.createElement('canvas')}, looks)), deco);

const sari = L.person(cast({seed: 71, hat: false, hair: '#3a2a20', top: '#8e3b5a', topShade: '#6d2c45',
                            apron: '#e9d6b4', buttons: false, zip: false, collar: null, face: 'smirk', holding: 'none'},
                           {skin: '#e8b98c', bun: '#3a2a20', glasses: true}),
                      [0.35, 0, 0.55], 1.66, 0.28);
const lastri = L.person(cast({seed: 83, hat: false, hair: '#2f231b', top: '#3f6b4a', topShade: '#2e5038',
                              apron: '#d9c9a8', buttons: false, zip: false, collar: null, face: 'smirk', holding: 'none'},
                             {skin: '#d9a878', scarf: '#e2a53c'}),
                        [-0.95, 0, -0.62], 1.55, 0.24);
const rina = L.person(cast({seed: 97, hat: false, hair: '#2b1f18', top: '#c9a227', topShade: '#a8851d',
                            apron: null, buttons: false, zip: false, collar: null, face: 'tired', holding: 'none'},
                           {skin: '#e8b98c', bun: '#2b1f18', bump: '#c9a227'}),
                      [0.72, 0, -0.20], 1.62, 0.24);

// face swaps for the three of them, drawn the same way (never act(): it redraws the whole body)
const faceCache = new Map();
const faceOf = (who, looks, deco, face) => {
  const key = `${who}-${face}`;
  if (!faceCache.has(key)) faceCache.set(key, L.texture(cast(Object.assign({}, looks, {face}), deco)));
  return faceCache.get(key);
};
const setFace = (mesh, t) => { mesh.material.map = t; mesh.material.emissiveMap = t; mesh.material.needsUpdate = true;
  mesh.userData.tex = t; mesh.userData.depthMat.uniforms.map.value = t; };

const sariLook = {seed: 71, hat: false, hair: '#3a2a20', top: '#8e3b5a', topShade: '#6d2c45', apron: '#e9d6b4', buttons: false, zip: false, collar: null, holding: 'none'};
const lastriLook = {seed: 83, hat: false, hair: '#2f231b', top: '#3f6b4a', topShade: '#2e5038', apron: '#d9c9a8', buttons: false, zip: false, collar: null, holding: 'none'};
const rinaLook = {seed: 97, hat: false, hair: '#2b1f18', top: '#c9a227', topShade: '#a8851d', apron: null, buttons: false, zip: false, collar: null, holding: 'none'};
let curSari = null, curLastri = null, curRina = null;
const sariFace = f => { if (f !== curSari) { curSari = f; setFace(sari, faceOf('sari', sariLook, {skin: '#e8b98c', bun: '#3a2a20', glasses: true}, f)); } };
const lastriFace = f => { if (f !== curLastri) { curLastri = f; setFace(lastri, faceOf('lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, f)); } };
const rinaFace = f => { if (f !== curRina) { curRina = f; setFace(rina, faceOf('rina', rinaLook, {skin: '#e8b98c', bun: '#2b1f18', bump: '#c9a227'}, f)); } };

// a seated version of Bu Lastri: legs bent, both feet flat on the floor line (y 1965)
const seatedOf = (looks, deco) => {
  const c = cast(looks, deco), g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 1580, 1400, 520);
  const pants = '#3b4a5a', shoe = '#5b3a24', ink = '#43291c';
  g.lineWidth = 10; g.strokeStyle = ink; g.fillStyle = pants;
  g.beginPath(); g.roundRect(700 - 198, 1546, 396, 168, 56); g.fill(); g.stroke();
  for (const sgn of [-1, 1]) {
    g.beginPath(); g.roundRect(700 + sgn * 92 - 74, 1680, 148, 350, 46); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(700 + sgn * 92, 2042, 84, 26, 0, 0, 7); g.fillStyle = shoe; g.fill(); g.stroke();
  }
  return c;
};
const sitCache = new Map();
const sitTex = (who, looks, deco) => { if (!sitCache.has(who)) sitCache.set(who, L.texture(seatedOf(looks, deco))); return sitCache.get(who); };
let sitting = false;
const setSit = (mesh, who, looks, deco, on) => {
  if (on === sitting) return; sitting = on;
  setFace(mesh, on ? sitTex(who, looks, deco) : faceOf(who, looks, deco, curLastri || 'smirk'));
};

const air = L.dust(30, [-1.8, 0.4, -1.6], [1.8, 2.6, 1.0], '#fff3d8', 0.02, 0.5);

// ---------- hands: a world point mapped onto a character's canvas, so an arm can reach a prop ----------
const canvasPt = (mesh, h, w) => {
  const meshH = h * 2100 / 2000, meshW = h * 1400 / 2000;
  const gy = mesh.position.y - meshH / 2;
  return [((w[0] - mesh.position.x) / meshW + 0.5) * 1400, (1 - (w[1] - gy) / meshH) * 2100];
};
// ---------- props that live in a hand ----------
const glass = add(new THREE.CylinderGeometry(0.034, 0.026, 0.10, 18), paint({color: '#dfeef2', roughness: 0.2}), [-1.02, 0.95, -0.16]);
glass.visible = false;
const ladle = add(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 12), paint({color: '#c3c8cc', metalness: 0.3, roughness: 0.4}), [-1.15, 1.10, -0.16], [0, 0, 0.5]);
const ladleBowl = add(new THREE.SphereGeometry(0.045, 18, 12), paint({color: '#c3c8cc', metalness: 0.3, roughness: 0.4}), [-1.22, 0.99, -0.16]);
ladle.visible = false; ladleBowl.visible = false;
const kettle = add(new THREE.CylinderGeometry(0.10, 0.11, 0.20, 20), paint({color: '#8f9aa3', metalness: 0.3, roughness: 0.45}), [-1.70, 1.00, -0.30]);
add(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 10), paint({color: '#8f9aa3', roughness: 0.45}), [-1.84, 1.02, -0.30], [0, 0, 0.7]);
const steam = L.dust(16, [-1.74, 1.10, -0.32], [-1.56, 1.52, -0.22], '#fff6e0', 0.05, 0.3);
const stool = box(0.34, 0.05, 0.34, M.wood, [-1.30, 0.40, 1.15], 0.01);
for (const dx of [-0.13, 0.13]) for (const dz of [-0.13, 0.13]) box(0.04, 0.40, 0.04, M.woodDark, [-1.30 + dx, 0.20, 1.15 + dz], 0.006);

// ---------- the camera ----------
const drift = (t, a) => Math.sin(t * a) * 0.006;
const CAM = {
  wideLow(k, t = 0, a = 1) { camera.position.set(...mix([0.45, 1.02, 3.30], [0.40, 1.03, 3.05], smooth(k)));
    camera.lookAt(...mix([0.05, 1.00, 0.10], [0.00, 0.99, 0.06], smooth(k))); camera.position.y += drift(t, a * 1.5); },
  wide(k, t = 0, a = 1) { camera.position.set(...mix([0.10, 1.20, 2.85], [0.02, 1.19, 2.62], smooth(k)));
    camera.lookAt(0.10, 1.02, 0.05); camera.position.y += drift(t, a * 1.4); },
  medium(k, t = 0, a = 1) { camera.position.set(...mix([0.35, 1.24, 2.10], [0.32, 1.23, 1.95], smooth(k)));
    camera.lookAt(0.35, 1.02, 0.55); camera.position.y += drift(t, a * 1.7); },
  face(k, t = 0, a = 1) { camera.position.set(...mix([0.35, 1.33, 1.76], [0.35, 1.32, 1.64], smooth(k)));
    camera.lookAt(0.35, 1.06, 0.55); camera.position.x += drift(t, a * 1.9) * 0.6; },
  stall(k, t = 0, a = 1) { camera.position.set(...mix([-0.72, 1.34, 1.95], [-0.66, 1.33, 1.80], smooth(k)));
    camera.lookAt(-0.95, 1.10, -0.45); camera.position.y += drift(t, a * 2.1) * 0.4; },
  sit(k, t = 0, a = 1) { camera.position.set(...mix([-1.30, 1.25, 3.70], [-1.36, 1.24, 3.52], smooth(k)));
    camera.lookAt(-1.30, 0.72, 1.15); camera.position.y += drift(t, a * 1.9) * 0.4; },
  seller(k, t = 0, a = 1) { camera.position.set(...mix([-0.50, 1.18, 1.95], [-0.56, 1.17, 1.80], smooth(k)));
    camera.lookAt(-0.95, 0.98, -0.55); camera.position.y += drift(t, a * 1.8); },
  pregnant(k, t = 0, a = 1) { camera.position.set(...mix([0.05, 1.18, 2.55], [0.11, 1.17, 2.40], smooth(k)));
    camera.lookAt(0.20, 1.02, -0.20); camera.position.x += drift(t, a * 1.9) * 0.5; },
  handsPour(k, t = 0, a = 1) { camera.position.set(...mix([-0.34, 1.42, 2.05], [-0.28, 1.41, 1.92], smooth(k)));
    camera.lookAt(-0.44, 1.14, -0.28); camera.position.y += drift(t, a * 2.4) * 0.3; },
  handsHandoff(k, t = 0, a = 1) { camera.position.set(...mix([-0.08, 1.46, 2.55], [0.02, 1.45, 2.40], smooth(k)));
    camera.lookAt(-0.12, 1.06, 0.22); camera.position.y += drift(t, a * 2.2) * 0.3; },
  organ(k, t = 0, a = 1) { camera.position.set(...mix([0.86, 1.40, 1.12], [0.90, 1.39, 1.02], smooth(k)));
    camera.lookAt(0.98, 1.36, 0.12); camera.position.y += drift(t, a * 2.2) * 0.3; },
};

// ---------- the Short: preview timing (captions and shots are retimed once the VO lands) ----------
L.play({
  seconds: 72.28,
  fps: 24,
  captions: [
    [0.0, 0.77, "Eh, kok bisa?"],
    [0.82, 2.0, "Wedang jahe ini"],
    [2.05, 3.71, "bukan obat segala."],
    [3.76, 4.26, "Tapi bukan"],
    [4.31, 5.49, "berarti nggak ada"],
    [5.54, 6.42, "gunanya."],
    [6.47, 7.55, "Di pasar pagi,"],
    [7.6, 8.0, "jahe dijual"],
    [8.0, 8.98, "sebagai obat"],
    [9.04, 10.22, "masuk angin, obat"],
    [10.27, 11.04, "pegal, sampai"],
    [11.09, 12.66, "obat segala rasa."],
    [12.71, 13.71, "Itu kepercayaan"],
    [13.76, 14.6, "turun-temurun,"],
    [14.65, 16.09, "bukan bukti medis."],
    [16.14, 17.09, "Satu rimpang,"],
    [17.14, 17.61, "sepuluh klaim."],
    [17.66, 18.24, "Bukti yang"],
    [18.29, 19.25, "benar-benar kuat"],
    [19.3, 20.33, "cuma satu: mual."],
    [20.38, 21.46, "Mekanisme yang"],
    [21.52, 22.33, "diajukan tiga"],
    [22.38, 23.15, "langkah: jahe"],
    [23.2, 23.7, "bikin lambung"],
    [23.75, 24.8, "kosong lebih"],
    [24.85, 25.97, "cepat, tekanan di"],
    [26.02, 26.85, "lambung turun,"],
    [26.9, 27.67, "sinyal mual ke"],
    [27.72, 29.11, "otak ikut mereda."],
    [29.16, 30.14, "Bukti paling kuat"],
    [30.19, 30.75, "untuk mual"],
    [30.8, 31.57, "kehamilan."],
    [31.62, 32.6, "NIH bilang jahe"],
    [32.65, 33.63, "mungkin membantu"],
    [33.68, 34.45, "mual dan muntah"],
    [34.5, 35.06, "saat hamil."],
    [35.11, 35.96, "Cochrane meninjau"],
    [36.01, 37.53, "uji-ujinya dan"],
    [37.58, 38.85, "menyimpulkan hal"],
    [38.9, 39.58, "yang sama, dengan"],
    [39.63, 40.81, "catatan kualitas"],
    [40.86, 41.89, "buktinya masih rendah."],
    [41.94, 43.07, "Untuk masuk"],
    [43.12, 43.64, "angin, untuk"],
    [43.69, 44.91, "kolesterol, untuk"],
    [44.96, 46.15, "obat segala,"],
    [46.2, 47.18, "buktinya lemah"],
    [47.23, 48.25, "atau tidak ada."],
    [48.3, 49.44, "Dan jahe bukan"],
    [49.49, 50.26, "tanpa efek"],
    [50.31, 50.72, "samping."],
    [50.77, 51.7, "NIH bilang jahe"],
    [51.75, 52.93, "bisa bikin perut"],
    [52.98, 53.64, "tidak nyaman,"],
    [53.69, 54.52, "heartburn, dan diare."],
    [54.57, 55.54, "Kalau sedang"],
    [55.59, 56.83, "hamil atau sedang"],
    [56.88, 57.84, "minum obat, tanya"],
    [57.89, 59.01, "dokter dulu."],
    [59.06, 60.49, "Yang ngeri bukan jahe."],
    [60.54, 61.27, "Yang ngeri, kamu"],
    [61.32, 62.78, "minum obat segala"],
    [62.83, 63.81, "yang belum tentu"],
    [63.86, 64.51, "ada isinya."],
    [64.56, 66.07, "Jadi besok, minum"],
    [66.12, 66.7, "jahe kalau mual."],
    [66.75, 68.65, "Bukan karena mitos."],
    [68.7, 69.42, "Eh, kok bisa?"],
    [69.47, 69.97, "Ya bisa."],
    [70.02, 71.2, "Besok ada lagi"],
    [71.25, 72.07, "yang lebih aneh."],
  ],
  shots: [
    {from: 0.00, to: 2.01, zoom: {start: 1.00, punches: [[0.00, 0.07]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.wideLow(k, t, 1.0);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('shock'); lastriFace('smirk'); rinaFace('tired'); const w = Math.min(1, Math.max(0, (t - 0.2) / 1.5)); sari.position.x = -0.62 + w * 0.97; sari.position.z = 0.55; L.act(sari, {face: 'shock', lean: 1 + 2 * k, tilt: -2 + 3 * Math.sin(t * 2.6), walk: w < 0.98 ? t * 7 : null, bob: w < 0.98 ? -8 * Math.abs(Math.sin(t * 7)) : 0}); }},
    {from: 2.01, to: 4.02, zoom: {start: 1.02, punches: [[2.01, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.2)}); }},
    {from: 4.02, to: 6.02, zoom: {start: 1.04, punches: [[4.02, 0.09]]}, focusOn: () => lastri.position.toArray(),
     camera(t, k) { CAM.stall(k, t, 1.4);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('tired'); lastriFace('smirk'); rinaFace('tired'); glass.visible = true; glass.position.set(-0.40, 1.00, -0.26); const pour = Math.min(1, Math.max(0, (t - 6.3) / 1.1)); const hand = [-0.46 + 0.01 * Math.sin(t * 3), 1.28 - 0.06 * pour, -0.34]; ladle.position.set(hand[0], hand[1] + 0.05, hand[2]); ladleBowl.position.set(hand[0] - 0.05, hand[1] - 0.10, hand[2]); ladle.rotation.z = 0.45 + 0.55 * pour; lastri.position.set(-0.50, 0.814, -0.62); L.act(lastri, {face: 'smirk', reach: canvasPt(lastri, 1.55, hand), lean: 2}); L.act(sari, {face: 'tired', lean: 2 + 2 * k, tilt: 3 - 4 * Math.sin(t * 2.1)}); }},
    {from: 6.02, to: 8.03, zoom: {start: 1.06, punches: [[6.02, 0.010]]}, focusOn: () => [-1.02, 1.05, -0.16],
     camera(t, k) { CAM.handsPour(k, t, 1.0);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('tired'); lastriFace('smirk'); rinaFace('tired'); glass.visible = true; glass.position.set(-0.40, 1.00, -0.26); const pour = Math.min(1, Math.max(0, (t - 6.3) / 1.1)); const hand = [-0.46 + 0.01 * Math.sin(t * 3), 1.28 - 0.06 * pour, -0.34]; ladle.position.set(hand[0], hand[1] + 0.05, hand[2]); ladleBowl.position.set(hand[0] - 0.05, hand[1] - 0.10, hand[2]); ladle.rotation.z = 0.45 + 0.55 * pour; lastri.position.set(-0.50, 0.814, -0.62); L.act(lastri, {face: 'smirk', reach: canvasPt(lastri, 1.55, hand), lean: 2}); L.act(sari, {face: 'tired', lean: 2 + 2 * k, tilt: 3 - 4 * Math.sin(t * 2.1)}); }},
    {from: 8.03, to: 10.04, zoom: {start: 1.00, punches: [[8.03, 0.07]]}, focusOn: () => lastri.position.toArray(),
     camera(t, k) { CAM.seller(k, t, 1.2);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('down'); lastriFace('happy'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'down', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
    {from: 10.04, to: 12.05, zoom: {start: 1.02, punches: [[10.04, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('tired'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'tired', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.2)}); }},
    {from: 12.05, to: 14.05, zoom: {start: 1.04, punches: [[12.05, 0.09]]}, focusOn: () => [0.98, 1.36, 0.12],
     camera(t, k) { CAM.organ(k, t, 1.0);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.3)}); }},
    {from: 14.05, to: 16.06, zoom: {start: 1.06, punches: [[14.05, 0.010]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('smirk'); rinaFace('tired'); L.act(sari, {face: 'smirk', reach: canvasPt(sari, 1.66, [0.96, 1.36, 0.16]), lean: 3, tilt: 4}); }},
    {from: 16.06, to: 18.07, zoom: {start: 1.00, punches: [[16.06, 0.07]]}, focusOn: () => [0.98, 1.36, 0.12],
     camera(t, k) { CAM.organ(k, t, 1.4);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
    {from: 18.07, to: 20.08, zoom: {start: 1.02, punches: [[18.07, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.0);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('shock'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'shock', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.2)}); }},
    {from: 20.08, to: 22.09, zoom: {start: 1.04, punches: [[20.08, 0.09]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('shock'); lastriFace('smirk'); rinaFace('tired'); L.act(sari, {face: 'shock', reach: canvasPt(sari, 1.66, [0.72, 1.20, -0.10]), lean: 3, tilt: -4}); }},
    {from: 22.09, to: 24.09, zoom: {start: 1.06, punches: [[22.09, 0.010]]}, focusOn: () => rina.position.toArray(),
     camera(t, k) { CAM.pregnant(k, t, 1.4);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.4)}); }},
    {from: 24.09, to: 26.10, zoom: {start: 1.00, punches: [[24.09, 0.07]]}, focusOn: () => [0.10, 1.04, 0.16],
     camera(t, k) { CAM.handsHandoff(k, t, 1.0);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('smirk'); rinaFace('tired'); const p = Math.min(1, Math.max(0, (t - 24.2) / 1.4)); const gx = -0.42 + p * 0.62, gy = 1.08 + 0.05 * Math.sin(p * Math.PI), gz = 0.22 + 0.30 * p; glass.position.set(gx, gy, gz); sari.position.set(-0.30, 0.872, 0.62); L.act(sari, {face: 'smirk', reach: canvasPt(sari, 1.66, [gx - 0.10, gy, gz]), lean: 3}); rina.position.set(0.16, 0.851, 0.50); L.act(rina, {face: 'tired', reach: canvasPt(rina, 1.62, [gx + 0.10, gy, gz]), lean: -2}); }},
    {from: 26.10, to: 28.11, zoom: {start: 1.02, punches: [[26.10, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('tired'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.2)}); }},
    {from: 28.11, to: 30.12, zoom: {start: 1.04, punches: [[28.11, 0.09]]}, focusOn: () => [0.98, 1.36, 0.12],
     camera(t, k) { CAM.organ(k, t, 1.4);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('tired'); lastriFace('tired'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'tired', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.3)}); }},
    {from: 30.12, to: 32.12, zoom: {start: 1.06, punches: [[30.12, 0.010]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.0);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('tired'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'tired', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.4)}); }},
    {from: 32.12, to: 34.13, zoom: {start: 1.00, punches: [[32.12, 0.07]]}, focusOn: () => lastri.position.toArray(),
     camera(t, k) { CAM.seller(k, t, 1.2);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('tired'); lastriFace('happy'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'tired', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
    {from: 34.13, to: 36.14, zoom: {start: 1.02, punches: [[34.13, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('tired'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'tired', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.2)}); }},
    {from: 36.14, to: 38.15, zoom: {start: 1.04, punches: [[36.14, 0.09]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.0);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('angry'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'angry', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.3)}); }},
    {from: 38.15, to: 40.16, zoom: {start: 1.06, punches: [[38.15, 0.010]]}, focusOn: () => lastri.position.toArray(),
     camera(t, k) { CAM.stall(k, t, 1.2);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('angry'); lastriFace('tired'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'angry', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.4)}); }},
    {from: 40.16, to: 42.16, zoom: {start: 1.00, punches: [[40.16, 0.07]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
    {from: 42.16, to: 44.17, zoom: {start: 1.02, punches: [[42.16, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.0);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.2)}); }},
    {from: 44.17, to: 46.18, zoom: {start: 1.04, punches: [[44.17, 0.09]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.2);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('tired'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'tired', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.3)}); }},
    {from: 46.18, to: 48.19, zoom: {start: 1.06, punches: [[46.18, 0.010]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('shock'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'shock', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.4)}); }},
    {from: 48.19, to: 50.19, zoom: {start: 1.00, punches: [[48.19, 0.07]]}, focusOn: () => [0.98, 1.36, 0.12],
     camera(t, k) { CAM.organ(k, t, 1.0);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('tired'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
    {from: 50.19, to: 52.20, zoom: {start: 1.02, punches: [[50.19, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.2);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('tired'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.2)}); }},
    {from: 52.20, to: 54.21, zoom: {start: 1.04, punches: [[52.20, 0.09]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('angry'); lastriFace('smirk'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'angry', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.3)}); }},
    {from: 54.21, to: 56.22, zoom: {start: 1.06, punches: [[54.21, 0.010]]}, focusOn: () => lastri.position.toArray(),
     camera(t, k) { CAM.stall(k, t, 1.0);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('angry'); lastriFace('tired'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'angry', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.4)}); }},
    {from: 56.22, to: 58.23, zoom: {start: 1.00, punches: [[56.22, 0.07]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.2);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('tired'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
    {from: 58.23, to: 60.23, zoom: {start: 1.02, punches: [[58.23, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.4);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('tired'); rinaFace('tired'); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, false); lastri.position.set(-0.95, 0, -0.62); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.2)}); }},
    {from: 60.23, to: 62.24, zoom: {start: 1.04, punches: [[60.23, 0.09]]}, focusOn: () => lastri.position.toArray(),
     camera(t, k) { CAM.sit(k, t, 1.0);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('tired'); rinaFace('tired'); lastri.position.set(-1.30, 0.814, 1.15); sari.position.set(0.10, 0.872, 0.75); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, true); L.act(sari, {face: 'smirk', lean: 2, tilt: 2 * Math.sin(t * 2)}); }},
    {from: 62.24, to: 64.25, zoom: {start: 1.06, punches: [[62.24, 0.010]]}, focusOn: () => lastri.position.toArray(),
     camera(t, k) { CAM.sit(k, t, 1.2);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('tired'); rinaFace('tired'); lastri.position.set(-1.30, 0.814, 1.15); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, true); sari.position.set(0.10, 0.872, 0.75); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.4)}); }},
    {from: 64.25, to: 66.26, zoom: {start: 1.00, punches: [[64.25, 0.07]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.face(k, t, 1.4);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('tired'); rinaFace('tired'); lastri.position.set(-1.30, 0.814, 1.15); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, true); sari.position.set(0.10, 0.872, 0.75); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}); }},
    {from: 66.26, to: 68.26, zoom: {start: 1.02, punches: [[66.26, 0.08]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.0);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('tired'); rinaFace('tired'); lastri.position.set(-1.30, 0.814, 1.15); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, true); sari.position.set(0.10, 0.872, 0.75); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.2)}); }},
    {from: 68.26, to: 70.27, zoom: {start: 1.04, punches: [[68.26, 0.09]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.wide(k, t, 1.2);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('tired'); rinaFace('tired'); lastri.position.set(-1.30, 0.814, 1.15); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, true); sari.position.set(0.10, 0.872, 0.75); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.3)}); }},
    {from: 70.27, to: 72.28, zoom: {start: 1.06, punches: [[70.27, 0.010]]}, focusOn: () => sari.position.toArray(),
     camera(t, k) { CAM.medium(k, t, 1.4);
       L.face(sari); L.face(lastri); L.face(rina); sariFace('smirk'); lastriFace('tired'); rinaFace('tired'); lastri.position.set(-1.30, 0.814, 1.15); setSit(lastri, 'lastri', lastriLook, {skin: '#d9a878', scarf: '#e2a53c'}, true); sari.position.set(0.10, 0.872, 0.75); L.act(sari, {face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.4)}); }},
  ],
  world(t) {
    organ.visible = (t > 14.0 && t < 20.2) || (t > 48.0 && t < 52.4);
    ladle.visible = t > 6.0 && t < 10.1; ladleBowl.visible = ladle.visible;
    glass.visible = t > 6.0 && t < 28.1;
    air.position.y = t * 0.02; air.rotation.y = t * 0.015;
  },
});
