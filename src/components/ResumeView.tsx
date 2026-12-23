import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Check, ChevronLeft, Download, Printer } from 'lucide-react';
import {
  COMPANY_CONFIG,
  CONSOLIDATED_SKILLS,
  EDUCATION_LIST,
  EXECUTIVE_PROFILE,
  EXPERIENCE_TIMELINE,
  LEADERSHIP_AND_HONORS,
  SOCIAL_LINKS,
  STUDIO_METRICS,
} from '../data/portfolioData';
import { downloadResumePdf } from '../utils/resumePdf';

interface ResumeViewProps {
  onBackHome: () => void;
}

export function ResumeView({ onBackHome }: ResumeViewProps) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadPdf = () => {
    downloadResumePdf();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="print-resume relative min-h-screen overflow-hidden bg-transparent px-5 sm:px-6 pb-24 pt-24 sm:pt-28 text-white">
      {/* Subtle luminous opening sweep beam */}
      <div
        aria-hidden="true"
        className="resume-sweep-beam no-print pointer-events-none fixed inset-x-0 top-14 z-20 h-[2px] bg-gradient-to-r from-transparent via-[#38BDF8] to-transparent"
      />

      <article className="mx-auto max-w-[880px]">
        {/* Top utility row */}
        <div
          style={{ '--stagger-idx': 0 } as React.CSSProperties}
          className="resume-stagger no-print mb-10 flex flex-wrap items-center justify-between gap-3"
        >
          <button
            type="button"
            data-no-sheen="true"
            data-testid="resume-back-home"
            onClick={onBackHome}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] px-3.5 text-sm font-medium text-[#38BDF8] transition-colors hover:text-white cursor-pointer sm:gap-2 sm:border-transparent sm:bg-transparent sm:px-0 sm:text-[#A1A1AA]"
          >
            <ChevronLeft className="h-4.5 w-4.5 sm:hidden" aria-hidden="true" />
            <ArrowLeft className="hidden h-4 w-4 sm:block" aria-hidden="true" />
            <span className="sm:hidden">Back</span>
            <span className="hidden sm:inline">Back to Overview</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPdf}
              data-testid="download-resume-pdf"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#09090B] shadow-[0_8px_28px_rgba(167,139,250,0.2)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 active:-translate-y-0.5 whitespace-nowrap cursor-pointer"
            >
              {downloaded ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>PDF Saved</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download PDF</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              aria-label="Print resume"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/18 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:border-white/35 hover:bg-white/[0.09] whitespace-nowrap cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Print</span>
            </button>
          </div>
        </div>

        {/* Executive Master CV Header with kinetic unmask reveal */}
        <header className="relative pb-9 print-avoid-break">
          <h1 className="resume-heading-unmask text-4xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl">
            {EXECUTIVE_PROFILE.name}
          </h1>
          <p
            style={{ '--stagger-idx': 1 } as React.CSSProperties}
            className="resume-stagger mt-2 text-base font-medium text-[#38BDF8]"
          >
            {EXECUTIVE_PROFILE.title} · {COMPANY_CONFIG.name}
          </p>
          <p
            style={{ '--stagger-idx': 1 } as React.CSSProperties}
            className="resume-stagger print-muted mt-1 text-xs font-mono text-[#A1A1AA]"
          >
            {EXECUTIVE_PROFILE.location}
          </p>

          <div
            style={{ '--stagger-idx': 2 } as React.CSSProperties}
            className="resume-stagger print-muted mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs sm:text-sm text-[#A1A1AA]"
          >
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
              className="hover:text-[#A78BFA] transition-colors"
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

          <p
            style={{ '--stagger-idx': 2 } as React.CSSProperties}
            className="resume-stagger print-muted mt-5 max-w-[66ch] text-[15px] leading-[1.68] text-[#D4D4D8]"
          >
            {EXECUTIVE_PROFILE.summary}
          </p>

          {/* Animated horizontal hairline rule drawn left-to-right */}
          <div
            aria-hidden="true"
            className="resume-rule-draw absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#38BDF8]/65 via-white/20 to-transparent"
          />
        </header>

        {/* Studio Proof Points */}
        <section
          aria-labelledby="cv-studio-heading"
          style={{ '--stagger-idx': 3 } as React.CSSProperties}
          className="resume-stagger border-b border-white/[0.08] py-7 print-avoid-break"
        >
          <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
            <h2
              id="cv-studio-heading"
              className="font-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]"
            >
              {COMPANY_CONFIG.shortName} Studio Metrics
            </h2>
            <span className="print-muted font-mono text-[11px] text-[#71717A]">
              Company-wide metrics
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-6 max-w-[440px]">
            {STUDIO_METRICS.map((m) => (
              <div key={m.label}>
                <p className="text-xl font-bold tabular-nums text-white">{m.value}</p>
                <p className="print-muted text-xs text-[#A1A1AA]">{m.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Experience Timeline */}
        <section
          aria-labelledby="cv-experience-heading"
          style={{ '--stagger-idx': 4 } as React.CSSProperties}
          className="resume-stagger border-b border-white/[0.08] py-9"
        >
          <h2
            id="cv-experience-heading"
            className="text-lg font-semibold tracking-[-0.02em] text-white"
          >
            Experience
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
                  {entry.role}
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

        {/* Education & Campus Leadership */}
        <section
          aria-labelledby="cv-education-heading"
          style={{ '--stagger-idx': 5 } as React.CSSProperties}
          className="resume-stagger border-b border-white/[0.08] py-9 print-avoid-break"
        >
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div>
              <h2
                id="cv-education-heading"
                className="text-lg font-semibold tracking-[-0.02em] text-white"
              >
                Education
              </h2>
              <div className="mt-4 space-y-4">
                {EDUCATION_LIST.map((edu) => (
                  <div key={edu.id}>
                    <div className="flex flex-col justify-between gap-0.5 sm:flex-row sm:items-baseline">
                      <h3 className="text-sm font-semibold text-white">{edu.institution}</h3>
                      <span className="print-muted font-mono text-xs tabular-nums text-[#A1A1AA] shrink-0">
                        {edu.period}
                      </span>
                    </div>
                    <p className="print-muted mt-0.5 text-sm text-[#D4D4D8]">{edu.degree}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold tracking-[-0.02em] text-white">
                Campus Leadership
              </h2>
              <div className="mt-4 space-y-4">
                {LEADERSHIP_AND_HONORS.map((item) => (
                  <div key={item.id}>
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="print-muted mt-0.5 text-sm text-[#D4D4D8]">
                      {item.organization}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Skills & Languages */}
        <section
          aria-labelledby="cv-skills-heading"
          style={{ '--stagger-idx': 6 } as React.CSSProperties}
          className="resume-stagger pt-9 print-avoid-break"
        >
          <h2
            id="cv-skills-heading"
            className="text-lg font-semibold tracking-[-0.02em] text-white"
          >
            Skills &amp; Languages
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
                  href={COMPANY_CONFIG.links.services}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-[#A78BFA] hover:text-white"
                >
                  <span>Studio Services</span>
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
