import { expect, test } from "@playwright/test";

import { inject } from "./counterexamples/faults";
import { measure } from "./counterexamples/geometry";
import { selectedCases } from "./counterexamples/registry";
import { prepare } from "./counterexamples/states";

for (const c of selectedCases()) {
  const { width, height, key } = c;
  test.describe(key, () => {
    test.use({
      viewport: { width, height },
      deviceScaleFactor: 1,
      hasTouch: width < 768,
      isMobile: width < 768,
      colorScheme: c.dark ? "dark" : "light",
      contextOptions: { reducedMotion: "reduce" },
      serviceWorkers: "block",
    });
    test(c.invariant, async ({ page, baseURL }, info) => {
      const observations: Record<
        string,
        Awaited<ReturnType<typeof measure>>
      > = {};
      let phase = "setup";
      async function inspect(stage: string) {
        phase = stage;
        const result = await measure(page, c);
        observations[stage] = result;
        const expected = stage === "injected" ? [c.rule] : [];
        if (stage === "injected" || result.problems.length)
          await info.attach(key + "-" + stage + ".png", {
            body: await page.screenshot({ animations: "disabled" }),
            contentType: "image/png",
          });
        expect(
          result.problems,
          stage + " " + JSON.stringify(result.details),
        ).toEqual(expected);
      }
      try {
        const finish = await prepare(page, baseURL!, c);
        await inspect("clean");
        phase = "inject";
        const undo = await inject(page, c);
        try {
          await inspect("injected");
        } finally {
          await undo();
        }
        await inspect("restored");
        phase = "recovery";
        await finish();
        phase = "complete";
      } finally {
        await info.attach("case.json", {
          contentType: "application/json",
          body: JSON.stringify({
            ...c,
            phase,
            observations,
            rerun: `bun run check:cases ${c.site} ${key}`,
          }),
        });
      }
    });
  });
}
