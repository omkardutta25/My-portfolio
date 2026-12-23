import { useRef, useState } from 'react';
import { ArrowUpRight, Calculator } from 'lucide-react';
import { COMPANY_CONFIG, EXECUTIVE_PROFILE, STUDIO_METRICS } from '../data/portfolioData';
import { computeProfitAdvisor, formatINRCompact } from '../utils/financeSuite';

interface HeroSceneProps {
  reducedMotion: boolean;
  onNavigateFinance: () => void;
}

interface BenchmarkPreset {
  id: string;
  label: string;
  cogsPct: number;
  shipPct: number;
  feePct: number;
  adPct: number;
  fixedBase: number;
  paybackDays: string;
  accent: string;
}

const PRESETS: BenchmarkPreset[] = [
  {
    id: 'd2c',
    label: 'D2C Apparel',
    cogsPct: 0.34,
    shipPct: 0.1,
    feePct: 0.03,
    adPct: 0.24,
    fixedBase: 110000,
    paybackDays: '22–30 days',
    accent: '#A78BFA',
  },
  {
    id: 'beauty',
    label: 'Beauty & Care',
    cogsPct: 0.26,
    shipPct: 0.09,
    feePct: 0.04,
    adPct: 0.28,
    fixedBase: 135000,
    paybackDays: '18–26 days',
    accent: '#38BDF8',
  },
  {
    id: 'food',
    label: 'Food & Q-Comm',
    cogsPct: 0.42,
    shipPct: 0.11,
    feePct: 0.06,
    adPct: 0.18,
    fixedBase: 95000,
    paybackDays: '14–21 days',
    accent: '#C084FC',
  },
];

export function HeroScene({ reducedMotion, onNavigateFinance }: HeroSceneProps) {
  const headlineRef = useRef<HTMLDivElement>(null);
  const [hoverFX, setHoverFX] = useState({ active: false, x: 50, y: 50 });
  const [presetId, setPresetId] = useState<string>(PRESETS[0].id);
  const [revenue, setRevenue] = useState<number>(1200000);

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

  const snapshot = computeProfitAdvisor({
    revenue,
    cogs: revenue * preset.cogsPct,
    shippingAndPack: revenue * preset.shipPct,
    platformFees: revenue * preset.feePct,
    adSpend: revenue * preset.adPct,
    fixedCosts: preset.fixedBase,
    taxRatePct: 25,
  });

  const handleHeadlineMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !headlineRef.current) return;
    const rect = headlineRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    setHoverFX({ active: true, x: nx * 100, y: ny * 100 });
  };

  const handleHeadlineLeave = () => {
    setHoverFX((prev) => ({ ...prev, active: false }));
  };

  const proofItems = [
    ...STUDIO_METRICS.map((m) => ({
      value: m.value,
      label: m.label,
      sub: `${COMPANY_CONFIG.shortName} studio metric`,
    })),
    {
      value: 'PGDM',
      label: 'Marketing & Analytics',
      sub: 'MSRIM · Bengaluru',
    },
    {
      value: 'BCA',
      label: 'Computer Applications',
      sub: 'MSRCASC · Bengaluru',
    },
  ];

  const cogsBar = Math.round(preset.cogsPct * 100);
  const adBar = Math.round(preset.adPct * 100);
  const opsBar = Math.round((preset.shipPct + preset.feePct) * 100);
  const profitBar = Math.max(0, 100 - cogsBar - adBar - opsBar);

  return (
    <section
      aria-label="Executive Introduction"
      className="relative flex min-h-[88svh] w-full items-center overflow-hidden bg-transparent pt-24 pb-12 sm:pt-28 sm:pb-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_56%_48%_at_76%_44%,rgba(167,139,250,0.11),transparent_72%),radial-gradient(ellipse_46%_42%_at_18%_56%,rgba(56,189,248,0.08),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1240px] px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Upgraded Bricolage Grotesque typography & direct executive actions */}
          <div className="flex flex-col justify-center text-left lg:col-span-7">
            <div className="mb-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] sm:text-xs tracking-[0.04em] text-[#A1A1AA]">
              <span className="text-white">{EXECUTIVE_PROFILE.name}</span>
              <span aria-hidden="true" className="text-[#52525B]">·</span>
              <span>{EXECUTIVE_PROFILE.shortTitle}</span>
              <span aria-hidden="true" className="text-[#52525B]">·</span>
              <span>{COMPANY_CONFIG.shortName}</span>
            </div>

            <div
              ref={headlineRef}
              onPointerMove={handleHeadlineMove}
              onPointerEnter={handleHeadlineMove}
              onPointerLeave={handleHeadlineLeave}
              data-cursor="hover"
              data-sheen-native="true"
              className="relative inline-block select-none"
            >
              <h1
                className="font-display relative font-extrabold tracking-[-0.042em] leading-[1.03] text-white transition-[text-shadow] duration-300"
                style={{
                  fontSize: 'clamp(2.45rem, 4.9vw, 4.35rem)',
                  textWrap: 'balance',
                  textShadow:
                    hoverFX.active && !reducedMotion
                      ? '0 0 36px rgba(167, 139, 250, 0.24)'
                      : 'none',
                }}
              >
                <span className="block pb-1">
                  <span className="hero-line-reveal block text-[#E4E4E7]">
                    Financial rigor behind
                  </span>
                </span>
                <span className="block pb-2">
                  <span className="hero-line-reveal-delay block text-white">
                    creative growth &amp; tech.
                  </span>
                </span>
              </h1>

              <span
                aria-hidden="true"
                style={
                  {
                    '--hx': `${hoverFX.x.toFixed(2)}%`,
                    '--hy': `${hoverFX.y.toFixed(2)}%`,
                    fontSize: 'clamp(2.45rem, 4.9vw, 4.35rem)',
                    textWrap: 'balance',
                    opacity: hoverFX.active && !reducedMotion ? 1 : 0,
                    transition: 'opacity 0.26s cubic-bezier(0.16, 1, 0.3, 1)',
                  } as React.CSSProperties
                }
                className="hero-headline-sheen font-display pointer-events-none absolute inset-0 font-extrabold tracking-[-0.042em] leading-[1.03]"
              >
                <span className="block pb-1">Financial rigor behind</span>
                <span className="block pb-2">creative growth &amp; tech.</span>
              </span>
            </div>

            <p className="mt-5 max-w-[54ch] text-sm sm:text-base md:text-[17px] leading-[1.68] text-[#A1A1AA]">
              Co-founder &amp; CFO at {COMPANY_CONFIG.shortName}. I help founders turn ad spend into predictable profit using unit economics, clean reporting, and fast digital systems.
            </p>

            {/* Primary & Secondary Executive Actions */}
            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={COMPANY_CONFIG.links.contact}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-semibold text-[#09090B] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E4E4E7] whitespace-nowrap"
              >
                <span>Book a Strategy / Margin Audit</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                data-no-sheen="true"
                onClick={onNavigateFinance}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#A78BFA]/45 bg-[#A78BFA]/12 px-6 py-3 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A78BFA] hover:bg-[#A78BFA]/20 whitespace-nowrap"
              >
                <Calculator className="h-4 w-4 text-[#C4B5FD]" aria-hidden="true" />
                <span>Open Finance Suite</span>
              </button>

              <a
                href={COMPANY_CONFIG.links.mainSite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 px-2 text-xs sm:text-sm font-medium text-[#A1A1AA] transition-colors hover:text-white whitespace-nowrap"
              >
                <span>Explore {COMPANY_CONFIG.shortName}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Column: Live Interactive CFO Unit-Economics Console (replaces 3D image completely) */}
          <div className="flex items-stretch lg:col-span-5">
            <div
              data-testid="hero-cfo-console"
              className="flex w-full flex-col justify-between rounded-3xl border border-white/[0.13] bg-white/[0.035] p-5 shadow-[0_32px_90px_rgba(0,0,0,0.52)] backdrop-blur-xl sm:p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
                  <div>
                    <p className="font-mono text-[10.5px] tracking-[0.06em] text-[#C4B5FD]">
                      Live P&amp;L Model
                    </p>
                    <h2 className="font-display mt-0.5 text-lg font-bold tracking-[-0.02em] text-white">
                      Quick Margin Snapshot
                    </h2>
                  </div>
                  <span className="font-mono text-[11px] text-[#A1A1AA]">{preset.paybackDays}</span>
                </div>

                {/* Preset Switcher */}
                <div
                  role="tablist"
                  aria-label="Business benchmark presets"
                  className="mt-4 flex flex-wrap gap-1.5"
                >
                  {PRESETS.map((item) => {
                    const active = item.id === preset.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        data-no-sheen="true"
                        onClick={() => setPresetId(item.id)}
                        className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-white text-[#09090B] font-semibold'
                            : 'border border-white/[0.1] bg-white/[0.03] text-[#A1A1AA] hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {/* Live Monthly Revenue Slider */}
                <label className="mt-5 block">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[#D4D4D8]">Monthly Revenue</span>
                    <span className="font-mono text-sm font-semibold tabular-nums text-white">
                      {formatINRCompact(revenue)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={200000}
                    max={5000000}
                    step={50000}
                    value={revenue}
                    aria-label="Preview monthly revenue"
                    onChange={(e) => setRevenue(Number(e.target.value))}
                    className="w-full cursor-pointer accent-[#A78BFA]"
                  />
                </label>

                {/* Live 2x2 Computed Readout */}
                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl border border-white/[0.08] bg-[#09090B]/50 p-3">
                    <p className="font-mono text-[10px] text-[#A1A1AA]">Gross Profit</p>
                    <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#38BDF8]">
                      {formatINRCompact(snapshot.grossProfit)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.08] bg-[#09090B]/50 p-3">
                    <p className="font-mono text-[10px] text-[#A1A1AA]">Ad Budget Ceiling</p>
                    <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#FB7185]">
                      {formatINRCompact(revenue * preset.adPct)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.08] bg-[#09090B]/50 p-3">
                    <p className="font-mono text-[10px] text-[#A1A1AA]">Est. Net Profit</p>
                    <p
                      data-testid="hero-console-net"
                      className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#A78BFA]"
                    >
                      {formatINRCompact(snapshot.netProfit)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.08] bg-[#09090B]/50 p-3">
                    <p className="font-mono text-[10px] text-[#A1A1AA]">Break-Even ROAS</p>
                    <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-white">
                      {snapshot.breakEvenRoas !== null ? `${snapshot.breakEvenRoas}x` : '—'}
                    </p>
                  </div>
                </div>

                {/* Clean proportional allocation bar */}
                <div className="mt-5 space-y-1.5">
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div style={{ width: `${cogsBar}%` }} className="bg-[#38BDF8]" />
                    <div style={{ width: `${adBar}%` }} className="bg-[#FB7185]" />
                    <div style={{ width: `${opsBar}%` }} className="bg-[#FBBF24]" />
                    <div style={{ width: `${profitBar}%` }} className="bg-[#A78BFA]" />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-[#A1A1AA]">
                    <span>COGS {cogsBar}% · Ads {adBar}% · Ops {opsBar}%</span>
                    <span className="text-[#C4B5FD]">Contrib {profitBar}%</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                data-no-sheen="true"
                onClick={onNavigateFinance}
                className="mt-6 flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-2xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#A78BFA]/55 hover:bg-[#A78BFA]/12"
              >
                <span>Run full Profit, Runway, GST, EMI &amp; SIP tools</span>
                <ArrowUpRight className="h-4 w-4 text-[#C4B5FD]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Full-width 4-column proof strip */}
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/[0.08] pt-6 sm:mt-12 lg:grid-cols-4">
          {proofItems.map((item) => (
            <div key={item.label} className="min-w-0">
              <p className="font-mono text-2xl sm:text-[1.7rem] font-semibold tracking-[-0.03em] tabular-nums text-white">
                {item.value}
              </p>
              <p className="mt-1 text-xs sm:text-sm font-medium text-[#E4E4E7]">
                {item.label}
              </p>
              <p className="mt-0.5 text-[11px] text-[#71717A]">{item.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
