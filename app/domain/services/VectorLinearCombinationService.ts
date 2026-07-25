import type { Vector3 } from "../entities/Vector3";

const UNIT_COEFFICIENT = 1;

/** Calculates linear combinations for any supported vector count. */
export class VectorLinearCombinationService {
  /** Returns a coefficient-weighted combination or the direct vector sum. */
  public calculateTarget(vectors: readonly Vector3[], coefficients: readonly number[], areCoefficientsEnabled: boolean): Vector3 {
    return vectors.reduce((target, vector, index) => addScaled(target, vector, getCoefficient(coefficients, index, areCoefficientsEnabled)), createZero());
  }
}

function getCoefficient(coefficients: readonly number[], index: number, isEnabled: boolean): number {
  return isEnabled ? coefficients[index] ?? UNIT_COEFFICIENT : UNIT_COEFFICIENT;
}

function addScaled(target: Vector3, vector: Vector3, coefficient: number): Vector3 {
  return { x: target.x + vector.x * coefficient, y: target.y + vector.y * coefficient, z: target.z + vector.z * coefficient };
}

function createZero(): Vector3 {
  return { x: 0, y: 0, z: 0 };
}

