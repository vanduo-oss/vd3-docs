import { ViteSSG } from "vite-ssg";
import { createPinia } from "pinia";
import { VanduoVue } from "@vanduo-oss/vd3";
import App from "./App.vue";
import {
  DOCS_DEFAULT_PRIMARY_DARK,
  DOCS_DEFAULT_PRIMARY_LIGHT,
} from "./constants/docsPrimary";
import { buildRoutes } from "./router";
import { createNavigation, navigationKey } from "./navigation";
import "@vanduo-oss/vd3/css";
import "@vanduo-oss/vd3-charts/css";
import "@vanduo-oss/vd3-flowchart/css";
import "./styles/docs.css";
import "./styles/app.css";

const routes = buildRoutes();

export const createApp = ViteSSG(
  App,
  {
    // vite-ssg feeds this to the vue-router history base
    // (createWebHistory(routerOptions.base)); WITHOUT it the router defaults to
    // "/" even when the site is built under a sub-path, which breaks RouterLinks
    // and hydrates the root as NotFound. import.meta.env.BASE_URL is "/" locally
    // and on the vd3.vanduo.dev Cloudflare Pages deploy (override with
    // VITE_BASE only when testing a non-root layout).
    base: import.meta.env.BASE_URL,
    routes,
    scrollBehavior(to, _from, savedPosition) {
      // Preserve position on browser back/forward
      if (savedPosition) return savedPosition;
      // Honor deep-link anchors (read computed scroll-margin-top when present
      // so mobile sticky sidebar controls are cleared, falling back to 80px)
      if (to.hash) {
        let top = 80;
        if (typeof document !== "undefined") {
          try {
            const el = document.querySelector(to.hash);
            if (el) {
              const margin = parseFloat(getComputedStyle(el).scrollMarginTop);
              if (Number.isFinite(margin) && margin > 0) top = margin;
            }
          } catch {
            // Invalid CSS selector in hash — keep default offset.
          }
        }
        return { el: to.hash, top, behavior: "instant" };
      }
      // Default: jump to top of the new page (instant, since html has
      // scroll-behavior: smooth which would otherwise animate the jump)
      return { top: 0, behavior: "instant" };
    },
  },
  async ({ app, router, isClient, initialState }) => {
    app.use(createPinia());
    const navigation = createNavigation(router, isClient);
    app.provide(navigationKey, navigation);
    app.onUnmount(navigation.dispose);
    // Docs first-paint defaults: Ink in light, cyan in dark.
    // Per-scheme primaries are persisted in the theme store. Per-mode neutral
    // (stone in light, charcoal in dark) is also handled there; the engine has
    // no NEUTRAL_DARK default. Dark + green still gets logo-green accent pins
    // in docs.css when the user picks green.
    app.use(VanduoVue, {
      themePersistence: false,
      themeDefaults: {
        PRIMARY_MODE: "split",
        PRIMARY_LIGHT: DOCS_DEFAULT_PRIMARY_LIGHT,
        PRIMARY_DARK: DOCS_DEFAULT_PRIMARY_DARK,
        FONT: "nunito",
      },
    });

    // VD3 UI is fully standalone: the components/composables are pure Vue with no
    // window.Vanduo* IIFE runtime to bootstrap, so there is nothing to load here.

    // Page <title> is managed per route by @unhead in App.vue (so it stays in
    // sync with the SSG-baked title and the "— VD3 UI" suffix).

    if (import.meta.env.SSR && initialState) {
      initialState.pinia = {};
    }
  },
);
