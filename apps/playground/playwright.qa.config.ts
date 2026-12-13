import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:5192";

export default defineConfig({
  testDir: "./qa/tests",
  testMatch: "**/*.pw.ts",
  outputDir: "../../.tmp/qa/playwright",
  timeout: 90_000,
  workers: 2,
  reporter: "list",
  use: {
    baseURL,
    browserName: "chromium",
    contextOptions: { reducedMotion: "reduce" },
    screenshot: "only-on-failure"
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1366, height: 900 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } }
  ],
  webServer: {
    command: "pnpm exec vite --host 127.0.0.1 --port 5192 --strictPort",
    url: baseURL + "/qa/",
    reuseExistingServer: true
  }
});
