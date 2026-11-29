<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import {
  VdThemeCustomizer as VdThemeCustomizerBase,
  type StudioCustomizerSize,
  type SwatchFanDirection,
} from "@vanduo-oss/vd3";
import { useThemeStore } from "@/stores/theme";
import { DOCS_PRIMARY_SWATCH_KEYS } from "@/constants/docsPrimary";
import { vd3FaviconOptions } from "@/lib/vd3-favicon";

type DockEdge = "bottom" | "top" | "left" | "right";

/**
 * Docs-site Oola dock wrapper around `VdThemeCustomizer` `variant="studio"`.
 * Opens `compact` below 768px and `full` otherwise. A Full / Compact click
 * sticks until the viewport crosses that breakpoint. Syncs `<link rel="icon">`
 * via `vd3FaviconOptions`, exposes `Unified | Split` primary mode (`Split`
 * default: Light = Black, Dark = Cyan),
 * and persists explicit commits through `useThemeStore` while keeping inline page
 * demos temporary. Copy is omitted here (`copyable` false); the component page
 * demo keeps the library default. Neutral hover previews through
 * `update:neutral` and commits only on `select:neutral`.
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

const narrowStudio = ref(false);
/** Set by the in-studio control. Cleared when the breakpoint is crossed. */
const studioSizeChoice = ref<StudioCustomizerSize | null>(null);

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
  if (studioSizeChoice.value) return studioSizeChoice.value;
  return narrowStudio.value ? "compact" : "full";
});

const onStudioSize = (size: StudioCustomizerSize): void => {
  studioSizeChoice.value = size;
};

let narrowMedia: MediaQueryList | null = null;

const onNarrowChange = (event: MediaQueryListEvent): void => {
  studioSizeChoice.value = null;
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
    :studio-size="studioSize"
    @update:studio-size="onStudioSize"
    :swatches="DOCS_PRIMARY_SWATCH_KEYS"
    :direction="direction"
    :copyable="false"
    :primary="theme.primary"
    :neutral="theme.neutral"
    :primary-mode="theme.primaryMode"
    :primary-light="theme.primaryLight"
    :primary-dark="theme.primaryDark"
    :theme="theme.theme"
    :favicon="vd3FaviconOptions"
    v-bind="dockTooltipBind"
    @update:primary="theme.previewPrimary"
    @select:primary="theme.setPrimary"
    @select:primary-mode="theme.commitPrimaryMode"
    @select:theme="theme.setTheme"
    @update:neutral="theme.previewNeutral"
    @select:neutral="theme.commitNeutral"
    @select:font="theme.commitFont"
    @select:radius="theme.commitRadius"
    @select:palette="theme.commitPalette"
    @select:motion="theme.commitMotion"
    @reset="theme.commitReset"
  />
</template>
