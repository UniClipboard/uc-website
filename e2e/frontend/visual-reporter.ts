import {
  appendFileSync,
  mkdirSync,
  readdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";

import type {
  FullResult,
  Reporter,
  TestCase,
  TestResult,
} from "@playwright/test/reporter";

export default class VisualReporter implements Reporter {
  private scenes: Record<string, unknown>[] = [];
  private site =
    process.env.FRONTEND_SITE === "transfer" ? "transfer" : "website";
  private dir = "playwright-report/pixels-" + this.site;
  onBegin() {
    mkdirSync(this.dir, { recursive: true });
    for (const name of readdirSync(this.dir)) {
      if (
        name === "results.json" ||
        (name.startsWith(this.site + ".") &&
          /-(expected|actual|diff)\.png$/.test(name))
      )
        unlinkSync(this.dir + "/" + name);
    }
  }
  onTestEnd(test: TestCase, result: TestResult) {
    if (!test.location.file.endsWith("visual.spec.ts")) return;
    const body = result.attachments.find((a) => a.name === "pixels.json")?.body;
    const data = body
      ? JSON.parse(body.toString())
      : { id: test.parent.title, error: result.error?.message };
    const images: string[] = [];
    for (const { name, body } of result.attachments) {
      if (body && name.startsWith(data.id + "-") && name.endsWith(".png")) {
        writeFileSync(this.dir + "/" + name, body);
        images.push(name);
      }
    }
    this.scenes.push({
      ...data,
      images,
      status: result.status,
      rerun: `bun run check:ui ${this.site} ${data.id}`,
    });
  }
  async onEnd(result: FullResult) {
    const { site, dir } = this;
    this.scenes.sort((a, b) => String(a.id).localeCompare(String(b.id)));
    const incomplete =
      !this.scenes.length ||
      this.scenes.some(
        (s) =>
          s.status === "skipped" ||
          (s.status === "passed" && typeof s.changed !== "number"),
      );
    if (incomplete)
      console.error(
        "Missing pixel comparisons. Check scene selection and skipped tests.",
      );
    writeFileSync(
      dir + "/results.json",
      JSON.stringify(
        {
          base: process.env.UI_BASE,
          platform: process.platform,
          site,
          status: incomplete ? "failed" : result.status,
          scenes: this.scenes,
        },
        null,
        2,
      ),
    );
    const findings = this.scenes.filter(
      (s) => s.status !== "passed" || s.changed,
    );
    for (const scene of findings) {
      console.log(
        scene.id,
        scene.changed ?? "capture failed",
        scene.reason ? "reviewed" : scene.status,
        scene.rerun,
      );
    }
    const summary = process.env.GITHUB_STEP_SUMMARY;
    if (summary)
      appendFileSync(
        summary,
        `\n#### Pixel comparison · ${site}\n\n${this.scenes.length} scenes · ${this.scenes.filter((s) => s.status !== "passed").length} failures · ${this.scenes.filter((s) => s.reason).length} intentional changes\n\n` +
          findings
            .map(
              (s) =>
                `- \`${s.id}\` · ${s.changed ?? "capture failed"} · ${s.reason ? "reviewed" : s.status}\n`,
            )
            .join(""),
      );
    if (incomplete) return { status: "failed" as const };
  }
}
