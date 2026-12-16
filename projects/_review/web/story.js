export const FPS = 30, TOTAL = 4, DECK = 0.35;
export const SHOTS = [
  { id: 'front', a: 0, b: 0, light: 'dawn' },
  { id: 'tq', a: 1, b: 1, light: 'dawn' },
  { id: 'walkA', a: 2, b: 2, light: 'dawn' },
  { id: 'walkB', a: 3, b: 3, light: 'dawn' },
];
export const shotAt = (f) => SHOTS[f] || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  dawn: { az: 255, el: 24, sky: '#cdd8ee', ground: '#6a6250', hemi: 1.35, sun: '#fff0d8', sunI: 2.4, fog: '#dfe6f2', fogNear: 40, fogFar: 400,
    skyTop: '#3d6bb0', skyHor: '#ffd6b0', sat: 1.06, waterDeep: '#22402f', waterShal: '#4a7a5e', glint: '#ffe6bf', vig: 0.12, shadowExt: 12 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const CAMS = {
  front: { pos: [0.10, 1.35, 4.40], look: [0, 1.35, 0], fov: 34 },
  tq: { pos: [3.00, 1.50, 3.20], look: [0, 1.30, 0], fov: 34 },
  walkA: { pos: [0.10, 1.35, 4.40], look: [0, 1.35, 0], fov: 34 },
  walkB: { pos: [0.10, 1.35, 4.40], look: [0, 1.35, 0], fov: 34 },
};
export const camAt = (f) => ({ ...CAMS[shotAt(f).id], flash: 0 });
export const dofAt = () => ({ focus: 4.4, cinf: 14 });
export const worldAt = () => ({ sunUp: 0.2, mist: 0.15, t: 0 });
const POSE = {
  front: { L: 'hip', R: 'hoe', step: 0 },
  tq: { L: 'hip', R: 'hoe', step: 0 },
  walkA: { L: 'hang', R: 'hang', step: 0.25 },
  walkB: { L: 'hang', R: 'hang', step: 0.75 },
};
export const actorsAt = (f, T) => {
  const S = shotAt(f), o = { seed: 5, expr: 'neutral', facing: 1, look: 0.2, ...POSE[S.id] };
  return [{ key: 'farmer' + JSON.stringify(o), draw: (p) => T.farmerFront(p, o), x: 0, y: DECK, z: 0, tint: '#fff4e8' }];
};
export const fxAt = () => [];
