import type { Vector3 } from "../../domain/entities/Vector3";

export interface VectorSpanWireframeLine {
  readonly end: Vector3;
  readonly start: Vector3;
}

export interface VectorSpanWireframeModel {
  readonly lines: readonly VectorSpanWireframeLine[];
}

