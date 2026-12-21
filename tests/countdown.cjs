const { chromium, webkit } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const safari = process.env.TEST_BROWSER === "webkit";
  const browser = safari
    ? await webkit.launch({ executablePath: process.env.WEBKIT_BIN })
    : await chromium.launch({ channel: "chrome" });
  try {
    for (const mobile of [false, true]) {
      const p = await browser.newPage({
        reducedMotion: "no-preference",
        viewport: mobile
          ? { width: 390, height: 844 }
          : { width: 1440, height: 900 },
        hasTouch: mobile,
        isMobile: mobile,
      });
      const errors = [];
      p.setDefaultTimeout(8500);
      p.on("pageerror", (e) => errors.push(e.message));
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
      const tap = (t) => p.getByText(t, { exact: true }).first().click();
      await tap("Complete set 1");
      await tap("Mini Golf");
      await p.getByTestId("golf-board").waitFor();
      await p.evaluate(() => {
        window.offset =
          JSON.parse(sessionStorage.getItem("setbreak.demo.v1")).rest.end -
          Date.now() -
          5600;
      });
      await p.getByTestId("rest-countdown").waitFor();
      const result = await p.evaluate(
        () =>
          new Promise((resolve) => {
            const frames = [],
              digits = [];
            const start = performance.now();
            function sample(now) {
              const digit = document.querySelector(
                '[data-testid="rest-countdown"]',
              );
              if (!digit || now - start > 6000) {
                const diffs = frames.slice(1).map((x, i) => x - frames[i]);
                resolve({
                  frames: frames.length,
                  steps: new Set(frames).size,
                  backwards: diffs.filter((x) => x < -0.2).length,
                  largestJump: Math.max(...diffs).toFixed(2),
                  digits,
                  elapsed: Math.round(now - start),
                });
                return;
              }
              const ring = document.querySelector(
                '[data-testid="countdown-dial"] circle:last-of-type',
              );
              if (!ring) {
                resolve({ error: "Missing ring" });
                return;
              }
              frames.push(parseFloat(getComputedStyle(ring).strokeDashoffset));
              if (digits.at(-1) !== digit.textContent)
                digits.push(digit.textContent);
              requestAnimationFrame(sample);
            }
            requestAnimationFrame(sample);
          }),
      );
      console.log(mobile ? "Phone" : "Desktop", result);
      assert.deepEqual(errors, []);
      assert.deepEqual(result.digits, ["5", "4", "3", "2", "1"]);
      assert.equal(result.backwards, 0);
      // The old interval updated only 31 times, even on a fast display.
      assert.ok(
        result.steps > result.frames / 2 && result.steps > 40,
        "The countdown should follow the display refresh",
      );
      await p.getByText("Ready for set 2", { exact: true }).waitFor();
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
