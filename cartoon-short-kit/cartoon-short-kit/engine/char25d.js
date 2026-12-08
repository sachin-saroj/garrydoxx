/**
 * GarryDox v6.1 Hybrid 2.5D Skeletal Cartoon Character System.
 * Preserves Garry (deadpan Capybara mascot) & Chintu/Human cast silhouettes
 * inside true 3D worlds with seamless capsule limbs, layered costumes/collars,
 * curved Canvas expressions (blinking, pupil look, mouth shapes, sweat),
 * anticipation/follow-through posing, grounded feet, and inverse-hull outlines.
 */

export function makeInkMaterial(THREE, inkPx = 2.2, color = 0x161210, res = [1080, 1920]) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uInkPx: { value: inkPx },
      uRes: { value: new THREE.Vector2(res[0], res[1]) },
      uColor: { value: new THREE.Color(color) },
    },
    vertexShader: `
      uniform float uInkPx;
      uniform vec2 uRes;
      void main() {
        vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec3 viewN = normalize(normalMatrix * normal);
        vec4 clipN = projectionMatrix * vec4(viewN, 0.0);
        vec2 ndcDir = length(clipN.xy) > 1e-5 ? normalize(clipN.xy) : vec2(0.0);
        clip.xy += ndcDir * (uInkPx * 2.0 / uRes) * clip.w;
        gl_Position = clip;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      void main() { gl_FragColor = vec4(uColor, 1.0); }
    `,
    side: THREE.BackSide,
    depthWrite: true,
  });
}

function addWithOutline(THREE, parent, geo, mat, inkMat, opts = {}) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = opts.castShadow !== false;
  mesh.receiveShadow = opts.receiveShadow !== false;
  mesh.userData.charPart = true;
  if (inkMat && opts.outline !== false) {
    const hull = new THREE.Mesh(geo, inkMat);
    hull.castShadow = false;
    hull.receiveShadow = false;
    hull.userData.isOutline = true;
    mesh.add(hull);
  }
  parent.add(mesh);
  return mesh;
}

function makeCelMaterial(THREE, color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.68,
    metalness: opts.metalness ?? 0.04,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0.0,
  });
}

function makeContactShadow(THREE, radius = 0.44) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 8, 64, 64, 58);
  grad.addColorStop(0, 'rgba(10,12,20,0.48)');
  grad.addColorStop(0.55, 'rgba(10,12,20,0.18)');
  grad.addColorStop(1, 'rgba(10,12,20,0.0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2.2, radius * 1.45), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.015;
  m.userData.isShadowBlob = true;
  return m;
}

function createFaceCanvas(THREE, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  const state = { key: '' };
  const update = (expr = 'calm', blink = false, talk = 0, blush = 0, lookX = 0, lookY = 0) => {
    const k = `${expr}|${blink ? 1 : 0}|${Math.round(talk * 5)}|${Math.round(blush * 4)}|${Math.round(lookX * 4)}|${Math.round(lookY * 4)}`;
    if (k === state.key) return;
    state.key = k;
    ctx.clearRect(0, 0, 256, 256);
    drawFn(ctx, { expr, blink, talk, blush, lookX, lookY });
    tex.needsUpdate = true;
  };
  update('calm', false, 0, 0, 0, 0);
  return { tex, update };
}

function drawHumanFace(ctx, { expr = 'calm', blink = false, talk = 0, blush = 0, lookX = 0, lookY = 0 }) {
  if (blush > 0.05 || expr === 'purple_fury' || expr === 'angry') {
    const rad = ctx.createRadialGradient(128, 130, 16, 128, 130, 120);
    if (expr === 'purple_fury') {
      rad.addColorStop(0, 'rgba(148, 42, 206, 0.72)');
      rad.addColorStop(1, 'rgba(148, 42, 206, 0.0)');
    } else {
      rad.addColorStop(0, `rgba(235, 92, 92, ${0.38 * Math.max(0.4, blush)})`);
      rad.addColorStop(1, 'rgba(235, 92, 92, 0)');
    }
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 256, 256);
  }

  // Soft cheek ovals
  ctx.fillStyle = expr === 'purple_fury' ? 'rgba(200,70,230,0.48)' : 'rgba(244,126,120,0.28)';
  ctx.beginPath(); ctx.ellipse(72, 154, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(184, 154, 15, 9, 0, 0, Math.PI * 2); ctx.fill();

  const px = lookX * 5.0;
  const py = lookY * 4.0;
  const exL = 94, exR = 162, ey = 122;
  ctx.strokeStyle = '#141114';
  ctx.fillStyle = '#141114';
  ctx.lineCap = 'round';
  if (blink) {
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(exL - 16, ey + 2); ctx.quadraticCurveTo(exL, ey + 11, exL + 16, ey + 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(exR - 16, ey + 2); ctx.quadraticCurveTo(exR, ey + 11, exR + 16, ey + 2); ctx.stroke();
  } else if (expr === 'laugh' || expr === 'happy') {
    ctx.lineWidth = 7.5;
    ctx.beginPath(); ctx.moveTo(exL - 16, ey + 5); ctx.quadraticCurveTo(exL, ey - 15, exL + 16, ey + 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(exR - 16, ey + 5); ctx.quadraticCurveTo(exR, ey - 15, exR + 16, ey + 5); ctx.stroke();
  } else {
    // Bold RicksClips-style expressive sclera + crisp dark iris + catchlight
    const ew = expr === 'shock' ? 20 : 16;
    const eh = expr === 'shock' ? 24 : 19;
    ctx.fillStyle = '#fffbf2';
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(exL, ey, ew, eh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(exR, ey, ew, eh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#141114';
    const pr = expr === 'shock' ? 6.5 : 8.2;
    ctx.beginPath(); ctx.arc(exL + px, ey + py, pr, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(exR + px, ey + py, pr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(exL + px + 3, ey + py - 4, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(exR + px + 3, ey + py - 4, 2.8, 0, Math.PI * 2); ctx.fill();
  }

  // Expressive tapered brows
  ctx.strokeStyle = '#1c1512';
  ctx.lineWidth = 7.5;
  if (expr === 'angry' || expr === 'purple_fury') {
    ctx.beginPath(); ctx.moveTo(exL - 20, ey - 32); ctx.lineTo(exL + 16, ey - 19); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(exR + 20, ey - 32); ctx.lineTo(exR - 16, ey - 19); ctx.stroke();
  } else if (expr === 'shock' || expr === 'nervous') {
    ctx.beginPath(); ctx.moveTo(exL - 17, ey - 29); ctx.quadraticCurveTo(exL, ey - 39, exL + 15, ey - 27); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(exR - 15, ey - 27); ctx.quadraticCurveTo(exR, ey - 39, exR + 17, ey - 29); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(exL - 16, ey - 25); ctx.quadraticCurveTo(exL, ey - 31, exL + 15, ey - 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(exR - 15, ey - 24); ctx.quadraticCurveTo(exR, ey - 31, exR + 16, ey - 25); ctx.stroke();
  }

  // Nervous cartoon sweat drop on temple
  if (expr === 'nervous') {
    ctx.fillStyle = '#6ec8ff';
    ctx.strokeStyle = '#16354d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(202, 76); ctx.quadraticCurveTo(216, 100, 202, 112); ctx.quadraticCurveTo(188, 100, 202, 76);
    ctx.fill(); ctx.stroke();
  }

  // Mouth
  const my = 172;
  ctx.strokeStyle = '#141114';
  ctx.fillStyle = '#5c141d';
  ctx.lineWidth = 6;
  if (talk > 0.15) {
    const h = 8 + talk * 15;
    ctx.beginPath(); ctx.ellipse(128, my + 2, 17, h, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e86a76';
    ctx.beginPath(); ctx.ellipse(128, my + h * 0.45, 9, Math.max(3, h * 0.4), 0, 0, Math.PI * 2); ctx.fill();
  } else if (expr === 'shock') {
    ctx.beginPath(); ctx.ellipse(128, my + 6, 13, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (expr === 'laugh' || expr === 'happy') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(98, my - 4); ctx.quadraticCurveTo(128, my + 30, 158, my - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (expr === 'angry' || expr === 'purple_fury') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(98, my - 6, 60, 22, 8); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 3;
    for (const tx of [112, 128, 144]) { ctx.beginPath(); ctx.moveTo(tx, my - 5); ctx.lineTo(tx, my + 15); ctx.stroke(); }
  } else if (expr === 'sad' || expr === 'nervous') {
    ctx.beginPath(); ctx.moveTo(108, my + 8); ctx.quadraticCurveTo(128, my - 9, 148, my + 8); ctx.stroke();
  } else if (expr === 'smirk') {
    ctx.beginPath(); ctx.moveTo(108, my + 2); ctx.quadraticCurveTo(132, my + 10, 150, my - 6); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(110, my + 2); ctx.quadraticCurveTo(128, my + 12, 146, my + 2); ctx.stroke();
  }
}

function drawCapybaraFace(ctx, { expr = 'calm', blink = false, talk = 0, lookX = 0 }) {
  ctx.fillStyle = '#382214';
  ctx.strokeStyle = '#24140a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const px = lookX * 4;

  const exL = 74, exR = 182, ey = 92;
  if (blink || expr === 'calm' || expr === 'smirk') {
    ctx.beginPath(); ctx.ellipse(exL + px, ey + 2, 11, blink ? 2 : 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(exR + px, ey + 2, 11, blink ? 2 : 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 7.5;
    ctx.beginPath(); ctx.moveTo(exL - 16, ey - 3); ctx.lineTo(exL + 16, ey - 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(exR - 16, ey - 3); ctx.lineTo(exR + 16, ey - 3); ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(exL, ey, 14, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(exR, ey, 14, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#18100a';
    ctx.beginPath(); ctx.arc(exL + px, ey, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(exR + px, ey, 5.5, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = '#2d1a0f';
  ctx.beginPath(); ctx.ellipse(110, 142, 7.5, 11, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(146, 142, 7.5, 11, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(128, 150); ctx.lineTo(128, 174); ctx.stroke();
  if (talk > 0.15) {
    ctx.fillStyle = '#5c2020';
    ctx.beginPath(); ctx.ellipse(128, 184, 14, 5 + talk * 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (expr === 'smirk') {
    ctx.beginPath(); ctx.moveTo(112, 176); ctx.quadraticCurveTo(132, 182, 148, 168); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(110, 178); ctx.quadraticCurveTo(128, 172, 146, 178); ctx.stroke();
  }
}

const OUTFIT_PALETTE = {
  office_blue: { shirt: '#2b5ea8', pants: '#232c3d', skin: '#f5cfa8', trim: '#193b6b', collar: '#ffffff' },
  chintu:      { shirt: '#2b5ea8', pants: '#232c3d', skin: '#f5cfa8', trim: '#f5b841', collar: '#ffffff' },
  engineer:    { shirt: '#33756c', pants: '#2e4157', skin: '#f5cfa8', trim: '#d97b38', collar: '#f2eadc' },
  boss:        { shirt: '#382644', pants: '#1f1c26', skin: '#efc0a0', trim: '#c93b4b', collar: '#ffffff' },
  emperor:     { shirt: '#b6242a', pants: '#241412', skin: '#f2cba2', trim: '#e6b843', collar: '#ffd978' },
  guard:       { shirt: '#495868', pants: '#27303b', skin: '#ecc29f', trim: '#98a6b5', collar: '#323d4a' },
  sheriff:     { shirt: '#b89458', pants: '#3b3326', skin: '#edc09a', trim: '#e3b846', collar: '#d9bc82' },
  worker:      { shirt: '#e08b28', pants: '#2d3748', skin: '#efc19b', trim: '#f0e24b', collar: '#ffffff' },
  casual:      { shirt: '#2f6db0', pants: '#2b3648', skin: '#f4cba3', trim: '#e6b843', collar: '#f0dec0' },
};

/**
 * Articulated Hybrid 2.5D/3D Cartoon Human (`Chintu`, `Emperor`, `Engineer`, `Sheriff`, `Boss`).
 * Features smooth tapered capsule limbs (zero exposed joint beads), sculpted tunic/collar lapels,
 * sash belt w/ gold buckle, expressive curved face decal, and optional mustache/crown/hat.
 */
export function createCartoonHuman(THREE, opts = {}) {
  const pal = OUTFIT_PALETTE[opts.outfit || 'chintu'] || OUTFIT_PALETTE.chintu;
  const inkMat = opts.outline === false ? null : makeInkMaterial(THREE, opts.inkPx ?? 1.85, 0x1a1512, opts.res);
  const scale = opts.scale ?? 1.0;

  const root = new THREE.Group();
  root.name = opts.name || 'CartoonHuman';
  root.scale.setScalar(scale);

  const shadow = makeContactShadow(THREE, 0.44);
  root.add(shadow);

  const hipY = 0.72;
  const pelvis = new THREE.Group();
  pelvis.position.set(0, hipY, 0);
  root.add(pelvis);

  const shirtMat = makeCelMaterial(THREE, opts.shirt || pal.shirt, { roughness: 0.78 });
  const pantsMat = makeCelMaterial(THREE, opts.pants || pal.pants, { roughness: 0.85 });
  const skinMat = makeCelMaterial(THREE, opts.skin || pal.skin, { roughness: 0.62 });
  const trimMat = makeCelMaterial(THREE, opts.trim || pal.trim, { roughness: 0.52 });
  const collarMat = makeCelMaterial(THREE, pal.collar, { roughness: 0.75 });
  const shoeMat = makeCelMaterial(THREE, '#1b1d24', { roughness: 0.6 });

  const spine = new THREE.Group();
  pelvis.add(spine);

  // Tapered natural pear-shaped torso (`LatheGeometry`)
  const lathePts = [
    new THREE.Vector2(0.01, 0.00),
    new THREE.Vector2(0.24, 0.05),
    new THREE.Vector2(0.27, 0.24),
    new THREE.Vector2(0.23, 0.46),
    new THREE.Vector2(0.16, 0.59),
    new THREE.Vector2(0.01, 0.62),
  ];
  addWithOutline(THREE, spine, new THREE.LatheGeometry(lathePts, 24), shirtMat, inkMat);

  // Clean rounded Shirt Collar Ring + Centered Tie/Placket (zero protruding sharp white teeth!)
  const collar = addWithOutline(THREE, spine, new THREE.TorusGeometry(0.155, 0.032, 8, 18), collarMat, inkMat);
  collar.rotation.x = Math.PI / 2; collar.position.set(0, 0.575, 0.02);
  if (opts.outfit === 'boss' || opts.outfit === 'office_blue' || opts.outfit === 'chintu') {
    const tie = addWithOutline(THREE, spine, new THREE.BoxGeometry(0.055, 0.24, 0.03), trimMat, inkMat);
    tie.position.set(0, 0.39, 0.235);
    tie.rotation.x = -0.14;
  }

  // Fitted Waist Sash + Sculpted Buckle (no thin cylinder z-fight!)
  const sash = addWithOutline(THREE, spine, new THREE.TorusGeometry(0.242, 0.026, 8, 24), trimMat, inkMat);
  sash.rotation.x = Math.PI / 2; sash.position.y = 0.095;
  const buckle = addWithOutline(THREE, spine, new THREE.BoxGeometry(0.075, 0.065, 0.026), makeCelMaterial(THREE, '#e8bc4a', { metalness: 0.5, roughness: 0.32 }), inkMat);
  buckle.position.set(0, 0.095, 0.262);

  // Neck + Head
  const neck = new THREE.Group();
  neck.position.set(0, 0.60, 0);
  spine.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 0.27, 0);
  neck.add(head);

  const headSphere = addWithOutline(THREE, head, new THREE.SphereGeometry(0.285, 24, 20), skinMat, inkMat);
  headSphere.scale.set(1.03, 1.04, 0.96);

  // Soft side ears
  for (const s of [-1, 1]) {
    const ear = addWithOutline(THREE, head, new THREE.SphereGeometry(0.055, 10, 8), skinMat, inkMat);
    ear.scale.set(0.55, 1.0, 0.7);
    ear.position.set(s * 0.285, -0.02, 0.0);
  }

  // Curved face decal mapped cleanly on front (+Z)
  const face = createFaceCanvas(THREE, drawHumanFace);
  const faceDecal = new THREE.Mesh(
    new THREE.SphereGeometry(0.291, 22, 18, Math.PI * 0.26, Math.PI * 0.48, Math.PI * 0.22, Math.PI * 0.56),
    new THREE.MeshBasicMaterial({ map: face.tex, transparent: true, depthWrite: false })
  );
  faceDecal.scale.set(1.03, 1.04, 0.96);
  head.add(faceDecal);

  // Character Hair / Hat / Crown / Mustache
  const hairMat = makeCelMaterial(THREE, opts.hair || '#261b16', { roughness: 0.82 });
  const baseHair = addWithOutline(THREE, head, new THREE.SphereGeometry(0.296, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.46), hairMat, inkMat);
  baseHair.position.y = 0.028;

  if (opts.hat === 'crown') {
    const crownMat = makeCelMaterial(THREE, '#f2be35', { roughness: 0.28, metalness: 0.65 });
    const cBase = addWithOutline(THREE, head, new THREE.CylinderGeometry(0.22, 0.20, 0.14, 12), crownMat, inkMat);
    cBase.position.y = 0.34;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tip = addWithOutline(THREE, head, new THREE.ConeGeometry(0.046, 0.12, 6), crownMat, inkMat);
      tip.position.set(Math.sin(a) * 0.18, 0.45, Math.cos(a) * 0.18);
    }
  } else if (opts.hat === 'sheriff') {
    const hatMat = makeCelMaterial(THREE, '#6b4a2b', { roughness: 0.78 });
    const brim = addWithOutline(THREE, head, new THREE.CylinderGeometry(0.45, 0.45, 0.036, 22), hatMat, inkMat);
    brim.position.y = 0.26;
    const crown = addWithOutline(THREE, head, new THREE.CylinderGeometry(0.20, 0.25, 0.18, 16), hatMat, inkMat);
    crown.position.y = 0.36;
    const badge = addWithOutline(THREE, head, new THREE.CylinderGeometry(0.045, 0.045, 0.02, 5), makeCelMaterial(THREE, '#f2be35', { metalness: 0.7, roughness: 0.25 }), inkMat);
    badge.rotation.x = Math.PI / 2; badge.position.set(0, 0.34, 0.23);
  } else if (opts.hat === 'cap') {
    const capMat = makeCelMaterial(THREE, opts.hatColor || '#2e68b8', { roughness: 0.72 });
    const dome = addWithOutline(THREE, head, new THREE.SphereGeometry(0.304, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.50), capMat, inkMat);
    dome.position.y = 0.045;
    const visor = addWithOutline(THREE, head, new THREE.CylinderGeometry(0.26, 0.26, 0.032, 16, 1, false, -Math.PI * 0.4, Math.PI * 0.8), capMat, inkMat);
    visor.position.set(0, 0.15, 0.15);
  }

  // Seamless Capsule Limbs (rounded caps blend cleanly inside elbow/shoulder with ZERO floating beads!)
  function buildArm(sideSign) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.24, 0.49, 0);
    spine.add(shoulder);

    const upperGeo = new THREE.CapsuleGeometry(0.054, 0.19, 8, 12);
    upperGeo.translate(0, -0.13, 0);
    addWithOutline(THREE, shoulder, upperGeo, shirtMat, inkMat);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.25, 0);
    shoulder.add(elbow);

    const foreGeo = new THREE.CapsuleGeometry(0.048, 0.18, 8, 12);
    foreGeo.translate(0, -0.12, 0);
    addWithOutline(THREE, elbow, foreGeo, skinMat, inkMat);

    const hand = new THREE.Group();
    hand.position.set(0, -0.25, 0);
    elbow.add(hand);
    addWithOutline(THREE, hand, new THREE.SphereGeometry(0.060, 12, 10), skinMat, inkMat);

    const socket = new THREE.Group();
    hand.add(socket);
    return { shoulder, elbow, hand, socket };
  }

  function buildLeg(sideSign) {
    const hip = new THREE.Group();
    hip.position.set(sideSign * 0.115, 0.08, 0);
    pelvis.add(hip);

    const thighGeo = new THREE.CapsuleGeometry(0.068, 0.28, 8, 12);
    thighGeo.translate(0, -0.18, 0);
    addWithOutline(THREE, hip, thighGeo, pantsMat, inkMat);

    const knee = new THREE.Group();
    knee.position.set(0, -0.37, 0);
    hip.add(knee);

    const shinGeo = new THREE.CapsuleGeometry(0.058, 0.27, 8, 12);
    shinGeo.translate(0, -0.17, 0);
    addWithOutline(THREE, knee, shinGeo, pantsMat, inkMat);

    const foot = new THREE.Group();
    foot.position.set(0, -0.37, 0);
    knee.add(foot);
    const shoeGeo = new THREE.CapsuleGeometry(0.056, 0.11, 6, 10);
    shoeGeo.rotateX(Math.PI / 2);
    shoeGeo.translate(0, -0.02, 0.045);
    addWithOutline(THREE, foot, shoeGeo, shoeMat, inkMat);
    return { hip, knee, foot };
  }

  const armL = buildArm(1);
  const armR = buildArm(-1);
  const legL = buildLeg(1);
  const legR = buildLeg(-1);

  const rig = { kind: 'human', root, pelvis, spine, neck, head, armL, armR, legL, legR, shadow, face, hipY, inkMat };
  poseChar(rig, { state: 'idle', t: 0 });
  return rig;
}

/**
 * Create Garry the Deadpan Capybara Mascot as a smooth 3D articulated rig.
 */
export function createGarryRig(THREE, opts = {}) {
  const inkMat = opts.outline === false ? null : makeInkMaterial(THREE, opts.inkPx ?? 1.85, 0x1a130c, opts.res);
  const scale = opts.scale ?? 0.92;

  const root = new THREE.Group();
  root.name = opts.name || 'GarryCapybara';
  root.scale.setScalar(scale);

  const shadow = makeContactShadow(THREE, 0.44);
  root.add(shadow);

  const hipY = 0.42;
  const pelvis = new THREE.Group();
  pelvis.position.set(0, hipY, 0);
  root.add(pelvis);

  const furMat = makeCelMaterial(THREE, opts.fur || '#a86f44', { roughness: 0.82 });
  const darkFurMat = makeCelMaterial(THREE, '#6b4226', { roughness: 0.85 });
  const vestMat = makeCelMaterial(THREE, opts.vest || '#223859', { roughness: 0.72 });
  const tieMat = makeCelMaterial(THREE, '#d13636', { roughness: 0.65 });

  const spine = new THREE.Group();
  pelvis.add(spine);

  const body = addWithOutline(THREE, spine, new THREE.SphereGeometry(0.28, 22, 18), furMat, inkMat);
  body.scale.set(0.95, 1.18, 0.92);
  body.position.y = 0.22;

  if (opts.outfit !== 'nude') {
    const vest = addWithOutline(THREE, spine, new THREE.CylinderGeometry(0.262, 0.295, 0.34, 20), vestMat, inkMat);
    vest.scale.set(0.98, 1.0, 0.94);
    vest.position.y = 0.22;
    const tie = addWithOutline(THREE, spine, new THREE.BoxGeometry(0.055, 0.24, 0.03), tieMat, inkMat);
    tie.position.set(0, 0.23, 0.27);
  }

  const neck = new THREE.Group();
  neck.position.set(0, 0.50, 0.04);
  spine.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 0.16, 0.06);
  neck.add(head);

  const skull = addWithOutline(THREE, head, new THREE.SphereGeometry(0.24, 20, 18), furMat, inkMat);
  skull.scale.set(1.05, 0.92, 1.24);

  const snout = addWithOutline(THREE, head, new THREE.SphereGeometry(0.185, 18, 16), darkFurMat, inkMat);
  snout.scale.set(1.0, 0.88, 1.15);
  snout.position.set(0, -0.04, 0.18);

  for (const s of [-1, 1]) {
    const ear = addWithOutline(THREE, head, new THREE.SphereGeometry(0.065, 10, 8), darkFurMat, inkMat);
    ear.scale.set(0.65, 1.0, 0.9);
    ear.position.set(s * 0.20, 0.16, -0.05);
  }

  const face = createFaceCanvas(THREE, drawCapybaraFace);
  const faceDecal = new THREE.Mesh(
    new THREE.SphereGeometry(0.252, 20, 16, Math.PI * 0.24, Math.PI * 0.52, Math.PI * 0.22, Math.PI * 0.56),
    new THREE.MeshBasicMaterial({ map: face.tex, transparent: true, depthWrite: false })
  );
  faceDecal.scale.set(1.04, 0.94, 1.28);
  faceDecal.position.set(0, -0.02, 0.08);
  head.add(faceDecal);

  function buildLimb(x, y, len, r, mat, isLeg) {
    const p = new THREE.Group();
    p.position.set(x, y, 0);
    (isLeg ? pelvis : spine).add(p);
    const geo = new THREE.CapsuleGeometry(r, len - r * 1.4, 8, 12);
    geo.translate(0, -len * 0.5, 0);
    addWithOutline(THREE, p, geo, mat, inkMat);
    const elbow = new THREE.Group();
    elbow.position.set(0, -len, 0);
    p.add(elbow);
    const hand = new THREE.Group();
    elbow.add(hand);
    const paw = addWithOutline(THREE, hand, new THREE.SphereGeometry(r * 1.12, 10, 8), darkFurMat, inkMat);
    if (isLeg) paw.scale.set(1.1, 0.7, 1.5);
    const socket = new THREE.Group();
    hand.add(socket);
    return isLeg ? { hip: p, knee: elbow, foot: hand } : { shoulder: p, elbow, hand, socket };
  }

  const armL = buildLimb(0.24, 0.36, 0.28, 0.055, furMat, false);
  const armR = buildLimb(-0.24, 0.36, 0.28, 0.055, furMat, false);
  const legL = buildLimb(0.11, 0.02, 0.36, 0.065, darkFurMat, true);
  const legR = buildLimb(-0.11, 0.02, 0.36, 0.065, darkFurMat, true);

  const rig = { kind: 'garry', root, pelvis, spine, neck, head, armL, armR, legL, legR, shadow, face, hipY, inkMat };
  poseChar(rig, { state: 'idle', t: 0 });
  return rig;
}

export function attachProp(rig, side, mesh, offset = [0, 0, 0], rot = [0, 0, 0]) {
  const arm = side === 'L' ? rig.armL : rig.armR;
  if (!arm?.socket) return;
  mesh.position.set(...offset);
  mesh.rotation.set(...rot);
  mesh.userData.attachedTo = rig.root.name || 'rig';
  arm.socket.add(mesh);
}

/**
 * Procedural animation pose driver with anticipation, follow-through, weight shift, and pupil look.
 */
export function poseChar(rig, p = {}) {
  const t = p.t ?? 0;
  const state = p.state || 'idle';
  const talk = p.talk ?? 0;
  const expr = p.expr || 'calm';
  const blink = p.blink ?? (Math.sin(t * 1.7 + (p.seed || 0)) > 0.965);

  rig.face.update(expr, blink, talk, p.blush ?? 0, p.lookX ?? 0, p.lookY ?? 0);

  rig.pelvis.position.set(0, rig.hipY, 0);
  rig.pelvis.rotation.set(0, 0, 0);
  rig.spine.rotation.set(0, 0, 0);
  rig.head.rotation.set(p.headPitch ?? 0, p.headYaw ?? 0, p.headRoll ?? 0);

  rig.armL.shoulder.rotation.set(0, 0, 0.14);
  rig.armR.shoulder.rotation.set(0, 0, -0.14);
  rig.armL.elbow.rotation.set(-0.22, 0, 0);
  rig.armR.elbow.rotation.set(-0.22, 0, 0);
  rig.legL.hip.rotation.set(0, 0, 0);
  rig.legR.hip.rotation.set(0, 0, 0);
  rig.legL.knee.rotation.set(0, 0, 0);
  rig.legR.knee.rotation.set(0, 0, 0);

  if (state === 'idle') {
    const b = Math.sin(t * 2.4);
    rig.pelvis.position.y = rig.hipY + b * 0.014;
    rig.pelvis.rotation.z = Math.sin(t * 1.1) * 0.02;
    rig.armL.shoulder.rotation.x = Math.sin(t * 1.6) * 0.05;
    rig.armR.shoulder.rotation.x = -Math.sin(t * 1.6) * 0.05;
  } else if (state === 'walk' || state === 'run') {
    const freq = state === 'run' ? 11.5 : 7.0;
    const amp = state === 'run' ? 0.78 : 0.46;
    const ph = t * freq;
    const sw = Math.sin(ph);
    rig.pelvis.position.y = rig.hipY + Math.abs(Math.cos(ph)) * (state === 'run' ? 0.07 : 0.035);
    rig.pelvis.rotation.z = sw * 0.045;
    rig.spine.rotation.x = state === 'run' ? 0.22 : 0.06;
    rig.legL.hip.rotation.x = sw * amp;
    rig.legR.hip.rotation.x = -sw * amp;
    rig.legL.knee.rotation.x = Math.max(0, -sw) * (amp * 0.85);
    rig.legR.knee.rotation.x = Math.max(0, sw) * (amp * 0.85);
    rig.armL.shoulder.rotation.x = -sw * amp * 0.8;
    rig.armR.shoulder.rotation.x = sw * amp * 0.8;
    rig.armL.elbow.rotation.x = -0.45;
    rig.armR.elbow.rotation.x = -0.45;
  } else if (state === 'sit') {
    rig.pelvis.position.y = rig.hipY - 0.25;
    rig.legL.hip.rotation.x = -1.38;
    rig.legR.hip.rotation.x = -1.38;
    rig.legL.knee.rotation.x = 1.38;
    rig.legR.knee.rotation.x = 1.38;
    rig.armL.shoulder.rotation.x = -0.4;
    rig.armR.shoulder.rotation.x = -0.4;
    rig.armL.elbow.rotation.x = -0.45;
    rig.armR.elbow.rotation.x = -0.45;
  } else if (state === 'saw') {
    // Rhythmic forward weight shift & arm-extension sawing right along rail gap
    const ph = t * 9.5;
    const stroke = Math.sin(ph);
    rig.pelvis.position.y = rig.hipY - 0.04 + Math.abs(stroke) * 0.015;
    rig.pelvis.rotation.z = -0.05;
    rig.spine.rotation.x = 0.34 + stroke * 0.08;
    rig.head.rotation.x += 0.16;
    rig.legL.hip.rotation.x = -0.25;
    rig.legR.hip.rotation.x = 0.25;
    rig.legL.knee.rotation.x = 0.32;
    rig.armR.shoulder.rotation.x = -0.92 + stroke * 0.32;
    rig.armR.elbow.rotation.x = -0.58 - stroke * 0.35;
    rig.armL.shoulder.rotation.x = -0.55;
  } else if (state === 'hold') {
    rig.spine.rotation.x = 0.08;
    rig.armR.shoulder.rotation.set(-0.95, 0.15, -0.18);
    rig.armR.elbow.rotation.x = -0.62;
    rig.armL.shoulder.rotation.set(-0.35, 0, 0.16);
  } else if (state === 'chop') {
    // Wind-up anticipation + rapid strike downward into trunk
    const cycle = (t * 1.4) % 1.0;
    const wind = cycle < 0.45 ? -(cycle / 0.45) : -1.0 + Math.pow((cycle - 0.45) / 0.55, 0.5) * 2.1;
    const strike = Math.max(-0.9, Math.min(1.1, wind));
    rig.spine.rotation.x = Math.max(-0.15, strike * 0.36);
    rig.pelvis.position.y = rig.hipY - Math.max(0, strike) * 0.05;
    rig.armR.shoulder.rotation.set(-1.35 + strike * 0.95, 0.12, -0.14);
    rig.armL.shoulder.rotation.set(-1.25 + strike * 0.95, -0.12, 0.14);
    rig.armR.elbow.rotation.x = -0.28;
    rig.armL.elbow.rotation.x = -0.28;
  } else if (state === 'laugh') {
    const ch = Math.sin(t * 16);
    rig.spine.rotation.x = -0.18 + ch * 0.08;
    rig.head.rotation.x -= 0.18 + ch * 0.09;
    rig.pelvis.position.y = rig.hipY + Math.abs(ch) * 0.022;
    rig.armL.shoulder.rotation.set(-0.45, 0, 0.55);
    rig.armR.shoulder.rotation.set(-0.45, 0, -0.55);
  } else if (state === 'shock' || state === 'recoil') {
    const sh = Math.sin(t * 24) * 0.025;
    rig.spine.rotation.x = -0.16;
    rig.armL.shoulder.rotation.set(-1.25, 0, 0.65);
    rig.armR.shoulder.rotation.set(-1.25, 0, -0.65);
    rig.pelvis.position.set(sh, rig.hipY + 0.05, 0);
  } else if (state === 'check_watch') {
    // Raise left forearm cleanly to check wristwatch while glancing down with subtle head tilt
    const nod = Math.sin(t * 4.5) * 0.04;
    rig.spine.rotation.x = 0.08 + nod * 0.4;
    rig.head.rotation.x = 0.28 + nod;
    rig.head.rotation.y = (p.headYaw ?? 0.22);
    rig.armL.shoulder.rotation.set(-0.85, -0.35, 0.15);
    rig.armL.elbow.rotation.set(-1.25, 0.3, 0);
    rig.armR.shoulder.rotation.set(-0.22, 0, -0.14);
  } else if (state === 'carry_bags') {
    // Weighted trudge carrying heavy shopping bags (wide hip sway, slight forward slouch)
    const ph = t * 6.2;
    const sw = Math.sin(ph);
    rig.pelvis.position.y = rig.hipY - 0.02 + Math.abs(Math.cos(ph)) * 0.028;
    rig.pelvis.rotation.z = sw * 0.055;
    rig.spine.rotation.x = 0.12;
    rig.legL.hip.rotation.x = sw * 0.38;
    rig.legR.hip.rotation.x = -sw * 0.38;
    rig.legL.knee.rotation.x = Math.max(0, -sw) * 0.45;
    rig.legR.knee.rotation.x = Math.max(0, sw) * 0.45;
    rig.armL.shoulder.rotation.set(-0.18, 0, 0.28 + sw * 0.04);
    rig.armR.shoulder.rotation.set(-0.18, 0, -0.28 - sw * 0.04);
    rig.armL.elbow.rotation.x = -0.25;
    rig.armR.elbow.rotation.x = -0.25;
  } else if (state === 'dizzy') {
    // Mesmerized glazed walk / head bobbing side to side admiring shop lights
    const sway = Math.sin(t * 3.0);
    rig.spine.rotation.z = sway * 0.08;
    rig.head.rotation.y = sway * 0.45;
    rig.head.rotation.z = -sway * 0.12;
    rig.armL.shoulder.rotation.set(-0.55, 0, 0.24);
    rig.armR.shoulder.rotation.set(-0.55, 0, -0.24);
  }

  if (p.armR) {
    rig.armR.shoulder.rotation.set(p.armR[0] ?? rig.armR.shoulder.rotation.x, p.armR[1] ?? 0, p.armR[2] ?? rig.armR.shoulder.rotation.z);
  }
  if (p.armL) {
    rig.armL.shoulder.rotation.set(p.armL[0] ?? rig.armL.shoulder.rotation.x, p.armL[1] ?? 0, p.armL[2] ?? rig.armL.shoulder.rotation.z);
  }
}
