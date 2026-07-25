import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createServer } from "vite";

const VITE_OPTIONS = { appType: "custom", configFile: false, server: { hmr: false, middlewareMode: true } };
const REMOVED_PATHS = [
  "../app/presentation/hooks/useGraphPan.ts",
  "../app/presentation/hooks/useCalculusGraphViewport.ts",
  "../app/presentation/hooks/useVectorCanvasViewport.ts",
  "../app/presentation/hooks/useVectorCanvasRotation.ts",
  "../app/presentation/services/GraphViewportService.ts",
  "../app/presentation/services/CalculusGraphViewportService.ts",
  "../app/presentation/services/Vector3ProjectionService.ts",
];

test("central viewport engine serves graph ranges, cameras, and translated axes", async () => {
  const server = await createServer(VITE_OPTIONS);
  try {
    const viewportModule = await server.ssrLoadModule("/app/presentation/visualization/services/VisualizationViewportService.ts");
    const service = new viewportModule.VisualizationViewportService();
    const camera = service.panCamera({ zoom: 1, offsetX: 0, offsetY: 0 }, { x: 12, y: -4 });
    const zoomed = service.zoomCamera(camera, 10, { minimumZoom: 0.5, maximumZoom: 4 });
    assert.deepEqual(zoomed, { zoom: 4, offsetX: 12, offsetY: -4 });
    assert.equal(service.isCentered(zoomed, 1), false);
  } finally { await server.close(); }
});

test("central renderer boundary owns every graph-surface declaration", async () => {
  const surface = await readFile(new URL("../app/presentation/visualization/components/VisualizationSurface.tsx", import.meta.url), "utf8");
  const renderer = await readFile(new URL("../app/presentation/visualization/models/VisualizationRenderer.ts", import.meta.url), "utf8");
  assert.match(surface, /data-graph-surface="true"[\s\S]*data-visualization-renderer=\{renderer\}/);
  assert.match(renderer, /svg: "svg"[\s\S]*webgl: "webgl"/);
});

test("legacy visualization paths cannot return as fallbacks", async () => {
  await Promise.all(REMOVED_PATHS.map((path) => assert.rejects(readFile(new URL(path, import.meta.url), "utf8"))));
});
