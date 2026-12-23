import { useState } from 'react';
import { Check, Layers, Sliders, Sparkles, TrendingUp, Zap } from 'lucide-react';
import { computeMarginMetrics } from '../utils/strategySim';
import {
  ANALYTICS_SNAPSHOTS,
  AnalyticsChannelKey,
  computeAgileSprintLab,
  computePackagingLab,
  computePaidMediaLab,
  computeWebPerfLab,
  PackagingTierKey,
} from '../utils/craftLabs';

interface CraftInteractiveLabProps {
  id: string;
  accent: string;
  reducedMotion: boolean;
}

const formatInr = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

const SPRINT_TASKS = [
  'Margin floor confirmed',
  'Creative & copy brief locked',
  'Tracking & pixels QA checked',
  'Launch & weekly review scheduled',
];

/**
 * Compact interactive right-side lab inside the open "Personal scale. Serious craft." dialog box.
 * Mirrors the live slider/toggle feel of the "I align MARGIN, GROWTH & SYSTEMS." cockpit.
 */
export function CraftInteractiveLab({ id, accent, reducedMotion }: CraftInteractiveLabProps) {
  // 01: Unit Economics
  const [uePrice, setUePrice] = useState(1800);
  const [ueCost, setUeCost] = useState(620);
  const [ueAds, setUeAds] = useState(540);

  // 02: Paid Media & Q-Comm
  const [adBudget, setAdBudget] = useState(200000);
  const [targetRoas, setTargetRoas] = useState(3.2);
  const [mediaAov, setMediaAov] = useState(1600);

  // 03: Web, ERP & Tech SEO
  const [currentLoad, setCurrentLoad] = useState(4.2);
  const [targetLoad, setTargetLoad] = useState(1.4);

  // 04: Analytics & BI
  const [channel, setChannel] = useState<AnalyticsChannelKey>('all');

  // 05: Agile & Process Ops
  const [doneTasks, setDoneTasks] = useState<boolean[]>([true, true, false, false]);

  // 06: Brand & Packaging
  const [pkgTier, setPkgTier] = useState<PackagingTierKey>('signature');
  const [pkgPrice, setPkgPrice] = useState(1400);

  const toggleTask = (idx: number) => {
    setDoneTasks((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const ue = computeMarginMetrics({
    orderPrice: uePrice,
    productCost: ueCost,
    adAndDelivery: ueAds,
  });
  const media = computePaidMediaLab(adBudget, targetRoas, mediaAov);
  const perf = computeWebPerfLab(currentLoad, Math.min(targetLoad, currentLoad));
  const bi = ANALYTICS_SNAPSHOTS[channel];
  const sprint = computeAgileSprintLab(doneTasks.filter(Boolean).length, SPRINT_TASKS.length);
  const pkg = computePackagingLab(pkgPrice, 440, pkgTier);

  return (
    <div
      data-testid="craft-interactive-lab"
      data-lab-id={id}
      className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.12] bg-[#09090B]/65 p-4 sm:p-5 backdrop-blur-xl"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 75% 65% at 88% 12%, ${accent}1F, transparent 68%)`,
        }}
      />

      {/* 01 · UNIT ECONOMICS */}
      {id === 'unit-economics' && (
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em]" style={{ color: accent }}>
              <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
              Live Margin Check
            </span>
            <span className="font-mono text-[10px] text-[#A1A1AA]">{ue.healthLabel}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Profit</p>
              <p className={`mt-0.5 text-base font-extrabold tabular-nums ${ue.netProfit >= 0 ? 'text-white' : 'text-[#FB7185]'}`}>
                {formatInr(ue.netProfit)}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Margin</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#C4B5FD]">
                {ue.marginPct.toFixed(1)}%
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Break-even</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#38BDF8]">
                {ue.breakEvenRoas !== null ? `${ue.breakEvenRoas}x` : 'N/A'}
              </p>
            </div>
          </div>

          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className={`h-full bg-[#38BDF8]/80 ${reducedMotion ? '' : 'transition-all duration-300'}`}
              style={{ width: `${ue.costPct}%` }}
            />
            <div
              className={`h-full bg-[#FB7185]/75 ${reducedMotion ? '' : 'transition-all duration-300'}`}
              style={{ width: `${ue.adPct}%` }}
            />
            <div
              className={`h-full bg-[#A78BFA] ${reducedMotion ? '' : 'transition-all duration-300'}`}
              style={{ width: `${ue.profitPct}%` }}
            />
          </div>

          <div className="space-y-2.5">
            <label className="block space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-[#D4D4D8]">Order Price</span>
                <span className="tabular-nums text-white">{formatInr(uePrice)}</span>
              </div>
              <input
                type="range"
                min={600}
                max={4500}
                step={50}
                value={uePrice}
                onChange={(e) => setUePrice(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#A78BFA]"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-[#D4D4D8]">Product Cost</span>
                <span className="tabular-nums text-[#38BDF8]">{formatInr(ueCost)}</span>
              </div>
              <input
                type="range"
                min={140}
                max={2400}
                step={10}
                value={ueCost}
                onChange={(e) => setUeCost(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#38BDF8]"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-[#D4D4D8]">Ads &amp; Delivery</span>
                <span className="tabular-nums text-[#FB7185]">{formatInr(ueAds)}</span>
              </div>
              <input
                type="range"
                min={100}
                max={2000}
                step={10}
                value={ueAds}
                onChange={(e) => setUeAds(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#FB7185]"
              />
            </label>
          </div>
        </div>
      )}

      {/* 02 · PAID MEDIA & Q-COMM */}
      {id === 'paid-ads' && (
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em]" style={{ color: accent }}>
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              Spend &amp; Order Planner
            </span>
            <span className="font-mono text-[10px] text-[#A1A1AA]">Interactive</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Orders / mo</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-white">
                {media.monthlyOrders.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Revenue</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#C4B5FD]">
                {formatInr(media.projectedRevenue)}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Cost / Order</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#FB7185]">
                {formatInr(media.costPerOrder)}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="block space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-[#D4D4D8]">Monthly Ad Budget</span>
                <span className="tabular-nums text-white">{formatInr(adBudget)}</span>
              </div>
              <input
                type="range"
                min={50000}
                max={800000}
                step={25000}
                value={adBudget}
                onChange={(e) => setAdBudget(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#FB7185]"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-[#D4D4D8]">Target Return (ROAS)</span>
                <span className="tabular-nums text-[#C4B5FD]">{targetRoas.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={1.5}
                max={6.0}
                step={0.1}
                value={targetRoas}
                onChange={(e) => setTargetRoas(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#A78BFA]"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-[#D4D4D8]">Avg Order Value</span>
                <span className="tabular-nums text-[#38BDF8]">{formatInr(mediaAov)}</span>
              </div>
              <input
                type="range"
                min={500}
                max={4500}
                step={50}
                value={mediaAov}
                onChange={(e) => setMediaAov(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#38BDF8]"
              />
            </label>
          </div>
        </div>
      )}

      {/* 03 · WEB, ERP & TECH SEO */}
      {id === 'web-erp-seo' && (
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em]" style={{ color: accent }}>
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              Page Speed Impact
            </span>
            <span className="font-mono text-[10px] text-[#38BDF8]">Live Score</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Target Score</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#38BDF8]">
                {perf.projectedScore}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Conv. Lift</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#C4B5FD]">
                +{perf.estConvLiftPct}%
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">+Orders/10k</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-white">
                +{perf.extraOrdersPer10k}
              </p>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[10px] text-[#A1A1AA]">
                <span>Current Load</span>
                <span className="tabular-nums">{currentLoad.toFixed(1)}s</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className={`h-full rounded-full bg-[#FB7185]/75 ${reducedMotion ? '' : 'transition-all duration-300'}`}
                  style={{ width: `${Math.min(100, (currentLoad / 6) * 100)}%` }}
                />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[10px] text-[#38BDF8]">
                <span>After Optimization</span>
                <span className="tabular-nums">{Math.min(targetLoad, currentLoad).toFixed(1)}s</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className={`h-full rounded-full bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] ${reducedMotion ? '' : 'transition-all duration-300'}`}
                  style={{ width: `${Math.min(100, (Math.min(targetLoad, currentLoad) / 6) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-[#D4D4D8]">Current Mobile Load</span>
                <span className="tabular-nums text-[#FB7185]">{currentLoad.toFixed(1)}s</span>
              </div>
              <input
                type="range"
                min={1.8}
                max={6.0}
                step={0.1}
                value={currentLoad}
                onChange={(e) => setCurrentLoad(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#FB7185]"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-[#D4D4D8]">Target Fast Load</span>
                <span className="tabular-nums text-[#38BDF8]">{Math.min(targetLoad, currentLoad).toFixed(1)}s</span>
              </div>
              <input
                type="range"
                min={0.8}
                max={3.5}
                step={0.1}
                value={Math.min(targetLoad, currentLoad)}
                onChange={(e) => setTargetLoad(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#38BDF8]"
              />
            </label>
          </div>
        </div>
      )}

      {/* 04 · ANALYTICS & BI */}
      {id === 'analytics-bi' && (
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em]" style={{ color: accent }}>
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Channel Lens
            </span>
            <div className="flex items-center gap-1">
              {(
                [
                  ['all', 'All'],
                  ['meta', 'Meta'],
                  ['google', 'Google'],
                  ['qcomm', 'Q-Comm'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  data-no-sheen="true"
                  onClick={() => setChannel(key)}
                  className={`cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[9.5px] transition-colors ${
                    channel === key
                      ? 'border-[#C084FC] bg-white/[0.14] text-white'
                      : 'border-white/10 bg-white/[0.02] text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Rev Share</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-white">
                {bi.revenueSharePct}%
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Margin</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#C4B5FD]">
                {bi.marginPct}%
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Payback</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#38BDF8]">
                {bi.paybackDays}d
              </p>
            </div>
          </div>

          <div className="flex h-[116px] items-end gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
            {bi.bars.map((heightPct, idx) => (
              <div key={idx} className="flex flex-1 flex-col items-center gap-1.5">
                <div
                  className={`w-full rounded-t-md ${reducedMotion ? '' : 'transition-all duration-350'}`}
                  style={{
                    height: `${Math.max(14, heightPct * 0.78)}px`,
                    background:
                      idx === bi.bars.length - 1
                        ? 'linear-gradient(180deg, #C4B5FD 0%, #A78BFA 60%, #38BDF8 100%)'
                        : `linear-gradient(180deg, rgba(192,132,252,${0.36 + idx * 0.1}) 0%, rgba(56,189,248,0.28) 100%)`,
                  }}
                />
                <span className="font-mono text-[9px] text-[#71717A]">M{idx + 1}</span>
              </div>
            ))}
          </div>
          <p className="font-mono text-[10px] text-[#A1A1AA]">
            Viewing: <span className="text-white">{bi.label}</span> (switch tabs above to inspect each channel)
          </p>
        </div>
      )}

      {/* 05 · AGILE & PROCESS OPS */}
      {id === 'agile-ops' && (
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em]" style={{ color: accent }}>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Weekly Sprint Board
            </span>
            <span className="font-mono text-[10px]" style={{ color: accent }}>
              {sprint.progressPct}% · {sprint.statusLabel}
            </span>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className={`h-full rounded-full bg-gradient-to-r from-[#FBBF24] via-[#A78BFA] to-[#38BDF8] ${reducedMotion ? '' : 'transition-all duration-300'}`}
              style={{ width: `${sprint.progressPct}%` }}
            />
          </div>

          <div className="space-y-2">
            {SPRINT_TASKS.map((task, idx) => {
              const checked = doneTasks[idx];
              return (
                <button
                  key={task}
                  type="button"
                  aria-pressed={checked}
                  data-no-sheen="true"
                  onClick={() => toggleTask(idx)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-all duration-200 ${
                    checked
                      ? 'border-[#FBBF24]/45 bg-[#FBBF24]/10 text-white'
                      : 'border-white/[0.09] bg-white/[0.025] text-[#A1A1AA] hover:border-white/25 hover:text-white'
                  }`}
                >
                  <span>{task}</span>
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      checked
                        ? 'border-[#FBBF24] bg-[#FBBF24] text-[#09090B]'
                        : 'border-white/25 bg-transparent'
                    }`}
                  >
                    {checked && <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="font-mono text-[10px] text-[#A1A1AA]">
            Click steps to test live sprint readiness ({sprint.doneCount}/{sprint.totalCount}).
          </p>
        </div>
      )}

      {/* 06 · BRAND & PACKAGING */}
      {id === 'brand-packaging' && (
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em]" style={{ color: accent }}>
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Shelf vs Margin Dial
            </span>
            <span className="font-mono text-[10px] text-[#C4B5FD]">{pkg.label}</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(['essential', 'signature', 'luxury'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                aria-pressed={pkgTier === tier}
                data-no-sheen="true"
                onClick={() => setPkgTier(tier)}
                className={`cursor-pointer rounded-xl border py-2 font-mono text-[10px] uppercase tracking-[0.05em] transition-all ${
                  pkgTier === tier
                    ? 'border-[#C4B5FD] bg-white/[0.12] font-semibold text-white'
                    : 'border-white/10 bg-white/[0.02] text-[#A1A1AA] hover:border-white/25 hover:text-white'
                }`}
              >
                {tier === 'luxury' ? 'Collector' : tier}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Pack Cost</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#FB7185]">
                {formatInr(pkg.packCost)}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Shelf Pull</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#38BDF8]">
                {pkg.shelfImpact}%
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
              <p className="font-mono text-[9px] uppercase text-[#A1A1AA]">Left Margin</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#C4B5FD]">
                {pkg.marginPct.toFixed(1)}%
              </p>
            </div>
          </div>

          <label className="block space-y-1.5 pt-1">
            <div className="flex justify-between font-mono text-[11px]">
              <span className="text-[#D4D4D8]">Retail Selling Price</span>
              <span className="tabular-nums text-white">{formatInr(pkgPrice)}</span>
            </div>
            <input
              type="range"
              min={700}
              max={3500}
              step={50}
              value={pkgPrice}
              onChange={(e) => setPkgPrice(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#C4B5FD]"
            />
          </label>
        </div>
      )}
    </div>
  );
}
