import type { VectorDimension } from "../../domain/entities/VectorDimension";
import type { Vector2 } from "../../domain/entities/Vector2";
import type { Vector3 } from "../../domain/entities/Vector3";
import type { VectorMechanicsPlotModel } from "../models/VectorMechanicsPlotModel";

export interface IVectorMechanicsPlotService {
  /** Creates an auto-fit force scale and its visible grid values. */
  create(vectors: readonly Vector3[], dimension: VectorDimension): VectorMechanicsPlotModel;

  /** Projects one force vector into the 2D graph coordinate system. */
  project2D(vector: Vector3, scale: number): Vector2;
}
