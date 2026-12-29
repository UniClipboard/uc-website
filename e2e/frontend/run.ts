import { execFileSync } from "node:child_process";
import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  renameSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { selectedCases } from "./counterexamples/registry";

const args = process.argv.slice(2);
const visual = args[0] === "--visual";
const cases = args[0] === "--cases";
if (visual || cases) args.shift();
const built = cases && args.at(-1) === "--built";
const list = cases && args.at(-1) === "--list";
if (built || list) args.pop();
const [site = "website", filter, ...extra] = args;
if (
  !["website", "transfer"].includes(site) ||
  extra.length ||
  (!visual && !cases && filter)
)
  throw Error(
    "Usage: check:frontend [site], check:ui [site] [title-regex] or check:cases [site] [case-id] [--built|--list]",
  );
if (cases) {
  const selected = selectedCases(site, filter);
  if (list) {
    console.log(JSON.stringify(selected, null, 2));
    process.exit(0);
  }
}

const root = process.cwd();
const app = site === "website" ? "." : "apps/try";
const ref = process.env.UI_BASE || "origin/main";
const base = cases
  ? undefined
  : execFileSync(
      "git",
      ["rev-parse", "--verify", "--end-of-options", ref + "^{commit}"],
      { encoding: "utf8" },
    ).trim();
const temp = mkdtempSync(join(tmpdir(), "uc-ui-"));
const reference = join(temp, "reference");
const cache = join(root, ".next/cache/fetch-cache");
const original = join(root, ".next/cache/fetch-cache-before-ui");
const env: NodeJS.ProcessEnv = {
  ...process.env,
  HUSKY: "0",
  NEXT_TELEMETRY_DISABLED: "1",
  NEXT_PUBLIC_GA_MEASUREMENT_ID: "",
  NEXT_PUBLIC_TRY_SITE_URL: "",
  APP_URL: "https://www.uniclipboard.app",
  TZ: "UTC",
  FRONTEND_SITE: site,
  FRONTEND_MODE: cases ? "cases" : visual ? "visual" : "full",
  CASE_FILTER: cases ? filter : undefined,
  FLARERELEASE_FEED_ORIGIN: "",
};
const database = (dir: string) =>
  join(temp, dir === root ? "candidate.sqlite" : "reference.sqlite");

function build(dir: string) {
  const cwd = join(dir, app);
  const options = {
    cwd,
    env: { ...env, SQLITE_PATH: database(dir) },
    stdio: "inherit" as const,
  };
  if (dir === reference)
    execFileSync("bun", ["install", "--frozen-lockfile"], options);
  if (site === "website") {
    if (dir === root)
      execFileSync(
        process.execPath,
        ["--import", "tsx", "scripts/check-locales.ts"],
        options,
      );
    for (const task of ["db:migrate", "db:seed"])
      execFileSync("bun", ["run", task], options);
    execFileSync(
      process.execPath,
      ["--import", "tsx", "e2e/frontend/seed.ts", database(dir)],
      options,
    );
  }
  const feeds = join(root, "e2e/frontend/feeds.cjs").replaceAll("\\", "/");
  execFileSync(
    "bun",
    ["run", "build"],
    site === "transfer"
      ? options
      : {
          ...options,
          env: {
            ...options.env,
            NODE_OPTIONS: `${env.NODE_OPTIONS ?? ""} --require="${feeds}"`,
          },
        },
  );
  for (const asset of [".next/static", "public"])
    cpSync(join(cwd, asset), join(cwd, ".next/standalone", asset), {
      recursive: true,
    });
  if (site === "website" && dir === root)
    execFileSync(
      process.execPath,
      ["--import", "tsx", "scripts/check-static-locales.ts", "--fixtures"],
      { ...options, stdio: ["ignore", "ignore", "inherit"] },
    );
}

let isolated = false;
try {
  if (base) {
    console.log(`Comparing ${site} with ${base} (${ref})`);
    mkdirSync(reference);
    const archive = join(temp, "base.tar");
    execFileSync("git", ["archive", "--format=tar", "-o", archive, base]);
    execFileSync("tar", ["-xf", archive, "-C", reference]);
    build(reference);
  }
  if (site === "website" && !built) {
    if (existsSync(original))
      throw Error(
        "Restore .next/cache/fetch-cache-before-ui before running again",
      );
    if (existsSync(cache)) renameSync(cache, original);
    isolated = true;
  }
  if (built) {
    if (!existsSync(join(app, ".next/standalone/server.js")))
      throw Error("Run check:cases without --built first");
    console.log(
      "Using existing standalone build. Source changes since build are excluded.",
    );
  } else build(root);
  if (env.GITHUB_STEP_SUMMARY && !visual && !cases)
    appendFileSync(
      env.GITHUB_STEP_SUMMARY,
      `### ${site}\n| Page | Viewport | Transfer / limit (kB) | JS / limit (kB) | Serious or critical axe findings |\n| --- | --- | ---: | ---: | --- |\n`,
    );
  execFileSync(
    process.execPath,
    [
      "node_modules/playwright/cli.js",
      "test",
      "--config",
      "playwright.frontend.config.ts",
      ...(visual ? ["visual.spec.ts"] : []),
      ...(filter && visual ? ["--grep", filter] : []),
    ],
    {
      stdio: "inherit",
      env: {
        ...env,
        SQLITE_PATH: database(root),
        UI_REFERENCE: cases ? undefined : reference,
        UI_REFERENCE_DB: database(reference),
        UI_BASE: base,
      },
    },
  );
} finally {
  if (isolated) {
    rmSync(cache, { recursive: true, force: true });
    if (existsSync(original)) renameSync(original, cache);
  }
  rmSync(temp, { recursive: true, force: true });
}
