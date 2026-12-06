import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PAGES_DIR = path.resolve(__dirname, "../../src/pages");

function collectVueFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectVueFiles(full));
    } else if (entry.name.endsWith(".vue")) {
      results.push(full);
    }
  }
  return results.sort();
}

function extractSfcTemplate(source: string): { template: string; startLine: number } {
  const scriptEnd = source.indexOf("</script>");
  const tplStart = source.indexOf("<template>", scriptEnd > -1 ? scriptEnd : 0);
  const tplEnd = source.lastIndexOf("</template>");
  if (tplStart === -1 || tplEnd === -1) {
    return { template: "", startLine: 1 };
  }
  return {
    template: source.slice(tplStart, tplEnd + "</template>".length),
    startLine: source.slice(0, tplStart).split("\n").length,
  };
}

const DEAD_VD_LAYOUT_CLASS =
  /^vd-(align-items-\S+|justify-content-\S+|flex|flex-1|ms-\S+|me-\S+|h-100|w-100|mb-10|mb-1|mt-0|mt-1|g-\S+|py-\S+|px-\S+)$/;

const TIGHT_GAP_CLASS = /^(?:vd-)?gap-[123]$/;

describe("Docs pages spacing contract", () => {
  const files = collectVueFiles(PAGES_DIR);

  it("uses zero dead vd-* layout, alignment, or spacing utility classes", () => {
    const violations: string[] = [];

    for (const file of files) {
      const rel = path.relative(PAGES_DIR, file);
      const src = fs.readFileSync(file, "utf8");
      const { template, startLine } = extractSfcTemplate(src);
      if (!template) continue;

      for (const match of template.matchAll(/(?<![:\w-])class="([^"]+)"/gs)) {
        const value = match[1].replace(/\s+/g, " ").trim();
        const line = startLine + template.slice(0, match.index).split("\n").length - 1;
        for (const cls of value.split(" ").filter(Boolean)) {
          if (DEAD_VD_LAYOUT_CLASS.test(cls)) {
            violations.push(`${rel}:${line}: dead class "${cls}" in "${value}"`);
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("avoids cramped gap-[123] utilities on flex/inline layout containers", () => {
    const violations: string[] = [];

    for (const file of files) {
      const rel = path.relative(PAGES_DIR, file);
      const src = fs.readFileSync(file, "utf8");
      const { template, startLine } = extractSfcTemplate(src);
      if (!template) continue;

      for (const match of template.matchAll(/(?<![:\w-])class="([^"]+)"/gs)) {
        const value = match[1].replace(/\s+/g, " ").trim();
        const classes = value.split(" ").filter(Boolean);
        const hasFlexOrInline =
          classes.includes("vd-d-flex") ||
          classes.includes("d-flex") ||
          classes.includes("vd-inline") ||
          classes.includes("vd-d-inline-flex");
        if (!hasFlexOrInline) continue;

        if (classes.some((c) => TIGHT_GAP_CLASS.test(c))) {
          const line = startLine + template.slice(0, match.index).split("\n").length - 1;
          violations.push(`${rel}:${line}: cramped flex gap in "${value}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
