import type { SpringMechanics } from "../entities/SpringMechanics";
import type { SpringMassState } from "../entities/SpringMassState";

export interface ISpringMechanicsService {
  /** Derives mechanical properties of a close-coiled cylindrical helical spring. */
  calculate(state: SpringMassState): SpringMechanics;
}

