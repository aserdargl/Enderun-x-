import { CALCULUS_OPERATION_IDS, type CalculusOperationId } from "../../domain/constants/calculusConstants";
import type { CalculusAnalysis, CalculusPlotPoint } from "../../domain/entities/CalculusAnalysis";
import type { CalculusRequest } from "../../domain/entities/CalculusRequest";
import { CALCULUS_VARIABLE_MODES } from "../../domain/entities/CalculusVariable";

const NON_POINT_OPERATIONS: ReadonlySet<CalculusOperationId> = new Set([
  CALCULUS_OPERATION_IDS.integral,
  CALCULUS_OPERATION_IDS.indefiniteIntegral,
  CALCULUS_OPERATION_IDS.summation,
]);

/** Returns the visible point represented by a direct operation-variable value. */
export function createCalculusEvaluationPoint(request: CalculusRequest, analysis?: CalculusAnalysis): CalculusPlotPoint | undefined {
  const variable = request.variables.find((item) => item.name === request.operationVariable);
  if (variable?.mode !== CALCULUS_VARIABLE_MODES.value) return undefined;
  if (NON_POINT_OPERATIONS.has(request.operationId)) return undefined;
  if (analysis?.value === null || analysis?.value === undefined) return undefined;
  if (!Number.isFinite(analysis.value) || !isVisible(variable.value, request)) return undefined;
  return { x: variable.value, y: analysis.value };
}

function isVisible(value: number, request: CalculusRequest): boolean {
  return value >= request.rangeMinimum && value <= request.rangeMaximum;
}
