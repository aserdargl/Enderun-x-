import type { GraphRenderModel } from "../../models/GraphRenderModel";
import type { VisualizationCamera } from "../models/VisualizationCamera";
import type { VisualizationOffset } from "../models/VisualizationOffset";
import type { VisualizationRange } from "../models/VisualizationRange";
import type { VisualizationCameraConfiguration, VisualizationRangeConfiguration } from "../models/VisualizationViewportConfiguration";
import type { IVisualizationViewportService } from "./IVisualizationViewportService";

export class VisualizationViewportService implements IVisualizationViewportService {
  /** Pans a numeric range using a pixel-space pointer movement. */
  public panRange(range: VisualizationRange, deltaPixels: number, widthPixels: number): VisualizationRange {
    if (widthPixels <= 0) return range;
    const offset = -deltaPixels / widthPixels * getSpan(range);
    return { minimum: range.minimum + offset, maximum: range.maximum + offset };
  }

  /** Zooms a numeric range while preserving the value below the pointer. */
  public zoomRange(range: VisualizationRange, anchorRatio: number, deltaY: number, configuration: VisualizationRangeConfiguration): VisualizationRange {
    const ratio = clamp(anchorRatio, 0, 1);
    const span = getSpan(range);
    const delta = clamp(deltaY, -configuration.maximumWheelDelta, configuration.maximumWheelDelta);
    const nextSpan = Math.max(configuration.minimumSpan, span * Math.exp(delta * configuration.wheelSensitivity));
    return createAnchoredRange(range, ratio, nextSpan);
  }

  /** Translates a two-dimensional camera without changing its zoom. */
  public panCamera(camera: VisualizationCamera, offset: VisualizationOffset): VisualizationCamera {
    return { ...camera, offsetX: camera.offsetX + offset.x, offsetY: camera.offsetY + offset.y };
  }

  /** Zooms a camera inside the configured bounds. */
  public zoomCamera(camera: VisualizationCamera, factor: number, configuration: VisualizationCameraConfiguration): VisualizationCamera {
    const zoom = clamp(camera.zoom * factor, configuration.minimumZoom, configuration.maximumZoom);
    return { ...camera, zoom };
  }

  /** Reports whether a camera matches the shared centered state. */
  public isCentered(camera: VisualizationCamera, centeredZoom: number): boolean {
    return camera.zoom === centeredZoom && camera.offsetX === 0 && camera.offsetY === 0;
  }

  /** Converts a pixel-space graph offset into visible axis ranges. */
  public translateGraph(model: GraphRenderModel, offset: VisualizationOffset, width: number, height: number): GraphRenderModel {
    const xShift = -offset.x / width * (model.maximumX - model.minimumX);
    const yShift = offset.y / height * (model.maximumY - model.minimumY);
    return applyGraphShift(model, xShift, yShift);
  }
}

function createAnchoredRange(range: VisualizationRange, ratio: number, span: number): VisualizationRange {
  const anchor = range.minimum + ratio * getSpan(range);
  const minimum = anchor - ratio * span;
  return { minimum, maximum: minimum + span };
}

function applyGraphShift(model: GraphRenderModel, xShift: number, yShift: number): GraphRenderModel {
  return { ...model, minimumX: model.minimumX + xShift, maximumX: model.maximumX + xShift,
    minimumY: model.minimumY + yShift, maximumY: model.maximumY + yShift };
}

function getSpan(range: VisualizationRange): number {
  return range.maximum - range.minimum;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}
