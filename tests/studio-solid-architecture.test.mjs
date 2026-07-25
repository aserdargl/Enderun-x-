import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const PRESENTATION_ROOT = new URL("../app/presentation/", import.meta.url);

async function read(path) {
  return readFile(new URL(path, PRESENTATION_ROOT), "utf8");
}

test("keeps EnderunStudio focused on composition", async () => {
  const studio = await read("EnderunStudio.tsx");
  assert.match(studio, /useStudioNavigation/);
  assert.match(studio, /useSpringStudio/);
  assert.match(studio, /<StudioShell/);
  assert.doesNotMatch(studio, /new [A-Z]|useState|createSeries|createModel/);
  assert.ok(studio.split(/\r?\n/).length <= 25);
});

test("isolates concrete dependency construction in the composition root", async () => {
  const [composition, shell, springHook, dependencies] = await Promise.all([
    read("services/studioComposition.ts"),
    read("components/StudioShell.tsx"),
    read("hooks/useSpringStudio.ts"),
    read("models/StudioDependencies.ts"),
  ]);
  assert.match(composition, /new GraphPathService/);
  assert.match(composition, /massDragService: new MassDragService/);
  assert.match(dependencies, /interface StudioDependencies/);
  assert.doesNotMatch(`${shell}\n${springHook}`, /new [A-Z]/);
  assert.match(shell, /dependencies\.parameterBoundaryUpdater\.execute/);
  assert.match(shell, /dependencies\.massDragService/);
});

test("keeps removed monolithic behavior from returning", async () => {
  const [studio, shell, parameters] = await Promise.all([
    read("EnderunStudio.tsx"),
    read("components/StudioShell.tsx"),
    read("services/StudioParameterUpdater.ts"),
  ]);
  assert.doesNotMatch(studio, /function renderActiveWorkspace|function applyRelease|function createGraphModel/);
  assert.match(shell, /renderActiveWorkspace/);
  assert.match(parameters, /applyRelease/);
});
