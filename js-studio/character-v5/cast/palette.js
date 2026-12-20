export const INK = '#291c30';

export const SKIN_TONES = [
  { id: 'fair_warm', base: '#fff5ea', shadow: '#edd1c0', blush: '#ffa894' },
  { id: 'ivory_peach', base: '#ffeedc', shadow: '#e8c4b0', blush: '#ff9c86' },
  { id: 'wheatish_light', base: '#f7dec3', shadow: '#dcbaa0', blush: '#f29078' },
  { id: 'wheatish_gold', base: '#edc9a3', shadow: '#cfa57f', blush: '#e6846d' },
  { id: 'caramel_warm', base: '#dfb186', shadow: '#bd8a60', blush: '#d6745e' },
  { id: 'bronze_rich', base: '#c99265', shadow: '#a36f48', blush: '#c06652' },
  { id: 'espresso_warm', base: '#ad764e', shadow: '#865434', blush: '#a85947' },
  { id: 'deep_cocoa', base: '#8e5a3c', shadow: '#6a3e26', blush: '#934d3f' },
];

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
export const smoother = (t) => {
  const x = clamp(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
export const beat = (f, a, b) => smooth((f - a) / Math.max(1e-5, b - a));

export function seededRng(seed = 164) {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

export function fillStroke(c, fill, strokeW = 0, strokeCol = INK) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (strokeW > 0) {
    c.strokeStyle = strokeCol;
    c.lineWidth = strokeW;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke();
  }
}

export function oval(c, x, y, rx, ry, fill, strokeW = 0, ang = 0, strokeCol = INK) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), ang, 0, Math.PI * 2);
  fillStroke(c, fill, strokeW, strokeCol);
}

export function rrect(c, x, y, w, h, r, fill, strokeW = 0, strokeCol = INK) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  fillStroke(c, fill, strokeW, strokeCol);
}

export function path2d(c, d, fill, strokeW = 0, strokeCol = INK) {
  const p = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (strokeW > 0) {
    c.strokeStyle = strokeCol;
    c.lineWidth = strokeW;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke(p);
  }
}

export function seg(c, x1, y1, x2, y2, w = 1.6, col = INK) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.stroke();
}

export function quadSeg(c, x1, y1, cx, cy, x2, y2, w = 1.6, col = INK) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo(cx, cy, x2, y2);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.stroke();
}

export function mixHex(hexA, hexB, t) {
  const k = clamp(t);
  const pa = parseInt(hexA.slice(1), 16);
  const pb = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((pa >> 16) & 255, (pb >> 16) & 255, k));
  const g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, k));
  const b = Math.round(lerp(pa & 255, pb & 255, k));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
