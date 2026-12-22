import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { COMPANY_CONFIG, SOCIAL_LINKS } from '../data/portfolioData';
import { clamp } from '../utils/math';
import { rafLoop } from '../utils/rafLoop';

interface ContactCTASceneProps {
  reducedMotion: boolean;
  onOpenContact: () => void;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speed: number;
  phase: number;
}

function createStars(count: number): Star[] {
  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    const s1 = Math.sin(i * 45.123 + 11.7) * 43758.5453;
    const s2 = Math.sin(i * 91.456 + 23.1) * 43758.5453;
    const s3 = Math.sin(i * 19.789 + 5.4) * 43758.5453;
    stars.push({
      x: s1 - Math.floor(s1),
      y: s2 - Math.floor(s2),
      r: 0.7 + (s3 - Math.floor(s3)) * 1.4,
      alpha: 0.18 + (s1 - Math.floor(s1)) * 0.45,
      speed: 0.4 + (s2 - Math.floor(s2)) * 0.9,
      phase: (s3 - Math.floor(s3)) * Math.PI * 2,
    });
  }
  return stars;
}

const STARS = createStars(56);

export function ContactCTAScene({ reducedMotion, onOpenContact }: ContactCTASceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const magneticAreaRef = useRef<HTMLDivElement>(null);
  const [magOffset, setMagOffset] = useState({ x: 0, y: 0 });

  const handleMagneticMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch' || !magneticAreaRef.current) return;
    const rect = magneticAreaRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const pullX = clamp((e.clientX - cx) * 0.24, -14, 14);
    const pullY = clamp((e.clientY - cy) * 0.24, -10, 10);
    setMagOffset({ x: pullX, y: pullY });
  };

  const handleMagneticLeave = () => {
    setMagOffset({ x: 0, y: 0 });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(parent.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (time: number) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;

      ctx.clearRect(0, 0, w, h);

      const driftX = reducedMotion ? 0 : Math.sin(time * 0.25) * w * 0.05;
      const driftY = reducedMotion ? 0 : Math.cos(time * 0.2) * h * 0.04;

      const aurora1 = ctx.createRadialGradient(
        w * 0.44 + driftX,
        h * 0.46 + driftY,
        20,
        w * 0.44 + driftX,
        h * 0.46 + driftY,
        Math.max(w, h) * 0.46
      );
      aurora1.addColorStop(0, 'rgba(56, 189, 248, 0.1)');
      aurora1.addColorStop(0.5, 'rgba(167, 139, 250, 0.04)');
      aurora1.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = aurora1;
      ctx.fillRect(0, 0, w, h);

      const aurora2 = ctx.createRadialGradient(
        w * 0.6 - driftX,
        h * 0.56 - driftY,
        10,
        w * 0.6 - driftX,
        h * 0.56 - driftY,
        Math.max(w, h) * 0.4
      );
      aurora2.addColorStop(0, 'rgba(167, 139, 250, 0.11)');
      aurora2.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = aurora2;
      ctx.fillRect(0, 0, w, h);

      for (const star of STARS) {
        const twinkle = reducedMotion
          ? 1
          : 0.55 + 0.45 * Math.sin(time * star.speed + star.phase);
        const sx = star.x * w;
        const sy = ((star.y * h - (reducedMotion ? 0 : time * 3.5 * star.speed)) % h + h) % h;
        ctx.fillStyle = `rgba(255, 255, 255, ${(star.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    drawFrame(0);
    window.addEventListener('resize', resize);

    if (reducedMotion) {
      return () => window.removeEventListener('resize', resize);
    }

    let unsubscribe: (() => void) | null = null;
    const startLoop = () => {
      if (!unsubscribe) {
        unsubscribe = rafLoop.subscribe('contact-cta-scene', (t) => drawFrame(t), true);
      }
    };
    const stopLoop = () => {
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]?.isIntersecting) startLoop();
              else stopLoop();
            },
            { rootMargin: '150px' }
          )
        : null;

    if (observer) {
      observer.observe(canvas);
    } else {
      startLoop();
    }

    return () => {
      observer?.disconnect();
      stopLoop();
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <section
      aria-label="Book a Strategy or Margin Audit"
      className="relative flex w-full items-center justify-center overflow-hidden bg-transparent px-5 py-16 sm:px-6 sm:py-24"
    >
      <canvas
        ref={canvasRef}
        data-testid="aurora-canvas"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      <div className="relative z-10 mx-auto flex max-w-[980px] flex-col items-center text-center">
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A78BFA]">
          {COMPANY_CONFIG.shortName} · Senior Accountability
        </p>
        <h2 className="mt-4 text-3xl sm:text-5xl md:text-[3.75rem] font-extrabold tracking-[-0.035em] leading-[1.06] text-white">
          <span className="block">Ready to align</span>
          <span className="block text-[#D4D4D8]">spend with profit</span>
          <span className="block text-white">at {COMPANY_CONFIG.shortName}?</span>
        </h2>

        <div
          ref={magneticAreaRef}
          onPointerMove={handleMagneticMove}
          onPointerLeave={handleMagneticLeave}
          className="mt-8 flex flex-col sm:flex-row items-center gap-3 p-2 sm:p-4"
        >
          <a
            href={COMPANY_CONFIG.links.contact}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              transform: `translate3d(${magOffset.x.toFixed(1)}px, ${magOffset.y.toFixed(1)}px, 0)`,
              transition:
                magOffset.x === 0 && magOffset.y === 0
                  ? 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease'
                  : 'transform 0.1s ease-out, box-shadow 0.25s ease',
            }}
            className="group inline-flex min-h-[50px] items-center gap-2.5 rounded-full bg-white px-7 py-3 text-sm sm:text-base font-semibold text-[#09090B] shadow-[0_12px_40px_rgba(167,139,250,0.22)] transition-[transform,box-shadow] duration-250 hover:-translate-y-0.5 active:-translate-y-0.5 whitespace-nowrap cursor-pointer will-change-transform"
          >
            <span>Book a Strategy / Margin Audit</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onOpenContact}
            className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition-colors hover:border-white/40 hover:bg-white/[0.06] cursor-pointer whitespace-nowrap"
          >
            <span>Send a direct note</span>
          </button>
        </div>

        <a
          href={SOCIAL_LINKS.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex min-h-[44px] items-center gap-2 text-sm text-[#A1A1AA] transition-colors hover:text-[#C4B5FD]"
        >
          <MessageCircle className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
          <span>
            or chat on WhatsApp ·{' '}
            <span className="font-mono tabular-nums text-white/90">
              {SOCIAL_LINKS.whatsappDisplay}
            </span>
          </span>
        </a>
      </div>
    </section>
  );
}
