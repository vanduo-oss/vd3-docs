import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import VdThemeCustomizer from "@/overlays/VdThemeCustomizer.vue";
import { useThemeStore } from "@/stores/theme";

const mountCustomizer = () => {
  setActivePinia(createPinia());
  const theme = useThemeStore();
  theme.init();

  const wrapper = mount(VdThemeCustomizer, {
    attachTo: document.body,
  });

  return { wrapper, theme };
};

describe("VdThemeCustomizer Studio Unfold overlay", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.setAttribute("data-docs-dock", "bottom");
  });

  afterEach(() => {
    document.documentElement.removeAttribute("data-docs-dock");
    document.head
      .querySelectorAll('link[rel="icon"]')
      .forEach((l) => l.remove());
    document.body.innerHTML = "";
    window.localStorage.clear();
  });

  it("renders swatches trigger and teleported Full Studio with 24 primaries, 12 neutrals, Split default, and favicon sync", () => {
    const { wrapper } = mountCustomizer();
    const trigger = wrapper.get("[data-theme-customizer-trigger]");
    expect(trigger.attributes("aria-label")).toBe("Open theme customizer");
    expect(trigger.find(".ph-swatches").exists()).toBe(true);

    const studio = document.body.querySelector(".vd-theme-customizer-studio");
    expect(studio).toBeTruthy();
    expect(studio?.classList.contains("size-full")).toBe(true);
    expect(studio?.querySelector(".vd-tc-studio-ghost")).toBeNull();
    expect(
      studio?.querySelector(".vd-tc-studio-surface .tc-studio-inner"),
    ).toBeTruthy();
    expect(
      studio?.querySelectorAll(
        '.vd-color-rosette.is-blade[aria-label="Primary color"] .vd-color-rosette-item',
      ).length,
    ).toBe(24);
    expect(
      studio?.querySelectorAll(
        '.vd-color-rosette.is-blade[aria-label="Neutral color"] .vd-color-rosette-item',
      ).length,
    ).toBe(12);
    expect(studio?.querySelector("[data-split-readout]")).toBeTruthy();
    expect(
      studio?.querySelectorAll(".tc-studio-cards-font .vd-tc-studio-card")
        .length,
    ).toBe(6);
    expect(
      studio?.querySelectorAll(".tc-studio-cards-radius .vd-tc-studio-card")
        .length,
    ).toBe(5);
    expect(
      studio?.querySelectorAll(".vd-tc-studio-slider .tc-studio-slider-stop")
        .length,
    ).toBe(4);
    expect(
      document.head.querySelector('link[rel="icon"]')?.getAttribute("href"),
    ).toMatch(/^data:image\/svg\+xml/);
    wrapper.unmount();
  });

  it("opens studio on trigger click, toggles Compact mode, and closes on Escape", async () => {
    const { wrapper } = mountCustomizer();
    const trigger = wrapper.get("[data-theme-customizer-trigger]");
    const studio = () =>
      document.body.querySelector(".vd-theme-customizer-studio");

    await trigger.trigger("click");
    await flushPromises();
    expect(studio()?.classList.contains("is-open")).toBe(true);
    expect(studio()?.classList.contains("fan-up")).toBe(true);

    (
      studio()?.querySelector(
        '[data-studio-size="compact"]',
      ) as HTMLButtonElement
    ).click();
    await flushPromises();
    expect(studio()?.classList.contains("size-compact")).toBe(true);
    expect(
      studio()?.querySelectorAll(
        '.vd-color-rosette.is-dot[aria-label="Primary color"] .vd-color-rosette-item',
      ).length,
    ).toBe(24);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await flushPromises();
    expect(studio()?.classList.contains("is-open")).toBe(false);
    wrapper.unmount();
  });

  it("maps dock edge to unfold direction", async () => {
    const { wrapper } = mountCustomizer();
    const trigger = wrapper.get("[data-theme-customizer-trigger]");
    const studio = () =>
      document.body.querySelector(".vd-theme-customizer-studio");

    const cases: Array<[string, string]> = [
      ["bottom", "fan-up"],
      ["top", "fan-down"],
      ["left", "fan-right"],
      ["right", "fan-left"],
    ];

    for (const [edge, dirClass] of cases) {
      document.documentElement.setAttribute("data-docs-dock", edge);
      await trigger.trigger("click");
      await flushPromises();
      expect(studio()?.classList.contains(dirClass)).toBe(true);
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
      await flushPromises();
    }
    wrapper.unmount();
  });

  it("persists primary, Unified | Split mode, neutral, font, radius, and motion picks through the theme store", async () => {
    const { wrapper, theme } = mountCustomizer();
    const trigger = wrapper.get("[data-theme-customizer-trigger]");
    const studio = () =>
      document.body.querySelector(".vd-theme-customizer-studio");

    await trigger.trigger("click");
    await flushPromises();

    (
      studio()?.querySelector('[data-color="crimson"]') as HTMLButtonElement
    ).click();
    (
      studio()?.querySelector(
        '[data-primary-mode="unified"]',
      ) as HTMLButtonElement
    ).click();
    (
      studio()?.querySelector('[data-value="obsidian"]') as HTMLButtonElement
    ).click();
    (
      studio()?.querySelector(
        '[data-font-option="jetbrains-mono"]',
      ) as HTMLButtonElement
    ).click();
    (
      studio()?.querySelector('[data-radius="0.25"]') as HTMLButtonElement
    ).click();
    (
      studio()?.querySelector('[data-motion="full"]') as HTMLButtonElement
    ).click();
    await flushPromises();

    expect(theme.primary).toBe("crimson");
    expect(theme.primaryMode).toBe("unified");
    expect(theme.primaryLight).toBe("crimson");
    expect(theme.primaryDark).toBe("crimson");
    expect(theme.neutral).toBe("obsidian");
    expect(theme.font).toBe("jetbrains-mono");
    expect(theme.radius).toBe("0.25");
    expect(theme.motion).toBe("full");
    expect(window.localStorage.getItem("vanduo-primary-mode")).toBe("unified");
    expect(window.localStorage.getItem("vanduo-neutral-color")).toBe(
      "obsidian",
    );
    expect(window.localStorage.getItem("vanduo-font-preference")).toBe(
      "jetbrains-mono",
    );
    expect(window.localStorage.getItem("vanduo-radius")).toBe("0.25");
    expect(window.localStorage.getItem("vanduo-motion")).toBe("full");
    expect(studio()?.classList.contains("is-open")).toBe(true);
    wrapper.unmount();
  });

  it("previews primary on hover and reverts on dismiss without pick", async () => {
    const { wrapper, theme } = mountCustomizer();
    const trigger = wrapper.get("[data-theme-customizer-trigger]");
    const studio = () =>
      document.body.querySelector(".vd-theme-customizer-studio");
    const initial = theme.primary;

    await trigger.trigger("click");
    await flushPromises();

    const cobalt = studio()?.querySelector(
      '[data-color="cobalt"]',
    ) as HTMLElement;
    cobalt.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    await flushPromises();
    expect(theme.primary).toBe("cobalt");

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await flushPromises();
    expect(theme.primary).toBe(initial);
    wrapper.unmount();
  });
});
