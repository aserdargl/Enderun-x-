import { FUNCTION_CONSTANTS, FUNCTION_NAMES } from "../constants/functionExpressionConstants";
import { CALCULUS_VARIABLE_MODES, type CalculusVariable } from "../entities/CalculusVariable";
import type { ICalculusVariableDetector } from "./ICalculusVariableDetector";

const IDENTIFIER_PATTERN = /[a-z]+/gi;
const DEFAULT_VARIABLE_VALUE = 1;

/** Extracts user variables without treating known functions or constants as variables. */
export class CalculusVariableDetector implements ICalculusVariableDetector {
  /** Detects expression variables while preserving compatible user choices. */
  public detect(expression: string, current: readonly CalculusVariable[]): readonly CalculusVariable[] {
    const identifiers = expression.match(IDENTIFIER_PATTERN) ?? [];
    return unique(identifiers.flatMap((name) => expandIdentifier(name.toLowerCase())))
      .filter((name) => !isReserved(name))
      .map((name) => current.find((item) => item.name === name) ?? createVariable(name));
  }
}

function unique(values: readonly string[]): readonly string[] {
  return values.filter((value, index) => values.indexOf(value) === index);
}

function isReserved(name: string): boolean {
  return name in FUNCTION_NAMES || name in FUNCTION_CONSTANTS;
}

function createVariable(name: string): CalculusVariable {
  return { name, mode: CALCULUS_VARIABLE_MODES.symbolic, value: DEFAULT_VARIABLE_VALUE };
}

function expandIdentifier(name: string): readonly string[] {
  return isReserved(name) ? [name] : [...name];
}
