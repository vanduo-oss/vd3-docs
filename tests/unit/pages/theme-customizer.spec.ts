import { afterEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import ThemeCustomizerPage from "@/pages/components/ThemeCustomizer.vue";

describe("Theme Customizer docs page", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it("keeps Copy on the Studio Unfold demo", () => {
    class ResizeObserverStub {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    }
    vi.stubGlobal("ResizeObserver", ResizeObserverStub);

    const wrapper = mount(ThemeCustomizerPage, {
      global: {
        stubs: {
          DocCodeSnippet: true,
          RouterLink: true,
        },
      },
    });

    const copy = document.body.querySelector(
      ".vd-theme-customizer-studio [data-studio-copy]",
    );
    expect(copy).not.toBeNull();
    expect(copy?.querySelector("span")?.textContent).toBe("Copy");
    expect(
      document.body.querySelector(".vd-theme-customizer-studio .tc-studio-title")
        ?.textContent,
    ).toBe("Theme Customizer");

    // Interactive motion sequence, Fibonacci speed (1x/2x/3x/5x), and glass pills
    expect(wrapper.findAll("[data-demo-studio-motion]").length).toBe(5);
    expect(
      wrapper.findAll("[data-demo-studio-speed]").map((b) => b.text()),
    ).toEqual(["1×", "2×", "3×", "5×"]);
    expect(wrapper.findAll("[data-demo-studio-glass]").length).toBe(5);
    wrapper.unmount();
  });
});
