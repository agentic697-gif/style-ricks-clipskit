// Eh Kok Bisa — episode 1 "kenapa pegal 2 hari kemudian" (DOMS)
// Flat 2D explainer: rick.js host lip-synced to the voice, simple graphic cards.
import * as T from './toon.js';

export const FPS = 30, TOTAL = 1607;
const NAVY = '#1F2340', MUST = '#ECAD40', TEAL = '#2ec4b6', CREAM = '#F4EFE4', INK = '#241726', RED = '#e2585f', WHITE = '#ffffff';
const DARK = (hex, k = 0.82) => { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.round(v * k))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
const FONT = '"Noto Sans Display", "Noto Sans", sans-serif';
const CX = 420, CY = 660, HX = 800, FEET = 1840;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

let MOUTH = null;
export const loadMouth = (json) => { MOUTH = json; };

const HOST = { outfit: 'hoodie', top: '#2ec4b6', pants: '#26343c', shoes: '#1b2228', hair: '#2b211c', hairStyle: 'hair', skin: '#f0cfae' };
const CREW = [
  { kid: true, outfit: 'hoodie', top: '#ECAD40', pants: '#33404a', shoes: '#1b2228', hair: '#3a2c22', hairStyle: 'hair', hat: 'hardhat', hatCol: '#f5c02e', skin: '#eec8a4' },
  { kid: true, outfit: 'vest', top: '#e8a33d', shirt: '#f4efe4', pants: '#33404a', shoes: '#1b2228', hat: 'hardhat', hatCol: '#f5c02e', hair: '#241d1a', skin: '#e8c4a2' },
  { kid: true, outfit: 'tee', top: '#2ec4b6', pants: '#2f3a44', shoes: '#1b2228', hat: 'hardhat', hatCol: '#f5c02e', hair: '#4a3020', hairStyle: 'spiky', skin: '#f0cfae' },
];

// ---------- scenes ----------
const SCENES = [
  { a: 0.00, b: 1.08, bg: NAVY, kind: 'title', head: [], expr: 'shock', L: 'hip', R: 'point', s: 1.45 },
  { a: 1.08, b: 4.40, bg: MUST, kind: 'calendar', head: ['pegal 2 hari', 'kemudian'], expr: 'nervous', L: 'hang', R: 'hold', s: 1.42 },
  { a: 4.40, b: 7.10, bg: TEAL, kind: 'barbell', head: ['pas latihan:', 'kuat-kuat aja'], expr: 'smile', L: 'hip', R: 'up', s: 1.42 },
  { a: 7.10, b: 10.10, bg: CREAM, kind: 'myth', head: ['terus semua orang bilang'], expr: 'smirk', L: 'cross', R: 'point', s: 1.42 },
  { a: 10.10, b: 11.80, bg: MUST, kind: 'shrug', head: ['dan kamu', 'percaya aja'], expr: 'smile', L: 'hip', R: 'hold', s: 1.44 },
  { a: 11.80, b: 16.20, bg: NAVY, kind: 'clock', head: ['asam laktat udah hilang'], sub: 'sekitar 1 jam setelah latihan', expr: 'neutral', L: 'hip', R: 'point', s: 1.38 },
  { a: 16.20, b: 19.00, bg: TEAL, kind: 'bigtext', head: ['1 JAM'], sub: 'udah bersih. nggak ada sisa', expr: 'stern', L: 'cross', R: 'cross', s: 1.34 },
  { a: 19.00, b: 21.84, bg: CREAM, kind: 'question', head: ['jadi siapa yang', 'bikin pegal?'], expr: 'think', L: 'chin', R: 'hip', s: 1.42 },
  { a: 21.84, b: 24.06, bg: NAVY, kind: 'cross', label: 'ASAM LAKTAT', cross: 'BUKAN', head: [], expr: 'shock', L: 'up', R: 'up', s: 1.34 },
  { a: 24.06, b: 27.26, bg: MUST, kind: 'load', head: ['angkat beban,', 'lari lebih kenceng'], expr: 'neutral', L: 'hip', R: 'point', s: 1.40 },
  { a: 27.26, b: 31.20, bg: NAVY, kind: 'fiber', head: ['serat otot kena', 'robekan kecil-kecil'], expr: 'neutral', L: 'hang', R: 'point', s: 1.34 },
  { a: 31.20, b: 35.24, bg: TEAL, kind: 'crew', head: ['tubuh datang:'], sub: 'inflamasi + perbaikan', expr: 'smile', L: 'hip', R: 'thumb', s: 1.38 },
  { a: 35.24, b: 38.14, bg: MUST, kind: 'pain', head: ['di situ', 'pegalnya muncul'], expr: 'nervous', L: 'hip', R: 'hold', s: 1.40 },
  { a: 38.14, b: 41.92, bg: NAVY, kind: 'reno', head: ['tubuh kamu', 'lagi renovasi'], expr: 'smile', L: 'hip', R: 'thumb', s: 1.40 },
  { a: 41.92, b: 43.42, bg: CREAM, kind: 'closeup', head: ['dan ini yang', 'bikin kaget'], expr: 'shock', L: 'hang', R: 'up', s: 1.95 },
  { a: 43.42, b: 46.02, bg: TEAL, kind: 'notweak', label: 'LEMAH', cross: 'BUKAN', head: [], expr: 'stern', L: 'cross', R: 'point', s: 1.36 },
  { a: 46.02, b: 50.00, bg: NAVY, kind: 'overtime', head: ['tubuh kamu', 'kerja lembur'], expr: 'smile', L: 'hip', R: 'point', s: 1.38 },
  { a: 50.00, b: 53.60, bg: MUST, kind: 'endcard', head: [], expr: 'shock', L: 'hip', R: 'wave', s: 1.45 },
];
const sceneAt = (t) => SCENES.find(s => t >= s.a && t < s.b) || SCENES[SCENES.length - 1];

// ---------- primitives ----------
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const txt = (g, s, x, y, size, col, align = 'center', weight = 900, ls = 0) => {
  g.save(); g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'alphabetic';
  if (!ls) g.fillText(s, x, y);
  else {
    g.textAlign = 'left';
    const w = g.measureText(s).width + ls * (s.length - 1);
    let cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    for (const ch of s) { g.fillText(ch, cx, y); cx += g.measureText(ch).width + ls; }
  }
  g.restore();
};
const measure = (g, s, size, weight = 900) => { g.save(); g.font = `${weight} ${size}px ${FONT}`; const w = g.measureText(s).width; g.restore(); return w; };
const chip = (g, s, x, y, size, bg, fg, pad = 26, rot = 0) => {
  const w = measure(g, s, size) + pad * 2, h = size * 1.62;
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = bg; rr(g, -w / 2, -h / 2, w, h, h * 0.28); g.fill();
  g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  txt(g, s, 0, size * 0.36, size, fg);
  g.restore(); return { w, h };
};
const groundBand = (g, bg) => {
  const y = 1836;
  g.fillStyle = DARK(bg, 0.86); g.fillRect(0, y, 1080, 1920 - y);
  g.fillStyle = DARK(bg, 0.72); g.fillRect(0, y, 1080, 8);
  g.save(); g.globalAlpha = 0.10; g.fillStyle = WHITE;
  for (let i = 0; i < 9; i++) g.fillRect(0, y + 24 + i * 10, 1080, 3);
  g.restore();
};
const shadow = (g, x, y, w) => { g.save(); g.globalAlpha = 0.22; g.fillStyle = INK; g.beginPath(); g.ellipse(x, y + 6, w, w * 0.22, 0, 0, Math.PI * 2); g.fill(); g.restore(); };
const motes = (g, t, col = WHITE) => {
  g.save(); g.globalAlpha = 0.13; g.fillStyle = col;
  for (let i = 0; i < 14; i++) { const ph = (t * 0.12 + i * 0.137) % 1; const x = 60 + ((i * 197) % 960) + Math.sin(t * 0.7 + i) * 18; const y = 120 + ph * 1560; g.beginPath(); g.arc(x, y, 4 + (i % 3) * 2.2, 0, 6.284); g.fill(); }
  g.restore();
};
const stripes = (g, y, h, col, alpha = 0.16) => {
  g.save(); g.globalAlpha = alpha; g.fillStyle = col;
  for (let x = -300; x < 1300; x += 64) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + 32, y + h); g.lineTo(x + 32 + h, y); g.lineTo(x + h, y); g.closePath(); g.fill(); }
  g.restore();
};

// ---------- graphics ----------
const calendarIcon = (g, t, u) => {
  const w = 540, h = 380, k = ease(clamp(u * 4));
  g.save(); g.translate(CX, CY); g.scale(0.94 + 0.06 * k, 0.94 + 0.06 * k);
  g.fillStyle = WHITE; rr(g, -w / 2, -h / 2, w, h, 34); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.fillStyle = TEAL; rr(g, -w / 2, -h / 2, w, 96, 34); g.fill();
  g.fillStyle = WHITE; g.fillRect(-w / 2, -h / 2 + 66, w, 30);
  txt(g, 'HARI INI', 0, -h / 2 + 66, 46, WHITE);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { g.fillStyle = (r === 0 && c === 2) ? RED : DARK(CREAM, 0.9); g.beginPath(); g.arc(-160 + c * 80, -40 + r * 78, 19, 0, 6.284); g.fill(); }
  const pulse = 1 + Math.sin(t * 6) * 0.04;
  g.save(); g.translate(140, -40); g.scale(pulse, pulse); g.fillStyle = RED; g.beginPath(); g.arc(0, 0, 44, 0, 6.284); g.fill(); g.restore();
  txt(g, '+2', 140, -24, 42, WHITE);
  g.restore();
  chip(g, 'hari', CX, CY + h / 2 + 62, 46, WHITE, INK, 26, -0.04);
};
const barbellIcon = (g, t, u) => {
  const k = ease(clamp(u * 3)), lift = Math.sin(t * 2.6) * 16;
  g.save(); g.translate(CX, CY + lift);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-170, 0); g.lineTo(170, 0); g.stroke();
  for (const s of [-1, 1]) {
    g.fillStyle = NAVY; rr(g, s * 170 - 30, -72, 60, 144, 18); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
    g.fillStyle = TEAL; rr(g, s * 170 - 30 + (s > 0 ? 8 : 42), -46, 20, 92, 8); g.fill();
  }
  g.restore();
  g.save(); g.globalAlpha = 0.30 + 0.25 * Math.sin(t * 3); g.strokeStyle = WHITE; g.lineWidth = 8;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(CX + 210 + i * 52, CY - 120 + k * 30 + i * 12); g.lineTo(CX + 246 + i * 52, CY - 158 + k * 30 + i * 12); g.stroke(); }
  g.restore();
};
const bubble = (g, s, cx, cy, w, h, col, fg) => {
  g.fillStyle = col; rr(g, cx - w / 2, cy - h / 2, w, h, 34); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(cx - 40, cy + h / 2 - 6); g.lineTo(cx - 92, cy + h / 2 + 62); g.lineTo(cx + 10, cy + h / 2 - 6); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.fillStyle = col; rr(g, cx - 40, cy + h / 2 - 24, 62, 28, 6); g.fill();
  txt(g, s, cx, cy + 24, 62, fg);
};
const clockIcon = (g, t, u, label = '1 JAM', frac = null) => {
  const r = 180;
  g.save(); g.translate(CX, CY - 20);
  g.fillStyle = WHITE; g.beginPath(); g.arc(0, 0, r, 0, 6.284); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.284; g.strokeStyle = i % 3 ? DARK(CREAM, 0.85) : INK; g.lineWidth = i % 3 ? 6 : 10; g.beginPath(); g.moveTo(Math.cos(a) * (r - 18), Math.sin(a) * (r - 18)); g.lineTo(Math.cos(a) * (r - 44), Math.sin(a) * (r - 44)); g.stroke(); }
  const fr = frac == null ? clamp(u * 1.15) : frac;
  g.strokeStyle = RED; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r - 8, -Math.PI / 2, -Math.PI / 2 + fr * 6.284); g.stroke();
  const a = -Math.PI / 2 + fr * 6.284;
  g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (r - 56), Math.sin(a) * (r - 56)); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 15, 0, 6.284); g.fill();
  g.restore();
  chip(g, label, CX, CY - 20 + r + 76, 54, MUST, INK, 30);
};
const crossIcon = (g, label, cross, t, u) => {
  const k = ease(clamp((u - 0.1) * 4));
  if (k > 0.01) {                                   // cross behind the word, thin, arms wider than the chip
    g.save(); g.translate(CX, CY); g.scale(k, k); g.strokeStyle = RED; g.lineWidth = 15; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-300, -104); g.lineTo(300, 104); g.moveTo(300, -104); g.lineTo(-300, 104); g.stroke();
    g.restore();
  }
  chip(g, label, CX, CY, 68, WHITE, INK, 32);        // word stays on top, fully readable
  if (k > 0.01) chip(g, cross, CX, CY + 150, 46, RED, WHITE, 24, -0.05 * k);
};
const fiberIcon = (g, t, u) => {
  const w = 500, rows = 6, cy = CY - 10;
  g.fillStyle = WHITE; rr(g, CX - w / 2 - 30, cy - 175, w + 60, 350, 34); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.save(); rr(g, CX - w / 2 - 30, cy - 175, w + 60, 350, 34); g.clip();
  for (let i = 0; i < rows; i++) {
    const y = cy - 125 + i * 48;
    g.strokeStyle = '#d8566a'; g.lineWidth = 15; g.lineCap = 'round';
    g.beginPath();
    for (let x = 0; x <= w; x += 20) { const yy = y + Math.sin(x * 0.02 + i * 0.9 + t * 0.8) * 7; if (x === 0) g.moveTo(CX - w / 2 + x, yy); else g.lineTo(CX - w / 2 + x, yy); }
    g.stroke();
  }
  const n = Math.floor(clamp((u - 0.2) * 3.2) * 7);
  for (let i = 0; i < n; i++) {
    const x = CX - 210 + ((i * 149) % 420), y = cy - 100 + ((i * 83) % 200);
    g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 13, y - 15); g.lineTo(x + 4, y + 2); g.lineTo(x - 7, y + 9); g.lineTo(x + 13, y + 22); g.stroke();
  }
  g.restore();
};
const crewIcon = (g, t, u) => {
  const w = 560, h = 400, cy = CY + 10;
  g.fillStyle = WHITE; rr(g, CX - w / 2, cy - h / 2, w, h, 34); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.save(); rr(g, CX - w / 2, cy - h / 2, w, h, 34); g.clip(); stripes(g, cy - h / 2, h, TEAL, 0.13); g.restore();
  txt(g, 'tim perbaikan', CX, cy - h / 2 + 58, 42, DARK(NAVY, 1.0));
  for (let i = 0; i < 3; i++) {
    const x = CX - 160 + i * 160 + Math.sin(t * 2 + i) * 8;
    g.save(); g.translate(x, cy + h / 2 - 44 - Math.abs(Math.sin(t * 3 + i)) * 10); g.scale(0.5, 0.5);
    T.rick(g, CREW[i], { expr: ['smile', 'neutral', 'shock'][i], L: 'hip', R: i === 1 ? 'holdUp' : 'hang', look: 0.1, blink: blinkAt(Math.floor(t * 30), i + 2) });
    g.restore();
  }
};
const painIcon = (g, t, u) => {
  const r = 84 + Math.sin(t * 9) * 8;
  g.save(); g.translate(CX, CY);
  g.fillStyle = RED; g.beginPath();
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.284, rad = i % 2 ? r * 0.52 : r * 1.12; g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  g.closePath(); g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.restore();
  chip(g, 'PEGAL', CX, CY + 160, 54, WHITE, INK, 28);
  g.save(); g.globalAlpha = 0.45; g.strokeStyle = WHITE; g.lineWidth = 8; g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.284 + t * 0.6; g.beginPath(); g.moveTo(CX + Math.cos(a) * 160, CY + Math.sin(a) * 160); g.lineTo(CX + Math.cos(a) * 205, CY + Math.sin(a) * 205); g.stroke(); }
  g.restore();
};
const renoIcon = (g, t, u) => {
  const w = 560, h = 400, cy = CY + 10;
  g.fillStyle = WHITE; rr(g, CX - w / 2, cy - h / 2, w, h, 34); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.save(); rr(g, CX - w / 2, cy - h / 2, w, h, 34); g.clip();
  g.fillStyle = DARK(CREAM, 0.94); g.fillRect(CX - w / 2, cy + h / 2 - 100, w, 110);
  g.save(); g.translate(CX, cy - h / 2 + 46); g.rotate(-0.03); stripes(g, -30, 60, MUST, 0.95); g.restore();
  const bob = Math.sin(t * 3.4) * 12;
  g.save(); g.translate(CX - 105, cy + h / 2 - 30 + bob); g.scale(0.62, 0.62); T.rick(g, CREW[0], { expr: 'smile', L: 'hip', R: 'holdUp', look: 0.2, blink: blinkAt(Math.floor(t * 30), 5) }); g.restore();
  g.save(); g.translate(CX + 125, cy + h / 2 - 34 - bob); g.scale(0.52, 0.52); T.rick(g, CREW[2], { expr: 'shock', L: 'hip', R: 'point', look: -0.2, blink: blinkAt(Math.floor(t * 30), 7) }); g.restore();
  g.restore();
  chip(g, 'RENOVASI', CX, cy - h / 2 - 54, 42, WHITE, INK, 24, -0.04);
};
const overtimeIcon = (g, t, u) => {
  clockIcon(g, t, u, '24 JAM', clamp(0.22 + u * 0.72));
  chip(g, 'LEMBUR', CX + 180, CY - 200, 42, MUST, INK, 22, 0.12);
};
const questionIcon = (g, t, u) => {
  const s = 1 + Math.sin(t * 4) * 0.05;
  g.save(); g.translate(CX, CY - 20); g.scale(s, s);
  txt(g, '?', 0, 150, 360, NAVY);
  g.restore();
};

// ---------- host ----------
const blinkAt = (f, seed = 0) => { const per = 52 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 1 : 0; };
const drawHost = (g, S, t, f, extra = {}) => {
  const mo = MOUTH ? MOUTH.open[Math.min(f, MOUTH.open.length - 1)] : 0;
  const mw = MOUTH ? MOUTH.wide[Math.min(f, MOUTH.wide.length - 1)] : 1;
  const sc = (S.s ?? 1.42) * (1 + Math.sin(t * 2.1) * 0.006);
  const bob = Math.sin(t * 2.1) * 4;
  shadow(g, HX, FEET, 130 * (S.s ?? 1.42));
  g.save(); g.translate(HX, FEET + bob); g.scale(sc, sc);
  T.rick(g, HOST, {
    expr: S.expr, look: extra.look ?? -0.1, L: S.L ?? 'hang', R: S.R ?? 'hang',
    mouthOpen: mo, mouthWide: mw, blink: extra.blink ?? 0,
    headTilt: (extra.headTilt ?? 0) + Math.sin(t * 1.3) * 1.2,
  });
  g.restore();
};

// ---------- frame ----------
export const drawFrame = (g, f) => {
  const t = f / FPS, S = sceneAt(t), u = clamp((t - S.a) / Math.max(0.25, S.b - S.a));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = S.bg; g.fillRect(0, 0, 1080, 1920);
  const rg = g.createRadialGradient(540, 620, 120, 540, 820, 1500);
  rg.addColorStop(0, 'rgba(255,255,255,0.10)'); rg.addColorStop(1, 'rgba(0,0,0,0.16)');
  g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920);
  motes(g, t, (S.bg === CREAM || S.bg === MUST) ? NAVY : WHITE);

  const light = (S.bg === CREAM || S.bg === MUST);
  const ink = light ? NAVY : WHITE;
  const k = ease(clamp(u * 4));
  const own = ['title', 'endcard', 'bigtext'].includes(S.kind);

  if (!own && (S.head || []).length) {
    g.save(); g.globalAlpha = 0.15 + 0.85 * k; g.translate(0, (1 - k) * 22);
    const lines = S.head, size = lines.some(l => l.length > 15) ? 70 : 88;
    const y0 = 214;
    lines.forEach((ln, i) => txt(g, ln, 540, y0 + i * size * 1.16, size, ink, 'center', 900, 1));
    if (S.sub) txt(g, S.sub, 540, y0 + lines.length * size * 1.16 + 30, 46, light ? DARK(NAVY, 1.0) : WHITE, 'center', 700);
    g.restore();
  }

  switch (S.kind) {
    case 'calendar': calendarIcon(g, t, u); break;
    case 'barbell': barbellIcon(g, t, u); break;
    case 'myth': chip(g, 'katanya...', CX, CY - 175, 42, MUST, INK, 22, -0.06); bubble(g, '"asam laktat, bro"', CX, CY + 20, 590, 180, WHITE, INK); break;
    case 'shrug': chip(g, 'yakin?', CX, CY - 10, 92, WHITE, INK, 38, -0.04); break;
    case 'clock': clockIcon(g, t, u); break;
    case 'bigtext':
      g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 20);
      txt(g, S.head[0], CX, CY + 30, 210, ink, 'center', 900, 4);
      if (S.sub) txt(g, S.sub, CX, CY + 140, 44, light ? DARK(NAVY, 1.0) : WHITE, 'center', 700);
      g.restore(); break;
    case 'question': questionIcon(g, t, u); break;
    case 'cross': crossIcon(g, S.label, S.cross, t, u); break;
    case 'load': barbellIcon(g, t, u); break;
    case 'fiber': fiberIcon(g, t, u); break;
    case 'crew': crewIcon(g, t, u); break;
    case 'pain': painIcon(g, t, u); break;
    case 'reno': renoIcon(g, t, u); break;
    case 'notweak': crossIcon(g, S.label, S.cross, t, u); break;
    case 'overtime': overtimeIcon(g, t, u); break;
    case 'closeup': break;
    case 'endcard':
      g.fillStyle = WHITE; rr(g, 70, 200, 940, 290, 40); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
      txt(g, 'EH KOK BISA', 540, 350, 116, NAVY);
      txt(g, 'tubuh kamu memang aneh', 540, 435, 44, DARK(NAVY, 1.05), 'center', 700);
      break;
    case 'title':
      g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 18);
      txt(g, 'EH KOK', 540, 290, 122, WHITE);
      txt(g, 'BISA?', 540, 420, 122, TEAL);
      g.restore();
      chip(g, 'ep. 1 - pegal 2 hari', 540, 516, 42, MUST, INK, 24, -0.03);
      break;
  }

  groundBand(g, S.bg);
  drawHost(g, S, t, f, { blink: blinkAt(f, S.kind.length), headTilt: S.kind === 'closeup' ? -3 : 0 });
};
