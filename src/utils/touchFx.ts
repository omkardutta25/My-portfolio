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

export interface TapGlow {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  age: number;
  duration: number;
}

/**
 * Continuous, frame-rate-independent smooth glow state for mobile scroll & touch drag.
 * Eliminates discrete "dot dot dot" stamping by smoothly easing one luminous aura.
 */
export interface SmoothGlowState {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  energy: number;
  targetEnergy: number;
  phase: number;
}

export function createSmoothGlowState(x: number, y: number): SmoothGlowState {
  return {
    x,
    y,
    targetX: x,
    targetY: y,
    energy: 0,
    targetEnergy: 0,
    phase: 0,
  };
}

export function stepSmoothGlow(state: SmoothGlowState, dt: number): SmoothGlowState {
  const safeDt = Math.min(Math.max(dt, 0), 0.1);
  // Smooth exponential easing — buttery across 60Hz, 90Hz, and 120Hz screens
  const posLerp = 1 - Math.exp(-8.5 * safeDt);
  const energyLerp = 1 - Math.exp(-(state.targetEnergy > state.energy ? 10 : 3.2) * safeDt);
  const decay = Math.exp(-2.1 * safeDt);

  const nextTargetEnergy = state.targetEnergy * decay;
  const nextEnergy = state.energy + (state.targetEnergy - state.energy) * energyLerp;

  return {
    x: state.x + (state.targetX - state.x) * posLerp,
    y: state.y + (state.targetY - state.y) * posLerp,
    targetX: state.targetX,
    targetY: state.targetY,
    energy: nextEnergy < 0.002 && nextTargetEnergy < 0.002 ? 0 : nextEnergy,
    targetEnergy: nextTargetEnergy < 0.002 ? 0 : nextTargetEnergy,
    phase: state.phase + safeDt * 1.4,
  };
}

/**
 * Soft tap feedback: calm concentric ripples + soft hover-like pastel glow (no spark/firecracker dots).
 */
export function createTapRipple(
  x: number,
  y: number
): { ripples: TapRipple[]; glow: TapGlow } {
  const ripples: TapRipple[] = [
    {
      x,
      y,
      radius: 8,
      maxRadius: 64,
      alpha: 0.46,
      color: '#A78BFA',
      lineWidth: 1.6,
      age: 0,
      duration: 0.68,
    },
    {
      x,
      y,
      radius: 4,
      maxRadius: 98,
      alpha: 0.3,
      color: '#38BDF8',
      lineWidth: 1.1,
      age: 0,
      duration: 0.92,
    },
  ];

  const glow: TapGlow = {
    x,
    y,
    radius: 38,
    maxRadius: 112,
    alpha: 0.28,
    age: 0,
    duration: 0.72,
  };

  return { ripples, glow };
}

export function stepRipples(ripples: TapRipple[], dt: number): TapRipple[] {
  const next: TapRipple[] = [];
  for (const r of ripples) {
    const age = r.age + dt;
    if (age >= r.duration) continue;
    const p = age / r.duration;
    // Cubic ease-out expansion with calm fade
    const eased = 1 - Math.pow(1 - p, 3);
    const fade = (1 - p) * (1 - p);
    next.push({
      ...r,
      age,
      radius: 6 + (r.maxRadius - 6) * eased,
      alpha: fade * (r.color === '#A78BFA' ? 0.46 : 0.3),
    });
  }
  return next;
}

export function stepTapGlows(glows: TapGlow[], dt: number): TapGlow[] {
  const next: TapGlow[] = [];
  for (const g of glows) {
    const age = g.age + dt;
    if (age >= g.duration) continue;
    const p = age / g.duration;
    const eased = 1 - Math.pow(1 - p, 2.4);
    next.push({
      ...g,
      age,
      radius: 34 + (g.maxRadius - 34) * eased,
      alpha: Math.sin(Math.min(1, p * 4) * Math.PI * 0.5) * (1 - p) * 0.26,
    });
  }
  return next;
}
