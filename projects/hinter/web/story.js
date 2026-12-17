// Hinterkaifeck (Bavaria, 1922) — 91.2 s horror short, 16 shots, timed to voice.mp3.
// Phrase times (s): 0.24 "March 1922," 2.42 "Bavaria." 4.04 "Andreas Gruber finds footprints in the fresh snow."
// 7.70 "They come from the forest," 9.41 "and they end at his door." 11.74 "There are no footprints going back."
// 14.58 "He tells his neighbors." 16.18 "He does not tell the police." 18.49 "Six months earlier, his maid quit."
// 20.83 "She said she kept hearing noises in the attic." 23.70 "She said the house was haunted." 26.26 "Four days later,"
// 27.41 "a mechanic arrives to repair a motor." 29.99 "He knocks." 31.07 "Nobody answers." 32.49 "The family's dog is barking,"
// 34.98 "and the chimney is smoking." 37.30 "A neighbor goes in." 39.17 "Four bodies," 40.47 "stacked under hay in the barn."
// 42.98-47.55 the four names. 48.36 "In the house," 49.15 "two more." 50.41 "A two-year-old," 51.39 "in his cot."
// 52.71 "And the new maid," 53.86 "who had arrived that same afternoon." 56.42 "The weapon is the family's own mattock."
// 59.13 "It is found in the loft." 61.24 "Then the details turn." 63.03 "Someone had fed the cattle." 64.97 "Someone had eaten the bread."
// 67.04 "Someone had cut fresh meat from the pantry." 69.92 "And in the hay above the stables," 72.06 "there was a hollow,"
// 73.30 "shaped like a body." 75.13 "The killer had been living in the house." 77.64 "With them." 78.73 "For three days."
// 80.36 "Police questioned over a hundred people." 82.91 "Nobody was ever charged." 85.17 "The farm was demolished in 1923."
// 87.96 "And the footprints in the snow were never explained."
export const FPS = 30, TOTAL = 2736, DECK = 0;
export const SHOTS = [
  { id: 'feb', a: 0, b: 120, light: 'night' },
  { id: 'prints', a: 121, b: 350, light: 'night' },
  { id: 'door', a: 351, b: 484, light: 'night' },
  { id: 'police', a: 485, b: 554, light: 'night' },
  { id: 'quit', a: 555, b: 710, light: 'room' },
  { id: 'attic', a: 711, b: 787, light: 'attic' },
  { id: 'mechanic', a: 788, b: 931, light: 'night' },
  { id: 'knock', a: 932, b: 1174, light: 'night' },
  { id: 'barn', a: 1175, b: 1450, light: 'barn' },
  { id: 'house2', a: 1451, b: 1580, light: 'room' },
  { id: 'newmaid', a: 1581, b: 1692, light: 'night' },
  { id: 'mattock', a: 1693, b: 1836, light: 'attic' },
  { id: 'details', a: 1837, b: 2097, light: 'room' },
  { id: 'hollow', a: 2098, b: 2410, light: 'attic' },
  { id: 'police2', a: 2411, b: 2554, light: 'night' },
  { id: 'demolish', a: 2555, b: 2736, light: 'dawn' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));

// ---------- lights: night snow reads blue, interiors read warm; nothing falls into black ----------
export const LIGHTS = {
  night: { az: 318, el: 34, sky: '#a8c0e8', ground: '#6a7286', hemi: 2.6, sun: '#e2ecff', sunI: 2.9, fog: '#a8bcd8', fogNear: 26, fogFar: 230,
    skyTop: '#33518c', skyHor: '#93a8cc', sunDisc: '#000000', sunSize: 0, sat: 1.06, gain: '#ffffff', lift: '#333a4a', exp: 1.2,
    waterDeep: '#000', waterShal: '#000', glint: '#000', vig: 0.2, shadowExt: 26 },
  room: { az: 250, el: 20, sky: '#f2cd9a', ground: '#6a5440', hemi: 2.5, sun: '#ffe0b4', sunI: 2.0, fog: '#8a7058', fogNear: 5, fogFar: 46,
    skyTop: '#4a3a2a', skyHor: '#6a5544', sat: 1.08, gain: '#ffffff', lift: '#3a2e22', exp: 1.15,
    waterDeep: '#000', waterShal: '#000', glint: '#000', vig: 0.22, shadowExt: 9 },
  attic: { az: 250, el: 26, sky: '#ecd0a0', ground: '#5e4a34', hemi: 2.3, sun: '#ffd6a4', sunI: 1.9, fog: '#7a6048', fogNear: 4, fogFar: 36,
    skyTop: '#4a3a2a', skyHor: '#6a5442', sat: 1.08, gain: '#ffffff', lift: '#332a20', exp: 1.15,
    waterDeep: '#000', waterShal: '#000', glint: '#000', vig: 0.24, shadowExt: 8 },
  barn: { az: 300, el: 30, sky: '#bcd0e8', ground: '#565660', hemi: 2.2, sun: '#d2e0ff', sunI: 1.9, fog: '#6e6e7a', fogNear: 5, fogFar: 40,
    skyTop: '#3a4458', skyHor: '#5a5a66', sat: 1.06, gain: '#ffffff', lift: '#2e3238', exp: 1.2,
    waterDeep: '#000', waterShal: '#000', glint: '#000', vig: 0.24, shadowExt: 9 },
  dawn: { az: 305, el: 7, sky: '#c0cbe8', ground: '#7a6e5c', hemi: 2.5, sun: '#ffd0a4', sunI: 2.6, fog: '#cdc2c8', fogNear: 34, fogFar: 300,
    skyTop: '#4a6aa2', skyHor: '#f0bc90', sunDisc: '#fff0c8', sunSize: 0.0028, sat: 1.05, gain: '#ffffff', lift: '#332c34', exp: 1.15,
    waterDeep: '#000', waterShal: '#000', glint: '#000', vig: 0.18, shadowExt: 28 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras: medium, wide, close-up; slow moves only ----------
const RX = 40, AX = 80, BX = -60;
// place the camera from a subject anchor, a distance and an azimuth, so framing stays sane in every shot
const frameFor = (t, d, dirDeg, elev, fov) => {
  const a = dirDeg * Math.PI / 180;
  return { pos: [t[0] + Math.sin(a) * d, t[1] + elev, t[2] + Math.cos(a) * d], look: t, fov };
};
const SHOT_CAM = {
  feb: [[-3.0, 1.4, 4.6], 7.6, 20, 0.45, 44],
  prints: [[-1.9, 1.2, 8.6], 4.5, 200, 0.2, 40],
  door: [[0.5, 1.3, -2.0], 5.6, 18, 0.25, 40],
  police: [[-3.2, 1.3, 0.4], 5.4, 45, 0.2, 38],
  quit: [[RX + 0.2, 1.3, -1.0], 4.6, 34, 0.15, 40],
  attic: [[AX + 0.3, 1.3, -0.2], 2.0, 0, 0.5, 70],
  mechanic: [[-1.5, 1.35, -1.4], 5.2, 22, 0.2, 40],
  knock: [[0.3, 1.35, -2.6], 4.8, 12, 0.15, 38],
  barn: [[BX - 0.6, 0.8, -0.6], 5.6, 20, 0.55, 44],
  house2: [[RX + 2.7, 0.85, -2.3], 2.4, 25, 0.35, 38],
  newmaid: [[-1.2, 1.3, -1.8], 4.8, 14, 0.2, 40],
  mattock: [[AX - 2.2, 0.95, 1.3], 2.8, 58, 0.15, 36],
  details: [[RX + 0.2, 0.95, -0.6], 3.0, 30, 0.35, 38],
  hollow: [[AX + 1.3, 0.75, 0.2], 3.4, 8, 0.95, 42],
  police2: [[3.6, 1.45, 2.2], 3.4, -60, 0.1, 36],
  demolish: [[-1.5, 0.5, 6.0], 6.2, 0, 0.75, 44],
};
export const camAt = (f) => {
  const S = shotAt(f), K = SHOT_CAM[S.id], u = smooth(ramp(f, S.a, S.b));
  const A = frameFor(K[0], K[1], K[2], K[3], K[4]);
  const B = frameFor(K[0], K[1] * 0.93, K[2] + 3.5, K[3] + 0.06, K[4] - 1.5);
  let c = { pos: lerp3(A.pos, B.pos, u), look: lerp3(A.look, B.look, u), fov: lerp(A.fov, B.fov, u) };
  // handheld: a small, slow wobble so nothing looks locked off
  const hd = (k, amp, sd) => Math.sin(f * k + sd) * amp;
  const dx = hd(0.027, 0.011, 1) + hd(0.071, 0.005, 4), dy = hd(0.039, 0.009, 2), dz = hd(0.023, 0.011, 3);
  c.pos = [c.pos[0] + dx, c.pos[1] + dy, c.pos[2] + dz];
  c.look = [c.look[0] + dx * 0.3, c.look[1] + dy * 0.45, c.look[2] + dz * 0.3];
  c.flash = 0;
  return c;
};

// ---------- soft transitions: four fades, the rest cut on the word ----------
const FADES = [[437, 452], [1119, 1134], [1837, 1852], [2555, 2570]];
export const fadeAt = (f) => {
  let v = 0;
  for (const [a, b] of FADES) { if (f >= a && f <= b) { const t = (f - a) / (b - a); v = Math.max(v, t < 0.5 ? 1 - t * 2 : (t - 0.5) * 2); } }
  return v;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), K = SHOT_CAM[S.id];
  return { focus: dist(C.pos, K[0]), cinf: S.id === 'demolish' || S.id === 'feb' ? 11 : 8 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  const inside = ['quit', 'house2', 'details'].includes(S.id);
  return { snow: !inside && S.id !== 'attic' && S.id !== 'barn', door: S.id === 'knock' ? smooth(ramp(f, 1090, 1130)) : 0 };
};

// ---------- the cast: drawn with rick.js, the locked style renderer ----------
const OUT = {
  andreas: { outfit: 'trench', top: '#5d5346', trim: '#3f3830', pants: '#3a3a42', shoes: '#2a2320', hat: 'fedora', hatCol: '#3b3742', band: '#6b4436', moustache: true, hair: '#6a6055', skin: '#f0cfae' },
  anna: { outfit: 'school', top: '#5a4a58', trim: '#c9c0b2', pants: '#3a3238', shoes: '#2a2320', hair: '#4a3020', hairStyle: 'bun', skin: '#f4d6b8' },
  maid: { outfit: 'school', top: '#4a5460', trim: '#d8d0c0', pants: '#33333c', shoes: '#2a2320', hair: '#5a3a24', hairStyle: 'bun', skin: '#f4d6b8' },
  neighbor: { outfit: 'trench', top: '#6b5a44', trim: '#4a3f30', pants: '#3f3a34', shoes: '#2a2320', hat: 'beanie', hatCol: '#7a3b2f', beard: '#5a5048', skin: '#e8c4a2' },
  mechanic: { outfit: 'overalls', top: '#3f4b5a', pants: '#4a5460', shoes: '#241d1a', hat: 'cap', hatCol: '#2f3a46', skin: '#eec8a4' },
  girl: { kid: true, outfit: 'tee', top: '#8a5a6a', pants: '#4a4450', shoes: '#2a2320', hair: '#6a4a2a', hairStyle: 'pigtails', skin: '#f6dcc0' },
};
const drawRick = (T, g, who, o) => {
  const kid = !!OUT[who].kid;
  g.save(); g.translate(300, 988); const s = kid ? 1.06 : 1.24; g.scale(s, s);
  T.rick(g, OUT[who], o);
  g.restore();
};
const RC = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => drawRick(T, p.g, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const blinkAt = (f, seed) => { const per = 44 + (seed * 19) % 37, ph = (f + seed * 11) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const breath = (f, seed) => q(Math.abs(Math.sin(f * 0.06 + seed)) * 0.012, 3);

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const A = (who, o, pos, extra) => out.push(RC(T, who, { blink: blinkAt(f, who.length + 3), ...o }, pos, extra));
  switch (S.id) {
    case 'feb': {
      const walk = (f / 34) % 1;
      A('andreas', { expr: 'stern', walk: q(walk, 3), L: 'hang', R: 'hang', look: 0.2, headTilt: q(2 * Math.sin(f * 0.05), 1) }, [-3.6 + f * 0.012, 0, 6.2 - f * 0.02], { order: 3 });
      A('neighbor', { expr: 'neutral', L: 'hip', R: 'hang', look: -0.3, headTilt: q(1.5 * Math.sin(f * 0.04 + 2), 1) }, [-5.4, 0, 4.0], { order: 2 });
      break;
    }
    case 'prints': {
      A('andreas', { expr: 'think', look: 0.8, headTilt: q(6 + 2 * Math.sin(f * 0.05), 1), L: 'hip', R: 'chin' }, [-1.9, 0, 9.0], { order: 3 });
      break;
    }
    case 'door': {
      A('andreas', { expr: 'stern', look: 0.5, L: 'hang', R: 'hip' }, [1.9, 0, -1.2], { order: 3 });
      break;
    }
    case 'police': {
      A('andreas', { expr: 'stern', L: 'hip', R: 'point', look: -0.4 }, [-2.4, 0, 0.2], { order: 3 });
      A('neighbor', { expr: 'nervous', L: 'hang', R: 'belly', look: 0.4, headTilt: q(3 * Math.sin(f * 0.08), 1) }, [-4.2, 0, 0.6], { order: 2 });
      break;
    }
    case 'quit': {
      A('maid', { expr: 'nervous', L: 'hold', R: 'hang', look: -0.3, headTilt: q(-3, 1) }, [RX + 0.9, 0, -0.5], { order: 3, flip: true });
      A('andreas', { expr: 'stern', L: 'cross', R: 'cross', look: 0.3 }, [RX - 1.5, 0, -2.0], { order: 2 });
      break;
    }
    case 'attic': {
      A('maid', { expr: 'shock', look: 0.2, headTilt: q(-8 + 2 * Math.sin(f * 0.1), 1), L: 'hold', R: 'point' }, [AX + 0.8, 0, -0.6], { order: 3 });
      A('andreas', { expr: 'bored', L: 'cross', R: 'cross', look: 0.1 }, [AX - 0.9, 0, -1.8], { order: 2 });
      break;
    }
    case 'mechanic': {
      A('mechanic', { expr: 'neutral', L: 'hip', R: 'hold', propR: 'wrench', look: 0.3, headTilt: q(2 * Math.sin(f * 0.07), 1) }, [-1.5, 0, -1.7], { order: 3 });
      break;
    }
    case 'knock': {
      const kn = f < 975 ? Math.abs(Math.sin((f - 932) * 0.35)) : 0;
      A('mechanic', { expr: f > 1030 ? 'nervous' : 'neutral', L: 'hang', R: kn > 0.4 ? 'point' : 'hold', propR: 'wrench', look: 0.1, headTilt: q(-kn * 4, 1) }, [0.1, 0, -2.6], { order: 3 });
      if (f > 1119) A('neighbor', { expr: 'stern', L: 'hang', R: 'hang', walk: q(((f - 1119) / 30) % 1, 3), look: 0.2 }, [1.9 - (f - 1119) * 0.008, 0, -0.6], { order: 4 });
      break;
    }
    case 'barn': {
      A('neighbor', { expr: 'shock', L: 'hang', R: 'point', look: 0.5, headTilt: q(4, 1) }, [BX + 1.4, 0, 0.9], { order: 3 });
      A('andreas', { expr: 'shock', L: 'cheek', R: 'cheek', look: 0.4 }, [BX - 0.2, 0, 1.7], { order: 2 });
      break;
    }
    case 'house2': {
      A('andreas', { expr: 'bored', L: 'hang', R: 'hang', look: 0.4, headTilt: q(3 * Math.sin(f * 0.05), 1) }, [RX + 1.4, 0, -1.6], { order: 2 });
      break;
    }
    case 'newmaid': {
      A('maid', { expr: 'smile', L: 'hold', R: 'hang', look: -0.2, headTilt: q(2 * Math.sin(f * 0.06), 1) }, [-1.3, 0, -1.6], { order: 3, flip: true });
      A('andreas', { expr: 'neutral', L: 'hip', R: 'hang', look: 0.3 }, [-3.1, 0, -1.1], { order: 2 });
      break;
    }
    case 'mattock': {
      A('andreas', { expr: 'shock', L: 'hang', R: 'point', look: 0.6, headTilt: q(-5, 1) }, [AX - 0.6, 0, 0.4], { order: 3 });
      break;
    }
    case 'details': {
      A('andreas', { expr: 'think', L: 'chin', R: 'hip', look: 0.5, headTilt: q(4 + 2 * Math.sin(f * 0.04), 1) }, [RX + 0.4, 0, -2.2], { order: 2 });
      break;
    }
    case 'hollow': {
      A('andreas', { expr: 'shock', L: 'hang', R: 'cheek', look: 0.4, headTilt: q(-4, 1) }, [AX + 2.6, 0, 1.5], { order: 3 });
      break;
    }
    case 'police2': {
      A('neighbor', { expr: 'bored', L: 'cross', R: 'cross', look: 0.3 }, [2.4, 0, 2.4], { order: 3 });
      A('andreas', { expr: 'stern', L: 'hip', R: 'hip', look: 0.2 }, [4.4, 0, 2.9], { order: 2 });
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  // chimney smoke, always running in the exterior shots
  if (['feb', 'prints', 'door', 'police', 'mechanic', 'knock', 'newmaid', 'police2', 'demolish'].includes(S.id)) {
    for (let i = 0; i < 4; i++) {
      const t = ((f * 0.006 + i * 0.25) % 1);
      out.push(FX('smoke' + i, (p) => { p.g.translate(150, 420); p.g.scale(1.5, 1.5); T.fxPuff(p, q(t, 2)); }, [3.4 + Math.sin(t * 6) * 0.5, 5.9 + t * 3.4, -10.2], 1.5, { alpha: q(0.5 * (1 - t), 2), tint: '#cdd8ea' }));
    }
  }
  // breath in the cold
  if (['feb', 'prints', 'door', 'police', 'mechanic', 'knock', 'newmaid'].includes(S.id)) {
    const t = (f % 42) / 42;
    if (t < 0.6) out.push(FX('breath' + q(t, 2), (p) => { p.g.translate(150, 380); p.g.scale(0.5, 0.5); T.fxPuff(p, q(t / 0.6, 2)); }, [-2.0, 1.45, 1.0], 0.5, { alpha: q(0.55 * (1 - t / 0.6), 2), tint: '#e8f0ff' }));
  }
  // creaks in the attic
  if (S.id === 'attic') {
    for (let i = 0; i < 2; i++) { const t = q(((f - 711) / 46 + i * 0.5) % 1, 2);
      out.push(FX('creak' + i + t, (p) => { p.g.translate(150, 400); p.g.scale(0.9, 0.9); T.fxCreak(p, t); }, [AX - 1.6 + i * 3.2, 1.9, -0.4], 0.55)); }
  }
  // knocking on the door
  if (S.id === 'knock' && f >= 932 && f < 1010) {
    const k = (f - 932) % 12;
    if (k < 6) out.push(FX('knock' + q(k / 6, 2), (p) => { p.g.translate(150, 400); p.g.scale(0.7, 0.7); T.fxRing(p, q(k / 6, 2)); }, [0.1, 1.5, -3.7], 0.7));
  }
  // dust in the lantern light, and the shadow that fills the hollow
  if (['barn', 'hollow', 'mattock', 'details'].includes(S.id)) {
    for (let i = 0; i < 7; i++) {
      const t = ((f * 0.004 + i / 7) % 1);
      out.push(FX('mote' + i, (p) => T.fxStars(p, q(t, 2)), [0, 0, 0], 0.06, { alpha: q(0.35 * (1 - Math.abs(t - 0.5) * 2), 2), tint: '#ffe6b8' }));
      out[out.length - 1].x = (S.id === 'barn' ? BX : AX) - 1.6 + Math.sin(i * 2.1) * 1.6 + Math.sin(t * 5) * 0.15;
      out[out.length - 1].y = 0.6 + t * 1.9;
      out[out.length - 1].z = -0.4 + Math.cos(i * 1.7) * 1.4;
    }
  }
  return out;
};
