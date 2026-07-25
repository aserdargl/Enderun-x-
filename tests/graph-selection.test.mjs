import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const GRAPH_SURFACES = [
  "../app/presentation/components/graphs/StandardGraphPanel.tsx",
  "../app/presentation/components/ForceMotionCanvas.tsx",
  "../app/presentation/components/VectorMechanicsCanvas.tsx",
  "../app/presentation/components/VectorSpaceExplorer.tsx",
  "../app/presentation/components/CalculusGraph.tsx",
];

test("every graph surface uses the central non-selection contract", async () => {
  const sources = await Promise.all(GRAPH_SURFACES.map((path) => readFile(new URL(path, import.meta.url), "utf8")));
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  sources.forEach((source) => assert.match(source, /data-graph-surface="true"/));
  assert.match(styles, /\[data-graph-surface="true"\]\s*{[^}]*-webkit-user-select:\s*none[^}]*user-select:\s*none/s);
  assert.doesNotMatch(styles, /\b(?:input|textarea)[^{]*{[^}]*user-select:\s*none/s);
});
