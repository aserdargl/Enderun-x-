import { UpdateParameterBoundaryUseCase } from "../../application/UpdateParameterBoundaryUseCase";
import { createSimulationMetricService } from "../../application/createSimulationMetricService";
import { createSimulationUseCase } from "../../application/createSimulationUseCase";
import { HelicalSpringMechanicsService } from "../../domain/services/HelicalSpringMechanicsService";
import type { StudioDependencies } from "../models/StudioDependencies";
import { GraphPathService } from "./GraphPathService";
import { MassAxisGeometryService } from "./MassAxisGeometryService";
import { MassDragService } from "./MassDragService";
import { SpringLayoutService } from "./SpringLayoutService";

const massAxisGeometryService = new MassAxisGeometryService();

export const studioDependencies: StudioDependencies = {
  massDragService: new MassDragService(massAxisGeometryService),
  simulationRunner: createSimulationUseCase(),
  metricCalculator: createSimulationMetricService(),
  graphModelFactory: new GraphPathService(),
  springLayoutCalculator: new SpringLayoutService(massAxisGeometryService),
  springMechanicsCalculator: new HelicalSpringMechanicsService(),
  parameterBoundaryUpdater: new UpdateParameterBoundaryUseCase(),
};
