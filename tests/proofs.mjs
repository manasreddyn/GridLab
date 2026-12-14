import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage();
  p.setDefaultTimeout(5000);
  const base = process.env.GRIDLAB_URL ?? "http://localhost:4173/";
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const topics = readFileSync("content/topics.txt", "utf8")
    .trim()
    .split(/\r?\n/);
  for (const width of [320, 1280]) {
    await p.setViewportSize({ width, height: 850 });
    for (const [i, row] of topics.entries()) {
      await p.goto(base + "#topics/" + i);
      await p
        .getByRole("heading", {
          name: row.split("|")[0],
          exact: true,
          level: 1,
        })
        .waitFor();
      if (!i)
        await p.getByLabel(width === 320 ? "Dark mode" : "Light mode").click();
      const proof = p.locator(".proof");
      assert.equal(await proof.getAttribute("open"), null);
      if (i % 2) await proof.locator("summary").click();
      else
        await p
          .getByRole("button", { name: "Derivation", exact: true })
          .click();
      await proof.locator(".katex").first().waitFor();
      await p.evaluate(() => document.fonts.ready);
      const report = await p.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        invalid: document.querySelectorAll(".katex-error").length,
        steps: document.querySelectorAll(".proofBody section").length,
        long: [...document.querySelectorAll(".reading .eq")]
          .filter((e) => e.scrollWidth > e.offsetWidth + 1)
          .map((e) => [
            e.scrollWidth,
            e.offsetWidth,
            e.querySelector("annotation").textContent,
          ]),
      }));
      assert.ok(
        !report.overflow && !report.invalid && report.steps >= 4,
        JSON.stringify({ i, width, report }),
      );
      assert.deepEqual(
        report.long,
        [],
        "Long equation in " + row.split("|")[0],
      );
      await p.getByRole("button", { name: "Close derivation" }).click();
      assert.equal(await proof.getAttribute("open"), null);
    }
    console.log(width, topics.length, "derivations checked");
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
