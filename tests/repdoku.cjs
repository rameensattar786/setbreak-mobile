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
        hasTouch: mobile,
        isMobile: mobile,
      });
      const errors = [];
      p.setDefaultTimeout(7000);
      p.on("pageerror", (e) => errors.push(e.message));
      const press = (locator) => (mobile ? locator.tap() : locator.click());
      const tap = (t) => press(p.getByText(t, { exact: true }).first());
      const tile = (i) => press(p.getByTestId("rep-" + i));
      const check = (t) => p.getByText(t, { exact: true }).first().waitFor();
      const demo = () =>
        p.evaluate(() =>
          JSON.parse(sessionStorage.getItem("setbreak.demo.v1")),
        );
      const game = async () => (await demo()).games.Repdoku;
      const shot = async (name) => {
        await p.waitForTimeout(380);
        await p.screenshot({
          path:
            ".tmp/rep-" + (mobile ? "phone" : "desktop") + "-" + name + ".png",
        });
      };
      const fits = async () => {
        const header = await p
          .getByText(/^LEVEL /)
          .first()
          .boundingBox();
        const island = await p.getByTestId("island").boundingBox();
        assert.ok(
          header.y >= island.y + island.height,
          "Timer covers the level number",
        );
        const rect = await p
          .getByRole("button", { name: "Workout log", exact: true })
          .first()
          .boundingBox();
        assert.ok(
          rect && rect.y + rect.height <= p.viewportSize().height + 1,
          JSON.stringify(rect),
        );
      };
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
      await tap("Repdoku");
      await check("0 / 5");
      await shot("start");
      await fits();
      const end = (await demo()).rest.end;
      await tap("Mark");
      await tile(3);
      assert.equal((await game()).rep.cells[3], "x");
      await tap("Place");
      await tile(22);
      await tile(16);
      await check("Kettlebells can’t touch diagonally.");
      assert.equal((await game()).rep.cells[16], "-");
      await tile(0);
      await shot("play");
      await fits();
      await press(p.getByRole("button", { name: "Undo", exact: true }));
      await press(p.getByLabel("Hint, 3 left"));
      await check("Place a kettlebell on the outlined tile.");
      await shot("hint");
      await tap("Games");
      await tap("Resume Repdoku");
      await p.reload({ waitUntil: "networkidle" });
      await check("1 / 5");
      assert.equal((await game()).rep.cells[3], "x");
      assert.equal((await game()).rep.hint, 0);
      for (const i of [0, 8, 11, 19]) await tile(i);
      await check("Level complete · +50 pts");
      await shot("solved");
      assert.equal((await game()).score, 50);
      assert.equal((await demo()).best.Repdoku, 50);
      await tap("Next level");
      await check("0 / 5");
      if (!mobile) {
        await p.getByTestId("rep-6").click({ delay: 700 });
        assert.equal((await game()).rep.cells[6], "x");
      }
      await tile(4);
      assert.equal((await game()).rep.level, 2);
      if (mobile) {
        for (const [width, height] of [
          [375, 667],
          [320, 568],
          [430, 932],
        ]) {
          await p.setViewportSize({ width, height });
          await shot(String(width));
          await fits();
        }
      }
      assert.equal((await demo()).rest.end, end);
      await p.evaluate(
        (deadline) => (window.offset = deadline - Date.now() - 4450),
        end,
      );
      await p.getByTestId("rest-countdown").waitFor();
      assert.equal(await p.getByTestId("rep-board").count(), 0);
      await check("Ready for set 2");
      await tap("Complete set 2");
      await tap("Resume Repdoku");
      await check("1 / 5");
      assert.equal((await game()).rep.level, 2);
      assert.equal((await game()).rep.cells[4], "o");
      // Seed the final board after the outgoing tab saves its session on hide.
      await p.addInitScript(() => {
        const state = JSON.parse(sessionStorage.getItem("setbreak.demo.v1"));
        Object.assign(state.games.Repdoku.rep, {
          level: 60,
          cells: "-".repeat(100),
          history: [],
        });
        sessionStorage.setItem("setbreak.demo.v1", JSON.stringify(state));
      });
      await p.reload({ waitUntil: "networkidle" });
      assert.equal((await game()).rep.level, 60);
      await check("0 / 10");
      await tile(99);
      await check("1 / 10");
      await shot("elite");
      await fits();
      await tap("End rest");
      await check("Complete set 3");
      assert.deepEqual(errors, []);
      console.log(
        mobile ? "Phone" : "Desktop",
        "passed Repdoku controls, hints, save/reload, win, sizes, countdown, next set and 10×10.",
      );
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
