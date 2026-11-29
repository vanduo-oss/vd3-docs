import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as vd3 from "@vanduo-oss/vd3";

/**
 * Verifies that key documented component props on docs reference pages exist
 * on the corresponding @vanduo-oss/vd3 component runtime props definition.
 */
const COMPONENT_PROP_CHECKS: Array<{
  page: string;
  componentName: keyof typeof vd3;
  expectedProps: string[];
}> = [
  {
    page: "src/pages/components/Modal.vue",
    componentName: "VdModal",
    expectedProps: ["open", "title", "size", "golden", "stableHeight", "glass"],
  },
  {
    page: "src/pages/components/GlobalSearch.vue",
    componentName: "VdGlobalSearch",
    expectedProps: [
      "adapter",
      "shortcut",
      "showAiToggle",
      "placeholder",
      "dialogLabel",
      "inputLabel",
      "resultsLabel",
      "hintText",
      "searchingText",
      "aiToggleLabel",
    ],
  },
  {
    page: "src/pages/components/Forms.vue",
    componentName: "VdInput",
    expectedProps: [
      "modelValue",
      "hint",
      "error",
      "revealPassword",
      "required",
      "variant",
      "size",
      "minlength",
      "maxlength",
      "autocapitalize",
      "spellcheck",
    ],
  },
  {
    page: "src/pages/components/Tabs.vue",
    componentName: "VdTabs",
    expectedProps: ["tabs", "modelValue", "animated", "duration"],
  },
  {
    page: "src/pages/components/Tooltip.vue",
    componentName: "VdTooltip",
    expectedProps: ["text", "position"],
  },
];

describe("docs component API prop contract", () => {
  for (const { page, componentName, expectedProps } of COMPONENT_PROP_CHECKS) {
    it(`${page} documents real props on ${String(componentName)}`, () => {
      const source = readFileSync(resolve(process.cwd(), page), "utf8");
      const comp = vd3[componentName] as {
        props?: Record<string, unknown>;
      };
      expect(comp).toBeDefined();
      const runtimeProps = Object.keys(comp.props ?? {});

      for (const propName of expectedProps) {
        expect(runtimeProps).toContain(propName);
        expect(source).toContain(propName);
      }
    });
  }
});
