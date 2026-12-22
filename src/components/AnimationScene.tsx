import { useState } from 'react';

interface AnimationSceneProps {
  reducedMotion: boolean;
}

interface MomentumStage {
  id: string;
  label: string;
  headline: string;
  detail: string;
  accent: string;
}

const MOMENTUM_STAGES: MomentumStage[] = [
  {
    id: 'margin',
    label: '01 · Contribution Margin',
    headline: 'Protect unit economics before increasing spend.',
    detail:
      'Audit product pricing, fulfillment costs, and channel acquisition overhead so growth compounds profit instead of amplifying losses.',
    accent: '#34D399',
  },
  {
    id: 'allocation',
    label: '02 · Capital Allocation',
    headline: 'Direct budget toward channels with clear payback.',
    detail:
      'Balance paid media, technical SEO, Shopify CRO, and quick commerce around measurable commercial priorities and realistic timelines.',
    accent: '#38BDF8',
  },
  {
    id: 'payback',
    label: '03 · Payback Velocity',
    headline: 'Review signals consistently and adjust calmly.',
    detail:
      'Replace reactive ad-account guesswork with clean executive reporting across SQL, Excel, and Power BI inputs.',
    accent: '#A78BFA',
  },
];

export function AnimationScene(_props: AnimationSceneProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = MOMENTUM_STAGES[activeIndex];

  return (
    <section
      aria-label="Disciplined Momentum"
      className="relative w-full overflow-hidden bg-[#09090B] px-5 py-14 sm:px-6 sm:py-20"
    >
      {/* Matching ambient dark-stage glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(56,189,248,0.08),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto max-w-[980px]">
        <div className="text-center max-w-[880px] mx-auto">
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#38BDF8]">
            Capital Discipline · Steady Growth
          </p>
          <h2 className="mt-4 text-3xl sm:text-5xl md:text-[3.5rem] font-extrabold tracking-[-0.035em] leading-[1.08] text-white">
            With disciplined momentum behind every rupee.
          </h2>
          <p className="mx-auto mt-5 max-w-[60ch] text-base leading-[1.68] text-[#A1A1AA] sm:text-[17px]">
            No hype spikes or distorted metrics — every step moves cleanly from margin visibility
            to repeatable growth.
          </p>
        </div>

        {/* Clean interactive 3-stage selector (no scroll-scrubbing required) */}
        <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-3" role="tablist" aria-label="Growth discipline stages">
          {MOMENTUM_STAGES.map((stage, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`min-h-[54px] rounded-xl border px-4 py-3.5 text-left transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-white/25 bg-[#121216] text-white'
                    : 'border-white/[0.08] bg-white/[0.02] text-[#A1A1AA] hover:border-white/15 hover:text-white'
                }`}
              >
                <span
                  className="block font-mono text-[11px] uppercase tracking-[0.04em]"
                  style={{ color: isSelected ? stage.accent : '#71717A' }}
                >
                  {stage.label}
                </span>
                <span className="mt-1 block text-sm font-semibold">
                  {stage.label.split(' · ')[1]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active stage detail panel */}
        <div className="mt-4 rounded-2xl border border-white/[0.09] bg-[#111114] p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-[62ch]">
              <p
                className="font-mono text-xs uppercase tracking-[0.06em]"
                style={{ color: current.accent }}
              >
                {current.label}
              </p>
              <h3 className="mt-2 text-xl sm:text-2xl font-bold tracking-[-0.02em] text-white">
                {current.headline}
              </h3>
              <p className="mt-2.5 text-sm sm:text-base leading-[1.65] text-[#A1A1AA]">
                {current.detail}
              </p>
            </div>

            {/* Minimal clean progression bar indicator */}
            <div className="flex items-center gap-2 shrink-0 sm:flex-col sm:items-end">
              <span className="font-mono text-xs tabular-nums text-[#E4E4E7]">
                Step 0{activeIndex + 1} / 03
              </span>
              <div className="h-1.5 w-32 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${((activeIndex + 1) / MOMENTUM_STAGES.length) * 100}%`,
                    backgroundColor: current.accent,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
