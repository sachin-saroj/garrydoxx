import * as T from '../vendor/three.module.js';

const texLoader = new T.TextureLoader();

function loadTex(url, srgb = false, rx = 1, ry = 1) {
  return new Promise((resolve) => {
    texLoader.load(
      url,
      (tx) => {
        tx.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
        tx.wrapS = tx.wrapT = T.RepeatWrapping;
        tx.repeat.set(rx, ry);
        tx.anisotropy = 8;
        resolve(tx);
      },
      undefined,
      () => resolve(null),
    );
  });
}

export async function loadPBRSet(name, rx = 1, ry = 1) {
  const base = `./assets/textures/${name}`;
  const [map, normalMap, roughnessMap] = await Promise.all([
    loadTex(`${base}/diff.jpg`, true, rx, ry),
    loadTex(`${base}/nor_gl.jpg`, false, rx, ry),
    loadTex(`${base}/rough.jpg`, false, rx, ry),
  ]);
  return { map, normalMap, roughnessMap };
}

export function makePBRMaterial(set, opts = {}) {
  const params = {
    color: opts.color ?? 0xffffff,
    roughness: opts.roughness ?? 0.85,
    metalness: opts.metalness ?? 0.0,
    normalScale: new T.Vector2(opts.normalScale ?? 0.85, opts.normalScale ?? 0.85),
  };
  if (set?.map) params.map = set.map;
  if (set?.normalMap) params.normalMap = set.normalMap;
  if (set?.roughnessMap) params.roughnessMap = set.roughnessMap;
  if (opts.side) params.side = opts.side;
  return new T.MeshStandardMaterial(params);
}

/**
 * Generates an outdoor Nagpur street sky-and-earth PMREM environment cubemap
 * instead of a sterile bright white indoor studio box, preserving rich metallic & glass contrast.
 */
export function installOutdoorEnvironment(renderer, scene, opts = {}) {
  const {
    skyTop = 0x2c66c4,
    skyMid = 0x8ec0ec,
    horizon = 0xf5dfb8,
    ground = 0x453930,
    sunColor = 0xfff3d6,
    sunIntensity = 12,
    intensity = 0.28,
  } = opts;

  const envScene = new T.Scene();
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  const hex = (n) => (typeof n === 'string' ? n : `#${n.toString(16).padStart(6, '0')}`);
  grad.addColorStop(0.0, hex(skyTop));
  grad.addColorStop(0.35, hex(skyMid));
  grad.addColorStop(0.50, hex(horizon));
  grad.addColorStop(0.54, hex(ground));
  grad.addColorStop(1.0, '#1f1916');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);

  const skyTex = new T.CanvasTexture(c);
  skyTex.colorSpace = T.SRGBColorSpace;
  const dome = new T.Mesh(
    new T.SphereGeometry(20, 24, 16),
    new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide }),
  );
  envScene.add(dome);

  const sunDisc = new T.Mesh(
    new T.SphereGeometry(1.4, 12, 10),
    new T.MeshBasicMaterial({ color: sunColor }),
  );
  sunDisc.material.color.multiplyScalar(sunIntensity);
  sunDisc.position.set(-10, 11, 9);
  envScene.add(sunDisc);

  const pmrem = new T.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envTex = pmrem.fromScene(envScene, 0.03).texture;
  scene.environment = envTex;
  scene.environmentIntensity = intensity;
  pmrem.dispose();
  skyTex.dispose();
  dome.geometry.dispose();
  dome.material.dispose();
  sunDisc.geometry.dispose();
  sunDisc.material.dispose();
  return envTex;
}

/**
 * Natural fried wheat / semolina (suji-atta) pani puri textures:
 * muted toasted golden-tan base (NO neon cheeto-orange, NO glossy plastic!).
 */
export function createPuriTextures(seed = 17) {
  const S = 512;
  let st = (seed * 9301 + 49297) % 233280;
  const rnd = () => {
    st = (st * 9301 + 49297) % 233280;
    return st / 233280;
  };

  const cDiff = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  const cRough = document.createElement('canvas');
  cDiff.width = cBump.width = cRough.width = S;
  cDiff.height = cBump.height = cRough.height = S;

  const gd = cDiff.getContext('2d');
  const gb = cBump.getContext('2d');
  const gr = cRough.getContext('2d');

  // Authentic baked golden-wheat gradient (warm pale top -> toasted biscuit belly -> darker rim)
  const gBase = gd.createLinearGradient(0, 0, 0, S);
  gBase.addColorStop(0.0, '#cfa96e');
  gBase.addColorStop(0.32, '#be8c4c');
  gBase.addColorStop(0.66, '#9c682e');
  gBase.addColorStop(1.0, '#7d4d1f');
  gd.fillStyle = gBase;
  gd.fillRect(0, 0, S, S);

  gb.fillStyle = '#808080';
  gb.fillRect(0, 0, S, S);
  // High matte biscuit roughness (232/255 = ~0.91 roughness) so it NEVER shines like plastic
  gr.fillStyle = '#e8e8e8';
  gr.fillRect(0, 0, S, S);

  // Subtle flaky air-pocket blisters & toasted wheat variation
  for (let i = 0; i < 340; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const rad = 2.5 + rnd() * 11;
    const aspect = 0.65 + rnd() * 0.6;
    const ang = rnd() * Math.PI;
    const toasted = rnd() < 0.42;

    gd.save();
    gd.translate(x, y);
    gd.rotate(ang);
    const bg = gd.createRadialGradient(-rad * 0.2, -rad * 0.2, 0.5, 0, 0, rad);
    if (toasted) {
      bg.addColorStop(0, 'rgba(105, 58, 22, 0.45)');
      bg.addColorStop(0.7, 'rgba(130, 74, 30, 0.22)');
      bg.addColorStop(1, 'rgba(130, 74, 30, 0)');
    } else {
      bg.addColorStop(0, 'rgba(226, 198, 146, 0.45)');
      bg.addColorStop(0.65, 'rgba(205, 162, 102, 0.22)');
      bg.addColorStop(1, 'rgba(190, 145, 85, 0)');
    }
    gd.fillStyle = bg;
    gd.beginPath();
    gd.ellipse(0, 0, rad, rad * aspect, 0, 0, Math.PI * 2);
    gd.fill();
    gd.restore();

    gb.save();
    gb.translate(x, y);
    gb.rotate(ang);
    const hb = gb.createRadialGradient(0, 0, 0, 0, 0, rad);
    hb.addColorStop(0, toasted ? '#565656' : '#c8c8c8');
    hb.addColorStop(1, 'rgba(128,128,128,0)');
    gb.fillStyle = hb;
    gb.beginPath();
    gb.ellipse(0, 0, rad, rad * aspect, 0, 0, Math.PI * 2);
    gb.fill();
    gb.restore();
  }

  // Fine crispy semolina (suji) speckle grain across entire crust
  for (let i = 0; i < 6500; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const v = 0.9 + rnd() * 1.6;
    gd.fillStyle = rnd() < 0.48 ? 'rgba(92, 52, 20, 0.26)' : 'rgba(242, 224, 184, 0.28)';
    gd.fillRect(x, y, v, v);
    gb.fillStyle = rnd() < 0.5 ? 'rgba(220,220,220,0.28)' : 'rgba(65,65,65,0.28)';
    gb.fillRect(x, y, v, v);
  }

  const map = new T.CanvasTexture(cDiff);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 8;

  const bumpMap = new T.CanvasTexture(cBump);
  bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping;

  const roughnessMap = new T.CanvasTexture(cRough);
  roughnessMap.wrapS = roughnessMap.wrapT = T.RepeatWrapping;

  return { map, bumpMap, roughnessMap };
}

export function createBrushedSteelTextures() {
  const S = 256;
  const cRough = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  cRough.width = cBump.width = S;
  cRough.height = cBump.height = S;
  const gr = cRough.getContext('2d');
  const gb = cBump.getContext('2d');
  gr.fillStyle = '#585858';
  gr.fillRect(0, 0, S, S);
  gb.fillStyle = '#808080';
  gb.fillRect(0, 0, S, S);
  let st = 71;
  const rnd = () => {
    st = (st * 16807) % 2147483647;
    return st / 2147483647;
  };
  for (let i = 0; i < 480; i++) {
    const y = rnd() * S;
    gr.fillStyle = rnd() < 0.5 ? 'rgba(115,115,115,0.35)' : 'rgba(42,42,42,0.35)';
    gr.fillRect(0, y, S, 1 + rnd() * 1.4);
    gb.fillStyle = rnd() < 0.5 ? 'rgba(175,175,175,0.22)' : 'rgba(90,90,90,0.22)';
    gb.fillRect(0, y, S, 1);
  }
  const roughnessMap = new T.CanvasTexture(cRough);
  const bumpMap = new T.CanvasTexture(cBump);
  roughnessMap.wrapS = roughnessMap.wrapT = bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping;
  return { roughnessMap, bumpMap };
}

/**
 * Weathered Indian stucco/plaster facade texture with subtle skirting dampness, paint variation & hairline wear.
 */
export function createWeatheredPlasterTexture(baseHex, seed = 5) {
  const tex = makeCanvasTex(512, 512, (g, w, h) => {
    g.fillStyle = baseHex;
    g.fillRect(0, 0, w, h);

    // Subtle sun-faded vertical & patchy wall variation
    let s = seed * 313 + 91;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) {
      const px = r() * w, py = r() * h, rad = 24 + r() * 72;
      const patch = g.createRadialGradient(px, py, 2, px, py, rad);
      patch.addColorStop(0, r() < 0.5 ? 'rgba(255,248,232,0.06)' : 'rgba(32,24,20,0.07)');
      patch.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = patch;
      g.fillRect(px - rad, py - rad, rad * 2, rad * 2);
    }

    // Monsoon water-stain drip streaks from window sills + lower wall dust patina
    const damp = g.createLinearGradient(0, h * 0.72, 0, h);
    damp.addColorStop(0, 'rgba(42,32,26,0)');
    damp.addColorStop(1, 'rgba(38,28,22,0.28)');
    g.fillStyle = damp;
    g.fillRect(0, h * 0.72, w, h * 0.28);

    for (let i = 0; i < 24; i++) {
      const sx = r() * w, sy = r() * h * 0.65, len = 40 + r() * 140;
      const stg = g.createLinearGradient(0, sy, 0, sy + len);
      stg.addColorStop(0, 'rgba(36,28,24,0.14)');
      stg.addColorStop(1, 'rgba(36,28,24,0)');
      g.fillStyle = stg;
      g.fillRect(sx, sy, 3 + r() * 6, len);
    }

    // Fine sand plaster grit
    for (let i = 0; i < 4200; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
      g.fillRect(r() * w, r() * h, 1.5, 1.5);
    }
  });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}

export function makeCanvasTex(w, h, drawFn, srgb = true) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  const g = el.getContext('2d');
  drawFn(g, w, h);
  const tx = new T.CanvasTexture(el);
  if (srgb) tx.colorSpace = T.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
}
