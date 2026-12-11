import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_ENTRIES, PortfolioEntry } from '../data/portfolioData';

function ProjectRow({ entry }: { entry: PortfolioEntry }) {
  const [hoverPos, setHoverPos] = useState({ x: 50, y: 50, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    setHoverPos({ x, y, active: true });
  };

  return (
    <article
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHoverPos((prev) => ({ ...prev, active: false }))}
      className="group relative border-b border-white/[0.08] py-8 first:border-t sm:py-9 transition-colors duration-200"
    >
      {/* Faint radial cursor hover highlight */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(420px circle at ${hoverPos.x}% ${hoverPos.y}%, rgba(255, 255, 255, 0.045), transparent 70%)`,
          opacity: hoverPos.active ? 1 : 0,
        }}
        className="pointer-events-none absolute -inset-x-4 inset-y-0 rounded-xl transition-opacity duration-300"
      />

      <div className="relative transition-transform duration-300 ease-out sm:group-hover:translate-x-[6px]">
        <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
          <h3 className="text-lg font-bold tracking-[-0.02em] text-white sm:text-xl">
            {entry.organization}
          </h3>
          <span className="font-mono text-xs tabular-nums text-[#A1A1AA]">
            {entry.period}
          </span>
        </div>

        <p className="mt-1.5 text-sm font-medium text-[#D4D4D8]">{entry.role}</p>

        <p className="mt-1.5 font-mono text-xs font-medium tabular-nums text-[#34D399]">
          {entry.metrics}
        </p>

        <p className="mt-3 max-w-[62ch] text-[15.5px] leading-[1.65] text-[#A1A1AA] sm:text-[17px]">
          {entry.description}
        </p>

        {entry.linkLabel && entry.linkUrl && (
          <div className="mt-3.5">
            <a
              href={entry.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline group/link inline-flex min-h-[44px] items-center text-sm font-medium text-white transition-colors hover:text-[#38BDF8]"
            >
              <span>{entry.linkLabel}</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-[3px] group-hover/link:-translate-y-[3px]"
                aria-hidden="true"
              />
            </a>
          </div>
        )}
      </div>
    </article>
  );
}

export function WorkSection() {
  return (
    <section
      id="work"
      aria-labelledby="work-section-heading"
      className="relative bg-[#09090B] px-5 py-20 text-white scroll-mt-16 sm:px-6 sm:py-[120px]"
    >
      <div className="mx-auto max-w-[880px]">
        <h2 id="work-section-heading" className="section-headline text-white">
          Campaigns, audits &amp; growth results
        </h2>
        <p className="mt-4 max-w-[60ch] text-base leading-[1.65] text-[#A1A1AA] sm:text-[17px]">
          Selected SEO turnarounds, Meta Ads creative scaling sprints, and Google Ads revenue
          engines built with measurable attribution.
        </p>

        <div className="mt-12 sm:mt-14">
          {PORTFOLIO_ENTRIES.map((entry) => (
            <ProjectRow key={entry.id} entry={entry} />
          ))}
        </div>
      </div>
    </section>
  );
}
