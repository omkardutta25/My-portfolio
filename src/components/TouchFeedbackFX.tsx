import { useEffect, useRef } from 'react';
import {
  createTapBurst,
  createTrailOrb,
  stepParticles,
  stepRipples,
  stepTrailOrbs,
  TapParticle,
  TapRipple,
  TrailOrb,
} from '../utils/touchFx';
import { rafLoop } from '../utils/rafLoop';

interface TouchFeedbackFXProps {
  reducedMotion: boolean;
}

/**
 * Mobile & touch-screen interactive ambient layer:
 * - On tap/touchstart: emits an eye-catching dual ripple + radial micro-sparkle burst + soft flash orb.
 * - On touch-drag & mobile scroll: paints a smooth luminous purple/cyan hover-like trail mirroring desktop aura.
 * - Uses passive listeners and auto-pauses its rAF loop when idle (zero scroll blocking, zero battery drain).
 */
export function TouchFeedbackFX({ reducedMotion }: TouchFeedbackFXProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let ripples: TapRipple[] = [];
    let particles: TapParticle[] = [];
    let orbs: TrailOrb[] = [];
    let unsubscribe: (() => void) | null = null;
    let lastTouchOrbAt = 0;
    let lastScrollY = window.scrollY;
    let lastScrollOrbAt = 0;
    let activeTouchX = window.innerWidth * 0.5;
    let activeTouchY = window.innerHeight * 0.5;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (_time: number, dt: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Step physics
      orbs = stepTrailOrbs(orbs, dt);
      ripples = stepRipples(ripples, dt);
      particles = stepParticles(particles, dt);

      // Draw luminous hover-like trail orbs
      for (const orb of orbs) {
        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius);
        const rgb = orb.color === '#38BDF8' ? '56,189,248' : '167,139,250';
        grad.addColorStop(0, `rgba(${rgb}, ${(orb.alpha * 0.95).toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(192,132,252, ${(orb.alpha * 0.4).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(9,9,11,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw expanding concentric tap ripples
      for (const r of ripples) {
        ctx.save();
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = Math.max(0, r.alpha);
        ctx.lineWidth = r.lineWidth;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw crisp radial tap spark particles
      for (const pt of particles) {
        ctx.save();
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = Math.max(0, pt.alpha);
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Auto-sleep loop when all animations finish
      if (orbs.length === 0 && ripples.length === 0 && particles.length === 0 && unsubscribe) {
        ctx.clearRect(0, 0, w, h);
        unsubscribe();
        unsubscribe = null;
      }
    };

    const ensureLoop = () => {
      if (!unsubscribe) {
        unsubscribe = rafLoop.subscribe('touch-feedback-fx', drawFrame, true);
      }
    };

    const isTouchOrMobile = () => {
      return (
        window.innerWidth <= 1024 ||
        (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches)
      );
    };

    const triggerBurst = (x: number, y: number) => {
      activeTouchX = x;
      activeTouchY = y;
      const burst = createTapBurst(x, y, 12);
      ripples.push(...burst.ripples);
      particles.push(...burst.particles);
      orbs.push(burst.orb);
      // Cap arrays tightly for smooth low-end mobile performance
      if (ripples.length > 10) ripples = ripples.slice(-10);
      if (particles.length > 48) particles = particles.slice(-48);
      if (orbs.length > 12) orbs = orbs.slice(-12);
      ensureLoop();
    };

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      triggerBurst(touch.clientX, touch.clientY);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        triggerBurst(e.clientX, e.clientY);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      activeTouchX = touch.clientX;
      activeTouchY = touch.clientY;
      const now = performance.now();
      if (now - lastTouchOrbAt < 45) return;
      lastTouchOrbAt = now;
      orbs.push(createTrailOrb(touch.clientX, touch.clientY, false));
      if (orbs.length > 14) orbs = orbs.slice(-14);
      ensureLoop();
    };

    const handleScroll = () => {
      if (!isTouchOrMobile()) return;
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollY);
      lastScrollY = currentY;
      if (delta < 8) return;

      const now = performance.now();
      if (now - lastScrollOrbAt < 90) return;
      lastScrollOrbAt = now;

      // Drift a subtle glowing aura across the mobile viewport during scrolling
      const driftX = activeTouchX || window.innerWidth * 0.5;
      const clampedX = Math.max(48, Math.min(window.innerWidth - 48, driftX));
      const clampedY = Math.max(
        90,
        Math.min(window.innerHeight - 90, activeTouchY || window.innerHeight * 0.52)
      );
      orbs.push(createTrailOrb(clampedX, clampedY, true));
      if (orbs.length > 14) orbs = orbs.slice(-14);
      ensureLoop();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
      window.removeEventListener('resize', resize);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="touch-fx-canvas"
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[9990] h-full w-full"
    />
  );
}
