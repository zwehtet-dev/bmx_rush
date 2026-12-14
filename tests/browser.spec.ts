import { test, expect, type Page } from "@playwright/test";
import type { Ride } from "../src/ride";
import jumps from "./replays.json" with { type: "json" };
declare global {
  interface Window {
    testRide: Ride;
    peak(bus: number): number;
  }
}
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
async function shot(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready);
  const pixels = await page.screenshot({
    path: "test-results/" + name + ".png",
  });
  if (!["touch", "trick"].includes(name))
    expect(pixels).toMatchSnapshot(name + ".png", { maxDiffPixelRatio: 0.01 });
}
async function openLevel(page: Page) {
  await page.goto("/");
  await button(page, "Play").click();
  await button(page, "Pine Peaks").click();
  await button(page, "Level 1").click();
  await expect(button(page, "Ride")).toBeVisible();
}
test("menus, sound, keyboard, persistence, replay, failure and reset", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (!r.ok() && r.status() !== 304) errors.push(r.url());
  });
  const click = (name: string) => button(page, name).click();
  await page.goto("/");
  await expect(button(page, "Play")).toBeVisible();
  await shot(page, "menu");
  await click("Music");
  await click("Play");
  await expect(button(page, "Pine Peaks")).toBeVisible();
  await shot(page, "terrain");
  await click("Pine Peaks");
  await expect(button(page, "Level 2")).toBeDisabled();
  await shot(page, "levels");
  await click("Level 1");
  await expect(button(page, "Jump")).toBeVisible();
  await shot(page, "ride");
  await page.keyboard.down("d");
  await page.waitForFunction(() => window.testRide.x > 205);
  await page.keyboard.press("Space");
  await page.waitForFunction(() => window.testRide.air > 0.1);
  await page.keyboard.press("ArrowUp");
  await page.waitForFunction(() => window.testRide.trick > 0);
  await shot(page, "trick");
  await page.keyboard.up("d");
  await page.keyboard.press("Escape");
  await expect(button(page, "Resume")).toBeVisible();
  await click("Resume");
  await expect(button(page, "Ride")).toBeVisible();
  await page.keyboard.press("r");
  await page.waitForFunction(() => window.testRide.x === 145);
  await page.evaluate(() => {
    const r = window.testRide;
    for (let i = 0; i < 6000 && r.status === "play"; i++) r.step(1);
  });
  await expect(button(page, "Retry")).toBeVisible();
  await shot(page, "lost");
  await click("Retry");
  await expect(button(page, "Jump")).toBeVisible();
  await page.evaluate((ticks) => {
    const r = window.testRide;
    for (let i = 0; i < 3000 && r.status === "play"; i++)
      r.step(ticks.includes(i) ? 3 : 1);
  }, jumps[0]);
  await expect(button(page, "Next")).toBeVisible();
  await shot(page, "complete");
  await click("Next");
  await expect(page.locator(".hud")).toContainText("LV 2");
  await page.reload();
  await expect(button(page, "Music")).toHaveClass(/off/);
  await click("Play");
  await click("Pine Peaks");
  await expect(button(page, "Level 2")).toBeEnabled();
  await click("Back");
  await expect(button(page, "Red Mesa")).toBeVisible();
  await click("Back");
  await click("Settings");
  page.once("dialog", (d) => d.accept());
  await click("Reset progress");
  await click("Play");
  await click("Pine Peaks");
  await expect(button(page, "Level 2")).toBeDisabled();
  expect(errors).toEqual([]);
});
test("terrain artwork and frame cadence", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "fox-bmx-v2",
      JSON.stringify({ version: 1, results: Array(60).fill(300) }),
    ),
  );
  await page.goto("/");
  for (const [i, name] of ["Red Mesa", "Frost Ridge"].entries()) {
    await page.reload();
    await button(page, "Play").click();
    await button(page, name).click();
    await button(page, "Level " + (31 + i * 30)).click();
    await expect(button(page, "Jump")).toBeVisible();
    await shot(page, "region" + i);
  }
  await cadence(page);
});
async function cadence(page: Page) {
  await page.keyboard.down("ArrowRight");
  const fps = await page.evaluate(async () => {
    const t = performance.now();
    for (let i = 0; i < 90; i++) await new Promise(requestAnimationFrame);
    return 90000 / (performance.now() - t);
  });
  console.log("RAF fps", fps);
  await page.keyboard.up("ArrowRight");
}
test.describe("phone", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
  });
  test("simultaneous touch and orientation", async ({ page }) => {
    await openLevel(page);
    const session = await page.context().newCDPSession(page);
    const points = [];
    for (const label of ["Ride", "Jump"]) {
      const b = (await button(page, label).boundingBox())!;
      points.push({
        x: b.x + b.width / 2,
        y: b.y + b.height / 2,
        id: points.length,
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: points,
      });
      if (label === "Ride")
        await page.waitForFunction(() => window.testRide.vx > 60);
    }
    await page.waitForFunction(
      () => window.testRide.air > 0.1 && window.testRide.vx > 60,
    );
    await shot(page, "touch");
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await cadence(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator("aside")).toBeVisible();
    const b = (await page.locator("main").boundingBox())!;
    expect(b.width / b.height).toBeCloseTo(16 / 9);
  });
});
test("finishes first trail at real time with keyboard alone after launch", async ({
  page,
}) => {
  await openLevel(page);
  await page.keyboard.down("ArrowRight");
  for (const tick of jumps[0]) {
    // Jump a few frames early to allow for Playwright input latency.
    await page.waitForFunction(
      (t) => window.testRide.x >= 145 + 340 * (t / 120 - 0.596) - 13,
      tick,
    );
    await page.keyboard.press("ArrowUp");
  }
  await expect(button(page, "Next")).toBeVisible({ timeout: 8000 });
  await page.keyboard.up("ArrowRight");
  await expect(page.locator(".dialog")).toContainText("15 / 15");
});
test("autopause, stored sound settings and canvas fallback", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 1024, height: 768 },
  });
  await context.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        return type.includes("webgl")
          ? null
          : Reflect.apply(get, this, [type, ...args]);
      },
    });
  });
  const page = await context.newPage();
  await openLevel(page);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(button(page, "Resume")).toBeVisible();
  await button(page, "Sound").click();
  await page.reload();
  await expect(button(page, "Sound")).toHaveClass(/off/);
  await context.close();
});

test("music and effects produce independent audio and pause cleanly", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const meters: AnalyserNode[] = [];
    const create = AudioContext.prototype.createGain;
    AudioContext.prototype.createGain = function () {
      const gain = create.call(this);
      // Monitor the two output buses before any per-note envelopes are created.
      if (meters.length < 2) {
        const meter = this.createAnalyser();
        meter.fftSize = 8192;
        gain.connect(meter);
        meters.push(meter);
      }
      return gain;
    };
    Object.assign(window, {
      peak: (bus: number) => {
        const meter = meters[bus];
        const data = new Float32Array(meter.fftSize);
        meter.getFloatTimeDomainData(data);
        return data.reduce((max, n) => Math.max(max, Math.abs(n)), 0);
      },
    });
  });
  const peak = (bus: number) => page.evaluate((i) => window.peak(i), bus);
  const musicRequests: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/assets/music/"))
      musicRequests.push(new URL(r.url()).pathname);
  });
  await openLevel(page);
  await expect.poll(() => peak(0)).toBeGreaterThan(0.01);
  await button(page, "Pause").click();
  await expect(button(page, "Resume")).toBeVisible();
  await expect.poll(() => peak(0)).toBeLessThan(0.0001);
  await button(page, "Music").click();
  await button(page, "Resume").click();
  await expect(button(page, "Ride")).toBeVisible();
  await page.keyboard.press("Space");
  await expect.poll(() => peak(1), { intervals: [20] }).toBeGreaterThan(0.01);
  expect(await peak(0)).toBeLessThan(0.0001);
  await button(page, "Pause").click();
  await button(page, "Sound").click();
  await button(page, "Music").click();
  await button(page, "Resume").click();
  await expect.poll(() => peak(0)).toBeGreaterThan(0.01);
  await expect.poll(() => peak(1)).toBeLessThan(0.0001);
  await page.keyboard.press("Space");
  await page.waitForTimeout(100);
  expect(await peak(1)).toBeLessThan(0.0001);
  expect(musicRequests).toEqual(["/assets/music/bg_music.ogg"]);
});

test("loops the same track in MP3 when Vorbis decoding fails", async ({
  page,
}) => {
  await page.route("**/bg_music.ogg", (route) =>
    route.fulfill({ body: "invalid vorbis" }),
  );
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop && this.buffer)
        document.documentElement.dataset.loopDuration = String(
          this.buffer.duration,
        );
      start.apply(this, args);
    };
  });
  await openLevel(page);
  await expect(page.locator("html")).toHaveAttribute(
    "data-loop-duration",
    /^26\.6/,
  );
});
