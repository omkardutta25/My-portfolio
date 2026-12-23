export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const formatted = abs.toLocaleString('en-IN');
  return rounded < 0 ? `-₹${formatted}` : `₹${formatted}`;
}

export function formatINRCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)}Cr`;
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(2)}L`;
  if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1)}K`;
  return `${sign}₹${Math.round(abs)}`;
}

/* 1. Profit & Margin Advisor ("What Next To Do") */
export interface ProfitAdvisorInput {
  revenue: number;
  cogs: number;
  shippingAndPack: number;
  platformFees: number;
  adSpend: number;
  fixedCosts: number;
  taxRatePct: number;
}

export interface ProfitRecommendation {
  title: string;
  action: string;
  impactLabel: string;
  priority: 'High' | 'Medium' | 'Good';
}

export interface ProfitAdvisorResult {
  grossProfit: number;
  grossMarginPct: number;
  contributionProfit: number;
  contributionMarginPct: number;
  operatingProfit: number;
  operatingMarginPct: number;
  taxAmount: number;
  netProfit: number;
  netMarginPct: number;
  roas: number;
  breakEvenRoas: number | null;
  adSharePct: number;
  cogsSharePct: number;
  fixedSharePct: number;
  status: 'Strong' | 'Watch' | 'Critical';
  recommendations: ProfitRecommendation[];
}

export function computeProfitAdvisor(input: ProfitAdvisorInput): ProfitAdvisorResult {
  const rev = Math.max(1, input.revenue);
  const cogs = Math.max(0, input.cogs);
  const ship = Math.max(0, input.shippingAndPack);
  const fees = Math.max(0, input.platformFees);
  const ads = Math.max(0, input.adSpend);
  const fixed = Math.max(0, input.fixedCosts);
  const taxPct = Math.max(0, Math.min(50, input.taxRatePct));

  const grossProfit = rev - cogs;
  const grossMarginPct = Math.round((grossProfit / rev) * 1000) / 10;

  const contributionProfit = grossProfit - ship - fees - ads;
  const contributionMarginPct = Math.round((contributionProfit / rev) * 1000) / 10;

  const operatingProfit = contributionProfit - fixed;
  const operatingMarginPct = Math.round((operatingProfit / rev) * 1000) / 10;

  const taxAmount = operatingProfit > 0 ? Math.round(operatingProfit * (taxPct / 100)) : 0;
  const netProfit = operatingProfit - taxAmount;
  const netMarginPct = Math.round((netProfit / rev) * 1000) / 10;

  const roas = ads > 0 ? Math.round((rev / ads) * 100) / 100 : 0;
  const preAdContribution = grossProfit - ship - fees;
  const breakEvenRoas =
    preAdContribution > 0 ? Math.round((rev / preAdContribution) * 100) / 100 : null;

  const adSharePct = Math.round((ads / rev) * 1000) / 10;
  const cogsSharePct = Math.round((cogs / rev) * 1000) / 10;
  const fixedSharePct = Math.round((fixed / rev) * 1000) / 10;

  const status: ProfitAdvisorResult['status'] =
    netMarginPct >= 15 ? 'Strong' : netMarginPct >= 4 ? 'Watch' : 'Critical';

  const recommendations: ProfitRecommendation[] = [];

  if (cogsSharePct > 42) {
    const saveTarget = Math.round(rev * 0.05);
    recommendations.push({
      priority: 'High',
      title: 'Lower product cost share',
      action: `Product cost consumes ${cogsSharePct}% of revenue. Renegotiate vendor MOQs or adjust pricing by 6–8% to widen gross profit before scaling ads.`,
      impactLabel: `+${formatINR(saveTarget)} / mo potential`,
    });
  }

  if (adSharePct > 30) {
    const trimTarget = Math.round(ads * 0.15);
    recommendations.push({
      priority: 'High',
      title: 'Tighten paid acquisition spend',
      action: `Marketing spend is ${adSharePct}% of revenue (above the healthy 20–28% zone). Pause underperforming ad sets and shift 15% of spend toward repeat buyers & SEO.`,
      impactLabel: `+${formatINR(trimTarget)} / mo saved`,
    });
  } else if (breakEvenRoas !== null && roas > 0 && roas < breakEvenRoas) {
    recommendations.push({
      priority: 'High',
      title: 'ROAS is below break-even',
      action: `Current return is ${roas}x, below your break-even floor of ${breakEvenRoas}x. Lift average order value via bundles before raising ad budgets.`,
      impactLabel: `Target ≥ ${breakEvenRoas}x`,
    });
  }

  if (fixedSharePct > 22) {
    recommendations.push({
      priority: 'Medium',
      title: 'Grow revenue over fixed overhead',
      action: `Fixed operating costs take ${fixedSharePct}% of revenue. Audit idle software tools and prioritize high-margin repeat orders to dilute fixed burden.`,
      impactLabel: 'Overhead relief',
    });
  }

  if (recommendations.length === 0) {
    const reinvest = Math.round(Math.max(0, netProfit) * 0.35);
    recommendations.push({
      priority: 'Good',
      title: 'Healthy unit economics — ready to scale',
      action: `With ${netMarginPct}% net margin, you can safely reinvest up to 35% of monthly net profit into top-performing channels while holding cash reserves.`,
      impactLabel: `${formatINR(reinvest)} / mo reinvestable`,
    });
    recommendations.push({
      priority: 'Medium',
      title: 'Build a 3-month working capital buffer',
      action: `Set aside a portion of surplus cash each cycle to cover inventory restocks and seasonal ad spikes without taking high-cost debt.`,
      impactLabel: `${formatINR(Math.round(fixed * 3))} target reserve`,
    });
  }

  if (netProfit < 0) {
    const gap = Math.abs(netProfit);
    const neededRev =
      contributionMarginPct > 5 ? Math.round(gap / (contributionMarginPct / 100)) : Math.round(gap * 2);
    recommendations.unshift({
      priority: 'High',
      title: 'Close the monthly profit gap first',
      action: `Currently short by ${formatINR(gap)}/mo. Either reduce combined variable/fixed spend by ${formatINR(gap)} or add ${formatINR(neededRev)} in profitable revenue.`,
      impactLabel: `${formatINR(gap)} gap to break-even`,
    });
  }

  return {
    grossProfit: Math.round(grossProfit),
    grossMarginPct,
    contributionProfit: Math.round(contributionProfit),
    contributionMarginPct,
    operatingProfit: Math.round(operatingProfit),
    operatingMarginPct,
    taxAmount,
    netProfit: Math.round(netProfit),
    netMarginPct,
    roas,
    breakEvenRoas,
    adSharePct,
    cogsSharePct,
    fixedSharePct,
    status,
    recommendations,
  };
}

/* 2. Break-Even & Target Profit Planner */
export interface BreakEvenInput {
  fixedCosts: number;
  unitPrice: number;
  variableCostPerUnit: number;
  returnRatePct: number;
  targetProfit: number;
}

export interface BreakEvenResult {
  effectiveUnitRevenue: number;
  contributionPerUnit: number;
  breakEvenUnits: number | null;
  breakEvenRevenue: number | null;
  targetUnits: number | null;
  targetRevenue: number | null;
  chartPoints: Array<{ units: number; revenue: number; totalCost: number }>;
}

export function computeBreakEvenPlan(input: BreakEvenInput): BreakEvenResult {
  const fixed = Math.max(0, input.fixedCosts);
  const price = Math.max(1, input.unitPrice);
  const varCost = Math.max(0, input.variableCostPerUnit);
  const rtoPct = Math.max(0, Math.min(60, input.returnRatePct));
  const target = Math.max(0, input.targetProfit);

  const effectiveUnitRevenue = Math.round(price * (1 - rtoPct / 100));
  const contributionPerUnit = effectiveUnitRevenue - varCost;

  if (contributionPerUnit <= 0) {
    return {
      effectiveUnitRevenue,
      contributionPerUnit,
      breakEvenUnits: null,
      breakEvenRevenue: null,
      targetUnits: null,
      targetRevenue: null,
      chartPoints: [],
    };
  }

  const breakEvenUnits = Math.ceil(fixed / contributionPerUnit);
  const breakEvenRevenue = Math.round(breakEvenUnits * effectiveUnitRevenue);
  const targetUnits = Math.ceil((fixed + target) / contributionPerUnit);
  const targetRevenue = Math.round(targetUnits * effectiveUnitRevenue);

  const maxUnits = Math.max(10, Math.round(targetUnits * 1.25));
  const chartPoints = [0, 0.25, 0.5, 0.75, 1].map((frac) => {
    const units = Math.round(maxUnits * frac);
    return {
      units,
      revenue: Math.round(units * effectiveUnitRevenue),
      totalCost: Math.round(fixed + units * varCost),
    };
  });

  return {
    effectiveUnitRevenue,
    contributionPerUnit,
    breakEvenUnits,
    breakEvenRevenue,
    targetUnits,
    targetRevenue,
    chartPoints,
  };
}

/* 3. 12-Month Cash Flow & Runway Forecaster */
export interface CashFlowInput {
  openingCash: number;
  monthlyRevenue: number;
  monthlyGrowthPct: number;
  monthlyExpenses: number;
  inventoryBufferPct: number;
}

export interface CashFlowMonth {
  month: number;
  label: string;
  inflow: number;
  outflow: number;
  net: number;
  endingCash: number;
}

export interface CashFlowResult {
  months: CashFlowMonth[];
  runwayMonths: number | null;
  profitableMonth: number | null;
  endingYearCash: number;
  lowestCash: number;
}

export function computeCashFlowForecast(input: CashFlowInput): CashFlowResult {
  let cash = input.openingCash;
  let revenue = Math.max(0, input.monthlyRevenue);
  const growth = input.monthlyGrowthPct / 100;
  const baseExpense = Math.max(0, input.monthlyExpenses);
  const invPct = Math.max(0, Math.min(60, input.inventoryBufferPct)) / 100;

  const months: CashFlowMonth[] = [];
  let runwayMonths: number | null = null;
  let profitableMonth: number | null = null;
  let lowestCash = cash;

  for (let m = 1; m <= 12; m++) {
    const inflow = Math.round(revenue);
    const outflow = Math.round(baseExpense + inflow * invPct);
    const net = inflow - outflow;
    cash = Math.round(cash + net);
    if (cash < lowestCash) lowestCash = cash;
    if (runwayMonths === null && cash <= 0) runwayMonths = m;
    if (profitableMonth === null && net >= 0) profitableMonth = m;

    months.push({
      month: m,
      label: `M${m}`,
      inflow,
      outflow,
      net,
      endingCash: cash,
    });

    revenue = revenue * (1 + growth);
  }

  return {
    months,
    runwayMonths,
    profitableMonth,
    endingYearCash: cash,
    lowestCash,
  };
}

/* 4. Loan / EMI & Prepayment Calculator */
export interface LoanInput {
  principal: number;
  annualRatePct: number;
  tenureMonths: number;
  extraMonthlyPayment: number;
}

export interface LoanYearRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  balance: number;
}

export interface LoanResult {
  baseEmi: number;
  totalInterestBase: number;
  totalPayableWithExtra: number;
  totalInterestWithExtra: number;
  interestSaved: number;
  monthsSaved: number;
  actualMonths: number;
  schedule: LoanYearRow[];
}

export function computeLoanEmi(input: LoanInput): LoanResult {
  const P = Math.max(1000, input.principal);
  const r = Math.max(0, input.annualRatePct) / 1200;
  const n = Math.max(1, Math.min(360, Math.round(input.tenureMonths)));
  const extra = Math.max(0, input.extraMonthlyPayment);

  const baseEmi =
    r === 0
      ? P / n
      : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalInterestBase = Math.max(0, Math.round(baseEmi * n - P));

  let balance = P;
  let totalInterestWithExtra = 0;
  let actualMonths = 0;
  const schedule: LoanYearRow[] = [];
  let yearPrincipal = 0;
  let yearInterest = 0;

  while (balance > 0.5 && actualMonths < n * 2) {
    actualMonths++;
    const interest = balance * r;
    const desiredPayment = baseEmi + extra;
    const principalPaid = Math.min(balance, Math.max(0, desiredPayment - interest));
    balance -= principalPaid;
    totalInterestWithExtra += interest;
    yearPrincipal += principalPaid;
    yearInterest += interest;

    if (actualMonths % 12 === 0 || balance <= 0.5) {
      schedule.push({
        year: Math.ceil(actualMonths / 12),
        principalPaid: Math.round(yearPrincipal),
        interestPaid: Math.round(yearInterest),
        balance: Math.max(0, Math.round(balance)),
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }

  const roundedInterest = Math.round(totalInterestWithExtra);
  return {
    baseEmi: Math.round(baseEmi),
    totalInterestBase,
    totalPayableWithExtra: Math.round(P + roundedInterest),
    totalInterestWithExtra: roundedInterest,
    interestSaved: Math.max(0, totalInterestBase - roundedInterest),
    monthsSaved: Math.max(0, n - actualMonths),
    actualMonths,
    schedule,
  };
}

/* 5. India GST & ITC Calculator */
export interface GstInput {
  amount: number;
  ratePct: number;
  mode: 'exclusive' | 'inclusive';
  interstate: boolean;
  inputTaxCredit: number;
}

export interface GstResult {
  baseAmount: number;
  gstAmount: number;
  totalAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  netPayableAfterItc: number;
}

export function computeGstCalculation(input: GstInput): GstResult {
  const amt = Math.max(0, input.amount);
  const rate = Math.max(0, input.ratePct) / 100;
  const itc = Math.max(0, input.inputTaxCredit);

  const baseAmount = input.mode === 'exclusive' ? amt : amt / (1 + rate);
  const gstAmount = input.mode === 'exclusive' ? amt * rate : amt - baseAmount;
  const totalAmount = baseAmount + gstAmount;

  const roundedGst = Math.round(gstAmount);
  const igst = input.interstate ? roundedGst : 0;
  const cgst = input.interstate ? 0 : Math.round(roundedGst / 2);
  const sgst = input.interstate ? 0 : roundedGst - cgst;

  return {
    baseAmount: Math.round(baseAmount),
    gstAmount: roundedGst,
    totalAmount: Math.round(totalAmount),
    cgst,
    sgst,
    igst,
    netPayableAfterItc: Math.max(0, roundedGst - Math.round(itc)),
  };
}

/* 6. SIP & Compounding Wealth Simulator */
export interface SipInput {
  lumpsum: number;
  monthlySip: number;
  annualReturnPct: number;
  years: number;
  inflationPct: number;
}

export interface SipYearPoint {
  year: number;
  invested: number;
  value: number;
  realValue: number;
}

export interface SipResult {
  totalInvested: number;
  futureValue: number;
  estimatedGains: number;
  realFutureValue: number;
  multiple: number;
  series: SipYearPoint[];
}

export function computeSipProjection(input: SipInput): SipResult {
  const lumpsum = Math.max(0, input.lumpsum);
  const monthly = Math.max(0, input.monthlySip);
  const annualRate = Math.max(0, input.annualReturnPct) / 100;
  const monthlyRate = annualRate / 12;
  const years = Math.max(1, Math.min(40, Math.round(input.years)));
  const inf = Math.max(0, input.inflationPct) / 100;

  let value = lumpsum;
  let invested = lumpsum;
  const series: SipYearPoint[] = [];

  for (let y = 1; y <= years; y++) {
    for (let m = 1; m <= 12; m++) {
      value = (value + monthly) * (1 + monthlyRate);
      invested += monthly;
    }
    const realValue = value / Math.pow(1 + inf, y);
    series.push({
      year: y,
      invested: Math.round(invested),
      value: Math.round(value),
      realValue: Math.round(realValue),
    });
  }

  const last = series[series.length - 1];
  return {
    totalInvested: last.invested,
    futureValue: last.value,
    estimatedGains: Math.max(0, last.value - last.invested),
    realFutureValue: last.realValue,
    multiple: last.invested > 0 ? Math.round((last.value / last.invested) * 100) / 100 : 1,
    series,
  };
}

/* 7. Interactive Budget Ledger */
export interface LedgerEntry {
  id: string;
  title: string;
  category: string;
  type: 'income' | 'expense';
  amount: number;
  date: string;
}

export interface LedgerSummary {
  totalIncome: number;
  totalExpense: number;
  netSurplus: number;
  savingsRatePct: number;
  byCategory: Array<{ category: string; amount: number; sharePct: number }>;
}

export function computeLedgerSummary(entries: LedgerEntry[]): LedgerSummary {
  let totalIncome = 0;
  let totalExpense = 0;
  const catMap = new Map<string, number>();

  for (const e of entries) {
    if (e.type === 'income') {
      totalIncome += e.amount;
    } else {
      totalExpense += e.amount;
      catMap.set(e.category, (catMap.get(e.category) ?? 0) + e.amount);
    }
  }

  const netSurplus = totalIncome - totalExpense;
  const savingsRatePct =
    totalIncome > 0 ? Math.round((netSurplus / totalIncome) * 1000) / 10 : 0;

  const byCategory = Array.from(catMap.entries())
    .map(([category, amount]) => ({
      category,
      amount: Math.round(amount),
      sharePct: totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalIncome: Math.round(totalIncome),
    totalExpense: Math.round(totalExpense),
    netSurplus: Math.round(netSurplus),
    savingsRatePct,
    byCategory,
  };
}

export function formatLedgerCsv(entries: LedgerEntry[]): string {
  const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const rows = [
    ['Date', 'Description', 'Category', 'Type', 'Amount (INR)'].join(','),
    ...entries.map((e) =>
      [escapeCsv(e.date), escapeCsv(e.title), escapeCsv(e.category), e.type, e.amount].join(',')
    ),
  ];
  return rows.join('\n');
}

/* 8. Quick Financial Health Ratios */
export interface RatioInput {
  currentAssets: number;
  currentLiabilities: number;
  inventory: number;
  totalDebt: number;
  totalEquity: number;
  annualNetIncome: number;
  annualRevenue: number;
}

export interface RatioItem {
  label: string;
  value: string;
  benchmark: string;
  status: 'Strong' | 'Watch' | 'Risk';
  insight: string;
}

export function computeFinancialRatios(input: RatioInput): RatioItem[] {
  const liab = Math.max(1, input.currentLiabilities);
  const equity = Math.max(1, input.totalEquity);
  const rev = Math.max(1, input.annualRevenue);

  const currentRatio = input.currentAssets / liab;
  const quickRatio = (input.currentAssets - input.inventory) / liab;
  const debtToEquity = input.totalDebt / equity;
  const netMargin = (input.annualNetIncome / rev) * 100;
  const roe = (input.annualNetIncome / equity) * 100;

  return [
    {
      label: 'Current Ratio',
      value: `${currentRatio.toFixed(2)}x`,
      benchmark: 'Healthy ≥ 1.5x',
      status: currentRatio >= 1.5 ? 'Strong' : currentRatio >= 1.0 ? 'Watch' : 'Risk',
      insight: 'Measures ability to cover short-term bills with current assets.',
    },
    {
      label: 'Quick Ratio',
      value: `${quickRatio.toFixed(2)}x`,
      benchmark: 'Healthy ≥ 1.0x',
      status: quickRatio >= 1.0 ? 'Strong' : quickRatio >= 0.7 ? 'Watch' : 'Risk',
      insight: 'Strict liquidity check excluding inventory that takes time to sell.',
    },
    {
      label: 'Debt-to-Equity',
      value: `${debtToEquity.toFixed(2)}x`,
      benchmark: 'Healthy ≤ 1.5x',
      status: debtToEquity <= 1.2 ? 'Strong' : debtToEquity <= 2.0 ? 'Watch' : 'Risk',
      insight: 'Shows how much borrowing backs every rupee of owner equity.',
    },
    {
      label: 'Net Profit Margin',
      value: `${netMargin.toFixed(1)}%`,
      benchmark: 'Healthy ≥ 12%',
      status: netMargin >= 12 ? 'Strong' : netMargin >= 4 ? 'Watch' : 'Risk',
      insight: 'Final profit kept from each ₹100 of annual sales.',
    },
    {
      label: 'Return on Equity (ROE)',
      value: `${roe.toFixed(1)}%`,
      benchmark: 'Healthy ≥ 15%',
      status: roe >= 15 ? 'Strong' : roe >= 8 ? 'Watch' : 'Risk',
      insight: 'How efficiently invested owner capital generates profit.',
    },
  ];
}

/* 9. Deep Unit Economics & CAC / LTV Analyzer */
export interface UnitEconomicsInput {
  aov: number;
  discountPct: number;
  gstPct: number;
  cogs: number;
  packaging: number;
  forwardShipping: number;
  rtoPct: number;
  reverseShipping: number;
  gatewayFeePct: number;
  cac: number;
  repeatOrdersPerYear: number;
}

export interface UnitEconomicsResult {
  netOrderValue: number;
  gstComponent: number;
  preGstRevenue: number;
  effectiveDeliveredRatio: number;
  expectedRevenuePerDispatch: number;
  expectedRtoCost: number;
  gatewayFee: number;
  totalVariableCost: number;
  contributionBeforeAds: number;
  firstOrderProfit: number;
  contributionMarginPct: number;
  maxAllowableCac: number;
  annualLtvProfit: number;
  ltvCacRatio: number;
  paybackOrders: number | null;
  status: 'Strong' | 'Watch' | 'Critical';
  recommendations: ProfitRecommendation[];
}

export function computeUnitEconomics(input: UnitEconomicsInput): UnitEconomicsResult {
  const aov = Math.max(1, input.aov);
  const discPct = Math.max(0, Math.min(70, input.discountPct));
  const gstPct = Math.max(0, Math.min(28, input.gstPct));
  const cogs = Math.max(0, input.cogs);
  const pack = Math.max(0, input.packaging);
  const fwd = Math.max(0, input.forwardShipping);
  const rtoPct = Math.max(0, Math.min(60, input.rtoPct)) / 100;
  const revShip = Math.max(0, input.reverseShipping);
  const gwPct = Math.max(0, Math.min(10, input.gatewayFeePct)) / 100;
  const cac = Math.max(0, input.cac);
  const repeats = Math.max(1, input.repeatOrdersPerYear);

  const netOrderValue = aov * (1 - discPct / 100);
  const preGstRevenue = netOrderValue / (1 + gstPct / 100);
  const gstComponent = netOrderValue - preGstRevenue;
  const effectiveDeliveredRatio = 1 - rtoPct;
  const expectedRevenuePerDispatch = preGstRevenue * effectiveDeliveredRatio;
  const expectedRtoCost = rtoPct * revShip;
  const gatewayFee = netOrderValue * gwPct * effectiveDeliveredRatio;

  const totalVariableCost =
    cogs * effectiveDeliveredRatio + pack + fwd + expectedRtoCost + gatewayFee;
  const contributionBeforeAds = expectedRevenuePerDispatch - totalVariableCost;
  const firstOrderProfit = contributionBeforeAds - cac;
  const contributionMarginPct =
    expectedRevenuePerDispatch > 0
      ? Math.round((contributionBeforeAds / expectedRevenuePerDispatch) * 1000) / 10
      : 0;
  const maxAllowableCac = Math.max(0, Math.round(contributionBeforeAds));

  const annualLtvProfit = contributionBeforeAds * repeats;
  const ltvCacRatio = cac > 0 ? Math.round((annualLtvProfit / cac) * 100) / 100 : 0;
  const paybackOrders =
    contributionBeforeAds > 0 ? Math.round((cac / contributionBeforeAds) * 10) / 10 : null;

  const status: UnitEconomicsResult['status'] =
    firstOrderProfit >= netOrderValue * 0.08 && ltvCacRatio >= 2.5
      ? 'Strong'
      : firstOrderProfit >= 0 || ltvCacRatio >= 1.8
        ? 'Watch'
        : 'Critical';

  const recommendations: ProfitRecommendation[] = [];
  if (rtoPct >= 0.14) {
    recommendations.push({
      priority: 'High',
      title: 'Cut Return-to-Origin (RTO) leakage',
      action: `RTO at ${Math.round(rtoPct * 100)}% costs ~${formatINR(expectedRtoCost)} in reverse logistics per dispatch. Add prepaid discounts & WhatsApp/IVR COD confirmation.`,
      impactLabel: `${formatINR(Math.round(expectedRtoCost * 0.35))}/order recoverable`,
    });
  }
  if (firstOrderProfit < 0) {
    recommendations.push({
      priority: 'High',
      title: 'First order is underwater after CAC',
      action: `You lose ${formatINR(Math.abs(firstOrderProfit))} per first order. Keep acquisition spend below ${formatINR(maxAllowableCac)} or add bundles to lift AOV.`,
      impactLabel: `Max CAC: ${formatINR(maxAllowableCac)}`,
    });
  }
  if (discPct > 15) {
    recommendations.push({
      priority: 'Medium',
      title: 'Protect pricing from deep discounting',
      action: `${discPct}% average discount compresses net realization by ${formatINR(aov - netOrderValue)}. Swap flat discounts for gift-with-purchase or tiered cart thresholds.`,
      impactLabel: 'Higher gross margin',
    });
  }
  if (recommendations.length === 0) {
    recommendations.push({
      priority: 'Good',
      title: 'Unit economics support profitable scaling',
      action: `Each first order nets ${formatINR(firstOrderProfit)} after CAC with a ${ltvCacRatio}x annual LTV:CAC ratio. Scale winning creatives while monitoring RTO.`,
      impactLabel: `${formatINR(annualLtvProfit - cac)} net annual value`,
    });
  }

  return {
    netOrderValue: Math.round(netOrderValue),
    gstComponent: Math.round(gstComponent),
    preGstRevenue: Math.round(preGstRevenue),
    effectiveDeliveredRatio,
    expectedRevenuePerDispatch: Math.round(expectedRevenuePerDispatch),
    expectedRtoCost: Math.round(expectedRtoCost),
    gatewayFee: Math.round(gatewayFee),
    totalVariableCost: Math.round(totalVariableCost),
    contributionBeforeAds: Math.round(contributionBeforeAds),
    firstOrderProfit: Math.round(firstOrderProfit),
    contributionMarginPct,
    maxAllowableCac,
    annualLtvProfit: Math.round(annualLtvProfit),
    ltvCacRatio,
    paybackOrders,
    status,
    recommendations,
  };
}

/* 10. Working Capital & Cash Conversion Cycle (CCC) */
export interface WorkingCapitalInput {
  annualRevenue: number;
  annualCogs: number;
  inventoryValue: number;
  accountsReceivable: number;
  accountsPayable: number;
}

export interface WorkingCapitalResult {
  dioDays: number;
  dsoDays: number;
  dpoDays: number;
  cccDays: number;
  workingCapitalLocked: number;
  dailyRevenue: number;
  cashReleasedPer10Days: number;
  status: 'Strong' | 'Watch' | 'Critical';
  recommendations: ProfitRecommendation[];
}

export function computeWorkingCapital(input: WorkingCapitalInput): WorkingCapitalResult {
  const rev = Math.max(1, input.annualRevenue);
  const cogs = Math.max(1, input.annualCogs);
  const inv = Math.max(0, input.inventoryValue);
  const ar = Math.max(0, input.accountsReceivable);
  const ap = Math.max(0, input.accountsPayable);

  const dioDays = Math.round(((inv / cogs) * 365) * 10) / 10;
  const dsoDays = Math.round(((ar / rev) * 365) * 10) / 10;
  const dpoDays = Math.round(((ap / cogs) * 365) * 10) / 10;
  const cccDays = Math.round((dioDays + dsoDays - dpoDays) * 10) / 10;
  const workingCapitalLocked = Math.round(inv + ar - ap);
  const dailyRevenue = Math.round(rev / 365);
  const cashReleasedPer10Days = Math.round((rev / 365) * 10);

  const status: WorkingCapitalResult['status'] =
    cccDays <= 35 ? 'Strong' : cccDays <= 70 ? 'Watch' : 'Critical';

  const recommendations: ProfitRecommendation[] = [];
  if (dioDays > 55) {
    recommendations.push({
      priority: 'High',
      title: 'Trim slow-moving inventory days',
      action: `Inventory sits for ${dioDays} days before selling. Run clearance bundles on the bottom 20% SKUs to unlock trapped cash.`,
      impactLabel: `~${formatINR(cashReleasedPer10Days)} per 10d saved`,
    });
  }
  if (dsoDays > 25) {
    recommendations.push({
      priority: 'Medium',
      title: 'Collect marketplace / client payouts faster',
      action: `Receivables take ${dsoDays} days to convert into cash. Tighten credit terms or negotiate faster settlement cycles.`,
      impactLabel: `${dsoDays}d collection lag`,
    });
  }
  if (dpoDays < 20) {
    recommendations.push({
      priority: 'Medium',
      title: 'Negotiate longer vendor credit terms',
      action: `Current payables cycle is ${dpoDays} days. Moving key suppliers from advance/15d to 30–45d directly lowers cash pressure.`,
      impactLabel: 'Zero-cost financing',
    });
  }
  if (recommendations.length === 0) {
    recommendations.push({
      priority: 'Good',
      title: 'Efficient cash conversion cycle',
      action: `A ${cccDays}-day cycle keeps capital liquid and agile for growth campaigns and seasonal inventory buys.`,
      impactLabel: `${formatINR(Math.max(0, workingCapitalLocked))} net deployed`,
    });
  }

  return {
    dioDays,
    dsoDays,
    dpoDays,
    cccDays,
    workingCapitalLocked,
    dailyRevenue,
    cashReleasedPer10Days,
    status,
    recommendations,
  };
}

/* 11. Full CFO Health Checkup (Combined Diagnostic Score 0–100) */
export interface FullCheckupInput {
  monthlyRevenue: number;
  monthlyCogs: number;
  monthlyShippingFees: number;
  monthlyAdSpend: number;
  monthlyFixedCosts: number;
  taxRatePct: number;
  openingCash: number;
  totalDebt: number;
  totalEquity: number;
  inventoryValue: number;
  receivables: number;
  payables: number;
}

export interface CheckupPillar {
  label: string;
  score: number;
  status: 'Strong' | 'Watch' | 'Critical';
  note: string;
}

export interface FullCheckupResult {
  overallScore: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  status: 'Strong' | 'Watch' | 'Critical';
  profit: ProfitAdvisorResult;
  workingCapital: WorkingCapitalResult;
  cashRunwayMonths: number | null;
  debtToEquity: number;
  pillars: CheckupPillar[];
  flags: string[];
  actionPlan: ProfitRecommendation[];
}

export function computeFullFinancialCheckup(input: FullCheckupInput): FullCheckupResult {
  const profit = computeProfitAdvisor({
    revenue: input.monthlyRevenue,
    cogs: input.monthlyCogs,
    shippingAndPack: input.monthlyShippingFees * 0.72,
    platformFees: input.monthlyShippingFees * 0.28,
    adSpend: input.monthlyAdSpend,
    fixedCosts: input.monthlyFixedCosts,
    taxRatePct: input.taxRatePct,
  });

  const workingCapital = computeWorkingCapital({
    annualRevenue: input.monthlyRevenue * 12,
    annualCogs: input.monthlyCogs * 12,
    inventoryValue: input.inventoryValue,
    accountsReceivable: input.receivables,
    accountsPayable: input.payables,
  });

  const monthlyBurn = Math.max(0, -profit.operatingProfit);
  const cashRunwayMonths =
    monthlyBurn > 0 ? Math.round((Math.max(0, input.openingCash) / monthlyBurn) * 10) / 10 : null;
  const debtToEquity =
    Math.round((Math.max(0, input.totalDebt) / Math.max(1, input.totalEquity)) * 100) / 100;

  const profitScore = Math.max(
    10,
    Math.min(100, Math.round(50 + profit.netMarginPct * 2.6))
  );
  const adScore =
    profit.adSharePct <= 24
      ? 92
      : profit.adSharePct <= 32
        ? 72
        : Math.max(18, Math.round(100 - profit.adSharePct * 1.9));
  const liquidityScore =
    cashRunwayMonths === null
      ? input.openingCash >= input.monthlyFixedCosts * 3
        ? 95
        : 78
      : cashRunwayMonths >= 9
        ? 80
        : cashRunwayMonths >= 4
          ? 54
          : 22;
  const leverageScore =
    debtToEquity <= 0.6 ? 96 : debtToEquity <= 1.2 ? 80 : debtToEquity <= 2 ? 56 : 28;
  const capitalScore =
    workingCapital.cccDays <= 30
      ? 94
      : workingCapital.cccDays <= 60
        ? 74
        : workingCapital.cccDays <= 90
          ? 52
          : 28;

  const overallScore = Math.round(
    profitScore * 0.3 +
      adScore * 0.18 +
      liquidityScore * 0.22 +
      leverageScore * 0.15 +
      capitalScore * 0.15
  );

  const grade: FullCheckupResult['grade'] =
    overallScore >= 88
      ? 'A+'
      : overallScore >= 76
        ? 'A'
        : overallScore >= 62
          ? 'B'
          : overallScore >= 46
            ? 'C'
            : 'D';

  const status: FullCheckupResult['status'] =
    overallScore >= 75 ? 'Strong' : overallScore >= 52 ? 'Watch' : 'Critical';

  const toStatus = (s: number): 'Strong' | 'Watch' | 'Critical' =>
    s >= 75 ? 'Strong' : s >= 52 ? 'Watch' : 'Critical';

  const pillars: CheckupPillar[] = [
    {
      label: 'Profitability',
      score: profitScore,
      status: toStatus(profitScore),
      note: `${profit.netMarginPct}% net margin (${formatINRCompact(profit.netProfit)}/mo)`,
    },
    {
      label: 'Marketing Efficiency',
      score: adScore,
      status: toStatus(adScore),
      note: `${profit.adSharePct}% ad share · ${profit.roas}x ROAS`,
    },
    {
      label: 'Liquidity & Runway',
      score: liquidityScore,
      status: toStatus(liquidityScore),
      note: cashRunwayMonths === null ? 'Cash-flow positive' : `${cashRunwayMonths} mo runway`,
    },
    {
      label: 'Capital Efficiency',
      score: Math.round((leverageScore + capitalScore) / 2),
      status: toStatus((leverageScore + capitalScore) / 2),
      note: `CCC ${workingCapital.cccDays}d · D/E ${debtToEquity}x`,
    },
  ];

  const flags: string[] = [];
  if (profit.netProfit < 0) flags.push(`Operating at a monthly net loss of ${formatINR(Math.abs(profit.netProfit))}.`);
  if (cashRunwayMonths !== null && cashRunwayMonths < 6) flags.push(`Cash runway is tight at ${cashRunwayMonths} months.`);
  if (debtToEquity > 1.8) flags.push(`High leverage: Debt-to-Equity ratio is ${debtToEquity}x.`);
  if (workingCapital.cccDays > 70) flags.push(`Cash conversion cycle is slow (${workingCapital.cccDays} days).`);
  if (profit.adSharePct > 32) flags.push(`Ad spend takes ${profit.adSharePct}% of revenue — above sustainable band.`);

  const actionPlan: ProfitRecommendation[] = [
    ...profit.recommendations,
    ...workingCapital.recommendations.filter((r) => r.priority !== 'Good'),
  ].slice(0, 5);

  return {
    overallScore,
    grade,
    status,
    profit,
    workingCapital,
    cashRunwayMonths,
    debtToEquity,
    pillars,
    flags,
    actionPlan,
  };
}

/* 12. Structured Report Sheet Models & Download/Share Generators */
export interface FinanceReportRow {
  label: string;
  value: string;
  note?: string;
}

export interface FinanceReportSheet {
  id: string;
  title: string;
  moduleLabel: string;
  generatedAt: string;
  healthScore?: number;
  grade?: string;
  statusLabel: string;
  summaryLine: string;
  kpis: FinanceReportRow[];
  inputs: FinanceReportRow[];
  breakdown: FinanceReportRow[];
  actions: ProfitRecommendation[];
}

export function buildReportText(report: FinanceReportSheet): string {
  const lines = [
    `${report.title}`,
    `Module: ${report.moduleLabel} | Report ID: ${report.id}`,
    `Generated: ${report.generatedAt} | Status: ${report.statusLabel}${report.healthScore !== undefined ? ` (${report.healthScore}/100 · ${report.grade})` : ''}`,
    ``,
    `Executive Summary:`,
    report.summaryLine,
    ``,
    `Key Results:`,
    ...report.kpis.map((k) => `- ${k.label}: ${k.value}${k.note ? ` (${k.note})` : ''}`),
    ``,
    `Entered Inputs:`,
    ...report.inputs.map((i) => `- ${i.label}: ${i.value}`),
    ``,
    `Detailed Breakdown:`,
    ...report.breakdown.map((b) => `- ${b.label}: ${b.value}${b.note ? ` — ${b.note}` : ''}`),
  ];
  if (report.actions.length > 0) {
    lines.push('', 'Prioritized Action Plan:');
    report.actions.forEach((a, idx) => {
      lines.push(`${idx + 1}. [${a.priority}] ${a.title} (${a.impactLabel}) — ${a.action}`);
    });
  }
  lines.push('', 'Prepared via Omkar Dutta · Executive Finance Suite (Desi Muchads)');
  return lines.join('\n');
}

export function buildReportCsv(report: FinanceReportSheet): string {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const rows: string[] = [
    ['Section', 'Metric', 'Value', 'Notes'].join(','),
    ['Meta', 'Title', esc(report.title), esc(report.generatedAt)].join(','),
    ['Meta', 'Report ID', esc(report.id), esc(report.statusLabel)].join(','),
    ...report.kpis.map((k) => ['KPI', esc(k.label), esc(k.value), esc(k.note ?? '')].join(',')),
    ...report.inputs.map((i) => ['Input', esc(i.label), esc(i.value), esc(i.note ?? '')].join(',')),
    ...report.breakdown.map((b) => ['Breakdown', esc(b.label), esc(b.value), esc(b.note ?? '')].join(',')),
    ...report.actions.map((a) => ['Action Plan', esc(`${a.priority}: ${a.title}`), esc(a.impactLabel), esc(a.action)].join(',')),
  ];
  return rows.join('\n');
}

export function buildReportHtml(report: FinanceReportSheet): string {
  const esc = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const kpiCards = report.kpis
    .map(
      (k) => `<div style="border:1px solid #e4e4e7;border-radius:12px;padding:14px;">
        <div style="font-size:11px;color:#52525b;text-transform:uppercase;letter-spacing:.05em;">${esc(k.label)}</div>
        <div style="font-size:20px;font-weight:700;margin-top:4px;color:#09090b;">${esc(k.value)}</div>
        ${k.note ? `<div style="font-size:11px;color:#71717a;margin-top:2px;">${esc(k.note)}</div>` : ''}
      </div>`
    )
    .join('');

  const tableRows = (items: FinanceReportRow[]) =>
    items
      .map(
        (r) => `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e4e4e7;color:#18181b;">${esc(r.label)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e4e4e7;text-align:right;font-family:monospace;font-weight:600;color:#09090b;">${esc(r.value)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e4e4e7;color:#52525b;">${esc(r.note ?? '')}</td>
        </tr>`
      )
      .join('');

  const actionsHtml = report.actions
    .map(
      (a) => `<div style="border-left:3px solid ${a.priority === 'High' ? '#e11d48' : a.priority === 'Medium' ? '#d97706' : '#7c3aed'};padding:10px 14px;background:#f4f4f5;border-radius:0 8px 8px 0;margin-bottom:8px;">
        <div style="font-weight:700;font-size:13px;color:#09090b;">${esc(a.title)} <span style="font-weight:500;color:#52525b;">(${esc(a.priority)} · ${esc(a.impactLabel)})</span></div>
        <div style="font-size:12px;color:#3f3f46;margin-top:4px;">${esc(a.action)}</div>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${esc(report.title)}</title>
</head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:860px;margin:0 auto;padding:36px 24px;color:#09090b;background:#fff;">
  <div style="border-bottom:2px solid #09090b;padding-bottom:16px;margin-bottom:24px;display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;">
    <div>
      <div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#6d28d9;font-weight:700;">Desi Muchads · Executive Finance Suite</div>
      <h1 style="margin:6px 0 4px;font-size:26px;">${esc(report.title)}</h1>
      <div style="font-size:12px;color:#52525b;">Report ID: ${esc(report.id)} · Generated ${esc(report.generatedAt)}</div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:12px;color:#52525b;">Status</div>
      <div style="font-size:18px;font-weight:700;color:#6d28d9;">${esc(report.statusLabel)}${report.healthScore !== undefined ? ` · ${report.healthScore}/100 (${esc(report.grade ?? '')})` : ''}</div>
    </div>
  </div>
  <p style="font-size:14px;line-height:1.6;color:#27272a;margin-bottom:20px;">${esc(report.summaryLine)}</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:28px;">${kpiCards}</div>
  <h2 style="font-size:15px;margin:20px 0 8px;">Entered Assumptions &amp; Inputs</h2>
  <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:24px;">${tableRows(report.inputs)}</table>
  <h2 style="font-size:15px;margin:20px 0 8px;">Detailed Breakdown</h2>
  <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:24px;">${tableRows(report.breakdown)}</table>
  ${report.actions.length > 0 ? `<h2 style="font-size:15px;margin:20px 0 10px;">Prioritized Action Plan</h2>${actionsHtml}` : ''}
  <div style="margin-top:32px;padding-top:12px;border-top:1px solid #e4e4e7;font-size:11px;color:#71717a;">Prepared with Omkar Dutta · Co-Founder &amp; CFO, Desi Muchads · omkardutta25@gmail.com</div>
</body>
</html>`;
}

