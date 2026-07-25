import { SimulateSpringMassUseCase } from "./SimulateSpringMassUseCase";
import { Rk4SpringMassSolver } from "../infrastructure/Rk4SpringMassSolver";
import { HelicalSpringMechanicsService } from "../domain/services/HelicalSpringMechanicsService";
import { SpringForceService } from "../domain/services/SpringForceService";

/** Creates the spring-mass simulation use case with injected dependencies. */
export function createSimulationUseCase(): SimulateSpringMassUseCase {
  return new SimulateSpringMassUseCase(new Rk4SpringMassSolver(new HelicalSpringMechanicsService(), new SpringForceService()));
}
