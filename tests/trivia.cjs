const { chromium, webkit } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const wk = process.env.TEST_BROWSER === "webkit";
  const browser = wk
    ? await webkit.launch({
        executablePath: process.env.WEBKIT_BIN,
        headless: true,
      })
    : await chromium.launch({ channel: "chrome", headless: true });
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(6500);
  const txt = (t) => p.getByText(t, { exact: true }).first();
  const tap = (t) => txt(t).tap();
  const state = () =>
    p.evaluate(() => JSON.parse(sessionStorage.getItem("setbreak.demo.v1")));
  const game = async () => (await state()).games["Fitness Trivia"];
  const prompt = p.getByTestId("trivia-prompt");
  const snap = async (name) => {
    await p.waitForTimeout(420);
    await p.screenshot({
      path: ".tmp/trivia-" + name + (wk ? "-wk" : "") + ".png",
    });
  };
  const fits = async () => {
    const log = await p
      .getByRole("button", { name: "Workout log", exact: true })
      .boundingBox();
    const end = await p
      .getByRole("button", { name: "End rest", exact: true })
      .boundingBox();
    const { width, height } = p.viewportSize();
    assert.ok(
      log.y + log.height <= height + 1 && end.y >= 0,
      width + "x" + height + " bottom = " + (log.y + log.height),
    );
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
  };
  const choose = async (choice) => {
    const { order } = (await game()).trivia;
    await p.getByTestId("answer-" + order.indexOf(choice)).tap();
    await p.getByTestId("trivia-feedback").waitFor();
  };
  try {
    await p.goto(
      new URL("/?session=demo", process.env.TEST_URL || "http://localhost:8081")
        .href,
      { waitUntil: "networkidle", timeout: 60000 },
    );
    await tap("Complete set 1");
    const deadline = (await state()).rest.end;
    assert.equal(await p.getByText("Muscle Anatomy").count(), 0);
    await tap("Fitness Trivia");
    await prompt.waitFor();
    const initial = await game();
    const count = initial.trivia.deck.length;
    assert.ok(count >= 150);
    await snap("opening");
    await fits();
    await choose(0);
    await snap("correct");
    await fits();
    assert.equal((await game()).score, 1);
    await tap("Next question");
    const current = await prompt.innerText();
    const saved = await game();
    await tap("Games");
    await tap("Resume Fitness Trivia");
    await p.reload({ waitUntil: "networkidle" });
    assert.equal(await prompt.innerText(), current);
    assert.deepEqual(await game(), saved);
    await choose(2);
    await snap("wrong");
    assert.equal((await game()).score, 1);
    await p.reload({ waitUntil: "networkidle" });
    await txt("Next question").waitFor();
    assert.equal((await game()).trivia.picked, 2);
    await tap("Next question");
    // Exercise longer copy and the last card without playing a whole deck in a single rest.
    await p.addInitScript(() => {
      const key = "setbreak.demo.v1";
      const s = JSON.parse(sessionStorage.getItem(key));
      const t = s.games["Fitness Trivia"].trivia;
      const i = t.deck.indexOf("talk");
      t.at = t.deck.length - 1;
      [t.deck[i], t.deck[t.at]] = [t.deck[t.at], t.deck[i]];
      sessionStorage.setItem(key, JSON.stringify(s));
    });
    for (const [width, height] of [
      [320, 568],
      [375, 667],
      [390, 844],
      [430, 932],
    ]) {
      await p.setViewportSize({ width, height });
      await p.reload({ waitUntil: "networkidle" });
      await prompt.waitFor();
      assert.match(await prompt.innerText(), /talk test/);
      await snap("question-" + width);
      await fits();
      await choose(1);
      await snap("result-" + width);
      await fits();
      await tap("Shuffle all questions");
      const t = (await game()).trivia;
      assert.equal(t.at, 0);
      assert.notEqual(t.deck[0], "talk");
    }
    assert.equal((await state()).rest.end, deadline);
    assert.deepEqual(errors, []);
    console.log(
      wk ? "WebKit" : "Chrome",
      "trivia scoring, resume, reload, deck completion and 4 phone sizes passed",
    );
  } catch (e) {
    await snap("error");
    console.error(errors, (await p.locator("body").innerText()).slice(0, 450));
    throw e;
  } finally {
    await browser.close();
  }
})();
