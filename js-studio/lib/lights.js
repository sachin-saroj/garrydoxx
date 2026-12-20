import { STATUS, strictResolve } from './registry.js';

// 10 lighting setups matching library.json LT001..LT010
export const LIGHT_PRESETS = [
  { id: 'LT001', name: 'Morning',     status: STATUS.IMPLEMENTED, bg: 0xffe8c2, fog: 0xffdfad, fogDensity: 0.036, sunCol: 0xffe4b8, sunInt: 2.05, sunPos: [-5, 6.5, 4.5], hemiSky: 0xfff8f0, hemiGnd: 0x9992b8, hemiInt: 1.55, grade: '#ffd49918' },
  { id: 'LT002', name: 'Midday',      status: STATUS.IMPLEMENTED, bg: 0xcbe8ff, fog: 0xd9eeff, fogDensity: 0.028, sunCol: 0xfff7e2, sunInt: 2.35, sunPos: [-2, 10, 4],   hemiSky: 0xffffff, hemiGnd: 0x8ea3b8, hemiInt: 1.70, grade: '#ffffff08' },
  { id: 'LT003', name: 'Golden hour', status: STATUS.IMPLEMENTED, bg: 0xffc78a, fog: 0xffbe7d, fogDensity: 0.048, sunCol: 0xffb36b, sunInt: 2.25, sunPos: [-6, 4.2, 5],  hemiSky: 0xffecd1, hemiGnd: 0x7c5a8a, hemiInt: 1.45, grade: '#ff8a3822' },
  { id: 'LT004', name: 'Overcast',    status: STATUS.IMPLEMENTED, bg: 0xbac7d4, fog: 0xc2cfd9, fogDensity: 0.042, sunCol: 0xe6edf5, sunInt: 1.35, sunPos: [-3, 9, 3],    hemiSky: 0xe8eff5, hemiGnd: 0x6f7c8a, hemiInt: 1.85, grade: '#7085a118' },
  { id: 'LT005', name: 'Night street',status: STATUS.IMPLEMENTED, bg: 0x162238, fog: 0x1c2b47, fogDensity: 0.055, sunCol: 0x7aa4e8, sunInt: 1.05, sunPos: [5, 7, -4],    hemiSky: 0x45608a, hemiGnd: 0x261d30, hemiInt: 0.95, grade: '#0d183635', practicalCol: 0xffb854, practicalInt: 2.6 },
  { id: 'LT006', name: 'Indoor warm', status: STATUS.IMPLEMENTED, bg: 0xffe3ae, fog: 0xffdbab, fogDensity: 0.042, sunCol: 0xffe0b4, sunInt: 2.16, sunPos: [-4, 7, 4],    hemiSky: 0xfff7ee, hemiGnd: 0x978cbb, hemiInt: 1.65, grade: '#ffbe6b18', practicalCol: 0xffc46b, practicalInt: 1.8 },
  { id: 'LT007', name: 'Hospital',    status: STATUS.IMPLEMENTED, bg: 0xdff2f5, fog: 0xd9edf0, fogDensity: 0.032, sunCol: 0xf4fcff, sunInt: 1.95, sunPos: [0, 8, 4],     hemiSky: 0xffffff, hemiGnd: 0x9cb8c2, hemiInt: 1.80, grade: '#9ce0ec12' },
  { id: 'LT008', name: 'Industrial',  status: STATUS.IMPLEMENTED, bg: 0x8f9aa3, fog: 0x8a959e, fogDensity: 0.046, sunCol: 0xffd28a, sunInt: 1.85, sunPos: [-5, 6, 3],    hemiSky: 0xc2d0db, hemiGnd: 0x574c47, hemiInt: 1.25, grade: '#3b4a5920' },
  { id: 'LT009', name: 'Historical',  status: STATUS.IMPLEMENTED, bg: 0xf2cfa0, fog: 0xe8be88, fogDensity: 0.045, sunCol: 0xffcb82, sunInt: 2.10, sunPos: [-5, 6, 5],    hemiSky: 0xfff0d4, hemiGnd: 0x7e5f6e, hemiInt: 1.45, grade: '#b8743022' },
  { id: 'LT010', name: 'Dramatic',    status: STATUS.IMPLEMENTED, bg: 0x2a1c36, fog: 0x332040, fogDensity: 0.052, sunCol: 0xffaa5c, sunInt: 2.40, sunPos: [-6, 5, 2],    hemiSky: 0x745896, hemiGnd: 0x241326, hemiInt: 0.90, grade: '#360f2b30', practicalCol: 0xff9248, practicalInt: 2.2 },
];

const BY_KEY = new Map();
for (const l of LIGHT_PRESETS) {
  BY_KEY.set(l.id.toLowerCase(), l);
  BY_KEY.set(l.name.toLowerCase(), l);
}

export function resolveLight(key = 'Indoor warm') {
  return strictResolve(BY_KEY, key, 'light');
}

export function applyLighting(T, scene, key = 'Indoor warm') {
  const p = resolveLight(key);
  scene.background = new T.Color(p.bg);
  scene.fog = new T.FogExp2(p.fog, p.fogDensity);
  const sun = new T.DirectionalLight(p.sunCol, p.sunInt);
  sun.position.set(...p.sunPos);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { top: 9, bottom: -9, left: -9, right: 9, near: 0.1, far: 32 });
  sun.shadow.normalBias = 0.008;
  sun.shadow.bias = -0.00025;
  const hemi = new T.HemisphereLight(p.hemiSky, p.hemiGnd, p.hemiInt);
  scene.add(sun, hemi);
  if (p.practicalCol) {
    const pt = new T.PointLight(p.practicalCol, p.practicalInt, 10, 1.5);
    pt.position.set(0, 2.3, -1.2);
    scene.add(pt);
  }
  return p;
}
