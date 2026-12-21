const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const base = process.env.TEST_URL || "http://localhost:8081";
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    timezoneId: "America/Los_Angeles",
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.setDefaultTimeout(9500);
  const text = (t) => page.getByText(t, { exact: true }).first();
  const tap = async (t) => text(t).tap();
  const check = async (t) => text(t).waitFor();
  const byLabel = (t) => page.getByLabel(t, { exact: true });
  const snap = async (name) => {
    await page.waitForTimeout(400);
    await page.screenshot({ path: ".tmp/streak-" + name + ".png" });
  };
  const user = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("setbreak.v1")));
  const advance = async (n) => {
    await page.clock.fastForward(n * 86400000);
    await page.waitForTimeout(250);
  };
  async function complete(first = false, otherDay = false) {
    await tap("Start workout");
    if (otherDay) await tap("Start and reset streak");
    if (first) {
      await byLabel("Set 1 weight").fill("80");
      await byLabel("Set 1 reps").fill("8");
    }
    await tap("Complete set 1");
    await tap("End rest");
    await tap("Finish");
    await tap("Save workout");
    await check("Workout saved");
  }
  const settings = async () => byLabel("Settings").tap();
  try {
    await page.clock.install({ time: new Date("2026-07-06T18:00:00Z") });
    await page.goto(base, { waitUntil: "networkidle", timeout: 90000 });
    await tap("Set up later");
    await check("0 days");
    await tap("Plan workout");
    await byLabel("Workout name").fill("Push");
    await tap("Add exercise");
    await tap("Bench press");
    await tap("Copy to another day");
    await tap("Wednesday");
    await tap("Copy to another day");
    await tap("Friday");
    await tap("Done");
    await byLabel("Monday").tap();
    await complete(true);
    await check("1 day");
    await check("Your next training day is Wednesday.");
    await snap("summary");
    await tap("Done");
    await complete();
    await check("1 day");
    await tap("Done");
    await snap("today");
    await advance(1);
    await check("Rest day. Your streak is safe.");
    await check("1 day");
    await snap("rest");
    await advance(1);
    await check("Finish a workout today to keep it going.");
    await complete();
    await check("2 days");
    await tap("Done");
    await page.reload({ waitUntil: "networkidle" });
    await check("2 days");
    const color = (i) =>
      page
        .getByTestId("weekday-" + i)
        .evaluate((e) => getComputedStyle(e).backgroundColor);
    const current = await color(2);
    await byLabel("Friday").tap();
    assert.equal(await color(2), current);
    assert.notEqual(await color(4), current);
    assert.notEqual(await color(4), await color(1));
    await snap("other-day");
    await tap("Start workout");
    await check("Wrong workout day");
    await snap("warning");
    await tap("Cancel");
    await check("2 days");
    assert.ok(!(await user()).active && !(await user()).streakResetAt);
    await advance(2);
    assert.equal(await color(4), current);
    await check("2 days");
    await advance(1);
    await check("0 days");
    await check("You missed Friday. Save a workout to start again.");
    await snap("missed");
    await byLabel("Friday").tap();
    await complete(false, true);
    await check("1 day");
    await tap("Done");
    await settings();
    await tap("kg");
    await tap("Reset everything");
    await snap("reset");
    await tap("Cancel");
    assert.equal((await user()).settings.unit, "kg");
    assert.equal((await user()).history.length, 4);
    await tap("Done");
    await tap("Start workout");
    await tap("Start and reset streak");
    await tap("Complete set 1");
    await tap("Mini Golf");
    await tap("Workout log");
    await byLabel("Minimize workout").tap();
    await check("0 days");
    await settings();
    await tap("Reset everything");
    await check("Your active workout and its timer will also be removed.");
    await snap("active");
    const old = await user();
    assert.ok(old.active && old.rest && old.games["Mini Golf"]);
    const demo = await context.newPage();
    await demo.goto(new URL("/?session=demo", base).href, {
      waitUntil: "networkidle",
    });
    await demo.getByLabel("Minimize workout").tap();
    await demo.getByLabel("Settings", { exact: true }).tap();
    await demo.getByText("Reset everything", { exact: true }).tap();
    await demo.getByText("Only this demo will be cleared.").waitFor();
    await demo.getByText("Erase all data", { exact: true }).tap();
    await demo.getByText("Choose a split", { exact: true }).waitFor();
    await demo.reload({ waitUntil: "networkidle" });
    await demo.getByText("Choose a split", { exact: true }).waitFor();
    assert.equal((await user()).history.length, 4);
    await demo.close();
    const other = await context.newPage();
    await other.goto(base, { waitUntil: "networkidle" });
    await other.getByLabel("Minimize workout").waitFor();
    await page.bringToFront();
    await tap("Erase all data");
    await check("Choose a split");
    await other.getByText("Choose a split", { exact: true }).waitFor();
    await other.close();
    await page.reload({ waitUntil: "networkidle" });
    await check("Choose a split");
    await tap("Set up later");
    await check("0 days");
    await check("Plan workout");
    const clean = await user();
    if (clean) {
      assert.ok(!clean.active && !clean.rest);
      assert.equal(clean.history.length, 0);
      assert.equal(clean.settings.unit, "lb");
      assert.deepEqual(clean.games, {});
      assert.ok(clean.plan.every((d) => !d.training && d.lifts.length === 0));
    }
    await tap("Progress");
    await check("Your saved workouts and lifting trends will appear here.");
    assert.deepEqual(errors, []);
    console.log(
      "Streak, midnight, rest days, missed days, reset confirmation, active reset, tab sync and demo isolation passed",
    );
  } catch (err) {
    await snap("error");
    console.log((await page.locator("body").innerText()).slice(0, 550), errors);
    throw err;
  } finally {
    await browser.close();
  }
})();
