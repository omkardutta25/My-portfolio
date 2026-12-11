import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createBalloons,
  findHitBalloon,
  createPopBurst,
  stepBalloons,
  stepPopEffects,
} from './balloons';

test('createBalloons spawns expected count within viewport bounds', () => {
  const balloons = createBalloons(1440, 900, 18);
  assert.equal(balloons.length, 18);
  for (const b of balloons) {
    assert.ok(b.x >= 0 && b.x <= 1440);
    assert.ok(b.radius >= 20);
    assert.equal(b.popped, false);
    assert.ok(b.label.length > 0);
  }
});

test('findHitBalloon detects direct hit and ignores popped balloons', () => {
  const balloons = createBalloons(1200, 800, 6);
  const target = balloons[3];
  assert.equal(findHitBalloon(balloons, target.x, target.y), 3);

  target.popped = true;
  assert.notEqual(findHitBalloon(balloons, target.x, target.y), 3);
});

test('createPopBurst generates 22 radial particles and expanding shockwave ring', () => {
  const balloons = createBalloons(1200, 800, 3);
  const { particles, ring } = createPopBurst(balloons[0], 22);
  assert.equal(particles.length, 22);
  assert.equal(ring.x, balloons[0].x);
  assert.equal(ring.y, balloons[0].y);

  const rings = [ring];
  stepPopEffects(particles, rings, 0.1);
  assert.ok(rings[0].radius > balloons[0].radius * 0.5);
});

test('stepBalloons respawns popped balloon after timer expires', () => {
  const balloons = createBalloons(1200, 800, 2);
  balloons[0].popped = true;
  balloons[0].respawnTimer = 0.02;

  stepBalloons(balloons, 1200, 800, 0.03, 1.0, { x: 0, y: 0, active: false });
  assert.equal(balloons[0].popped, false);
  assert.ok(balloons[0].y > 800);
});
