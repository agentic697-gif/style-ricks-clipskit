// Yuba County Five, February 1978 — 92.8 s, 16 shots, timed to voice.mp3.
export const FPS = 30, TOTAL = 2740, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 224, light: 'night' },
  { id: 'feb', a: 225, b: 459, light: 'night' },
  { id: 'found', a: 460, b: 637, light: 'night' },
  { id: 'unlocked', a: 638, b: 832, light: 'night' },
  { id: 'why', a: 833, b: 902, light: 'night' },
  { id: 'trailer', a: 903, b: 1053, light: 'night' },
  { id: 'window', a: 1054, b: 1157, light: 'night' },
  { id: 'ted', a: 1158, b: 1331, light: 'in' },
  { id: 'needed', a: 1332, b: 1611, light: 'in' },
  { id: 'propane', a: 1612, b: 1858, light: 'in' },
  { id: 'shoes', a: 1859, b: 2060, light: 'in' },
  { id: 'gary', a: 2061, b: 2237, light: 'in' },
  { id: 'others', a: 2238, b: 2438, light: 'night' },
  { id: 'garyq', a: 2439, b: 2648, light: 'night' },
  { id: 'open', a: 2649, b: 2739, light: 'dawn' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
export const LIGHTS = {
  night: { az: 318, el: 34, sky: '#a8c0e8', ground: '#6a7286', hemi: 2.6, sun: '#e2ecff', sunI: 2.9, fog: '#a8bcd8', fogNear: 30, fogFar: 260,
    skyTop: '#33518c', skyHor: '#93a8cc', sunDisc: '#000000', sunSize: 0, sat: 1.06, gain: '#ffffff', lift: '#333a4a', exp: 1.2,
    waterDeep: '#000', waterShal: '#000', glint: '#000', vig: 0.2, shadowExt: 26 },
  in: { az: 250, el: 22, sky: '#f2cd9a', ground: '#6a5440', hemi: 2.5, sun: '#ffe0b4', sunI: 2.0, fog: '#8a7058', fogNear: 5, fogFar: 40,
    skyTop: '#4a3a2a', skyHor: '#6a5544', sat: 1.08, gain: '#ffffff', lift: '#3a2e22', exp: 1.15,
    waterDeep: '#000', waterShal: '#000', glint: '#000', vig: 0.22, shadowExt: 8 },
  dawn: { az: 305, el: 7, sky: '#c0cbe8', ground: '#7a6e5c', hemi: 2.5, sun: '#ffd0a4', sunI: 2.6, fog: '#cdc2c8', fogNear: 34, fogFar: 300,
    skyTop: '#4a6aa2', skyHor: '#f0bc90', sunDisc: '#fff0c8', sunSize: 0.0028, sat: 1.05, gain: '#ffffff', lift: '#332c34', exp: 1.15,
    waterDeep: '#000', waterShal: '#000', glint: '#000', vig: 0.18, shadowExt: 28 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
const IN = 80;
const frameFor = (t, d, dirDeg, elev, fov) => { const a = dirDeg * Math.PI / 180; return { pos: [t[0] + Math.sin(a) * d, t[1] + elev, t[2] + Math.cos(a) * d], look: t, fov }; };
const SHOT_CAM = {
  hook: [[1.6, 1.2, 2.0], 9.0, 22, 0.9, 44],
  feb: [[-1.4, 1.4, 3.6], 7.5, 16, 0.4, 44],
  found: [[1.6, 1.0, 2.0], 11.0, 30, 1.2, 44],
  unlocked: [[1.6, 0.95, 2.0], 4.6, 52, 0.5, 40],
  why: [[1.6, 1.0, 2.0], 6.2, 34, 0.7, 42],
  trailer: [[40, 1.3, 0.0], 8.0, 34, 0.5, 44],
  window: [[40, 1.45, 0.6], 5.4, 44, 0.3, 40],
  ted: [[IN - 0.4, 1.0, -1.6], 3.4, 0, 0.9, 44],
  needed: [[IN + 0.6, 1.0, -2.0], 3.4, 10, 0.6, 42],
  propane: [[IN + 0.9, 0.8, 0.4], 3.2, 22, 0.5, 42],
  shoes: [[IN - 0.3, 0.7, -1.2], 3.0, 4, 1.0, 42],
  gary: [[IN + 0.2, 1.2, 0.8], 3.6, 8, 0.3, 42],
  others: [[0.4, 0.6, 4.0], 7.0, 200, 0.9, 44],
  garyq: [[0.4, 1.0, 12.0], 8.0, 190, 0.5, 44],
  open: [[0.6, 1.4, 8.0], 9.5, 8, 0.6, 44],
};
export const camAt = (f) => {
  const S = shotAt(f), K = SHOT_CAM[S.id], u = smooth(ramp(f, S.a, S.b));
  const A = frameFor(K[0], K[1], K[2], K[3], K[4]);
  const B = frameFor(K[0], K[1] * 0.93, K[2] + 3.5, K[3] + 0.06, K[4] - 1.5);
  const c = { pos: lerp3(A.pos, B.pos, u), look: lerp3(A.look, B.look, u), fov: lerp(A.fov, B.fov, u) };
  const hd = (k, amp, sd) => Math.sin(f * k + sd) * amp;
  const dx = hd(0.027, 0.011, 1) + hd(0.071, 0.005, 4), dy = hd(0.039, 0.009, 2), dz = hd(0.023, 0.011, 3);
  c.pos = [c.pos[0] + dx, c.pos[1] + dy, c.pos[2] + dz];
  c.look = [c.look[0] + dx * 0.3, c.look[1] + dy * 0.45, c.look[2] + dz * 0.3];
  c.flash = 0; return c;
};
const FADES = [[833, 848], [2238, 2253], [2649, 2662]];
export const fadeAt = (f) => { let v = 0; for (const [a, b] of FADES) if (f >= a && f <= b) { const t = (f - a) / (b - a); v = Math.max(v, t < 0.5 ? 1 - t * 2 : (t - 0.5) * 2); } return v; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), K = SHOT_CAM[S.id]; return { focus: dist(C.pos, K[0]), cinf: ['hook', 'open', 'garyq'].includes(S.id) ? 12 : 8 }; };
export const worldAt = (f) => { const S = shotAt(f); return { snow: !['ted', 'needed', 'propane', 'shoes', 'gary'].includes(S.id) }; };
const OUT = {
  friend1: { outfit: 'hoodie', top: '#3f6a8a', pants: '#3a3a42', shoes: '#2a2320', hair: '#4a3020', hairStyle: 'hair', skin: '#eec8a4' },
  friend2: { outfit: 'tee', top: '#8a5a3a', pants: '#3f3a34', shoes: '#2a2320', hat: 'cap', hatCol: '#3a4450', skin: '#f0cfae' },
  friend3: { outfit: 'school', top: '#5a4a58', trim: '#c9c0b2', pants: '#3a3238', shoes: '#2a2320', hair: '#5a3a24', skin: '#f4d6b8' },
  rider: { outfit: 'trench', top: '#4a4a52', trim: '#33333a', pants: '#3a3a42', shoes: '#241d1a', hat: 'beanie', hatCol: '#3f5a7a', skin: '#e8c4a2' },
  ted: { outfit: 'overalls', top: '#4a5460', pants: '#3f4a58', shoes: '#241d1a', beard: '#5a5048', skin: '#d8b48e' },
  dad: { outfit: 'trench', top: '#5d5346', trim: '#3f3830', pants: '#3a3a42', shoes: '#2a2320', hat: 'fedora', hatCol: '#3b3742', band: '#6b4436', moustache: true, hair: '#8a8078', skin: '#e8c4a2' },
  gary: { outfit: 'hoodie', top: '#4a6a4a', pants: '#3a3a42', shoes: '#2a2320', hair: '#2b211c', skin: '#f0cfae' },
};
const drawRick = (T, g, who, o) => { g.save(); g.translate(300, 988); g.scale(1.24, 1.24); T.rick(g, OUT[who], o); g.restore(); };
const RC = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => drawRick(T, p.g, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const blinkAt = (f, seed) => { const per = 44 + (seed * 19) % 37, ph = (f + seed * 11) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const A = (who, o, pos, extra) => out.push(RC(T, who, { blink: blinkAt(f, who.length + 3), ...o }, pos, extra));
  switch (S.id) {
    case 'feb': {
      A('friend1', { expr: 'smile', L: 'hip', R: 'hang', look: 0.2, headTilt: q(2 * Math.sin(f * 0.05), 1) }, [-1.6, 0, 3.4], { order: 3 });
      A('friend2', { expr: 'neutral', L: 'hang', R: 'hip', look: -0.3 }, [-2.8, 0, 2.6], { order: 2 });
      A('friend3', { expr: 'smile', L: 'hang', R: 'hang', look: 0.1 }, [-0.4, 0, 2.4], { order: 2 });
      break;
    }
    case 'found': { A('rider', { expr: 'shock', L: 'hang', R: 'point', look: 0.5, headTilt: q(-4, 1) }, [3.4, 0, 3.2], { order: 3 }); break; }
    case 'trailer': { A('rider', { expr: 'shock', L: 'hang', R: 'point', look: 0.4, headTilt: q(-3, 1) }, [38.0, 0, 2.6], { order: 3 }); break; }
    case 'ted': { A('ted', { expr: 'sleepy', L: 'hang', R: 'hang', look: 0.1, headTilt: q(-6, 1), pose: 'sit' }, [IN - 0.4, 0.45, -1.6], { order: 3 }); break; }
    case 'gary': { A('gary', { expr: 'neutral', L: 'hip', R: 'hang', look: 0.2, headTilt: q(2 * Math.sin(f * 0.05), 1) }, [IN + 0.2, 0, 0.4], { order: 3 }); break; }
    case 'others': { A('dad', { expr: 'shock', L: 'hang', R: 'cheek', look: 0.4, headTilt: q(-5, 1) }, [0.2, 0, 5.6], { order: 3 }); break; }
    case 'open': { A('dad', { expr: 'bored', L: 'cross', R: 'cross', look: 0.2 }, [0.2, 0, 4.6], { order: 3 }); break; }
  }
  return out;
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (['hook', 'found', 'others', 'garyq', 'open'].includes(S.id)) {
    const t = (f % 42) / 42;
    if (t < 0.6) out.push(FX('breath' + q(t, 2), (p) => { p.g.translate(150, 380); p.g.scale(0.5, 0.5); T.fxPuff(p, q(t / 0.6, 2)); }, [S.id === 'found' ? 3.2 : 0.0, 1.45, 3.2], 0.5, { alpha: q(0.5 * (1 - t / 0.6), 2), tint: '#e8f0ff' }));
  }
  if (['ted', 'needed', 'shoes', 'gary'].includes(S.id)) {
    for (let i = 0; i < 6; i++) { const t = ((f * 0.004 + i / 6) % 1);
      out.push(FX('mote' + i, (p) => T.fxStars(p, q(t, 2)), [IN - 0.6 + Math.sin(i * 2.1) * 0.9, 0.6 + t * 1.5, -0.4 + Math.cos(i * 1.7) * 1.6], 0.06, { alpha: q(0.3 * (1 - Math.abs(t - 0.5) * 2), 2), tint: '#ffe6b8' })); }
  }
  return out;
};
