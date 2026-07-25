import { DURATION_SECONDS } from "../domain/constants/simulationConstants";
import type { SimulationSample } from "../domain/entities/SimulationSample";
import type { SpringMassState } from "../domain/entities/SpringMassState";
import type { ISpringMassSolver } from "../domain/services/ISpringMassSolver";
import { failure, success, type Result } from "../shared/Result";

const INVALID_MASS_ERROR = "Mass must be greater than zero.";
const INVALID_GEOMETRY_ERROR = "Spring geometry and material values must be greater than zero.";
const INVALID_FRICTION_ERROR = "Friction coefficient must be non-negative.";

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
    if (!this.hasValidSpring(state)) {
      return failure(INVALID_GEOMETRY_ERROR);
    }
    if (state.frictionCoefficient < 0) return failure(INVALID_FRICTION_ERROR);
    return success(state);
  }

  private hasValidSpring(state: SpringMassState): boolean {
    return state.stiffnessNPerM > 0 && state.youngModulusGPa > 0 && state.wireDiameterMm > 0
      && state.meanCoilDiameterMm > state.wireDiameterMm
      && state.activeCoilCount > 0 && state.freeLengthMm > 0;
  }
}
