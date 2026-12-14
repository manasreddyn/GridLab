import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage();
  p.setDefaultTimeout(4000);
  const base = process.env.GRIDLAB_URL ?? "http://localhost:4173/";
  async function check(name) {
    const button = p.getByRole("button", { name, exact: true });
    await button.waitFor();
    const size = await button.evaluate((el) => [
      el.offsetWidth,
      el.offsetHeight,
      el.scrollWidth,
    ]);
    console.log(name, ...size);
    assert.ok(
      size[1] <= 50 &&
        size[0] >= (name === "Save" || name === "Reset" ? 78 : 130) &&
        size[2] <= size[0] + 1,
      name + " wraps or clips",
    );
    return button;
  }
  for (const width of [320, 390, 768, 1440]) {
    await p.setViewportSize({ width, height: 800 });
    for (const theme of ["dark", "light"]) {
      await p.goto(base + "#topics/0");
      await p.getByLabel(theme === "dark" ? "Dark mode" : "Light mode").click();
      await p.evaluate(() => document.fonts.ready);
      await (await check("Mark complete")).click();
      await (await check("Completed · Undo")).click();
      await p.goto(base + "#lab/0");
      await check("Reset");
      await check("Save");
    }
  }
} finally {
  await b.close();
}
