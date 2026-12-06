import { describe, expect, it } from "vitest";
import { buildRoutes } from "@/router";
import { nav, flattenNav } from "@/nav";

describe("router", () => {
  it("buildRoutes emits one route per page plus one per section", () => {
    const routes = buildRoutes();
    const sectionCount = flattenNav(nav).length;
    // +7: /quick-start redirect, /guides/vanduo-ecosystem legacy redirect,
    // /components/icon legacy redirect, /components/expanding-cards legacy redirect,
    // /effects/liquid-gradient legacy redirect, /404 (Pages not-found file), not-found
    expect(routes.length).toBe(nav.pages.length + sectionCount + 7);
  });

  it("every route has a meta.title", () => {
    const routes = buildRoutes();
    for (const route of routes) {
      expect(route.meta?.title).toBeTypeOf("string");
    }
  });
});
