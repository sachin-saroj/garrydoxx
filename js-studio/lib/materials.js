import { seededRng, mixHex } from './palette.js';
import { STATUS, strictResolve } from './registry.js';

// 150 procedural materials across 10 categories (15 per category) matching library.json quotas
const CATS = {
  timber:     ['Teak planks', 'Rosewood polish', 'Sal rough beam', 'Mango crate slats', 'Bamboo weave', 'Plywood sheet', 'Charred wood', 'Aged counter oak', 'Painted shutter wood', 'Cedar shingle', 'Driftwood grey', 'Carved temple teak', 'Sandalwood grain', 'Bamboo pole', 'Lacquer wood'],
  masonry:    ['Red brick mortar', 'Limewash plaster', 'Kota stone', 'Sandstone block', 'Laterite block', 'Exposed concrete', 'Whitewashed mud', 'Terracotta roof tile', 'Marble vein', 'Granite slab', 'Peeling paint wall', 'Slate wall', 'River cobble wall', 'Stucco ochre', 'Old fort stone'],
  metal:      ['Galvanised tin', 'Hammered brass', 'Aged copper', 'Brushed steel', 'Cast iron', 'Rusted corrugated iron', 'Painted enamel tin', 'Gold leaf trim', 'Aluminium foil', 'Chrome rail', 'Wrought iron grille', 'Bronze plaque', 'Patina copper', 'Galvanised bucket', 'Anodised black'],
  glass:      ['Clear shopfront', 'Frosted clinic glass', 'Amber jar glass', 'Green bottle glass', 'Stained bazaar pane', 'Rainy window', 'Mirror silver', 'Thick kettle glass', 'Cracked lens', 'Car windshield', 'Aquarium glass', 'Milk glass shade', 'Textured ribbed glass', 'Tinted airport glass', 'Crystal tumbler'],
  plastic:    ['Moulded red crate', 'Blue water drum', 'Glossy sachet film', 'Matte PVC pipe', 'Translucent tarp', 'Bakelite switch', 'Acrylic sign', 'Melamine plate', 'Yellow hard hat', 'Vinyl seat cover', 'Crinkled wrapper', 'Bubble wrap', 'Keyboard ABS', 'Traffic cone orange', 'Laminated menu'],
  fabric:     ['Handloom cotton', 'Khadi natural', 'Silk zari border', 'Awning canvas stripe', 'Jute gunny sack', 'Denim indigo', 'Woollen shawl plaid', 'Nylon raincoat', 'Terry kitchen towel', 'Velvet throne red', 'Linen kurta', 'Printed chintz', 'Tarpaulin blue', 'Surgical cotton', 'Felt pennant'],
  road:       ['Bazaar sandstone paver', 'Wet monsoon tarmac', 'Dry asphalt', 'Dusty village dirt', 'Cobblestone lane', 'Red brick footpath', 'Concrete platform', 'Gravel shoulder', 'Muddy track', 'Yellow tactile tile', 'Painted zebra crossing', 'Marble corridor', 'Terrazzo mosaic', 'Cobble courtyard', 'Steel bridge deck'],
  vegetation: ['Mango leaf canopy', 'Neem bark', 'Banana leaf', 'Paddy grass', 'Marigold cluster', 'Mossy stone patch', 'Dry hay thatch', 'Palm frond', 'Bougainvillea', 'Bamboo shoot', 'Fern foliage', 'Turf lawn', 'Banyan root bark', 'Lotus pad', 'Dry autumn leaf'],
  paper:      ['Bahi khata ledger', 'Kraft parcel paper', 'Newsprint sheet', 'Cardboard carton', 'Chalkboard slate', 'Printed poster paper', 'Stamp parchment', 'Ruled notebook', 'Receipt thermal roll', 'Blueprints cyan', 'Ticket stub card', 'Calendar print', 'Sachet label gloss', 'Menu card', 'Currency note cotton'],
  ceramics:   ['Kulhad terracotta', 'White porcelain cup', 'Blue Jaipur tile', 'Mosaic bathroom tile', 'Earthen matka clay', 'Glossy ceramic jar', 'Matte stoneware', 'Glazed kitchen tile', 'Painted pottery', 'Roof ridge clay', 'Terracotta floor', 'Hospital wall tile', 'Enamel mug white', 'Crackled celadon', 'Brick paver clay'],
};

const BASE_PALETTES = {
  timber:     ['#89412c', '#5e2b20', '#9f6a3c', '#bc7446', '#c8a567', '#b58d5a', '#42322b', '#6d3c28', '#2a6b63', '#8c4c34', '#8e847b', '#693420', '#b88558', '#a39158', '#68211b'],
  masonry:    ['#b34d39', '#efe4cf', '#6f7c78', '#d9aa78', '#9c4c37', '#94989e', '#d6c1a3', '#a64430', '#f0ece4', '#5c5f66', '#d8b78b', '#4d5561', '#7d746b', '#e29e53', '#998266'],
  metal:      ['#9eaab3', '#d4a33b', '#b86842', '#cfd6dc', '#3d4147', '#8c5339', '#1e736b', '#f2c744', '#dde3e8', '#e6edf2', '#2b2d33', '#7d5a32', '#4c8c78', '#a9b3ba', '#23262b'],
  glass:      ['#cde9f0', '#e3eff2', '#c77a24', '#39805a', '#d95b4c', '#9eb8c7', '#dce5eb', '#e8f4f5', '#cfe0e6', '#b8d4e0', '#63c2c9', '#fff6dc', '#d7e3e8', '#527894', '#eef7fa'],
  plastic:    ['#d13a2e', '#266eb5', '#ce3451', '#8e969c', '#3c8ac7', '#2b2422', '#ffd25a', '#f7f3e8', '#f2be24', '#4d3b32', '#ef8b1e', '#dfe8ed', '#3a3f47', '#f06224', '#fff5dc'],
  fabric:     ['#e8d5b2', '#dfd2b5', '#c9386b', '#d33524', '#a88454', '#335282', '#9c3d4d', '#e6b229', '#f7edd2', '#8c1f2e', '#f2e4c9', '#e37e5b', '#2b67a8', '#f2f5f7', '#e89c23'],
  road:       ['#cfa07a', '#3c434d', '#545861', '#b38c68', '#9c8370', '#a84f3c', '#96989c', '#8f7d64', '#7a593f', '#e5b930', '#484b52', '#eae6dc', '#c9c5bd', '#ba9272', '#525c66'],
  vegetation: ['#49854a', '#5c4132', '#649e3e', '#8fb42d', '#f29f24', '#527345', '#c7a45b', '#4d7c42', '#d43f7b', '#759c4d', '#3e734c', '#5fa649', '#6e503d', '#4a855c', '#bd6430'],
  paper:      ['#f5e7c4', '#b88b58', '#d9d5cc', '#ab8153', '#273832', '#fff1c9', '#ebd7ad', '#f7f4eb', '#f5f5f5', '#2a5b8c', '#ebd09b', '#fff5d9', '#fff2c9', '#f7ecd0', '#d9d2be'],
  ceramics:   ['#b8633b', '#f7f5f0', '#2b67a8', '#7ac4c9', '#9e4c30', '#d6822b', '#7c756d', '#e3edf0', '#c75938', '#943c29', '#bd5d3e', '#d9eaec', '#eef2f5', '#7da694', '#a85138'],
};

export const MATERIALS = [];
let mIdx = 1;
for (const [category, names] of Object.entries(CATS)) {
  names.forEach((name, j) => {
    const id = `MT${String(mIdx).padStart(3, '0')}`;
    const color = BASE_PALETTES[category][j % BASE_PALETTES[category].length];
    MATERIALS.push({ id, name, category, color, variant: j, seed: 100 + mIdx * 37, status: STATUS.IMPLEMENTED });
    mIdx++;
  });
}

const BY_KEY = new Map();
for (const m of MATERIALS) {
  BY_KEY.set(m.id.toLowerCase(), m);
  BY_KEY.set(m.name.toLowerCase(), m);
}

export function resolveMaterial(key = 'MT001') {
  return strictResolve(BY_KEY, key, 'material');
}

export function createMaterialTexture(doc, matSpec, w = 256, h = 256) {
  const R = seededRng(matSpec.seed);
  const el = doc.createElement('canvas');
  el.width = w;
  el.height = h;
  const g = el.getContext('2d');
  const base = matSpec.color;
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);

  const cat = matSpec.category;
  if (cat === 'timber') {
    const dark = mixHex(base, '#21100a', 0.35);
    const light = mixHex(base, '#ffe3b3', 0.25);
    for (let y = 0; y < h; y += 6) {
      g.fillStyle = R() < 0.5 ? dark + '44' : light + '33';
      g.fillRect(0, y, w, 1 + R() * 2);
    }
    for (let i = 0; i < 4; i++) {
      g.strokeStyle = dark + '66';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, (i + 0.5) * (h / 4));
      g.lineTo(w, (i + 0.5) * (h / 4));
      g.stroke();
    }
  } else if (cat === 'masonry' || cat === 'road') {
    const rows = 8, cols = 4;
    const cw = w / cols, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = -1; c < cols; c++) {
        const x = c * cw + (r % 2) * (cw * 0.5);
        const y = r * rh;
        g.fillStyle = mixHex(base, R() < 0.5 ? '#ffffff' : '#24140e', R() * 0.14);
        g.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        g.fillStyle = mixHex(base, '#ffe4c4', 0.35);
        g.fillRect(x + 2, y, cw - 4, 2);
      }
    }
  } else if (cat === 'fabric') {
    const alt = mixHex(base, '#ffffff', 0.25);
    const step = matSpec.variant % 2 === 0 ? 16 : 8;
    for (let x = 0; x < w; x += step * 2) {
      g.fillStyle = alt + '48';
      g.fillRect(x, 0, step, h);
    }
    for (let y = 0; y < h; y += 4) {
      g.fillStyle = '#00000014';
      g.fillRect(0, y, w, 1);
    }
  } else if (cat === 'metal') {
    for (let i = 0; i < 80; i++) {
      g.fillStyle = R() < 0.5 ? '#ffffff26' : '#1a121822';
      g.fillRect(0, R() * h, w, 1 + R() * 2);
    }
  } else if (cat === 'ceramics') {
    const n = 4, s = w / n;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        g.strokeStyle = '#ffffff90';
        g.lineWidth = 3;
        g.strokeRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3);
        if (matSpec.name.includes('Jaipur')) {
          g.fillStyle = '#fff5d4aa';
          g.beginPath();
          g.arc(x * s + s / 2, y * s + s / 2, s * 0.2, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
  } else if (cat === 'paper') {
    g.strokeStyle = '#3c6ea844';
    g.lineWidth = 1.5;
    for (let y = 24; y < h; y += 18) {
      g.beginPath(); g.moveTo(12, y); g.lineTo(w - 12, y); g.stroke();
    }
    if (matSpec.name.includes('ledger')) {
      g.strokeStyle = '#c43a3a88';
      g.beginPath(); g.moveTo(42, 0); g.lineTo(42, h); g.stroke();
    }
  } else if (cat === 'vegetation') {
    for (let i = 0; i < 240; i++) {
      g.fillStyle = mixHex(base, R() < 0.5 ? '#d9f26b' : '#1f3b1e', R() * 0.35);
      g.beginPath();
      g.ellipse(R() * w, R() * h, 4 + R() * 7, 2 + R() * 4, R() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  }

  // Tactile grain pass across all materials
  for (let i = 0; i < 6500; i++) {
    g.fillStyle = R() < 0.5 ? '#2d172415' : '#ffeccc20';
    g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R());
  }
  return el;
}

export function buildThreeMaterial(T, doc, matKey, matCache, opts = {}) {
  const spec = resolveMaterial(matKey);
  const cacheKey = `${spec.id}:${opts.repeatX || 1}:${opts.repeatY || 1}`;
  if (matCache && matCache.has(cacheKey)) return matCache.get(cacheKey);
  const canvas = createMaterialTexture(doc, spec, opts.size || 256, opts.size || 256);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  if (opts.repeatX || opts.repeatY) {
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(opts.repeatX || 1, opts.repeatY || 1);
  }
  const matOpts = { map: tex };
  if (spec.category === 'glass') {
    matOpts.transparent = true;
    matOpts.opacity = 0.55;
  }
  const mat = spec.category === 'metal'
    ? new T.MeshStandardMaterial({ ...matOpts, roughness: 0.35, metalness: 0.55 })
    : new T.MeshLambertMaterial(matOpts);
  if (matCache) matCache.set(cacheKey, mat);
  return mat;
}
