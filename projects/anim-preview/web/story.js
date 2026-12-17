// 8-second animation preview: the walk, a camera dolly, and walking away.
// Same world and character as petani60, only the three shots that show motion.
export const FPS = 30, TOTAL = 240, DECK = 0.35;
export const SHOTS = [
  { id: 'jalan', a: 0, b: 95, light: 'predawn' },
  { id: 'dolly', a: 96, b: 191, light: 'dawn' },
  { id: 'pergi', a: 192, b: 239, light: 'dawn' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
export const LIGHTS = {
  predawn: { az: 305, el: 2, sky: '#3c4a72', ground: '#2a2a26', hemi: 1.0, sun: '#ffb27a', sunI: 0.6, fog: '#4e5570', fogNear: 12, fogFar: 160,
    skyTop: '#1b2b4c', skyHor: '#8a6a80', sunDisc: '#000000', sunSize: 0, sat: 1.0, gain: '#e8eefc', waterDeep: '#1f3a2c', waterShal: '#3c6650',
    glint: '#ffd9a0', vig: 0.34, shadowExt: 12 },
  dawn: { az: 305, el: 6, sky: '#6a7ba8', ground: '#3a3630', hemi: 1.0, sun: '#ffb884', sunI: 1.7, fog: '#8a7f92', fogNear: 18, fogFar: 230,
    skyTop: '#2c4270', skyHor: '#e8a07a', sunDisc: '#000000', sunSize: 0, sat: 1.05, waterDeep: '#22402f', waterShal: '#4a7a5e',
    glint: '#ffe6bf', vig: 0.3, shadowExt: 14 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
const CAMS = {
  jalan: [
    { f: 0, pos: [-8.2, 1.15, 1.0], look: [-1.0, 1.3, 0.15], fov: 44 },
    { f: 95, pos: [-7.0, 1.25, 0.85], look: [-0.6, 1.35, 0.1], fov: 42 },
  ],
  dolly: [
    { f: 96, pos: [7.5, 2.3, 7.5], look: [0.4, 1.5, -1.5], fov: 42 },
    { f: 191, pos: [3.6, 2.9, 5.4], look: [0.4, 1.7, -1.5], fov: 40 },
  ],
  pergi: [
    { f: 192, pos: [1.45, 2.0, 2.65], look: [0.3, 1.72, 0.15], fov: 36 },
    { f: 216, pos: [1.5, 1.95, 2.5], look: [0.15, 1.68, 0.1], fov: 38 },
    { f: 239, pos: [1.6, 2.05, 2.5], look: [-1.3, 1.75, 0.3], fov: 40 },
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
  const hd = (k, amp, sd) => Math.sin(f * k + sd) * amp;
  const dx = hd(0.031, 0.014, 1) + hd(0.079, 0.006, 4), dy = hd(0.043, 0.011, 2), dz = hd(0.027, 0.014, 3) + hd(0.061, 0.005, 5);
  c.pos = [c.pos[0] + dx, c.pos[1] + dy, c.pos[2] + dz];
  c.look = [c.look[0] + dx * 0.35, c.look[1] + dy * 0.5, c.look[2] + dz * 0.35];
  c.flash = 0;
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (S.id === 'jalan') return { focus: dist(C.pos, [-2.5, 1.3, 0]), cinf: 12 };
  if (S.id === 'dolly') return { focus: dist(C.pos, [0.4, 1.6, 0]), cinf: 13 };
  return { focus: dist(C.pos, [0.2, 1.7, 0.1]), cinf: 7 };
};
export const worldAt = (f) => {
  const S = shotAt(f);
  return { sunUp: S.id === 'pergi' ? 0.2 : 0.06, mist: S.id === 'jalan' ? 1.0 : 0.4, t: f / 30 };
};
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const R = (T, o, pos, extra = {}) => ({ key: "f" + JSON.stringify(o), draw: (p) => T.farmerFront(p, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'predawn' ? '#c8d4ee' : '#f2e6dc';
  if (S.id === 'jalan') {
    const x = lerp(-4.4, -0.9, smooth(ramp(f, 0, 88)));
    out.push(R(T, { seed: 5, expr: 'neutral', L: 'hang', R: 'hoe', facing: 1, step: q((f / 7) % 1, 3), bob: q(0.008 * Math.abs(Math.sin(f * 0.45)), 3), blink: blinkAt(f, 5), look: 0.15 }, [x, DECK, 0], { tint }));
  } else if (S.id === 'dolly') {
    const t = smooth(ramp(f, 96, 191));
    out.push(R(T, { seed: 5, expr: 'neutral', L: t > 0.5 ? 'hip' : 'hang', R: 'hoe', facing: 1, look: q(0.1 + 0.3 * t, 2), blink: blinkAt(f, 5) }, [0, DECK, 0], { tint }));
  } else {
    const t = smooth(ramp(f, 200, 239));
    out.push(R(T, { seed: 5, expr: 'neutral', L: t > 0.3 ? 'hang' : 'hip', R: 'hoe', facing: 1, step: t > 0.3 ? q((f / 7) % 1, 3) : 0, bob: q(0.008 * Math.abs(Math.sin(f * 0.45)), 3), look: q(0.3 - 0.3 * t, 2), blink: blinkAt(f, 5) }, [lerp(0, -1.7, t), DECK, 0], { tint }));
  }
  return out;
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'dolly') {
    for (let i = 0; i < 3; i++) {
      const t0 = (f - S.a) / 30;
      out.push(FX('bird' + i, (p) => T.fxBird(p, (Math.sin(f * 0.32 + i * 2) + 1) / 2), [-13 + i * 4.5 + t0 * 0.5, 6.2 + i * 0.6, -18 - i * 4], 0.75 + i * 0.12, { alpha: 0.85 }));
    }
  }
  return out;
};
