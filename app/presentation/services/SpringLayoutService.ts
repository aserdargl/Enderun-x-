import {
  MASS_BLOCK_BASE_LEFT_PX,
  MASS_BLOCK_TRAVEL_PX,
  MIN_VISIBLE_AMPLITUDE_M,
} from "../../domain/constants/simulationConstants";
import type { SimulationSample } from "../../domain/entities/SimulationSample";

export class SpringLayoutService {
  /** Calculates the current mass block position in pixels. */
  public getMassLeft(samples: SimulationSample[], frameIndex: number): number {
    const sample = samples[frameIndex] ?? samples[0];
    const amplitude = this.getAmplitude(samples);
    return MASS_BLOCK_BASE_LEFT_PX + (sample.positionM / amplitude) * MASS_BLOCK_TRAVEL_PX;
  }

  /** Calculates a spring width that tracks the mass block. */
  public getSpringWidth(massLeft: number): number {
    return Math.max(massLeft - 78, 72);
  }

  private getAmplitude(samples: SimulationSample[]): number {
    const values = samples.map((sample) => Math.abs(sample.positionM));
    return Math.max(...values, MIN_VISIBLE_AMPLITUDE_M);
  }
}

