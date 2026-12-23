import { useEffect, useRef, useState } from 'react';
import { BarChart3, Gauge, Target } from 'lucide-react';
import { UnifiedBoxNav } from './UnifiedBoxNav';

interface AnimationSceneProps {
  reducedMotion: boolean;
}

interface MomentumStage {
  id: string;
  index: string;
  shortLabel: string;
  label: string;
  headline: string;
  detail: string;
  explanation: string[];
  outcome: string;
  accent: string;
  Icon: typeof Gauge;
}

const MOMENTUM_STAGES: MomentumStage[] = [
  {
    id: 'margin',
    index: '01',
    shortLabel: 'Margins',
    label: '01 · Margins',
    headline: 'Check margins before spending more.',
    detail:
      'Review pricing, delivery costs, and ad spend so growth builds real profit instead of losses.',
    explanation: [
      'Before raising budgets, we calculate what stays in the business after product cost, packaging, shipping, payment fees, and discounts.',
      'This sets a realistic spending ceiling so campaigns bring healthy contribution profit from day one.',
    ],
    outcome: 'Scaling begins only once every order makes economic sense.',
    accent: '#A78BFA',
    Icon: Gauge,
  },
  {
    id: 'allocation',
    index: '02',
    shortLabel: 'Budgets',
    label: '02 · Budgets',
    headline: 'Put budget where results come back.',
    detail:
      'Balance paid ads, SEO, Shopify CRO, and quick commerce around clear goals and timelines.',
    explanation: [
      'Instead of spreading money evenly across every platform, budgets follow channels with the clearest demand and strongest payback speed.',
      'Paid media captures momentum while SEO and conversion improvements steadily lower repeat acquisition effort.',
    ],
    outcome: 'Every rupee works harder in channels proven to return value.',
    accent: '#38BDF8',
    Icon: Target,
  },
  {
    id: 'payback',
    index: '03',
    shortLabel: 'Reviews',
    label: '03 · Reviews',
    headline: 'Track what works and adjust calmly.',
    detail:
      'Replace guesswork with simple reports built from SQL, Excel, and Power BI.',
    explanation: [
      'Weekly reviews strip away noisy dashboards and focus on orders, profit kept, repeat purchases, and delivery bottlenecks.',
      'Calm, consistent adjustments compound small wins across months without burning ad budgets on reactive swings.',
    ],
    outcome: 'Steady weekly visibility keeps growth predictable and grounded.',
    accent: '#C084FC',
    Icon: BarChart3,
  },
];

export function AnimationScene(_props: AnimationSceneProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const isOpen = selectedId !== null;
  const activeIdx = selectedId ? MOMENTUM_STAGES.findIndex((s) => s.id === selectedId) : -1;
  const activeStage = activeIdx >= 0 ? MOMENTUM_STAGES[activeIdx] : null;

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      const box = boxRef.current;
      if (box && e.target instanceof Node && !box.contains(e.target)) {
        setSelectedId(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedId(null);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <section
      aria-label="Disciplined Momentum"
      className="relative w-full scroll-mt-20 overflow-hidden bg-transparent px-5 py-14 sm:px-6 sm:py-20"
    >
      {/* Matching ambient dark-stage glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(56,189,248,0.08),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto max-w-[980px]">
        <div className="mx-auto max-w-[820px] text-center">
          <p className="font-mono text-xs tracking-[0.06em] text-[#38BDF8]">
            Steady Growth
          </p>
          <h2 className="mt-4 text-3xl sm:text-5xl md:text-[3.5rem] font-extrabold tracking-[-0.035em] leading-[1.08] text-white" style={{ textWrap: 'balance' }}>
            With disciplined momentum behind every rupee.
          </h2>
          <p className="mx-auto mt-5 max-w-[54ch] text-base leading-[1.68] text-[#A1A1AA] sm:text-[17px]">
            No hype or guesswork — click any step to explore how healthy margins turn into steady growth.
          </p>
        </div>

        {/* Unified translucent frosted box matching the other portfolio sections */}
        <div
          ref={boxRef}
          data-testid="momentum-unified-box"
          className="relative mt-10 w-full overflow-hidden rounded-3xl border border-white/[0.12] bg-white/[0.03] p-4 shadow-[0_28px_80px_rgba(0,0,0,0.42)] backdrop-blur-xl sm:mt-12 sm:p-6"
        >
          <div
            className={`${
              isOpen
                ? 'pointer-events-none absolute inset-4 z-0 overflow-hidden sm:inset-6'
                : 'relative z-10'
            }`}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              {MOMENTUM_STAGES.map((stage) => {
                const IconComponent = stage.Icon;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    tabIndex={isOpen ? -1 : 0}
                    aria-hidden={isOpen || undefined}
                    aria-pressed={selectedId === stage.id}
                    data-no-sheen="true"
                    data-momentum-card={stage.id}
                    data-blurred={isOpen ? 'true' : 'false'}
                    onClick={() => setSelectedId(stage.id)}
                    className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-300 sm:p-6 ${
                      isOpen
                        ? 'pointer-events-none scale-[0.98] border-white/[0.06] bg-white/[0.02] opacity-25 blur-[4px]'
                        : 'cursor-pointer border-white/[0.09] bg-white/[0.025] hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.05] hover:shadow-[0_14px_32px_rgba(0,0,0,0.28)] active:-translate-y-1'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.04em]"
                          style={{ color: stage.accent }}
                        >
                          <IconComponent className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{stage.label}</span>
                        </span>
                        <span className="font-mono text-[10px] tracking-[0.04em] text-[#71717A] transition-colors group-hover:text-white">
                          Explore
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold tracking-[-0.02em] leading-[1.28] text-white">
                        {stage.headline}
                      </h3>
                      <p className="mt-2 text-sm leading-[1.62] text-[#D4D4D8]/85">
                        {stage.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {activeStage && (
            <div
              data-testid="momentum-detail-panel"
              className="relative z-20 flex flex-col justify-between gap-5 rounded-2xl border border-white/[0.14] bg-[#09090B]/74 p-5 text-left shadow-[0_24px_64px_rgba(0,0,0,0.48)] backdrop-blur-xl sm:min-h-[290px] sm:p-7"
            >
              <UnifiedBoxNav
                items={MOMENTUM_STAGES.map((stage) => ({
                  id: stage.id,
                  title: stage.shortLabel,
                  accent: stage.accent,
                }))}
                activeId={activeStage.id}
                onSelect={setSelectedId}
                onClose={() => setSelectedId(null)}
                closeLabel="Back to all three momentum stages"
              />

              <div className="max-w-[66ch] space-y-3.5">
                <div>
                  <p
                    className="font-mono text-[11px] tracking-[0.05em]"
                    style={{ color: activeStage.accent }}
                  >
                    {activeStage.label}
                  </p>
                  <h3 className="mt-1.5 text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
                    {activeStage.headline}
                  </h3>
                </div>
                <div className="space-y-2.5 text-sm leading-[1.7] text-[#E4E4E7]/90 sm:text-[15px]">
                  {activeStage.explanation.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-medium text-[#C4B5FD] sm:text-sm">
                  {activeStage.outcome}
                </p>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs tabular-nums text-[#D4D4D8]">
                    Step 0{activeIdx + 1} / 03
                  </span>
                  <div className="h-1.5 w-28 overflow-hidden rounded-full bg-white/[0.09]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${((activeIdx + 1) / MOMENTUM_STAGES.length) * 100}%`,
                        backgroundColor: activeStage.accent,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
