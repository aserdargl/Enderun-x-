import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(new Request("http://localhost/", { headers: { accept: "text/html" } }), createBindings(), createContext());
}

function createBindings() {
  return { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
}

function createContext() {
  return { waitUntil() {}, passThroughOnException() {} };
}

test("server-renders the Enderun studio shell", async () => {
  const response = await render();
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /<title>Enderun<\/title>/i);
  assert.match(html, /Interactive engineering learning studio/);
  assert.match(html, /Linear vibration lab/);
  assert.match(html, /m x&#x27;&#x27; \+ c x&#x27; \+ kx = 0/);
});

test("does not restore the old starter preview path", async () => {
  const [page, layout, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);
  assert.doesNotMatch(page, /SkeletonPreview|codex-preview|_sites-preview/);
  assert.doesNotMatch(layout, /Starter Project|codex-preview|_sites-preview/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
});

