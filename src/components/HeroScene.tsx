import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { COMPANY_CONFIG, EXECUTIVE_PROFILE, STUDIO_METRICS } from '../data/portfolioData';

interface HeroSceneProps {
  reducedMotion: boolean;
}

export function HeroScene({ reducedMotion }: HeroSceneProps) {
  const headlineRef = useRef<HTMLDivElement>(null);
  const [hoverFX, setHoverFX] = useState({
    active: false,
    x: 50,
    y: 50,
  });

  const handleHeadlineMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !headlineRef.current) return;
    const rect = headlineRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    setHoverFX({
      active: true,
      x: nx * 100,
      y: ny * 100,
    });
  };

  const handleHeadlineLeave = () => {
    setHoverFX((prev) => ({
      ...prev,
      active: false,
    }));
  };

  return (
    <section
      aria-label="Executive Introduction"
      className="relative flex min-h-[82svh] w-full items-center justify-center overflow-hidden bg-transparent pt-24 pb-14 sm:pt-28 sm:pb-16"
    >
      <div className="relative z-10 mx-auto max-w-[1040px] px-5 sm:px-6 text-center">
        <p className="mb-5 font-mono text-[11px] sm:text-xs tracking-[0.04em] text-[#A1A1AA]">
          {EXECUTIVE_PROFILE.name} · {EXECUTIVE_PROFILE.shortTitle}, {COMPANY_CONFIG.shortName}
        </p>

        {/* Seamless pure-typography hover sheen — zero box edges, zero borders, zero clipping */}
        <div
          ref={headlineRef}
          onPointerMove={handleHeadlineMove}
          onPointerEnter={handleHeadlineMove}
          onPointerLeave={handleHeadlineLeave}
          data-cursor="hover"
          data-sheen-native="true"
          className="relative mx-auto inline-block select-none"
        >
          <h1
            className="narrative-headline relative text-white transition-[text-shadow] duration-300"
            style={{
              textShadow:
                hoverFX.active && !reducedMotion
                  ? '0 0 36px rgba(56, 189, 248, 0.22)'
                  : 'none',
            }}
          >
            <span className="block pb-1">
              <span className="hero-line-reveal block text-[#E4E4E7]">
                Financial rigor behind
              </span>
            </span>
            <span className="block pb-2">
              <span className="hero-line-reveal-delay block text-white">
                creative growth &amp; tech.
              </span>
            </span>
          </h1>

          {/* Cursor-following gradient sheen strictly masked inside the letterforms */}
          <span
            aria-hidden="true"
            style={
              {
                '--hx': `${hoverFX.x.toFixed(2)}%`,
                '--hy': `${hoverFX.y.toFixed(2)}%`,
                opacity: hoverFX.active && !reducedMotion ? 1 : 0,
                transition: 'opacity 0.26s cubic-bezier(0.16, 1, 0.3, 1)',
              } as React.CSSProperties
            }
            className="hero-headline-sheen narrative-headline pointer-events-none absolute inset-0"
          >
            <span className="block pb-1">Financial rigor behind</span>
            <span className="block pb-2">creative growth &amp; tech.</span>
          </span>
        </div>

        <p className="mx-auto mt-5 max-w-[56ch] text-sm sm:text-base md:text-[17px] leading-[1.65] text-[#A1A1AA]">
          Co-founder &amp; CFO at {COMPANY_CONFIG.shortName}. I help brands grow with clear
          numbers, profitable ads, and fast digital systems.
        </p>

        {/* Primary & Secondary CTAs */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={COMPANY_CONFIG.links.contact}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#09090B] transition-all duration-200 hover:bg-[#E4E4E7] hover:-translate-y-0.5 active:-translate-y-0.5"
          >
            <span>Book a Strategy / Margin Audit</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={COMPANY_CONFIG.links.mainSite}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition-all duration-200 hover:border-white/40 hover:bg-white/[0.06] hover:-translate-y-0.5 active:-translate-y-0.5"
          >
            <span>Explore {COMPANY_CONFIG.shortName}</span>
            <ArrowUpRight className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
          </a>
        </div>

        {/* Clean symmetric Studio Metrics (Flagships Shipped & PageSpeed Core Score) */}
        <div className="mt-10 sm:mt-12 flex flex-col items-center gap-2">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-[11px] sm:text-xs tabular-nums text-[#E4E4E7]">
            {STUDIO_METRICS.map((m, idx) => (
              <span key={m.label} className="inline-flex items-center justify-center gap-6">
                <span className="flex flex-col items-center text-center sm:inline">
                  <strong className="font-semibold text-white">{m.value}</strong>{' '}
                  <span className="text-[#A1A1AA]">{m.label}</span>
                </span>
                {idx < STUDIO_METRICS.length - 1 && (
                  <span aria-hidden="true" className="hidden sm:inline text-[#52525B]">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>
          <p className="font-mono text-[10px] tracking-[0.06em] uppercase text-[#A1A1AA]">
            {COMPANY_CONFIG.shortName} studio metrics · {COMPANY_CONFIG.tagline}
          </p>
        </div>
      </div>
    </section>
  );
}
