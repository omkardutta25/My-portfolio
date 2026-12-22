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
      'Led by Omkar Dutta. We align pricing, ad costs, and profit margins before scaling campaigns so every rupee earns its keep.',
    deliverables: ['Margin Audits', 'Pricing & Costs', 'Clear Reporting'],
    href: COMPANY_CONFIG.links.services,
    accent: '#A78BFA',
  },
  {
    id: 'paid',
    label: 'Paid Media',
    headline: 'Meta & Google Ads focused on real sales.',
    description:
      'Creative testing and search ads built around clear ROI and steady customer growth.',
    deliverables: ['Meta Ads', 'Google Search Ads', 'Social Media'],
    href: COMPANY_CONFIG.links.metaGoogleAds,
    accent: '#38BDF8',
  },
  {
    id: 'commerce',
    label: 'Q-Commerce & CRO',
    headline: 'Turn visitors into repeat buyers.',
    description:
      'Simpler Shopify checkouts paired with growth on Blinkit, Zepto, and Instamart.',
    deliverables: ['Shopify CRO', 'Blinkit / Zepto / Instamart', 'Retention'],
    href: COMPANY_CONFIG.links.quickCommerce,
    accent: '#C084FC',
  },
  {
    id: 'systems',
    label: 'Web, ERP & SEO',
    headline: 'Fast websites and custom software.',
    description:
      'Modern Next.js storefronts, technical SEO, and custom ERP tools built for speed and clarity.',
    deliverables: ['Next.js Websites', 'Custom ERP', 'Technical SEO'],
    href: COMPANY_CONFIG.links.webDev,
    accent: '#FBBF24',
  },
  {
    id: 'brand',
    label: 'Brand & Packaging',
    headline: 'Clear identity for online and retail.',
    description:
      'Memorable branding and print-ready packaging designed around your product costs.',
    deliverables: ['Brand Identity', 'Packaging Design', 'Label Systems'],
    href: COMPANY_CONFIG.links.branding,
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
      className="relative w-full overflow-hidden bg-transparent px-5 py-14 sm:px-6 sm:py-20"
    >
      {/* Unified dark-stage atmospheric tone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(167,139,250,0.08),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto max-w-[980px]">
        <div className="text-center max-w-[800px] mx-auto">
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A78BFA]">
            What We Do
          </p>
          <h2 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.08] text-white">
            Turning spend into steady value.
          </h2>
          <p className="mx-auto mt-4 max-w-[54ch] text-base leading-[1.65] text-[#A1A1AA]">
            Click any area to see how {COMPANY_CONFIG.shortName} helps brands grow cleanly.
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
                className={`min-h-[44px] rounded-full border px-4 py-2 text-xs sm:text-sm font-medium backdrop-blur-md transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-white bg-white text-[#09090B]'
                    : 'border-white/14 bg-white/[0.035] text-[#D4D4D8] hover:border-white/30 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Translucent frosted detail card matching the ambient theme */}
        <div className="mt-6 rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.28)] sm:p-9">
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
              <p className="mt-3 text-sm sm:text-base leading-[1.68] text-[#D4D4D8]/85">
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
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.06] px-5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:border-white/45 hover:bg-white/[0.12] whitespace-nowrap"
            >
              <span>Learn more</span>
              <ArrowUpRight className="h-4 w-4 text-[#D4D4D8]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
