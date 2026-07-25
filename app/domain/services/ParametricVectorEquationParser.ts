import { VECTOR_EQUATION_ERRORS, VECTOR_EQUATION_PATTERN } from "../constants/vectorEquationConstants";
import type { VectorDimension } from "../entities/VectorDimension";
import type { Vector3 } from "../entities/Vector3";
import { failure, success, type Result } from "../../shared/Result";
import type { IScalarExpressionEvaluator } from "./IScalarExpressionEvaluator";

/** Evaluates a component-form parametric vector equation. */
export class ParametricVectorEquationParser {
  public constructor(private readonly expressions: IScalarExpressionEvaluator) {}

  /** Parses (x(t), y(t)[, z(t)]) at the supplied t value. */
  public parse(input: string, dimension: VectorDimension, parameterValue: number): Result<Vector3> {
    const match = input.trim().match(VECTOR_EQUATION_PATTERN);
    if (!match) return failure(VECTOR_EQUATION_ERRORS.invalid);
    const expressions = match[1].split(",").map((value) => value.trim());
    if (expressions.length !== dimension) return failure(VECTOR_EQUATION_ERRORS.invalid);
    const values = expressions.map((expression) => this.expressions.evaluate(expression, parameterValue));
    if (values.some((result) => !result.isSuccess)) return failure(VECTOR_EQUATION_ERRORS.invalid);
    const numbers = values.map((result) => result.isSuccess ? result.value : 0);
    return success({ x: numbers[0], y: numbers[1], z: numbers[2] ?? 0 });
  }
}

