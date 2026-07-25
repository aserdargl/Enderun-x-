import type { GraphRenderModel } from "../../models/GraphRenderModel";
import type { VisualizationCamera } from "../models/VisualizationCamera";
import type { VisualizationOffset } from "../models/VisualizationOffset";
import type { VisualizationRange } from "../models/VisualizationRange";
import type { VisualizationCameraConfiguration, VisualizationRangeConfiguration } from "../models/VisualizationViewportConfiguration";

export interface IVisualizationViewportService {
  panRange(range: VisualizationRange, deltaPixels: number, widthPixels: number): VisualizationRange;
  zoomRange(range: VisualizationRange, anchorRatio: number, deltaY: number, configuration: VisualizationRangeConfiguration): VisualizationRange;
  panCamera(camera: VisualizationCamera, offset: VisualizationOffset): VisualizationCamera;
  zoomCamera(camera: VisualizationCamera, factor: number, configuration: VisualizationCameraConfiguration): VisualizationCamera;
  isCentered(camera: VisualizationCamera, centeredZoom: number): boolean;
  translateGraph(model: GraphRenderModel, offset: VisualizationOffset, width: number, height: number): GraphRenderModel;
}
