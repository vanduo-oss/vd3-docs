import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { mount } from "@vue/test-utils";
import { VdDatepicker, VdTimepicker } from "@vanduo-oss/vd3";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import DatepickerPage from "@/pages/components/Datepicker.vue";
import TimepickerPage from "@/pages/components/Timepicker.vue";

const ALLOWED_SNIPPET_PROPS = new Set([
  "html",
  "css",
  "js",
  "shell",
  "vue",
  "default-open",
  "toggle-label",
]);
// Fallthrough attrs (Vue applies them to the root), not snippet props.
const FALLTHROUGH_ATTRS = new Set(["style", "class"]);

function snippetPropsOf(source: string): string[] {
  const props: string[] = [];
  for (const m of source.matchAll(/<DocCodeSnippet\b([^>]*)>/g)) {
    for (const attr of m[1].matchAll(/(:?[a-zA-Z-]+)=/g)) {
      const name = attr[1].replace(/^:/, "");
      if (!FALLTHROUGH_ATTRS.has(name)) props.push(name);
    }
  }
  return props;
}

describe("Datepicker docs page", () => {
  const source = readFileSync(
    resolve(process.cwd(), "src/pages/components/Datepicker.vue"),
    "utf8",
  );

  const mountPage = () =>
    mount(DatepickerPage, {
      attachTo: document.body,
      global: { stubs: { DocCodeSnippet: true } },
    });

  it("showcases <VdDatepicker> popup, range and inline variants", () => {
    const wrapper = mountPage();
    const pickers = wrapper.findAllComponents(VdDatepicker);
    expect(pickers).toHaveLength(3);
    expect(pickers[0].props("label")).toBe("Event Date");
    expect(pickers[1].props("range")).toBe(true);
    expect(pickers[2].props("inline")).toBe(true);
    wrapper.unmount();
  });

  it("keeps the useDatepicker HTML inputs with min/max, format and footer attrs", () => {
    const wrapper = mountPage();
    const inputs = wrapper.findAll("[data-vd-datepicker]");
    expect(inputs).toHaveLength(2);
    expect(inputs[0].attributes("data-vd-datepicker-min")).toBe("2026-05-01");
    expect(inputs[0].attributes("data-vd-datepicker-max")).toBe("2026-05-31");
    expect(inputs[1].attributes("data-vd-datepicker-format")).toBe(
      "MM/DD/YYYY",
    );
    expect(inputs[1].attributes("data-vd-datepicker-footer")).toBe("true");
    wrapper.unmount();
  });

  it("uses balanced 2-column rows and bottom-anchored snippets", () => {
    const wrapper = mountPage();
    expect(wrapper.findAll(".vd-col-12.vd-col-md-6")).toHaveLength(4);
    expect(wrapper.findAll(".vd-col-md-4").length).toBe(0);
    const snippets = wrapper.findAllComponents(DocCodeSnippet);
    expect(snippets.length).toBeGreaterThanOrEqual(4);
    for (const snippet of snippets) {
      expect(
        snippet.props("vue") ?? snippet.props("html") ?? snippet.props("js"),
      ).toBeTruthy();
    }
    wrapper.unmount();
  });

  it('passes only allowed props to DocCodeSnippet and uses no <i class="ph">', () => {
    for (const prop of snippetPropsOf(source)) {
      expect(ALLOWED_SNIPPET_PROPS.has(prop), `prop ${prop}`).toBe(true);
    }
    expect(source).not.toMatch(/<i class="ph/);
    expect(source).toContain("<VdDatepicker");
    expect(source).toContain("useDatepicker");
  });
});

describe("Timepicker docs page", () => {
  const source = readFileSync(
    resolve(process.cwd(), "src/pages/components/Timepicker.vue"),
    "utf8",
  );

  const mountPage = () =>
    mount(TimepickerPage, {
      attachTo: document.body,
      global: { stubs: { DocCodeSnippet: true } },
    });

  it("showcases <VdTimepicker> 12h/24h columns and inline variants", () => {
    const wrapper = mountPage();
    const pickers = wrapper.findAllComponents(VdTimepicker);
    expect(pickers).toHaveLength(3);
    expect(pickers[0].props("format")).toBe("12h");
    expect(pickers[1].props("format")).toBe("24h");
    expect(pickers[2].props("inline")).toBe(true);
    expect(pickers[2].props("step")).toBe(5);
    wrapper.unmount();
  });

  it("keeps the useTimepicker HTML inputs (list + columns modes)", () => {
    const wrapper = mountPage();
    const inputs = wrapper.findAll("[data-vd-timepicker]");
    expect(inputs).toHaveLength(2);
    expect(inputs[0].attributes("data-vd-timepicker-step")).toBe("15");
    expect(inputs[0].attributes("data-vd-timepicker-footer")).toBe("true");
    expect(inputs[1].attributes("data-vd-timepicker-mode")).toBe("columns");
    wrapper.unmount();
  });

  it("uses balanced 2-column rows (no 3-narrow-column layout)", () => {
    const wrapper = mountPage();
    expect(wrapper.findAll(".vd-col-12.vd-col-md-6")).toHaveLength(4);
    expect(wrapper.findAll(".vd-col-md-4").length).toBe(0);
    wrapper.unmount();
  });

  it('passes only allowed props to DocCodeSnippet and uses no <i class="ph">', () => {
    for (const prop of snippetPropsOf(source)) {
      expect(ALLOWED_SNIPPET_PROPS.has(prop), `prop ${prop}`).toBe(true);
    }
    expect(source).not.toMatch(/<i class="ph/);
    expect(source).toContain("<VdTimepicker");
    expect(source).toContain("useTimepicker");
  });
});
