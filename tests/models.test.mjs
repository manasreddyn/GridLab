import test from "node:test";
import assert from "node:assert/strict";
import { models, defaults, valid } from "../models.ts";
import { readFileSync } from "node:fs";
import katex from "katex";
const solve = (j, ...x) =>
  Object.values(models[j].solve(x.length ? x : defaults(j)));
function near(a, b) {
  assert.ok(Math.abs(a - b) < 1e-5, a + " vs " + b);
}
test("AC powers in kW, kvar and kVA", () => {
  const [p, q, s, p3, q3, s3] = solve(0);
  near(p, 3.2);
  near(q, 2.4);
  near(s, 4);
  near(s3, Math.sqrt(48));
  near(p3 * p3 + q3 * q3, 48);
});
test("base impedance and conversion", () => {
  near(solve(1)[0], 0.1);
  near(solve(1, 50, 100, 5)[0], 0.2);
});
test("two-wire loop, flat GMD and bundle GMR", () => {
  near(solve(2, 2, 1, 10, 0)[0], 0.4 * Math.log(100 / 0.7788));
  near(solve(2, 1, 3, 10, 1)[1], Math.cbrt(54));
  near(solve(2, 0, 4, 10, 1)[2], Math.sqrt(7.788 * 200));
});
test("air capacitance for D/r=100", () => {
  near(solve(3, 2, 1, 10)[0], (Math.PI * 8.8541878128) / Math.log(100));
  near(solve(3, 0, 1, 10)[0], solve(3, 2, 1, 10)[0] * 2);
});
test("purely resistive short line and infeasible case", () => {
  const [vr, i, r, e] = solve(4, 0, 100, 90, 1, 10, 0, 0);
  near(vr, 90);
  near(i, 1000 / Math.sqrt(3));
  near(r, 100 / 9);
  near(e, 90);
  assert.equal(solve(4, 0, 66, 150, 0.6, 30, 180, 0).length, 0);
});
test("nominal pi conserves real power at both terminals", () => {
  const [v, i, r, e, a, b] = solve(4, 1, ...defaults(4).slice(1));
  near(v, 126.403079);
  near(
    ((Math.sqrt(3) * 132 * i) / 1000) * Math.cos(((a - b) * Math.PI) / 180),
    (40 * 100) / e,
  );
});
test("reject invalid imports and accept defaults", () =>
  models.forEach((_, j) => {
    assert.ok(valid(j, defaults(j)));
    assert.ok(!valid(j, []));
    assert.ok(
      !valid(
        j,
        defaults(j).map(() => Infinity),
      ),
    );
  }));
test("topic structure and math", () => {
  const rows = readFileSync("content/topics.txt", "utf8").trim().split("\n");
  assert.equal(rows.length, 44);
  for (const r of rows) {
    const a = r.split("|");
    assert.equal(a.length, 9);
    a.slice(4, 7).forEach((eq) =>
      katex.renderToString(eq, { throwOnError: true }),
    );
  }
  const qs = readFileSync("content/questions.txt", "utf8").trim().split("\n");
  assert.equal(qs.length, 132);
  qs.forEach((q) => assert.equal(q.split("|").length, 5));
});
test("level and uneven spans", () => {
  near(solve(5)[0], 2.5);
  near(solve(5, 200, 20, 10, 4)[1], 60);
  near(solve(5, 200, 20, 10, 4)[2], 0.9);
  near(solve(5, 200, 20, 10, 15)[1], 0);
});
test("three-disc voltage balance and efficiency", () => {
  const [bottom, middle, top, eta] = solve(6);
  near(bottom + middle + top, 100);
  near(bottom / top, 1.31);
  near(eta, (100 * 3.41) / (3 * 1.31));
  near(solve(6, 0, 110)[3], 100);
});
test("coaxial cable field ratio", () => {
  const [inner, outer] = solve(7);
  near(inner / outer, 3);
  near(inner, 2 / Math.log(3));
});
test("fault currents on equal sequence bases", () => {
  const [lg, ll, llg, balanced, mva] = solve(8, 0.2, 0.2, 0.2, 100, 110);
  near(lg, balanced);
  near(ll / balanced, Math.sqrt(3) / 2);
  near(llg, balanced);
  near(mva, 500);
});
test("positive, negative and zero sequences", () => {
  near(solve(9)[0], 90);
  near(solve(9)[1], 0);
  near(solve(9, 90, 90, 90, 120, -120)[1], 90);
  near(solve(9, 60, 60, 60, 0, 0)[3], 180);
});
test("DC energy conservation and reverse blocking", () => {
  const [i, u, p, l] = solve(10);
  near(i * u, p + l);
  near(solve(10, 60, 100, 300, 10)[0], 0);
});
test("matched and shorted wave terminations", () => {
  near(solve(11, 300, 300, 30)[0], 0);
  near(solve(11, 0, 300, 30)[2], 0);
  near(solve(11)[0], 10);
});
test("Each lesson has a distinct explanation and a three-step worked example", () => {
  const rows = readFileSync("content/topics.txt", "utf8").trim().split(/\r?\n/);
  const blocks = readFileSync("content/study.txt", "utf8")
    .trim()
    .split(/\r?\n\r?\n/)
    .map((b) => b.split(/\r?\n/));
  assert.equal(blocks.length, rows.length);
  assert.equal(new Set(blocks.map((b) => b[4])).size, rows.length);
  for (const [i, fields] of blocks.entries()) {
    const title = rows[i].split("|")[0];
    assert.equal(fields.length, 10, title);
    assert.ok(
      fields.every((t) => t.trim().length > 0),
      title,
    );
    assert.ok(fields[0].endsWith("?"), title);
    assert.ok(
      fields.slice(5, 8).some((t) => /\d/.test(t)),
      title,
    );
  }
});
