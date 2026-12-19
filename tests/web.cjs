const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await b.newPage({
      viewport: { width: 393, height: 852 },
      hasTouch: true,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    p.on("pageerror", (e) => console.error(e.message.slice(0, 360)));
    p.on("console", (m) => {
      if (m.type() === "error") console.error(m.text().slice(0, 350));
    });
    p.setDefaultTimeout(6000);
    await p.addInitScript(() => {
      const now = Date.now;
      window.off = 0;
      Date.now = () => now() + window.off;
    });
    await p.goto(process.env.TEST_URL || "http://localhost:8081", {
      waitUntil: "networkidle",
      timeout: 90000,
    });
    const check = async (t) => {
      await p
        .getByText(t, { exact: true })
        .first()
        .waitFor({ state: "visible" });
    };
    const tap = async (t) => p.getByText(t, { exact: true }).first().click(),
      snap = async (name) => {
        await p.waitForTimeout(500);
        await p.screenshot({ path: ".tmp/" + name + ".png" });
        console.log(name);
        assert.deepEqual(errors, []);
      };
    await snap("empty");
    await tap("Plan workout");
    await p.getByLabel("Workout name").fill("Upper push");
    for (const name of ["Bench press", "Incline DB press", "Cable fly"]) {
      await tap("Add exercise");
      await tap(name);
    }
    await tap("Done");
    await snap("today");
    await tap("Start workout");
    await p.getByLabel("Set 1 weight").fill("185");
    await p.getByLabel("Set 1 reps").fill("9");
    await snap("log");
    for (const [width, height] of [
      [375, 667],
      [430, 932],
    ]) {
      await p.setViewportSize({ width, height });
      await snap("log-" + width);
      const done = await p
        .getByLabel("Log set 1", { exact: true })
        .boundingBox();
      assert.ok(done && done.x + done.width <= width && done.width >= 43);
    }
    await p.setViewportSize({ width: 393, height: 852 });
    await tap("Complete set 1");
    await snap("picker");
    await tap("Mini Golf");
    await snap("golf");
    await p.mouse.move(155, 450);
    await p.mouse.down();
    await p.mouse.move(155, 540, { steps: 10 });
    await p.mouse.up();
    await snap("putt");
    await check(/1 STROKES|HOLE 2/);
    await tap("Games");
    for (const [title, action] of [
      ["Tournament", "Card  0"],
      ["Basketball Flick", "swipe"],
      ["Tower Stack", "stack"],
      ["Number Sequence", "number"],
      ["Muscle Anatomy", "body"],
      ["Fitness Trivia", "Two"],
      ["Guess the Calories", "food"],
      ["Letter Lift", "letters"],
    ]) {
      await tap(title);
      await p.waitForTimeout(400);
      switch (action) {
        case "swipe":
          await p.mouse.move(122, 505);
          await p.mouse.down();
          await p.mouse.move(150, 375, { steps: 5 });
          await p.mouse.up();
          break;
        case "stack":
          await p.getByLabel("Drop block").click();
          break;
        case "body":
          await p.mouse.click(158, 332);
          await check(/Correct · Biceps/);
          break;
        case "food":
          await p.getByLabel("Calorie estimate").fill("110");
          await tap("Check estimate");
          break;
        case "number":
          await tap("9");
          break;
        case "letters":
          for (const x of "SQUAT") await tap(x);
          await tap("Enter");
          break;
        default:
          await tap(action);
      }
      await snap(title.replaceAll(" ", ""));
      await tap("Games");
    }
    await tap("Mini Golf");
    await p.getByLabel("Expand music").click();
    await snap("music");
    await p.evaluate(() => (window.off = 150000));
    await snap("ready");
    await check("Ready for set 2");
    await p.getByText(/\+30s/).click();
    await snap("extended");
    await p.evaluate(() => (window.off = 181000));
    await snap("return");
    await check("Ready for set 2");
    assert.equal(await p.getByText(/\+30s/).count(), 0);
    await p.getByLabel("Set 2 weight").fill("185");
    await p.getByLabel("Set 2 reps").fill("8");
    await tap("Complete set 2");
    await tap("End rest");
    await tap("Finish");
    await tap("Save workout");
    await snap("summary");
    await p.reload({ waitUntil: "networkidle" });
    await tap("Progress");
    await snap("history");
    await check("Upper push");
    await tap("Today");
    await tap("Start workout");
    await check("185 × 9");
    await p.reload({ waitUntil: "networkidle" });
    await check("185 × 8");
    await snap("previous");
    await p.getByLabel("Set 1 reps").fill("10");
    await tap("Complete set 1");
    await check(/\+1 rep at 185 lb/);
    await tap("End rest");
    await p.getByLabel("Edit set 1").click();
    await p.getByLabel("Set 1 reps").fill("11");
    await tap("Save edit");
    await check("+2 reps at 185 lb");
    await tap("Finish");
    await tap("Save workout");
    await tap("Done");
    await p.getByLabel("Settings").click();
    await tap("kg");
    await tap("Done");
    await tap("Progress");
    await tap("Bench press");
    await check(/83.91 kg × 11/);
    await snap("chart");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
