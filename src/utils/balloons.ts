export interface BalloonColorPalette {
  base: string;
  highlight: string;
  shadow: string;
  particle: string;
}

export interface Balloon {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  palette: BalloonColorPalette;
  label: string;
  phase: number;
  swaySpeed: number;
  swayAmp: number;
  stringLength: number;
  scale: number;
  popped: boolean;
  respawnTimer: number;
}

export const BALLOON_LABELS = [
  'SEO #1',
  'ROAS',
  'META',
  'G-ADS',
  'CTR+',
  'LEAD',
  'SALE',
  'CRO',
  'PMAX',
];

export interface PopParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  shape: 'circle' | 'shard';
  rotation: number;
  vRot: number;
}

export interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
}

export const BALLOON_PALETTES: BalloonColorPalette[] = [
  { base: '#38BDF8', highlight: '#BAE6FD', shadow: '#0284C7', particle: '#38BDF8' }, // Electric Cyan
  { base: '#A78BFA', highlight: '#DDD6FE', shadow: '#6D28D9', particle: '#A78BFA' }, // Luminous Violet
  { base: '#FB7185', highlight: '#FECDD3', shadow: '#BE123C', particle: '#FB7185' }, // Coral Rose
  { base: '#FBBF24', highlight: '#FEF08A', shadow: '#B45309', particle: '#FBBF24' }, // Warm Amber
  { base: '#34D399', highlight: '#A7F3D0', shadow: '#047857', particle: '#34D399' }, // Emerald
];

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates an initial spread of glossy floating balloons across the viewport.
 */
export function createBalloons(width: number, height: number, count = 18): Balloon[] {
  const balloons: Balloon[] = [];
  const safeW = Math.max(320, width);
  const safeH = Math.max(480, height);
  const isCompact = safeW < 640;

  for (let i = 0; i < count; i++) {
    const r1 = seededRandom(i + 1);
    const r2 = seededRandom(i * 3 + 7);
    const r3 = seededRandom(i * 5 + 13);
    const r4 = seededRandom(i * 7 + 19);

    const radius = isCompact ? 24 + r1 * 14 : 30 + r1 * 20;
    const cols = isCompact ? 4 : 6;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const rows = Math.ceil(count / cols);

    const cellW = safeW / cols;
    const cellH = safeH / rows;
    const x = col * cellW + cellW * (0.25 + r2 * 0.5);
    const y = row * cellH + cellH * (0.2 + r3 * 0.65);

    balloons.push({
      id: i,
      x,
      y,
      vx: (r4 - 0.5) * 14,
      vy: -(22 + r1 * 24),
      radius,
      palette: BALLOON_PALETTES[i % BALLOON_PALETTES.length],
      label: BALLOON_LABELS[i % BALLOON_LABELS.length],
      phase: r2 * Math.PI * 2,
      swaySpeed: 1.1 + r3 * 1.2,
      swayAmp: 12 + r4 * 16,
      stringLength: radius * 1.9 + 18,
      scale: 1,
      popped: false,
      respawnTimer: 0,
    });
  }

  return balloons;
}

/**
 * Hit-tests balloons in top-most (reverse render) order.
 * Returns the index of the hit balloon, or -1 if none matched.
 */
export function findHitBalloon(
  balloons: Balloon[],
  px: number,
  py: number,
  hitPadding = 8
): number {
  for (let i = balloons.length - 1; i >= 0; i--) {
    const b = balloons[i];
    if (b.popped || b.scale < 0.25) continue;
    const rx = b.radius * 0.92 * b.scale + hitPadding;
    const ry = b.radius * 1.1 * b.scale + hitPadding;
    const dx = (px - b.x) / rx;
    const dy = (py - b.y) / ry;
    if (dx * dx + dy * dy <= 1) {
      return i;
    }
  }
  return -1;
}

/**
 * Generates radial burst confetti/droplet particles and a shockwave ring for a popped balloon.
 */
export function createPopBurst(
  balloon: Balloon,
  particleCount = 22
): { particles: PopParticle[]; ring: ShockwaveRing } {
  const particles: PopParticle[] = [];
  for (let i = 0; i < particleCount; i++) {
    const angle = (i / particleCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
    const speed = 130 + Math.random() * 240;
    const useHighlight = i % 3 === 0;
    particles.push({
      x: balloon.x + Math.cos(angle) * (balloon.radius * 0.35),
      y: balloon.y + Math.sin(angle) * (balloon.radius * 0.35),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      size: 3 + Math.random() * 5,
      color: useHighlight ? balloon.palette.highlight : balloon.palette.particle,
      alpha: 1,
      life: 0,
      maxLife: 0.48 + Math.random() * 0.32,
      shape: i % 2 === 0 ? 'circle' : 'shard',
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 12,
    });
  }

  const ring: ShockwaveRing = {
    x: balloon.x,
    y: balloon.y,
    radius: balloon.radius * 0.5,
    maxRadius: balloon.radius * 2.4,
    color: balloon.palette.highlight,
    alpha: 0.85,
  };

  return { particles, ring };
}

/**
 * Advances balloon buoyancy, sway, cursor repulsion, and bottom edge respawn.
 */
export function stepBalloons(
  balloons: Balloon[],
  width: number,
  height: number,
  dt: number,
  time: number,
  pointer: { x: number; y: number; active: boolean }
): void {
  const safeDt = Math.min(dt, 0.05);

  for (let i = 0; i < balloons.length; i++) {
    const b = balloons[i];

    if (b.popped) {
      b.respawnTimer -= safeDt;
      if (b.respawnTimer <= 0) {
        b.popped = false;
        b.scale = 0.05;
        b.x = Math.max(b.radius + 20, Math.min(width - b.radius - 20, Math.random() * width));
        b.y = height + b.radius * 1.4;
        b.vx = (Math.random() - 0.5) * 18;
        b.vy = -(28 + Math.random() * 26);
      }
      continue;
    }

    // Smooth inflate on respawn
    if (b.scale < 1) {
      b.scale = Math.min(1, b.scale + safeDt * 2.8);
    }

    // Gentle buoyancy & horizontal sway
    const swayForce = Math.cos(time * b.swaySpeed + b.phase) * b.swayAmp;
    b.vx += (swayForce * 0.5 - b.vx) * safeDt * 1.4;
    b.vy += (-(26 + (b.id % 5) * 5) - b.vy) * safeDt * 1.2;

    // Soft cursor repulsion
    if (pointer.active) {
      const dx = b.x - pointer.x;
      const dy = b.y - pointer.y;
      const distSq = dx * dx + dy * dy;
      const repelRadius = b.radius + 110;
      if (distSq > 1 && distSq < repelRadius * repelRadius) {
        const dist = Math.sqrt(distSq);
        const strength = (1 - dist / repelRadius) * 260;
        b.vx += (dx / dist) * strength * safeDt;
        b.vy += (dy / dist) * strength * safeDt;
      }
    }

    b.x += b.vx * safeDt;
    b.y += b.vy * safeDt;

    // Soft horizontal wall bounce
    const margin = b.radius + 12;
    if (b.x < margin) {
      b.x = margin;
      b.vx = Math.abs(b.vx) * 0.6;
    } else if (b.x > width - margin) {
      b.x = width - margin;
      b.vx = -Math.abs(b.vx) * 0.6;
    }

    // Wrap smoothly from top back to bottom
    if (b.y < -b.radius * 2.6 - b.stringLength) {
      b.y = height + b.radius * 1.5;
      b.x = Math.max(margin, Math.min(width - margin, b.x + (Math.random() - 0.5) * 140));
    }
  }
}

/**
 * Steps pop burst particles and shockwave rings in place.
 */
export function stepPopEffects(
  particles: PopParticle[],
  rings: ShockwaveRing[],
  dt: number
): void {
  const safeDt = Math.min(dt, 0.05);

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += safeDt;
    if (p.life >= p.maxLife) {
      particles.splice(i, 1);
      continue;
    }
    p.vy += 420 * safeDt; // light gravity
    p.vx *= 1 - safeDt * 2.2;
    p.x += p.vx * safeDt;
    p.y += p.vy * safeDt;
    p.rotation += p.vRot * safeDt;
    p.alpha = Math.max(0, 1 - p.life / p.maxLife);
  }

  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i];
    r.radius += (r.maxRadius - r.radius) * Math.min(1, safeDt * 12);
    r.alpha -= safeDt * 2.4;
    if (r.alpha <= 0.02) {
      rings.splice(i, 1);
    }
  }
}
