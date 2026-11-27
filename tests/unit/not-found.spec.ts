import { describe, expect, it } from "vitest";
import { mount, RouterLinkStub } from "@vue/test-utils";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import NotFoundPage from "@/pages/not-found.vue";

describe("not-found.vue", () => {
  it("references vd3.vanduo.dev and uses only shipped vd3 CSS classes", () => {
    const wrapper = mount(NotFoundPage, {
      global: { stubs: { RouterLink: RouterLinkStub } },
    });

    expect(wrapper.text()).toContain("vd3.vanduo.dev");
    expect(wrapper.text()).not.toMatch(/(?<!vd3\.)vanduo\.dev/);

    const vd3Css = readFileSync(
      resolve(process.cwd(), "node_modules/@vanduo-oss/vd3/dist/vd3.min.css"),
      "utf8",
    );
    const usedVdClasses = new Set<string>();
    const rootEl = wrapper.element as HTMLElement;
    rootEl.querySelectorAll("[class]").forEach((el: Element) => {
      el.classList.forEach((cls: string) => {
        if (cls.startsWith("vd-")) usedVdClasses.add(cls);
      });
    });
    rootEl.classList.forEach((cls: string) => {
      if (cls.startsWith("vd-")) usedVdClasses.add(cls);
    });

    for (const cls of usedVdClasses) {
      expect(vd3Css, `Missing vd3 CSS selector for .${cls}`).toContain(
        `.${cls}`,
      );
    }
  });
});
