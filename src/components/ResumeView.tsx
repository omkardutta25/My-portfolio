import { ArrowLeft, ArrowUpRight, Printer } from 'lucide-react';
import {
  CONTACT_EMAIL,
  INSTAGRAM_URL,
  LINKEDIN_URL,
  PORTFOLIO_ENTRIES,
  RESUME_EDUCATION,
  RESUME_SKILLS,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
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
            <span>Back to Story</span>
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

        {/* Header Block */}
        <header className="border-b border-white/[0.1] pb-10">
          <h1 className="text-4xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl">
            Omkar Dutta
          </h1>
          <p className="mt-2 text-base font-medium text-[#38BDF8]">
            SEO Manager · Meta &amp; Google Ads Performance Strategist
          </p>
          <div className="print-muted mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs sm:text-sm text-[#A1A1AA]">
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              linkedin.com/in/reodomkar
            </a>
            <span aria-hidden="true" className="text-[#52525B]">
              ·
            </span>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              @reodomkar
            </a>
            <span aria-hidden="true" className="text-[#52525B]">
              ·
            </span>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#34D399] transition-colors"
            >
              WhatsApp {WHATSAPP_DISPLAY}
            </a>
            <span aria-hidden="true" className="text-[#52525B]">
              ·
            </span>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="hover:text-white transition-colors"
            >
              {CONTACT_EMAIL}
            </a>
          </div>
          <p className="print-muted mt-5 max-w-[62ch] text-base sm:text-[17px] leading-[1.65] text-[#D4D4D8]">
            Growth-focused SEO manager and paid acquisition strategist specializing in technical
            search architecture, high-ROAS Meta Ads creative scaling, and high-intent Google
            Search &amp; Shopping funnels backed by server-side attribution.
          </p>
        </header>

        {/* Skills 3-Column Responsive Grid */}
        <section aria-labelledby="resume-skills-heading" className="border-b border-white/[0.08] py-10">
          <h2
            id="resume-skills-heading"
            className="text-lg font-semibold tracking-[-0.02em] text-white"
          >
            Core Capabilities &amp; Stack
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {RESUME_SKILLS.map((group) => (
              <div key={group.category}>
                <h3 className="text-sm font-semibold text-white">{group.category}</h3>
                <ul className="print-muted mt-3 space-y-1.5 text-[15px] leading-relaxed text-[#A1A1AA]">
                  {group.items.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Certifications & Credentials */}
        <section aria-labelledby="resume-education-heading" className="border-b border-white/[0.08] py-10">
          <h2
            id="resume-education-heading"
            className="text-lg font-semibold tracking-[-0.02em] text-white"
          >
            Credentials &amp; Training
          </h2>
          <div className="mt-6">
            <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
              <h3 className="text-base font-semibold text-white">
                {RESUME_EDUCATION.institution}
              </h3>
              <span className="print-muted font-mono text-xs tabular-nums text-[#A1A1AA]">
                {RESUME_EDUCATION.period}
              </span>
            </div>
            <p className="print-muted mt-1 text-[15px] text-[#D4D4D8]">
              {RESUME_EDUCATION.degree}
            </p>
            <p className="print-muted mt-3 text-sm leading-relaxed text-[#A1A1AA]">
              <span className="font-medium text-white">Focus Areas:</span>{' '}
              {RESUME_EDUCATION.coursework.join(' · ')}
            </p>
          </div>
        </section>

        {/* Campaign & Growth Experience */}
        <section aria-labelledby="resume-work-heading" className="pt-10">
          <h2
            id="resume-work-heading"
            className="text-lg font-semibold tracking-[-0.02em] text-white"
          >
            Campaigns, Audits &amp; Growth Experience
          </h2>
          <div className="mt-6 divide-y divide-white/[0.08]">
            {PORTFOLIO_ENTRIES.map((entry) => (
              <div key={entry.id} className="py-7 first:pt-0 last:pb-0">
                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                  <h3 className="text-base font-semibold text-white">
                    {entry.organization}
                  </h3>
                  <span className="print-muted font-mono text-xs tabular-nums text-[#A1A1AA]">
                    {entry.period}
                  </span>
                </div>
                <p className="print-muted mt-1 text-sm font-medium text-[#D4D4D8]">
                  {entry.role}
                </p>
                <p className="print-muted mt-1.5 font-mono text-xs tabular-nums text-[#34D399]">
                  {entry.metrics}
                </p>
                <p className="print-muted mt-2.5 max-w-[62ch] text-[15px] leading-[1.65] text-[#A1A1AA]">
                  {entry.description}
                </p>
                {entry.linkUrl && entry.linkLabel && (
                  <a
                    href={entry.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="no-print link-underline mt-3 text-xs font-medium text-[#38BDF8] hover:text-white"
                  >
                    <span>{entry.linkLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      </article>
    </main>
  );
}
