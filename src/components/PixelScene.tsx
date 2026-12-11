import { useEffect, useRef } from 'react';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { clamp, easeInOutCubic, easeOutCubic, inverseLerp, lerp } from '../utils/math';
import { rafLoop } from '../utils/rafLoop';

interface PixelSceneProps {
  reducedMotion: boolean;
}

interface SeoGridNode {
  gridCol: number;
  gridRow: number;
  offsetX: number;
  offsetY: number;
  offsetRot: number;
  color: string;
  code: string;
  trailSeed: number;
}

const SEO_NODES: SeoGridNode[] = [
  { gridCol: -2, gridRow: -1, offsetX: -52, offsetY: -36, offsetRot: -0.26, color: '#34D399', code: '#1', trailSeed: 0.2 },
  { gridCol: -1, gridRow: -1, offsetX: 30, offsetY: -44, offsetRot: 0.21, color: '#38BDF8', code: 'CWV', trailSeed: 0.5 },
  { gridCol: 1, gridRow: -1, offsetX: -26, offsetY: -50, offsetRot: -0.18, color: '#A78BFA', code: 'LD+', trailSeed: 0.8 },
  { gridCol: 2, gridRow: -1, offsetX: 56, offsetY: -22, offsetRot: 0.29, color: '#34D399', code: 'CTR', trailSeed: 1.1 },
  { gridCol: -2, gridRow: 1, offsetX: -44, offsetY: 40, offsetRot: 0.23, color: '#FB7185', code: 'LCP', trailSeed: 1.5 },
  { gridCol: -1, gridRow: 1, offsetX: 22, offsetY: 52, offsetRot: -0.25, color: '#FBBF24', code: 'SERP', trailSeed: 1.9 },
  { gridCol: 1, gridRow: 1, offsetX: -34, offsetY: 36, offsetRot: 0.16, color: '#38BDF8', code: 'XML', trailSeed: 2.3 },
  { gridCol: 2, gridRow: 1, offsetX: 48, offsetY: 44, offsetRot: -0.21, color: '#A78BFA', code: 'ROI', trailSeed: 2.8 },
];

export function PixelScene({ reducedMotion }: PixelSceneProps) {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const smoothProgressRef = useRef(0);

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
      canvas.width = Math.max(1, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(parent.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    let hasDrawnOnce = false;
    let lastDrawnP = -1;

    const drawFrame = (_time: number, dt: number) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;

      const targetP = reducedMotion ? 0.62 : targetProgressRef.current;
      smoothProgressRef.current = reducedMotion
        ? 0.62
        : lerp(smoothProgressRef.current, targetP, Math.min(1, dt * 10));
      const p = smoothProgressRef.current;

      if (hasDrawnOnce && Math.abs(p - lastDrawnP) < 0.0003) {
        return;
      }
      hasDrawnOnce = true;
      lastDrawnP = p;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const isMobile = w < 640;

      // Precision crawl grid zooming smoothly into architectural alignment
      const zoomPhase = easeInOutCubic(inverseLerp(0.0, 0.72, p));
      const baseCell = isMobile ? 42 : 68;
      const gridSize = lerp(22, baseCell, zoomPhase);
      const gridFadeOut = 1 - inverseLerp(0.8, 0.98, p);
      const gridAlpha = 0.08 * gridFadeOut;

      ctx.strokeStyle = `rgba(255, 255, 255, ${gridAlpha})`;
      ctx.lineWidth = 1;
      const startX = cx % gridSize;
      const startY = cy % gridSize;
      ctx.beginPath();
      for (let x = startX; x <= w; x += gridSize) {
        ctx.moveTo(Math.round(x) + 0.5, 0);
        ctx.lineTo(Math.round(x) + 0.5, h);
      }
      for (let y = startY; y <= h; y += gridSize) {
        ctx.moveTo(0, Math.round(y) + 0.5);
        ctx.lineTo(w, Math.round(y) + 0.5);
      }
      ctx.stroke();

      const snapT = easeOutCubic(inverseLerp(0.18, 0.72, p));
      const detachT = easeInOutCubic(inverseLerp(0.8, 1.0, p));

      const frameW = Math.min(w * (isMobile ? 0.88 : 0.72), gridSize * (isMobile ? 7.5 : 6.4));
      const frameH = Math.min(h * 0.54, gridSize * (isMobile ? 6.2 : 4.2));
      const leftEdge = Math.round(cx - frameW * 0.5) + 0.5;
      const topEdge = Math.round(cy - frameH * 0.5) + 0.5;

      // Architectural SERP guide frame & measurement hairlines
      const guideAlpha = inverseLerp(0.08, 0.28, p) * gridFadeOut;
      if (guideAlpha > 0.01) {
        ctx.save();
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.28 * guideAlpha})`;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(leftEdge, topEdge, Math.round(frameW), Math.round(frameH));
        ctx.setLineDash([]);

        // Center axes
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.13 * guideAlpha})`;
        ctx.beginPath();
        ctx.moveTo(cx + 0.5, topEdge - 28);
        ctx.lineTo(cx + 0.5, topEdge + frameH + 28);
        ctx.moveTo(leftEdge - 20, cy + 0.5);
        ctx.lineTo(leftEdge + frameW + 20, cy + 0.5);
        ctx.stroke();

        // Corner precision brackets
        const bLen = 14;
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.9 * guideAlpha})`;
        ctx.lineWidth = 1.5;
        const corners = [
          [leftEdge, topEdge, 1, 1],
          [leftEdge + frameW, topEdge, -1, 1],
          [leftEdge, topEdge + frameH, 1, -1],
          [leftEdge + frameW, topEdge + frameH, -1, -1],
        ];
        for (const [x, y, dx, dy] of corners) {
          ctx.beginPath();
          ctx.moveTo(x, y + dy * bLen);
          ctx.lineTo(x, y);
          ctx.lineTo(x + dx * bLen, y);
          ctx.stroke();
        }

        // JetBrains Mono SEO telemetry callouts
        ctx.font = `500 ${isMobile ? 10 : 11}px "JetBrains Mono", monospace`;
        const currentRank = Math.max(1, Math.round(lerp(14, 1, snapT)));
        const cwvScore = Math.round(lerp(72, 100, snapT));
        const lockLabel = currentRank === 1 ? 'SERP #01 LOCKED' : `RANKING #${String(currentRank).padStart(2, '0')} ↑`;

        ctx.textAlign = 'left';
        ctx.fillStyle = `rgba(161, 161, 170, ${0.9 * guideAlpha})`;
        ctx.fillText(`CWV: ${cwvScore}/100 · INDEX`, leftEdge, topEdge - 12);

        ctx.textAlign = 'right';
        ctx.fillStyle =
          currentRank === 1
            ? `rgba(52, 211, 153, ${0.98 * guideAlpha})`
            : `rgba(56, 189, 248, ${0.92 * guideAlpha})`;
        ctx.fillText(lockLabel, leftEdge + frameW, topEdge - 12);

        ctx.textAlign = 'left';
        ctx.fillStyle = `rgba(161, 161, 170, ${0.68 * guideAlpha})`;
        ctx.fillText(
          isMobile ? 'SCHEMA · CRAWL · SPEED' : 'TECHNICAL SEO · SCHEMA · CORE WEB VITALS',
          leftEdge,
          topEdge + frameH + 22
        );
        ctx.restore();
      }

      // Draw snapping SEO signal squares -> detaching into curved growth trails into Scene 3
      const squareSize = isMobile ? 28 : Math.max(30, gridSize * 0.52);
      for (const block of SEO_NODES) {
        const targetX = cx + block.gridCol * (frameW * 0.215);
        const targetY = cy + block.gridRow * (frameH * 0.36);

        let bx = lerp(targetX + block.offsetX * (isMobile ? 0.65 : 1), targetX, snapT);
        let by = lerp(targetY + block.offsetY * (isMobile ? 0.65 : 1), targetY, snapT);
        const rot = lerp(block.offsetRot, 0, snapT);

        if (detachT > 0) {
          const arcAngle = block.trailSeed * Math.PI * 0.85;
          const travel = detachT * Math.min(w, h) * 0.48;
          const trailX = Math.cos(arcAngle) * travel;
          const trailY = Math.sin(arcAngle) * travel * 0.65 - detachT * 90;

          ctx.save();
          ctx.strokeStyle = block.color;
          ctx.globalAlpha = (1 - detachT * 0.6) * 0.5;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.quadraticCurveTo(
            bx + trailX * 0.5,
            by + trailY * 0.15,
            bx + trailX,
            by + trailY
          );
          ctx.stroke();
          ctx.restore();

          bx += trailX;
          by += trailY;
        }

        const radius = lerp(6, squareSize * 0.5, detachT);
        const alpha = clamp(inverseLerp(0.02, 0.18, p), 0, 1) * (1 - detachT * 0.45);

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(rot);
        ctx.globalAlpha = alpha;

        ctx.fillStyle = `${block.color}22`;
        ctx.strokeStyle = block.color;
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.roundRect(-squareSize * 0.5, -squareSize * 0.5, squareSize, squareSize, radius);
        ctx.fill();
        ctx.stroke();

        // Micro SEO signal label inside snapped square
        if (detachT < 0.35) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `600 ${isMobile ? 8 : 9}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(block.code, 0, 0.5);
        }
        ctx.restore();
      }

      // Snap flash frame when #1 rank locks in
      if (snapT > 0.92 && snapT < 1 && !reducedMotion) {
        const pulse = (snapT - 0.92) / 0.08;
        ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - pulse) * 0.5})`;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(
          leftEdge - pulse * 14,
          topEdge - pulse * 14,
          frameW + pulse * 28,
          frameH + pulse * 28
        );
      }

      if (textLayerRef.current && !reducedMotion) {
        const enter = easeOutCubic(inverseLerp(0.06, 0.28, p));
        const exit = 1 - inverseLerp(0.78, 0.96, p);
        const opacity = clamp(enter * exit, 0, 1);
        const ty = lerp(28, 0, enter) + lerp(0, -24, 1 - exit);
        textLayerRef.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
        textLayerRef.current.style.opacity = opacity.toFixed(3);
      }
    };

    const handleResize = () => {
      resize();
      hasDrawnOnce = false;
    };

    resize();
    window.addEventListener('resize', handleResize);

    if (reducedMotion) {
      drawFrame(0, 0.016);
      return () => window.removeEventListener('resize', handleResize);
    }

    const unsubscribe = rafLoop.subscribe('pixel-scene', drawFrame, isVisibleRef.current);
    return () => {
      unsubscribe();
      window.removeEventListener('resize', handleResize);
    };
  }, [reducedMotion, targetProgressRef, isVisibleRef]);

  useEffect(() => {
    if (!reducedMotion) {
      rafLoop.setActive('pixel-scene', isVisible);
    }
  }, [isVisible, reducedMotion]);

  return (
    <section
      ref={containerRef}
      aria-label="Technical SEO Precision"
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
          data-testid="pixel-canvas"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full pointer-events-none"
        />

        <div
          ref={textLayerRef}
          className="relative z-10 mx-auto max-w-[1100px] px-5 sm:px-6 text-center will-change-transform"
        >
          <h2 className="narrative-headline text-white [text-shadow:0_6px_28px_rgba(9,9,11,0.92)]">
            <span className="block">I&apos;m obsessed with</span>
            <span className="block text-[#A7F3D0]">ranking #1 organically</span>
          </h2>
        </div>
      </div>
    </section>
  );
}
