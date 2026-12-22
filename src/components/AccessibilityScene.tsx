import { useEffect, useState } from 'react';
import { BarChart3, CalendarCheck, GitBranch, SlidersHorizontal } from 'lucide-react';

interface AccessibilitySceneProps {
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onLightSurfaceChange: (isLight: boolean) => void;
}

interface StandardCard {
  id: string;
  index: string;
  title: string;
  summary: string;
  takeaway: string;
  accent: string;
  Icon: typeof CalendarCheck;
}

const STANDARD_CARDS: StandardCard[] = [
  {
    id: 'weekly-clarity',
    index: '01',
    title: 'Weekly Clarity',
    summary: 'Plain-language check-ins connecting budgets, campaigns, and margins to one calm plan.',
    takeaway: 'Every stakeholder knows what moved, what stalled, and what happens next.',
    accent: '#A78BFA',
    Icon: CalendarCheck,
  },
  {
    id: 'clean-workflows',
    index: '02',
    title: 'Clean Workflows',
    summary: 'Structured Agile sprints, clear owners, and simple checklists from brief to launch.',
    takeaway: 'Fewer handoff gaps between ads, creative, web, and store teams.',
    accent: '#38BDF8',
    Icon: GitBranch,
  },
  {
    id: 'reliable-reporting',
    index: '03',
    title: 'Reliable Reporting',
    summary: 'Focused SQL, Excel, and Power BI snapshots built for quick founder decisions.',
    takeaway: 'No clutter or vanity numbers — just clear inputs tied to profit.',
    accent: '#C084FC',
    Icon: BarChart3,
  },
];

export function AccessibilityScene({
  reducedMotion,
  onToggleReducedMotion,
  onLightSurfaceChange,
}: AccessibilitySceneProps) {
  const [activeCardId, setActiveCardId] = useState<string>(STANDARD_CARDS[0].id);

  // Keep global header locked cleanly to unified dark theme
  useEffect(() => {
    onLightSurfaceChange(false);
  }, [onLightSurfaceChange]);

  return (
    <section
      aria-label="Clarity, Process, Governance, and Accessibility"
      data-testid="accessibility-scene"
      className="relative w-full overflow-hidden bg-transparent px-5 py-14 sm:px-6 sm:py-20"
    >
      {/* Unified dark-stage purple-cyan ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_45%,rgba(167,139,250,0.09),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto max-w-[980px] text-center">
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A78BFA]">
          Standards
        </p>
        <h2 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.08] text-white">
          Built on clarity, process &amp; governance.
        </h2>
        <p className="mx-auto mt-4 max-w-[54ch] text-base leading-[1.68] text-[#A1A1AA] sm:text-[17px]">
          Four simple habits that keep work transparent, organized, and comfortable on any screen.
        </p>

        {/* Fresh broken-up 2×2 translucent grid replacing the old 2 crowded cards */}
        <div className="mt-10 grid w-full grid-cols-1 gap-4 text-left sm:grid-cols-2">
          {STANDARD_CARDS.map((card) => {
            const isSelected = activeCardId === card.id;
            const IconComponent = card.Icon;
            return (
              <button
                key={card.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveCardId(card.id)}
                style={{
                  borderColor: isSelected ? `${card.accent}88` : undefined,
                }}
                className={`group flex flex-col justify-between rounded-2xl border p-5 text-left backdrop-blur-md transition-all duration-200 sm:p-6 cursor-pointer ${
                  isSelected
                    ? 'bg-white/[0.06] shadow-[0_16px_44px_rgba(0,0,0,0.28)]'
                    : 'border-white/[0.11] bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.05]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em]"
                      style={{ color: card.accent }}
                    >
                      <IconComponent className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{card.index}</span>
                    </span>
                    <span
                      className="font-mono text-[10px] uppercase tracking-[0.06em] transition-opacity"
                      style={{
                        color: isSelected ? card.accent : '#71717A',
                      }}
                    >
                      {isSelected ? 'Selected' : 'View'}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold tracking-[-0.02em] text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-[1.65] text-[#D4D4D8]/85">
                    {card.summary}
                  </p>
                </div>

                <p
                  className={`mt-4 border-t border-white/[0.08] pt-3.5 text-xs leading-[1.6] transition-colors ${
                    isSelected ? 'text-[#E4E4E7]' : 'text-[#A1A1AA]'
                  }`}
                >
                  {card.takeaway}
                </p>
              </button>
            );
          })}

          {/* 04 · Viewing Comfort & Reduced Motion Control */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.11] bg-white/[0.03] p-5 backdrop-blur-md sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A78BFA]">
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>04</span>
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#A1A1AA]">
                  Desktop &amp; Mobile
                </span>
              </div>
              <h3 className="mt-3 text-lg font-bold tracking-[-0.02em] text-white">
                Viewing Comfort
              </h3>
              <p className="mt-2 text-sm leading-[1.65] text-[#D4D4D8]/85">
                Clear typography, balanced contrast, and responsive layouts tuned for iOS and Android.
              </p>
            </div>

            <div className="mt-4 flex min-h-[44px] items-center justify-between gap-3 border-t border-white/[0.08] pt-3.5">
              <div className="text-left">
                <span className="block text-xs font-semibold text-white">
                  Reduced Motion Mode
                </span>
                <span className="block text-[11px] text-[#A1A1AA]">
                  {reducedMotion ? 'Calm static view active' : 'Full motion & touch effects on'}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={reducedMotion}
                aria-label="Toggle Reduced Motion Mode"
                data-no-sheen="true"
                onClick={onToggleReducedMotion}
                className="inline-flex min-h-[44px] min-w-[48px] items-center justify-end cursor-pointer"
              >
                <span
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 ${
                    reducedMotion
                      ? 'border-[#A78BFA] bg-[#A78BFA]'
                      : 'border-white/20 bg-white/10'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                      reducedMotion ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
