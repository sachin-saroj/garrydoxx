// 22_false_urgency_timer_trap set: v8.1 RoomPro Studio Environments + CC0 GLB Props + Dynamic Countdown/Incognito/Brain-Freeze/CCPA Gavel/Mousetrap + Deadpan Garry Mascot.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {patchToon} from '../../engine/look/premium';
import {drawWood, drawTiles} from '../../engine/look/draw';
import {shotAt, cl, pop, type V3} from '../../engine/core/clock';
import {RoomShell, ParallaxWindow, ProDesk} from '../../engine/kits/props_pro/RoomPro';
import {GlbProp} from '../../engine/kits/props_pro/GlbProp';
import type {Stage} from './stage';
import {SHOT_REAL as R} from './timeline';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '22_false_urgency_timer_trap/voice.wav',
  bed: '22_false_urgency_timer_trap/bed_sfx.wav',
};

const INKC = '#241e18';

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
function drawSign(l1: string, l2: string, bg: string, fg1: string, fg2: string, border = '#ffd24d', w = 512, h = 240) {
  const [c, g] = cv(w, h);
  g.fillStyle = bg;
  g.fillRect(4, 4, w - 8, h - 8);
  g.strokeStyle = border;
  g.lineWidth = 10;
  g.strokeRect(10, 10, w - 20, h - 20);
  const sz1 = Math.min(Math.round(h * 0.23), Math.floor(((w - 52) / Math.max(6, l1.length)) * 1.48));
  const sz2 = Math.min(Math.round(h * 0.17), Math.floor(((w - 52) / Math.max(6, l2.length || 6)) * 1.48));
  txt(g, l1, w / 2, h * 0.35, sz1, fg1);
  if (l2) txt(g, l2, w / 2, h * 0.70, sz2, fg2);
  return tx(c);
}
function drawNineRooms() {
  const [c, g] = cv(512, 288);
  g.fillStyle = '#0c1c28';
  g.fillRect(0, 0, 512, 288);
  g.strokeStyle = '#38bdf8';
  g.lineWidth = 8;
  g.strokeRect(8, 8, 496, 272);
  txt(g, 'INCOGNITO MODE: OPEN!', 256, 42, 30, '#ffd24d');
  for (let i = 0; i < 9; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const rx = 56 + col * 140;
    const ry = 76 + row * 64;
    g.fillStyle = '#16a34a';
    g.fillRect(rx, ry, 120, 48);
    g.strokeStyle = '#86efac';
    g.lineWidth = 3;
    g.strokeRect(rx, ry, 120, 48);
    txt(g, `ROOM #${i + 1}`, rx + 60, ry + 24, 21, '#ffffff');
  }
  return tx(c);
}
function drawChecklistBoard() {
  const [c, g] = cv(512, 288);
  g.fillStyle = '#0f212e';
  g.fillRect(0, 0, 512, 288);
  g.strokeStyle = '#55ff88';
  g.lineWidth = 8;
  g.strokeRect(8, 8, 496, 272);
  txt(g, 'SMART BUYER CHECK', 256, 46, 30, '#ffd24d');
  g.fillStyle = '#163647';
  g.fillRect(36, 86, 440, 74);
  g.fillRect(36, 178, 440, 74);
  txt(g, '1. OPEN INCOGNITO TAB', 256, 123, 28, '#55ff88');
  txt(g, '2. RELOAD SAME LINK', 256, 215, 28, '#52e6ff');
  return tx(c);
}

export function useSetData() {
  return useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters, gloss = 0) => patchToon(lookToon(o, gloss), gloss);
    const M = (map: THREE.Texture) => new THREE.MeshBasicMaterial({map});
    return {
      tiles: T({map: drawTiles()}, 0.2),
      oak: T({map: drawWood('#8a562c', {planks: 3, seed: 5})}),
      walnut: T({map: drawWood('#4d2c18', {planks: 3, seed: 11})}),
      steel: T({color: '#b0becf'}, 0.65),
      darkIron: T({color: '#1c2432'}, 0.3),
      gold: T({color: '#ffd24d'}, 0.7),
      brass: T({color: '#d9a436'}, 0.65),
      cream: T({color: '#faf4e6'}, 0.25),
      redAlarm: T({color: '#e02d2d'}, 0.45),
      redGlow: new THREE.MeshBasicMaterial({color: '#ff3b3b'}),
      greenOk: new THREE.MeshBasicMaterial({color: '#22c55e'}),
      cyanGlow: new THREE.MeshBasicMaterial({color: '#38bdf8'}),
      yellowGlow: new THREE.MeshBasicMaterial({color: '#ffd24d'}),
      whiteGlow: new THREE.MeshBasicMaterial({color: '#f8fafc'}),
      garryBrown: T({color: '#8f5f40'}),
      garryDark: T({color: '#5c361e'}),
      garrySnout: T({color: '#6e4228'}),
      eyeWhite: new THREE.MeshBasicMaterial({color: '#fcfaf5'}),
      ink: new THREE.MeshBasicMaterial({color: INKC}),
      shades: T({color: '#111827'}, 0.8),
      timer08Sign: M(drawSign('ONLY 1 ROOM LEFT!', '00:08  PAY FAST!', '#7f1111', '#ffd24d', '#ffffff', '#ff4d4d')),
      timer01Sign: M(drawSign('HURRY UP! 00:01', 'PRICE EXPIRING!', '#961212', '#ffffff', '#ffd24d', '#ff3b3b')),
      upiPaidSign: M(drawSign('₹5,000 PAID ✓', 'NO COMPARISON!', '#0f3d28', '#55ff88', '#ffd24d', '#55ff88')),
      timer05Sign: M(drawSign('RESET -> 05:00!', 'FAKE 00:00 CLOCK!', '#102b40', '#55ff88', '#ffd24d', '#38bdf8')),
      nineRoomsSign: M(drawNineRooms()),
      falseUrgencySign: M(drawSign('FALSE URGENCY', 'FAKE CLOCK = FAKE PANIC!', '#142234', '#ffd24d', '#ff6b6b', '#ffd24d')),
      brainFreezeSign: M(drawSign('BRAIN HIJACKED!', 'COMPARE LOCK = OFF', '#4a121b', '#ff6b6b', '#ffd24d', '#ff4d4d')),
      ccpaSign: M(drawSign('CCPA BAN 2023', 'ILLEGAL IN INDIA!', '#3b1e0a', '#ffd24d', '#ff5b4d', '#ffd24d')),
      checklistSign: M(drawChecklistBoard()),
      trapSign: M(drawSign('DEAL NAHI, TRAP HAI!', 'CLOCK RESET = FAKE!', '#6b1212', '#ffd24d', '#ffffff', '#ff4d4d')),
    };
  }, []);
}

export type Mats = ReturnType<typeof useSetData>;

const boxG = new THREE.BoxGeometry(1, 1, 1);
const cylG = new THREE.CylinderGeometry(1, 1, 1, 16);
const sphG = new THREE.SphereGeometry(1, 14, 12);
const plG = new THREE.PlaneGeometry(1, 1);
const torG = new THREE.TorusGeometry(1, 0.12, 8, 24);

const B: React.FC<{m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({m, p, s, r, sh = true}) => (
  <mesh geometry={boxG} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />
);
const C: React.FC<{m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({m, p, s, r, sh = true}) => (
  <mesh geometry={cylG} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />
);
const Q: React.FC<{m: THREE.Material; p: V3; s: [number, number]; r?: V3}> = ({m, p, s, r}) => (
  <mesh geometry={plG} material={m} position={p} scale={[s[0], s[1], 1]} rotation={r} receiveShadow />
);

/** Deadpan Garry Capybara Mascot (Hoodie / Detective Shades / Judge) */
const GarryMascot: React.FC<{
  m: Mats;
  p: V3;
  ry?: number;
  rt: number;
  style?: 'hoodie' | 'detective' | 'judge';
  signMat?: THREE.Material;
}> = ({m, p, ry = 0, rt, style = 'detective', signMat}) => (
  <group position={[p[0], p[1] + Math.sin(rt * 2.4) * 0.008, p[2]]} rotation={[0, ry, 0]}>
    <C m={m.garryDark} p={[-0.1, 0.08, 0.04]} s={[0.055, 0.16, 0.06]} />
    <C m={m.garryDark} p={[0.1, 0.08, 0.04]} s={[0.055, 0.16, 0.06]} />
    <mesh geometry={sphG} material={m.darkIron} position={[0, 0.38, -0.02]} scale={[0.25, 0.25, 0.23]} castShadow />
    <B m={style === 'judge' ? m.gold : style === 'hoodie' ? m.redAlarm : m.cyanGlow} p={[0, 0.38, 0.18]} s={[0.06, 0.26, 0.04]} />
    <group position={[0, 0.74, 0.04]}>
      <mesh geometry={sphG} material={m.garryBrown} scale={[0.22, 0.18, 0.26]} castShadow />
      <mesh geometry={sphG} material={m.garrySnout} position={[0, -0.03, 0.19]} scale={[0.14, 0.10, 0.12]} castShadow />
      <B m={m.ink} p={[0, -0.055, 0.30]} s={[0.08, 0.012, 0.01]} sh={false} />
      <C m={m.garrySnout} p={[-0.14, 0.16, -0.04]} s={[0.045, 0.068, 0.04]} />
      <C m={m.garrySnout} p={[0.14, 0.16, -0.04]} s={[0.045, 0.068, 0.04]} />
      {style === 'detective' ? (
        <group position={[0, 0.055, 0.245]}>
          <B m={m.shades} p={[-0.085, 0, 0]} s={[0.11, 0.055, 0.025]} />
          <B m={m.shades} p={[0.085, 0, 0]} s={[0.11, 0.055, 0.025]} />
          <B m={m.brass} p={[0, 0.01, 0.005]} s={[0.06, 0.012, 0.015]} sh={false} />
        </group>
      ) : (
        <>
          {[-0.09, 0.09].map((ex, i) => (
            <group key={i} position={[ex, 0.055, 0.235]}>
              <B m={m.eyeWhite} p={[0, 0, 0]} s={[0.068, 0.044, 0.02]} sh={false} />
              <B m={m.ink} p={[0, -0.002, 0.013]} s={[0.03, 0.028, 0.014]} sh={false} />
            </group>
          ))}
        </>
      )}
    </group>
    {signMat && (
      <group position={[0, 0.38, 0.42]}>
        <B m={m.darkIron} p={[0, 0, 0]} s={[1.18, 0.56, 0.05]} />
        <Q m={signMat} p={[0, 0, 0.03]} s={[1.1, 0.5]} />
      </group>
    )}
  </group>
);

export const SetBefore: React.FC<{d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: THREE.Vector3[]; tod: Tod}> = ({d: m, f}) => {
  const rt = f / 30;
  const sh = shotAt(f);

  const alarmPulse = 1 + Math.sin(rt * 18.0) * 0.14;
  const uPayPop = sh.name === 'chintu_upi_pay' ? pop((rt - (R.chintu_upi_pay + 1.4)) * 3.0) : 0;
  const resetSpin = sh.name === 'timer_resets_five_min' ? Math.sin((rt - R.timer_resets_five_min) * 8.0) * 0.12 : 0;
  const gavelAngle =
    sh.name === 'ccpa_illegal_shock'
      ? rt < R.ccpa_illegal_shock + 0.97
        ? -0.95
        : -0.95 + cl((rt - (R.ccpa_illegal_shock + 0.97)) * 9.0, 0, 1) * 1.15
      : -0.6;
  const clockCracked = sh.name === 'ccpa_illegal_shock' && rt >= R.ccpa_illegal_shock + 1.05;
  const trapSnap =
    sh.name === 'trap_mousetrap'
      ? rt < R.trap_mousetrap + 2.2
        ? -0.15
        : -0.15 + cl((rt - (R.trap_mousetrap + 2.2)) * 14.0, 0, 1) * 2.85
      : -0.15;
  const gearSpin = sh.name === 'brain_hijack_scam' ? (rt < R.brain_hijack_scam + 1.5 ? rt * 4.5 : 1.5 * 4.5) : rt * 2.0;

  return (
    <group>
      {/* Continuous Studio Foreground Floor & High Crown Wall (eliminates sky strips top/bottom!) */}
      <B m={m.oak} p={[33, -0.055, -45]} s={[115, 0.09, 26]} sh={false} />
      <B m={m.cream} p={[33, 6.8, -54.02]} s={[115, 3.8, 0.2]} sh={false} />

      {/* ZONE 1 (`x = 0`): Chintu Midnight Panic Bedroom Desk */}
      <RoomShell p={[0, 0, -50]} w={15} h={5.3} d={8.0} wallCol="#354866" floor="wood" night={false} />
      <ParallaxWindow p={[-2.1, 2.35, -53.8]} w={2.6} h={1.85} night={true} />
      <ProDesk p={[0.25, 0, -51.25]} chairBehind={false} />
      <GlbProp model="models/pottedPlant.glb" p={[1.75, 0, -51.6]} targetHeight={1.05} />
      <GlbProp model="models/loungeDesignSofa.glb" p={[-2.5, 0, -52.3]} r={[0, 0.35, 0]} targetHeight={0.82} />

      {/* Live Countdown Monitor Billboard (`[0.25, 1.48, -51.1]`) */}
      <group position={[0.25, 1.48, -51.1]}>
        <B m={m.darkIron} p={[0, 0, 0]} s={[2.1, 1.08, 0.08]} />
        <Q
          m={sh.name === 'chintu_upi_pay' && uPayPop > 0.3 ? m.upiPaidSign : rt > 1.2 && sh.name === 'hook_red_timer' ? m.timer01Sign : m.timer08Sign}
          p={[0, 0, 0.05]}
          s={[1.95, 0.94]}
        />
        <group position={[0, 0.72, 0]} scale={[alarmPulse, alarmPulse, alarmPulse]}>
          <C m={m.redGlow} p={[0, 0, 0]} s={[0.14, 0.16, 0.14]} />
        </group>
      </group>
      <GarryMascot m={m} p={[1.05, 0, -49.75]} ry={-0.38} rt={rt} style="hoodie" />

      {/* ZONE 2 (`x = 22`): Garry & Vikram Incognito Tech Studio */}
      <RoomShell p={[22, 0, -50]} w={15} h={5.3} d={8.0} wallCol="#e4ecf7" floor="tile" night={false} />
      <ParallaxWindow p={[19.5, 2.35, -53.8]} w={2.9} h={1.95} night={false} />
      <ProDesk p={[22.0, 0, -51.25]} chairBehind={false} />
      <GlbProp model="models/kitchenCoffeeMachine.glb" p={[21.18, 0.76, -51.25]} targetHeight={0.42} ground={false} />
      <GlbProp model="models/pottedPlant.glb" p={[24.0, 0, -51.8]} targetHeight={1.1} />

      {/* Incognito Monitor Board (`[22.0, 1.56, -51.1]`) */}
      <group position={[22.0, 1.56, -51.1]} rotation={[0, resetSpin, 0]}>
        <B m={m.darkIron} p={[0, 0, 0]} s={[2.45, 1.35, 0.09]} />
        <Q m={sh.name === 'one_to_nine_rooms' ? m.nineRoomsSign : m.timer05Sign} p={[0, 0, 0.055]} s={[2.28, 1.22]} />
      </group>
      <GarryMascot m={m} p={[22.25, 0, -49.95]} ry={-0.32} rt={rt} style="detective" />

      {/* ZONE 3 (`x = 44`): Explainer Loft, Brain Freeze, 2-Step Checklist & Mousetrap */}
      <RoomShell p={[44, 0, -50]} w={16} h={5.3} d={8.0} wallCol="#f3efe6" floor="wood" night={false} />
      <GlbProp model="models/loungeDesignSofa.glb" p={[41.3, 0, -52.4]} r={[0, 0.3, 0]} targetHeight={0.85} />
      <GlbProp model="models/rugRectangle.glb" p={[44.0, 0.01, -49.8]} targetHeight={0.04} />
      <GlbProp model="models/pottedPlant.glb" p={[46.2, 0, -52.1]} targetHeight={1.15} />

      {/* Display Console (`[44.0, 0, -52.0]`, solid `z in [-52.6, -51.4]`) */}
      <B m={m.walnut} p={[44.0, 0.46, -52.0]} s={[3.1, 0.92, 1.1]} />
      <group position={[44.2, 1.62, -51.95]}>
        <B m={m.darkIron} p={[0, 0, 0]} s={[2.55, 1.4, 0.08]} />
        <Q
          m={
            sh.name === 'brain_hijack_scam'
              ? m.brainFreezeSign
              : sh.name === 'incognito_reload_rule'
                ? m.checklistSign
                : sh.name === 'trap_mousetrap'
                  ? m.trapSign
                  : m.falseUrgencySign
          }
          p={[0, 0, 0.05]}
          s={[2.38, 1.26]}
        />
      </group>

      {/* Brain Gears Visual (when in brain_hijack_scam) */}
      {sh.name === 'brain_hijack_scam' && (
        <group position={[44.2, 1.15, -51.5]}>
          <mesh geometry={torG} material={m.cyanGlow} position={[-0.45, 0, 0]} scale={[0.22, 0.22, 0.22]} rotation={[0, 0, gearSpin]} />
          <mesh geometry={torG} material={m.yellowGlow} position={[0.45, 0, 0]} scale={[0.22, 0.22, 0.22]} rotation={[0, 0, -gearSpin]} />
        </group>
      )}

      {/* 3D Spring Mousetrap on Console (`trap_mousetrap`) */}
      {sh.name === 'trap_mousetrap' && (
        <group position={[44.2, 0.96, -51.65]}>
          <B m={m.oak} p={[0, 0.03, 0]} s={[1.1, 0.06, 0.72]} />
          <B m={m.gold} p={[0.26, 0.1, 0]} s={[0.24, 0.14, 0.22]} />
          <group position={[-0.1, 0.07, 0]} rotation={[0, 0, trapSnap]}>
            <B m={m.steel} p={[0.25, 0.02, 0]} s={[0.55, 0.03, 0.56]} />
          </group>
        </group>
      )}
      <GarryMascot m={m} p={[44.95, 0, -49.95]} ry={-0.35} rt={rt} style="detective" />

      {/* ZONE 4 (`x = 66`): CCPA 2023 Legal Consumer Court Studio */}
      <RoomShell p={[66, 0, -50]} w={14} h={5.3} d={8.0} wallCol="#f4ebd8" floor="wood" night={false} />
      <ParallaxWindow p={[63.4, 2.35, -53.8]} w={2.6} h={1.85} night={false} />
      <B m={m.walnut} p={[66.0, 0.46, -51.25]} s={[2.5, 0.92, 1.05]} />
      <GlbProp model="models/pottedPlant.glb" p={[67.6, 0, -52.0]} targetHeight={1.1} />

      <group position={[66.0, 1.56, -51.2]}>
        <B m={m.darkIron} p={[0, 0, 0]} s={[2.4, 1.32, 0.08]} />
        <Q m={m.ccpaSign} p={[0, 0, 0.05]} s={[2.24, 1.18]} />
      </group>

      {/* Fake Red Clock Shattered by Judge's Wooden Gavel! */}
      <group position={[66.0, 1.02, -50.95]}>
        {!clockCracked ? (
          <mesh geometry={torG} material={m.redGlow} scale={[0.22, 0.22, 0.25]} />
        ) : (
          <group>
            <B m={m.redGlow} p={[-0.22, 0.08, 0]} s={[0.14, 0.14, 0.06]} r={[0.4, 0.5, 0.6]} />
            <B m={m.redGlow} p={[0.24, 0.12, 0]} s={[0.14, 0.14, 0.06]} r={[-0.5, 0.3, -0.4]} />
          </group>
        )}
        <group position={[0.45, 0.18, 0.08]} rotation={[0, 0, gavelAngle]}>
          <C m={m.oak} p={[-0.35, 0, 0]} s={[0.035, 0.7, 0.035]} r={[0, 0, Math.PI / 2]} />
          <C m={m.walnut} p={[-0.65, 0, 0]} s={[0.11, 0.24, 0.11]} />
        </group>
      </group>
      <GarryMascot m={m} p={[66.7, 0, -49.8]} ry={-0.42} rt={rt} style="judge" />
    </group>
  );
};

export const SetAfter: React.FC<{d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: THREE.Vector3[]; tod: Tod}> = () => null;

export const Overlay: React.FC<{f: number; rt: number; width: number; height: number}> = ({f, width}) => {
  const sh = shotAt(f);
  const k = width / 1080;

  let badge = '• DARK PATTERN EXPOSED';
  let statLbl = 'SCARCITY SCAM';
  let statVal = 'ONLY 1 ROOM: 00:08';
  let statCol = '#ff5b4d';

  if (sh.name === 'chintu_upi_pay') {
    badge = '• PANIC BUY TRAP';
    statLbl = 'NO COMPARE!';
    statVal = '₹5,000 PAID ✓';
    statCol = '#ff5b4d';
  } else if (sh.name === 'garry_incognito_open' || sh.name === 'timer_resets_five_min') {
    badge = '• INCOGNITO CHECK';
    statLbl = '00:00 EXPIRED?';
    statVal = 'RESET -> 05:00!';
    statCol = '#38bdf8';
  } else if (sh.name === 'one_to_nine_rooms') {
    badge = '• FAKE SCARCITY';
    statLbl = '1 ROOM LEFT?';
    statVal = '9 ROOMS OPEN!';
    statCol = '#55ff88';
  } else if (sh.name === 'false_urgency_board') {
    badge = '• TERM TO KNOW';
    statLbl = 'UX DARK PATTERN';
    statVal = 'FALSE URGENCY';
    statCol = '#ffd24d';
  } else if (sh.name === 'brain_hijack_scam') {
    badge = '• BRAIN HIJACK';
    statLbl = 'RED TIMER =';
    statVal = 'PRICE COMPARE OFF';
    statCol = '#ff5b4d';
  } else if (sh.name === 'ccpa_illegal_shock') {
    badge = '• CCPA GUIDELINES';
    statLbl = 'INDIA LAW (2023)';
    statVal = 'ILLEGAL TRAP!';
    statCol = '#ffd24d';
  } else if (sh.name === 'incognito_reload_rule') {
    badge = '• 2-STEP HACK';
    statLbl = 'BEFORE PAYING';
    statVal = 'INCOGNITO + RELOAD';
    statCol = '#55ff88';
  } else if (sh.name === 'trap_mousetrap') {
    badge = '• DEAL OR TRAP?';
    statLbl = 'RESET = SCAM';
    statVal = 'DO NOT BUY!';
    statCol = '#ff5b4d';
  } else if (sh.name === 'loop_closer') {
    badge = '• SAVE & SHARE';
    statLbl = 'TAG THAT FRIEND';
    statVal = 'LOOP TRAP CHECK';
    statCol = '#52e6ff';
  }

  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', fontFamily: '"Archivo Black", sans-serif'}}>
      <div style={{position: 'absolute', top: 54 * k, left: 42 * k, background: 'rgba(14,18,28,0.84)', border: `2px solid rgba(255,255,255,0.22)`, borderRadius: 20 * k, padding: `${10 * k}px ${22 * k}px`, color: '#f8fafc', fontSize: 22 * k, letterSpacing: 1.2 * k}}>
        {badge}
      </div>
      <div style={{position: 'absolute', top: 46 * k, right: 42 * k, background: 'rgba(14,18,28,0.88)', border: `2px solid ${statCol}`, borderRadius: 16 * k, padding: `${8 * k}px ${20 * k}px`, textAlign: 'right'}}>
        <div style={{color: '#cbd5e1', fontSize: 16 * k, letterSpacing: 1.2 * k}}>{statLbl}</div>
        <div style={{color: statCol, fontSize: 27 * k, lineHeight: 1.1}}>{statVal}</div>
      </div>
      <div style={{position: 'absolute', bottom: 38 * k, left: 0, right: 0, textAlign: 'center', color: 'rgba(255,255,255,0.62)', fontSize: 20 * k, letterSpacing: 2.5 * k}}>
        @GARRYDOXX
      </div>
    </div>
  );
};
