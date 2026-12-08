/**
 * GarryDox v6.1 Professional Material Library (`bronze`, `gold`, `iron`, `steel`,
 * `wood`, `stone`, `brick`, `asphalt`, `gravel`, `soil`, `grass`, `bark`, `fabric`,
 * `glass`, `rubber`, `paintedMetal`).
 * Blends verified CC0 1k Poly Haven PBR maps (Diffuse, Normal, Roughness) with
 * stylized procedural patina, wear, and subtle tinting for Rick's Clips cinema look.
 */

function makeCanvasBronzePatina(THREE, baseHex = '#9e7030', patinaHex = '#3c6e5c', repeat = [2, 2]) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = baseHex; g.fillRect(0, 0, 512, 512);

  // Fine hammered micro-grain & subtle recess patina (avoid polka-dot circles!)
  for (let i = 0; i < 4200; i++) {
    const x = (Math.abs(Math.sin(i * 19.3) * 43758.5) % 1) * 512;
    const y = (Math.abs(Math.sin(i * 47.7) * 19341.2) % 1) * 512;
    const r = 1.2 + (i % 3);
    g.fillStyle = i % 11 === 0 ? patinaHex : (i % 2 ? 'rgba(255,220,150,0.05)' : 'rgba(32,16,4,0.06)');
    g.globalAlpha = i % 11 === 0 ? 0.08 : 0.30;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1.0;

  // Crisp ornamental bronze bands & Han meander borders
  g.strokeStyle = 'rgba(42, 22, 6, 0.45)';
  g.lineWidth = 3.5;
  for (const bandY of [96, 256, 416]) {
    g.beginPath(); g.moveTo(0, bandY - 16); g.lineTo(512, bandY - 16); g.stroke();
    g.beginPath(); g.moveTo(0, bandY + 16); g.lineTo(512, bandY + 16); g.stroke();
    for (let x = 0; x < 512; x += 32) {
      g.strokeRect(x + 4, bandY - 11, 22, 22);
      g.strokeRect(x + 10, bandY - 5, 10, 10);
    }
  }

  const cRough = document.createElement('canvas'); cRough.width = 512; cRough.height = 512;
  const gr = cRough.getContext('2d');
  gr.fillStyle = '#5c5c5c'; gr.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2500; i++) {
    const x = (Math.abs(Math.sin(i * 19.3) * 43758.5) % 1) * 512;
    const y = (Math.abs(Math.sin(i * 47.7) * 19341.2) % 1) * 512;
    gr.fillStyle = i % 9 === 0 ? '#9c9c9c' : '#454545';
    gr.fillRect(x, y, 2, 2);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(...repeat);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping; roughnessMap.repeat.set(...repeat);
  const bumpMap = roughnessMap;
  return { map, roughnessMap, bumpMap };
}

function makeCanyonStrataTex(THREE, repeat = [2, 1]) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const cols = ['#ba6c42', '#a85932', '#cf8254', '#944a28', '#c47448', '#874122', '#b56339', '#d69062'];
  let y = 0;
  for (let i = 0; i < 18; i++) {
    const h = 18 + ((i * 23) % 30);
    g.fillStyle = cols[i % cols.length];
    g.fillRect(0, y, 512, h);
    g.fillStyle = 'rgba(25,10,4,0.16)';
    g.fillRect(0, y + h - 3, 512, 3);
    y += h;
  }
  for (let i = 0; i < 2400; i++) {
    const x = (Math.abs(Math.sin(i * 14.7) * 43758.5) % 1) * 512;
    const py = (Math.abs(Math.sin(i * 63.1) * 19341.2) % 1) * 512;
    g.fillStyle = i % 2 ? 'rgba(255,210,165,0.06)' : 'rgba(30,10,2,0.08)';
    g.fillRect(x, py, 6, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  return t;
}

function makeImperialPatternTex(THREE, bg = '#841b22', gold = '#dfb14b', accent = '#1c3b68', repeat = [1, 4]) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  // Subtle woven silk thread texture
  g.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < 512; y += 4) g.fillRect(0, y, 512, 1);
  // Ornate border motif
  g.fillStyle = accent; g.fillRect(0, 0, 68, 512); g.fillRect(444, 0, 68, 512);
  g.strokeStyle = gold; g.lineWidth = 8;
  g.strokeRect(18, 0, 32, 512); g.strokeRect(462, 0, 32, 512);
  // Central repeating lotus medallions
  for (let cy = 64; cy < 512; cy += 128) {
    g.strokeStyle = gold; g.lineWidth = 5;
    g.beginPath(); g.arc(256, cy, 44, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(256, cy, 24, 0, Math.PI * 2); g.stroke();
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(...repeat);
  return map;
}

export function createMaterialLibrary(THREE) {
  const texLoader = new THREE.TextureLoader();
  const cache = new Map();

  function loadTex(url, isColor, repeat = [1, 1]) {
    const key = `${url}|${isColor ? 1 : 0}|${repeat[0]},${repeat[1]}`;
    if (cache.has(key)) return cache.get(key);
    const t = texLoader.load(url);
    t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
    cache.set(key, t);
    return t;
  }

  function pbr(pack, repeat = [2, 2], opts = {}) {
    const base = `./assets/textures/${pack}`;
    return new THREE.MeshStandardMaterial({
      color: opts.color || '#ffffff',
      map: loadTex(`${base}/diff.jpg`, true, repeat),
      normalMap: loadTex(`${base}/nor_gl.jpg`, false, repeat),
      normalScale: new THREE.Vector2(opts.normalScale ?? 1.0, opts.normalScale ?? 1.0),
      roughnessMap: loadTex(`${base}/rough.jpg`, false, repeat),
      roughness: opts.roughness ?? 1.0,
      metalness: opts.metalness ?? 0.04,
      envMapIntensity: opts.envMapIntensity ?? 0.85,
      side: opts.side ?? THREE.FrontSide,
    });
  }

  return {
    stone: (rep = [4, 2], opts = {}) => pbr('medieval_blocks_02', rep, { color: '#dfd6c8', normalScale: 1.15, roughness: 0.92, ...opts }),
    floorStone: (rep = [6, 6], opts = {}) => pbr('large_sandstone_blocks_01', rep, { color: '#ded4c2', normalScale: 0.95, roughness: 0.85, ...opts }),
    brick: (rep = [4, 2], opts = {}) => pbr('medieval_blocks_02', rep, { color: '#b5846e', normalScale: 1.2, ...opts }),
    sandstone: (rep = [2, 1], opts = {}) => new THREE.MeshStandardMaterial({
      map: makeCanyonStrataTex(THREE, rep),
      normalMap: loadTex('./assets/textures/red_sandstone_pavement/nor_gl.jpg', false, [3, 2]),
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughness: opts.roughness ?? 0.92, metalness: 0.02, ...opts,
    }),
    gravel: (rep = [8, 2], opts = {}) => pbr('bicolour_gravel', rep, { color: '#cfc9be', normalScale: 1.4, roughness: 0.96, ...opts }),
    wood: (rep = [2, 1], opts = {}) => pbr('american_walnut_veneer', rep, { color: '#9e7a5a', normalScale: 0.85, roughness: 0.82, ...opts }),
    bark: (rep = [2, 3], opts = {}) => pbr('bark_brown_01', rep, { color: '#b89678', normalScale: 1.45, roughness: 0.94, ...opts }),
    soil: (rep = [12, 12], opts = {}) => pbr('forrest_ground_01', rep, { color: '#8ca368', normalScale: 1.0, roughness: 0.95, ...opts }),
    grass: (opts = {}) => new THREE.MeshStandardMaterial({ color: opts.color || '#4d8a34', roughness: 0.86, metalness: 0.0, ...opts }),
    asphalt: (rep = [18, 1], opts = {}) => pbr('asphalt_02', rep, { color: '#7b828e', normalScale: 0.95, roughness: opts.roughness ?? 0.9, metalness: opts.metalness ?? 0.06, ...opts }),
    fabric: (rep = [2, 2], opts = {}) => pbr('crepe_satin', rep, { color: opts.color || '#962229', normalScale: 0.7, roughness: 0.88, ...opts }),
    imperialRug: (rep = [1, 4]) => new THREE.MeshStandardMaterial({ map: makeImperialPatternTex(THREE, '#841b22', '#dfb14b', '#1c3b68', rep), roughness: 0.88, metalness: 0.08 }),
    bronze: (opts = {}) => {
      const bm = makeCanvasBronzePatina(THREE, opts.color || '#966b32', opts.patina || '#3c6e5c', opts.repeat || [2, 1]);
      return new THREE.MeshStandardMaterial({
        map: bm.map, roughnessMap: bm.roughnessMap, bumpMap: bm.bumpMap, bumpScale: 0.028,
        roughness: opts.roughness ?? 0.72, metalness: opts.metalness ?? 0.64, envMapIntensity: 0.92, ...opts,
      });
    },
    gold: (opts = {}) => new THREE.MeshStandardMaterial({ color: opts.color || '#e5b94c', roughness: opts.roughness ?? 0.28, metalness: opts.metalness ?? 0.88, envMapIntensity: 1.25 }),
    iron: (opts = {}) => new THREE.MeshStandardMaterial({ color: opts.color || '#2c313b', roughness: opts.roughness ?? 0.48, metalness: opts.metalness ?? 0.72, envMapIntensity: 0.95 }),
    steel: (opts = {}) => new THREE.MeshStandardMaterial({ color: opts.color || '#c2cad6', roughness: opts.roughness ?? 0.26, metalness: opts.metalness ?? 0.86, envMapIntensity: 1.2 }),
    glass: (opts = {}) => new THREE.MeshPhysicalMaterial({ color: opts.color || '#d8eeff', roughness: 0.08, metalness: 0.0, transmission: 0.68, transparent: true, opacity: opts.opacity ?? 0.52 }),
    rubber: (opts = {}) => new THREE.MeshStandardMaterial({ color: opts.color || '#1c1e22', roughness: 0.9, metalness: 0.02 }),
    paintedMetal: (color = '#b22229', opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: opts.roughness ?? 0.36, metalness: opts.metalness ?? 0.28, envMapIntensity: 1.05 }),
  };
}
