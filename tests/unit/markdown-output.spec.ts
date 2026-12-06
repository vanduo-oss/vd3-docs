import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const hasDist = existsSync("dist/llms.txt");

describe("agent-readable markdown build output", () => {
  it.skipIf(!hasDist)(
    "emits clean .md sibling files, llms.txt, and llms-full.txt for key routes",
    () => {
      const buttonMd = readFileSync("dist/components/button.md", "utf8");
      expect(buttonMd).toMatch(/^---[\s\S]+---/);
      expect(buttonMd).toContain("Button");

      const goldenMd = readFileSync("dist/core/golden-sections.md", "utf8");
      expect(goldenMd).toContain("Golden Sections");

      const chartsMd = readFileSync("dist/canvas/charts.md", "utf8");
      expect(chartsMd).toContain("Charts");

      const llms = readFileSync("dist/llms.txt", "utf8");
      expect(llms).toContain("/components/button.md");
      expect(llms).toContain("/core/golden-sections.md");
      expect(llms).toContain("/canvas/charts.md");

      const llmsFull = readFileSync("dist/llms-full.txt", "utf8");
      expect(llmsFull.length).toBeGreaterThan(buttonMd.length);
    },
  );
});
