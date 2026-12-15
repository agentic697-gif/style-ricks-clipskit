// Shot plan for "Gerbang" (Indonesian VO, 16.43 s at 30 fps -> 493 frames).
// Phrase times from tools/timing.py (silence-align against script.txt):
//   0.29-2.13 "Bayangin kamu tentara Romawi." | 2.66-5.42 "Dua puluh lima tahun jaga gerbang yang sama."
//   6.01-6.67 "Hujan," | 6.89-7.50 "debu," | 7.84-8.48 "matahari."
//   9.15-10.38 "Kamu nggak pernah lihat kotanya," | 10.72-11.41 "cuma gerbangnya."
//   12.18-13.46 "Sampai suatu pagi," | 13.71-14.33 "ada yang bilang:" | 14.97-16.09 "kamu boleh pulang."
export const FPS = 30, TOTAL = 493, DECK = 6;
export const SHOTS = [
  { id: 'guard', a: 0, b: 70, light: 'day' },     // "Bayangin kamu tentara Romawi"
  { id: 'years', a: 71, b: 175, light: 'day' },   // "25 tahun jaga gerbang yang sama"
  { id: 'rain', a: 176, b: 203, light: 'rain' },  // "Hujan,"
  { id: 'dust', a: 204, b: 232, light: 'dust' },  // "debu,"
  { id: 'sun', a: 233, b: 271, light: 'harsh' },  // "matahari."
  { id: 'city', a: 272, b: 317, light: 'day' },   // "nggak pernah lihat kotanya,"
  { id: 'gate', a: 318, b: 362, light: 'day' },   // "cuma gerbangnya."
  { id: 'dawn', a: 363, b: 448, light: 'golden' },// "Sampai suatu pagi, ada yang bilang:"
  { id: 'home', a: 449, b: 492, light: 'golden' },// "kamu boleh pulang."
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 18 },
  golden: { az: 8, el: 9, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', waterDeep: '#3d5a86', waterShal: '#d99a6e',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  rain: { az: 152, el: 58, sky: '#8f9bad', ground: '#5a5a52', hemi: 1.0, sun: '#cfd8e6', sunI: 1.1, fog: '#9aa6b6', fogNear: 40, fogFar: 520,
    skyTop: '#4a5568', skyHor: '#9aa6b6', sat: 0.85, waterDeep: '#2b4a5c', waterShal: '#4d7d92', glint: '#c9dce8', vig: 0.3, shadowExt: 16 },
  dust: { az: 110, el: 26, sky: '#c9b28c', ground: '#8a7550', hemi: 1.1, sun: '#ffd9a0', sunI: 2.2, fog: '#d6c09a', fogNear: 25, fogFar: 420,
    skyTop: '#9c8a6a', skyHor: '#e3cda6', sat: 0.95, waterDeep: '#4a6b74', waterShal: '#7fa0a4', glint: '#ffe6bf', vig: 0.3, shadowExt: 20 },
  harsh: { az: 165, el: 70, sky: '#d8e8ff', ground: '#9a9068', hemi: 1.25, sun: '#fff6e2', sunI: 3.2, fog: '#d8e6f6', fogNear: 90, fogFar: 1100,
    skyTop: '#2f74d0', skyHor: '#d9ebff', sat: 1.12, waterDeep: '#2a6f92', waterShal: '#63b4c8', glint: '#ffffff', vig: 0.22, shadowExt: 22 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'guard') L.shadowExt = lerp(9, 26, smooth(ramp(f, 0, 60)));
  if (S.id === 'sun') { L.sunI = lerp(2.6, 3.4, smooth(ramp(f, 233, 260))); L.vig = lerp(0.24, 0.4, smooth(ramp(f, 240, 271))); }
  if (S.id === 'home') { L.sunI = lerp(2.9, 3.3, smooth(ramp(f, 449, 492))); L.gain = '#fff6e6'; }
  return L;
};

// ---------- cameras ----------
const SOL = [-21.5, DECK, 0];
const CAMS = {
  guard: [
    { f: 0, pos: [-19.25, 7.46, 1.75], look: [-21.5, 7.28, 0], fov: 35 },
    { f: 70, pos: [-19.6, 7.4, 1.45], look: [-21.5, 7.3, 0], fov: 32 },
  ],
  years: [
    { f: 71, pos: [-33.5, 11.6, 13.5], look: [-13, 5.0, -3.5], fov: 47 },
    { f: 120, pos: [-29.0, 10.4, 10.5], look: [-15, 5.3, -3.0], fov: 44 },
    { f: 175, pos: [-26.0, 9.2, 8.0], look: [-17.5, 5.6, -1.5], fov: 42 },
  ],
  rain: [
    { f: 176, pos: [-19.1, 7.5, 1.5], look: [-21.5, 7.15, 0], fov: 37 },
    { f: 203, pos: [-19.4, 7.46, 1.35], look: [-21.5, 7.18, 0], fov: 35 },
  ],
  dust: [
    { f: 204, pos: [-23.8, 7.6, -1.55], look: [-21.5, 7.2, 0], fov: 38 },
    { f: 232, pos: [-23.4, 7.55, -1.35], look: [-21.5, 7.22, 0], fov: 36 },
  ],
  sun: [
    { f: 233, pos: [-20.1, 6.85, 1.95], look: [-21.6, 7.62, 0], fov: 41 },
    { f: 271, pos: [-20.35, 6.9, 1.8], look: [-21.6, 7.58, 0], fov: 39 },
  ],
  city: [
    { f: 272, pos: [-24.4, 7.9, 0.35], look: [40, 12, -10], fov: 38 },
    { f: 317, pos: [-25.0, 7.85, 0.3], look: [46, 12.5, -10], fov: 36 },
  ],
  gate: [
    { f: 318, pos: [-13.0, 7.95, 3.6], look: [-21.5, 6.9, 0], fov: 30 },
    { f: 362, pos: [-13.6, 7.9, 3.3], look: [-21.5, 6.95, 0], fov: 29 },
  ],
  dawn: [
    { f: 363, pos: [-19.2, 7.75, 2.25], look: [-23.0, 6.85, -0.35], fov: 40 },
    { f: 448, pos: [-19.6, 7.65, 2.05], look: [-23.8, 6.8, -0.5], fov: 37 },
  ],
  home: [
    { f: 449, pos: [-19.55, 7.4, 1.35], look: [-21.5, 7.24, 0], fov: 33 },
    { f: 492, pos: [-19.85, 7.36, 1.2], look: [-21.5, 7.26, 0], fov: 31, roll: 2 },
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
  c.flash = 0;
  if (S.id === 'years') c.shadowAt = [-21.5, 6, 0];
  if (S.id === 'gate') c.shadowAt = [-21.5, 6, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const EYE = [-21.5, 7.3, 0];
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  switch (S.id) {
    case 'guard': return { focus: dist(C.pos, EYE), cinf: 9 };
    case 'years': return { focus: dist(C.pos, [-21.5, 7, 0]), cinf: 15 };
    case 'rain': return { focus: dist(C.pos, EYE), cinf: 8 };
    case 'dust': return { focus: dist(C.pos, EYE), cinf: 8 };
    case 'sun': return { focus: dist(C.pos, [-21.6, 7.4, 0]), cinf: 7 };
    case 'city': return { focus: dist(C.pos, [62, 14, -16]), cinf: 6, near: 1 };
    case 'gate': return { focus: dist(C.pos, [-21.5, 7.0, 0]), cinf: 13 };
    case 'dawn': return { focus: dist(C.pos, [-23.4, 6.8, -0.4]), cinf: 9 };
    case 'home': return { focus: dist(C.pos, [-21.5, 7.26, 0]), cinf: 7 };
  }
  return { focus: 10, cinf: 0 };
};

// ---------- world state ----------
// The gate ages once the "25 years" line lands; nothing collapses, nothing falls.
export const worldAt = (f) => ({
  collapse: 0,
  banner: f >= 176 ? 'gone' : 'hang',
  bannerFall: 0,
  old: f >= 176,
  braceFall: 0,
  helmet: null,
});

// ---------- actors (2D cards) ----------
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'rain' ? '#cdd8e6' : S.light === 'dust' ? '#f0dfc0' : '#ffffff';
  const guard = (o, pos = SOL, extra = {}) => out.push(R(T, 'legion', { L: 'shield', R: 'spear', seed: 3, blink: blinkAt(f, 3), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'guard':
      guard({ expr: 'stern', look: q(0.2 * Math.sin(f * 0.05), 2) });
      break;
    case 'years': {
      guard({ expr: 'stern', look: 0.1 });
      const walk = q(((f - 71) / 104) * 6, 2);
      out.push(R(T, 'civA', { seed: 11, step: walk % 1, facing: 1, blink: blinkAt(f, 11), expr: 'neutral' }, [-30 + walk, DECK, 1.0], { tint }));
      out.push(R(T, 'civB', { seed: 12, step: (walk + 0.5) % 1, facing: -1, blink: blinkAt(f, 12), expr: 'smile' }, [-16 + walk * 0.6, DECK, -1.05], { tint }));
      break;
    }
    case 'rain':
      guard({ expr: 'squint', look: -0.2, headTilt: q(3 * Math.sin(f * 0.12), 1), bob: q(0.006 * Math.sin(f * 0.4), 3) });
      break;
    case 'dust':
      guard({ expr: 'squint', look: 0.3, headTilt: q(-4 + 2 * Math.sin(f * 0.2), 1) });
      break;
    case 'sun':
      guard({ expr: 'squint', look: 0.4, L: 'up', tilt: q(1.5 * Math.sin(f * 0.1), 1) });
      break;
    case 'city':
      // deliberately empty: the city exists only in the distance, the guard is not in this shot
      break;
    case 'gate':
      guard({ expr: 'neutral', look: 0 });
      break;
    case 'dawn': {
      const t = smooth(ramp(f, 363, 440));
      const wx = lerp(-27.4, -23.6, t);
      guard({ expr: f > 400 ? 'stubborn' : 'stern', look: 0.5, headTilt: q(f > 400 ? -3 : 0, 1) });
      out.push(R(T, 'toga', { seed: 21, L: f > 430 ? 'up' : 'hang', R: 'hang', expr: 'smile', facing: 1, look: 0.3, blink: blinkAt(f, 21) },
        [wx, DECK, -0.55], { tint }));
      break;
    }
    case 'home': {
      const settle = smooth(ramp(f, 449, 470));
      guard({ expr: f < 470 ? 'stubborn' : 'smile', look: q(-0.4 + 0.4 * settle, 2), L: f > 478 ? 'lift' : 'shield', headTilt: q(-2 * settle, 1) });
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'rain') {
    for (let i = 0; i < 16; i++) {
      const ph = ((f * 0.4 + i * 0.31) % 1);
      const x = -22.9 + (i % 4) * 0.62, z = -0.95 + ((i * 0.47) % 1.9);
      out.push(FX('drip' + i, (p) => T.fxDrip(p), [x, DECK + 2.0 - ph * 1.7, z], 0.13 + 0.03 * (i % 3), { alpha: 0.95 }));
    }
  }
  if (S.id === 'dust' || S.id === 'sun') {
    for (let i = 0; i < 10; i++) {
      const ph = ((f * 0.1 + i * 0.13) % 1);
      out.push(FX('dust' + i, (p) => T.fxDust(p, ph), [-23.6 + (i % 5) * 0.55, DECK + 0.4 + ph * 2.1, -1.1 + (i % 3) * 0.75], 0.2 + 0.06 * (i % 3), { alpha: 0.8 * (1 - Math.abs(ph - 0.5) * 1.4) }));
    }
  }
  return out;
};
