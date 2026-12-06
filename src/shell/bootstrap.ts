import { createPinia } from "pinia";
import type { App } from "vue";
import type { Router, RouterScrollBehavior } from "vue-router";
import { VanduoVue } from "@vanduo-oss/vd3";
import { docsConfig } from "@/docs.config";
import {
  DOCS_DEFAULT_PRIMARY_DARK,
  DOCS_DEFAULT_PRIMARY_LIGHT,
} from "./constants/docsPrimary";
import { DOCS_ICON_PACKS } from "./icons/iconPacks";
import { createNavigation, navigationKey } from "./navigation";
import { DOCS_PALETTE_OPTIONS } from "./styles/palettes";

export const docsScrollBehavior: RouterScrollBehavior = (
  to,
  _from,
  savedPosition,
) => {
  if (savedPosition) return savedPosition;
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
  return { top: 0, behavior: "instant" };
};

export interface SetupDocsShellContext {
  app: App;
  router: Router;
  isClient: boolean;
  initialState?: Record<string, unknown>;
}

export function setupDocsShell({
  app,
  router,
  isClient,
  initialState,
}: SetupDocsShellContext): void {
  app.use(createPinia());
  const navigation = createNavigation(router, isClient);
  app.provide(navigationKey, navigation);
  app.onUnmount(navigation.dispose);

  app.use(VanduoVue, {
    themePersistence: false,
    ...(docsConfig.theme.storagePrefix
      ? { storagePrefix: docsConfig.theme.storagePrefix }
      : {}),
    paletteOptions: DOCS_PALETTE_OPTIONS,
    iconPackOptions: DOCS_ICON_PACKS,
    defaultIconPack: "phosphor",
    themeDefaults: {
      PALETTE: "fibonacci",
      PRIMARY_MODE: "split",
      PRIMARY_LIGHT: DOCS_DEFAULT_PRIMARY_LIGHT,
      PRIMARY_DARK: DOCS_DEFAULT_PRIMARY_DARK,
      FONT: docsConfig.theme.defaultFont,
    },
  });

  if (import.meta.env.SSR && initialState) {
    initialState.pinia = {};
  }
}
