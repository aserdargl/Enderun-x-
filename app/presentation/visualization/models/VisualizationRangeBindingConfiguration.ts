import type { VisualizationRange } from "./VisualizationRange";
import type { VisualizationRangeConfiguration } from "./VisualizationViewportConfiguration";

export interface VisualizationRangeBindingConfiguration {
  readonly range: VisualizationRange;
  readonly viewWidth: number;
  readonly plotLeft: number;
  readonly plotRight: number;
  readonly dragButton: number;
  readonly zoom: VisualizationRangeConfiguration;
}
