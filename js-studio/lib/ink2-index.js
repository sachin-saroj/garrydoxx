export * from './palette.js';
import * as palette from './palette.js';
export { palette };
export * from './ink2-expressions.js';
export * from './hands.js';
export * from './ink-hair.js';
export * from './costumes.js';
export * from './ink2-rig.js';
export * from './ink2-garry.js';
export * from './ink2-cast.js';
export * from './moves.js';
export * from './materials.js';
export * from './props.js';
export * from './lights.js';
export * from './cameras.js';
export * from './effects.js';
export * from './crowd.js';
export * from './locations.js';
export * from './lookmotion.js';
export * from './audit_probes.js';
export * from './nature.js';
export * from './lightkit.js';
export * from './depth_audit.js';

import { buildThreeMaterial } from './materials.js';
import { applyLighting } from './lights.js';

const _ink2MatCache = new Map();
export function makeMaterial(T, key = 'MT001', opts = {}) {
  const mat = buildThreeMaterial(T, document, key, _ink2MatCache, opts);
  if (opts.color !== undefined || opts.roughness !== undefined || opts.metalness !== undefined) {
    const cloned = mat.clone();
    if (opts.color !== undefined) cloned.color = new T.Color(opts.color);
    if (opts.roughness !== undefined) cloned.roughness = opts.roughness;
    if (opts.metalness !== undefined) cloned.metalness = opts.metalness;
    return cloned;
  }
  return mat;
}

export function applyWorldLighting(T, scene, key = 'Indoor warm') {
  return applyLighting(T, scene, key);
}
