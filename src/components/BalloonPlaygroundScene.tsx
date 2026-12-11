import { useCallback, useEffect, useRef, useState } from 'react';
import { useScrollProgress } from '../hooks/useScrollProgress';
import {
  Balloon,
  PopParticle,
  ShockwaveRing,
  createBalloons,
  createPopBurst,
  findHitBalloon,
  stepBalloons,
  stepPopEffects,
} from '../utils/balloons';
import { clamp, easeOutCubic, inverseLerp, lerp } from '../utils/math';
import { rafLoop } from '../utils/rafLoop';

interface BalloonPlaygroundSceneProps {
  reducedMotion: boolean;
}

interface FloatingPopText {
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
  life: number;
}

export function BalloonPlaygroundScene({ reducedMotion }: BalloonPlaygroundSceneProps) {
  const containerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);

  const [poppedCount, setPoppedCount] = useState(0);

  const balloonsRef = useRef<Balloon[]>([]);
  const particlesRef = useRef<PopParticle[]>([]);
  const ringsRef = useRef<ShockwaveRing[]>([]);
  const popTextsRef = useRef<FloatingPopText[]>([]);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const shakeRef = useRef(0);
  const smoothProgressRef = useRef(0);

  const { targetProgressRef, isVisible, isVisibleRef } = useScrollProgress(containerRef, {
    disabled: reducedMotion,
  });

  const popBalloonAtIndex = useCallback((idx: number) => {
    const balloon = balloonsRef.current[idx];
    if (!balloon || balloon.popped) return;

    balloon.popped = true;
    balloon.respawnTimer = 1.5 + Math.random() * 1.4;
    const { particles, ring } = createPopBurst(balloon, 24);
    particlesRef.current.push(...particles);
    ringsRef.current.push(ring);
    popTextsRef.current.push({
      x: balloon.x,
      y: balloon.y - 6,
      text: `+1 ${balloon.label}`,
      color: balloon.palette.highlight,
      alpha: 1,
      life: 0,
    });
    shakeRef.current = 1;

    setPoppedCount((c) => c + 1);
  }, []);

  const handleCanvasPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      // Extra generous hit padding on touch screens for effortless iOS/Android popping
      const pad = e.pointerType === 'touch' ? 22 : 12;
      const hitIdx = findHitBalloon(balloonsRef.current, px, py, pad);
      if (hitIdx !== -1) {
        popBalloonAtIndex(hitIdx);
      }
    },
    [popBalloonAtIndex]
  );

  const handleCanvasPointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    pointerRef.current = { x: px, y: py, active: true };

    const hitIdx = findHitBalloon(balloonsRef.current, px, py, 8);
    canvas.style.cursor = hitIdx !== -1 ? 'pointer' : 'default';
  }, []);

  const handleCanvasPointerLeave = useCallback(() => {
    pointerRef.current.active = false;
  }, []);

  const popNextBalloonKeyboard = useCallback(() => {
    const availableIdx = balloonsRef.current.findIndex((b) => !b.popped && b.scale > 0.4);
    if (availableIdx !== -1) {
      popBalloonAtIndex(availableIdx);
    }
  }, [popBalloonAtIndex]);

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

      if (balloonsRef.current.length === 0) {
        balloonsRef.current = createBalloons(w, h, w < 640 ? 14 : 18);
      }
    };

    const drawBalloon = (b: Balloon, time: number, globalScale: number) => {
      const s = b.scale * globalScale;
      if (b.popped || s <= 0.04) return;

      const rx = b.radius * 0.92 * s;
      const ry = b.radius * 1.1 * s;
      const sway = Math.sin(time * b.swaySpeed + b.phase) * 9;

      ctx.save();
      ctx.translate(b.x, b.y);

      // Delicate swaying bezier string
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, ry + 3);
      ctx.bezierCurveTo(
        sway * 0.8,
        ry + b.stringLength * 0.35,
        -sway * 0.9,
        ry + b.stringLength * 0.72,
        sway * 0.5,
        ry + b.stringLength
      );
      ctx.stroke();

      // Tiny balloon knot
      ctx.fillStyle = b.palette.shadow;
      ctx.beginPath();
      ctx.moveTo(-3.5 * s, ry + 4 * s);
      ctx.lineTo(3.5 * s, ry + 4 * s);
      ctx.lineTo(0, ry - 1 * s);
      ctx.closePath();
      ctx.fill();

      // Glossy radial-gradient conversion bubble body
      const grad = ctx.createRadialGradient(
        -rx * 0.32,
        -ry * 0.34,
        rx * 0.08,
        0,
        0,
        ry * 1.15
      );
      grad.addColorStop(0, b.palette.highlight);
      grad.addColorStop(0.36, b.palette.base);
      grad.addColorStop(1, b.palette.shadow);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Specular gloss reflection
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.ellipse(-rx * 0.35, -ry * 0.35, rx * 0.15, ry * 0.26, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Crisp micro marketing label inside each bubble
      if (rx >= 20) {
        ctx.fillStyle = 'rgba(9, 9, 11, 0.78)';
        ctx.font = `700 ${Math.max(8, Math.round(rx * 0.32))}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label, 0, 3);
      }

      ctx.restore();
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

      if (!reducedMotion) {
        stepBalloons(balloonsRef.current, w, h, dt, time, pointerRef.current);
      }
      stepPopEffects(particlesRef.current, ringsRef.current, dt);

      // Step floating +1 conversion labels
      for (let i = popTextsRef.current.length - 1; i >= 0; i--) {
        const ft = popTextsRef.current[i];
        ft.life += Math.min(dt, 0.05);
        ft.y -= 44 * Math.min(dt, 0.05);
        ft.alpha = Math.max(0, 1 - ft.life / 0.75);
        if (ft.life >= 0.75) {
          popTextsRef.current.splice(i, 1);
        }
      }

      if (shakeRef.current > 0.01) {
        shakeRef.current = Math.max(0, shakeRef.current - dt * 6.5);
        if (stageRef.current && !reducedMotion) {
          const mag = shakeRef.current * 4;
          const sx = (Math.random() - 0.5) * mag;
          const sy = (Math.random() - 0.5) * mag;
          stageRef.current.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        }
      } else if (stageRef.current && stageRef.current.style.transform) {
        stageRef.current.style.transform = '';
      }

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, w, h);

      const ambient = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        40,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.6
      );
      ambient.addColorStop(0, 'rgba(167, 139, 250, 0.08)');
      ambient.addColorStop(0.55, 'rgba(56, 189, 248, 0.04)');
      ambient.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, w, h);

      const enterScale = reducedMotion ? 1 : easeOutCubic(inverseLerp(0.0, 0.2, p));
      const exitFade = reducedMotion ? 1 : 1 - inverseLerp(0.86, 1.0, p);

      ctx.save();
      ctx.globalAlpha = clamp(exitFade, 0, 1);

      for (const b of balloonsRef.current) {
        drawBalloon(b, time, lerp(0.45, 1, enterScale));
      }

      for (const ring of ringsRef.current) {
        ctx.strokeStyle = ring.color;
        ctx.globalAlpha = clamp(ring.alpha * exitFade, 0, 1);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (const pt of particlesRef.current) {
        ctx.save();
        ctx.globalAlpha = clamp(pt.alpha * exitFade, 0, 1);
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rotation);
        ctx.fillStyle = pt.color;
        if (pt.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, pt.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-pt.size * 0.6, -pt.size * 0.3, pt.size * 1.2, pt.size * 0.6);
        }
        ctx.restore();
      }

      for (const ft of popTextsRef.current) {
        ctx.save();
        ctx.globalAlpha = clamp(ft.alpha * exitFade, 0, 1);
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillStyle = ft.color;
        ctx.textAlign = 'center';
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }

      ctx.restore();

      if (textLayerRef.current && !reducedMotion) {
        const textEnter = easeOutCubic(inverseLerp(0.05, 0.22, p));
        const textExit = 1 - inverseLerp(0.82, 0.96, p);
        const opacity = clamp(textEnter * textExit, 0, 1);
        const ty = lerp(24, 0, textEnter) + lerp(0, -18, 1 - textExit);
        textLayerRef.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
        textLayerRef.current.style.opacity = opacity.toFixed(3);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const unsubscribe = rafLoop.subscribe('balloon-scene', drawFrame, isVisibleRef.current);

    return () => {
      unsubscribe();
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion, targetProgressRef, isVisibleRef]);

  useEffect(() => {
    rafLoop.setActive('balloon-scene', isVisible);
  }, [isVisible]);

  return (
    <section
      ref={containerRef}
      aria-label="Interactive Conversion Bubbles"
      className={
        reducedMotion
          ? 'relative min-h-[76svh] w-full bg-[#09090B] flex items-center justify-center overflow-hidden py-24'
          : 'relative h-[230vh] sm:h-[300vh] w-full bg-[#09090B]'
      }
    >
      <div
        ref={stageRef}
        data-testid="balloon-stage"
        data-popped-count={poppedCount}
        className={
          reducedMotion
            ? 'relative flex h-[72svh] w-full items-center justify-center overflow-hidden'
            : 'sticky-stage flex items-center justify-center'
        }
      >
        {/* touch-pan-y preserves native iOS/Android vertical scrolling while letting taps pop bubbles */}
        <canvas
          ref={canvasRef}
          data-testid="balloon-canvas"
          aria-label="Interactive floating conversion bubbles canvas. Tap or click bubbles to pop them."
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerLeave={handleCanvasPointerLeave}
          className="absolute inset-0 h-full w-full touch-pan-y"
        />

        <div
          ref={textLayerRef}
          className="pointer-events-none relative z-10 mx-auto max-w-[1100px] px-5 sm:px-6 text-center will-change-transform"
        >
          <h2 className="narrative-headline text-white [text-shadow:0_6px_28px_rgba(9,9,11,0.92)]">
            <span className="block">I turn cold clicks</span>
            <span className="block text-white">into real conversions</span>
          </h2>
        </div>

        {/* Playful translucent hint + accessible >=44px tap action */}
        <div className="pb-safe absolute bottom-7 sm:bottom-10 left-1/2 z-20 -translate-x-1/2">
          <button
            type="button"
            onClick={popNextBalloonKeyboard}
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-white/15 bg-[#09090B]/92 px-5 py-2.5 text-xs font-medium text-[#E4E4E7] shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition-colors hover:border-white/30 hover:bg-[#18181B] active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <span>Tap or click bubbles to convert</span>
            <span aria-hidden="true" className="text-[#52525B]">
              ·
            </span>
            <span className="font-mono tabular-nums text-[#34D399]">
              {poppedCount} converted
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
