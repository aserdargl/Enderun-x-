import { CALCULUS_OPERATION_IDS, type CalculusOperationId } from "../../domain/constants/calculusConstants";
import { CALCULUS_BOUNDARY_VALUES, CALCULUS_NOTATION_PATTERNS } from "../constants/calculusNotationConstants";

export interface CalculusNotationInterpretation {
  readonly expression: string;
  readonly operationId?: CalculusOperationId;
  readonly operationVariable?: string;
  readonly lowerBound?: number;
  readonly upperBound?: number;
  readonly xValue?: number;
  readonly step?: number;
}

/** Interprets visual calculus notation as a calculator request update. */
export function interpretCalculusNotation(expression: string): CalculusNotationInterpretation {
  const compact = normalizeNotation(expression);
  return interpretSecondDerivative(compact)
    ?? interpretDerivative(compact)
    ?? interpretIntegral(compact)
    ?? interpretIndefiniteIntegral(compact)
    ?? interpretSummation(compact)
    ?? interpretLimit(compact)
    ?? interpretDifference(compact)
    ?? { expression };
}

function interpretDerivative(expression: string): CalculusNotationInterpretation | undefined {
  const match = expression.match(CALCULUS_NOTATION_PATTERNS.derivative);
  return match ? createDifferentialInterpretation(match, CALCULUS_OPERATION_IDS.derivative) : undefined;
}

function interpretSecondDerivative(expression: string): CalculusNotationInterpretation | undefined {
  const match = expression.match(CALCULUS_NOTATION_PATTERNS.secondDerivative);
  return match ? createDifferentialInterpretation(match, CALCULUS_OPERATION_IDS.secondDerivative) : undefined;
}

function interpretIntegral(expression: string): CalculusNotationInterpretation | undefined {
  const match = expression.match(CALCULUS_NOTATION_PATTERNS.integral);
  if (!match) return undefined;
  return createBoundedInterpretation(match, CALCULUS_OPERATION_IDS.integral);
}

function interpretIndefiniteIntegral(expression: string): CalculusNotationInterpretation | undefined {
  const match = expression.match(CALCULUS_NOTATION_PATTERNS.indefiniteIntegral);
  return match ? { expression: match[1], operationId: CALCULUS_OPERATION_IDS.indefiniteIntegral, operationVariable: match[2] } : undefined;
}

function interpretSummation(expression: string): CalculusNotationInterpretation | undefined {
  const match = expression.match(CALCULUS_NOTATION_PATTERNS.summation);
  if (!match) return undefined;
  return { expression: match[4], operationId: CALCULUS_OPERATION_IDS.summation, operationVariable: match[1], lowerBound: parseBoundary(match[2]), upperBound: parseBoundary(match[3]) };
}

function interpretLimit(expression: string): CalculusNotationInterpretation | undefined {
  const match = expression.match(CALCULUS_NOTATION_PATTERNS.limit);
  if (!match) return undefined;
  return { expression: match[3], operationId: CALCULUS_OPERATION_IDS.limit, operationVariable: match[1], xValue: parseBoundary(match[2]) };
}

function interpretDifference(expression: string): CalculusNotationInterpretation | undefined {
  const match = expression.match(CALCULUS_NOTATION_PATTERNS.difference);
  if (!match) return undefined;
  return { expression: match[2], operationId: CALCULUS_OPERATION_IDS.difference, step: parseBoundary(match[1]) };
}

function createBoundedInterpretation(match: RegExpMatchArray, operationId: CalculusOperationId): CalculusNotationInterpretation {
  return { expression: match[3], operationId, operationVariable: match[4], lowerBound: parseBoundary(match[1]), upperBound: parseBoundary(match[2]) };
}

function createDifferentialInterpretation(match: RegExpMatchArray, operationId: CalculusOperationId): CalculusNotationInterpretation {
  return { expression: match[2], operationId, operationVariable: match[1] };
}

function normalizeNotation(expression: string): string {
  return expression.toLowerCase().replace(/\s+/g, "").replaceAll("→", "->");
}

function parseBoundary(value: string): number {
  return CALCULUS_BOUNDARY_VALUES[value] ?? Number(value);
}
