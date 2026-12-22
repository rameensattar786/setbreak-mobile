const { chromium, webkit } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const wk = process.env.TEST_BROWSER === "webkit";
  const b = wk
    ? await webkit.launch({
        executablePath: process.env.WEBKIT_BIN,
        headless: true,
      })
    : await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await b.newPage({
      viewport: { width: 393, height: 852 },
      hasTouch: true,
      isMobile: true,
    });
    p.setDefaultTimeout(6500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const tap = (t) => p.getByText(t, { exact: true }).first().tap();
    const key = (k) => p.getByRole("button", { name: k, exact: true }).tap();
    const demo = () =>
      p.evaluate(
        () =>
          JSON.parse(sessionStorage.getItem("setbreak.demo.v1")).games[
            "Guess the Calories"
          ],
      );
    const snap = async (name) => {
      await p.waitForTimeout(340);
      await p.screenshot({
        path: ".tmp/food-" + name + (wk ? "-wk" : "") + ".png",
      });
    };
    await p.addInitScript(() => {
      const now = Date.now;
      window.off = 0;
      Date.now = () => now() + window.off;
    });
    p.on("console", (e) => {
      if (
        e.type() === "error" &&
        !(wk && e.text().includes("interactive-widget"))
      )
        errors.push(e.text().slice(0, 180));
    });
    await p.goto(
      new URL("/?session=demo", process.env.TEST_URL || "http://localhost:8081")
        .href,
      { waitUntil: "networkidle" },
    );
    await tap("Complete set 1");
    await tap("Guess the Calories");
    const first = (await demo()).menu;
    assert.equal(new Set(first.homeLeft).size, 60);
    assert.equal(new Set(first.fastLeft).size, 60);
    await p.reload({ waitUntil: "networkidle" });
    assert.deepEqual((await demo()).menu, first);
    // Load the old sequential menu once to check the upgrade and known portions.
    await p.addInitScript(() => {
      if (sessionStorage.getItem("upgraded")) return;
      const key = "setbreak.demo.v1";
      const s = JSON.parse(sessionStorage.getItem(key));
      s.games["Guess the Calories"].menu = {
        mode: "Mixed",
        everyday: 0,
        fast: 0,
      };
      sessionStorage.setItem(key, JSON.stringify(s));
      sessionStorage.setItem("upgraded", "yes");
    });
    await p.reload({ waitUntil: "networkidle" });
    const expectText = (t) => p.getByText(t, { exact: true }).first().waitFor();
    const photo = async () => {
      const img = p.getByTestId("food-image").locator("img");
      await img.waitFor({ state: "attached" });
      return img.evaluate(async (node) => {
        await node.decode();
        return node.currentSrc;
      });
    };
    const field = p.getByLabel("Calorie estimate");
    const fits = async (height) => {
      const log = await p
        .getByRole("button", { name: "Workout log", exact: true })
        .boundingBox();
      assert.ok(
        log.y + log.height <= height,
        "Workout log ends at " + (log.y + log.height) + " in " + height,
      );
    };
    const peanutButter = await photo();
    await snap("start");
    await expectText("2 tablespoons · 33 g");
    assert.equal(await p.getByText("190 kcal").count(), 0);
    await key("Add 50 calories");
    await key("Add 50 calories");
    await key("Subtract 50 calories");
    assert.equal(await field.inputValue(), "50");
    await field.fill("190");
    await tap("Games");
    await tap("Resume Guess the Calories");
    assert.equal(await field.inputValue(), "190");
    await tap("Check estimate");
    await snap("exact");
    assert.equal(await photo(), peanutButter);
    await expectText("190 kcal");
    assert.equal((await demo()).score, 100);
    await tap("Next round");
    await expectText("Double-Double");
    assert.notEqual(await photo(), peanutButter);
    await snap("burger");
    await fits(852);
    await tap("Fast food");
    await field.fill("600");
    await p.reload({ waitUntil: "networkidle" });
    await expectText("Double-Double");
    assert.equal(await field.inputValue(), "600");
    await tap("Check estimate");
    await expectText("610 kcal");
    await expectText("You guessed 600 · 10 kcal too low");
    assert.equal((await demo()).score, 198);
    await tap("Next round");
    await expectText("Waffle fries");
    await p.setViewportSize({ width: 375, height: 667 });
    await snap("small");
    await fits(667);
    await tap("Everyday");
    await expectText("Hard-boiled eggs");
    await field.fill("200");
    await tap("Check estimate");
    await expectText("You guessed 200 · 44 kcal too high");
    await tap("Next round");
    await expectText("1 cup diced · 170 g");
    await p.setViewportSize({ width: 320, height: 568 });
    await snap("tiny");
    await fits(568);
    await field.fill("60");
    await tap("Check estimate");
    await expectText("60 kcal");
    await snap("tiny-result");
    await fits(568);
    await tap("Next round");
    await expectText("Pepperoni pizza");
    await field.fill("180");
    await tap("Check estimate");
    await tap("Reset score");
    assert.equal((await demo()).score, 0);
    await expectText("Long-grain white rice");
    await expectText("FOOD 7/120 · 0 PTS");
    assert.equal((await demo()).menu.fastLeft.length, 58);
    assert.equal((await demo()).menu.homeLeft.length, 56);
    await p.evaluate(() => (window.off = 151000));
    await expectText("Ready for set 2");
    assert.deepEqual(errors, []);
    console.log(
      "Calorie game passed portions, controls, scoring, mode switching, resume, reload, phone layouts and expiry.",
    );
  } finally {
    await b.close();
  }
})();
