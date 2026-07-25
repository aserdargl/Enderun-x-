import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createServer } from "vite";

const VITE_OPTIONS = { appType: "custom", configFile: false, server: { hmr: false, middlewareMode: true } };

test("keeps the mouse anchor fixed while zooming the Calculus graph", async () => {
  const server = await createServer(VITE_OPTIONS);
  try {
    const viewportModule = await server.ssrLoadModule("/app/presentation/visualization/services/VisualizationViewportService.ts");
    const viewport = new viewportModule.VisualizationViewportService();
    const range = { minimum: -10, maximum: 10 };
    const zoomed = viewport.zoomRange(range, 0.75, -120, { minimumSpan: 0.001, maximumWheelDelta: 120, wheelSensitivity: 0.002 });
    assert.ok(zoomed.maximum - zoomed.minimum < 20);
    assert.ok(Math.abs(zoomed.minimum + 0.75 * (zoomed.maximum - zoomed.minimum) - 5) < 1e-10);
  } finally { await server.close(); }
});

test("pans the Calculus graph in the pointer movement direction", async () => {
  const server = await createServer(VITE_OPTIONS);
  try {
    const viewportModule = await server.ssrLoadModule("/app/presentation/visualization/services/VisualizationViewportService.ts");
    const viewport = new viewportModule.VisualizationViewportService();
    assert.deepEqual(viewport.panRange({ minimum: -10, maximum: 10 }, 100, 1000), { minimum: -12, maximum: 8 });
  } finally { await server.close(); }
});

test("binds one viewport path to embedded and detached Calculus graphs", async () => {
  const [graph, hook, surface, lab, styles] = await Promise.all([
    readFile(new URL("../app/presentation/components/CalculusGraph.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/visualization/hooks/useVisualizationRange.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/visualization/components/VisualizationSurface.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/CalculusLab.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.match(graph, /<VisualizationSurface[\s\S]*onPointerDown=\{viewport\.onPointerDown\}[\s\S]*onWheel=\{viewport\.onWheel\}/);
  assert.match(surface, /data-graph-surface="true"[\s\S]*data-visualization-renderer/);
  assert.match(hook, /preventDefault\(\)[\s\S]*setPointerCapture[\s\S]*releasePointerCapture/);
  assert.match(lab, /<CalculusGraph[^>]*onViewportChange=\{lab\.updateViewportRange\}/);
  assert.match(styles, /\.calculus-graph-stage svg\.is-panning\s*\{[\s\S]*cursor: grabbing/);
});
