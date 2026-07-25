import type { Vector3 } from "./Vector3";

export interface VectorMechanicsAnalysis {
  readonly resultant: Vector3;
  readonly magnitude: number;
  readonly azimuthDegrees: number;
  readonly elevationDegrees: number;
  readonly isInEquilibrium: boolean;
}
