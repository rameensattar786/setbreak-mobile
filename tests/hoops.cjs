const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await b.newPage({
      viewport: { width: 393, height: 852 },
      isMobile: true,
      hasTouch: true,
    });
    p.setDefaultTimeout(7000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 300));
    });
    const tap = (t) => p.getByText(t, { exact: true }).first().tap();
    const demo = () =>
      p.evaluate(() => JSON.parse(sessionStorage.getItem("setbreak.demo.v1")));
    const state = async () => (await demo()).games["Basketball Flick"].court;
    const snap = async (name) => {
      await p.screenshot({ path: ".tmp/flick-" + name + ".png" });
      assert.deepEqual(errors, []);
    };
    await p.clock.install();
    await p.goto(
      new URL("/?session=demo", process.env.TEST_URL || "http://localhost:8081")
        .href,
      { waitUntil: "networkidle" },
    );
    await tap("Complete set 1");
    await tap("Basketball Flick");
    await p.waitForTimeout(580);
    await p.clock.pauseAt(new Date(await p.evaluate(() => Date.now() + 1200)));
    await snap("ready");
    const area = p.getByTestId("court");
    async function checkScoreboard(score, streak) {
      const panel = await p.getByTestId("scoreboard").boundingBox();
      const hoop = await p.getByTestId("backboard").boundingBox();
      assert.ok(
        hoop.y - panel.y - panel.height > 6,
        "scoreboard crowds backboard",
      );
      await p
        .getByLabel("Score " + score + ", streak " + streak, { exact: true })
        .waitFor();
      for (const id of ["court-score", "court-streak"]) {
        const digits = await p
          .getByTestId(id)
          .locator("path")
          .evaluateAll((paths) =>
            paths.map((p) => {
              const { left, right } = p.getBoundingClientRect();
              return { left, right };
            }),
          );
        assert.ok(digits.length >= 2);
        for (let i = 1; i < digits.length; i++)
          assert.ok(
            digits[i - 1].right < digits[i].left,
            id + " digits overlap",
          );
      }
    }
    await checkScoreboard(0, 0);
    const box = await area.boundingBox();
    const start = [
      box.x + box.width / 2,
      box.y + box.height - (83 * box.width) / 340,
    ];
    await p.mouse.move(...start);
    await p.mouse.down();
    await p.mouse.move(start[0], start[1] - 145, { steps: 6 });
    await p.clock.runFor(160);
    await snap("aim");
    await p.mouse.up();
    await p.clock.runFor(240);
    await snap("lift");
    await p.clock.runFor(325);
    await snap("peak");
    await p.clock.runFor(575);
    await snap("make");
    await p.clock.runFor(1080);
    await snap("after");

    assert.equal((await state()).points, 3);
    await checkScoreboard(3, 1);
    const deadline = (await demo()).rest.end;
    const cdp = await p.context().newCDPSession(p);
    const touch = (type, x, y) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      });
    async function shoot() {
      const rect = await area.boundingBox();
      const scale = rect.width / 340;
      const x = rect.x + rect.width / 2 + (await state()).x * 360 * scale,
        y = rect.y + rect.height - 83 * scale;
      const fraction = (136 * scale) / (y - rect.y - rect.height * 0.347);
      const delta = (rect.x + rect.width / 2 - x) * fraction;
      await touch("touchStart", x, y);
      for (let i = 1; i <= 6; i++) {
        await touch(
          "touchMove",
          x + (delta * i) / 6,
          y - (136 * scale * i) / 6,
        );
        await p.clock.runFor(27);
      }
      await touch("touchEnd");
    }
    async function press(locator) {
      const rect = await locator.boundingBox();
      await p.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
    }
    await shoot();
    await p.clock.runFor(420);
    assert.ok((await state()).z > 0);
    await press(p.getByText("Games", { exact: true }));
    await p.clock.runFor(1650);
    const frozen = await state();
    assert.ok(frozen.z > 0 && frozen.points === 3);
    await press(p.getByText("Resume Basketball Flick", { exact: true }));
    await p.clock.runFor(1990);
    assert.equal((await state()).points, 7);
    assert.equal((await state()).streak, 2);
    await checkScoreboard(7, 2);
    await press(p.getByLabel("Retry", { exact: true }));
    await p.clock.runFor(100);
    assert.equal((await state()).points, 0);
    assert.equal((await demo()).best["Basketball Flick"], 7);
    for (const [width, height] of [
      [320, 568],
      [375, 667],
      [430, 932],
      [1180, 860],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(200);
      await p.clock.runFor(380);
      const bounds = await area.boundingBox();
      await snap("width-" + width);
      const saved = await state();
      await checkScoreboard(saved.points, saved.streak);
      assert.ok(
        bounds.y + bounds.height <= height,
        JSON.stringify({ width, height, bounds }),
      );
      await shoot();
      await p.clock.runFor(2400);
      assert.equal((await state()).points >= 3, true);
      assert.equal((await state()).attempts, (await state()).made);
    }
    assert.equal((await demo()).rest.end, deadline);
    await shoot();
    await p.clock.runFor(395);
    const before = await state();
    assert.ok(before.vz > 0);
    await p.clock.fastForward(
      deadline - (await p.evaluate(() => Date.now())) + 50,
    );
    await p.clock.runFor(520);
    assert.equal(await area.count(), 0);
    assert.equal((await state()).points, before.points);
    assert.ok((await state()).vz > 0);
    await press(p.getByText(/\+30s/).first());
    await p.clock.runFor(400);
    if (!(await area.count()))
      await press(p.getByText("Resume Basketball Flick", { exact: true }));
    await p.clock.runFor(2250);
    assert.equal((await state()).made, before.made + 1);
    assert.deepEqual(errors, []);
    console.log(
      "Forward shooting, touch and mouse, angle, streak, retry, screen sizes and mid-shot game switch, expiry and extension passed.",
    );
  } finally {
    await b.close();
  }
})();
