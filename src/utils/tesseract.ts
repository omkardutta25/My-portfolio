export interface Vec4 {
  x: number;
  y: number;
  z: number;
  w: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  depth: number;
  wDepth: number;
  scale: number;
}

export interface RotationAngles4D {
  xy: number;
  xz: number;
  yz: number;
  xw: number;
  yw: number;
  zw: number;
}

export type DimensionStage = '2D' | '3D' | '4D';

/**
 * Returns the 16 vertices of a unit 4D hypercube (tesseract) in {-1, 1}^4.
 */
export function generateHypercubeVertices(): Vec4[] {
  const vertices: Vec4[] = [];
  for (let i = 0; i < 16; i++) {
    vertices.push({
      x: i & 1 ? 1 : -1,
      y: i & 2 ? 1 : -1,
      z: i & 4 ? 1 : -1,
      w: i & 8 ? 1 : -1,
    });
  }
  return vertices;
}

/**
 * Returns the 32 edge index pairs connecting vertices that differ in exactly 1 bit.
 */
export function generateHypercubeEdges(): [number, number][] {
  const edges: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    for (let bit = 0; bit < 4; bit++) {
      const neighbor = i ^ (1 << bit);
      if (i < neighbor) {
        edges.push([i, neighbor]);
      }
    }
  }
  return edges;
}

/**
 * Applies true 4D orthogonal plane rotations (XY, XZ, YZ, XW, YW, ZW).
 */
export function rotate4D(v: Vec4, angles: RotationAngles4D): Vec4 {
  let { x, y, z, w } = v;

  // XY plane
  if (angles.xy !== 0) {
    const c = Math.cos(angles.xy);
    const s = Math.sin(angles.xy);
    const nx = x * c - y * s;
    const ny = x * s + y * c;
    x = nx;
    y = ny;
  }

  // XZ plane
  if (angles.xz !== 0) {
    const c = Math.cos(angles.xz);
    const s = Math.sin(angles.xz);
    const nx = x * c - z * s;
    const nz = x * s + z * c;
    x = nx;
    z = nz;
  }

  // YZ plane
  if (angles.yz !== 0) {
    const c = Math.cos(angles.yz);
    const s = Math.sin(angles.yz);
    const ny = y * c - z * s;
    const nz = y * s + z * c;
    y = ny;
    z = nz;
  }

  // XW plane (4D rotation)
  if (angles.xw !== 0) {
    const c = Math.cos(angles.xw);
    const s = Math.sin(angles.xw);
    const nx = x * c - w * s;
    const nw = x * s + w * c;
    x = nx;
    w = nw;
  }

  // YW plane (4D rotation)
  if (angles.yw !== 0) {
    const c = Math.cos(angles.yw);
    const s = Math.sin(angles.yw);
    const ny = y * c - w * s;
    const nw = y * s + w * c;
    y = ny;
    w = nw;
  }

  // ZW plane (4D rotation)
  if (angles.zw !== 0) {
    const c = Math.cos(angles.zw);
    const s = Math.sin(angles.zw);
    const nz = z * c - w * s;
    const nw = z * s + w * c;
    z = nz;
    w = nw;
  }

  return { x, y, z, w };
}

/**
 * Projects a 4D point into 3D space using perspective projection along W.
 */
export function project4Dto3D(v: Vec4, distance4D = 3.0): Vec3 & { wFactor: number } {
  const denom = Math.max(0.4, distance4D - v.w);
  const wFactor = distance4D / denom;
  return {
    x: v.x * wFactor,
    y: v.y * wFactor,
    z: v.z * wFactor,
    wFactor,
  };
}

/**
 * Projects a 3D point into 2D screen coordinates using perspective projection along Z.
 */
export function project3Dto2D(
  v: Vec3,
  centerX: number,
  centerY: number,
  baseScale: number,
  distance3D = 4.2,
  wDepth = 0
): ProjectedPoint {
  const denom = Math.max(0.5, distance3D - v.z);
  const perspective = distance3D / denom;
  return {
    x: centerX + v.x * baseScale * perspective,
    y: centerY + v.y * baseScale * perspective,
    depth: v.z,
    wDepth,
    scale: perspective,
  };
}

/**
 * Maps normalized progress [0, 1] to the active dimensional stage.
 */
export function getDimensionStage(progress: number): DimensionStage {
  if (progress < 0.33) return '2D';
  if (progress < 0.66) return '3D';
  return '4D';
}

/**
 * Returns the canonical progress value for each clickable dimension tab.
 */
export function getProgressForDimension(stage: DimensionStage): number {
  switch (stage) {
    case '2D':
      return 0.16;
    case '3D':
      return 0.5;
    case '4D':
      return 0.84;
  }
}
