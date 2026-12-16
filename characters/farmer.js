// ---------------- Indonesian farmer (our own character, kit toon style) ----------------
// Built on the same Pen / blob / face helpers as the rest of the cast: flat fills, one ink
// outline per shape, light coming from `light`. No kit character is reused or modified.
export const FARMER = {
  skin: "#e6b48c", skinShade: "#cf9a72",
  shirt: "#7a9b74", shirtShade: "#5f7d5b", collar: "#5f7d5b",
  trouser: "#3e4a58", cuff: "#55647a",
  caping: "#d8b878", capingUnder: "#b8944f", capingLine: "#c4a463", capingTop: "#e6c98f",
  wood: "#8a5f38", iron: "#9aa0a6", ironDark: "#7c8288",
};

// the farmer only needs these two faces; register them here so this file stands on its own
FACE.stubborn = FACE.stubborn || { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = FACE.squint || { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

/** front-facing farmer: caping (conical straw hat), rolled sleeves, rolled trousers, cangkul on the shoulder */
export const farmerFront = (p, opts = {}) => {
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 5, L = "hang", R = "hoe",
    tilt = 0, headTilt = 0, bob = 0, step = 0, light = rad(-120), capingTilt = 0, moustache = "#4a3524" } = opts;
  const lid = lidOf(blink), skin = FARMER.skin;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = 1.02, legsL = 1.28, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b;
  const hipY = torsoBot - 0.10 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const sh = FARMER.shirt, shD = FARMER.shirtShade;

  // ---- cangkul (hoe) behind the body: handle over the right shoulder, blade up ----
  if (R === "hoe") {
    const hx = cx + 1.02 * W * 0.5, hy = chin + 0.10 * HH;
    const top = [hx + 0.55 * W, hy - 1.15 * HH], bot = [hx - 0.16 * W, sole - 0.05 * HH];
    p.band([bot, top], FARMER.wood, 7.2 * u, 2.2 * u, "round");
    const bl = [[top[0] - 16 * u, top[1] + 10 * u], [top[0] + 30 * u, top[1] - 26 * u], [top[0] + 46 * u, top[1] + 4 * u], [top[0] + 2 * u, top[1] + 34 * u]];
    p.poly(bl, FARMER.iron, 3 * u);
    p.poly([[top[0] + 6 * u, top[1] + 16 * u], [top[0] + 30 * u, top[1] - 6 * u], [top[0] + 36 * u, top[1] + 8 * u]], FARMER.ironDark, 0);
  }

  // ---- legs: rolled trousers, bare feet ----
  for (const side of [-1, 1]) {
    const xa = cx + side * 0.20 * W, xb = cx + side * 0.30 * W;
    const sw = step * 14 * u * side;
    const pts = [[xa - 0.13 * W, hipY], [xa + 0.13 * W, hipY],
      [xb + 0.10 * W + sw, sole - 0.22 * HH], [xb - 0.10 * W + sw, sole - 0.22 * HH]];
    p.gradFill(pts, FARMER.trouser, mul(FARMER.trouser, [0.72, 0.74, 0.8]), light); p.inkRing(pts, ow * 0.9, thick);
    // rolled cuff
    p.band([[xb - 0.11 * W + sw, sole - 0.235 * HH], [xb + 0.11 * W + sw, sole - 0.235 * HH]], FARMER.cuff, 11 * u, 2.4 * u, "butt");
    // bare foot
    p.ell(xb + sw + side * 4 * u, sole - 0.055 * HH, 0.13 * W, 0.055 * HH, FARMER.skin, 3 * u);
  }

  // ---- torso: shirt, collar V, buttons ----
  {
    const shW = 0.62 * W;
    const pts = [[cx - shW * 0.86, torsoBot], [cx - shW, chin + 0.30 * HH], [cx - shW * 0.42, chin + 0.02 * HH],
      [cx + shW * 0.42, chin + 0.02 * HH], [cx + shW, chin + 0.30 * HH], [cx + shW * 0.86, torsoBot]];
    p.gradFill(pts, sh, shD, light); p.inkRing(pts, ow, thick);
    // collar V
    const cv = [[cx - 0.16 * W, chin + 0.04 * HH], [cx + 0.16 * W, chin + 0.04 * HH], [cx, chin + 0.34 * HH]];
    p.poly(cv, FARMER.collar, 2.4 * u);
    p.poly([[cx - 0.12 * W, chin + 0.08 * HH], [cx + 0.12 * W, chin + 0.08 * HH], [cx, chin + 0.30 * HH]], skin, 0);
    // button placket
    p.band([[cx, chin + 0.36 * HH], [cx, torsoBot - 6 * u]], mul(sh, [0.86, 0.88, 0.86]), 3.4 * u, 1.4 * u, "butt");
    for (let i = 0; i < 3; i++) p.dot(cx, chin + 0.5 * HH + i * 0.17 * HH, 2.4 * u, "#f3ead6");
  }

  // ---- arms (rolled sleeves: short sleeve band, then bare forearm) ----
  const arm = (side, pose) => {
    const s = [cx + side * 0.60 * W, chin + 0.34 * HH];
    const X = (k) => cx + side * (0.60 * W + k * u);
    switch (pose) {
      case "hoe": return { pts: [s, [X(26), s[1] - 0.16 * HH], [cx + 0.98 * W * 0.5, chin + 0.10 * HH]], front: false };
      case "up": return { pts: [s, [X(20), s[1] - 0.28 * HH], [X(30), s[1] - 0.70 * HH]], front: false };
      case "point": return { pts: [s, [X(30), s[1] + 0.02 * HH], [X(66), s[1] - 0.06 * HH]], front: false, finger: true };
      case "hip": return { pts: [s, [X(20), s[1] + 0.26 * HH], [cx + side * 0.42 * W, torsoBot - 0.22 * HH]], front: false };
      case "belly": return { pts: [s, [X(10), s[1] + 0.34 * HH], [cx + side * 0.22 * W, torsoBot - 0.28 * HH]], front: true };
      default: return { pts: [s, [X(10), s[1] + 0.42 * HH], [X(8), torsoBot - 0.10 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  for (const a of arms) {
    const [s, mid, hand] = a.pts;
    // sleeve: shoulder to elbow, in shirt colour
    p.stroke([s, mid], 13 * u, sh);
    p.band([[(s[0] + mid[0]) / 2, (s[1] + mid[1]) / 2], mid], FARMER.cuff, 13 * u, 2.2 * u, "butt");
    // bare forearm
    p.stroke([mid, hand], 9 * u, skin);
    p.dot(hand[0], hand[1], 5.4 * u, skin);
    if (a.finger) {
      const dx = hand[0] - mid[0], dy = hand[1] - mid[1], l = Math.hypot(dx, dy);
      p.stroke([[hand[0], hand[1]], [hand[0] + dx / l * 13 * u, hand[1] + dy / l * 13 * u]], 2.6 * u, skin);
    }
  }

  // ---- head + face ----
  {
    const hp = blobPts(cx, hc, { a: H.a, b: H.b, nTop: 2.2, nBot: 2.1, egg: 0.12, asym: 0, rot: 0, noise: 0.004, seed: seed + 4 });
    p.gradFill(hp, skin, FARMER.skinShade, light); p.inkRing(hp, ow, thick);
    // ear
    p.ell(cx - facing * 0.92 * H.a, hc + 0.06 * H.b, 0.10 * H.a, 0.13 * H.b, skin, 2.6 * u);
    faceFront(p, cx, hc, W, expr, facing, look, lid, false, skin, moustache, false);
    // neck
    p.poly(rrect(cx - 0.13 * W, hc + 0.72 * H.b, cx + 0.13 * W, chin + 0.06 * HH, 4 * u), skin, 2.6 * u);
  }

  // ---- caping: wide conical straw hat ----
  {
    const ry = hc - 0.30 * H.b, rr = 1.62 * H.a, rr2 = 0.62 * H.a;
    const slide = capingTilt * 0.022 * W;   // a slight tilt of the hat, drawn as a sideways shift
    // underside rim (seen from below at the edges)
    const hx = cx + (typeof slide === 'number' ? slide : 0);
    const under = [...ellPts(hx, ry + 6 * u, rr, rr * 0.30, 180, 360, 0, 40), [hx + rr, ry + 6 * u], [hx - rr, ry + 6 * u]];
    p.gradFill(under, FARMER.capingUnder, mul(FARMER.capingUnder, [0.7, 0.72, 0.78]), light);
    p.inkRing(under, ow * 1.1, thick);
    // top cone
    const top = [...ellPts(hx, ry, rr, rr * 0.30, 180, 360, 0, 40), [hx + rr2, ry - 0.34 * H.b], [hx - rr2, ry - 0.34 * H.b]];
    p.gradFill(top, FARMER.caping, FARMER.capingUnder, light); p.inkRing(top, ow * 1.1, thick);
    // woven spokes
    p.clip(top, () => {
      for (let i = -4; i <= 4; i++) p.stroke([[hx + i * 0.16 * rr, ry + 4 * u], [hx + i * 0.10 * rr, ry - 0.32 * H.b]], 1.6 * u, FARMER.capingLine);
      p.stroke(ellPts(hx, ry - 0.12 * H.b, 0.86 * rr, 0.14 * H.b, 200, 340, 0, 24), 1.6 * u, FARMER.capingLine);
    });
    // knob at the peak
    p.dot(hx, ry - 0.35 * H.b, 5.5 * u, FARMER.capingTop);
  }
};
