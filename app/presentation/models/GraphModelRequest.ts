import type { GraphRangeMode } from "../constants/graphMetricConstants";
import type { GraphSeriesPoint } from "./GraphSeriesPoint";

export interface GraphModelRequest {
  readonly points: readonly GraphSeriesPoint[];
  readonly currentIndex: number;
  readonly minimumXRange: number;
  readonly minimumYRange: number;
  readonly rangeMode: GraphRangeMode;
}

