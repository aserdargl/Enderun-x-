import { SimulationMetricService } from "../domain/services/SimulationMetricService";
import { SpringForceService } from "../domain/services/SpringForceService";

/** Creates the metric service with its injected force-model dependency. */
export function createSimulationMetricService(): SimulationMetricService {
  return new SimulationMetricService(new SpringForceService());
}

