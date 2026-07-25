import type { GraphRangeMode } from "../constants/graphMetricConstants";

export interface GraphMetricDefinition<TId extends string = string> {
  readonly id: TId;
  readonly label: string;
  readonly unit: string;
  readonly axisLabel: string;
  readonly minimumRange: number;
  readonly rangeMode: GraphRangeMode;
}
