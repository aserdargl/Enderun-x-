import type { Vector3 } from "../entities/Vector3";
import type { VectorMechanicsAnalysis } from "../entities/VectorMechanicsAnalysis";

export interface IVectorMechanicsService {
  /** Resolves applied forces into their physical resultant. */
  analyze(forces: readonly Vector3[]): VectorMechanicsAnalysis;
}
