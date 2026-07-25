import { CALCULUS_OPERATION_IDS } from "../../domain/constants/calculusConstants";
import type { CalculusRequest } from "../../domain/entities/CalculusRequest";
import { convertExpressionToLatex } from "../../domain/services/CalculusExpressionLatexConverter";
import { formatCalculusSolutionLatex } from "./CalculusSolutionLatexFormatter";
import { formatCalculusValue } from "./CalculusValueFormatter";

/** Builds a complete selected-operation equation followed by its solution. */
export function buildCalculusOperationEquation(request: CalculusRequest, solution: string): string {
  const leftSide = buildLeftSide(request, convertExpressionToLatex(request.expression));
  return `\\displaystyle ${leftSide}\\;=\\;${formatCalculusSolutionLatex(solution)}`;
}

function buildLeftSide(request: CalculusRequest, expression: string): string {
  const operation = request.operationId;
  if (operation === CALCULUS_OPERATION_IDS.derivative) return derivative(request, expression, "");
  if (operation === CALCULUS_OPERATION_IDS.secondDerivative) return derivative(request, expression, "2");
  if (operation === CALCULUS_OPERATION_IDS.integral) return definiteIntegral(request, expression);
  if (operation === CALCULUS_OPERATION_IDS.indefiniteIntegral) return indefiniteIntegral(request, expression);
  if (operation === CALCULUS_OPERATION_IDS.summation) return summation(request, expression);
  if (operation === CALCULUS_OPERATION_IDS.difference) return difference(request, expression);
  if (operation === CALCULUS_OPERATION_IDS.limit) return limit(request, expression);
  return evaluatedExpression(request, expression);
}

function derivative(request: CalculusRequest, expression: string, order: string): string {
  const power = order ? `^${order}` : "";
  return `\\frac{\\mathrm{d}${power}}{\\mathrm{d}${request.operationVariable}${power}}\\left(${expression}\\right)`;
}

function definiteIntegral(request: CalculusRequest, expression: string): string {
  return `\\int_{${number(request.lowerBound)}}^{${number(request.upperBound)}}${expression}\\,\\mathrm{d}${request.operationVariable}`;
}

function indefiniteIntegral(request: CalculusRequest, expression: string): string {
  return `\\int ${expression}\\,\\mathrm{d}${request.operationVariable}`;
}

function summation(request: CalculusRequest, expression: string): string {
  return `\\sum_{${request.operationVariable}=${number(request.lowerBound)}}^{${number(request.upperBound)}}${expression}`;
}

function difference(request: CalculusRequest, expression: string): string {
  return `\\left.\\Delta_{${number(request.step)}}\\left(${expression}\\right)\\right|_{${request.operationVariable}=${number(request.xValue)}}`;
}

function limit(request: CalculusRequest, expression: string): string {
  return `\\lim_{${request.operationVariable}\\to ${number(request.xValue)}}\\left(${expression}\\right)`;
}

function evaluatedExpression(request: CalculusRequest, expression: string): string {
  return `\\left.${expression}\\right|_{${request.operationVariable}=${number(request.xValue)}}`;
}

function number(value: number): string {
  return formatCalculusValue(value);
}
