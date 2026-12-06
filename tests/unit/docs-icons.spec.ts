import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { DOCS_ICON_PACKS } from "@/shell/icons/iconPacks";

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = resolve(here, "..", "..", "src");

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(vue|ts)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe("vd3-docs icon coverage across all 5 packs", () => {
  it("resolves every static <VdIcon> and nav icon in Phosphor, Lucide, Material, Heroicons, and Tabler", async () => {
    for (const pack of DOCS_ICON_PACKS) {
      await pack.load?.();
    }

    const used = new Set<string>();
    for (const file of walk(srcDir)) {
      const content = readFileSync(file, "utf8");
      for (const m of content.matchAll(/<VdIcon[^>]*(?<!:)\bname="([a-z0-9-]+)"/g)) {
        used.add(m[1]);
      }
      if (file.endsWith("nav.ts") || file.endsWith("docs.config.ts")) {
        for (const m of content.matchAll(/icon:\s*"([a-z0-9-]+)"/g)) {
          used.add(m[1].replace(/^ph-/, ""));
        }
      }
    }

    expect(used.size).toBeGreaterThan(100);

    const missing: string[] = [];
    for (const name of used) {
      for (const pack of DOCS_ICON_PACKS) {
        if (!pack.resolve(name, { filled: false })) {
          missing.push(`${pack.key}:${name}`);
        }
      }
    }

    expect(missing, `Missing docs icon resolutions: ${missing.join(", ")}`).toEqual([]);
  });
});
