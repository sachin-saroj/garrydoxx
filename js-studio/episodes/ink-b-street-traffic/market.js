import * as T from './vendor/three.module.js';
import { createLocationWorld } from './lib/locations.js';
import { build3DProp } from './lib/props.js';

export const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setSize(810, 1440);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;

export const world = createLocationWorld(document, 'L023', {
  renderer,
  foregroundBollard: true,
  seed: 204,
});

// Dynamic 3D Auto Rickshaw & Hero Bicycle added to the street scene!
let autoMesh = null, bikeMesh = null;
export function updateVehicles(autoX, autoZ, autoWheelAng, bikeX, bikeZ, bikeWheelAng, bikePedalAng, t) {
  if (autoMesh) world.scene.remove(autoMesh);
  if (bikeMesh) world.scene.remove(bikeMesh);
  autoMesh = build3DProp(T, 'PR026', { wheelAngle: autoWheelAng });
  autoMesh.position.set(autoX, Math.abs(Math.sin(t * 15)) * 0.006, autoZ);
  autoMesh.rotation.y = Math.PI; // driving right -> left
  world.scene.add(autoMesh);

  bikeMesh = build3DProp(T, 'PR028', { wheelAngle: bikeWheelAng, pedalAngle: bikePedalAng });
  bikeMesh.position.set(bikeX, 0, bikeZ);
  bikeMesh.rotation.y = 0; // riding left -> right
  world.scene.add(bikeMesh);
}

export const project = (x, y, z) => world.project(x, y, z, 540, 960);
export const renderBackground = (ctx, t, pos, aim, fov) => world.renderBackground(ctx, t, pos, aim, fov);
export const renderForeground = (ctx) => world.renderForeground(ctx);
