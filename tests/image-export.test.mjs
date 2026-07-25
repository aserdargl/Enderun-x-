import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function read(relativePath) {
  return readFile(new URL(`../${relativePath}`, import.meta.url), "utf8");
}

async function readStudioSources() {
  return Promise.all([
    read("app/presentation/EnderunStudio.tsx"),
    read("app/presentation/components/StudioShell.tsx"),
    read("app/presentation/hooks/useStudioExternalTools.ts"),
  ]).then((sources) => sources.join("\n"));
}

test("routes every visual page through the shared PNG export flow", async () => {
  const [header, home, network, studio, workspace, vectors, vectorMechanics, matrices, tensors, calculus, renderer] = await Promise.all([
    read("app/presentation/components/AppHeader.tsx"),
    read("app/presentation/components/LearningHome.tsx"),
    read("app/presentation/components/KnowledgeNetworkPage.tsx"),
    readStudioSources(),
    read("app/presentation/components/SimulationWorkspace.tsx"),
    read("app/presentation/components/VectorSpaceExplorer.tsx"),
    read("app/presentation/components/VectorMechanicsLab.tsx"),
    read("app/presentation/components/MatrixLab.tsx"),
    read("app/presentation/components/TensorTopicPlaceholder.tsx"),
    read("app/presentation/components/CalculusLab.tsx"),
    read("app/presentation/services/HtmlToImageRenderer.ts"),
  ]);
  assert.match(header, /onClick=\{props\.onExport\}/);
  assert.match(`${home}\n${network}\n${studio}`, /IMAGE_EXPORT_TARGET_IDS\.home/);
  assert.match(`${home}\n${network}\n${studio}`, /IMAGE_EXPORT_TARGET_IDS\.knowledgeNetwork/);
  assert.match(`${workspace}\n${vectors}\n${vectorMechanics}\n${matrices}\n${tensors}\n${calculus}`, /id=\{props\.exportTargetId\}/);
  assert.equal((studio.match(/IMAGE_EXPORT_TARGET_IDS\.simulation/g) ?? []).length, 7);
  assert.match(renderer, /toPng\(element/);
  assert.match(renderer, /inlineSvgStyles\(element\)/);
  assert.match(renderer, /restoreStyles\(\)/);
});

test("keeps graph colors explicit so exported SVG paths do not regress to black", async () => {
  const [graph, constants] = await Promise.all([
    read("app/presentation/components/graphs/CartesianLineGraph.tsx"),
    read("app/presentation/constants/graphConstants.ts"),
  ]);
  assert.match(graph, /fill=\{GRAPH_COLORS\.background\}/);
  assert.match(graph, /stroke=\{GRAPH_COLORS\.accent\}/);
  assert.match(constants, /background: "#fbfaf6"/);
  assert.doesNotMatch(graph, /<polyline className="static-response-curve" points=/);
});
