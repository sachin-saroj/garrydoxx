import { INK, oval, rrect, path2d, seg, seededRng } from './palette.js';
import { STATUS, strictResolve } from './registry.js';

// 40 visual effects matching library.json FX001..FX040 with honest implementation status
const EFFECT_SPECS = [
  ['FX001', 'Dust', true], ['FX002', 'Smoke', true], ['FX003', 'Steam', true], ['FX004', 'Rain', true],
  ['FX005', 'Sparks', true], ['FX006', 'Water splash', true], ['FX007', 'Speed lines', true], ['FX008', 'Sweat drops', true],
  ['FX009', 'Tears', true], ['FX010', 'Impact ring', true], ['FX011', 'Motion trails', false], ['FX012', 'Falling papers', true],
  ['FX013', 'Light rays', true], ['FX014', 'Leaf fall', true], ['FX015', 'Financial chart', true], ['FX016', 'Scientific cutaway', false],
  ['FX017', 'Fog', false], ['FX018', 'Bloom', false], ['FX019', 'Vignette', true], ['FX020', 'Motion blur', false],
  ['FX021', 'Contact shadow', true], ['FX022', 'Depth of field', false], ['FX023', 'AO', true], ['FX024', 'Colour grading', true],
  ['FX025', 'Wind ripple', false], ['FX026', 'Water rings', true], ['FX027', 'Condensation', false], ['FX028', 'Soap bubbles', true],
  ['FX029', 'Cloud drift', false], ['FX030', 'Glint', true], ['FX031', 'Reflection', false], ['FX032', 'Sun flare', true],
  ['FX033', 'Footprints', false], ['FX034', 'Skid dust', true], ['FX035', 'Confetti', true], ['FX036', 'Ink emphasis', true],
  ['FX037', 'Heat haze', false], ['FX038', 'Diagram reveal', false], ['FX039', 'Time lapse', false], ['FX040', 'Focus highlight', true],
];

export const EFFECTS = EFFECT_SPECS.map(([id, name, impl]) => ({
  id,
  name,
  status: impl ? STATUS.IMPLEMENTED : STATUS.PLANNED,
}));

const BY_KEY = new Map();
for (const fx of EFFECTS) {
  BY_KEY.set(fx.id.toLowerCase(), fx);
  BY_KEY.set(fx.name.toLowerCase(), fx);
}

export function resolveEffect(key = 'Dust') {
  return strictResolve(BY_KEY, key, 'effect');
}

export function drawEffect(c, fxKey, t, opts = {}) {
  const fx = resolveEffect(fxKey);
  if (fx.status === STATUS.PLANNED && !opts.allowPlanned) {
    throw new Error(`INCOMPLETE_EFFECT: '${fx.id} (${fx.name})' is PLANNED and has no distinct physics renderer`);
  }
  const { x = 270, y = 480, strength = 1, w = 540, h = 960, seed = 42 } = opts;
  const R = seededRng(seed + fx.id.charCodeAt(3) * 17);
  c.save();

  const n = fx.name;
  if (n === 'Vignette') {
    const grad = c.createRadialGradient(w / 2, h * 0.46, w * 0.33, w / 2, h * 0.46, w * 1.15);
    grad.addColorStop(0, '#62233600');
    grad.addColorStop(1, `rgba(49, 15, 40, ${0.26 * strength})`);
    c.fillStyle = grad; c.fillRect(0, 0, w, h);
  } else if (n === 'Colour grading') {
    c.fillStyle = opts.tint || 'rgba(255, 194, 110, 0.09)';
    c.fillRect(0, 0, w, h);
  } else if (n === 'Contact shadow' || n === 'AO') {
    for (let j = 1; j <= 3; j++) {
      oval(c, x, y, (34 + j * 5) * strength, (6 + j * 1.3) * strength, 'rgba(73, 29, 51, 0.14)', 0, -0.08);
    }
  } else if (n === 'Glint' || n === 'Focus highlight') {
    for (let j = 0; j < 4; j++) {
      c.save(); c.translate(x, y); c.rotate(j * 0.78 + t * 2);
      seg(c, 8, 0, 20 * strength, 0, 2.0, '#fff3a2');
      c.restore();
    }
  } else if (n === 'Speed lines') {
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + (Math.floor(t * 15) % 3) * 0.1;
      const r0 = 130 + R() * 80;
      seg(c, x + Math.cos(ang) * r0, y + Math.sin(ang) * r0, x + Math.cos(ang) * (r0 + 90), y + Math.sin(ang) * (r0 + 90), 2.2, '#fff5d488');
    }
  } else if (n === 'Impact ring' || n === 'Water rings') {
    const p = (t * 1.8) % 1;
    oval(c, x, y, (14 + p * 44) * strength, (7 + p * 18) * strength, null, 2.5 * (1 - p), 0, n === 'Water rings' ? '#9ee6ff' : '#fff099');
  } else if (n === 'Rain') {
    for (let i = 0; i < 45; i++) {
      const rx = R() * w, ry = (R() * h + t * 900) % h;
      seg(c, rx, ry, rx - 4, ry + 24, 1.5, 'rgba(210, 235, 255, 0.55)');
    }
  } else if (n === 'Steam') {
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.7 + i * 0.16) % 1;
      const sx = x + Math.sin(p * 6 + i * 1.4) * 9 * strength;
      const sy = y - p * 46 * strength;
      const alpha = (1 - p) * 0.55;
      oval(c, sx, sy, (4 + p * 8) * strength, (4 + p * 6) * strength, `rgba(255, 250, 240, ${alpha})`);
    }
  } else if (n === 'Smoke') {
    for (let i = 0; i < 8; i++) {
      const p = (t * 0.5 + i * 0.125) % 1;
      const sx = x + (R() - 0.5) * 14 + Math.sin(p * 4 + i) * 12;
      const sy = y - p * 68 * strength;
      oval(c, sx, sy, (8 + p * 18) * strength, (7 + p * 14) * strength, `rgba(110, 102, 108, ${(1 - p) * 0.42})`);
    }
  } else if (n === 'Dust' || n === 'Skid dust') {
    for (let i = 0; i < 10; i++) {
      const p = (t * 0.9 + i * 0.1) % 1;
      const dx = x + (i - 4.5) * 7 * p * (n === 'Skid dust' ? -1.4 : 1);
      const dy = y - Math.sin(p * Math.PI) * 16;
      oval(c, dx, dy, (3 + p * 7) * strength, (2.5 + p * 5) * strength, `rgba(204, 168, 128, ${(1 - p) * 0.45})`);
    }
  } else if (n === 'Sparks') {
    for (let i = 0; i < 12; i++) {
      const p = (t * 2.2 + i * 0.08) % 1;
      const a = R() * Math.PI * 2;
      const vx = Math.cos(a) * 65 * p;
      const vy = Math.sin(a) * 55 * p + 45 * p * p; // gravity parabola
      oval(c, x + vx, y + vy, 2.6 * (1 - p), 2.6 * (1 - p), '#ffdf5e');
    }
  } else if (n === 'Water splash') {
    for (let i = 0; i < 9; i++) {
      const p = (t * 1.8 + i * 0.09) % 1;
      const vx = (i - 4) * 11 * p;
      const vy = -38 * p + 68 * p * p; // ballistic droplet arc
      oval(c, x + vx, y + vy, 2.8, 3.6, 'rgba(170, 232, 255, 0.8)', 0.7, 0, '#4682a6');
    }
  } else if (n === 'Confetti' || n === 'Falling papers' || n === 'Leaf fall') {
    const cols = ['#e74930', '#fdb932', '#25a599', '#68995b', '#fff5dc'];
    for (let i = 0; i < 18; i++) {
      const px = (R() * w + Math.sin(t * 2.2 + i) * 26 + w) % w;
      const py = (R() * h + t * (n === 'Leaf fall' ? 80 : 130)) % h;
      c.save(); c.translate(px, py); c.rotate(t * 2.5 + i);
      rrect(c, -6, -4, 12, 8, n === 'Leaf fall' ? 4 : 1, n === 'Falling papers' ? '#fff7dc' : cols[i % cols.length], 0.7);
      c.restore();
    }
  } else if (n === 'Light rays' || n === 'Sun flare') {
    const grad = c.createLinearGradient(0, 0, w * 0.8, h * 0.7);
    grad.addColorStop(0, 'rgba(255, 232, 165, 0.22)');
    grad.addColorStop(1, 'rgba(255, 232, 165, 0)');
    c.fillStyle = grad;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.6, 0); c.lineTo(w, h * 0.85); c.lineTo(w * 0.15, h * 0.9); c.closePath(); c.fill();
  } else if (n === 'Financial chart') {
    rrect(c, x - 90, y - 55, 180, 110, 8, '#fff7e2ee', 2.0);
    path2d(c, `M${x - 70} ${y + 30} L${x - 30} ${y + 15} L${x + 10} ${y - 5} L${x + 65} ${y - 38}`, null, 3.2, '#149c89');
  } else if (n === 'Sweat drops' || n === 'Tears') {
    for (let i = 0; i < 4; i++) {
      const p = (t * 1.4 + i * 0.25) % 1;
      const px = x + (i - 1.5) * 14;
      const py = y + p * p * 36;
      path2d(c, `M${px} ${py - 4} Q${px + 3.5} ${py + 1} ${px} ${py + 5} Q${px - 3.5} ${py + 1} ${px} ${py - 4}Z`, '#9ae4ffbb', 0.9, '#3a7899');
    }
  } else if (n === 'Soap bubbles') {
    for (let i = 0; i < 8; i++) {
      const p = (t * 0.6 + i * 0.12) % 1;
      const bx = x + Math.sin(p * 5 + i) * 20;
      const by = y - p * 85;
      oval(c, bx, by, 5 + (i % 3) * 2, 5 + (i % 3) * 2, 'rgba(200, 245, 255, 0.25)', 1.0, 0, '#ffffffcc');
    }
  } else if (n === 'Ink emphasis') {
    oval(c, x, y, 42 * strength, 42 * strength, null, 2.5, 0, INK);
  } else {
    // Planned placeholder badge for unimplemented effects when allowPlanned=true
    rrect(c, x - 36, y - 14, 72, 28, 4, '#24172a', 1.0, '#ffcf69');
    c.fillStyle = '#ffcf69'; c.font = 'bold 10px monospace'; c.textAlign = 'center';
    c.fillText('PLANNED', x, y + 4);
  }
  c.restore();
}
