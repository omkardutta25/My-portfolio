export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

function parseAlpha(raw: string | undefined): number {
  if (raw === undefined) return 1;
  return raw.endsWith('%') ? Number(raw.slice(0, -1)) / 100 : Number(raw);
}

function linearToSrgbByte(c: number): number {
  const clamped = Math.max(0, Math.min(1, c));
  const v =
    clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  return Math.round(v * 255);
}

function oklabToRgba(L: number, a: number, b: number, alpha: number): RgbaColor {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const rl = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const gl = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  return {
    r: linearToSrgbByte(rl),
    g: linearToSrgbByte(gl),
    b: linearToSrgbByte(bl),
    a: alpha,
  };
}

/**
 * Parses computed CSS rgb(), rgba(), oklab(), oklch(), or transparent into sRGB channels.
 * Handles Tailwind CSS v4 oklab/oklch outputs seamlessly.
 */
export function parseRgba(value: string | null | undefined): RgbaColor | null {
  if (!value) return null;
  const trimmed = value.trim().toLowerCase();
  if (trimmed === 'transparent') {
    return { r: 0, g: 0, b: 0, a: 0 };
  }

  // Matches legacy rgba(r, g, b, a) and modern rgb(r g b / a)
  const rgbMatch = trimmed.match(
    /^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/
  );
  if (rgbMatch) {
    const r = Number(rgbMatch[1]);
    const g = Number(rgbMatch[2]);
    const b = Number(rgbMatch[3]);
    const a = parseAlpha(rgbMatch[4]);
    if ([r, g, b, a].some((n) => Number.isNaN(n))) return null;
    return { r, g, b, a };
  }

  // Matches Tailwind v4 computed oklab(L a b / alpha)
  const oklabMatch = trimmed.match(
    /^oklab\(\s*([+-]?[\d.]+%?)\s+([+-]?[\d.e-]+)\s+([+-]?[\d.e-]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/
  );
  if (oklabMatch) {
    const L = oklabMatch[1].endsWith('%')
      ? Number(oklabMatch[1].slice(0, -1)) / 100
      : Number(oklabMatch[1]);
    const a = Number(oklabMatch[2]);
    const b = Number(oklabMatch[3]);
    const alpha = parseAlpha(oklabMatch[4]);
    if ([L, a, b, alpha].some((n) => Number.isNaN(n))) return null;
    return oklabToRgba(L, a, b, alpha);
  }

  // Matches Tailwind v4 computed oklch(L C H / alpha)
  const oklchMatch = trimmed.match(
    /^oklch\(\s*([+-]?[\d.]+%?)\s+([+-]?[\d.e-]+)\s+([+-]?[\d.e-]+(?:deg|rad|turn)?)(?:\s*\/\s*([\d.]+%?))?\s*\)$/
  );
  if (oklchMatch) {
    const L = oklchMatch[1].endsWith('%')
      ? Number(oklchMatch[1].slice(0, -1)) / 100
      : Number(oklchMatch[1]);
    const C = Number(oklchMatch[2]);
    const rawH = oklchMatch[3];
    let hRad = 0;
    if (rawH.endsWith('rad')) hRad = Number(rawH.slice(0, -3));
    else if (rawH.endsWith('turn')) hRad = Number(rawH.slice(0, -4)) * Math.PI * 2;
    else if (rawH.endsWith('deg')) hRad = (Number(rawH.slice(0, -3)) * Math.PI) / 180;
    else hRad = (Number(rawH) * Math.PI) / 180;
    const alpha = parseAlpha(oklchMatch[4]);
    if ([L, C, hRad, alpha].some((n) => Number.isNaN(n))) return null;
    return oklabToRgba(L, C * Math.cos(hRad), C * Math.sin(hRad), alpha);
  }

  return null;
}

/**
 * Returns true for white and crisp near-white ink colors (#FFFFFF, #F4F4F5, #E4E4E7, #D4D4D8)
 * while excluding mid-greys (#A1A1AA, #71717A), dark ink (#09090B), and saturated accents.
 */
export function isNearWhiteInk(color: RgbaColor | null): boolean {
  if (!color || color.a < 0.7) return false;
  const min = Math.min(color.r, color.g, color.b);
  const max = Math.max(color.r, color.g, color.b);
  return min >= 198 && max - min <= 34;
}

/**
 * Returns true for opaque white / near-white button backgrounds (e.g. bg-white).
 * Excludes translucent frosted cards (bg-white/[0.04]).
 */
export function isSolidWhiteSurface(color: RgbaColor | null): boolean {
  if (!color || color.a < 0.85) return false;
  const min = Math.min(color.r, color.g, color.b);
  const max = Math.max(color.r, color.g, color.b);
  return min >= 210 && max - min <= 28;
}

/**
 * Computes a responsive gradient sheen radius scaled gracefully to the hovered element size.
 */
export function computeSheenRadius(width: number, height: number, isButton: boolean): number {
  const maxDim = Math.max(width, height);
  if (isButton) {
    return Math.round(Math.max(105, Math.min(180, maxDim * 0.65)));
  }
  return Math.round(Math.max(120, Math.min(240, maxDim * 0.42)));
}
