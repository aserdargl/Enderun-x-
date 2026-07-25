import type { ForceMotionBody } from "../../domain/entities/ForceMotionBody";
import type { ForceMotionVisualForce } from "./ForceMotionVisualForce";
import type { ForceMotionObjectType } from "./ForceMotionObjectType";

export interface ForceMotionUiState {
  readonly activeForceId: string;
  readonly body: ForceMotionBody;
  readonly forces: readonly ForceMotionVisualForce[];
  readonly frictionCoefficient: number;
  readonly isFrictionEnabled: boolean;
  readonly isRunning: boolean;
  readonly mass: number;
  readonly objectType: ForceMotionObjectType;
}
