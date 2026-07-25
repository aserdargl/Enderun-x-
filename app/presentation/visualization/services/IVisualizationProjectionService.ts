import type { Vector2 } from "../../../domain/entities/Vector2";
import type { Vector3 } from "../../../domain/entities/Vector3";
import type { VisualizationProjectionViewport } from "../models/VisualizationProjectionViewport";
import type { VisualizationRotation } from "../models/VisualizationRotation";

export interface IVisualizationProjectionService {
  project(vector: Vector3, rotation: VisualizationRotation, viewport: VisualizationProjectionViewport): Vector2;
}
