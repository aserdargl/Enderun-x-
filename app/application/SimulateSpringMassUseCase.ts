import { DURATION_SECONDS } from "../domain/constants/simulationConstants";
import type { SimulationSample } from "../domain/entities/SimulationSample";
import type { SpringMassState } from "../domain/entities/SpringMassState";
import type { ISpringMassSolver } from "../domain/services/ISpringMassSolver";
import { failure, success, type Result } from "../shared/Result";

const INVALID_MASS_ERROR = "Mass must be greater than zero.";
const INVALID_STIFFNESS_ERROR = "Stiffness must be greater than zero.";

export class SimulateSpringMassUseCase {
  public constructor(private readonly solver: ISpringMassSolver) {}

  /** Runs a validated spring-mass-damper simulation. */
  public execute(state: SpringMassState): Result<SimulationSample[]> {
    const validation = this.validate(state);
    if (!validation.isSuccess) {
      return validation;
    }
    return success(this.solver.solve(state, DURATION_SECONDS));
  }

  private validate(state: SpringMassState): Result<SpringMassState> {
    if (state.massKg <= 0) {
      return failure(INVALID_MASS_ERROR);
    }
    if (state.stiffnessNPerM <= 0) {
      return failure(INVALID_STIFFNESS_ERROR);
    }
    return success(state);
  }
}

