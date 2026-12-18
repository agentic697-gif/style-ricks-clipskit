// The Lead Masks Case, Niteroi 1966 — 85.2 s, 14 shots, timed to voice.mp3.
export const FPS = 30, TOTAL = 2128, DECK = 0;
export const SHOTS = [
  { id: 'hillwalk', a: 0, b: 129, light: 'day' },
  { id: 'august', a: 130, b: 310, light: 'day' },
  { id: 'bus', a: 311, b: 439, light: 'day' },
  { id: 'bar', a: 440, b: 566, light: 'bar' },
  { id: 'climb', a: 567, b: 694, light: 'day' },
  { id: 'find', a: 695, b: 777, light: 'day' },
  { id: 'lying', a: 778, b: 962, light: 'day' },
  { id: 'masks', a: 963, b: 1165, light: 'day' },
  { id: 'notebook', a: 1166, b: 1288, light: 'day' },
  { id: 'page', a: 1289, b: 1527, light: 'day' },
  { id: 'nocaps', a: 1528, b: 1693, light: 'day' },
  { id: 'autopsy', a: 1693, b: 1882, light: 'bar' },
  { id: 'cause', a: 1882, b: 1992, light: 'dusk' },
  { id: 'open', a: 1993, b: 2127, light: 'dusk' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
export const LIGHTS = {
  day: { az: 200, el: 62, sky: '#cfe0f5', ground: '#8a9468', hemi: 2.5, sun: '#fff4d8', sunI: 2.9, fog: '#d8e6f6', fogNear: 45, fogFar: 400,
    skyTop: '#3f86d8', skyHor: '#cfe4f8', sat: 1.06, gain: '#ffffff', lift: '#3a4048', exp: 1.1,
    waterDeep: '#000', waterShal: '#000', glint: '#000', vig: 0.16, shadowExt: 22 },
  bar: { az: 250, el: 22, sky: '#f2cd9a', ground: '#6a5440', hemi: 2.4, sun: '#ffe0b4', sunI: 1.8, fog: '#8a7058', fogNear: 5, fogFar: 42,
    skyTop: '#4a3a2a', skyHor: '#6a5544', sat: 1.08, gain: '#ffffff', lift: '#3a2e22', exp: 1.15,
    waterDeep: '#000', waterShal: '#000', glint: '#000', vig: 0.2, shadowExt: 8 },
  dusk: { az: 300, el: 8, sky: '#c4c2e0', ground: '#7a6a58', hemi: 2.4, sun: '#ffc79a', sunI: 2.2, fog: '#cfc0c8', fogNear: 40, fogFar: 320,
    skyTop: '#4a5a92', skyHor: '#f0bc90', sunDisc: '#fff0c8', sunSize: 0.0028, sat: 1.05, gain: '#ffffff', lift: '#332c34', exp: 1.12,
    waterDeep: '#000', waterShal: '#000', glint: '#000', vig: 0.18, shadowExt: 26 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
const SX = -44, BX = 44;
const frameFor = (t, d, dirDeg, elev, fov) => { const a = dirDeg * Math.PI / 180; return { pos: [t[0] + Math.sin(a) * d, t[1] + elev, t[2] + Math.cos(a) * d], look: t, fov }; };
const SHOT_CAM = {
  hillwalk: [[0.0, 1.3, 3.0], 8.0, 16, 0.6, 44],
  august: [[SX + 1.0, 1.4, 1.6], 6.5, 24, 0.35, 42],
  bus: [[SX + 2.0, 1.35, 2.2], 6.0, 30, 0.3, 42],
  bar: [[BX - 0.6, 1.35, -1.4], 4.6, 12, 0.3, 40],
  climb: [[0.2, 1.35, 4.0], 7.0, 22, 0.5, 44],
  find: [[0.4, 1.1, 2.2], 5.0, 14, 0.6, 42],
  lying: [[0.0, 0.75, 0.2], 4.2, 4, 1.5, 44],
  masks: [[0.0, 0.4, 0.4], 2.2, 6, 1.2, 40],
  notebook: [[0.0, 0.35, 0.1], 1.9, 8, 1.3, 38],
  page: [[3.9, 1.35, -2.9], 6.0, 8, 0.2, 42],
  nocaps: [[0.6, 0.6, 1.6], 3.4, 20, 0.9, 42],
  autopsy: [[BX - 0.2, 1.3, -1.2], 4.4, 16, 0.3, 40],
  cause: [[0.0, 1.3, 2.4], 8.5, 14, 1.5, 44],
  open: [[0.0, 1.35, 2.6], 10.0, 10, 1.6, 44],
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
const FADES = [[528, 542], [1835, 1849], [2394, 2408]];
export const fadeAt = (f) => { let v = 0; for (const [a, b] of FADES) if (f >= a && f <= b) { const t = (f - a) / (b - a); v = Math.max(v, t < 0.5 ? 1 - t * 2 : (t - 0.5) * 2); } return v; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), K = SHOT_CAM[S.id]; return { focus: dist(C.pos, K[0]), cinf: ['hillwalk', 'cause', 'open'].includes(S.id) ? 11 : 7 }; };
export const worldAt = () => ({});
const OUT = {
  manoel: { outfit: 'suit', top: '#3c4450', shirt: '#f2eee6', tie: '#7a2f2f', pants: '#2b313a', shoes: '#241d1a', hat: 'fedora', hatCol: '#2f3540', band: '#4a4038', moustache: true, hair: '#3a2c22', skin: '#e8c4a2' },
  miguel: { outfit: 'suit', top: '#4a4a52', shirt: '#eef0ee', tie: '#2f4a6a', pants: '#33333c', shoes: '#241d1a', hair: '#2b211c', glasses: 'round', skin: '#f0cfae' },
  boy: { kid: true, outfit: 'tee', top: '#c86a3a', pants: '#3a4450', shoes: '#2a2320', hair: '#4a3020', hairStyle: 'spiky', skin: '#eec8a4' },
  doctor: { outfit: 'lab', top: '#eef2f4', pants: '#3a3a42', shoes: '#241d1a', hair: '#8a8078', glasses: 'round', skin: '#e8c4a2' },
};
const drawRick = (T, g, who, o) => { const kid = !!OUT[who].kid; g.save(); g.translate(300, 988); const s = kid ? 1.06 : 1.24; g.scale(s, s); T.rick(g, OUT[who], o); g.restore(); };
const RC = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => drawRick(T, p.g, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const blinkAt = (f, seed) => { const per = 44 + (seed * 19) % 37, ph = (f + seed * 11) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const A = (who, o, pos, extra) => out.push(RC(T, who, { blink: blinkAt(f, who.length + 3), ...o }, pos, extra));
  const walkPh = (sp) => q((f / sp) % 1, 3);
  switch (S.id) {
    case 'hillwalk': {
      const t = smooth(ramp(f, 0, 155));
      A('manoel', { expr: 'neutral', walk: walkPh(32), L: 'hang', R: 'hang', look: 0.2 }, [-0.9, 0, 3.2 - t * 0.6], { order: 3 });
      A('miguel', { expr: 'neutral', walk: walkPh(30), L: 'hang', R: 'hang', look: 0.1 }, [-2.1, 0, 3.6 - t * 0.5], { order: 2 });
      break;
    }
    case 'august': {
      A('manoel', { expr: 'smile', L: 'hip', R: 'point', look: 0.3 }, [SX + 0.4, 0, 1.2], { order: 3 });
      A('miguel', { expr: 'smile', L: 'hang', R: 'hip', look: -0.2 }, [SX - 0.9, 0, 1.4], { order: 2 });
      break;
    }
    case 'bus': {
      A('manoel', { expr: 'neutral', walk: walkPh(26), L: 'hang', R: 'hang', look: 0.2 }, [SX + 1.6, 0, 1.8], { order: 3 });
      A('miguel', { expr: 'neutral', walk: walkPh(26), L: 'hang', R: 'hang', look: 0.1 }, [SX + 0.6, 0, 1.9], { order: 2 });
      break;
    }
    case 'bar': {
      A('manoel', { expr: 'neutral', L: 'hold', R: 'hang', look: 0.3, headTilt: q(2 * Math.sin(f * 0.05), 1) }, [BX - 0.9, 0, -0.7], { order: 3 });
      A('miguel', { expr: 'think', L: 'chin', R: 'hip', look: -0.3 }, [BX + 0.4, 0, -0.9], { order: 2 });
      break;
    }
    case 'climb': {
      A('manoel', { expr: 'neutral', walk: walkPh(28), L: 'hang', R: 'hang', look: 0.3 }, [0.4, 0, 3.4], { order: 3 });
      A('miguel', { expr: 'neutral', walk: walkPh(26), L: 'hang', R: 'hang', look: 0.2 }, [-0.8, 0, 3.8], { order: 2 });
      break;
    }
    case 'find': {
      A('boy', { expr: 'shock', L: 'up', R: 'point', look: 0.4, headTilt: q(-4, 1) }, [1.0, 0, 2.2], { order: 3 });
      break;
    }
    case 'lying': {
      A('boy', { expr: 'shock', L: 'cheek', R: 'cheek', look: 0.2 }, [1.9, 0, 2.0], { order: 4 });
      A('doctor', { expr: 'stern', L: 'hang', R: 'point', look: 0.3 }, [-2.2, 0, 2.4], { order: 3 });
      break;
    }
    case 'masks': {
      A('doctor', { expr: 'shock', L: 'hang', R: 'point', look: 0.5, headTilt: q(-6, 1) }, [-1.5, 0, 1.9], { order: 4 });
      break;
    }
    case 'notebook': {
      A('doctor', { expr: 'think', L: 'chin', R: 'hip', look: 0.4 }, [-1.4, 0, 1.7], { order: 4 });
      break;
    }
    case 'page': {
      A('doctor', { expr: 'stern', L: 'hold', R: 'point', look: 0.4 }, [2.2, 0, -0.6], { order: 4 });
      break;
    }
    case 'nocaps': {
      A('doctor', { expr: 'bored', L: 'cross', R: 'cross', look: 0.2 }, [1.2, 0, 1.6], { order: 4 });
      break;
    }
    case 'autopsy': {
      A('doctor', { expr: 'bored', L: 'hang', R: 'point', look: 0.3 }, [BX - 0.6, 0, -0.5], { order: 3 });
      A('miguel', { expr: 'sleepy', L: 'hang', R: 'hang', look: 0, pose: 'sit' }, [BX + 1.4, 0.5, -1.2], { order: 2 });
      break;
    }
    case 'cause': case 'open': {
      A('doctor', { expr: 'bored', L: 'cross', R: 'cross', look: 0.2 }, [0.7, 0, 2.0], { order: 3 });
      A('boy', { expr: 'neutral', L: 'hang', R: 'hang', look: 0.1 }, [-1.3, 0, 2.4], { order: 2 });
      break;
    }
  }
  return out;
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'find') {
    const t = ((f - 835) / 98) % 1;
    out.push(FX('kite' + q(t, 2), (p) => T.fxStars(p, q(t, 2)), [2.2, 6.4 + Math.sin(t * 6.28) * 0.4, -4.0], 0.5, { tint: '#e85a4a' }));
  }
  if (['lying', 'masks', 'notebook', 'nocaps'].includes(S.id)) {
    for (let i = 0; i < 5; i++) { const t = ((f * 0.004 + i / 5) % 1);
      out.push(FX('mote' + i, (p) => T.fxStars(p, q(t, 2)), [-1.2 + Math.sin(i * 2.1) * 1.6, 0.5 + t * 1.4, -0.6 + Math.cos(i * 1.7) * 1.4], 0.05, { alpha: q(0.28 * (1 - Math.abs(t - 0.5) * 2), 2), tint: '#fff2c8' })); }
  }
  return out;
};
