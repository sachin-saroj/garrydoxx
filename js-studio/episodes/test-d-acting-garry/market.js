import * as T from './vendor/three.module.js';
import { createLocationWorld } from './lib/locations.js';

export const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setSize(810, 1440);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;

export const world = createLocationWorld(document, 'L003', {
  renderer,
  seed: 404,
});

export const project = (x, y, z) => world.project(x, y, z, 540, 960);
export const renderBackground = (ctx, t, pos, aim, fov) => world.renderBackground(ctx, t, pos, aim, fov);
export const renderForeground = (ctx) => world.renderForeground(ctx);
