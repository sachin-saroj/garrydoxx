// 19_buffet_choice_trap set: Storefront Buffet Plaza + Marble Banquet Hall + Carb Station + VIP Paneer Corner + 12" vs 8" Plate Demo + 20-Min Satiety Clock + Brass Profit Register.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {patchToon} from '../../engine/look/premium';
import {drawWood, drawBrick, drawTiles, drawAsphalt, drawSidewalk, drawAwning} from '../../engine/look/draw';
import {shotAt, cl, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';
import {SHOT_REAL as R} from './timeline';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '19_buffet_choice_trap/voice.wav',
  bed: '19_buffet_choice_trap/bed_sfx.wav',
};

const INKC = '#2b2920';
const S = globalThis.Set;
const EXT_SHOTS = new S(['buffet_ext']);
const HALL_SHOTS = new S([
  'chintu_enters', 'three_traps_intro', 'trap1_cheap_carbs', 'people_start_carbs',
  'trap1_far_corner', 'trap2_plate_size', 'trap2_walk_back', 'trap3_20min_clock',
  'trap3_full_stuffed', 'concept_reveal', 'garry_profit_cta',
]);

function cv(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}
function tx(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function txt(g: CanvasRenderingContext2D, s: string, x: number, y: number, sz: number, col: string) {
  g.font = `900 ${sz}px "Arial Black", Impact, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = col;
  g.fillText(s, x, y);
}

function drawSign(l1: string, l2: string, bg: string, fg1: string, fg2: string, border = '#f2c94c', w = 512, h = 224) {
  const [c, g] = cv(w, h);
  g.fillStyle = bg;
  g.fillRect(4, 4, w - 8, h - 8);
  g.strokeStyle = border;
  g.lineWidth = 10;
  g.strokeRect(10, 10, w - 20, h - 20);
  const sz1 = Math.min(Math.round(h * 0.22), Math.floor((w - 56) / Math.max(6, l1.length) * 1.45));
  const sz2 = Math.min(Math.round(h * 0.15), Math.floor((w - 56) / Math.max(6, l2.length || 6) * 1.45));
  txt(g, l1, w / 2, h * 0.36, sz1, fg1);
  if (l2) txt(g, l2, w / 2, h * 0.70, sz2, fg2);
  return tx(c);
}

function drawClock20(mins: number) {
  const [c, g] = cv(384, 384);
  const cx = 192, cy = 192, rad = 166;
  g.fillStyle = '#fcf6e6';
  g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
  g.strokeStyle = INKC; g.lineWidth = 14; g.stroke();
  // Shaded 0..20 min pie sector (-90deg to +30deg)
  const sweep = (cl(mins / 20) * (Math.PI * 2)) / 3;
  g.fillStyle = 'rgba(46, 204, 113, 0.34)';
  g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, rad - 16, -Math.PI / 2, -Math.PI / 2 + sweep); g.closePath(); g.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    g.strokeStyle = i === 0 || i === 4 ? '#b82820' : '#4a5260';
    g.lineWidth = i % 2 === 0 ? 6 : 3;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * (rad - 26), cy + Math.sin(a) * (rad - 26));
    g.lineTo(cx + Math.cos(a) * (rad - 10), cy + Math.sin(a) * (rad - 10));
    g.stroke();
  }
  const ha = -Math.PI / 2 + sweep;
  g.strokeStyle = '#c82822';
  g.lineWidth = 10;
  g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ha) * 124, cy + Math.sin(ha) * 124); g.stroke();
  g.fillStyle = INKC; g.beginPath(); g.arc(cx, cy, 12, 0, Math.PI * 2); g.fill();
  txt(g, `${Math.round(mins)} MIN`, cx, cy + 72, 34, '#182436');
  return tx(c);
}

function drawWallPanel(base: string, trim: string, gold: string) {
  const [c, g] = cv(512, 512);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.fillStyle = trim; g.fillRect(0, 310, 512, 202);
  g.fillStyle = gold; g.fillRect(0, 300, 512, 16);
  g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 5;
  for (let x = 24; x < 512; x += 128) g.strokeRect(x, 336, 92, 148);
  const t = tx(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 1);
  return t;
}

export function useSetData() {
  return useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters, gloss = 0) => patchToon(lookToon(o, gloss), gloss);
    const M = (map: THREE.Texture) => new THREE.MeshBasicMaterial({map});
    return {
      hallWall: T({map: drawWallPanel('#7a2824', '#381518', '#d8a63e')}),
      marble: T({map: drawTiles()}, 0.25),
      brick: T({map: drawBrick('#a8462c', '#d8ccb8')}),
      awning: T({map: drawAwning()}),
      asphalt: T({map: drawAsphalt('#4e525c')}),
      sidewalk: T({map: drawSidewalk('#bdb6aa')}),
      oak: T({map: drawWood('#7d4e28', {planks: 2, seed: 8})}),
      walnut: T({map: drawWood('#4a2b16', {planks: 3, seed: 12})}),
      steel: T({color: '#9ca8b8'}, 0.55),
      brass: T({color: '#e0ad3b'}, 0.65),
      darkIron: T({color: '#232733'}, 0.25),
      ceramic: T({color: '#faf6ec'}, 0.35),
      riceWhite: T({color: '#f5f2e6'}),
      naanGold: T({color: '#d89b44'}),
      paneerRed: T({color: '#d64c1a'}),
      gulabBrown: T({color: '#6b3216'}, 0.35),
      sodaBlue: T({color: '#28a8ff'}, 0.4),
      sodaRed: T({color: '#e63038'}, 0.4),
      emerald: T({color: '#249450'}),
      velvetRed: T({color: '#a81e24'}),
      cashGreen: M(drawSign('+₹599', 'NET PROFIT!', '#123e24', '#55ff88', '#ffffff', '#55ff88')),
      glass: new THREE.MeshBasicMaterial({color: '#aee4ff', transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide}),
      satietyLiquid: new THREE.MeshBasicMaterial({color: '#34e86a'}),
      satietyFull: new THREE.MeshBasicMaterial({color: '#ff4b3e'}),
      carRed: T({color: '#c83b2e'}, 0.45),
      carTeal: T({color: '#2e7288'}, 0.45),
      garryBrown: T({color: '#8f5f40'}),
      garryDark: T({color: '#5c361e'}),
      garrySnout: T({color: '#6e4228'}),
      tuxVest: T({color: '#242b3c'}),
      crimsonTie: T({color: '#c22922'}),
      eyeWhite: new THREE.MeshBasicMaterial({color: '#fcfaf5'}),
      ink: new THREE.MeshBasicMaterial({color: INKC}),
      neonBuffetSign: M(drawSign('₹799 BUFFET', 'ALL YOU CAN EAT', '#1b1424', '#ffd24d', '#52e6ff', '#ff5b4d')),
      carbSign: M(drawSign('TRAP #1: FRONT', 'RICE · NAAN · COLA', '#261e1a', '#ffd24d', '#ffffff', '#ff7043')),
      vipSign: M(drawSign('FAR CORNER ONLY!', 'PANEER & SWEETS', '#2c1816', '#ffe066', '#ff8a48', '#e0ad3b')),
      plateSign12: M(drawSign('12" HOME', 'FULL PORTION', '#1b2b3e', '#ffffff', '#94d2ff', '#52e6ff', 384, 180)),
      plateSign8: M(drawSign('8" BUFFET', '-45% LESS FOOD!', '#7a1919', '#ffe066', '#ffffff', '#ff5b4d', 384, 180)),
      brainWait: M(drawSign('BRAIN SIGNAL', '20 MINUTE LAG!', '#172536', '#55ff88', '#ffd24d', '#55ff88', 384, 180)),
      brainFull: M(drawSign('100% FULL!', 'BHUKH KHATAM!', '#8f1a18', '#ffe066', '#ffffff', '#ffd24d', 384, 180)),
      conceptSign: M(drawSign('BUFFET CHOICE', 'ARCHITECTURE', '#162234', '#ffd24d', '#52e6ff', '#e0ad3b', 512, 224)),
      podium1: M(drawSign('OPTION 1', 'STARTER FIRST', '#1f2b3d', '#52e6ff', '#ffffff', '#52e6ff')),
      podium2: M(drawSign('OPTION 2', 'MAIN COURSE', '#2d1c22', '#ffd24d', '#ffffff', '#ffd24d')),
    };
  }, []);
}

export type Mats = ReturnType<typeof useSetData>;

const boxG = new THREE.BoxGeometry(1, 1, 1);
const cylG = new THREE.CylinderGeometry(1, 1, 1, 18);
const sphG = new THREE.SphereGeometry(1, 16, 14);
const plG = new THREE.PlaneGeometry(1, 1);
const torG = new THREE.TorusGeometry(1, 0.09, 10, 28);

const B: React.FC<{m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({m, p, s, r, sh = true}) => (
  <mesh geometry={boxG} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />
);
const C: React.FC<{m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({m, p, s, r, sh = true}) => (
  <mesh geometry={cylG} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />
);
const Q: React.FC<{m: THREE.Material; p: V3; s: [number, number]; r?: V3}> = ({m, p, s, r}) => (
  <mesh geometry={plG} material={m} position={p} scale={[s[0], s[1], 1]} rotation={r} receiveShadow />
);

/** Owner Capybara Garry: Tuxedo Vest, Brass Tiepin, Glasses, Deadpan Gaze */
const GarryOwner: React.FC<{
  m: Mats; p: V3; ry?: number; rt: number; holdConcept?: boolean; specDrop?: number; blink?: number;
}> = ({m, p, ry = 0, rt, holdConcept = false, specDrop = 0, blink = 0}) => {
  const bob = Math.sin(rt * 2.8) * 0.008;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, ry, 0]}>
      <C m={m.garryDark} p={[-0.1, 0.08, 0.04]} s={[0.055, 0.16, 0.06]} />
      <C m={m.garryDark} p={[0.1, 0.08, 0.04]} s={[0.055, 0.16, 0.06]} />
      <C m={m.garryDark} p={[-0.1, 0.08, -0.08]} s={[0.06, 0.16, 0.065]} />
      <C m={m.garryDark} p={[0.1, 0.08, -0.08]} s={[0.06, 0.16, 0.065]} />
      <mesh geometry={sphG} material={m.tuxVest} position={[0, 0.38, -0.02]} scale={[0.26, 0.26, 0.24]} castShadow />
      <B m={m.ceramic} p={[0, 0.44, 0.18]} s={[0.1, 0.22, 0.04]} />
      <B m={m.crimsonTie} p={[0, 0.42, 0.20]} s={[0.04, 0.2, 0.03]} />
      <group position={[0, 0.76, 0.04]} rotation={[-specDrop * 0.1, 0, 0]}>
        <mesh geometry={sphG} material={m.garryBrown} scale={[0.23, 0.19, 0.27]} castShadow />
        <mesh geometry={sphG} material={m.garrySnout} position={[0, -0.03, 0.2]} scale={[0.15, 0.11, 0.13]} castShadow />
        <B m={m.ink} p={[-0.04, 0.01, 0.32]} s={[0.02, 0.016, 0.01]} sh={false} />
        <B m={m.ink} p={[0.04, 0.01, 0.32]} s={[0.02, 0.016, 0.01]} sh={false} />
        <B m={m.ink} p={[0, -0.055, 0.31]} s={[0.085, 0.012, 0.01]} sh={false} />
        <C m={m.garrySnout} p={[-0.15, 0.17, -0.04]} s={[0.048, 0.07, 0.042]} />
        <C m={m.garrySnout} p={[0.15, 0.17, -0.04]} s={[0.048, 0.07, 0.042]} />
        {[-0.095, 0.095].map((ex, i) => (
          <group key={i} position={[ex, 0.055, 0.242]}>
            <B m={m.eyeWhite} p={[0, 0, 0]} s={[0.072, Math.max(0.014, 0.048 * (1 - blink)), 0.02]} sh={false} />
            <B m={m.ink} p={[0, -0.003, 0.014]} s={[0.032, Math.max(0.009, 0.03 * (1 - blink)), 0.014]} sh={false} />
            <B m={m.garryDark} p={[0, 0.026 - blink * 0.012, 0.016]} s={[0.078, 0.016, 0.016]} sh={false} />
          </group>
        ))}
        <group position={[0, 0.055 - specDrop * 0.045, 0.268 + specDrop * 0.04]}>
          <mesh geometry={torG} material={m.brass} position={[-0.095, 0, 0]} scale={[0.052, 0.052, 0.22]} />
          <mesh geometry={torG} material={m.brass} position={[0.095, 0, 0]} scale={[0.052, 0.052, 0.22]} />
          <B m={m.brass} p={[0, 0.01, 0]} s={[0.07, 0.012, 0.015]} sh={false} />
        </group>
        {/* Top Owner Hat Band */}
        <C m={m.darkIron} p={[0, 0.22, -0.01]} s={[0.16, 0.16, 0.16]} />
        <C m={m.darkIron} p={[0, 0.15, -0.01]} s={[0.24, 0.024, 0.24]} />
        <C m={m.brass} p={[0, 0.165, -0.01]} s={[0.165, 0.03, 0.165]} />
      </group>
      <group position={[0, 0.44, 0.15]}>
        <C m={m.garryBrown} p={[-0.2, 0.02, 0.1]} s={[0.055, 0.24, 0.055]} r={[Math.PI / 2.4, 0, 0.2]} />
        <C m={m.garryBrown} p={[0.2, 0.02, 0.1]} s={[0.055, 0.24, 0.055]} r={[Math.PI / 2.4, 0, -0.2]} />
        {holdConcept && (
          <group position={[0, -0.15, 0.34]}>
            <B m={m.darkIron} p={[0, 0, 0]} s={[1.05, 0.44, 0.05]} />
            <Q m={m.conceptSign} p={[0, 0, 0.03]} s={[0.98, 0.38]} />
          </group>
        )}
      </group>
    </group>
  );
};

export const SetBefore: React.FC<{d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: THREE.Vector3[]; tod: Tod}> = ({d: m, f, st}) => {
  const rt = f / 30;
  const sh = shotAt(f);

  const showExt = EXT_SHOTS.has(sh.name);
  const showHall = HALL_SHOTS.has(sh.name);

  // Clock hand sweeps smoothly 0 -> 20 min during trap3_20min_clock; locked at 20 during trap3_full_stuffed
  const mins = sh.name === 'trap3_20min_clock'
    ? cl((rt - R.trap3_20min_clock) / Math.max(0.5, R.trap3_full_stuffed - R.trap3_20min_clock - 0.5)) * 20
    : sh.name === 'trap3_full_stuffed' ? 20 : 0;
  const clockTex = useMemo(() => drawClock20(mins), [Math.round(mins * 2)]);
  const clockMat = useMemo(() => new THREE.MeshBasicMaterial({map: clockTex}), [clockTex]);

  const drawerPop = sh.name === 'garry_profit_cta' ? cl((rt - (R.garry_profit_cta + 0.8)) / 0.8) : 0;
  const chintu = st.people.find((p) => p.who === 'george');

  return (
    <>
      {/* ===== WORLD 1: DOWNTOWN RESTAURANT STOREFRONT EXTERIOR (`buffet_ext`) ===== */}
      {showExt && (
        <group>
          <B m={m.asphalt} p={[-20, -0.05, 11.5]} s={[34, 0.1, 10.5]} />
          <B m={m.sidewalk} p={[-20, -0.02, 5.2]} s={[34, 0.08, 4.4]} />
          {/* Main Restaurant Building (`buffet restaurant building`: [-24..-16], [0..5.8], [-1.5..2.8]) */}
          <B m={m.brick} p={[-20, 2.9, 0.65]} s={[8.0, 5.8, 4.3]} />
          <B m={m.awning} p={[-20, 3.05, 3.15]} s={[7.8, 0.65, 1.15]} r={[0.35, 0, 0]} />
          <B m={m.glass} p={[-20, 1.25, 2.82]} s={[4.4, 2.3, 0.08]} sh={false} />
          <B m={m.darkIron} p={[-20, 4.25, 2.85]} s={[5.2, 1.15, 0.12]} />
          <Q m={m.neonBuffetSign} p={[-20, 4.25, 2.93]} s={[4.9, 1.05]} />
          {/* Neighbors */}
          <B m={m.brick} p={[-26.5, 4.25, 0.7]} s={[4.0, 8.5, 3.8]} />
          <B m={m.hallWall} p={[-13.5, 4.75, 0.7]} s={[4.0, 9.5, 3.8]} />
          {/* Street Moving Sedan */}
          <group position={[-26 + ((rt * 3.2) % 16), 0, 8.8]}>
            <B m={m.carTeal} p={[0, 0.42, 0]} s={[2.3, 0.52, 1.1]} />
            <B m={m.carTeal} p={[-0.1, 0.82, 0]} s={[1.25, 0.38, 0.96]} />
            <B m={m.glass} p={[-0.1, 0.82, 0]} s={[1.28, 0.28, 0.98]} sh={false} />
            {[[-0.72, -0.52], [0.72, -0.52], [-0.72, 0.52], [0.72, 0.52]].map(([wx, wz], i) => (
              <C key={i} m={m.darkIron} p={[wx, 0.2, wz]} s={[0.2, 0.14, 0.2]} r={[Math.PI / 2, 0, 0]} />
            ))}
          </group>
        </group>
      )}

      {/* ===== WORLD 2: GRAND BUFFET BANQUET HALL (`x in [-6.5, 29.0], z in [-53.5, -41.5], y=5.4`) ===== */}
      {showHall && (
        <group>
          <B m={m.marble} p={[11.2, -0.05, -47.5]} s={[36.0, 0.1, 13.0]} />
          <B m={m.hallWall} p={[11.2, 2.7, -53.4]} s={[35.8, 5.4, 0.18]} />
          <B m={m.hallWall} p={[-6.4, 2.7, -47.5]} s={[0.18, 5.4, 12.2]} />
          <B m={m.hallWall} p={[28.9, 2.7, -47.5]} s={[0.18, 5.4, 12.2]} />
          <B m={m.walnut} p={[11.2, 5.3, -47.5]} s={[35.8, 0.2, 12.2]} />

          {/* Hanging Brass Chandeliers High Up (`y=4.4`) */}
          {[0, 11.5, 22.2].map((cx, idx) => (
            <group key={idx} position={[cx, 4.4, -50.2]}>
              <C m={m.brass} p={[0, 0.45, 0]} s={[0.04, 0.8, 0.04]} />
              <mesh geometry={torG} material={m.brass} scale={[0.55, 0.55, 0.14]} rotation={[Math.PI / 2, 0, 0]} />
            </group>
          ))}

          {/* STATION 1: FRONT ENTRANCE CHEAP-CARB BARRICADE (`carb buffet table`: [-2.1..0.7], [0..0.85], [-51.55..-50.25]) */}
          <B m={m.walnut} p={[-0.7, 0.41, -50.9]} s={[2.75, 0.82, 1.25]} />
          <B m={m.ceramic} p={[-0.7, 0.84, -50.9]} s={[2.8, 0.06, 1.3]} />
          <Q m={m.carbSign} p={[-0.7, 2.35, -53.18]} s={[2.2, 0.86]} />
          {/* Steel Rice Chafing Vat + Mound of White Rice */}
          <B m={m.steel} p={[-1.5, 0.96, -50.9]} s={[0.72, 0.2, 0.56]} />
          <mesh geometry={sphG} material={m.riceWhite} position={[-1.5, 1.07, -50.9]} scale={[0.32, 0.2, 0.24]} castShadow />
          {/* Golden Naan Bread Basket */}
          <B m={m.oak} p={[-0.65, 0.95, -50.9]} s={[0.62, 0.16, 0.5]} />
          {[0, 1, 2].map((n) => (
            <C key={n} m={m.naanGold} p={[-0.65 + (n - 1) * 0.1, 1.08 + n * 0.03, -50.9]} s={[0.2, 0.04, 0.16]} r={[0.2, n * 0.4, 0.15]} />
          ))}
          {/* Dual Glowing Cold-Drink Soda Dispensers */}
          <group position={[0.22, 0.87, -50.9]}>
            <B m={m.darkIron} p={[0, 0.34, 0]} s={[0.56, 0.68, 0.44]} />
            <C m={m.sodaBlue} p={[-0.14, 0.52, 0.1]} s={[0.11, 0.28, 0.11]} />
            <C m={m.sodaRed} p={[0.14, 0.52, 0.1]} s={[0.11, 0.28, 0.11]} />
          </group>

          {/* STATION 2: FAR VIP GOLD CORNER (`vip paneer table`: [20.5..23.9], [0..0.88], [-51.55..-50.25]) */}
          <B m={m.velvetRed} p={[22.2, 0.42, -50.9]} s={[3.3, 0.84, 1.25]} />
          <B m={m.brass} p={[22.2, 0.86, -50.9]} s={[3.38, 0.06, 1.32]} />
          <Q m={m.vipSign} p={[22.2, 2.35, -53.18]} s={[2.4, 0.9]} />
          {/* Golden Paneer Vat & Pyramid Gulab Jamun Bowl */}
          <C m={m.brass} p={[21.4, 1.04, -50.9]} s={[0.42, 0.28, 0.42]} />
          <C m={m.paneerRed} p={[21.4, 1.18, -50.9]} s={[0.36, 0.06, 0.36]} />
          <C m={m.brass} p={[23.0, 0.98, -50.9]} s={[0.45, 0.16, 0.45]} />
          {[[-0.12, 1.12, 0], [0.12, 1.12, 0], [0, 1.12, 0.12], [0, 1.24, 0.04]].map(([gx, gy, gz], gi) => (
            <mesh key={gi} geometry={sphG} material={m.gulabBrown} position={[23.0 + gx, gy, -50.9 + gz]} scale={[0.09, 0.09, 0.09]} castShadow />
          ))}
          {/* Brass Stanchion Velvet Rope Posts Flanking VIP Corner */}
          {[20.6, 23.8].map((px, pi) => (
            <C key={pi} m={m.brass} p={[px, 0.48, -49.85]} s={[0.045, 0.96, 0.045]} />
          ))}
          <C m={m.velvetRed} p={[22.2, 0.86, -49.85]} s={[0.035, 3.2, 0.035]} r={[0, 0, Math.PI / 2]} />

          {/* STATION 3: CENTER COUNTER (`cash counter desk`: [2.4..4.4], [0..0.82], [-51.35..-50.15]) */}
          <B m={m.oak} p={[3.4, 0.4, -50.75]} s={[1.95, 0.8, 1.15]} />
          <B m={m.ceramic} p={[3.4, 0.82, -50.75]} s={[2.0, 0.05, 1.2]} />

          {/* Trap #2 Macro Plate Comparison Board Mounted Atop Counter (`trap2_plate_size`) */}
          {sh.name === 'trap2_plate_size' && (
            <group position={[3.4, 0.92, -50.72]} rotation={[0.42, 0, 0]}>
              <B m={m.walnut} p={[0, 0, 0]} s={[1.55, 0.04, 0.78]} />
              {/* HUGE 12-INCH HOME PLATE (left) */}
              <C m={m.ceramic} p={[-0.38, 0.04, 0.04]} s={[0.34, 0.03, 0.34]} />
              <mesh geometry={sphG} material={m.riceWhite} position={[-0.38, 0.08, 0.04]} scale={[0.24, 0.11, 0.24]} />
              <Q m={m.plateSign12} p={[-0.38, 0.34, -0.34]} s={[0.62, 0.29]} r={[-0.35, 0, 0]} />
              {/* TINY 8-INCH BUFFET PLATE (right) */}
              <C m={m.ceramic} p={[0.38, 0.04, 0.04]} s={[0.19, 0.03, 0.19]} />
              <mesh geometry={sphG} material={m.riceWhite} position={[0.38, 0.06, 0.04]} scale={[0.12, 0.06, 0.12]} />
              <Q m={m.plateSign8} p={[0.38, 0.34, -0.34]} s={[0.62, 0.29]} r={[-0.35, 0, 0]} />
            </group>
          )}

          {/* Tray Held by Walking Chintu (`trap2_walk_back`) */}
          {sh.name === 'trap2_walk_back' && chintu && (
            <group position={[chintu.p[0] + 0.15, 0.62, chintu.p[2] + 0.26]}>
              <C m={m.ceramic} p={[0, 0, 0]} s={[0.18, 0.025, 0.18]} />
              <mesh geometry={sphG} material={m.riceWhite} position={[0, 0.035, 0]} scale={[0.11, 0.06, 0.11]} />
            </group>
          )}

          {/* STATION 4: PHYSICAL 20-MINUTE WALL CLOCK & STOMACH-TO-BRAIN SATIETY MACHINE (`x=14.8, z=-50.9`) */}
          {(sh.name === 'trap3_20min_clock' || sh.name === 'trap3_full_stuffed') && (
            <group position={[14.8, 0, -50.9]}>
              {/* Grounded Steel Display Chassis */}
              <B m={m.darkIron} p={[0, 1.05, -0.05]} s={[2.1, 2.1, 0.18]} />
              <B m={m.brass} p={[0, 0.08, 0]} s={[2.25, 0.16, 0.5]} />
              {/* Left Side: Animated Mechanical 0->20 Min Clock */}
              <C m={m.brass} p={[-0.48, 1.35, 0.08]} s={[0.48, 0.06, 0.48]} r={[Math.PI / 2, 0, 0]} />
              <Q m={clockMat} p={[-0.48, 1.35, 0.12]} s={[0.84, 0.84]} />
              {/* Right Side: Physical Glass Satiety Column (Stomach -> Green Tube -> Brain Indicator) */}
              <B m={m.steel} p={[0.48, 0.56, 0.1]} s={[0.38, 0.3, 0.18]} />
              <C m={m.glass} p={[0.48, 1.15, 0.1]} s={[0.11, 0.9, 0.11]} sh={false} />
              {(() => {
                const fill = sh.name === 'trap3_full_stuffed' ? 1 : cl(mins / 20);
                const h = Math.max(0.06, fill * 0.88);
                return (
                  <C
                    m={fill >= 0.98 ? m.satietyFull : m.satietyLiquid}
                    p={[0.48, 0.71 + h / 2, 0.1]}
                    s={[0.085, h, 0.085]}
                    sh={false}
                  />
                );
              })()}
              <Q m={mins >= 19.5 || sh.name === 'trap3_full_stuffed' ? m.brainFull : m.brainWait} p={[0.48, 1.82, 0.12]} s={[0.82, 0.38]} />
            </group>
          )}

          {/* STATION 5: ANTIQUE BRASS CASH REGISTER & POLL PODIUMS (`garry_profit_cta` & `concept_reveal`) */}
          {(sh.name === 'concept_reveal' || sh.name === 'garry_profit_cta') && (
            <group position={[3.4, 0.85, -50.65]}>
              <B m={m.brass} p={[0, 0.18, 0]} s={[0.68, 0.36, 0.48]} />
              {/* Sliding Cash Drawer popping out +₹599 ticker! */}
              <B m={m.walnut} p={[0, 0.06, 0.24 + drawerPop * 0.26]} s={[0.58, 0.12, 0.34]} />
              <B m={m.emerald} p={[0, 0.13, 0.24 + drawerPop * 0.26]} s={[0.48, 0.03, 0.24]} />
              <Q m={m.cashGreen} p={[0, 0.62, 0.04]} s={[0.92, 0.4]} />
            </group>
          )}

          {sh.name === 'garry_profit_cta' && (
            <>
              <group position={[2.05, 0, -48.65]}>
                <C m={m.oak} p={[-0.2, 0.28, 0]} s={[0.04, 0.56, 0.04]} />
                <C m={m.oak} p={[0.2, 0.28, 0]} s={[0.04, 0.56, 0.04]} />
                <B m={m.darkIron} p={[0, 0.52, 0.02]} s={[0.88, 0.38, 0.05]} />
                <Q m={m.podium1} p={[0, 0.52, 0.05]} s={[0.82, 0.34]} />
              </group>
              <group position={[4.75, 0, -48.65]}>
                <C m={m.oak} p={[-0.2, 0.28, 0]} s={[0.04, 0.56, 0.04]} />
                <C m={m.oak} p={[0.2, 0.28, 0]} s={[0.04, 0.56, 0.04]} />
                <B m={m.darkIron} p={[0, 0.52, 0.02]} s={[0.88, 0.38, 0.05]} />
                <Q m={m.podium2} p={[0, 0.52, 0.05]} s={[0.82, 0.34]} />
              </group>
            </>
          )}

          {/* OWNER GARRY CAPYBARA HERO PLACEMENT */}
          {(sh.name === 'concept_reveal' || sh.name === 'garry_profit_cta') && (
            <GarryOwner
              m={m}
              p={[3.4, 0, -49.4]}
              ry={0.05}
              rt={rt}
              holdConcept={sh.name === 'concept_reveal'}
              specDrop={sh.name === 'concept_reveal' ? 0.5 : 0.8}
              blink={Math.sin(rt * 3.5) > 0.78 ? 0.75 : 0}
            />
          )}
        </group>
      )}
    </>
  );
};

export const SetAfter: React.FC<{d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: THREE.Vector3[]; tod: Tod}> = () => null;

export const Overlay: React.FC<{f: number; rt: number; width: number; height: number}> = ({f, rt: _rt, width}) => {
  const sh = shotAt(f);
  const k = width / 1080;

  let badge = '• ₹799 UNLIMITED BUFFET';
  let statLbl = 'OWNER MATH';
  let statVal = 'ZERO LOSS?!';
  let statCol = '#ffd24d';

  if (sh.name === 'chintu_enters' || sh.name === 'three_traps_intro') {
    badge = '• CHINTU PLAN';
    statLbl = 'TARGET FOOD';
    statVal = '₹2,000 LOOT';
    statCol = '#52e6ff';
  } else if (sh.name === 'trap1_cheap_carbs' || sh.name === 'people_start_carbs') {
    badge = '• TRAP #1: FRONT LINE';
    statLbl = 'LOW COST BULK';
    statVal = 'RICE & COLA';
    statCol = '#ff8a48';
  } else if (sh.name === 'trap1_far_corner') {
    badge = '• TRAP #1: FAR CORNER';
    statLbl = 'HIGH COST HIDDEN';
    statVal = 'PANEER & SWEETS';
    statCol = '#ffd24d';
  } else if (sh.name === 'trap2_plate_size' || sh.name === 'trap2_walk_back') {
    badge = '• TRAP #2: PLATE PHYSICS';
    statLbl = 'SIZE TRICK';
    statVal = '8" VS 12"';
    statCol = '#ff5b4d';
  } else if (sh.name === 'trap3_20min_clock' || sh.name === 'trap3_full_stuffed') {
    badge = '• TRAP #3: BRAIN LAG';
    statLbl = 'SATIETY TIMER';
    statVal = '20 MINUTES!';
    statCol = '#55ff88';
  } else if (sh.name === 'concept_reveal') {
    badge = '• NAMED CONCEPT';
    statLbl = 'CHOICE';
    statVal = 'ARCHITECTURE';
    statCol = '#52e6ff';
  } else if (sh.name === 'garry_profit_cta') {
    badge = '• COMMENT POLL!';
    statLbl = 'STARTER OR';
    statVal = 'MAIN COURSE?';
    statCol = '#ffd24d';
  }

  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', fontFamily: '"Archivo Black", sans-serif'}}>
      <div style={{position: 'absolute', top: 54 * k, left: 42 * k, background: 'rgba(14,18,28,0.82)', border: `2px solid rgba(255,255,255,0.22)`, borderRadius: 20 * k, padding: `${10 * k}px ${22 * k}px`, color: '#f8fafc', fontSize: 22 * k, letterSpacing: 1.2 * k}}>
        {badge}
      </div>
      <div style={{position: 'absolute', top: 46 * k, right: 42 * k, background: 'rgba(14,18,28,0.86)', border: `2px solid ${statCol}`, borderRadius: 16 * k, padding: `${8 * k}px ${20 * k}px`, textAlign: 'right'}}>
        <div style={{color: '#cbd5e1', fontSize: 16 * k, letterSpacing: 1.2 * k}}>{statLbl}</div>
        <div style={{color: statCol, fontSize: 28 * k, lineHeight: 1.1}}>{statVal}</div>
      </div>
      <div style={{position: 'absolute', bottom: 38 * k, left: 0, right: 0, textAlign: 'center', color: 'rgba(255,255,255,0.58)', fontSize: 20 * k, letterSpacing: 2.5 * k}}>
        @GARRYDOXX
      </div>
    </div>
  );
};
