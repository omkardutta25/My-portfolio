import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSmoothGlowState,
  createTapRipple,
  stepRipples,
  stepSmoothGlow,
  stepTapGlows,
} from './touchFx';

test('createTapRipple creates soft concentric ripples and hover-like glow with no spark particles', () => {
  const tap = createTapRipple(180, 320);
  assert.equal(tap.ripples.length, 2);
  assert.ok(tap.ripples[0].maxRadius < tap.ripples[1].maxRadius);
  assert.ok(tap.ripples[0].alpha <= 0.5);
  assert.equal(tap.glow.x, 180);
  assert.equal(tap.glow.y, 320);
});

test('stepRipples expands smoothly and removes expired ripples', () => {
  const { ripples } = createTapRipple(100, 100);
  const mid = stepRipples(ripples, 0.25);
  assert.equal(mid.length, 2);
  assert.ok(mid[0].radius > ripples[0].radius);
  assert.ok(mid[0].alpha < ripples[0].alpha);

  const expired = stepRipples(mid, 1.2);
  assert.equal(expired.length, 0);
});

test('stepTapGlows blooms smoothly and fades cleanly', () => {
  const { glow } = createTapRipple(200, 200);
  const mid = stepTapGlows([glow], 0.2);
  assert.equal(mid.length, 1);
  assert.ok(mid[0].radius > glow.radius);

  const gone = stepTapGlows(mid, 1.2);
  assert.equal(gone.length, 0);
});

test('stepSmoothGlow interpolates position continuously and settles to zero energy', () => {
  let state = createSmoothGlowState(100, 200);
  state.targetX = 300;
  state.targetY = 400;
  state.targetEnergy = 0.8;

  const first = stepSmoothGlow(state, 0.016);
  assert.ok(first.x > 100 && first.x < 300);
  assert.ok(first.y > 200 && first.y < 400);
  assert.ok(first.energy > 0);

  let settled = first;
  for (let i = 0; i < 400; i++) {
    settled = stepSmoothGlow(settled, 0.016);
  }
  assert.equal(settled.energy, 0);
  assert.equal(settled.targetEnergy, 0);
});
