import { CALCULUS_ERRORS, CALCULUS_NUMERICS, CALCULUS_OPERATION_IDS } from "../constants/calculusConstants";
import type { CalculusAnalysis, CalculusPlotPoint } from "../entities/CalculusAnalysis";
import type { CalculusRequest } from "../entities/CalculusRequest";
import { failure, success, type Result } from "../../shared/Result";
import type { ICalculusService } from "./ICalculusService";
import type { IFunctionExpressionEvaluator } from "./IFunctionExpressionEvaluator";
import type { ISymbolicCalculusService } from "./ISymbolicCalculusService";
import { CALCULUS_VARIABLE_MODES } from "../entities/CalculusVariable";

interface RunningIntegral { previous: number; total: number; }

/** Performs deterministic numerical calculus over an injected expression evaluator. */
export class NumericalCalculusService implements ICalculusService {
  public constructor(
    private readonly evaluator: IFunctionExpressionEvaluator,
    private readonly symbolic: ISymbolicCalculusService,
  ) {}

  /** Calculates a scalar result and graphable function series. */
  public analyze(request: CalculusRequest): Result<CalculusAnalysis> {
    if (!isValidRange(request)) return failure(CALCULUS_ERRORS.invalidRange);
    const value = canCalculateValue(request) ? this.calculateValue(request) : success<number | null>(null);
    if (!value.isSuccess) return value;
    const functionPoints = canSample(request) ? this.sample(request, (x) => this.evaluate(request, x)) : [];
    const resultPoints = canSample(request) ? this.createResultPoints(request) : [];
    const symbolicResult = getSymbolicResult(request, value.value, this.symbolic);
    return success({ value: value.value, symbolicResult, functionPoints, resultPoints });
  }

  private calculateValue(request: CalculusRequest): Result<number> {
    const operation = request.operationId;
    if (operation === CALCULUS_OPERATION_IDS.integral) return this.integrate(request, request.lowerBound, request.upperBound);
    if (operation === CALCULUS_OPERATION_IDS.summation) return this.sum(request);
    const value = this.evaluateOperation(request, getOperationValue(request));
    return Number.isFinite(value) ? success(value) : failure(CALCULUS_ERRORS.undefinedResult);
  }

  private evaluateOperation(request: CalculusRequest, x: number): number {
    const operation = request.operationId;
    if (operation === CALCULUS_OPERATION_IDS.derivative) return this.derivative(request, x);
    if (operation === CALCULUS_OPERATION_IDS.secondDerivative) return this.secondDerivative(request, x);
    if (operation === CALCULUS_OPERATION_IDS.difference) return this.difference(request, x, request.step);
    if (operation === CALCULUS_OPERATION_IDS.limit) return this.limit(request, x);
    return this.evaluate(request, x);
  }

  private createResultPoints(request: CalculusRequest): readonly CalculusPlotPoint[] {
    if (request.operationId === CALCULUS_OPERATION_IDS.integral) return this.sampleIntegral(request);
    if (!hasResultCurve(request.operationId)) return [];
    return this.sample(request, (x) => this.evaluateOperation(request, x));
  }

  private sample(request: CalculusRequest, calculate: (x: number) => number): readonly CalculusPlotPoint[] {
    const range = request.rangeMaximum - request.rangeMinimum;
    return Array.from({ length: CALCULUS_NUMERICS.plotSamples }, (_, index) => {
      const x = request.rangeMinimum + range * index / (CALCULUS_NUMERICS.plotSamples - 1);
      return { x, y: calculate(x) };
    }).filter((point) => Number.isFinite(point.y));
  }

  private sampleIntegral(request: CalculusRequest): readonly CalculusPlotPoint[] {
    const range = request.rangeMaximum - request.rangeMinimum;
    const step = range / (CALCULUS_NUMERICS.plotSamples - 1);
    const initial = this.integrate(request, request.lowerBound, request.rangeMinimum);
    if (!initial.isSuccess) return [];
    const points: CalculusPlotPoint[] = [{ x: request.rangeMinimum, y: initial.value }];
    const running = { previous: this.evaluate(request, request.rangeMinimum), total: initial.value };
    for (let index = 1; index < CALCULUS_NUMERICS.plotSamples; index += 1) this.appendIntegralPoint(points, running, request, index, step);
    return points;
  }

  private appendIntegralPoint(points: CalculusPlotPoint[], running: RunningIntegral, request: CalculusRequest, index: number, step: number): void {
    const x = request.rangeMinimum + index * step;
    const current = this.evaluate(request, x);
    running.total += (running.previous + current) * step / 2;
    if (Number.isFinite(running.total)) points.push({ x, y: running.total });
    running.previous = current;
  }

  private derivative(request: CalculusRequest, x: number): number {
    const h = CALCULUS_NUMERICS.derivativeStep * Math.max(1, Math.abs(x));
    return (this.evaluate(request, x + h) - this.evaluate(request, x - h)) / (2 * h);
  }

  private secondDerivative(request: CalculusRequest, x: number): number {
    const h = Math.sqrt(CALCULUS_NUMERICS.derivativeStep) * Math.max(1, Math.abs(x));
    const center = this.evaluate(request, x);
    return (this.evaluate(request, x + h) - 2 * center + this.evaluate(request, x - h)) / h ** 2;
  }

  private difference(request: CalculusRequest, x: number, step: number): number {
    return this.evaluate(request, x + step) - this.evaluate(request, x);
  }

  private limit(request: CalculusRequest, x: number): number {
    const h = CALCULUS_NUMERICS.limitStep * Math.max(1, Math.abs(x));
    return (this.evaluate(request, x - h) + this.evaluate(request, x + h)) / 2;
  }

  private integrate(request: CalculusRequest, lower: number, upper: number): Result<number> {
    const slices = CALCULUS_NUMERICS.integralSlices;
    const width = (upper - lower) / slices;
    let sum = this.evaluate(request, lower) + this.evaluate(request, upper);
    for (let index = 1; index < slices; index += 1) sum += this.evaluate(request, lower + index * width) * (index % 2 === 0 ? 2 : 4);
    const value = sum * width / 3;
    return Number.isFinite(value) ? success(value) : failure(CALCULUS_ERRORS.undefinedResult);
  }

  private sum(request: CalculusRequest): Result<number> {
    const lower = Math.ceil(request.lowerBound);
    const upper = Math.floor(request.upperBound);
    if (upper - lower > CALCULUS_NUMERICS.maximumSumTerms) return failure(CALCULUS_ERRORS.tooManyTerms);
    let value = 0;
    for (let index = lower; index <= upper; index += 1) value += this.evaluate(request, index);
    return Number.isFinite(value) ? success(value) : failure(CALCULUS_ERRORS.undefinedResult);
  }

  private evaluate(request: CalculusRequest, x: number): number {
    const result = this.evaluator.evaluate(request.expression, createValues(request, x));
    return result.isSuccess ? result.value : Number.NaN;
  }
}

function isValidRange(request: CalculusRequest): boolean {
  const width = request.rangeMaximum - request.rangeMinimum;
  return width >= CALCULUS_NUMERICS.minimumRange && request.step !== 0 && request.lowerBound <= request.upperBound;
}

function hasResultCurve(operation: CalculusRequest["operationId"]): boolean {
  return operation === CALCULUS_OPERATION_IDS.derivative || operation === CALCULUS_OPERATION_IDS.secondDerivative || operation === CALCULUS_OPERATION_IDS.difference;
}

function canSample(request: CalculusRequest): boolean {
  return request.variables.every((item) => item.name === request.operationVariable || item.mode === CALCULUS_VARIABLE_MODES.value);
}

function canCalculateValue(request: CalculusRequest): boolean {
  if (!canSample(request)) return false;
  if (request.operationId === CALCULUS_OPERATION_IDS.indefiniteIntegral) return false;
  if (request.operationId === CALCULUS_OPERATION_IDS.integral) return true;
  if (request.operationId === CALCULUS_OPERATION_IDS.summation) return true;
  return request.variables.find((item) => item.name === request.operationVariable)?.mode === CALCULUS_VARIABLE_MODES.value;
}

function createValues(request: CalculusRequest, operationValue: number): Readonly<Record<string, number>> {
  const values = request.variables.filter((item) => item.mode === CALCULUS_VARIABLE_MODES.value)
    .map((item) => [item.name, item.value] as const);
  return { ...Object.fromEntries(values), [request.operationVariable]: operationValue };
}

function getOperationValue(request: CalculusRequest): number {
  return request.variables.find((item) => item.name === request.operationVariable)?.value ?? request.xValue;
}

function getSymbolicResult(request: CalculusRequest, value: number | null, symbolic: ISymbolicCalculusService): string {
  const isNumerical = request.operationId === CALCULUS_OPERATION_IDS.value || request.operationId === CALCULUS_OPERATION_IDS.limit;
  return isNumerical && value !== null ? value.toString() : symbolic.analyze(request);
}
