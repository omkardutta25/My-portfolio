import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAgileSprintLab,
  computePackagingLab,
  computePaidMediaLab,
  computeWebPerfLab,
} from './craftLabs';

test('computePaidMediaLab estimates orders, revenue, and cost per order accurately', () => {
  const res = computePaidMediaLab(200000, 3.0, 1500);
  assert.equal(res.projectedRevenue, 600000);
  assert.equal(res.monthlyOrders, 400);
  assert.equal(res.costPerOrder, 500);
  assert.equal(res.blendedRoas, 3.0);
});

test('computeWebPerfLab reports positive score gain and conversion lift when speeding up load time', () => {
  const res = computeWebPerfLab(4.2, 1.4);
  assert.ok(res.scoreGain > 0);
  assert.ok(res.projectedScore > 80);
  assert.ok(res.estConvLiftPct > 10);
  assert.ok(res.extraOrdersPer10k > 0);
});

test('computeAgileSprintLab tracks progress percentages and status labels', () => {
  assert.equal(computeAgileSprintLab(0, 4).statusLabel, 'Scoping Sprint');
  assert.equal(computeAgileSprintLab(2, 4).progressPct, 50);
  assert.equal(computeAgileSprintLab(3, 4).statusLabel, 'On Track');
  assert.equal(computeAgileSprintLab(4, 4).statusLabel, 'Ready to Launch');
});

test('computePackagingLab compares packaging cost against remaining margin', () => {
  const ess = computePackagingLab(1200, 420, 'essential');
  const lux = computePackagingLab(1200, 420, 'luxury');
  assert.ok(ess.marginLeft > lux.marginLeft);
  assert.ok(lux.shelfImpact > ess.shelfImpact);
});
