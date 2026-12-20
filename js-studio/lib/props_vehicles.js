import { INK, oval, rrect, path2d, seg, mixHex } from './palette.js';

function makeSpokedWheel3D(T, radius, tireW, matTire, matRim, spokeCount = 10, rotZ = 0) {
  const wg = new T.Group();
  const torus = new T.Mesh(new T.TorusGeometry(radius, tireW, 10, 24), matTire);
  torus.castShadow = true;
  wg.add(torus);
  const rim = new T.Mesh(new T.TorusGeometry(radius * 0.86, tireW * 0.45, 8, 20), matRim);
  wg.add(rim);
  const hub = new T.Mesh(new T.CylinderGeometry(tireW * 1.1, tireW * 1.1, tireW * 2.2, 10), matRim);
  hub.rotation.x = Math.PI / 2;
  wg.add(hub);
  for (let i = 0; i < spokeCount; i++) {
    const a = (i / spokeCount) * Math.PI * 2 + rotZ;
    const sp = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, radius * 1.72, 6), matRim);
    sp.position.set(Math.cos(a) * 0.001, Math.sin(a) * 0.001, 0);
    sp.rotation.z = a;
    wg.add(sp);
  }
  return wg;
}

function makeTube3D(T, p1, p2, r, mat) {
  const v1 = new T.Vector3(...p1), v2 = new T.Vector3(...p2);
  const len = v1.distanceTo(v2);
  const m = new T.Mesh(new T.CylinderGeometry(r, r, len, 8), mat);
  m.position.copy(v1).add(v2).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v2.clone().sub(v1).normalize());
  m.castShadow = true;
  return m;
}

export function buildVehicle3D(T, name, opts = {}) {
  const nm = name.toLowerCase();
  const wheelAng = opts.wheelAngle || 0;
  const pedalAng = opts.pedalAngle || 0;
  const steerAng = opts.steerAngle || 0;

  const matTire = new T.MeshLambertMaterial({ color: 0x222026 });
  const matRim = new T.MeshStandardMaterial({ color: 0xd0d7de, roughness: 0.35, metalness: 0.6 });
  const matDark = new T.MeshLambertMaterial({ color: 0x2b242a });
  const matGlass = new T.MeshLambertMaterial({ color: 0x99d6eb, transparent: true, opacity: 0.58 });
  const matLamp = new T.MeshBasicMaterial({ color: 0xfff3a8 });

  const g = new T.Group();
  const box = (w, h, d, x, y, z, mat) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const cyl = (rt, rb, h, x, y, z, mat, rx = 0, rz = 0) => {
    const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, 14), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, 0, rz);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  };

  if (nm.includes('bicycle')) {
    // Real-world Hero bicycle: 1.72m long, 0.34m wheel radius, diamond frame, handlebars, saddle, rotating pedals
    const matFrame = new T.MeshStandardMaterial({ color: opts.color ?? 0x165e57, roughness: 0.4, metalness: 0.35 });
    const matLeather = new T.MeshLambertMaterial({ color: 0x542c1e });
    const wr = 0.34;
    const rearW = makeSpokedWheel3D(T, wr, 0.026, matTire, matRim, 12, wheelAng);
    rearW.position.set(-0.52, wr, 0);
    g.add(rearW);

    const frontGroup = new T.Group();
    frontGroup.position.set(0.54, 0, 0);
    frontGroup.rotation.y = steerAng;
    const frontW = makeSpokedWheel3D(T, wr, 0.026, matTire, matRim, 12, wheelAng);
    frontW.position.set(0, wr, 0);
    frontGroup.add(frontW);
    // Fork + headstem + handlebars + headlamp
    frontGroup.add(makeTube3D(T, [0, wr, 0.03], [-0.1, 0.78, 0.015], 0.014, matFrame));
    frontGroup.add(makeTube3D(T, [0, wr, -0.03], [-0.1, 0.78, -0.015], 0.014, matFrame));
    frontGroup.add(makeTube3D(T, [-0.1, 0.78, 0], [-0.14, 0.96, 0], 0.015, matRim));
    frontGroup.add(makeTube3D(T, [-0.14, 0.96, -0.24], [-0.14, 0.96, 0.24], 0.013, matRim));
    // Grips
    for (const sz of [-0.23, 0.23]) {
      const grip = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.1, 10), matDark);
      grip.position.set(-0.14, 0.96, sz); grip.rotation.x = Math.PI / 2;
      frontGroup.add(grip);
    }
    const lamp = new T.Mesh(new T.CylinderGeometry(0.035, 0.028, 0.07, 10), matLamp);
    lamp.position.set(-0.04, 0.76, 0); lamp.rotation.z = Math.PI / 2;
    frontGroup.add(lamp);
    g.add(frontGroup);

    // Diamond frame tubes: BB=[-0.06, 0.30], SeatTop=[-0.22, 0.76], HeadTop=[0.42, 0.80], HeadBot=[0.44, 0.68]
    const bb = [-0.06, 0.31, 0], seatT = [-0.22, 0.76, 0], headT = [0.42, 0.78, 0], headB = [0.44, 0.68, 0];
    g.add(makeTube3D(T, bb, seatT, 0.016, matFrame));
    g.add(makeTube3D(T, seatT, headT, 0.016, matFrame));
    g.add(makeTube3D(T, bb, headB, 0.018, matFrame));
    g.add(makeTube3D(T, headB, headT, 0.018, matFrame));
    g.add(makeTube3D(T, [-0.52, wr, 0.035], bb, 0.012, matFrame));
    g.add(makeTube3D(T, [-0.52, wr, -0.035], bb, 0.012, matFrame));
    g.add(makeTube3D(T, [-0.52, wr, 0.035], seatT, 0.011, matFrame));
    g.add(makeTube3D(T, [-0.52, wr, -0.035], seatT, 0.011, matFrame));
    // Rear carrier rack
    box(0.36, 0.02, 0.15, -0.50, 0.74, 0, matDark);
    // Leather saddle
    g.add(makeTube3D(T, seatT, [-0.25, 0.88, 0], 0.013, matRim));
    box(0.22, 0.045, 0.13, -0.25, 0.90, 0, matLeather);
    // Chainring + crank arms + pedals
    cyl(0.095, 0.095, 0.015, -0.06, 0.31, 0.04, matRim, Math.PI / 2);
    for (const side of [1, -1]) {
      const a = pedalAng + (side < 0 ? Math.PI : 0);
      const px = -0.06 + Math.cos(a) * 0.14;
      const py = 0.31 + Math.sin(a) * 0.14;
      g.add(makeTube3D(T, [-0.06, 0.31, side * 0.055], [px, py, side * 0.065], 0.01, matRim));
      box(0.08, 0.025, 0.06, px, py, side * 0.1, matDark);
    }
    return g;
  }

  if (nm.includes('auto rickshaw')) {
    // Authentic Indian 3-wheel Auto-Rickshaw (2.5m L x 1.28m W x 1.72m H)
    const matGreen = new T.MeshLambertMaterial({ color: 0x16784f });
    const matYellow = new T.MeshLambertMaterial({ color: 0xf4b928 });
    const matCanopy = new T.MeshLambertMaterial({ color: 0x202229 });

    // 1 Front wheel (+0.92 X) + 2 Rear wheels (-0.75 X)
    const fw = makeSpokedWheel3D(T, 0.21, 0.055, matTire, matRim, 6, wheelAng);
    fw.position.set(0.92, 0.21, 0);
    g.add(fw);
    for (const sz of [-0.52, 0.52]) {
      const rw = makeSpokedWheel3D(T, 0.22, 0.06, matTire, matRim, 6, wheelAng);
      rw.position.set(-0.75, 0.22, sz);
      g.add(rw);
    }

    // Chassis floor & front cowl nose
    box(1.95, 0.12, 1.12, 0.05, 0.30, 0, matDark);
    box(0.55, 0.56, 0.86, 0.78, 0.62, 0, matGreen);
    box(0.52, 0.24, 0.88, 0.76, 0.94, 0, matYellow);
    // Front wheel mudguard
    box(0.38, 0.14, 0.22, 0.94, 0.42, 0, matYellow);
    // Dual round headlights + indicators
    for (const sz of [-0.28, 0.28]) {
      cyl(0.065, 0.065, 0.05, 1.07, 0.72, sz, matLamp, 0, Math.PI / 2);
      box(0.04, 0.05, 0.08, 1.06, 0.86, sz * 1.3, matYellow);
    }
    // Windshield frame + glass
    const ws = box(0.05, 0.56, 0.86, 0.66, 1.30, 0, matGlass);
    ws.rotation.z = 0.24;
    const wFrame = box(0.07, 0.60, 0.92, 0.66, 1.30, 0, matYellow);
    wFrame.rotation.z = 0.24;
    wFrame.scale.set(0.5, 1, 0.06);
    // Driver seat + handlebar
    box(0.32, 0.12, 0.44, 0.34, 0.58, 0, matDark);
    g.add(makeTube3D(T, [0.58, 0.78, 0], [0.52, 0.98, 0], 0.018, matDark));
    g.add(makeTube3D(T, [0.52, 0.98, -0.22], [0.52, 0.98, 0.22], 0.015, matRim));
    // Rear passenger cabin body (green lower + yellow stripe + rear bench)
    box(1.15, 0.54, 1.16, -0.45, 0.62, 0, matGreen);
    box(1.16, 0.16, 1.18, -0.45, 0.92, 0, matYellow);
    box(0.38, 0.14, 1.04, -0.58, 0.58, 0, matDark); // seat cushion
    box(0.12, 0.48, 1.04, -0.86, 0.84, 0, matDark); // backrest
    // Canopy struts & arched black canvas roof
    for (const [sx, sz] of [[0.54, -0.42], [0.54, 0.42], [-0.95, -0.52], [-0.95, 0.52]]) {
      g.add(makeTube3D(T, [sx, 0.98, sz], [sx - 0.06, 1.62, sz], 0.016, matRim));
    }
    box(1.62, 0.14, 1.14, -0.22, 1.66, 0, matCanopy);
    box(1.42, 0.09, 1.02, -0.22, 1.74, 0, matCanopy);
    return g;
  }

  if (nm.includes('handcart') || nm.includes('thela')) {
    const matWood = new T.MeshLambertMaterial({ color: 0x8d4a2c });
    for (const [wx, wz] of [[-0.55, -0.52], [-0.55, 0.52], [0.55, -0.52], [0.55, 0.52]]) {
      const w = makeSpokedWheel3D(T, 0.28, 0.04, matTire, matWood, 8, wheelAng);
      w.position.set(wx, 0.28, wz);
      g.add(w);
    }
    box(1.75, 0.08, 1.02, 0, 0.72, 0, matWood);
    box(1.75, 0.16, 0.06, 0, 0.82, 0.48, matWood);
    box(1.75, 0.16, 0.06, 0, 0.82, -0.48, matWood);
    g.add(makeTube3D(T, [-0.88, 0.72, -0.35], [-1.25, 0.88, -0.35], 0.02, matWood));
    g.add(makeTube3D(T, [-0.88, 0.72, 0.35], [-1.25, 0.88, 0.35], 0.02, matWood));
    return g;
  }

  if (nm.includes('bus') || nm.includes('truck') || nm.includes('van') || nm.includes('train')) {
    const isBus = nm.includes('bus') || nm.includes('train');
    const L = isBus ? 4.4 : 3.2;
    const H = isBus ? 2.1 : 1.75;
    const W = 1.55;
    const bodyCol = nm.includes('bus') ? 0xd94336 : (nm.includes('van') ? 0xf2f0e6 : 0x3a648f);
    const matBody = new T.MeshLambertMaterial({ color: opts.color ?? bodyCol });
    box(L, H * 0.52, W, 0, 0.48 + H * 0.26, 0, matBody);
    box(L * 0.94, H * 0.38, W * 0.96, -L * 0.02, 0.48 + H * 0.68, 0, matGlass);
    box(L * 0.96, 0.12, W * 0.98, 0, 0.48 + H * 0.9, 0, matBody);
    for (const wx of [-L * 0.32, L * 0.32]) {
      for (const wz of [-W * 0.48, W * 0.48]) {
        const rw = makeSpokedWheel3D(T, 0.34, 0.11, matTire, matRim, 6, wheelAng);
        rw.position.set(wx, 0.34, wz);
        g.add(rw);
      }
    }
    for (const wz of [-W * 0.34, W * 0.34]) {
      cyl(0.08, 0.08, 0.05, L * 0.51, 0.68, wz, matLamp, 0, Math.PI / 2);
    }
    return g;
  }

  // Sedans, taxis, jeeps, cycle rickshaw, scooter, motorbike
  const isTwoWheel = nm.includes('scooter') || nm.includes('motorbike');
  if (isTwoWheel) {
    const matBody = new T.MeshLambertMaterial({ color: opts.color ?? (nm.includes('scooter') ? 0x4ca6a8 : 0xb8352e) });
    for (const wx of [-0.52, 0.54]) {
      const w = makeSpokedWheel3D(T, 0.24, 0.05, matTire, matRim, 8, wheelAng);
      w.position.set(wx, 0.24, 0);
      g.add(w);
    }
    box(0.82, 0.24, 0.26, -0.04, 0.42, 0, matBody);
    box(0.42, 0.10, 0.24, -0.18, 0.62, 0, matDark);
    g.add(makeTube3D(T, [0.46, 0.28, 0], [0.34, 0.88, 0], 0.024, matBody));
    g.add(makeTube3D(T, [0.34, 0.88, -0.24], [0.34, 0.88, 0.24], 0.016, matRim));
    cyl(0.055, 0.055, 0.06, 0.45, 0.78, 0, matLamp, 0, Math.PI / 2);
    return g;
  }

  const matCar = new T.MeshLambertMaterial({ color: opts.color ?? (nm.includes('taxi') ? 0xebb62d : nm.includes('police') ? 0x263f6e : 0xc94238) });
  box(2.55, 0.52, 1.24, 0, 0.52, 0, matCar);
  box(1.35, 0.44, 1.12, -0.12, 0.98, 0, matGlass);
  box(1.18, 0.08, 1.10, -0.14, 1.22, 0, matCar);
  for (const wx of [-0.82, 0.82]) {
    for (const wz of [-0.58, 0.58]) {
      const w = makeSpokedWheel3D(T, 0.24, 0.08, matTire, matRim, 6, wheelAng);
      w.position.set(wx, 0.24, wz);
      g.add(w);
    }
  }
  for (const wz of [-0.42, 0.42]) cyl(0.07, 0.07, 0.04, 1.28, 0.56, wz, matLamp, 0, Math.PI / 2);
  return g;
}

export function drawVehicle2D(c, name, opts = {}) {
  const nm = name.toLowerCase();
  const { wheelAngle = 0, pedalAngle = 0 } = opts;

  if (nm.includes('bicycle')) {
    const drawWheel = (cx, cy, r) => {
      oval(c, cx, cy, r, r, null, 2.4, 0, INK);
      oval(c, cx, cy, r * 0.82, r * 0.82, null, 1.0, 0, '#9aa5b5');
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + wheelAngle;
        seg(c, cx, cy, cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8, 0.8, '#667585');
      }
      oval(c, cx, cy, 2.5, 2.5, '#d0d7de', 1.0);
    };
    drawWheel(-16, 4, 10.5);
    drawWheel(17, 4, 10.5);
    // Diamond frame
    path2d(c, 'M-16 4 L-2 4 L-6 -10 L11 -10 L17 4 M-2 4 L11 -10 L10 -15 M-6 -10 L-7 -15', null, 2.1, '#126960');
    // Handlebars & Saddle
    seg(c, 8, -15, 13, -15, 2.4, INK);
    rrect(c, -11, -16.5, 8, 3, 1.2, '#542c1e', 1.0);
    // Rotating pedal crank
    oval(c, -2, 4, 3.2, 3.2, '#9aa5b5', 1.0);
    seg(c, -2, 4, -2 + Math.cos(pedalAngle) * 5, 4 + Math.sin(pedalAngle) * 5, 1.6, INK);
    return true;
  }

  if (nm.includes('auto rickshaw')) {
    oval(c, -14, 11, 5.5, 5.5, '#242028', 1.4);
    oval(c, 16, 11, 5.2, 5.2, '#242028', 1.4);
    oval(c, -14, 11, 2.2, 2.2, '#cfd6dc');
    oval(c, 16, 11, 2.2, 2.2, '#cfd6dc');
    // Body + canopy
    path2d(c, 'M-20 9 L-20 -4 L-6 -4 L-4 -16 L12 -15 L20 2 L20 9 Z', '#16784f', 1.6);
    path2d(c, 'M-20 -4 L-4 -4 L-4 -14 L12 -13 L16 -2 L-20 -2 Z', '#f4b928', 1.2);
    path2d(c, 'M-19 -17 Q-2 -22 14 -16 L12 -4 L-19 -4 Z', '#23262e', 1.5);
    path2d(c, 'M10 -14 L17 -2 L11 -2 Z', '#a9e2f5', 1.0);
    oval(c, 19.5, 3, 2.4, 2.4, '#fff3a8', 0.9);
    return true;
  }
  return false;
}
