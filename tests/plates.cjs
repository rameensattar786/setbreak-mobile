const { chromium, webkit } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const safari = process.env.TEST_BROWSER === "webkit";
  const browser = safari
    ? await webkit.launch({ executablePath: process.env.WEBKIT_BIN })
    : await chromium.launch({ channel: "chrome" });
  try {
    for (const mobile of [true, false]) {
      const p = await browser.newPage({
        viewport: mobile
          ? { width: 390, height: 844 }
          : { width: 1400, height: 900 },
        isMobile: mobile,
        hasTouch: mobile,
      });
      const errors = [];
      p.setDefaultTimeout(7500);
      p.on("pageerror", (e) => errors.push(e.message));
      const hit = (l) => (mobile ? l.tap() : l.click());
      const tap = (t) => hit(p.getByText(t, { exact: true }).first());
      const key = (k) => hit(p.getByRole("button", { name: k, exact: true }));
      const check = (t) => p.getByText(t, { exact: true }).first().waitFor();
      const state = () =>
        p.evaluate(() =>
          JSON.parse(sessionStorage.getItem("setbreak.demo.v1")),
        );
      const game = async () => (await state()).games["Plate Math"];
      const snap = async (name) => {
        await p.waitForTimeout(350);
        await p.screenshot({
          path:
            ".tmp/plate-" +
            (mobile ? "mobile" : "desktop") +
            "-" +
            name +
            ".png",
        });
        const island = await p.getByTestId("island").boundingBox();
        const header = await p
          .getByText(/^ROUND /)
          .first()
          .boundingBox();
        const footer = await p
          .getByRole("button", { name: "Workout log", exact: true })
          .boundingBox();
        assert.ok(
          header.y >= island.y + island.height - 1,
          "Timer overlaps round " + name,
        );
        assert.ok(
          footer.y + footer.height <= p.viewportSize().height + 1,
          "Clipped workout button " + name + " " + JSON.stringify(footer),
        );
      };
      async function readBar() {
        const label = await p.getByText(/^(35|45) lb bar$/).innerText();
        const bar = parseInt(label);
        const labels = p.getByTestId("loaded-bar").locator("svg text");
        const plates = (await labels.allTextContents()).map(Number);
        const load = (await game()).load ?? { bar: 45, plates: [45] };
        assert.deepEqual({ bar, plates }, load);
        return plates.reduce((t, n) => t + 2 * n, bar);
      }
      async function answer(n) {
        if (mobile) {
          for (const digit of String(n)) await key(digit);
          await key("Check");
        } else {
          await p.keyboard.type(String(n));
          await p.keyboard.press("Enter");
        }
      }
      await p.addInitScript(() => {
        const now = Date.now;
        window.offset = 0;
        Date.now = () => now() + window.offset;
      });
      await p.goto(
        new URL(
          "/?session=demo",
          process.env.TEST_URL || "http://localhost:8081",
        ).href,
        { waitUntil: "networkidle", timeout: 30000 },
      );
      await tap("Complete set 1");
      await tap("Plate Math");
      await snap("start");
      const deadline = (await state()).rest.end;
      assert.equal(await readBar(), 135);
      await key("1");
      await key("9");
      await key("Delete");
      await tap("Games");
      await tap("Resume Plate Math");
      await p.reload({ waitUntil: "networkidle" });
      assert.equal(await p.getByTestId("plate-input").textContent(), "1");
      await answer("35");
      await check("Correct");
      await check("90 + 45 = 135 lb");
      await tap("Next round");
      await answer(75);
      await check("Not quite");
      await check("You entered 75 lb");
      assert.equal((await game()).score, 10);
      await snap("miss");
      await tap("Next round");
      await check("35 lb bar");
      await snap("light");
      for (let solved = 1; solved <= 10; solved++) {
        const total = await readBar();
        if (solved === 6) {
          assert.equal(total, 210);
          await snap("example");
        }
        if (mobile && solved === 10) {
          for (const [width, height] of [
            [430, 932],
            [375, 667],
            [320, 568],
          ]) {
            await p.setViewportSize({ width, height });
            await snap(String(width));
          }
        }
        await answer(total);
        await check("Correct");
        assert.equal((await game()).score, (solved + 1) * 10);
        if (solved === 6) {
          await check("45 + 25 + 10 + 2.5 = 82.5 lb");
          await check("82.5 × 2 = 165 lb");
          await check("165 + 45 = 210 lb");
          await snap("breakdown");
        }
        if (solved === 10) {
          await snap("elite-result");
          break;
        }
        await tap("Next round");
      }
      await tap("Start over");
      assert.equal(await readBar(), 135);
      assert.equal((await game()).score, 0);
      assert.equal((await state()).best["Plate Math"], 110);
      assert.equal((await state()).rest.end, deadline);
      await key("1");
      await key("3");
      await p.evaluate(
        (d) => (window.offset = d - Date.now() - 4300),
        deadline,
      );
      await p.getByTestId("rest-countdown").waitFor();
      assert.equal(await p.getByTestId("plate-keys").count(), 0);
      await p.keyboard.press("5");
      await check("Ready for set 2");
      await tap("Complete set 2");
      await tap("Resume Plate Math");
      assert.equal((await game()).q.input, "13");
      await answer(5);
      await check("Correct");
      await tap("End rest");
      await check("Complete set 3");
      assert.deepEqual(errors, []);
      console.log(
        mobile ? "Phone" : "Desktop",
        "Plate Math passed totals, keypad, 35/45 lb bars, progression, 210 lb example, restart, reload and rest handoff.",
      );
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
