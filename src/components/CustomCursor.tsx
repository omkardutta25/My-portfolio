import { useEffect, useRef, useState } from 'react';
import { lerp } from '../utils/math';
import { rafLoop } from '../utils/rafLoop';

interface CustomCursorProps {
  reducedMotion: boolean;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], [role="switch"], summary, input, textarea, select, label, [data-cursor="hover"]';

/**
 * Crisp desktop-only custom cursor:
 * - Always a steady 8px solid white dot with high-contrast dark outer rim,
 *   visible on top of dark surfaces, white text, light buttons, and imagery.
 */
export function CustomCursor({ reducedMotion }: CustomCursorProps) {
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  const stateRef = useRef({
    x: -100,
    y: -100,
    targetX: -100,
    targetY: -100,
    visible: false,
    hovering: false,
    pressed: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('custom-cursor-active');
      return;
    }

    document.documentElement.classList.add('custom-cursor-active');

    const lastApplied = {
      x: -9999,
      y: -9999,
      visible: false,
      hovering: false,
      pressed: false,
      initialized: false,
    };

    const applyVisuals = (dot: HTMLDivElement) => {
      const s = stateRef.current;
      const moved =
        !lastApplied.initialized ||
        Math.abs(s.x - lastApplied.x) > 0.05 ||
        Math.abs(s.y - lastApplied.y) > 0.05 ||
        s.visible !== lastApplied.visible ||
        s.hovering !== lastApplied.hovering ||
        s.pressed !== lastApplied.pressed;
      if (!moved) return;

      lastApplied.x = s.x;
      lastApplied.y = s.y;
      lastApplied.visible = s.visible;
      lastApplied.hovering = s.hovering;
      lastApplied.pressed = s.pressed;
      lastApplied.initialized = true;

      dot.style.opacity = s.visible ? '1' : '0';
      dot.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${
        s.pressed ? 0.84 : 1
      })`;
      dot.dataset.hover = s.hovering ? 'true' : 'false';
      dot.dataset.pressed = s.pressed ? 'true' : 'false';
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const s = stateRef.current;
      if (!s.visible) {
        s.x = e.clientX;
        s.y = e.clientY;
      }
      s.targetX = e.clientX;
      s.targetY = e.clientY;
      s.visible = true;

      const target = e.target as Element | null;
      s.hovering = Boolean(target && target.closest(INTERACTIVE_SELECTOR));

      if (reducedMotion && dotRef.current) {
        s.x = s.targetX;
        s.y = s.targetY;
        applyVisuals(dotRef.current);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      stateRef.current.pressed = true;
    };

    const handlePointerUp = () => {
      stateRef.current.pressed = false;
    };

    const handlePointerLeave = () => {
      stateRef.current.visible = false;
      stateRef.current.hovering = false;
    };

    const handlePointerOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const target = e.target as Element | null;
      stateRef.current.hovering = Boolean(target && target.closest(INTERACTIVE_SELECTOR));
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerover', handlePointerOver, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);

    const unsubscribe = rafLoop.subscribe(
      'custom-cursor',
      (_time, dt) => {
        const dot = dotRef.current;
        if (!dot) return;
        const s = stateRef.current;
        const factor = reducedMotion ? 1 : Math.min(1, dt * 18);
        s.x = lerp(s.x, s.targetX, factor);
        s.y = lerp(s.y, s.targetY, factor);
        if (Math.abs(s.targetX - s.x) < 0.05) s.x = s.targetX;
        if (Math.abs(s.targetY - s.y) < 0.05) s.y = s.targetY;
        applyVisuals(dot);
      },
      true
    );

    return () => {
      unsubscribe();
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerover', handlePointerOver);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
    };
  }, [enabled, reducedMotion]);

  if (!enabled) return null;

  return (
    <div
      ref={dotRef}
      data-testid="custom-cursor"
      data-hover="false"
      data-pressed="false"
      aria-hidden="true"
      className="custom-cursor-dot no-print"
    />
  );
}
