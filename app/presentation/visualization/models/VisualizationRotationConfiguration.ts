import type { VisualizationRotation } from "./VisualizationRotation";

export interface VisualizationRotationConfiguration extends VisualizationRotation {
  readonly sensitivity: number;
  readonly minimumPitch: number;
  readonly maximumPitch: number;
}
