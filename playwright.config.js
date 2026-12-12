// End-to-end tests against the production build (dist/) served by `vite preview`.
// Run: npm run build && npm run test:e2e
import {defineConfig, devices} from "@playwright/test";

const BASE_URL = "http://localhost:4173";

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 10,
  timeout: 45_000,
  expect: {timeout: 7_000},
  reporter: [["list"], ["html", {outputFolder: "playwright-report", open: "never"}]],
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    // Deterministic theme + motion unless a test opts in.
    colorScheme: "dark",
    reducedMotion: "no-preference"
  },
  projects: [
    {
      name: "desktop",
      use: {...devices["Desktop Chrome"], viewport: {width: 1440, height: 900}}
    },
    {
      name: "laptop",
      use: {...devices["Desktop Chrome"], viewport: {width: 1280, height: 720}}
    },
    {
      name: "tablet",
      use: {
        browserName: "chromium",
        viewport: {width: 820, height: 1180},
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true
      }
    },
    {
      name: "mobile",
      use: {...devices["Pixel 7"]}
    }
  ],
  webServer: {
    command: "npm run preview -- --port 4173 --strictPort",
    url: BASE_URL,
    reuseExistingServer: true,
    timeout: 60_000
  }
});
