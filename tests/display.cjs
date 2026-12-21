const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const base = process.env.TEST_URL || "http://localhost:8081";
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const mobile of [false, true]) {
      const viewport = mobile
        ? { width: 390, height: 844 }
        : { width: 1280, height: 760 };
      const page = await browser.newPage({
        viewport,
        hasTouch: mobile,
        isMobile: mobile,
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        if (r.status() >= 400 && r.url().startsWith(base))
          errors.push(r.status() + " " + r.url());
      });
      page.setDefaultTimeout(15000);
      const byText = (t) => page.getByText(t, { exact: true }).first();
      const click = async (t) => (mobile ? byText(t).tap() : byText(t).click());
      const snap = async (name) => {
        await page.waitForTimeout(450);
        await page.screenshot({ path: ".tmp/" + name + ".png" });
      };
      const layout = async (framed) => {
        const size = page.viewportSize();
        await page
          .locator("#camera")
          .waitFor({ state: framed ? "visible" : "hidden" });
        await page.waitForFunction(
          ({ framed, width, height }) => {
            const d = document.getElementById("device").getBoundingClientRect();
            return (
              Math.abs(
                d.width -
                  (framed ? 415 * Math.min(1, (height - 44) / 874) : width),
              ) < 1
            );
          },
          { framed, ...size },
        );
        const device = await page.locator("#device").boundingBox();
        assert.equal(await page.locator("#camera").isVisible(), framed);
        assert.ok(Math.abs(device.x * 2 + device.width - size.width) < 2);
        assert.ok(Math.abs(device.y * 2 + device.height - size.height) < 2);
        assert.ok(device.y >= 0 && device.x >= 0);
        if (!framed) assert.equal(device.width, size.width);
        else assert.ok(device.width <= 416 && device.width > 280);
      };
      try {
        await page.goto(base, { waitUntil: "networkidle", timeout: 90000 });
        await byText("Choose a split").waitFor();
        await layout(!mobile);
        await snap(mobile ? "site-phone" : "site-desktop");
        await page.goto(new URL("/?session=demo", base).href, {
          waitUntil: "networkidle",
        });
        await click("Complete set 1");
        await click("Mini Golf");
        await click("Choose hole");
        await click("07");
        await byText("Twin Gates").waitFor();
        await snap(mobile ? "site-mobile-golf" : "site-desktop-golf");
        const session = () =>
          page.evaluate(
            () => JSON.parse(sessionStorage.getItem("setbreak.demo.v1")).rest,
          );
        const deadline = (await session()).end;
        if (!mobile) {
          await page.setViewportSize({ width: 390, height: 844 });
          await layout(false);
          await page.setViewportSize({ width: 1440, height: 900 });
          await layout(true);
          await page.setViewportSize(viewport);
          await layout(true);
          assert.equal((await session()).end, deadline);
          await byText("Twin Gates").waitFor();
          const board = await page.getByTestId("golf-board").boundingBox();
          const x = board.x + board.width / 2,
            y = board.y + board.height / 2;
          await page.mouse.move(x, y);
          await page.mouse.down();
          await page.mouse.move(x, y + (board.width * 73) / 340, { steps: 5 });
          // The scaled desktop frame rounds pointer coordinates to pixels.
          await byText(/^6[0-2]%$/).waitFor();
          await page.mouse.up();
          await byText("Warp Bay").waitFor();
        }
        await page.reload({ waitUntil: "networkidle" });
        await byText(mobile ? "Twin Gates" : "Warp Bay").waitFor();
        assert.equal((await session()).end, deadline);
        await click("Exit demo");
        await byText("Choose a split").waitFor();
        await layout(!mobile);
        assert.deepEqual(errors, []);
        console.log(
          mobile ? "Mobile" : "Desktop",
          "layout, workout, golf, reload, and demo isolation passed",
        );
      } catch (e) {
        await snap("site-failed");
        console.log(
          errors,
          (await page.locator("body").innerText()).slice(0, 240),
        );
        throw e;
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
})();
