import { useCallback, useEffect, useRef, useState } from 'react';
import { clamp, lerp } from '../utils/math';
import { rafLoop } from '../utils/rafLoop';
import {
  DimensionStage,
  generateHypercubeEdges,
  generateHypercubeVertices,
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
    title: 'Clear pricing & real margins.',
    summary:
      'Every growth plan starts with knowing your costs, pricing, and profit per order.',
    caption: 'Equilibrium Matrix · Hover & Drag',
    accent: '#A78BFA',
  },
  {
    stage: '3D',
    label: 'GROWTH',
    ariaLabel: 'Paid Media, Q-Commerce and CRO Growth (3D)',
    title: 'Growth across key channels.',
    summary:
      'Meta Ads, Google Ads, Shopify CRO, and Quick Commerce working toward steady sales.',
    caption: 'Growth Flywheel · Hover & Drag',
    accent: '#C084FC',
  },
  {
    stage: '4D',
    label: 'SYSTEMS',
    ariaLabel: 'Web, Custom ERP, SQL and Analytics Systems (4D)',
    title: 'Connected tech & reporting.',
    summary:
      'Fast websites, custom ERP software, and SQL/Power BI reports built to work together.',
    caption: '4D Data Mesh · Hover & Drag',
    accent: '#38BDF8',
  },
];

const MARGIN_LEVERS = [
  { id: 'REVENUE', short: 'Pricing & AOV', radius: 0.94, angleOffset: -Math.PI * 0.48, color: '#38BDF8' },
  { id: 'COGS', short: 'Direct Cost Control', radius: 0.78, angleOffset: -Math.PI * 0.1, color: '#A78BFA' },
  { id: 'LOGISTICS', short: 'Fulfillment Efficiency', radius: 0.62, angleOffset: Math.PI * 0.34, color: '#FBBF24' },
  { id: 'AD SPEND', short: 'Acquisition Discipline', radius: 0.47, angleOffset: Math.PI * 0.78, color: '#C084FC' },
  { id: 'NET MARGIN', short: 'Contribution Profit', radius: 0.31, angleOffset: -Math.PI * 0.85, color: '#C4B5FD' },
];

const GROWTH_ORBITS = [
  { label: 'META ADS', labelAngle: -Math.PI * 0.78, tiltY: 0.14, rx: 0.94, ry: 0.36, speed: 0.52, color: '#A78BFA' },
  { label: 'GOOGLE ADS', labelAngle: Math.PI * 0.22, tiltY: 0.62, rx: 0.84, ry: 0.34, speed: -0.44, color: '#38BDF8' },
  { label: 'Q-COMMERCE', labelAngle: -Math.PI * 0.18, tiltY: -0.46, rx: 0.78, ry: 0.32, speed: 0.64, color: '#C084FC' },
  { label: 'SHOPIFY CRO', labelAngle: Math.PI * 0.82, tiltY: -0.82, rx: 0.72, ry: 0.3, speed: -0.58, color: '#FB7185' },
  { label: 'RETENTION', labelAngle: -Math.PI * 0.52, tiltY: 0.24, rx: 0.56, ry: 0.24, speed: 0.78, color: '#FBBF24' },
];

const SYSTEM_ANCHORS: Array<{ vertexIndex: number; label: string; color: string }> = [
  { vertexIndex: 0, label: 'NEXT.JS', color: '#38BDF8' },
  { vertexIndex: 7, label: 'ERP', color: '#A78BFA' },
  { vertexIndex: 11, label: 'SQL', color: '#C084FC' },
  { vertexIndex: 15, label: 'POWER BI', color: '#FBBF24' },
];

function drawMarginMatrix(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  px: number,
  py: number,
  hoverActive: boolean,
  rotX: number,
  rotY: number
) {
  const cx = w * 0.5;
  const cy = h * 0.51;
  const maxR = Math.min(w, h) * 0.38;

  // Parallax tilt based on cursor + drag
  const shiftX = (px - 0.5) * 26 + Math.sin(rotY) * 14;
  const shiftY = (py - 0.5) * 20 + Math.sin(rotX) * 14;
  const squashY = clamp(0.76 + (py - 0.5) * 0.18 + Math.cos(rotX) * 0.08, 0.58, 0.96);

  // Luminous purple ambient core glow
  const glow = ctx.createRadialGradient(
    cx + shiftX * 0.4,
    cy + shiftY * 0.4,
    8,
    cx,
    cy,
    maxR * 1.45
  );
  glow.addColorStop(0, 'rgba(167, 139, 250, 0.28)');
  glow.addColorStop(0.45, 'rgba(56, 189, 248, 0.09)');
  glow.addColorStop(1, 'rgba(13, 13, 17, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Fine architectural polar crosshair grid
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + rotY * 0.3;
    ctx.beginPath();
    ctx.moveTo(cx + shiftX * 0.15, cy + shiftY * 0.15);
    ctx.lineTo(
      cx + Math.cos(a) * maxR * 1.08 + shiftX * 0.2,
      cy + Math.sin(a) * maxR * 1.08 * squashY + shiftY * 0.2
    );
    ctx.stroke();
  }
  ctx.restore();

  // Compute node screen positions & locate nearest hovered lever
  const pointerScreenX = px * w;
  const pointerScreenY = py * h;
  let nearestIdx = 4; // Default focus: NET MARGIN
  let nearestDist = Infinity;

  const nodes = MARGIN_LEVERS.map((lever, idx) => {
    const r = maxR * lever.radius;
    const parallax = (idx + 1) / MARGIN_LEVERS.length;
    const ringX = cx + shiftX * parallax * 0.55;
    const ringY = cy + shiftY * parallax * 0.55;
    const angle = lever.angleOffset + t * (0.18 + idx * 0.04) * (idx % 2 === 0 ? 1 : -1) + rotY;
    const nx = ringX + Math.cos(angle) * r;
    const ny = ringY + Math.sin(angle) * r * squashY;

    const d = Math.hypot(nx - pointerScreenX, ny - pointerScreenY);
    if (d < nearestDist) {
      nearestDist = d;
      nearestIdx = idx;
    }
    return { lever, r, ringX, ringY, angle, nx, ny };
  });

  // Draw connecting harmonic tension polygon between nodes
  ctx.save();
  ctx.beginPath();
  nodes.forEach((n, i) => {
    if (i === 0) ctx.moveTo(n.nx, n.ny);
    else ctx.lineTo(n.nx, n.ny);
  });
  ctx.closePath();
  const polyGrad = ctx.createLinearGradient(cx - maxR, cy - maxR, cx + maxR, cy + maxR);
  polyGrad.addColorStop(0, 'rgba(167, 139, 250, 0.18)');
  polyGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.08)');
  polyGrad.addColorStop(1, 'rgba(192, 132, 252, 0.16)');
  ctx.fillStyle = polyGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(167, 139, 250, 0.48)';
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.restore();

  // Draw layered concentric vector stratum rings & glowing partial arcs
  nodes.forEach((n, idx) => {
    const isFocused = hoverActive && idx === nearestIdx;
    ctx.save();
    // Base elliptical ring
    ctx.strokeStyle = isFocused ? `${n.lever.color}AA` : 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = isFocused ? 1.8 : 1;
    ctx.beginPath();
    ctx.ellipse(n.ringX, n.ringY, n.r, n.r * squashY, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Sweeping illuminated equilibrium arc
    ctx.strokeStyle = n.lever.color;
    ctx.globalAlpha = isFocused ? 1 : 0.62;
    ctx.lineWidth = isFocused ? 2.8 : 1.7;
    ctx.beginPath();
    ctx.ellipse(
      n.ringX,
      n.ringY,
      n.r,
      n.r * squashY,
      0,
      n.angle - 0.65,
      n.angle + 0.65
    );
    ctx.stroke();

    // Connection spoke from center core to node
    ctx.strokeStyle = n.lever.color;
    ctx.globalAlpha = isFocused ? 0.65 : 0.2;
    ctx.lineWidth = isFocused ? 1.4 : 0.9;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(n.nx, n.ny);
    ctx.stroke();

    // Subtle pointer reticle beam when actively hovering near a lever
    if (isFocused) {
      ctx.setLineDash([3, 4]);
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.moveTo(n.nx, n.ny);
      ctx.lineTo(pointerScreenX, pointerScreenY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Node halo + crisp white dot
    ctx.globalAlpha = isFocused ? 0.42 : 0.24;
    ctx.fillStyle = n.lever.color;
    ctx.beginPath();
    ctx.arc(n.nx, n.ny, isFocused ? 13 : 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.fillStyle = isFocused ? '#FFFFFF' : n.lever.color;
    ctx.beginPath();
    ctx.arc(n.nx, n.ny, isFocused ? 4.4 : 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Crisp micro-label
    ctx.font = `${isFocused ? '600' : '500'} 9.5px "JetBrains Mono", monospace`;
    ctx.fillStyle = isFocused ? '#FFFFFF' : 'rgba(212, 212, 216, 0.72)';
    const labelOffsetX = Math.cos(n.angle) >= 0 ? 11 : -11;
    ctx.textAlign = Math.cos(n.angle) >= 0 ? 'left' : 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(n.lever.id, n.nx + labelOffsetX, n.ny);
    ctx.restore();
  });

  // Glowing central equilibrium core
  const pulse = 1 + Math.sin(t * 2.4) * 0.08;
  ctx.save();
  ctx.fillStyle = 'rgba(167, 139, 250, 0.26)';
  ctx.beginPath();
  ctx.arc(cx, cy, 22 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0D0D11';
  ctx.strokeStyle = '#A78BFA';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.font = '600 8.5px "JetBrains Mono", monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CM', cx, cy + 0.5);
  ctx.restore();

  // Top-left crisp readout of focused lever
  const active = nodes[hoverActive ? nearestIdx : 4].lever;
  ctx.save();
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillStyle = active.color;
  ctx.textAlign = 'left';
  ctx.fillText(active.id, 18, 22);
  ctx.font = '400 10px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(212, 212, 216, 0.7)';
  ctx.fillText(`· ${active.short}`, 18 + ctx.measureText(active.id).width + 6, 22);
  ctx.restore();
}

function drawGrowthFlywheel(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  px: number,
  py: number,
  hoverActive: boolean,
  rotX: number,
  rotY: number
) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const maxR = Math.min(w, h) * 0.4;

  const magX = hoverActive ? (px - 0.5) * 0.35 : 0;
  const magY = hoverActive ? (py - 0.5) * 0.35 : 0;

  // Volumetric violet-cyan ambient glow
  const glow = ctx.createRadialGradient(cx, cy, 6, cx, cy, maxR * 1.45);
  glow.addColorStop(0, 'rgba(167, 139, 250, 0.28)');
  glow.addColorStop(0.5, 'rgba(251, 113, 133, 0.08)');
  glow.addColorStop(1, 'rgba(13, 13, 17, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle concentric ripple rings radiating from compounding core
  for (let i = 0; i < 3; i++) {
    const phase = ((t * 0.32 + i / 3) % 1);
    const rr = maxR * (0.14 + phase * 0.92);
    ctx.save();
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
    ctx.globalAlpha = (1 - phase) * 0.26;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Draw tilted 3D orbital flywheel paths with traveling signal packets
  GROWTH_ORBITS.forEach((orbit, idx) => {
    const rx = maxR * orbit.rx;
    const ry = maxR * orbit.ry;
    const angleRot = orbit.tiltY + rotY * 0.75 + magX + Math.sin(t * 0.22 + idx) * 0.08;
    const cosR = Math.cos(angleRot);
    const sinR = Math.sin(angleRot);

    ctx.save();
    // Orbit ring
    ctx.strokeStyle = orbit.color;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, angleRot, 0, Math.PI * 2);
    ctx.stroke();

    // Orbit label anchored near distinct well-separated quadrant crest
    const labelTheta = orbit.labelAngle + Math.sin(t * 0.18 + idx * 1.1) * 0.14 + rotX * 0.45;
    const lpx = Math.cos(labelTheta) * rx;
    const lpy = Math.sin(labelTheta) * ry;
    const sx = cx + lpx * cosR - lpy * sinR;
    const sy = cy + lpx * sinR + lpy * cosR;

    // Draw trailing signal stream behind the primary packet
    for (let p = 0; p < 3; p++) {
      const baseTheta = t * orbit.speed + idx * 1.45 + p * ((Math.PI * 2) / 3);
      for (let tail = 5; tail >= 0; tail--) {
        const theta = baseTheta - tail * 0.09 * Math.sign(orbit.speed);
        const ex = Math.cos(theta) * rx;
        const ey = Math.sin(theta) * ry;
        const tx = cx + ex * cosR - ey * sinR;
        const ty = cy + ex * sinR + ey * cosR;

        const fade = 1 - tail / 6;
        ctx.fillStyle = tail === 0 ? '#FFFFFF' : orbit.color;
        ctx.globalAlpha = tail === 0 ? 0.96 : fade * 0.38;
        ctx.beginPath();
        ctx.arc(tx, ty, tail === 0 ? 3.2 : 1.5 + fade * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle energy vector connecting orbiting channel node to compounding core
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = orbit.color;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(sx, sy);
    ctx.stroke();

    // Label node
    ctx.globalAlpha = 1;
    ctx.fillStyle = orbit.color;
    ctx.beginPath();
    ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Place label slightly outward along radial vector from center so labels never collide
    const dx = sx - cx;
    const dy = sy - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const pushX = sx + (dx / dist) * 14;
    const pushY = sy + (dy / dist) * 14;

    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.textAlign = dx >= 0 ? 'left' : 'right';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(13, 13, 17, 0.9)';
    ctx.strokeText(orbit.label, pushX, pushY);
    ctx.fillStyle = 'rgba(244, 244, 245, 0.92)';
    ctx.fillText(orbit.label, pushX, pushY);
    ctx.restore();
  });

  // Glowing central flywheel core
  const corePulse = 1 + Math.sin(t * 3) * 0.07;
  ctx.save();
  ctx.fillStyle = 'rgba(167, 139, 250, 0.3)';
  ctx.beginPath();
  ctx.arc(cx, cy, 24 * corePulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0D0D11';
  ctx.strokeStyle = '#A78BFA';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillStyle = '#A78BFA';
  ctx.textAlign = 'left';
  ctx.fillText('FLYWHEEL', 18, 22);
  ctx.font = '400 10px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(212, 212, 216, 0.7)';
  ctx.fillText('· Compounding Channels', 78, 22);
  ctx.restore();
}

function drawSystemsTesseract(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  px: number,
  py: number,
  hoverActive: boolean,
  rotX: number,
  rotY: number
) {
  const cx = w * 0.5;
  const cy = h * 0.51;
  const minDim = Math.min(w, h);
  const baseScale = minDim * 0.17;

  // Atmospheric cyan-violet glow
  const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, baseScale * 3.1);
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
  glow.addColorStop(0.55, 'rgba(167, 139, 250, 0.09)');
  glow.addColorStop(1, 'rgba(13, 13, 17, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural outer horizon ring
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, cy, minDim * 0.4, minDim * 0.17, -0.22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const hoverBiasX = hoverActive ? (py - 0.5) * 0.45 : 0;
  const hoverBiasY = hoverActive ? (px - 0.5) * 0.45 : 0;

  const angles = {
    xy: t * 0.22,
    xz: t * 0.42 + rotY + hoverBiasY,
    yz: t * 0.26 + 0.34 + rotX + hoverBiasX,
    xw: t * 0.55,
    yw: t * 0.36,
    zw: t * 0.26,
  };

  const projected = VERTICES_4D.map((v) => {
    const rotated = rotate4D(v, angles);
    const p3 = project4Dto3D(rotated, 3.4);
    return project3Dto2D(p3, cx, cy, baseScale, 4.5, rotated.w);
  });

  const sortedEdges = EDGES_4D.map(([a, b], idx) => {
    const pa = projected[a];
    const pb = projected[b];
    const avgDepth = (pa.depth + pb.depth) * 0.5;
    const isWEdge = (a ^ b) === 8;
    return { pa, pb, avgDepth, isWEdge, idx };
  }).sort((e1, e2) => e1.avgDepth - e2.avgDepth);

  for (const edge of sortedEdges) {
    const depthFactor = clamp((edge.avgDepth + 2.0) / 3.8, 0.32, 1);
    const grad = ctx.createLinearGradient(edge.pa.x, edge.pa.y, edge.pb.x, edge.pb.y);
    grad.addColorStop(0, edge.isWEdge ? '#C084FC' : '#38BDF8');
    grad.addColorStop(1, '#A78BFA');

    ctx.strokeStyle = grad;
    ctx.globalAlpha = clamp(depthFactor * 0.9, 0.22, 0.95);
    ctx.lineWidth = lerp(1.1, 2.2, depthFactor);
    ctx.beginPath();
    ctx.moveTo(edge.pa.x, edge.pa.y);
    ctx.lineTo(edge.pb.x, edge.pb.y);
    ctx.stroke();

    // Animated neural data packet pulsing along every 3rd edge
    if (edge.idx % 3 === 0) {
      const progress = ((t * 0.55 + edge.idx * 0.27) % 1);
      const pxDot = lerp(edge.pa.x, edge.pb.x, progress);
      const pyDot = lerp(edge.pa.y, edge.pb.y, progress);
      ctx.globalAlpha = clamp(depthFactor * 0.95, 0.35, 1);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(pxDot, pyDot, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Depth-sorted glowing vertices
  const sortedNodes = [...projected].sort((a, b) => a.depth - b.depth);
  for (const node of sortedNodes) {
    const depthFactor = clamp((node.depth + 2.0) / 3.8, 0.35, 1);
    const r = lerp(2.2, 4.4, depthFactor);
    ctx.globalAlpha = clamp(depthFactor * 0.3, 0.08, 0.34);
    ctx.fillStyle = node.wDepth >= 0 ? '#38BDF8' : '#A78BFA';
    ctx.beginPath();
    ctx.arc(node.x, node.y, r * 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = clamp(depthFactor, 0.45, 1);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(node.x, node.y, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }

  // Project architectural system anchor labels cleanly in 4D space
  ctx.globalAlpha = 1;
  ctx.font = '600 9px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';
  for (const anchor of SYSTEM_ANCHORS) {
    const pt = projected[anchor.vertexIndex];
    if (!pt) continue;
    ctx.fillStyle = anchor.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.2, 0, Math.PI * 2);
    ctx.fill();

    const onRight = pt.x >= cx;
    ctx.textAlign = onRight ? 'left' : 'right';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(13, 13, 17, 0.9)';
    ctx.strokeText(anchor.label, pt.x + (onRight ? 11 : -11), pt.y);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(anchor.label, pt.x + (onRight ? 11 : -11), pt.y);
  }

  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillStyle = '#38BDF8';
  ctx.textAlign = 'left';
  ctx.fillText('4D LATTICE', 18, 22);
  ctx.font = '400 10px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(212, 212, 216, 0.7)';
  ctx.fillText('· Neural Data Mesh', 90, 22);
}

export function Dimension4DScene({ reducedMotion }: Dimension4DSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeStage, setActiveStage] = useState<DimensionStage>('2D');
  const activeStageRef = useRef<DimensionStage>('2D');

  const pointerRef = useRef({
    active: false,
    x: 0.5,
    y: 0.5,
    targetX: 0.5,
    targetY: 0.5,
  });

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
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.active = true;
    pointerRef.current.targetX = clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    pointerRef.current.targetY = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1);

    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.rotY += dx * 0.008;
    dragRef.current.rotX += dy * 0.008;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
  }, []);

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.active = false;
    pointerRef.current.targetX = 0.5;
    pointerRef.current.targetY = 0.5;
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

      const factor = reducedMotion ? 1 : Math.min(1, dt * 8);
      pointerRef.current.x = lerp(pointerRef.current.x, pointerRef.current.targetX, factor);
      pointerRef.current.y = lerp(pointerRef.current.y, pointerRef.current.targetY, factor);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(13, 13, 17, 0.42)';
      ctx.fillRect(0, 0, w, h);

      const tAnim = reducedMotion ? 0.8 : time;
      const stage = activeStageRef.current;

      if (stage === '2D') {
        drawMarginMatrix(
          ctx,
          w,
          h,
          tAnim,
          pointerRef.current.x,
          pointerRef.current.y,
          pointerRef.current.active,
          dragRef.current.rotX,
          dragRef.current.rotY
        );
      } else if (stage === '3D') {
        drawGrowthFlywheel(
          ctx,
          w,
          h,
          tAnim,
          pointerRef.current.x,
          pointerRef.current.y,
          pointerRef.current.active,
          dragRef.current.rotX,
          dragRef.current.rotY
        );
      } else {
        drawSystemsTesseract(
          ctx,
          w,
          h,
          tAnim,
          pointerRef.current.x,
          pointerRef.current.y,
          pointerRef.current.active,
          dragRef.current.rotX,
          dragRef.current.rotY
        );
      }
    };

    resize();
    drawFrame(0, 0.016);
    window.addEventListener('resize', resize);

    if (reducedMotion) {
      const timer = window.setInterval(() => drawFrame(0, 0.016), 200);
      return () => {
        window.clearInterval(timer);
        window.removeEventListener('resize', resize);
      };
    }

    let isVisible = false;
    let unsubscribe: (() => void) | null = null;

    const startLoop = () => {
      if (!unsubscribe) {
        unsubscribe = rafLoop.subscribe('dimension-4d-scene', drawFrame, true);
      }
    };
    const stopLoop = () => {
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = Boolean(entries[0]?.isIntersecting);
              if (isVisible) startLoop();
              else stopLoop();
            },
            { rootMargin: '150px' }
          )
        : null;

    if (observer) {
      observer.observe(canvas);
    } else {
      startLoop();
    }

    return () => {
      observer?.disconnect();
      stopLoop();
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <section
      aria-label="Strategic Alignment: Margin, Growth, and Systems"
      data-testid="dimension-scene"
      data-dimension-stage={activeStage}
      className="relative w-full overflow-hidden bg-transparent px-5 py-14 sm:px-6 sm:py-20"
    >
      {/* Subtle depth tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_70%_50%,rgba(56,189,248,0.06),transparent_72%)]"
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
                <span className={activeStage === '2D' ? 'text-[#A78BFA]' : 'text-white/55'}>
                  MARGIN
                </span>
                ,{' '}
                <span className={activeStage === '3D' ? 'text-[#C084FC]' : 'text-white/55'}>
                  GROWTH
                </span>{' '}
                &amp;{' '}
                <span className={activeStage === '4D' ? 'text-[#38BDF8]' : 'text-white/55'}>
                  SYSTEMS.
                </span>
              </h2>
            </div>

            {/* Instant clickable tabs */}
            <div
              role="tablist"
              aria-label="Select strategic dimension"
              className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-[#111114]/90 p-1"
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

          {/* Right column: translucent interactive visualization panel */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-white/[0.03] shadow-[0_24px_80px_rgba(0,0,0,0.34)] backdrop-blur-md">
            <div className="relative aspect-[4/3] w-full">
              <canvas
                ref={canvasRef}
                data-testid="dimension-canvas"
                data-cursor="hover"
                aria-label={`Interactive ${activeStage} strategic alignment visualization. Move pointer or drag to explore.`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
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
                Interactive
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
