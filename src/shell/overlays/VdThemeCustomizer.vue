<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import {
  VdThemeCustomizer as VdThemeCustomizerBase,
  getStoragePrefix,
  type StudioCustomizerSize,
  type SwatchFanDirection,
} from "@vanduo-oss/vd3";
import { useThemeStore } from "../stores/theme";
import { DOCS_PRIMARY_SWATCH_KEYS } from "../constants/docsPrimary";
import { DOCS_ICON_PACKS } from "../icons/iconPacks";
import { DOCS_PALETTE_OPTIONS } from "../styles/palettes";
import { faviconOptions } from "@/brand";

type DockEdge = "bottom" | "top" | "left" | "right";

/**
 * Docs-site Oola dock wrapper around `VdThemeCustomizer` `variant="studio"`.
 * Uses `studio-glass="oola-smoke"` to match the dark smoky Oola site dock
 * across both Light and Dark themes. Opens `compact` below 768px and `full`
 * otherwise, while persisting desktop `Full` / `Compact` choices in
 * `localStorage` (`vanduo-studio-size`). Syncs `<link rel="icon">` via
 * `vd3FaviconOptions`, exposes `Unified | Split` primary mode (`Split`
 * default: Light = Black, Dark = Cyan), and persists explicit commits
 * through `useThemeStore` while keeping inline page demos temporary. Copy is
 * omitted here (`copyable` false); the component page demo keeps the library
 * default.
 */
const props = withDefaults(
  defineProps<{
    /** When set, wires a site-dock tooltip on the customizer trigger. */
    tooltipPlacement?: string;
  }>(),
  {},
);

const theme = useThemeStore();

/** Same edge as the library panel `MOBILE_BREAKPOINT` (768). */
const NARROW_STUDIO_QUERY = "(max-width: 767px)";

const readStoredDesktopSize = (): StudioCustomizerSize | null => {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${getStoragePrefix()}studio-size`);
    return raw === "full" || raw === "compact" ? raw : null;
  } catch {
    return null;
  }
};

const writeStoredDesktopSize = (size: StudioCustomizerSize): void => {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(`${getStoragePrefix()}studio-size`, size);
  } catch {
    /* ignore quota / private mode */
  }
};

const narrowStudio = ref(false);
const desktopChoice = ref<StudioCustomizerSize | null>(readStoredDesktopSize());
/** Temporary in-session override while below 768px; cleared when crossing breakpoints. */
const narrowChoice = ref<StudioCustomizerSize | null>(null);

const readNarrowStudio = (): boolean => {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia(NARROW_STUDIO_QUERY).matches;
};

narrowStudio.value = readNarrowStudio();

const studioSize = computed<StudioCustomizerSize>(() => {
  if (narrowStudio.value) {
    return narrowChoice.value ?? "compact";
  }
  return desktopChoice.value ?? "full";
});

const onStudioSize = (size: StudioCustomizerSize): void => {
  if (narrowStudio.value) {
    narrowChoice.value = size;
    return;
  }
  desktopChoice.value = size;
  writeStoredDesktopSize(size);
};

let narrowMedia: MediaQueryList | null = null;

const onNarrowChange = (event: MediaQueryListEvent): void => {
  narrowChoice.value = null;
  narrowStudio.value = event.matches;
};

const FAN_DIRECTION: Record<DockEdge, SwatchFanDirection> = {
  bottom: "up",
  top: "down",
  left: "right",
  right: "left",
};

const dockEdge = ref<DockEdge>("bottom");

const syncDockEdge = (): void => {
  const edge = document.documentElement.getAttribute("data-docs-dock");
  dockEdge.value =
    edge === "top" || edge === "left" || edge === "right" ? edge : "bottom";
};

const direction = computed<SwatchFanDirection>(
  () => FAN_DIRECTION[dockEdge.value],
);

const base = ref<InstanceType<typeof VdThemeCustomizerBase> | null>(null);

let dockObserver: MutationObserver | null = null;

onMounted(() => {
  syncDockEdge();
  desktopChoice.value = readStoredDesktopSize();
  dockObserver = new MutationObserver(syncDockEdge);
  dockObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-docs-dock"],
  });
  if (typeof window.matchMedia !== "function") return;
  narrowMedia = window.matchMedia(NARROW_STUDIO_QUERY);
  narrowStudio.value = narrowMedia.matches;
  narrowMedia.addEventListener("change", onNarrowChange);
});

onUnmounted(() => {
  dockObserver?.disconnect();
  dockObserver = null;
  narrowMedia?.removeEventListener("change", onNarrowChange);
  narrowMedia = null;
});

const dockTooltipBind = computed(() =>
  props.tooltipPlacement
    ? {
        "data-tooltip": "Customize theme",
        "data-tooltip-placement": props.tooltipPlacement,
        "data-tooltip-variant": "dock",
      }
    : {},
);

defineExpose({
  open: (): void => base.value?.open(),
  close: (): void => base.value?.close(),
  toggle: (): void => base.value?.toggle(),
});
</script>

<template>
  <VdThemeCustomizerBase
    ref="base"
    variant="studio"
    studio-glass="oola-smoke"
    :studio-size="studioSize"
    :persist-studio-size="!narrowStudio"
    @update:studio-size="onStudioSize"
    :swatches="DOCS_PRIMARY_SWATCH_KEYS"
    :palettes="DOCS_PALETTE_OPTIONS"
    :icon-packs="DOCS_ICON_PACKS"
    :direction="direction"
    :copyable="false"
    :primary="theme.primary"
    :neutral="theme.neutral"
    :primary-mode="theme.primaryMode"
    :primary-light="theme.primaryLight"
    :primary-dark="theme.primaryDark"
    :theme="theme.theme"
    :favicon="faviconOptions"
    v-bind="dockTooltipBind"
    @update:primary="theme.previewPrimary"
    @select:primary="theme.setPrimary"
    @select:primary-mode="theme.commitPrimaryMode"
    @select:theme="theme.setTheme"
    @update:neutral="theme.previewNeutral"
    @select:neutral="theme.commitNeutral"
    @select:font="theme.commitFont"
    @select:icon-pack="theme.commitIconPack"
    @select:radius="theme.commitRadius"
    @select:palette="theme.commitPalette"
    @select:motion="theme.commitMotion"
    @reset="theme.commitReset"
  />
</template>
