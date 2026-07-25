import type { Vector2 } from "../../domain/entities/Vector2";
import type { Vector3 } from "../../domain/entities/Vector3";
import type { VectorCanvasRotation } from "../models/VectorCanvasRotation";
import type { VectorProjectionViewport } from "../models/VectorProjectionViewport";

export interface IVector3ProjectionService {
  /** Projects a 3D vector through the shared rotatable orthographic camera. */
  project(vector: Vector3, rotation: VectorCanvasRotation, viewport: VectorProjectionViewport): Vector2;
}

