import { useMemo, useState } from "react";
import type { CalculusOperationId } from "../../domain/constants/calculusConstants";
import type { CalculusRequest } from "../../domain/entities/CalculusRequest";
import type { ICalculusService } from "../../domain/services/ICalculusService";
import type { ICalculusVariableDetector } from "../../domain/services/ICalculusVariableDetector";
import type { CalculusVariableMode } from "../../domain/entities/CalculusVariable";
import { CALCULUS_DEFAULT_LATEX, CALCULUS_DEFAULT_REQUEST } from "../constants/calculusUiConstants";
import { interpretCalculusNotation } from "../services/CalculusNotationInterpreter";

/** Owns calculator inputs and derives analysis through the injected service. */
export function useCalculusLab(service: ICalculusService, detector: ICalculusVariableDetector) {
  const [request, setRequest] = useState<CalculusRequest>(CALCULUS_DEFAULT_REQUEST);
  const [latexExpression, setLatexExpression] = useState(CALCULUS_DEFAULT_LATEX);
  const analysis = useMemo(() => service.analyze(request), [request, service]);
  const updateNumber = (key: NumericRequestKey, value: number) => updateFiniteNumber(setRequest, key, value);
  const updateExpression = (latex: string, expression: string) => updateMathematicalExpression(setRequest, setLatexExpression, detector, latex, expression);
  const updateOperation = (operationId: CalculusOperationId) => setRequest((current) => ({ ...current, operationId }));
  const updateVariable = (name: string, mode: CalculusVariableMode, value: number) => setRequest((current) => updateVariableState(current, name, mode, value));
  const updateOperationVariable = (operationVariable: string) => setRequest((current) => selectVariable(current, operationVariable));
  const updateViewportRange = (minimum: number, maximum: number) => setRequest((current) => ({ ...current, rangeMinimum: minimum, rangeMaximum: maximum }));
  const resetView = () => setRequest((current) => ({ ...current, rangeMinimum: CALCULUS_DEFAULT_REQUEST.rangeMinimum, rangeMaximum: CALCULUS_DEFAULT_REQUEST.rangeMaximum }));
  const zoom = (factor: number) => setRequest((current) => zoomRange(current, factor));
  return { request, latexExpression, analysis, updateNumber, updateExpression, updateOperation, updateVariable, updateOperationVariable, updateViewportRange, resetView, zoom };
}

type NumericRequestKey = "xValue" | "lowerBound" | "upperBound" | "step" | "rangeMinimum" | "rangeMaximum";

function updateFiniteNumber(setRequest: React.Dispatch<React.SetStateAction<CalculusRequest>>, key: NumericRequestKey, value: number): void {
  if (!Number.isFinite(value)) return;
  setRequest((current) => updateNumericRequest(current, key, value));
}

function updateNumericRequest(request: CalculusRequest, key: NumericRequestKey, value: number): CalculusRequest {
  if (key !== "xValue") return { ...request, [key]: value };
  const variables = request.variables.map((item) => item.name === request.operationVariable ? { ...item, value } : item);
  return { ...request, variables, xValue: value };
}

function updateMathematicalExpression(setRequest: React.Dispatch<React.SetStateAction<CalculusRequest>>, setLatex: (value: string) => void, detector: ICalculusVariableDetector, latex: string, expression: string): void {
  setLatex(latex);
  setRequest((current) => syncExpression(current, detector, expression));
}

function syncExpression(current: CalculusRequest, detector: ICalculusVariableDetector, expression: string): CalculusRequest {
  const interpreted = interpretCalculusNotation(expression);
  const variables = detector.detect(interpreted.expression, current.variables);
  const requestedVariable = interpreted.operationVariable ?? current.operationVariable;
  const operationVariable = selectOperationVariable(requestedVariable, variables.map((item) => item.name));
  return { ...current, ...interpreted, variables, operationVariable };
}

function selectOperationVariable(current: string, names: readonly string[]): string {
  if (names.includes(current)) return current;
  return names.find((name) => name === "x") ?? names.find((name) => name === "y") ?? names[0] ?? current;
}

function updateVariableState(request: CalculusRequest, name: string, mode: CalculusVariableMode, value: number): CalculusRequest {
  if (!Number.isFinite(value)) return request;
  const variables = request.variables.map((item) => item.name === name ? { ...item, mode, value } : item);
  const xValue = name === request.operationVariable ? value : request.xValue;
  return { ...request, variables, xValue };
}

function selectVariable(request: CalculusRequest, operationVariable: string): CalculusRequest {
  const xValue = request.variables.find((item) => item.name === operationVariable)?.value ?? request.xValue;
  return { ...request, operationVariable, xValue };
}

function zoomRange(request: CalculusRequest, factor: number): CalculusRequest {
  const center = (request.rangeMinimum + request.rangeMaximum) / 2;
  const halfWidth = (request.rangeMaximum - request.rangeMinimum) * factor / 2;
  return { ...request, rangeMinimum: center - halfWidth, rangeMaximum: center + halfWidth };
}
