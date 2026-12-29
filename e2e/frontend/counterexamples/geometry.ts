import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import type { Case, Rule } from "./registry";

// Run inside Chromium. Return observations as well as violation codes so the
// negative control must trip the correct detector for the right reason.
function inspect(el: HTMLElement, rule: Rule) {
  const rect = el.getBoundingClientRect();
  const style = getComputedStyle(el);
  const problems: string[] = [];
  const details: Record<string, unknown> = { rect: rect.toJSON() };
  const intersects = (a: DOMRect, b: DOMRect) =>
    a.right > b.left &&
    a.left < b.right &&
    a.bottom > b.top &&
    a.top < b.bottom;
  const outside = (
    r: DOMRect,
    b: { left: number; right: number; top: number; bottom: number },
  ) =>
    r.left < b.left - 0.5 ||
    r.top < b.top - 0.5 ||
    r.right > b.right + 0.5 ||
    r.bottom > b.bottom + 0.5;
  const visible = (node: Element) =>
    node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
    node.getBoundingClientRect().width > 0 &&
    node.getBoundingClientRect().height > 0;
  if (!visible(el)) problems.push("hidden");
  if (
    outside(rect, { left: 0, top: 0, right: innerWidth, bottom: innerHeight })
  )
    problems.push("viewport");
  if (
    document.documentElement.scrollWidth >
    document.documentElement.clientWidth + 1
  )
    problems.push("overflow");
  if (rule === "collision" || rule === "outside-header") {
    const controls = [...el.querySelectorAll("button,a")]
      .filter(visible)
      .map((node) => ({
        name: node.getAttribute("aria-label") || node.textContent?.trim(),
        rect: node.getBoundingClientRect(),
      }));
    details.controls = controls.map(({ name, rect }) => ({
      name,
      rect: rect.toJSON(),
    }));
    if (controls.length < 3) problems.push("missing-controls");
    controls.forEach(({ rect: r }, i) => {
      if (outside(r, rect)) problems.push("outside-header");
      if (controls.slice(i + 1).some((other) => intersects(r, other.rect)))
        problems.push("collision");
    });
  }
  if (rule === "overlap") {
    const bar = document.querySelector("header nav");
    if (!bar || !visible(bar)) throw Error("Navigation is missing");
    const nav = bar.getBoundingClientRect();
    details.nav = nav.toJSON();
    if (intersects(rect, nav)) problems.push("overlap");
  }
  if (rule === "occluded" || rule === "focus") {
    const blocked = [];
    for (const [x, y] of [
      [0.5, 0.5],
      [0.2, 0.5],
      [0.8, 0.5],
      [0.5, 0.2],
      [0.5, 0.8],
    ]) {
      const hit = document.elementFromPoint(
        rect.x + rect.width * x,
        rect.y + rect.height * y,
      );
      if (!el.contains(hit)) blocked.push({ x, y, by: hit?.tagName });
    }
    details.blocked = blocked;
    if (blocked.length) problems.push("occluded");
  }
  if (rule === "clipped" || rule === "disabled") {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const lines: DOMRect[] = [];
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent?.trim()) continue;
      range.selectNodeContents(node);
      lines.push(...range.getClientRects());
    }
    details.lines = lines.map((r) => r.toJSON());
    if (!lines.length) problems.push("missing-text");
    // Ignore decorative pseudo-elements (glass buttons paint beyond the
    // border). Measure glyph runs against the visible box and clipping parents.
    // A CJK font's ascent/descent can extend beyond the line box. A visible
    // overflow does not clip it, so only apply real vertical clipping edges.
    let { left, right } = rect;
    let top = style.overflowY === "visible" ? 0 : rect.top;
    let bottom = style.overflowY === "visible" ? innerHeight : rect.bottom;
    for (let parent = el.parentElement; parent; parent = parent.parentElement) {
      const s = getComputedStyle(parent),
        r = parent.getBoundingClientRect();
      if (s.overflowX !== "visible") {
        left = Math.max(left, r.left);
        right = Math.min(right, r.right);
      }
      if (s.overflowY !== "visible") {
        top = Math.max(top, r.top);
        bottom = Math.min(bottom, r.bottom);
      }
    }
    details.clip = { left, top, right, bottom };
    if (lines.some((r) => outside(r, { left, top, right, bottom })))
      problems.push("clipped");
  }
  if (rule === "disabled" && !el.matches(":disabled"))
    problems.push("disabled");
  if (rule === "filename") {
    const remove = el.parentElement?.querySelector("button");
    const name = el.textContent ?? "";
    details.filename = {
      length: name.length,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    };
    if (
      !name ||
      el.title !== name ||
      !remove?.getAttribute("aria-label")?.includes(name) ||
      style.textOverflow !== "ellipsis" ||
      style.overflowX !== "hidden" ||
      el.scrollWidth <= el.clientWidth
    )
      problems.push("filename");
    if (
      !remove ||
      !visible(remove) ||
      !el.parentElement ||
      outside(
        remove.getBoundingClientRect(),
        el.parentElement.getBoundingClientRect(),
      ) ||
      intersects(remove.getBoundingClientRect(), rect)
    )
      problems.push("remove-control");
  }
  if (rule === "focus") {
    details.outline = style.outline;
    if (
      !el.matches(":focus-visible") ||
      parseFloat(style.outlineWidth) < 2 ||
      style.outlineStyle === "none" ||
      style.outlineColor === "rgba(0, 0, 0, 0)"
    )
      problems.push("focus");
  }
  return { problems: [...new Set(problems)], details };
}

export async function measure(page: Page, { target, rule }: Case) {
  const result = await page.locator(target).evaluate(inspect, rule);
  if (rule === "contrast") {
    const audit = await new AxeBuilder({ page })
      .include(target)
      .withRules(["color-contrast"])
      .analyze();
    const failed = audit.violations.find((r) => r.id === "color-contrast");
    if (failed) result.problems.push("contrast");
    else if (
      !audit.passes.some((r) => r.id === "color-contrast" && r.nodes.length)
    )
      result.problems.push("unmeasured-contrast");
    result.details.contrast =
      failed?.nodes.map((n) => n.failureSummary) ??
      audit.passes.map((r) => r.id);
  }
  return result;
}
