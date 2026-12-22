import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, X } from 'lucide-react';
import {
  CAPABILITY_PILLARS,
  COMPANY_CONFIG,
  EDUCATION_LIST,
  EXPERIENCE_TIMELINE,
  ExperienceEntry,
  LEADERSHIP_AND_HONORS,
  STUDIO_DISCIPLINES,
  STUDIO_METRICS,
} from '../data/portfolioData';

const CAPABILITY_EXPLANATIONS: Record<string, { accent: string; detail: string; note: string }> = {
  'analytics-reporting': {
    accent: '#A78BFA',
    detail:
      'I pull scattered numbers from spreadsheets, sales logs, and ad dashboards into clean views you can read in minutes. That makes it easier to spot which products earn healthy margins, where money leaks out, and what deserves attention next.',
    note: 'Built across PGDM Business Analytics coursework and internship reporting work.',
  },
  'client-advisory': {
    accent: '#38BDF8',
    detail:
      'Clear communication removes guesswork during onboarding and ongoing decisions. Having handled consultative conversations for financial products, I focus on listening first, answering objections plainly, and keeping expectations realistic.',
    note: 'Grounded in full-time client advisory work with Kotak Business Loan at Teleperformance.',
  },
  'process-agile': {
    accent: '#C084FC',
    detail:
      'Strong plans fall apart when handoffs are unclear. I map workflows into simple diagrams, define who owns each step, and break work into steady weekly sprints so marketing, design, and engineering stay aligned without last-minute delays.',
    note: 'Supported by Cloud Counselage process mapping, NPTEL PM, and Agile Scrum training.',
  },
  'marketing-comm': {
    accent: '#FB7185',
    detail:
      'Good creative works best when it speaks to real customer expectations instead of guesswork. I help shape clear messaging, campaign briefs, and simple decks that connect brand ideas directly to why buyers choose and trust you.',
    note: 'Applied during the Klay Barista Cafe live marketing strategy project at MSRIM.',
  },
  'ai-foundations': {
    accent: '#FBBF24',
    detail:
      'Modern tools save hours when used practically. Combining computer applications fundamentals with hands-on AI and Power BI workflows, I speed up research, document cleanup, and early analysis so the team spends more time on decisions.',
    note: 'Rooted in BCA Computer Applications and hands-on Power BI & AI workshop training.',
  },
};

const DISCIPLINE_DETAILS: Record<string, { accent: string; explanation: string; cfoLens: string }> = {
  'unit-economics': {
    accent: '#A78BFA',
    explanation:
      'We audit every cost layer — product cost, packaging, delivery, discounts, and ad spend — so scaling starts with healthy unit margins and predictable cash flow.',
    cfoLens: 'Directly led by Omkar Dutta as Co-founder & CFO.',
  },
  'paid-ads': {
    accent: '#38BDF8',
    explanation:
      'Meta Ads and Google Search campaigns structured around real purchases and payback targets, paired with disciplined creative testing instead of vanity clicks.',
    cfoLens: 'Budgets are paced against real contribution margin, not raw reach.',
  },
  'social-media': {
    accent: '#C084FC',
    explanation:
      'Consistent storytelling, content planning, and community presence that build long-term brand trust and warm up buyers before they click an ad.',
    cfoLens: 'Balanced cadence that lowers reliance on expensive one-off ad pushes.',
  },
  'web-erp-seo': {
    accent: '#38BDF8',
    explanation:
      'Fast, mobile-first Next.js/React storefronts, technical SEO hygiene, and custom internal ERP tools that remove slow manual spreadsheet bottlenecks.',
    cfoLens: 'Faster pages and cleaner systems turn existing traffic into higher net revenue.',
  },
  branding: {
    accent: '#FB7185',
    explanation:
      'Cohesive visual identity systems, typography, and design language that help young brands feel memorable and trustworthy from the very first glance.',
    cfoLens: 'Clear positioning supports stronger pricing power and healthier margins.',
  },
  'ecommerce-cro': {
    accent: '#A78BFA',
    explanation:
      'Focused Shopify improvements across product pages, cart flow, and checkout so more visitors complete their order smoothly on mobile and desktop.',
    cfoLens: 'Small conversion lifts multiply the return on every rupee already spent on ads.',
  },
  'quick-commerce': {
    accent: '#FBBF24',
    explanation:
      'Catalog positioning, stock planning, and visibility campaigns across Blinkit, Zepto, and Instamart built to match rapid local demand.',
    cfoLens: 'Evaluated closely with platform commissions and fulfillment fees in mind.',
  },
  packaging: {
    accent: '#C4B5FD',
    explanation:
      'Print-ready packaging and label production designed to stand out on retail shelves and feel rewarding during unboxing without inflating per-unit costs.',
    cfoLens: 'Materials and print runs are aligned directly with target product margins.',
  },
};

function DisciplinesUnifiedBox() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const isOpen = selectedId !== null;
  const activeDiscipline = STUDIO_DISCIPLINES.find((d) => d.id === selectedId) ?? null;
  const activeDetail = activeDiscipline ? DISCIPLINE_DETAILS[activeDiscipline.id] : null;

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
    <div
      ref={boxRef}
      data-testid="disciplines-unified-box"
      className="relative mt-9 w-full overflow-hidden rounded-3xl border border-white/[0.12] bg-white/[0.03] p-4 shadow-[0_28px_80px_rgba(0,0,0,0.42)] backdrop-blur-xl sm:p-6"
    >
      <div
        className={`${
          isOpen
            ? 'pointer-events-none absolute inset-4 z-0 overflow-hidden sm:inset-6'
            : 'relative z-10'
        }`}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-3.5">
          {STUDIO_DISCIPLINES.map((discipline) => {
            const detail = DISCIPLINE_DETAILS[discipline.id];
            const accent = detail?.accent ?? '#A78BFA';
            return (
              <button
                key={discipline.id}
                type="button"
                tabIndex={isOpen ? -1 : 0}
                aria-hidden={isOpen || undefined}
                aria-pressed={selectedId === discipline.id}
                data-no-sheen="true"
                data-discipline-card={discipline.id}
                data-blurred={isOpen ? 'true' : 'false'}
                onClick={() => setSelectedId(discipline.id)}
                className={`group flex min-h-[144px] flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-300 ${
                  isOpen
                    ? 'pointer-events-none scale-[0.98] border-white/[0.06] bg-white/[0.02] opacity-25 blur-[4px]'
                    : 'cursor-pointer border-white/[0.09] bg-white/[0.025] hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.05] hover:shadow-[0_14px_30px_rgba(0,0,0,0.28)] active:-translate-y-1'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] tabular-nums" style={{ color: accent }}>
                      {discipline.index}
                    </span>
                    {discipline.ledByOmkar ? (
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#C4B5FD]">
                        CFO Led
                      </span>
                    ) : (
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#71717A] group-hover:text-white transition-colors">
                        Explore
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2.5 text-[14.5px] font-bold leading-snug tracking-[-0.015em] text-white">
                    {discipline.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-[1.55] text-[#A1A1AA] group-hover:text-[#D4D4D8] transition-colors">
                    {discipline.subtitle}
                  </p>
                </div>

                <span className="mt-3 font-mono text-[10px] uppercase tracking-[0.06em] text-[#71717A] group-hover:text-[#C4B5FD] transition-colors">
                  View details
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {activeDiscipline && activeDetail && (
        <div
          data-testid="disciplines-detail-panel"
          className="relative z-20 flex flex-col justify-between gap-5 rounded-2xl border border-white/[0.14] bg-[#09090B]/74 p-5 text-left shadow-[0_24px_64px_rgba(0,0,0,0.48)] backdrop-blur-xl sm:min-h-[300px] sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div role="tablist" aria-label="Switch studio discipline" className="flex flex-wrap items-center gap-1.5">
              {STUDIO_DISCIPLINES.map((item) => {
                const active = item.id === activeDiscipline.id;
                const itemAccent = DISCIPLINE_DETAILS[item.id]?.accent ?? '#A78BFA';
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedId(item.id)}
                    style={{ borderColor: active ? itemAccent : undefined }}
                    className={`min-h-[30px] cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] transition-all duration-200 ${
                      active
                        ? 'bg-white/[0.14] font-semibold text-white'
                        : 'border-white/10 bg-white/[0.02] text-[#A1A1AA] opacity-65 hover:text-white hover:opacity-100'
                    }`}
                  >
                    {item.index} · {item.title.split(' ')[0]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-label="Back to all studio disciplines"
              onClick={() => setSelectedId(null)}
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#D4D4D8] transition-colors hover:border-white/35 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="max-w-[66ch] space-y-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em]" style={{ color: activeDetail.accent }}>
                {activeDiscipline.index} · {COMPANY_CONFIG.shortName}{activeDiscipline.ledByOmkar ? ' · Directly led by Omkar' : ''}
              </p>
              <h3 className="mt-1.5 text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
                {activeDiscipline.title}
              </h3>
            </div>
            <p className="text-sm leading-[1.72] text-[#E4E4E7]/90 sm:text-[15px]">
              {activeDetail.explanation}
            </p>
            <p className="text-xs font-medium text-[#C4B5FD] sm:text-sm">
              CFO Lens: {activeDetail.cfoLens}
            </p>
          </div>

          <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-[#A1A1AA]">
              Click outside this box anytime to return to all eight disciplines.
            </span>
            <a
              href={activeDiscipline.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.08] px-5 py-2 text-xs font-medium text-white transition-colors hover:border-white/45 hover:bg-white/[0.14] whitespace-nowrap"
            >
              <span>Visit service page</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function CapabilitiesUnifiedBox() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const isOpen = selectedId !== null;
  const activePillar = CAPABILITY_PILLARS.find((p) => p.id === selectedId) ?? null;
  const activeExtra = activePillar ? CAPABILITY_EXPLANATIONS[activePillar.id] : null;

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
    <div
      ref={boxRef}
      data-testid="capabilities-unified-box"
      className="relative mt-8 w-full max-w-[820px] overflow-hidden rounded-2xl border border-white/[0.11] bg-white/[0.025] p-3.5 shadow-[0_22px_64px_rgba(0,0,0,0.38)] backdrop-blur-xl sm:p-5"
    >
      {/* Background 5-item grid (stays inside the compact box & softly blurs when an option is clicked) */}
      <div
        className={`${
          isOpen
            ? 'pointer-events-none absolute inset-3.5 z-0 overflow-hidden sm:inset-5'
            : 'relative z-10'
        }`}
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
          {CAPABILITY_PILLARS.map((pillar, idx) => {
            const extra = CAPABILITY_EXPLANATIONS[pillar.id];
            const accent = extra?.accent ?? '#A78BFA';
            const isLastOdd = idx === CAPABILITY_PILLARS.length - 1 && CAPABILITY_PILLARS.length % 2 === 1;
            return (
              <button
                key={pillar.id}
                type="button"
                tabIndex={isOpen ? -1 : 0}
                aria-hidden={isOpen || undefined}
                aria-pressed={selectedId === pillar.id}
                data-no-sheen="true"
                data-capability-card={pillar.id}
                data-blurred={isOpen ? 'true' : 'false'}
                onClick={() => setSelectedId(pillar.id)}
                className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-300 ${
                  isLastOdd ? 'sm:col-span-2' : ''
                } ${
                  isOpen
                    ? 'pointer-events-none scale-[0.98] border-white/[0.05] bg-white/[0.02] opacity-25 blur-[4px]'
                    : 'cursor-pointer border-white/[0.08] bg-white/[0.025] hover:-translate-y-1 hover:border-white/[0.22] hover:bg-white/[0.05] hover:shadow-[0_12px_28px_rgba(0,0,0,0.28)] active:-translate-y-1 active:shadow-[0_12px_28px_rgba(0,0,0,0.28)]'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[11px] tabular-nums" style={{ color: accent }}>
                      {pillar.index}
                    </span>
                    <span className="truncate font-mono text-[10px] text-[#71717A]">
                      {pillar.sourceLabel}
                    </span>
                  </div>
                  <h3 className="mt-2 text-[15px] font-bold tracking-[-0.015em] text-white sm:text-base">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-[1.55] text-[#A1A1AA] group-hover:text-[#D4D4D8] transition-colors sm:text-[13px]">
                    {pillar.clientValue}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
                  <span className="truncate font-mono text-[10px] text-[#A78BFA]">
                    {pillar.tools.join(' · ')}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.06em] text-[#71717A] transition-colors group-hover:text-white">
                    Details
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact focused explanation inside the exact same box */}
      {activePillar && activeExtra && (
        <div
          data-testid="capabilities-detail-panel"
          className="relative z-20 flex flex-col justify-between gap-4 rounded-xl border border-white/[0.14] bg-[#09090B]/74 p-4 text-left shadow-[0_20px_48px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:min-h-[268px] sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/[0.08] pb-3">
            <div
              role="tablist"
              aria-label="Switch core capability"
              className="flex flex-wrap items-center gap-1.5"
            >
              {CAPABILITY_PILLARS.map((item) => {
                const active = item.id === activePillar.id;
                const itemAccent = CAPABILITY_EXPLANATIONS[item.id]?.accent ?? '#A78BFA';
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedId(item.id)}
                    style={{ borderColor: active ? itemAccent : undefined }}
                    className={`min-h-[30px] cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] transition-all duration-200 ${
                      active
                        ? 'bg-white/[0.14] font-semibold text-white'
                        : 'border-white/10 bg-white/[0.02] text-[#A1A1AA] opacity-65 hover:text-white hover:opacity-100'
                    }`}
                  >
                    {item.index} · {item.title.split(' ')[0]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-label="Back to all skills"
              onClick={() => setSelectedId(null)}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#D4D4D8] transition-colors hover:border-white/35 hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="max-w-[60ch] space-y-2.5">
            <div>
              <p
                className="font-mono text-[10.5px] uppercase tracking-[0.08em]"
                style={{ color: activeExtra.accent }}
              >
                {activePillar.index} · {activePillar.sourceLabel}
              </p>
              <h3 className="mt-1 text-xl font-bold tracking-[-0.02em] text-white sm:text-2xl">
                {activePillar.title}
              </h3>
            </div>

            <p className="text-sm leading-[1.68] text-[#E4E4E7]/90">
              {activeExtra.detail}
            </p>
          </div>

          <div className="space-y-2 border-t border-white/[0.08] pt-3">
            <p className="text-xs leading-[1.55] text-[#D4D4D8]">
              {activePillar.skills.join(' · ')}
            </p>
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-mono text-[11px] text-[#A78BFA]">
                Tools: {activePillar.tools.join(' · ')}
              </p>
              <p className="font-mono text-[10.5px] text-[#71717A]">{activeExtra.note}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ExperienceRow({ entry }: { entry: ExperienceEntry }) {
  const [expanded, setExpanded] = useState(Boolean(entry.isCurrent));

  return (
    <article className="border-b border-white/[0.08] py-7 first:border-t sm:py-8">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
        <div className="min-w-0">
          <h3 className="text-lg font-bold tracking-[-0.02em] text-white sm:text-xl">
            {entry.organization}
          </h3>
          <p className="mt-1 text-sm font-medium text-[#D4D4D8]">
            {entry.role}
          </p>
        </div>
        <div className="flex flex-col sm:items-end gap-0.5 shrink-0">
          <span className="font-mono text-xs tabular-nums text-[#E4E4E7]">
            {entry.period}
          </span>
          <span className="font-mono text-[11px] text-[#71717A]">
            {entry.entityTag}
          </span>
        </div>
      </div>

      <p className="mt-3 max-w-[65ch] text-[15px] leading-[1.65] text-[#A1A1AA] sm:text-base">
        {entry.summary}
      </p>

      <div className="mt-4">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-controls={`exp-details-${entry.id}`}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#38BDF8] transition-colors hover:text-white cursor-pointer"
        >
          <span>{expanded ? 'Hide details' : 'View key highlights'}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              expanded ? 'rotate-180' : 'rotate-0'
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {expanded && (
        <div id={`exp-details-${entry.id}`} className="mt-3 space-y-3 pt-1">
          <ul className="space-y-2 text-sm leading-[1.6] text-[#D4D4D8]">
            {entry.highlights.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span aria-hidden="true" className="text-[#A78BFA] shrink-0">
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {entry.skills && entry.skills.length > 0 && (
            <p className="font-mono text-[11px] text-[#A1A1AA]">
              {entry.skills.join(' · ')}
            </p>
          )}

          <p className="font-mono text-[11px] text-[#71717A]">
            {entry.sourceNote}
          </p>
        </div>
      )}
    </article>
  );
}

export function WorkSection() {
  return (
    <section
      id="work"
      aria-label="Executive Profile, Capabilities, and Experience"
      className="relative bg-transparent px-5 py-20 text-white scroll-mt-16 sm:px-6 sm:py-[112px]"
    >
      <div className="mx-auto max-w-[980px] space-y-24 sm:space-y-28">
        {/* 1. Studio-Wide Proof Strip (Explicitly attributed to Desi Muchads) */}
        <div aria-labelledby="studio-proof-heading">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline border-b border-white/[0.08] pb-4">
            <h2
              id="studio-proof-heading"
              className="font-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]"
            >
              {COMPANY_CONFIG.name} · Studio Metrics
            </h2>
            <span className="font-mono text-[11px] text-[#71717A]">
              Agency-wide proof points — not solo resume claims
            </span>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-8 max-w-[560px]">
            {STUDIO_METRICS.map((metric) => (
              <div key={metric.label} className="min-w-0">
                <p className="text-3xl font-extrabold tracking-[-0.03em] tabular-nums text-white sm:text-4xl">
                  {metric.value}
                </p>
                <p className="mt-1.5 text-sm font-medium text-[#D4D4D8]">
                  {metric.label}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-[#71717A]">
                  {metric.attribution}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Strategic Alignment — Why a CFO Sits at the Core of Growth */}
        <div aria-labelledby="alignment-heading">
          <div className="max-w-[68ch]">
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A78BFA]">
              Strategic Alignment · {COMPANY_CONFIG.tagline}
            </p>
            <h2 id="alignment-heading" className="section-headline mt-3 text-white">
              Why a CFO sits at the core of growth
            </h2>
            <p className="mt-4 text-base leading-[1.7] text-[#A1A1AA] sm:text-[17px]">
              Great marketing and fast websites only pay off when the numbers work. At{' '}
              {COMPANY_CONFIG.shortName}, I keep campaigns, pricing, and reporting grounded in real profit.
            </p>
          </div>

          <DisciplinesUnifiedBox />

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <a
              href={COMPANY_CONFIG.links.services}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline min-h-[40px] font-medium text-[#A78BFA] hover:text-white"
            >
              <span>All Studio Services</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={COMPANY_CONFIG.links.about}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline min-h-[40px] text-[#D4D4D8] hover:text-white"
            >
              <span>About &amp; Leadership</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={COMPANY_CONFIG.links.contact}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline min-h-[40px] text-[#D4D4D8] hover:text-white"
            >
              <span>Book a Call</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* 3. Expertise & Capabilities — Compact unified frosted box */}
        <div aria-labelledby="capabilities-heading">
          <div className="max-w-[62ch]">
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]">
              Core Skills
            </p>
            <h2 id="capabilities-heading" className="section-headline mt-3 text-white">
              What I bring to the table
            </h2>
            <p className="mt-3 text-base leading-[1.65] text-[#A1A1AA]">
              Select any capability inside the box to read how it helps teams — click outside to return.
            </p>
          </div>

          <CapabilitiesUnifiedBox />
        </div>

        {/* 4. Consolidated Experience Timeline */}
        <div aria-labelledby="timeline-heading">
          <div className="max-w-[64ch]">
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]">
              Verified Record
            </p>
            <h2 id="timeline-heading" className="section-headline mt-3 text-white">
              Experience &amp; roles
            </h2>
          </div>

          <div className="mt-10">
            {EXPERIENCE_TIMELINE.map((entry) => (
              <ExperienceRow key={entry.id} entry={entry} />
            ))}
          </div>
        </div>

        {/* 5. Education & Campus Leadership (PGDM & BCA without marks + COSCA Club Head at MSRIM) */}
        <div aria-labelledby="education-heading" className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-14">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]">
              Academic Background
            </p>
            <h2 id="education-heading" className="section-headline mt-3 text-white">
              Education
            </h2>

            <div className="mt-8 border-t border-white/[0.08]">
              {EDUCATION_LIST.map((edu) => (
                <div key={edu.id} className="border-b border-white/[0.08] py-5">
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                    <h3 className="text-[15px] font-bold tracking-[-0.015em] text-white sm:text-base">
                      {edu.institution}
                    </h3>
                    <span className="font-mono text-xs tabular-nums text-[#71717A] shrink-0">
                      {edu.period}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#D4D4D8]">{edu.degree}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A78BFA]">
              Campus Leadership
            </p>
            <h2 className="section-headline mt-3 text-white">
              Leadership
            </h2>

            <div className="mt-8 border-t border-white/[0.08]">
              {LEADERSHIP_AND_HONORS.map((item) => (
                <div key={item.id} className="border-b border-white/[0.08] py-5">
                  <h3 className="text-[15px] font-bold tracking-[-0.015em] text-white sm:text-base">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#D4D4D8]">{item.organization}</p>
                  <p className="mt-2 max-w-[46ch] text-sm leading-[1.6] text-[#A1A1AA]">
                    Served as Head of the COSCA Club at MSRIM, leading student coordination,
                    communication, and team collaboration across club initiatives.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
