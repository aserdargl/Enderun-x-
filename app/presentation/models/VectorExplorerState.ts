import type { Vector3 } from "../../domain/entities/Vector3";
import type { VectorDimension } from "../../domain/entities/VectorDimension";
import type { VectorNotationType } from "./VectorNotationType";

export interface VectorExplorerState {
  readonly notation: VectorNotationType;
  readonly dimension: VectorDimension;
  readonly vectors: readonly Vector3[];
  readonly coefficients: readonly number[];
  readonly equations: readonly string[];
  readonly parametricEquations: readonly string[];
  readonly vectorNames: readonly string[];
  readonly parameterValue: number;
  readonly areCoefficientsEnabled: boolean;
}
