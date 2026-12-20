import assert from 'node:assert/strict';
import test from 'node:test';
import {
  actEnvelope,
  criticallyDampedKernel,
  criticallyDampedPose,
  deterministicBlink,
  clampHeadTilt,
  validateNoScalePop,
} from '../lib/lookmotion.js';
import {
  checkCameraClearance,
  checkActorBoundsClearance,
  getLightEnvelope,
} from '../lib/audit_probes.js';
import { readFileSync } from 'node:fs';

test('actEnvelope moves backward in wind-up and settles at 1.0 with zero overshoot', () => {
  assert.equal(actEnvelope(10, 20, 8, 5, 10), 0);
  const wind = actEnvelope(16, 20, 8, 5, 10);
  assert.ok(wind < 0, `expected negative anticipation, got ${wind}`);
  const mid = actEnvelope(23, 20, 8, 5, 10);
  assert.ok(mid > 0 && mid < 1, `expected active move in (0,1), got ${mid}`);
  for (let f = 25; f <= 35; f++) {
    assert.equal(actEnvelope(f, 20, 8, 5, 10), 1);
  }
});

test('criticallyDampedPose has zero overshoot and preserves discrete enums', () => {
  const ker = criticallyDampedKernel(1.1, 26);
  const sum = ker.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-6);

  const sample = (f) => ({
    r: f < 20 ? [0, 0] : [100, -40],
    tilt: f < 20 ? 0 : 0.2,
    expr: f < 20 ? 'Neutral' : 'Shock',
  });
  for (let f = 20; f <= 45; f++) {
    const out = criticallyDampedPose(sample, f, ['r', 'tilt']);
    assert.ok(out.r[0] >= 0 && out.r[0] <= 100.0001, `overshoot at ${f}: ${out.r[0]}`);
    assert.ok(out.tilt >= 0 && out.tilt <= 0.20001, `tilt overshoot at ${f}: ${out.tilt}`);
    assert.equal(out.expr, 'Shock');
  }
});

test('deterministicBlink, clampHeadTilt, and validateNoScalePop', () => {
  const seqA = Array.from({ length: 300 }, (_, f) => deterministicBlink('C033', f, true));
  const seqB = Array.from({ length: 300 }, (_, f) => deterministicBlink('C033', f, true));
  assert.deepEqual(seqA, seqB);
  assert.ok(seqA.includes('line'));

  assert.equal(clampHeadTilt(0.3, true), 0.06);
  assert.equal(clampHeadTilt(-0.5, false), -0.4);

  const cleanScales = Array(30).fill(1.0);
  assert.equal(validateNoScalePop(cleanScales, [15]).clean, true);
  const popScales = [...cleanScales];
  popScales[16] = 1.22;
  assert.equal(validateNoScalePop(popScales, [15]).clean, false);
});

test('checkCameraClearance and checkActorBoundsClearance fail closed on collisions', () => {
  const obs = (x, y, z) => x > 1.0 && y < 2.0;
  const cleanCam = checkCameraClearance((f) => [0.5, 1.2, 2.0 - f * 0.01], obs, 20);
  assert.equal(cleanCam.clean, true);

  // Camera passes 0.96 -> +0.06 probe reaches 1.02 > 1.0 (wall hit!)
  const hitCam = checkCameraClearance((f) => [0.96, 1.2, 1.0], obs, 5);
  assert.equal(hitCam.clean, false);
  assert.equal(hitCam.hitCount, 5);

  const floor = () => 0;
  const goodActors = () => [{ id: 'C033', pos: [0.2, 0, 0], yaw: 0 }];
  assert.equal(checkActorBoundsClearance(goodActors, floor, obs, 5).clean, true);

  const floatingActors = () => [{ id: 'C033', pos: [0.2, 0.08, 0], yaw: 0 }];
  assert.equal(checkActorBoundsClearance(floatingActors, floor, obs, 5).clean, false);
});

test('getLightEnvelope and ink2-index re-exports work cleanly', () => {
  const day = getLightEnvelope('Midday');
  assert.equal(day.rimStrength, 0);
  assert.equal(day.qaMood, 'bright');

  const warm = getLightEnvelope('Indoor warm');
  assert.equal(warm.violetShadowHex, '#1A0E38');
  assert.equal(warm.qaMood, 'interior');

  for (const idxPath of ['lib/index.js', 'lib/ink2-index.js']) {
    const src = readFileSync(new URL(`../${idxPath}`, import.meta.url), 'utf8');
    assert.match(src, /export \* from '\.\/lookmotion\.js';/);
    assert.match(src, /export \* from '\.\/audit_probes\.js';/);
    assert.match(src, /export \* from '\.\/nature\.js';/);
    assert.match(src, /export \* from '\.\/lightkit\.js';/);
    assert.match(src, /export \* from '\.\/depth_audit\.js';/);
  }
});
