import { UpdateParameterBoundaryUseCase } from "../../application/UpdateParameterBoundaryUseCase";
import { createSimulationMetricService } from "../../application/createSimulationMetricService";
import { createSimulationUseCase } from "../../application/createSimulationUseCase";
import { HelicalSpringMechanicsService } from "../../domain/services/HelicalSpringMechanicsService";
import { FunctionExpressionEvaluator } from "../../domain/services/FunctionExpressionEvaluator";
import { NumericalCalculusService } from "../../domain/services/NumericalCalculusService";
import { CalculusVariableDetector } from "../../domain/services/CalculusVariableDetector";
import { ComputeEngine } from "@cortex-js/compute-engine";
import { ComputeEngineCalculusService } from "../../infrastructure/ComputeEngineCalculusService";
import type { StudioDependencies } from "../models/StudioDependencies";
import { GraphPathService } from "./GraphPathService";
import { MassAxisGeometryService } from "./MassAxisGeometryService";
import { MassDragService } from "./MassDragService";
import { SpringLayoutService } from "./SpringLayoutService";

const massAxisGeometryService = new MassAxisGeometryService();
const functionExpressionEvaluator = new FunctionExpressionEvaluator();
const symbolicCalculusService = new ComputeEngineCalculusService(new ComputeEngine());

export const studioDependencies: StudioDependencies = {
  calculusService: new NumericalCalculusService(functionExpressionEvaluator, symbolicCalculusService),
  calculusVariableDetector: new CalculusVariableDetector(),
  massDragService: new MassDragService(massAxisGeometryService),
  simulationRunner: createSimulationUseCase(),
  metricCalculator: createSimulationMetricService(),
  graphModelFactory: new GraphPathService(),
  springLayoutCalculator: new SpringLayoutService(massAxisGeometryService),
  springMechanicsCalculator: new HelicalSpringMechanicsService(),
  parameterBoundaryUpdater: new UpdateParameterBoundaryUseCase(),
};
