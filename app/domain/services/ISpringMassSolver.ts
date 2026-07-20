import type { SimulationSample } from "../entities/SimulationSample";
import type { SpringMassState } from "../entities/SpringMassState";

export interface ISpringMassSolver {
  /** Solves the spring-mass-damper response for the requested duration. */
  solve(state: SpringMassState, durationSeconds: number): SimulationSample[];
}

