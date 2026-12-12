import { readFileSync } from "node:fs";
import { createPinia } from "pinia";
import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import Home from "@/pages/home.vue";

const ALL_SURFACES = [
  "mesh",
  "stripe",
  "noise",
  "aurora",
  "dots",
  "grid",
  "phi-radial",
  "golden-wave",
  "fib-lattice",
  "golden-prism",
  "phyllotaxis",
  "spiral",
  "vortex",
  "caustic",
];

describe("home chapter story", () => {
  it("renders all 11 chapters, 14 live surfaces, Fibonacci hues, and zero Phosphor or --vd-oc-* leftovers", () => {
    const wrapper = mount(Home, {
      global: {
        plugins: [createPinia()],
        stubs: {
          RouterLink: {
            props: ["to"],
            template: '<a :href="to"><slot /></a>',
          },
          Vd3Mark: true,
        },
      },
    });

    const chapters = wrapper.findAll("[data-home-chapter]");
    expect(chapters).toHaveLength(11);
    expect(chapters.map((c) => c.attributes("data-home-chapter"))).toEqual([
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "09",
      "10",
      "11",
    ]);

    const surfaceTiles = wrapper
      .findAll("[data-surface-tile]")
      .map((el) => el.attributes("data-surface-tile"));
    expect(surfaceTiles).toEqual(ALL_SURFACES);

    const html = wrapper.html();
    expect(html).toContain("--vd-fib-red-7");
    expect(html).not.toContain("--vd-oc-");
    expect(html).not.toMatch(/class="[^"]*\bph\b/);

    const src = readFileSync("src/pages/home.vue", "utf8");
    expect(src).not.toContain("--vd-oc-");
    expect(src).not.toContain('<i class="ph');

    wrapper.unmount();
  });
});
