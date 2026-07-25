import type { VectorDimension } from "../../domain/entities/VectorDimension";
import type { Vector3 } from "../../domain/entities/Vector3";
import { VECTOR_CANVAS } from "../constants/vectorExplorerConstants";
import type { VectorViewportModel } from "../models/VectorViewportModel";
import type { VisualizationCamera } from "../visualization/models/VisualizationCamera";

const UNIT_COEFFICIENT = 1;
const MINIMUM_VISIBLE_MAGNITUDE = 1;

/** Calculates one auto-fit camera and grid model for 2D and 3D vector views. */
export class VectorViewportService {
  /** Fits basis, scaled, cumulative, and target vectors inside the canvas. */
  public create(vectors: readonly Vector3[], target: Vector3, coefficients: readonly number[], areCoefficientsEnabled: boolean, dimension: VectorDimension, camera: VisualizationCamera): VectorViewportModel {
    const points = getDisplayPoints(vectors, target, coefficients, areCoefficientsEnabled);
    const magnitude = Math.max(MINIMUM_VISIBLE_MAGNITUDE, ...points.map((point) => getMagnitude(point, dimension)));
    const baseScale = Math.min(VECTOR_CANVAS.maximumScale, VECTOR_CANVAS.fitRadius / magnitude);
    return createViewport(baseScale * camera.zoom, camera);
  }
}

function createViewport(scale: number, camera: VisualizationCamera): VectorViewportModel {
  const originX = VECTOR_CANVAS.center + camera.offsetX;
  const originY = VECTOR_CANVAS.center + camera.offsetY;
  const gridStep = getNiceStep(VECTOR_CANVAS.preferredGridPixels / scale);
  const horizontal = getVisibleRange(originX, scale, false);
  const vertical = getVisibleRange(originY, scale, true);
  const extent = Math.max(Math.abs(horizontal.minimum), horizontal.maximum, Math.abs(vertical.minimum), vertical.maximum);
  return { scale, gridStep, extent, originX, originY, gridValues: getGridValues(-extent, extent, gridStep), xGridValues: getGridValues(horizontal.minimum, horizontal.maximum, gridStep), yGridValues: getGridValues(vertical.minimum, vertical.maximum, gridStep) };
}

function getVisibleRange(origin: number, scale: number, isInverted: boolean) {
  const before = origin / scale;
  const after = (VECTOR_CANVAS.size - origin) / scale;
  return isInverted ? { minimum: -after, maximum: before } : { minimum: -before, maximum: after };
}

function getDisplayPoints(vectors: readonly Vector3[], target: Vector3, coefficients: readonly number[], isEnabled: boolean): readonly Vector3[] {
  const scaled = vectors.map((vector, index) => scaleVector(vector, isEnabled ? coefficients[index] ?? UNIT_COEFFICIENT : UNIT_COEFFICIENT));
  return [...vectors, ...scaled, ...getCumulativePoints(scaled), target];
}

function getCumulativePoints(vectors: readonly Vector3[]): readonly Vector3[] {
  const points: Vector3[] = [];
  vectors.reduce((sum, vector) => {
    const next = addVectors(sum, vector);
    points.push(next);
    return next;
  }, { x: 0, y: 0, z: 0 });
  return points;
}

function getMagnitude(vector: Vector3, dimension: VectorDimension): number {
  return dimension === 3 ? Math.hypot(vector.x, vector.y, vector.z) : Math.hypot(vector.x, vector.y);
}

function getNiceStep(rawStep: number): number {
  const power = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / power;
  if (normalized <= 1) return power;
  if (normalized <= 2) return 2 * power;
  return normalized <= 5 ? 5 * power : 10 * power;
}

function getGridValues(minimum: number, maximum: number, step: number): readonly number[] {
  const start = Math.floor(minimum / step) * step;
  const end = Math.ceil(maximum / step) * step;
  const count = Math.round((end - start) / step);
  return Array.from({ length: count + 1 }, (_, index) => roundGridValue(start + index * step));
}

function roundGridValue(value: number): number {
  return Number(value.toPrecision(12));
}

function scaleVector(vector: Vector3, scalar: number): Vector3 {
  return { x: vector.x * scalar, y: vector.y * scalar, z: vector.z * scalar };
}

function addVectors(first: Vector3, second: Vector3): Vector3 {
  return { x: first.x + second.x, y: first.y + second.y, z: first.z + second.z };
}
