import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import katex from "katex";
const text = (name) => readFileSync("content/" + name + ".txt", "utf8").trim();
const titles = text("topics")
  .split(/\r?\n/)
  .map((t) => t.split("|")[0]);
const blocks = text("derivations")
  .split(/\r?\n\r?\n/)
  .map((t) => t.split(/\r?\n/));
test("Every lesson maps to its own derivation", () => {
  assert.deepEqual(blocks.map((b) => b[0]).sort(), titles.slice().sort());
});
for (const [title, ...lines] of blocks) {
  test(title + " derivation", () => {
    const steps = lines.slice(4, -1);
    assert.ok(steps.length >= 4);
    assert.ok(lines.every((line) => line.trim()));
    for (const step of steps) {
      const [heading, description, ...math] = step.split("|");
      assert.ok(heading && description && math.length, step);
      for (const eq of math)
        katex.renderToString(eq, {
          throwOnError: true,
          displayMode: true,
          strict: "error",
        });
    }
  });
}
