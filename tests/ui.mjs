import { mkdirSync } from "node:fs";
mkdirSync("../work", { recursive: true });
import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({ viewport: { width: 1360, height: 960 } });
p.setDefaultTimeout(4000);
p.on("pageerror", (e) => console.log("Error", e.message));
p.on("console", (e) => {
  if (e.type() === "error") console.log(e.text().slice(0, 180));
});
const url = process.env.GRIDLAB_URL ?? "http://localhost:3000/";
await p.goto(url);
await p.waitForSelector(".hero");
assert.equal(await p.title(), "Capacita · Power Systems");
await p.getByText("That’s why Capacita exists.").waitFor();
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: "../work/home.png" });
await p.setViewportSize({ width: 390, height: 850 });
await p.getByLabel("Dark mode").click();
await p.waitForTimeout(300);
await p.screenshot({ path: "../work/phone.png" });
await p.getByText("Start learning").click();
await p.getByRole("button", { name: "Worked example", exact: true }).click();
assert.equal(await p.locator(".steps li").count(), 3);
assert.ok(
  await p
    .locator("#example")
    .evaluate((el) => el.getBoundingClientRect().top < 50),
);
await p.getByRole("button", { name: "Mark complete" }).click();
await p.locator("textarea").fill("Test note");
await p.reload();
await p.getByText("Completed · Undo").waitFor();
assert.equal(await p.locator("textarea").inputValue(), "Test note");
await p.getByText("Conceptual", { exact: true }).click();
await p.getByText("Zero power factor", { exact: true }).click();
await p.getByText("Retry").click();
await p.getByText("Unity power factor", { exact: true }).click();
await p.getByText("Correct · Unity power factor").waitFor();
await p.goto(url + "#lab/0");
await p.getByText("Save", { exact: true }).click();
await p.getByText("Complete experiment").click();
await p.goto(url + "#settings");
const file = p.waitForEvent("download");
await p.getByText("Export backup").click();
const f = await file;
assert.equal(f.suggestedFilename(), "capacita-backup.json");
p.once("dialog", (d) => d.accept());
await p.locator("input[type=file]").setInputFiles(await f.path());
await p.getByText("Backup restored").waitFor();
await p.pdf({ path: "../work/sample.pdf" });
await p.goto(url + "#library");
await p.getByText("Choose PDF").waitFor();
await p.locator("input[type=file]").setInputFiles("../work/sample.pdf");
await p.locator("input[type=search]").fill("backup");
await p
  .getByText(/Page 1 ·/)
  .first()
  .waitFor();
console.log("PDF search passed");
console.log("Persistence and interactions passed");
for (const width of [320, 390, 1280]) {
  await p.setViewportSize({ width, height: 820 });
  for (const path of [
    "",
    "practice",
    "progress",
    "settings",
    "library",
    "labs",
    "curriculum",
    "saved/0",
    ...Array.from({ length: 44 }, (_, i) => "topics/" + i),
    ...Array.from({ length: 22 }, (_, i) => "lab/" + i),
  ]) {
    await p.goto(url + "#" + path);
    await p.waitForTimeout(65);
    if (path.startsWith("topics/")) {
      await p.locator(".reading .katex").first().waitFor();
      assert.equal(await p.locator(".steps li").count(), 3);
    }
    const r = await p.evaluate(() => [
      document.documentElement.scrollWidth,
      document.querySelectorAll(".katex-error").length,
      document.querySelector("main")?.innerText.slice(0, 22),
    ]);
    assert.ok(r[0] <= width && !r[1] && r[2], JSON.stringify([width, path, r]));
  }
}
console.log("Viewport checks passed");
await b.close();
