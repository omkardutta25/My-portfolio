import { useEffect, useRef } from 'react';
import { clamp, lerp } from '../utils/math';
import { rafLoop } from '../utils/rafLoop';

interface GlobalAmbientAuraProps {
  reducedMotion: boolean;
}

/**
 * Fixed full-viewport pointer-reactive ambient aura synced seamlessly
 * across every section and page view as the user scrolls.
 * Pure compositor-only transforms + opacity crossfades (zero visible edges, zero filter banding).
 */
export function GlobalAmbientAura({ reducedMotion }: GlobalAmbientAuraProps) {
  const cyanLayerRef = useRef<HTMLDivElement>(null);
  const emeraldLayerRef = useRef<HTMLDivElement>(null);
  const violetLayerRef = useRef<HTMLDivElement>(null);

  const pointerRef = useRef({ x: 0.5, y: 0.36, targetX: 0.5, targetY: 0.36 });
  const scrollRatioRef = useRef(0);

  useEffect(() => {
    let lastFollow = '';
    let lastCounter = '';
    let lastCyanOp = '';
    let lastVioletOp = '';

    const applyTransforms = (time: number, dt: number) => {
      const cyanEl = cyanLayerRef.current;
      const emeraldEl = emeraldLayerRef.current;
      const violetEl = violetLayerRef.current;
      if (!cyanEl || !emeraldEl || !violetEl) return;

      const w = window.innerWidth;
      const h = window.innerHeight;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
      const targetScroll = clamp(window.scrollY / maxScroll, 0, 1);
      scrollRatioRef.current = reducedMotion
        ? targetScroll
        : lerp(scrollRatioRef.current, targetScroll, Math.min(1, dt * 4));

      pointerRef.current.x = reducedMotion
        ? 0.5
        : lerp(pointerRef.current.x, pointerRef.current.targetX, Math.min(1, dt * 5.8));
      pointerRef.current.y = reducedMotion
        ? 0.36
        : lerp(pointerRef.current.y, pointerRef.current.targetY, Math.min(1, dt * 5.8));

      const driftX = reducedMotion ? 0 : Math.sin(time * 0.24) * w * 0.03;
      const driftY = reducedMotion ? 0 : Math.cos(time * 0.19) * h * 0.025;

      const px = pointerRef.current.x * w + driftX;
      const py = pointerRef.current.y * h + driftY;
      const followTransform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;

      if (followTransform !== lastFollow) {
        lastFollow = followTransform;
        cyanEl.style.transform = followTransform;
        violetEl.style.transform = followTransform;
      }

      // Crossfade subtle hue harmony seamlessly with vertical scroll position
      const s = scrollRatioRef.current;
      const cyanOp = (0.72 + 0.28 * Math.cos(s * Math.PI)).toFixed(3);
      const violetOp = (0.18 + 0.62 * Math.sin(s * Math.PI)).toFixed(3);
      if (cyanOp !== lastCyanOp) {
        lastCyanOp = cyanOp;
        cyanEl.style.opacity = cyanOp;
      }
      if (violetOp !== lastVioletOp) {
        lastVioletOp = violetOp;
        violetEl.style.opacity = violetOp;
      }

      // Gentle opposite-side atmospheric counter-glow
      const cx = (1 - pointerRef.current.x) * w * 0.78 + w * 0.11;
      const cy = (1 - pointerRef.current.y * 0.35) * h * 0.8;
      const counterTransform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (counterTransform !== lastCounter) {
        lastCounter = counterTransform;
        emeraldEl.style.transform = counterTransform;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      pointerRef.current.targetX = clamp(e.clientX / Math.max(1, window.innerWidth), 0, 1);
      pointerRef.current.targetY = clamp(e.clientY / Math.max(1, window.innerHeight), 0, 1);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    if (reducedMotion) {
      applyTransforms(0, 0.016);
      const onScroll = () => applyTransforms(0, 0.016);
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('scroll', onScroll);
      };
    }

    const unsubscribe = rafLoop.subscribe('global-ambient-aura', applyTransforms, true);
    return () => {
      unsubscribe();
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [reducedMotion]);

  return (
    <div
      data-testid="global-ambient-aura"
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Edge-free soft cyan ambient glow following pointer */}
      <div
        ref={cyanLayerRef}
        className="absolute left-0 top-0 h-[1120px] w-[1120px] will-change-transform"
        style={{
          background:
            'radial-gradient(closest-side, rgba(56,189,248,0.16) 0%, rgba(167,139,250,0.08) 38%, rgba(56,189,248,0.015) 64%, transparent 100%)',
        }}
      />
      {/* Edge-free soft violet harmonic glow crossfading smoothly on scroll */}
      <div
        ref={violetLayerRef}
        className="absolute left-0 top-0 h-[1120px] w-[1120px] will-change-transform"
        style={{
          background:
            'radial-gradient(closest-side, rgba(167,139,250,0.14) 0%, rgba(56,189,248,0.05) 40%, transparent 100%)',
        }}
      />
      {/* Subtle opposite-corner purple depth counter-glow */}
      <div
        ref={emeraldLayerRef}
        className="absolute left-0 top-0 h-[960px] w-[960px] will-change-transform"
        style={{
          background:
            'radial-gradient(closest-side, rgba(192,132,252,0.085) 0%, rgba(167,139,250,0.025) 48%, transparent 100%)',
        }}
      />
    </div>
  );
}
