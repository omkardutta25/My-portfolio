import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearSavedAppOrder,
  DEFAULT_APP_ORDER,
  loadSavedAppOrder,
  normalizeAppOrder,
  reorderAppIds,
  saveAppOrder,
} from './appOrder';

test('normalizeAppOrder deduplicates, removes invalid ids, and restores missing defaults', () => {
  const normalized = normalizeAppOrder(['safari', 'safari', 'bogus', 'finance'], DEFAULT_APP_ORDER);
  assert.equal(normalized[0], 'safari');
  assert.equal(normalized[1], 'finance');
  assert.equal(normalized.length, DEFAULT_APP_ORDER.length);
  assert.equal(new Set(normalized).size, DEFAULT_APP_ORDER.length);
  assert.equal(normalized.includes('bogus' as never), false);
});

test('normalizeAppOrder handles corrupted or non-array values gracefully', () => {
  assert.deepEqual(normalizeAppOrder(null, DEFAULT_APP_ORDER), DEFAULT_APP_ORDER);
  assert.deepEqual(normalizeAppOrder({ a: 1 }, DEFAULT_APP_ORDER), DEFAULT_APP_ORDER);
});

test('reorderAppIds moves dragged app forward and backward cleanly', () => {
  const base = ['audit', 'finance', 'resume', 'safari'] as const;
  assert.deepEqual(reorderAppIds(base, 'safari', 'audit'), ['safari', 'audit', 'finance', 'resume']);
  assert.deepEqual(reorderAppIds(base, 'audit', 'resume'), ['finance', 'resume', 'audit', 'safari']);
  assert.deepEqual(reorderAppIds(base, 'audit', 'audit'), [...base]);
});

test('storage helpers safely handle throwing window.localStorage getter', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const fakeWindow = {};
  Object.defineProperty(fakeWindow, 'localStorage', {
    get() {
      throw new Error('SecurityError: Access denied');
    },
  });
  (globalThis as { window?: unknown }).window = fakeWindow;
  try {
    assert.deepEqual(loadSavedAppOrder('test_key', DEFAULT_APP_ORDER), DEFAULT_APP_ORDER);
    assert.doesNotThrow(() => saveAppOrder('test_key', DEFAULT_APP_ORDER));
    assert.doesNotThrow(() => clearSavedAppOrder('test_key'));
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});
