import type { CalculusVariable } from "../entities/CalculusVariable";

export interface ICalculusVariableDetector {
  /** Detects expression variables while preserving compatible user choices. */
  detect(expression: string, current: readonly CalculusVariable[]): readonly CalculusVariable[];
}

