import type { VisualizationCameraConfiguration } from "./VisualizationViewportConfiguration";

export interface VisualizationCameraBindingConfiguration extends VisualizationCameraConfiguration {
  readonly canvasId: string;
  readonly canvasSize: number;
  readonly centeredZoom: number;
  readonly buttonFactor: number;
  readonly wheelSensitivity: number;
  readonly maximumWheelDelta: number;
}
