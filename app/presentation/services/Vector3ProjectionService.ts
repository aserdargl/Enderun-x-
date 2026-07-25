import type { Vector3 } from "../../domain/entities/Vector3";
import { DEGREES_TO_RADIANS } from "../constants/vectorExplorerConstants";
import type { VectorCanvasRotation } from "../models/VectorCanvasRotation";
import type { VectorProjectionViewport } from "../models/VectorProjectionViewport";
import type { IVector3ProjectionService } from "./IVector3ProjectionService";

export class Vector3ProjectionService implements IVector3ProjectionService {
  /** Projects a 3D vector through the shared rotatable orthographic camera. */
  public project(vector: Vector3, rotation: VectorCanvasRotation, viewport: VectorProjectionViewport) {
    const yaw = rotation.yaw * DEGREES_TO_RADIANS;
    const pitch = rotation.pitch * DEGREES_TO_RADIANS;
    const horizontal = vector.x * Math.cos(yaw) - vector.y * Math.sin(yaw);
    const depth = vector.x * Math.sin(yaw) + vector.y * Math.cos(yaw);
    const vertical = vector.z * Math.cos(pitch) - depth * Math.sin(pitch);
    return { x: viewport.originX + horizontal * viewport.scale, y: viewport.originY - vertical * viewport.scale };
  }
}

