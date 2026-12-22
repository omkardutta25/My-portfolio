import { useEffect, useState } from 'react';
import { BarChart3, Check, ShieldCheck, SlidersHorizontal, Workflow } from 'lucide-react';
import { COMPANY_CONFIG } from '../data/portfolioData';

interface AccessibilitySceneProps {
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onLightSurfaceChange: (isLight: boolean) => void;
}

export function AccessibilityScene({
  reducedMotion,
  onToggleReducedMotion,
  onLightSurfaceChange,
}: AccessibilitySceneProps) {
  const [selectedPillar, setSelectedPillar] = useState(0);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [processEnabled, setProcessEnabled] = useState(true);

  // Keep global header locked cleanly to unified dark theme
  useEffect(() => {
    onLightSurfaceChange(false);
  }, [onLightSurfaceChange]);

  const pillarNotes = [
    'SQL, Excel, and Power BI reporting pipelines built for fast, legible margin review.',
    'Structured Agile & Scrum coordination keeping ads, web, and commerce teams on schedule.',
    'Plain-language stakeholder governance linking creative delivery to clear accountability.',
  ];

  return (
    <section
      aria-label="Clarity, Process, Governance, and Accessibility"
      data-testid="accessibility-scene"
      className="relative w-full overflow-hidden bg-[#09090B] px-5 py-14 sm:px-6 sm:py-20"
    >
      {/* Unified dark-stage ambient highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_45%,rgba(56,189,248,0.08),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto max-w-[980px] text-center">
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#38BDF8]">
          Governance &amp; Standards
        </p>
        <h2 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.08] text-white">
          Built on clarity, process &amp; governance.
        </h2>
        <p className="mx-auto mt-4 max-w-[58ch] text-base leading-[1.68] text-[#A1A1AA] sm:text-[17px]">
          Structured business analysis, transparent reporting, accessible interfaces, and
          reduced-motion respect across desktop and mobile.
        </p>

        {/* Clean 2-panel interactive layout matched seamlessly to dark Obsidian theme */}
        <div className="mt-10 grid w-full grid-cols-1 gap-4 text-left md:grid-cols-2">
          {/* Operational & Data Pillars */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.10] bg-[#111114] p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-white">
                  <ShieldCheck className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                  <span>Operational &amp; Data Pillars</span>
                </span>
                <span className="font-mono text-[11px] text-[#71717A]">Interactive</span>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPillar(0);
                    setAnalyticsEnabled((v) => !v);
                  }}
                  aria-pressed={analyticsEnabled}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    selectedPillar === 0
                      ? 'border-white bg-white text-[#09090B]'
                      : 'border-white/15 bg-white/[0.03] text-[#E4E4E7] hover:border-white/30'
                  }`}
                >
                  <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>SQL · Excel · Power BI</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPillar(1);
                    setProcessEnabled((v) => !v);
                  }}
                  aria-pressed={processEnabled}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    selectedPillar === 1
                      ? 'border-white bg-white text-[#09090B]'
                      : 'border-white/15 bg-white/[0.03] text-[#E4E4E7] hover:border-white/30'
                  }`}
                >
                  <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Agile &amp; Scrum</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPillar(2)}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    selectedPillar === 2
                      ? 'border-white bg-white text-[#09090B]'
                      : 'border-white/15 bg-white/[0.03] text-[#E4E4E7] hover:border-white/30'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Client Governance</span>
                </button>
              </div>
            </div>

            <p className="mt-5 border-t border-white/[0.08] pt-4 text-xs sm:text-sm leading-relaxed text-[#A1A1AA]">
              {pillarNotes[selectedPillar]}
            </p>
          </div>

          {/* Contrast, Studio Benchmark & Reduced Motion Switch */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.10] bg-[#111114] p-5 sm:p-6">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-white">
                  Contrast &amp; Studio Engineering
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#34D399]">
                  99 PageSpeed · High Contrast
                </span>
              </div>
              <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div className="h-full w-[99%] rounded-full bg-gradient-to-r from-[#38BDF8] via-[#A78BFA] to-[#34D399]" />
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2 font-mono text-[11px] text-[#A1A1AA]">
                <span>{COMPANY_CONFIG.shortName} studio metric</span>
                <span>iOS &amp; Android Ready</span>
              </div>
            </div>

            <div className="mt-5 flex min-h-[44px] items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                <span>Reduced Motion Mode</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={reducedMotion}
                aria-label="Toggle Reduced Motion Mode"
                onClick={onToggleReducedMotion}
                className="inline-flex min-h-[44px] min-w-[48px] items-center justify-end cursor-pointer"
              >
                <span
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 ${
                    reducedMotion
                      ? 'border-[#38BDF8] bg-[#38BDF8]'
                      : 'border-white/20 bg-white/10'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                      reducedMotion ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
