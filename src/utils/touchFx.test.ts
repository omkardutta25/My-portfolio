import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createTapBurst,
  createTrailOrb,
  stepParticles,
  stepRipples,
  stepTrailOrbs,
} from './touchFx';

test('createTapBurst spawns dual ripples, radial particles, and a central orb', () => {
  const burst = createTapBurst(180, 320, 12);
  assert.equal(burst.ripples.length, 2);
  assert.equal(burst.particles.length, 12);
  assert.equal(burst.orb.x, 180);
  assert.equal(burst.orb.y, 320);
  assert.ok(burst.ripples[0].maxRadius < burst.ripples[1].maxRadius);
});

test('stepRipples expands radius smoothly and removes expired ripples', () => {
  const { ripples } = createTapBurst(100, 100);
  const mid = stepRipples(ripples, 0.25);
  assert.equal(mid.length, 2);
  assert.ok(mid[0].radius > ripples[0].radius);
  assert.ok(mid[0].alpha < ripples[0].alpha);

  const expired = stepRipples(mid, 1.0);
  assert.equal(expired.length, 0);
});

test('stepParticles moves outward with drag and expires cleanly', () => {
  const { particles } = createTapBurst(200, 200, 8);
  const next = stepParticles(particles, 0.16);
  assert.equal(next.length, 8);
  const moved = Math.hypot(next[0].x - 200, next[0].y - 200);
  assert.ok(moved > 5);

  const done = stepParticles(next, 2.0);
  assert.equal(done.length, 0);
});

test('stepTrailOrbs fades scroll and drag glow orbs over time', () => {
  const orb = createTrailOrb(120, 400, true);
  const mid = stepTrailOrbs([orb], 0.2);
  assert.equal(mid.length, 1);
  assert.ok(mid[0].radius > orb.radius);

  const gone = stepTrailOrbs(mid, 1.0);
  assert.equal(gone.length, 0);
});
