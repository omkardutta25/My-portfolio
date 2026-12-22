import test from 'node:test';
import assert from 'node:assert/strict';
import { detectActiveFestival } from './festivals';

test('detectActiveFestival detects Christmas during Dec 20-26 window', () => {
  const fest = detectActiveFestival(new Date(2026, 11, 22));
  assert.ok(fest);
  assert.equal(fest.id, 'christmas');
  assert.equal(fest.greeting, 'Merry Christmas!');
  assert.equal(fest.dateKey, 'christmas-2026');
});

test('detectActiveFestival detects New Year across year boundary', () => {
  const dec31 = detectActiveFestival(new Date(2026, 11, 31));
  const jan1 = detectActiveFestival(new Date(2027, 0, 1));
  assert.equal(dec31?.id, 'new-year');
  assert.equal(jan1?.id, 'new-year');
});

test('detectActiveFestival detects Holi, Eid, and Diwali from multi-year table', () => {
  assert.equal(detectActiveFestival(new Date(2026, 2, 4))?.id, 'holi');
  assert.equal(detectActiveFestival(new Date(2026, 2, 20))?.id, 'eid-fitr');
  assert.equal(detectActiveFestival(new Date(2026, 10, 8))?.id, 'diwali');
});

test('detectActiveFestival detects Thanksgiving on the 4th Thursday of November', () => {
  // Nov 26, 2026 is the 4th Thursday
  assert.equal(detectActiveFestival(new Date(2026, 10, 26))?.id, 'thanksgiving');
});

test('detectActiveFestival returns null on ordinary non-festival days', () => {
  assert.equal(detectActiveFestival(new Date(2026, 6, 14)), null);
});
