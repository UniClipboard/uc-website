import { join } from "node:path";

import { defineConfig } from "@playwright/test";

import { referencePort } from "./e2e/frontend/samples";

const site = process.env.FRONTEND_SITE ?? "website";
const transfer = site === "transfer";
const port = transfer ? "39329" : "39328";
const baseURL = `http://localhost:${port}`;
const app = transfer ? "apps/try" : ".";
const reference = process.env.UI_REFERENCE;
const casesOnly = process.env.FRONTEND_MODE === "cases";
const folder = casesOnly ? "cases" : "frontend";

export default defineConfig({
  testDir: "./e2e/frontend",
  outputDir: `test-results/${folder}-${site}`,
  testMatch: casesOnly ? "**/counterexamples.spec.ts" : undefined,
  forbidOnly: true,
  fullyParallel: true,
  workers: 2,
  reporter: [
    ["list"],
    ...(casesOnly ? [] : [["./e2e/frontend/visual-reporter.ts"] as [string]]),
    ...(process.env.FRONTEND_MODE === "visual"
      ? []
      : [["./e2e/frontend/counterexamples/reporter.ts"] as [string]]),
    [
      "html",
      { open: "never", outputFolder: `playwright-report/${folder}-${site}` },
    ],
  ],
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL,
    locale: "en-US",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "node .next/standalone/server.js",
      cwd: app,
      env: { HOSTNAME: "localhost", PORT: port },
      url: baseURL,
    },
    ...(reference
      ? [
          {
            command: "node .next/standalone/server.js",
            cwd: join(reference, app),
            env: {
              HOSTNAME: "localhost",
              PORT: referencePort,
              SQLITE_PATH: process.env.UI_REFERENCE_DB!,
            },
            url: `http://localhost:${referencePort}`,
          },
        ]
      : []),
  ],
});
