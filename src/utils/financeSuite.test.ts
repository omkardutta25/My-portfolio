import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBreakEvenPlan,
  computeCashFlowForecast,
  computeFinancialRatios,
  computeGstCalculation,
  computeLedgerSummary,
  computeLoanEmi,
  computeProfitAdvisor,
  computeSipProjection,
  formatLedgerCsv,
} from './financeSuite';

test('computeProfitAdvisor computes waterfall and emits actionable CFO recommendations', () => {
  const highAd = computeProfitAdvisor({
    revenue: 500000,
    cogs: 240000,
    shippingAndPack: 40000,
    platformFees: 15000,
    adSpend: 180000,
    fixedCosts: 80000,
    taxRatePct: 25,
  });
  assert.equal(highAd.grossProfit, 260000);
  assert.equal(highAd.netProfit, -55000);
  assert.equal(highAd.status, 'Critical');
  assert.ok(highAd.recommendations.some((r) => r.priority === 'High'));

  const healthy = computeProfitAdvisor({
    revenue: 800000,
    cogs: 240000,
    shippingAndPack: 60000,
    platformFees: 20000,
    adSpend: 160000,
    fixedCosts: 100000,
    taxRatePct: 25,
  });
  assert.equal(healthy.status, 'Strong');
  assert.ok(healthy.netProfit > 100000);
});

test('computeBreakEvenPlan calculates RTO-adjusted break-even and target units', () => {
  const res = computeBreakEvenPlan({
    fixedCosts: 120000,
    unitPrice: 1500,
    variableCostPerUnit: 750,
    returnRatePct: 10,
    targetProfit: 180000,
  });
  assert.equal(res.effectiveUnitRevenue, 1350);
  assert.equal(res.contributionPerUnit, 600);
  assert.equal(res.breakEvenUnits, 200);
  assert.equal(res.targetUnits, 500);
});

test('computeCashFlowForecast returns 12 months and identifies profitability & runway', () => {
  const burning = computeCashFlowForecast({
    openingCash: 150000,
    monthlyRevenue: 100000,
    monthlyGrowthPct: 0,
    monthlyExpenses: 160000,
    inventoryBufferPct: 20,
  });
  assert.equal(burning.months.length, 12);
  assert.equal(burning.runwayMonths, 2);
  assert.equal(burning.profitableMonth, null);
});

test('computeLoanEmi computes EMI and interest saved via extra monthly prepayments', () => {
  const loan = computeLoanEmi({
    principal: 1000000,
    annualRatePct: 12,
    tenureMonths: 60,
    extraMonthlyPayment: 5000,
  });
  assert.ok(loan.baseEmi > 22000 && loan.baseEmi < 22500);
  assert.ok(loan.interestSaved > 0);
  assert.ok(loan.monthsSaved > 0);
  assert.ok(loan.schedule.length >= 3);
});

test('computeGstCalculation supports exclusive, inclusive, CGST/SGST, IGST, and ITC', () => {
  const excl = computeGstCalculation({
    amount: 10000,
    ratePct: 18,
    mode: 'exclusive',
    interstate: false,
    inputTaxCredit: 600,
  });
  assert.equal(excl.baseAmount, 10000);
  assert.equal(excl.gstAmount, 1800);
  assert.equal(excl.cgst, 900);
  assert.equal(excl.sgst, 900);
  assert.equal(excl.netPayableAfterItc, 1200);

  const incl = computeGstCalculation({
    amount: 11800,
    ratePct: 18,
    mode: 'inclusive',
    interstate: true,
    inputTaxCredit: 0,
  });
  assert.equal(incl.baseAmount, 10000);
  assert.equal(incl.igst, 1800);
});

test('computeSipProjection compounds accurately and produces inflation-adjusted series', () => {
  const sip = computeSipProjection({
    lumpsum: 100000,
    monthlySip: 10000,
    annualReturnPct: 12,
    years: 10,
    inflationPct: 6,
  });
  assert.equal(sip.totalInvested, 1300000);
  assert.ok(sip.futureValue > 2400000);
  assert.ok(sip.realFutureValue < sip.futureValue);
  assert.equal(sip.series.length, 10);
});

test('computeLedgerSummary and formatLedgerCsv compute totals and escape CSV cleanly', () => {
  const entries = [
    { id: '1', title: 'Client "Retainer"', category: 'Revenue', type: 'income' as const, amount: 120000, date: '2026-12-01' },
    { id: '2', title: 'Meta Ads', category: 'Marketing', type: 'expense' as const, amount: 40000, date: '2026-12-05' },
    { id: '3', title: 'Software', category: 'Operations', type: 'expense' as const, amount: 20000, date: '2026-12-07' },
  ];
  const sum = computeLedgerSummary(entries);
  assert.equal(sum.totalIncome, 120000);
  assert.equal(sum.totalExpense, 60000);
  assert.equal(sum.netSurplus, 60000);
  assert.equal(sum.savingsRatePct, 50);
  const csv = formatLedgerCsv(entries);
  assert.ok(csv.includes('""Retainer""'));
});

test('computeFinancialRatios evaluates all 5 core accounting ratios', () => {
  const ratios = computeFinancialRatios({
    currentAssets: 600000,
    currentLiabilities: 300000,
    inventory: 150000,
    totalDebt: 400000,
    totalEquity: 800000,
    annualNetIncome: 200000,
    annualRevenue: 1200000,
  });
  assert.equal(ratios.length, 5);
  assert.equal(ratios[0].value, '2.00x');
  assert.equal(ratios[0].status, 'Strong');
});

test('computeUnitEconomics calculates RTO-adjusted contribution, LTV:CAC, and payback orders', async () => {
  const { computeUnitEconomics } = await import('./financeSuite');
  const res = computeUnitEconomics({
    aov: 1800,
    discountPct: 10,
    gstPct: 12,
    cogs: 480,
    packaging: 45,
    forwardShipping: 75,
    rtoPct: 12,
    reverseShipping: 65,
    gatewayFeePct: 2,
    cac: 360,
    repeatOrdersPerYear: 2.2,
  });
  assert.ok(res.preGstRevenue > 1400);
  assert.ok(res.contributionBeforeAds > 500);
  assert.ok(res.ltvCacRatio > 2);
  assert.ok(res.paybackOrders !== null && res.paybackOrders > 0);
});

test('computeWorkingCapital calculates DIO, DSO, DPO, and Cash Conversion Cycle', async () => {
  const { computeWorkingCapital } = await import('./financeSuite');
  const wc = computeWorkingCapital({
    annualRevenue: 3650000,
    annualCogs: 1825000,
    inventoryValue: 200000,
    accountsReceivable: 150000,
    accountsPayable: 100000,
  });
  assert.equal(wc.dioDays, 40);
  assert.equal(wc.dsoDays, 15);
  assert.equal(wc.dpoDays, 20);
  assert.equal(wc.cccDays, 35);
  assert.equal(wc.workingCapitalLocked, 250000);
});

test('computeFullFinancialCheckup scores financial health and generates report exports', async () => {
  const {
    buildReportCsv,
    buildReportHtml,
    buildReportText,
    computeFullFinancialCheckup,
  } = await import('./financeSuite');
  const chk = computeFullFinancialCheckup({
    monthlyRevenue: 1500000,
    monthlyCogs: 480000,
    monthlyShippingFees: 160000,
    monthlyAdSpend: 300000,
    monthlyFixedCosts: 180000,
    taxRatePct: 25,
    openingCash: 1200000,
    totalDebt: 400000,
    totalEquity: 1800000,
    inventoryValue: 350000,
    receivables: 180000,
    payables: 200000,
  });
  assert.ok(chk.overallScore >= 60 && chk.overallScore <= 100);
  assert.equal(chk.pillars.length, 4);

  const report = {
    id: 'RPT-TEST',
    title: 'Profit & Checkup Report',
    moduleLabel: 'Full Checkup',
    generatedAt: '2026-12-23',
    healthScore: chk.overallScore,
    grade: chk.grade,
    statusLabel: chk.status,
    summaryLine: 'Healthy business margin profile.',
    kpis: [{ label: 'Net Profit', value: '₹2.85L' }],
    inputs: [{ label: 'Monthly Revenue', value: '₹15,00,000' }],
    breakdown: [{ label: 'Gross Profit', value: '₹10,20,000' }],
    actions: chk.actionPlan,
  };
  assert.ok(buildReportText(report).includes('RPT-TEST'));
  assert.ok(buildReportCsv(report).includes('"Monthly Revenue"'));
  assert.ok(buildReportHtml(report).includes('Profit &amp; Checkup Report'));
});
