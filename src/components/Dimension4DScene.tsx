import { useCallback, useEffect, useRef, useState } from 'react';
import { clamp, easeInOutCubic, lerp } from '../utils/math';
import { rafLoop } from '../utils/rafLoop';
import {
  DimensionStage,
  generateHypercubeEdges,
  generateHypercubeVertices,
  getProgressForDimension,
  project3Dto2D,
  project4Dto3D,
  rotate4D,
} from '../utils/tesseract';

interface Dimension4DSceneProps {
  reducedMotion: boolean;
}

const VERTICES_4D = generateHypercubeVertices();
const EDGES_4D = generateHypercubeEdges();

interface StageMeta {
  stage: DimensionStage;
  label: string;
  ariaLabel: string;
  title: string;
  summary: string;
  caption: string;
  accent: string;
}

const STAGE_META: StageMeta[] = [
  {
    stage: '2D',
    label: 'MARGIN',
    ariaLabel: 'Unit Economics and Margin Architecture (2D)',
    title: 'Unit economics & margin clarity.',
    summary:
      'Every growth decision starts with pricing, contribution margin, and realistic CAC/LTV discipline before scaling spend.',
    caption: '2D Matrix · P&L, Pricing & Contribution Margin',
    accent: '#34D399',
  },
  {
    stage: '3D',
    label: 'GROWTH',
    ariaLabel: 'Paid Media, Q-Commerce and CRO Growth (3D)',
    title: 'Multi-channel demand execution.',
    summary:
      'Coordinating Meta Ads, Google Ads, Shopify CRO, and Quick Commerce (Blinkit, Zepto, Instamart) toward profitable velocity.',
    caption: '3D Cube · Paid Ads, Q-Commerce & Shopify CRO',
    accent: '#A78BFA',
  },
  {
    stage: '4D',
    label: 'SYSTEMS',
    ariaLabel: 'Web, Custom ERP, SQL and Analytics Systems (4D)',
    title: 'Connected software & reporting systems.',
    summary:
      'Next.js storefronts, custom ERP software, SQL/Power BI reporting, and Agile processes working together cleanly.',
    caption: '4D Hypercube · Next.js, ERP, SQL & Power BI',
    accent: '#38BDF8',
  },
];

export function Dimension4DScene({ reducedMotion }: Dimension4DSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeStage, setActiveStage] = useState<DimensionStage>('2D');
  const activeStageRef = useRef<DimensionStage>('2D');
  const smoothProgressRef = useRef(getProgressForDimension('2D'));

  const dragRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    rotX: 0,
    rotY: 0,
  });

  const currentMeta =
    STAGE_META.find((s) => s.stage === activeStage) ?? STAGE_META[0];

  const handleSelectStage = useCallback((stage: DimensionStage) => {
    activeStageRef.current = stage;
    setActiveStage(stage);
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current.dragging = true;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    if (e.pointerType === 'mouse') {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.rotY += dx * 0.008;
    dragRef.current.rotX += dy * 0.008;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
  }, []);

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }, []);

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

      const stage = activeStageRef.current;
      const targetP = getProgressForDimension(stage);
      smoothProgressRef.current = reducedMotion
        ? targetP
        : lerp(smoothProgressRef.current, targetP, Math.min(1, dt * 6));
      const p = smoothProgressRef.current;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0D0D11';
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const minDim = Math.min(w, h);
      const baseScale = minDim * 0.16;

      // Ambient stage-reactive glow inside the canvas panel
      const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, baseScale * 3);
      if (stage === '2D') {
        glow.addColorStop(0, 'rgba(52, 211, 153, 0.18)');
        glow.addColorStop(0.55, 'rgba(56, 189, 248, 0.06)');
      } else if (stage === '3D') {
        glow.addColorStop(0, 'rgba(167, 139, 250, 0.18)');
        glow.addColorStop(0.55, 'rgba(251, 113, 133, 0.06)');
      } else {
        glow.addColorStop(0, 'rgba(56, 189, 248, 0.18)');
        glow.addColorStop(0.55, 'rgba(167, 139, 250, 0.07)');
      }
      glow.addColorStop(1, 'rgba(13, 13, 17, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const zExtrude = easeInOutCubic(clamp((p - 0.16) / 0.34, 0, 1));
      const wExtrude = easeInOutCubic(clamp((p - 0.5) / 0.34, 0, 1));
      const tAnim = reducedMotion ? 0.55 : time;

      const angles = {
        xy: tAnim * 0.32 * (1 - zExtrude * 0.5),
        xz: zExtrude * (tAnim * 0.45 + dragRef.current.rotY),
        yz: zExtrude * (tAnim * 0.28 + 0.35 + dragRef.current.rotX),
        xw: wExtrude * (tAnim * 0.58),
        yw: wExtrude * (tAnim * 0.38),
        zw: wExtrude * (tAnim * 0.28),
      };

      const projected = VERTICES_4D.map((v) => {
        const morphed = {
          x: v.x,
          y: v.y,
          z: v.z * zExtrude,
          w: v.w * wExtrude,
        };
        const rotated = rotate4D(morphed, angles);
        const p3 = project4Dto3D(rotated, 3.5);
        return project3Dto2D(p3, cx, cy, baseScale, 4.6, rotated.w);
      });

      const sortedEdges = EDGES_4D.map(([a, b]) => {
        const pa = projected[a];
        const pb = projected[b];
        const avgDepth = (pa.depth + pb.depth) * 0.5;
        const isWEdge = (a ^ b) === 8;
        const isZEdge = (a ^ b) === 4;
        return { pa, pb, avgDepth, isWEdge, isZEdge };
      }).sort((e1, e2) => e1.avgDepth - e2.avgDepth);

      const frontHex = stage === '2D' ? '#34D399' : stage === '3D' ? '#A78BFA' : '#38BDF8';
      const backHex = stage === '2D' ? '#38BDF8' : stage === '3D' ? '#FB7185' : '#A78BFA';

      for (const edge of sortedEdges) {
        if (edge.isWEdge && wExtrude < 0.03) continue;
        if (edge.isZEdge && zExtrude < 0.03) continue;
        const depthFactor = clamp((edge.avgDepth + 2.0) / 3.8, 0.38, 1);
        const edgeFade = edge.isWEdge ? wExtrude : edge.isZEdge ? zExtrude : 1;

        const grad = ctx.createLinearGradient(edge.pa.x, edge.pa.y, edge.pb.x, edge.pb.y);
        grad.addColorStop(0, frontHex);
        grad.addColorStop(1, backHex);

        ctx.strokeStyle = grad;
        ctx.globalAlpha = clamp(depthFactor * edgeFade * 0.96, 0.2, 0.98);
        ctx.lineWidth = lerp(1.4, 2.5, depthFactor);
        ctx.beginPath();
        ctx.moveTo(edge.pa.x, edge.pa.y);
        ctx.lineTo(edge.pb.x, edge.pb.y);
        ctx.stroke();
      }

      const sortedNodes = [...projected].sort((a, b) => a.depth - b.depth);
      for (const node of sortedNodes) {
        const depthFactor = clamp((node.depth + 2.0) / 3.8, 0.35, 1);
        const r = lerp(2.6, 5.0, depthFactor);
        ctx.globalAlpha = clamp(depthFactor * 0.28, 0.08, 0.32);
        ctx.fillStyle = node.wDepth >= 0 ? frontHex : backHex;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 2.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = clamp(depthFactor, 0.4, 1);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    resize();
    window.addEventListener('resize', resize);

    if (reducedMotion) {
      drawFrame(0, 0.016);
      const timer = window.setInterval(() => drawFrame(0, 0.016), 250);
      return () => {
        window.clearInterval(timer);
        window.removeEventListener('resize', resize);
      };
    }

    const unsubscribe = rafLoop.subscribe('dimension-4d-scene', drawFrame, true);
    return () => {
      unsubscribe();
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <section
      aria-label="Strategic Alignment: Margin, Growth, and Systems"
      data-testid="dimension-scene"
      data-dimension-stage={activeStage}
      className="relative w-full overflow-hidden bg-[#09090B] px-5 py-14 sm:px-6 sm:py-20"
    >
      {/* Matching ambient dark-stage glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_70%_50%,rgba(56,189,248,0.07),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1040px]">
        {/* Non-overlapping 2-column layout on desktop, clean vertical stack on mobile */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
          {/* Left column: clear headline, interactive tabs, description */}
          <div className="space-y-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]">
                Interactive Architecture
              </p>
              <h2 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.08] text-white">
                I align{' '}
                <span className={activeStage === '2D' ? 'text-[#34D399]' : 'text-white/55'}>
                  MARGIN
                </span>
                ,{' '}
                <span className={activeStage === '3D' ? 'text-[#A78BFA]' : 'text-white/55'}>
                  GROWTH
                </span>{' '}
                &amp;{' '}
                <span className={activeStage === '4D' ? 'text-[#38BDF8]' : 'text-white/55'}>
                  SYSTEMS.
                </span>
              </h2>
            </div>

            {/* Instant clickable tabs — zero forced scrolling */}
            <div
              role="tablist"
              aria-label="Select strategic dimension"
              className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-[#111114] p-1"
            >
              {STAGE_META.map(({ stage, label, ariaLabel }) => {
                const isSelected = activeStage === stage;
                return (
                  <button
                    key={stage}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={ariaLabel}
                    onClick={() => handleSelectStage(stage)}
                    className={`min-h-[42px] rounded-full px-4 py-2 font-mono text-xs font-semibold tracking-wide transition-all duration-200 whitespace-nowrap cursor-pointer sm:px-5 ${
                      isSelected
                        ? 'bg-white text-[#09090B]'
                        : 'text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5 border-t border-white/[0.08] pt-5">
              <h3
                className="text-xl font-bold tracking-[-0.02em]"
                style={{ color: currentMeta.accent }}
              >
                {currentMeta.title}
              </h3>
              <p className="max-w-[50ch] text-sm sm:text-base leading-[1.68] text-[#A1A1AA]">
                {currentMeta.summary}
              </p>
            </div>
          </div>

          {/* Right column: dedicated interactive geometry panel — NEVER overlaps text */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.10] bg-[#0D0D11]">
            <div className="relative aspect-[4/3] w-full">
              <canvas
                ref={canvasRef}
                data-testid="dimension-canvas"
                aria-label={`Interactive ${activeStage} strategic alignment geometry canvas. Drag to rotate.`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="absolute inset-0 h-full w-full touch-pan-y cursor-grab active:cursor-grabbing"
              />
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] px-4 py-3">
              <span className="font-mono text-[11px] text-[#D4D4D8] truncate">
                {currentMeta.caption}
              </span>
              <span className="font-mono text-[10px] text-[#71717A] shrink-0">
                Drag to rotate
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
