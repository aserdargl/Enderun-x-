import type { Vector3 } from "../../../domain/entities/Vector3";
import { VISUALIZATION_DEGREES_TO_RADIANS } from "../constants/visualizationConstants";
import type { VisualizationProjectionViewport } from "../models/VisualizationProjectionViewport";
import type { VisualizationRotation } from "../models/VisualizationRotation";
import type { IVisualizationProjectionService } from "./IVisualizationProjectionService";

export class VisualizationProjectionService implements IVisualizationProjectionService {
  /** Projects a 3D vector through the shared rotatable orthographic camera. */
  public project(vector: Vector3, rotation: VisualizationRotation, viewport: VisualizationProjectionViewport) {
    const yaw = rotation.yaw * VISUALIZATION_DEGREES_TO_RADIANS;
    const pitch = rotation.pitch * VISUALIZATION_DEGREES_TO_RADIANS;
    const horizontal = vector.x * Math.cos(yaw) - vector.y * Math.sin(yaw);
    const depth = vector.x * Math.sin(yaw) + vector.y * Math.cos(yaw);
    const vertical = vector.z * Math.cos(pitch) - depth * Math.sin(pitch);
    return { x: viewport.originX + horizontal * viewport.scale, y: viewport.originY - vertical * viewport.scale };
  }
}
