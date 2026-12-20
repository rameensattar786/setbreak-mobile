const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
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
      await p.screenshot({ path: ".tmp/word-" + name + ".png" });
    };
    await p.goto(
      new URL("/?session=demo", process.env.TEST_URL || "http://localhost:8081")
        .href,
      { waitUntil: "networkidle" },
    );
    await tap("Complete set 1");
    await tap("Letter Lift");
    await snap("start");
    await key("Enter");
    assert.equal((await demo()).q.guesses.length, 0);
    await key("A");
    await key("Delete");
    for (const k of "STEEL") await key(k);
    await key("Enter");
    await p.keyboard.type("TRAIN");
    await p.keyboard.press("Enter");
    await snap("guesses");
    assert.deepEqual((await demo()).q.guesses, ["STEEL", "TRAIN"]);
    await key("Reveal first letter for one point");
    await p.keyboard.type("SQU");
    await tap("Games");
    await tap("Resume Letter Lift");
    await p.setViewportSize({ width: 375, height: 667 });
    await snap("small");
    assert.equal((await demo()).q.input, "SQU");
    await key("A");
    await key("T");
    await key("Enter");
    await snap("win");
    assert.equal((await demo()).score, 4);
    await tap("Next round");
    assert.equal((await demo()).q.round, 1);
    await p.setViewportSize({ width: 320, height: 568 });
    await p.keyboard.type("ZZZZZ");
    await p.keyboard.press("Enter");
    await snap("invalid");
    const log = await p
      .getByRole("button", { name: "Workout log", exact: true })
      .boundingBox();
    assert.ok(log.y + log.height <= 568);
    assert.equal((await demo()).q.guesses.length, 0);
    for (let i = 0; i < 5; i++) await p.keyboard.press("Backspace");
    for (const word of ["STEEL", "TRAIN", "BENCH", "CABLE", "LEVEL", "PLANK"]) {
      await p.keyboard.type(word);
      await p.keyboard.press("Enter");
    }
    assert.equal((await demo()).q.guesses.length, 6);
    await p.getByText("The word was LEMON.").waitFor();
    assert.equal((await demo()).score, 4);
    assert.deepEqual(errors, []);
    console.log(
      "Letter Lift passed keyboard, hint, resumption, scoring and next round.",
    );
  } finally {
    await b.close();
  }
})();
