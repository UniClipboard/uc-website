import type { Page } from "@playwright/test";

import type { Case } from "./registry";

// The undo function stays in the page, holding the actual node and its
// original inline styles. Never patch source CSS or the reference server.
export async function inject(page: Page, { target, rule }: Case) {
  const undo = await page
    .locator(target)
    .evaluateHandle((el: HTMLElement, rule) => {
      const box = el.getBoundingClientRect();
      if (rule === "occluded") {
        const cover = document.createElement("div");
        cover.style.cssText = `position:fixed;z-index:2147483647;left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px;background:#be123c`;
        document.body.append(cover);
        return () => cover.remove();
      }
      if (rule === "disabled") {
        const button = el as HTMLButtonElement;
        const previous = button.disabled;
        button.disabled = false;
        return () => {
          button.disabled = previous;
        };
      }
      const controls = [...el.querySelectorAll<HTMLElement>("button,a")].filter(
        (n) => n.offsetWidth,
      );
      const node =
        rule === "collision"
          ? controls[1]
          : rule === "outside-header"
            ? controls[controls.length - 1]
            : el;
      const previous = node.getAttribute("style");
      const set = (property: string, value: string) =>
        node.style.setProperty(property, value, "important");
      set("transition", "none");
      switch (rule) {
        case "outside-header":
          set(
            "translate",
            `${box.right - node.getBoundingClientRect().right + 4}px 0`,
          );
          break;
        case "collision": {
          const a = controls[0].getBoundingClientRect(),
            b = node.getBoundingClientRect();
          set(
            "translate",
            `${a.left - b.left}px ${a.top + a.height / 2 - b.top - b.height / 2}px`,
          );
          break;
        }
        case "overlap":
          set(
            "translate",
            `0 ${document.querySelector("header nav")!.getBoundingClientRect().top - box.y}px`,
          );
          break;
        case "clipped":
          // A button's minimum touch height otherwise wins over max-height.
          set("min-height", "0");
          set("max-height", "8px");
          set("overflow", "hidden");
          set("padding-block", "0");
          break;
        case "filename":
          set("text-overflow", "clip");
          break;
        case "contrast":
          set("color", "#eaeaea");
          set("background", "#ededed");
          break;
        case "focus":
          set("outline", "none");
          break;
      }
      return () => {
        if (previous === null) node.removeAttribute("style");
        else node.setAttribute("style", previous);
      };
    }, rule);
  return async () => {
    await undo.evaluate((restore) => restore());
    await undo.dispose();
  };
}
