import { preview } from "vite";
import { chromium } from "@playwright/test";
import config from "../vercel.json" with { type: "json" };
import assert from "node:assert/strict";
const headers = Object.fromEntries(
  config.headers[0].headers.map(({ key, value }) => [key, value]),
);
const server = await preview({ preview: { host: "127.0.0.1", headers } });
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  const response = await page.goto(server.resolvedUrls.local[0]);
  assert.equal(
    response.headers()["content-security-policy"],
    headers["Content-Security-Policy"],
  );
  for (const name of ["Play", "Pine Peaks", "Level 1", "Pause", "Resume"]) {
    await page
      .getByRole("button", { name, exact: true })
      .click({ timeout: 7500 });
  }
  await page.locator(".hud").waitFor({ timeout: 5000 });
  await page.keyboard.down("d");
  await page
    .locator(".hud")
    .filter({ hasText: /Score [1-9]/ })
    .waitFor({ timeout: 6000 });
  assert.equal(await page.evaluate(() => "testRide" in window), false);
  assert.deepEqual(errors, []);
  console.log("Production smoke passed");
} finally {
  await browser.close();
  await server.close();
}
