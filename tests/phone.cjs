const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await browser.newPage({
      viewport: { width: 1140, height: 930 },
      hasTouch: true,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.setDefaultTimeout(9000);
    await p.goto(
      new URL("/phone.html", process.env.TEST_URL || "http://localhost:8081")
        .href,
      { waitUntil: "networkidle", timeout: 90000 },
    );
    const app = p.frameLocator("#app");
    const island = app.getByTestId("island");
    const expand = app.getByLabel("Expand music");
    const collapse = app.getByLabel("Collapse music");
    const snap = async (name) => {
      await p.waitForTimeout(500);
      await p.screenshot({ path: ".tmp/" + name + ".png" });
      assert.deepEqual(errors, []);
    };
    const demo = () =>
      p.evaluate(() => JSON.parse(sessionStorage.getItem("setbreak.demo.v1")));
    await expand.waitFor();
    await snap("phone");
    await expand.tap();
    await collapse.waitFor();
    await snap("opened");
    const height = await island.evaluate((n) => n.offsetHeight);
    assert.ok(height > 110);
    await collapse.tap();
    await p.waitForTimeout(480);
    const compact = await island.evaluate((n) => n.offsetHeight);
    assert.ok(compact < height);
    // Reverse the same spring before its first destination, then settle closed.
    const dims = await expand.evaluate(async (btn) => {
      const shell = btn.closest("[data-testid=island]");
      const heights = [];
      const tick = () =>
        new Promise((resolve) => requestAnimationFrame(resolve));
      btn.click();
      const initial = shell.offsetHeight;
      for (let i = 0; i < 25; i++) {
        await tick();
        heights.push(shell.offsetHeight);
        if (shell.offsetHeight > initial + 6) break;
      }
      btn.click();
      await new Promise((resolve) => setTimeout(resolve, 600));
      heights.push(shell.offsetHeight);
      return heights;
    });
    console.log("Height samples", dims);
    assert.ok(dims.some((v) => v > compact && v < height));
    assert.equal(dims.at(-1), compact);
    await app.getByText("Complete set 1", { exact: true }).tap();
    await app.getByText("Mini Golf", { exact: true }).tap();
    const start = (await demo()).rest;
    await expand.tap();
    await p.setViewportSize({ width: 550, height: 840 });
    await snap("restglass");
    for (const [size, width] of Object.entries({
      se: 375,
      max: 430,
      pixel: 412,
      pro: 393,
    })) {
      await p.selectOption("#preset", size);
      await p.waitForTimeout(400);
      assert.equal(
        await app.locator("body").evaluate((n) => n.clientWidth),
        width,
      );
      await collapse.waitFor();
      const current = (await demo()).rest;
      assert.equal(current.end, start.end);
      assert.equal(current.game, "Mini Golf");
    }
    await p.getByLabel("Restart demo").click();
    await app
      .getByText("Complete set 1", { exact: true })
      .waitFor({ timeout: 20000 })
      .catch(async (err) => {
        console.log(
          "reset",
          (await app.locator("body").innerText()).slice(0, 220),
          errors,
        );
        throw err;
      });
    assert.equal((await demo()).rest, undefined);
    await app.getByLabel("Minimize workout").tap();
    await app.getByLabel("Settings", { exact: true }).tap();
    await app.getByLabel("Reduce transparency Off").tap();
    await app.getByLabel("Reduce motion Off").tap();
    await app.getByTestId("solid-island").waitFor();
    assert.equal(await app.getByTestId("island-glass").count(), 0);
    await expand.tap();
    await collapse.waitFor();
    await p.waitForTimeout(120);
    assert.equal(await island.evaluate((n) => n.offsetHeight), height);
    assert.equal(
      await p.evaluate(() => localStorage.getItem("setbreak.v1")),
      null,
    );
    await p.selectOption("#mode", "local");
    await app.getByText("Choose a split", { exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log(
      "Phone preview, spring reversal, timer, session isolation and restart passed",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
