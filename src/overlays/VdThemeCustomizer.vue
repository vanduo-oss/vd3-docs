<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import {
  VdThemeCustomizer as VdThemeCustomizerBase,
  type SwatchFanDirection,
} from "@vanduo-oss/vd3";
import { useThemeStore } from "@/stores/theme";
import { DOCS_PRIMARY_SWATCH_KEYS } from "@/constants/docsPrimary";
import { vd3FaviconOptions } from "@/lib/vd3-favicon";

type DockEdge = "bottom" | "top" | "left" | "right";

/**
 * Docs-site Oola dock wrapper around `VdThemeCustomizer` `variant="studio"`.
 * Defaults to `studioSize="full"`, syncs `<link rel="icon">` via `vd3FaviconOptions`,
 * exposes `Unified | Split` primary mode (`Split` default: Light = Black, Dark = Cyan),
 * and persists explicit commits through `useThemeStore` while keeping inline page
 * demos temporary.
 */
const props = withDefaults(
  defineProps<{
    /** When set, wires a site-dock tooltip on the customizer trigger. */
    tooltipPlacement?: string;
  }>(),
  {},
);

const theme = useThemeStore();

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
});

onUnmounted(() => {
  dockObserver?.disconnect();
  dockObserver = null;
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
    studio-size="full"
    :swatches="DOCS_PRIMARY_SWATCH_KEYS"
    :direction="direction"
    :primary="theme.primary"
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
    @select:neutral="theme.commitNeutral"
    @select:font="theme.commitFont"
    @select:radius="theme.commitRadius"
    @select:palette="theme.commitPalette"
    @select:motion="theme.commitMotion"
    @reset="theme.commitReset"
  />
</template>
