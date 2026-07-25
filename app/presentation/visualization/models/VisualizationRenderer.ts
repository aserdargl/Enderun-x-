export const VISUALIZATION_RENDERERS = {
  svg: "svg",
  webgl: "webgl",
} as const;

export type VisualizationRenderer = typeof VISUALIZATION_RENDERERS[keyof typeof VISUALIZATION_RENDERERS];
