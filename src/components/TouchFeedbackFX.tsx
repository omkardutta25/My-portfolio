import { useEffect, useRef } from 'react';
import {
  createSmoothGlowState,
  createTapRipple,
  stepRipples,
  stepSmoothGlow,
  stepTapGlows,
  TapGlow,
  TapRipple,
} from '../utils/touchFx';
import { rafLoop } from '../utils/rafLoop';

interface TouchFeedbackFXProps {
  reducedMotion: boolean;
}

/**
 * Mobile & touch-screen interactive ambient layer:
 * - On tap: emits a calm, translucent ripple + soft hover-like pastel glow (no firecracker sparks).
 * - On scroll & touch-drag: drives one continuous, exponentially smoothed radial aura
 *   matching the site's soft purple/sky hover sheen — zero discrete "dot dot dot" stamping.
 * - Uses passive listeners and auto-pauses its rAF loop when idle.
 */
export function TouchFeedbackFX({ reducedMotion }: TouchFeedbackFXProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let ripples: TapRipple[] = [];
    let glows: TapGlow[] = [];
    let smooth = createSmoothGlowState(window.innerWidth * 0.5, window.innerHeight * 0.45);
    let unsubscribe: (() => void) | null = null;
    let lastScrollY = window.scrollY;
    let isDragging = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawSoftAura = (x: number, y: number, radius: number, alpha: number, phase: number) => {
      if (alpha <= 0.002) return;

      // Primary soft translucent purple/lilac spotlight mirroring hero hover sheen
      const primary = ctx.createRadialGradient(x, y, 0, x, y, radius);
      primary.addColorStop(0, `rgba(167, 139, 250, ${(alpha * 0.42).toFixed(3)})`);
      primary.addColorStop(0.38, `rgba(192, 132, 252, ${(alpha * 0.22).toFixed(3)})`);
      primary.addColorStop(0.72, `rgba(56, 189, 248, ${(alpha * 0.1).toFixed(3)})`);
      primary.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      // Secondary wide counter-drifting sky-blue wash for silky continuous atmosphere
      const ox = x + Math.sin(phase) * 56;
      const oy = y + Math.cos(phase * 0.8) * 34;
      const secondaryRadius = radius * 1.2;
      const secondary = ctx.createRadialGradient(ox, oy, 0, ox, oy, secondaryRadius);
      secondary.addColorStop(0, `rgba(56, 189, 248, ${(alpha * 0.2).toFixed(3)})`);
      secondary.addColorStop(0.55, `rgba(167, 139, 250, ${(alpha * 0.08).toFixed(3)})`);
      secondary.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.arc(ox, oy, secondaryRadius, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawFrame = (_time: number, dt: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Step continuous scroll/drag aura and calm tap effects
      smooth = stepSmoothGlow(smooth, dt);
      glows = stepTapGlows(glows, dt);
      ripples = stepRipples(ripples, dt);

      // Draw continuous smooth scrolling glow (single silky ambient wave, never discrete dots)
      if (smooth.energy > 0.002) {
        const radius = Math.min(w, h) * 0.58 + smooth.energy * 110;
        drawSoftAura(smooth.x, smooth.y, radius, smooth.energy * 0.45, smooth.phase);
      }

      // Draw soft hover-like tap glow blooms
      for (const g of glows) {
        const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.radius);
        grad.addColorStop(0, `rgba(167, 139, 250, ${(g.alpha * 0.72).toFixed(3)})`);
        grad.addColorStop(0.42, `rgba(56, 189, 248, ${(g.alpha * 0.36).toFixed(3)})`);
        grad.addColorStop(0.75, `rgba(192, 132, 252, ${(g.alpha * 0.16).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw clean translucent concentric tap ripples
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

      // Auto-sleep loop when idle
      if (
        smooth.energy <= 0.002 &&
        smooth.targetEnergy <= 0.002 &&
        glows.length === 0 &&
        ripples.length === 0 &&
        unsubscribe
      ) {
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

    const triggerTap = (x: number, y: number) => {
      smooth.targetX = x;
      smooth.targetY = y;
      smooth.targetEnergy = Math.max(smooth.targetEnergy, 0.34);

      const { ripples: nextRipples, glow } = createTapRipple(x, y);
      ripples.push(...nextRipples);
      glows.push(glow);
      if (ripples.length > 8) ripples = ripples.slice(-8);
      if (glows.length > 6) glows = glows.slice(-6);
      ensureLoop();
    };

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      isDragging = true;
      triggerTap(touch.clientX, touch.clientY);
    };

    const handleTouchEnd = () => {
      isDragging = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        isDragging = true;
        triggerTap(e.clientX, e.clientY);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      smooth.targetX = touch.clientX;
      smooth.targetY = touch.clientY;
      smooth.targetEnergy = Math.max(smooth.targetEnergy, 0.56);
      ensureLoop();
    };

    const handleScroll = () => {
      if (!isTouchOrMobile()) return;
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollY);
      lastScrollY = currentY;
      if (delta < 1) return;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, currentY / maxScroll));

      // Gently sweep the target aura smoothly along a soft wave as the user scrolls
      if (!isDragging) {
        smooth.targetX = window.innerWidth * (0.5 + Math.sin(progress * Math.PI * 3.2) * 0.24);
        smooth.targetY = window.innerHeight * (0.42 + Math.cos(progress * Math.PI * 2.4) * 0.14);
      }
      smooth.targetEnergy = Math.min(0.88, Math.max(smooth.targetEnergy, 0.42 + Math.min(delta / 90, 0.4)));
      ensureLoop();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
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
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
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
