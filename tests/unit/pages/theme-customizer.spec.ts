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
    wrapper.unmount();
  });
});
