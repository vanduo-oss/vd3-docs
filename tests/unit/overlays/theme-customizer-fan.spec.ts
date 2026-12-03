import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import VdThemeCustomizer from "@/shell/overlays/VdThemeCustomizer.vue";
import { useThemeStore } from "@/shell/stores/theme";

const originalMatchMedia = window.matchMedia;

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
    if (originalMatchMedia) window.matchMedia = originalMatchMedia;
    else Reflect.deleteProperty(window, "matchMedia");
  });

  it("renders swatches trigger and teleported Full Studio with 24 primaries, 12 neutrals, Split default, and favicon sync", () => {
    const { wrapper } = mountCustomizer();
    const trigger = wrapper.get("[data-theme-customizer-trigger]");
    expect(trigger.attributes("aria-label")).toBe("Open theme customizer");
    expect(trigger.find(".ph-swatches").exists()).toBe(true);

    const studio = document.body.querySelector(".vd-theme-customizer-studio");
    expect(studio).toBeTruthy();
    expect(studio?.classList.contains("size-full")).toBe(true);
    expect(studio?.classList.contains("glass-oola-smoke")).toBe(true);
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
    expect(studio?.querySelector("[data-studio-copy]")).toBeNull();
    expect(studio?.textContent).not.toContain("Copy");
    expect(studio?.querySelector(".tc-studio-title")?.textContent).toBe(
      "Theme Customizer",
    );
    wrapper.unmount();
  });

  it("persists Full / Compact studio size across desktop reloads in vanduo-studio-size", async () => {
    const first = mountCustomizer();
    const studio = () =>
      document.body.querySelector(".vd-theme-customizer-studio");
    expect(studio()?.classList.contains("size-full")).toBe(true);

    (
      studio()?.querySelector(
        '[data-studio-size="compact"]',
      ) as HTMLButtonElement
    ).click();
    await flushPromises();
    expect(window.localStorage.getItem("vanduo-studio-size")).toBe("compact");
    first.wrapper.unmount();
    document.body.innerHTML = "";

    const second = mountCustomizer();
    await flushPromises();
    expect(studio()?.classList.contains("size-compact")).toBe(true);
    second.wrapper.unmount();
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
    expect(studio()?.querySelector("[data-studio-copy]")).toBeNull();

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

  it("previews neutral on hover, reverts on leave, and commits on click", async () => {
    const { wrapper, theme } = mountCustomizer();
    const trigger = wrapper.get("[data-theme-customizer-trigger]");
    const studio = () =>
      document.body.querySelector(".vd-theme-customizer-studio");
    const initial = theme.neutral;
    const savedBefore = window.localStorage.getItem("vanduo-neutral-color");

    await trigger.trigger("click");
    await flushPromises();

    const obsidian = studio()?.querySelector(
      '[data-value="obsidian"]',
    ) as HTMLElement;
    obsidian.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    await flushPromises();
    expect(theme.neutral).toBe("obsidian");
    expect(document.documentElement.getAttribute("data-neutral")).toBe(
      "obsidian",
    );
    expect(window.localStorage.getItem("vanduo-neutral-color")).toBe(
      savedBefore,
    );

    studio()
      ?.querySelector('[aria-label="Neutral color"]')
      ?.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true }));
    await flushPromises();
    expect(theme.neutral).toBe(initial);
    expect(document.documentElement.getAttribute("data-neutral")).toBe(initial);
    expect(window.localStorage.getItem("vanduo-neutral-color")).toBe(
      savedBefore,
    );

    obsidian.click();
    await flushPromises();
    expect(theme.neutral).toBe("obsidian");
    expect(window.localStorage.getItem("vanduo-neutral-color")).toBe(
      "obsidian",
    );
    expect(studio()?.classList.contains("is-open")).toBe(true);
    wrapper.unmount();
  });

  it("opens compact below 768px and drops a manual size when the breakpoint is crossed", async () => {
    const state = { matches: true };
    const listeners = new Set<(event: MediaQueryListEvent) => void>();
    window.matchMedia = ((query: string) =>
      ({
        get matches() {
          return state.matches;
        },
        media: query,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: (
          _type: string,
          listener: (event: MediaQueryListEvent) => void,
        ) => {
          listeners.add(listener);
        },
        removeEventListener: (
          _type: string,
          listener: (event: MediaQueryListEvent) => void,
        ) => {
          listeners.delete(listener);
        },
        dispatchEvent: () => true,
      }) as MediaQueryList) as typeof window.matchMedia;

    const cross = (matches: boolean): void => {
      state.matches = matches;
      for (const listener of listeners) {
        listener({
          matches,
          media: "(max-width: 767px)",
        } as MediaQueryListEvent);
      }
    };

    const { wrapper } = mountCustomizer();
    const studio = () =>
      document.body.querySelector(".vd-theme-customizer-studio");

    expect(studio()?.classList.contains("size-compact")).toBe(true);

    (
      studio()?.querySelector('[data-studio-size="full"]') as HTMLButtonElement
    ).click();
    await flushPromises();
    expect(studio()?.classList.contains("size-full")).toBe(true);

    cross(false);
    await flushPromises();
    expect(studio()?.classList.contains("size-full")).toBe(true);

    cross(true);
    await flushPromises();
    expect(studio()?.classList.contains("size-compact")).toBe(true);
    wrapper.unmount();
  });
});
