import { useEffect, useRef, useState } from 'react';
import { BarChart3, ShieldCheck, TrendingUp, Workflow, X } from 'lucide-react';

interface PixelSceneProps {
  reducedMotion: boolean;
}

interface MarginAnchorItem {
  id: string;
  index: string;
  title: string;
  detail: string;
  accent: string;
  tag: string;
  explanation: string[];
  outcome: string;
  Icon: typeof TrendingUp;
}

const MARGIN_ANCHORS: MarginAnchorItem[] = [
  {
    id: 'profit-margins',
    index: '01',
    title: 'Profit Margins First',
    detail: 'Know what you keep on every order before increasing ad spend.',
    accent: '#A78BFA',
    tag: 'UNIT ECONOMICS',
    explanation: [
      'Before pushing budgets higher, we break down what actually remains after product cost, packaging, shipping, discounts, and marketplace fees.',
      'This keeps scaling grounded in real cash kept rather than chasing bigger revenue numbers that quietly lose money.',
    ],
    outcome: 'Every campaign starts with a clear profit floor.',
    Icon: TrendingUp,
  },
  {
    id: 'smart-spend',
    index: '02',
    title: 'Smart Spend Discipline',
    detail: 'Match marketing budgets with realistic payback time and repeat orders.',
    accent: '#38BDF8',
    tag: 'BUDGET PACING',
    explanation: [
      'Not every channel pays back at the same speed. We align Meta Ads, Google Ads, and quick-commerce spend with how fast cash returns to your bank account.',
      'Steady pacing protects working capital so growth feels calm and predictable instead of chaotic.',
    ],
    outcome: 'Budgets grow at a pace your cash flow can comfortably sustain.',
    Icon: ShieldCheck,
  },
  {
    id: 'hidden-leaks',
    index: '03',
    title: 'Find Hidden Leaks',
    detail: 'Map simple workflows to spot wasted spend and slow processes early.',
    accent: '#FB7185',
    tag: 'PROCESS AUDIT',
    explanation: [
      'Quiet losses often hide in slow landing pages, unreviewed ad sets, or manual handoffs between marketing and operations.',
      'Drawing simple process flowcharts exposes where money and time slip away so fixes happen early.',
    ],
    outcome: 'Clean workflows stop small leaks from becoming expensive problems.',
    Icon: Workflow,
  },
  {
    id: 'clear-reporting',
    index: '04',
    title: 'Clear Reporting',
    detail: 'Turn SQL, Excel, and Power BI data into simple decisions you can act on.',
    accent: '#C084FC',
    tag: 'DECISION SUPPORT',
    explanation: [
      'Spreadsheets full of raw numbers slow founders down. Using SQL, Excel, and Power BI, we organize key metrics into clean snapshots anyone on the team can read in minutes.',
      'That gives everyone the same honest picture of what is working and what needs attention next.',
    ],
    outcome: 'Faster weekly decisions backed by clean, simple data.',
    Icon: BarChart3,
  },
];

export function PixelScene(_props: PixelSceneProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const isOpen = selectedId !== null;
  const activeItem = MARGIN_ANCHORS.find((item) => item.id === selectedId) ?? null;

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
      aria-label="Unit Economics and Margin Auditing"
      className="relative w-full overflow-hidden bg-transparent px-5 py-14 sm:px-6 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_40%,rgba(167,139,250,0.09),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-[980px]">
        <div className="mx-auto max-w-[820px] text-center">
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A78BFA]">
            Margin First
          </p>
          <h2 className="mt-4 text-3xl sm:text-5xl md:text-[3.5rem] font-extrabold tracking-[-0.035em] leading-[1.08] text-white">
            I anchor growth in{' '}
            <span className="text-[#C4B5FD]">unit economics &amp; margin.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-[54ch] text-base leading-[1.68] text-[#A1A1AA] sm:text-[17px]">
            Every rupee spent on marketing, commerce, or tech should lead back to real profit — click any pillar to explore.
          </p>
        </div>

        {/* Single unified translucent frosted box mirroring Personal scale. Serious craft. */}
        <div
          ref={boxRef}
          data-testid="margin-unified-box"
          className="relative mt-10 w-full overflow-hidden rounded-3xl border border-white/[0.12] bg-white/[0.03] p-4 shadow-[0_28px_80px_rgba(0,0,0,0.42)] backdrop-blur-xl sm:mt-12 sm:p-6"
        >
          <div
            className={`${
              isOpen
                ? 'pointer-events-none absolute inset-4 z-0 overflow-hidden sm:inset-6'
                : 'relative z-10'
            }`}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {MARGIN_ANCHORS.map((item) => {
                const IconComponent = item.Icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    tabIndex={isOpen ? -1 : 0}
                    aria-hidden={isOpen || undefined}
                    aria-pressed={selectedId === item.id}
                    data-no-sheen="true"
                    data-margin-card={item.id}
                    data-blurred={isOpen ? 'true' : 'false'}
                    onClick={() => setSelectedId(item.id)}
                    className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-300 sm:p-6 ${
                      isOpen
                        ? 'pointer-events-none scale-[0.98] border-white/[0.06] bg-white/[0.02] opacity-25 blur-[4px]'
                        : 'cursor-pointer border-white/[0.09] bg-white/[0.025] hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.05] hover:shadow-[0_14px_32px_rgba(0,0,0,0.28)] active:-translate-y-1'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em]"
                          style={{ color: item.accent }}
                        >
                          <IconComponent className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.index} · {item.tag}</span>
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#71717A] transition-colors group-hover:text-white">
                          Explore
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold tracking-[-0.02em] text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-[1.65] text-[#D4D4D8]/85">
                        {item.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {activeItem && (
            <div
              data-testid="margin-detail-panel"
              className="relative z-20 flex flex-col justify-between gap-5 rounded-2xl border border-white/[0.14] bg-[#09090B]/74 p-5 text-left shadow-[0_24px_64px_rgba(0,0,0,0.48)] backdrop-blur-xl sm:min-h-[300px] sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div role="tablist" aria-label="Switch margin pillar" className="flex flex-wrap items-center gap-1.5">
                  {MARGIN_ANCHORS.map((item) => {
                    const active = item.id === activeItem.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedId(item.id)}
                        style={{ borderColor: active ? item.accent : undefined }}
                        className={`min-h-[32px] cursor-pointer whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[11px] transition-all duration-200 ${
                          active
                            ? 'bg-white/[0.14] font-semibold text-white'
                            : 'border-white/10 bg-white/[0.02] text-[#A1A1AA] opacity-65 hover:text-white hover:opacity-100'
                        }`}
                      >
                        {item.index} · {item.title}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  aria-label="Back to all four margin pillars"
                  onClick={() => setSelectedId(null)}
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#D4D4D8] transition-colors hover:border-white/35 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="max-w-[65ch] space-y-3.5">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em]" style={{ color: activeItem.accent }}>
                    {activeItem.index} · {activeItem.tag}
                  </p>
                  <h3 className="mt-1.5 text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
                    {activeItem.title}
                  </h3>
                </div>
                <div className="space-y-2.5 text-sm leading-[1.72] text-[#E4E4E7]/90 sm:text-[15px]">
                  {activeItem.explanation.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-4 text-xs font-medium text-[#C4B5FD] sm:text-sm">
                {activeItem.outcome}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
