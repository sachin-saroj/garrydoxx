FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
FACE.worried = FACE.nervous;
FACE.rage = { eye: ["slit", "slit"], brow: [5, -4], mouth: "teeth" };
FACE.sad = { eye: ["lid", "lid"], brow: [-3, 3], mouth: "frown" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
  // Modern RicksClips-style cast outfits
  sheriff: { tunic: "#73634a", skin: "#f6d3b3", cap: "#6b4a2b", badge: "#f2c144", tie: "#3b2c1d", moustache: "#3a2518" },
  office_blue: { tunic: "#3f78b8", skin: "#f5d0ad", hair: "#2b211c", tie: "#c9362b", pocket: true },
  office_boss: { tunic: "#262b36", skin: "#f0c9a8", hair: "#787e8a", tie: "#d9322b", stout: true, brows: "#5e6470" },
  worker_hivis: { tunic: "#b8d638", skin: "#f5c9a0", cap: "#f0f2f5", stripe: "#e8eef2" },
  trucker: { tunic: "#1f8c8a", skin: "#f4ccb0", cap: "#d63b2f", beard: "#5c3b28" },
  scientist: { tunic: "#f2f4f8", skin: "#f3cfb0", hair: "#4a3525", pocket: true, glasses: true },
  doctor: { tunic: "#eff5f8", skin: "#e8be9c", hair: "#2b211c", stethoscope: true },
  hoodie: { tunic: "#3a66a8", skin: "#f5c9a0", hair: "#3d281c", hood: true },
  soldier_ww2: { tunic: "#4d5e3b", skin: "#f2c9a4", cap: "#3e4b2e", pocket: true },
  chef: { tunic: "#f7f7fa", skin: "#f4ccb0", cap: "#ffffff", moustache: "#2d1d14", stout: true },
  captain: { tunic: "#24437a", skin: "#f2c9a4", cap: "#1c2e54", badge: "#f2c144", beard: "#d8d6d0" },
  grandma: { tunic: "#6d345a", dress: "#6d345a", skin: "#f3d6c0", hair: "#d4d7de", glasses: true },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** front-facing + 3/4 character. opts: expr, blink, look, facing, profile (-1..1), talk (0..1), sx, sy, sit, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, profile = 0, talk = 0, sx = 1, sy = 1, sit = false,
    seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const effFacing = profile !== 0 ? clamp(profile, -1, 1) : facing;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, effFacing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = sit ? 0.88 : 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  const g = p.g; g.save();
  if (sx !== 1 || sy !== 1) { g.translate(cx, sole); g.scale(sx, sy); g.translate(-cx, -sole); }
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1) * (1 - 0.14 * Math.abs(effFacing)), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.08 * effFacing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 6 * u * effFacing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "point_up": return { pts: [s, [X(20), s[1] - 0.28 * HH], [X(26), s[1] - 0.72 * HH]], front: false, finger: true };
      case "shrug": return { pts: [s, [X(24), s[1] + 0.16 * HH], [X(46), s[1] - 0.08 * HH]], front: false };
      case "facepalm": return { pts: [s, [X(18), s[1] - 0.24 * HH], [cx + side * 8 * u, hc - 4 * u]], front: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.tie) p.poly([[tcx - 4 * u, chin + 4 * u], [tcx + 4 * u, chin + 4 * u], [tcx + 6 * u, torsoBot - 0.34 * HH], [tcx, torsoBot - 0.24 * HH], [tcx - 6 * u, torsoBot - 0.34 * HH]], O.tie, 1.4 * u);
      if (O.badge) { p.poly([[tcx + 14 * u, chin + 18 * u], [tcx + 22 * u, chin + 18 * u], [tcx + 18 * u, chin + 28 * u]], O.badge, 1.4 * u); }
      if (O.stripe) p.band([[tcx - 1.4 * T.a, torsoBot - 0.42 * HH], [tcx + 1.4 * T.a, torsoBot - 0.42 * HH]], O.stripe, 0.06 * HH, 1.2 * u);
      if (O.pocket) p.poly(rrect(tcx + 10 * u, chin + 16 * u, tcx + 26 * u, chin + 34 * u, 3 * u), mul(O.tunic, [0.85, 0.85, 0.9]), 1.3 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, effFacing, Math.abs(effFacing) > 0.72);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, effFacing, Math.abs(effFacing) > 0.72);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * effFacing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  faceFront(p, cx, hc, W, expr, effFacing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (Math.abs(effFacing) > 0.35) { // subtle 3/4 turned cartoon nose tick
    const dir = Math.sign(effFacing);
    p.stroke([[cx + dir * 24 * u, hc + 2 * u], [cx + dir * (28 + 6 * Math.abs(effFacing)) * u, hc + 8 * u], [cx + dir * 22 * u, hc + 10 * u]], 2.8 * u);
  }
  if (talk > 0.14 && expr !== "shock" && expr !== "laugh" && expr !== "rage") {
    const mx = cx + 8 * u * effFacing, my = hc + 22 * u;
    p.ell(mx, my, 12 * u, 6 * u, skin, 0);
    const ry = (3.2 + talk * 5.8) * u;
    p.ell(mx, my + 1.5 * u, (6.2 + talk * 3.2) * u, ry, MOUTH, 2.8 * u);
    if (O.beard || O.moustache) for (const s of [-1, 1]) {
      const mc = O.beard || O.moustache;
      taper(p, [mx + s * 1.5 * u, hc + 12.5 * u], [mx + s * (O.stout ? 19 : 15) * u, hc + (O.stout ? 10.5 : 15) * u], O.stout ? 5.5 * u : 4.5 * u, 1.6 * u, mc);
    }
  }
  if (O.brows) {
    const bx = cx + 7 * u * effFacing, by = hc - 20 * u;
    const bTilt = expr === "rage" || expr === "stern" ? -2.2 * u : expr === "nervous" || expr === "sad" ? 2.4 * u : -0.6 * u;
    for (const s of [-1, 1]) {
      const iPt = [bx + s * 6 * u, by - bTilt], oPt = [bx + s * 22 * u, by + bTilt];
      taper(p, iPt, oPt, 6.8 * u, 1.6 * u, O.brows);
    }
  }
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * effFacing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  if (O.glasses) {
    const gx = cx + 6 * u * effFacing, gy = hc - 4 * u;
    for (const s of [-1, 1]) p.ell(gx + s * 14 * u, gy, 11.5 * u, 9.5 * u, null, 3.4 * u, 0, 360, 0);
    p.stroke([[gx - 3 * u, gy], [gx + 3 * u, gy]], 3.2 * u, "#16161d");
  }
  if (opts.sweat) {
    const sx = cx + 32 * u, sy = hc - 24 * u;
    p.poly([[sx, sy - 10 * u], [sx + 7 * u, sy + 4 * u], [sx, sy + 10 * u], [sx - 7 * u, sy + 4 * u]], "#7dd8ff", 1.8 * u);
  }
  if (opts.tears) {
    for (const s of [-1, 1]) {
      p.poly([[cx + s * 18 * u, hc + 2 * u], [cx + s * 28 * u, hc + 10 * u], [cx + s * 24 * u, hc + 17 * u]], "#7dd8ff", 1.6 * u);
    }
  }
  if (opts.steam) {
    const ph = opts.steam === true ? 0 : opts.steam;
    for (const s of [-1, 1]) {
      const bx = cx + s * (H.a * 0.85 + 10 * u), by = hc - H.b * 1.28 - (ph % 1) * 18 * u;
      p.ell(bx, by, 14 * u, 11 * u, "#f6f7fb", 2.2 * u);
      p.ell(bx + s * 10 * u, by - 13 * u, 10 * u, 8 * u, "#ffffff", 1.8 * u);
    }
  }
  if (opts.prop) {
    const [hx, hy] = arms[1].pts[2];
    if (opts.prop === "phone") p.poly(rrect(hx - 6 * u, hy - 18 * u, hx + 8 * u, hy + 2 * u, 3 * u), "#262b38", 2 * u);
    else if (opts.prop === "coffee") { p.poly(rrect(hx - 7 * u, hy - 14 * u, hx + 7 * u, hy + 2 * u, 2 * u), "#f0e8d8", 2 * u); }
    else if (opts.prop === "cash") { p.poly(rrect(hx - 14 * u, hy - 10 * u, hx + 14 * u, hy + 6 * u, 2 * u), "#5eb857", 2 * u); }
    else if (opts.prop === "clipboard") { p.poly(rrect(hx - 12 * u, hy - 18 * u, hx + 12 * u, hy + 10 * u, 2 * u), "#c4945a", 2 * u); p.poly(rrect(hx - 8 * u, hy - 14 * u, hx + 8 * u, hy + 6 * u, 1 * u), "#ffffff", 1.2 * u); }
    else if (opts.prop === "axe") { p.stroke([[hx, hy + 20 * u], [hx + 6 * u, hy - 44 * u]], 4 * u, "#6e4726"); p.poly([[hx + 4 * u, hy - 44 * u], [hx + 24 * u, hy - 50 * u], [hx + 22 * u, hy - 28 * u], [hx + 4 * u, hy - 34 * u]], "#aeb8c2", 2 * u); }
    else if (opts.prop === "lantern") { p.stroke([[hx, hy], [hx, hy + 14 * u]], 2 * u, INK); p.poly(rrect(hx - 8 * u, hy + 14 * u, hx + 8 * u, hy + 34 * u, 3 * u), "#ffd566", 2 * u); }
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
  g.restore();
};

/** Garry the Deadpan Capybara (@garrydox Hero Mascot)! Outfits: hoodie | suit | labcoat | detective | zen | naked */
export const garryCapybara = (p, opts = {}) => {
  const {
    outfit = "hoodie", expr = "neutral", blink = 0, look = 0, facing = 0, talk = 0,
    sx = 1, sy = 1, L = "hang", R = "hang", tilt = 0, headTilt = 0, bob = 0, step = 0,
    yuzu = outfit === "zen", sunglasses = false, prop = null, sweat = false, tears = false,
    steam = false, earWiggle = 0, light = rad(-120),
  } = opts;
  const FUR = "#b97e4e", FUR_SH = "#89562e", BELLY = "#e6bc8e", NOSE = "#2d1a14", PAW = "#5c361d";
  const W = 250, HH = 216, u = W / 100, cx = 300, sole = 975;
  const lid = lidOf(blink), thick = thickAngle(light), ow = 4.6 * u;
  const torsoBot = sole - 0.86 * HH - bob * HH, chin = torsoBot - 1.05 * HH, hc = chin - 0.44 * HH, hipY = torsoBot - 0.1 * HH;
  const g = p.g; g.save();
  if (sx !== 1 || sy !== 1) { g.translate(cx, sole); g.scale(sx, sy); g.translate(-cx, -sole); }
  p.rot = null;

  // Stubby paws / hind feet
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 26 * (step ? 1 : 0);
    const hx = cx + side * 17 * u, fx = cx + side * 20 * u, fy = sole - 6 * u - up;
    p.stroke([[hx, hipY], [fx, fy]], 9.5 * u + 4, INK);
    p.stroke([[hx, hipY], [fx, fy]], 9.5 * u, PAW);
    p.ell(fx + side * 4 * u, fy, 11 * u, 6.5 * u, PAW, 3.8 * u);
  }

  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: 43 * u, b: 0.56 * (torsoBot - chin), nTop: 2.1, nBot: 2.8, egg: 0.24, asym: 0.05 * facing, rot: 0, noise: 0.008, seed: 11 };
  const tcx = cx + 4 * u * facing, tcy = torsoBot - T.b + 4 * u, tp = blobPts(tcx, tcy, T);

  const OUTFIT_COLORS = {
    hoodie: { main: "#1f8f8b", hi: "#f2b938" },
    suit: { main: "#272d3b", tie: "#d93829" },
    labcoat: { main: "#f2f5f9", hi: "#3b76c4" },
    detective: { main: "#c49b62", hi: "#78532a" },
    zen: { main: FUR },
    naked: { main: FUR },
  };
  const OC = OUTFIT_COLORS[outfit] || OUTFIT_COLORS.hoodie;

  const arm = (side, pose) => {
    const s = [tcx + side * 0.8 * T.a, chin + 0.14 * HH], X = (k) => tcx + side * (T.a * 1.04 + k * u);
    switch (pose) {
      case "point": return { pts: [s, [X(22), s[1] - 2 * u], [X(46), s[1] - 10 * u]], front: false };
      case "shrug": return { pts: [s, [X(20), s[1] + 10 * u], [X(38), s[1] - 8 * u]], front: false };
      case "up": return { pts: [s, [X(12), s[1] - 24 * u], [X(16), s[1] - 58 * u]], front: false };
      case "wave": return { pts: [s, [X(14), s[1] - 18 * u], [X(24 + 8 * Math.sin(opts.wv || 0)), s[1] - 48 * u]], front: false };
      case "hip": return { pts: [s, [X(18), s[1] + 22 * u], [tcx + side * T.a * 0.9, torsoBot - 18 * u]], front: false };
      case "coffee": case "phone": return { pts: [s, [X(16), s[1] + 18 * u], [tcx + side * 14 * u, s[1] + 8 * u]], front: true };
      case "thumb": return { pts: [s, [X(16), s[1] + 8 * u], [X(36), s[1] - 10 * u]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 34 * u], [X(2), torsoBot - 6 * u]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const pawCol = outfit === "naked" || outfit === "zen" ? FUR : OC.main;
  const drawPawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 8 * u + 4, INK);
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 8 * u, pawCol);
    const [hx, hy] = a.pts[2];
    p.ell(hx, hy, 7.5 * u, 6.5 * u, PAW, 3.6 * u);
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 4 * u, hy - 10 * u]], 2.6 * u);
  };
  for (const a of arms) if (!a.front) drawPawArm(a);

  // Body & Outfit details
  p.gradFill(tp, OC.main, mul(OC.main, SH_CLOTH), light);
  p.clip(tp, () => {
    if (outfit === "naked" || outfit === "zen") {
      p.ell(tcx + 3 * u * facing, tcy + 10 * u, T.a * 0.58, T.b * 0.72, BELLY, 0);
    } else if (outfit === "hoodie") {
      p.stroke([[tcx - 6 * u, chin + 8 * u], [tcx - 6 * u, chin + 34 * u]], 2.4 * u, OC.hi);
      p.stroke([[tcx + 6 * u, chin + 8 * u], [tcx + 6 * u, chin + 34 * u]], 2.4 * u, OC.hi);
      p.poly(rrect(tcx - 20 * u, torsoBot - 36 * u, tcx + 20 * u, torsoBot - 12 * u, 6 * u), mul(OC.main, [0.78, 0.8, 0.85]), 2.2 * u);
    } else if (outfit === "suit") {
      p.poly([[tcx - 10 * u, chin], [tcx + 10 * u, chin], [tcx, chin + 34 * u]], "#ffffff", 2 * u);
      p.poly([[tcx - 4 * u, chin + 4 * u], [tcx + 4 * u, chin + 4 * u], [tcx + 5 * u, torsoBot - 24 * u], [tcx, torsoBot - 14 * u], [tcx - 5 * u, torsoBot - 24 * u]], OC.tie, 1.6 * u);
    } else if (outfit === "labcoat" || outfit === "detective") {
      p.stroke([[tcx, chin], [tcx, torsoBot]], 2.5 * u, INK);
      p.poly(rrect(tcx + 10 * u, chin + 14 * u, tcx + 24 * u, chin + 30 * u, 2 * u), mul(OC.main, [0.88, 0.88, 0.92]), 1.6 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  for (const a of arms) if (a.front) drawPawArm(a);

  // Iconic flat-crowned boxy Capybara Loaf Head + low tucked ears + chill deadpan eyes
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  const H = { a: 55 * u, b: 40 * u, nTop: 3.1, nBot: 2.5, egg: 0.16, asym: 0.06 * facing, rot: 0, noise: 0.004, seed: 22 };
  const hp = blobPts(cx + 3 * u * facing, hc, H);

  // Small low-set rounded Capybara ears tucked on temples (not big bear ears)
  for (const s of [-1, 1]) {
    const ex = cx + s * 41 * u + 3 * u * facing, ey = hc - 29 * u + Math.sin(earWiggle + s) * 2.5 * u;
    p.ell(ex, ey, 8.5 * u, 9.5 * u, FUR_SH, 3.6 * u, 0, 360, s * 28);
    p.ell(ex, ey + 1.5 * u, 4 * u, 5 * u, "#4f2c1a", 0, 0, 360, s * 28);
  }
  p.shadedFill(hp, FUR, FUR_SH, light, H.a, 0.36);
  p.inkRing(hp, ow, thick);

  // Broad flat capybara muzzle + clean chocolate nose + high-set chill eyes
  const fx = cx + 8 * u * facing, ny = hc + 7 * u;
  p.ell(fx, ny + 4 * u, 21 * u, 16 * u, mix(FUR, BELLY, 0.28), 2.5 * u);
  p.poly([
    [fx - 10 * u, ny - 5 * u],
    [fx + 10 * u, ny - 5 * u],
    [fx + 7 * u, ny + 5 * u],
    [fx, ny + 8 * u],
    [fx - 7 * u, ny + 5 * u],
  ], NOSE, 2.3 * u);
  for (const s of [-1, 1]) p.ell(fx + s * 3.8 * u, ny + 1 * u, 1.8 * u, 2.6 * u, "#120907", 0);

  // Iconic Deadpan Eyes
  const ey = hc - 13 * u, ex = 22 * u;
  if (sunglasses) {
    for (const s of [-1, 1]) {
      p.poly(rrect(fx + s * ex - 13 * u, ey - 7 * u, fx + s * ex + 13 * u, ey + 9 * u, 4 * u), "#141822", 2.8 * u);
      p.stroke([[fx + s * ex - 7 * u, ey - 3 * u], [fx + s * ex - 1 * u, ey + 4 * u]], 2.2 * u, "#ffffff88");
    }
    p.stroke([[fx - 9 * u, ey - 2 * u], [fx + 9 * u, ey - 2 * u]], 3.2 * u, INK);
  } else {
    for (const s of [-1, 1]) {
      const x = fx + s * ex;
      if (lid >= 1 || expr === "zen") {
        p.stroke([[x - 10 * u, ey + 1 * u], [x + 10 * u, ey + 1 * u]], 4 * u, INK);
      } else if (expr === "shock") {
        p.ell(x, ey, 10.5 * u, 10.5 * u, WHITE, 2.8 * u);
        p.dot(x + look * 3 * u, ey, 3.2 * u, INK);
      } else if (expr === "happy" || expr === "grin") {
        p.arc(x, ey + 4 * u, 9 * u, 6 * u, 200, 340, 3.8 * u);
      } else {
        // Signature chill half-lidded capybara eye: flat upper lid + dark iris
        p.ell(x, ey + 2 * u, 8.5 * u, 6.2 * u, WHITE, 2.4 * u);
        p.dot(x + look * 2.5 * u, ey + 2.5 * u, 4.2 * u, INK);
        p.poly([[x - 10.5 * u, ey - 6 * u], [x + 10.5 * u, ey - 6 * u], [x + 10.5 * u, ey + 1 * u], [x - 10.5 * u, ey + 1 * u]], FUR, 0);
        const tiltB = expr === "stern" || expr === "rage" ? s * 3.5 * u : 0;
        p.stroke([[x - 11 * u, ey + 0.5 * u - tiltB], [x + 11 * u, ey + 0.5 * u + tiltB]], 4.2 * u, INK);
      }
    }
  }

  // Talking / chewing mouth under snout
  const my = ny + 17 * u;
  p.stroke([[fx, ny + 9 * u], [fx, my]], 2.6 * u, INK);
  if (expr === "shock") {
    p.ell(fx, my + 4 * u, 8 * u, 10 * u, MOUTH, 2.8 * u);
  } else if (talk > 0.14) {
    p.ell(fx, my + 4 * u, (6 + talk * 3.5) * u, (3 + talk * 6) * u, MOUTH, 2.6 * u);
  } else {
    for (const s of [-1, 1]) p.stroke([[fx, my], [fx + s * 9 * u, my + (expr === "grin" ? -3 : 2) * u]], 3.2 * u, INK);
  }

  // Optional iconic Yuzu orange balancing on top of Garry's flat head!
  if (yuzu) {
    const yx = cx + 2 * u * facing, yy = hc - H.b - 13 * u;
    p.ell(yx, yy, 14 * u, 12.5 * u, "#f59e2d", 3 * u);
    p.ell(yx - 4 * u, yy - 4 * u, 4 * u, 3 * u, "#ffd678", 0);
    p.poly([[yx, yy - 11 * u], [yx + 10 * u, yy - 17 * u], [yx + 4 * u, yy - 8 * u]], "#479e3b", 2 * u);
  }

  if (sweat) p.ell(cx + 46 * u, hc - 22 * u, 4 * u, 6.5 * u, "#7dd8ff", 2 * u);
  if (tears) for (const s of [-1, 1]) p.ell(fx + s * (ex + 5 * u), ey + 14 * u, 3 * u, 5 * u, "#7dd8ff", 1.8 * u);
  if (steam) for (const s of [-1, 1]) p.ell(cx + s * 46 * u, hc - 44 * u, 12 * u, 9 * u, "#ffffff", 2 * u);

  if (prop) {
    const [hx, hy] = arms[1].pts[2];
    if (prop === "coffee") { p.poly(rrect(hx - 7 * u, hy - 14 * u, hx + 7 * u, hy + 2 * u, 2 * u), "#f5eee0", 2.2 * u); p.poly(rrect(hx - 8 * u, hy - 16 * u, hx + 8 * u, hy - 12 * u, 1 * u), "#4a3222", 1.6 * u); }
    else if (prop === "phone") { p.poly(rrect(hx - 6 * u, hy - 18 * u, hx + 8 * u, hy + 2 * u, 3 * u), "#232836", 2.2 * u); p.poly(rrect(hx - 4 * u, hy - 15 * u, hx + 6 * u, hy - 1 * u, 1 * u), "#7ecbff", 0); }
    else if (prop === "cash") p.poly(rrect(hx - 14 * u, hy - 10 * u, hx + 14 * u, hy + 6 * u, 2 * u), "#58b853", 2.2 * u);
    else if (prop === "clipboard") p.poly(rrect(hx - 12 * u, hy - 18 * u, hx + 12 * u, hy + 10 * u, 2 * u), "#c4945a", 2.2 * u);
    else if (prop === "glass") { p.ell(hx + 10 * u, hy - 16 * u, 12 * u, 12 * u, "#bce6ff", 3 * u); p.stroke([[hx, hy], [hx + 3 * u, hy - 7 * u]], 3.2 * u, INK); }
  }
  p.rot = null;
  g.restore();
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };
