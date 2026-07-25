import type { VectorDimension } from "../../domain/entities/VectorDimension";
import type { Vector2 } from "../../domain/entities/Vector2";
import type { Vector3 } from "../../domain/entities/Vector3";
import { VECTOR_MECHANICS_CANVAS } from "../constants/vectorMechanicsConstants";
import type { VectorMechanicsPlotModel } from "../models/VectorMechanicsPlotModel";
import type { IVectorMechanicsPlotService } from "./IVectorMechanicsPlotService";

export class VectorMechanicsPlotService implements IVectorMechanicsPlotService {
  /** Creates an auto-fit force scale and its visible grid values. */
  public create(vectors: readonly Vector3[], dimension: VectorDimension): VectorMechanicsPlotModel {
    const maximum = Math.max(VECTOR_MECHANICS_CANVAS.minimumMagnitude, ...vectors.map((vector) => this.getProjectedMagnitude(vector, dimension)));
    const scale = VECTOR_MECHANICS_CANVAS.arrowRadius / maximum;
    const extent = (VECTOR_MECHANICS_CANVAS.center - VECTOR_MECHANICS_CANVAS.frameInset) / scale;
    const majorStep = getNiceStep(VECTOR_MECHANICS_CANVAS.preferredGridPixels / scale);
    return { scale, extent, majorValues: getValues(extent, majorStep) };
  }

  /** Projects one force vector into the 2D graph coordinate system. */
  public project2D(vector: Vector3, scale: number): Vector2 {
    const canvas = VECTOR_MECHANICS_CANVAS;
    return { x: canvas.center + vector.x * scale, y: canvas.center - vector.y * scale };
  }

  private getProjectedMagnitude(vector: Vector3, dimension: VectorDimension): number {
    if (dimension === 3) return Math.hypot(vector.x, vector.y, vector.z);
    return Math.hypot(vector.x, vector.y);
  }
}

function getNiceStep(rawStep: number): number {
  const power = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / power;
  if (normalized <= 1) return power;
  if (normalized <= 2) return 2 * power;
  return normalized <= 5 ? 5 * power : 10 * power;
}

function getValues(extent: number, step: number): readonly number[] {
  const count = Math.floor(extent / step);
  return Array.from({ length: count * 2 + 1 }, (_, index) => round((index - count) * step));
}

function round(value: number): number {
  return Number(value.toPrecision(VECTOR_MECHANICS_CANVAS.tickPrecision));
}
