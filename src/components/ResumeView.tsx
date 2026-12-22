import { ArrowLeft, ArrowUpRight, Printer } from 'lucide-react';
import {
  COMPANY_CONFIG,
  CONSOLIDATED_SKILLS,
  EXECUTIVE_PROFILE,
  EXPERIENCE_TIMELINE,
  SOCIAL_LINKS,
  STUDIO_METRICS,
} from '../data/portfolioData';

interface ResumeViewProps {
  onBackHome: () => void;
}

export function ResumeView({ onBackHome }: ResumeViewProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="print-resume min-h-screen bg-[#09090B] px-5 sm:px-6 pb-24 pt-24 sm:pt-28 text-white">
      <article className="mx-auto max-w-[880px]">
        {/* Top utility row */}
        <div className="no-print mb-10 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[44px] items-center gap-2 text-sm text-[#A1A1AA] transition-colors hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Overview</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08] whitespace-nowrap cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>
        </div>

        {/* Executive Master CV Header */}
        <header className="border-b border-white/[0.12] pb-9 print-avoid-break">
          <h1 className="text-4xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl">
            {EXECUTIVE_PROFILE.name}
          </h1>
          <p className="mt-2 text-base font-medium text-[#38BDF8]">
            {EXECUTIVE_PROFILE.title} · {COMPANY_CONFIG.name}
          </p>
          <p className="print-muted mt-1 text-xs font-mono text-[#A1A1AA]">
            {EXECUTIVE_PROFILE.hqFull}
          </p>

          <div className="print-muted mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs sm:text-sm text-[#A1A1AA]">
            <a
              href={`mailto:${EXECUTIVE_PROFILE.email}`}
              className="hover:text-white transition-colors"
            >
              {EXECUTIVE_PROFILE.email}
            </a>
            <span aria-hidden="true" className="text-[#52525B]">·</span>
            <a
              href={SOCIAL_LINKS.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#34D399] transition-colors"
            >
              {EXECUTIVE_PROFILE.phoneDisplay}
            </a>
            <span aria-hidden="true" className="text-[#52525B]">·</span>
            <a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              linkedin.com/in/reodomkar
            </a>
            <span aria-hidden="true" className="text-[#52525B]">·</span>
            <a
              href={COMPANY_CONFIG.links.mainSite}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              desimuchads.in
            </a>
          </div>

          <p className="print-muted mt-5 max-w-[68ch] text-[15px] leading-[1.68] text-[#D4D4D8]">
            {EXECUTIVE_PROFILE.summary}
          </p>
        </header>

        {/* Studio Proof Points — Explicitly Attributed */}
        <section
          aria-labelledby="cv-studio-heading"
          className="border-b border-white/[0.08] py-7 print-avoid-break"
        >
          <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
            <h2
              id="cv-studio-heading"
              className="font-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]"
            >
              {COMPANY_CONFIG.shortName} Studio Metrics
            </h2>
            <span className="print-muted font-mono text-[11px] text-[#71717A]">
              Company-wide metrics (separate from solo resume records)
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {STUDIO_METRICS.map((m) => (
              <div key={m.label}>
                <p className="text-xl font-bold tabular-nums text-white">{m.value}</p>
                <p className="print-muted text-xs text-[#A1A1AA]">{m.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Experience Timeline */}
        <section aria-labelledby="cv-experience-heading" className="border-b border-white/[0.08] py-9">
          <h2
            id="cv-experience-heading"
            className="text-lg font-semibold tracking-[-0.02em] text-white"
          >
            Leadership, Experience, Internships &amp; Live Projects
          </h2>
          <div className="mt-6 space-y-7">
            {EXPERIENCE_TIMELINE.map((entry) => (
              <div key={entry.id} className="print-avoid-break">
                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                  <h3 className="text-base font-semibold text-white">
                    {entry.organization}
                  </h3>
                  <span className="print-muted font-mono text-xs tabular-nums text-[#A1A1AA]">
                    {entry.period}
                  </span>
                </div>
                <p className="print-muted mt-0.5 text-sm font-medium text-[#D4D4D8]">
                  {entry.role} · <span className="font-normal text-[#A1A1AA]">{entry.entityTag}</span>
                </p>
                <ul className="print-muted mt-2.5 space-y-1.5 text-sm leading-[1.6] text-[#A1A1AA]">
                  {entry.highlights.map((bullet) => (
                    <li key={bullet} className="flex gap-2">
                      <span aria-hidden="true">—</span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Consolidated Skills & Languages */}
        <section aria-labelledby="cv-skills-heading" className="pt-9 print-avoid-break">
          <h2
            id="cv-skills-heading"
            className="text-lg font-semibold tracking-[-0.02em] text-white"
          >
            Consolidated Skills &amp; Languages
          </h2>
          <p className="print-muted mt-4 text-sm leading-[1.75] text-[#D4D4D8]">
            {CONSOLIDATED_SKILLS.join(' · ')}
          </p>

          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.06em] text-[#A1A1AA]">
                Languages
              </h3>
              <p className="print-muted mt-2.5 text-sm text-[#D4D4D8]">
                {EXECUTIVE_PROFILE.languages.join(' · ')}
              </p>
            </div>

            <div className="no-print">
              <h3 className="font-mono text-xs uppercase tracking-[0.06em] text-[#A1A1AA]">
                Studio Links
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-4 text-xs">
                <a
                  href={COMPANY_CONFIG.links.unitEconomics}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-[#34D399] hover:text-white"
                >
                  <span>Unit Economics Service</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={COMPANY_CONFIG.links.about}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-[#38BDF8] hover:text-white"
                >
                  <span>Desi Muchads Leadership</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </article>
    </main>
  );
}
