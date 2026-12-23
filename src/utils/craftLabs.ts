export interface PaidMediaLabResult {
  monthlyOrders: number;
  projectedRevenue: number;
  blendedRoas: number;
  costPerOrder: number;
}

export function computePaidMediaLab(
  adBudget: number,
  targetRoas: number,
  avgOrderValue: number
): PaidMediaLabResult {
  const safeBudget = Math.max(0, adBudget);
  const safeRoas = Math.max(0.5, targetRoas);
  const safeAov = Math.max(100, avgOrderValue);
  const projectedRevenue = Math.round(safeBudget * safeRoas);
  const monthlyOrders = Math.max(1, Math.round(projectedRevenue / safeAov));
  const costPerOrder = Math.round(safeBudget / monthlyOrders);
  return {
    monthlyOrders,
    projectedRevenue,
    blendedRoas: Math.round(safeRoas * 10) / 10,
    costPerOrder,
  };
}

export interface WebPerfLabResult {
  scoreGain: number;
  projectedScore: number;
  estConvLiftPct: number;
  extraOrdersPer10k: number;
}

export function computeWebPerfLab(
  currentLoadSec: number,
  targetLoadSec: number
): WebPerfLabResult {
  const cur = Math.max(0.8, currentLoadSec);
  const tgt = Math.min(cur, Math.max(0.6, targetLoadSec));
  const secSaved = Math.max(0, cur - tgt);
  const projectedScore = Math.min(99, Math.round(52 + (5.5 - tgt) * 10));
  const scoreGain = Math.max(0, projectedScore - Math.round(52 + (5.5 - cur) * 10));
  const estConvLiftPct = Math.round(secSaved * 6.5 * 10) / 10;
  const extraOrdersPer10k = Math.round((estConvLiftPct / 100) * 240);
  return {
    scoreGain,
    projectedScore,
    estConvLiftPct,
    extraOrdersPer10k,
  };
}

export type AnalyticsChannelKey = 'all' | 'meta' | 'google' | 'qcomm';

export interface AnalyticsSnapshot {
  label: string;
  revenueSharePct: number;
  marginPct: number;
  paybackDays: number;
  bars: number[];
}

export const ANALYTICS_SNAPSHOTS: Record<AnalyticsChannelKey, AnalyticsSnapshot> = {
  all: {
    label: 'Blended Store View',
    revenueSharePct: 100,
    marginPct: 28,
    paybackDays: 18,
    bars: [46, 54, 62, 70, 79, 92],
  },
  meta: {
    label: 'Meta Ads Channel',
    revenueSharePct: 44,
    marginPct: 26,
    paybackDays: 21,
    bars: [38, 48, 56, 68, 72, 86],
  },
  google: {
    label: 'Google Search',
    revenueSharePct: 32,
    marginPct: 33,
    paybackDays: 11,
    bars: [58, 60, 64, 71, 78, 84],
  },
  qcomm: {
    label: 'Quick Commerce',
    revenueSharePct: 24,
    marginPct: 22,
    paybackDays: 24,
    bars: [30, 42, 58, 67, 81, 95],
  },
};

export interface AgileStageResult {
  doneCount: number;
  totalCount: number;
  progressPct: number;
  statusLabel: string;
}

export function computeAgileSprintLab(checkedCount: number, totalCount: number): AgileStageResult {
  const safeTotal = Math.max(1, totalCount);
  const doneCount = Math.min(safeTotal, Math.max(0, checkedCount));
  const progressPct = Math.round((doneCount / safeTotal) * 100);
  const statusLabel =
    progressPct === 100
      ? 'Ready to Launch'
      : progressPct >= 60
        ? 'On Track'
        : progressPct >= 30
          ? 'In Progress'
          : 'Scoping Sprint';
  return { doneCount, totalCount: safeTotal, progressPct, statusLabel };
}

export type PackagingTierKey = 'essential' | 'signature' | 'luxury';

export interface PackagingTierResult {
  key: PackagingTierKey;
  label: string;
  packCost: number;
  marginLeft: number;
  marginPct: number;
  shelfImpact: number;
}

const PACKAGING_TIERS: Record<
  PackagingTierKey,
  { label: string; packCost: number; shelfImpact: number }
> = {
  essential: { label: 'Essential', packCost: 48, shelfImpact: 68 },
  signature: { label: 'Signature', packCost: 86, shelfImpact: 88 },
  luxury: { label: 'Collector', packCost: 145, shelfImpact: 97 },
};

export function computePackagingLab(
  sellingPrice: number,
  productCost: number,
  tier: PackagingTierKey
): PackagingTierResult {
  const meta = PACKAGING_TIERS[tier];
  const safePrice = Math.max(100, sellingPrice);
  const marginLeft = Math.round(safePrice - productCost - meta.packCost);
  const marginPct = Math.round((marginLeft / safePrice) * 1000) / 10;
  return {
    key: tier,
    label: meta.label,
    packCost: meta.packCost,
    marginLeft,
    marginPct,
    shelfImpact: meta.shelfImpact,
  };
}
