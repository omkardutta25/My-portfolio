import { useCallback, useEffect, useRef, useState } from 'react';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { clamp, easeInOutCubic, easeOutCubic, inverseLerp, lerp } from '../utils/math';
import { rafLoop } from '../utils/rafLoop';
import {
  DimensionStage,
  generateHypercubeEdges,
  generateHypercubeVertices,
  getDimensionStage,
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

const CHANNEL_STAGES: { stage: DimensionStage; label: string; ariaLabel: string }[] = [
  { stage: '2D', label: 'SEO', ariaLabel: 'SEO Organic Foundation (2D Matrix)' },
  { stage: '3D', label: 'META', ariaLabel: 'Meta Ads Paid Social Funnel (3D Cube)' },
  { stage: '4D', label: 'GOOGLE', ariaLabel: 'Google Ads & Omnichannel Attribution (4D Tesseract)' },
];

export function Dimension4DScene({ reducedMotion }: Dimension4DSceneProps) {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);

  const [activeStage, setActiveStage] = useState<DimensionStage>('2D');
  const [lockedStage, setLockedStage] = useState<DimensionStage | null>(null);

  const lockedStageRef = useRef<DimensionStage | null>(null);
  const lastReportedStageRef = useRef<DimensionStage>('2D');
  const smoothProgressRef = useRef(0);

  // Interactive pointer drag/hover tilt for 3D & 4D channel geometry inspection
  const dragRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    rotX: 0,
    rotY: 0,
    hoverX: 0,
    hoverY: 0,
  });

  const { targetProgressRef, isVisible, isVisibleRef } = useScrollProgress(containerRef, {
    disabled: reducedMotion,
    onProgress: (p) => {
      // Release manual stage lock once user scrolls meaningfully away
      if (lockedStageRef.current !== null) {
        const lockedP = getProgressForDimension(lockedStageRef.current);
        if (Math.abs(p - lockedP) > 0.24) {
          lockedStageRef.current = null;
          setLockedStage(null);
        }
      }
    },
  });

  const handleSelectDimension = useCallback(
    (stage: DimensionStage) => {
      lockedStageRef.current = stage;
      setLockedStage(stage);
      setActiveStage(stage);
      lastReportedStageRef.current = stage;

      if (!reducedMotion && containerRef.current) {
        const el = containerRef.current;
        const rect = el.getBoundingClientRect();
        const absTop = window.scrollY + rect.top;
        const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
        const targetScrollY = absTop + scrollable * getProgressForDimension(stage);
        window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
      }
    },
    [reducedMotion]
  );

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current.dragging = true;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    // Only capture mouse pointers so native vertical touch-pan-y scrolling stays smooth on iOS/Android
    if (e.pointerType === 'mouse') {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (e.pointerType === 'mouse') {
      dragRef.current.hoverX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 0.5;
      dragRef.current.hoverY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 0.5;
    }

    if (dragRef.current.dragging) {
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.rotY += dx * 0.008;
      if (e.pointerType === 'mouse') {
        dragRef.current.rotX += dy * 0.008;
      }
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
    }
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
      const isCompact = w < 560;

      const desiredP =
        lockedStageRef.current !== null
          ? getProgressForDimension(lockedStageRef.current)
          : reducedMotion
            ? 0.84
            : targetProgressRef.current;

      smoothProgressRef.current = lerp(
        smoothProgressRef.current,
        desiredP,
        Math.min(1, dt * 8.5)
      );
      const p = smoothProgressRef.current;

      const stage = lockedStageRef.current ?? getDimensionStage(p);
      if (stage !== lastReportedStageRef.current) {
        lastReportedStageRef.current = stage;
        setActiveStage(stage);
      }

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = isCompact ? h * 0.53 : h * 0.54;
      const minDim = Math.min(w, h);
      const baseScale = isCompact ? minDim * 0.135 : Math.min(114, minDim * 0.132);

      // Channel-reactive ambient dimensional glow
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, baseScale * 3.1);
      if (stage === '2D') {
        glow.addColorStop(0, 'rgba(52, 211, 153, 0.16)');
        glow.addColorStop(0.5, 'rgba(56, 189, 248, 0.08)');
      } else if (stage === '3D') {
        glow.addColorStop(0, 'rgba(167, 139, 250, 0.17)');
        glow.addColorStop(0.5, 'rgba(251, 113, 133, 0.08)');
      } else {
        glow.addColorStop(0, 'rgba(56, 189, 248, 0.17)');
        glow.addColorStop(0.5, 'rgba(167, 139, 250, 0.09)');
      }
      glow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Smooth dimensional extrusion factors:
      // zExtrude: 0 in SEO/2D -> 1 in Meta/3D & Google/4D
      // wExtrude: 0 in 2D/3D -> 1 in Google/4D Omnichannel Tesseract
      const zExtrude = easeInOutCubic(inverseLerp(0.24, 0.44, p));
      const wExtrude = easeInOutCubic(inverseLerp(0.56, 0.74, p));

      const fadeOut =
        reducedMotion || lockedStageRef.current !== null
          ? 1
          : 1 - inverseLerp(0.94, 1.0, p);
      const tAnim = reducedMotion ? 0.65 : time;

      // 4D Rotation angles smoothly scale up with dimensional stage
      const angles = {
        xy: tAnim * 0.34 * (1 - zExtrude * 0.55) + p * 0.8,
        xz: zExtrude * (tAnim * 0.46 + dragRef.current.rotY + dragRef.current.hoverX),
        yz: zExtrude * (tAnim * 0.28 + 0.35 + dragRef.current.rotX + dragRef.current.hoverY),
        xw: wExtrude * (tAnim * 0.62 + p * 1.4),
        yw: wExtrude * (tAnim * 0.41),
        zw: wExtrude * (tAnim * 0.33),
      };

      // Nested 2D organic crawl polygons visible during SEO (2D) stage
      if (zExtrude < 0.95) {
        const twoDAlpha = (1 - zExtrude) * fadeOut;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-angles.xy * 0.65);
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.56 * twoDAlpha})`;
        ctx.lineWidth = 1.5;
        const nestedR = baseScale * 1.65;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const px = Math.cos(a) * nestedR;
          const py = Math.sin(a) * nestedR;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        // Inner indexing diamond
        ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.65 * twoDAlpha})`;
        const innerSide = baseScale * 1.25;
        ctx.strokeRect(-innerSide * 0.5, -innerSide * 0.5, innerSide, innerSide);
        ctx.restore();
      }

      // Compute morphed vertices & project 4D -> 3D -> 2D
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

      // Depth-sort edges back-to-front
      const sortedEdges = EDGES_4D.map(([a, b]) => {
        const pa = projected[a];
        const pb = projected[b];
        const avgDepth = (pa.depth + pb.depth) * 0.5;
        const avgW = (pa.wDepth + pb.wDepth) * 0.5;
        const isWEdge = (a ^ b) === 8;
        const isZEdge = (a ^ b) === 4;
        return { pa, pb, avgDepth, avgW, isWEdge, isZEdge };
      }).sort((e1, e2) => e1.avgDepth - e2.avgDepth);

      ctx.save();
      ctx.globalAlpha = clamp(fadeOut, 0, 1);

      // Draw edges with chromatic gradient shifting by active marketing channel & 4D W-depth
      const frontHex = stage === '2D' ? '#34D399' : stage === '3D' ? '#FB7185' : '#38BDF8';
      const backHex = stage === '2D' ? '#38BDF8' : '#A78BFA';

      for (const edge of sortedEdges) {
        if (edge.isWEdge && wExtrude < 0.03) continue;
        if (edge.isZEdge && zExtrude < 0.03) continue;

        const depthFactor = clamp((edge.avgDepth + 2.0) / 3.8, 0.38, 1);
        const edgeFade = edge.isWEdge
          ? wExtrude
          : edge.isZEdge
            ? zExtrude
            : 1;

        const grad = ctx.createLinearGradient(
          edge.pa.x,
          edge.pa.y,
          edge.pb.x,
          edge.pb.y
        );
        const wMixA = clamp((edge.pa.wDepth + 1.4) / 2.8, 0, 1);
        const wMixB = clamp((edge.pb.wDepth + 1.4) / 2.8, 0, 1);

        const colA = wMixA > 0.5 ? frontHex : backHex;
        const colB = wMixB > 0.5 ? frontHex : backHex;
        grad.addColorStop(0, colA);
        grad.addColorStop(1, colB);

        ctx.strokeStyle = grad;
        ctx.globalAlpha = clamp(depthFactor * edgeFade * fadeOut * 0.96, 0.16, 0.98);
        ctx.lineWidth = lerp(1.4, 2.6, depthFactor);
        ctx.beginPath();
        ctx.moveTo(edge.pa.x, edge.pa.y);
        ctx.lineTo(edge.pb.x, edge.pb.y);
        ctx.stroke();
      }

      // Depth-sorted glowing vertex nodes
      const sortedNodes = [...projected].sort((a, b) => a.depth - b.depth);
      for (const node of sortedNodes) {
        const depthFactor = clamp((node.depth + 2.0) / 3.8, 0.35, 1);
        const r = lerp(2.6, 5.2, depthFactor);
        const isFrontW = node.wDepth >= 0;

        ctx.fillStyle = isFrontW ? frontHex : backHex;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 2.2, 0, Math.PI * 2);
        ctx.globalAlpha = clamp(depthFactor * 0.28 * fadeOut, 0.06, 0.34);
        ctx.fill();

        ctx.globalAlpha = clamp(depthFactor * fadeOut, 0.35, 1);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 0.78, 0, Math.PI * 2);
        ctx.fill();
      }

      // Technical channel architecture readout at bottom
      ctx.globalAlpha = clamp(0.76 * fadeOut, 0, 0.82);
      ctx.font = isCompact
        ? '500 10px "JetBrains Mono", monospace'
        : '500 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#A1A1AA';
      ctx.textAlign = 'center';
      const formula =
        stage === '2D'
          ? isCompact
            ? 'SEO · 2D Crawl & Topical Authority'
            : '2D Organic Foundation · Technical Crawl & Topical Authority'
          : stage === '3D'
            ? isCompact
              ? 'META · 3D Reels, Hooks & CAPI'
              : '3D Meta Ads Funnel · Creative Hooks, Reels & CAPI (Drag to tilt)'
            : isCompact
              ? 'GOOGLE · 4D Search, PMax & Attribution'
              : '4D Omnichannel Tesseract · Google Search, PMax & Attribution (Drag to tilt)';
      ctx.fillText(formula, cx, h - 20);

      ctx.restore();

      if (textLayerRef.current && !reducedMotion) {
        const enter =
          lockedStageRef.current !== null ? 1 : easeOutCubic(inverseLerp(0.02, 0.14, p));
        const exit =
          lockedStageRef.current !== null ? 1 : 1 - inverseLerp(0.94, 1.0, p);
        textLayerRef.current.style.opacity = clamp(enter * exit, 0, 1).toFixed(3);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const unsubscribe = rafLoop.subscribe('dimension-4d-scene', drawFrame, isVisibleRef.current);

    return () => {
      unsubscribe();
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion, targetProgressRef, isVisibleRef]);

  useEffect(() => {
    rafLoop.setActive('dimension-4d-scene', isVisible);
  }, [isVisible]);

  return (
    <section
      ref={containerRef}
      aria-label="Omnichannel Growth: SEO, Meta Ads, and Google Ads"
      data-testid="dimension-scene"
      data-dimension-stage={activeStage}
      className={
        reducedMotion
          ? 'relative min-h-[82vh] w-full bg-[#09090B] flex items-center justify-center overflow-hidden py-24'
          : 'relative h-[270vh] w-full bg-[#09090B] sm:h-[360vh]'
      }
    >
      <div
        className={
          reducedMotion
            ? 'relative flex h-[76vh] w-full flex-col items-center justify-between overflow-hidden py-10'
            : 'sticky-stage flex w-full flex-col items-center justify-between overflow-hidden pb-14 pt-20 sm:pb-16 sm:pt-24'
        }
      >
        <canvas
          ref={canvasRef}
          data-testid="dimension-canvas"
          aria-label={`Interactive ${activeStage} growth channel geometry canvas`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="absolute inset-0 h-full w-full touch-pan-y cursor-grab active:cursor-grabbing"
        />

        <div
          ref={textLayerRef}
          className="pointer-events-none relative z-10 mx-auto max-w-[1100px] px-4 text-center sm:px-6"
        >
          <h2 className="narrative-headline text-white [text-shadow:0_6px_28px_rgba(9,9,11,0.92)]">
            I scale{' '}
            <span className={activeStage === '2D' ? 'text-[#34D399]' : 'text-white/60'}>
              SEO
            </span>
            ,{' '}
            <span className={activeStage === '3D' ? 'text-[#A78BFA]' : 'text-white/60'}>
              Meta
            </span>
            … and{' '}
            <span className={activeStage === '4D' ? 'text-[#38BDF8]' : 'text-white/60'}>
              Google Ads.
            </span>
          </h2>
        </div>

        {/* Clickable SEO | META | GOOGLE Segmented Controls */}
        <div
          role="tablist"
          aria-label="Select growth channel dimension"
          className="relative z-20 inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#09090B]/92 p-1 shadow-[0_8px_28px_rgba(0,0,0,0.55)]"
        >
          {CHANNEL_STAGES.map(({ stage, label, ariaLabel }) => {
            const isSelected = activeStage === stage;
            return (
              <button
                key={stage}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={ariaLabel}
                onClick={() => handleSelectDimension(stage)}
                className={`min-h-[44px] rounded-full px-4 py-2 font-mono text-xs font-semibold tracking-wide transition-all duration-200 whitespace-nowrap cursor-pointer sm:px-5 ${
                  isSelected
                    ? 'bg-white text-[#09090B] shadow-sm'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                {label}
                {lockedStage === stage ? '' : ''}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
