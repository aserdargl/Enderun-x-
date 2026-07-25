import type { Vector3 } from "../../domain/entities/Vector3";
import { VECTOR_NOTATION_TYPES } from "../models/VectorNotationType";
import type { VectorExplorerState } from "../models/VectorExplorerState";

export const VECTOR_EXPLORER_RANGE = { minimum: -4, maximum: 4, step: 0.1 } as const;
export const VECTOR_CANVAS = { size: 600, center: 300, maximumScale: 60, fitRadius: 240, preferredGridPixels: 60, axisExtentRatio: 0.9, handleRadius: 14, tickLabelOffset: 14, tickLabelEdge: 20 } as const;
export const VECTOR_ARROW_MARKER = { width: 7, height: 7, refX: 6, refY: 2.5, path: "M0,0 L0,5 L7,2.5 z" } as const;
export const VECTOR_CANVAS_IDS = { twoDimensional: "vector-space-canvas-2d", threeDimensional: "vector-space-canvas-3d" } as const;
export const VECTOR_CANVAS_ZOOM = { minimum: 0.5, maximum: 4, sensitivity: 0.002, maximumWheelDelta: 100, centered: 1, buttonFactor: 1.2 } as const;
export const VECTOR_3D_ROTATION = { yaw: -35, pitch: 24, sensitivity: 0.45, minimumPitch: -90, maximumPitch: 90 } as const;
export const DEGREES_TO_RADIANS = Math.PI / 180;
export const VECTOR_SPAN_WIREFRAME = { divisions: 10, extentRatio: 0.62, independenceEpsilon: 1e-8, visibleRank: 2 } as const;
export const VECTOR_NAME_PATTERN = /^[A-Za-z][A-Za-z0-9_]*$/;
export const VECTOR_DECIMAL_PLACES = 2;

const DEFAULT_VECTORS: readonly Vector3[] = [
  { x: 2, y: 1, z: 1 },
  { x: -1, y: 2, z: -1 },
  { x: 1, y: -1, z: 2 },
  { x: -2, y: 0.5, z: 1 },
  { x: 0.5, y: -2, z: -1 },
  { x: 1.5, y: 1.5, z: -2 },
] as const;

export const DEFAULT_VECTOR_EXPLORER_STATE: VectorExplorerState = {
  notation: VECTOR_NOTATION_TYPES.linearCombination,
  dimension: 2,
  vectors: DEFAULT_VECTORS.slice(0, 2),
  coefficients: [1.4, 0.8],
  equations: ["(2, 1)", "(-1, 2)"],
  parametricEquations: ["(2t, t)", "(-t, 2t)"],
  vectorNames: ["u", "w"],
  parameterValue: 1,
  areCoefficientsEnabled: false,
};

/** Returns a stable preset vector for a newly added row. */
export function getDefaultVector(index: number): Vector3 {
  return DEFAULT_VECTORS[index % DEFAULT_VECTORS.length];
}

/** Returns a stable default name for a newly added vector. */
export function getDefaultVectorName(index: number): string {
  return `b${index + 1}`;
}
