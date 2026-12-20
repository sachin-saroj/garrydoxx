import * as T from '../vendor/three.module.js';
import { seededRng } from './palette.js';
import { STATUS, strictResolve } from './registry.js';
import { buildThreeMaterial } from './materials.js';
import { build3DProp } from './props.js';
import { applyLighting } from './lights.js';

// 32 locations matching library.json L001..L032 with honest architectural status
const LOC_SPECS = [
  { id: 'L001', name: 'Kitchen',           light: 'Morning',      floorMat: 'MT143', wallMat: 'MT141', accent: 0xc95b38, kind: 'kitchen',  status: STATUS.IMPLEMENTED },
  { id: 'L002', name: 'Bedroom',           light: 'Indoor warm',  floorMat: 'MT001', wallMat: 'MT017', accent: 0x4b77a8, kind: 'living',   status: STATUS.PROTOTYPE },
  { id: 'L003', name: 'Living room',       light: 'Indoor warm',  floorMat: 'MT103', wallMat: 'MT024', accent: 0xd98b38, kind: 'living',   status: STATUS.IMPLEMENTED },
  { id: 'L004', name: 'Balcony',           light: 'Morning',      floorMat: 'MT146', wallMat: 'MT017', accent: 0x2d8768, kind: 'exterior', status: STATUS.PROTOTYPE },
  { id: 'L005', name: 'Kirana',            light: 'Indoor warm',  floorMat: 'MT091', wallMat: 'MT029', accent: 0x125852, kind: 'kirana',   status: STATUS.IMPLEMENTED },
  { id: 'L006', name: 'Bazaar',            light: 'Golden hour',  floorMat: 'MT095', wallMat: 'MT016', accent: 0xe66e2e, kind: 'kirana',   status: STATUS.IMPLEMENTED },
  { id: 'L007', name: 'Supermarket',       light: 'Hospital',     floorMat: 'MT103', wallMat: 'MT021', accent: 0x1b7fa3, kind: 'shop_prot',status: STATUS.PROTOTYPE },
  { id: 'L008', name: 'Mall',              light: 'Midday',       floorMat: 'MT024', wallMat: 'MT046', accent: 0x8f3a6b, kind: 'living',   status: STATUS.PROTOTYPE },
  { id: 'L009', name: 'Classroom',         light: 'Morning',      floorMat: 'MT097', wallMat: 'MT017', accent: 0x274f3c, kind: 'living',   status: STATUS.PROTOTYPE },
  { id: 'L010', name: 'School ground',     light: 'Midday',       floorMat: 'MT094', wallMat: 'MT016', accent: 0x4b8747, kind: 'exterior', status: STATUS.PROTOTYPE },
  { id: 'L011', name: 'College',           light: 'Morning',      floorMat: 'MT096', wallMat: 'MT019', accent: 0x993d2e, kind: 'exterior', status: STATUS.PROTOTYPE },
  { id: 'L012', name: 'Laboratory',        light: 'Hospital',     floorMat: 'MT103', wallMat: 'MT147', accent: 0x2b8ea8, kind: 'living',   status: STATUS.PROTOTYPE },
  { id: 'L013', name: 'Hospital',          light: 'Hospital',     floorMat: 'MT102', wallMat: 'MT147', accent: 0x25969c, kind: 'living',   status: STATUS.PROTOTYPE },
  { id: 'L014', name: 'Clinic',            light: 'Hospital',     floorMat: 'MT147', wallMat: 'MT017', accent: 0x35968a, kind: 'living',   status: STATUS.PROTOTYPE },
  { id: 'L015', name: 'Operating room',    light: 'Hospital',     floorMat: 'MT103', wallMat: 'MT047', accent: 0x1b808f, kind: 'living',   status: STATUS.PROTOTYPE },
  { id: 'L016', name: 'Railway station',   light: 'Golden hour',  floorMat: 'MT097', wallMat: 'MT016', accent: 0xb53c2e, kind: 'station',  status: STATUS.IMPLEMENTED },
  { id: 'L017', name: 'Bus stop',          light: 'Midday',       floorMat: 'MT093', wallMat: 'MT021', accent: 0x2867a8, kind: 'street',   status: STATUS.PROTOTYPE },
  { id: 'L018', name: 'Airport',           light: 'Midday',       floorMat: 'MT102', wallMat: 'MT059', accent: 0x315c8a, kind: 'living',   status: STATUS.PROTOTYPE },
  { id: 'L019', name: 'Office',            light: 'Indoor warm',  floorMat: 'MT102', wallMat: 'MT021', accent: 0x3b5b82, kind: 'living',   status: STATUS.PROTOTYPE },
  { id: 'L020', name: 'Bank',              light: 'Indoor warm',  floorMat: 'MT024', wallMat: 'MT019', accent: 0x1c594e, kind: 'living',   status: STATUS.PROTOTYPE },
  { id: 'L021', name: 'Factory',           light: 'Industrial',   floorMat: 'MT097', wallMat: 'MT036', accent: 0xd97324, kind: 'exterior', status: STATUS.PROTOTYPE },
  { id: 'L022', name: 'Warehouse',         light: 'Industrial',   floorMat: 'MT097', wallMat: 'MT031', accent: 0x8f5b34, kind: 'exterior', status: STATUS.PROTOTYPE },
  { id: 'L023', name: 'Indian street',     light: 'Golden hour',  floorMat: 'MT093', wallMat: 'MT029', accent: 0xd95b38, kind: 'street',   status: STATUS.IMPLEMENTED },
  { id: 'L024', name: 'Village',           light: 'Morning',      floorMat: 'MT094', wallMat: 'MT022', accent: 0x6b9444, kind: 'exterior', status: STATUS.PROTOTYPE },
  { id: 'L025', name: 'Highway',           light: 'Midday',       floorMat: 'MT093', wallMat: 'MT117', accent: 0xe6a124, kind: 'street',   status: STATUS.PROTOTYPE },
  { id: 'L026', name: 'Park',              light: 'Morning',      floorMat: 'MT117', wallMat: 'MT106', accent: 0x4e8c45, kind: 'exterior', status: STATUS.PROTOTYPE },
  { id: 'L027', name: 'Palace',            light: 'Historical',   floorMat: 'MT024', wallMat: 'MT019', accent: 0x992638, kind: 'palace',   status: STATUS.IMPLEMENTED },
  { id: 'L028', name: 'Ancient market',    light: 'Historical',   floorMat: 'MT095', wallMat: 'MT019', accent: 0xb8662e, kind: 'kirana',   status: STATUS.PROTOTYPE },
  { id: 'L029', name: 'Historical town',   light: 'Historical',   floorMat: 'MT095', wallMat: 'MT016', accent: 0x9e4b34, kind: 'street',   status: STATUS.PROTOTYPE },
  { id: 'L030', name: 'Space station',     light: 'Dramatic',     floorMat: 'MT045', wallMat: 'MT034', accent: 0x2c8fd9, kind: 'living',   status: STATUS.PROTOTYPE },
  { id: 'L031', name: 'Underwater',        light: 'Overcast',     floorMat: 'MT098', wallMat: 'MT049', accent: 0x1c758c, kind: 'exterior', status: STATUS.PROTOTYPE },
  { id: 'L032', name: 'Courtroom',         light: 'Indoor warm',  floorMat: 'MT002', wallMat: 'MT001', accent: 0x6e2b33, kind: 'living',   status: STATUS.PROTOTYPE },
];

export const LOCATIONS = LOC_SPECS;

const BY_KEY = new Map();
for (const l of LOCATIONS) {
  BY_KEY.set(l.id.toLowerCase(), l);
  BY_KEY.set(l.name.toLowerCase(), l);
}

export function resolveLocation(key = 'Kirana') {
  return strictResolve(BY_KEY, key, 'location');
}

function makeSignTexture(doc, title, subtitle, bg = '#125852', fg = '#fff0bd') {
  const el = doc.createElement('canvas');
  el.width = 1024;
  el.height = 200;
  const g = el.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 200);
  g.strokeStyle = '#ffd580';
  g.lineWidth = 6;
  g.strokeRect(12, 12, 1000, 176);
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.font = '900 90px Georgia';
  g.fillText(title, 512, 110, 950);
  g.font = 'bold 34px Nirmala UI, Arial';
  g.fillStyle = '#ffcc72';
  g.fillText(subtitle, 512, 160, 920);
  const t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

export function createLocationWorld(doc, locKey = 'Kirana', opts = {}) {
  const spec = resolveLocation(locKey);
  const lightKey = opts.light || spec.light;
  const seed = opts.seed || 164;
  const R = seededRng(seed);

  const renderer = opts.renderer || new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
  if (!opts.renderer) {
    renderer.setSize(opts.width || 540, opts.height || 960);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
  }

  const scene = new T.Scene();
  const fgScene = new T.Scene();
  const camera = new T.PerspectiveCamera(opts.fov || 53, 9 / 16, 0.05, 70);

  const lightPreset = applyLighting(T, scene, lightKey);
  applyLighting(T, fgScene, lightKey);
  fgScene.background = null;

  const matCache = new Map();
  const floorMat = buildThreeMaterial(T, doc, spec.floorMat, matCache, { repeatX: 7, repeatY: 7, size: 512 });
  const wallMat = buildThreeMaterial(T, doc, spec.wallMat, matCache, { repeatX: 6, repeatY: 4, size: 256 });
  const woodMat = buildThreeMaterial(T, doc, 'MT001', matCache, { size: 256 });
  const tinMat = buildThreeMaterial(T, doc, 'MT031', matCache, { size: 256 });
  const brassMat = buildThreeMaterial(T, doc, 'MT032', matCache, { size: 256 });
  const roadMat = buildThreeMaterial(T, doc, 'MT093', matCache, { repeatX: 6, repeatY: 6, size: 512 });
  const paverMat = buildThreeMaterial(T, doc, 'MT091', matCache, { repeatX: 4, repeatY: 4, size: 512 });
  const accentMat = new T.MeshLambertMaterial({ color: spec.accent });
  const creamMat = new T.MeshLambertMaterial({ color: 0xffe7b0 });

  const addBox = (target, w, h, d, x, y, z, mat) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    target.add(m);
    return m;
  };
  const placeProp = (target, propId, x, y, z, rotY = 0, scale = 1, pOpts = {}) => {
    const p = build3DProp(T, propId, { allowPlanned: true, ...pOpts, scale });
    p.position.set(x, y, z);
    p.rotation.y = rotY;
    target.add(p);
    return p;
  };

  const flags = [];
  const animatedRefs = { fans: [] };

  // Ground plane
  addBox(scene, 30, 0.12, 30, 0, -0.06, -4, floorMat);

  if (spec.kind === 'kirana') {
    // Rich Indian Kirana Shop + neighboring street shops + foreground counter occluder
    addBox(scene, 4.4, 6.0, 1.4, -0.1, 3.0, -5.0, new T.MeshLambertMaterial({ color: 0xffbb65 }));
    addBox(scene, 4.0, 2.7, 0.12, -0.1, 1.35, -4.2, new T.MeshLambertMaterial({ color: 0x3b2228 }));
    addBox(scene, 3.8, 5.4, 1.4, -4.4, 2.7, -4.1, new T.MeshLambertMaterial({ color: 0x4aa69b }));
    addBox(scene, 3.8, 5.4, 1.4, 4.2, 2.7, -4.6, new T.MeshLambertMaterial({ color: 0xfc8758 }));
    const signTex = makeSignTexture(doc, opts.title || 'KIRANA STORE', opts.subtitle || '•  साबुन   /   चाय   /   राशन  •', '#125852');
    addBox(scene, 4.0, 0.78, 0.12, -0.1, 3.04, -4.05, new T.MeshLambertMaterial({ map: signTex }));
    // Striped canvas awning
    for (let k = 0; k < 16; k++) {
      const m = addBox(scene, 0.25, 0.05, 1.04, -1.96 + k * 0.25, 2.54, -3.7, k % 2 ? creamMat : new T.MeshLambertMaterial({ color: 0xd33524 }));
      m.rotation.x = 0.27;
    }
    // Back shelves stocked with tins, candy jars & bottles
    for (let j = 0; j < 3; j++) {
      const sy = 0.96 + j * 0.44;
      addBox(scene, 3.8, 0.055, 0.36, -0.1, sy, -3.98, woodMat);
      for (let k = 0; k < 11; k++) {
        const px = -1.6 + k * 0.30;
        if (j === 0 && k % 3 === 0) placeProp(scene, 'PR119', px, sy + 0.03, -3.96, 0, 0.85);
        else placeProp(scene, k % 2 ? 'PR084' : 'PR085', px, sy + 0.03, -3.96, 0, 0.62);
      }
    }
    // Hanging sachet strips along shop side posts
    for (const sx of [-1.85, 1.65]) {
      addBox(scene, 0.14, 2.8, 0.14, sx, 1.4, -3.3, woodMat);
      for (let q = 0; q < 6; q++) {
        addBox(scene, 0.14, 0.16, 0.03, sx + (sx < 0 ? 0.12 : -0.12), 2.05 - q * 0.20, -3.22, new T.MeshLambertMaterial({ color: [0x0e8575, 0xce3451, 0xfdb932][q % 3] }));
      }
    }
    // Bunting flags overhead
    for (let k = 0; k < 16; k++) {
      const fx = -3.4 + k * 0.45;
      const fh = 2.95 + 0.06 * fx * fx;
      const flag = new T.Mesh(new T.ConeGeometry(0.18, 0.3, 3), new T.MeshLambertMaterial({ color: [0xe74930, 0xfdb932, 0x25a599, 0x68995b, 0xbd2e42][k % 5] }));
      flag.position.set(fx, fh - 0.15, -2.4); flag.rotation.x = Math.PI; flag.scale.set(1, 1, 0.15);
      scene.add(flag); flags.push(flag);
    }
    placeProp(scene, 'PR285', -2.55, 0, -1.9, 0.2, 1.15);
    placeProp(scene, 'PR286', 2.55, 0, -1.9, -0.4, 1.15);
    // Optional foreground shop counter with working brass scale, oil tin & hanging strips
    if (opts.foregroundCounter !== false) {
      const cz = opts.counterZ ?? -0.55;
      const cx = opts.counterX ?? 0.20;
      const target = opts.counterInFg ? fgScene : scene;
      placeProp(target, 'PR001', cx, 0, cz, 0, 1.0); // Teak counter (1.8m W x 0.85m H)
      placeProp(target, 'PR101', cx - 0.56, 0.88, cz + 0.04, 0.15, 0.95); // Brass balance scale
      placeProp(target, 'PR126', cx + 0.46, 0.88, cz + 0.06, -0.2, 0.95); // Bahi khata ledger
      placeProp(target, 'PR119', cx - 0.12, 0.88, cz - 0.12, 0, 0.9); // Candy jar
      placeProp(target, 'PR085', cx + 0.96, 0, cz + 0.12, 0.2, 0.95); // 15kg Oil tin on floor
    }
  } else if (spec.kind === 'street') {
    // Rich Indian Bazaar Street: Asphalt road + footpath pavers + curb + shopfronts + poles + postbox + trees
    addBox(scene, 24, 0.14, 10, 0, -0.04, 1.0, roadMat);
    addBox(scene, 24, 0.18, 8, 0, 0.01, -5.2, paverMat);
    // Painted yellow/white road lane dashes
    for (let x = -8; x <= 8; x += 1.6) {
      addBox(scene, 0.75, 0.01, 0.10, x, 0.032, 0.5, creamMat);
    }
    // Shopfront row along z = -6.2
    const shopCols = [0x4aa69b, 0xffbb65, 0xfc8758, 0xd96b52];
    const shopNames = ['TAILOR', 'KIRANA', 'CHAI', 'BHARAT STORES'];
    for (let i = 0; i < 4; i++) {
      const sx = -5.4 + i * 3.6;
      addBox(scene, 3.4, 4.4, 1.8, sx, 2.2, -6.8, new T.MeshLambertMaterial({ color: shopCols[i] }));
      const st = makeSignTexture(doc, shopNames[i], 'भारत बाज़ार मार्ग', '#1d4d4f');
      addBox(scene, 3.0, 0.58, 0.1, sx, 2.85, -5.85, new T.MeshLambertMaterial({ map: st }));
      addBox(scene, 3.2, 0.06, 0.75, sx, 2.35, -5.55, accentMat).rotation.x = 0.25;
      // Upstairs windows with frame + shutters + balcony rail
      addBox(scene, 0.96, 1.06, 0.08, sx - 0.7, 3.7, -5.92, woodMat);
      addBox(scene, 0.76, 0.86, 0.12, sx - 0.7, 3.7, -5.88, new T.MeshLambertMaterial({ color: 0x32465a }));
      addBox(scene, 0.96, 1.06, 0.08, sx + 0.7, 3.7, -5.92, woodMat);
      addBox(scene, 0.76, 0.86, 0.12, sx + 0.7, 3.7, -5.88, new T.MeshLambertMaterial({ color: 0x32465a }));
      addBox(scene, 2.8, 0.08, 0.25, sx, 3.15, -5.75, tinMat);
    }
    // Footpath street furniture: postbox, streetlamps, electric pole, neem trees
    placeProp(scene, 'PR278', -1.85, 0.10, -3.2, 0.2, 1.0); // Red Indian postbox
    placeProp(scene, 'PR277', -2.8, 0.10, -2.5, 0.3, 1.0);
    placeProp(scene, 'PR277', 2.6, 0.10, -2.5, -2.8, 1.0);
    placeProp(scene, 'PR286', 3.4, 0.10, -3.8, 0.1, 1.15);
    placeProp(scene, 'PR285', -3.6, 0.10, -3.8, 0.5, 1.1);
    placeProp(scene, 'PR280', 0.9, 0.10, -2.8, 0, 0.95); // Iron bench
    // Foreground subtle kerb/bollard parallax
    if (opts.foregroundBollard !== false) {
      addBox(fgScene, 0.16, 0.65, 0.16, -1.35, 0.32, 0.85, tinMat);
    }
  } else if (spec.kind === 'kitchen') {
    // Detailed Indian Home Kitchen: tiled floor, backsplash, granite counter, gas stove, cooker, spice jars, matka, sunlit window
    addBox(scene, 7.0, 4.4, 0.22, 0, 2.2, -3.8, wallMat);
    addBox(scene, 0.22, 4.4, 7.0, -3.4, 2.2, -0.8, wallMat);
    addBox(scene, 0.22, 4.4, 7.0, 3.4, 2.2, -0.8, wallMat);
    // Sunlit window with wooden mullions & sill
    addBox(scene, 1.56, 1.32, 0.08, -1.2, 2.35, -3.70, woodMat);
    addBox(scene, 1.40, 1.16, 0.10, -1.2, 2.35, -3.67, new T.MeshBasicMaterial({ color: 0xfff5d4 }));
    addBox(scene, 0.06, 1.20, 0.13, -1.2, 2.35, -3.65, woodMat);
    addBox(scene, 1.44, 0.06, 0.13, -1.2, 2.35, -3.65, woodMat);
    addBox(scene, 1.68, 0.08, 0.18, -1.2, 1.68, -3.60, woodMat);
    // Steel tap & sink basin on left side of back counter
    addBox(scene, 0.65, 0.04, 0.50, -1.15, 0.89, -3.30, tinMat);
    addBox(scene, 0.05, 0.24, 0.05, -1.15, 1.01, -3.52, tinMat);
    addBox(scene, 0.04, 0.04, 0.16, -1.15, 1.13, -3.44, tinMat);
    // Built-in kitchen counter along back wall + side
    addBox(scene, 4.6, 0.82, 0.72, 0.3, 0.41, -3.30, woodMat);
    addBox(scene, 4.7, 0.07, 0.78, 0.3, 0.85, -3.30, new T.MeshLambertMaterial({ color: 0x2c3038 })); // black granite slab
    // Gas stove + pressure cooker + spice jars + wall shelf + water matka
    placeProp(scene, 'PR061', 0.85, 0.89, -3.28, 0, 1.0); // Double gas stove
    placeProp(scene, 'PR058', 0.67, 1.01, -3.28, 0.3, 1.0); // Pressure cooker on burner
    // Wall shelf above counter
    addBox(scene, 2.2, 0.05, 0.26, 0.9, 1.65, -3.55, woodMat);
    for (let j = 0; j < 4; j++) placeProp(scene, 'PR070', 0.1 + j * 0.42, 1.68, -3.52, 0, 1.0);
    placeProp(scene, 'PR069', -1.85, 0, -2.95, 0, 1.0); // Terracotta matka
    // Foreground work island/counter for actor interaction (with optional foreground occlusion)
    const cz = opts.counterZ ?? -0.55;
    const target = opts.counterInFg ? fgScene : scene;
    addBox(target, 2.0, 0.78, 0.65, 0.0, 0.39, cz, woodMat);
    addBox(target, 2.1, 0.07, 0.72, 0.0, 0.81, cz, new T.MeshLambertMaterial({ color: 0x333842 }));
  } else if (spec.kind === 'living') {
    // Detailed Indian Living Room: tiled floor, back/side walls, window, ceiling fan, bookcase, sofa/chair, coffee table
    addBox(scene, 8.0, 4.6, 0.22, 0, 2.3, -4.4, wallMat);
    addBox(scene, 0.22, 4.6, 8.0, -3.8, 2.3, -1.0, wallMat);
    addBox(scene, 0.22, 4.6, 8.0, 3.8, 2.3, -1.0, wallMat);
    addBox(scene, 1.8, 1.35, 0.08, 0.0, 2.45, -4.28, new T.MeshBasicMaterial({ color: 0xfff2cf }));
    addBox(scene, 1.95, 0.08, 0.16, 0.0, 1.78, -4.22, woodMat);
    // Wooden dado trim + rug
    addBox(scene, 7.6, 0.08, 0.12, 0, 0.95, -4.25, woodMat);
    addBox(scene, 2.8, 0.02, 1.8, 0, 0.01, -1.2, new T.MeshLambertMaterial({ color: 0xb83e36 }));
    // Furniture
    placeProp(scene, 'PR017', -2.2, 0, -3.8, 0.1, 1.0); // Bookcase
    placeProp(scene, 'PR002', -0.9, 0, -2.4, 0.15, 0.95); // Bench/Sofa
    placeProp(scene, 'PR006', 0.95, 0, -1.8, -0.35, 1.0); // Chair
    placeProp(scene, 'PR018', 0.1, 0, -1.2, 0, 0.85); // Coffee table
    const fan = placeProp(scene, 'PR121', 0, 3.65, -1.4, 0, 1.0);
    animatedRefs.fans.push(fan);
  } else if (spec.kind === 'station') {
    // Indian Railway Station: platform, yellow tactile line, steel tracks + wooden sleepers, canopy + pillars, signage, bench
    addBox(scene, 14, 0.35, 6.5, 0, 0.175, -2.5, floorMat);
    addBox(scene, 14, 0.02, 0.22, 0, 0.36, 0.65, new T.MeshLambertMaterial({ color: 0xf4be28 })); // tactile edge
    // Gravel trackbed + steel rails + sleepers in front/below platform
    addBox(scene, 14, 0.06, 4.0, 0, -0.05, 2.7, new T.MeshLambertMaterial({ color: 0x5c5752 }));
    for (let x = -6; x <= 6; x += 0.6) addBox(scene, 0.18, 0.06, 1.8, x, -0.01, 2.2, woodMat);
    addBox(scene, 14, 0.08, 0.08, 0, 0.04, 1.6, tinMat);
    addBox(scene, 14, 0.08, 0.08, 0, 0.04, 2.8, tinMat);
    // Overhead canopy + pillars + platform board
    for (const px of [-2.4, 2.4]) addBox(scene, 0.16, 3.8, 0.16, px, 2.0, -3.2, tinMat);
    addBox(scene, 6.8, 0.12, 2.8, 0, 3.85, -3.2, accentMat);
    const signTex = makeSignTexture(doc, opts.title || 'GARRYDOX JN.', 'प्लेटफ़ॉर्म 2  •  PLATFORM 2', '#f2b824', '#24172a');
    addBox(scene, 3.4, 0.70, 0.12, 0, 2.85, -3.2, new T.MeshLambertMaterial({ map: signTex }));
    placeProp(scene, 'PR014', -1.2, 0.35, -2.6, 0, 0.95);
    placeProp(scene, 'PR001', 1.4, 0.35, -2.4, 0, 0.85);
  } else if (spec.kind === 'palace') {
    addBox(scene, 10, 6.5, 0.4, 0, 3.25, -5.6, wallMat);
    for (const px of [-2.5, -1.2, 1.2, 2.5]) addBox(scene, 0.34, 4.8, 0.34, px, 2.4, -4.6, creamMat);
    addBox(scene, 2.4, 0.25, 2.0, 0, 0.125, -3.4, accentMat);
    placeProp(scene, 'PR015', 0, 0.25, -3.5, 0, 1.0);
  } else {
    // Prototype shell (honestly flagged PROTOTYPE in LOC_SPECS)
    addBox(scene, 9.0, 4.8, 0.24, 0, 2.4, -5.0, wallMat);
    addBox(scene, 0.24, 4.8, 7.5, -4.4, 2.4, -1.6, wallMat);
    addBox(scene, 0.24, 4.8, 7.5, 4.4, 2.4, -1.6, wallMat);
    addBox(scene, 2.2, 1.4, 0.08, 0, 2.3, -4.85, new T.MeshLambertMaterial({ color: lightPreset.bg }));
  }

  // Subtle floor scatter details
  for (let i = 0; i < 36; i++) {
    const bit = addBox(scene, 0.032 + R() * 0.04, 0.005, 0.028 + R() * 0.035, R() * 5.5 - 2.75, 0.003, 1.2 - R() * 5, i % 2 ? woodMat : accentMat);
    bit.rotation.y = R() * 6;
  }

  function project(x, y, z, w = 540, h = 960) {
    const v = new T.Vector3(x, y, z).project(camera);
    return [(1 + v.x) * (w / 2), (1 - v.y) * (h / 2)];
  }

  function setCamera(pos, aim, fov) {
    camera.position.set(...pos);
    if (fov && camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(...aim);
  }

  function renderBackground(ctx, t, camPos, camAim, fov) {
    setCamera(camPos, camAim, fov);
    flags.forEach((f, i) => { f.rotation.z = 0.14 * Math.sin(3 * t + i * 0.55); });
    animatedRefs.fans.forEach((fan) => { fan.rotation.y = t * 4.5; });
    renderer.autoClear = true;
    renderer.setClearAlpha(1);
    renderer.render(scene, camera);
    ctx.drawImage(renderer.domElement, 0, 0, 540, 960);
  }

  function renderForeground(ctx) {
    if (!fgScene.children.length) return;
    renderer.autoClear = false;
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, true, true);
    renderer.render(fgScene, camera);
    ctx.drawImage(renderer.domElement, 0, 0, 540, 960);
    renderer.autoClear = true;
  }

  return {
    spec, renderer, scene, fgScene, camera, lightPreset,
    project, renderBackground, renderForeground, placeProp,
    addBox: (w, h, d, x, y, z, col, toFg = false) =>
      addBox(toFg ? fgScene : scene, w, h, d, x, y, z, new T.MeshLambertMaterial({ color: col })),
  };
}
