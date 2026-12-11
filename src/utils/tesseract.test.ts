import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateHypercubeVertices,
  generateHypercubeEdges,
  rotate4D,
  project4Dto3D,
  project3Dto2D,
  getDimensionStage,
} from './tesseract';

test('hypercube has 16 unique vertices and 32 valid edges', () => {
  const vertices = generateHypercubeVertices();
  const edges = generateHypercubeEdges();

  assert.equal(vertices.length, 16);
  assert.equal(edges.length, 32);

  for (const [a, b] of edges) {
    const va = vertices[a];
    const vb = vertices[b];
    const diffCount =
      Number(va.x !== vb.x) +
      Number(va.y !== vb.y) +
      Number(va.z !== vb.z) +
      Number(va.w !== vb.w);
    assert.equal(diffCount, 1, 'Each hypercube edge must connect vertices differing by 1 coordinate');
  }
});

test('4D rotation preserves Euclidean norm in R^4', () => {
  const v = { x: 1, y: -1, z: 1, w: -1 };
  const normBefore = Math.hypot(v.x, v.y, v.z, v.w);
  const rotated = rotate4D(v, {
    xy: 0.4,
    xz: 0.7,
    yz: -0.3,
    xw: 1.1,
    yw: 0.85,
    zw: -0.5,
  });
  const normAfter = Math.hypot(rotated.x, rotated.y, rotated.z, rotated.w);
  assert.ok(Math.abs(normBefore - normAfter) < 1e-9);
});

test('4D -> 3D -> 2D projection produces finite screen coordinates', () => {
  const v3 = project4Dto3D({ x: 1, y: 1, z: 1, w: 1 }, 3.2);
  const pt = project3Dto2D(v3, 720, 450, 120, 4.2, 1);
  assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y));
  assert.ok(pt.x > 720 && pt.y > 450);
});

test('getDimensionStage maps scroll progress thresholds accurately', () => {
  assert.equal(getDimensionStage(0.0), '2D');
  assert.equal(getDimensionStage(0.32), '2D');
  assert.equal(getDimensionStage(0.33), '3D');
  assert.equal(getDimensionStage(0.65), '3D');
  assert.equal(getDimensionStage(0.66), '4D');
  assert.equal(getDimensionStage(1.0), '4D');
});
