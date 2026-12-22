export interface TapRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  lineWidth: number;
  age: number;
  duration: number;
}

export interface TapParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  age: number;
  duration: number;
}

export interface TrailOrb {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  color: string;
  age: number;
  duration: number;
}

export const TOUCH_FX_PALETTE = ['#A78BFA', '#38BDF8', '#C084FC', '#FFFFFF'] as const;

export function createTapBurst(
  x: number,
  y: number,
  particleCount = 12
): { ripples: TapRipple[]; particles: TapParticle[]; orb: TrailOrb } {
  const ripples: TapRipple[] = [
    {
      x,
      y,
      radius: 6,
      maxRadius: 68,
      alpha: 0.9,
      color: '#A78BFA',
      lineWidth: 2.2,
      age: 0,
      duration: 0.62,
    },
    {
      x,
      y,
      radius: 2,
      maxRadius: 108,
      alpha: 0.65,
      color: '#38BDF8',
      lineWidth: 1.4,
      age: 0,
      duration: 0.85,
    },
  ];

  const particles: TapParticle[] = [];
  for (let i = 0; i < particleCount; i++) {
    const baseAngle = (Math.PI * 2 * i) / particleCount;
    const jitter = (i % 2 === 0 ? 1 : -1) * 0.12;
    const angle = baseAngle + jitter;
    const speed = 78 + (i % 3) * 44;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: i % 4 === 0 ? 3.2 : 2.1,
      alpha: 0.95,
      color: TOUCH_FX_PALETTE[i % TOUCH_FX_PALETTE.length],
      age: 0,
      duration: 0.56 + (i % 3) * 0.11,
    });
  }

  const orb: TrailOrb = {
    x,
    y,
    radius: 56,
    alpha: 0.42,
    color: '#A78BFA',
    age: 0,
    duration: 0.46,
  };

  return { ripples, particles, orb };
}

export function createTrailOrb(x: number, y: number, isScroll = false): TrailOrb {
  return {
    x,
    y,
    radius: isScroll ? 115 : 88,
    alpha: isScroll ? 0.18 : 0.28,
    color: isScroll ? '#A78BFA' : '#38BDF8',
    age: 0,
    duration: isScroll ? 0.65 : 0.5,
  };
}

export function stepRipples(ripples: TapRipple[], dt: number): TapRipple[] {
  const next: TapRipple[] = [];
  for (const r of ripples) {
    const age = r.age + dt;
    if (age >= r.duration) continue;
    const p = age / r.duration;
    // Cubic ease-out expansion
    const eased = 1 - Math.pow(1 - p, 3);
    next.push({
      ...r,
      age,
      radius: 4 + (r.maxRadius - 4) * eased,
      alpha: (1 - p) * (1 - p) * 0.9,
    });
  }
  return next;
}

export function stepParticles(particles: TapParticle[], dt: number): TapParticle[] {
  const next: TapParticle[] = [];
  const drag = Math.pow(0.08, dt);
  for (const pt of particles) {
    const age = pt.age + dt;
    if (age >= pt.duration) continue;
    const p = age / pt.duration;
    next.push({
      ...pt,
      age,
      x: pt.x + pt.vx * dt,
      y: pt.y + pt.vy * dt,
      vx: pt.vx * drag,
      vy: pt.vy * drag,
      alpha: 1 - p * p,
    });
  }
  return next;
}

export function stepTrailOrbs(orbs: TrailOrb[], dt: number): TrailOrb[] {
  const next: TrailOrb[] = [];
  for (const orb of orbs) {
    const age = orb.age + dt;
    if (age >= orb.duration) continue;
    const p = age / orb.duration;
    next.push({
      ...orb,
      age,
      alpha: (1 - p) * 0.32,
      radius: orb.radius * (1 + dt * 0.35),
    });
  }
  return next;
}
