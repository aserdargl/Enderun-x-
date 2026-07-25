import { CALCULUS_NUMERICS } from "../../domain/constants/calculusConstants";
import { CALCULUS_GRAPH_INTERACTION } from "../constants/calculusUiConstants";

export interface CalculusGraphRange {
  readonly minimum: number;
  readonly maximum: number;
}

/** Zooms a calculus range while preserving the value below the mouse pointer. */
export function zoomCalculusGraphRange(range: CalculusGraphRange, anchorRatio: number, deltaY: number): CalculusGraphRange {
  const ratio = clamp(anchorRatio, 0, 1);
  const span = range.maximum - range.minimum;
  const wheelDelta = clamp(deltaY, -CALCULUS_GRAPH_INTERACTION.maximumWheelDelta, CALCULUS_GRAPH_INTERACTION.maximumWheelDelta);
  const factor = Math.exp(wheelDelta * CALCULUS_GRAPH_INTERACTION.wheelSensitivity);
  const nextSpan = Math.max(CALCULUS_NUMERICS.minimumRange, span * factor);
  const anchor = range.minimum + ratio * span;
  const minimum = anchor - ratio * nextSpan;
  return { minimum, maximum: minimum + nextSpan };
}

/** Pans a calculus range by the horizontal pointer movement. */
export function panCalculusGraphRange(range: CalculusGraphRange, deltaPixels: number, plotWidthPixels: number): CalculusGraphRange {
  if (plotWidthPixels <= 0) return range;
  const span = range.maximum - range.minimum;
  const offset = -deltaPixels / plotWidthPixels * span;
  return { minimum: range.minimum + offset, maximum: range.maximum + offset };
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

