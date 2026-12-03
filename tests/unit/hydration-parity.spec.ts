import { describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import { mount } from "@vue/test-utils";
import { useDocsDockNarrow } from "@/shell/composables/useDocsDockNarrow";
import { useDocsColorScheme } from "@/shell/composables/useDocsColorScheme";

describe("SSR hydration parity", () => {
  it("useDocsDockNarrow starts false during setup before mount even when viewport is narrow", async () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
    let setupValue: boolean | null = null;
    try {
      const Host = defineComponent({
        setup() {
          const isNarrow = useDocsDockNarrow();
          setupValue = isNarrow.value;
          return () => h("div", String(isNarrow.value));
        },
      });
      const wrapper = mount(Host);
      expect(setupValue).toBe(false);
      await nextTick();
      // After mount it syncs to the real matchMedia result
      expect(wrapper.text()).toBe("true");
      wrapper.unmount();
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });

  it("useDocsColorScheme starts at SSR light baseline during setup and syncs on mount", async () => {
    document.documentElement.setAttribute("data-theme", "dark");
    document.documentElement.setAttribute("data-primary", "cyan");
    let setupScheme = "";
    let setupAccent = "";
    try {
      const Host = defineComponent({
        setup() {
          const { scheme, dockAccent } = useDocsColorScheme();
          setupScheme = scheme.value;
          setupAccent = dockAccent.value;
          return () => h("div", `${scheme.value}:${dockAccent.value}`);
        },
      });
      const wrapper = mount(Host);
      expect(setupScheme).toBe("light");
      expect(setupAccent).toBe("");
      await nextTick();
      expect(wrapper.text()).toBe("dark:teal");
      wrapper.unmount();
    } finally {
      document.documentElement.removeAttribute("data-theme");
      document.documentElement.removeAttribute("data-primary");
    }
  });
});
