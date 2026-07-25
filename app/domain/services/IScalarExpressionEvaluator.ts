import type { Result } from "../../shared/Result";

export interface IScalarExpressionEvaluator {
  /** Evaluates an arithmetic expression for a supplied parameter value. */
  evaluate(expression: string, parameterValue: number): Result<number>;
}

