import type { Vector3 } from "../../domain/entities/Vector3";

export const VECTOR_MECHANICS_INPUT = { minimum: -100, maximum: 100, step: 1 } as const;
export const VECTOR_MECHANICS_MAGNITUDE = { minimum: 0, maximum: 175, step: 1 } as const;
export const VECTOR_MECHANICS_AZIMUTH = { minimum: -180, maximum: 180, step: 1 } as const;
export const VECTOR_MECHANICS_ELEVATION = { minimum: -90, maximum: 90, step: 1 } as const;
export const VECTOR_MECHANICS_CANVAS = {
  size: 560,
  center: 280,
  frameInset: 48,
  arrowRadius: 190,
  minimumMagnitude: 1,
  preferredGridPixels: 62,
  tickPrecision: 12,
  tickLabelOffset: 10,
  tickBaselineOffset: 4,
  axisLabelOffset: 12,
  axisLabelEdge: 42,
  arrowLabelOffset: 8,
} as const;
export const VECTOR_MECHANICS_DECIMALS = 1;
export const VECTOR_MECHANICS_MARKER_IDS = { forces: ["force-arrow-1", "force-arrow-2", "force-arrow-3", "force-arrow-4", "force-arrow-5", "force-arrow-6"], resultant: "resultant-arrow" } as const;
export const VECTOR_MECHANICS_FORCE_LABELS = ["F₁", "F₂", "F₃", "F₄", "F₅", "F₆"] as const;

const APPLIED_FORCE_PRESETS: readonly Vector3[] = [
  { x: 60, y: 20, z: 25 },
  { x: -20, y: 50, z: -10 },
  { x: 25, y: -35, z: 20 },
  { x: -45, y: -15, z: 30 },
  { x: 15, y: 40, z: -30 },
  { x: 35, y: -10, z: -25 },
] as const;

export const DEFAULT_APPLIED_FORCES = APPLIED_FORCE_PRESETS.slice(0, 2);

/** Returns a stable preset for a newly added applied-force vector. */
export function getDefaultAppliedForce(index: number): Vector3 {
  return APPLIED_FORCE_PRESETS[index % APPLIED_FORCE_PRESETS.length];
}
