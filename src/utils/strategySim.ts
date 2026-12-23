export interface MarginInputs {
  orderPrice: number;
  productCost: number;
  adAndDelivery: number;
}

export interface MarginMetrics {
  netProfit: number;
  marginPct: number;
  breakEvenRoas: number | null;
  costPct: number;
  adPct: number;
  profitPct: number;
  healthLabel: 'Healthy Margin' | 'Watch Costs' | 'Needs Repricing';
}

export function computeMarginMetrics(inputs: MarginInputs): MarginMetrics {
  const price = Math.max(1, inputs.orderPrice);
  const cogs = Math.max(0, inputs.productCost);
  const adDel = Math.max(0, inputs.adAndDelivery);
  const netProfit = Math.round(price - cogs - adDel);
  const marginPct = Math.round((netProfit / price) * 1000) / 10;

  const grossBeforeAd = price - cogs;
  const breakEvenRoas = grossBeforeAd > 0 ? Math.round((price / grossBeforeAd) * 100) / 100 : null;

  const costPct = Math.min(100, Math.max(0, (cogs / price) * 100));
  const adPct = Math.min(100 - costPct, Math.max(0, (adDel / price) * 100));
  const profitPct = Math.max(0, 100 - costPct - adPct);

  const healthLabel: MarginMetrics['healthLabel'] =
    marginPct >= 22 ? 'Healthy Margin' : marginPct >= 8 ? 'Watch Costs' : 'Needs Repricing';

  return {
    netProfit,
    marginPct,
    breakEvenRoas,
    costPct,
    adPct,
    profitPct,
    healthLabel,
  };
}

export interface GrowthInputs {
  monthlyBudget: number;
  conversionRate: number;
  aov: number;
}

export interface GrowthMetrics {
  clicks: number;
  orders: number;
  revenue: number;
  efficiency: number;
  curve: Array<{ month: string; revenue: number; barPct: number }>;
}

export function computeGrowthMetrics(inputs: GrowthInputs): GrowthMetrics {
  const budget = Math.max(10000, inputs.monthlyBudget);
  const cvr = Math.max(0.4, inputs.conversionRate);
  const aov = Math.max(300, inputs.aov);
  const assumedCpc = 18;

  const clicks = Math.round(budget / assumedCpc);
  const orders = Math.max(1, Math.round(clicks * (cvr / 100)));
  const revenue = Math.round(orders * aov);
  const efficiency = Math.round((revenue / budget) * 10) / 10;

  // Compounding 6-month projection factoring repeat buyers & landing page iteration
  const multipliers = [0.78, 0.92, 1.0, 1.12, 1.24, 1.38];
  const rawCurve = multipliers.map((m, i) => ({
    month: `M${i + 1}`,
    revenue: Math.round(revenue * m),
  }));
  const maxRev = Math.max(1, ...rawCurve.map((c) => c.revenue));

  return {
    clicks,
    orders,
    revenue,
    efficiency,
    curve: rawCurve.map((c) => ({
      ...c,
      barPct: Math.max(18, Math.round((c.revenue / maxRev) * 100)),
    })),
  };
}

export interface SystemNodeState {
  id: string;
  label: string;
  hoursSaved: number;
  accuracyGain: number;
}

export const SYSTEM_NODES_META: SystemNodeState[] = [
  { id: 'storefront', label: 'Fast Storefront', hoursSaved: 4, accuracyGain: 15 },
  { id: 'tracking', label: 'Clean Tracking', hoursSaved: 6, accuracyGain: 30 },
  { id: 'crm', label: 'CRM Follow-up', hoursSaved: 5, accuracyGain: 20 },
  { id: 'reporting', label: 'BI Dashboards', hoursSaved: 7, accuracyGain: 25 },
];

export interface SystemsMetrics {
  activeCount: number;
  totalCount: number;
  readinessPct: number;
  hoursSaved: number;
  accuracyPct: number;
}

export function computeSystemsMetrics(enabledIds: string[]): SystemsMetrics {
  const set = new Set(enabledIds);
  let activeCount = 0;
  let hoursSaved = 0;
  let accuracyGain = 10;

  for (const node of SYSTEM_NODES_META) {
    if (set.has(node.id)) {
      activeCount++;
      hoursSaved += node.hoursSaved;
      accuracyGain += node.accuracyGain;
    }
  }

  return {
    activeCount,
    totalCount: SYSTEM_NODES_META.length,
    readinessPct: Math.round((activeCount / SYSTEM_NODES_META.length) * 100),
    hoursSaved,
    accuracyPct: Math.min(100, accuracyGain),
  };
}
