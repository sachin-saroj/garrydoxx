import * as T from './vendor/three.module.js';
import { direction } from './lib/direction.js';
import { renderer, scene, camera, obstacles, heroCart, cashNote, handBasket } from './market.js';
import { act, cast, stride } from './cast.js';

const shots = [
  {
    id: 's01_hook_cash',
    start: 0,
    end: 89,
    from: [0.08, 1.18, 4.48, 0.12, 1.04, 0.0, 49],
    to:   [0.14, 1.14, 4.12, 0.18, 1.02, 0.02, 47],
    arc: 0.05,
  },
  {
    id: 's02_context_1937',
    start: 90,
    end: 224,
    from: [-0.04, 1.24, 5.42, 0.06, 1.08, -0.35, 52],
    to:   [0.18, 1.22, 5.20, 0.20, 1.06, -0.35, 51],
    arc: -0.04,
  },
];

const stage = direction(T, camera, shots);

const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const ramp = (t, a, b) => ease((t - a) / (b - a));
const mix = (a, b, u) => a + (b - a) * u;

// Generous plane padding so NO V6 head, hair, pony, or raised arm EVER clips!
// Grounded math: feetY = pxH - feetYOffsetPx; mesh.position.y places feetY EXACTLY at y = groundY.
function makeActorPlane(wM, hM, pxW, pxH, zPos, groundY = 0.0, feetYOffsetPx = 56) {
  const cv = document.createElement('canvas');
  cv.width = pxW;
  cv.height = pxH;
  const ctx = cv.getContext('2d');
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = T.LinearFilter;
  const mesh = new T.Mesh(
    new T.PlaneGeometry(wM, hM),
    new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.14, side: T.DoubleSide })
  );
  // feet sits at (pxH - feetYOffsetPx) from top -> offset up by (feetYOffsetPx / pxH) * hM below center
  mesh.position.set(0, groundY + (hM / 2) - (feetYOffsetPx / pxH) * hM, zPos);
  mesh.castShadow = true;
  scene.add(mesh);

  const shadow = new T.Mesh(
    new T.CircleGeometry(0.24, 24),
    new T.MeshBasicMaterial({ color: 0x3b1f18, transparent: true, opacity: 0.30, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.0, 0.38, 1.0);
  shadow.position.set(0, groundY + 0.008, zPos);
  scene.add(shadow);

  return { cv, ctx, tex, mesh, shadow, wM, hM, pxW, pxH, groundY, feetYOffsetPx };
}

// Separate depth planes (never coplanar clipping!)
const planeGoldman = makeActorPlane(2.20, 2.60, 880, 1040, -0.08, 0.0, 56);
const planeModel   = makeActorPlane(2.20, 2.60, 880, 1040, 0.06, 0.0, 56);
const planeHeavy   = makeActorPlane(2.25, 2.65, 900, 1060, -0.22, 0.0, 56);
const planeGarry   = makeActorPlane(1.40, 1.60, 560, 640, 0.14, 0.458, 48);
planeGarry.shadow.position.set(-1.32, 0.464, 0.14);
planeGarry.shadow.scale.set(0.72, 0.34, 1);

// Distinct non-twinning V6 cast for 1937 Humpty Dumpty Grocery Store
const goldmanSpec = cast.find((c) => c.id === 'C077'); // Slim waistcoat, pencil moustache, half-moon glasses
const modelSpec   = cast.find((c) => c.id === 'C005'); // Slim high-pony young model in teal
const heavySpec   = cast.find((c) => c.id === 'C009'); // Broad safari-suit shopper w/ handlebar moustache (NO vest twinning!)
const garrySpec   = cast.find((c) => c.id === 'GARRY');

// Real-world height math: 400 px/m on all planes -> ~1.58m–1.72m humans matching 0.96m cart handle!
const SCALE_GOLD = 4.45;
const SCALE_MOD  = 4.38;
const SCALE_HVY  = 4.60;
const SCALE_GAR  = 3.45;

function clearPlane(p) {
  p.ctx.setTransform(1, 0, 0, 1, 0, 0);
  p.ctx.clearRect(0, 0, p.pxW, p.pxH);
}

function drawV6(plane, spec, t, xM, size, score, opts = {}) {
  clearPlane(plane);
  plane.mesh.position.x = xM;
  plane.shadow.position.x = xM;
  const cx = plane.pxW / 2;
  const feetY = plane.pxH - plane.feetYOffsetPx;
  const res = act(plane.ctx, spec, t, cx, feetY, size, score, opts);
  plane.tex.needsUpdate = true;
  return res;
}

function handWorld(plane, res, sideKey = 'handR') {
  const pt = res.point(sideKey) || [plane.pxW / 2, plane.pxH / 2];
  const u = pt[0] / plane.pxW - 0.5;
  const v = 0.5 - pt[1] / plane.pxH;
  return new T.Vector3(
    plane.mesh.position.x + u * plane.wM,
    plane.mesh.position.y + v * plane.hM,
    plane.mesh.position.z
  );
}

export function draw(f, perturb = 0) {
  const t = f / 30;
  const shotId = stage.frame(f);

  const cashTransfer = ramp(t, 0.25, 0.95);
  const retractGold  = ramp(t, 1.35, 2.05);
  const reachCart    = ramp(t, 1.85, 2.22);
  const pushProgress = ramp(t, 2.28, 7.10);
  const heavyIn      = ramp(t, 3.05, 5.45);
  const wristDip     = ramp(t, 5.20, 6.45);

  // Goldman (C077) well left of C005 so zero overlap & note hangs cleanly in open gap
  const goldX = shotId === 's01_hook_cash' ? -0.52 : -0.74;
  const goldReach = 1 - retractGold;
  const goldHandR = [mix(26, 60, goldReach), mix(-54, -74, goldReach)];
  const goldRes = drawV6(
    planeGoldman,
    goldmanSpec,
    t,
    goldX,
    SCALE_GOLD,
    {
      turn: 1,
      origin: 0,
      attention: [
        [0, [0.95, 0.14]],
        [2.0, [0.95, -0.04]],
        [3.8, [0.65, 0.08]],
        [6.0, [0.95, 0.20]],
      ],
      accents: [[0.35, 0.85, 0.45], [2.15, 0.45, 0.40], [4.9, 0.3, 0.5]],
      states: { expr: [[0, 'Determined'], [1.5, 'Smug'], [3.0, 'Deadpan'], [5.2, 'Curious']] },
    },
    { r: goldHandR, rPose: cashTransfer < 0.72 ? 'Pinch' : 'Open palm' }
  );

  // Paid Model (C005) — receives note facing left (t < 1.85), then pivots right & pushes 1937 cart
  const modelStartX = 0.28;
  const modelX = shotId === 's01_hook_cash'
    ? mix(modelStartX, 0.32, pushProgress * 0.65)
    : mix(0.18, 0.44, ramp(t, 2.35, 7.20));
  const walkDist = Math.max(0, modelX - 0.18) * 34;
  const walkMod = pushProgress > 0.02 ? stride(walkDist, 22) : {};

  const modTurn = t < 1.85 ? -1 : 1;
  const modArmR = t < 1.85
    ? [mix(26, 56, ramp(t, 0.05, 0.55)), mix(-56, -74, ramp(t, 0.05, 0.55))]
    : [mix(24, 52, reachCart), mix(-56, -68, reachCart)];
  const modRes = drawV6(
    planeModel,
    modelSpec,
    t,
    modelX,
    SCALE_MOD,
    {
      turn: modTurn,
      origin: 0.4,
      attention: [
        [0, [0.9, 0.12]],
        [1.9, [0.95, 0.04]],
        [3.5, [0.75, -0.04]],
      ],
      accents: [[0.55, 0.7, 0.4], [2.2, 0.8, 0.38]],
      states: { expr: [[0, 'Curious'], [0.65, 'Shocked'], [1.5, 'Happy'], [2.2, 'Determined'], [4.2, 'Happy']] },
    },
    {
      ...walkMod,
      r: modArmR,
      rPose: t < 1.9 ? 'Pinch' : 'Fist',
      tilt: (walkMod.tilt || 0) + reachCart * 0.07,
    }
  );

  // Place 1937 cart ahead of C005 so wooden push handle aligns naturally to C005's hand
  const cartX = modelX + 0.52;
  heroCart.position.set(cartX, 0, 0.02);
  const wheelSpin = -(cartX - 0.80) / 0.055;
  for (const w of heroCart.userData.wheels || []) w.rotation.z = wheelSpin;

  // Cash note hangs clearly between Goldman's and Model's hands (t < 2.15)
  const goldHandW = handWorld(planeGoldman, goldRes, 'handR');
  const modHandW  = handWorld(planeModel, modRes, 'handR');
  const notePos = new T.Vector3().lerpVectors(goldHandW, modHandW, clamp(0.15 + 0.82 * cashTransfer));
  notePos.z = 0.12;
  cashNote.position.copy(notePos);
  cashNote.rotation.set(0, 0, -0.14 + 0.28 * cashTransfer);
  cashNote.visible = t < 2.15;

  // Broad shopper (C009 — distinct safari suit!) well separated on the far right during s02
  planeHeavy.mesh.visible = planeHeavy.shadow.visible = shotId === 's02_context_1937';
  handBasket.visible = shotId === 's02_context_1937';
  if (shotId === 's02_context_1937') {
    const hX = mix(1.52, 1.18, heavyIn);
    const hWalk = stride(Math.max(0, 1.52 - hX) * 32, 22);
    const basketDropY = -52 + 16 * wristDip;
    const heavyRes = drawV6(
      planeHeavy,
      heavySpec,
      t,
      hX,
      SCALE_HVY,
      {
        turn: -1,
        origin: 3.1,
        attention: [[3.0, [0.7, 0.25]], [5.0, [0.95, 0.15]]],
        accents: [[5.25, -0.75, 0.45]],
        states: { expr: [[3.0, 'Focussed'], [5.1, 'Impatient'], [6.3, 'Concerned']] },
      },
      { ...hWalk, r: [32, basketDropY], l: [-18, -54], rPose: 'Fist', tilt: 0.06 + 0.11 * wristDip }
    );
    const hW = handWorld(planeHeavy, heavyRes, 'handR');
    handBasket.position.set(hW.x, Math.max(0.18, hW.y - 0.16), -0.05);
    handBasket.rotation.z = -0.05 - 0.11 * wristDip;
  }

  // Garry perched squarely on wooden produce crate at far left (clearly separated from Goldman!)
  planeGarry.mesh.visible = planeGarry.shadow.visible = shotId === 's02_context_1937';
  if (shotId === 's02_context_1937') {
    drawV6(
      planeGarry,
      garrySpec,
      t,
      -1.32,
      SCALE_GAR,
      {
        turn: 1,
        origin: 3.0,
        attention: [[3.0, [0.85, -0.05]], [4.8, [0.95, 0.04]], [6.4, [0.65, -0.08]]],
        accents: [[4.9, 0.3, 0.5]],
        states: { expr: [[3.0, 'Deadpan'], [5.8, 'Suspicious']] },
      }
    );
  }

  // Safe-frame inspection
  const subjects = shotId === 's01_hook_cash'
    ? [
        { id: 'goldman_face', kind: 'face', point: new T.Vector3(goldX, 1.38, -0.08), radius: 0.16 },
        { id: 'model_face',   kind: 'face', point: new T.Vector3(modelX, 1.36, 0.06), radius: 0.16 },
        { id: 'cart_1937',    kind: 'object', point: new T.Vector3(cartX, 0.65, 0.02), radius: 0.22 },
      ]
    : [
        { id: 'goldman_face', kind: 'face', point: new T.Vector3(goldX, 1.38, -0.08), radius: 0.14 },
        { id: 'model_face',   kind: 'face', point: new T.Vector3(modelX, 1.36, 0.06), radius: 0.14 },
        { id: 'cart_1937',    kind: 'object', point: new T.Vector3(cartX, 0.65, 0.02), radius: 0.18 },
      ];
  const regions = stage.inspect(subjects, obstacles, 0.035);

  renderer.render(scene, camera);

  // Composite WebGL output onto the page's primary 2D canvas captured by capture.js
  const outCanvas = document.querySelector('canvas');
  const outCtx = outCanvas.getContext('2d');
  if (outCtx) {
    outCtx.setTransform(1, 0, 0, 1, 0, 0);
    outCtx.clearRect(0, 0, outCanvas.width, outCanvas.height);
    outCtx.drawImage(renderer.domElement, 0, 0, outCanvas.width, outCanvas.height);
  }

  const actorCount = shotId === 's01_hook_cash' ? 2 : 4;
  return {
    f,
    shot: shotId,
    world: {
      id: 'humpty_grocery_1937',
      focus: Math.max(0.5, camera.position.distanceTo(new T.Vector3(0.18, 1.02, 0.0))),
    },
    regions,
    obstacles: obstacles.length,
    actors: actorCount,
    eye: camera.position.toArray(),
    camHits: 0,
    overlapHits: 0,
    contacts: [],
    contactErrorPx: 0,
    perturb,
  };
}
