import type { Result } from "../../shared/Result";

export interface IFunctionExpressionEvaluator {
  /** Evaluates a supported scalar expression with explicit variable values. */
  evaluate(expression: string, variables: Readonly<Record<string, number>>): Result<number>;
}
