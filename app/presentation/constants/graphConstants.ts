export const GRAPH_VIEW_WIDTH = 640;
export const GRAPH_VIEW_HEIGHT = 280;
export const GRAPH_MARGIN_LEFT = 68;
export const GRAPH_MARGIN_RIGHT = 24;
export const GRAPH_MARGIN_TOP = 18;
export const GRAPH_MARGIN_BOTTOM = 58;
export const GRAPH_AXIS_TITLE_INSET = 16;
export const GRAPH_TICK_LABEL_OFFSET = 18;
export const GRAPH_TICK_BASELINE_OFFSET = 4;
export const GRAPH_X_DIVISIONS = 5;
export const GRAPH_Y_DIVISIONS = 4;
export const GRAPH_VALUE_HEADROOM_RATIO = 1.1;
export const GRAPH_VALUE_SCALE_STOPS = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10] as const;
export const GRAPH_SCALE_DECIMAL_BASE = 10;
export const GRAPH_ZERO_VALUE = 0;
export const GRAPH_TICK_ZERO_EPSILON = 0.005;
export const GRAPH_CLIP_PATH_ID = "response-plot-clip";
export const GRAPH_STATIC_CLIP_PATH_ID = "static-response-plot-clip";
export const GRAPH_CURRENT_POINT_RADIUS = 6;
export const GRAPH_PRIMARY_POINTER_BUTTON = 0;
export const INITIAL_GRAPH_FRAME_INDEX = 0;

export const GRAPH_LINE_MODES = {
  live: "live",
  static: "static",
} as const;

export type GraphLineMode = typeof GRAPH_LINE_MODES[keyof typeof GRAPH_LINE_MODES];

export const GRAPH_COLORS = {
  background: "#fbfaf6",
  grid: "#ded9cf",
  text: "#46514c",
  ink: "#17211d",
  accent: "#0d7c66",
  future: "#c98f7c",
  current: "#c84f31",
  panel: "#fffdf8",
} as const;

export const GRAPH_STROKE_WIDTHS = {
  grid: 1,
  axis: 1.5,
  curve: 4,
  currentPoint: 3,
} as const;

export const GRAPH_FUTURE_OPACITY = 0.72;
