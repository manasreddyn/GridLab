import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const url = process.env.GRIDLAB_URL ?? "http://127.0.0.1:4173/";
  for (const width of [320, 1280]) {
    const p = await b.newPage({ viewport: { width, height: 850 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("dialog", (d) => d.accept());
    p.setDefaultTimeout(4500);
    const click = (name) => p.getByText(name, { exact: true }).first().click();
    const fits = async () =>
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    await p.goto(url);
    if (width === 320) await p.getByLabel("Dark mode").click();
    await p.getByLabel("Curriculum", { exact: true }).selectOption("1");
    await p.locator(".hero h1").getByText("GATE EE · Power Systems").waitFor();
    await fits();
    await click("Start learning");
    await p.waitForURL("**/#topics/30");
    await click("Mark complete");
    await click("Next lesson →");
    await p.waitForURL("**/#topics/0");
    await p.goto(url + "#curriculum");
    await p.getByText(/1 of 42 lessons complete/).waitFor();
    await p.locator('[href="#gate-test"]').first().click();
    await click("Start test");
    await p.locator("[name=q0]").nth(1).check();
    await p.locator("[inputmode=decimal]").first().fill("0.2");
    await p.locator("[name=q2]").nth(2).check();
    await p.locator("[name=q2]").nth(0).check();
    await p.locator("[name=q3]").first().check();
    await p.reload();
    await p.getByText("4/12 answered").waitFor();
    await fits();
    await click("Submit");
    await p.getByText("2.67 / 18 marks").waitFor();
    await fits();
    await click("Retake test");
    await p.evaluate(() => {
      const k = "gridlab.gate27.v1";
      localStorage[k] = JSON.stringify({
        ...JSON.parse(localStorage[k]),
        end: Date.now() + 500,
      });
    });
    await p.reload();
    await p.getByText(/Time expired/).waitFor();
    assert.ok(await p.locator("[name=q0]").first().isDisabled());
    assert.deepEqual(errors, []);
    console.log(
      width,
      "GATE navigation, persistence, grading and expiry passed",
    );
    await p.close();
  }
} finally {
  await b.close();
}
