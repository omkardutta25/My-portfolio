import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { WHATSAPP_RAW, WHATSAPP_URL } from '../data/portfolioData';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { clamp, easeOutCubic, inverseLerp, lerp } from '../utils/math';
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
      alpha: 0.2 + (s1 - Math.floor(s1)) * 0.55,
      speed: 0.4 + (s2 - Math.floor(s2)) * 1.1,
      phase: (s3 - Math.floor(s3)) * Math.PI * 2,
    });
  }
  return stars;
}

const STARS = createStars(72);

export function ContactCTAScene({ reducedMotion, onOpenContact }: ContactCTASceneProps) {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const magneticAreaRef = useRef<HTMLDivElement>(null);

  const [magOffset, setMagOffset] = useState({ x: 0, y: 0 });
  const smoothProgressRef = useRef(0);

  const { targetProgressRef, isVisible, isVisibleRef } = useScrollProgress(containerRef, {
    disabled: reducedMotion,
  });

  // Magnetic pull within 40px radius around the pill CTA button (desktop pointer)
  const handleMagneticMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch' || !magneticAreaRef.current) return;
    const rect = magneticAreaRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const pullX = clamp(dx * 0.28, -16, 16);
    const pullY = clamp(dy * 0.28, -12, 12);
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

    const drawFrame = (time: number, dt: number) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;

      const targetP = reducedMotion ? 0.5 : targetProgressRef.current;
      smoothProgressRef.current = reducedMotion
        ? 0.5
        : lerp(smoothProgressRef.current, targetP, Math.min(1, dt * 10));
      const p = smoothProgressRef.current;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, w, h);

      // Calm ambient aurora glow (emerald + electric cyan + violet)
      const driftX = reducedMotion ? 0 : Math.sin(time * 0.25) * w * 0.06;
      const driftY = reducedMotion ? 0 : Math.cos(time * 0.2) * h * 0.04;

      const aurora1 = ctx.createRadialGradient(
        w * 0.42 + driftX,
        h * 0.44 + driftY,
        20,
        w * 0.42 + driftX,
        h * 0.44 + driftY,
        Math.max(w, h) * 0.48
      );
      aurora1.addColorStop(0, 'rgba(56, 189, 248, 0.15)');
      aurora1.addColorStop(0.5, 'rgba(167, 139, 250, 0.07)');
      aurora1.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = aurora1;
      ctx.fillRect(0, 0, w, h);

      const aurora2 = ctx.createRadialGradient(
        w * 0.62 - driftX,
        h * 0.58 - driftY,
        10,
        w * 0.62 - driftX,
        h * 0.58 - driftY,
        Math.max(w, h) * 0.42
      );
      aurora2.addColorStop(0, 'rgba(52, 211, 153, 0.12)');
      aurora2.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = aurora2;
      ctx.fillRect(0, 0, w, h);

      // Calm drifting starfield
      for (const star of STARS) {
        const twinkle = reducedMotion
          ? 1
          : 0.55 + 0.45 * Math.sin(time * star.speed + star.phase);
        const sx = star.x * w;
        const sy = ((star.y * h - (reducedMotion ? 0 : time * 4 * star.speed)) % h + h) % h;
        ctx.fillStyle = `rgba(255, 255, 255, ${(star.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (contentRef.current && !reducedMotion) {
        const enter = easeOutCubic(inverseLerp(0.06, 0.34, p));
        const ty = lerp(28, 0, enter);
        contentRef.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
        contentRef.current.style.opacity = clamp(enter, 0.15, 1).toFixed(3);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    if (reducedMotion) {
      drawFrame(0, 0.016);
      return () => window.removeEventListener('resize', resize);
    }

    const unsubscribe = rafLoop.subscribe('contact-cta-scene', drawFrame, isVisibleRef.current);
    return () => {
      unsubscribe();
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion, targetProgressRef, isVisibleRef]);

  useEffect(() => {
    if (!reducedMotion) {
      rafLoop.setActive('contact-cta-scene', isVisible);
    }
  }, [isVisible, reducedMotion]);

  return (
    <section
      ref={containerRef}
      aria-label="Scale Your Brand With Me"
      className={
        reducedMotion
          ? 'relative min-h-[70vh] w-full bg-[#09090B] flex items-center justify-center overflow-hidden py-24'
          : 'relative h-[165vh] w-full bg-[#09090B] sm:h-[200vh]'
      }
    >
      <div
        className={
          reducedMotion
            ? 'relative flex h-full w-full items-center justify-center'
            : 'sticky-stage flex w-full items-center justify-center overflow-hidden'
        }
      >
        <canvas
          ref={canvasRef}
          data-testid="aurora-canvas"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full pointer-events-none"
        />

        <div
          ref={contentRef}
          className="relative z-10 mx-auto flex max-w-[1040px] flex-col items-center px-5 text-center sm:px-6 will-change-transform"
        >
          <h2 className="narrative-headline text-white">
            <span className="block">Ready to scale your</span>
            <span className="block text-[#D4D4D8]">traffic &amp; revenue</span>
            <span className="block text-white">with me?</span>
          </h2>

          {/* Magnetic 40px capture zone */}
          <div
            ref={magneticAreaRef}
            onPointerMove={handleMagneticMove}
            onPointerLeave={handleMagneticLeave}
            className="mt-6 p-6 sm:mt-8 sm:p-10"
          >
            <button
              type="button"
              onClick={onOpenContact}
              style={{
                transform: `translate3d(${magOffset.x.toFixed(1)}px, ${magOffset.y.toFixed(1)}px, 0)`,
                transition:
                  magOffset.x === 0 && magOffset.y === 0
                    ? 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.25s ease, color 0.25s ease'
                    : 'transform 0.1s ease-out, background-color 0.25s ease, color 0.25s ease',
              }}
              className="group inline-flex min-h-[52px] items-center gap-3 rounded-full bg-white px-8 py-3.5 text-base font-semibold text-[#09090B] shadow-[0_12px_40px_rgba(52,211,153,0.22)] hover:bg-[#34D399] hover:text-[#09090B] active:scale-[0.98] whitespace-nowrap cursor-pointer will-change-transform"
            >
              <span>Book a growth audit</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Direct WhatsApp quick link */}
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm text-[#A1A1AA] transition-colors hover:text-[#34D399]"
          >
            <MessageCircle className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
            <span>
              or chat directly on WhatsApp ·{' '}
              <span className="font-mono tabular-nums text-white/90">{WHATSAPP_RAW}</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
