import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import ButtonPage from "@/pages/components/Button.vue";
import ButtonGroupsPage from "@/pages/components/ButtonGroups.vue";
import FlowPage from "@/pages/components/Flow.vue";

const buttonSrc = readFileSync("src/pages/components/Button.vue", "utf8");
const groupsSrc = readFileSync("src/pages/components/ButtonGroups.vue", "utf8");
const flowSrc = readFileSync("src/pages/components/Flow.vue", "utf8");

const mountPage = (page: unknown) =>
  mount(page as never, {
    global: {
      stubs: {
        DocCodeSnippet: true,
      },
    },
  });

describe("Wave 2 track D docs — Button / ButtonGroups / Flow", () => {
  it("keeps every DocCodeSnippet inside a .vd-card-body", () => {
    for (const page of [ButtonPage, ButtonGroupsPage, FlowPage]) {
      const wrapper = mountPage(page);
      const snippets = wrapper.findAllComponents(DocCodeSnippet);
      expect(snippets.length).toBeGreaterThan(0);
      for (const snippet of snippets) {
        expect(
          (snippet.vm.$el as HTMLElement).closest(".vd-card-body"),
          "DocCodeSnippet must live inside a .vd-card-body",
        ).not.toBeNull();
      }
      wrapper.unmount();
    }
  });

  it("uses VdIcon instead of <i class=\"ph …\"> everywhere", () => {
    for (const [name, src] of [
      ["Button", buttonSrc],
      ["ButtonGroups", groupsSrc],
      ["Flow", flowSrc],
    ] as const) {
      expect(src, `${name} still uses ph- icon markup`).not.toMatch(
        /<i\s+class="ph\s/,
      );
    }
  });

  it("Button: variants/sizes are equal-height flex cards with snippets pinned to the bottom", () => {
    expect(buttonSrc).toContain('class="vd-col-12 vd-col-md-6" style="display: flex"');
    expect(buttonSrc).toContain("height: 100%");
    expect(buttonSrc).toContain("margin-top: auto");
    // sizes row wrapped before the block button so it sits flush left
    expect(buttonSrc).toContain(
      'class="demo-control-row vd-mb-4" data-demo="sizes"',
    );
    // last <template> is the SFC root (snippet strings contain earlier ones)
    const tpl = buttonSrc.slice(buttonSrc.lastIndexOf("<template>"));
    expect(tpl.indexOf('data-demo="sizes"')).toBeLessThan(
      tpl.indexOf("vd-btn-block"),
    );
  });

  it("Button: variants grid shows neutral and brand outline buttons", () => {
    const wrapper = mountPage(ButtonPage);
    const grid = wrapper.get('[data-demo="variants"]');
    expect(grid.findAll(".vd-btn")).toHaveLength(9);
    expect(grid.find(".vd-btn-outline").exists()).toBe(true);
    expect(grid.find(".vd-btn-outline-primary").exists()).toBe(true);
    wrapper.unmount();
  });

  it("Button: icon buttons showcase sm/md/lg squares and the circle modifier", () => {
    const wrapper = mountPage(ButtonPage);
    const sizes = wrapper.get('[data-demo="icon-sizes"]');
    const classes = sizes.findAll(".vd-btn-icon").map((b) => b.classes());
    expect(classes[0]).toContain("vd-btn-sm");
    expect(classes[1]).not.toContain("vd-btn-sm");
    expect(classes[1]).not.toContain("vd-btn-lg");
    expect(classes[2]).toContain("vd-btn-lg");
    expect(wrapper.findAll(".vd-btn-icon.vd-btn-circle").length).toBe(2);
    wrapper.unmount();
  });

  it("Button source: API tables document neutral variant, circle/active/pressed/value", () => {
    for (const token of [
      '"neutral"',
      '":circle"',
      '":active"',
      '":pressed"',
      '":value"',
      ".vd-btn-circle",
      ".vd-btn-ghost-subtle",
    ]) {
      expect(buttonSrc).toContain(token);
    }
  });

  it("ButtonGroups: usage snippet is a Vue tab, not HTML", () => {
    expect(groupsSrc).toContain(':vue="vdBtnGroupUsage"');
    expect(groupsSrc).not.toContain(':html="vdBtnGroupUsage"');
  });

  it("ButtonGroups: segmented v-model toggle switches aria-pressed on click", async () => {
    const wrapper = mountPage(ButtonGroupsPage);
    const group = wrapper.get('[aria-label="Billing period"]');
    const buttons = group.findAll("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[1].attributes("aria-pressed")).toBe("true");
    expect(buttons[1].classes()).toContain("is-active");
    await buttons[0].trigger("click");
    expect(buttons[0].attributes("aria-pressed")).toBe("true");
    expect(buttons[0].classes()).toContain("is-active");
    expect(buttons[1].attributes("aria-pressed")).toBe("false");
    expect(buttons[1].classes()).not.toContain("is-active");
    wrapper.unmount();
  });

  it("ButtonGroups: toolbar mode renders role=toolbar with icon buttons", () => {
    const wrapper = mountPage(ButtonGroupsPage);
    const toolbar = wrapper.get('[role="toolbar"]');
    expect(toolbar.attributes("aria-label")).toBe("Text alignment");
    expect(toolbar.findAll(".vd-btn-icon")).toHaveLength(4);
    wrapper.unmount();
  });

  it("ButtonGroups: HTML segmented demo is interactive (One/Two/Three)", async () => {
    const wrapper = mountPage(ButtonGroupsPage);
    const group = wrapper.get('[aria-label="Segmented example"]');
    const buttons = group.findAll("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[1].classes()).toContain("is-active");
    expect(buttons[1].attributes("aria-pressed")).toBe("true");
    await buttons[2].trigger("click");
    expect(buttons[2].classes()).toContain("is-active");
    expect(buttons[2].attributes("aria-pressed")).toBe("true");
    expect(buttons[1].classes()).not.toContain("is-active");
    expect(buttons[1].attributes("aria-pressed")).toBe("false");
    wrapper.unmount();
  });

  it("ButtonGroups: API reference table sits in its own full-width row", () => {
    expect(groupsSrc).toMatch(/<div class="vd-row">\s*<div class="vd-col-12"[^>]*>\s*<div\s+class="vd-card demo-card"[\s\S]*?API Reference/);
  });

  it("Flow: every .vd-flow region has an aria-label and snippets live in card-bodies", () => {
    const wrapper = mountPage(FlowPage);
    const flows = wrapper.findAll(".vd-flow");
    expect(flows.length).toBe(6);
    for (const flow of flows) {
      expect(flow.attributes("aria-label")).toBeTruthy();
    }
    // autoplay VdFlow renders the WCAG pause/play toggle
    expect(wrapper.find(".vd-flow-pause").exists()).toBe(true);
    // overlay controls on the component card
    expect(wrapper.find('[aria-label="Featured stories"] .vd-flow-next').exists()).toBe(true);
    wrapper.unmount();
  });

  it("Flow source: showcases overlay controls + loop + indicators, and documents the v2 API", () => {
    expect(flowSrc).toContain('controls="overlay"');
    expect(flowSrc).toContain(":loop=");
    expect(flowSrc).toContain("autoplay");
    for (const prop of [
      '":loop"',
      '":fade"',
      '":autoplay"',
      '":interval"',
      '":indicators"',
      '":controls"',
      '":size"',
      "ariaLabel",
    ]) {
      expect(flowSrc).toContain(prop);
    }
    // uniform demo cards: compact & large also carry :html snippets
    expect(flowSrc).toContain(':html="compactHtml"');
    expect(flowSrc).toContain(':html="largeHtml"');
    expect(flowSrc).toContain('aria-label="Large Carousel"');
  });
});
