import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeGrowthMetrics,
  computeMarginMetrics,
  computeSystemsMetrics,
} from './strategySim';

test('computeMarginMetrics calculates net profit, margin pct, and health status', () => {
  const healthy = computeMarginMetrics({ orderPrice: 2000, productCost: 650, adAndDelivery: 650 });
  assert.equal(healthy.netProfit, 700);
  assert.equal(healthy.marginPct, 35);
  assert.equal(healthy.healthLabel, 'Healthy Margin');
  assert.ok(healthy.breakEvenRoas && healthy.breakEvenRoas > 1);

  const low = computeMarginMetrics({ orderPrice: 1000, productCost: 600, adAndDelivery: 420 });
  assert.equal(low.netProfit, -20);
  assert.equal(low.healthLabel, 'Needs Repricing');
});

test('computeGrowthMetrics produces positive orders, efficiency, and 6-month bars', () => {
  const g = computeGrowthMetrics({ monthlyBudget: 180000, conversionRate: 2.5, aov: 1500 });
  assert.ok(g.orders > 0);
  assert.equal(g.curve.length, 6);
  assert.ok(g.curve[5].revenue > g.curve[0].revenue);
  assert.ok(g.curve[5].barPct === 100);
});

test('computeSystemsMetrics aggregates readiness, hours saved, and reporting accuracy', () => {
  const full = computeSystemsMetrics(['storefront', 'tracking', 'crm', 'reporting']);
  assert.equal(full.readinessPct, 100);
  assert.equal(full.hoursSaved, 22);
  assert.equal(full.accuracyPct, 100);

  const partial = computeSystemsMetrics(['tracking']);
  assert.equal(partial.readinessPct, 25);
  assert.equal(partial.hoursSaved, 6);
});
