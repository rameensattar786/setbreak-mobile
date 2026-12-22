const { chromium, webkit } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const useWebKit = process.env.TEST_BROWSER === "webkit";
  const browser = useWebKit
    ? await webkit.launch({
        executablePath: process.env.WEBKIT_BIN,
        headless: true,
      })
    : await chromium.launch({ channel: "chrome", headless: true });
  const base = process.env.TEST_URL || "http://localhost:8081";
  try {
    const p = await browser.newPage({
      viewport: { width: 393, height: 852 },
      isMobile: true,
      hasTouch: true,
      timezoneId: "America/Los_Angeles",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (msg) => {
      // WebKit reports Chrome's virtual-keyboard viewport hint as unsupported.
      if (
        useWebKit &&
        msg.text() ===
          'Viewport argument key "interactive-widget" not recognized and ignored.'
      )
        return;
      if (msg.type() === "error") errors.push(msg.text().slice(0, 150));
    });
    p.setDefaultTimeout(12000);
    await p.addInitScript(() => {
      const base = new Date("2026-07-06T18:00:00Z").getTime();
      const now = Date.now;
      const start = now();
      window.off = 0;
      Date.now = () => base + now() - start + window.off;
    });
    const data = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("setbreak.v1")));
    const txt = (t) => p.getByText(t, { exact: true }).first();
    const tap = (t) => txt(t).tap();
    const check = (t) => txt(t).waitFor();
    const label = (t) => p.getByLabel(t, { exact: true });
    const snap = async (t) => {
      await p.waitForTimeout(390);
      await p.screenshot({ path: ".tmp/split-" + t + ".png" });
    };
    const time = async (ms) => {
      await p.evaluate((ms) => {
        window.off +=
          JSON.parse(localStorage.getItem("setbreak.v1")).rest.start +
          ms -
          Date.now();
      }, ms);
    };
    const logFirst = async (weight, reps) => {
      for (const [key, text] of [
        ["weight", weight],
        ["reps", reps],
      ]) {
        const field = label("Set 1 " + key);
        await field.tap();
        await p.keyboard.type(text, { delay: 75 });
        assert.equal(await field.inputValue(), text);
      }
      await tap("Complete set 1");
    };
    try {
      await p.goto(base, { waitUntil: "networkidle", timeout: 90000 });
      await check("Choose a split");
      await snap("welcome");
      await label("Anterior / Posterior, 4 days a week").waitFor();
      await label("Bro split, 5 days a week").waitFor();
      await tap("Upper / Lower");
      await snap("preview");
      await tap("Use this split");
      await check("Start workout");
      assert.equal((await data()).plan.filter((x) => x.training).length, 4);
      await p.reload({ waitUntil: "networkidle" });
      await tap("Start workout");
      await snap("log");
      await tap("Add exercise");
      await snap("picker");
      assert.equal(await txt("Leg press").count(), 0);
      await label("Search exercises").fill("squat");
      assert.equal(await txt("Squat").count(), 0);
      await label("Search exercises").fill("incline dumbbell bench press");
      await tap("Incline DB press");
      assert.equal((await data()).active.moves.at(-1).name, "Incline DB press");
      assert.equal((await data()).plan[0].lifts.length, 6);
      await logFirst("125", "10");
      await tap("Guess the Calories");
      await label("Calorie estimate").fill("190");
      await label("Expand music").tap();
      await time(144000);
      await check("00:06");
      assert.ok(await label("Calorie estimate").isVisible());
      // Let real seconds elapse through the cutoff. Both displays must stay in sync.
      await check("GAME PAUSED");
      assert.equal(await label("Calorie estimate").count(), 0);
      for (let i = 5; i > 0; i--) {
        await check("00:0" + i);
        assert.equal(
          await p.getByTestId("rest-countdown").innerText(),
          String(i),
        );
        assert.equal(await p.getByTestId("rest-timer").innerText(), "00:0" + i);
        if (i === 5) await snap("countdown");
      }
      await check("Ready for set 2");
      await p.getByText(/\+30s/).tap();
      await label("Calorie estimate").waitFor();
      assert.equal(await label("Calorie estimate").inputValue(), "190");
      await time(175000);
      await check("GAME PAUSED");
      await time(180000);
      await check("Ready for set 2");
      await tap("Finish");
      await tap("Save workout");
      await tap("Done");
      await tap("Progress");
      await check("Upper");
      await tap("Split");
      await tap("Choose a split");
      await p.setViewportSize({ width: 320, height: 568 });
      await tap("Custom split");
      await label("Monday workout").fill("Chest");
      await label("Wednesday").tap();
      await label("Wednesday workout").fill("Pull");
      await snap("custom");
      assert.ok((await label("Sunday").boundingBox()).x < 285);
      await p.setViewportSize({ width: 393, height: 852 });
      await tap("Start blank");
      await tap("Replace weekly plan");
      await tap("Start workout");
      await snap("blank");
      await tap("Add exercise");
      await snap("chest");
      assert.equal(await txt("Lateral raise").count(), 0);
      await tap("Bench press");
      await tap("Add exercise");
      await label("Search exercises").fill("My chest finisher");
      await tap("Create “My chest finisher”");
      await p.reload({ waitUntil: "networkidle" });
      const s = await data();
      assert.deepEqual(
        s.active.moves.map((m) => m.name),
        ["Bench press", "My chest finisher"],
      );
      assert.equal(s.plan[0].lifts.length, 2);
      assert.equal(s.history.length, 1);
      assert.equal(s.active.moves[0].rows.length, 3);
      await tap("Finish");
      await tap("Discard empty workout");
      await tap("Split");
      await tap("Choose a split");
      await tap("Push / Pull / Legs");
      await tap("Build my own");
      await tap("Replace weekly plan");
      await tap("Monday");
      await tap("Add exercise");
      await tap("Cable fly");
      await tap("Done");
      await check("Done planning");
      await tap("Done planning");
      await check("Start workout");
      await tap("Start workout");
      await logFirst("15", "12");
      await tap("Mini Golf");
      await tap("Workout log");
      await p.getByTestId("rest-timer").waitFor();
      const deadline = (await data()).rest.end;
      await tap("Add exercise");
      await p.getByTestId("rest-timer").waitFor();
      await label("Search exercises").fill("pushups");
      await tap("Push-up");
      assert.equal((await data()).rest.end, deadline);
      await p.getByTestId("rest-timer").waitFor();
      await tap("Finish");
      await tap("Save workout");
      await tap("Done");
      await tap("Progress");
      await tap("Push");
      await snap("history");
      assert.equal(await p.getByText(/Mini Golf|vs par|strokes/i).count(), 0);
      assert.equal((await data()).history[0].course, undefined);
      const history = (await data()).history;
      await tap("Progress");
      for (const [name, week] of [
        [
          "Anterior / Posterior",
          ["Anterior", "Posterior", "", "Anterior", "Posterior", "", ""],
        ],
        ["Bro split", ["Chest", "Back", "Legs", "Shoulders", "Arms", "", ""]],
      ]) {
        await tap("Split");
        await tap("Choose a split");
        await tap(name);
        await check("Recommended");
        await snap("preview-" + week[0]);
        await tap("Replace weekly plan");
        await check("Start workout");
        await p.reload({ waitUntil: "networkidle" });
        await check("Start workout");
        const saved = await data();
        assert.deepEqual(
          saved.plan.map((d) => d.title),
          week,
        );
        assert.deepEqual(saved.history, history);
        assert.ok(
          saved.plan.every((d) => d.training === Boolean(d.lifts.length)),
        );
        assert.ok(saved.plan[0].lifts.some((l) => l.name === "Bench press"));
      }
      assert.deepEqual(errors, []);
      console.log(
        "Passed setup, weekly plans, exercise filters, live additions, pause, extension and workout history.",
      );
    } catch (e) {
      await snap("error");
      console.log(errors.slice(0, 2));
      throw e;
    }
  } finally {
    await browser.close();
  }
})();
