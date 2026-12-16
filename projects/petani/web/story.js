// Shot plan for "Sawah" (Indonesian VO, 12.19 s at 30 fps -> 366 frames).
// Phrase times from tools/timing.py (silence-align against script.txt):
//   0.30-3.26 "Setiap pagi dia datang sebelum matahari." | 3.64-4.58 "Bukan karena disuruh."
//   4.96-6.46 "Karena kalau dia nggak datang," | 6.86-8.12 "yang tumbuh cuma rumput."
//   8.60-11.92 "Dan sawah ini sudah dijaga keluarganya tiga generasi."
export const FPS = 30, TOTAL = 366, DECK = 0.35;
export const SHOTS = [
  { id: 'hook', a: 0, b: 52, light: 'predawn' },      // the field itself, mist, before anyone
  { id: 'arrive', a: 53, b: 104, light: 'predawn' },  // "Setiap pagi dia datang sebelum matahari"
  { id: 'suruh', a: 105, b: 192, light: 'dawn' },     // "Bukan karena disuruh" / "kalau dia nggak datang"
  { id: 'rumput', a: 193, b: 257, light: 'dawn' },    // "yang tumbuh cuma rumput"
  { id: 'generasi', a: 258, b: 365, light: 'sunrise' },// "sudah dijaga keluarganya tiga generasi"
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));

// ---------- lights ----------
export const LIGHTS = {
  predawn: { az: 255, el: 3, sky: '#4a5a86', ground: '#2a2a26', hemi: 1.05, sun: '#ffb27a', sunI: 0.65, fog: '#4e5570', fogNear: 12, fogFar: 150,
    skyTop: '#1b2b4c', skyHor: '#8a6a80', sunDisc: '#ff9a5c', sunSize: 0.0022, sat: 1.0, gain: '#e8eefc', waterDeep: '#1f3a2c', waterShal: '#3c6650',
    glint: '#ffd9a0', vig: 0.34, shadowExt: 12 },
  dawn: { az: 255, el: 7, sky: '#6a7ba8', ground: '#3a3630', hemi: 0.95, sun: '#ffb884', sunI: 1.6, fog: '#8a7f92', fogNear: 18, fogFar: 210,
    skyTop: '#2c4270', skyHor: '#e8a07a', sunDisc: '#ffd0a0', sunSize: 0.004, sat: 1.05, waterDeep: '#22402f', waterShal: '#4a7a5e',
    glint: '#ffe6bf', vig: 0.3, shadowExt: 14 },
  sunrise: { az: 252, el: 12, sky: '#8fa8cc', ground: '#5a5040', hemi: 1.1, sun: '#ffd0a0', sunI: 2.4, fog: '#d9b394', fogNear: 30, fogFar: 330,
    skyTop: '#3d6bb0', skyHor: '#ffc89a', sunDisc: '#fff0d0', sunSize: 0.006, sat: 1.1, gain: '#fff4e4', waterDeep: '#2a4a36', waterShal: '#5e8f6e',
    glint: '#fff2d8', vig: 0.24, shadowExt: 16 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'hook') { L.shadowExt = 10; L.vig = 0.38; }
  if (S.id === 'generasi') {
    const t = smooth(ramp(f, 258, 365));
    L.sunI = lerp(1.9, 3.0, t); L.el = lerp(8, 15, t);
    L.skyHor = t < 0.5 ? '#ffc89a' : '#ffe0b8';
  }
  return L;
};

// ---------- cameras ----------
const SOL = [0, DECK, 0];
const CAMS = {
  hook: [
    { f: 0, pos: [-11.5, 1.0, 3.4], look: [-3.5, 1.35, 0.4], fov: 44 },
    { f: 52, pos: [-9.6, 1.15, 2.9], look: [-3.0, 1.45, 0.35], fov: 42 },
  ],
  arrive: [
    { f: 53, pos: [-11.0, 2.6, 6.5], look: [-4.0, 1.7, 0.0], fov: 44 },
    { f: 104, pos: [-9.5, 2.5, 5.8], look: [-1.6, 1.75, 0.2], fov: 42 },
  ],
  suruh: [
    { f: 105, pos: [-2.7, 2.45, 3.2], look: [-0.35, 2.0, 0.1], fov: 38 },
    { f: 192, pos: [-2.05, 2.4, 2.9], look: [-0.35, 2.02, 0.1], fov: 35 },
  ],
  rumput: [
    { f: 193, pos: [4.6, 1.15, 2.9], look: [0.5, 0.62, 0.1], fov: 40 },
    { f: 257, pos: [4.0, 1.05, 2.5], look: [0.4, 0.60, 0.1], fov: 42 },
  ],
  generasi: [
    { f: 258, pos: [-6.4, 3.0, 9.0], look: [2.2, 1.7, -2], fov: 46 },
    { f: 365, pos: [-9.0, 4.4, 12.0], look: [2.2, 2.4, -2], fov: 44 },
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
  if (S.id === 'generasi') c.shadowAt = [0, 0.5, 0];
  if (S.id === 'hook') c.shadowAt = [-4, 0.4, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  switch (S.id) {
    case 'hook': return { focus: dist(C.pos, [-4, 0.9, 0]), cinf: 11 };
    case 'arrive': return { focus: dist(C.pos, [-2.4, 1.5, 0]), cinf: 12 };
    case 'suruh': return { focus: dist(C.pos, [-0.35, 2.0, 0.1]), cinf: 8 };
    case 'rumput': return { focus: dist(C.pos, [0.35, 0.72, 0.25]), cinf: 6 };
    case 'generasi': return { focus: dist(C.pos, [0.4, 1.6, 0]), cinf: 15 };
  }
  return { focus: 8, cinf: 0 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  const t = f / 30;
  const sunUp = S.id === 'generasi' ? smooth(ramp(f, 262, 340)) : S.id === 'rumput' ? 0.15 : 0.02;
  const mist = S.id === 'hook' ? 1.0 : S.id === 'arrive' ? 0.8 : S.id === 'suruh' ? 0.6 : S.id === 'rumput' ? 0.45 : lerp(0.4, 0.18, smooth(ramp(f, 258, 365)));
  return { sunUp, mist, t };
};

// ---------- actors (2D cards) ----------
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const R = (T, o, pos, extra = {}) => ({ key: 'farmer' + JSON.stringify(o), draw: (p) => T.farmerFront(p, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'predawn' ? '#c8d4ee' : S.light === 'sunrise' ? '#ffe8cc' : '#f2e6dc';
  const walk = (f0, f1, x0, x1) => lerp(x0, x1, smooth(ramp(f, f0, f1)));
  switch (S.id) {
    case 'hook':
      break;                                   // the field is the character here
    case 'arrive': {
      const x = walk(53, 100, -6.2, -0.5);
      out.push(R(T, { seed: 5, expr: 'neutral', L: 'hang', R: 'hoe', facing: 1, step: q((f / 6) % 1, 2), bob: q(0.006 * Math.abs(Math.sin(f * 0.5)), 3), blink: blinkAt(f, 5) }, [x, DECK, 0], { tint }));
      break;
    }
    case 'suruh': {
      const tilt = f > 150 ? q(4 * Math.sin((f - 150) * 0.12), 1) : 0;
      out.push(R(T, { seed: 5, expr: f > 150 ? 'stubborn' : 'neutral', L: 'hip', R: 'hoe', facing: 1, look: 0.3, capingTilt: tilt, headTilt: q(tilt * 0.4, 1), blink: blinkAt(f, 5) }, [0, DECK, 0], { tint }));
      break;
    }
    case 'rumput': {
      out.push(R(T, { seed: 5, expr: 'neutral', L: 'hang', R: 'hoe', facing: 1, look: 0.5, blink: blinkAt(f, 5) }, [-0.8, DECK, 0], { tint }));
      break;
    }
    case 'generasi': {
      out.push(R(T, { seed: 5, expr: f > 330 ? 'smile' : 'neutral', L: f > 320 ? 'hip' : 'hang', R: 'hoe', facing: 1, look: q(0.4 - 0.2 * smooth(ramp(f, 258, 365)), 2), blink: blinkAt(f, 5) }, [0.3, DECK, 0], { tint }));
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  // a few dew drops / gnats catching the light, drifting over the water
  if (S.id === 'hook' || S.id === 'arrive' || S.id === 'generasi') {
    for (let i = 0; i < 5; i++) {
      const ph = ((f * 0.02 + i * 0.21) % 1);
      out.push(FX('dew' + i, (p) => p.dot(300, 500, 9, '#fff6e0'), [-8 + i * 2.6 + Math.sin(f * 0.03 + i) * 0.5, 0.5 + ph * 0.9, -2.5 + (i % 2) * 1.4], 0.05, { alpha: 0.5 * (1 - Math.abs(ph - 0.5) * 1.6) }));
    }
  }
  return out;
};
