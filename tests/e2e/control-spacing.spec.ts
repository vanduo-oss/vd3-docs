import { test, expect } from "@playwright/test";
import { ROUTES } from "./routes";

const MIN_CLEAR_GAP = 8;

test.describe("demo control spacing", () => {
  for (const route of ROUTES) {
    test(`${route.label} keeps ${MIN_CLEAR_GAP}px between demo buttons`, async ({
      page,
    }) => {
      test.setTimeout(60_000);
      await page.goto(route.path, { waitUntil: "load" });
      const collisions = await page.evaluate((minGap) => {
        const root = document.querySelector("#docs-view .doc-content");
        if (!root) return [] as string[];

        const labelOf = (el: Element) =>
          (el.getAttribute("aria-label") || el.textContent || "")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 48);

        const usedLength = (el: HTMLElement, value: string) => {
          const probe = document.createElement("span");
          probe.style.position = "absolute";
          probe.style.inlineSize = value;
          el.appendChild(probe);
          const width = probe.getBoundingClientRect().width;
          probe.remove();
          return width;
        };

        const visualBox = (el: HTMLElement) => {
          const rect = el.getBoundingClientRect();
          let extra = 0;
          if (el.classList.contains("vd-btn-ring")) {
            const raw = getComputedStyle(el)
              .getPropertyValue("--vd-btn-ring-offset")
              .trim();
            extra = raw ? usedLength(el, raw) : 0;
          }
          return {
            left: rect.left - extra,
            right: rect.right + extra,
            top: rect.top,
            bottom: rect.bottom,
            label: labelOf(el) || el.tagName.toLowerCase(),
          };
        };

        const hits: string[] = [];
        const parents = new Set<Element>();
        for (const node of root.querySelectorAll(".vd-btn")) {
          const el = node as HTMLElement;
          if (
            el.closest(".vd-btn-group, .vd-code-snippet, .vd-dropdown-split")
          )
            continue;
          const rect = el.getBoundingClientRect();
          if (rect.width < 1 || rect.height < 1) continue;
          if (el.parentElement) parents.add(el.parentElement);
        }

        for (const parent of parents) {
          const boxes = [...parent.children]
            .filter(
              (child): child is HTMLElement =>
                child instanceof HTMLElement &&
                child.classList.contains("vd-btn") &&
                !child.closest(
                  ".vd-btn-group, .vd-code-snippet, .vd-dropdown-split",
                ),
            )
            .map(visualBox)
            .filter((box) => box.right - box.left > 1);

          for (let i = 0; i < boxes.length; i += 1) {
            for (let j = i + 1; j < boxes.length; j += 1) {
              const a = boxes[i];
              const b = boxes[j];
              const vertical =
                Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
              const minHeight = Math.min(a.bottom - a.top, b.bottom - b.top);
              if (vertical < minHeight * 0.5) continue;
              const left = a.left <= b.left ? a : b;
              const right = a.left <= b.left ? b : a;
              const clear = right.left - left.right;
              if (clear < minGap) {
                hits.push(
                  `${left.label} ↔ ${right.label} (${Math.round(clear)}px)`,
                );
              }
            }
          }
        }
        return hits;
      }, MIN_CLEAR_GAP);

      expect(collisions, collisions.join("\n")).toEqual([]);
    });
  }
});
