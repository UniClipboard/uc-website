import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";

import type { Reporter, TestCase, TestResult } from "@playwright/test/reporter";

import { selectedCases } from "./registry";

export default class CounterexampleReporter implements Reporter {
  private results = new Map<string, TestResult>();
  onTestEnd(test: TestCase, result: TestResult) {
    if (test.location.file.endsWith("counterexamples.spec.ts"))
      this.results.set(test.parent.title, result);
  }
  async onEnd() {
    const selected = selectedCases();
    const site = selected[0].site;
    const dir = "playwright-report/counterexamples-" + site;
    mkdirSync(dir, { recursive: true });
    const cases = selected.map((c) => {
      const result = this.results.get(c.key);
      const body = result?.attachments.find(
        (a) => a.name === "case.json",
      )?.body;
      const data = body ? JSON.parse(body.toString()) : {};
      const ok =
        result?.status === "passed" &&
        data.phase === "complete" &&
        data.key === c.key &&
        data.observations?.injected?.problems?.[0] === c.rule;
      return {
        ...c,
        phase: data.phase ?? "missing",
        observations: data.observations,
        status: ok ? "passed" : "failed",
        error: result?.error?.message,
        rerun: `bun run check:cases ${site} ${c.key}`,
      };
    });
    const failed = cases.filter((c) => c.status === "failed");
    writeFileSync(
      dir + "/results.json",
      JSON.stringify({ site, failed: failed.length, cases }, null, 2),
    );
    const lines = [
      `### P0 · ${site} · ${cases.length - failed.length}/${cases.length} verified`,
      ...failed.map((c) => `- ${c.key} · ${c.phase} · \`${c.rerun}\``),
    ];
    console.log(lines.join("\n"));
    if (process.env.GITHUB_STEP_SUMMARY)
      appendFileSync(
        process.env.GITHUB_STEP_SUMMARY,
        "\n" + lines.join("\n") + "\n",
      );
    if (failed.length) return { status: "failed" as const };
  }
}
