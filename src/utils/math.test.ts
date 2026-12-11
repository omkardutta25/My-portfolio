import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  lerp,
  inverseLerp,
  cubicBezierPoint,
  stepSpring,
  computeScrollProgress,
} from './math';

test('clamp constrains values to [min, max]', () => {
  assert.equal(clamp(-5, 0, 10), 0);
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(15, 0, 10), 10);
});

test('lerp and inverseLerp are inverses on [0, 1]', () => {
  assert.equal(lerp(10, 20, 0.25), 12.5);
  assert.equal(inverseLerp(10, 20, 12.5), 0.25);
  assert.equal(inverseLerp(10, 10, 10), 0);
});

test('cubicBezierPoint returns exact endpoints and smooth midpoint', () => {
  const p0 = { x: 0, y: 0 };
  const p1 = { x: 0, y: 1 };
  const p2 = { x: 1, y: 0 };
  const p3 = { x: 1, y: 1 };

  assert.deepEqual(cubicBezierPoint(p0, p1, p2, p3, 0), p0);
  assert.deepEqual(cubicBezierPoint(p0, p1, p2, p3, 1), p3);
  const mid = cubicBezierPoint(p0, p1, p2, p3, 0.5);
  assert.equal(Math.round(mid.x * 1000) / 1000, 0.5);
  assert.equal(Math.round(mid.y * 1000) / 1000, 0.5);
});

test('stepSpring moves value toward target without diverging', () => {
  let state = { value: 0, velocity: 0 };
  for (let i = 0; i < 60; i++) {
    state = stepSpring(state, 100, 140, 20, 1 / 60);
  }
  assert.ok(Math.abs(state.value - 100) < 2, `Expected close to 100, got ${state.value}`);
});

test('computeScrollProgress maps sticky runway bounds to [0, 1]', () => {
  assert.equal(computeScrollProgress(200, 2800, 900), 0);
  assert.equal(computeScrollProgress(0, 2800, 900), 0);
  assert.equal(computeScrollProgress(-950, 2800, 900), 0.5);
  assert.equal(computeScrollProgress(-1900, 2800, 900), 1);
  assert.equal(computeScrollProgress(-2500, 2800, 900), 1);
});
