// ---------------- Indonesian farmer (our own character, kit toon style) ----------------
// The body is built the same way the kit builds its own cast: an organic blob torso, limbs as
// tapered curves with a joint at the elbow and the knee, hands as a small dot plus a finger.
// Only the outfit, the head gear and the face are the farmer's own. No kit character is reused.
export const FARMER = {
  skin: "#e6b48c", skinShade: "#cf9a72",
  shirt: "#7a9b74", shirtShade: "#5f7d5b", collar: "#54704f", button: "#f3ead6",
  trouser: "#3e4a58", trouserShade: "#333d49", cuff: "#55647a",
  caping: "#d8b878", capingUnder: "#b8944f", capingLine: "#c4a463", capingTop: "#e6c98f",
  wood: "#8a5f38", iron: "#9aa0a6", ironDark: "#7c8288",
};
// the farmer only needs these two faces; register them here so this file stands on its own
const flerp = (a, b, t) => a + (b - a) * t;
const fsmooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * t * (t * (t * 6 - 15) + 10); };
FACE.stubborn = FACE.stubborn || { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = FACE.squint || { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

/** front-facing farmer. opts: expr, blink, look, facing, seed, L/R arm poses, bob, step, light, capingTilt */
export const farmerFront = (p, opts = {}) => {
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 5, L = "hang", R = "hoe",
    bob = 0, step = 0, light = rad(-120), capingTilt = 0, outfit = {} } = opts;
  const moustache = outfit.moustache !== undefined ? outfit.moustache : "#4a3524";
  const lid = lidOf(blink), skin = outfit.skin || FARMER.skin;
  const SHIRT = outfit.shirt || FARMER.shirt, SHIRT_D = outfit.shirtShade || FARMER.shirtShade;
  const HAT = outfit.caping !== false;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = 1.06, legsL = 1.24, sole = 975;
  const walkPh = step ? Math.sin(Math.PI * 2 * step) : 0;          // +1 one leg forward, -1 the other
  const autoBob = step ? -0.015 * (1 - Math.abs(Math.cos(Math.PI * 2 * step))) : 0;   // the body dips as the legs spread
  const torsoBot = sole - legsL * HH - (bob + autoBob) * HH, chin = torsoBot - torsoL * HH, hipY = torsoBot - 0.12 * HH;
  const hc = chin - H.b + walkPh * 1.8 * u;                        // the head nods with the step
  const hatTilt = capingTilt !== 0 ? capingTilt : (step ? walkPh * 2.6 : 0);   // the caping lags behind the head
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = outfit.trouser || FARMER.trouser, armCol = SHIRT;

  // ---- torso: the kit's own torso blob (same numbers the soldier uses), one organic shape ----
  const T = { a: (0.40 * W) / 1.06, b: 0.5 * ((torsoBot + 0.10 * HH) - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = (torsoBot + 0.10 * HH) - T.b, tp = blobPts(tcx, tcy, T);
  const chestW = T.a, waistW = T.a * 0.9;
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];

  // ---- arms: shoulder -> elbow -> hand, one tapered curve per segment ----
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "hoe": return { side, pts: [s, [X(10), s[1] + 0.40 * HH], [X(2), s[1] + 0.02 * HH]], front: true, grip: true };
      case "up": return { side, pts: [s, [X(14), s[1] - 0.30 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "point": return { side, pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.10 * HH]], front: false, finger: true };
      case "hip": return { side, pts: [s, [X(22), s[1] + 0.30 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.30 * HH]], front: true };
      case "belly": return { side, pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "wave": return { side, pts: [s, [X(16), s[1] - 0.20 * HH], [X(30), s[1] - 0.62 * HH]], front: false };
      case "reach": return { side, pts: [s, [X(42), s[1] - 0.12 * HH], [X(82), s[1] - 0.50 * HH]], front: false };
      default: return { side, pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    // opposite arm to leg: the left arm swings with the right leg
    const so = (a.side < 0 ? 1 : -1) * walkPh * 6.2 * u;
    const [sh0, el0, hd0] = a.pts;
    const sh = [sh0[0], sh0[1] + a.side * walkPh * 1.7 * u];       // the shoulder line tips with the stride
    const el = [el0[0], el0[1] + so], hd = [hd0[0], hd0[1] + so * 1.35];
    const eb = [el[0] + (hd[0] - el[0]) * 0.18, el[1] + (hd[1] - el[1]) * 0.18];
    const seg1 = curve(sh, [(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2], el);        // shoulder -> elbow
    const seg2 = curve(el, [(eb[0] + hd[0]) / 2, (eb[1] + hd[1]) / 2], hd);        // elbow -> hand
    p.stroke(seg1, 12 * u + 3, INK); p.stroke(seg2, 9 * u + 3, INK);
    p.stroke(seg1, 12 * u, armCol);                                                // rolled sleeve
    p.stroke(seg2, 9 * u, skin);                                                   // bare forearm
    const dx = hd[0] - el[0], dy = hd[1] - el[1], L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L;
    p.stroke([[el[0] - nx * 6 * u, el[1] - ny * 6 * u], [el[0] + nx * 6 * u, el[1] + ny * 6 * u]], 5 * u, FARMER.cuff);
    p.stroke([[sh[0] + nx * 6 * u, sh[1] + ny * 6 * u + 4 * u], [sh[0] + nx * 8 * u + 4 * u, sh[1] + ny * 8 * u + 11 * u]], 2 * u, SHIRT_D);
    p.ell(hd[0], hd[1], 6.4 * u, 7 * u, skin, 2.8 * u);        // hand: a simple rounded mitt, no fingers
  };

  // ---- cangkul (hoe), behind the body: the handle runs up past the right hand ----
  const RH = arms[1].pts[2];
  if (R === "hoe") {
    const top = [RH[0] + 0.30 * W, RH[1] - 1.30 * HH], bot = [RH[0] - 0.10 * W, sole - 6 * u];
    p.band([bot, top], FARMER.wood, 6.4 * u, 2 * u, "round");
    const bl = [[top[0] - 15 * u, top[1] + 9 * u], [top[0] + 28 * u, top[1] - 24 * u], [top[0] + 42 * u, top[1] + 5 * u], [top[0] + 1 * u, top[1] + 31 * u]];
    p.poly(bl, FARMER.iron, 2.8 * u);
    p.poly([[top[0] + 6 * u, top[1] + 14 * u], [top[0] + 27 * u, top[1] - 5 * u], [top[0] + 33 * u, top[1] + 8 * u]], FARMER.ironDark, 0);
  }

  // ---- legs: hip -> knee -> foot, with a walk cycle (swing, knee bend, heel/toe) ----
  for (const side of [-1, 1]) {
    const hx = cx + side * 17 * u;
    const ph = (step + (side > 0 ? 0.5 : 0)) % 1;
    const sw = step ? Math.sin(Math.PI * 2 * ph) : 0;                 // +1 forward, -1 back
    const lift = step ? Math.max(0, Math.sin(Math.PI * 2 * ph)) * 14 * u : 0;
    const fx = hx + side * 8 * u + sw * 13 * u;
    const fy = sole - lift;
    const mx = (hx + fx) / 2 + side * 1 * u;
    const my = (hipY + fy) / 2;
    const knee = [mx + sw * 4 * u, my - lift * 0.55];                  // the knee leads the foot
    const seg1 = curve([hx, hipY], [(hx + knee[0]) / 2, (hipY + knee[1]) / 2], knee);          // thigh
    const seg2 = curve(knee, [(knee[0] + fx) / 2, (knee[1] + fy) / 2], [fx, fy]);              // calf
    p.stroke(seg1, 12 * u + 3, INK); p.stroke(seg2, 9 * u + 3, INK);
    p.stroke(seg1, 12 * u, legCol);
    p.stroke(seg2, 9 * u, legCol);
    // rolled cuff above the ankle, then the bare foot
    p.stroke([[fx - 5 * u, fy - 11 * u], [fx + 5 * u, fy - 11 * u]], 6 * u, FARMER.cuff);
    p.stroke([[fx - 3 * u, fy], [fx + side * 14 * u, fy + 0.5 * u]], 8 * u + 3, INK);
    p.stroke([[fx - 3 * u, fy], [fx + side * 14 * u, fy + 0.5 * u]], 8 * u, skin);
    p.stroke([[fx + side * 9 * u, fy - 2 * u], [fx + side * 11 * u, fy - 1 * u]], 1.6 * u, FARMER.skinShade);
  }

  // ---- arms behind the body, then the shirt, then the arms in front ----
  for (const a of arms) if (!a.front) drawArm(a);
  p.gradFill(tp, SHIRT, SHIRT_D, light);
  p.clip(tp, () => {
    // soft fold under the chest
    p.stroke([[tcx - T.a * 0.7, torsoBot - 0.30 * HH], [tcx + T.a * 0.7, torsoBot - 0.26 * HH]], 2.2 * u, SHIRT_D);
  });
  p.poly(tp, null, ow);
  // collar V and buttons, following the body
  {
    const vTop = chin + 0.05 * HH, vBot = chin + 0.42 * HH;
    p.poly([[tcx - 0.15 * W, vTop], [tcx + 0.15 * W, vTop], [tcx, vBot]], skin, 2.4 * u);
    p.stroke([[tcx - 0.15 * W, vTop], [tcx, vBot], [tcx + 0.15 * W, vTop]], 4.4 * u, FARMER.collar);
    for (let i = 0; i < 3; i++) p.dot(tcx, vBot + 0.10 * HH + i * 0.15 * HH, 2.3 * u, FARMER.button);
  }
  for (const a of arms) if (a.front) drawArm(a);
  if (R === "hoe") { const hd = arms[1].pts[2]; p.stroke([[hd[0] - 6 * u, hd[1] + 5 * u], [hd[0] + 6 * u, hd[1] - 3 * u]], 3 * u, skin); }

  // ---- neck, head, face ----
  {
    const nk = [[cx - 0.11 * W, chin + 0.06 * HH], [cx + 0.11 * W, chin + 0.06 * HH],
      [cx + 0.09 * W, hc + 0.80 * H.b], [cx - 0.09 * W, hc + 0.80 * H.b]];
    p.gradFill(nk, skin, FARMER.skinShade, light); p.inkRing(nk, ow * 0.8, thick);
    const hp = blobPts(cx, hc, { a: H.a, b: H.b, nTop: 2.2, nBot: 2.1, egg: 0.12, asym: 0, rot: 0, noise: 0.004, seed: seed + 4 });
    p.gradFill(hp, skin, FARMER.skinShade, light); p.inkRing(hp, ow, thick);
    p.ell(cx - facing * 0.92 * H.a, hc + 0.06 * H.b, 0.10 * H.a, 0.13 * H.b, skin, 2.6 * u);
    faceFront(p, cx, hc, W, expr, facing, look, lid, false, skin, moustache, false);
  }

  // ---- caping: wide conical straw hat ----
  if (HAT) {
    const ry = hc - 0.30 * H.b, rr = 1.62 * H.a, rr2 = 0.62 * H.a;
    const hx = cx + (typeof hatTilt === "number" ? hatTilt * 0.022 * W : 0);
    const under = [...ellPts(hx, ry + 6 * u, rr, rr * 0.30, 180, 360, 0, 40), [hx + rr, ry + 6 * u], [hx - rr, ry + 6 * u]];
    p.gradFill(under, FARMER.capingUnder, mul(FARMER.capingUnder, [0.7, 0.72, 0.78]), light);
    p.inkRing(under, ow * 1.1, thick);
    const top = [...ellPts(hx, ry, rr, rr * 0.30, 180, 360, 0, 40), [hx + rr2, ry - 0.34 * H.b], [hx - rr2, ry - 0.34 * H.b]];
    p.gradFill(top, FARMER.caping, FARMER.capingUnder, light); p.inkRing(top, ow * 1.1, thick);
    p.clip(top, () => {
      for (let i = -4; i <= 4; i++) p.stroke([[hx + i * 0.16 * rr, ry + 4 * u], [hx + i * 0.10 * rr, ry - 0.32 * H.b]], 1.6 * u, FARMER.capingLine);
      p.stroke(ellPts(hx, ry - 0.12 * H.b, 0.86 * rr, 0.14 * H.b, 200, 340, 0, 24), 1.6 * u, FARMER.capingLine);
    });
    p.dot(hx, ry - 0.35 * H.b, 5.5 * u, FARMER.capingTop);
    // caping cord: a small knot and two short tails at the brim edge
    {
      const kx = hx + 0.86 * H.a, ky = ry + 2 * u;
      p.stroke([[kx - 6 * u, ky - 2 * u], [kx + 6 * u, ky + 6 * u]], 2.4 * u, FARMER.capingLine);
      p.stroke([[kx + 2 * u, ky + 4 * u], [kx + 10 * u, ky + 16 * u]], 2.2 * u, FARMER.capingLine);
      p.dot(kx + 1 * u, ky + 3 * u, 3.4 * u, FARMER.capingLine);
    }
  }
};

/** a small bird for the sky: two arcs, wing flap 0..1 */
export const fxBird = (p, flap = 0) => {
  const y = 500 + 26 * flap;
  p.stroke([[180, y + 16], [248, y - 6], [300, y + 4]], 7, "#2b2b33");
  p.stroke([[300, y + 4], [352, y - 6], [420, y + 16]], 7, "#2b2b33");
};
