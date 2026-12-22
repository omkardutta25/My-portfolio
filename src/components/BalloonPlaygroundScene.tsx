import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { COMPANY_CONFIG } from '../data/portfolioData';

interface BalloonPlaygroundSceneProps {
  reducedMotion: boolean;
}

interface DisciplinePreview {
  id: string;
  label: string;
  headline: string;
  description: string;
  deliverables: string[];
  href: string;
  accent: string;
}

const DISCIPLINE_PREVIEWS: DisciplinePreview[] = [
  {
    id: 'margin',
    label: 'Margin & CFO',
    headline: 'Unit economics before media scale.',
    description:
      'Directly led by Omkar Dutta — aligning pricing, channel costs, and payback expectations so every marketing rupee supports sustainable contribution margin.',
    deliverables: ['Margin Auditing', 'CAC / LTV Structure', 'Decision Reporting'],
    href: COMPANY_CONFIG.links.unitEconomics,
    accent: '#34D399',
  },
  {
    id: 'paid',
    label: 'Paid Media',
    headline: 'Meta & Google Ads built for measurable ROI.',
    description:
      'Full-funnel acquisition architectures combining creative testing with high-intent search capture under strict studio accountability.',
    deliverables: ['Meta Ads Architecture', 'Google Search & Intent', 'Social Media Management'],
    href: COMPANY_CONFIG.links.mainSite,
    accent: '#38BDF8',
  },
  {
    id: 'commerce',
    label: 'Q-Commerce & CRO',
    headline: 'Turn high-intent traffic into repeat orders.',
    description:
      'Frictionless Shopify CRO journeys paired with Blinkit, Zepto, and Instamart category execution for modern Indian consumer brands.',
    deliverables: ['Shopify CRO Services', 'Blinkit / Zepto / Instamart', 'Retention Focus'],
    href: COMPANY_CONFIG.links.mainSite,
    accent: '#A78BFA',
  },
  {
    id: 'systems',
    label: 'Web, ERP & SEO',
    headline: 'Fast storefronts and resilient custom software.',
    description:
      'Next.js/React storefronts, technical SEO foundations, and custom ERP workflows engineered for speed and operational clarity.',
    deliverables: ['Next.js / React Storefronts', 'Custom ERP & Software', 'Technical SEO'],
    href: COMPANY_CONFIG.links.mainSite,
    accent: '#FBBF24',
  },
  {
    id: 'brand',
    label: 'Brand & Packaging',
    headline: 'Identity systems built for digital and shelf.',
    description:
      'Cohesive visual identity systems and production-ready packaging aligned with real D2C brand economics.',
    deliverables: ['Branding & Identity', 'Packaging Production', 'Label Systems'],
    href: COMPANY_CONFIG.links.mainSite,
    accent: '#FB7185',
  },
];

export function BalloonPlaygroundScene(_props: BalloonPlaygroundSceneProps) {
  const [selectedId, setSelectedId] = useState<string>(DISCIPLINE_PREVIEWS[0].id);
  const current =
    DISCIPLINE_PREVIEWS.find((d) => d.id === selectedId) ?? DISCIPLINE_PREVIEWS[0];

  return (
    <section
      aria-label="Interactive Studio Discipline Explorer"
      className="relative w-full overflow-hidden bg-[#09090B] px-5 py-14 sm:px-6 sm:py-20"
    >
      {/* Unified dark-stage atmospheric tone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(167,139,250,0.08),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto max-w-[980px]">
        <div className="text-center max-w-[820px] mx-auto">
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A78BFA]">
            Where Focus Compounds
          </p>
          <h2 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.08] text-white">
            Turning noisy spend into compounding value.
          </h2>
          <p className="mx-auto mt-4 max-w-[58ch] text-base leading-[1.65] text-[#A1A1AA]">
            Explore how each discipline inside {COMPANY_CONFIG.shortName} connects creative
            execution directly to commercial outcome.
          </p>
        </div>

        {/* Clean interactive discipline selector buttons */}
        <div
          role="tablist"
          aria-label="Select studio discipline"
          className="mt-10 flex flex-wrap items-center justify-center gap-2"
        >
          {DISCIPLINE_PREVIEWS.map((item) => {
            const active = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(item.id)}
                className={`min-h-[44px] rounded-full border px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-white bg-white text-[#09090B]'
                    : 'border-white/12 bg-white/[0.03] text-[#D4D4D8] hover:border-white/30 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Clean single elevated card displaying the chosen discipline */}
        <div className="mt-6 rounded-2xl border border-white/[0.10] bg-[#111114] p-6 sm:p-9">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-[60ch]">
              <span
                className="font-mono text-xs uppercase tracking-[0.06em]"
                style={{ color: current.accent }}
              >
                {current.label}
              </span>
              <h3 className="mt-2 text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-white">
                {current.headline}
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-[1.68] text-[#A1A1AA]">
                {current.description}
              </p>
              <p className="mt-5 font-mono text-xs text-[#E4E4E7]">
                {current.deliverables.join(' · ')}
              </p>
            </div>

            <a
              href={current.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/40 hover:bg-white/[0.06] whitespace-nowrap"
            >
              <span>Learn more</span>
              <ArrowUpRight className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
