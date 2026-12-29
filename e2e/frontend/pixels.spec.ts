import { expect, test } from "@playwright/test";
import sharp from "sharp";

import { comparePixels, reviewReason } from "./pixels";

test("one painted pixel fails, the exact reviewed pair passes and reverting clears the diff", async ({
  page,
}) => {
  await page.setViewportSize({ width: 40, height: 40 });
  await page.setContent("<body style='background: white'></body>");
  const before = await page.screenshot();
  const mark = await page.addStyleTag({
    content:
      "body::after{content:'';position:absolute;left:6px;top:9px;width:1px;height:1px;background:#fffffe}",
  });
  const after = await page.screenshot();
  const result = await comparePixels(before, after, "base:scene");
  expect(result.changed).toBe(1);
  expect(result.bounds).toEqual({ left: 6, top: 9, right: 6, bottom: 9 });
  expect([
    ...(await sharp(result.diff)
      .extract({ left: 6, top: 9, width: 1, height: 1 })
      .raw()
      .toBuffer()),
  ]).toEqual([230, 0, 65]);
  const entry = { digest: result.digest, reason: "Intentional highlight" };
  const review = { [process.platform]: entry };
  expect(reviewReason(undefined, result.digest)).toBeUndefined();
  expect(
    reviewReason({ linux: { ...entry, reason: "  " } }, result.digest, "linux"),
  ).toBeUndefined();
  expect(reviewReason(review, result.digest)).toBe(entry.reason);
  const windowsOnly = { win32: entry };
  expect(reviewReason(windowsOnly, result.digest, "linux")).toBeUndefined();
  const both = { ...windowsOnly, linux: { ...entry, reason: "Linux review" } };
  expect(reviewReason(both, result.digest, "linux")).toBe("Linux review");
  expect(reviewReason(both, result.digest, "win32")).toBe(entry.reason);
  for (const other of [
    await comparePixels(before, after, "next:scene"),
    await comparePixels(after, before, "base:scene"),
  ])
    expect(reviewReason(review, other.digest)).toBeUndefined();
  await mark.evaluate((el) => el.parentNode?.removeChild(el));
  expect(
    (await comparePixels(before, await page.screenshot(), "base:scene"))
      .changed,
  ).toBe(0);
});

test("geometry changes count even on a solid background", async () => {
  const solid = (width: number, height: number) =>
    sharp({ create: { width, height, channels: 3, background: "white" } })
      .png()
      .toBuffer();
  const result = await comparePixels(
    await solid(5, 4),
    await solid(4, 5),
    "base:scene",
  );
  expect(result.changed).toBe(8);
  expect(result.sizes).toEqual({ expected: [5, 4], actual: [4, 5] });
});
