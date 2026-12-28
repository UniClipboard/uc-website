import { spawn } from "node:child_process";
import { resolve } from "node:path";

import { config } from "dotenv";

import { seedSponsors } from "./seed-sponsors";

config({
  path: [".env.development.local", ".env.local", ".env.development", ".env"],
  quiet: true,
});

const args = process.argv.slice(2);
const seedOnly = args[0] === "--seed-only";
const configured = process.env.SQLITE_PATH;
const path = configured || resolve(".local/website.sqlite");

if (seedOnly || (!configured && process.env.WEBSITE_READ_ONLY !== "1")) {
  const added = seedSponsors(path, !configured);
  console.log(
    added ? `Seeded ${added} sponsors` : "Existing sponsors preserved",
  );
}

if (!seedOnly) {
  const server = spawn(
    process.execPath,
    [require.resolve("next/dist/bin/next"), "dev", ...args],
    {
      stdio: "inherit",
      env: { ...process.env, SQLITE_PATH: path },
    },
  );
  process.on("SIGTERM", () => server.kill("SIGTERM"));
  server.on("exit", (code) => {
    process.exitCode = code ?? 1;
  });
}
