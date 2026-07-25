import type { GraphPanOffset } from "../models/GraphPanOffset";
import type { GraphRenderModel } from "../models/GraphRenderModel";

/** Creates visible axis ranges matching a pixel-space graph translation. */
export function createPannedGraphModel(model: GraphRenderModel, offset: GraphPanOffset, width: number, height: number): GraphRenderModel {
  const xShift = -offset.x / width * (model.maximumX - model.minimumX);
  const yShift = offset.y / height * (model.maximumY - model.minimumY);
  return {
    ...model,
    minimumX: model.minimumX + xShift,
    maximumX: model.maximumX + xShift,
    minimumY: model.minimumY + yShift,
    maximumY: model.maximumY + yShift,
  };
}

