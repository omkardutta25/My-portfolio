import test from 'node:test';
import assert from 'node:assert/strict';
import { getActiveEdges, getConnectedIds } from './craftGraph';

test('getConnectedIds returns companion pillars for valid IDs and empty array for null', () => {
  assert.deepEqual(getConnectedIds('unit-economics'), ['paid-ads', 'analytics-bi']);
  assert.deepEqual(getConnectedIds('brand-packaging'), ['paid-ads', 'agile-ops']);
  assert.deepEqual(getConnectedIds(null), []);
  assert.deepEqual(getConnectedIds('unknown'), []);
});

test('getActiveEdges returns focused pairs when selected and deduplicated constellation when idle', () => {
  assert.deepEqual(getActiveEdges('paid-ads'), [
    ['paid-ads', 'unit-economics'],
    ['paid-ads', 'brand-packaging'],
  ]);

  const baseline = getActiveEdges(null);
  assert.equal(baseline.length, 6);
  const uniqueKeys = new Set(baseline.map(([a, b]) => [a, b].sort().join('::')));
  assert.equal(uniqueKeys.size, baseline.length);
});
