import * as T from '../vendor/three.module.js';
import { makePBRMaterial, makeCanvasTex } from './pbr_textures.js';
import { getStainlessMaterial } from './hero_food.js';

function makeRoundedBoxGeo(w, h, d, r = 0.008) {
  const s = new T.Shape();
  const hw = w / 2 - r, hh = h / 2 - r;
  s.moveTo(-hw, -h / 2);
  s.lineTo(hw, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -hh);
  s.lineTo(w / 2, hh);
  s.quadraticCurveTo(w / 2, h / 2, hw, h / 2);
  s.lineTo(-hw, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, hh);
  s.lineTo(-w / 2, -hh);
  s.quadraticCurveTo(-w / 2, -h / 2, -hw, -h / 2);
  const geo = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.0014, bevelSize: 0.0014, bevelSegments: 2 });
  geo.center();
  return geo;
}

// 1. Walnut Clipboard + Textured Fictional Agreement Sheet (`Vendor ke mutabiq`)
export function buildAgreementClipboard(walnutSet) {
  const grp = new T.Group();
  const woodMat = makePBRMaterial(walnutSet, { color: 0xa67346, roughness: 0.62 });
  const chromeMat = getStainlessMaterial({ roughness: 0.22, metalness: 0.92 });

  // Beveled hardwood clipboard backing
  const board = new T.Mesh(makeRoundedBoxGeo(0.24, 0.33, 0.008, 0.012), woodMat);
  board.castShadow = board.receiveShadow = true;
  grp.add(board);

  // Metallic spring clip assembly at top
  const clipBase = new T.Mesh(new T.BoxGeometry(0.11, 0.036, 0.010), chromeMat);
  clipBase.position.set(0, 0.145, 0.007);
  clipBase.castShadow = true;
  const clipBar = new T.Mesh(new T.CylinderGeometry(0.005, 0.005, 0.105, 16), chromeMat);
  clipBar.rotation.z = Math.PI / 2;
  clipBar.position.set(0, 0.130, 0.014);
  const clipLoop = new T.Mesh(new T.TorusGeometry(0.016, 0.0032, 8, 20, Math.PI), chromeMat);
  clipLoop.position.set(0, 0.165, 0.008);
  grp.add(clipBase, clipBar, clipLoop);

  // Dynamic agreement paper texture (supports live signature progress `sigU`)
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 680;
  const g = canvas.getContext('2d');
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;

  function redrawPaper(sigU = 1) {
    g.fillStyle = '#fbf4df';
    g.fillRect(0, 0, 512, 680);
    // Green illustrative header band (fictional graphic, not a legal stamp)
    g.fillStyle = '#1f6e52';
    g.fillRect(28, 30, 456, 72);
    g.strokeStyle = '#d4a644';
    g.lineWidth = 4;
    g.strokeRect(34, 36, 444, 60);
    g.fillStyle = '#fff8df';
    g.textAlign = 'center';
    g.font = 'bold 24px Georgia, serif';
    g.fillText('ILLUSTRATIVE AGREEMENT', 256, 63);
    g.font = 'bold 17px Arial';
    g.fillStyle = '#ffe599';
    g.fillText('LIFETIME PANI PURI PASS — ₹99,000', 256, 87);

    // Body clauses (readable lines)
    g.fillStyle = '#2b2420';
    g.textAlign = 'left';
    g.font = 'bold 18px Arial';
    g.fillText('Plan: Unlimited Pani Puri (1 Holder)', 42, 148);
    g.font = '16px Arial';
    for (let i = 0; i < 6; i++) {
      g.fillStyle = '#b9ad97';
      g.fillRect(42, 185 + i * 38, i === 5 ? 290 : 420, 4);
    }

    // Discreet factual attribution per storyboard
    g.fillStyle = '#6f655a';
    g.font = 'italic bold 16px Arial';
    g.fillText('Vendor ke mutabiq (Illustrative)', 42, 446);

    // Signature box & round stall stamp
    g.strokeStyle = '#332b24';
    g.lineWidth = 2.5;
    g.strokeRect(42, 488, 260, 120);
    g.fillStyle = '#5c5248';
    g.font = 'bold 15px Arial';
    g.fillText('CUSTOMER SIGN:', 54, 512);

    // Ink signature stroke driven by `sigU`
    const pts = [
      [74, 566], [96, 540], [112, 574], [138, 538], [164, 568], [198, 550], [238, 560], [276, 548],
    ];
    if (sigU > 0.02) {
      g.strokeStyle = '#18378f';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      const maxIdx = sigU * (pts.length - 1);
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i <= Math.floor(maxIdx); i++) g.lineTo(pts[i][0], pts[i][1]);
      const frac = maxIdx - Math.floor(maxIdx);
      const nextI = Math.min(pts.length - 1, Math.floor(maxIdx) + 1);
      const curI = Math.floor(maxIdx);
      g.lineTo(pts[curI][0] + (pts[nextI][0] - pts[curI][0]) * frac, pts[curI][1] + (pts[nextI][1] - pts[curI][1]) * frac);
      g.stroke();
    }

    // Paid stamp seal
    if (sigU > 0.72) {
      g.save();
      g.translate(392, 548);
      g.rotate(-0.18);
      g.strokeStyle = '#b42b2b';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(0, 0, 52, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = '#b42b2b';
      g.textAlign = 'center';
      g.font = 'bold 18px Arial';
      g.fillText('SIGNED', 0, -4);
      g.font = 'bold 15px Arial';
      g.fillText('₹99,000', 0, 18);
      g.restore();
    }
    tex.needsUpdate = true;
  }
  redrawPaper(1);

  // Stacked sheet pack (gives genuine edge thickness!)
  const sheetPack = new T.Mesh(
    new T.BoxGeometry(0.205, 0.275, 0.004),
    [
      new T.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.9 }),
      new T.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.9 }),
      new T.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.9 }),
      new T.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.9 }),
      new T.MeshStandardMaterial({ map: tex, roughness: 0.86 }),
      new T.MeshStandardMaterial({ color: 0xebe2cb, roughness: 0.9 }),
    ],
  );
  sheetPack.position.set(0, -0.012, 0.007);
  sheetPack.receiveShadow = true;
  grp.add(sheetPack);

  return { grp, redrawPaper };
}

// 2. Grip-compatible Ballpoint Pen (round socket cylinder along local +Y)
export function buildBallpointPen() {
  const grp = new T.Group();
  const bodyMat = new T.MeshStandardMaterial({ color: 0x1e4c9a, roughness: 0.35, metalness: 0.25 });
  const steelMat = getStainlessMaterial({ roughness: 0.2, metalness: 0.9 });

  const barrel = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.115, 20), bodyMat);
  barrel.name = 'penGrip';
  barrel.castShadow = true;
  const coneTip = new T.Mesh(new T.ConeGeometry(0.011, 0.030, 18), steelMat);
  coneTip.position.y = -0.072;
  coneTip.rotation.x = Math.PI;
  const cap = new T.Mesh(new T.CylinderGeometry(0.0125, 0.0125, 0.025, 18), steelMat);
  cap.position.y = 0.068;
  const clip = new T.Mesh(new T.BoxGeometry(0.004, 0.042, 0.004), steelMat);
  clip.position.set(0.013, 0.045, 0);
  grp.add(barrel, coneTip, cap, clip);
  return { grp, socket: barrel };
}

// 3. Laminated Gold Lifetime Pass Card (`pinch` grip compatible static unit-scale solid)
export function buildLifetimePassCard() {
  const grp = new T.Group();
  const tex = makeCanvasTex(512, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#f3ca52');
    gr.addColorStop(0.5, '#ffe894');
    gr.addColorStop(1, '#cf9422');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#40260d';
    g.lineWidth = 10;
    g.strokeRect(12, 12, w - 24, h - 24);
    g.fillStyle = '#24140a';
    g.fillRect(28, 30, w - 56, 62);
    g.fillStyle = '#ffe175';
    g.textAlign = 'center';
    g.font = '900 28px Arial Black, Arial';
    g.fillText('LIFETIME PANI PURI PASS', w / 2, 70);
    g.fillStyle = '#2b190c';
    g.font = '900 62px Arial Black, Arial';
    g.fillText('₹99,000', w / 2, 178);
    g.font = 'bold 22px Arial';
    g.fillText('VIP HOLDER • NAGPUR SPECIAL', w / 2, 232);
    g.fillStyle = '#4f3314';
    g.font = 'bold 16px Arial';
    g.fillText('ILLUSTRATIVE PASS CARD', w / 2, 274);
  });

  const cardGeo = makeRoundedBoxGeo(0.088, 0.056, 0.005, 0.005);
  const edgeMat = new T.MeshStandardMaterial({ color: 0xe3b43c, metalness: 0.72, roughness: 0.25 });
  const faceMat = new T.MeshPhysicalMaterial({ map: tex, metalness: 0.35, roughness: 0.22, clearcoat: 1.0, clearcoatRoughness: 0.1 });
  const socket = new T.Mesh(cardGeo, edgeMat);
  socket.castShadow = true;
  const frontPlane = new T.Mesh(new T.PlaneGeometry(0.082, 0.050), faceMat);
  frontPlane.position.z = 0.0042;
  const backPlane = new T.Mesh(new T.PlaneGeometry(0.082, 0.050), faceMat);
  backPlane.rotation.y = Math.PI;
  backPlane.position.z = -0.0042;
  grp.add(socket, frontPlane, backPlane);
  return { grp, socket };
}

// 4. Beveled Smartphone with Live Switchable UI (`camera` / `upi` / `qr`)
export function buildSmartphone() {
  const grp = new T.Group();
  const bodyGeo = makeRoundedBoxGeo(0.074, 0.152, 0.0085, 0.009);
  const bodyMat = new T.MeshStandardMaterial({ color: 0x1b2029, metalness: 0.78, roughness: 0.28 });
  const socket = new T.Mesh(bodyGeo, bodyMat);
  socket.castShadow = true;
  grp.add(socket);

  // Side volume & power buttons + rear camera island
  for (const [bx, by, bh] of [[0.0385, 0.022, 0.014], [-0.0385, 0.028, 0.014], [-0.0385, 0.006, 0.014]]) {
    const btn = new T.Mesh(new T.BoxGeometry(0.0025, bh, 0.003), bodyMat);
    btn.position.set(bx, by, 0);
    grp.add(btn);
  }
  const camBump = new T.Mesh(makeRoundedBoxGeo(0.026, 0.030, 0.0025, 0.004), bodyMat);
  camBump.position.set(-0.018, 0.050, -0.006);
  grp.add(camBump);
  for (const cy of [0.057, 0.043]) {
    const lens = new T.Mesh(new T.CylinderGeometry(0.005, 0.005, 0.002, 16), new T.MeshStandardMaterial({ color: 0x091322, metalness: 0.9, roughness: 0.08 }));
    lens.rotation.x = Math.PI / 2;
    lens.position.set(-0.022, cy, -0.0075);
    grp.add(lens);
  }

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const g = canvas.getContext('2d');
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;

  function setScreen(mode = 'upi') {
    if (mode === 'upi') {
      g.fillStyle = '#0f1b2b';
      g.fillRect(0, 0, 512, 1024);
      g.fillStyle = '#149a68';
      g.fillRect(28, 120, 456, 360);
      g.fillStyle = '#ffffff';
      g.textAlign = 'center';
      g.font = 'bold 34px Arial';
      g.fillText('PAYMENT CONFIRMED', 256, 200);
      g.font = '900 78px Arial Black, Arial';
      g.fillStyle = '#ffe568';
      g.fillText('₹99,000', 256, 315);
      g.fillStyle = '#dffcf0';
      g.font = 'bold 30px Arial';
      g.fillText('UPFRONT • 0% INTEREST', 256, 405);
      g.fillStyle = '#1b2b40';
      g.fillRect(28, 520, 456, 220);
      g.fillStyle = '#9bb5d1';
      g.font = 'bold 28px Arial';
      g.fillText('LIFETIME PASS HOLDER', 256, 610);
      g.fillStyle = '#ffffff';
      g.fillText('PAID TODAY -> SERVED OVER TIME', 256, 668);
    } else if (mode === 'camera') {
      g.fillStyle = '#121820';
      g.fillRect(0, 0, 512, 1024);
      // Illustrative cart viewfinder preview
      g.fillStyle = '#294866';
      g.fillRect(24, 140, 464, 660);
      g.fillStyle = '#e85838';
      g.fillRect(100, 260, 312, 120);
      g.fillStyle = '#ffe87c';
      g.textAlign = 'center';
      g.font = '900 44px Arial Black, Arial';
      g.fillText('₹99,000 PASS!', 256, 336);
      g.fillStyle = '#d89b44';
      g.fillRect(110, 430, 292, 220);
      // Camera REC reticle & button
      g.fillStyle = '#ef3636';
      g.beginPath();
      g.arc(72, 188, 14, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.font = 'bold 26px Arial';
      g.fillText('REC  00:14', 176, 197);
      g.strokeStyle = '#ffffff';
      g.lineWidth = 4;
      g.strokeRect(48, 220, 416, 520);
      g.fillStyle = '#ef3636';
      g.beginPath();
      g.arc(256, 910, 44, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillStyle = '#f6f8fb';
      g.fillRect(0, 0, 512, 1024);
      g.fillStyle = '#142234';
      g.textAlign = 'center';
      g.font = '900 46px Arial Black, Arial';
      g.fillText('SCAN & PAY ₹30', 256, 220);
      g.fillStyle = '#ffffff';
      g.fillRect(96, 290, 320, 320);
      g.strokeStyle = '#142234';
      g.lineWidth = 10;
      g.strokeRect(96, 290, 320, 320);
      g.fillStyle = '#142234';
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if ((r + c * 2) % 3 === 0 || (r < 3 && c < 3) || (r > 5 && c < 3) || (r < 3 && c > 5)) {
            g.fillRect(118 + c * 31, 312 + r * 31, 24, 24);
          }
        }
      }
    }
    tex.needsUpdate = true;
  }
  setScreen('upi');

  const screenMesh = new T.Mesh(
    new T.PlaneGeometry(0.066, 0.142),
    new T.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.42, roughness: 0.15 }),
  );
  screenMesh.position.z = 0.0059;
  grp.add(screenMesh);
  return { grp, socket, setScreen };
}

// 5. Spiral Desk Calendar (A-frame support + 14 twin wire rings + flipping pages 2026 -> 2035)
export function buildDeskCalendar(walnutSet) {
  const grp = new T.Group();
  const baseMat = makePBRMaterial(walnutSet, { color: 0x3b281c, roughness: 0.65 });
  const wireMat = getStainlessMaterial({ roughness: 0.25, metalness: 0.92 });

  // A-frame triangular prism stand
  const standL = new T.Mesh(new T.BoxGeometry(0.24, 0.18, 0.008), baseMat);
  standL.position.set(0, 0.088, 0.032);
  standL.rotation.x = -0.28;
  standL.castShadow = true;
  const standR = new T.Mesh(new T.BoxGeometry(0.24, 0.18, 0.008), baseMat);
  standR.position.set(0, 0.088, -0.032);
  standR.rotation.x = 0.28;
  standR.castShadow = true;
  const base = new T.Mesh(new T.BoxGeometry(0.245, 0.008, 0.12), baseMat);
  base.position.set(0, 0.004, 0);
  base.castShadow = base.receiveShadow = true;
  grp.add(standL, standR, base);

  // Twin-wire binding rings across top spine
  for (let i = 0; i < 12; i++) {
    const ring = new T.Mesh(new T.TorusGeometry(0.011, 0.0018, 8, 18), wireMat);
    ring.position.set(-0.095 + i * 0.0172, 0.175, 0);
    ring.rotation.y = Math.PI / 2;
    grp.add(ring);
  }

  // Stacked paper backing edge
  const paperEdge = new T.Mesh(
    new T.BoxGeometry(0.215, 0.145, 0.014),
    new T.MeshStandardMaterial({ color: 0xf4ecd6, roughness: 0.92 }),
  );
  paperEdge.position.set(0, 0.092, 0.044);
  paperEdge.rotation.x = -0.28;
  paperEdge.castShadow = true;
  grp.add(paperEdge);

  const pageCanvas = document.createElement('canvas');
  pageCanvas.width = 512;
  pageCanvas.height = 360;
  const pg = pageCanvas.getContext('2d');
  const pageTex = new T.CanvasTexture(pageCanvas);
  pageTex.colorSpace = T.SRGBColorSpace;

  function setYear(year = 2026, dayLabel = 'DAY 1', highlightNine = false) {
    pg.fillStyle = '#fff9ec';
    pg.fillRect(0, 0, 512, 360);
    pg.fillStyle = highlightNine ? '#b92622' : '#1b4e43';
    pg.fillRect(0, 0, 512, 86);
    pg.fillStyle = '#ffffff';
    pg.textAlign = 'center';
    pg.font = 'bold 34px Arial';
    pg.fillText(dayLabel, 256, 54);
    pg.fillStyle = '#1b1a1f';
    pg.font = '900 132px Arial Black, Arial';
    pg.fillText(String(year), 256, 224);
    pg.fillStyle = highlightNine ? '#b92622' : '#4a453f';
    pg.font = 'bold 24px Arial';
    pg.fillText(
      highlightNine ? '3,300 ÷ 365 ≈ 9 YEARS' : '1 plate daily at ₹30',
      256,
      292,
    );
    pg.fillStyle = '#6f675d';
    pg.font = '18px Arial';
    pg.fillText('Assumes constant price & daily visit', 256, 330);
    pageTex.needsUpdate = true;
  }
  setYear(2026, 'YEAR 0', false);

  const face = new T.Mesh(
    new T.PlaneGeometry(0.212, 0.142),
    new T.MeshStandardMaterial({ map: pageTex, roughness: 0.96, metalness: 0.0 }),
  );
  face.position.set(0, 0.092, 0.052);
  face.rotation.x = -0.28;
  grp.add(face);
  return { grp, setYear };
}

// 6. Stall Math Chalkboard (`₹99,000 ÷ ₹30 = 3,300 DAYS`)
export function buildCalcChalkboard(walnutSet) {
  const grp = new T.Group();
  const woodMat = makePBRMaterial(walnutSet, { color: 0x734526, roughness: 0.72 });
  const frame = new T.Mesh(makeRoundedBoxGeo(0.84, 0.56, 0.028, 0.012), woodMat);
  frame.castShadow = frame.receiveShadow = true;
  grp.add(frame);

  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const g = canvas.getContext('2d');
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;

  function drawStage(stage = 2) {
    g.fillStyle = '#1b3027';
    g.fillRect(0, 0, 768, 512);
    // Subtle chalk dust texture
    for (let i = 0; i < 180; i++) {
      g.fillStyle = 'rgba(255,255,255,0.025)';
      g.fillRect((i * 73) % 768, (i * 137) % 512, 24, 6);
    }
    g.strokeStyle = '#365848';
    g.lineWidth = 4;
    g.strokeRect(18, 18, 732, 476);

    g.textAlign = 'center';
    g.fillStyle = '#fff5cf';
    g.font = 'bold 46px Arial';
    g.fillText('₹99,000  ÷  ₹30 / PLATE', 384, 130);

    if (stage >= 1) {
      g.strokeStyle = '#ffd65a';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(150, 174);
      g.lineTo(618, 174);
      g.stroke();
      g.fillStyle = '#ffe159';
      g.font = '900 84px Arial Black, Arial';
      g.fillText('= 3,300 DAYS', 384, 282);
    }
    if (stage >= 2) {
      g.fillStyle = '#9ce6ba';
      g.font = '900 60px Arial Black, Arial';
      g.fillText('≈ 9 YEARS DAILY', 384, 392);
      g.fillStyle = '#c4d4cc';
      g.font = 'bold 24px Arial';
      g.fillText('(1 plate daily at ₹30 • constant prices)', 384, 452);
    }
    tex.needsUpdate = true;
  }
  drawStage(2);

  const slate = new T.Mesh(
    new T.PlaneGeometry(0.76, 0.48),
    new T.MeshStandardMaterial({ map: tex, roughness: 0.90 }),
  );
  slate.position.z = 0.016;
  grp.add(slate);
  return { grp, drawStage };
}

// 7. Bundled Rupee Cash Stack + Unbranded News Foam Microphone
export function buildCashBundle() {
  const grp = new T.Group();
  const noteMat = new T.MeshStandardMaterial({ color: 0xb78eb5, roughness: 0.78 });
  const bandMat = new T.MeshStandardMaterial({ color: 0xffe484, roughness: 0.6 });
  for (let i = 0; i < 4; i++) {
    const stack = new T.Mesh(new T.BoxGeometry(0.15, 0.018, 0.068), noteMat);
    stack.position.set(0, 0.009 + i * 0.018, 0);
    stack.rotation.y = (i - 1.5) * 0.04;
    stack.castShadow = true;
    const band = new T.Mesh(new T.BoxGeometry(0.028, 0.019, 0.070), bandMat);
    band.position.copy(stack.position);
    band.rotation.copy(stack.rotation);
    grp.add(stack, band);
  }
  return grp;
}

export function buildReporterMic() {
  const grp = new T.Group();
  const handle = new T.Mesh(
    new T.CylinderGeometry(0.013, 0.013, 0.16, 16),
    new T.MeshStandardMaterial({ color: 0x1c2028, roughness: 0.45, metalness: 0.3 }),
  );
  handle.castShadow = true;
  const flag = new T.Mesh(
    new T.BoxGeometry(0.056, 0.042, 0.056),
    new T.MeshStandardMaterial({ color: 0xe6452e, roughness: 0.55 }),
  );
  flag.position.y = 0.065;
  const foam = new T.Mesh(
    new T.SphereGeometry(0.029, 18, 14),
    new T.MeshStandardMaterial({ color: 0x22242a, roughness: 0.95 }),
  );
  foam.scale.set(1, 1.35, 1);
  foam.position.y = 0.115;
  grp.add(handle, flag, foam);
  return { grp, socket: handle };
}
