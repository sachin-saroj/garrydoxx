import * as T from './vendor/three.module.js';
import { createLocationWorld } from './lib/locations.js';

export const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setSize(810, 1440);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;

export const world = createLocationWorld(document, 'L005', {
  renderer,
  foregroundCounter: true,
  counterInFg: true,
  counterX: 0.28,
  counterZ: -0.64,
  title: 'KIRANA STORE',
  subtitle: '•  साबुन   /   चाय   /   राशन  •',
  seed: 164,
});

export const project = (x, y, z) => world.project(x, y, z, 540, 960);
export const renderBackground = (ctx, t, pos, aim, fov) => world.renderBackground(ctx, t, pos, aim, fov);
export const renderForeground = (ctx) => world.renderForeground(ctx);
