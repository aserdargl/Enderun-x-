import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const EXPECTED_DEVELOPMENT_PORT = 300;

test("development server keeps the configured port", async () => {
  const constantsSource = await readFile(
    new URL("../build/development-server.constants.ts", import.meta.url),
    "utf8",
  );
  const viteConfigSource = await readFile(
    new URL("../vite.config.ts", import.meta.url),
    "utf8",
  );
  const developmentServerSource = await readFile(
    new URL("../build/start-development-server.mjs", import.meta.url),
    "utf8",
  );
  const packageSource = await readFile(
    new URL("../package.json", import.meta.url),
    "utf8",
  );

  assert.match(
    constantsSource,
    new RegExp(`DEVELOPMENT_SERVER_PORT = ${EXPECTED_DEVELOPMENT_PORT}`),
  );
  assert.match(viteConfigSource, /port: DEVELOPMENT_SERVER_PORT/);
  assert.match(viteConfigSource, /strictPort: true/);
  assert.match(developmentServerSource, /String\(DEVELOPMENT_SERVER_PORT\)/);
  assert.equal(
    JSON.parse(packageSource).scripts.dev,
    "node build/start-development-server.mjs",
  );
});
