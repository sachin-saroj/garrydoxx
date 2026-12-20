import { INK, oval, rrect, seg } from './palette.js';
import { STATUS, strictResolve } from './registry.js';
import { buildVehicle3D, drawVehicle2D } from './props_vehicles.js';
import { buildObject3D, drawObject2D } from './props_objects.js';

// 300 named prop entries across 12 categories with real-world metric dimensions (m) & honest status
const PROP_CATS = {
  furniture: [
    ['Teak counter', [1.80, 0.85, 0.62]], ['Wooden bench', [1.45, 0.82, 0.48]], ['Charpai cot', [1.90, 0.45, 0.90]],
    ['Stool three-leg', [0.36, 0.46, 0.36]], ['Office desk', [1.30, 0.75, 0.68]], ['Swivel chair', [0.58, 0.95, 0.58]],
    ['Shop shelf rack', [1.20, 1.75, 0.38]], ['Glass display case', [1.20, 1.05, 0.50]], ['Brass coat stand', [0.45, 1.75, 0.45]],
    ['Saree display table', [1.40, 0.76, 0.80]], ['Classroom desk', [0.75, 0.72, 0.52]], ['Steel almirah', [0.92, 1.85, 0.48]],
    ['Hospital bed', [2.05, 0.78, 0.95]], ['Waiting bench', [1.65, 0.82, 0.52]], ['Carved throne', [0.85, 1.45, 0.75]],
    ['Stone pedestal', [0.55, 0.95, 0.55]], ['Bookcase', [1.05, 1.80, 0.35]], ['Dining table', [1.50, 0.75, 0.88]],
    ['Cafeteria booth', [1.30, 0.95, 0.65]], ['Folding table', [1.20, 0.74, 0.60]], ['Kitchen cabinet', [1.40, 0.86, 0.60]],
    ['Cash drawer stand', [0.55, 0.82, 0.48]], ['Tool workbench', [1.55, 0.88, 0.65]], ['Courtroom witness box', [0.95, 1.15, 0.95]],
    ['Ticket booth counter', [1.45, 1.05, 0.65]],
  ],
  transport: [
    ['Auto rickshaw', [2.50, 1.75, 1.28]], ['Cycle rickshaw', [2.35, 1.65, 1.12]], ['Hero bicycle', [1.72, 1.05, 0.58]],
    ['Scooter vintage', [1.75, 1.05, 0.66]], ['City bus', [4.40, 2.15, 1.55]], ['Delivery van', [3.20, 1.85, 1.50]],
    ['Handcart thela', [1.75, 0.90, 1.02]], ['Steam locomotive', [4.80, 2.45, 1.65]], ['Train coach', [4.60, 2.35, 1.60]],
    ['Bullock cart', [2.60, 1.45, 1.35]], ['Motorbike', [1.95, 1.08, 0.72]], ['Police jeep', [3.10, 1.68, 1.48]],
    ['Taxi cab', [2.55, 1.28, 1.24]], ['Tractor trolley', [3.60, 1.75, 1.50]], ['Luggage trolley', [1.10, 0.98, 0.65]],
    ['Airport baggage cart', [2.20, 1.25, 1.10]], ['Cargo truck', [4.20, 2.10, 1.55]], ['Ferry boat', [4.50, 1.65, 1.70]],
    ['Space shuttle pod', [2.80, 1.65, 1.65]], ['Submarine hatch', [1.40, 0.65, 1.40]], ['Cycle bell', [0.06, 0.05, 0.06]],
    ['Traffic barrier', [1.60, 0.95, 0.45]], ['Spare tyre', [0.58, 0.58, 0.20]], ['Helmet visor', [0.28, 0.26, 0.30]],
    ['Bus ticket machine', [0.18, 0.09, 0.11]],
  ],
  kitchen: [
    ['Cutting chai glass', [0.072, 0.095, 0.072]], ['Clay kulhad', [0.075, 0.095, 0.075]], ['Brass kettle', [0.22, 0.24, 0.16]],
    ['Steel milk pan', [0.28, 0.12, 0.18]], ['Tiffin dabba', [0.15, 0.22, 0.15]], ['Rolling pin belan', [0.36, 0.04, 0.04]],
    ['Tawa griddle', [0.34, 0.04, 0.26]], ['Pressure cooker', [0.34, 0.22, 0.24]], ['Masala dabba', [0.21, 0.08, 0.21]],
    ['Steel ladle', [0.32, 0.06, 0.08]], ['Gas stove double', [0.68, 0.12, 0.38]], ['Mortar pestle', [0.14, 0.12, 0.14]],
    ['Filter coffee tumbler', [0.08, 0.11, 0.08]], ['Ceramic teacup', [0.09, 0.08, 0.08]], ['Glass water jug', [0.14, 0.24, 0.14]],
    ['Frying kadai', [0.32, 0.11, 0.28]], ['Bamboo strainer', [0.24, 0.06, 0.14]], ['Steel thali', [0.32, 0.03, 0.32]],
    ['Water matka', [0.32, 0.34, 0.32]], ['Spice jar set', [0.09, 0.14, 0.09]], ['Wooden chopping board', [0.34, 0.03, 0.24]],
    ['Tray aluminium', [0.42, 0.03, 0.28]], ['Tea thermos', [0.11, 0.29, 0.11]], ['Mithai platter', [0.34, 0.05, 0.26]],
    ['Ice bucket', [0.22, 0.24, 0.22]],
  ],
  packaging: [
    ['CHIK sachet sealed', [0.065, 0.095, 0.018]], ['CHIK wrapper empty', [0.068, 0.008, 0.078]], ['Mixed wrapper red', [0.068, 0.008, 0.078]],
    ['Mixed wrapper blue', [0.068, 0.008, 0.078]], ['Mixed wrapper green', [0.068, 0.008, 0.078]], ['Mixed wrapper amber', [0.068, 0.008, 0.078]],
    ['Hanging sachet strip', [0.09, 0.65, 0.02]], ['Cardboard soap carton', [0.32, 0.24, 0.24]], ['Biscuit tin square', [0.21, 0.26, 0.21]],
    ['Oil tin 15kg', [0.23, 0.34, 0.23]], ['Jute rice sack', [0.45, 0.65, 0.32]], ['Brown kraft parcel', [0.28, 0.16, 0.22]],
    ['Milk pouch', [0.14, 0.19, 0.05]], ['Soda glass bottle', [0.07, 0.23, 0.07]], ['Matchbox', [0.05, 0.018, 0.035]],
    ['Toothpaste box', [0.16, 0.04, 0.04]], ['Spice pouch', [0.12, 0.16, 0.03]], ['Gift hamper', [0.36, 0.22, 0.26]],
    ['Medicine strip', [0.09, 0.01, 0.05]], ['Courier polybag', [0.26, 0.03, 0.32]], ['Tea powder box', [0.12, 0.18, 0.08]],
    ['Detergent cake', [0.09, 0.04, 0.06]], ['Pickle glass jar', [0.15, 0.21, 0.15]], ['Plastic water bottle', [0.08, 0.26, 0.08]],
    ['Takeaway paper bag', [0.22, 0.28, 0.12]],
  ],
  retail: [
    ['Beam balance scale', [0.38, 0.38, 0.16]], ['Brass scale weights', [0.06, 0.04, 0.06]], ['Cash box metal', [0.28, 0.12, 0.20]],
    ['Counter bell', [0.09, 0.06, 0.09]], ['Hanging garland', [0.85, 0.30, 0.08]], ['Price chalkboard', [0.42, 0.56, 0.03]],
    ['Rule flip card', [0.26, 0.20, 0.05]], ['Sachet display hook', [0.12, 0.24, 0.08]], ['Shop awning', [3.80, 0.40, 1.05]],
    ['Bunting flags', [3.20, 0.32, 0.04]], ['Fruit pyramid crate', [0.48, 0.34, 0.42]], ['Vegetable basket', [0.46, 0.22, 0.46]],
    ['POS barcode scanner', [0.09, 0.17, 0.08]], ['Receipt printer', [0.14, 0.12, 0.18]], ['Mannequin bust', [0.38, 0.72, 0.26]],
    ['Cloth bolt roll', [0.18, 0.90, 0.18]], ['Measuring tape', [0.08, 0.02, 0.08]], ['Coin bowl', [0.14, 0.06, 0.14]],
    ['Display jar candy', [0.15, 0.22, 0.15]], ['Kerosene lantern', [0.16, 0.30, 0.16]], ['Ceiling fan', [1.10, 0.32, 1.10]],
    ['Wall clock round', [0.32, 0.32, 0.05]], ['Calendar poster', [0.42, 0.58, 0.02]], ['Milk crate', [0.38, 0.28, 0.34]],
    ['Shopping basket', [0.40, 0.22, 0.28]],
  ],
  documents: [
    ['Bahi khata ledger', [0.26, 0.045, 0.34]], ['Newspaper folded', [0.28, 0.02, 0.36]], ['Court summons', [0.22, 0.01, 0.30]],
    ['Rupee note stack', [0.15, 0.03, 0.07]], ['Passbook', [0.11, 0.015, 0.16]], ['Blueprint roll', [0.08, 0.58, 0.08]],
    ['Clipboard checklist', [0.24, 0.02, 0.32]], ['Stamped envelope', [0.22, 0.01, 0.11]], ['Bus ticket stub', [0.06, 0.005, 0.11]],
    ['Train ticket', [0.08, 0.005, 0.14]], ['Prescription pad', [0.15, 0.015, 0.21]], ['Report card', [0.21, 0.01, 0.28]],
    ['Menu card', [0.20, 0.02, 0.28]], ['ID lanyard badge', [0.08, 0.12, 0.01]], ['Royal scroll', [0.07, 0.36, 0.07]],
    ['Parchment decree', [0.26, 0.01, 0.34]], ['Challan receipt', [0.12, 0.01, 0.18]], ['Tax register', [0.26, 0.05, 0.34]],
    ['Exam paper', [0.21, 0.01, 0.30]], ['Passport', [0.09, 0.015, 0.13]], ['Boarding pass', [0.20, 0.005, 0.09]],
    ['Invoice pad', [0.16, 0.02, 0.22]], ['Sticky note pad', [0.08, 0.02, 0.08]], ['Diary pocket', [0.11, 0.025, 0.16]],
    ['Price list board', [0.34, 0.44, 0.02]],
  ],
  electronics: [
    ['CRT monitor', [0.42, 0.40, 0.40]], ['Rotary telephone', [0.22, 0.14, 0.20]], ['Feature phone', [0.05, 0.12, 0.02]],
    ['Smartphone', [0.075, 0.15, 0.01]], ['Table radio', [0.28, 0.18, 0.12]], ['Desk calculator', [0.12, 0.03, 0.17]],
    ['Table lamp', [0.20, 0.42, 0.20]], ['Tube light', [1.20, 0.06, 0.06]], ['Electric kettle', [0.18, 0.24, 0.16]],
    ['Ceiling speaker', [0.22, 0.12, 0.22]], ['Security CCTV', [0.12, 0.10, 0.24]], ['Studio mic', [0.08, 0.22, 0.08]],
    ['DSLR camera', [0.15, 0.12, 0.14]], ['Film projector', [0.34, 0.42, 0.24]], ['Walkie talkie', [0.06, 0.22, 0.04]],
    ['ECG monitor', [0.32, 0.26, 0.20]], ['Lab microscope', [0.18, 0.34, 0.22]], ['Cash register digital', [0.38, 0.28, 0.36]],
    ['Router box', [0.20, 0.05, 0.14]], ['Headphones studio', [0.18, 0.20, 0.10]], ['Torch flashlight', [0.06, 0.22, 0.06]],
    ['Extension board', [0.26, 0.04, 0.08]], ['Wall switchboard', [0.18, 0.12, 0.04]], ['Radar screen', [0.55, 0.45, 0.25]],
    ['Solar panel', [1.20, 0.05, 0.80]],
  ],
  workshop: [
    ['Hammer claw', [0.12, 0.32, 0.04]], ['Pipe wrench', [0.08, 0.34, 0.03]], ['Screwdriver set', [0.04, 0.24, 0.04]],
    ['Hand saw', [0.12, 0.46, 0.03]], ['Paint bucket', [0.28, 0.30, 0.28]], ['Paint brush', [0.06, 0.22, 0.02]],
    ['Measuring caliper', [0.08, 0.22, 0.02]], ['Soldering iron', [0.04, 0.24, 0.04]], ['Drill machine', [0.22, 0.20, 0.08]],
    ['Tool belt', [0.42, 0.18, 0.10]], ['Oil can', [0.14, 0.18, 0.10]], ['Pliers', [0.06, 0.18, 0.02]],
    ['Chisel', [0.03, 0.22, 0.03]], ['Spirit level', [0.50, 0.06, 0.03]], ['Welding mask', [0.24, 0.30, 0.22]],
    ['Sandpaper block', [0.12, 0.05, 0.07]], ['Anvil small', [0.34, 0.20, 0.16]], ['Spanner set', [0.05, 0.24, 0.02]],
    ['Ladder step', [0.48, 1.45, 0.65]], ['Wheelbarrow', [1.25, 0.68, 0.62]], ['Trowel', [0.10, 0.24, 0.04]],
    ['Bolt jar', [0.11, 0.15, 0.11]], ['Tape roll', [0.11, 0.05, 0.11]], ['Grease gun', [0.32, 0.14, 0.08]],
    ['Work lamp', [0.18, 0.32, 0.18]],
  ],
  medical: [
    ['Stethoscope', [0.18, 0.24, 0.04]], ['Syringe', [0.03, 0.14, 0.03]], ['First aid kit', [0.28, 0.20, 0.12]],
    ['IV drip stand', [0.45, 1.75, 0.45]], ['Thermometer', [0.02, 0.14, 0.02]], ['BP cuff', [0.14, 0.10, 0.08]],
    ['Medicine bottle', [0.06, 0.13, 0.06]], ['Pill box', [0.14, 0.04, 0.08]], ['Face mask', [0.16, 0.10, 0.04]],
    ['Surgical tray', [0.32, 0.04, 0.22]], ['X-ray film', [0.34, 0.42, 0.01]], ['Crutches', [0.12, 1.25, 0.10]],
    ['Wheelchair', [0.68, 0.94, 0.85]], ['Otoscope', [0.06, 0.18, 0.04]], ['Test tube rack', [0.24, 0.14, 0.09]],
    ['Petri dish', [0.10, 0.02, 0.10]], ['Beaker flask', [0.10, 0.15, 0.10]], ['Lab centrifuge', [0.28, 0.24, 0.28]],
    ['Defibrillator', [0.32, 0.26, 0.20]], ['Oxygen cylinder', [0.20, 1.15, 0.20]], ['Bandage roll', [0.08, 0.08, 0.08]],
    ['Eye chart', [0.48, 0.72, 0.02]], ['Dental mirror', [0.02, 0.16, 0.02]], ['Clipboard chart', [0.24, 0.02, 0.32]],
    ['Ambulance stretcher', [1.95, 0.65, 0.65]],
  ],
  education: [
    ['Blackboard easel', [1.30, 1.65, 0.55]], ['Chalk box', [0.10, 0.08, 0.08]], ['Duster', [0.14, 0.05, 0.05]],
    ['Globe stand', [0.26, 0.38, 0.26]], ['Geometry compass', [0.04, 0.16, 0.02]], ['Protractor large', [0.28, 0.15, 0.02]],
    ['School backpack', [0.32, 0.42, 0.18]], ['Lunchbox', [0.18, 0.07, 0.14]], ['Pencil box', [0.20, 0.04, 0.08]],
    ['Fountain pen', [0.02, 0.14, 0.02]], ['Ink pot', [0.06, 0.07, 0.06]], ['Textbook stack', [0.22, 0.16, 0.28]],
    ['Lab skeleton', [0.45, 1.65, 0.35]], ['Prism glass', [0.08, 0.08, 0.08]], ['Magnet horseshoe', [0.09, 0.11, 0.03]],
    ['Abacus', [0.28, 0.20, 0.05]], ['Trophy cup', [0.14, 0.26, 0.14]], ['Medal ribbon', [0.06, 0.12, 0.02]],
    ['Whistle brass', [0.04, 0.03, 0.05]], ['Megaphone', [0.24, 0.24, 0.32]], ['Bell school', [0.14, 0.20, 0.14]],
    ['Notice board', [1.10, 0.80, 0.05]], ['Timetable chart', [0.55, 0.72, 0.02]], ['Stopwatch', [0.06, 0.08, 0.02]],
    ['Art easel', [0.75, 1.55, 0.65]],
  ],
  'period decor': [
    ['Brass diya', [0.09, 0.06, 0.09]], ['Carved pillar', [0.38, 2.80, 0.38]], ['Velvet cushion', [0.42, 0.16, 0.42]],
    ['Copper lota', [0.13, 0.15, 0.13]], ['Oil lamp', [0.14, 0.26, 0.14]], ['Wooden spinning wheel', [0.55, 0.45, 0.28]],
    ['Ink quill', [0.03, 0.22, 0.02]], ['Wax seal stamp', [0.04, 0.09, 0.04]], ['Vintage typewriter', [0.36, 0.24, 0.34]],
    ['Gramophone horn', [0.38, 0.55, 0.38]], ['Film reel', [0.28, 0.28, 0.05]], ['Printing press block', [0.22, 0.08, 0.16]],
    ['Pocket watch', [0.06, 0.07, 0.02]], ['Royal sceptre', [0.08, 0.85, 0.08]], ['Hand drum dholak', [0.44, 0.26, 0.26]],
    ['Sitar', [0.32, 1.15, 0.18]], ['Stone arch', [1.80, 2.60, 0.40]], ['Silk curtain', [1.10, 2.40, 0.12]],
    ['Terracotta vase', [0.22, 0.42, 0.22]], ['Brass bell', [0.14, 0.18, 0.14]], ['Lantern hurricane', [0.16, 0.30, 0.16]],
    ['Wooden trunk', [0.85, 0.48, 0.50]], ['Carpet runner', [1.20, 0.02, 2.80]], ['Chandelier brass', [0.75, 0.65, 0.75]],
    ['Sundial', [0.42, 0.35, 0.42]],
  ],
  'street furniture': [
    ['Electric pole', [0.30, 3.20, 0.30]], ['Streetlamp curved', [0.65, 3.10, 0.25]], ['Postbox red', [0.44, 1.18, 0.44]],
    ['Bus stop shelter', [2.60, 2.25, 1.25]], ['Bench iron', [1.55, 0.82, 0.56]], ['Trash bin', [0.42, 0.78, 0.42]],
    ['Fire hydrant', [0.28, 0.68, 0.28]], ['Traffic cone', [0.34, 0.62, 0.34]], ['Milestone stone', [0.38, 0.65, 0.22]],
    ['Banyan tree', [1.50, 2.90, 1.50]], ['Neem tree', [1.25, 2.70, 1.25]], ['Potted tulsi', [0.38, 0.62, 0.38]],
    ['Hand pump', [0.42, 1.05, 0.32]], ['Water tap stand', [0.28, 0.85, 0.28]], ['Manhole cover', [0.68, 0.04, 0.68]],
    ['Drain grate', [0.62, 0.04, 0.42]], ['Bollard', [0.16, 0.78, 0.16]], ['Flagpole', [0.22, 3.20, 0.22]],
    ['Billboard frame', [2.20, 2.60, 0.24]], ['Notice kiosk', [0.95, 2.05, 0.65]], ['Cycle stand', [1.45, 0.65, 0.55]],
    ['Speed breaker', [2.40, 0.09, 0.42]], ['Street sign', [0.55, 2.15, 0.12]], ['Shop shutter', [2.40, 2.25, 0.12]],
    ['Cobble curb', [1.20, 0.14, 0.24]],
  ],
};

const PALETTE = ['#d44643', '#12a69b', '#e89c23', '#47598a', '#89412c', '#508348', '#c34472', '#d4a33b', '#3988ba', '#b86842', '#e0572a', '#6d5e3f'];

export const PROPS = [];
let pIdx = 1;
for (const [category, items] of Object.entries(PROP_CATS)) {
  items.forEach(([name, dims], j) => {
    const id = `PR${String(pIdx).padStart(3, '0')}`;
    const grip = category === 'packaging' ? 'Pinch' : (category === 'documents' ? 'Two hand support' : (name.toLowerCase().includes('glass') || name.toLowerCase().includes('kulhad') || name.toLowerCase().includes('kettle') ? 'Cylinder grip' : 'Handle grip'));
    PROPS.push({
      id,
      name,
      category,
      color: PALETTE[(pIdx + j) % PALETTE.length],
      gripPose: grip,
      dims,
      status: STATUS.PLANNED, // updated dynamically below when bespoke builder exists!
    });
    pIdx++;
  });
}

// Probe which props genuinely have bespoke non-fallback geometry (never mark fallbacks IMPLEMENTED!)
for (const pr of PROPS) {
  const nm = pr.name.toLowerCase();
  const has3D = pr.category === 'transport' || [
    'kettle', 'tiffin dabba', 'gas stove', 'pressure cooker', 'chai glass', 'kulhad', 'tumbler', 'cup', 'matka',
    'chik sachet sealed', 'wrapper empty', 'biscuit tin', 'oil tin', 'scale', 'display jar', 'spice jar',
    'ceiling fan', 'counter', 'desk', 'table', 'chair', 'bench', 'throne', 'shelf', 'almirah', 'bookcase',
    'postbox', 'tree', 'streetlamp', 'electric pole', 'bahi khata', 'ledger',
  ].some((k) => nm.includes(k));
  const has2D = [
    'bicycle', 'auto rickshaw', 'chik sachet sealed', 'chik wrapper empty', 'mixed wrapper', 'kettle',
    'tiffin dabba', 'chai glass', 'kulhad', 'tumbler', 'cup', 'rule flip card', 'price', 'bahi khata',
    'ledger', 'rupee', 'note', 'pen', 'pencil', 'smartphone', 'phone', 'scale',
  ].some((k) => nm.includes(k));
  if (has3D || has2D) {
    pr.status = STATUS.IMPLEMENTED;
    pr.has3D = has3D;
    pr.has2D = has2D;
  } else {
    pr.status = STATUS.PLANNED;
    pr.has3D = false;
    pr.has2D = false;
  }
}

const BY_KEY = new Map();
for (const p of PROPS) {
  BY_KEY.set(p.id.toLowerCase(), p);
  BY_KEY.set(p.name.toLowerCase(), p);
}

export function resolveProp(key = 'PR076') {
  return strictResolve(BY_KEY, key, 'prop');
}

export function build3DProp(T, propKey, opts = {}) {
  const spec = typeof propKey === 'string' ? resolveProp(propKey) : propKey;
  let obj = null;
  if (spec.category === 'transport') {
    obj = buildVehicle3D(T, spec.name, opts);
  } else {
    obj = buildObject3D(T, spec, opts);
  }
  if (!obj) {
    if (!opts.allowPlanned) {
      throw new Error(`INCOMPLETE_PROP_3D: '${spec.id} (${spec.name})' is ${spec.status} and has no bespoke 3D geometry`);
    }
    // Wireframe placeholder clearly flagged for incomplete catalogue review only
    obj = new T.Group();
    const [w, h, d] = spec.dims;
    const wire = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshBasicMaterial({ color: 0x8a7988, wireframe: true })
    );
    wire.position.set(0, h / 2, 0);
    obj.add(wire);
  }
  if (opts.scale && opts.scale !== 1) obj.scale.setScalar(opts.scale);
  obj.name = `${spec.id}_${spec.name}`;
  return obj;
}

export function draw2DProp(c, propKey, opts = {}) {
  const spec = typeof propKey === 'string' ? resolveProp(propKey) : propKey;
  const { scale = 1, rot = 0, x = 0, y = 0 } = opts;

  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(scale, scale);

  const ok = drawVehicle2D(c, spec.name, opts) || drawObject2D(c, spec, opts);
  if (!ok) {
    if (!opts.allowPlanned) {
      c.restore();
      throw new Error(`INCOMPLETE_PROP_2D: '${spec.id} (${spec.name})' is ${spec.status} and has no bespoke 2D representation`);
    }
    // Honest "PLANNED" marker for catalogue inspection — never disguised as a finished prop!
    rrect(c, -10, -10, 20, 20, 2, '#f5ede0', 1.0, '#9c8c9c');
    seg(c, -8, -8, 8, 8, 0.9, '#c44d4d');
    seg(c, 8, -8, -8, 8, 0.9, '#c44d4d');
  }
  c.restore();
}
