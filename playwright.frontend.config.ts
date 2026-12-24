import { defineConfig } from "@playwright/test";

const site = process.env.FRONTEND_SITE ?? "website";
const transfer = site === "transfer";
const port = transfer ? "39329" : "39328";
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./e2e/frontend",
  outputDir: `test-results/frontend-${site}`,
  forbidOnly: true,
  fullyParallel: true,
  workers: 2,
  reporter: [
    ["list"],
    [
      "html",
      { open: "never", outputFolder: `playwright-report/frontend-${site}` },
    ],
  ],
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL,
    locale: "en-US",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node .next/standalone/server.js",
    cwd: transfer ? "apps/try" : ".",
    env: { HOSTNAME: "localhost", PORT: port },
    url: baseURL,
  },
});
