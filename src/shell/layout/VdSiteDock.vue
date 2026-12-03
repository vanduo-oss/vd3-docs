<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  VdDock,
  dockOrientationOf,
  useTooltips,
  type DockItemLayout,
  type DockOrientation,
  type DockPlacement,
  type DockVisualPhase,
} from "@vanduo-oss/vd3";
import { docsConfig } from "@/docs.config";
import { BrandMark } from "@/brand";
import VdThemeCustomizer from "../overlays/VdThemeCustomizer.vue";
import VdThemeSwitcher from "../overlays/VdThemeSwitcher.vue";
import {
  DOCS_DOCK_TOOLTIP_DELAY_MS,
  useDocsColorScheme,
} from "../composables/useDocsColorScheme";
import { playSiteDockNarrowBrandMorph } from "../composables/siteDockNarrowBrandMorph";
import { useDocsDockNarrow } from "../composables/useDocsDockNarrow";
import { useSiteDockBrandSpin } from "../composables/useSiteDockBrandSpin";

/** Site nav keeps 1.5rem radius, matching home and playground docks (DOCS_DOCK_RADIUS). */
const SITE_DOCK_RADIUS = "1.5" as const;

const SITE_DOCK_STORAGE_KEY = docsConfig.dock.storageKey;

const persistSiteDockPlacement = (edge: DockPlacement): void => {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(SITE_DOCK_STORAGE_KEY, edge);
  } catch {
    /* ignore quota / private mode */
  }
};

type DockExposed = {
  $el?: unknown;
  snapToPlacement?: (target: DockPlacement) => void;
  isMorphing?: { value: boolean };
  visualPhase?: { value: DockVisualPhase };
  placement?: { value: DockPlacement };
  orientation?: { value: DockOrientation };
};

const route = useRoute();
const router = useRouter();
const { dockAccent } = useDocsColorScheme();
const placement = ref<DockPlacement>("top");
const tooltipRoot = ref<HTMLElement | null>(null);
const dockEl = ref<HTMLElement | null>(null);
const dockInst = ref<DockExposed | null>(null);
const lastWidePlacement = ref<DockPlacement>("top");

const isNarrow = useDocsDockNarrow({
  onExitNarrow: () => {
    persistSiteDockPlacement(lastWidePlacement.value);
  },
});

/** Horizontal edges: inline layout + visible labels; vertical stays icon-only. */
const isHorizontalEdge = computed(
  () => dockOrientationOf(placement.value) === "horizontal",
);

const itemLayout = computed<DockItemLayout>(() =>
  isHorizontalEdge.value && !isNarrow.value ? "inline" : "stack",
);

/** Tooltips only on vertical desktop; horizontal uses inline labels instead. */
const showDockTooltips = computed(
  () => !isNarrow.value && !isHorizontalEdge.value,
);

/** Tooltip opens away from the dock edge. */
const tooltipPlacement = computed(() => {
  switch (placement.value) {
    case "top":
      return "bottom";
    case "left":
      return "right";
    case "right":
      return "left";
    default:
      return "top";
  }
});

const dockTooltipBind = computed(() =>
  showDockTooltips.value
    ? {
        "data-tooltip-placement": tooltipPlacement.value,
        "data-tooltip-variant": "dock",
      }
    : {},
);

const hideVisibleDockTooltips = (): void => {
  if (typeof document === "undefined") return;
  document
    .querySelectorAll(".vd-tooltip.vd-tooltip-dock")
    .forEach((tip) => tip.remove());
};

const links = computed(() =>
  docsConfig.dock.links.map((link) => ({
    id: link.id,
    label: isNarrow.value ? (link.narrowLabel ?? link.label) : link.label,
    icon: link.icon,
    to: link.to,
  })),
);

const isActive = (to: string): boolean => {
  if (to === "/") return route.path === "/";
  return route.path === to || route.path.startsWith(`${to}/`);
};

const activeId = computed(() => {
  const match = links.value.find((link) => isActive(link.to));
  return match?.id ?? "";
});

const go = (to: string): void => {
  if (route.path === to) return;
  void router.push(to);
};

/** Event delegation — dock items are plain buttons without a click emit. */
const onDockClick = (event: Event): void => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const item = target.closest(".vd-dock-item");
  if (!item || !(item instanceof HTMLElement)) return;
  const label = item.getAttribute("aria-label");
  const link = links.value.find((entry) => entry.label === label);
  if (link) go(link.to);
};

/**
 * The wordmark is inside the package brand button, whose click flips
 * orientation. Swallow that click so only the logo mark toggles.
 */
const onBrandTitleClick = (event: Event): void => {
  event.stopPropagation();
  event.preventDefault();
};

/**
 * Docs-side narrow brand toggle while the compact strip is showing.
 * The package still locks edge cycling at 520px; this covers the rest
 * of the compact range up through tablet portrait.
 * playSiteDockNarrowBrandMorph shrinks, slides, then grows top ↔ bottom.
 */
const onBrandCapture = (event: Event): void => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  if (target.closest(".vd-site-dock-brand-title")) {
    onBrandTitleClick(event);
    return;
  }
  if (!isNarrow.value) return;
  if (!target.closest(".vd-dock-brand")) return;

  event.stopPropagation();
  event.preventDefault();

  const next: DockPlacement = placement.value === "top" ? "bottom" : "top";
  playSiteDockNarrowBrandMorph(dockInst.value, next, {
    onApplied: () => {
      persistSiteDockPlacement(next);
      void nextTick(() => {
        patchBrandA11y();
        syncDockTooltips();
      });
    },
  });
};

const onSearchClick = (): void => {
  window.dispatchEvent(new CustomEvent("vd:open-search"));
};

const syncDockAttr = (edge: DockPlacement): void => {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-docs-dock", edge);
};

/** Visible wordmark beside the mark on wide horizontal docks. */
const BRAND_VISIBLE_NAME = docsConfig.brand.wordmark.accessibleName;

let brandNameObserver: MutationObserver | null = null;
let observedBrand: HTMLButtonElement | null = null;
let applyingBrandName = false;

const writeBrandLabel = (brand: HTMLButtonElement, next: string): void => {
  if (brand.getAttribute("aria-label") === next) return;
  applyingBrandName = true;
  brand.setAttribute("aria-label", next);
  applyingBrandName = false;
};

/**
 * Keep the brand button's accessible name aligned with what is on screen.
 * Narrow strips have no wordmark, so the label is only the edge action.
 * Wide horizontal docks show "VD3 UI" inside the same button whose package
 * label is "Use vertical dock"; axe requires that visible text in the name.
 */
const patchBrandA11y = (): void => {
  const el = dockEl.value;
  if (!el) return;
  const brand = el.querySelector(".vd-dock-brand");
  if (!(brand instanceof HTMLButtonElement)) return;

  if (isNarrow.value) {
    if (brand.hasAttribute("aria-disabled")) {
      brand.removeAttribute("aria-disabled");
    }
    writeBrandLabel(
      brand,
      placement.value === "top" ? "Move dock to bottom" : "Move dock to top",
    );
    return;
  }

  if (!isHorizontalEdge.value) return;
  const action = brand.getAttribute("aria-label")?.trim() ?? "";
  if (action.toLowerCase().includes(BRAND_VISIBLE_NAME.toLowerCase())) return;
  writeBrandLabel(
    brand,
    action ? `${BRAND_VISIBLE_NAME}, ${action}` : BRAND_VISIBLE_NAME,
  );
};

/**
 * VdDock writes its own brand label again after mount. Re-apply the visible
 * wordmark when that attribute changes, without observing unrelated dock DOM.
 */
const watchBrandA11y = (): void => {
  patchBrandA11y();
  const brand = dockEl.value?.querySelector(".vd-dock-brand");
  if (
    !(brand instanceof HTMLButtonElement) ||
    typeof MutationObserver === "undefined"
  ) {
    return;
  }
  if (observedBrand === brand && brandNameObserver) return;
  brandNameObserver?.disconnect();
  observedBrand = brand;
  brandNameObserver = new MutationObserver(() => {
    if (applyingBrandName) return;
    patchBrandA11y();
  });
  brandNameObserver.observe(brand, {
    attributes: true,
    attributeFilter: ["aria-label"],
  });
};

const syncDockTooltips = (): void => {
  const el = dockEl.value;
  if (!el) return;

  const brand = el.querySelector(".vd-dock-brand");
  if (!(brand instanceof HTMLElement)) return;

  brand.removeAttribute("data-tooltip");
  brand.removeAttribute("data-tooltip-placement");
  brand.removeAttribute("data-tooltip-variant");
  if (isNarrow.value || isHorizontalEdge.value) {
    hideVisibleDockTooltips();
  }
};

/** Function ref so $el is set before useTooltips' onMounted scan. */
const setDockRef = (inst: unknown): void => {
  const exposed = inst as DockExposed | null;
  dockInst.value = exposed;
  const el = exposed?.$el;
  const node = el instanceof HTMLElement ? el : null;
  dockEl.value = node;
  tooltipRoot.value = node;
  watchBrandA11y();
};

useTooltips(tooltipRoot, { showDelay: DOCS_DOCK_TOOLTIP_DELAY_MS });
useSiteDockBrandSpin(dockEl);

watch(
  placement,
  (edge) => {
    syncDockAttr(edge);
    void nextTick(() => {
      patchBrandA11y();
      syncDockTooltips();
    });
  },
  { immediate: true },
);

watch(placement, (edge) => {
  if (!isNarrow.value) {
    lastWidePlacement.value = edge;
    persistSiteDockPlacement(edge);
  } else if (edge === "top" || edge === "bottom") {
    persistSiteDockPlacement(edge);
  }
});

watch(isNarrow, (narrow) => {
  if (narrow) {
    hideVisibleDockTooltips();
  }
  void nextTick(() => {
    patchBrandA11y();
    syncDockTooltips();
  });
});

onMounted(() => {
  patchBrandA11y();
  void nextTick(() => patchBrandA11y());
  if (!isNarrow.value) {
    lastWidePlacement.value = placement.value;
  } else {
    try {
      const stored = localStorage.getItem(SITE_DOCK_STORAGE_KEY);
      if (
        stored === "left" ||
        stored === "right" ||
        stored === "top" ||
        stored === "bottom"
      ) {
        lastWidePlacement.value = stored;
      }
    } catch {
      /* ignore quota / private mode */
    }
  }

  const el = dockEl.value;
  if (el instanceof HTMLElement) {
    el.addEventListener("click", onDockClick);
    el.addEventListener("click", onBrandCapture, true);
  }

  void nextTick(() => {
    patchBrandA11y();
    syncDockTooltips();
  });
});

onUnmounted(() => {
  brandNameObserver?.disconnect();
  brandNameObserver = null;
  observedBrand = null;
  const el = dockEl.value;
  if (el instanceof HTMLElement) {
    el.removeEventListener("click", onDockClick);
    el.removeEventListener("click", onBrandCapture, true);
  }
  if (typeof document === "undefined") return;
  document.documentElement.removeAttribute("data-docs-dock");
});
</script>

<template>
  <VdDock
    :ref="setDockRef"
    class="vd-site-dock"
    v-model:placement="placement"
    position="fixed"
    cycle="edges"
    persist
    :storage-key="SITE_DOCK_STORAGE_KEY"
    :radius="SITE_DOCK_RADIUS"
    :item-layout="itemLayout"
    :tint="dockAccent"
    tint-mode="accent"
    label="Site"
  >
    <template #brand>
      <BrandMark
        size="var(--vd-dock-brand-size)"
        class="vd-site-dock-brand-mark"
      />
      <span
        v-if="!isNarrow && isHorizontalEdge"
        class="vd-site-dock-brand-title"
        aria-hidden="true"
        @click.capture="onBrandTitleClick"
      >
        {{ docsConfig.brand.wordmark.lead
        }}<template v-if="docsConfig.brand.wordmark.accent">
          {{ " "
          }}<span class="brand-ui">{{
            docsConfig.brand.wordmark.accent
          }}</span></template
        >
      </span>
    </template>

    <div v-if="isNarrow" class="vd-site-dock-nav-primary">
      <button
        v-for="link in links"
        :key="link.id"
        type="button"
        class="vd-dock-item"
        :class="{ 'is-active': activeId === link.id }"
        :aria-current="activeId === link.id ? 'page' : undefined"
        :aria-label="link.label"
      >
        <i
          :class="
            activeId === link.id
              ? `ph-fill ph-${link.icon}`
              : `ph ph-${link.icon}`
          "
          aria-hidden="true"
        ></i>
        <span class="vd-dock-label">{{ link.label }}</span>
      </button>
    </div>
    <template v-else>
      <button
        v-for="link in links"
        :key="link.id"
        type="button"
        class="vd-dock-item"
        :class="{ 'is-active': activeId === link.id }"
        :aria-current="activeId === link.id ? 'page' : undefined"
        :aria-label="link.label"
        :data-tooltip="showDockTooltips ? link.label : undefined"
        v-bind="dockTooltipBind"
      >
        <i
          :class="
            activeId === link.id
              ? `ph-fill ph-${link.icon}`
              : `ph ph-${link.icon}`
          "
          aria-hidden="true"
        ></i>
        <span class="vd-dock-label">{{ link.label }}</span>
      </button>
    </template>

    <template #actions>
      <template v-if="isNarrow">
        <span class="vd-site-dock-strip-divider" aria-hidden="true"></span>
        <VdThemeSwitcher />
        <VdThemeCustomizer />
        <button
          type="button"
          class="global-search-trigger vd-site-dock-search"
          aria-label="Open global search"
          @click="onSearchClick"
        >
          <i class="ph-bold ph-magnifying-glass" aria-hidden="true"></i>
        </button>
      </template>
      <template v-else>
        <button
          type="button"
          class="global-search-trigger vd-site-dock-search"
          aria-label="Open global search"
          @click="onSearchClick"
        >
          <i class="ph-bold ph-magnifying-glass" aria-hidden="true"></i>
        </button>
        <VdThemeSwitcher />
        <VdThemeCustomizer />
      </template>
    </template>
  </VdDock>
</template>
