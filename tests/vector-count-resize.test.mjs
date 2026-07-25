import assert from "node:assert/strict";
import test from "node:test";
import { VectorCollectionResizeService } from "../app/presentation/services/VectorCollectionResizeService.ts";

const RANGE = { minimum: 1, maximum: 6, step: 1 };
const service = new VectorCollectionResizeService(RANGE);

test("resizing removes hidden vectors instead of restoring their edited values", () => {
  const create = (index) => ({ id: `default-${index}` });
  const edited = [{ id: "first" }, { id: "second" }, { id: "edited-hidden" }];
  const reduced = service.resize(edited, 2, create);
  const expanded = service.resize(reduced, 3, create);
  assert.deepEqual(expanded, [{ id: "first" }, { id: "second" }, { id: "default-2" }]);
});

test("vector count stays inside the shared supported range", () => {
  assert.equal(service.normalizeCount(0), RANGE.minimum);
  assert.equal(service.normalizeCount(99), RANGE.maximum);
});

