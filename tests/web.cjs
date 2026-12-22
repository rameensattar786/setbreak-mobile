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
    await tap("Set up later");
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
    assert.equal(await p.getByText(/Tournament|Muscle Anatomy/).count(), 0);
    for (const game of [
      "Basketball Flick",
      "Guess the Calories",
      "Letter Lift",
    ]) {
      const entry = p.getByRole("button", { name: new RegExp("^" + game) });
      assert.equal(await entry.locator("svg").count(), 1, game);
    }
    await tap("Mini Golf");
    await snap("golf");
    assert.equal(await p.getByTestId("plate-bumper").count(), 1);
    assert.equal(await p.getByTestId("plate-bumper").textContent(), "25LB");
    await p.mouse.move(155, 450);
    await p.mouse.down();
    await p.mouse.move(155, 540, { steps: 10 });
    await p.mouse.up();
    await snap("putt");
    await check(/1 STROKE|HOLE 02/);
    await tap("Choose hole");
    await tap("07");
    await check("Twin Gates");
    // An invisible rectangle used to bounce shots on hole 7. Check the
    // actual SVG coordinates and follow a touch putt through the opening.
    for (const [index, expected] of [
      [46, 139, 126, 169, 9],
      [214, 169, 294, 139, 9],
    ].entries()) {
      const rail = p.getByTestId("rail-" + index);
      for (const side of [0, 1]) {
        const end = p.getByTestId("rail-" + index + "-head-" + side);
        const [x1, y1, x2, y2, width] = await end.evaluate((el) =>
          ["x1", "y1", "x2", "y2", "stroke-width"].map((key) =>
            Number(el.getAttribute(key)),
          ),
        );
        assert.equal(width, 16);
        assert.ok(Math.abs(Math.hypot(x2 - x1, y2 - y1) - 16) < 0.001);
        assert.equal((x1 + x2) / 2, expected[2 * side]);
        assert.equal((y1 + y2) / 2, expected[2 * side + 1]);
      }
      assert.ok(await rail.isVisible());
      assert.deepEqual(
        await rail.evaluate((el) =>
          ["x1", "y1", "x2", "y2", "stroke-width"].map((key) =>
            Number(el.getAttribute(key)),
          ),
        ),
        expected,
      );
    }
    const board = await p.getByTestId("golf-board").boundingBox();
    const touch = await p.context().newCDPSession(p);
    const point = (y) => [
      { x: board.x + board.width / 2, y: board.y + (board.width * y) / 340 },
    ];
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: point(160),
    });
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: point(233),
    });
    await check("61%");
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await check("Warp Bay");
    await check("Hole in one!");
    await tap("Choose hole");
    await check("Scorecard");
    await check(/1 \/ 18 PLAYED/);
    await p
      .getByLabel("Play hole 7, Twin Gates, best 1, this workout 1")
      .waitFor();
    await snap("golf-card");
    await tap("03");
    await check("Power Clean");
    const rotor = p.getByTestId("rotating-bar");
    assert.deepEqual(
      await p.getByTestId("plate-bumper").allTextContents(),
      Array(4).fill("25LB"),
    );
    const firstAngle = await rotor.getAttribute("x1");
    await p.waitForTimeout(250);
    assert.notEqual(await rotor.getAttribute("x1"), firstAngle);
    await tap("Choose hole");
    await tap("09");
    await check("Drop Set");
    assert.equal(await p.getByTestId("plate-bumper").textContent(), "15LB");
    await tap("Choose hole");
    await tap("14");
    await check("Ice Bridge");
    assert.deepEqual(await p.getByTestId("plate-bumper").allTextContents(), [
      "45LB",
      "45LB",
    ]);
    await tap("Games");
    for (const [title, action] of [
      ["Basketball Flick", "swipe"],
      ["Plate Stack", "stack"],
      ["Repdoku", "repdoku"],
      ["Fitness Trivia", "trivia"],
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
          await p.getByLabel("Drop plate").click();
          break;
        case "repdoku":
          await p.getByTestId("rep-22").click();
          await check("1 / 5");
          break;
        case "trivia":
          await p.getByTestId("answer-0").click();
          await check("Next question");
          break;
        case "food":
          await p.getByLabel("Calorie estimate").fill("110");
          await tap("Check estimate");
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
