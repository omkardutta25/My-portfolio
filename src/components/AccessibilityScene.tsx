import { useEffect, useRef, useState } from 'react';
import { BarChart3, CalendarCheck, GitBranch, SlidersHorizontal, X } from 'lucide-react';

interface AccessibilitySceneProps {
  reducedMotion: boolean;
  onLightSurfaceChange: (isLight: boolean) => void;
}

interface StandardCard {
  id: string;
  index: string;
  title: string;
  tag: string;
  summary: string;
  explanation: string[];
  takeaway: string;
  accent: string;
  Icon: typeof CalendarCheck;
}

const STANDARD_CARDS: StandardCard[] = [
  {
    id: 'weekly-clarity',
    index: '01',
    title: 'Weekly Clarity',
    tag: 'ALIGNMENT',
    summary: 'Plain-language check-ins connecting budgets, campaigns, and margins to one calm plan.',
    explanation: [
      'Instead of long confusing meetings or scattered chat messages, work moves around one simple weekly review covering spend, orders, and upcoming priorities.',
      'Founders always know what improved, what needs adjustment, and which decision matters most next week.',
    ],
    takeaway: 'Every stakeholder knows what moved, what stalled, and what happens next.',
    accent: '#A78BFA',
    Icon: CalendarCheck,
  },
  {
    id: 'clean-workflows',
    index: '02',
    title: 'Clean Workflows',
    tag: 'PROCESS',
    summary: 'Structured Agile sprints, clear owners, and simple checklists from brief to launch.',
    explanation: [
      'When creative, ads, and engineering follow clear steps, projects ship on time without constant firefighting.',
      'Simple flowcharts and sprint boards make ownership obvious so nothing slips between teams.',
    ],
    takeaway: 'Fewer handoff gaps between ads, creative, web, and store teams.',
    accent: '#38BDF8',
    Icon: GitBranch,
  },
  {
    id: 'reliable-reporting',
    index: '03',
    title: 'Reliable Reporting',
    tag: 'ANALYTICS',
    summary: 'Focused SQL, Excel, and Power BI snapshots built for quick founder decisions.',
    explanation: [
      'Dashboards should answer questions fast, not bury you in fifty charts nobody reads. Every metric tracks back to real orders, costs, and margins.',
      'Combining SQL, Excel, and Power BI turns messy spreadsheets into calm, trustworthy weekly insights.',
    ],
    takeaway: 'No clutter or vanity numbers — just clear inputs tied to profit.',
    accent: '#C084FC',
    Icon: BarChart3,
  },
  {
    id: 'viewing-comfort',
    index: '04',
    title: 'Viewing Comfort',
    tag: 'ACCESSIBILITY',
    summary: 'Clear typography, balanced contrast, and responsive layouts tuned for iOS and Android.',
    explanation: [
      'A good digital experience should feel comfortable on every screen — from a compact phone on mobile data to a wide desktop monitor.',
      'You can also toggle Reduced Motion Mode anytime from the motion icon in the top bar for a calmer, static view.',
    ],
    takeaway: 'Designed for readability, calm motion, and effortless mobile browsing.',
    accent: '#FB7185',
    Icon: SlidersHorizontal,
  },
];

export function AccessibilityScene({
  reducedMotion,
  onLightSurfaceChange,
}: AccessibilitySceneProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const isOpen = selectedId !== null;
  const activeCard = STANDARD_CARDS.find((c) => c.id === selectedId) ?? null;

  useEffect(() => {
    onLightSurfaceChange(false);
  }, [onLightSurfaceChange]);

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
      aria-label="Clarity, Process, Governance, and Accessibility"
      data-testid="accessibility-scene"
      className="relative w-full overflow-hidden bg-transparent px-5 py-14 sm:px-6 sm:py-20"
    >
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
          Four simple habits that keep work transparent and calm — click any habit inside the box to read more.
        </p>

        {/* Single unified translucent frosted box mirroring Personal scale. Serious craft. */}
        <div
          ref={boxRef}
          data-testid="standards-unified-box"
          className="relative mt-10 w-full overflow-hidden rounded-3xl border border-white/[0.12] bg-white/[0.03] p-4 text-left shadow-[0_28px_80px_rgba(0,0,0,0.42)] backdrop-blur-xl sm:mt-12 sm:p-6"
        >
          <div
            className={`${
              isOpen
                ? 'pointer-events-none absolute inset-4 z-0 overflow-hidden sm:inset-6'
                : 'relative z-10'
            }`}
          >
            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {STANDARD_CARDS.map((card) => {
                const IconComponent = card.Icon;
                return (
                  <button
                    key={card.id}
                    type="button"
                    tabIndex={isOpen ? -1 : 0}
                    aria-hidden={isOpen || undefined}
                    aria-pressed={selectedId === card.id}
                    data-no-sheen="true"
                    data-standard-card={card.id}
                    data-blurred={isOpen ? 'true' : 'false'}
                    onClick={() => setSelectedId(card.id)}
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
                          style={{ color: card.accent }}
                        >
                          <IconComponent className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{card.index} · {card.tag}</span>
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#71717A] transition-colors group-hover:text-white">
                          Explore
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold tracking-[-0.02em] text-white">
                        {card.title}
                      </h3>
                      <p className="mt-2 text-sm leading-[1.65] text-[#D4D4D8]/85">
                        {card.summary}
                      </p>
                    </div>

                    <p className="mt-4 border-t border-white/[0.08] pt-3.5 text-xs leading-[1.6] text-[#A1A1AA]">
                      {card.id === 'viewing-comfort'
                        ? `Reduced Motion is currently ${reducedMotion ? 'On' : 'Off'} — toggle anytime from the top bar.`
                        : card.takeaway}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {activeCard && (
            <div
              data-testid="standards-detail-panel"
              className="relative z-20 flex flex-col justify-between gap-5 rounded-2xl border border-white/[0.14] bg-[#09090B]/74 p-5 text-left shadow-[0_24px_64px_rgba(0,0,0,0.48)] backdrop-blur-xl sm:min-h-[300px] sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div role="tablist" aria-label="Switch standard" className="flex flex-wrap items-center gap-1.5">
                  {STANDARD_CARDS.map((item) => {
                    const active = item.id === activeCard.id;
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
                  aria-label="Back to all four standards"
                  onClick={() => setSelectedId(null)}
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#D4D4D8] transition-colors hover:border-white/35 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="max-w-[65ch] space-y-3.5">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em]" style={{ color: activeCard.accent }}>
                    {activeCard.index} · {activeCard.tag}
                  </p>
                  <h3 className="mt-1.5 text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
                    {activeCard.title}
                  </h3>
                </div>
                <div className="space-y-2.5 text-sm leading-[1.72] text-[#E4E4E7]/90 sm:text-[15px]">
                  {activeCard.explanation.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-4 text-xs font-medium text-[#C4B5FD] sm:text-sm">
                {activeCard.id === 'viewing-comfort'
                  ? `Reduced Motion Mode is currently ${reducedMotion ? 'On' : 'Off'} — toggle it anytime from the top header bar.`
                  : activeCard.takeaway}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
