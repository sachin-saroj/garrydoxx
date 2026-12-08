// 20_starbucks_float_bank set: Cafe Street Plaza + Espresso POS Bar + ₹15,000 Cr Float Bank Vault + Sliding Breakage Drawer + Banker Garry Closer.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {patchToon} from '../../engine/look/premium';
import {drawWood, drawBrick, drawTiles, drawAsphalt, drawSidewalk} from '../../engine/look/draw';
import {shotAt, cl, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';
import {SHOT_REAL as R} from './timeline';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '20_starbucks_float_bank/voice.wav',
  bed: '20_starbucks_float_bank/bed_sfx.wav',
};

const INKC = '#2b2920';
const S = globalThis.Set;
const EXT_SHOTS = new S(['cafe_street']);
const HALL_SHOTS = new S([
  'counter_pitch', 'chintu_loads_2k', 'vault_15k_cr', 'zero_interest_loan',
  'breakage_forgotten', 'drawer_1800cr', 'zero_coffee_served', 'float_concept', 'garry_wallet_cta',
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

function drawSign(l1: string, l2: string, bg: string, fg1: string, fg2: string, border = '#2ecc71', w = 512, h = 224) {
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

function drawWalletCard(amt: string, col = '#0e6b48') {
  const [c, g] = cv(384, 240);
  g.fillStyle = col; g.fillRect(6, 6, 372, 228);
  g.strokeStyle = '#ffd24d'; g.lineWidth = 10; g.strokeRect(12, 12, 360, 216);
  txt(g, 'CAFE APP WALLET', 192, 68, 28, '#a7f3d0');
  txt(g, amt, 192, 148, 56, '#ffffff');
  return tx(c);
}

function drawCafeWall(base: string, trim: string, gold: string) {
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
      cafeWall: T({map: drawCafeWall('#114a35', '#0a291f', '#d8a63e')}),
      marble: T({map: drawTiles()}, 0.25),
      brick: T({map: drawBrick('#8f402a', '#d8ccb8')}),
      asphalt: T({map: drawAsphalt('#4e525c')}),
      sidewalk: T({map: drawSidewalk('#bdb6aa')}),
      oak: T({map: drawWood('#7d4e28', {planks: 2, seed: 8})}),
      walnut: T({map: drawWood('#452915', {planks: 3, seed: 12})}),
      steel: T({color: '#9ca8b8'}, 0.55),
      brass: T({color: '#e0ad3b'}, 0.65),
      goldBar: T({color: '#ffd24d'}, 0.72),
      darkIron: T({color: '#202632'}, 0.25),
      emerald: T({color: '#0e6b48'}),
      paper: T({color: '#fcf6e8'}),
      ceramic: T({color: '#faf6ec'}, 0.35),
      cashGreen: T({color: '#28a858'}),
      coffeeDark: T({color: '#462614'}),
      carEmerald: T({color: '#1b7a52'}, 0.45),
      glass: new THREE.MeshBasicMaterial({color: '#a8f0da', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide}),
      cashPulse: new THREE.MeshBasicMaterial({color: '#45f57b'}),
      garryBrown: T({color: '#8f5f40'}),
      garryDark: T({color: '#5c361e'}),
      garrySnout: T({color: '#6e4228'}),
      eyeWhite: new THREE.MeshBasicMaterial({color: '#fcfaf5'}),
      ink: new THREE.MeshBasicMaterial({color: INKC}),
      neonCafeSign: M(drawSign('COFFEE BANK?', '₹15,000 CR FLOAT!', '#0a2c20', '#ffd24d', '#55ff99', '#ffd24d')),
      posSign: M(drawSign('APP LOAD OFFER', '₹400 -> LOAD ₹2,000!', '#0c2432', '#55ff88', '#ffd24d', '#55ff88')),
      vaultSign: M(drawSign('₹15,000 CRORE', '0% INTEREST LOAN!', '#0a261c', '#ffd24d', '#55ff88', '#ffd24d')),
      breakageSign: M(drawSign('BREAKAGE!', 'FORGOTTEN ₹80-₹150', '#8f1b1a', '#ffe066', '#ffffff', '#ffd24d')),
      profit1800Sign: M(drawSign('+₹1,800 CR/YR', 'ZERO COFFEE SERVED!', '#123a22', '#55ff88', '#ffffff', '#ffd24d')),
      zeroCoffeeSign: M(drawSign('0 CUPS SERVED!', 'INSTANT CASH LOAN', '#8f1b1a', '#ffe066', '#ffffff', '#ff5b4d')),
      conceptSign: M(drawSign('ZERO-INTEREST', 'CUSTOMER FLOAT', '#122234', '#ffd24d', '#55ff88', '#e0ad3b')),
      cardPaid: M(drawWalletCard('₹2,000 ✓', '#125b40')),
      cardDormant1: M(drawWalletCard('BAL: ₹120', '#4f4638')),
      cardDormant2: M(drawWalletCard('BAL: ₹95', '#584434')),
      podium1: M(drawSign('YOUR WALLET?', '₹50 - ₹200 LOCKED', '#162838', '#52e6ff', '#ffffff', '#52e6ff')),
      podium2: M(drawSign('COMMENT BELOW', 'APP KA NAAM!', '#2a1c1a', '#ffd24d', '#ffffff', '#ffd24d')),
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

/** Banker Barista Capybara Garry: Emerald Barista Apron, Round Brass Glasses, Deadpan Coffee Mug or Concept Board */
const BankerGarry: React.FC<{
  m: Mats; p: V3; ry?: number; rt: number; holdConcept?: boolean; holdCupCard?: boolean; specDrop?: number; blink?: number;
}> = ({m, p, ry = 0, rt, holdConcept = false, holdCupCard = false, specDrop = 0, blink = 0}) => {
  const bob = Math.sin(rt * 2.8) * 0.008;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, ry, 0]}>
      <C m={m.garryDark} p={[-0.1, 0.08, 0.04]} s={[0.055, 0.16, 0.06]} />
      <C m={m.garryDark} p={[0.1, 0.08, 0.04]} s={[0.055, 0.16, 0.06]} />
      <C m={m.garryDark} p={[-0.1, 0.08, -0.08]} s={[0.06, 0.16, 0.065]} />
      <C m={m.garryDark} p={[0.1, 0.08, -0.08]} s={[0.06, 0.16, 0.065]} />
      <mesh geometry={sphG} material={m.paper} position={[0, 0.38, -0.02]} scale={[0.26, 0.26, 0.24]} castShadow />
      {/* Emerald Cafe-Bank Apron Over Shirt */}
      <B m={m.emerald} p={[0, 0.36, 0.19]} s={[0.24, 0.34, 0.05]} />
      <B m={m.goldBar} p={[0.05, 0.44, 0.22]} s={[0.06, 0.03, 0.02]} sh={false} />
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
        {/* Emerald Cafe Visor Cap */}
        <C m={m.emerald} p={[0, 0.18, -0.01]} s={[0.2, 0.09, 0.22]} />
        <B m={m.emerald} p={[0, 0.15, 0.16]} s={[0.26, 0.025, 0.16]} />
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
        {holdCupCard && (
          <>
            <C m={m.paper} p={[-0.22, 0.08, 0.25]} s={[0.08, 0.15, 0.08]} />
            <C m={m.emerald} p={[-0.22, 0.16, 0.25]} s={[0.085, 0.025, 0.085]} />
            <B m={m.emerald} p={[0.22, 0.08, 0.24]} s={[0.16, 0.11, 0.02]} />
            <Q m={m.cardPaid} p={[0.22, 0.08, 0.255]} s={[0.15, 0.095]} />
          </>
        )}
      </group>
    </group>
  );
};

export const SetBefore: React.FC<{d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: THREE.Vector3[]; tod: Tod}> = ({d: m, f}) => {
  const rt = f / 30;
  const sh = shotAt(f);

  const showExt = EXT_SHOTS.has(sh.name);
  const showHall = HALL_SHOTS.has(sh.name);

  const loadProg = sh.name === 'chintu_loads_2k' ? cl((rt - R.chintu_loads_2k) / 1.2) : 1;
  const drawerSlide = sh.name === 'breakage_forgotten' ? cl((rt - (R.breakage_forgotten + 0.5)) / 1.4) : 1;
  const stackGrow = sh.name === 'drawer_1800cr' ? cl((rt - R.drawer_1800cr) / 1.8) : 1;

  return (
    <>
      {/* ===== WORLD 1: COFFEE SHOP PLAZA EXTERIOR (`cafe_street`) ===== */}
      {showExt && (
        <group>
          <B m={m.asphalt} p={[-20, -0.05, 11.5]} s={[34, 0.1, 10.5]} />
          <B m={m.sidewalk} p={[-20, -0.02, 5.2]} s={[34, 0.08, 4.4]} />
          {/* Coffee Shop Building (`coffee house building`: [-24..-16], [0..5.8], [-1.5..2.8]) */}
          <B m={m.brick} p={[-20, 2.9, 0.65]} s={[8.0, 5.8, 4.3]} />
          <B m={m.emerald} p={[-20, 3.05, 3.15]} s={[7.8, 0.65, 1.15]} r={[0.35, 0, 0]} />
          <B m={m.glass} p={[-20, 1.25, 2.82]} s={[4.4, 2.3, 0.08]} sh={false} />
          <B m={m.darkIron} p={[-20, 4.25, 2.85]} s={[5.2, 1.15, 0.12]} />
          <Q m={m.neonCafeSign} p={[-20, 4.25, 2.93]} s={[4.9, 1.05]} />
          <B m={m.brick} p={[-26.5, 4.25, 0.7]} s={[4.0, 8.5, 3.8]} />
          <B m={m.cafeWall} p={[-13.5, 4.75, 0.7]} s={[4.0, 9.5, 3.8]} />
          <group position={[-25 + ((rt * 3.5) % 16), 0, 8.8]}>
            <B m={m.carEmerald} p={[0, 0.42, 0]} s={[2.3, 0.52, 1.1]} />
            <B m={m.carEmerald} p={[-0.1, 0.82, 0]} s={[1.25, 0.38, 0.96]} />
            <B m={m.glass} p={[-0.1, 0.82, 0]} s={[1.28, 0.28, 0.98]} sh={false} />
            {[[-0.72, -0.52], [0.72, -0.52], [-0.72, 0.52], [0.72, 0.52]].map(([wx, wz], i) => (
              <C key={i} m={m.darkIron} p={[wx, 0.2, wz]} s={[0.2, 0.14, 0.2]} r={[Math.PI / 2, 0, 0]} />
            ))}
          </group>
        </group>
      )}

      {/* ===== WORLD 2: GRAND EMERALD COFFEE-BANK HALL (`x in [-6.5, 31.0], z in [-53.5, -41.5], y=5.4`) ===== */}
      {showHall && (
        <group>
          <B m={m.marble} p={[12.2, -0.05, -47.5]} s={[38.0, 0.1, 13.0]} />
          <B m={m.cafeWall} p={[12.2, 2.7, -53.4]} s={[37.8, 5.4, 0.18]} />
          <B m={m.cafeWall} p={[-6.4, 2.7, -47.5]} s={[0.18, 5.4, 12.2]} />
          <B m={m.cafeWall} p={[30.9, 2.7, -47.5]} s={[0.18, 5.4, 12.2]} />
          <B m={m.walnut} p={[12.2, 5.3, -47.5]} s={[37.8, 0.2, 12.2]} />

          {[0, 14.5, 25.0].map((cx, idx) => (
            <group key={idx} position={[cx, 4.4, -50.2]}>
              <C m={m.brass} p={[0, 0.45, 0]} s={[0.04, 0.8, 0.04]} />
              <mesh geometry={torG} material={m.brass} scale={[0.55, 0.55, 0.14]} rotation={[Math.PI / 2, 0, 0]} />
            </group>
          ))}

          {/* ZONE B: ESPRESSO & POS APP COUNTER (`espresso counter`: [-1.8..1.4], [0..0.88], [-51.55..-50.25]) */}
          <B m={m.oak} p={[-0.2, 0.42, -50.9]} s={[3.1, 0.84, 1.25]} />
          <B m={m.ceramic} p={[-0.2, 0.86, -50.9]} s={[3.16, 0.06, 1.3]} />
          <Q m={sh.name === 'zero_coffee_served' ? m.zeroCoffeeSign : m.posSign} p={[-0.2, 2.35, -53.18]} s={[2.3, 0.88]} />
          {/* Steel Espresso Machine (left on counter) */}
          <B m={m.steel} p={[-1.1, 1.18, -50.95]} s={[0.72, 0.62, 0.52]} />
          <B m={m.darkIron} p={[-1.1, 1.0, -50.65]} s={[0.56, 0.08, 0.16]} />
          {/* Empty White Coffee Cup */}
          <C m={m.ceramic} p={[0.68, 0.96, -50.7]} s={[0.11, 0.16, 0.11]} />
          <C m={m.emerald} p={[0.68, 1.05, -50.7]} s={[0.12, 0.03, 0.12]} />
          {/* POS Card Load Stand + Progress Meter */}
          <group position={[-0.15, 0.9, -50.65]}>
            <B m={m.darkIron} p={[0, 0.22, 0]} s={[0.58, 0.42, 0.16]} r={[-0.25, 0, 0]} />
            <Q m={m.cardPaid} p={[0, 0.24, 0.09]} s={[0.48 * Math.max(0.2, loadProg), 0.3]} r={[-0.25, 0, 0]} />
          </group>
          {sh.name === 'zero_coffee_served' && (
            <group position={[0.45, 0.89, -50.85]}>
              {[0, 1, 2].map((b) => (
                <B key={b} m={m.goldBar} p={[0, 0.09 + b * 0.16, 0]} s={[0.62, 0.14, 0.34]} />
              ))}
            </group>
          )}

          {/* ZONE C: TOWERING EMERALD & STEEL BANK VAULT (`float bank vault`: [12.5..16.5], [0..2.55], [-51.8..-50.2]) */}
          <B m={m.emerald} p={[14.5, 1.28, -51.0]} s={[3.9, 2.55, 1.55]} />
          <B m={m.steel} p={[14.5, 1.25, -50.2]} s={[2.1, 2.0, 0.12]} />
          {/* Hinged Vault Wheel Open at Center */}
          <mesh geometry={torG} material={m.brass} position={[14.5, 1.25, -50.1]} scale={[0.45, 0.45, 0.2]} />
          <B m={m.cashGreen} p={[14.5, 0.55, -50.5]} s={[1.6, 0.85, 0.8]} />
          {/* Glass Money Conveyor Pipe Linking Right Side of Counter into Vault */}
          <C m={m.glass} p={[7.6, 2.65, -51.2]} s={[0.16, 12.2, 0.16]} r={[0, 0, Math.PI / 2]} sh={false} />
          <C m={m.cashPulse} p={[2.2 + ((rt * 3.8) % 10.2), 2.65, -51.2]} s={[0.12, 0.48, 0.12]} r={[0, 0, Math.PI / 2]} sh={false} />
          <Q m={m.vaultSign} p={[14.5, 3.05, -51.25]} s={[2.5, 0.96]} />

          {/* ZONE D: DUSTY FORGOTTEN WALLET BREAKAGE DRAWER (`breakage drawer desk`: [23.2..26.8], [0..0.85], [-51.5..-50.2]) */}
          <B m={m.walnut} p={[25.0, 0.42, -50.85]} s={[3.5, 0.84, 1.25]} />
          <B m={m.oak} p={[25.0, 0.86, -50.85]} s={[3.56, 0.06, 1.3]} />
          {/* Sliding Mahogany Breakage Drawer Opening Smoothly Toward Camera */}
          <group position={[25.0, 0.58, -50.25 + drawerSlide * 0.55]}>
            <B m={m.darkIron} p={[0, 0, 0]} s={[2.1, 0.26, 0.8]} />
            <B m={m.brass} p={[0, 0, 0.42]} s={[0.32, 0.06, 0.05]} />
            {/* Forgotten ₹120 & ₹95 Wallets/Gift Cards Elevated Cleanly Inside Open Drawer */}
            <group position={[-0.45, 0.25, 0.06]} rotation={[-0.35, 0.06, 0]}>
              <B m={m.darkIron} p={[0, 0, 0]} s={[0.68, 0.42, 0.04]} />
              <Q m={m.cardDormant1} p={[0, 0, 0.025]} s={[0.62, 0.36]} />
            </group>
            <group position={[0.45, 0.25, 0.08]} rotation={[-0.35, -0.05, 0]}>
              <B m={m.darkIron} p={[0, 0, 0]} s={[0.68, 0.42, 0.04]} />
              <Q m={m.cardDormant2} p={[0, 0, 0.025]} s={[0.62, 0.36]} />
            </group>
          </group>
          {/* Floating-Mounted Upright Ledger Plaque on Desk Top */}
          <Q
            m={sh.name === 'drawer_1800cr' ? m.profit1800Sign : m.breakageSign}
            p={[25.0, 1.68, -50.95]}
            s={[2.1, 0.84]}
          />
          {sh.name === 'drawer_1800cr' && (
            <group position={[25.0, 0.89, -50.75]}>
              {[0, 1, 2, 3].map((gi) => (
                <B
                  key={gi}
                  m={m.goldBar}
                  p={[-0.5 + (gi % 2) * 1.0, 0.09 + Math.floor(gi / 2) * 0.17 * stackGrow, 0]}
                  s={[0.72, 0.15 * Math.max(0.15, stackGrow), 0.38]}
                />
              ))}
            </group>
          )}

          {/* ZONE E: POLL PODIUMS IN CLOSER (`garry_wallet_cta`) */}
          {sh.name === 'garry_wallet_cta' && (
            <>
              <group position={[-1.4, 0, -48.6]}>
                <C m={m.oak} p={[-0.2, 0.28, 0]} s={[0.04, 0.56, 0.04]} />
                <C m={m.oak} p={[0.2, 0.28, 0]} s={[0.04, 0.56, 0.04]} />
                <B m={m.darkIron} p={[0, 0.52, 0.02]} s={[0.88, 0.38, 0.05]} />
                <Q m={m.podium1} p={[0, 0.52, 0.05]} s={[0.82, 0.34]} />
              </group>
              <group position={[1.4, 0, -48.6]}>
                <C m={m.oak} p={[-0.2, 0.28, 0]} s={[0.04, 0.56, 0.04]} />
                <C m={m.oak} p={[0.2, 0.28, 0]} s={[0.04, 0.56, 0.04]} />
                <B m={m.darkIron} p={[0, 0.52, 0.02]} s={[0.88, 0.38, 0.05]} />
                <Q m={m.podium2} p={[0, 0.52, 0.05]} s={[0.82, 0.34]} />
              </group>
            </>
          )}

          {/* BANKER GARRY CAPYBARA HERO PLACEMENT */}
          {(sh.name === 'float_concept' || sh.name === 'garry_wallet_cta') && (
            <BankerGarry
              m={m}
              p={[0.0, 0, -49.35]}
              ry={0.05}
              rt={rt}
              holdConcept={sh.name === 'float_concept'}
              holdCupCard={sh.name === 'garry_wallet_cta'}
              specDrop={sh.name === 'float_concept' ? 0.55 : 0.8}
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

  let badge = '• ₹15,000 CR FREE BANK';
  let statLbl = 'COFFEE SHOP?';
  let statVal = 'ZERO INTEREST!';
  let statCol = '#55ff88';

  if (sh.name === 'counter_pitch' || sh.name === 'chintu_loads_2k') {
    badge = '• APP WALLET TRAP';
    statLbl = 'ORDER VS LOAD';
    statVal = '₹400 -> ₹2,000';
    statCol = '#ffd24d';
  } else if (sh.name === 'vault_15k_cr' || sh.name === 'zero_interest_loan') {
    badge = '• FREE CASH VAULT';
    statLbl = 'CUSTOMER ADVANCE';
    statVal = '₹15,000 CRORE';
    statCol = '#55ff88';
  } else if (sh.name === 'breakage_forgotten' || sh.name === 'drawer_1800cr') {
    badge = '• ACCOUNTING SECRET';
    statLbl = 'UNCLAIMED BREAKAGE';
    statVal = '+₹1,800 CR / YR';
    statCol = '#ff5b4d';
  } else if (sh.name === 'zero_coffee_served') {
    badge = '• PURE FLOAT PROFIT';
    statLbl = 'CUPS SERVED';
    statVal = 'ZERO!';
    statCol = '#ffd24d';
  } else if (sh.name === 'float_concept') {
    badge = '• NAMED CONCEPT';
    statLbl = 'ZERO-INTEREST';
    statVal = 'CUSTOMER FLOAT';
    statCol = '#52e6ff';
  } else if (sh.name === 'garry_wallet_cta') {
    badge = '• CHECK YOUR WALLET!';
    statLbl = 'APP KA NAAM';
    statVal = 'COMMENT KARO!';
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
