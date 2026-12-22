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
            "Letter Lift"
          ],
      );
    const snap = async (name) => {
      await p.waitForTimeout(340);
      await p.screenshot({
        path: ".tmp/word-" + name + (wk ? "-wk" : "") + ".png",
      });
    };
    await p.goto(
      new URL("/?session=demo", process.env.TEST_URL || "http://localhost:8081")
        .href,
      { waitUntil: "networkidle" },
    );
    await tap("Complete set 1");
    await tap("Letter Lift");
    await snap("start");
    const initial = (await demo()).wordsLeft;
    assert.equal(new Set(initial).size, 1000);
    const [first, second] = initial;
    const misses = [
      "STEEL",
      "TRAIN",
      "BENCH",
      "CABLE",
      "LEVEL",
      "PLANK",
      "WATER",
      "GRAPE",
    ]
      .filter((word) => word !== first && word !== second)
      .slice(0, 6);
    await key("Enter");
    assert.equal((await demo()).q.guesses.length, 0);
    await key("A");
    await key("Delete");
    for (const k of misses[0]) await key(k);
    await key("Enter");
    await p.keyboard.type(misses[1]);
    await p.keyboard.press("Enter");
    await snap("guesses");
    assert.deepEqual((await demo()).q.guesses, misses.slice(0, 2));
    await key("Reveal first letter for one point");
    await p.keyboard.type(first.slice(0, 3));
    await tap("Games");
    await tap("Resume Letter Lift");
    await p.reload({ waitUntil: "networkidle" });
    await p.getByText("Starts with " + first[0], { exact: true }).waitFor();
    assert.deepEqual((await demo()).wordsLeft, initial);
    await p.setViewportSize({ width: 375, height: 667 });
    await snap("small");
    assert.equal((await demo()).q.input, first.slice(0, 3));
    for (const k of first.slice(3)) await key(k);
    await key("Enter");
    await snap("win");
    assert.equal((await demo()).score, 4);
    await tap("Next round");
    assert.equal((await demo()).q.round, 1);
    assert.deepEqual((await demo()).wordsLeft, initial.slice(1));
    await p.setViewportSize({ width: 320, height: 568 });
    await p.keyboard.type("ZZZZZ");
    await p.keyboard.press("Enter");
    await snap("invalid");
    const checkFit = async () => {
      const log = await p
        .getByRole("button", { name: "Workout log", exact: true })
        .boundingBox();
      assert.ok(log.y + log.height <= 568);
    };
    await checkFit();
    assert.equal((await demo()).q.guesses.length, 0);
    for (let i = 0; i < 5; i++) await p.keyboard.press("Backspace");
    for (const word of misses) {
      await p.keyboard.type(word);
      await p.keyboard.press("Enter");
    }
    assert.equal((await demo()).q.guesses.length, 6);
    await p.getByText("The word was " + second + ".").waitFor();
    assert.equal((await demo()).score, 4);
    await tap("Next round");
    assert.deepEqual((await demo()).wordsLeft, initial.slice(2));
    // Exercise the last card without fitting 1,000 puzzles into one rest.
    await p.addInitScript(() => {
      const key = "setbreak.demo.v1";
      const s = JSON.parse(sessionStorage.getItem(key));
      const play = s.games["Letter Lift"];
      play.wordsLeft = play.wordsLeft.slice(-1);
      play.q.round = 999;
      play.score = 4999;
      sessionStorage.setItem(key, JSON.stringify(s));
    });
    await p.reload({ waitUntil: "networkidle" });
    await p.getByText("1000/1000 · 4999 PTS", { exact: true }).waitFor();
    await snap("last");
    await checkFit();
    await p.keyboard.type(initial.at(-1));
    await p.keyboard.press("Enter");
    await tap("Shuffle all words");
    const next = (await demo()).wordsLeft;
    assert.equal(new Set(next).size, 1000);
    assert.notEqual(next[0], initial.at(-1));
    assert.deepEqual(errors, []);
    console.log(
      "Letter Lift passed keyboard, hint, resumption, scoring and next round.",
    );
  } finally {
    await b.close();
  }
})();
