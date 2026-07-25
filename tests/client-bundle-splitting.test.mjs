import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";

const CLIENT_ROOT = new URL("../dist/client/", import.meta.url);
const MANIFEST_URL = new URL(".vite/manifest.json", CLIENT_ROOT);
const STUDIO_ENTRY = "app/presentation/EnderunStudio.tsx";
const MAX_STUDIO_CHUNK_BYTES = 100 * 1024;

async function readManifest() {
  return JSON.parse(await readFile(MANIFEST_URL, "utf8"));
}

test("keeps heavyweight laboratories out of the initial studio chunk", async () => {
  const manifest = await readManifest();
  const studio = manifest[STUDIO_ENTRY];
  const studioSize = await stat(new URL(studio.file, CLIENT_ROOT));
  assert.ok(studioSize.size <= MAX_STUDIO_CHUNK_BYTES, `Studio chunk is ${studioSize.size} bytes`);
  assert.deepEqual(new Set(studio.dynamicImports), expectedWorkspaceEntries());
});

test("loads the PNG encoder only through the export action boundary", async () => {
  const manifest = await readManifest();
  const exportChunk = Object.values(manifest).find((entry) => entry.dynamicImports?.some(isHtmlToImageEntry));
  assert.ok(exportChunk);
  assert.ok(exportChunk.dynamicImports.some(isHtmlToImageEntry));
});

function isHtmlToImageEntry(path) {
  return /node_modules[\\/]html-to-image[\\/]es[\\/]index\.js$/.test(path);
}

function expectedWorkspaceEntries() {
  return new Set([
    "app/presentation/components/CalculusWorkspace.tsx",
    "app/presentation/components/MatrixLab.tsx",
    "app/presentation/components/TensorTopicPlaceholder.tsx",
    "app/presentation/components/VectorMechanicsLab.tsx",
    "app/presentation/components/VectorSpaceExplorer.tsx",
  ]);
}
