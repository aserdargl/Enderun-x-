import type { ParameterBoundary } from "../../domain/constants/parameterBoundaryConstants";
import type { SimulationMetricId, SimulationMetricPoint } from "../../domain/entities/SimulationMetric";
import type { SimulationParameter } from "../../domain/entities/SimulationParameter";
import type { SimulationSample } from "../../domain/entities/SimulationSample";
import type { SpringMassState } from "../../domain/entities/SpringMassState";
import type { SpringMechanics } from "../../domain/entities/SpringMechanics";
import type { SystemOrientation } from "../../domain/entities/SystemOrientation";
import type { Result } from "../../shared/Result";
import type { ICalculusService } from "../../domain/services/ICalculusService";
import type { ICalculusVariableDetector } from "../../domain/services/ICalculusVariableDetector";
import type { GraphModelRequest } from "./GraphModelRequest";
import type { GraphRenderModel } from "./GraphRenderModel";
import type { IMassDragService } from "../services/IMassDragService";

export interface SimulationRunner {
  execute(state: SpringMassState): Result<SimulationSample[]>;
}

export interface SimulationMetricCalculator {
  createSeries(samples: SimulationSample[], state: SpringMassState, mechanics: SpringMechanics, id: SimulationMetricId): SimulationMetricPoint[];
}

export interface GraphModelFactory {
  createModel(request: GraphModelRequest): GraphRenderModel;
}

export interface SpringLayoutCalculator {
  getMassPosition(samples: SimulationSample[], frameIndex: number, orientation: SystemOrientation, staticExtensionM: number): number;
  getEquilibriumPosition(orientation: SystemOrientation, staticExtensionM: number): number;
}

export interface SpringMechanicsCalculator {
  calculate(state: SpringMassState): SpringMechanics;
}

export interface ParameterBoundaryUpdater {
  execute(parameters: SimulationParameter[], id: string, boundary: ParameterBoundary, value: number): Result<SimulationParameter[]>;
}

export interface StudioDependencies {
  readonly calculusService: ICalculusService;
  readonly calculusVariableDetector: ICalculusVariableDetector;
  readonly massDragService: IMassDragService;
  readonly simulationRunner: SimulationRunner;
  readonly metricCalculator: SimulationMetricCalculator;
  readonly graphModelFactory: GraphModelFactory;
  readonly springLayoutCalculator: SpringLayoutCalculator;
  readonly springMechanicsCalculator: SpringMechanicsCalculator;
  readonly parameterBoundaryUpdater: ParameterBoundaryUpdater;
}
