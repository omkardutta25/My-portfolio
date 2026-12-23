import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Cpu,
  Layers,
  Megaphone,
  Package,
  TrendingUp,
} from 'lucide-react';
import { COMPANY_CONFIG } from '../data/portfolioData';
import { UnifiedBoxNav } from './UnifiedBoxNav';

interface BalloonPlaygroundSceneProps {
  reducedMotion: boolean;
}

interface DisciplinePreview {
  id: string;
  index: string;
  label: string;
  headline: string;
  description: string;
  detailPoints: string[];
  deliverables: string[];
  href: string;
  accent: string;
  Icon: typeof TrendingUp;
}

const DISCIPLINE_PREVIEWS: DisciplinePreview[] = [
  {
    id: 'margin',
    index: '01',
    label: 'Margin & CFO',
    headline: 'Unit economics before media scale.',
    description:
      'Led by Omkar Dutta. We align pricing, ad costs, and profit margins before scaling campaigns so every rupee earns its keep.',
    detailPoints: [
      'Breaks down landed cost, packaging, delivery, and marketplace fees before setting acquisition caps.',
      'Pairs CFO oversight directly with marketing execution so creative growth stays profitable.',
    ],
    deliverables: ['Margin Audits', 'Pricing & Costs', 'Clear Reporting'],
    href: COMPANY_CONFIG.links.services,
    accent: '#A78BFA',
    Icon: TrendingUp,
  },
  {
    id: 'paid',
    index: '02',
    label: 'Paid Media',
    headline: 'Meta & Google Ads focused on real sales.',
    description:
      'Creative testing and search ads built around clear ROI and steady customer growth.',
    detailPoints: [
      'Structures campaigns around contribution profit and payback timelines instead of vanity clicks.',
      'Combines disciplined ad creative cycles with high-intent search capture.',
    ],
    deliverables: ['Meta Ads', 'Google Search Ads', 'Social Media'],
    href: COMPANY_CONFIG.links.metaGoogleAds,
    accent: '#38BDF8',
    Icon: Megaphone,
  },
  {
    id: 'commerce',
    index: '03',
    label: 'Q-Commerce & CRO',
    headline: 'Turn visitors into repeat buyers.',
    description:
      'Simpler Shopify checkouts paired with growth on Blinkit, Zepto, and Instamart.',
    detailPoints: [
      'Removes friction across product pages, cart flows, and mobile checkout journeys.',
      'Builds shelf visibility and reorder momentum across leading quick-commerce platforms.',
    ],
    deliverables: ['Shopify CRO', 'Blinkit / Zepto / Instamart', 'Retention'],
    href: COMPANY_CONFIG.links.quickCommerce,
    accent: '#C084FC',
    Icon: Layers,
  },
  {
    id: 'systems',
    index: '04',
    label: 'Web, ERP & SEO',
    headline: 'Fast websites and custom software.',
    description:
      'Modern Next.js storefronts, technical SEO, and custom ERP tools built for speed and clarity.',
    detailPoints: [
      'Engineered for fast mobile loads, clean semantic structure, and dependable uptime.',
      'Connects storefront activity directly with internal operations and reporting.',
    ],
    deliverables: ['Next.js Websites', 'Custom ERP', 'Technical SEO'],
    href: COMPANY_CONFIG.links.webDev,
    accent: '#FBBF24',
    Icon: Cpu,
  },
  {
    id: 'brand',
    index: '05',
    label: 'Brand & Packaging',
    headline: 'Clear identity for online and retail.',
    description:
      'Memorable branding and print-ready packaging designed around your product costs.',
    detailPoints: [
      'Balances visual shelf appeal with realistic per-unit print and material economics.',
      'Creates unified brand assets across digital ads, storefronts, and retail shelves.',
    ],
    deliverables: ['Brand Identity', 'Packaging Design', 'Label Systems'],
    href: COMPANY_CONFIG.links.branding,
    accent: '#FB7185',
    Icon: Package,
  },
];

export function BalloonPlaygroundScene(_props: BalloonPlaygroundSceneProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const isOpen = selectedId !== null;
  const activeItem = DISCIPLINE_PREVIEWS.find((d) => d.id === selectedId) ?? null;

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
      aria-label="Interactive Studio Discipline Explorer"
      className="relative w-full scroll-mt-20 overflow-hidden bg-transparent px-5 py-14 sm:px-6 sm:py-20"
    >
      {/* Unified dark-stage atmospheric tone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(167,139,250,0.08),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto max-w-[980px]">
        <div className="mx-auto max-w-[800px] text-center">
          <p className="font-mono text-xs tracking-[0.06em] text-[#A78BFA]">
            What We Do
          </p>
          <h2 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.08] text-white" style={{ textWrap: 'balance' }}>
            Turning spend into steady value.
          </h2>
          <p className="mx-auto mt-4 max-w-[54ch] text-base leading-[1.65] text-[#A1A1AA]">
            Click any area inside the box to see how {COMPANY_CONFIG.shortName} helps brands grow cleanly.
          </p>
        </div>

        {/* Unified translucent frosted box matching AnimationScene, PixelScene, and WorkSection */}
        <div
          ref={boxRef}
          data-testid="studio-value-unified-box"
          className="relative mt-10 w-full overflow-hidden rounded-3xl border border-white/[0.12] bg-white/[0.03] p-4 shadow-[0_28px_80px_rgba(0,0,0,0.42)] backdrop-blur-xl sm:mt-12 sm:p-6"
        >
          <div
            className={`${
              isOpen
                ? 'pointer-events-none absolute inset-4 z-0 overflow-hidden sm:inset-6'
                : 'relative z-10'
            }`}
          >
            {/* Balanced 3-on-top / 2-on-bottom symmetric grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 sm:gap-4">
              {DISCIPLINE_PREVIEWS.map((item, idx) => {
                const IconComponent = item.Icon;
                const spanClass =
                  idx < 3
                    ? 'lg:col-span-2'
                    : idx === 3
                      ? 'lg:col-span-3'
                      : 'sm:col-span-2 lg:col-span-3';
                return (
                  <button
                    key={item.id}
                    type="button"
                    tabIndex={isOpen ? -1 : 0}
                    aria-hidden={isOpen || undefined}
                    aria-pressed={selectedId === item.id}
                    data-no-sheen="true"
                    data-value-card={item.id}
                    data-blurred={isOpen ? 'true' : 'false'}
                    onClick={() => setSelectedId(item.id)}
                    className={`${spanClass} group flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-300 sm:p-6 ${
                      isOpen
                        ? 'pointer-events-none scale-[0.98] border-white/[0.06] bg-white/[0.02] opacity-25 blur-[4px]'
                        : 'cursor-pointer border-white/[0.09] bg-white/[0.025] hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.05] hover:shadow-[0_14px_32px_rgba(0,0,0,0.28)] active:-translate-y-1'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.04em]"
                          style={{ color: item.accent }}
                        >
                          <IconComponent className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.index} · {item.label}</span>
                        </span>
                        <span className="font-mono text-[10px] tracking-[0.04em] text-[#71717A] transition-colors group-hover:text-white">
                          Explore
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold tracking-[-0.02em] leading-[1.28] text-white">
                        {item.headline}
                      </h3>
                      <p className="mt-2 text-sm leading-[1.6] text-[#D4D4D8]/85">
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {activeItem && (
            <div
              data-testid="studio-value-detail-panel"
              className="relative z-20 flex flex-col justify-between gap-5 rounded-2xl border border-white/[0.14] bg-[#09090B]/74 p-5 text-left shadow-[0_24px_64px_rgba(0,0,0,0.48)] backdrop-blur-xl sm:min-h-[300px] sm:p-7"
            >
              <UnifiedBoxNav
                items={DISCIPLINE_PREVIEWS.map((item) => ({
                  id: item.id,
                  title: item.label,
                  accent: item.accent,
                }))}
                activeId={activeItem.id}
                onSelect={setSelectedId}
                onClose={() => setSelectedId(null)}
                closeLabel="Back to all five studio areas"
              />

              <div className="max-w-[66ch] space-y-3.5">
                <div>
                  <p
                    className="font-mono text-[11px] tracking-[0.05em]"
                    style={{ color: activeItem.accent }}
                  >
                    {activeItem.index} · {activeItem.label}
                  </p>
                  <h3 className="mt-1.5 text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
                    {activeItem.headline}
                  </h3>
                </div>
                <p className="text-sm leading-[1.68] text-[#E4E4E7]/90 sm:text-[15px]">
                  {activeItem.description}
                </p>
                <div className="space-y-2 text-sm leading-[1.68] text-[#A1A1AA]">
                  {activeItem.detailPoints.map((pt) => (
                    <p key={pt}>{pt}</p>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-4 border-t border-white/[0.08] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-mono text-xs text-[#E4E4E7]">
                  {activeItem.deliverables.join(' · ')}
                </p>

                <a
                  href={activeItem.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.06] px-5 py-2 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:border-white/45 hover:bg-white/[0.12] whitespace-nowrap"
                >
                  <span>Learn more</span>
                  <ArrowUpRight className="h-4 w-4 text-[#D4D4D8]" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
