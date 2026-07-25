import type { AppliedForce } from "../../domain/entities/AppliedForce";

export interface ForceMotionVisualForce extends AppliedForce {
  readonly applicationPointId: string;
  readonly color: string;
}

