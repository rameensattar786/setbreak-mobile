const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await browser.newPage({
      viewport: { width: 393, height: 852 },
      hasTouch: true,
      isMobile: true,
    });
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.setDefaultTimeout(6500);
    const text = (t) => p.getByText(t, { exact: true }).first();
    const label = (t) => p.getByLabel(t, { exact: true });
    const demo = () =>
      p.evaluate(() => JSON.parse(sessionStorage.getItem("setbreak.demo.v1")));
    const stack = async () => (await demo()).games["Plate Stack"].stack;
    const snap = async (name) => {
      await p.screenshot({ path: ".tmp/stack-" + name + ".png" });
      assert.deepEqual(errors, []);
    };
    // Real touch events with a controlled animation clock. Aim using the rendered
    // moving group's translation, including on the opposite diagonal.
    const moving = p.getByTestId("stack-moving");
    const shift = () =>
      moving.evaluate((el) => el.transform.baseVal.getItem(0).matrix.e);
    const tap = async (control) => {
      const box = await control.boundingBox();
      assert.ok(box);
      await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    };
    const drop = () => tap(label("Drop plate"));
    const now = Date.now();
    await p.clock.install({ time: new Date(now) });
    await p.goto(
      new URL("/?session=demo", process.env.TEST_URL || "http://localhost:8081")
        .href,
      { waitUntil: "networkidle", timeout: 90000 },
    );
    await text("Complete set 1").tap();
    await text("Plate Stack").waitFor();
    const end = (await demo()).rest.end;
    await p.clock.pauseAt(
      new Date((await p.evaluate(() => Date.now())) + 1000),
    );
    await tap(text("Plate Stack"));
    await moving.waitFor();
    await p.clock.runFor(540);
    await snap("sunset");
    await p.getByTestId("stack-gym").waitFor();
    const plate = p.getByTestId("moving-plate");
    const target = p.getByTestId("target-plate");
    await plate.waitFor();
    await target.waitFor();
    const checkWeight = async (lb) => {
      assert.equal(await plate.textContent(), lb + "LB");
      assert.equal(await target.textContent(), lb + "LB");
    };
    await checkWeight(45);
    const initial = await shift();
    assert.ok(initial < 0);
    await drop();
    const first = await stack();
    assert.equal(first.level, 1);
    await checkWeight(25);
    assert.ok(
      Math.abs(first.blocks[1].w - (100 - Math.abs(initial) / 0.92)) < 0.01,
    );
    await p.clock.runFor(175);
    await p.getByTestId("stack-offcut").waitFor();
    await snap("cut");
    const before = await shift();
    await tap(label("Pause game"));
    await p.clock.runFor(1170);
    assert.equal(await shift(), before);
    await snap("pause");
    await tap(text("Resume"));
    for (let level = 1; level < 16; level++) {
      let dx = await shift();
      assert.ok(level % 2 ? dx > 0 : dx < 0);
      const speed = 106 + level * 5.5;
      await p.clock.runFor(Math.round((Math.abs(dx) / (0.92 * speed)) * 1000));
      dx = await shift();
      assert.ok(Math.abs(dx) < 4.6, "expected a perfect drop, offset " + dx);
      await drop();
      await p.clock.runFor(195);
      const result = await stack();
      assert.equal(result.level, level + 1);
      assert.equal(result.combo, level);
      if (level === 3) {
        assert.ok(result.blocks.at(-1).w > first.blocks[1].w);
        await checkWeight(35);
        await snap("bonus");
      }
      if (level === 7) {
        await p.clock.runFor(470);
        await snap("night");
      }
    }
    await p.clock.runFor(735);
    await snap("daybreak");
    const high = await stack();
    assert.equal(high.points, 46);
    await checkWeight(45);
    await tap(text("Games"));
    await p.clock.runFor(560);
    await tap(text("Resume Plate Stack"));
    await p.clock.runFor(650);
    assert.equal((await stack()).points, high.points);
    await tap(label("Pause game"));
    await p.clock.runFor(570);
    await tap(text("Restart"));
    await p.clock.runFor(250);
    assert.equal((await stack()).level, 0);
    await drop();
    await p.clock.runFor(230);
    await checkWeight(15);
    await drop();
    await p.clock.runFor(320);
    await checkWeight(2.5);
    await snap("small-plates");
    await drop();
    await p.clock.runFor(1050);
    assert.ok((await stack()).over);
    await snap("end");
    await tap(text("Play again"));
    await p.clock.runFor(400);
    assert.equal((await stack()).points, 0);
    assert.equal((await demo()).best["Plate Stack"], high.points);
    assert.equal((await demo()).rest.end, end);
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.clock.runFor(120);
    await drop();
    await p.clock.runFor(160);
    assert.equal((await stack()).level, 1);
    assert.equal(await p.getByTestId("stack-offcut").count(), 0);
    await tap(label("Pause game"));
    await p.clock.runFor(300);
    await tap(text("Restart"));
    await p.clock.runFor(320);
    for (const [width, height] of [
      [320, 568],
      [375, 667],
      [430, 932],
      [1190, 930],
    ]) {
      await p.setViewportSize({ width, height });
      await p.clock.runFor(320);
      await snap("width-" + width);
      const box = await label("Drop plate").boundingBox();
      assert.ok(
        box.x >= 0 &&
          box.x + box.width <= width &&
          box.y + box.height <= height,
      );
    }
    await p.clock.fastForward(151000);
    await p.clock.runFor(480);
    assert.equal(await label("Drop plate").count(), 0);
    assert.equal((await stack()).points, 0);
    assert.deepEqual(errors, []);
    console.log(
      "Plate Stack passed touch alignment, cuts, perfect streak, all skies, pause, switch, retry, reduced motion, screen sizes and rest expiry.",
    );
  } finally {
    await browser.close();
  }
})();
