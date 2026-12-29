import assert from "node:assert/strict";
import { test } from "node:test";
import { blob, ell } from "./blob.ts";

test("blob meshes a ball as a closed surface at the right radius", () => {
  const geo = blob(ell([0, 0, 0], [0.5, 0.5, 0.5]), [-0.7, -0.7, -0.7], [0.7, 0.7, 0.7], 0.1);
  const { array } = geo.attributes.position;
  for (let i = 0; i < array.length; i += 3)
    assert.ok(Math.abs(Math.hypot(array[i], array[i + 1], array[i + 2]) - 0.5) < 0.02);

  const edges = new Set<string>();
  const idx = geo.index!.array;
  for (let i = 0; i < idx.length; i += 3)
    for (let k = 0; k < 3; k++) edges.add(`${idx[i + k]}>${idx[i + ((k + 1) % 3)]}`);
  assert.equal(edges.size, idx.length);
  for (const e of edges) assert.ok(edges.has(e.split(">").reverse().join(">")), `open edge ${e}`);
});
