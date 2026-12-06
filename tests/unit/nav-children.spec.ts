import { describe, expect, it } from "vitest";
import { flattenNav, nav } from "@/nav";
import { buildRoutes } from "@/router";

describe("nav.pages.children & cbun ownership", () => {
  it("removes canvas category from Components tab and places charts/flowchart under cbun.children", () => {
    const componentsTab = nav.tabs.find((t) => t.id === "components");
    expect(
      componentsTab?.categories.find((c) => c.id === "canvas"),
    ).toBeUndefined();

    const cbun = nav.pages.find((p) => p.id === "cbun");
    expect(cbun?.children?.map((c) => c.id)).toEqual(["charts", "flowchart"]);
    expect(cbun?.children?.map((c) => c.route)).toEqual([
      "/canvas/charts",
      "/canvas/flowchart",
    ]);

    const flatRoutes = flattenNav(nav).map((s) => s.route);
    expect(flatRoutes.filter((r) => r === "/canvas/charts")).toHaveLength(1);
    expect(flatRoutes.filter((r) => r === "/canvas/flowchart")).toHaveLength(1);
    expect(flatRoutes).toContain("/core/golden-sections");
  });

  it("emits layout: 'child' routes for cbun children once without duplicates", () => {
    const routes = buildRoutes();
    for (const path of ["/canvas/charts", "/canvas/flowchart"]) {
      const matches = routes.filter((r) => r.path === path);
      expect(matches).toHaveLength(1);
      expect(matches[0].meta?.layout).toBe("child");
      expect(matches[0].meta?.category).toBe("Canvas Components Bundle");
    }
  });
});
