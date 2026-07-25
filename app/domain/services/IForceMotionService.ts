import type { AppliedForce } from "../entities/AppliedForce";
import type { ForceMotionAnalysis } from "../entities/ForceMotionAnalysis";
import type { ForceMotionBody } from "../entities/ForceMotionBody";
import type { ForceMotionConfiguration } from "../entities/ForceMotionConfiguration";
import type { Result } from "../../shared/Result";

export interface IForceMotionService {
  /** Resolves all translational force vectors for the current body state. */
  analyze(body: ForceMotionBody, forces: readonly AppliedForce[], configuration: ForceMotionConfiguration): Result<ForceMotionAnalysis>;
  /** Advances the body by one validated time increment. */
  advance(body: ForceMotionBody, forces: readonly AppliedForce[], configuration: ForceMotionConfiguration, deltaTime: number): Result<ForceMotionBody>;
}
