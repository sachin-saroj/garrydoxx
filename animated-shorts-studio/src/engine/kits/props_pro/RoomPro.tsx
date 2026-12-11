// High-detail logical environments & story props kit (architectural trim, parallax windows, functional desks, checkout rigs).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {patchToon} from '../../look/premium';
import {drawWood, drawTiles} from '../../look/draw';
import type {V3} from '../../core/clock';

const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
const cone = new THREE.CylinderGeometry(0.28, 1, 1, 18, 1, true);
const plane = new THREE.PlaneGeometry(1, 1);

const T = (o: THREE.MeshToonMaterialParameters, gloss = 0) => patchToon(lookToon(o, gloss), gloss);

function cvTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeRoomMats(wallHex: string, floorTone: 'wood' | 'tile') {
  const wallTex = cvTex(512, 512, (g) => {
    g.fillStyle = wallHex;
    g.fillRect(0, 0, 512, 512);
    // Subtle plaster variation + wainscoting panel molding
    g.fillStyle = 'rgba(255,255,255,0.03)';
    for (let i = 0; i < 120; i++) {
      const x = (i * 73) % 512, y = (i * 137) % 512;
      g.fillRect(x, y, 22, 8);
    }
    g.fillStyle = 'rgba(0,0,0,0.08)';
    g.fillRect(0, 326, 512, 186);
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.fillRect(0, 320, 512, 10);
    g.strokeStyle = 'rgba(0,0,0,0.12)';
    g.lineWidth = 4;
    for (let x = 22; x < 512; x += 128) g.strokeRect(x, 348, 88, 128);
  });
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
  wallTex.repeat.set(4, 1);

  const floorTex = floorTone === 'wood' ? drawWood('#9e6d43', {planks: 6, seed: 11}) : drawTiles();
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(6, 5);

  const laptopTex = cvTex(512, 320, (g) => {
    g.fillStyle = '#0f172a';
    g.fillRect(0, 0, 512, 320);
    g.fillStyle = '#1e293b';
    g.fillRect(14, 14, 484, 34);
    g.fillStyle = '#ef4444';
    g.fillRect(24, 24, 14, 14);
    g.fillStyle = '#f59e0b';
    g.fillRect(46, 24, 14, 14);
    g.fillStyle = '#22c55e';
    g.fillRect(68, 24, 14, 14);
    g.fillStyle = '#38bdf8';
    g.fillRect(24, 72, 210, 120);
    g.fillStyle = '#1e293b';
    g.fillRect(250, 72, 238, 220);
    g.fillStyle = '#22c55e';
    g.fillRect(24, 212, 210, 78);
  });

  const posterTex = cvTex(256, 340, (g) => {
    g.fillStyle = '#fef3c7';
    g.fillRect(0, 0, 256, 340);
    g.strokeStyle = '#1f2937';
    g.lineWidth = 14;
    g.strokeRect(7, 7, 242, 326);
    g.fillStyle = '#e07a5f';
    g.beginPath();
    g.arc(128, 138, 62, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1e3a5f';
    g.beginPath();
    g.moveTo(42, 260);
    g.lineTo(128, 140);
    g.lineTo(214, 260);
    g.closePath();
    g.fill();
    g.fillStyle = '#1f2937';
    g.fillRect(48, 282, 160, 12);
  });

  return {
    wall: T({map: wallTex}),
    floor: T({map: floorTex}, floorTone === 'tile' ? 0.25 : 0.15),
    trim: T({color: '#f3ede0'}, 0.1),
    oak: T({map: drawWood('#8a5a32', {planks: 3, seed: 4})}, 0.2),
    darkSteel: T({color: '#232a36'}, 0.45),
    chrome: T({color: '#cbd5e1'}, 0.7),
    plasticDark: T({color: '#1e2430'}, 0.25),
    fabric: T({color: '#334155'}),
    mug: T({color: '#f8fafc'}, 0.45),
    coffee: T({color: '#3f2213'}, 0.3),
    bookA: T({color: '#b91c1c'}),
    bookB: T({color: '#1d4ed8'}),
    bookC: T({color: '#d97706'}),
    plant: T({color: '#2e7d4f'}, 0.15),
    lampShade: T({color: '#e09f3e', side: THREE.DoubleSide}),
    lampGlow: new THREE.MeshBasicMaterial({color: '#fff1c2'}),
    skyDay: new THREE.MeshBasicMaterial({color: '#7cc4fa'}),
    skyNight: new THREE.MeshBasicMaterial({color: '#172554'}),
    citySil: T({color: '#2c3d5e'}),
    laptopUI: new THREE.MeshBasicMaterial({map: laptopTex}),
    poster: T({map: posterTex}),
    rug: T({color: '#475569'}),
    rugBorder: T({color: '#cbd5e1'}),
  };
}

const B: React.FC<{g?: THREE.BufferGeometry; m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean}> = ({
  g = box,
  m,
  p,
  s,
  r,
  sh = true,
}) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;

/** Architectural room backdrop with wainscoting, baseboards, crown molding, outlet/switch plates, poster & AC vent. */
export const RoomShell: React.FC<{
  p: V3;
  w?: number;
  h?: number;
  d?: number;
  wallCol?: string;
  floor?: 'wood' | 'tile';
  night?: boolean;
}> = ({p, w = 11, h = 4.6, d = 6.5, wallCol = '#476b78', floor = 'wood', night = false}) => {
  const m = useMemo(() => makeRoomMats(wallCol, floor), [wallCol, floor]);
  return (
    <group position={p}>
      {/* Floor + subtle rug */}
      <B m={m.floor} p={[0, -0.02, 0]} s={[w, 0.04, d]} sh={false} />
      <B m={m.rugBorder} p={[0, 0.005, 0.45]} s={[3.7, 0.012, 2.3]} sh={false} />
      <B m={m.rug} p={[0, 0.011, 0.45]} s={[3.45, 0.012, 2.05]} sh={false} />
      {/* Back wall + baseboard + crown molding */}
      <B m={m.wall} p={[0, h / 2, -d / 2]} s={[w, h, 0.12]} sh={false} />
      <B m={m.trim} p={[0, 0.08, -d / 2 + 0.07]} s={[w, 0.16, 0.04]} sh={false} />
      <B m={m.trim} p={[0, h - 0.07, -d / 2 + 0.07]} s={[w, 0.14, 0.06]} sh={false} />
      {/* Framed wall art left + AC vent upper right + power outlet low wall */}
      <B m={m.darkSteel} p={[-2.25, 2.05, -d / 2 + 0.08]} s={[0.84, 1.08, 0.04]} />
      <B g={plane} m={m.poster} p={[-2.25, 2.05, -d / 2 + 0.105]} s={[0.74, 0.98, 1]} sh={false} />
      <B m={m.chrome} p={[2.1, 3.05, -d / 2 + 0.08]} s={[0.92, 0.24, 0.08]} />
      <B m={m.darkSteel} p={[2.1, 2.98, -d / 2 + 0.125]} s={[0.8, 0.025, 0.01]} sh={false} />
      {/* Wall power outlet & switch plate */}
      <B m={m.trim} p={[1.18, 0.36, -d / 2 + 0.07]} s={[0.16, 0.11, 0.025]} sh={false} />
      <B m={m.darkSteel} p={[1.14, 0.36, -d / 2 + 0.085]} s={[0.022, 0.032, 0.01]} sh={false} />
      <B m={m.darkSteel} p={[1.22, 0.36, -d / 2 + 0.085]} s={[0.022, 0.032, 0.01]} sh={false} />
      {/* Pendant ceiling lamp */}
      <B g={cyl} m={m.darkSteel} p={[0, h - 0.65, -0.3]} s={[0.018, 1.3, 0.018]} sh={false} />
      <B g={cone} m={m.lampShade} p={[0, h - 1.32, -0.3]} s={[0.56, 0.24, 0.56]} />
      <B g={cyl} m={m.lampGlow} p={[0, h - 1.42, -0.3]} s={[0.16, 0.04, 0.16]} sh={false} />
      {night && <pointLight position={[0, h - 1.55, -0.1]} intensity={3.2} distance={7.5} decay={1.5} color="#ffd89c" />}
    </group>
  );
};

/** Deep-sill architectural window showing exterior sky gradient + city skyline buildings + curtains. */
export const ParallaxWindow: React.FC<{p: V3; w?: number; h?: number; night?: boolean}> = ({p, w = 1.9, h = 1.55, night = false}) => {
  const m = useMemo(() => makeRoomMats('#476b78', 'wood'), []);
  const blds: [number, number, number][] = [[-0.56, 0.36, 0.72], [-0.14, 0.3, 0.98], [0.24, 0.32, 0.65], [0.58, 0.3, 0.86]];
  return (
    <group position={p}>
      {/* Sky backdrop + distant skyline sit proud of wall surface so walls never occlude the exterior view */}
      <B g={plane} m={night ? m.skyNight : m.skyDay} p={[0, 0, 0.025]} s={[w, h, 1]} sh={false} />
      {blds.map(([bx, bw, bh], i) => (
        <B key={i} g={plane} m={m.citySil} p={[bx, -h / 2 + bh / 2, 0.036]} s={[bw, bh, 1]} sh={false} />
      ))}
      {/* Frame, deep sill & mullions */}
      <B m={m.trim} p={[0, h / 2 + 0.05, 0.07]} s={[w + 0.2, 0.1, 0.12]} />
      <B m={m.trim} p={[0, -h / 2 - 0.05, 0.11]} s={[w + 0.28, 0.08, 0.2]} />
      <B m={m.trim} p={[-w / 2 - 0.05, 0, 0.07]} s={[0.1, h, 0.12]} />
      <B m={m.trim} p={[w / 2 + 0.05, 0, 0.07]} s={[0.1, h, 0.12]} />
      <B m={m.trim} p={[0, 0, 0.06]} s={[0.045, h, 0.04]} />
      <B m={m.trim} p={[0, 0.05, 0.06]} s={[w, 0.045, 0.04]} />
      {/* Draped side curtains */}
      <B m={m.fabric} p={[-w / 2 + 0.12, 0, 0.14]} s={[0.26, h + 0.12, 0.06]} />
      <B m={m.fabric} p={[w / 2 - 0.12, 0, 0.14]} s={[0.26, h + 0.12, 0.06]} />
    </group>
  );
};

/** Functional realistic desk cluster: bevelled wood top, steel frame, laptop, mouse + cable, mug, books, desk lamp, swivel chair. */
export const ProDesk: React.FC<{p: V3; ry?: number; chairBehind?: boolean; customScreen?: THREE.Material}> = ({
  p,
  ry = 0,
  chairBehind = true,
  customScreen,
}) => {
  const m = useMemo(() => makeRoomMats('#476b78', 'wood'), []);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {/* Desk tabletop + steel legs + under-crossbar */}
      <B m={m.oak} p={[0, 0.74, 0]} s={[1.65, 0.055, 0.78]} />
      {[[-0.76, -0.32], [0.76, -0.32], [-0.76, 0.32], [0.76, 0.32]].map(([lx, lz], i) => (
        <B key={i} m={m.darkSteel} p={[lx, 0.36, lz]} s={[0.05, 0.72, 0.05]} />
      ))}
      <B m={m.darkSteel} p={[0, 0.22, -0.32]} s={[1.52, 0.04, 0.04]} />
      {/* Open laptop + glowing screen */}
      <B m={m.darkSteel} p={[-0.08, 0.78, 0.05]} s={[0.46, 0.02, 0.32]} />
      <B m={m.darkSteel} p={[-0.08, 0.93, -0.11]} s={[0.46, 0.3, 0.018]} r={[-0.18, 0, 0]} />
      <B g={plane} m={customScreen ?? m.laptopUI} p={[-0.08, 0.93, -0.098]} s={[0.42, 0.26, 1]} r={[-0.18, 0, 0]} sh={false} />
      {/* Mouse + cable dropping cleanly to rear outlet */}
      <B m={m.plasticDark} p={[0.26, 0.78, 0.08]} s={[0.07, 0.025, 0.11]} />
      <B m={m.darkSteel} p={[0.26, 0.77, -0.14]} s={[0.012, 0.01, 0.36]} sh={false} />
      <B m={m.darkSteel} p={[0.26, 0.45, -0.34]} s={[0.014, 0.62, 0.014]} sh={false} />
      {/* Coffee mug on wooden coaster */}
      <B g={cyl} m={m.oak} p={[-0.52, 0.773, 0.16]} s={[0.11, 0.01, 0.11]} />
      <B g={cyl} m={m.mug} p={[-0.52, 0.825, 0.16]} s={[0.085, 0.095, 0.085]} />
      <B g={cyl} m={m.coffee} p={[-0.52, 0.87, 0.16]} s={[0.072, 0.01, 0.072]} sh={false} />
      {/* Book stack + pencil holder */}
      <B m={m.bookA} p={[0.56, 0.79, -0.16]} s={[0.26, 0.04, 0.2]} />
      <B m={m.bookB} p={[0.55, 0.83, -0.15]} s={[0.24, 0.036, 0.19]} r={[0, 0.14, 0]} />
      <B g={cyl} m={m.chrome} p={[0.64, 0.82, 0.15]} s={[0.08, 0.11, 0.08]} />
      {/* Articulated desk lamp */}
      <B g={cyl} m={m.darkSteel} p={[-0.64, 0.78, -0.22]} s={[0.16, 0.025, 0.16]} />
      <B m={m.darkSteel} p={[-0.66, 0.96, -0.22]} s={[0.025, 0.36, 0.025]} r={[0, 0, -0.25]} />
      <B m={m.darkSteel} p={[-0.56, 1.15, -0.2]} s={[0.025, 0.26, 0.025]} r={[0, 0, -0.95]} />
      <B g={cone} m={m.lampShade} p={[-0.45, 1.14, -0.19]} s={[0.18, 0.12, 0.18]} r={[0, 0, 0.5]} />
      {/* Optional swivel office chair behind desk */}
      {chairBehind && (
        <group position={[0, 0, -0.58]}>
          <B g={cyl} m={m.chrome} p={[0, 0.24, 0]} s={[0.055, 0.44, 0.055]} />
          <B m={m.chrome} p={[0, 0.04, 0]} s={[0.48, 0.04, 0.05]} />
          <B m={m.chrome} p={[0, 0.04, 0]} s={[0.05, 0.04, 0.48]} />
          <B m={m.fabric} p={[0, 0.48, 0]} s={[0.48, 0.07, 0.46]} />
          <B m={m.darkSteel} p={[0, 0.68, -0.23]} s={[0.07, 0.42, 0.035]} />
          <B m={m.fabric} p={[0, 0.88, -0.21]} s={[0.44, 0.44, 0.06]} />
        </group>
      )}
    </group>
  );
};
