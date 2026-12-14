import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/browser.spec.ts",
  timeout: 45000,
  workers: 1,
  snapshotPathTemplate: "{testDir}/tests/visual/{arg}{ext}",
  use: {
    baseURL: "http://127.0.0.1:15173",
    channel: process.env.CHROME_CHANNEL || "chrome",
    viewport: { width: 960, height: 540 },
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 15173 --strictPort",
    url: "http://127.0.0.1:15173",
    reuseExistingServer: false,
  },
});
