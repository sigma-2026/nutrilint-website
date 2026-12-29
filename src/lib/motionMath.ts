/**
 * Pure deterministic motion math for NutriLint's scroll-choreographed prepress bench.
 * SSR-safe, zero DOM dependencies, unit-tested via node:test.
 */

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Critically damped cubic ease-out for crisp instrument settling.
 */
export function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Smooth cosine ease-in-out for ambient sweeps.
 */
export function easeInOutSine(t: number): number {
  const c = clamp(t, 0, 1);
  return (1 - Math.cos(Math.PI * c)) / 2;
}

/**
 * Interpolate numeric instrument readouts (e.g., 2.18 mm -> 3.09 mm or pt dial).
 */
export function interpolateNumber(from: number, to: number, progress: number): number {
  return from + (to - from) * easeOutCubic(progress);
}

/**
 * Maps an element's vertical viewport placement to:
 * - `spread` in [0, 1]: 0 when entering/exiting far edges, peaking at 1 across the central reading band.
 * - `tilt` in [-1, 1]: signed offset from viewport center for gentle isometric pitch.
 */
export function computeScrollSplitProgress(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number
): { spread: number; tilt: number } {
  const vh = Math.max(1, viewportHeight);
  const center = rectTop + rectHeight / 2;
  const norm = clamp((center - vh * 0.5) / (vh * 0.55), -1, 1);
  // Flat plateau around the center band so layers stay crisply separated while reading
  const distFromCenter = Math.abs(norm);
  const rawSpread = clamp(1 - Math.max(0, distFromCenter - 0.16) / 0.84, 0, 1);
  return {
    spread: easeOutCubic(rawSpread),
    tilt: norm,
  };
}

/**
 * Ambient horizontal optical wipe position (percentage of container width)
 * oscillating smoothly between [minPct, maxPct] with a subtle dwell at both ends.
 */
export function computeOpticalWipePercent(
  elapsedMs: number,
  periodMs: number = 6400,
  minPct: number = 14,
  maxPct: number = 86
): number {
  const safePeriod = Math.max(100, periodMs);
  const cycle = ((elapsedMs % safePeriod) + safePeriod) % safePeriod;
  const half = safePeriod / 2;
  const phase = cycle <= half ? cycle / half : 1 - (cycle - half) / half;
  // Soft dwell at the extremes (first/last 12% of each pass)
  const trimmed = clamp((phase - 0.12) / 0.76, 0, 1);
  const eased = easeInOutSine(trimmed);
  return minPct + (maxPct - minPct) * eased;
}

export interface DialGaugeGeometry {
  baselineY: number;
  inkTopY: number;
  nominalTopY: number;
  glyphScale: number;
  fillRatio: number;
  displayLabel: string;
}

/**
 * Computes physically proportional SVG caliper guide geometry for a target solid height (1.8mm - 6.0mm).
 */
export function computeDialGaugeGeometry(targetMm: number, factor: number = 0.728): DialGaugeGeometry {
  const baselineY = 70;
  const maxTrackPx = 56;
  const safeTarget = clamp(targetMm, 1.2, 6.5);
  const safeFactor = clamp(factor, 0.55, 0.96);
  // Visual ratio normalized against 6.0mm max preset while keeping small values (1.8mm) crisp and legible
  const fillRatio = clamp(0.32 + ((safeTarget - 1.8) / (6.0 - 1.8)) * 0.68, 0.28, 1);
  const inkHeightPx = fillRatio * maxTrackPx;
  const inkTopY = Number((baselineY - inkHeightPx).toFixed(1));
  // Naive nominal box shrinks by solid factor k relative to target
  const nominalTopY = Number((baselineY - inkHeightPx * safeFactor).toFixed(1));
  const glyphScale = Number((0.46 + fillRatio * 0.54).toFixed(3));
  const displayLabel = Number.isInteger(safeTarget) ? String(safeTarget) : safeTarget.toFixed(1);
  return {
    baselineY,
    inkTopY,
    nominalTopY,
    glyphScale,
    fillRatio: Number(fillRatio.toFixed(3)),
    displayLabel,
  };
}

/**
 * Deterministic cyclic next index helper.
 */
export function getNextAutoIndex(current: number, length: number): number {
  if (length <= 0) return 0;
  return (((current + 1) % length) + length) % length;
}
