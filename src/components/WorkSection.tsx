import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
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

          <div className="mt-10 border-t border-white/[0.08]">
            {STUDIO_DISCIPLINES.map((discipline) => (
              <a
                key={discipline.id}
                href={discipline.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between gap-2 border-b border-white/[0.08] py-4 sm:flex-row sm:items-center sm:py-5 transition-colors hover:bg-white/[0.02] px-1"
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="font-mono text-xs tabular-nums text-[#71717A] shrink-0">
                    {discipline.index}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-semibold text-white group-hover:text-[#38BDF8] transition-colors sm:text-base">
                      {discipline.title}
                      {discipline.ledByOmkar && (
                        <>
                          {' '}
                          <span className="ml-1 font-mono text-[11px] font-normal text-[#A78BFA]">
                            · Directly led
                          </span>
                        </>
                      )}
                    </h3>
                    <p className="mt-0.5 text-sm text-[#A1A1AA]">
                      {discipline.subtitle}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#71717A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white hidden sm:block"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>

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

        {/* 3. Expertise & Capabilities Matrix */}
        <div aria-labelledby="capabilities-heading">
          <div className="max-w-[62ch]">
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]">
              Core Skills
            </p>
            <h2 id="capabilities-heading" className="section-headline mt-3 text-white">
              What I bring to the table
            </h2>
            <p className="mt-3 text-base leading-[1.65] text-[#A1A1AA]">
              Key skills built across my studies, internship, live project, and client-facing roles.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-2">
            {CAPABILITY_PILLARS.map((pillar) => (
              <div
                key={pillar.id}
                className="border-t border-white/[0.1] pt-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-xs tabular-nums text-[#71717A]">
                      {pillar.index}
                    </span>
                    <span className="font-mono text-[10px] text-[#71717A] text-right">
                      {pillar.sourceLabel}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-lg font-bold tracking-[-0.02em] text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.6] text-[#D4D4D8]">
                    {pillar.clientValue}
                  </p>
                </div>

                <div className="mt-4 space-y-1.5 pt-3 border-t border-white/[0.06]">
                  <p className="text-xs leading-[1.6] text-[#A1A1AA]">
                    {pillar.skills.join(' · ')}
                  </p>
                  <p className="font-mono text-[11px] text-[#38BDF8]">
                    Tools: {pillar.tools.join(' · ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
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
