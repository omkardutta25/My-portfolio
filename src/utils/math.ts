export function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function inverseLerp(start: number, end: number, value: number): number {
  if (end === start) return 0;
  return clamp((value - start) / (end - start), 0, 1);
}

export function remap(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  const t = inverseLerp(inMin, inMax, value);
  return lerp(outMin, outMax, t);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Evaluates a 2D cubic Bezier curve at parameter t in [0, 1].
 */
export function cubicBezierPoint(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  t: number
): Point2D {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;

  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

export interface SpringState {
  value: number;
  velocity: number;
}

/**
 * Steps a damped harmonic spring forward by dt seconds.
 */
export function stepSpring(
  state: SpringState,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): SpringState {
  const safeDt = clamp(dt, 0.001, 0.05);
  const displacement = state.value - target;
  const force = -stiffness * displacement - damping * state.velocity;
  const nextVelocity = state.velocity + force * safeDt;
  const nextValue = state.value + nextVelocity * safeDt;
  return {
    value: nextValue,
    velocity: nextVelocity,
  };
}

/**
 * Computes normalized sticky scroll runway progress [0, 1].
 * At rectTop === 0 (section enters sticky lock), progress is 0.
 * At rectTop === -(sectionHeight - viewportHeight) (sticky releases), progress is 1.
 */
export function computeScrollProgress(
  rectTop: number,
  sectionHeight: number,
  viewportHeight: number
): number {
  const scrollableDistance = sectionHeight - viewportHeight;
  if (scrollableDistance <= 0) {
    return rectTop <= 0 ? 1 : 0;
  }
  const raw = clamp(-rectTop / scrollableDistance, 0, 1);
  return raw === 0 ? 0 : raw;
}
