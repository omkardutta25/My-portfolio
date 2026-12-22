import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSheenRadius,
  isNearWhiteInk,
  isSolidWhiteSurface,
  parseRgba,
} from './sheen';

test('parseRgba parses rgb, rgba, modern slash syntax, and transparent', () => {
  assert.deepEqual(parseRgba('rgb(255, 255, 255)'), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(parseRgba('rgba(255, 255, 255, 0.04)'), { r: 255, g: 255, b: 255, a: 0.04 });
  assert.deepEqual(parseRgba('rgb(244 244 245 / 90%)'), { r: 244, g: 244, b: 245, a: 0.9 });
  assert.equal(parseRgba('transparent')?.a, 0);

  const translucentWhite = parseRgba('oklab(0.999994 0.0000455678 0.0000200868 / 0.12)');
  assert.ok(translucentWhite);
  assert.ok(translucentWhite.a > 0.11 && translucentWhite.a < 0.13);
  assert.equal(isSolidWhiteSurface(translucentWhite), false);

  const solidWhiteOklch = parseRgba('oklch(1 0 0 / 1)');
  assert.ok(solidWhiteOklch);
  assert.equal(isSolidWhiteSurface(solidWhiteOklch), true);

  assert.equal(parseRgba('not-a-color'), null);
});

test('isNearWhiteInk accepts crisp white/near-white ink and rejects greys, darks, and accents', () => {
  assert.equal(isNearWhiteInk(parseRgba('rgb(255, 255, 255)')), true); // #FFFFFF
  assert.equal(isNearWhiteInk(parseRgba('rgb(244, 244, 245)')), true); // #F4F4F5
  assert.equal(isNearWhiteInk(parseRgba('rgb(228, 228, 231)')), true); // #E4E4E7
  assert.equal(isNearWhiteInk(parseRgba('rgb(212, 212, 216)')), true); // #D4D4D8

  assert.equal(isNearWhiteInk(parseRgba('rgb(161, 161, 170)')), false); // #A1A1AA muted grey
  assert.equal(isNearWhiteInk(parseRgba('rgb(113, 113, 122)')), false); // #71717A dim grey
  assert.equal(isNearWhiteInk(parseRgba('rgb(9, 9, 11)')), false); // #09090B dark ink
  assert.equal(isNearWhiteInk(parseRgba('rgb(52, 211, 153)')), false); // #34D399 emerald
  assert.equal(isNearWhiteInk(parseRgba('rgb(56, 189, 248)')), false); // #38BDF8 cyan
  assert.equal(isNearWhiteInk(parseRgba('rgb(167, 139, 250)')), false); // #A78BFA violet
  assert.equal(isNearWhiteInk(parseRgba('rgba(255, 255, 255, 0.5)')), false); // dimmed white
});

test('isSolidWhiteSurface matches solid white buttons and rejects translucent glass cards', () => {
  assert.equal(isSolidWhiteSurface(parseRgba('rgb(255, 255, 255)')), true);
  assert.equal(isSolidWhiteSurface(parseRgba('rgb(244, 244, 245)')), true);
  assert.equal(isSolidWhiteSurface(parseRgba('rgba(255, 255, 255, 0.04)')), false);
  assert.equal(isSolidWhiteSurface(parseRgba('rgba(255, 255, 255, 0.12)')), false);
  assert.equal(isSolidWhiteSurface(parseRgba('rgb(9, 9, 11)')), false);
  assert.equal(isSolidWhiteSurface(parseRgba('transparent')), false);
});

test('computeSheenRadius bounds button and heading radii smoothly', () => {
  assert.equal(computeSheenRadius(80, 40, true), 105);
  assert.equal(computeSheenRadius(220, 46, true), 143);
  assert.equal(computeSheenRadius(500, 60, true), 180);

  assert.equal(computeSheenRadius(120, 24, false), 120);
  assert.equal(computeSheenRadius(480, 64, false), 202);
  assert.equal(computeSheenRadius(980, 120, false), 240);
});
