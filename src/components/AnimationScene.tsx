import { useEffect, useRef } from 'react';
import { useScrollProgress } from '../hooks/useScrollProgress';
import {
  clamp,
  cubicBezierPoint,
  easeInOutCubic,
  easeOutCubic,
  inverseLerp,
  lerp,
  stepSpring,
} from '../utils/math';
import { rafLoop } from '../utils/rafLoop';

interface AnimationSceneProps {
  reducedMotion: boolean;
}

const KINETIC_WORD = 'momentum'.split('');

export function AnimationScene({ reducedMotion }: AnimationSceneProps) {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const smoothProgressRef = useRef(0);
  const springOrbRef = useRef({ value: 0, velocity: 0 });
  const trailPointsRef = useRef<{ x: number; y: number }[]>([]);

  const { targetProgressRef, velocityRef, isVisible, isVisibleRef } = useScrollProgress(
    containerRef,
    { disabled: reducedMotion }
  );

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
      const isMobile = w < 640;

      const targetP = reducedMotion ? 0.58 : targetProgressRef.current;
      smoothProgressRef.current = reducedMotion
        ? 0.58
        : lerp(smoothProgressRef.current, targetP, Math.min(1, dt * 10));
      const p = smoothProgressRef.current;

      const vel = reducedMotion ? 0 : velocityRef.current;
      velocityRef.current *= 0.88;

      const orbTarget = clamp(inverseLerp(0.08, 0.88, p), 0, 1);
      springOrbRef.current = reducedMotion
        ? { value: 0.62, velocity: 0 }
        : stepSpring(springOrbRef.current, orbTarget, 85, 13, dt);
      const orbT = clamp(springOrbRef.current.value, 0, 1);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, w, h);

      const enter = reducedMotion ? 1 : easeOutCubic(inverseLerp(0.0, 0.2, p));
      const exit = reducedMotion ? 1 : 1 - inverseLerp(0.84, 1.0, p);
      const stageAlpha = clamp(enter * exit, 0, 1);

      const boxW = Math.min(w * (isMobile ? 0.86 : 0.78), 880);
      const boxH = Math.min(h * (isMobile ? 0.44 : 0.52), 430);
      const x0 = (w - boxW) * 0.5;
      const y0 = (h + boxH) * 0.5;
      const x3 = x0 + boxW;
      const y3 = (h - boxH) * 0.5;

      // Morphing exponential ROAS & scaling Bezier handles
      const morphPhase = easeInOutCubic(p);
      const p1NormX = lerp(0.2, 0.64, morphPhase);
      const p1NormY = lerp(0.88, 0.14, morphPhase) + (reducedMotion ? 0 : Math.sin(time * 1.4) * 0.03);
      const p2NormX = lerp(0.36, 0.28, morphPhase);
      const p2NormY = lerp(0.98, 0.92, morphPhase) + (reducedMotion ? 0 : Math.cos(time * 1.2) * 0.03);

      const P0 = { x: x0, y: y0 };
      const P1 = { x: x0 + p1NormX * boxW, y: y0 - p1NormY * boxH };
      const P2 = { x: x0 + p2NormX * boxW, y: y0 - p2NormY * boxH };
      const P3 = { x: x3, y: y3 };

      ctx.save();
      ctx.globalAlpha = stageAlpha;

      // Subtle performance chart axes
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x3, y0);
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0, y3);
      ctx.stroke();

      // Baseline dashed target curve
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.beginPath();
      ctx.moveTo(P0.x, P0.y);
      ctx.lineTo(P3.x, P3.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Soft translucent area fill under the ROAS growth curve
      const areaGrad = ctx.createLinearGradient(x0, y3, x0, y0);
      areaGrad.addColorStop(0, 'rgba(52, 211, 153, 0.14)');
      areaGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.06)');
      areaGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = areaGrad;
      ctx.beginPath();
      ctx.moveTo(P0.x, P0.y);
      ctx.bezierCurveTo(P1.x, P1.y, P2.x, P2.y, P3.x, P3.y);
      ctx.lineTo(x3, y0);
      ctx.closePath();
      ctx.fill();

      // Tangent handle lines
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(P0.x, P0.y);
      ctx.lineTo(P1.x, P1.y);
      ctx.moveTo(P3.x, P3.y);
      ctx.lineTo(P2.x, P2.y);
      ctx.stroke();

      // Main glowing scaling curve
      const curveGrad = ctx.createLinearGradient(P0.x, P0.y, P3.x, P3.y);
      curveGrad.addColorStop(0, '#38BDF8');
      curveGrad.addColorStop(0.5, '#A78BFA');
      curveGrad.addColorStop(1, '#34D399');

      ctx.strokeStyle = curveGrad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(P0.x, P0.y);
      ctx.bezierCurveTo(P1.x, P1.y, P2.x, P2.y, P3.x, P3.y);
      ctx.stroke();

      // Glowing P1 & P2 ad channel handles
      const drawHandle = (pt: { x: number; y: number }, color: string, label: string) => {
        ctx.fillStyle = `${color}33`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 13, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#09090B';
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = `500 ${isMobile ? 10 : 11}px "JetBrains Mono", monospace`;
        ctx.fillStyle = 'rgba(212, 212, 216, 0.88)';
        ctx.textAlign = pt.x > w * 0.65 ? 'right' : 'left';
        ctx.fillText(label, pt.x > w * 0.65 ? pt.x - 12 : pt.x + 12, pt.y + 4);
      };

      drawHandle(P1, '#38BDF8', isMobile ? 'META' : 'P1 · META SCALING');
      drawHandle(P2, '#34D399', isMobile ? 'GOOGLE' : 'P2 · GOOGLE INTENT');

      // Live performance telemetry readout
      const roasVal = lerp(1.8, 5.2, orbT).toFixed(1);
      const cpaDrop = Math.round(lerp(8, 39, orbT));
      const ctrVal = lerp(2.1, 6.4, orbT).toFixed(1);

      ctx.font = `500 ${isMobile ? 10 : 11}px "JetBrains Mono", monospace`;
      ctx.fillStyle = 'rgba(161, 161, 170, 0.8)';
      ctx.textAlign = 'right';
      ctx.fillText(`ROAS ${roasVal}x · CPA -${cpaDrop}% · CTR ${ctrVal}%`, x3, y0 + 24);

      // Spring-driven conversion orb with squash & stretch
      const orbPt = cubicBezierPoint(P0, P1, P2, P3, orbT);
      const nextPt = cubicBezierPoint(P0, P1, P2, P3, clamp(orbT + 0.015, 0, 1));
      const tangentAngle = Math.atan2(nextPt.y - orbPt.y, nextPt.x - orbPt.x);

      if (!reducedMotion) {
        trailPointsRef.current.push(orbPt);
        if (trailPointsRef.current.length > 24) {
          trailPointsRef.current.shift();
        }
      }

      if (trailPointsRef.current.length > 2) {
        for (let i = 1; i < trailPointsRef.current.length; i++) {
          const prev = trailPointsRef.current[i - 1];
          const curr = trailPointsRef.current[i];
          const ratio = i / trailPointsRef.current.length;
          ctx.strokeStyle = `rgba(52, 211, 153, ${ratio * 0.45})`;
          ctx.lineWidth = ratio * 10;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
      }

      const companionOffsets = [
        { tOff: -0.14, r: 11, color: '#A78BFA' },
        { tOff: 0.12, r: 9, color: '#FB7185' },
        { tOff: -0.26, r: 8, color: '#FBBF24' },
      ];
      for (const comp of companionOffsets) {
        const ct = clamp(orbT + comp.tOff, 0.02, 0.98);
        const pt = cubicBezierPoint(P0, P1, P2, P3, ct);
        const swell = lerp(1, 2.2, inverseLerp(0.82, 0.98, p));
        const r = comp.r * swell;
        const grad = ctx.createRadialGradient(pt.x - r * 0.3, pt.y - r * 0.3, r * 0.1, pt.x, pt.y, r);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.35, comp.color);
        grad.addColorStop(1, 'rgba(9,9,11,0.2)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      const speedMag = clamp(Math.abs(springOrbRef.current.velocity) * 0.16 + Math.abs(vel) * 6, 0, 0.42);
      const stretchX = 1 + speedMag;
      const squashY = 1 / Math.sqrt(stretchX);
      const inflateOut = lerp(1, 1.9, inverseLerp(0.82, 0.98, p));
      const baseRadius = (isMobile ? 14 : 17) * inflateOut;

      ctx.save();
      ctx.translate(orbPt.x, orbPt.y);
      ctx.rotate(tangentAngle);
      ctx.scale(stretchX, squashY);

      const orbGrad = ctx.createRadialGradient(
        -baseRadius * 0.3,
        -baseRadius * 0.3,
        baseRadius * 0.12,
        0,
        0,
        baseRadius
      );
      orbGrad.addColorStop(0, '#FFFFFF');
      orbGrad.addColorStop(0.35, '#34D399');
      orbGrad.addColorStop(1, '#0284C7');

      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();

      // Kinetic headline & wave letters on "momentum"
      if (textLayerRef.current && !reducedMotion) {
        const textEnter = easeOutCubic(inverseLerp(0.06, 0.25, p));
        const textExit = 1 - inverseLerp(0.8, 0.96, p);
        const textOpacity = clamp(textEnter * textExit, 0, 1);
        textLayerRef.current.style.opacity = textOpacity.toFixed(3);

        const waveAmp = Math.sin(clamp(inverseLerp(0.15, 0.85, p), 0, 1) * Math.PI) * (isMobile ? 8 : 12);
        const spreadX = Math.sin(clamp(inverseLerp(0.15, 0.85, p), 0, 1) * Math.PI) * (isMobile ? 0.8 : 1.4);

        letterRefs.current.forEach((span, idx) => {
          if (!span) return;
          const phase = p * Math.PI * 3.2 - idx * 0.48;
          const dy = Math.sin(phase) * waveAmp;
          const dx = idx * spreadX;
          span.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });
      }
    };

    resize();
    window.addEventListener('resize', resize);

    if (reducedMotion) {
      drawFrame(0, 0.016);
      return () => window.removeEventListener('resize', resize);
    }

    const unsubscribe = rafLoop.subscribe('animation-scene', drawFrame, isVisibleRef.current);
    return () => {
      unsubscribe();
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion, targetProgressRef, velocityRef, isVisibleRef]);

  useEffect(() => {
    if (!reducedMotion) {
      rafLoop.setActive('animation-scene', isVisible);
    }
  }, [isVisible, reducedMotion]);

  return (
    <section
      ref={containerRef}
      aria-label="Paid Media Momentum"
      className={
        reducedMotion
          ? 'relative min-h-[70svh] w-full bg-[#09090B] flex items-center justify-center overflow-hidden py-24'
          : 'relative h-[220vh] sm:h-[280vh] w-full bg-[#09090B]'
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
          data-testid="animation-canvas"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full pointer-events-none"
        />

        <div
          ref={textLayerRef}
          className="relative z-10 mx-auto max-w-[1100px] px-5 sm:px-6 text-center will-change-transform"
        >
          <h2 className="narrative-headline text-white [text-shadow:0_6px_28px_rgba(9,9,11,0.92)]">
            <span className="block">with paid media</span>
            <span className="block">
              <span className="inline-flex text-[#E0F2FE]">
                {KINETIC_WORD.map((char, idx) => (
                  <span
                    key={`${char}-${idx}`}
                    ref={(el) => {
                      letterRefs.current[idx] = el;
                    }}
                    className="inline-block will-change-transform"
                  >
                    {char}
                  </span>
                ))}
              </span>
              <span className="ml-[0.22em] text-white">to match.</span>
            </span>
          </h2>
        </div>
      </div>
    </section>
  );
}
