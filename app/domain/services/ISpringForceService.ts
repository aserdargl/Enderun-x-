import type { SpringMechanics } from "../entities/SpringMechanics";
import type { SpringMassState } from "../entities/SpringMassState";

export interface MotionDerivative {
  readonly position: number;
  readonly velocity: number;
}

export interface ISpringForceService {
  /** Calculates the motion derivative for the active system orientation. */
  calculate(state: SpringMassState, mechanics: SpringMechanics, positionM: number, velocityMPerS: number): MotionDerivative;
}

