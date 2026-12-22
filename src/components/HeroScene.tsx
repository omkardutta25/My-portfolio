import { useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { COMPANY_CONFIG, EXECUTIVE_PROFILE, STUDIO_METRICS } from '../data/portfolioData';
import { clamp, lerp } from '../utils/math';
import { rafLoop } from '../utils/rafLoop';

interface HeroSceneProps {
  reducedMotion: boolean;
}

export function HeroScene({ reducedMotion }: HeroSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.42, targetX: 0.5, targetY: 0.42 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (time: number, dt: number) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;

      pointerRef.current.x = lerp(pointerRef.current.x, pointerRef.current.targetX, Math.min(1, dt * 5));
      pointerRef.current.y = lerp(pointerRef.current.y, pointerRef.current.targetY, Math.min(1, dt * 5));

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, w, h);

      // Smooth organic ambient aura following hover — zero boxy gridlines
      const driftX = reducedMotion ? 0 : Math.sin(time * 0.25) * w * 0.04;
      const driftY = reducedMotion ? 0 : Math.cos(time * 0.2) * h * 0.03;
      const spotX = pointerRef.current.x * w + driftX;
      const spotY = pointerRef.current.y * h + driftY;
      const radius = Math.max(w, h) * 0.58;

      const glow = ctx.createRadialGradient(spotX, spotY, 0, spotX, spotY, radius);
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
      glow.addColorStop(0.35, 'rgba(52, 211, 153, 0.065)');
      glow.addColorStop(0.68, 'rgba(167, 139, 250, 0.035)');
      glow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Secondary subtle bottom ambient glow for smooth continuity into the next section
      const baseGlow = ctx.createRadialGradient(w * 0.5, h * 0.95, 0, w * 0.5, h * 0.95, w * 0.55);
      baseGlow.addColorStop(0, 'rgba(56, 189, 248, 0.05)');
      baseGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = baseGlow;
      ctx.fillRect(0, 0, w, h);
    };

    resize();
    window.addEventListener('resize', resize);

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      pointerRef.current.targetX = clamp(e.clientX / Math.max(1, window.innerWidth), 0, 1);
      pointerRef.current.targetY = clamp(e.clientY / Math.max(1, window.innerHeight), 0, 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    if (reducedMotion) {
      drawFrame(0, 0.016);
      return () => {
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', handlePointerMove);
      };
    }

    const unsubscribe = rafLoop.subscribe('hero-scene', drawFrame, true);
    return () => {
      unsubscribe();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [reducedMotion]);

  return (
    <section
      aria-label="Executive Introduction"
      className="relative flex min-h-[88svh] w-full items-center justify-center overflow-hidden bg-[#09090B] pt-20 pb-16 sm:pt-24 sm:pb-20"
    >
      <canvas
        ref={canvasRef}
        data-testid="hero-canvas"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Seamless bottom atmospheric fade into Section 2 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#09090B]"
      />

      <div className="relative z-10 mx-auto max-w-[1040px] px-5 sm:px-6 text-center">
        <p className="mb-5 font-mono text-[11px] sm:text-xs tracking-[0.04em] text-[#A1A1AA]">
          {EXECUTIVE_PROFILE.name} · {EXECUTIVE_PROFILE.shortTitle}, {COMPANY_CONFIG.shortName}
        </p>

        <h1 className="narrative-headline text-white">
          <span className="block overflow-hidden pb-1">
            <span className="hero-line-reveal block text-[#E4E4E7]">
              Financial rigor behind
            </span>
          </span>
          <span className="block overflow-hidden pb-2">
            <span className="hero-line-reveal-delay block text-white">
              creative growth &amp; tech.
            </span>
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-[60ch] text-sm sm:text-base md:text-[17px] leading-[1.65] text-[#A1A1AA]">
          Co-founder &amp; CFO of {COMPANY_CONFIG.name}. Anchoring paid media,
          commerce, and engineering in unit economics, margin discipline, and
          clear reporting.
        </p>

        {/* Primary & Secondary CTAs */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={COMPANY_CONFIG.links.contact}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#09090B] transition-all duration-200 hover:bg-[#E4E4E7] active:scale-[0.98]"
          >
            <span>Book a Strategy / Margin Audit</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={COMPANY_CONFIG.links.mainSite}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition-all duration-200 hover:border-white/40 hover:bg-white/[0.06] active:scale-[0.98]"
          >
            <span>Explore {COMPANY_CONFIG.shortName}</span>
            <ArrowUpRight className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
          </a>
        </div>

        {/* Clean 2x2 mobile / inline desktop Studio Metrics */}
        <div className="mt-9 sm:mt-11 flex flex-col items-center gap-2">
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-3 sm:gap-y-1 font-mono text-[11px] sm:text-xs tabular-nums text-[#E4E4E7]">
            {STUDIO_METRICS.map((m, idx) => (
              <span key={m.label} className="inline-flex items-center justify-center gap-3">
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

        {!reducedMotion && (
          <div className="mt-12 flex flex-col items-center gap-1.5 text-[#A1A1AA]">
            <ChevronDown className="scroll-indicator-float h-4 w-4 text-[#71717A]" aria-hidden="true" />
          </div>
        )}
      </div>
    </section>
  );
}
