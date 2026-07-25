import { ComputeEngine } from "@cortex-js/compute-engine";
import { CalculusVariableDetector } from "../../domain/services/CalculusVariableDetector";
import { FunctionExpressionEvaluator } from "../../domain/services/FunctionExpressionEvaluator";
import { NumericalCalculusService } from "../../domain/services/NumericalCalculusService";
import { ComputeEngineCalculusService } from "../../infrastructure/ComputeEngineCalculusService";
import type { CalculusDependencies } from "../models/CalculusDependencies";

const expressionEvaluator = new FunctionExpressionEvaluator();
const symbolicService = new ComputeEngineCalculusService(new ComputeEngine());

export const calculusDependencies: CalculusDependencies = {
  service: new NumericalCalculusService(expressionEvaluator, symbolicService),
  variableDetector: new CalculusVariableDetector(),
};

