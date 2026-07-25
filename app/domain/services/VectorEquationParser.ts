import { VECTOR_EQUATION_ERRORS, VECTOR_EQUATION_PATTERN } from "../constants/vectorEquationConstants";
import type { VectorDimension } from "../entities/VectorDimension";
import type { Vector3 } from "../entities/Vector3";
import { failure, success, type Result } from "../../shared/Result";

/** Parses and formats component-form vector equations. */
export class VectorEquationParser {
  /** Parses bN = (x, y[, z]) into a vector. */
  public parse(input: string, dimension: VectorDimension): Result<Vector3> {
    const match = input.trim().match(VECTOR_EQUATION_PATTERN);
    if (!match) return failure(VECTOR_EQUATION_ERRORS.invalid);
    const components = match[1].split(",").map((value) => Number(value.trim()));
    if (!isValid(components, dimension)) return failure(VECTOR_EQUATION_ERRORS.invalid);
    return success({ x: components[0], y: components[1], z: components[2] ?? 0 });
  }

  /** Formats a vector as (x, y[, z]). */
  public format(vector: Vector3, dimension: VectorDimension): string {
    const components = dimension === 3 ? [vector.x, vector.y, vector.z] : [vector.x, vector.y];
    return `(${components.join(", ")})`;
  }
}

function isValid(components: readonly number[], dimension: VectorDimension): boolean {
  return components.length === dimension && components.every(Number.isFinite);
}
