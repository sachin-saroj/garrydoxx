import { smooth, lerp } from './palette.js';
import { STATUS, strictResolve } from './registry.js';

// 20 camera presets matching library.json CM001..CM020
export const CAMERA_PRESETS = [
  { id: 'CM001', name: 'Extreme close up', fov: 40, offset: [0.15, 1.35, 0.95], aimOffset: [0, 1.28, 0] },
  { id: 'CM002', name: 'Close up',         fov: 45, offset: [0.22, 1.30, 1.45], aimOffset: [0, 1.22, 0] },
  { id: 'CM003', name: 'Medium close up',  fov: 48, offset: [0.25, 1.22, 1.95], aimOffset: [0, 1.12, 0] },
  { id: 'CM004', name: 'Medium',           fov: 52, offset: [0.28, 1.15, 2.55], aimOffset: [0, 0.95, 0] },
  { id: 'CM005', name: 'Full',             fov: 53, offset: [0.25, 1.10, 3.25], aimOffset: [0, 0.85, 0] },
  { id: 'CM006', name: 'Wide',             fov: 56, offset: [-0.20, 1.35, 4.30], aimOffset: [0, 0.90, -0.5] },
  { id: 'CM007', name: 'Extreme wide',     fov: 60, offset: [0.0, 2.10, 6.20], aimOffset: [0, 1.00, -1.5] },
  { id: 'CM008', name: 'Ground level',     fov: 52, offset: [0.45, 0.28, 1.85], aimOffset: [0, 0.55, 0] },
  { id: 'CM009', name: 'Over shoulder',    fov: 48, offset: [-0.72, 1.42, 1.55], aimOffset: [0.35, 1.18, -0.4] },
  { id: 'CM010', name: 'POV',              fov: 58, offset: [0.0, 1.45, 0.45], aimOffset: [0, 1.05, -1.8] },
  { id: 'CM011', name: 'Top down',         fov: 48, offset: [0.0, 2.95, 1.10], aimOffset: [0, 0.78, -0.2] },
  { id: 'CM012', name: 'Low angle',        fov: 54, offset: [0.35, 0.55, 2.25], aimOffset: [0, 1.28, 0] },
  { id: 'CM013', name: 'High angle',       fov: 52, offset: [-0.40, 2.45, 2.85], aimOffset: [0, 0.82, -0.3] },
  { id: 'CM014', name: 'Tracking',         fov: 52, offset: [0.0, 1.18, 2.65], aimOffset: [0, 0.95, 0], dynamic: 'track' },
  { id: 'CM015', name: 'Orbit',            fov: 52, offset: [0.0, 1.20, 2.60], aimOffset: [0, 0.95, 0], dynamic: 'orbit' },
  { id: 'CM016', name: 'Crane',            fov: 54, offset: [0.3, 0.85, 2.90], aimOffset: [0, 1.05, -0.4], dynamic: 'crane' },
  { id: 'CM017', name: 'Dolly zoom',       fov: 52, offset: [0.0, 1.22, 2.40], aimOffset: [0, 1.15, 0], dynamic: 'dolly' },
  { id: 'CM018', name: 'Whip pan',         fov: 54, offset: [0.0, 1.18, 2.50], aimOffset: [0, 1.00, 0], dynamic: 'whip' },
  { id: 'CM019', name: 'Rack focus',       fov: 46, offset: [0.45, 1.15, 2.15], aimOffset: [0, 1.05, 0], dynamic: 'rack' },
  { id: 'CM020', name: 'Insert',           fov: 38, offset: [0.10, 1.08, 1.05], aimOffset: [0, 0.82, 0] },
];

const BY_KEY = new Map();
for (const c of CAMERA_PRESETS) {
  BY_KEY.set(c.id.toLowerCase(), c);
  BY_KEY.set(c.name.toLowerCase(), c);
}

export function resolveCameraPreset(key = 'Medium') {
  return strictResolve(BY_KEY, key, 'camera_preset');
}

export function evalCameraPreset(key, anchor = [0, 0, 0], p = 0) {
  const spec = resolveCameraPreset(key);
  const k = smooth(p);
  let pos = [anchor[0] + spec.offset[0], anchor[1] + spec.offset[1], anchor[2] + spec.offset[2]];
  let aim = [anchor[0] + spec.aimOffset[0], anchor[1] + spec.aimOffset[1], anchor[2] + spec.aimOffset[2]];
  let fov = spec.fov;
  if (spec.dynamic === 'track') {
    pos[0] += lerp(-0.9, 0.9, k);
    aim[0] += lerp(-0.9, 0.9, k);
  } else if (spec.dynamic === 'orbit') {
    const a = lerp(-0.65, 0.65, k);
    pos[0] = anchor[0] + Math.sin(a) * 2.6;
    pos[2] = anchor[2] + Math.cos(a) * 2.6;
  } else if (spec.dynamic === 'crane') {
    pos[1] += lerp(0, 1.5, k);
    pos[2] += lerp(0, 1.2, k);
  } else if (spec.dynamic === 'dolly') {
    pos[2] -= k * 0.9;
    fov += k * 14;
  } else if (spec.dynamic === 'whip') {
    aim[0] += lerp(-1.4, 1.4, k);
  }
  return { pos, aim, fov };
}
