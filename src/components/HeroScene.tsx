import { useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { clamp, easeOutCubic, inverseLerp, lerp } from '../utils/math';
import { rafLoop } from '../utils/rafLoop';

interface HeroSceneProps {
  reducedMotion: boolean;
}

export function HeroScene({ reducedMotion }: HeroSceneProps) {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  const smoothProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0.5, y: 0.45, targetX: 0.5, targetY: 0.45 });

  const { targetProgressRef, isVisible, isVisibleRef } = useScrollProgress(containerRef, {
    disabled: reducedMotion,
  });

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

      const targetP = reducedMotion ? 0 : targetProgressRef.current;
      smoothProgressRef.current = reducedMotion
        ? 0
        : lerp(smoothProgressRef.current, targetP, Math.min(1, dt * 10));
      const p = smoothProgressRef.current;

      pointerRef.current.x = lerp(pointerRef.current.x, pointerRef.current.targetX, Math.min(1, dt * 6));
      pointerRef.current.y = lerp(pointerRef.current.y, pointerRef.current.targetY, Math.min(1, dt * 6));

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, w, h);

      // Interactive dual-tone ambient spotlight (Electric Cyan + Emerald Growth aura)
      const spotX = pointerRef.current.x * w;
      const spotY = pointerRef.current.y * h;
      const spotRadius = Math.max(w, h) * 0.56;
      const glow = ctx.createRadialGradient(spotX, spotY, 0, spotX, spotY, spotRadius);
      const glowStrength = lerp(0.18, 0.06, p);
      glow.addColorStop(0, `rgba(56, 189, 248, ${glowStrength})`);
      glow.addColorStop(0.38, `rgba(52, 211, 153, ${glowStrength * 0.42})`);
      glow.addColorStop(0.72, `rgba(167, 139, 250, ${glowStrength * 0.2})`);
      glow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Fine architectural search/index grid emerging radially into Scene 2
      const gridAlpha = reducedMotion ? 0.08 : lerp(0.05, 0.25, easeOutCubic(inverseLerp(0.16, 0.95, p)));
      const spacing = Math.round(lerp(w < 640 ? 44 : 56, w < 640 ? 34 : 42, p));
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxReach = Math.hypot(cx, cy) * lerp(0.36, 1.18, easeOutCubic(p));

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, reducedMotion ? Math.hypot(cx, cy) * 0.78 : maxReach, 0, Math.PI * 2);
      ctx.clip();

      ctx.strokeStyle = `rgba(255, 255, 255, ${gridAlpha})`;
      ctx.lineWidth = 1;

      const offsetX = cx % spacing;
      const offsetY = cy % spacing;
      ctx.beginPath();
      for (let x = offsetX; x <= w; x += spacing) {
        ctx.moveTo(Math.round(x) + 0.5, 0);
        ctx.lineTo(Math.round(x) + 0.5, h);
      }
      for (let y = offsetY; y <= h; y += spacing) {
        ctx.moveTo(0, Math.round(y) + 0.5);
        ctx.lineTo(w, Math.round(y) + 0.5);
      }
      ctx.stroke();

      // Subtle travelling signal pulses along grid axes (crawling / ad signal telemetry)
      if (!reducedMotion) {
        const pulseAlpha = lerp(0.35, 0.55, p);
        for (let i = 0; i < 4; i++) {
          const lineIdx = i - 1.5;
          const yLine = Math.round(cy + lineIdx * spacing * 2) + 0.5;
          const travel = ((time * (65 + i * 18) + i * 240) % (w + 160)) - 80;
          const pGrad = ctx.createLinearGradient(travel - 56, yLine, travel + 16, yLine);
          pGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
          pGrad.addColorStop(0.7, `rgba(56, 189, 248, ${pulseAlpha})`);
          pGrad.addColorStop(1, `rgba(52, 211, 153, ${pulseAlpha})`);
          ctx.strokeStyle = pGrad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(travel - 56, yLine);
          ctx.lineTo(travel + 16, yLine);
          ctx.stroke();
        }
      }

      // Central crosshair emerging cleanly into Scene 2
      if (p > 0.22 || reducedMotion) {
        const crossAlpha = reducedMotion ? 0.16 : inverseLerp(0.22, 0.85, p) * 0.4;
        ctx.strokeStyle = `rgba(52, 211, 153, ${crossAlpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - 28, cy + 0.5);
        ctx.lineTo(cx + 28, cy + 0.5);
        ctx.moveTo(cx + 0.5, cy - 28);
        ctx.lineTo(cx + 0.5, cy + 28);
        ctx.stroke();
      }
      ctx.restore();

      // Subtle rising signal dust specks
      if (!reducedMotion) {
        ctx.fillStyle = `rgba(255, 255, 255, ${lerp(0.2, 0.05, p)})`;
        for (let i = 0; i < 16; i++) {
          const px = ((i * 197.3 + Math.sin(time * 0.5 + i) * 14) % w + w) % w;
          const py = ((i * 113.7 - time * (6 + (i % 3) * 3)) % h + h) % h;
          ctx.fillRect(px, py, 1.5, 1.5);
        }
      }

      // Compositor-only headline scale & dissolve
      if (textLayerRef.current && !reducedMotion) {
        const scale = lerp(1, 1.16, easeOutCubic(p));
        const opacity = clamp(1 - inverseLerp(0.32, 0.88, p), 0, 1);
        const ty = lerp(0, -32, p);
        textLayerRef.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        textLayerRef.current.style.opacity = opacity.toFixed(3);
      }

      if (scrollHintRef.current && !reducedMotion) {
        const hintOpacity = clamp(1 - inverseLerp(0.0, 0.06, p), 0, 1);
        scrollHintRef.current.style.opacity = hintOpacity.toFixed(3);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const handlePointerMove = (e: PointerEvent) => {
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

    const unsubscribe = rafLoop.subscribe('hero-scene', drawFrame, isVisibleRef.current);

    return () => {
      unsubscribe();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [reducedMotion, targetProgressRef, isVisibleRef]);

  useEffect(() => {
    if (!reducedMotion) {
      rafLoop.setActive('hero-scene', isVisible);
    }
  }, [isVisible, reducedMotion]);

  return (
    <section
      ref={containerRef}
      aria-label="Introduction"
      className={
        reducedMotion
          ? 'relative min-h-[76svh] w-full bg-[#09090B] flex items-center justify-center overflow-hidden py-28'
          : 'relative h-[185vh] sm:h-[220vh] w-full bg-[#09090B]'
      }
    >
      <div
        className={
          reducedMotion
            ? 'relative flex h-full w-full items-center justify-center'
            : 'sticky-stage flex items-center justify-center'
        }
      >
        <canvas
          ref={canvasRef}
          data-testid="hero-canvas"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full pointer-events-none"
        />

        <div
          ref={textLayerRef}
          className="relative z-10 mx-auto max-w-[1200px] px-5 sm:px-6 text-center will-change-transform"
        >
          <h1 className="narrative-headline text-white">
            <span className="block overflow-hidden pb-1">
              <span className="hero-line-reveal block text-[#E4E4E7]">Meet your next</span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="hero-line-reveal-delay block text-white">
                growth &amp; SEO strategist.
              </span>
            </span>
          </h1>

          {/* Clean unboxed discipline metadata (Zero-Pill discipline) */}
          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-xs sm:text-[13px] tracking-tight text-[#A1A1AA]">
            <span>Technical SEO</span>
            <span aria-hidden="true" className="text-[#52525B]">·</span>
            <span>Meta Ads</span>
            <span aria-hidden="true" className="text-[#52525B]">·</span>
            <span>Google Ads</span>
            <span aria-hidden="true" className="text-[#52525B]">·</span>
            <span>Performance Marketing</span>
          </p>
        </div>

        {!reducedMotion && (
          <div
            ref={scrollHintRef}
            className="pb-safe pointer-events-none absolute bottom-8 sm:bottom-10 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[#A1A1AA]"
          >
            <span className="text-xs font-medium tracking-[0.04em]">Scroll to explore</span>
            <ChevronDown className="scroll-indicator-float h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
          </div>
        )}
      </div>
    </section>
  );
}
