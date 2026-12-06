import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import StepperPage from "@/pages/components/Stepper.vue";

const mountPage = () =>
  mount(StepperPage, {
    attachTo: document.body,
    global: {
      stubs: {
        DocCodeSnippet: true,
      },
    },
  });

describe("Stepper docs page", () => {
  it("renders the flagship interactive <VdStepper> card with working controls", async () => {
    const wrapper = mountPage();
    const card = wrapper.get("#demo-stepper-component");

    const stepper = card.get(".vd-stepper");
    expect(stepper.classes()).toContain("vd-stepper-clickable");
    expect(stepper.classes()).toContain("vd-stepper-animated");
    const items = stepper.findAll(".vd-stepper-item");
    expect(items).toHaveLength(4);
    expect(items[0].classes()).toContain("is-active");
    expect(items[0].attributes("aria-current")).toBe("step");

    const buttons = card.findAll("button");
    expect(buttons).toHaveLength(3);
    const [prevBtn, resetBtn, nextBtn] = buttons;
    // At step 0: Previous + Reset disabled, Next enabled.
    expect(prevBtn.attributes("disabled")).toBeDefined();
    expect(resetBtn.attributes("disabled")).toBeDefined();
    expect(nextBtn.attributes("disabled")).toBeUndefined();
    expect(nextBtn.text()).toContain("Next");

    // Advance to the final step: Next switches to Complete and disables.
    await nextBtn.trigger("click");
    await nextBtn.trigger("click");
    await nextBtn.trigger("click");
    expect(items[3].classes()).toContain("is-active");
    expect(items[0].classes()).toContain("is-completed");
    expect(items[0].find(".vd-stepper-circle").text()).not.toContain("1");
    expect(nextBtn.attributes("disabled")).toBeDefined();
    expect(nextBtn.text()).toContain("Complete");
    expect(prevBtn.attributes("disabled")).toBeUndefined();

    // Rewind: checkmarks swap back to step numbers.
    await prevBtn.trigger("click");
    expect(items[2].classes()).toContain("is-active");
    expect(items[3].classes()).not.toContain("is-completed");

    // Reset returns to step 0 with Previous disabled again.
    await resetBtn.trigger("click");
    expect(items[0].classes()).toContain("is-active");
    expect(prevBtn.attributes("disabled")).toBeDefined();

    // Clickable: clicking a step navigates directly.
    await items[2].trigger("click");
    expect(items[2].classes()).toContain("is-active");

    wrapper.unmount();
  });

  it("wires the horizontal useStepper demo with boundary-disabled buttons", async () => {
    const wrapper = mountPage();
    const card = wrapper.get("#demo-stepper-horizontal");
    const demo = card.get("#stepper-h-demo");
    const items = demo.findAll(".vd-stepper-item");
    expect(items).toHaveLength(4);
    // Initial markup: step index 2 is active.
    expect(items[2].classes()).toContain("is-active");

    const [prevBtn, nextBtn] = card.findAll("button");
    // Advance once -> last step, Next disables.
    await nextBtn.trigger("click");
    expect(items[3].classes()).toContain("is-active");
    expect(items[2].classes()).toContain("is-completed");
    expect(nextBtn.attributes("disabled")).toBeDefined();
    expect(prevBtn.attributes("disabled")).toBeUndefined();

    // Rewind to step 0 -> Previous disables, numbers are restored.
    await prevBtn.trigger("click");
    await prevBtn.trigger("click");
    await prevBtn.trigger("click");
    expect(items[0].classes()).toContain("is-active");
    expect(items[1].classes()).not.toContain("is-completed");
    expect(items[1].find(".vd-stepper-circle").text()).toContain("2");
    expect(prevBtn.attributes("disabled")).toBeDefined();

    wrapper.unmount();
  });

  it("pairs a vertical clickable stepper with the success/error modifier in an equal-height row", () => {
    const wrapper = mountPage();
    const vertical = wrapper.get("#demo-stepper-vertical");
    const vStepper = vertical.get(".vd-stepper");
    expect(vStepper.classes()).toContain("vd-stepper-vertical");
    expect(vStepper.classes()).toContain("vd-stepper-clickable");
    expect(vStepper.findAll(".vd-stepper-item")).toHaveLength(4);

    const success = wrapper.get("#demo-stepper-success");
    const sStepper = success.get(".vd-stepper");
    expect(sStepper.classes()).toContain("vd-stepper-success");
    expect(sStepper.findAll(".vd-stepper-item.is-error")).toHaveLength(1);

    // Equal-height 2-column row: both cards are flex-stretched to 100% height.
    for (const card of [vertical, success]) {
      expect(card.classes()).toContain("vd-card");
      expect(card.attributes("style")).toContain("height: 100%");
    }
    // Both in-card snippets are pushed to the bottom via margin-top: auto.
    for (const card of [vertical, success]) {
      const footer = card.find(".vd-card-body > div[style*='margin-top: auto']");
      expect(footer.exists()).toBe(true);
      expect(footer.findComponent(DocCodeSnippet).exists()).toBe(true);
    }

    wrapper.unmount();
  });

  it("feeds DocCodeSnippet only the allowed props (:vue / :html / :js)", () => {
    const wrapper = mountPage();
    const snippets = wrapper.findAllComponents(DocCodeSnippet);
    // flagship (vue), horizontal (html+js), vertical (vue), success (vue), wiring (js)
    expect(snippets.length).toBeGreaterThanOrEqual(5);
    for (const snippet of snippets) {
      const props = snippet.props() as Record<string, unknown>;
      expect(props.code).toBeUndefined();
      expect(props.ts).toBeUndefined();
      expect(props.language).toBeUndefined();
      expect(props.label).toBeUndefined();
      const used = ["html", "css", "js", "shell", "vue"].filter(
        (key) => typeof props[key] === "string" && props[key].length > 0,
      );
      expect(used.length).toBeGreaterThanOrEqual(1);
    }
    const vueSnippets = snippets.filter(
      (s) => typeof s.props("vue") === "string",
    );
    expect(vueSnippets.length).toBeGreaterThanOrEqual(3);
    for (const s of vueSnippets) {
      expect(s.props("vue")).toContain("VdStepper");
    }
    wrapper.unmount();
  });
});
