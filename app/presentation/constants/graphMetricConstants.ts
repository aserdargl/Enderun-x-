export const GRAPH_METRIC_UNITS = {
  displacement: "m",
  velocity: "m/s",
  acceleration: "m/s²",
  force: "N",
  energy: "J",
} as const;

export const GRAPH_METRIC_MINIMUM_RANGES = {
  displacement: 0.05,
  velocity: 0.05,
  acceleration: 0.1,
  force: 0.1,
  energy: 0.01,
} as const;

export const GRAPH_RANGE_MODES = {
  symmetric: "symmetric",
  nonnegative: "nonnegative",
} as const;

export type GraphRangeMode = typeof GRAPH_RANGE_MODES[keyof typeof GRAPH_RANGE_MODES];

