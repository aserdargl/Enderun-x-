import { TIME_STEP_SECONDS } from "../domain/constants/simulationConstants";
import type { SimulationSample } from "../domain/entities/SimulationSample";
import type { SpringMassState } from "../domain/entities/SpringMassState";
import type { ISpringMassSolver } from "../domain/services/ISpringMassSolver";
import type { ISpringMechanicsService } from "../domain/services/ISpringMechanicsService";
import type { ISpringForceService, MotionDerivative } from "../domain/services/ISpringForceService";

type Derivative = MotionDerivative;

export class Rk4SpringMassSolver implements ISpringMassSolver {
  public constructor(
    private readonly mechanicsService: ISpringMechanicsService,
    private readonly forceService: ISpringForceService,
  ) {}

  /** Solves motion with a fourth-order Runge-Kutta integrator. */
  public solve(state: SpringMassState, durationSeconds: number): SimulationSample[] {
    const samples: SimulationSample[] = [];
    let sample = this.createInitialSample(state);
    for (let time = 0; time <= durationSeconds; time += TIME_STEP_SECONDS) {
      samples.push({ ...sample, timeSeconds: time });
      sample = this.step(state, sample);
    }
    return samples;
  }

  private createInitialSample(state: SpringMassState): SimulationSample {
    return {
      timeSeconds: 0,
      positionM: state.initialPositionM,
      velocityMPerS: state.initialVelocityMPerS,
    };
  }

  private step(state: SpringMassState, sample: SimulationSample): SimulationSample {
    const k1 = this.derivative(state, sample.positionM, sample.velocityMPerS);
    const k2 = this.offsetDerivative(state, sample, k1, 0.5);
    const k3 = this.offsetDerivative(state, sample, k2, 0.5);
    const k4 = this.offsetDerivative(state, sample, k3, 1);
    return this.combine(sample, k1, k2, k3, k4);
  }

  private offsetDerivative(
    state: SpringMassState,
    sample: SimulationSample,
    derivative: Derivative,
    scale: number,
  ): Derivative {
    const position = sample.positionM + derivative.position * TIME_STEP_SECONDS * scale;
    const velocity = sample.velocityMPerS + derivative.velocity * TIME_STEP_SECONDS * scale;
    return this.derivative(state, position, velocity);
  }

  private derivative(state: SpringMassState, position: number, velocity: number): Derivative {
    const mechanics = this.mechanicsService.calculate(state);
    return this.forceService.calculate(state, mechanics, position, velocity);
  }

  private combine(
    sample: SimulationSample,
    k1: Derivative,
    k2: Derivative,
    k3: Derivative,
    k4: Derivative,
  ): SimulationSample {
    const positionM = this.weightedValue(sample.positionM, k1.position, k2.position, k3.position, k4.position);
    const velocityMPerS = this.weightedValue(sample.velocityMPerS, k1.velocity, k2.velocity, k3.velocity, k4.velocity);
    return { timeSeconds: sample.timeSeconds + TIME_STEP_SECONDS, positionM, velocityMPerS };
  }

  private weightedValue(current: number, k1: number, k2: number, k3: number, k4: number): number {
    return current + (TIME_STEP_SECONDS / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  }
}
