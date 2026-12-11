// 21_pudding_miles_loophole set: Supermarket Checkout + Pudding Pyramids + Chrome Trolleys + Clearance Lightbulb + Panic Scissors Clock + Sunny Charity Porch + Golden Jet Cabin + Garry Cameos.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {patchToon} from '../../engine/look/premium';
import {drawWood, drawBrick, drawTiles, drawAsphalt, drawSidewalk} from '../../engine/look/draw';
import {shotAt, cl, pop, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';
import {SHOT_REAL as R} from './timeline';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '21_pudding_miles_loophole/voice.wav',
  bed: '21_pudding_miles_loophole/bed_sfx.wav',
};

const INKC = '#241e18';
const S = globalThis.Set;
const CHARITY_SHOTS = new S(['charity_stroke']);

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
function drawSign(l1: string, l2: string, bg: string, fg1: string, fg2: string, border = '#ffd24d', w = 512, h = 224) {
  const [c, g] = cv(w, h);
  g.fillStyle = bg;
  g.fillRect(4, 4, w - 8, h - 8);
  g.strokeStyle = border;
  g.lineWidth = 10;
  g.strokeRect(10, 10, w - 20, h - 20);
  const sz1 = Math.min(Math.round(h * 0.22), Math.floor(((w - 56) / Math.max(6, l1.length)) * 1.45));
  const sz2 = Math.min(Math.round(h * 0.16), Math.floor(((w - 56) / Math.max(6, l2.length || 6)) * 1.45));
  txt(g, l1, w / 2, h * 0.35, sz1, fg1);
  if (l2) txt(g, l2, w / 2, h * 0.70, sz2, fg2);
  return tx(c);
}
function drawStoreWall(topCol: string, botCol: string, stripeCol: string) {
  const [c, g] = cv(512, 512);
  g.fillStyle = topCol; g.fillRect(0, 0, 512, 320);
  g.fillStyle = botCol; g.fillRect(0, 320, 512, 192);
  g.fillStyle = stripeCol; g.fillRect(0, 306, 512, 22);
  g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 4;
  for (let x = 20; x < 512; x += 128) g.strokeRect(x, 340, 96, 150);
  const t = tx(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(14, 1);
  return t;
}
function drawBelt() {
  const [c, g] = cv(256, 128);
  g.fillStyle = '#232833'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#363f4f';
  for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 10, 128);
  const t = tx(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function drawChartDrop() {
  const [c, g] = cv(512, 288);
  g.fillStyle = '#151c28'; g.fillRect(0, 0, 512, 288);
  g.strokeStyle = '#ff4b4b'; g.lineWidth = 10; g.beginPath();
  g.moveTo(45, 75); g.lineTo(175, 95); g.lineTo(295, 165); g.lineTo(445, 245); g.stroke();
  txt(g, '1999 PROMO LOSS!', 256, 44, 34, '#ffd24d');
  txt(g, 'PROFIT: CRASHED!', 256, 248, 30, '#ff6b6b');
  return tx(c);
}

export function useSetData() {
  return useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters, gloss = 0) => patchToon(lookToon(o, gloss), gloss);
    const M = (map: THREE.Texture) => new THREE.MeshBasicMaterial({map});
    const beltTex = drawBelt();
    return {
      beltTex,
      beltMat: new THREE.MeshBasicMaterial({map: beltTex}),
      storeWall: T({map: drawStoreWall('#2a6c68', '#1c4746', '#e6a83a')}),
      tiles: T({map: drawTiles()}, 0.25),
      brick: T({map: drawBrick('#b24e32', '#ebdcca')}),
      asphalt: T({map: drawAsphalt('#505662')}),
      sidewalk: T({map: drawSidewalk('#c8c1b4')}),
      oak: T({map: drawWood('#8a562c', {planks: 3, seed: 5})}),
      walnut: T({map: drawWood('#4d2c18', {planks: 3, seed: 11})}),
      steel: T({color: '#a8b5c4'}, 0.65),
      darkIron: T({color: '#202634'}, 0.3),
      gold: T({color: '#ffd24d'}, 0.7),
      brass: T({color: '#d9a436'}, 0.65),
      cream: T({color: '#faf4e6'}, 0.25),
      choc: T({color: '#4e2715'}, 0.35),
      chocLabel: T({color: '#d93d2b'}),
      soupCan: T({color: '#2872b8'}),
      soupBand: T({color: '#f2e4c4'}),
      cardboard: T({color: '#b98952'}),
      redAlarm: T({color: '#d92f2f'}, 0.45),
      emerald: T({color: '#187551'}),
      cloudMat: new THREE.MeshBasicMaterial({color: '#ffffff'}),
      juiceMat: new THREE.MeshBasicMaterial({color: '#ffaa22'}),
      skyGlow: new THREE.MeshBasicMaterial({color: '#6ec6ff'}),
      laserRed: new THREE.MeshBasicMaterial({color: '#ff2b2b', transparent: true, opacity: 0.72, side: THREE.DoubleSide}),
      bulbGlow: new THREE.MeshBasicMaterial({color: '#ffe36e'}),
      bulbGlass: new THREE.MeshBasicMaterial({color: '#fff6b0', transparent: true, opacity: 0.65}),
      garryBrown: T({color: '#8f5f40'}),
      garryDark: T({color: '#5c361e'}),
      garrySnout: T({color: '#6e4228'}),
      eyeWhite: new THREE.MeshBasicMaterial({color: '#fcfaf5'}),
      ink: new THREE.MeshBasicMaterial({color: INKC}),
      beltSign: M(drawSign('12,000 CUPS!', '₹2.5 LAKH -> FREE FLIGHTS!', '#10292b', '#ffd24d', '#55ff88', '#ffd24d')),
      chartSign: M(drawChartDrop()),
      promoSign: M(drawSign('1999 OFFER', '10 CUPS = 1,000 MILES!', '#113a4a', '#ffe066', '#55ff88', '#ffd24d')),
      saleTagSign: M(drawSign('CLEARANCE!', 'PUDDING SIRF ₹20', '#961919', '#ffe066', '#ffffff', '#ffd24d')),
      mathSign: M(drawSign('₹20 x 10 = ₹200', '= 1,000 FLIGHT MILES!', '#0e2920', '#ffd24d', '#55ff88', '#55ff88')),
      emptyShelfSign: M(drawSign('ALL SOLD OUT!', '10 STORES KHAALI!', '#821c1c', '#ffe066', '#ffffff', '#ff6b6b')),
      panicSign: M(drawSign('DEADLINE ALERT!', '12,150 STICKERS CUT?', '#751515', '#ffe066', '#ffffff', '#ff4d4d')),
      charitySign: M(drawSign('SALVATION CHARITY', 'FREE PUDDING + CUT BARCODES!', '#114d36', '#ffd24d', '#ffffff', '#ffd24d')),
      firstClassSign: M(drawSign('FREE FIRST-CLASS!', 'AROUND THE WORLD!', '#142a40', '#ffd24d', '#55ff88', '#ffd24d')),
      ticketSign: M(drawSign('12.5 LAKH MILES', '+ TAX BACHAT FREE!', '#142a40', '#ffd24d', '#55ff88', '#ffd24d')),
      garryJetSign: M(drawSign('GARRY AIRLINES', 'VIP ZERO-COST PASS!', '#1b2838', '#52e6ff', '#ffd24d', '#52e6ff')),
      loopholeSign: M(drawSign('LOOPHOLE HACK', '₹2.5L -> FIRST CLASS WORLD', '#1b2234', '#ffd24d', '#52e6ff', '#e0ad3b')),
    };
  }, []);
}

export type Mats = ReturnType<typeof useSetData>;

const boxG = new THREE.BoxGeometry(1, 1, 1);
const cylG = new THREE.CylinderGeometry(1, 1, 1, 16);
const cupG = new THREE.CylinderGeometry(0.068, 0.052, 0.11, 12);
const lidG = new THREE.CylinderGeometry(0.072, 0.072, 0.018, 12);
const sphG = new THREE.SphereGeometry(1, 14, 12);
const plG = new THREE.PlaneGeometry(1, 1);
const torG = new THREE.TorusGeometry(1, 0.1, 8, 24);

const B: React.FC<{m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({m, p, s, r, sh = true}) => (
  <mesh geometry={boxG} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />
);
const C: React.FC<{m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({m, p, s, r, sh = true}) => (
  <mesh geometry={cylG} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />
);
const Q: React.FC<{m: THREE.Material; p: V3; s: [number, number]; r?: V3}> = ({m, p, s, r}) => (
  <mesh geometry={plG} material={m} position={p} scale={[s[0], s[1], 1]} rotation={r} receiveShadow />
);

/** Multi-tier chocolate pudding cup pyramid with metallic gold lids & red promo bands */
const PuddingPyramid: React.FC<{m: Mats; p: V3; layers?: number}> = ({m, p, layers = 4}) => {
  const cups: [number, number, number][] = [];
  for (let l = 0; l < layers; l++) {
    const cnt = layers - l;
    for (let x = 0; x < cnt; x++) {
      for (let z = 0; z < cnt; z++) {
        cups.push([(x - (cnt - 1) / 2) * 0.145, 0.06 + l * 0.125, (z - (cnt - 1) / 2) * 0.145]);
      }
    }
  }
  return (
    <group position={p}>
      {cups.map(([cx, cy, cz], idx) => (
        <group key={idx} position={[cx, cy, cz]}>
          <mesh geometry={cupG} material={m.choc} castShadow receiveShadow />
          <mesh geometry={lidG} material={m.gold} position={[0, 0.056, 0]} castShadow />
          <mesh geometry={cylG} material={m.chocLabel} position={[0, 0.015, 0]} scale={[0.064, 0.032, 0.064]} />
        </group>
      ))}
    </group>
  );
};

/** Detailed chrome wire shopping cart with swivel caster wheels & stacked pudding cups inside */
const ChromePuddingCart: React.FC<{m: Mats; p: V3; ry?: number; cupsCount?: number}> = ({m, p, ry = 0, cupsCount = 12}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {/* 4 Chrome Wheels */}
    {[[-0.26, -0.18], [0.26, -0.18], [-0.26, 0.18], [0.26, 0.18]].map(([wx, wz], i) => (
      <C key={i} m={m.darkIron} p={[wx, 0.07, wz]} s={[0.06, 0.04, 0.06]} r={[Math.PI / 2, 0, 0]} />
    ))}
    {/* Tubular Steel Frame */}
    <B m={m.steel} p={[0, 0.14, 0]} s={[0.56, 0.03, 0.40]} />
    <B m={m.steel} p={[-0.26, 0.56, -0.18]} s={[0.03, 0.85, 0.03]} />
    <B m={m.steel} p={[-0.26, 0.56, 0.18]} s={[0.03, 0.85, 0.03]} />
    <B m={m.redAlarm} p={[-0.28, 0.96, 0]} s={[0.04, 0.04, 0.42]} />
    {/* Basket */}
    <B m={m.steel} p={[0.02, 0.52, 0]} s={[0.52, 0.34, 0.38]} />
    <PuddingPyramid m={m} p={[0.02, 0.69, 0]} layers={cupsCount > 8 ? 3 : 2} />
  </group>
);

/** Deadpan Garry cameo (CEO in dark suit OR Cashier in emerald apron) holding placard */
const GarryCameo: React.FC<{m: Mats; p: V3; ry?: number; rt: number; role: 'ceo' | 'cashier'; signMat?: THREE.Material; specDrop?: number}> = ({
  m, p, ry = 0, rt, role, signMat, specDrop = 0.4,
}) => (
  <group position={[p[0], p[1] + Math.sin(rt * 2.5) * 0.008, p[2]]} rotation={[0, ry, 0]}>
    <C m={m.garryDark} p={[-0.1, 0.08, 0.04]} s={[0.055, 0.16, 0.06]} />
    <C m={m.garryDark} p={[0.1, 0.08, 0.04]} s={[0.055, 0.16, 0.06]} />
    <mesh geometry={sphG} material={role === 'ceo' ? m.darkIron : m.cream} position={[0, 0.38, -0.02]} scale={[0.25, 0.25, 0.23]} castShadow />
    <B m={role === 'ceo' ? m.redAlarm : m.emerald} p={[0, 0.36, 0.18]} s={role === 'ceo' ? [0.06, 0.28, 0.04] : [0.24, 0.32, 0.05]} />
    <group position={[0, 0.75, 0.04]} rotation={[-specDrop * 0.12, 0, 0]}>
      <mesh geometry={sphG} material={m.garryBrown} scale={[0.22, 0.18, 0.26]} castShadow />
      <mesh geometry={sphG} material={m.garrySnout} position={[0, -0.03, 0.19]} scale={[0.14, 0.10, 0.12]} castShadow />
      <B m={m.ink} p={[0, -0.055, 0.30]} s={[0.08, 0.012, 0.01]} sh={false} />
      <C m={m.garrySnout} p={[-0.14, 0.16, -0.04]} s={[0.045, 0.068, 0.04]} />
      <C m={m.garrySnout} p={[0.14, 0.16, -0.04]} s={[0.045, 0.068, 0.04]} />
      {[-0.09, 0.09].map((ex, i) => (
        <group key={i} position={[ex, 0.055, 0.235]}>
          <B m={m.eyeWhite} p={[0, 0, 0]} s={[0.068, 0.044, 0.02]} sh={false} />
          <B m={m.ink} p={[0, -0.002, 0.013]} s={[0.03, 0.028, 0.014]} sh={false} />
        </group>
      ))}
      <group position={[0, 0.05 - specDrop * 0.04, 0.26]}>
        <mesh geometry={torG} material={m.brass} position={[-0.09, 0, 0]} scale={[0.048, 0.048, 0.2]} />
        <mesh geometry={torG} material={m.brass} position={[0.09, 0, 0]} scale={[0.048, 0.048, 0.2]} />
        <B m={m.brass} p={[0, 0.01, 0]} s={[0.06, 0.012, 0.015]} sh={false} />
      </group>
    </group>
    {signMat && (
      <group position={[0, 0.36, 0.44]}>
        <B m={m.darkIron} p={[0, 0, 0]} s={[1.1, 0.48, 0.05]} />
        <Q m={signMat} p={[0, 0, 0.03]} s={[1.02, 0.42]} />
      </group>
    )}
  </group>
);

export const SetBefore: React.FC<{d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: THREE.Vector3[]; tod: Tod}> = ({d: m, f}) => {
  const rt = f / 30;
  const sh = shotAt(f);
  const showCharity = CHARITY_SHOTS.has(sh.name);
  const showHall = !showCharity;

  // Live animated sub-part kinematics
  m.beltTex.offset.x = (rt * 0.65) % 1;
  const snipAngle = sh.name === 'sticker_panic' || sh.name === 'charity_stroke' ? Math.abs(Math.sin(rt * 16.0)) * 0.42 : 0.1;
  const clockShake = sh.name === 'sticker_panic' ? Math.sin(rt * 42.0) * 0.08 : 0;
  const scanX = sh.name === 'store_cleanout' ? Math.sin(rt * 11.0) * 0.45 : 0;
  const bulbPop = sh.name === 'calculator_spark' ? pop((rt - R.calculator_spark) * 2.4) : 0;
  const cloudScroll = (rt * 2.2) % 6.0;

  return (
    <>
      {showHall && (
        <group>
          {/* Interior Shell (`[-18, 92]`, `[-53.5, -41.5]`, `y=5.4m`) */}
          <B m={m.tiles} p={[37.0, -0.05, -47.5]} s={[112, 0.1, 13.0]} />
          <B m={m.storeWall} p={[37.0, 2.7, -53.4]} s={[110, 5.4, 0.18]} />
          <B m={m.storeWall} p={[-17.9, 2.7, -47.5]} s={[0.18, 5.4, 12.2]} />
          <B m={m.storeWall} p={[91.9, 2.7, -47.5]} s={[0.18, 5.4, 12.2]} />
          <B m={m.cream} p={[37.0, 5.3, -47.5]} s={[110, 0.2, 12.2]} />

          {/* ZONE 0 (`x = -12`): CEO Cry Desk (`[-13.8..-10.2]`, `[-51.7..-50.3]`) */}
          <B m={m.walnut} p={[-12.0, 0.42, -51.0]} s={[3.4, 0.84, 1.3]} />
          <B m={m.darkIron} p={[-12.0, 1.55, -51.4]} s={[2.4, 1.3, 0.12]} />
          <Q m={m.chartSign} p={[-12.0, 1.55, -51.32]} s={[2.25, 1.18]} />
          <GarryCameo
            m={m}
            p={[-10.9, 0, -49.1]}
            ry={-0.18}
            rt={rt}
            role="ceo"
            signMat={sh.name === 'brand_loop_closer' ? m.loopholeSign : undefined}
            specDrop={0.75}
          />

          {/* ZONE 1 (`x = 0`): Supermarket Checkout Belt + Pudding Mountain (`[-1.8..1.8]`, `[-51.7..-50.3]`) */}
          <B m={m.emerald} p={[0.0, 0.42, -51.0]} s={[3.4, 0.84, 1.3]} />
          <B m={m.beltMat} p={[-0.25, 0.87, -50.95]} s={[2.4, 0.06, 0.95]} />
          <B m={m.steel} p={[1.15, 1.08, -50.95]} s={[0.48, 0.42, 0.55]} />
          <PuddingPyramid m={m} p={[-0.35, 0.90, -50.95]} layers={5} />
          <PuddingPyramid m={m} p={[0.58, 0.90, -50.85]} layers={4} />
          <ChromePuddingCart m={m} p={[-2.9, 0, -49.5]} ry={0.32} cupsCount={12} />
          <Q m={m.beltSign} p={[0.0, 2.35, -52.2]} s={[2.6, 1.05]} />
          {sh.name === 'hook_pudding_mountain' && (
            <GarryCameo m={m} p={[0.85, 0, -49.05]} ry={-0.2} rt={rt} role="cashier" specDrop={0.85} />
          )}

          {/* ZONE 2 (`x = 14`): 1999 Food Brand Promo Display + Soup Cans (`[12.2..15.8]`, `[-51.7..-50.3]`) */}
          <B m={m.oak} p={[14.0, 0.48, -51.0]} s={[3.4, 0.96, 1.25]} />
          <Q m={m.promoSign} p={[14.0, 2.35, -51.25]} s={[2.8, 1.15]} />
          {/* 8 Blue Soup Tins On Display Pedestal */}
          {[-0.8, -0.45, 0.45, 0.8].map((sx, idx) => (
            <group key={idx} position={[14.0 + sx, 1.12, -50.85]}>
              <C m={m.soupCan} p={[0, 0, 0]} s={[0.12, 0.28, 0.12]} />
              <C m={m.soupBand} p={[0, 0.02, 0]} s={[0.124, 0.12, 0.124]} />
            </group>
          ))}

          {/* ZONE 3 (`x = 28`): Open-Front 3-Tier Clearance ₹20 Pudding Shelf + Multi-Part Glowing Lightbulb */}
          <B m={m.steel} p={[28.0, 1.15, -51.62]} s={[3.4, 2.3, 0.14]} />
          <B m={m.darkIron} p={[26.35, 1.15, -51.05]} s={[0.1, 2.3, 1.1]} />
          <B m={m.darkIron} p={[29.65, 1.15, -51.05]} s={[0.1, 2.3, 1.1]} />
          {[0.65, 1.32, 1.98].map((sy, si) => (
            <B key={si} m={m.steel} p={[28.0, sy, -51.05]} s={[3.35, 0.08, 1.05]} />
          ))}
          <PuddingPyramid m={m} p={[27.2, 0.69, -51.05]} layers={3} />
          <PuddingPyramid m={m} p={[28.8, 0.69, -51.05]} layers={3} />
          <PuddingPyramid m={m} p={[27.2, 1.36, -51.05]} layers={3} />
          <PuddingPyramid m={m} p={[28.8, 1.36, -51.05]} layers={3} />
          <B m={m.redAlarm} p={[28.0, 1.32, -50.5]} s={[0.92, 0.24, 0.04]} />
          <Q m={sh.name === 'calculator_spark' ? m.mathSign : m.saleTagSign} p={[28.0, 2.65, -51.1]} s={[2.5, 1.05]} />
          {bulbPop > 0.01 && (
            <group position={[26.8, 2.18, -48.95]} scale={cl(bulbPop, 0, 1.1)}>
              <mesh geometry={sphG} material={m.bulbGlow} scale={[0.16, 0.20, 0.16]} />
              <mesh geometry={sphG} material={m.bulbGlass} scale={[0.22, 0.26, 0.22]} />
              <C m={m.brass} p={[0, -0.22, 0]} s={[0.08, 0.11, 0.08]} />
              {[0, 1, 2, 3, 4, 5].map((ri) => {
                const ang = (ri / 6) * Math.PI * 2;
                return <B key={ri} m={m.gold} p={[Math.cos(ang) * 0.34, Math.sin(ang) * 0.34, 0]} s={[0.14, 0.035, 0.03]} r={[0, 0, ang]} sh={false} />;
              })}
            </group>
          )}

          {/* ZONE 4 (`x = 42`): 10 Stores Empty Shelves Cleanout + Scanning Laser (`[40.2..43.8]`, `[-51.7..-50.3]`) */}
          <B m={m.walnut} p={[42.0, 0.48, -51.0]} s={[3.4, 0.96, 1.25]} />
          <Q m={m.emptyShelfSign} p={[42.0, 2.35, -51.3]} s={[2.6, 1.08]} />
          <ChromePuddingCart m={m} p={[40.8 + cl((rt - R.store_cleanout) / 4.5) * 1.1, 0, -49.5]} ry={0.05} cupsCount={12} />
          <ChromePuddingCart m={m} p={[42.4, 0, -49.6]} ry={-0.12} cupsCount={12} />
          {sh.name === 'store_cleanout' && (
            <mesh geometry={boxG} material={m.laserRed} position={[42.0 + scanX, 1.15, -50.5]} scale={[0.04, 0.55, 0.7]} rotation={[0.4, 0, 0]} />
          )}

          {/* ZONE 5 (`x = 58`): Sticker Panic Desk + Ticking Clock + Articulated Snapping Scissors (`[56.2..59.8]`, `[-51.7..-50.3]`) */}
          <B m={m.oak} p={[58.0, 0.42, -51.0]} s={[3.4, 0.84, 1.25]} />
          <PuddingPyramid m={m} p={[57.2, 0.85, -50.85]} layers={4} />
          <B m={m.cardboard} p={[58.8, 1.15, -50.9]} s={[0.72, 0.6, 0.65]} />
          <B m={m.cardboard} p={[58.9, 1.62, -50.95]} s={[0.58, 0.45, 0.55]} r={[0, 0.14, 0]} />
          <Q m={m.panicSign} p={[58.0, 2.38, -51.4]} s={[2.6, 1.02]} />
          {/* Twin-Bell Alarm Clock (`rt` shaking!) */}
          <group position={[56.8, 1.05, -50.6]} rotation={[0, 0, clockShake]}>
            <C m={m.redAlarm} p={[0, 0, 0]} s={[0.2, 0.08, 0.2]} r={[Math.PI / 2, 0, 0]} />
            <mesh geometry={sphG} material={m.gold} position={[-0.14, 0.18, 0]} scale={0.07} />
            <mesh geometry={sphG} material={m.gold} position={[0.14, 0.18, 0]} scale={0.07} />
            <C m={m.cream} p={[0, 0, 0.05]} s={[0.16, 0.02, 0.16]} r={[Math.PI / 2, 0, 0]} />
          </group>
          {/* Oversized Articulated Steel Scissors */}
          <group position={[58.0, 1.15, -50.5]} scale={1.15}>
            <B m={m.steel} p={[0.22, 0, 0]} s={[0.52, 0.045, 0.025]} r={[0, 0, snipAngle]} />
            <B m={m.steel} p={[0.22, 0, 0.02]} s={[0.52, 0.045, 0.025]} r={[0, 0, -snipAngle]} />
            <mesh geometry={torG} material={m.redAlarm} position={[-0.08, 0.09, 0]} scale={[0.075, 0.075, 0.15]} />
            <mesh geometry={torG} material={m.redAlarm} position={[-0.08, -0.09, 0]} scale={[0.075, 0.075, 0.15]} />
          </group>

          {/* ZONE 6 (`x = 76`): Luxury First-Class Sky Cabin (`bulkhead [73.5..78.5]`, `[-52.2..-50.8]`) */}
          <B m={m.cream} p={[76.0, 1.6, -51.4]} s={[5.2, 3.2, 1.1]} />
          {/* 3 Glowing Oval Airplane Windows + Metallic Bezels + Fluffy White Clouds */}
          {[-1.4, 0.0, 1.4].map((wx, idx) => (
            <group key={idx} position={[76.0 + wx, 1.85, -50.82]}>
              <mesh geometry={torG} material={m.steel} scale={[0.45, 0.58, 0.25]} />
              <C m={m.skyGlow} p={[0, 0, 0]} s={[0.42, 0.04, 0.56]} r={[Math.PI / 2, 0, 0]} sh={false} />
              <mesh geometry={sphG} material={m.cloudMat} position={[((cloudScroll + idx * 1.3) % 0.6) - 0.3, -0.04, 0.03]} scale={[0.17, 0.09, 0.04]} />
              <mesh geometry={sphG} material={m.cloudMat} position={[((cloudScroll + idx * 1.3 + 0.2) % 0.6) - 0.3, 0.08, 0.03]} scale={[0.12, 0.07, 0.04]} />
            </group>
          ))}
          {/* Plush Leather First-Class Recliner Behind David (`z = -49.55` behind `p.z = -49.25`) */}
          <B m={m.choc} p={[76.0, 0.24, -49.55]} s={[0.72, 0.44, 0.62]} />
          <B m={m.gold} p={[76.0, 0.72, -49.82]} s={[0.68, 0.95, 0.18]} />
          {/* Side Cocktail Table With Orange Juice */}
          <C m={m.walnut} p={[76.85, 0.28, -49.15]} s={[0.25, 0.56, 0.25]} />
          <C m={m.juiceMat} p={[76.85, 0.64, -49.15]} s={[0.055, 0.14, 0.055]} sh={false} />
          <Q m={sh.name === 'hook_first_class' ? m.firstClassSign : m.ticketSign} p={[76.0, 2.75, -50.78]} s={[2.6, 0.96]} />
          {sh.name === 'miles_jackpot' && (
            <GarryCameo m={m} p={[74.2, 0, -49.15]} ry={0.22} rt={rt} role="ceo" signMat={m.garryJetSign} specDrop={0.5} />
          )}
        </group>
      )}

      {/* ===== WORLD 2: SUNNY CHARITY HALL PORCH (`charity_stroke`) ===== */}
      {showCharity && (
        <group>
          <B m={m.asphalt} p={[102, -0.05, 9.5]} s={[30, 0.1, 10]} />
          <B m={m.sidewalk} p={[102, -0.02, 4.2]} s={[30, 0.08, 5.2]} />
          {/* Brick Hall (`[97.5..106.5]`, `[-2.5..1.5]`) */}
          <B m={m.brick} p={[102.0, 2.6, -0.5]} s={[9.0, 5.2, 4.0]} />
          <B m={m.emerald} p={[102.0, 2.95, 1.85]} s={[8.6, 0.6, 1.2]} r={[0.35, 0, 0]} />
          <Q m={m.charitySign} p={[102.0, 4.05, 1.55]} s={[5.4, 1.15]} />
          {/* Charity Distribution Counter (`[99.2..104.8]`, `[1.9..3.1]`) */}
          <B m={m.oak} p={[102.0, 0.44, 2.5]} s={[5.4, 0.88, 1.1]} />
          <PuddingPyramid m={m} p={[100.4, 0.9, 2.5]} layers={4} />
          <PuddingPyramid m={m} p={[102.0, 0.9, 2.5]} layers={4} />
          <PuddingPyramid m={m} p={[103.6, 0.9, 2.5]} layers={4} />
        </group>
      )}
    </>
  );
};

export const SetAfter: React.FC<{d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: THREE.Vector3[]; tod: Tod}> = () => null;

export const Overlay: React.FC<{f: number; rt: number; width: number; height: number}> = ({f, width}) => {
  const sh = shotAt(f);
  const k = width / 1080;

  let badge = '• 12,150 PUDDING CUPS';
  let statLbl = 'SPENT: ₹2.5 LAKH';
  let statVal = 'FREE FIRST-CLASS!';
  let statCol = '#55ff88';

  if (sh.name === 'brand_cry' || sh.name === 'brand_loop_closer') {
    badge = '• CORPORATE LOOPHOLE';
    statLbl = '1999 BRAND PROMO';
    statVal = 'MAJOR REGRET!';
    statCol = '#ff5b4d';
  } else if (sh.name === 'promo_offer') {
    badge = '• 1999 HEALTHY CHOICE';
    statLbl = 'PROMO RULE';
    statVal = '10 CUPS = 1,000 MI';
    statCol = '#ffd24d';
  } else if (sh.name === 'david_sale' || sh.name === 'calculator_spark') {
    badge = '• DAVID PHILLIPS MATH';
    statLbl = '₹20 x 10 CUPS';
    statVal = '₹200 -> 1,000 MI!';
    statCol = '#55ff88';
  } else if (sh.name === 'store_cleanout') {
    badge = '• 10 STORES CLEARED';
    statLbl = 'TOTAL BOUGHT';
    statVal = '12,150 CUPS!';
    statCol = '#52e6ff';
  } else if (sh.name === 'sticker_panic') {
    badge = '• DEADLINE PANIC';
    statLbl = 'SOLO CUTTING';
    statVal = '12,150 STICKERS?!';
    statCol = '#ff5b4d';
  } else if (sh.name === 'charity_stroke') {
    badge = '• MASTERSTROKE!';
    statLbl = 'DONATED PUDDING';
    statVal = 'STICKERS FOR FREE!';
    statCol = '#55ff88';
  } else if (sh.name === 'hook_first_class') {
    badge = '• FREE FIRST-CLASS?!';
    statLbl = 'HOW ON EARTH?';
    statVal = 'ROUND THE WORLD!';
    statCol = '#ffd24d';
  } else if (sh.name === 'miles_jackpot') {
    badge = '• THE PUDDING GUY';
    statLbl = 'LIFETIME JACKPOT';
    statVal = '12.5 LAKH MILES!';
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
