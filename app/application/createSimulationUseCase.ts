import { SimulateSpringMassUseCase } from "./SimulateSpringMassUseCase";
import { Rk4SpringMassSolver } from "../infrastructure/Rk4SpringMassSolver";

/** Creates the spring-mass simulation use case with injected dependencies. */
export function createSimulationUseCase(): SimulateSpringMassUseCase {
  return new SimulateSpringMassUseCase(new Rk4SpringMassSolver());
}

