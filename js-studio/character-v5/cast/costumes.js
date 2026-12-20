import { INK, oval, rrect, path2d, seg, mixHex } from './palette.js';
import { STATUS, strictResolve } from './registry.js';

// 60 distinct costumes matching library.json order with genuine structural garment silhouettes
const COSTUME_LIST = [
  ['CT01', 'School uniform',      { base: '#ffffff', pants: '#233c69', collar: 'shirt', tie: '#c93338', badge: true, sleeve: 0.48, shoe: '#222126' }],
  ['CT02', 'College casual',      { base: '#2c8a86', pants: '#2b446c', collar: 'hood', pocket: true, sleeve: 0.92, shoe: '#d64538' }],
  ['CT03', 'Office sari',         { base: '#d9534f', pants: '#b53430', collar: 'sari', border: '#ffd26b', pallu: '#b53430', sleeve: 0.36, shoe: '#583328' }],
  ['CT04', 'Kurta pajama',        { base: '#f3e3bd', pants: '#e9dcc0', collar: 'kurta', buttons: 3, hem: 'long', sleeve: 0.95, shoe: '#734128' }],
  ['CT05', 'Salwar suit',         { base: '#3d998d', pants: '#f0e2c4', collar: 'kurta', dupatta: '#f2b830', hem: 'long', sleeve: 0.72, shoe: '#6e3a2d' }],
  ['CT06', 'Denim jacket',        { base: '#3c5e91', pants: '#273854', collar: 'lapel', tee: '#f8f2df', buttons: 4, sleeve: 0.94, shoe: '#d9d3c5' }],
  ['CT07', 'Track suit',          { base: '#2a4d8f', pants: '#243c6e', collar: 'zip', stripe: '#f7c53b', sleeve: 0.95, shoe: '#ffffff' }],
  ['CT08', 'Cricket whites',      { base: '#f7f5eb', pants: '#f2efe2', collar: 'vneck', trim: '#1d5b4c', sleeve: 0.45, shoe: '#ffffff' }],
  ['CT09', 'Football kit',        { base: '#d63e34', pants: '#1f2b44', collar: 'crew', stripe: '#ffd44c', sleeve: 0.38, socks: '#d63e34', shoe: '#22242a' }],
  ['CT10', 'Kabaddi kit',         { base: '#f27222', pants: '#1e2c4f', collar: 'crew', sleeve: 0.15, trim: '#ffe582', shoe: '#282d36' }],
  ['CT11', 'Lab coat',            { base: '#f6f8fa', pants: '#34495e', collar: 'coat', tie: '#2d7fb8', pocketPen: true, hem: 'long', sleeve: 0.96, shoe: '#2b282c' }],
  ['CT12', 'Scrubs',              { base: '#2c9aa8', pants: '#258491', collar: 'vneck', badge: true, pocket: true, sleeve: 0.4, shoe: '#eef3f5' }],
  ['CT13', 'Patient gown',        { base: '#9ed2dc', pants: '#9ed2dc', collar: 'crew', hem: 'long', tieBack: true, sleeve: 0.45, shoe: '#d8b798' }],
  ['CT14', 'Chef whites',         { base: '#fcfaf2', pants: '#3b3c42', collar: 'double', buttons: 6, scarf: '#d63d34', sleeve: 0.82, shoe: '#242224' }],
  ['CT15', 'Chai apron',          { base: '#4a779d', pants: '#453835', collar: 'shirt', apron: '#d49450', sleeve: 0.56, shoe: '#523426' }],
  ['CT16', 'Vendor kurta',        { base: '#e59a28', pants: '#5c4b3b', collar: 'kurta', towel: '#fff5dc', sleeve: 0.65, shoe: '#6b4228' }],
  ['CT17', 'Dhoti shirt',         { base: '#fff5dd', pants: '#f7edd3', collar: 'shirt', dhoti: true, pocket: true, sleeve: 0.55, shoe: '#6e3f27' }],
  ['CT18', 'Mechanic coverall',   { base: '#305882', pants: '#2b4f75', collar: 'zip', pocket: true, grease: true, sleeve: 0.92, shoe: '#2b2220' }],
  ['CT19', 'Reflective vest',     { base: '#3d5873', pants: '#323a46', collar: 'shirt', vest: '#e98324', refStrip: '#e6f565', sleeve: 0.55, shoe: '#2c2520' }],
  ['CT20', 'Factory uniform',     { base: '#4f6d82', pants: '#374c5c', collar: 'shirt', badge: true, pocket: true, sleeve: 0.5, shoe: '#262324' }],
  ['CT21', 'Delivery jacket',     { base: '#e25329', pants: '#2b3344', collar: 'zip', stripe: '#fff08a', badge: true, sleeve: 0.94, shoe: '#2a2e38' }],
  ['CT22', 'Postal uniform',      { base: '#8c6e4b', pants: '#73593a', collar: 'shirt', belt: '#2f221b', badge: true, sleeve: 0.5, shoe: '#2e221b' }],
  ['CT23', 'Conductor uniform',   { base: '#8f7d58', pants: '#6d5e3f', collar: 'shirt', sling: '#3c2a21', badge: true, sleeve: 0.5, shoe: '#29221d' }],
  ['CT24', 'Auto khaki',          { base: '#9e8453', pants: '#7a653d', collar: 'shirt', scarf: '#d64538', pocket: true, sleeve: 0.55, shoe: '#382a20' }],
  ['CT25', 'Safari suit',         { base: '#d9cfa8', pants: '#c4b98f', collar: 'lapel', pockets4: true, belt: '#8c7e54', sleeve: 0.45, shoe: '#4f3524' }],
  ['CT26', 'Business suit',       { base: '#2a3752', pants: '#232e45', collar: 'coat', tie: '#b83232', buttons: 2, sleeve: 0.96, shoe: '#1f1a1c' }],
  ['CT27', 'Blazer',              { base: '#6e2d3b', pants: '#2e3440', collar: 'coat', tee: '#f7f1e1', buttons: 2, sleeve: 0.96, shoe: '#342520' }],
  ['CT28', 'Cardigan',            { base: '#5f8054', pants: '#453e38', collar: 'vneck', tee: '#fff5dd', buttons: 4, sleeve: 0.94, shoe: '#473124' }],
  ['CT29', 'Winter shawl',        { base: '#8f4656', pants: '#4e3c3c', collar: 'shawl', shawl: '#d99e4c', sleeve: 0.85, shoe: '#523428' }],
  ['CT30', 'Monsoon coat',        { base: '#ebb62d', pants: '#2f3d52', collar: 'hood', zip: true, hem: 'long', sleeve: 0.96, shoe: '#2b4d70' }],
  ['CT31', 'Workshop apron',      { base: '#687e8f', pants: '#423c37', collar: 'shirt', apron: '#82553a', sleeve: 0.52, shoe: '#382920' }],
  ['CT32', 'News vest',           { base: '#eef1f5', pants: '#2f3e56', collar: 'shirt', vest: '#334d6e', pockets4: true, sleeve: 0.5, shoe: '#282528' }],
  ['CT33', 'Stage costume',       { base: '#8e388a', pants: '#2f1c47', collar: 'kurta', sash: '#ffd24c', trim: '#ffd24c', sleeve: 0.9, shoe: '#6b2c5c' }],
  ['CT34', 'Regal robes',         { base: '#8d2233', pants: '#4a1220', collar: 'royal', sash: '#f4c23e', hem: 'long', sleeve: 0.95, shoe: '#c78c28' }],
  ['CT35', 'Merchant wrap',       { base: '#b56e36', pants: '#f0dfbe', collar: 'wrap', sash: '#6e2c26', hem: 'long', sleeve: 0.78, shoe: '#6e3c22' }],
  ['CT36', 'Court dress',         { base: '#2c5b7c', pants: '#f2dfb8', collar: 'royal', border: '#ffd26b', hem: 'long', sleeve: 0.9, shoe: '#8f5b28' }],
  ['CT37', 'Travel cloak',        { base: '#694e3c', pants: '#4d3a2c', collar: 'cloak', belt: '#2d2018', hem: 'long', sleeve: 0.9, shoe: '#452f20' }],
  ['CT38', 'Field vest',          { base: '#d9ccb2', pants: '#695d47', collar: 'shirt', vest: '#5b6e44', pockets4: true, sleeve: 0.55, shoe: '#473828' }],
  ['CT39', 'Space suit',          { base: '#eef3f8', pants: '#dde4ed', collar: 'space', stripe: '#e0572a', belt: '#4a5568', sleeve: 0.98, shoe: '#8a94a6' }],
  ['CT40', 'Fire coat',           { base: '#c9342b', pants: '#a82921', collar: 'coat', refStrip: '#f2e85c', hem: 'long', sleeve: 0.96, shoe: '#1f1c1d' }],
  ['CT41', 'Forest uniform',      { base: '#3d633c', pants: '#314f30', collar: 'shirt', belt: '#402c1f', pockets4: true, sleeve: 0.55, shoe: '#382a1e' }],
  ['CT42', 'Lawyer bands',        { base: '#1f2229', pants: '#1a1c22', collar: 'coat', bands: true, sleeve: 0.96, shoe: '#1a1a1d' }],
  ['CT43', 'Judge robe',          { base: '#221c26', pants: '#1a161e', collar: 'royal', bands: true, sash: '#7a2538', hem: 'long', sleeve: 0.98, shoe: '#1a181a' }],
  ['CT44', 'Waiter vest',         { base: '#f7f5ee', pants: '#23262e', collar: 'shirt', vest: '#23262e', bowtie: '#b83232', sleeve: 0.92, shoe: '#1c1c20' }],
  ['CT45', 'Café apron',          { base: '#ede5d5', pants: '#2f3d4c', collar: 'shirt', apron: '#2f5c4e', sleeve: 0.55, shoe: '#423026' }],
  ['CT46', 'Retail polo',         { base: '#1d8a84', pants: '#2b3648', collar: 'polo', badge: true, sleeve: 0.42, shoe: '#2c303a' }],
  ['CT47', 'Construction vest',   { base: '#8795a1', pants: '#434b54', collar: 'shirt', vest: '#f2cf2e', refStrip: '#ffffff', sleeve: 0.5, shoe: '#4a3524' }],
  ['CT48', 'School teacher suit', { base: '#e8c47a', pants: '#f0e2c4', collar: 'kurta', dupatta: '#8c3b4a', hem: 'long', sleeve: 0.72, shoe: '#523426' }],
  ['CT49', 'Field research gear', { base: '#79855e', pants: '#524b3a', collar: 'shirt', vest: '#9c865b', belt: '#3d3022', sleeve: 0.65, shoe: '#473626' }],
  ['CT50', 'Weaver cotton',       { base: '#e5d4b3', pants: '#c7b28b', collar: 'kurta', shawl: '#a84734', sleeve: 0.62, shoe: '#6b4228' }],
  ['CT51', 'Formal waistcoat',    { base: '#f5efe0', pants: '#2a3342', collar: 'shirt', vest: '#465878', buttons: 4, sleeve: 0.92, shoe: '#241e1d' }],
  ['CT52', 'Wedding sherwani',    { base: '#f2dfc0', pants: '#f7edd9', collar: 'royal', buttons: 5, sash: '#c43241', hem: 'long', sleeve: 0.96, shoe: '#b07b28' }],
  ['CT53', 'Festival lehenga',    { base: '#c9386b', pants: '#a82956', collar: 'sari', border: '#ffd257', lehenga: true, sleeve: 0.36, shoe: '#8c2d4a' }],
  ['CT54', 'Handloom sari',       { base: '#2c7a6e', pants: '#1f5c52', collar: 'sari', border: '#f2b830', pallu: '#d95b38', sleeve: 0.36, shoe: '#593326' }],
  ['CT55', '1980s distributor',   { base: '#12a69b', pants: '#283e65', collar: 'wide_collar', pocket: true, buttons: 3, sleeve: 0.88, shoe: '#e95336' }],
  ['CT56', '1970s shop clerk',    { base: '#e0b868', pants: '#594235', collar: 'wide_collar', tie: '#8c3a2b', pocketPen: true, sleeve: 0.9, shoe: '#4a3123' }],
  ['CT57', '1940s printer',       { base: '#d4cab4', pants: '#453e38', collar: 'shirt', apron: '#38343a', sleeve: 0.54, shoe: '#382a20' }],
  ['CT58', 'Home wear',           { base: '#e07a5f', pants: '#3d405b', collar: 'crew', pocket: true, sleeve: 0.38, shoe: '#8c6246' }],
  ['CT59', 'Beach casual',        { base: '#48b5b0', pants: '#e3c78a', collar: 'open', shorts: true, sleeve: 0.35, shoe: '#d48d46' }],
  ['CT60', 'Trekking gear',       { base: '#3b7369', pants: '#453e36', collar: 'zip', vest: '#d46a34', sleeve: 0.94, shoe: '#4d3524' }],
];

export const COSTUMES = COSTUME_LIST.map(([id, name, params], idx) => ({
  id,
  code: `K${String(idx + 1).padStart(3, '0')}`,
  name,
  params,
  status: STATUS.IMPLEMENTED,
}));

const BY_KEY = new Map();
for (const c of COSTUMES) {
  BY_KEY.set(c.id.toLowerCase(), c);
  BY_KEY.set(c.code.toLowerCase(), c);
  BY_KEY.set(c.name.toLowerCase(), c);
}

export function resolveCostume(key = 'College casual') {
  return strictResolve(BY_KEY, key, 'costume');
}

export function drawCostumeTorso(c, costumeKey, opts = {}) {
  const spec = typeof costumeKey === 'string' ? resolveCostume(costumeKey).params : costumeKey;
  const { torsoW = 1.0, bodyColOverride = null } = opts;
  const col = bodyColOverride || spec.base;
  const wTop = 14 * torsoW;
  const wBot = 20 * torsoW;
  const skirtFlare = spec.lehenga ? 29 * torsoW : (spec.hem === 'long' ? 23 * torsoW : wBot);
  const botY = spec.lehenga ? 14 : (spec.hem === 'long' ? 8 : -7);

  // Lower pelvis / skirt / dhoti
  if (spec.lehenga) {
    path2d(c, `M${-16 * torsoW} -9 L${16 * torsoW} -9 L${skirtFlare} 16 Q0 22 ${-skirtFlare} 16 Z`, col, 1.6);
    path2d(c, `M${-skirtFlare + 2} 11 Q0 17 ${skirtFlare - 2} 11`, null, 2.2, spec.border || '#ffd257');
  } else if (spec.dhoti) {
    path2d(c, `M${-17 * torsoW} -10 L${17 * torsoW} -10 L${19 * torsoW} 14 Q0 18 ${-19 * torsoW} 14 Z`, spec.pants, 1.6);
    seg(c, 0, -9, -2, 14, 1.3, INK);
  } else {
    rrect(c, -17 * torsoW, -11, 34 * torsoW, 16, 5, spec.pants, 1.5);
  }

  // Main torso silhouette
  path2d(
    c,
    `M${-wTop} -46 Q0 -54 ${wTop} -46 Q${19 * torsoW} -44 ${19 * torsoW} -35 L${skirtFlare} ${botY} Q0 ${botY + 7} ${-skirtFlare} ${botY} L${-19 * torsoW} -35 Q${-20 * torsoW} -44 ${-wTop} -46`,
    col,
    1.8
  );
  // Subtle comic side shadow
  path2d(c, `M${-15 * torsoW} -37 L${-11 * torsoW} -14 Q${-6 * torsoW} ${botY - 1} ${skirtFlare - 2} ${botY - 3} L${skirtFlare - 2} ${botY} Q${-1 * torsoW} ${botY + 5} ${-skirtFlare + 1} ${botY - 1} Z`, '#24132e26');

  // Sari / Dupatta / Sash diagonal drape
  if (spec.pallu || spec.dupatta || spec.sash) {
    const dc = spec.pallu || spec.dupatta || spec.sash;
    path2d(c, `M${-15 * torsoW} -46 Q${-12 * torsoW} -24 ${20 * torsoW} -15 L${20 * torsoW} -6 Q${-14 * torsoW} -9 ${-19 * torsoW} -34 Z`, dc, 1.1);
    if (spec.border) {
      path2d(c, `M${-16 * torsoW} -45 Q${-11 * torsoW} -23 ${20 * torsoW} -14`, null, 1.8, spec.border);
    }
  }

  // Coat / Vest / Apron / Shawl layers
  if (spec.vest) {
    path2d(c, `M${-15 * torsoW} -46 L${-6 * torsoW} -26 L0 -26 L${6 * torsoW} -26 L${15 * torsoW} -46 L${19 * torsoW} -35 L${19 * torsoW} -8 L${-19 * torsoW} -8 L${-19 * torsoW} -35 Z`, spec.vest, 1.4);
  }
  if (spec.apron) {
    rrect(c, -13 * torsoW, -32, 26 * torsoW, 28, 3, spec.apron, 1.4);
    seg(c, -9 * torsoW, -44, -9 * torsoW, -32, 1.8, spec.apron);
    seg(c, 9 * torsoW, -44, 9 * torsoW, -32, 1.8, spec.apron);
  }
  if (spec.shawl) {
    path2d(c, `M${-17 * torsoW} -47 Q0 -38 ${17 * torsoW} -47 L${19 * torsoW} -22 Q0 -15 ${-19 * torsoW} -22 Z`, spec.shawl, 1.4);
  }
  if (spec.refStrip) {
    rrect(c, -19 * torsoW, -20, 38 * torsoW, 4.5, 1, spec.refStrip, 0.8);
    rrect(c, -19 * torsoW, -32, 38 * torsoW, 4.5, 1, spec.refStrip, 0.8);
  }

  // Collars, ties, bands, belts
  if (spec.collar === 'wide_collar' || spec.collar === 'shirt') {
    const cc = spec.collar === 'wide_collar' ? '#ffe9b6' : mixHex(col, '#ffffff', 0.35);
    path2d(c, `M${-16 * torsoW} -45 L${-9 * torsoW} -49 L0 -37 L${-10 * torsoW} -33 Z M${16 * torsoW} -45 L${9 * torsoW} -49 L0 -37 L${10 * torsoW} -33 Z`, cc, 1.0);
  } else if (spec.collar === 'kurta') {
    seg(c, 0, -47, 0, -24, 1.4, INK);
    rrect(c, -4, -47, 8, 5, 1.5, mixHex(col, '#ffffff', 0.25), 1.0);
  } else if (spec.collar === 'coat' || spec.collar === 'lapel') {
    path2d(c, `M-7 -47 L0 -26 L7 -47 Z`, spec.tee || '#ffffff', 1.1);
    path2d(c, `M-12 -46 L-4 -29 L-9 -27 Z M12 -46 L4 -29 L9 -27 Z`, mixHex(col, '#ffffff', 0.16), 1.0);
  } else if (spec.collar === 'space') {
    rrect(c, -13 * torsoW, -49, 26 * torsoW, 7, 3, '#9fb0c2', 1.3);
  }

  if (spec.tie) {
    path2d(c, 'M-2.5 -40 L2.5 -40 L4 -20 L0 -15 L-4 -20 Z', spec.tie, 1.0);
  }
  if (spec.bowtie) {
    path2d(c, 'M-7 -43 L0 -40 L-7 -37 Z M7 -43 L0 -40 L7 -37 Z', spec.bowtie, 0.9);
  }
  if (spec.bands) {
    rrect(c, -4.5, -45, 2.8, 12, 0.8, '#ffffff', 0.8);
    rrect(c, 1.7, -45, 2.8, 12, 0.8, '#ffffff', 0.8);
  }
  if (spec.belt) {
    rrect(c, -19 * torsoW, -11, 38 * torsoW, 4.5, 1, spec.belt, 1.0);
    rrect(c, -3.5, -11.5, 7, 5.5, 1, '#f4c752', 0.9);
  }
  if (spec.pocket || spec.pocketPen) {
    rrect(c, -13 * torsoW, -31, 9.5, 9.5, 2, mixHex(col, '#ffffff', 0.28), 0.9);
    if (spec.pocketPen) seg(c, -9 * torsoW, -36, -9 * torsoW, -30, 1.6, '#d93d34');
  }
  if (spec.badge) {
    rrect(c, 5 * torsoW, -32, 8.5, 5.5, 1.2, '#ffda59', 0.85);
  }
  if (spec.buttons) {
    for (let k = 0; k < Math.min(4, spec.buttons); k++) {
      oval(c, 2, -33 + k * 8.5, 1.2, 1.2, '#fff5cc', 0.5);
    }
  }
  if (spec.sling) {
    seg(c, -14 * torsoW, -45, 17 * torsoW, -10, 4.0, spec.sling);
  }
  if (spec.scarf || spec.towel) {
    const sc = spec.scarf || spec.towel;
    path2d(c, `M${-11 * torsoW} -46 Q0 -38 ${11 * torsoW} -46 L${9 * torsoW} -34 Q0 -29 ${-9 * torsoW} -34 Z`, sc, 1.1);
  }
}
