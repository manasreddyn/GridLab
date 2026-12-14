import test from "node:test";
import assert from "node:assert/strict";
import syllabus from "../content/gate-2027.json" with { type: "json" };
import paper from "../content/gate-test.json" with { type: "json" };
import { score } from "../gateScore.ts";
import { models, defaults } from "../models.ts";
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-6, x + " vs " + y);
const solve = (i, ...x) =>
  Object.values(models[i].solve(x.length ? x : defaults(i)));
test("GATE curriculum and original paper", () => {
  const ids = syllabus.groups.flatMap((g) => g.lessons);
  assert.equal(ids.length, 42);
  assert.equal(new Set(ids).size, 42);
  assert.ok(ids.every((id) => id >= 0 && id < 44));
  for (const q of paper) {
    assert.ok(ids.includes(q.lesson));
    assert.equal(score(q, ""), 0);
    assert.equal(score(q, q.answer), q.marks);
  }
  assert.equal(
    paper.reduce((s, q) => s + q.marks, 0),
    18,
  );
});
test("GATE penalties and exact responses", () => {
  near(score(paper[0], "A"), -1 / 3);
  near(score(paper[5], "C"), -2 / 3);
  assert.equal(score(paper[2], "A"), 0);
  assert.equal(score(paper[2], "CA"), 1);
  assert.equal(score(paper[2], "ABC"), 0);
  assert.equal(score(paper[1], ".2"), 1);
  assert.equal(score(paper[1], "0.21"), 0);
});
test("generation, distribution and compensation", () => {
  near(solve(12, 8, 60, 30, 80)[3], 50);
  assert.deepEqual(solve(13), [391, 395, 50, 990]);
  near(solve(14)[2], 5.5);
});
test("both load flow estimates converge to the high voltage root", () => {
  const [exact, gs, nr] = solve(15, 0.5, 0.2, 0.2, 10);
  near(exact, Math.hypot((1 + Math.sqrt(0.8)) / 2, 0.1));
  near(gs, exact);
  near(nr, exact);
});
test("dispatch satisfies power balance and equal delivered incremental costs", () => {
  near(solve(16)[0], 150);
  for (const b of [0, 0.0005, 0.0008])
    for (const demand of [110, 250, 400]) {
      const [p, q, loss, lambda] = solve(16, demand, b);
      near(p + q - loss, demand);
      near((10 + 0.04 * p) / (1 - 2 * b * p), lambda);
      near(14 + 0.02 * q, lambda);
    }
});
test("primary response, reactive support and protection", () => {
  near(solve(17)[0], 49.8);
  near(solve(18)[0], 0.973);
  near(solve(19)[0], 0.49797561);
  assert.deepEqual(solve(20), [0, 5, 12, 24]);
});
test("equal areas and square-root scaling of clearing time", () => {
  const [a, c, t] = solve(21, 1, 2, 2);
  near(
    ((180 - 2 * a) * Math.PI) / 180,
    2 * (Math.cos((c * Math.PI) / 180) + Math.cos((a * Math.PI) / 180)),
  );
  near(solve(21, 1, 2, 8)[2], 2 * t);
});
