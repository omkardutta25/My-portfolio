import { useState } from 'react';
import {
  Activity,
  BarChart3,
  Database,
  Layers,
  Sliders,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  computeGrowthMetrics,
  computeMarginMetrics,
  computeSystemsMetrics,
  SYSTEM_NODES_META,
} from '../utils/strategySim';

interface Dimension4DSceneProps {
  reducedMotion: boolean;
}

type StageId = 'margin' | 'growth' | 'systems';

interface StageMeta {
  id: StageId;
  label: string;
  title: string;
  summary: string;
  accent: string;
}

const STAGES: StageMeta[] = [
  {
    id: 'margin',
    label: 'MARGIN',
    title: 'Build your unit economics live.',
    summary:
      'Slide order price, product cost, and ad/delivery costs to see real profit per order and safe break-even ROAS before scaling.',
    accent: '#A78BFA',
  },
  {
    id: 'growth',
    label: 'GROWTH',
    title: 'Simulate compounding channel growth.',
    summary:
      'Adjust monthly spend, conversion rate, and average order value to project steady six-month revenue momentum across channels.',
    accent: '#C084FC',
  },
  {
    id: 'systems',
    label: 'SYSTEMS',
    title: 'Connect your operating stack.',
    summary:
      'Toggle each core system on or off to see how fast storefronts, tracking, CRM, and BI reporting save hours and improve accuracy.',
    accent: '#38BDF8',
  },
];

function formatInr(value: number): string {
  const sign = value < 0 ? '-' : '';
  return `${sign}₹${Math.abs(Math.round(value)).toLocaleString('en-IN')}`;
}

export function Dimension4DScene({ reducedMotion }: Dimension4DSceneProps) {
  const [activeStage, setActiveStage] = useState<StageId>('margin');

  // Margin Simulator state
  const [orderPrice, setOrderPrice] = useState(1800);
  const [productCost, setProductCost] = useState(620);
  const [adAndDelivery, setAdAndDelivery] = useState(580);

  // Growth Simulator state
  const [monthlyBudget, setMonthlyBudget] = useState(180000);
  const [conversionRate, setConversionRate] = useState(2.6);
  const [aov, setAov] = useState(1800);

  // Systems Architect state
  const [enabledSystems, setEnabledSystems] = useState<string[]>([
    'storefront',
    'tracking',
    'reporting',
  ]);

  const stageMeta = STAGES.find((s) => s.id === activeStage) ?? STAGES[0];
  const margin = computeMarginMetrics({ orderPrice, productCost, adAndDelivery });
  const growth = computeGrowthMetrics({ monthlyBudget, conversionRate, aov });
  const systems = computeSystemsMetrics(enabledSystems);

  const toggleSystem = (id: string) => {
    setEnabledSystems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applyMarginPreset = (preset: 'balanced' | 'scale' | 'tight') => {
    if (preset === 'balanced') {
      setOrderPrice(1800);
      setProductCost(620);
      setAdAndDelivery(580);
    } else if (preset === 'scale') {
      setOrderPrice(2400);
      setProductCost(680);
      setAdAndDelivery(720);
    } else {
      setOrderPrice(1200);
      setProductCost(580);
      setAdAndDelivery(490);
    }
  };

  const hasNode = (id: string) => enabledSystems.includes(id);

  return (
    <section
      aria-label="Strategic Alignment: Margin, Growth, and Systems"
      data-testid="dimension-scene"
      data-dimension-stage={activeStage}
      className="relative w-full overflow-hidden bg-transparent px-5 py-16 sm:px-6 sm:py-22"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_54%_at_72%_48%,rgba(167,139,250,0.09),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1080px]">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left narrative column */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]">
                Interactive Lab
              </p>
              <h2 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.08] text-white">
                I align{' '}
                <span className={activeStage === 'margin' ? 'text-[#A78BFA]' : 'text-white/50'}>
                  MARGIN
                </span>
                ,{' '}
                <span className={activeStage === 'growth' ? 'text-[#C084FC]' : 'text-white/50'}>
                  GROWTH
                </span>{' '}
                &amp;{' '}
                <span className={activeStage === 'systems' ? 'text-[#38BDF8]' : 'text-white/50'}>
                  SYSTEMS.
                </span>
              </h2>
            </div>

            {/* Instant mode switcher */}
            <div
              role="tablist"
              aria-label="Select interactive lab mode"
              className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-[#111114]/90 p-1"
            >
              {STAGES.map((s) => {
                const isSelected = activeStage === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    data-stage-tab={s.id}
                    data-no-sheen="true"
                    onClick={() => setActiveStage(s.id)}
                    className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-full px-4 py-1.5 font-mono text-xs font-semibold tracking-wide transition-all duration-200 sm:px-5 ${
                      isSelected
                        ? 'bg-white text-[#09090B]'
                        : 'text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5 border-t border-white/[0.08] pt-5">
              <h3
                className="text-xl font-bold tracking-[-0.02em]"
                style={{ color: stageMeta.accent }}
              >
                {stageMeta.title}
              </h3>
              <p className="max-w-[46ch] text-sm sm:text-base leading-[1.68] text-[#A1A1AA]">
                {stageMeta.summary}
              </p>
            </div>
          </div>

          {/* Right column: 3 distinct, tactile, real interactive simulators */}
          <div className="lg:col-span-7">
            <div
              data-testid="strategy-cockpit"
              className="relative overflow-hidden rounded-3xl border border-white/[0.13] bg-white/[0.03] p-5 shadow-[0_28px_80px_rgba(0,0,0,0.44)] backdrop-blur-xl sm:p-7"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  background: `radial-gradient(ellipse 68% 58% at 85% 15%, ${stageMeta.accent}1A, transparent 68%)`,
                }}
              />

              {/* Top cockpit bar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em]" style={{ color: stageMeta.accent }}>
                  {activeStage === 'margin' && <Sliders className="h-3.5 w-3.5" aria-hidden="true" />}
                  {activeStage === 'growth' && <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />}
                  {activeStage === 'systems' && <Layers className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>
                    {activeStage === 'margin' && 'Unit Margin Builder'}
                    {activeStage === 'growth' && '6-Month Growth Simulator'}
                    {activeStage === 'systems' && 'Connected Stack Architect'}
                  </span>
                </div>

                {activeStage === 'margin' && (
                  <div className="flex items-center gap-1.5">
                    {([
                      ['balanced', 'Balanced'],
                      ['scale', 'Scale'],
                      ['tight', 'Tight'],
                    ] as const).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        data-no-sheen="true"
                        onClick={() => applyMarginPreset(key)}
                        className="cursor-pointer rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-[#D4D4D8] transition-colors hover:border-white/30 hover:text-white"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}

                {activeStage === 'growth' && (
                  <span className="font-mono text-[10.5px] text-[#A1A1AA]">
                    Interactive projection
                  </span>
                )}

                {activeStage === 'systems' && (
                  <span className="font-mono text-[10.5px] text-[#38BDF8]">
                    {systems.activeCount} / {systems.totalCount} active
                  </span>
                )}
              </div>

              {/* MODE 1: MARGIN BUILDER */}
              {activeStage === 'margin' && (
                <div data-testid="cockpit-margin" className="relative z-10 mt-5 space-y-6">
                  {/* Live key outputs */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-2xl border border-white/[0.09] bg-[#09090B]/55 p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#A1A1AA]">
                        Profit / Order
                      </p>
                      <p className={`mt-1 text-xl font-extrabold tabular-nums sm:text-2xl ${margin.netProfit >= 0 ? 'text-white' : 'text-[#FB7185]'}`}>
                        {formatInr(margin.netProfit)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/[0.09] bg-[#09090B]/55 p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#A1A1AA]">
                        Net Margin
                      </p>
                      <p className="mt-1 text-xl font-extrabold tabular-nums text-[#C4B5FD] sm:text-2xl">
                        {margin.marginPct}%
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/[0.09] bg-[#09090B]/55 p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#A1A1AA]">
                        Break-even ROAS
                      </p>
                      <p className="mt-1 text-xl font-extrabold tabular-nums text-[#38BDF8] sm:text-2xl">
                        {margin.breakEvenRoas ? `${margin.breakEvenRoas}x` : '—'}
                      </p>
                    </div>
                  </div>

                  {/* Animated stacked margin breakdown bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono text-[10.5px]">
                      <span className="text-[#D4D4D8]">Where every rupee goes</span>
                      <span style={{ color: margin.netProfit >= 0 ? '#A78BFA' : '#FB7185' }}>
                        {margin.healthLabel}
                      </span>
                    </div>
                    <div className="flex h-4 w-full overflow-hidden rounded-full border border-white/10 bg-white/[0.04]">
                      <div
                        className={`h-full bg-[#38BDF8]/80 ${reducedMotion ? '' : 'transition-all duration-300'}`}
                        style={{ width: `${margin.costPct}%` }}
                        title="Product cost"
                      />
                      <div
                        className={`h-full bg-[#FB7185]/75 ${reducedMotion ? '' : 'transition-all duration-300'}`}
                        style={{ width: `${margin.adPct}%` }}
                        title="Ads & delivery"
                      />
                      <div
                        className={`h-full bg-[#A78BFA] ${reducedMotion ? '' : 'transition-all duration-300'}`}
                        style={{ width: `${margin.profitPct}%` }}
                        title="Net profit"
                      />
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] text-[#A1A1AA]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#38BDF8]" /> Product {Math.round(margin.costPct)}%
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#FB7185]" /> Ads &amp; Delivery {Math.round(margin.adPct)}%
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#A78BFA]" /> Profit {Math.round(margin.profitPct)}%
                      </span>
                    </div>
                  </div>

                  {/* Interactive sliders */}
                  <div className="space-y-3.5 pt-1">
                    <label className="block space-y-1.5">
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-[#D4D4D8]">Selling Price</span>
                        <span className="tabular-nums text-white">{formatInr(orderPrice)}</span>
                      </div>
                      <input
                        type="range"
                        min={600}
                        max={5000}
                        step={50}
                        value={orderPrice}
                        onChange={(e) => setOrderPrice(Number(e.target.value))}
                        data-testid="slider-order-price"
                        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#A78BFA]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-[#D4D4D8]">Product &amp; Packaging Cost</span>
                        <span className="tabular-nums text-[#38BDF8]">{formatInr(productCost)}</span>
                      </div>
                      <input
                        type="range"
                        min={140}
                        max={2800}
                        step={10}
                        value={productCost}
                        onChange={(e) => setProductCost(Number(e.target.value))}
                        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#38BDF8]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-[#D4D4D8]">Ads, Shipping &amp; Fees</span>
                        <span className="tabular-nums text-[#FB7185]">{formatInr(adAndDelivery)}</span>
                      </div>
                      <input
                        type="range"
                        min={100}
                        max={2500}
                        step={10}
                        value={adAndDelivery}
                        onChange={(e) => setAdAndDelivery(Number(e.target.value))}
                        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#FB7185]"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* MODE 2: GROWTH SIMULATOR */}
              {activeStage === 'growth' && (
                <div data-testid="cockpit-growth" className="relative z-10 mt-5 space-y-6">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-2xl border border-white/[0.09] bg-[#09090B]/55 p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#A1A1AA]">
                        Est. Orders / mo
                      </p>
                      <p className="mt-1 text-xl font-extrabold tabular-nums text-white sm:text-2xl">
                        {growth.orders.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/[0.09] bg-[#09090B]/55 p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#A1A1AA]">
                        Projected Rev
                      </p>
                      <p className="mt-1 text-xl font-extrabold tabular-nums text-[#C4B5FD] sm:text-2xl">
                        {formatInr(growth.revenue)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/[0.09] bg-[#09090B]/55 p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#A1A1AA]">
                        Spend Efficiency
                      </p>
                      <p className="mt-1 text-xl font-extrabold tabular-nums text-[#38BDF8] sm:text-2xl">
                        {growth.efficiency}x
                      </p>
                    </div>
                  </div>

                  {/* Animated 6-month compounding bar curve */}
                  <div className="rounded-2xl border border-white/[0.08] bg-[#09090B]/50 p-4">
                    <div className="flex items-end justify-between gap-2.5 h-[126px]">
                      {growth.curve.map((pt, idx) => (
                        <div key={pt.month} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                          <span className="font-mono text-[9.5px] tabular-nums text-[#D4D4D8]/80">
                            ₹{(pt.revenue / 100000).toFixed(1)}L
                          </span>
                          <div
                            className={`w-full rounded-t-lg ${reducedMotion ? '' : 'transition-all duration-350'}`}
                            style={{
                              height: `${pt.barPct}%`,
                              background:
                                idx === 5
                                  ? 'linear-gradient(180deg, #C4B5FD 0%, #A78BFA 60%, #38BDF8 100%)'
                                  : `linear-gradient(180deg, rgba(167,139,250,${0.4 + idx * 0.08}) 0%, rgba(56,189,248,0.28) 100%)`,
                            }}
                          />
                          <span className="font-mono text-[10px] text-[#71717A]">{pt.month}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    <label className="block space-y-1.5">
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-[#D4D4D8]">Monthly Ad Spend</span>
                        <span className="tabular-nums text-white">{formatInr(monthlyBudget)}</span>
                      </div>
                      <input
                        type="range"
                        min={50000}
                        max={1000000}
                        step={25000}
                        value={monthlyBudget}
                        onChange={(e) => setMonthlyBudget(Number(e.target.value))}
                        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#C084FC]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-[#D4D4D8]">Store Conversion Rate</span>
                        <span className="tabular-nums text-[#C4B5FD]">{conversionRate.toFixed(1)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.8}
                        max={6.0}
                        step={0.1}
                        value={conversionRate}
                        onChange={(e) => setConversionRate(Number(e.target.value))}
                        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#A78BFA]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-[#D4D4D8]">Average Order Value</span>
                        <span className="tabular-nums text-[#38BDF8]">{formatInr(aov)}</span>
                      </div>
                      <input
                        type="range"
                        min={500}
                        max={4500}
                        step={50}
                        value={aov}
                        onChange={(e) => setAov(Number(e.target.value))}
                        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#38BDF8]"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* MODE 3: CONNECTED SYSTEMS ARCHITECT */}
              {activeStage === 'systems' && (
                <div data-testid="cockpit-systems" className="relative z-10 mt-5 space-y-6">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-2xl border border-white/[0.09] bg-[#09090B]/55 p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#A1A1AA]">
                        Stack Readiness
                      </p>
                      <p className="mt-1 text-xl font-extrabold tabular-nums text-white sm:text-2xl">
                        {systems.readinessPct}%
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/[0.09] bg-[#09090B]/55 p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#A1A1AA]">
                        Time Saved / wk
                      </p>
                      <p className="mt-1 text-xl font-extrabold tabular-nums text-[#C4B5FD] sm:text-2xl">
                        {systems.hoursSaved} hrs
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/[0.09] bg-[#09090B]/55 p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#A1A1AA]">
                        Data Accuracy
                      </p>
                      <p className="mt-1 text-xl font-extrabold tabular-nums text-[#38BDF8] sm:text-2xl">
                        {systems.accuracyPct}%
                      </p>
                    </div>
                  </div>

                  {/* Live animated pipeline SVG connecting the 4 nodes */}
                  <div className="rounded-2xl border border-white/[0.08] bg-[#09090B]/50 px-3 py-4">
                    <svg viewBox="0 0 560 76" className="h-[68px] w-full" aria-hidden="true">
                      {[
                        [80, 210, hasNode('storefront') && hasNode('tracking'), '#38BDF8'],
                        [210, 350, hasNode('tracking') && hasNode('crm'), '#A78BFA'],
                        [350, 480, hasNode('crm') && hasNode('reporting'), '#C084FC'],
                      ].map(([x1, x2, active, color], idx) => (
                        <g key={idx}>
                          <line
                            x1={Number(x1)}
                            y1="38"
                            x2={Number(x2)}
                            y2="38"
                            stroke={active ? String(color) : 'rgba(255,255,255,0.12)'}
                            strokeWidth={active ? 2.6 : 1.5}
                            strokeDasharray={active ? '6 5' : '3 5'}
                            strokeLinecap="round"
                          >
                            {active && !reducedMotion && (
                              <animate
                                attributeName="stroke-dashoffset"
                                from="22"
                                to="0"
                                dur="1.1s"
                                repeatCount="indefinite"
                              />
                            )}
                          </line>
                        </g>
                      ))}

                      {[
                        [80, 'storefront', 'WEB', '#38BDF8'],
                        [210, 'tracking', 'EVENTS', '#A78BFA'],
                        [350, 'crm', 'CRM', '#C084FC'],
                        [480, 'reporting', 'BI', '#FBBF24'],
                      ].map(([cx, id, label, color]) => {
                        const on = hasNode(String(id));
                        return (
                          <g key={String(id)} transform={`translate(${cx}, 38)`}>
                            <circle
                              r={on ? 20 : 16}
                              fill={on ? `${String(color)}22` : 'rgba(255,255,255,0.03)'}
                              stroke={on ? String(color) : 'rgba(255,255,255,0.18)'}
                              strokeWidth={on ? 2 : 1.2}
                            />
                            <text
                              textAnchor="middle"
                              dominantBaseline="middle"
                              fill={on ? '#FFFFFF' : '#71717A'}
                              fontFamily="JetBrains Mono, monospace"
                              fontSize="9"
                              fontWeight="600"
                            >
                              {label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  {/* Interactive system toggles */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {SYSTEM_NODES_META.map((node, idx) => {
                      const on = hasNode(node.id);
                      const IconComp =
                        idx === 0 ? Zap : idx === 1 ? Activity : idx === 2 ? Sparkles : idx === 3 ? BarChart3 : Database;
                      return (
                        <button
                          key={node.id}
                          type="button"
                          aria-pressed={on}
                          data-system-toggle={node.id}
                          data-no-sheen="true"
                          onClick={() => toggleSystem(node.id)}
                          className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all duration-200 ${
                            on
                              ? 'border-[#38BDF8]/55 bg-[#38BDF8]/10 text-white'
                              : 'border-white/10 bg-white/[0.02] text-[#A1A1AA] hover:border-white/25 hover:text-white'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <IconComp
                              className={`h-4 w-4 ${on ? 'text-[#38BDF8]' : 'text-[#71717A]'}`}
                              aria-hidden="true"
                            />
                            <div>
                              <span className="block text-xs font-semibold">{node.label}</span>
                              <span className="block font-mono text-[10px] text-[#A1A1AA]">
                                +{node.hoursSaved} hrs/wk · +{node.accuracyGain}% accuracy
                              </span>
                            </div>
                          </div>
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                              on
                                ? 'bg-[#38BDF8]/25 text-[#BAE6FD]'
                                : 'bg-white/[0.06] text-[#71717A]'
                            }`}
                          >
                            {on ? 'ON' : 'OFF'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
