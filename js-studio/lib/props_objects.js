import { INK, oval, rrect, path2d, seg, mixHex } from './palette.js';

/**
 * Bespoke 3D & 2D builders for kitchen utensils, packaging, kirana retail,
 * furniture, documents, electronics, workshop tools, and street furniture.
 * Real-world scale in meters (grounded at local y=0).
 */
export function buildObject3D(T, spec, opts = {}) {
  const nm = spec.name.toLowerCase();
  const col = opts.color ?? parseInt(spec.color.slice(1), 16);
  const matMain = opts.material || new T.MeshLambertMaterial({ color: col });
  const matWood = new T.MeshLambertMaterial({ color: 0x89412c });
  const matDark = new T.MeshLambertMaterial({ color: 0x3b2622 });
  const matBrass = new T.MeshStandardMaterial({ color: 0xd9a83c, roughness: 0.35, metalness: 0.6 });
  const matSteel = new T.MeshStandardMaterial({ color: 0xd0d7de, roughness: 0.3, metalness: 0.65 });
  const matCream = new T.MeshLambertMaterial({ color: 0xfff3d4 });
  const matGlass = new T.MeshLambertMaterial({ color: 0xcbeaf2, transparent: true, opacity: 0.6 });

  const g = new T.Group();
  const box = (w, h, d, x, y, z, m = matMain) => {
    const o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o;
  };
  const cyl = (rt, rb, h, x, y, z, m = matMain, rx = 0, rz = 0) => {
    const o = new T.Mesh(new T.CylinderGeometry(rt, rb, h, 16), m);
    o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o;
  };

  // --- KITCHEN UTENSILS ---
  if (nm.includes('kettle')) {
    cyl(0.065, 0.095, 0.16, 0, 0.085, 0, matBrass); // body
    cyl(0.070, 0.070, 0.015, 0, 0.17, 0, matBrass); // lid rim
    const dome = new T.Mesh(new T.SphereGeometry(0.062, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), matBrass);
    dome.position.set(0, 0.17, 0); g.add(dome);
    cyl(0.014, 0.014, 0.025, 0, 0.24, 0, matDark); // knob
    // Curved spout
    const sp = cyl(0.014, 0.022, 0.12, 0.095, 0.12, 0, matBrass, 0, -0.72);
    sp.castShadow = true;
    // Arched handle
    const handle = new T.Mesh(new T.TorusGeometry(0.075, 0.011, 8, 16, Math.PI), matDark);
    handle.position.set(0, 0.175, 0); handle.castShadow = true; g.add(handle);
    return g;
  }
  if (nm.includes('tiffin dabba')) {
    for (let i = 0; i < 3; i++) {
      cyl(0.068, 0.068, 0.055, 0, 0.03 + i * 0.062, 0, matSteel);
      cyl(0.070, 0.070, 0.008, 0, 0.058 + i * 0.062, 0, matDark);
    }
    box(0.012, 0.21, 0.018, -0.072, 0.11, 0, matSteel);
    box(0.012, 0.21, 0.018, 0.072, 0.11, 0, matSteel);
    box(0.156, 0.014, 0.02, 0, 0.22, 0, matSteel);
    return g;
  }
  if (nm.includes('gas stove')) {
    box(0.68, 0.09, 0.38, 0, 0.045, 0, matSteel);
    for (const bx of [-0.18, 0.18]) {
      cyl(0.08, 0.09, 0.025, bx, 0.10, 0, matBrass);
      box(0.18, 0.015, 0.02, bx, 0.115, 0, matDark);
      box(0.02, 0.015, 0.18, bx, 0.115, 0, matDark);
      cyl(0.022, 0.022, 0.02, bx, 0.045, 0.20, matDark, Math.PI / 2);
    }
    return g;
  }
  if (nm.includes('pressure cooker')) {
    cyl(0.12, 0.11, 0.17, 0, 0.085, 0, matSteel);
    cyl(0.125, 0.125, 0.025, 0, 0.18, 0, matSteel);
    cyl(0.018, 0.022, 0.04, 0, 0.21, 0, matBrass); // whistle
    box(0.12, 0.024, 0.032, 0.16, 0.14, 0, matDark); // handle
    box(0.06, 0.024, 0.032, -0.14, 0.14, 0, matDark);
    return g;
  }
  if (nm.includes('chai glass') || nm.includes('kulhad') || nm.includes('tumbler') || nm.includes('cup')) {
    const isClay = nm.includes('kulhad');
    cyl(0.036, 0.026, 0.095, 0, 0.048, 0, isClay ? new T.MeshLambertMaterial({ color: 0xb8633b }) : matGlass);
    cyl(0.032, 0.025, 0.065, 0, 0.040, 0, new T.MeshLambertMaterial({ color: 0xc97834 }));
    return g;
  }
  if (nm.includes('matka')) {
    const body = new T.Mesh(new T.SphereGeometry(0.16, 14, 12), new T.MeshLambertMaterial({ color: 0xa85138 }));
    body.position.set(0, 0.15, 0); body.castShadow = true; g.add(body);
    cyl(0.08, 0.06, 0.07, 0, 0.30, 0, new T.MeshLambertMaterial({ color: 0xa85138 }));
    cyl(0.09, 0.09, 0.015, 0, 0.33, 0, matBrass);
    return g;
  }

  // --- KIRANA PACKAGING & RETAIL ---
  if (nm.includes('chik sachet sealed')) {
    box(0.065, 0.095, 0.018, 0, 0.05, 0, new T.MeshLambertMaterial({ color: 0x108878 }));
    box(0.068, 0.010, 0.020, 0, 0.096, 0, matCream);
    box(0.068, 0.010, 0.020, 0, 0.008, 0, matCream);
    box(0.046, 0.038, 0.022, 0, 0.052, 0, new T.MeshLambertMaterial({ color: 0xc9322c }));
    return g;
  }
  if (nm.includes('wrapper empty')) {
    const c = nm.includes('chik') ? 0x108070 : (nm.includes('red') ? 0xce3451 : (nm.includes('blue') ? 0x2879b7 : (nm.includes('green') ? 0x4e8a42 : 0xef8b1e)));
    const m = box(0.068, 0.008, 0.078, 0, 0.006, 0, new T.MeshLambertMaterial({ color: c }));
    m.rotation.z = 0.08;
    box(0.042, 0.009, 0.042, 0, 0.007, 0, matCream);
    return g;
  }
  if (nm.includes('biscuit tin') || nm.includes('oil tin')) {
    const h = nm.includes('oil') ? 0.34 : 0.26;
    const w = nm.includes('oil') ? 0.23 : 0.21;
    box(w, h, w, 0, h / 2, 0, nm.includes('oil') ? matBrass : new T.MeshLambertMaterial({ color: 0xc43b33 }));
    box(w + 0.006, h * 0.42, w + 0.006, 0, h * 0.5, 0, matCream);
    cyl(0.026, 0.026, 0.02, 0, h + 0.01, 0, matBrass);
    return g;
  }
  if (nm.includes('scale') && !nm.includes('weight')) {
    cyl(0.02, 0.08, 0.03, 0, 0.015, 0, matBrass);
    cyl(0.01, 0.01, 0.36, 0, 0.19, 0, matBrass);
    box(0.38, 0.016, 0.016, 0, 0.37, 0, matBrass);
    for (const sx of [-0.16, 0.16]) {
      cyl(0.004, 0.004, 0.20, sx, 0.26, 0, matDark);
      cyl(0.075, 0.055, 0.025, sx, 0.15, 0, matBrass);
    }
    return g;
  }
  if (nm.includes('display jar') || nm.includes('spice jar')) {
    cyl(0.075, 0.075, 0.20, 0, 0.10, 0, matGlass);
    cyl(0.064, 0.064, 0.13, 0, 0.075, 0, matMain);
    cyl(0.078, 0.078, 0.035, 0, 0.21, 0, new T.MeshLambertMaterial({ color: 0xd43832 }));
    return g;
  }
  if (nm.includes('ceiling fan')) {
    cyl(0.02, 0.02, 0.28, 0, 0.14, 0, matCream);
    cyl(0.11, 0.11, 0.07, 0, 0.04, 0, matBrass);
    for (let i = 0; i < 3; i++) {
      const b = new T.Mesh(new T.BoxGeometry(0.54, 0.012, 0.11), matCream);
      const a = (i / 3) * Math.PI * 2;
      b.position.set(Math.cos(a) * 0.32, 0.04, Math.sin(a) * 0.32);
      b.rotation.y = -a;
      g.add(b);
    }
    return g;
  }

  // --- FURNITURE & STREET ---
  if (nm.includes('counter') || nm.includes('desk') || nm.includes('table')) {
    const w = nm.includes('counter') ? 1.8 : 1.25;
    const h = nm.includes('counter') ? 0.84 : 0.75;
    const d = nm.includes('counter') ? 0.62 : 0.68;
    box(w, 0.07, d, 0, h, 0, matWood);
    if (nm.includes('counter')) {
      box(w - 0.08, h - 0.06, d - 0.08, 0, (h - 0.06) / 2, 0, matWood);
    } else {
      for (const sx of [-w * 0.44, w * 0.44]) for (const sz of [-d * 0.4, d * 0.4]) box(0.06, h, 0.06, sx, h / 2, sz, matDark);
    }
    return g;
  }
  if (nm.includes('chair') || nm.includes('bench') || nm.includes('throne')) {
    const w = nm.includes('bench') ? 1.45 : 0.50;
    box(w, 0.06, 0.46, 0, 0.45, 0, matWood);
    box(w, 0.48, 0.06, 0, 0.72, -0.20, matWood);
    for (const sx of [-w * 0.44, w * 0.44]) for (const sz of [-0.18, 0.18]) box(0.05, 0.45, 0.05, sx, 0.225, sz, matDark);
    return g;
  }
  if (nm.includes('shelf') || nm.includes('almirah') || nm.includes('bookcase')) {
    const w = 1.2, h = 1.75, d = 0.38;
    box(0.05, h, d, -w / 2, h / 2, 0, matWood);
    box(0.05, h, d, w / 2, h / 2, 0, matWood);
    for (let j = 0; j < 4; j++) box(w, 0.04, d, 0, 0.18 + j * 0.48, 0, matWood);
    return g;
  }
  if (nm.includes('postbox')) {
    const red = new T.MeshLambertMaterial({ color: 0xc92a2a });
    cyl(0.20, 0.20, 1.05, 0, 0.525, 0, red);
    cyl(0.24, 0.22, 0.16, 0, 1.08, 0, matDark);
    box(0.18, 0.04, 0.06, 0, 0.88, 0.19, matDark);
    return g;
  }
  if (nm.includes('tree')) {
    const matLeaf = new T.MeshLambertMaterial({ color: 0x4b8747 });
    cyl(0.11, 0.17, 1.65, 0, 0.825, 0, matWood);
    for (const [cx, cy, cz, r] of [[0, 2.0, 0, 0.75], [-0.45, 1.85, 0.2, 0.55], [0.45, 1.85, -0.15, 0.55], [0, 2.4, 0.1, 0.52]]) {
      const m = new T.Mesh(new T.SphereGeometry(r, 10, 8), matLeaf);
      m.position.set(cx, cy, cz); m.castShadow = true; g.add(m);
    }
    return g;
  }
  if (nm.includes('streetlamp') || nm.includes('electric pole')) {
    cyl(0.045, 0.075, 2.8, 0, 1.4, 0, matDark);
    box(0.65, 0.05, 0.05, 0.30, 2.75, 0, matDark);
    box(0.22, 0.08, 0.16, 0.58, 2.68, 0, new T.MeshBasicMaterial({ color: 0xfff0aa }));
    return g;
  }
  if (nm.includes('bahi khata') || nm.includes('ledger')) {
    box(0.26, 0.045, 0.34, 0, 0.025, 0, new T.MeshLambertMaterial({ color: 0x9e2a2b }));
    box(0.24, 0.036, 0.32, 0, 0.025, 0, matCream);
    return g;
  }

  return null; // Caller checks null -> explicitly marked PLANNED / PROTOTYPE, never silently disguised!
}

export function drawObject2D(c, spec, opts = {}) {
  const nm = spec.name.toLowerCase();
  const { state = 'normal', steamPhase = 0, tilt = 0 } = opts;

  if (nm.includes('chik sachet sealed')) {
    path2d(c, 'M-9 -1 L-6 0 -3 -1 0 0 3 -1 6 0 9 -1 9 23 6 22 3 23 0 22 -3 23 -6 22 -9 23 Z', '#0e8575', 1.1);
    rrect(c, -8, 2, 16, 17, 1.5, '#149c89');
    seg(c, -8, 2, 8, 2, 1.1, '#ffe48d');
    seg(c, -8, 20, 8, 20, 1.1, '#ffe48d');
    oval(c, 0, 10.5, 6.8, 5.2, '#fff8da', 0.7, 0, '#d43a35');
    c.fillStyle = '#c42b28'; c.font = '900 5.6px Arial Black, Arial'; c.textAlign = 'center';
    c.fillText('CHIK', 0, 12.4);
    path2d(c, 'M-7 4 L7 9 L-5 8 Z', '#ffffff4d');
    return true;
  }
  if (nm.includes('chik wrapper empty')) {
    path2d(c, 'M-8 3 L-4 6 L0 2 L4 7 L8 3 L10 13 L7 21 L1 19 L-4 22 L-9 18 L-6 11 Z', '#108070', 1.1);
    path2d(c, 'M-6 7 L-1 13 L5 8 M-5 15 L2 12 L7 17', null, 0.9, '#084b41');
    oval(c, 0, 12, 5.6, 4.0, '#fff2c4', 0.6, -0.15, '#c42b28');
    c.fillStyle = '#c42b28'; c.font = '900 4.8px Arial Black, Arial'; c.textAlign = 'center';
    c.fillText('CHIK', 0, 13.6);
    return true;
  }
  if (nm.includes('mixed wrapper')) {
    const col = nm.includes('red') ? '#ce3451' : nm.includes('blue') ? '#2879b7' : nm.includes('green') ? '#4e8a42' : '#ef8b1e';
    const sym = nm.includes('red') ? '✦' : nm.includes('blue') ? '●' : nm.includes('green') ? '❋' : '◆';
    path2d(c, 'M-8 2 L-3 5 L2 1 L7 5 L9 14 L5 21 L-1 19 L-7 21 L-9 12 Z', col, 1.0);
    path2d(c, 'M-5 7 L2 13 L6 9 M-6 15 L3 17', null, 0.8, '#291c3088');
    oval(c, 0, 11, 5.0, 4.4, '#fff8da', 0.5);
    c.fillStyle = col; c.font = '900 7px Georgia'; c.textAlign = 'center';
    c.fillText(sym, 0, 13.5);
    return true;
  }
  if (nm.includes('kettle')) {
    c.save(); c.rotate(tilt);
    // Body + domed lid + finial + curved spout + arched top handle
    path2d(c, 'M-9 10 L-7 -6 L7 -6 L9 10 Q0 12 -9 10 Z', '#d4a33b', 1.3);
    path2d(c, 'M-7 -6 Q0 -12 7 -6 Z', '#ebbc52', 1.2);
    oval(c, 0, -11, 2.0, 1.8, '#3b2622', 0.9);
    // Curved spout
    path2d(c, 'M7 3 Q14 0 15 -7 L12 -8 Q10 -2 7 -1 Z', '#d4a33b', 1.2);
    // Top handle arc
    path2d(c, 'M-7 -4 Q-13 -16 0 -17 Q13 -16 7 -4', null, 2.2, '#3b2622');
    c.restore();
    return true;
  }
  if (nm.includes('tiffin dabba')) {
    for (let i = 0; i < 3; i++) {
      rrect(c, -7, 4 - i * 7, 14, 6.5, 1.5, '#d0d7de', 1.1);
    }
    path2d(c, 'M-8 10 L-8 -11 L8 -11 L8 10 M-5 -11 Q0 -16 5 -11', null, 1.5, INK);
    return true;
  }
  if (nm.includes('chai glass') || nm.includes('kulhad') || nm.includes('tumbler') || nm.includes('cup')) {
    const isClay = nm.includes('kulhad');
    path2d(c, 'M-8 -10 L8 -10 L6 10 Q0 12 -6 10 Z', isClay ? '#b8633b' : '#dcf0f5cc', 1.3);
    path2d(c, 'M-7 -4 L7 -4 L5.5 9 Q0 10.5 -5.5 9 Z', '#c97834', 0.8);
    oval(c, 0, -4, 6.8, 2.0, '#e39850', 0.7);
    if (!isClay) seg(c, -4, -3, -3, 8, 0.9, '#ffffffaa');
    for (let k = -1; k <= 1; k += 2) {
      const ph = steamPhase + k * 0.9;
      path2d(c, `M${k * 2.5} -8 Q${k * 5 + Math.sin(ph) * 2.5} -15 ${k * 1.5} -22`, null, 1.3, '#fff9eeb8');
    }
    return true;
  }
  if (nm.includes('rule flip card') || nm.includes('price')) {
    rrect(c, -16, -12, 32, 24, 2, state === 'chik' ? '#125852' : '#fff4d6', 1.4);
    rrect(c, -13, -9, 26, 18, 1.5, state === 'chik' ? '#19756d' : '#fffaeb', 0.8);
    c.fillStyle = state === 'chik' ? '#ffdf6b' : '#b82e2e';
    c.font = '900 6.6px Arial Black, Arial'; c.textAlign = 'center';
    c.fillText(state === 'chik' ? 'SIRF CHIK' : 'ANY 5 FREE', 0, 2.5);
    return true;
  }
  if (nm.includes('bahi khata') || nm.includes('ledger')) {
    rrect(c, -11, -14, 22, 28, 2, '#9e2a2b', 1.3);
    rrect(c, -8, -11, 16, 22, 1, '#fff3d6', 0.7);
    seg(c, 0, -11, 0, 11, 1.0, '#b53b3b');
    return true;
  }
  if (nm.includes('rupee') || nm.includes('note')) {
    rrect(c, -12, -6, 24, 12, 1.5, '#68a363', 1.1);
    oval(c, 0, 0, 3.2, 3.2, '#e8f5df', 0.6);
    return true;
  }
  if (nm.includes('pen') || nm.includes('pencil')) {
    rrect(c, -2, -14, 4, 24, 1, '#f2b830', 1.0);
    path2d(c, 'M-2 10 L0 15 L2 10 Z', '#f5dec2', 0.9);
    return true;
  }
  if (nm.includes('smartphone') || nm.includes('phone')) {
    rrect(c, -6, -11, 12, 22, 2, '#282c36', 1.2);
    rrect(c, -4.5, -9, 9, 17, 1, '#79c2e8');
    return true;
  }
  if (nm.includes('scale')) {
    seg(c, 0, 11, 0, -10, 2.0, '#d4a33b');
    seg(c, -12, -10, 12, -10, 1.8, '#d4a33b');
    path2d(c, 'M-15 3 L-9 3 L-12 -10 Z M9 3 L15 3 L12 -10 Z', null, 0.9, INK);
    oval(c, -12, 4, 4.5, 2, '#d4a33b', 1.0);
    oval(c, 12, 4, 4.5, 2, '#d4a33b', 1.0);
    return true;
  }
  return false;
}
