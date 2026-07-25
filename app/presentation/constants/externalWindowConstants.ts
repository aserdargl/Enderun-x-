export const EXTERNAL_WINDOW_POSITION_OFFSET_PX = 32;
export const EXTERNAL_WINDOW_CLOSE_KEY = "Escape";
export const EXTERNAL_WINDOW_INSTANCE_SEPARATOR = "-";
export const EXTERNAL_WINDOW_SIZE_SEPARATOR = "x";
export const EXTERNAL_WINDOW_SIZE_STORAGE_PREFIX = "enderun:external-window-size:v2:";
export const EXTERNAL_WINDOW_SIZE_STORAGE_ERROR = "external-window-size-storage-failed";
export const EXTERNAL_WINDOW_RESIZE_SAVE_DELAY_MS = 160;
export const EXTERNAL_WINDOW_CLOSED_CHECK_INTERVAL_MS = 200;
export const EXTERNAL_WINDOW_PAGE_PATH = "/external-window";
export const EXTERNAL_WINDOW_ROOT_ID = "external-window-root";
export const EXTERNAL_WINDOW_READY_EVENT = "enderun:external-window-ready";

export const EXTERNAL_WINDOW_VARIANTS = {
  graph: "graph",
  motion: "motion",
  calculusGraph: "calculus-graph",
  calculusExpression: "calculus-expression",
  calculusOperation: "calculus-operation",
  equations: "equations",
  equationSymbols: "equation-symbols",
  vectorInput: "vector-input",
} as const;

export const EXTERNAL_WINDOW_CONFIGS = {
  graph: { name: "enderun-response-graph", initialWidth: 720, initialHeight: 480 },
  motion: { name: "enderun-motion-viewport", initialWidth: 720, initialHeight: 480 },
  "calculus-graph": { name: "enderun-calculus-graph", initialWidth: 760, initialHeight: 640 },
  "calculus-expression": { name: "enderun-calculus-expression", initialWidth: 620, initialHeight: 440 },
  "calculus-operation": { name: "enderun-calculus-operation", initialWidth: 620, initialHeight: 520 },
  equations: { name: "enderun-equations", initialWidth: 720, initialHeight: 640 },
  "equation-symbols": { name: "enderun-equation-symbols", initialWidth: 620, initialHeight: 520 },
  "vector-input": { name: "enderun-vector-input", initialWidth: 560, initialHeight: 620 },
} as const;

export type ExternalWindowVariant = keyof typeof EXTERNAL_WINDOW_CONFIGS;
