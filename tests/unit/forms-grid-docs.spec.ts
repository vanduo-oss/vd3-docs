import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import SliderPage from "@/pages/components/Slider.vue";
import SwitchPage from "@/pages/components/Switch.vue";
import GridSystemPage from "@/pages/core/GridSystem.vue";

const stubs = {
  DocCodeSnippet: true,
  RouterLink: true,
};

describe("Slider docs page", () => {
  it("renders the four showcase cards in balanced two-column rows", () => {
    const wrapper = mount(SliderPage, { global: { stubs } });
    for (const id of [
      "demo-slider-basic",
      "demo-slider-range",
      "demo-slider-ticks",
      "demo-slider-variants",
      "demo-slider-decimal",
      "demo-slider-disabled",
    ]) {
      expect(wrapper.find(`#${id}`).exists()).toBe(true);
    }
    // Every demo card sits in an equal-height flex column.
    const cols = wrapper.findAll(".vd-row > [class*='vd-col-md-6']");
    expect(cols.length).toBe(6);
    for (const col of cols) {
      expect(col.attributes("style")).toContain("display: flex");
    }
    wrapper.unmount();
  });

  it("fixes the decimal-steps card: labelled slider, single readout, no duplicate value bubble", () => {
    const wrapper = mount(SliderPage, { global: { stubs } });
    const card = wrapper.find("#demo-slider-decimal");
    const input = card.find('input[type="range"]');
    // Accessible name via label → aria-label on the input.
    expect(input.attributes("aria-label")).toBe("Zoom Level");
    // :show-value="false" → no .vd-slider-value readout inside the component…
    expect(card.find(".vd-slider-value").exists()).toBe(false);
    // …and exactly one crisp readout in the card copy.
    expect(card.findAll("p").map((p) => p.text())).toHaveLength(1);
    expect(card.find("p").text()).toContain("Zoom level:");
    wrapper.unmount();
  });

  it("renders the dual-thumb range slider with two inputs and formatted readout", () => {
    const wrapper = mount(SliderPage, { global: { stubs } });
    const card = wrapper.find("#demo-slider-range");
    expect(card.findAll('input[type="range"]')).toHaveLength(2);
    expect(card.find("p").text()).toContain("$80 – $360");
    wrapper.unmount();
  });

  it("shows ticks, sizes, status variants and a disabled slider", () => {
    const wrapper = mount(SliderPage, { global: { stubs } });
    expect(wrapper.find("#demo-slider-ticks .vd-slider-ticks").exists()).toBe(
      true,
    );
    expect(wrapper.find("#demo-slider-ticks .vd-slider-sm").exists()).toBe(
      true,
    );
    expect(wrapper.find("#demo-slider-ticks .vd-slider-lg").exists()).toBe(
      true,
    );
    for (const v of ["success", "warning", "danger"]) {
      expect(
        wrapper.find(`#demo-slider-variants .vd-slider-${v}`).exists(),
      ).toBe(true);
    }
    const disabled = wrapper.find("#demo-slider-disabled input[type='range']");
    expect(disabled.attributes("disabled")).toBeDefined();
    wrapper.unmount();
  });
});

describe("Switch docs page", () => {
  it("stacks the three size variants with room to breathe", () => {
    const wrapper = mount(SwitchPage, { global: { stubs } });
    const stack = wrapper.find("#demo-switch-sizes .vd-d-flex.vd-flex-col");
    expect(stack.exists()).toBe(true);
    expect(stack.classes()).toContain("vd-gap-4");
    const labels = stack.findAll("label.vd-form-switch");
    expect(labels).toHaveLength(3);
    expect(labels[0].classes()).toContain("vd-form-switch-sm");
    expect(labels[1].classes()).not.toContain("vd-form-switch-sm");
    expect(labels[1].classes()).not.toContain("vd-form-switch-lg");
    expect(labels[2].classes()).toContain("vd-form-switch-lg");
    wrapper.unmount();
  });

  it("pairs disabled-ON (tinted) with disabled-OFF beside the status variants", () => {
    const wrapper = mount(SwitchPage, { global: { stubs } });
    const disabled = wrapper.find("#demo-switch-disabled");
    const inputs = disabled.findAll("input[role='switch']");
    expect(inputs).toHaveLength(2);
    expect(inputs[0].attributes("disabled")).toBeDefined();
    expect((inputs[0].element as HTMLInputElement).checked).toBe(true); // Locked on
    expect(inputs[1].attributes("disabled")).toBeDefined();
    expect((inputs[1].element as HTMLInputElement).checked).toBe(false); // Locked off
    // Disabled-ON keeps the tinted primary pill (no variant class = primary).
    expect(inputs[0].element.closest("label")!.className).not.toContain(
      "vd-form-switch-success",
    );

    const variants = wrapper.find("#demo-switch-variants");
    for (const v of ["secondary", "success", "warning", "danger"]) {
      expect(variants.find(`label.vd-form-switch-${v}`).exists()).toBe(true);
    }
    expect(variants.find("label.vd-form-switch").exists()).toBe(true); // primary
    wrapper.unmount();
  });
});

describe("GridSystem docs page", () => {
  it("scales the five container tiers proportionally with pixel badges", () => {
    const wrapper = mount(GridSystemPage, { global: { stubs } });
    const bars = wrapper.findAll(".container-bar");
    expect(bars).toHaveLength(5);
    const expected = [
      ["vd-container-sm", "521px · Lucas", 521],
      ["vd-container-md", "610px · Fib", 610],
      ["vd-container-lg", "987px · Fib", 987],
      ["vd-container-xl", "1364px · Lucas", 1364],
      ["vd-container-2xl", "1597px · Fib", 1597],
    ] as const;
    bars.forEach((bar, i) => {
      const [cls, badge, px] = expected[i];
      expect(bar.find("code").text()).toBe(`.${cls}`);
      expect(bar.find(".container-badge").text()).toBe(badge);
      const style = bar.attributes("style") ?? "";
      const ratio = Number(
        /--container-ratio:\s*([\d.]+)/.exec(style)?.[1] ?? "NaN",
      );
      expect(ratio).toBeCloseTo(px / 1597, 6);
      expect(style).toContain(`--container-px: ${px}px`);
    });
    // Live breakpoint-tier badge is present.
    expect(wrapper.find(".container-live-badge").exists()).toBe(true);
    wrapper.unmount();
  });

  it("gives both comparison boxes an explicit bordered surface", () => {
    const wrapper = mount(GridSystemPage, { global: { stubs } });
    expect(wrapper.findAll(".vd-box.compare-box")).toHaveLength(2);
    wrapper.unmount();
  });

  it("keeps order-utility tokens unbreakable via compact order cells", () => {
    const wrapper = mount(GridSystemPage, { global: { stubs } });
    const cells = wrapper.findAll(".order-demo .order-cell");
    expect(cells).toHaveLength(5);
    const codes = cells.map((c) => c.find("code").text());
    expect(codes).toEqual([
      ".vd-order-3",
      ".vd-order-1",
      ".vd-order-2",
      ".vd-order-last",
      ".vd-order-first",
    ]);
    wrapper.unmount();
  });
});
