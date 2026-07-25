import { ComputeEngine, type BoxedExpression, type MathJsonExpression } from "@cortex-js/compute-engine";
import { CALCULUS_OPERATION_IDS } from "../domain/constants/calculusConstants";
import type { CalculusRequest } from "../domain/entities/CalculusRequest";
import { CALCULUS_VARIABLE_MODES } from "../domain/entities/CalculusVariable";
import type { ISymbolicCalculusService } from "../domain/services/ISymbolicCalculusService";
import { convertExpressionToLatex } from "../domain/services/CalculusExpressionLatexConverter";

/** Adapts Compute Engine to the Calculus symbolic-operation contract. */
export class ComputeEngineCalculusService implements ISymbolicCalculusService {
  public constructor(private readonly engine: ComputeEngine) {}

  /** Returns a symbolic representation of the selected calculus operation. */
  public analyze(request: CalculusRequest): string {
    this.engine.pushScope();
    try {
      this.engine.declare(request.operationVariable, "real");
      return this.analyzeInScope(request);
    } finally {
      this.engine.popScope();
    }
  }

  private analyzeInScope(request: CalculusRequest): string {
    const parsed = this.engine.parse(convertExpressionToLatex(request.expression));
    const expression = parsed.subs(parameterValues(request));
    const result = this.engine.box(this.createOperation(request, expression)).evaluate().latex;
    return addIntegrationConstant(request, result);
  }

  private createOperation(request: CalculusRequest, expression: BoxedExpression): MathJsonExpression {
    const variable = request.operationVariable;
    if (request.operationId === CALCULUS_OPERATION_IDS.derivative) return ["D", expression.json, variable];
    if (request.operationId === CALCULUS_OPERATION_IDS.secondDerivative) return ["D", ["D", expression.json, variable], variable];
    if (request.operationId === CALCULUS_OPERATION_IDS.integral) return ["Integrate", expression.json, ["Tuple", variable, request.lowerBound, request.upperBound]];
    if (request.operationId === CALCULUS_OPERATION_IDS.indefiniteIntegral) return ["Integrate", expression.json, variable];
    if (request.operationId === CALCULUS_OPERATION_IDS.summation) return ["Sum", expression.json, ["Tuple", variable, request.lowerBound, request.upperBound]];
    if (request.operationId === CALCULUS_OPERATION_IDS.difference) return createDifference(request, expression);
    return expression.json;
  }
}

function createDifference(request: CalculusRequest, expression: BoxedExpression): MathJsonExpression {
  const replacement: MathJsonExpression = ["Add", request.operationVariable, request.step];
  const shifted = expression.subs({ [request.operationVariable]: replacement });
  return ["Subtract", shifted.json, expression.json];
}

function parameterValues(request: CalculusRequest): Record<string, number> {
  return Object.fromEntries(request.variables
    .filter((item) => item.name !== request.operationVariable && item.mode === CALCULUS_VARIABLE_MODES.value)
    .map((item) => [item.name, item.value]));
}

function addIntegrationConstant(request: CalculusRequest, result: string): string {
  return request.operationId === CALCULUS_OPERATION_IDS.indefiniteIntegral ? `${result}+C` : result;
}
