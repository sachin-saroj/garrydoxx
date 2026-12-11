// Shared per-story character customization helpers (modern outfits, hairstyles, skin tones & face details).
// Used by both chars/charparts.ts (lite) and chars_full/charparts.ts (full) without breaking legacy 1-21 casts.
export type G = CanvasRenderingContext2D;
export type Pt = [number, number];

export type ExtraHairStyle = 'messy' | 'spiky' | 'fade' | 'ponytail' | 'turban';
export type ExtraOutfit = 'hoodie' | 'blazer' | 'kurta' | 'tshirt' | 'pilot' | 'doctor';
export type GlassesStyle = 'round' | 'rect' | 'shades';

export interface CustomLookFields {
  skinFace?: string;
  glassesStyle?: GlassesStyle;
  eyebags?: boolean;
  stubble?: boolean;
  earbuds?: boolean;
  lanyard?: boolean;
}

export interface DrawOps {
  ink: string;
  out: number;
  inkS: (g: G, w?: number, col?: string) => void;
  fillInk: (g: G, col: string, w?: number) => void;
  ell: (g: G, x: number, y: number, rx: number, ry: number, rot?: number) => void;
  brush: (g: G, p0: Pt, c: Pt, p1: Pt, w0: number, wm: number, w1: number, col?: string) => void;
}

export function variantSuffix(variant?: string, custom?: Record<string, unknown>): string {
  if (variant) return '#' + variant;
  if (!custom) return '';
  const keys = Object.keys(custom).sort();
  if (!keys.length) return '';
  return '#' + keys.map((k) => `${k}=${String(custom[k])}`).join(',');
}

/** Paint modern story-specific outfits inside the clipped torso sack (y: top..bot). Returns true if handled. */
export function drawModernOutfit(
  g: G,
  outfit: string,
  L: {main: string; second: string; accent: string; pants?: string; lanyard?: boolean},
  view: 'front' | 'side' | 'back',
  top: number,
  bot: number,
  ops: DrawOps,
): boolean {
  const side = view === 'side', back = view === 'back', thin = 0.0075;
  const lineP = (pts: Pt[], w = thin, col = ops.ink) => {
    g.beginPath();
    g.moveTo(...pts[0]);
    for (const p of pts.slice(1)) g.lineTo(...p);
    g.lineWidth = w;
    g.strokeStyle = col;
    g.stroke();
  };
  const band = (y0: number, y1: number, col: string) => {
    g.fillStyle = col;
    g.fillRect(-0.5, y0, 1, y1 - y0);
    lineP([[-0.5, y0], [0.5, y0]]);
  };

  if (outfit === 'hoodie') {
    band(bot - 0.085, bot + 0.1, L.pants ?? '#263042');
    // Waistband ribbing
    g.fillStyle = 'rgba(0,0,0,0.14)';
    g.fillRect(-0.5, bot - 0.125, 1, 0.04);
    lineP([[-0.5, bot - 0.125], [0.5, bot - 0.125]], 0.0055);
    // Kangaroo pocket
    if (!back) {
      const px = side ? 0.07 : 0, pw = side ? 0.1 : 0.135;
      g.beginPath();
      g.moveTo(px - pw, -0.15);
      g.lineTo(px + pw, -0.15);
      g.lineTo(px + pw * 1.15, -0.02);
      g.lineTo(px - pw * 1.15, -0.02);
      g.closePath();
      g.fillStyle = 'rgba(0,0,0,0.09)';
      g.fill();
      ops.inkS(g, 0.006);
    }
    // Hood cowl at neckline
    g.beginPath();
    if (back) {
      g.moveTo(-0.16, top + 0.01);
      g.quadraticCurveTo(0, top + 0.14, 0.16, top + 0.01);
      g.lineTo(0.19, top + 0.09);
      g.quadraticCurveTo(0, top + 0.21, -0.19, top + 0.09);
      g.closePath();
    } else {
      const cx = side ? 0.075 : 0;
      g.ellipse(cx, top + 0.035, side ? 0.08 : 0.11, 0.045, 0, 0, Math.PI);
    }
    ops.fillInk(g, L.second, thin);
    // Drawstrings
    if (!back) {
      const cx = side ? 0.09 : 0;
      for (const dx of side ? [0.02] : [-0.035, 0.035]) {
        lineP([[cx + dx, top + 0.055], [cx + dx * 0.9, top + 0.17]], 0.0085, '#f4efe6');
        g.beginPath();
        g.arc(cx + dx * 0.9, top + 0.175, 0.007, 0, 7);
        ops.fillInk(g, L.accent, 0.004);
      }
    }
    return true;
  }

  if (outfit === 'blazer') {
    band(bot - 0.085, bot + 0.1, L.pants ?? '#262b38');
    if (!back) {
      const cx = side ? 0.075 : 0, vw = side ? 0.045 : 0.075;
      // Inner crew tee
      g.beginPath();
      g.moveTo(cx - vw, top + 0.01);
      g.lineTo(cx + vw + (side ? 0.05 : 0), top + 0.01);
      g.lineTo(cx + (side ? 0.02 : 0), bot - 0.085);
      g.lineTo(cx - (side ? 0.02 : vw * 0.4), bot - 0.085);
      g.closePath();
      ops.fillInk(g, L.second, thin);
      // Clean notch lapels
      lineP([[cx - vw, top + 0.015], [cx - vw * 0.6, top + 0.19]], thin);
      if (!side) lineP([[cx + vw, top + 0.015], [cx + vw * 0.6, top + 0.19]], thin);
    }
    // Optional office ID lanyard
    if (L.lanyard && !back) {
      const lx = side ? 0.085 : 0.04;
      lineP([[lx - 0.04, top], [lx, top + 0.18]], 0.007, L.accent);
      if (!side) lineP([[lx + 0.04, top], [lx, top + 0.18]], 0.007, L.accent);
      g.beginPath();
      g.rect(lx - 0.022, top + 0.18, 0.044, 0.058);
      ops.fillInk(g, '#f8fafc', 0.005);
      g.fillStyle = L.accent;
      g.fillRect(lx - 0.018, top + 0.185, 0.036, 0.014);
    }
    return true;
  }

  if (outfit === 'tshirt') {
    band(bot - 0.085, bot + 0.1, L.pants ?? '#334866');
    // Crew-neck collar trim
    if (!back) {
      const cx = side ? 0.075 : 0;
      g.beginPath();
      g.ellipse(cx, top + 0.01, side ? 0.06 : 0.085, 0.034, 0, 0, Math.PI);
      ops.fillInk(g, L.second, thin);
      // Chest stripe
      g.fillStyle = L.accent;
      g.fillRect(-0.5, top + 0.15, 1, 0.045);
      lineP([[-0.5, top + 0.15], [0.5, top + 0.15]], 0.005);
      lineP([[-0.5, top + 0.195], [0.5, top + 0.195]], 0.005);
    }
    return true;
  }

  if (outfit === 'kurta') {
    band(bot - 0.055, bot + 0.1, L.pants ?? '#f4efe6');
    if (!back) {
      const cx = side ? 0.085 : 0;
      // Mandarin collar + placket
      g.beginPath();
      g.rect(cx - 0.065, top, 0.13, 0.035);
      ops.fillInk(g, L.second, 0.006);
      g.beginPath();
      g.rect(cx - 0.018, top + 0.035, 0.036, 0.18);
      ops.fillInk(g, L.second, 0.006);
      for (const y of [top + 0.07, top + 0.12, top + 0.17]) {
        g.beginPath();
        g.arc(cx, y, 0.008, 0, 7);
        ops.fillInk(g, L.accent, 0.004);
      }
    }
    return true;
  }

  if (outfit === 'pilot' || outfit === 'doctor') {
    band(bot - 0.085, bot + 0.1, L.pants ?? '#232c3d');
    if (!back) {
      const cx = side ? 0.075 : 0, vw = side ? 0.04 : 0.07;
      g.beginPath();
      g.moveTo(cx - vw, top + 0.015);
      g.lineTo(cx, top + 0.18);
      g.lineTo(cx + vw + (side ? 0.05 : 0), top + 0.015);
      g.closePath();
      ops.fillInk(g, L.second, thin);
      if (outfit === 'pilot') {
        // Epaulettes + gold wing badge
        for (const sx of side ? [0.0] : [-0.14, 0.14]) {
          g.beginPath();
          g.rect(sx - 0.035, top + 0.015, 0.07, 0.032);
          ops.fillInk(g, '#182030', 0.005);
          lineP([[sx - 0.025, top + 0.031], [sx + 0.025, top + 0.031]], 0.005, '#ffd24d');
        }
        if (!side) {
          g.beginPath();
          g.rect(-0.11, top + 0.11, 0.055, 0.02);
          ops.fillInk(g, '#ffd24d', 0.004);
        }
      } else {
        // Doctor stethoscope tube around collar
        g.beginPath();
        g.moveTo(cx - 0.07, top + 0.02);
        g.quadraticCurveTo(cx, top + 0.24, cx + 0.07, top + 0.02);
        g.lineWidth = 0.016;
        g.strokeStyle = '#252e3a';
        g.stroke();
        g.beginPath();
        g.arc(cx + 0.055, top + 0.16, 0.018, 0, 7);
        ops.fillInk(g, '#cbd5e1', 0.005);
      }
    }
    return true;
  }

  return false;
}

/** Paint modern hairstyles when hairStyle is one of ExtraHairStyle. Returns true if handled. */
export function drawModernHair(
  g: G,
  hairStyle: string,
  hairCol: string,
  accentCol: string,
  rx: number,
  ry: number,
  view: 'front' | 'side' | 'back',
  ops: DrawOps,
): boolean {
  if (!['messy', 'spiky', 'fade', 'ponytail', 'turban'].includes(hairStyle)) return false;

  if (hairStyle === 'turban') {
    const P = () => {
      g.moveTo(-rx * 1.06, -ry * 0.25);
      g.bezierCurveTo(-rx * 1.2, -ry * 0.9, -rx * 0.6, -ry * 1.32, 0, -ry * 1.3);
      g.bezierCurveTo(rx * 0.6, -ry * 1.32, rx * 1.2, -ry * 0.9, rx * 1.06, -ry * 0.25);
      g.quadraticCurveTo(0, -ry * 0.58, -rx * 1.06, -ry * 0.25);
      g.closePath();
    };
    g.beginPath();
    P();
    ops.fillInk(g, accentCol || hairCol, ops.out);
    g.beginPath();
    g.moveTo(-rx * 0.78, -ry * 0.52);
    g.quadraticCurveTo(0, -ry * 0.96, rx * 0.78, -ry * 0.52);
    g.lineWidth = 0.008;
    g.strokeStyle = 'rgba(0,0,0,0.35)';
    g.stroke();
    return true;
  }

  if (hairStyle === 'ponytail' && view !== 'front') {
    const px = view === 'side' ? -rx * 0.95 : 0;
    const py = -ry * 0.25;
    g.beginPath();
    g.moveTo(px, py);
    g.quadraticCurveTo(px - 0.13, py + 0.08, px - 0.08, py + 0.26);
    g.quadraticCurveTo(px + 0.02, py + 0.16, px + 0.03, py + 0.02);
    g.closePath();
    ops.fillInk(g, hairCol, ops.out);
  }

  if (view === 'back') {
    const lo = hairStyle === 'fade' ? 0.15 : 0.35;
    g.beginPath();
    g.moveTo(-rx * 1.0, ry * lo);
    g.ellipse(0, -ry * 0.06, rx * 1.04, ry * 1.0, 0, Math.PI * 0.97, Math.PI * 2.03);
    g.quadraticCurveTo(0, ry * (lo + 0.18), -rx * 1.0, ry * lo);
    g.closePath();
    ops.fillInk(g, hairCol, ops.out);
    return true;
  }

  if (view === 'side') {
    g.beginPath();
    g.moveTo(rx * 0.52, -ry * 0.85);
    g.quadraticCurveTo(0, -ry * 0.45, -rx * 0.3, -ry * 0.1);
    g.lineTo(-rx * 0.78, ry * 0.45);
    g.quadraticCurveTo(-rx * 1.05, ry * 0.2, -rx * 1.06, -ry * 0.05);
    g.ellipse(0, -ry * 0.05, rx * 1.06, ry * 1.04, 0, Math.PI, Math.PI * 1.75);
    if (hairStyle === 'spiky' || hairStyle === 'messy') {
      g.lineTo(rx * 0.95, -ry * 0.76);
      g.lineTo(rx * 0.74, -ry * 0.96);
    }
    g.closePath();
    ops.fillInk(g, hairCol, ops.out);
    return true;
  }

  // Front view crown + stylised bangs
  g.beginPath();
  g.moveTo(-rx * 1.02, -ry * 0.02);
  g.ellipse(0, -ry * 0.08, rx * 1.04, ry * 1.04, 0, Math.PI, Math.PI * 2);
  if (hairStyle === 'spiky') {
    g.lineTo(rx * 0.86, -ry * 0.34);
    g.lineTo(rx * 0.56, -ry * 0.62);
    g.lineTo(rx * 0.25, -ry * 0.42);
    g.lineTo(0, -ry * 0.72);
    g.lineTo(-rx * 0.28, -ry * 0.44);
    g.lineTo(-rx * 0.64, -ry * 0.66);
    g.lineTo(-rx * 0.88, -ry * 0.32);
  } else if (hairStyle === 'messy') {
    g.lineTo(rx * 0.95, -ry * 0.22);
    g.quadraticCurveTo(rx * 0.55, -ry * 0.28, rx * 0.28, -ry * 0.54);
    g.lineTo(rx * 0.05, -ry * 0.38);
    g.lineTo(-rx * 0.22, -ry * 0.58);
    g.quadraticCurveTo(-rx * 0.62, -ry * 0.35, -rx * 0.95, -ry * 0.2);
  } else if (hairStyle === 'fade') {
    g.lineTo(rx * 0.96, -ry * 0.42);
    g.quadraticCurveTo(0, -ry * 0.56, -rx * 0.96, -ry * 0.42);
  } else {
    g.lineTo(rx * 0.96, -ry * 0.28);
    g.quadraticCurveTo(0, -ry * 0.68, -rx * 0.96, -ry * 0.28);
  }
  g.closePath();
  ops.fillInk(g, hairCol, ops.out);

  if (hairStyle === 'messy' || hairStyle === 'spiky') {
    for (const [x0, cx, x1, y1] of [
      [-rx * 0.35, -rx * 0.1, rx * 0.2, -ry * 1.07],
      [rx * 0.12, rx * 0.38, rx * 0.58, -ry * 1.04],
    ]) {
      ops.brush(g, [x0, -ry * 0.94], [cx, y1], [x1, -ry * 0.82], 0.004, 0.011, 0.002, hairCol);
    }
  }
  return true;
}

/** Extra facial accessories: rectangular glasses, sunglasses, under-eye bags, light stubble, earbuds. */
export function drawCustomFaceAcc(
  g: G,
  L: CustomLookFields & {glasses?: boolean; hair?: string},
  exHalf: number,
  ops: DrawOps,
): void {
  if (L.eyebags) {
    g.lineWidth = 0.006;
    g.strokeStyle = 'rgba(72, 56, 86, 0.52)';
    for (const s of [-1, 1]) {
      g.beginPath();
      g.arc(s * exHalf, 0.022, 0.031, Math.PI * 0.15, Math.PI * 0.85);
      g.stroke();
    }
  }
  if (L.stubble) {
    g.fillStyle = 'rgba(42, 34, 38, 0.14)';
    g.beginPath();
    g.ellipse(0, 0.125, 0.095, 0.058, 0, 0, Math.PI);
    g.fill();
  }
  if (L.earbuds) {
    for (const s of [-1, 1]) {
      g.beginPath();
      ops.ell(g, s * 0.185, 0.045, 0.014, 0.022);
      ops.fillInk(g, '#f8fafc', 0.005);
    }
  }
  if (L.glasses && (L.glassesStyle === 'rect' || L.glassesStyle === 'shades')) {
    const shade = L.glassesStyle === 'shades';
    for (const s of [-1, 1]) {
      const rx = s * exHalf - 0.044;
      g.beginPath();
      g.rect(rx, -0.024, 0.088, 0.056);
      g.fillStyle = shade ? 'rgba(20, 24, 36, 0.86)' : 'rgba(255, 255, 255, 0.14)';
      g.fill();
      g.lineWidth = 0.0105;
      g.strokeStyle = ops.ink;
      g.stroke();
    }
    g.beginPath();
    g.moveTo(-exHalf + 0.044, -0.002);
    g.lineTo(exHalf - 0.044, -0.002);
    g.lineWidth = 0.009;
    g.strokeStyle = ops.ink;
    g.stroke();
  }
}
