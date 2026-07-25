export const IMAGE_EXPORT = {
  extension: ".png",
  pixelRatio: 2,
  backgroundColor: "#f7fbfd",
} as const;

export const IMAGE_EXPORT_FILE_NAMES = {
  home: "enderun-knowledge-map",
  knowledgeNetwork: "enderun-knowledge-network",
  simulationPrefix: "enderun-simulation-",
} as const;

export const IMAGE_EXPORT_TARGET_IDS = {
  home: "home-export-visual",
  knowledgeNetwork: "knowledge-network-export-visual",
  simulation: "simulation-export-visual",
} as const;

export const SVG_EXPORT_STYLE_PROPERTIES = [
  "background-color",
  "fill",
  "fill-opacity",
  "stroke",
  "stroke-width",
  "stroke-opacity",
  "stroke-linecap",
  "stroke-linejoin",
  "opacity",
  "font-family",
  "font-size",
  "font-weight",
  "text-anchor",
  "dominant-baseline",
  "marker-start",
  "marker-end",
  "paint-order",
  "vector-effect",
] as const;

/** Returns the stable image filename for a simulation tab. */
export function getSimulationImageFileName(simulationId: string): string {
  return `${IMAGE_EXPORT_FILE_NAMES.simulationPrefix}${simulationId}`;
}
