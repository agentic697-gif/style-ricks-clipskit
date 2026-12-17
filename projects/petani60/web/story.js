// Shot plan for "Pak Hasan" (Indonesian VO, 61.88 s at 30 fps -> 1856 frames).
// Phrase times from tools/timing.py (silence-align against script.txt):
//   0.24-2.95 Setiap pagi... | 3.87-4.91 Bukan karena disuruh | 5.80-6.86 Bukan karena ada yang melihat
//   7.98-10.91 Dia datang karena kalau dia tidak datang | 11.25-12.43 yang tumbuh cuma rumput
//   13.56-14.48 Namanya Pak Hasan | 15.66-17.55 Sawah ini bukan sawah biasa
//   18.47-20.36 diwariskan tiga generasi | 21.16-22.14 Dari kakeknya | 22.67-23.48 ke bapaknya | 24.19-24.80 lalu ke dia
//   26.26-26.93 Tahun lalu | 27.46-28.95 ada yang datang menawar | 29.67-30.52 Harganya besar
//   31.32-32.86 Cukup untuk hidup enak di kota | 33.38-33.97 kata mereka
//   35.09-36.38 Pak Hasan cuma tersenyum | 36.98-37.87 Dia tidak bilang tidak
//   38.70-39.52 Dia cuma pergi | 40.21-41.21 mengambil cangkul | 41.83-42.88 dan kembali ke pematang
//   44.07-45.33 Sampai hari ini | 45.62-47.16 orang itu masih datang sesekali
//   48.05-49.24 Dan sampai hari ini | 49.60-50.75 jawabannya masih sama
//   51.92-53.00 Karena bagi Pak Hasan | 53.39-54.51 sawah ini bukan tanah | 55.33-57.15 tempat dia belajar siapa dirinya
//   58.22-59.82 Selama masih ada yang menanam | 60.34-61.63 masih ada yang menunggu panen
export const FPS = 30, TOTAL = 1856, DECK = 0.35;
export const SHOTS = [
  { id: 'subuh', a: 0, b: 95, light: 'predawn' },       // Setiap pagi dia datang sebelum matahari
  { id: 'wajah', a: 96, b: 215, light: 'predawn' },     // Bukan karena disuruh / ada yang melihat
  { id: 'tanah', a: 216, b: 340, light: 'predawn' },    // kalau dia tidak datang, yang tumbuh cuma rumput
  { id: 'nama', a: 341, b: 468, light: 'dawn' },        // Namanya Pak Hasan
  { id: 'biasa', a: 469, b: 553, light: 'dawn' },       // Sawah ini bukan sawah biasa
  { id: 'generasi', a: 554, b: 786, light: 'dawn' },    // tiga generasi, kakek, bapak, dia
  { id: 'penawar', a: 787, b: 1051, light: 'dawn' },    // Tahun lalu ada yang menawar, harganya besar
  { id: 'senyum', a: 1052, b: 1160, light: 'dawn' },    // Pak Hasan cuma tersenyum
  { id: 'cangkul', a: 1161, b: 1286, light: 'dawn' },   // pergi, mengambil cangkul, kembali ke pematang
  { id: 'masih', a: 1287, b: 1522, light: 'dawn' },     // orang itu masih datang, jawabannya sama
  { id: 'dirinya', a: 1523, b: 1794, light: 'sunrise' },// sawah ini bukan tanah
  { id: 'panen', a: 1795, b: 1855, light: 'sunrise' },  // menunggu panen, matahari terbit
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));

// ---------- lights ----------
export const LIGHTS = {
  predawn: { az: 305, el: 2, sky: '#3c4a72', ground: '#2a2a26', hemi: 1.0, sun: '#ffb27a', sunI: 0.6, fog: '#4e5570', fogNear: 12, fogFar: 160,
    skyTop: '#1b2b4c', skyHor: '#8a6a80', sunDisc: '#000000', sunSize: 0, sat: 1.0, gain: '#e8eefc', waterDeep: '#1f3a2c', waterShal: '#3c6650',
    glint: '#ffd9a0', vig: 0.34, shadowExt: 12 },
  dawn: { az: 305, el: 6, sky: '#6a7ba8', ground: '#3a3630', hemi: 1.0, sun: '#ffb884', sunI: 1.7, fog: '#8a7f92', fogNear: 18, fogFar: 230,
    skyTop: '#2c4270', skyHor: '#e8a07a', sunDisc: '#000000', sunSize: 0, sat: 1.05, waterDeep: '#22402f', waterShal: '#4a7a5e',
    glint: '#ffe6bf', vig: 0.3, shadowExt: 14 },
  sunrise: { az: 305, el: 10, sky: '#8fa8cc', ground: '#5a5040', hemi: 1.12, sun: '#ffd0a0', sunI: 2.3, fog: '#d9b394', fogNear: 30, fogFar: 340,
    skyTop: '#3d6bb0', skyHor: '#ffc89a', sunDisc: '#fff0d0', sunSize: 0.006, sat: 1.1, gain: '#fff4e4', waterDeep: '#2a4a36', waterShal: '#5e8f6e',
    glint: '#fff2d8', vig: 0.24, shadowExt: 16 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'subuh') { L.shadowExt = 9; L.vig = 0.38; }
  if (S.id === 'dirinya') { const t = smooth(ramp(f, 1523, 1794)); L.sunI = lerp(1.8, 2.8, t); L.el = lerp(7, 12, t); }
  if (S.id === 'panen') { L.sunI = 3.0; L.el = 14; }
  return L;
};

// ---------- cameras ----------
const SOL = [0, DECK, 0];
const CAMS = {
  subuh: [
    { f: 0, pos: [-8.2, 1.15, 1.0], look: [-1.0, 1.3, 0.15], fov: 44 },
    { f: 95, pos: [-7.0, 1.25, 0.85], look: [-0.6, 1.35, 0.1], fov: 42 },
  ],
  wajah: [
    { f: 96, pos: [-2.2, 2.2, 3.3], look: [0, 2.15, 0], fov: 30 },
    { f: 215, pos: [-1.85, 2.18, 3.0], look: [0, 2.16, 0], fov: 28 },
  ],
  tanah: [
    { f: 216, pos: [1.7, 0.8, 2.1], look: [0.3, 0.5, 0.15], fov: 36 },
    { f: 340, pos: [1.35, 0.72, 1.8], look: [0.25, 0.46, 0.15], fov: 38 },
  ],
  nama: [
    { f: 341, pos: [-2.4, 2.05, 3.7], look: [0, 1.9, 0], fov: 36 },
    { f: 468, pos: [-1.9, 2.0, 3.2], look: [0, 1.92, 0], fov: 34 },
  ],
  biasa: [
    { f: 469, pos: [-10.5, 3.4, 12.0], look: [2, 1.5, -3], fov: 46 },
    { f: 553, pos: [-8.0, 4.2, 10.0], look: [2, 1.7, -3], fov: 44 },
  ],
  generasi: [
    { f: 554, pos: [7.5, 2.3, 7.5], look: [0.4, 1.5, -1.5], fov: 42 },
    { f: 786, pos: [3.6, 2.9, 5.4], look: [0.4, 1.7, -1.5], fov: 40 },
  ],
  penawar: [
    { f: 787, pos: [-4.2, 2.3, 2.4], look: [4.5, 1.9, -1.2], fov: 40 },
    { f: 1051, pos: [-3.6, 2.22, 2.1], look: [7.0, 1.85, -1.6], fov: 34 },
  ],
  senyum: [
    { f: 1052, pos: [-1.95, 2.2, 2.95], look: [0, 2.16, 0], fov: 28 },
    { f: 1160, pos: [-1.65, 2.21, 2.65], look: [0, 2.17, 0], fov: 26 },
  ],
  cangkul: [
    { f: 1161, pos: [1.45, 2.0, 2.65], look: [0.3, 1.72, 0.15], fov: 36 },
    { f: 1230, pos: [1.5, 1.95, 2.5], look: [0.15, 1.68, 0.1], fov: 38 },
    { f: 1286, pos: [1.6, 2.05, 2.5], look: [-1.3, 1.75, 0.3], fov: 40 },
  ],
  masih: [
    { f: 1287, pos: [-1.6, 2.4, -5.6], look: [4.0, 1.85, -1.4], fov: 42 },
    { f: 1522, pos: [-1.2, 2.46, -5.0], look: [5.2, 1.85, -1.5], fov: 38 },
  ],
  dirinya: [
    { f: 1523, pos: [-0.9, 2.15, -3.6], look: [0.5, 1.95, 0], fov: 38 },
    { f: 1794, pos: [-1.7, 3.5, -5.8], look: [0.7, 2.3, 0], fov: 42 },
  ],
  panen: [
    { f: 1795, pos: [-4.5, 3.2, 9.0], look: [3, 2.9, -3], fov: 46 },
    { f: 1855, pos: [-6.5, 4.3, 11.5], look: [3, 3.2, -3], fov: 44 },
  ],
};
export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else for (let i = 0; i < K.length - 1; i++) if (f >= K[i].f && f <= K[i + 1].f) {
    const t = smooth((f - K[i].f) / (K[i + 1].f - K[i].f)), a = K[i], b = K[i + 1];
    c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
  }
  // handheld: a slow, tiny wobble so nothing feels locked off
  const hd = (k, amp, sd) => Math.sin(f * k + sd) * amp;
  const dx = hd(0.031, 0.014, 1) + hd(0.079, 0.006, 4), dy = hd(0.043, 0.011, 2), dz = hd(0.027, 0.014, 3) + hd(0.061, 0.005, 5);
  c.pos = [c.pos[0] + dx, c.pos[1] + dy, c.pos[2] + dz];
  c.look = [c.look[0] + dx * 0.35, c.look[1] + dy * 0.5, c.look[2] + dz * 0.35];
  c.flash = 0;
  if (S.id === 'panen') c.shadowAt = [0, 0.5, 0];
  if (S.id === 'masih' || S.id === 'dirinya') c.shadowAt = [0, 0.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  switch (S.id) {
    case 'subuh': return { focus: dist(C.pos, [-2.5, 1.3, 0]), cinf: 12 };
    case 'wajah': return { focus: dist(C.pos, [0, 2.24, 0]), cinf: 7 };
    case 'tanah': return { focus: dist(C.pos, [0.15, 0.45, 0.1]), cinf: 5 };
    case 'nama': return { focus: dist(C.pos, [0, 1.9, 0]), cinf: 9 };
    case 'biasa': return { focus: dist(C.pos, [0, 1.6, 0]), cinf: 16 };
    case 'generasi': return { focus: dist(C.pos, [0.4, 1.6, 0]), cinf: 13 };
    case 'penawar': return { focus: dist(C.pos, [5.5, 1.85, -1.3]), cinf: 10 };
    case 'senyum': return { focus: dist(C.pos, [0, 2.26, 0]), cinf: 7 };
    case 'cangkul': return { focus: dist(C.pos, [0.2, 1.7, 0.1]), cinf: 7 };
    case 'masih': return { focus: dist(C.pos, [4.5, 1.85, -1.4]), cinf: 13 };
    case 'dirinya': return { focus: dist(C.pos, [0.4, 1.95, 0]), cinf: 13 };
    case 'panen': return { focus: dist(C.pos, [1.5, 2.2, -1]), cinf: 18 };
  }
  return { focus: 8, cinf: 0 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  const sunUp = S.id === 'panen' ? 1 : S.id === 'dirinya' ? smooth(ramp(f, 1523, 1794)) * 0.75
    : S.id === 'masih' ? 0.35 : S.id === 'cangkul' ? 0.22 : S.id === 'senyum' ? 0.18 : 0.06;
  const mist = S.id === 'subuh' ? 1.0 : S.id === 'wajah' ? 0.7 : S.id === 'tanah' ? 0.55 : S.id === 'nama' ? 0.45
    : S.id === 'panen' ? 0.12 : lerp(0.4, 0.15, smooth(ramp(f, 1523, 1794)));
  return { sunUp, mist, t: f / 30 };
};

// ---------- actors (2D cards) ----------
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const R = (T, o, pos, extra = {}) => ({ key: "f" + JSON.stringify(o), draw: (p) => T.farmerFront(p, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const BUYER = { shirt: "#dfe3ea", shirtShade: "#b9c0cc", trouser: "#2f3644", caping: false, moustache: null, skin: "#e8bd96" };

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'predawn' ? '#c8d4ee' : S.light === 'sunrise' ? '#ffe8cc' : '#f2e6dc';
  const pak = (o, pos = SOL, extra = {}) => out.push(R(T, { seed: 5, expr: 'neutral', L: 'hang', R: 'hoe', facing: 1, blink: blinkAt(f, 5), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'subuh': {
      const x = lerp(-4.4, -0.9, smooth(ramp(f, 0, 88)));
      pak({ step: q((f / 7) % 1, 2), bob: q(0.006 * Math.abs(Math.sin(f * 0.45)), 3), look: 0.15 }, [x, DECK, 0]);
      break;
    }
    case 'wajah':
      pak({ expr: f > 150 ? 'stubborn' : 'neutral', look: q(0.25 * Math.sin(f * 0.03), 2), headTilt: 0, L: 'hang' });
      break;
    case 'tanah':
      // low on the bund edge: the hoe tip in the soil, his feet, the weeds
      pak({ expr: 'neutral', look: 0.5, L: 'hang' }, [0.55, DECK, 0]);
      break;
    case 'nama':
      pak({ expr: 'neutral', look: 0.3, L: 'hip' });
      break;
    case 'biasa':
      pak({ expr: 'neutral', look: 0.2 });
      break;
    case 'generasi': {
      const t = smooth(ramp(f, 554, 786));
      pak({ expr: 'neutral', look: q(0.1 + 0.3 * t, 2), L: t > 0.5 ? 'hip' : 'hang' });
      break;
    }
    case 'penawar': {
      pak({ expr: 'neutral', look: 0.5, L: 'hang', facing: 1 }, [0, DECK, 0]);
      out.push(R(T, { seed: 11, expr: 'neutral', look: 0.2, L: 'hip', R: 'hang', facing: -1, outfit: BUYER, blink: blinkAt(f, 11) }, [7.0, DECK, -1.6], { tint }));
      break;
    }
    case 'senyum':
      pak({ expr: f > 1090 ? 'smile' : 'neutral', look: 0.2, L: 'hip' });
      break;
    case 'cangkul': {
      const t = smooth(ramp(f, 1200, 1286));
      const x = lerp(0.0, -1.7, t);
      pak({ expr: 'neutral', look: q(0.3 - 0.3 * t, 2), L: t > 0.4 ? 'hang' : 'hip', step: t > 0.4 ? q((f / 7) % 1, 2) : 0 }, [x, DECK, 0]);
      break;
    }
    case 'masih': {
      pak({ expr: 'neutral', look: 0.5, L: 'hang' });
      out.push(R(T, { seed: 11, expr: 'neutral', L: 'hip', R: 'hang', facing: -1, outfit: BUYER, blink: blinkAt(f, 11) }, [7.2, DECK, -1.5], { tint }));
      break;
    }
    case 'dirinya':
      pak({ expr: f > 1700 ? 'smile' : 'neutral', look: q(0.4 - 0.2 * smooth(ramp(f, 1523, 1794)), 2), L: 'hip' });
      break;
    case 'panen':
      pak({ expr: 'smile', look: 0.2, L: 'hip' }, [0.6, DECK, 0]);
      break;
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  // birds crossing the sky in the wide shots
  if (['biasa', 'generasi', 'dirinya', 'panen'].includes(S.id)) {
    for (let i = 0; i < 3; i++) {
      const t0 = (f - S.a) / 30;
      out.push(FX('bird' + i, (p) => T.fxBird(p, (Math.sin(f * 0.32 + i * 2) + 1) / 2),
        [-13 + i * 4.5 + t0 * 0.5, 6.2 + i * 0.6 + Math.sin(t0 * 0.6 + i) * 0.25, -18 - i * 4], 0.75 + i * 0.12, { alpha: 0.85 }));
    }
  }
  if (S.id === 'subuh' || S.id === 'panen') {
    for (let i = 0; i < 5; i++) {
      const ph = ((f * 0.015 + i * 0.21) % 1);
      out.push(FX('dew' + i, (p) => p.dot(300, 500, 9, '#fff6e0'), [-7 + i * 2.4 + Math.sin(f * 0.02 + i) * 0.5, 0.5 + ph * 1.0, -2.5 + (i % 2) * 1.4], 0.05, { alpha: 0.45 * (1 - Math.abs(ph - 0.5) * 1.6) }));
    }
  }
  return out;
};
